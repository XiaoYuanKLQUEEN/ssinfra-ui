"""Zero-dependency Frontend Server, API Reverse Proxy & Local SocietyIR v1.2 Live Runtime for ssinfra-ui (v22.0).

Usage:
    python serve_ui.py --host 0.0.0.0 --port 3000 --backend http://127.0.0.1:18080

Then open http://127.0.0.1:3000 in your browser.
- All /health, /v1/*, /v2/*, /v3/*, and /results/* requests are transparently proxied
  to the ssinfra-infra backend with full header and streaming/export fidelity.
- Local /api/societyir/*, /api/personas, and /api/persondb/* endpoints bridge the UI
  directly to the real SocietyIR v1.2 ReferenceEngine and pluggable PersonDB protocol.
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
from pathlib import Path
import sys
import threading
from typing import Any, Iterable
import urllib.error
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parent
PUBLIC_DIR = (ROOT / "public").resolve()
DATA_DIR = (PUBLIC_DIR / "data").resolve()
INDEX_HTML = PUBLIC_DIR / "index.html"

# Automatically attach sibling ../ssinfra so `societyir` imports cleanly without manual PYTHONPATH
SIBLING_SSINFRA = (ROOT.parent / "ssinfra").resolve()
if SIBLING_SSINFRA.is_dir() and str(SIBLING_SSINFRA) not in sys.path:
    sys.path.insert(0, str(SIBLING_SSINFRA))

try:
    from societyir.schema.nl_form_compiler import (  # type: ignore[import-not-found]
        compile_nl_to_societyir,
        translate_nl_field_value,
    )
    from societyir.viz_trace import (  # type: ignore[import-not-found]
        interview_agent,
        run_schema_form_simulation,
    )

    SOCIETYIR_AVAILABLE = True
    SOCIETYIR_IMPORT_ERROR = ""
except Exception as _exc:  # pragma: no cover - graceful fallback when societyir absent
    SOCIETYIR_AVAILABLE = False
    SOCIETYIR_IMPORT_ERROR = str(_exc)
    compile_nl_to_societyir = None  # type: ignore[assignment]
    translate_nl_field_value = None  # type: ignore[assignment]
    interview_agent = None  # type: ignore[assignment]
    run_schema_form_simulation = None  # type: ignore[assignment]

try:
    from societyir.personas.persondb_protocol import (  # type: ignore[import-not-found]
        BUILTIN_DATASET_ID,
        DATASET_ID_ALIASES,
        PersonDBRegistry,
        decode_columnar_bundle,
        generate_template_csv,
        resolve_dataset_id,
    )

    PERSONDB_AVAILABLE = True
    PERSONDB_IMPORT_ERROR = ""
except Exception as _pd_exc:  # pragma: no cover - graceful fallback when persondb module absent
    PERSONDB_AVAILABLE = False
    PERSONDB_IMPORT_ERROR = str(_pd_exc)
    BUILTIN_DATASET_ID = "china_census_cfps_10000"
    DATASET_ID_ALIASES = {"china_census_cfps_1000": "china_census_cfps_10000"}
    PersonDBRegistry = None  # type: ignore[assignment]
    generate_template_csv = None  # type: ignore[assignment]

    def resolve_dataset_id(dataset_id: str | None) -> str:  # type: ignore[misc]
        ds_id = str(dataset_id or BUILTIN_DATASET_ID).strip() or BUILTIN_DATASET_ID
        return DATASET_ID_ALIASES.get(ds_id, ds_id)

    def decode_columnar_bundle(bundle: dict[str, Any]) -> list[dict[str, Any]]:  # type: ignore[misc]
        fmt = str(bundle.get("format") or "")
        if fmt.startswith("columnar_v") and isinstance(bundle.get("columns"), list) and isinstance(bundle.get("rows"), list):
            cols = [str(c) for c in bundle["columns"]]
            return [dict(zip(cols, row)) for row in bundle["rows"] if isinstance(row, list)]
        raw_p = bundle.get("personas")
        return [dict(p) for p in raw_p if isinstance(p, dict)] if isinstance(raw_p, list) else []

PROXY_PREFIXES = ("/v1/", "/v2/", "/v3/")
PROXY_EXACT = ("/health",)
FORWARD_REQ_HEADERS = (
    "Content-Type",
    "Authorization",
    "X-Join-Key",
    "X-Owner-Token",
    "X-Owner-Tokens",
    "Accept",
)
HOP_BY_HOP_HEADERS = {
    "connection",
    "keep-alive",
    "proxy-authenticate",
    "proxy-authorization",
    "te",
    "trailers",
    "transfer-encoding",
    "upgrade",
    "content-length",
}


class UIProxyServer(ThreadingHTTPServer):
    allow_reuse_address = True

    def __init__(self, server_address: tuple[str, int], backend_url: str, ui_file: Path):
        self.backend_url = backend_url.rstrip("/")
        self.ui_file = ui_file
        self._state_lock = threading.Lock()
        self.active_form_payload: dict[str, Any] = {"preset_id": "wonderecon_macro"}
        self.active_traces: dict[str, dict[str, Any]] = {}
        self._demo_traces_cache: dict[str, Any] | None = None
        self._persona_bundle_cache: dict[str, Any] | None = None
        self._persona_meta_slim_cache: dict[str, Any] | None = None
        self._persona_records_cache: list[dict[str, Any]] | None = None
        self._persona_search_hay_cache: list[str] | None = None
        self._persona_by_id_cache: dict[str, dict[str, Any]] | None = None
        self._persona_bundle_bytes_cache: bytes | None = None
        self._persona_bundle_gzip_cache: bytes | None = None
        self.persondb_registry = self._init_persondb_registry()
        super().__init__(server_address, UIProxyHandler)

    def _init_persondb_registry(self) -> Any:
        if not PERSONDB_AVAILABLE or PersonDBRegistry is None:
            return None
        for cand in (
            SIBLING_SSINFRA / "societyir" / "personas" / "persona_pool.json",
            DATA_DIR / "persona_pool.json",
        ):
            if cand.is_file():
                return PersonDBRegistry(builtin_path=cand)
        return PersonDBRegistry()

    def load_persona_bundle_bytes(self) -> tuple[bytes, bytes]:
        if self._persona_bundle_bytes_cache is not None and self._persona_bundle_gzip_cache is not None:
            return self._persona_bundle_bytes_cache, self._persona_bundle_gzip_cache
        for cand in (
            SIBLING_SSINFRA / "societyir" / "personas" / "persona_pool.json",
            DATA_DIR / "persona_pool.json",
        ):
            if cand.is_file():
                raw = cand.read_bytes()
                self._persona_bundle_bytes_cache = raw
                self._persona_bundle_gzip_cache = gzip.compress(raw, compresslevel=6)
                return raw, self._persona_bundle_gzip_cache
        raw = json.dumps({"metadata": {}, "personas": []}, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        return raw, gzip.compress(raw, compresslevel=6)

    def load_demo_traces(self) -> dict[str, Any]:
        if self._demo_traces_cache is not None:
            return self._demo_traces_cache
        p = DATA_DIR / "demo_traces.json"
        if p.is_file():
            self._demo_traces_cache = json.loads(p.read_text(encoding="utf-8"))
            return self._demo_traces_cache
        return {"bundle_version": "1.0", "traces": {}}

    def _build_persona_caches(self, raw_bundle: dict[str, Any]) -> None:
        fmt = str(raw_bundle.get("format") or "")
        if fmt.startswith("columnar_v") and isinstance(raw_bundle.get("columns"), list) and isinstance(raw_bundle.get("rows"), list):
            cols = [str(c) for c in raw_bundle["columns"]]
            records = [dict(zip(cols, row)) for row in raw_bundle["rows"] if isinstance(row, list)]
        else:
            records = decode_columnar_bundle(raw_bundle)
        search_keys = (
            "pid", "context", "context_zh", "context_en", "persona_id", "household_id",
            "name_zh", "name_en", "city_zh", "city_en", "city_tier", "city_tier_zh",
            "province_zh", "province_en", "province_code_gb2260",
            "province_region_zh", "province_region_en", "hukou_type_zh", "hukou_type_en",
            "gb4754_industry_code", "gb4754_industry_zh", "gb4754_industry_en",
            "cultural_background_zh", "cultural_background_en",
            "skills_and_expertise_zh", "skills_and_expertise_en",
            "hobbies_and_interests_zh", "hobbies_and_interests_en",
            "career_goals_and_ambitions_zh", "career_goals_and_ambitions_en",
            "persona_general_zh", "persona_general_en",
            "persona_professional_zh", "persona_professional_en",
            "persona_family_social_zh", "persona_family_social_en",
            "persona_consumption_finance_zh", "persona_consumption_finance_en",
            "persona_digital_media_zh", "persona_digital_media_en",
            "persona_lifestyle_wellness_zh", "persona_lifestyle_wellness_en",
            "education_zh", "occupation_zh", "occupation_en", "role_archetype",
            "social_insurance_zh", "civic_value_stance_zh", "digital_literacy_zh",
            "mobility_commute_zh", "bio_zh", "bio_en", "decision_motto_zh", "decision_motto_en",
        )
        hays: list[str] = [
            " ".join(str(p.get(k, "")) for k in search_keys).lower()
            for p in records
        ]
        by_id: dict[str, dict[str, Any]] = {}
        for p in records:
            for key in ("persona_id", "pid"):
                pid = str(p.get(key) or "").strip()
                if pid:
                    by_id[pid] = p
        slim = {
            "format": raw_bundle.get("format", "columnar_v4"),
            "metadata": raw_bundle.get("metadata", {}),
            "facet_groups": raw_bundle.get("facet_groups", []),
            "schema_columns": raw_bundle.get("schema_columns", []),
            "summary_stats": raw_bundle.get("summary_stats", {}),
            "citations": raw_bundle.get("citations", []),
        }
        decoded_bundle = {**slim, "personas": records}
        self._persona_bundle_cache = decoded_bundle
        self._persona_meta_slim_cache = slim
        self._persona_records_cache = records
        self._persona_search_hay_cache = hays
        self._persona_by_id_cache = by_id

    def _ensure_builtin_persona_index(self) -> tuple[dict[str, Any], list[dict[str, Any]], list[str]]:
        if (
            self._persona_meta_slim_cache is not None
            and self._persona_records_cache is not None
            and self._persona_search_hay_cache is not None
        ):
            return self._persona_meta_slim_cache, self._persona_records_cache, self._persona_search_hay_cache
        with self._state_lock:
            if (
                self._persona_meta_slim_cache is not None
                and self._persona_records_cache is not None
                and self._persona_search_hay_cache is not None
            ):
                return self._persona_meta_slim_cache, self._persona_records_cache, self._persona_search_hay_cache
            raw_bundle: dict[str, Any] = {"metadata": {}, "personas": []}
            for cand in (
                SIBLING_SSINFRA / "societyir" / "personas" / "persona_pool.json",
                DATA_DIR / "persona_pool.json",
            ):
                if cand.is_file():
                    raw_bundle = json.loads(cand.read_text(encoding="utf-8"))
                    break
            self._build_persona_caches(raw_bundle)
            assert self._persona_meta_slim_cache is not None
            assert self._persona_records_cache is not None
            assert self._persona_search_hay_cache is not None
            return self._persona_meta_slim_cache, self._persona_records_cache, self._persona_search_hay_cache

    def load_persona_bundle(self) -> dict[str, Any]:
        self._ensure_builtin_persona_index()
        assert self._persona_bundle_cache is not None
        return self._persona_bundle_cache

    def get_persona_by_id(self) -> dict[str, dict[str, Any]]:
        self._ensure_builtin_persona_index()
        assert self._persona_by_id_cache is not None
        return self._persona_by_id_cache

    def resolve_trace_for_interview(self, body: dict[str, Any]) -> dict[str, Any] | None:
        if isinstance(body.get("trace"), dict):
            return body["trace"]
        preset_id = str(body.get("preset_id") or "").strip()
        with self._state_lock:
            if preset_id and preset_id in self.active_traces:
                return self.active_traces[preset_id]
            if "__active__" in self.active_traces:
                return self.active_traces["__active__"]
        demo = self.load_demo_traces().get("traces", {})
        if preset_id and preset_id in demo:
            return demo[preset_id]
        if demo:
            return demo.get("wonderecon_macro") or next(iter(demo.values()))
        return None


_BROADCAST_TOPICS: tuple[tuple[str, tuple[str, ...]], ...] = (
    ("rate", ("rate", "interest", "hike", "cut", "pboc", "central bank", "deposit", "mortgage", "loan", "利率", "加息", "降息", "央行", "基准", "定存", "房贷", "贷款", "bp", "基点")),
    ("inflation", ("inflation", "price", "cost", "expensive", "cpi", "grocery", "rent", "涨价", "通胀", "物价", "太贵", "生活成本", "房租", "菜价", "超市")),
    ("tax_subsidy", ("tax", "vat", "pit", "subsidy", "welfare", "rebate", "grant", "fee", "税", "补贴", "退税", "减税", "发钱", "福利", "低保", "收费")),
    ("rumor", ("rumor", "fake", "debunk", "hoax", "trust", "scam", "gossip", "谣言", "辟谣", "传言", "假消息", "信任", "骗", "听说", "真的吗")),
    ("hospital", ("hospital", "clinic", "doctor", "medical", "insurance", "reimburse", "vaccine", "mask", "health", "医院", "门诊", "看病", "医保", "报销", "限号", "挂号", "医生", "疫苗", "疫情")),
    ("jobs", ("job", "jobs", "hire", "hiring", "layoff", "wage", "salary", "unemploy", "income", "work", "工作", "就业", "裁员", "工资", "薪资", "失业", "招聘", "收入", "加班")),
)

_ZONE_LABELS: dict[str, tuple[str, str]] = {
    "central_bank": ("央行议息厅", "Central Bank"),
    "labor_factory": ("产业园区", "Labor & Factory District"),
    "goods_market": ("民生集市", "Goods Market"),
    "stock_exchange": ("证券交易大厅", "Stock Exchange"),
    "commercial_bank": ("商业银行网点", "Commercial Bank"),
    "residential_plaza": ("居民广场", "Residential Plaza"),
    "residential_zone": ("居民社区", "Residential Zone"),
    "town_square": ("全城广播广场", "Town Square"),
    "clinic": ("社区诊所", "Community Clinic"),
    "tertiary_hospital": ("三甲医院", "Tertiary Hospital"),
    "compute_pool": ("公共算力池", "Compute Pool"),
}


def _classify_broadcast_topic(message: str) -> str:
    low = (message or "").lower()
    for topic, kws in _BROADCAST_TOPICS:
        if any(kw in low for kw in kws):
            return topic
    return "general"


def _synthesize_broadcast_response(
    server: UIProxyServer,
    trace: dict[str, Any],
    body: dict[str, Any],
) -> dict[str, Any]:
    player_raw = body.get("player") if isinstance(body.get("player"), dict) else {}
    player_name = str(player_raw.get("name") or "观察员").strip() or "观察员"
    player_role = str(player_raw.get("role") or "Researcher").strip() or "Researcher"
    scope = str(body.get("scope") or "local").strip().lower()
    if scope not in ("local", "global"):
        scope = "local"
    message = str(body.get("message") or "").strip() or "大家好，近来大家对当前局势怎么看？"
    raw_targets = body.get("target_ids") if isinstance(body.get("target_ids"), list) else []
    target_ids = [str(x).strip() for x in raw_targets if str(x).strip()]

    ticks = trace.get("ticks") if isinstance(trace.get("ticks"), list) else []
    raw_tick = body.get("tick")
    t_idx = len(ticks) - 1 if raw_tick is None else max(0, min(len(ticks) - 1, int(raw_tick))) if ticks else 0
    t_frame = ticks[t_idx] if ticks else {}
    chosen_tick = int(t_frame.get("tick", t_idx))
    kpis = dict(t_frame.get("kpis") or {})
    time_str = str(t_frame.get("time_str") or f"T{chosen_tick}")

    agents_all = [a for a in (trace.get("agents") or []) if isinstance(a, dict)]
    agents_human = [a for a in agents_all if not a.get("is_institution")]
    pool_candidates = agents_human if agents_human else agents_all
    agent_by_id = {str(a.get("id")): a for a in pool_candidates if a.get("id")}

    states_by_id: dict[str, dict[str, Any]] = {}
    for bucket in ("roster_states", "agent_states"):
        for st in t_frame.get(bucket) or []:
            if isinstance(st, dict) and st.get("id"):
                states_by_id[str(st["id"])] = st

    default_zone = "residential_plaza"
    if t_frame.get("agent_states"):
        default_zone = str(t_frame["agent_states"][0].get("zone") or default_zone)
    player_zone = str(player_raw.get("zone") or default_zone).strip() or default_zone

    # Deterministic tie-break hash for reproducible tests & natural variety across messages
    digest_hex = hashlib.sha256(f"{chosen_tick}|{scope}|{player_zone}|{message}".encode("utf-8")).hexdigest()
    seed_offset = int(digest_hex[:8], 16)

    def _s2_score(aid: str) -> float:
        am = agent_by_id.get(aid, {})
        st = states_by_id.get(aid, {})
        tr = am.get("traits") if isinstance(am.get("traits"), dict) else {}
        return float(st.get("s2_prob", tr.get("s2_deliberation_rate", 0.5)) or 0.5)

    def _is_hh_or_mgr(aid: str) -> bool:
        am = agent_by_id.get(aid, {})
        role = str(am.get("role") or "").lower()
        return bool(am.get("is_manager")) or any(k in role for k in ("hh", "household", "manager", "firm", "employer", "owner", "resident"))

    ordered_ids = [str(a["id"]) for a in pool_candidates if a.get("id")]
    if ordered_ids:
        shift = seed_offset % len(ordered_ids)
        ordered_ids = ordered_ids[shift:] + ordered_ids[:shift]

    selected_ids: list[str] = []
    # 1. Honor explicit target_ids first
    for tid in target_ids:
        if tid in agent_by_id and tid not in selected_ids:
            selected_ids.append(tid)
        if len(selected_ids) >= 4:
            break

    if scope == "local":
        in_zone = [
            aid for aid in ordered_ids
            if str(states_by_id.get(aid, {}).get("zone") or "") == player_zone and aid not in selected_ids
        ]
        # Prefer citizens with active state in player's zone (2-3 locally, up to 4 max)
        target_count = 3 if len(in_zone) >= 3 else max(2, len(in_zone))
        for aid in in_zone:
            if len(selected_ids) >= target_count:
                break
            selected_ids.append(aid)
        if len(selected_ids) < min(2, len(ordered_ids)):
            for aid in ordered_ids:
                if aid not in selected_ids:
                    selected_ids.append(aid)
                if len(selected_ids) >= min(3, len(ordered_ids)):
                    break
    else:
        # Global megaphone: pick 4 diverse citizens across distinct zones,
        # ensuring a high-S2 responder and a household/manager responder.
        used_zones: set[str] = {str(states_by_id.get(aid, {}).get("zone") or "") for aid in selected_ids}
        if len(selected_ids) < 4:
            high_s2 = sorted(
                [aid for aid in ordered_ids if aid not in selected_ids],
                key=lambda x: _s2_score(x),
                reverse=True,
            )
            if high_s2:
                pick = high_s2[0]
                selected_ids.append(pick)
                used_zones.add(str(states_by_id.get(pick, {}).get("zone") or ""))
        if len(selected_ids) < 4:
            hh_mgr = [
                aid for aid in ordered_ids
                if aid not in selected_ids and _is_hh_or_mgr(aid)
                and str(states_by_id.get(aid, {}).get("zone") or "") not in used_zones
            ] or [aid for aid in ordered_ids if aid not in selected_ids and _is_hh_or_mgr(aid)]
            if hh_mgr:
                pick = hh_mgr[0]
                selected_ids.append(pick)
                used_zones.add(str(states_by_id.get(pick, {}).get("zone") or ""))
        # Fill up to 4 prioritizing distinct zones
        for aid in ordered_ids:
            if len(selected_ids) >= min(4, len(ordered_ids)):
                break
            z = str(states_by_id.get(aid, {}).get("zone") or "")
            if aid not in selected_ids and z not in used_zones:
                selected_ids.append(aid)
                used_zones.add(z)
        for aid in ordered_ids:
            if len(selected_ids) >= min(4, len(ordered_ids)):
                break
            if aid not in selected_ids:
                selected_ids.append(aid)

    topic = _classify_broadcast_topic(message)
    persona_by_id = server.get_persona_by_id()
    short_msg = message if len(message) <= 44 else f"{message[:41]}..."
    has_cash_kpi = any(k in kpis for k in ("policy_rate_pct", "gdp_proxy", "loan_volume", "deposit_flow"))
    rate_pct = f"{float(kpis['policy_rate_pct']):.2f}%" if "policy_rate_pct" in kpis else ""
    infl_pct = f"{float(kpis['inflation_pct']):.2f}%" if "inflation_pct" in kpis else ""
    emp_pct = f"{float(kpis['employment_rate_pct']):.1f}%" if "employment_rate_pct" in kpis else ""

    reactions: list[dict[str, Any]] = []
    for idx, aid in enumerate(selected_ids):
        am = agent_by_id.get(aid, {})
        st = states_by_id.get(aid, {})
        tr = am.get("traits") if isinstance(am.get("traits"), dict) else {}
        pid = str(am.get("persona_id") or "")
        pf = persona_by_id.get(pid, {})

        name_zh = str(am.get("name_zh") or pf.get("name_zh") or aid)
        name_en = str(am.get("name_en") or pf.get("name_en") or aid)
        zone = str(st.get("zone") or player_zone)
        zone_zh, zone_en = _ZONE_LABELS.get(zone, (zone, zone))
        action = str(st.get("action") or "observe")
        has_cash = "cash" in st or has_cash_kpi
        cash_val = float(st.get("cash", 0.0) or 0.0)
        cash_zh = f"手里现有现金 ¥{cash_val:,.0f}" if has_cash else "当前正关注身边动态"
        cash_en = f"holding ¥{cash_val:,.0f} cash" if has_cash else "watching the local situation"

        family_role_zh = str(pf.get("family_role_zh") or "普通家庭成员")
        family_role_en = str(pf.get("family_role_en") or "household member")
        occ_zh = str(pf.get("occupation_zh") or am.get("occupation_zh") or am.get("role") or "市民")
        occ_en = str(pf.get("occupation_en") or am.get("occupation_en") or am.get("role") or "citizen")
        pressure_zh = str(pf.get("work_pressure_zh") or "兼顾日常生计与家庭预期")
        pressure_en = str(pf.get("work_pressure_en") or "balancing daily obligations and expectations")
        personality_zh = str(pf.get("personality_summary_zh") or "审慎观察、注重实际")
        personality_en = str(pf.get("personality_summary_en") or "pragmatic and observant")
        risk_av = float(pf.get("risk_aversion", tr.get("risk_aversion", 0.55)) or 0.55)
        trust = float(pf.get("institutional_trust", tr.get("institutional_trust", 0.58)) or 0.58)
        s2_p = _s2_score(aid)

        # Distinct stance per persona + slot
        cautious = risk_av >= 0.65
        skeptical = trust < 0.50
        role_tag_zh = f"作为{occ_zh}（{family_role_zh}）"
        role_tag_en = f"As a {occ_en} ({family_role_en})"

        if topic == "rate":
            rate_note_zh = f"当前利率已到 {rate_pct}" if rate_pct else "眼下利率风向已经很敏感"
            rate_note_en = f"rates are already at {rate_pct}" if rate_pct else "rate expectations are already tense"
            if cautious:
                emote, emo_zh, emo_en = "🪙", "审慎避险", "Cautious & Defensive"
                reply_zh = f"听到{player_name}说的「{short_msg}」，我心里一紧。{role_tag_zh}，平时最挂心{pressure_zh}；{rate_note_zh}，我{cash_zh}，打算先多存点定期、放缓非刚需开销。"
                reply_en = f"Hearing {player_name} say \"{short_msg}\" puts me on guard. {role_tag_en} dealing with {pressure_en}, with {rate_note_en} and {cash_en}, I plan to lock more savings and trim non-essential spending."
                bshift_zh, bshift_en = "上调对利率紧缩的警惕，转向保守储蓄", "Raised tightening vigilance; pivoted toward defensive saving"
            elif skeptical and idx % 2 == 1:
                emote, emo_zh, emo_en = "?", "半信半疑", "Skeptical"
                reply_zh = f"{player_name}这消息靠谱吗？我性格算{personality_zh}，光靠口头风声不敢瞎动。{rate_note_zh}，我得先看银行牌价和同事群的反馈再决定要不要调仓（刚才在做 {action}）。"
                reply_en = f"Is \"{short_msg}\" verified, {player_name}? Being {personality_en}, I won't move on hearsay alone. Since {rate_note_en}, I'll check bank boards and peer chats before acting beyond {action}."
                bshift_zh, bshift_en = "维持观望，等待官方利率公告核实", "Holding stance pending official rate confirmation"
            else:
                emote, emo_zh, emo_en = "!", "高度关注", "Alert & Analytical"
                reply_zh = f"{role_tag_zh}，我觉得「{short_msg}」值得认真算账。{rate_note_zh}，{cash_zh}；既然慢思考倾向 {s2_p:.0%}，我会对比存款收益与股票贴现变化再调整仓位。"
                reply_en = f"{role_tag_en}, \"{short_msg}\" deserves careful math. With {rate_note_en} and {cash_en} (S2={s2_p:.0%}), I'll compare deposit yields against equity discounting before rebalancing."
                bshift_zh, bshift_en = "重新评估股债性价比与流动性缓冲", "Re-evaluating deposit vs. equity trade-off and cash buffer"
        elif topic == "inflation":
            infl_note_zh = f"通胀读数 {infl_pct}" if infl_pct else "最近菜价和房租确实让人头疼"
            infl_note_en = f"inflation at {infl_pct}" if infl_pct else "groceries and rent feel heavier lately"
            if idx % 2 == 0:
                emote, emo_zh, emo_en = "!", "物价焦虑", "Cost-Pressured"
                reply_zh = f"{player_name}说到点子上了！{role_tag_zh}，每天都在扛{pressure_zh}。{infl_note_zh}，我{cash_zh}，真再涨价就只能在{zone_zh}比价囤刚需、砍掉可选消费了。"
                reply_en = f"Spot on, {player_name}! {role_tag_en}, I already juggle {pressure_en}. With {infl_note_en} and {cash_en}, higher prices mean bargain-hunting staples in {zone_en} and cutting extras."
                bshift_zh, bshift_en = "调高通胀预期，准备削减可选消费", "Revised inflation outlook up; preparing to cut discretionary spend"
            else:
                emote, emo_zh, emo_en = "💬", "精打细算", "Budget-Minded"
                reply_zh = f"听完「{short_msg}」，我这种{personality_zh}的人第一反应是看账本。{infl_note_zh}，家里老人孩子都指望稳妥安排，接下来会多留意替代品牌和团购券。"
                reply_en = f"After hearing \"{short_msg}\", someone as {personality_en} as me checks the family ledger first. With {infl_note_en}, I'll switch to substitutes and group-buy discounts."
                bshift_zh, bshift_en = "增强比价习惯并下调月度非必需预算", "Tightened non-essential budget and shifted to price comparison"
        elif topic == "tax_subsidy":
            if trust >= 0.58:
                emote, emo_zh, emo_en = "♥", "心存期待", "Hopeful"
                reply_zh = f"谢谢{player_name}带来「{short_msg}」的消息。{role_tag_zh}，我对政策执行信任度还算高（{trust:.2f}），如果补贴真能落到实处，能明显缓解{pressure_zh}。"
                reply_en = f"Thanks for flagging \"{short_msg}\", {player_name}. {role_tag_en} with institutional trust at {trust:.2f}, targeted relief would genuinely ease {pressure_en}."
                bshift_zh, bshift_en = "改善消费信心，预期可支配现金流回升", "Slightly lifted spending confidence on expected net relief"
            else:
                emote, emo_zh, emo_en = "?", "质疑落地", "Skeptical of Rollout"
                reply_zh = f"说到「{short_msg}」，{role_tag_zh}我得先看细则——平时信任度只有 {trust:.2f}，担心税负转移或者补贴覆盖不到我们这种人，我先保住现有现金。"
                reply_en = f"On \"{short_msg}\", {role_tag_en}, I'll wait for the fine print. With trust at {trust:.2f}, I worry relief may miss my bracket, so I'm guarding liquidity."
                bshift_zh, bshift_en = "谨慎看待政策净效应，暂不提前消费", "Discounting announced relief until implementation details appear"
        elif topic == "rumor":
            if skeptical or s2_p >= 0.58:
                emote, emo_zh, emo_en = "?", "审慎求证", "Fact-Checking"
                reply_zh = f"且慢！{player_name}刚才在{zone_zh}提到「{short_msg}」，我属于{personality_zh}的人，不会立刻转发。{role_tag_zh}，得先去核实官方公告和两三个信源再说。"
                reply_en = f"Hold on—{player_name} mentioned \"{short_msg}\" in {zone_en}, and being {personality_en}, I won't forward it blindly. {role_tag_en}, I'll cross-check official channels first."
                bshift_zh, bshift_en = "启动交叉核验，暂缓扩散未证实传言", "Triggered source verification; paused rumor resharing"
            else:
                emote, emo_zh, emo_en = "!", "情绪波动", "Startled"
                reply_zh = f"啊？真的有「{short_msg}」这回事吗？{role_tag_zh}，平时最怕{pressure_zh}，我得赶紧在家族群和熟人圈问问大家是不是都听说了！"
                reply_en = f"Wait—is \"{short_msg}\" actually true? {role_tag_en}, I already worry about {pressure_en}. I'll ask my family chat right away to see what others heard!"
                bshift_zh, bshift_en = "信息不确定性上升，向熟人圈扩散求证", "Elevated uncertainty; polling family circle for confirmation"
        elif topic == "hospital":
            if idx % 2 == 0:
                emote, emo_zh, emo_en = "!", "关注就医", "Care-Focused"
                reply_zh = f"听到{player_name}说起「{short_msg}」，这事跟我们切身相关。{role_tag_zh}，家里最怕挂不上号或者报销比例变少，要真是限号紧张我就早点去社区医院分流。"
                reply_en = f"Hearing {player_name} raise \"{short_msg}\" hits close to home. {role_tag_en}, tight clinic quotas or lower coverage mean I'll consider community triage earlier."
                bshift_zh, bshift_en = "更新就医排队预期，倾向提前或分级就诊", "Updated clinic-wait expectations; open to community triage"
            else:
                emote, emo_zh, emo_en = "💬", "理性分流", "Practical"
                reply_zh = f"「{short_msg}」挺关键的。我平时{personality_zh}，觉得小病没必要挤三甲，{zone_zh}大家多共享真实候诊信息，反倒能少走弯路。"
                reply_en = f"\"{short_msg}\" really matters. Being {personality_en}, I see no reason to crowd tertiary hospitals for minor issues if {zone_en} shares real wait times."
                bshift_zh, bshift_en = "支持信息透明与合理分级就医", "Favors wait-time transparency and tiered care routing"
        elif topic == "jobs":
            emp_note_zh = f"大盘就业率约 {emp_pct}" if emp_pct else "行业招聘体感偏谨慎"
            emp_note_en = f"employment is around {emp_pct}" if emp_pct else "hiring sentiment feels cautious"
            if cautious or idx % 2 == 0:
                emote, emo_zh, emo_en = "!", "职场承压", "Work-Anxious"
                reply_zh = f"{player_name}提到「{short_msg}」，戳中痛点了。{role_tag_zh}，眼下最焦虑就是{pressure_zh}，{emp_note_zh}，{cash_zh}，先把饭碗稳住比什么都强。"
                reply_en = f"\"{short_msg}\" hits a nerve, {player_name}. {role_tag_en} facing {pressure_en}, with {emp_note_en} and {cash_en}, protecting job security beats everything else."
                bshift_zh, bshift_en = "强化预防性储蓄意愿，降低跳槽风险偏好", "Strengthened precautionary saving and lowered career risk appetite"
            else:
                emote, emo_zh, emo_en = "💬", "务实观望", "Measured"
                reply_zh = f"关于「{short_msg}」，{emp_note_zh}。我{personality_zh}，一边干好手头工作一边悄悄留意新机会，也提醒身边同事别盲目背新债。"
                reply_en = f"Regarding \"{short_msg}\", {emp_note_en}. Being {personality_en}, I'm staying steady at work while quietly scanning options and avoiding extra debt."
                bshift_zh, bshift_en = "保持职场警觉并控制家庭杠杆", "Keeping career optionality open while capping household leverage"
        else:
            if idx == 0:
                emote, emo_zh, emo_en = "💬", "热心回应", "Engaged"
                reply_zh = f"嗨{player_name}！我是{name_zh}（{occ_zh}），刚在{zone_zh}听到「{short_msg}」。作为{family_role_zh}，我现在正忙着{pressure_zh}，{cash_zh}，有啥具体政策变化咱们随时接着聊。"
                reply_en = f"Hi {player_name}! I'm {name_en} ({occ_en}), catching \"{short_msg}\" here in {zone_en}. As a {family_role_en} balancing {pressure_en} ({cash_en}), happy to weigh in on any policy update."
                bshift_zh, bshift_en = "注意到外部观察员发声，提高环境关注度", "Noticed player observer speaking; raised situational awareness"
            elif cautious:
                emote, emo_zh, emo_en = "🪙", "低调稳健", "Steady"
                reply_zh = f"收到{player_name}的「{short_msg}」。我这人{personality_zh}，不管外头怎么议论，先把家里和手头的 {action} 稳住最重要。"
                reply_en = f"Heard \"{short_msg}\", {player_name}. Being {personality_en}, whatever the chatter, keeping my family steady and completing {action} comes first."
                bshift_zh, bshift_en = "保持原有稳健策略，持续观察群体动向", "Held steady baseline strategy while monitoring crowd mood"
            else:
                emote, emo_zh, emo_en = "♥", "友善交流", "Friendly"
                reply_zh = f"{player_name}好呀！刚才「{short_msg}」我们{zone_zh}这边都在讨论呢。{role_tag_zh}，欢迎多听听不同圈层朋友的真实想法。"
                reply_en = f"Hey {player_name}! Folks around {zone_en} were just chatting about \"{short_msg}\". {role_tag_en}, glad to share how different circles see things."
                bshift_zh, bshift_en = "对跨圈对话保持开放态度", "Open to cross-circle conversation and feedback"

        mem_zh = f"[{time_str}] 听到{player_name}{'全城广播' if scope == 'global' else '当面发言'}：「{short_msg}」"
        mem_en = f"[{time_str}] Heard {player_name} ({'town-wide megaphone' if scope == 'global' else 'nearby'}): \"{short_msg}\""

        reactions.append(
            {
                "agent_id": aid,
                "name_zh": name_zh,
                "name_en": name_en,
                "zone": zone,
                "emote": emote,
                "emotion_zh": emo_zh,
                "emotion_en": emo_en,
                "reply_zh": reply_zh,
                "reply_en": reply_en,
                "memory_entry_zh": mem_zh,
                "memory_entry_en": mem_en,
                "belief_shift_zh": bshift_zh,
                "belief_shift_en": bshift_en,
            }
        )

    zone_zh_p, zone_en_p = _ZONE_LABELS.get(player_zone, (player_zone, player_zone))
    event_place = "town_square" if scope == "global" else player_zone
    event_kind = "player_megaphone" if scope == "global" else "player_speech"
    title_zh = f"📢 {player_name} 发起全城广播" if scope == "global" else f"💬 {player_name} 在{zone_zh_p}发言"
    title_en = f"📢 {player_name} Town-Wide Megaphone" if scope == "global" else f"💬 {player_name} spoke at {zone_en_p}"
    story_zh = f"{player_name}（{player_role}）{'向全城' if scope == 'global' else f'在{zone_zh_p}'}喊话：「{message}」——引发 {len(reactions)} 位市民即时回应。"
    story_en = f"{player_name} ({player_role}) spoke {'across all zones' if scope == 'global' else f'at {zone_en_p}'}: \"{message}\" — prompting {len(reactions)} citizen replies."
    impact_tag_zh = f"全城触达 · {len(reactions)} 人回应" if scope == "global" else f"局部对话 · {len(reactions)} 人回应"
    impact_tag_en = f"Global reach · {len(reactions)} replies" if scope == "global" else f"Local chat · {len(reactions)} replies"

    broadcast_event = {
        "id": f"ev:{chosen_tick}:player_{digest_hex[:8]}",
        "time_str": time_str,
        "place_id": event_place,
        "kind": event_kind,
        "title_zh": title_zh,
        "title_en": title_en,
        "story_zh": story_zh,
        "story_en": story_en,
        "actors": [player_name, *[r["agent_id"] for r in reactions]],
        "impact_tag_zh": impact_tag_zh,
        "impact_tag_en": impact_tag_en,
    }

    return {
        "ok": True,
        "tick": chosen_tick,
        "scope": scope,
        "broadcast_event": broadcast_event,
        "reactions": reactions,
    }


class UIProxyHandler(BaseHTTPRequestHandler):
    server: UIProxyServer  # type: ignore[assignment]

    def _is_proxy_path(self, path: str) -> bool:
        base = path.split("?", 1)[0]
        return base in PROXY_EXACT or any(base.startswith(p) for p in PROXY_PREFIXES)

    def _send_bytes(self, status: int, body: bytes, content_type: str, extra: Iterable[tuple[str, str]] = ()) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        for k, v in extra:
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def _send_json(self, status: int, payload: Any) -> None:
        body = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        extra: list[tuple[str, str]] = [("Cache-Control", "no-store")]
        accept_enc = self.headers.get("Accept-Encoding", "")
        if len(body) >= 32_768 and "gzip" in accept_enc.lower():
            body = gzip.compress(body, compresslevel=6)
            extra.append(("Content-Encoding", "gzip"))
            extra.append(("Vary", "Accept-Encoding"))
        self._send_bytes(status, body, "application/json; charset=utf-8", extra)

    def _read_json_body(self) -> dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        if not raw:
            return {}
        parsed = json.loads(raw.decode("utf-8"))
        return parsed if isinstance(parsed, dict) else {}

    def _proxy(self, method: str) -> None:
        target = f"{self.server.backend_url}{self.path}"
        length = int(self.headers.get("Content-Length", "0") or "0")
        payload = self.rfile.read(length) if length > 0 else None

        headers = {}
        for hk in FORWARD_REQ_HEADERS:
            hv = self.headers.get(hk)
            if hv is not None:
                headers[hk] = hv

        req = urllib.request.Request(target, data=payload, headers=headers, method=method)
        # Bypass system HTTP_PROXY for local/LAN backend targets cleanly via direct opener
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        try:
            with opener.open(req, timeout=60) as resp:
                body = resp.read()
                ctype = resp.headers.get("Content-Type", "application/octet-stream")
                passthrough = [
                    (k, v)
                    for k, v in resp.headers.items()
                    if k.lower() not in HOP_BY_HOP_HEADERS and k.lower() != "content-type"
                ]
                self._send_bytes(resp.status, body, ctype, passthrough)
        except urllib.error.HTTPError as err:
            body = err.read() if err.fp else json.dumps({"error": str(err)}).encode("utf-8")
            ctype = err.headers.get("Content-Type", "application/json; charset=utf-8") if err.headers else "application/json; charset=utf-8"
            self._send_bytes(err.code, body, ctype)
        except Exception as exc:
            err_body = json.dumps(
                {
                    "error": "Backend unreachable",
                    "backend": self.server.backend_url,
                    "detail": str(exc),
                },
                ensure_ascii=False,
            ).encode("utf-8")
            self._send_bytes(502, err_body, "application/json; charset=utf-8")

    # ------------------------------------------------------------------
    # Local SocietyIR v1.2 Live API Endpoints
    # ------------------------------------------------------------------

    def _handle_api_get(self, base: str, query: dict[str, list[str]]) -> bool:
        if base == "/api/societyir/schema":
            for cand in (
                DATA_DIR / "schema_catalog.json",
                SIBLING_SSINFRA / "societyir" / "schema" / "schema_catalog.json",
            ):
                if cand.is_file():
                    self._send_bytes(200, cand.read_bytes(), "application/json; charset=utf-8")
                    return True
            self._send_json(404, {"ok": False, "error": "schema_catalog.json not found"})
            return True

        if base == "/api/persondb/datasets":
            if not PERSONDB_AVAILABLE or self.server.persondb_registry is None:
                self._send_json(
                    503,
                    {
                        "ok": False,
                        "error": "PersonDB protocol module not available in local Python environment",
                        "detail": PERSONDB_IMPORT_ERROR,
                    },
                )
                return True
            try:
                listing = self.server.persondb_registry.list_datasets()
                self._send_json(200, {"ok": True, **listing})
            except Exception as exc:
                self._send_json(500, {"ok": False, "error": f"{type(exc).__name__}: {exc}"})
            return True

        if base == "/api/persondb/template.csv":
            if not PERSONDB_AVAILABLE or generate_template_csv is None:
                self._send_json(
                    503,
                    {
                        "ok": False,
                        "error": "PersonDB protocol module not available in local Python environment",
                        "detail": PERSONDB_IMPORT_ERROR,
                    },
                )
                return True
            csv_bytes = generate_template_csv().encode("utf-8-sig")
            self._send_bytes(
                200,
                csv_bytes,
                "text/csv; charset=utf-8",
                (
                    ("Content-Disposition", 'attachment; filename="persondb_template.csv"'),
                    ("Cache-Control", "no-store"),
                ),
            )
            return True

        if base.startswith("/api/personas/") and len(base) > len("/api/personas/"):
            target_pid = urllib.parse.unquote(base[len("/api/personas/"):]).strip()
            by_id = self.server.get_persona_by_id()
            hit = by_id.get(target_pid)
            if hit is None:
                self._send_json(404, {"ok": False, "error": f"Persona not found: {target_pid}"})
                return True
            self._send_json(200, {"ok": True, "pid": target_pid, "persona": hit})
            return True

        if base == "/api/personas":
            raw_flag = (query.get("raw") or query.get("full") or [""])[0].strip().lower()
            if raw_flag in ("1", "true", "yes"):
                raw, gz = self.server.load_persona_bundle_bytes()
                if "gzip" in self.headers.get("Accept-Encoding", "").lower():
                    self._send_bytes(
                        200,
                        gz,
                        "application/json; charset=utf-8",
                        (("Content-Encoding", "gzip"), ("Vary", "Accept-Encoding"), ("Cache-Control", "no-store")),
                    )
                else:
                    self._send_bytes(200, raw, "application/json; charset=utf-8", (("Cache-Control", "no-store"),))
                return True

            req_ds_id = (query.get("dataset_id") or [BUILTIN_DATASET_ID])[0].strip()
            canonical_ds_id = resolve_dataset_id(req_ds_id)

            if canonical_ds_id == BUILTIN_DATASET_ID:
                slim, records, hays = self.server._ensure_builtin_persona_index()
                meta = slim.get("metadata", {})
                facet_groups = slim.get("facet_groups", [])
                schema_columns = slim.get("schema_columns", [])
            else:
                if not PERSONDB_AVAILABLE or self.server.persondb_registry is None:
                    self._send_json(404, {"ok": False, "error": f"Unknown dataset_id: {req_ds_id}"})
                    return True
                try:
                    ds_entry = self.server.persondb_registry.get_dataset(canonical_ds_id)
                except KeyError as exc:
                    self._send_json(404, {"ok": False, "error": str(exc)})
                    return True
                records = list(ds_entry.get("records", []))
                hays = [" ".join(str(v) for v in r.values()).lower() for r in records]
                meta = {
                    "pool_id": ds_entry["dataset_id"],
                    "version": ds_entry.get("version", "external-1.0"),
                    "title_zh": ds_entry.get("name_zh", ds_entry["name"]),
                    "title_en": ds_entry["name"],
                    "total_personas": len(records),
                }
                facet_groups = []
                schema_columns = [
                    {"key": col, "label_zh": col, "label_en": col, "group": "external", "type": "string"}
                    for col in ds_entry.get("columns", [])
                ]

            total_all = len(records)
            agil = (query.get("agil") or query.get("domain") or [""])[0].strip().upper()
            q = (query.get("q") or [""])[0].strip().lower()
            role = (query.get("role") or [""])[0].strip().lower()
            city = (query.get("city_tier") or [""])[0].strip()
            province = (query.get("province") or [""])[0].strip().lower()
            industry = (query.get("industry") or [""])[0].strip().lower()
            region = (query.get("region") or [""])[0].strip().lower()
            hukou = (query.get("hukou") or [""])[0].strip().lower()
            insurance = (query.get("insurance") or [""])[0].strip().lower()
            education = (query.get("education") or [""])[0].strip()
            gender = (query.get("gender") or [""])[0].strip().lower()
            sort_by = (query.get("sort_by") or ["pid"])[0].strip() or "pid"
            sort_dir = (query.get("sort_dir") or ["asc"])[0].strip().lower()
            if sort_dir not in ("asc", "desc"):
                sort_dir = "asc"

            limit_raw = (query.get("limit") or [""])[0].strip()
            page_raw = (query.get("page") or ["1"])[0].strip()
            page_size_raw = (query.get("page_size") or [""])[0].strip()
            try:
                page = max(1, int(page_raw))
            except ValueError:
                page = 1
            if page_size_raw:
                try:
                    page_size = max(1, min(500, int(page_size_raw)))
                except ValueError:
                    page_size = 25
            elif limit_raw.isdigit() and int(limit_raw) > 0:
                page_size = max(1, min(500, int(limit_raw)))
                page = 1
            else:
                page_size = 25

            filtered: list[dict[str, Any]]
            if not (agil or q or role or city or province or industry or region or hukou or insurance or education or gender):
                filtered = records
            else:
                filtered = []
                for idx, p in enumerate(records):
                    if agil and str(p.get("agil_domain", "")).upper() != agil:
                        continue
                    if role and role not in str(p.get("role_archetype", "")).lower():
                        continue
                    if city and str(p.get("city_tier", "")) != city:
                        continue
                    if province and (
                        province not in str(p.get("province_zh", "")).lower()
                        and province not in str(p.get("province_en", "")).lower()
                        and province != str(p.get("province_code_gb2260", "")).lower()
                    ):
                        continue
                    if industry and (
                        industry not in str(p.get("gb4754_industry_zh", "")).lower()
                        and industry not in str(p.get("gb4754_industry_en", "")).lower()
                        and industry != str(p.get("gb4754_industry_code", "")).lower()
                    ):
                        continue
                    if region and (
                        region not in str(p.get("province_region_zh", "")).lower()
                        and region not in str(p.get("province_region_en", "")).lower()
                    ):
                        continue
                    if hukou and (
                        hukou not in str(p.get("hukou_type_zh", "")).lower()
                        and hukou not in str(p.get("hukou_type_en", "")).lower()
                    ):
                        continue
                    if insurance and (
                        insurance not in str(p.get("social_insurance_zh", "")).lower()
                        and insurance not in str(p.get("social_insurance_en", "")).lower()
                    ):
                        continue
                    if education and str(p.get("education", "")) != education:
                        continue
                    if gender and str(p.get("gender", "")).lower() != gender:
                        continue
                    if q and q not in hays[idx]:
                        continue
                    filtered.append(p)

            # Fast path: built-in records are already ordered by pid asc
            reverse = sort_dir == "desc"
            if not (canonical_ds_id == BUILTIN_DATASET_ID and sort_by in ("pid", "persona_id") and not reverse):
                if canonical_ds_id == BUILTIN_DATASET_ID and sort_by in ("pid", "persona_id") and reverse:
                    filtered = list(reversed(filtered))
                else:
                    def _sort_key(rec: dict[str, Any]) -> tuple[int, Any]:
                        v = rec.get(sort_by)
                        if v is None:
                            return (2, "")
                        if isinstance(v, (int, float)) and not isinstance(v, bool):
                            return (0, float(v))
                        return (1, str(v).lower())
                    filtered = sorted(filtered, key=_sort_key, reverse=reverse)

            total_filtered = len(filtered)
            total_pages = max(1, (total_filtered + page_size - 1) // page_size) if total_filtered else 1
            if page > total_pages:
                page = total_pages
            start_i = (page - 1) * page_size
            page_rows = filtered[start_i : start_i + page_size]

            self._send_json(
                200,
                {
                    "ok": True,
                    "dataset_id": canonical_ds_id,
                    "total_all": total_all,
                    "total_filtered": total_filtered,
                    "total_matched": total_filtered,
                    "returned": len(page_rows),
                    "page": page,
                    "page_size": page_size,
                    "total_pages": total_pages,
                    "sort_by": sort_by,
                    "sort_dir": sort_dir,
                    "personas": page_rows,
                    "metadata": meta,
                    "facet_groups": facet_groups,
                    "schema_columns": schema_columns,
                },
            )
            return True

        if base == "/api/societyir/traces":
            preset = (query.get("preset") or [""])[0].strip()
            demo_path = DATA_DIR / "demo_traces.json"
            if not preset and demo_path.is_file():
                self._send_bytes(200, demo_path.read_bytes(), "application/json; charset=utf-8")
                return True
            bundle = self.server.load_demo_traces()
            if preset:
                trace = (bundle.get("traces") or {}).get(preset)
                if trace is None:
                    self._send_json(404, {"ok": False, "error": f"Unknown preset trace: {preset}"})
                    return True
                self._send_json(200, {"ok": True, "preset_id": preset, "trace": trace})
                return True
            self._send_json(200, bundle)
            return True

        return False

    def _handle_api_post(self, base: str) -> bool:
        if base == "/api/societyir/broadcast":
            try:
                body = self._read_json_body()
            except Exception as exc:
                self._send_json(400, {"ok": False, "error": f"Invalid JSON payload: {exc}"})
                return True
            try:
                trace = self.server.resolve_trace_for_interview(body)
                if trace is None:
                    self._send_json(404, {"ok": False, "error": "No active or demo trace available for broadcast"})
                    return True
                resp = _synthesize_broadcast_response(self.server, trace, body)
                self._send_json(200, resp)
            except Exception as exc:
                self._send_json(422, {"ok": False, "error": f"{type(exc).__name__}: {exc}"})
            return True

        if base in ("/api/persondb/upload", "/api/persondb/sample"):
            if not PERSONDB_AVAILABLE or self.server.persondb_registry is None:
                self._send_json(
                    503,
                    {
                        "ok": False,
                        "error": "PersonDB protocol module not available in local Python environment",
                        "detail": PERSONDB_IMPORT_ERROR,
                    },
                )
                return True
            try:
                body = self._read_json_body()
            except Exception as exc:
                self._send_json(400, {"ok": False, "error": f"Invalid JSON payload: {exc}"})
                return True

            if base == "/api/persondb/upload":
                try:
                    name = str(body.get("name") or "custom_persondb").strip() or "custom_persondb"
                    fmt = str(body.get("format") or body.get("fmt") or "csv").strip().lower()
                    content = body.get("content")
                    if not isinstance(content, str):
                        raise ValueError("Field 'content' must be a UTF-8 CSV or JSON string.")
                    res = self.server.persondb_registry.register_dataset(content, name=name, fmt=fmt)
                    self._send_json(200, res)
                except ValueError as exc:
                    self._send_json(400, {"ok": False, "error": str(exc)})
                except Exception as exc:
                    self._send_json(500, {"ok": False, "error": f"{type(exc).__name__}: {exc}"})
                return True

            # /api/persondb/sample
            try:
                dataset_id = resolve_dataset_id(str(body.get("dataset_id") or BUILTIN_DATASET_ID))
                raw_n = body.get("n", 50)
                n_val = int(raw_n) if raw_n is not None else 50
                raw_pids = body.get("selected_pids")
                selected_pids = list(raw_pids) if isinstance(raw_pids, list) else None
                raw_filters = body.get("filters")
                filters = dict(raw_filters) if isinstance(raw_filters, dict) else None
                stratify_by = str(body["stratify_by"]).strip() if body.get("stratify_by") else None
                seed = int(body.get("seed", 2026))
                res = self.server.persondb_registry.sample_persondb(
                    dataset_id,
                    n=n_val,
                    selected_pids=selected_pids,
                    filters=filters,
                    stratify_by=stratify_by,
                    seed=seed,
                )
                self._send_json(200, res)
            except KeyError as exc:
                self._send_json(404, {"ok": False, "error": str(exc)})
            except ValueError as exc:
                self._send_json(400, {"ok": False, "error": str(exc)})
            except Exception as exc:
                self._send_json(500, {"ok": False, "error": f"{type(exc).__name__}: {exc}"})
            return True

        if base not in (
            "/api/societyir/nl_compile",
            "/api/societyir/run",
            "/api/societyir/shock",
            "/api/societyir/interview",
        ):
            return False
        if not SOCIETYIR_AVAILABLE:
            self._send_json(
                503,
                {
                    "ok": False,
                    "error": "SocietyIR runtime not available in local Python environment",
                    "detail": SOCIETYIR_IMPORT_ERROR,
                },
            )
            return True

        try:
            body = self._read_json_body()
        except Exception as exc:
            self._send_json(400, {"ok": False, "error": f"Invalid JSON payload: {exc}"})
            return True

        try:
            if base == "/api/societyir/nl_compile":
                if (
                    body.get("field_path")
                    and "nl_text" in body
                    and not body.get("nl_prompt")
                    and not body.get("nl_fields")
                ):
                    assert translate_nl_field_value is not None
                    field_resp = translate_nl_field_value(str(body["field_path"]), str(body["nl_text"]))
                    self._send_json(200, field_resp)
                    return True
                assert compile_nl_to_societyir is not None
                compiled_resp = compile_nl_to_societyir(body)
                self._send_json(200, compiled_resp)
                return True

            if base == "/api/societyir/run":
                assert run_schema_form_simulation is not None
                envelope = run_schema_form_simulation(body, return_envelope=True)
                trace = envelope["trace"]
                preset_id = str(trace.get("preset_id", body.get("preset_id", "custom")))
                with self.server._state_lock:
                    self.server.active_form_payload = dict(body)
                    self.server.active_traces["__active__"] = trace
                    self.server.active_traces[preset_id] = trace
                self._send_json(200, envelope)
                return True

            if base == "/api/societyir/shock":
                assert run_schema_form_simulation is not None
                with self.server._state_lock:
                    base_form = dict(self.server.active_form_payload)
                # Allow caller to override preset_id / total_ticks / overrides alongside shock parameters
                for key in ("preset_id", "total_ticks", "root_seed", "overrides", "custom_personas", "max_visual_agents"):
                    if key in body and body[key] is not None:
                        base_form[key] = body[key]
                shock_spec = body.get("shock_injection") or body.get("shock") or {
                    "tick": body.get("shock_tick", body.get("tick", 6)),
                    "kind": body.get("kind", body.get("shock_type", "rate_hike")),
                    "magnitude": body.get("magnitude", 125),
                    "label_zh": body.get("label_zh"),
                    "label_en": body.get("label_en"),
                }
                base_form["shock_injection"] = shock_spec
                envelope = run_schema_form_simulation(base_form, return_envelope=True)
                trace = envelope["trace"]
                preset_id = str(trace.get("preset_id", base_form.get("preset_id", "custom")))
                with self.server._state_lock:
                    self.server.active_form_payload = base_form
                    self.server.active_traces["__active__"] = trace
                    self.server.active_traces[preset_id] = trace
                envelope["shock_injected"] = shock_spec
                self._send_json(200, envelope)
                return True

            if base == "/api/societyir/interview":
                assert interview_agent is not None
                question = str(body.get("question", "")).strip() or "请介绍一下你当期的决策思路。"
                lang = str(body.get("lang", "zh"))
                agent_id = body.get("agent_id")
                tick = body.get("tick")

                target: dict[str, Any] | None = None
                if isinstance(body.get("agent"), dict):
                    target = body
                else:
                    target = self.server.resolve_trace_for_interview(body)

                if target is None:
                    self._send_json(404, {"ok": False, "error": "No active or demo trace available for interview"})
                    return True

                reply = interview_agent(
                    target,
                    question,
                    lang=lang,
                    agent_id=str(agent_id) if agent_id is not None else None,
                    tick=int(tick) if tick is not None else None,
                )
                self._send_json(200, reply)
                return True
        except Exception as exc:
            self._send_json(
                422,
                {
                    "ok": False,
                    "error": f"{type(exc).__name__}: {exc}",
                },
            )
            return True

        return False

    # ------------------------------------------------------------------
    # HTTP Method Dispatch
    # ------------------------------------------------------------------

    def do_GET(self) -> None:  # noqa: N802
        parsed = urllib.parse.urlsplit(self.path)
        base = parsed.path
        query = urllib.parse.parse_qs(parsed.query)

        if base == "/healthz":
            self._send_json(
                200,
                {
                    "ok": True,
                    "ui_build": "22.0",
                    "backend": self.server.backend_url,
                    "societyir_ready": SOCIETYIR_AVAILABLE,
                    "persondb_ready": PERSONDB_AVAILABLE,
                },
            )
            return
        if base.startswith("/api/") and self._handle_api_get(base, query):
            return
        if self._is_proxy_path(self.path):
            self._proxy("GET")
            return
        if base in ("/", "/index.html", "/console", "/console/"):
            if not self.server.ui_file.is_file():
                self._send_bytes(404, b"public/index.html not found", "text/plain; charset=utf-8")
                return
            self._send_bytes(200, self.server.ui_file.read_bytes(), "text/html; charset=utf-8")
            return
        # Serve static assets safely from public/ (CSS, JS, JSON, AGIL packs, results snapshots, PNG/SVG)
        rel = base.lstrip("/")
        if rel:
            candidate = (PUBLIC_DIR / rel).resolve()
            if str(candidate).startswith(str(PUBLIC_DIR)) and candidate.is_file():
                ctype, _ = mimetypes.guess_type(str(candidate))
                if candidate.suffix == ".js":
                    ctype = "application/javascript; charset=utf-8"
                elif candidate.suffix == ".css":
                    ctype = "text/css; charset=utf-8"
                elif candidate.suffix == ".json":
                    ctype = "application/json; charset=utf-8"
                elif not ctype:
                    ctype = "application/octet-stream"
                if candidate == (DATA_DIR / "persona_pool.json").resolve() and "gzip" in self.headers.get("Accept-Encoding", "").lower():
                    _, gz = self.server.load_persona_bundle_bytes()
                    self._send_bytes(
                        200,
                        gz,
                        ctype,
                        (("Content-Encoding", "gzip"), ("Vary", "Accept-Encoding")),
                    )
                    return
                self._send_bytes(200, candidate.read_bytes(), ctype)
                return
        if base.startswith("/results/"):
            self._proxy("GET")
            return
        self._send_bytes(404, b"Not Found", "text/plain; charset=utf-8")

    def do_POST(self) -> None:  # noqa: N802
        base = urllib.parse.urlsplit(self.path).path
        if base.startswith("/api/") and self._handle_api_post(base):
            return
        if self._is_proxy_path(self.path):
            self._proxy("POST")
            return
        self._send_bytes(404, b"Not Found", "text/plain; charset=utf-8")

    def do_OPTIONS(self) -> None:  # noqa: N802
        if self._is_proxy_path(self.path):
            self._proxy("OPTIONS")
            return
        self.send_response(204)
        self.send_header("Allow", "GET, POST, OPTIONS")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def log_message(self, fmt: str, *args: object) -> None:
        return


def main() -> None:
    ap = argparse.ArgumentParser(description="Serve ssinfra-ui with built-in reverse proxy and live SocietyIR v1.2 API.")
    ap.add_argument("--host", default="0.0.0.0", help="Bind host (default: 0.0.0.0)")
    ap.add_argument("--port", type=int, default=3000, help="Frontend listen port (default: 3000)")
    ap.add_argument("--backend", default="http://127.0.0.1:18080", help="ssinfra-infra backend URL (default: http://127.0.0.1:18080)")
    args = ap.parse_args()

    httpd = UIProxyServer((args.host, args.port), backend_url=args.backend, ui_file=INDEX_HTML)
    print(
        f"[ssinfra-ui] Serving v22.0 Living Pixel Micro-World Studio at http://127.0.0.1:{args.port} "
        f"(bind {args.host}:{args.port}, societyir_ready={SOCIETYIR_AVAILABLE}, persondb_ready={PERSONDB_AVAILABLE})",
        flush=True,
    )
    print(
        f"[ssinfra-ui] Static assets from {PUBLIC_DIR} | Local API /api/societyir/*, /api/personas, /api/persondb/* | "
        f"Proxying /health, /v1/*, /v2/*, /v3/* -> {httpd.backend_url}",
        flush=True,
    )
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n[ssinfra-ui] Shutting down...", flush=True)
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    main()
