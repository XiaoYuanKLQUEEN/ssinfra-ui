"""Zero-dependency Frontend Server, API Reverse Proxy & Local SocietyIR v1.2 Live Runtime for ssinfra-ui (v20.0).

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
        PersonDBRegistry,
        generate_template_csv,
    )

    PERSONDB_AVAILABLE = True
    PERSONDB_IMPORT_ERROR = ""
except Exception as _pd_exc:  # pragma: no cover - graceful fallback when persondb module absent
    PERSONDB_AVAILABLE = False
    PERSONDB_IMPORT_ERROR = str(_pd_exc)
    PersonDBRegistry = None  # type: ignore[assignment]
    generate_template_csv = None  # type: ignore[assignment]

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
        self._persona_bundle_bytes_cache: bytes | None = None
        self._persona_bundle_gzip_cache: bytes | None = None
        self.persondb_registry = self._init_persondb_registry()
        super().__init__(server_address, UIProxyHandler)

    def _init_persondb_registry(self) -> Any:
        if not PERSONDB_AVAILABLE or PersonDBRegistry is None:
            return None
        for cand in (
            DATA_DIR / "persona_pool.json",
            SIBLING_SSINFRA / "societyir" / "personas" / "persona_pool.json",
        ):
            if cand.is_file():
                return PersonDBRegistry(builtin_path=cand)
        return PersonDBRegistry()

    def load_persona_bundle_bytes(self) -> tuple[bytes, bytes]:
        if self._persona_bundle_bytes_cache is not None and self._persona_bundle_gzip_cache is not None:
            return self._persona_bundle_bytes_cache, self._persona_bundle_gzip_cache
        for cand in (
            DATA_DIR / "persona_pool.json",
            SIBLING_SSINFRA / "societyir" / "personas" / "persona_pool.json",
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

    def load_persona_bundle(self) -> dict[str, Any]:
        if self._persona_bundle_cache is not None:
            return self._persona_bundle_cache
        for cand in (
            DATA_DIR / "persona_pool.json",
            SIBLING_SSINFRA / "societyir" / "personas" / "persona_pool.json",
        ):
            if cand.is_file():
                self._persona_bundle_cache = json.loads(cand.read_text(encoding="utf-8"))
                return self._persona_bundle_cache
        return {"metadata": {}, "personas": []}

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

        if base == "/api/personas":
            bundle = self.server.load_persona_bundle()
            agil = (query.get("agil") or query.get("domain") or [""])[0].strip().upper()
            q = (query.get("q") or [""])[0].strip().lower()
            role = (query.get("role") or [""])[0].strip().lower()
            city = (query.get("city_tier") or [""])[0].strip()
            limit_raw = (query.get("limit") or [""])[0].strip()

            if not (agil or q or role or city or limit_raw):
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

            personas = list(bundle.get("personas", []))
            filtered = []
            for p in personas:
                if agil and str(p.get("agil_domain", "")).upper() != agil:
                    continue
                if role and role not in str(p.get("role_archetype", "")).lower():
                    continue
                if city and str(p.get("city_tier", "")) != city:
                    continue
                if q:
                    hay = " ".join(
                        str(p.get(k, ""))
                        for k in (
                            "pid",
                            "context",
                            "context_zh",
                            "context_en",
                            "persona_id",
                            "name_zh",
                            "name_en",
                            "city_zh",
                            "city_en",
                            "education_zh",
                            "occupation_zh",
                            "occupation_en",
                            "role_archetype",
                            "city_tier",
                            "bio_zh",
                            "bio_en",
                            "decision_motto_zh",
                            "decision_motto_en",
                        )
                    ).lower()
                    if q not in hay:
                        continue
                filtered.append(p)

            total_matched = len(filtered)
            if limit_raw.isdigit() and int(limit_raw) > 0:
                filtered = filtered[: int(limit_raw)]
            self._send_json(
                200,
                {
                    "ok": True,
                    "metadata": bundle.get("metadata", {}),
                    "total_matched": total_matched,
                    "returned": len(filtered),
                    "personas": filtered,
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
                dataset_id = str(body.get("dataset_id") or "china_census_cfps_1000").strip()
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
                    "ui_build": "20.0",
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
        f"[ssinfra-ui] Serving v20.0 Living Pixel Micro-World Studio at http://127.0.0.1:{args.port} "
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
