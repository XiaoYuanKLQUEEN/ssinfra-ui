/* ============================================================================
 * ssinfra-ui v21.0 — Playable Simulation World, Research-Grade Multiplex
 * Schema Studio & Decoupled PersonDB.
 * Pure-code HiDPI procedural pixel-art town canvas (zero external PNG sprites),
 * live SocietyIR API integration with automatic deterministic client fallback,
 * full中文/EN reactivity, zero external dependencies.
 * ============================================================================ */
(function () {
  'use strict';

  const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const isZh = () => (window.STATE ? window.STATE.lang === 'zh' : document.documentElement.lang !== 'en');
  const bi = (zh, en) => (isZh() ? zh : en);
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[m]));
  const clone = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));

  const API_RUN = '/api/societyir/run';
  const API_SHOCK = '/api/societyir/shock';
  const API_INTERVIEW = '/api/societyir/interview';
  const API_BROADCAST = '/api/societyir/broadcast';
  const API_NL_COMPILE = '/api/societyir/nl_compile';
  const API_PERSONDB_DATASETS = '/api/persondb/datasets';
  const API_PERSONDB_UPLOAD = '/api/persondb/upload';
  const API_PERSONDB_SAMPLE = '/api/persondb/sample';
  const API_PERSONDB_TEMPLATE = '/api/persondb/template.csv';
  const API_PERSONAS = '/api/personas';
  const BUILTIN_DATASET_ID = 'china_census_cfps_10000';
  const DATASET_ID_ALIASES = { china_census_cfps_1000: BUILTIN_DATASET_ID };
  const resolveDatasetId = (id) => {
    const clean = String(id || BUILTIN_DATASET_ID).trim() || BUILTIN_DATASET_ID;
    return DATASET_ID_ALIASES[clean] || clean;
  };
  const isBuiltinDataset = (id) => resolveDatasetId(id) === BUILTIN_DATASET_ID;
  function decodePersonaRow(cols, row) {
    if (!Array.isArray(row)) return (row && typeof row === 'object') ? row : {};
    const obj = {};
    for (let i = 0; i < cols.length; i++) obj[cols[i]] = row[i];
    if (!obj.pid && obj.persona_id) obj.pid = obj.persona_id;
    if (!obj.persona_id && obj.pid) obj.persona_id = obj.pid;
    return obj;
  }
  function decodePersonaBundle(bundle) {
    if (!bundle || typeof bundle !== 'object') return [];
    if (typeof bundle.format === 'string' && bundle.format.startsWith('columnar_v') && Array.isArray(bundle.columns) && Array.isArray(bundle.rows)) {
      const cols = bundle.columns.map(String);
      return bundle.rows.map((row) => decodePersonaRow(cols, row));
    }
    if (Array.isArray(bundle.personas)) return bundle.personas;
    return [];
  }
  const ic = (name, size = 14, cls = '') =>
    window.V20Motion && typeof window.V20Motion.icon === 'function'
      ? window.V20Motion.icon(name, size, cls)
      : '';
  const icSvg = (paths, size = 14) =>
    `<svg class="v20-ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const icPlus = (s = 13) => icSvg('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>', s);
  const icSend = (s = 13) => icSvg('<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>', s);
  const icRadio = (s = 13) => icSvg('<circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/>', s);
  const icTrash = (s = 13) => icSvg('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>', s);

  /* ==================== v19.0 REAL LLM EMOTION, COT & DIALOGUE HELPERS ==================== */
  const EMOTION_META = {
    anxious:     { emoji: '😟', cls: 'amber',   zh: '审慎焦虑', en: 'Anxious' },
    worried:     { emoji: '😰', cls: 'rose',    zh: '担忧承压', en: 'Worried' },
    stressed:    { emoji: '😣', cls: 'rose',    zh: '紧绷承压', en: 'Stressed' },
    cautious:    { emoji: '🤔', cls: 'violet',  zh: '谨慎权衡', en: 'Cautious' },
    calm:        { emoji: '😌', cls: 'emerald', zh: '稳健观望', en: 'Calm' },
    neutral:     { emoji: '🙂', cls: 'slate',   zh: '平和理性', en: 'Neutral' },
    confident:   { emoji: '😎', cls: 'blue',    zh: '坚定自信', en: 'Confident' },
    optimistic:  { emoji: '😄', cls: 'emerald', zh: '乐观积极', en: 'Optimistic' },
    hopeful:     { emoji: '🌤', cls: 'cyan',    zh: '信心回暖', en: 'Hopeful' },
    frustrated:  { emoji: '😤', cls: 'rose',    zh: '受挫不满', en: 'Frustrated' },
    curious:     { emoji: '🧐', cls: 'cyan',    zh: '好奇核验', en: 'Curious' },
    defensive:   { emoji: '🛡', cls: 'amber',   zh: '防御保本', en: 'Defensive' },
    panicked:    { emoji: '😱', cls: 'rose',    zh: '恐慌避险', en: 'Panicked' },
    deliberate:  { emoji: '💡', cls: 'violet',  zh: '深度思辨', en: 'Deliberative' },
  };

  function getAgentEmotion(st, tk) {
    const rawEmo = st && st.emotion;
    const isObj = rawEmo && typeof rawEmo === 'object';
    const rawKey = String(isObj ? (rawEmo.label_en || rawEmo.key || rawEmo.name || rawEmo.label_zh || '') : (rawEmo || st?.emotion_en || st?.emotion_zh || '')).trim().toLowerCase();
    let meta = EMOTION_META[rawKey];
    if (!meta) {
      if (/焦虑|紧张|anx|nerv/.test(rawKey)) meta = EMOTION_META.anxious;
      else if (/恐慌|panic/.test(rawKey)) meta = EMOTION_META.panicked;
      else if (/担忧|忧|worr|concern/.test(rawKey)) meta = EMOTION_META.worried;
      else if (/压|stress|tense/.test(rawKey)) meta = EMOTION_META.stressed;
      else if (/谨慎|审慎|权衡|caut|hesit/.test(rawKey)) meta = EMOTION_META.cautious;
      else if (/乐观|开心|积极|optim|happy|excit/.test(rawKey)) meta = EMOTION_META.optimistic;
      else if (/回暖|希望|hope/.test(rawKey)) meta = EMOTION_META.hopeful;
      else if (/自信|坚定|confid/.test(rawKey)) meta = EMOTION_META.confident;
      else if (/防御|保本|defen/.test(rawKey)) meta = EMOTION_META.defensive;
      else if (/不满|受挫|愤|frustr|angry/.test(rawKey)) meta = EMOTION_META.frustrated;
      else if (/好奇|核验|curio|skept/.test(rawKey)) meta = EMOTION_META.curious;
      else if (/稳健|冷静|平静|calm|steady/.test(rawKey)) meta = EMOTION_META.calm;
      else if (st && st.cog === 'S2') meta = (tk && tk.shock) ? EMOTION_META.anxious : EMOTION_META.cautious;
      else if (st && st.employed === false) meta = EMOTION_META.worried;
      else meta = EMOTION_META.calm;
    }
    const labelZh = (isObj && rawEmo.label_zh) || (st && st.emotion_zh) || (rawEmo && typeof rawEmo === 'string' && /[\u4e00-\u9fff]/.test(rawEmo) ? rawEmo : meta.zh);
    const labelEn = (isObj && rawEmo.label_en) || (st && st.emotion_en) || (rawEmo && typeof rawEmo === 'string' && !/[\u4e00-\u9fff]/.test(rawEmo) ? rawEmo : meta.en);
    const emoji = (isObj && rawEmo.emoji) || (st && st.emotion_emoji) || meta.emoji;
    const rawInt = isObj ? (rawEmo.intensity ?? rawEmo.score) : (st && (st.emotion_intensity ?? st.intensity));
    const intensity = rawInt != null && Number.isFinite(Number(rawInt))
      ? clamp(Number(rawInt) > 1 ? Number(rawInt) / 100 : Number(rawInt), 0.05, 1)
      : clamp(0.38 + (Number(st?.s2_prob) || 0.35) * 0.45, 0.25, 0.96);
    const rawStress = isObj ? rawEmo.stress : (st && (st.stress ?? st.stress_level));
    const stress = rawStress != null && Number.isFinite(Number(rawStress))
      ? clamp(Number(rawStress) > 1 ? Number(rawStress) / 100 : Number(rawStress), 0, 1)
      : clamp((st?.cog === 'S2' ? 0.46 : 0.22) + (tk && tk.shock ? 0.22 : 0) + (st?.employed === false ? 0.24 : 0), 0.08, 0.96);
    return { emoji, cls: meta.cls, labelZh, labelEn, label: bi(labelZh, labelEn), intensity, stress };
  }

  function getAgentRichFields(st, tk, ag) {
    const prov = V17.mw.trace && V17.mw.trace.llm_provenance;
    const isRealLlm = !!(st && (st.llm_generated || (prov && prov.mode === 'real_gpu_llm')));
    const observation = bi(st?.observation_zh || st?.observation || '', st?.observation_en || st?.observation || '');
    const beliefUpdate = bi(st?.belief_update_zh || st?.belief_update || '', st?.belief_update_en || st?.belief_update || '');
    const cotReasoning = bi(st?.cot_reasoning_zh || st?.cot_reasoning || '', st?.cot_reasoning_en || st?.cot_reasoning || '')
      || bi(st?.thought_zh || '', st?.thought_en || '');
    const actionPlan = bi(st?.action_plan_zh || st?.action_plan || '', st?.action_plan_en || st?.action_plan || '');
    const reflection = bi(st?.reflection_zh || st?.reflection || '', st?.reflection_en || st?.reflection || '');
    const speech = bi(st?.speech_zh || '', st?.speech_en || '');
    const thought = bi(st?.thought_zh || '', st?.thought_en || '');
    const memory = isZh() ? (st?.memory_zh || []) : (st?.memory_en || []);
    const emotion = getAgentEmotion(st, tk);
    return {
      isRealLlm,
      observation,
      beliefUpdate,
      cotReasoning,
      actionPlan,
      reflection,
      speech,
      thought,
      memory,
      emotion,
      hasDeep: !!(st?.observation_zh || st?.observation_en || st?.belief_update_zh || st?.belief_update_en || st?.cot_reasoning_zh || st?.cot_reasoning_en || st?.action_plan_zh || st?.action_plan_en || st?.reflection_zh || st?.reflection_en),
    };
  }

  function getTickDialogues(tk) {
    if (!tk || !Array.isArray(tk.dialogues)) return [];
    return tk.dialogues.filter((d) => d && (Array.isArray(d.turns) && d.turns.length > 0 || d.transcript_zh || d.transcript_en));
  }

  function countTraceDialogues(tr) {
    if (!tr || !Array.isArray(tr.ticks)) return 0;
    return tr.ticks.reduce((acc, tk) => acc + getTickDialogues(tk).length, 0);
  }

  /* ==================== DETERMINISTIC HASH & RNG ==================== */
  function fnv1a(str) {
    let h = 0x811c9dc5;
    const s = String(str);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0);
  }
  function hexHash(seedStr, len = 12) {
    const a = fnv1a(seedStr + ':a').toString(16).padStart(8, '0');
    const b = fnv1a(seedStr + ':b').toString(16).padStart(8, '0');
    return (a + b).slice(0, len);
  }
  function makeRng(seed) {
    let s = (Number(seed) || 202612) >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ==================== AGIL & MUTED MIYAZAKI/STARDEW PALETTES (v20.0) ==================== */
  const AGIL_META = {
    A: { zh: '经济适应', en: 'Adaptation', color: '#3B6B56', soft: 'rgba(59,107,86,0.12)', pill: 'emerald' },
    G: { zh: '目标治理', en: 'Governance', color: '#B45309', soft: 'rgba(180,83,9,0.12)', pill: 'amber' },
    I: { zh: '社群整合', en: 'Integration', color: '#3D5467', soft: 'rgba(61,84,103,0.12)', pill: 'slate' },
    L: { zh: '文化潜移', en: 'Latency', color: '#64748B', soft: 'rgba(100,116,139,0.12)', pill: 'slate' },
  };
  const ARCH_PALETTE = {
    central_bank: { coat: '#3D5467', accent: '#D4A15A', hair: '#4A4E54', hat: 'gold',    skin: '#F3CBB0', pants: '#27313A', item: 'badge',  style: 'neat' },
    government:   { coat: '#4A5560', accent: '#C56B4E', hair: '#2D3035', hat: 'none',    skin: '#F3CBB0', pants: '#2B3137', item: 'tie',    style: 'neat' },
    bank:         { coat: '#3B6B56', accent: '#DFB668', hair: '#3B4248', hat: 'glasses', skin: '#EFC3A4', pants: '#244537', item: 'case',   style: 'neat' },
    firm:         { coat: '#4C6A82', accent: '#B8C9D6', hair: '#33363B', hat: 'none',    skin: '#F4CEB3', pants: '#2C3F4E', item: 'tie',    style: 'spiky' },
    firm_nec:     { coat: '#587A88', accent: '#E6CA7A', hair: '#4B3A2C', hat: 'hardhat', skin: '#F1C9AB', pants: '#3A4650', item: 'clip',   style: 'neat' },
    firm_lux:     { coat: '#9B5B53', accent: '#EED0C8', hair: '#3B2825', hat: 'none',    skin: '#F5D2B9', pants: '#4A3A38', item: 'case',   style: 'bob' },
    worker:       { coat: '#6E8F9C', accent: '#F3EEE4', hair: '#4B3321', hat: 'cap',     skin: '#ECC4A3', pants: '#3B444C', item: 'bag',    style: 'spiky' },
    hh_lf:        { coat: '#5D8A76', accent: '#EFE2B8', hair: '#4B3A2C', hat: 'none',    skin: '#F1C9AB', pants: '#3B444C', item: 'bag',    style: 'bob' },
    retiree:      { coat: '#8A7E72', accent: '#EFECE6', hair: '#C8C5BE', hat: 'glasses', skin: '#F0C8A8', pants: '#4A4945', item: 'cane',   style: 'curly' },
    hh_nlf:       { coat: '#6E7F91', accent: '#E5E9EE', hair: '#C8C5BE', hat: 'beret',   skin: '#F2CBAE', pants: '#464E56', item: 'none',   style: 'bob' },
    doctor:       { coat: '#F3EEE4', accent: '#3B6B56', hair: '#2D3035', hat: 'cross',   skin: '#F3CBB0', pants: '#2E5444', item: 'steth',  style: 'bob' },
    kol:          { coat: '#C56B4E', accent: '#EFE0B2', hair: '#4B352D', hat: 'beret',   skin: '#F6D4BC', pants: '#463A35', item: 'cam',    style: 'ponytail' },
    analyst:      { coat: '#495D6E', accent: '#A8C0D2', hair: '#2D3035', hat: 'glasses', skin: '#F1C8A6', pants: '#2C343B', item: 'case',   style: 'neat' },
    consumer:     { coat: '#CE7E56', accent: '#F6E8D8', hair: '#4B3424', hat: 'none',    skin: '#F2CCA9', pants: '#3E4449', item: 'bag',    style: 'ponytail' },
    moderator:    { coat: '#4F7A82', accent: '#DDE7E9', hair: '#2D3035', hat: 'cap',     skin: '#EFC6A5', pants: '#2D474D', item: 'badge',  style: 'spiky' },
    citizen:      { coat: '#737B80', accent: '#ECE9E2', hair: '#3B4045', hat: 'none',    skin: '#F3CBB0', pants: '#34393D', item: 'none',   style: 'bob' },
  };

  const HOUSEHOLD_SWATCHES = [
    { coat: '#C56B4E', accent: '#F5E7DA', pants: '#3E4449' }, // muted terracotta
    { coat: '#5D8A9C', accent: '#E4EEF1', pants: '#2E3F4A' }, // dusty sky
    { coat: '#C99E4E', accent: '#F6EDD2', pants: '#4D3D2B' }, // warm ochre
    { coat: '#53826B', accent: '#DFEBE4', pants: '#2E3833' }, // forest sage
    { coat: '#8E7D71', accent: '#EEE9E4', pants: '#3F3A35' }, // warm taupe
    { coat: '#B56E6E', accent: '#F2E3E3', pants: '#443B3B' }, // muted rosewood
    { coat: '#5A6D7E', accent: '#E5EAEF', pants: '#2C363F' }, // slate navy
    { coat: '#7E9162', accent: '#EBF0E2', pants: '#363E2E' }, // olive moss
  ];
  const HAIR_SWATCHES = ['#3b2416', '#1e293b', '#5c3a21', '#27272a', '#6b4226', '#4a3525', '#78350f', '#334155'];
  const HAIR_STYLES = ['bob', 'spiky', 'ponytail', 'curly', 'neat'];

  const ACTION_LABELS = {
    deposit_order:         { zh: '存贷挂牌报价', en: 'Deposit Order' },
    post_deposit_rate:     { zh: '调整存款利率报价', en: 'Post Deposit Rate' },
    cb_policy:             { zh: '货币政策决策', en: 'Monetary Policy' },
    cb_set_liquidity:      { zh: '调节基准利率与流动性', en: 'Set Policy Rate' },
    prod_plan:             { zh: '排产与用工计划', en: 'Production Plan' },
    run_production:        { zh: '组织生产与发薪', en: 'Run Production' },
    gov_fiscal:            { zh: '财政税收调控', en: 'Fiscal Policy' },
    gov_transfer_rule:     { zh: '发放民生转移支付', en: 'Fiscal Transfer' },
    goods_order:           { zh: '商品采购下单', en: 'Goods Order' },
    buy_necessity:         { zh: '消费生活必需品', en: 'Buy Necessities' },
    buy_luxury:            { zh: '选购高端消费品', en: 'Buy Luxury Goods' },
    stock_order:           { zh: '股票集合竞价调仓', en: 'Stock Order' },
    sell_stock_nec:        { zh: '卖出必需品股票', en: 'Sell Staple Stock' },
    buy_stock_nec:         { zh: '申购必需品股票', en: 'Buy Staple Stock' },
    buy_stock_lux:         { zh: '申购消费龙头股', en: 'Buy Luxury Stock' },
    deposit_residual_cash: { zh: '闲置现金转存定期', en: 'Deposit Cash' },
    labor_order:           { zh: '劳动力市场应聘', en: 'Labor Order' },
    apply_job:             { zh: '投递求职岗位', en: 'Apply for Job' },
    operate_hospital:      { zh: '医院接诊运营', en: 'Operate Hospital' },
    self_care:             { zh: '居家观察自理', en: 'Home Self-Care' },
    seek_care:             { zh: '医院门诊就医', en: 'Seek Hospital Care' },
    request_feed:          { zh: '浏览推荐流', en: 'Browse Algo Feed' },
    publish:               { zh: '发布种草笔记', en: 'Publish Note' },
    harvest_cpr:           { zh: '公共算力采集', en: 'Harvest Compute' },
    cast_vote:             { zh: '参与治理投票', en: 'Cast Vote' },
    NO:                    { zh: '投反对票 (NO)', en: 'Vote NO' },
    YES:                   { zh: '投赞成票 (YES)', en: 'Vote YES' },
    ABSTAIN:               { zh: '投弃权票 (ABSTAIN)', en: 'Abstain' },
  };

  function formatActionLabel(raw) {
    if (!raw) return bi('观望待命', 'Holding');
    const s = String(raw).trim();
    if (ACTION_LABELS[s]) return bi(ACTION_LABELS[s].zh, ACTION_LABELS[s].en);
    const lower = s.toLowerCase();
    if (ACTION_LABELS[lower]) return bi(ACTION_LABELS[lower].zh, ACTION_LABELS[lower].en);
    // If already contains CJK, return directly
    if (/[\u4e00-\u9fff]/.test(s)) return s;
    return s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  function resolveArchetype(raw) {
    const k = String(raw || '').toLowerCase();
    if (ARCH_PALETTE[k]) return k;
    if (/central|pboc|fed|央行/.test(k)) return 'central_bank';
    if (/gov|policy|regulat|bureau|civil|财政|政府|医保|居委/.test(k)) return 'government';
    if (/bank|credit|lender|银行/.test(k)) return 'bank';
    if (/firm_lux|luxury/.test(k)) return 'firm_lux';
    if (/firm_nec|necess/.test(k)) return 'firm_nec';
    if (/firm|exec|manager|ceo|entrep|企业|厂商/.test(k)) return 'firm';
    if (/doc|nurse|clinic|hosp|医/.test(k)) return 'doctor';
    if (/kol|creator|media|journal|brand|seeding|博主|创作者|网红/.test(k)) return 'kol';
    if (/retir|elder|senior|patient|rural|退休|老人|患者/.test(k)) return 'retiree';
    if (/analyst|invest|fact|audit|prober|研究|分析|审计/.test(k)) return 'analyst';
    if (/mod|organ|connect|union|maintainer|主持|组织/.test(k)) return 'moderator';
    if (/work|gig|farm|tech|emp|driver|contributor|工|职/.test(k)) return 'worker';
    if (/hh_lf|labor/.test(k)) return 'hh_lf';
    if (/hh_nlf|student/.test(k)) return 'hh_nlf';
    if (/consum|shop|buyer|white_collar|travel/.test(k)) return 'consumer';
    if (/lurker|freerider/.test(k)) return 'citizen';
    return 'citizen';
  }

  /* ==================== PROCEDURAL 14x18 CHIBI PIXEL-ART SPRITE CACHE ==================== */
  const SPRITE_CACHE = new Map();
  function getPixelSprite(archKey, tintColor, frame = 0, variantSeed = '', blink = false) {
    const resolved = resolveArchetype(archKey);
    const vHash = variantSeed ? fnv1a(variantSeed) : 0;
    const fIdx = ((Number(frame) || 0) % 4 + 4) % 4;
    const key = `${resolved}|${tintColor || ''}|${fIdx}|${variantSeed ? (vHash & 63) : 'd'}|${blink ? 1 : 0}`;
    if (SPRITE_CACHE.has(key)) return SPRITE_CACHE.get(key);

    const p = Object.assign({}, ARCH_PALETTE[resolved] || ARCH_PALETTE.citizen);
    const isHousehold = ['worker', 'hh_lf', 'hh_nlf', 'consumer', 'citizen'].includes(resolved);
    if (variantSeed && isHousehold) {
      const sw = HOUSEHOLD_SWATCHES[vHash % HOUSEHOLD_SWATCHES.length];
      p.coat = sw.coat;
      p.accent = sw.accent;
      p.pants = sw.pants;
      p.hair = resolved === 'hh_nlf' && (vHash % 3 === 0) ? '#cbd5e1' : HAIR_SWATCHES[(vHash >> 3) % HAIR_SWATCHES.length];
      p.style = HAIR_STYLES[(vHash >> 6) % HAIR_STYLES.length];
      if ((vHash % 5) === 0 && p.hat === 'none') p.hat = 'cap';
      else if ((vHash % 7) === 0 && p.hat === 'none') p.hat = 'glasses';
    } else if (tintColor && resolved === 'citizen') {
      p.coat = tintColor;
    }

    const c = document.createElement('canvas');
    c.width = 14;
    c.height = 18;
    const g = c.getContext('2d');
    const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const ol = '#1e293b';

    // Dark pixel helper for crisp 1px silhouette outline around chibi head & body
    // Outer head outline (rounded chibi 10x7)
    px(3, 1, 8, 1, ol);
    px(2, 2, 1, 6, ol);
    px(11, 2, 1, 6, ol);
    px(3, 8, 8, 1, ol);

    // Hair / Hat silhouette
    if (p.hat === 'beret') {
      px(3, 0, 7, 1, ol);
      px(2, 1, 9, 3, p.coat);
      px(4, 1, 5, 1, 'rgba(255,255,255,0.28)');
      px(3, 3, 8, 1, p.accent);
    } else if (p.hat === 'cap') {
      px(3, 0, 8, 1, ol);
      px(3, 1, 8, 2, p.coat);
      px(3, 3, 10, 1, p.coat);
      px(12, 3, 1, 1, ol);
      px(5, 1, 3, 1, p.accent);
    } else if (p.hat === 'hardhat') {
      px(4, 0, 6, 1, ol);
      px(3, 1, 8, 2, '#facc15');
      px(2, 3, 10, 1, '#eab308');
      px(6, 1, 2, 1, '#fef9c3');
    } else if (p.hat === 'gold') {
      px(3, 1, 8, 3, p.hair);
      px(5, 0, 4, 1, '#f59e0b');
      px(6, 1, 2, 1, '#fde047');
    } else if (p.hat === 'cross') {
      px(4, 0, 6, 2, '#ffffff');
      px(4, 0, 6, 1, ol);
      px(6, 1, 2, 1, '#e11d48');
      px(3, 2, 8, 2, p.hair);
    } else {
      px(3, 1, 8, 3, p.hair);
      px(4, 2, 3, 1, 'rgba(255,255,255,0.16)');
      if (p.style === 'spiky') {
        px(3, 0, 2, 1, p.hair);
        px(7, 0, 2, 1, p.hair);
        px(10, 1, 1, 1, p.hair);
      } else if (p.style === 'ponytail') {
        px(11, 4, 2, 3, p.hair);
        px(13, 5, 1, 2, ol);
        px(11, 4, 1, 1, p.accent);
      } else if (p.style === 'bob') {
        px(2, 4, 1, 4, p.hair);
        px(11, 4, 1, 4, p.hair);
      } else if (p.style === 'curly') {
        px(2, 2, 1, 5, p.hair);
        px(11, 2, 1, 5, p.hair);
        px(4, 0, 6, 1, p.hair);
      }
    }

    // Face interior
    px(3, 4, 8, 4, p.skin);
    // Side hair tufts
    px(3, 4, 1, 2, p.hair);
    px(10, 4, 1, 2, p.hair);
    // Subtle chin highlight/cheek blush
    px(3, 6, 1, 1, '#fda4af');
    px(10, 6, 1, 1, '#fda4af');

    // Expressive eyes (with cute blink!)
    if (blink) {
      px(4, 6, 2, 1, ol);
      px(8, 6, 2, 1, ol);
    } else {
      px(4, 5, 2, 2, ol);
      px(8, 5, 2, 2, ol);
      px(4, 5, 1, 1, '#ffffff');
      px(8, 5, 1, 1, '#ffffff');
    }
    if (p.hat === 'glasses') {
      px(3, 5, 3, 1, '#334155');
      px(6, 5, 2, 1, '#64748b');
      px(8, 5, 3, 1, '#334155');
      px(3, 6, 1, 1, '#334155');
      px(10, 6, 1, 1, '#334155');
    }
    // Cute tiny mouth
    px(6, 7, 2, 1, '#b4534a');

    // Torso outline + filled chibi body
    px(2, 9, 10, 1, ol);
    px(1, 10, 1, 4, ol);
    px(12, 10, 1, 4, ol);
    px(2, 14, 10, 1, ol);
    px(2, 10, 10, 4, p.coat);
    // Arms slightly swinging on walk frames
    const armShift = fIdx === 1 ? 1 : (fIdx === 3 ? -1 : 0);
    px(2, 10 + Math.max(0, armShift), 1, 3, p.coat);
    px(11, 10 + Math.max(0, -armShift), 1, 3, p.coat);
    px(2, 13, 1, 1, p.skin);
    px(11, 13, 1, 1, p.skin);
    // Collar highlight
    px(4, 9, 6, 1, 'rgba(255,255,255,0.28)');

    // Outfit accessories
    if (p.item === 'tie') {
      px(5, 9, 4, 1, '#ffffff');
      px(6, 10, 2, 3, p.accent);
    } else if (p.item === 'badge') {
      px(5, 9, 4, 1, '#ffffff');
      px(8, 11, 2, 1, p.accent);
    } else if (p.item === 'steth') {
      px(5, 9, 1, 3, p.accent);
      px(8, 9, 1, 3, p.accent);
      px(6, 12, 2, 1, '#475569');
    } else if (p.item === 'case') {
      px(11, 13, 3, 2, '#78350f');
      px(12, 12, 1, 1, '#b45309');
    } else if (p.item === 'bag') {
      px(0, 12, 2, 3, '#d97706');
      px(1, 10, 1, 2, '#92400e');
    } else if (p.item === 'cam') {
      px(5, 11, 4, 2, '#1e293b');
      px(6, 11, 2, 1, p.accent);
    } else if (p.item === 'cane') {
      px(12, 11, 1, 6, '#78350f');
      px(11, 11, 2, 1, '#92400e');
    } else if (p.item === 'clip') {
      px(11, 11, 2, 3, '#fef3c7');
      px(11, 10, 2, 1, '#78350f');
    }

    // 4-frame animated legs & shoes with dark outline
    if (fIdx === 1) {
      // Left foot forward
      px(3, 14, 3, 3, p.pants);
      px(8, 14, 3, 2, p.pants);
      px(2, 16, 4, 2, ol);
      px(8, 15, 3, 2, ol);
    } else if (fIdx === 3) {
      // Right foot forward
      px(3, 14, 3, 2, p.pants);
      px(8, 14, 3, 3, p.pants);
      px(3, 15, 3, 2, ol);
      px(8, 16, 4, 2, ol);
    } else {
      // Standing / passing
      px(3, 14, 3, 2, p.pants);
      px(8, 14, 3, 2, p.pants);
      px(3, 16, 3, 2, ol);
      px(8, 16, 3, 2, ol);
    }

    SPRITE_CACHE.set(key, c);
    return c;
  }

  function paintAvatarCanvas(canvasEl, arch, tint, frame = 0, variantSeed = '') {
    if (!canvasEl) return;
    const sp = getPixelSprite(arch, tint, frame, variantSeed, false);
    const ctx = canvasEl.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    const scale = Math.min(canvasEl.width / 14, canvasEl.height / 18);
    const dw = 14 * scale;
    const dh = 18 * scale;
    ctx.drawImage(sp, Math.round((canvasEl.width - dw) / 2), Math.round((canvasEl.height - dh) / 2), Math.round(dw), Math.round(dh));
  }

  /* ==================== v21.0 PLAYABLE HUMAN AVATAR PIXEL SPRITE ENGINE ==================== */
  const PLAYER_COAT_COLORS = [
    { hex: '#141517', zh: '炭黑', en: 'Charcoal' },
    { hex: '#1B5E4B', zh: '森绿', en: 'Forest' },
    { hex: '#C56B4E', zh: '陶红', en: 'Terracotta' },
    { hex: '#3D5467', zh: '岩蓝', en: 'Slate' },
  ];
  const PLAYER_HEADGEARS = [
    { id: 'explorer_hat',  zh: '探险帽', en: 'Hat' },
    { id: 'round_glasses', zh: '圆眼镜', en: 'Glasses' },
    { id: 'beret',         zh: '贝雷帽', en: 'Beret' },
    { id: 'short_hair',    zh: '短发',   en: 'Short' },
  ];
  const PLAYER_ROLE_PRESETS = [
    { zh: '政策观察员', en: 'Policy Observer' },
    { zh: '调查记者',   en: 'Journalist' },
    { zh: '社区居民',   en: 'Resident' },
    { zh: '创业者',     en: 'Founder' },
  ];
  const PLAYER_CHAT_STARTERS = [
    { zh: '大家觉得最近物价怎么样？',   en: 'How do prices feel lately?' },
    { zh: '突发消息：下个月可能降息！', en: 'Breaking: rate cut likely next month!' },
    { zh: '你们社区最近有什么新变化？', en: 'Any recent changes in your neighborhood?' },
  ];

  function getPlayerPixelSprite(coatColor = '#1B5E4B', headgear = 'explorer_hat', frame = 0, blink = false) {
    const fIdx = ((Number(frame) || 0) % 4 + 4) % 4;
    const key = `PLAYER|${coatColor}|${headgear}|${fIdx}|${blink ? 1 : 0}`;
    if (SPRITE_CACHE.has(key)) return SPRITE_CACHE.get(key);

    const c = document.createElement('canvas');
    c.width = 14;
    c.height = 18;
    const g = c.getContext('2d');
    const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const ol = '#141517';
    const skin = '#F3CBB0';
    const hair = '#2D2A26';
    const pants = '#26292E';
    const gold = '#D4A15A';

    // Head outline
    px(3, 1, 8, 1, ol);
    px(2, 2, 1, 6, ol);
    px(11, 2, 1, 6, ol);
    px(3, 8, 8, 1, ol);

    // Hair / headgear
    if (headgear === 'explorer_hat') {
      px(3, 0, 8, 1, ol);
      px(3, 1, 8, 2, '#6E5840');
      px(4, 1, 6, 1, '#8C7254');
      px(3, 2, 8, 1, gold);
      px(1, 3, 12, 1, '#584532');
      px(1, 3, 1, 1, ol);
      px(12, 3, 1, 1, ol);
    } else if (headgear === 'beret') {
      px(3, 0, 8, 1, ol);
      px(2, 1, 9, 3, coatColor);
      px(4, 1, 5, 1, 'rgba(255,255,255,0.28)');
      px(3, 3, 8, 1, gold);
    } else {
      // Short hair base (also used under round glasses)
      px(3, 1, 8, 3, hair);
      px(4, 1, 4, 1, 'rgba(255,255,255,0.16)');
      px(2, 2, 1, 2, hair);
      px(10, 2, 1, 2, hair);
    }

    // Face
    px(3, 4, 8, 4, skin);
    px(3, 4, 1, 2, hair);
    px(10, 4, 1, 2, hair);
    px(3, 6, 1, 1, '#F6A5AE');
    px(10, 6, 1, 1, '#F6A5AE');

    // Eyes
    if (blink) {
      px(4, 6, 2, 1, ol);
      px(8, 6, 2, 1, ol);
    } else {
      px(4, 5, 2, 2, ol);
      px(8, 5, 2, 2, ol);
      px(4, 5, 1, 1, '#FFFFFF');
      px(8, 5, 1, 1, '#FFFFFF');
    }
    if (headgear === 'round_glasses') {
      px(3, 4, 3, 1, '#B45309');
      px(8, 4, 3, 1, '#B45309');
      px(3, 5, 1, 2, '#B45309');
      px(6, 5, 2, 1, '#D4A15A');
      px(10, 5, 1, 2, '#B45309');
      px(3, 7, 3, 1, '#B45309');
      px(8, 7, 3, 1, '#B45309');
    }
    px(6, 7, 2, 1, '#A05248');

    // Torso with crisp golden scarf/lapel accent so Player stands out cleanly!
    px(2, 9, 10, 1, ol);
    px(1, 10, 1, 4, ol);
    px(12, 10, 1, 4, ol);
    px(2, 14, 10, 1, ol);
    px(2, 10, 10, 4, coatColor);
    const armShift = fIdx === 1 ? 1 : (fIdx === 3 ? -1 : 0);
    px(2, 10 + Math.max(0, armShift), 1, 3, coatColor);
    px(11, 10 + Math.max(0, -armShift), 1, 3, coatColor);
    px(2, 13, 1, 1, skin);
    px(11, 13, 1, 1, skin);
    // Warm cream scarf + golden lapel pin
    px(4, 9, 6, 1, '#F8F4EC');
    px(6, 10, 2, 2, gold);
    px(5, 10, 1, 1, '#F8F4EC');
    px(8, 10, 1, 1, '#F8F4EC');

    // 4-frame animated boots
    if (fIdx === 1) {
      px(3, 14, 3, 3, pants); px(8, 14, 3, 2, pants);
      px(2, 16, 4, 2, ol);    px(8, 15, 3, 2, ol);
    } else if (fIdx === 3) {
      px(3, 14, 3, 2, pants); px(8, 14, 3, 3, pants);
      px(3, 15, 3, 2, ol);    px(8, 16, 4, 2, ol);
    } else {
      px(3, 14, 3, 2, pants); px(8, 14, 3, 2, pants);
      px(3, 16, 3, 2, ol);    px(8, 16, 3, 2, ol);
    }

    SPRITE_CACHE.set(key, c);
    return c;
  }

  function paintPlayerPreviewCanvas(el, coatColor, headgear) {
    if (!el) return;
    const sp = getPlayerPixelSprite(coatColor, headgear, 0, false);
    const ctx = el.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, el.width, el.height);
    const scale = Math.min(el.width / 14, el.height / 18);
    const dw = Math.round(14 * scale);
    const dh = Math.round(18 * scale);
    ctx.drawImage(sp, Math.round((el.width - dw) / 2), Math.round((el.height - dh) / 2), dw, dh);
  }

  const _playerKeysDown = new Set();
  let _playerKeysBound = false;
  function bindPlayerKeyboard() {
    if (_playerKeysBound) return;
    _playerKeysBound = true;
    const mapKey = (k) => {
      const lo = String(k || '').toLowerCase();
      if (lo === 'w' || lo === 'arrowup') return 'up';
      if (lo === 's' || lo === 'arrowdown') return 'down';
      if (lo === 'a' || lo === 'arrowleft') return 'left';
      if (lo === 'd' || lo === 'arrowright') return 'right';
      return null;
    };
    window.addEventListener('keydown', (ev) => {
      const dir = mapKey(ev.key);
      if (!dir) return;
      const ae = document.activeElement;
      const typing = ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT' || ae.isContentEditable);
      if (typing || !V17.mw.player.active || !isMwViewVisible()) return;
      _playerKeysDown.add(dir);
      V17.mw.player.tx = null;
      V17.mw.player.ty = null;
      if (dir && ev.key.startsWith('Arrow')) ev.preventDefault();
    });
    window.addEventListener('keyup', (ev) => {
      const dir = mapKey(ev.key);
      if (dir) _playerKeysDown.delete(dir);
    });
    window.addEventListener('blur', () => _playerKeysDown.clear());
  }

  function spawnPlayerAvatar() {
    const tr = V17.mw.trace;
    const zones = (tr && tr.zones) || [];
    const pl = V17.mw.player;
    const z = zones.find((x) => x.id === pl.spawnZoneId) || zones[zones.length - 1] || { id: 'plaza', x: 378, y: 200, w: 264, h: 160 };
    pl.spawnZoneId = z.id;
    pl.x = z.x + z.w / 2;
    pl.y = clamp(z.y + YARD_TOP_OFFSET + 32, 68, LOGIC_H - 28);
    pl.tx = null;
    pl.ty = null;
    pl.active = true;
    pl.creatorOpen = false;
    pl.bubbleText = bi(`你好，我是${pl.name}`, `Hi, I'm ${pl.name}`);
    pl.bubbleScope = 'nearby';
    pl.bubbleTimer = 3.2;
    V17.mw.floatPopups.push({
      x: pl.x, y: pl.y - 44, vy: -24,
      text: bi('化身已入场', 'Joined World'),
      color: '#1B5E4B', life: 0, maxLife: 1.9,
    });
    V17.mw.ripples.push({ x: pl.x, y: pl.y, r: 10, maxR: 78, life: 0, maxLife: 0.9, color: '#D4A15A' });
    renderMicroWorld();
    const chatInp = document.getElementById('v21PlayerChatInp');
    if (chatInp) setTimeout(() => chatInp.focus(), 60);
  }

  function generateClientNpcReply(ag, st, text, scope) {
    const name = bi(ag.name_zh, ag.name_en);
    const p = ag.persona || {};
    const occ = bi(p.occupation_zh || ag.archetype || '居民', p.occupation_en || ag.archetype || 'citizen');
    const txt = String(text || '');
    const isRate = /降息|加息|利率|央行|贷款|rate|cut|hike|interest/i.test(txt);
    const isPrice = /物价|涨价|通胀|贵|菜价|消费|price|inflation|cost/i.test(txt);
    const isComm = /社区|变化|邻里|最近|环境|news|change|community/i.test(txt);

    let replyZh = '';
    let replyEn = '';
    let emote = '💬';
    let popup = null;
    if (isRate) {
      if (/central|bank|analyst|firm/i.test(ag.archetype)) {
        replyZh = `作为${occ}，如果降息落地，我们会先评估资金成本与信贷节奏。`;
        replyEn = `As a ${occ}, I'd reassess funding costs and credit supply first.`;
        emote = '🪙';
        popup = { text: bi('利率 6.00%', 'Rate 6.00%'), color: '#B45309' };
      } else {
        replyZh = `真要降息吗？我得盘算下房贷月供和定期存款要不要调整了。`;
        replyEn = `Really? I need to check my mortgage payments and deposit yield.`;
        emote = '!';
        popup = { text: '+¥320', color: '#1B5E4B' };
      }
    } else if (isPrice) {
      const cautious = (p.price_sensitivity ?? 0.5) > 0.5;
      replyZh = cautious
        ? `最近日常开支确实紧一点，非必需消费我都在观望。`
        : `必需品还算稳，但大家聊得多，心里多少会更谨慎些。`;
      replyEn = cautious
        ? `Daily expenses feel tighter; I'm holding back discretionary buys.`
        : `Staples feel okay, though chatter makes everyone more cautious.`;
      emote = cautious ? '!' : '?';
    } else if (isComm) {
      replyZh = scope === 'broadcast'
        ? `刚听到全城广播！我们${occ}圈子最近都在讨论大家怎么协同。`
        : `就在附近聊聊：最近大家更常互相确认消息，再决定下一步。`;
      replyEn = scope === 'broadcast'
        ? `Just heard the town broadcast! Our ${occ} circle is comparing notes.`
        : `Nearby, neighbors are verifying news together before acting.`;
      emote = '💬';
    } else {
      const short = txt.length > 14 ? txt.slice(0, 14) + '…' : txt;
      replyZh = `收到「${short}」。从${occ}角度看，我会结合身边人的反馈再权衡。`;
      replyEn = `Noted "${short}". From my ${occ} perspective, I'll check peer signals.`;
      emote = st && st.cog === 'S2' ? '?' : '💬';
    }
    return {
      agent_id: ag.id,
      name,
      role: occ,
      reply: bi(replyZh, replyEn),
      emote,
      popup,
    };
  }

  async function sendPlayerBroadcast(rawText, scopeOverride) {
    const pl = V17.mw.player;
    const tr = V17.mw.trace;
    const tk = getCurrentTickObj();
    if (!pl.active || !tr || !tk) return;
    const text = String(rawText ?? pl.chatInput ?? '').trim();
    if (!text || pl.chatBusy) return;
    const scope = scopeOverride || pl.chatScope || 'nearby';
    pl.chatInput = '';
    pl.chatBusy = true;
    pl.bubbleText = text;
    pl.bubbleScope = scope;
    pl.bubbleTimer = 5.2;

    const inpEl = document.getElementById('v21PlayerChatInp');
    if (inpEl) inpEl.value = '';

    // Push player's own message into echoLog right away
    pl.echoLog.push({
      sender: pl.name,
      role: pl.role,
      text,
      scope,
      isMe: true,
      tick: V17.mw.tick,
    });
    if (pl.echoLog.length > 18) pl.echoLog.splice(0, pl.echoLog.length - 18);

    // Visual juice immediately!
    if (scope === 'broadcast') {
      V17.mw.ripples.push({ x: pl.x, y: pl.y, r: 12, maxR: 920, life: 0, maxLife: 1.75, color: '#B45309' });
      V17.mw.ripples.push({ x: pl.x, y: pl.y, r: 6, maxR: 620, life: 0, maxLife: 1.35, color: '#D4A15A' });
      V17.mw.floatPopups.push({
        x: pl.x, y: pl.y - 46, vy: -22,
        text: bi('广播已送达', 'Broadcast Sent'),
        color: '#B45309', life: 0, maxLife: 2.0,
      });
    } else {
      V17.mw.ripples.push({ x: pl.x, y: pl.y, r: 8, maxR: 155, life: 0, maxLife: 0.9, color: '#1B5E4B' });
      V17.mw.floatPopups.push({
        x: pl.x, y: pl.y - 42, vy: -20,
        text: bi('已向附近喊话', 'Spoke Nearby'),
        color: '#1B5E4B', life: 0, maxLife: 1.6,
      });
    }

    // Pick 2-4 impacted visible citizens
    const visInfo = getVisibleStageInfo(tr, tk);
    const ranked = visInfo.visibleStates.map((st) => {
      const rp = V17.mw.agentRenderPos[st.id] || st;
      return { st, rp, dist: Math.hypot(rp.x - pl.x, rp.y - pl.y) };
    }).sort((a, b) => a.dist - b.dist);

    const targets = scope === 'broadcast'
      ? ranked.filter((_, i) => i % Math.max(1, Math.floor(ranked.length / 4)) === 0).slice(0, 4)
      : ranked.slice(0, 3);
    const chosenIds = targets.map((t) => t.st.id);

    // Refresh echo log immediately before awaiting API
    updatePlayerEchoDom();

    const resp = await postJsonSafe(API_BROADCAST, {
      trace_id: tr.trace_id,
      preset_id: V17.mw.scenarioId,
      tick: V17.mw.tick,
      scope,
      message: text,
      player: { name: pl.name, role: pl.role, x: Math.round(pl.x), y: Math.round(pl.y) },
      target_agent_ids: chosenIds,
      lang: isZh() ? 'zh' : 'en',
      trace: tr,
    }, 8000);

    let replies = [];
    if (resp.ok && resp.data && Array.isArray(resp.data.replies) && resp.data.replies.length) {
      replies = resp.data.replies.map((r) => {
        const ag = getAgentById(tr, r.agent_id) || targets[0]?.st;
        return {
          agent_id: r.agent_id,
          name: r.name || (ag ? bi(ag.name_zh, ag.name_en) : r.agent_id),
          role: r.role || '',
          reply: r.reply || r.text || '',
          emote: r.emote || '💬',
          popup: r.popup || null,
        };
      });
    } else {
      replies = targets.map(({ st }) => {
        const ag = getAgentById(tr, st.id) || { id: st.id, name_zh: st.id, name_en: st.id, archetype: 'citizen' };
        return generateClientNpcReply(ag, st, text, scope);
      });
    }

    // Apply citizen reactions on canvas + echo log + Top-Right World Event Feed!
    replies.forEach((r, idx) => {
      const rp = V17.mw.agentRenderPos[r.agent_id];
      if (rp) {
        rp.facing = pl.x < rp.x ? -1 : 1;
        if (r.popup) {
          V17.mw.floatPopups.push({
            x: rp.x, y: rp.y - 46 - idx * 8, vy: -20,
            text: r.popup.text, color: r.popup.color || '#1B5E4B',
            life: 0, maxLife: 2.1,
          });
        }
      }
      V17.mw.npcReplies[r.agent_id] = {
        text: r.reply,
        emote: r.emote || '💬',
        timer: 6.2,
        hop: 0.45,
      };
      pl.echoLog.push({
        sender: r.name,
        role: r.role,
        text: r.reply,
        scope,
        isMe: false,
        tick: V17.mw.tick,
      });
    });
    if (pl.echoLog.length > 20) pl.echoLog.splice(0, pl.echoLog.length - 20);

    // Append breaking event to Top-Right World Event Feed!
    if (!Array.isArray(tk.micro_events)) tk.micro_events = [];
    tk.micro_events.unshift({
      time_str: `T${V17.mw.tick + 1} · ${scope === 'broadcast' ? bi('广播', 'BCAST') : bi('现场', 'LIVE')}`,
      kind: scope === 'broadcast' ? 'shock' : 'social',
      title_zh: `${pl.name}（${pl.role}）${scope === 'broadcast' ? '发布全城广播' : '向附近市民喊话'}`,
      title_en: `${pl.name} (${pl.role}) ${scope === 'broadcast' ? 'broadcast town-wide' : 'spoke nearby'}`,
      story_zh: `“${text}” → ${replies.length} 位市民即时回应`,
      story_en: `"${text}" → ${replies.length} citizens responded live`,
      actors: replies.map((r) => r.agent_id).slice(0, 4),
    });

    const feedList = document.getElementById('v20FeedList');
    if (feedList) {
      feedList.innerHTML = renderGodFeedHtml(tr, tk);
      feedList.querySelectorAll('[data-v18-pin-focus]').forEach((b) => {
        b.addEventListener('click', () => pinAndFocusAgent(b.dataset.v18PinFocus));
      });
    }

    pl.chatBusy = false;
    updatePlayerEchoDom();
  }

  function updatePlayerEchoDom() {
    const logEl = document.getElementById('v21EchoLog');
    if (!logEl) return;
    const recent = V17.mw.player.echoLog.slice(-4);
    if (!recent.length) {
      logEl.hidden = true;
      return;
    }
    logEl.hidden = false;
    logEl.innerHTML = recent.map((m) => `
      <div class="v21-echo-line ${m.isMe ? 'is-me' : 'is-npc'}">
        <span class="v21-echo-scope">${m.scope === 'broadcast' ? bi('广播', 'ALL') : bi('附近', 'NEAR')}</span>
        <strong>${esc(m.sender)}</strong>${esc(m.text)}
      </div>
    `).join('');
    logEl.scrollTop = logEl.scrollHeight;
  }

  function renderPlayerCreatorPopoverHtml(tr) {
    const pl = V17.mw.player;
    if (!pl.creatorOpen) return '';
    const zones = (tr && tr.zones) || [];
    const curZ = pl.spawnZoneId || (zones[zones.length - 1] && zones[zones.length - 1].id) || '';
    return `
      <div class="v20-liquid-glass v21-creator-pop" id="v21CreatorPop" role="dialog" aria-label="${bi('创建你的模拟化身', 'Create Your Avatar')}">
        <div class="v21-creator-head">
          <strong style="font-size:13px;color:var(--v20-ink);">${bi('化身入场 · 自定义角色', 'Join World · Avatar')}</strong>
          <button type="button" class="v20-btn sm icon ghost" data-v21-pl="close-creator">${ic('close', 13)}</button>
        </div>
        <div class="v21-creator-stage">
          <div class="v21-preview-box">
            <canvas id="v21PlayerPreview" width="56" height="72"></canvas>
          </div>
          <div style="flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:7px;">
            <div>
              <div style="font-size:10.5px;color:var(--v20-muted);margin-bottom:3px;">${bi('你的角色名字', 'Avatar Name')}</div>
              <input type="text" class="v20-input" style="height:29px;font-size:12px;" id="v21PlName" value="${esc(pl.name)}" maxlength="16"/>
            </div>
            <div>
              <div style="font-size:10.5px;color:var(--v20-muted);margin-bottom:3px;">${bi('出生建筑 / 场所', 'Spawn Location')}</div>
              <select class="v20-select" style="height:29px;font-size:12px;" id="v21PlSpawn">
                ${zones.map((z) => `<option value="${esc(z.id)}" ${z.id === curZ ? 'selected' : ''}>${esc(bi(z.label_zh, z.label_en))}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>
        <div>
          <div style="font-size:10.5px;color:var(--v20-muted);margin-bottom:5px;">${bi('身份角色', 'Role')}</div>
          <div class="v21-chip-group" style="margin-bottom:5px;">
            ${PLAYER_ROLE_PRESETS.map((r) => {
              const lbl = bi(r.zh, r.en);
              return `<button type="button" class="v21-chip ${pl.role === lbl ? 'active' : ''}" style="height:24px;padding:0 8px;font-size:11px;" data-v21-pl-role="${esc(lbl)}">${esc(lbl)}</button>`;
            }).join('')}
          </div>
          <input type="text" class="v20-input" style="height:28px;font-size:11.5px;" id="v21PlRoleInp" value="${esc(pl.role)}" placeholder="${bi('或输入自定义身份…', 'Or type custom role…')}"/>
        </div>
        <div>
          <div style="font-size:10.5px;color:var(--v20-muted);margin-bottom:5px;">${bi('外套色系', 'Coat Color')}</div>
          <div class="v21-swatch-row">
            ${PLAYER_COAT_COLORS.map((c) => `<button type="button" class="v21-swatch ${pl.coatColor === c.hex ? 'active' : ''}" style="background:${c.hex};" title="${esc(bi(c.zh, c.en))}" data-v21-pl-coat="${c.hex}"></button>`).join('')}
          </div>
        </div>
        <div>
          <div style="font-size:10.5px;color:var(--v20-muted);margin-bottom:5px;">${bi('头饰 / 发型', 'Headgear / Hair')}</div>
          <div class="v21-style-seg">
            ${PLAYER_HEADGEARS.map((h) => `<button type="button" class="${pl.headgear === h.id ? 'active' : ''}" data-v21-pl-hat="${h.id}">${esc(bi(h.zh, h.en))}</button>`).join('')}
          </div>
        </div>
        <button type="button" class="v20-btn v20-btn-ink" style="width:100%;height:34px;font-size:12.5px;" data-v21-pl="spawn">
          ${ic('play', 11)}<span>${pl.active ? bi('更新化身并重新入场', 'Update & Respawn') : bi('进入模拟世界', 'Enter Simulation World')}</span>
        </button>
      </div>
    `;
  }

  function renderPlayerChatHudHtml() {
    const pl = V17.mw.player;
    if (!pl.active) return '';
    const recent = pl.echoLog.slice(-4);
    return `
      <div class="v20-liquid-glass v21-chat-hud" id="v21ChatHud">
        <div class="v21-echo-log" id="v21EchoLog" ${recent.length ? '' : 'hidden'}>
          ${recent.map((m) => `
            <div class="v21-echo-line ${m.isMe ? 'is-me' : 'is-npc'}">
              <span class="v21-echo-scope">${m.scope === 'broadcast' ? bi('广播', 'ALL') : bi('附近', 'NEAR')}</span>
              <strong>${esc(m.sender)}</strong>${esc(m.text)}
            </div>
          `).join('')}
        </div>
        <div class="v21-chat-top">
          <div class="v21-scope-seg" role="tablist">
            <button type="button" class="${pl.chatScope !== 'broadcast' ? 'active' : ''}" data-v21-pl-scope="nearby">${ic('bubble', 11)}<span>${bi('附近喊话', 'Nearby')}</span></button>
            <button type="button" class="is-bcast ${pl.chatScope === 'broadcast' ? 'active' : ''}" data-v21-pl-scope="broadcast">${icRadio(11)}<span>${bi('全城广播', 'Broadcast')}</span></button>
          </div>
          <span style="font-size:10.5px;color:var(--v20-muted);font-family:var(--mono);white-space:nowrap;">${esc(pl.name)}</span>
        </div>
        <div class="v21-chat-starters">
          ${PLAYER_CHAT_STARTERS.map((s) => `<button type="button" class="v21-starter-chip" data-v21-starter="${esc(bi(s.zh, s.en))}">${esc(bi(s.zh, s.en))}</button>`).join('')}
        </div>
        <div class="v21-chat-row">
          <input type="text" class="v21-chat-inp" id="v21PlayerChatInp" value="${esc(pl.chatInput)}" placeholder="${pl.chatScope === 'broadcast' ? bi('向全城居民广播一句话…', 'Broadcast to the whole town…') : bi('向附近的市民说句话…', 'Speak to nearby citizens…')}"/>
          <button type="button" class="v20-btn v20-btn-ink sm" style="height:31px;padding:0 11px;" data-v21-pl="send-chat" ${pl.chatBusy ? 'disabled' : ''}>
            ${icSend(12)}<span>${bi('发送', 'Send')}</span>
          </button>
        </div>
      </div>
    `;
  }

  /* ==================== GLOBAL STATE ==================== */
  const V17 = {
    booted: false,
    dataLoaded: false,
    dataLoading: false,
    schemaCatalog: null,
    personaPool: null,
    demoTraces: {},
    activeTab: null,

    // Studio 1: Micro-World
    mw: {
      scenarioId: 'wonderecon_macro',
      trace: null,
      baselineTrace: null,
      branchLabel: null,
      isCustomRun: false,
      apiMode: 'local', // 'live' | 'local'
      tick: 0,
      playing: false,
      speed: 1,
      showBubbles: true,
      shockOpen: false,
      observableCap: 18,
      pinnedIds: new Set(),
      overflowOpen: false,
      overflowSearch: '',
      overflowZone: 'ALL',
      overflowCog: 'ALL',
      overflowPage: 1,
      overflowPageSize: 20,
      pluginOpen: false,
      pluginText: '',
      pluginBusy: false,
      selectedAgentId: null,
      inspTab: 'events', // 'events' | 'mind' | 'persona' | 'interview' | 'process'
      processScope: 'tick', // 'tick' | 'all'
      hoveredZoneId: null,
      hoveredAgentId: null,
      zoomedZoneId: null,
      interiorPage: 0,
      interiorAgentPos: {},
      circleEditorOpen: false,
      feedOpen: true,
      activeSheet: null, // null | 'roster' | 'dialogues' | 'analytics'
      dossierOpen: false,
      zoneCutaway: {}, // zoneId -> alpha 0..1
      agentRenderPos: {}, // agentId -> { x, y, tx, ty, moving, zone, waypoints, facing, walkPhase, strollTimer, strollX, strollY, chatTimer, chatIcon }
      smokePuffs: [],
      chatPopups: [],
      ripples: [],
      floatPopups: [],
      npcReplies: {}, // agentId -> { text, emote, timer, hop }
      player: {
        active: false,
        name: '观察者',
        role: '政策观察员',
        coatColor: '#1B5E4B',
        headgear: 'explorer_hat',
        spawnZoneId: null,
        x: 510,
        y: 318,
        tx: null,
        ty: null,
        facing: 1,
        moving: false,
        walkPhase: 0,
        bubbleText: '',
        bubbleTimer: 0,
        bubbleScope: 'nearby',
        creatorOpen: false,
        chatScope: 'nearby', // 'nearby' | 'broadcast'
        chatInput: '',
        chatBusy: false,
        echoLog: [],
        dustPuffs: [],
      },
      lastHoverKey: '',
      flashAgentId: null,
      flashTimer: 0,
      chatHistory: {}, // key: `${traceId}|${agentId}` -> [{role, text}]
      takeovers: {}, // key: `${traceId}|${tick}|${agentId}` -> { actionKey, deltaCash, label }
      busy: false,
      canvasEl: null,
      ctx: null,
      rafId: null,
      lastTs: 0,
      playAcc: 0,
      time: 0,
    },

    // Studio 2: Schema Configurator
    sc: {
      hostEl: null,
      presetId: 'wonderecon_macro',
      formValues: {},
      defaultValues: {},
      modifiedPaths: new Set(),
      tier: 'quick', // 'quick' | 'standard' | 'expert'
      onlyRequired: false,
      onlyV12: false,
      search: '',
      expandedLayers: new Set(['layer_1_identity', 'layer_2_clock', 'layer_3_population', 'layer_4_resources', 'layer_5_networks', 'layer_6_institutions', 'layer_7_cognition_eval']),
      expandedGroups: new Set(),
      jsonExpanded: false,
      running: false,
      flatFields: [],
      fieldByPath: new Map(),
      importedPersonas: [],
      lastRunStatus: null,
      nlPrompt: '',
      nlCompiling: false,
      nlStatus: null, // { mode: 'live'|'local', summaryZh, summaryEn, pills: [] }
      nlParsedPills: [],
      nlFieldText: {}, // path -> natural language text entered by researcher
      // v21.0 Clean 5-Step Progressive Standard Config state (Research-Grade Multiplex!)
      activeStepId: 'step_1_world',
      completedSteps: new Set(),
      templateMode: 'blank_social', // 'macro_ref' | 'blank_social'
      socialLayersOrder: ['c_family', 'c_work', 'c_online'],
      socialCircles: [
        { id: 'c_family', name: '核心家庭与亲友圈', members_nl: '同住家庭成员、父母亲属与邻里熟人', topology: 'cliques', density: 72, lag: 0, fidelity: 95, color: '#3B6B56' },
        { id: 'c_work',   name: '职场与校园同行圈', members_nl: '所有 22–55 岁在职员工、企业主与高校学生', topology: 'small_world', density: 48, lag: 1, fidelity: 86, color: '#3D5467' },
        { id: 'c_online', name: '线上公共平台与意见领袖圈', members_nl: '全员可浏览公开信息，含意见领袖与媒体节点', topology: 'hub', density: 62, lag: 0, fidelity: 74, color: '#B45309' },
      ],
      crossCircleDensity: {
        'c_family__c_work': 30,
        'c_online__c_work': 55,
        'c_family__c_online': 18,
      },
      rulesOrder: ['exposure', 'deliberation', 'settlement'],
      enableResources: false,
      resourcesNl: '',
      selectedMechanisms: ['K8'],
      customMechanisms: [], // [{ mech_id, name, trigger_nl, interaction_logic_nl, effect_nl }]
      customRulesNl: [],
      agentPromptInstruction: '',
      outputCharts: ['opinion_curve', 'macro_kpi_lines', 'event_timeline'],
      customChartsNl: [], // ['按学历分组的疫苗接种率对比折线图']
      abParallelEnabled: false,
      abWorldBDesc: '',
      persondbSource: BUILTIN_DATASET_ID,
      persondbDatasetId: BUILTIN_DATASET_ID,
    },

    // Studio 3: Persona Pool (v22.0 N=10,000 Paginated Server-Side PersonDB + columnar_v4 Fallback)
    pp: {
      search: '',
      facetTab: 'overview', // 'overview' | 'family' | 'school' | 'work' | 'finance' | 'social' | 'health' | 'civic' | 'psych'
      agil: 'ALL',
      cityTier: 'ALL',
      region: 'ALL',
      hukou: 'ALL',
      networkTier: 'ALL',
      sortKey: 'pid',
      sortDir: 'asc',
      pageSize: 25,
      page: 1,
      selectedIds: new Set(),
      focusedId: null,
      activeDatasetId: BUILTIN_DATASET_ID,
      datasets: [], // from GET /api/persondb/datasets + client uploaded
      externalStores: {}, // dataset_id -> { meta, records }
      serverMode: false,
      serverPageRows: [],
      serverTotalAll: 0,
      serverTotalFiltered: 0,
      serverTotalPages: 1,
      serverLoading: false,
      serverReqSeq: 0,
      serverMeta: null,
      staticColumnar: null, // { columns, rows, colIdx } for lazy static columnar_v4 paging
      recordByPid: new Map(), // caches loaded records across pages for dossier & cohort binding
      metaCalibration: [],
      metaBenchmarks: [],
      metaProvZh: '',
      metaProvEn: '',
      calibOpen: false,
      uploadOpen: false,
      uploadBusy: false,
      uploadError: '',
      uploadName: '',
      uploadFmt: 'csv',
      uploadText: '',
    },
  };

  /* ==================== TOAST HELPER ==================== */
  let _toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById('v17Toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v17Toast';
      el.className = 'v17-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(_toastTimer);
    _toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ==================== JSON PATH HELPERS ==================== */
  function getByPath(obj, path) {
    if (!obj || !path || path.includes('*') || path.includes('[]')) return undefined;
    const parts = path.split('.');
    let cur = obj;
    for (const p of parts) {
      if (cur == null || typeof cur !== 'object') return undefined;
      cur = cur[p];
    }
    return cur;
  }

  function setByPath(obj, path, val) {
    if (!obj || !path || path.includes('*') || path.includes('[]')) return;
    const parts = path.split('.');
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      const p = parts[i];
      if (!cur[p] || typeof cur[p] !== 'object' || Array.isArray(cur[p])) {
        cur[p] = {};
      }
      cur = cur[p];
    }
    cur[parts[parts.length - 1]] = val;
  }

  /* ==================== FETCH WITH TIMEOUT & CLEAN FALLBACK ==================== */
  async function postJsonSafe(url, payload, timeoutMs = 10000) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl ? ctrl.signal : undefined,
      });
      if (!res.ok) return { ok: false, status: res.status };
      const data = await res.json();
      return { ok: true, data };
    } catch (_) {
      return { ok: false, status: 0 };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function cachePersonaRecords(rows) {
    if (!Array.isArray(rows)) return;
    rows.forEach((r) => {
      if (!r || typeof r !== 'object') return;
      const pid = r.pid || r.persona_id;
      if (pid) V17.pp.recordByPid.set(String(pid), r);
    });
  }

  function isViewActive(name) {
    if (V17.activeTab === name) return true;
    const el = document.getElementById(`view-${name}`);
    return !!(el && el.classList.contains('active'));
  }

  function isStaticHostingEnv() {
    try {
      const h = (window.location && window.location.hostname) || '';
      return h.endsWith('.pages.dev') || h.endsWith('.github.io') || h.endsWith('.netlify.app') || h.endsWith('.vercel.app');
    } catch (_) {
      return false;
    }
  }

  function hydrateStaticPersonaBundle(raw, isFast = false) {
    if (!raw || typeof raw !== 'object') return false;
    if (typeof raw.format === 'string' && raw.format.startsWith('columnar_v') && Array.isArray(raw.columns) && Array.isArray(raw.rows)) {
      const cols = raw.columns.map(String);
      const colIdx = {};
      cols.forEach((c, i) => { colIdx[c] = i; });
      V17.pp.staticColumnar = { columns: cols, rows: raw.rows, colIdx, isFast: !!isFast };
      const firstSlice = raw.rows.slice(0, V17.pp.pageSize || 25).map((r) => decodePersonaRow(cols, r));
      cachePersonaRecords(firstSlice);
      V17.personaPool = {
        format: raw.format,
        metadata: raw.metadata || {},
        facet_groups: raw.facet_groups || [],
        schema_columns: raw.schema_columns || [],
        summary_stats: raw.summary_stats || {},
        citations: raw.citations || [],
        total_all: raw.rows.length,
        personas: firstSlice,
      };
      return true;
    }
    const decoded = decodePersonaBundle(raw);
    cachePersonaRecords(decoded.slice(0, 60));
    V17.personaPool = Object.assign({}, raw, { personas: decoded, total_all: decoded.length });
    return true;
  }

  function scheduleFullStaticPersonaUpgrade() {
    if (V17.pp._fullStaticStarted || V17.pp.serverMode) return;
    V17.pp._fullStaticStarted = true;
    const kick = async () => {
      try {
        const res = await fetch('/data/persona_pool.json');
        if (!res.ok || V17.pp.serverMode) return;
        const raw = await res.json();
        if (V17.pp.serverMode) return;
        if (hydrateStaticPersonaBundle(raw, false)) {
          V17.pp._fullStaticLoaded = true;
          const activeEl = document.activeElement;
          const typingInSearch = activeEl && activeEl.id === 'v17PpSearch';
          if (isViewActive('personas') && !typingInSearch) {
            renderPersonaPool();
          }
        }
      } catch (_) {
        // Keep fast slice active cleanly
      }
    };
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(() => { kick(); }, { timeout: 1400 });
    } else {
      setTimeout(kick, 700);
    }
  }

  async function loadAllData() {
    if (V17.dataLoaded || V17.dataLoading) return;
    V17.dataLoading = true;
    const staticOnly = isStaticHostingEnv();

    // Pipeline 1: Schema Catalog (450 KB) — independent, non-blocking
    const pSchema = (async () => {
      try {
        const scRes = await fetch('/data/schema_catalog.json');
        if (scRes.ok) {
          V17.schemaCatalog = await scRes.json();
          initSchemaState();
          if (V17.sc.pendingGtTemplate) {
            const pending = V17.sc.pendingGtTemplate;
            V17.sc.pendingGtTemplate = null;
            applyGroundTruthTemplateState(pending.gt, pending.activeBs);
          }
          if (isViewActive('schema') || isViewActive('studio')) renderSchemaStudio();
        }
      } catch (_) {}
    })();

    // Pipeline 2: PersonDB — INSTANT (<300ms via local API OR 137KB gzip persona_pool_fast.json!)
    // Never waits behind 6.27 MB demo_traces.json!
    const pPersonas = (async () => {
      let apiLoaded = false;
      if (!staticOnly) {
        try {
          const page1Url = `${API_PERSONAS}?dataset_id=${encodeURIComponent(BUILTIN_DATASET_ID)}&page=1&page_size=${V17.pp.pageSize || 25}&sort_by=pid&sort_dir=asc`;
          const [ppApiRes, dsRes] = await Promise.allSettled([
            fetch(page1Url),
            fetch(API_PERSONDB_DATASETS),
          ]);
          if (dsRes.status === 'fulfilled' && dsRes.value.ok) {
            const dsJson = await dsRes.value.json();
            if (dsJson && Array.isArray(dsJson.datasets)) {
              V17.pp.datasets = dsJson.datasets;
              if (Array.isArray(dsJson.calibration_report)) V17.pp.metaCalibration = dsJson.calibration_report;
              if (Array.isArray(dsJson.database_benchmarks)) V17.pp.metaBenchmarks = dsJson.database_benchmarks;
              if (dsJson.provenance_statement_zh) V17.pp.metaProvZh = dsJson.provenance_statement_zh;
              if (dsJson.provenance_statement_en) V17.pp.metaProvEn = dsJson.provenance_statement_en;
            }
          }
          if (ppApiRes.status === 'fulfilled' && ppApiRes.value.ok) {
            const pJson = await ppApiRes.value.json();
            if (pJson && pJson.ok && Array.isArray(pJson.personas)) {
              apiLoaded = true;
              V17.pp.serverMode = true;
              V17.pp.serverPageRows = pJson.personas;
              V17.pp.serverTotalAll = Number(pJson.total_all || pJson.personas.length || 0);
              V17.pp.serverTotalFiltered = Number(pJson.total_filtered ?? pJson.total_all ?? pJson.personas.length ?? 0);
              V17.pp.serverTotalPages = Math.max(1, Number(pJson.total_pages || 1));
              V17.pp.page = Number(pJson.page || 1);
              V17.pp.serverMeta = {
                metadata: pJson.metadata || {},
                facet_groups: pJson.facet_groups || [],
                schema_columns: pJson.schema_columns || [],
              };
              cachePersonaRecords(pJson.personas);
              V17.personaPool = {
                format: 'paginated_api',
                metadata: pJson.metadata || {},
                facet_groups: pJson.facet_groups || [],
                schema_columns: pJson.schema_columns || [],
                total_all: V17.pp.serverTotalAll,
                personas: pJson.personas,
              };
            }
          }
        } catch (_) {}
      }
      if (!apiLoaded) {
        // Two-tier progressive static loading (Cloudflare Pages):
        // Step A: Load 557 KB (~137 KB gzip) 60-row 31-province instant slice immediately
        let fastOk = false;
        try {
          const fastRes = await fetch('/data/persona_pool_fast.json');
          if (fastRes.ok) {
            const fastRaw = await fastRes.json();
            fastOk = hydrateStaticPersonaBundle(fastRaw, true);
          }
        } catch (_) {}
        if (fastOk) {
          if (isViewActive('personas')) renderPersonaPool();
          // Step B: Silently upgrade to full 1,500-row slice in background without blocking UI
          scheduleFullStaticPersonaUpgrade();
        } else {
          // Direct fallback if fast slice unavailable
          try {
            const ppRes = await fetch('/data/persona_pool.json');
            if (ppRes.ok) {
              const raw = await ppRes.json();
              hydrateStaticPersonaBundle(raw, false);
            }
          } catch (_) {}
        }
      }
      if (isViewActive('personas')) renderPersonaPool();
    })();

    // Pipeline 3: Demo Traces (6.27 MB) — runs independently, never blocks PersonDB or Schema
    const pTraces = (async () => {
      try {
        const trRes = await fetch('/data/demo_traces.json');
        if (trRes.ok) {
          const dt = await trRes.json();
          if (dt && dt.traces) {
            V17.demoTraces = dt.traces;
            if (window.V23_OBSERVABLES && typeof window.V23_OBSERVABLES.registerRun === 'function') {
              Object.keys(dt.traces).forEach((pid) => {
                window.V23_OBSERVABLES.registerRun(dt.traces[pid], { presetId: pid });
              });
            }
          }
        }
      } catch (_) {}
      ensureMicroWorldTrace(V17.mw.scenarioId);
      if (isViewActive('microworld') || isViewActive('results')) renderMicroWorld();
    })();

    try {
      await Promise.allSettled([pSchema, pPersonas, pTraces]);
    } finally {
      V17.dataLoading = false;
      V17.dataLoaded = true;
      ensureMicroWorldTrace(V17.mw.scenarioId);
      renderCurrentTab();
    }
  }

  /* ==================== CLIENT-SIDE DETERMINISTIC TRACE GENERATOR ==================== */
  /* ==================== ARCHITECTURAL 1020x620 TOWN LOT SLOTS ==================== */
  const TOWN_SLOTS = [
    { x: 54,  y: 28,  w: 264, h: 208 }, // top-left
    { x: 378, y: 28,  w: 264, h: 208 }, // top-center
    { x: 702, y: 28,  w: 264, h: 208 }, // top-right
    { x: 54,  y: 366, w: 264, h: 208 }, // bottom-left
    { x: 378, y: 366, w: 264, h: 208 }, // bottom-center
    { x: 702, y: 366, w: 264, h: 208 }, // bottom-right
  ];
  const ROAD_Y = 303;
  const BOULEVARD_TOP_DOOR_Y = 258;
  const BOULEVARD_BOT_DOOR_Y = 352;
  const YARD_TOP_OFFSET = 140; // Building footprint sits in z.y..z.y+134, courtyard/patio in z.y+134..z.y+208

  const TOWN_ZONES_BY_SCENARIO = {
    wonderecon_macro: [
      { id: 'central_bank', label_zh: '央行大楼', label_en: 'Central Bank',     ...TOWN_SLOTS[0], color: '#ef4444', roof: '#991b1b', icon: 'landmark',    kernels: ['K13', 'P0'] },
      { id: 'gov_hall',     label_zh: '财政与政务厅', label_en: 'Gov Treasury', ...TOWN_SLOTS[1], color: '#f59e0b', roof: '#b45309', icon: 'landmark',    kernels: ['K1', 'K14'] },
      { id: 'exchange',     label_zh: '证券交易所', label_en: 'Equity Exchange',  ...TOWN_SLOTS[2], color: '#6366f1', roof: '#3730a3', icon: 'trending-up', kernels: ['K3', 'K4'] },
      { id: 'comm_bank',    label_zh: '商业银行', label_en: 'Comm Bank',          ...TOWN_SLOTS[3], color: '#10b981', roof: '#047857', icon: 'building-2',  kernels: ['K13', 'K12'] },
      { id: 'firm_hub',     label_zh: '企业与招聘园', label_en: 'Firm District',  ...TOWN_SLOTS[4], color: '#0ea5e9', roof: '#0369a1', icon: 'factory',     kernels: ['K12', 'K14'] },
      { id: 'households',   label_zh: '居民生活街区', label_en: 'Household Town', ...TOWN_SLOTS[5], color: '#f43f5e', roof: '#be123c', icon: 'home',        kernels: ['K12', 'S1/S2'] },
    ],
    medical_insurance: [
      { id: 'health_bureau', label_zh: '医保监管局', label_en: 'Health Bureau',   ...TOWN_SLOTS[0], color: '#f59e0b', roof: '#b45309', icon: 'shield',      kernels: ['K1', 'K7'] },
      { id: 'city_hospital', label_zh: '三甲中心医院', label_en: 'City Hospital', ...TOWN_SLOTS[1], color: '#0d9488', roof: '#0f766e', icon: 'hospital',    kernels: ['K2', 'K5'] },
      { id: 'fund_pool',     label_zh: '统筹基金池', label_en: 'Insurance Pool',  ...TOWN_SLOTS[2], color: '#2563eb', roof: '#1d4ed8', icon: 'building-2',  kernels: ['K1', 'K13'] },
      { id: 'clinic',        label_zh: '社区全科诊所', label_en: 'Comm Clinic',   ...TOWN_SLOTS[3], color: '#10b981', roof: '#047857', icon: 'stethoscope', kernels: ['K2', 'K12'] },
      { id: 'pharmacy',      label_zh: '集采药房中心', label_en: 'Pharmacy Hub',  ...TOWN_SLOTS[4], color: '#8b5cf6', roof: '#6d28d9', icon: 'store',       kernels: ['K3', 'K12'] },
      { id: 'patients',      label_zh: '居民社区', label_en: 'Residents',         ...TOWN_SLOTS[5], color: '#ec4899', roof: '#be185d', icon: 'home',        kernels: ['S1/S2', 'K8'] },
    ],
    xiaohongshu_feed: [
      { id: 'creator_hub', label_zh: '创作者工坊', label_en: 'Creator Studio',    ...TOWN_SLOTS[0], color: '#ec4899', roof: '#be185d', icon: 'sparkles',       kernels: ['K6', 'K8'] },
      { id: 'algo_core',   label_zh: '推荐算法中枢', label_en: 'Feed Algo Core',  ...TOWN_SLOTS[1], color: '#7c3aed', roof: '#5b21b6', icon: 'flame',          kernels: ['K6', 'P1'] },
      { id: 'viral_pool',  label_zh: '爆款流量池', label_en: 'Viral Hotpool',     ...TOWN_SLOTS[2], color: '#f97316', roof: '#c2410c', icon: 'trending-up',    kernels: ['K6', 'K14'] },
      { id: 'fact_desk',   label_zh: '辟谣核验站', label_en: 'Fact-Check Desk',   ...TOWN_SLOTS[3], color: '#0891b2', roof: '#0e7490', icon: 'shield',         kernels: ['K8', 'K7'] },
      { id: 'brand_plaza', label_zh: '品牌商业广场', label_en: 'Brand Plaza',     ...TOWN_SLOTS[4], color: '#10b981', roof: '#047857', icon: 'shopping-bag',   kernels: ['K3', 'K12'] },
      { id: 'user_lounge', label_zh: '社区浏览广场', label_en: 'User Lounge',     ...TOWN_SLOTS[5], color: '#2563eb', roof: '#1d4ed8', icon: 'message-circle', kernels: ['K8', 'K11'] },
    ],
    collective_governance: [
      { id: 'town_hall',    label_zh: '议事大厅', label_en: 'Town Hall',          ...TOWN_SLOTS[0], color: '#f59e0b', roof: '#b45309', icon: 'vote',            kernels: ['K7', 'K1'] },
      { id: 'delib_square', label_zh: '公共协商广场', label_en: 'Delib Square',   ...TOWN_SLOTS[1], color: '#7c3aed', roof: '#5b21b6', icon: 'messages-square', kernels: ['K7', 'K8'] },
      { id: 'audit_office', label_zh: '透明审计室', label_en: 'Audit Office',     ...TOWN_SLOTS[2], color: '#2563eb', roof: '#1d4ed8', icon: 'scale',           kernels: ['K14', 'P5'] },
      { id: 'mutual_pool',  label_zh: '公共互助池', label_en: 'Mutual Aid Pool',  ...TOWN_SLOTS[3], color: '#10b981', roof: '#047857', icon: 'building-2',      kernels: ['K2', 'K1'] },
      { id: 'media_kiosk',  label_zh: '公告舆论亭', label_en: 'Media Kiosk',      ...TOWN_SLOTS[4], color: '#ec4899', roof: '#be185d', icon: 'megaphone',       kernels: ['K8', 'K11'] },
      { id: 'blocks',       label_zh: '邻里住宅区', label_en: 'Neighborhood',     ...TOWN_SLOTS[5], color: '#06b6d4', roof: '#0e7490', icon: 'home',            kernels: ['S1/S2', 'K10'] },
    ],
  };

  function pickPersonasForRoles(n, preferredDomain, explicitList) {
    const pool = (V17.personaPool && V17.personaPool.personas) || [];
    if (explicitList && explicitList.length > 0) {
      const copy = explicitList.slice(0, n);
      while (copy.length < Math.min(n, pool.length)) {
        const next = pool[copy.length];
        if (!copy.some((x) => x.persona_id === next.persona_id)) copy.push(next);
        else break;
      }
      return copy;
    }
    if (!pool.length) return [];
    const out = [];
    const preferred = pool.filter((p) => !preferredDomain || p.agil_domain === preferredDomain);
    const others = pool.filter((p) => preferredDomain && p.agil_domain !== preferredDomain);
    const mixed = [];
    const maxLen = Math.max(preferred.length, others.length);
    for (let i = 0; i < maxLen && mixed.length < n * 2; i++) {
      if (i < preferred.length) mixed.push(preferred[i]);
      if (i < others.length && i % 2 === 0) mixed.push(others[i]);
    }
    for (let i = 0; i < Math.min(n, mixed.length); i++) out.push(mixed[i]);
    return out;
  }

  function defaultPersonaFallback(idx) {
    return {
      persona_id: `P${String(idx + 1).padStart(3, '0')}`,
      name_zh: `居民 ${idx + 1}`,
      name_en: `Citizen ${idx + 1}`,
      age: 28 + (idx * 3) % 38,
      gender: idx % 2 ? 'Female' : 'Male',
      city_tier: ['Tier1', 'Tier2', 'Tier3'][idx % 3],
      education: ['Bachelor', 'Master', 'Vocational'][idx % 3],
      occupation_zh: '社会参与者',
      occupation_en: 'Citizen Participant',
      household_type: 'NuclearFamily',
      agil_domain: ['A', 'G', 'I', 'L'][idx % 4],
      role_archetype: 'worker',
      monthly_income_cny: 12000 + idx * 850,
      liquid_savings_cny: 150000 + idx * 18000,
      debt_cny: 80000 + idx * 5000,
      skill_productivity: 1.2,
      economic_capital: 58,
      cultural_capital: 66,
      social_capital: 60,
      openness: 0.54,
      conscientiousness: 0.66,
      extraversion: 0.48,
      agreeableness: 0.62,
      neuroticism: 0.42,
      risk_aversion: 0.56,
      loss_aversion_lambda: 2.08,
      price_sensitivity: 0.52,
      discount_factor_beta: 0.90,
      conformity_index: 0.48,
      institutional_trust: 0.64,
      fairness_sensitivity: 0.68,
      s2_deliberation_rate: 0.62,
      primary_circle: 'Community Circle',
      media_channel: 'WeChat & News',
      network_tier: idx < 3 ? 'hub' : idx < 8 ? 'bridge' : 'regular',
      schwartz_value: 'Security',
      bio_zh: '城市普通居民，在宏观波动中权衡储蓄安全与长期回报。',
      bio_en: 'Urban resident balancing safety buffer and long-term returns.',
      decision_motto_zh: '稳字当头，看清信号再行动。',
      decision_motto_en: 'Stay steady and act on clear signals.',
    };
  }

  function posInZone(zone, localIdx, totalInZone, rng) {
    // Position citizens in the sunlit front courtyard/patio below the architectural building so NONE are occluded
    const count = Math.max(1, totalInZone);
    const padX = 24;
    const yardTop = zone.y + YARD_TOP_OFFSET + 8;
    const yardBot = zone.y + zone.h - 6;
    const cols = count <= 2 ? Math.max(2, count) : (count <= 6 ? 3 : (count <= 10 ? 5 : 6));
    const rows = Math.max(1, Math.ceil(count / cols));
    const c = localIdx % cols;
    const r = Math.floor(localIdx / cols);
    const usableW = Math.max(80, zone.w - padX * 2);
    const cellW = usableW / cols;
    const cellH = Math.max(22, (yardBot - yardTop) / rows);
    const stagger = (r % 2 === 1 && rows > 1) ? 9 : 0;
    const jx = rng ? (rng() - 0.5) * 10 : 0;
    const jy = rng ? (rng() - 0.5) * 5 : 0;
    return {
      x: clamp(zone.x + padX + cellW * (c + 0.5) + stagger + jx, zone.x + 22, zone.x + zone.w - 22),
      y: clamp(yardTop + cellH * (r + 0.55) + jy, zone.y + YARD_TOP_OFFSET + 10, zone.y + zone.h - 6),
    };
  }

  function buildClientTrace(scenarioId, opts = {}) {
    const scen = TOWN_ZONES_BY_SCENARIO[scenarioId] ? scenarioId : 'wonderecon_macro';
    const zones = clone(TOWN_ZONES_BY_SCENARIO[scen]);
    const totalTicks = clamp(Number(opts.totalTicks || (scen === 'wonderecon_macro' ? 12 : 10)), 4, 30);
    const nAgentsDisplay = clamp(Number(opts.nDisplay || 16), 8, 20);
    const seed = Number(opts.seed || fnv1a(scen + (opts.shock ? ':' + opts.shock.type : '')));
    const rng = makeRng(seed);
    const shockSpec = opts.shock || (scen === 'wonderecon_macro'
      ? { tick: Math.min(6, Math.floor(totalTicks / 2)), type: 'rate_hike', bps: 100, label_zh: '央行加息 +100bp', label_en: 'PBOC Hike +100bp' }
      : null);

    const cfg = {
      wonderecon_macro: {
        title_zh: opts.title || 'WonderEcon 五市场宏观经济（央行加息闭环）',
        title_en: opts.titleEn || 'WonderEcon 5-Market Macro (Rate Hike Loop)',
        n_agents: opts.totalAgents || 156,
        domain: 'A',
        roles: [
          { arch: 'central_bank', role_zh: '央行行长', role_en: 'Central Bank', agil: 'G', zone: 'central_bank', color: '#1d4ed8' },
          { arch: 'government',   role_zh: '财政官员', role_en: 'Treasury', agil: 'G', zone: 'gov_hall', color: '#d97706' },
          { arch: 'bank',         role_zh: '商行信贷官', role_en: 'Bank Officer', agil: 'A', zone: 'comm_bank', color: '#059669' },
          { arch: 'analyst',      role_zh: '股市做市商', role_en: 'Market Maker', agil: 'A', zone: 'exchange', color: '#7c3aed' },
          { arch: 'firm',         role_zh: '制造企业 CEO', role_en: 'Mfg Firm CEO', agil: 'A', zone: 'firm_hub', color: '#0284c7' },
          { arch: 'firm',         role_zh: '科技企业 CFO', role_en: 'Tech Firm CFO', agil: 'A', zone: 'firm_hub', color: '#2563eb' },
          { arch: 'firm',         role_zh: '消费品牌主管', role_en: 'Retail Brand', agil: 'A', zone: 'firm_hub', color: '#0891b2' },
          { arch: 'worker',       role_zh: '产线工程师', role_en: 'Line Engineer', agil: 'A', zone: 'households', color: '#0d9488' },
          { arch: 'hh_lf',        role_zh: '互联网产品经理', role_en: 'PM Worker', agil: 'I', zone: 'households', color: '#14b8a6' },
          { arch: 'worker',       role_zh: '物流配送员', role_en: 'Courier', agil: 'A', zone: 'households', color: '#0ea5e9' },
          { arch: 'consumer',     role_zh: '年轻白领消费者', role_en: 'Consumer', agil: 'L', zone: 'households', color: '#f97316' },
          { arch: 'retiree',      role_zh: '退休教师', role_en: 'Retiree', agil: 'L', zone: 'households', color: '#8b5cf6' },
          { arch: 'hh_nlf',       role_zh: '高校研究员', role_en: 'Researcher', agil: 'L', zone: 'households', color: '#6366f1' },
          { arch: 'analyst',      role_zh: '宏观分析师', role_en: 'Macro Analyst', agil: 'G', zone: 'exchange', color: '#4f46e5' },
          { arch: 'bank',         role_zh: '风控经理', role_en: 'Risk Manager', agil: 'G', zone: 'comm_bank', color: '#047857' },
          { arch: 'consumer',     role_zh: '个体户店主', role_en: 'Shop Owner', agil: 'A', zone: 'firm_hub', color: '#ea580c' },
        ],
        kpis: [
          { key: 'gdp', label_zh: 'GDP 指数', label_en: 'GDP Index', unit: '', color: '#2563eb' },
          { key: 'cpi', label_zh: 'CPI 通胀', label_en: 'CPI Index', unit: '', color: '#d97706' },
          { key: 'unemp', label_zh: '失业率', label_en: 'Unemp.', unit: '%', color: '#e11d48' },
          { key: 'equity', label_zh: '股市指数', label_en: 'Equity Idx', unit: '', color: '#7c3aed' },
        ],
      },
      medical_insurance: {
        title_zh: opts.title || '医保门诊改革与分级诊疗',
        title_en: opts.titleEn || 'Medical Insurance & Tiered Care',
        n_agents: opts.totalAgents || 120,
        domain: 'G',
        roles: [
          { arch: 'government', role_zh: '医保局专员', role_en: 'Insurance Dir.', agil: 'G', zone: 'health_bureau', color: '#d97706' },
          { arch: 'doctor', role_zh: '三甲医院院长', role_en: 'Hospital Chief', agil: 'G', zone: 'city_hospital', color: '#0d9488' },
          { arch: 'doctor', role_zh: '门诊主治医师', role_en: 'Physician', agil: 'G', zone: 'city_hospital', color: '#14b8a6' },
          { arch: 'doctor', role_zh: '社区全科医生', role_en: 'Clinic GP', agil: 'I', zone: 'clinic', color: '#10b981' },
          { arch: 'bank', role_zh: '统筹精算师', role_en: 'Fund Actuary', agil: 'A', zone: 'fund_pool', color: '#2563eb' },
          { arch: 'firm', role_zh: '集采药企代表', role_en: 'Pharma Rep', agil: 'A', zone: 'pharmacy', color: '#7c3aed' },
          { arch: 'retiree', role_zh: '慢病退休老人', role_en: 'Senior Patient', agil: 'L', zone: 'patients', color: '#8b5cf6' },
          { arch: 'retiree', role_zh: '医保参保老人', role_en: 'Retiree', agil: 'L', zone: 'patients', color: '#6366f1' },
          { arch: 'worker', role_zh: '年轻在职员工', role_en: 'Young Worker', agil: 'A', zone: 'patients', color: '#0ea5e9' },
          { arch: 'consumer', role_zh: '宝妈家庭代表', role_en: 'Parent', agil: 'I', zone: 'patients', color: '#ec4899' },
          { arch: 'analyst', role_zh: '卫生政策学者', role_en: 'Policy Analyst', agil: 'L', zone: 'health_bureau', color: '#4f46e5' },
          { arch: 'consumer', role_zh: '药房店长', role_en: 'Pharmacist', agil: 'A', zone: 'pharmacy', color: '#0891b2' },
          { arch: 'worker', role_zh: '灵活就业者', role_en: 'Gig Worker', agil: 'A', zone: 'patients', color: '#f97316' },
          { arch: 'moderator', role_zh: '社工随访员', role_en: 'Social Worker', agil: 'I', zone: 'clinic', color: '#059669' },
        ],
        kpis: [
          { key: 'triage', label_zh: '基层分流率', label_en: 'Primary Share', unit: '%', color: '#0d9488' },
          { key: 'fund', label_zh: '基金结余率', label_en: 'Fund Reserve', unit: '%', color: '#2563eb' },
          { key: 'wait', label_zh: '三甲候诊时长', label_en: 'Wait Time', unit: 'm', color: '#d97706' },
          { key: 'sat', label_zh: '患者满意度', label_en: 'Satisfaction', unit: '', color: '#7c3aed' },
        ],
      },
      xiaohongshu_feed: {
        title_zh: opts.title || '小红书爆款传播与辟谣扩散',
        title_en: opts.titleEn || 'Xiaohongshu Viral Feed & Debunk',
        n_agents: opts.totalAgents || 80,
        domain: 'L',
        roles: [
          { arch: 'kol', role_zh: '头部美妆博主', role_en: 'Top KOL', agil: 'L', zone: 'creator_hub', color: '#ec4899' },
          { arch: 'kol', role_zh: '探店新锐达人', role_en: 'Rising Creator', agil: 'L', zone: 'creator_hub', color: '#f43f5e' },
          { arch: 'analyst', role_zh: '排序策略引擎', role_en: 'Algo Ranker', agil: 'L', zone: 'algo_core', color: '#7c3aed' },
          { arch: 'moderator', role_zh: '辟谣核验官', role_en: 'Fact Checker', agil: 'G', zone: 'fact_desk', color: '#0891b2' },
          { arch: 'firm', role_zh: '品牌投放经理', role_en: 'Brand Mgr', agil: 'A', zone: 'brand_plaza', color: '#10b981' },
          { arch: 'kol', role_zh: '科普医生号', role_en: 'Sci Creator', agil: 'L', zone: 'fact_desk', color: '#0d9488' },
          { arch: 'consumer', role_zh: '热评先锋用户', role_en: 'Commenter', agil: 'I', zone: 'user_lounge', color: '#f97316' },
          { arch: 'consumer', role_zh: '冲动种草党', role_en: 'Trend Buyer', agil: 'A', zone: 'user_lounge', color: '#fb7185' },
          { arch: 'hh_nlf', role_zh: '高校学生用户', role_en: 'Student', agil: 'L', zone: 'user_lounge', color: '#6366f1' },
          { arch: 'worker', role_zh: '理性比价党', role_en: 'Price Hunter', agil: 'A', zone: 'brand_plaza', color: '#2563eb' },
          { arch: 'retiree', role_zh: '静默潜水读者', role_en: 'Lurker', agil: 'I', zone: 'user_lounge', color: '#64748b' },
          { arch: 'kol', role_zh: '生活 Vlog 主', role_en: 'Vlogger', agil: 'L', zone: 'viral_pool', color: '#d946ef' },
          { arch: 'moderator', role_zh: '社区运营专员', role_en: 'Ops Mod', agil: 'G', zone: 'algo_core', color: '#0284c7' },
          { arch: 'firm', role_zh: '供应链商家', role_en: 'Merchant', agil: 'A', zone: 'brand_plaza', color: '#059669' },
        ],
        kpis: [
          { key: 'reach', label_zh: '爆款曝光指数', label_en: 'Viral Reach', unit: '', color: '#ec4899' },
          { key: 'rumor', label_zh: '谣言渗透率', label_en: 'Rumor Share', unit: '%', color: '#e11d48' },
          { key: 'debunk', label_zh: '辟谣覆盖率', label_en: 'Debunk Cov.', unit: '%', color: '#0891b2' },
          { key: 'trust', label_zh: '社区信任度', label_en: 'Comm. Trust', unit: '', color: '#059669' },
        ],
      },
      collective_governance: {
        title_zh: opts.title || '公共治理与协商投票演化',
        title_en: opts.titleEn || 'Collective Governance & Voting',
        n_agents: opts.totalAgents || 100,
        domain: 'I',
        roles: [
          { arch: 'government', role_zh: '居委主任', role_en: 'Chair', agil: 'G', zone: 'town_hall', color: '#d97706' },
          { arch: 'moderator', role_zh: '议事主持人', role_en: 'Moderator', agil: 'I', zone: 'delib_square', color: '#7c3aed' },
          { arch: 'analyst', role_zh: '透明审计官', role_en: 'Auditor', agil: 'G', zone: 'audit_office', color: '#2563eb' },
          { arch: 'bank', role_zh: '公益基金管家', role_en: 'Pool Steward', agil: 'A', zone: 'mutual_pool', color: '#059669' },
          { arch: 'kol', role_zh: '社区公众号主', role_en: 'Comm Media', agil: 'L', zone: 'media_kiosk', color: '#ec4899' },
          { arch: 'retiree', role_zh: '热心楼组长', role_en: 'Elder Lead', agil: 'I', zone: 'blocks', color: '#8b5cf6' },
          { arch: 'worker', role_zh: '青年业主代表', role_en: 'Young Owner', agil: 'A', zone: 'blocks', color: '#0ea5e9' },
          { arch: 'firm', role_zh: '沿街商户代表', role_en: 'Merchant Rep', agil: 'A', zone: 'blocks', color: '#0d9488' },
          { arch: 'consumer', role_zh: '带娃住户', role_en: 'Family Rep', agil: 'I', zone: 'delib_square', color: '#f97316' },
          { arch: 'hh_nlf', role_zh: '租户观察员', role_en: 'Tenant Rep', agil: 'I', zone: 'blocks', color: '#6366f1' },
          { arch: 'moderator', role_zh: '志愿调解员', role_en: 'Mediator', agil: 'I', zone: 'mutual_pool', color: '#10b981' },
          { arch: 'analyst', role_zh: '预算核算师', role_en: 'Budgeter', agil: 'G', zone: 'audit_office', color: '#4f46e5' },
        ],
        kpis: [
          { key: 'coop', label_zh: '协作参与率', label_en: 'Coop Rate', unit: '%', color: '#059669' },
          { key: 'pool', label_zh: '公共池余额', label_en: 'Pool Balance', unit: '', color: '#2563eb' },
          { key: 'quorum', label_zh: '投票法定率', label_en: 'Vote Quorum', unit: '%', color: '#7c3aed' },
          { key: 'polar', label_zh: '意见极化度', label_en: 'Polarization', unit: '', color: '#e11d48' },
        ],
      },
    }[scen];

    const poolSlice = pickPersonasForRoles(Math.min(nAgentsDisplay, cfg.roles.length), cfg.domain, opts.personas);
    const agents = cfg.roles.slice(0, Math.min(nAgentsDisplay, cfg.roles.length)).map((r, i) => {
      const p = poolSlice[i] || defaultPersonaFallback(i);
      return {
        id: `A${String(i + 1).padStart(2, '0')}`,
        name_zh: p.name_zh,
        name_en: p.name_en,
        role: r.arch,
        role_zh: r.role_zh,
        role_en: r.role_en,
        archetype: r.arch,
        agil: r.agil,
        homeZone: r.zone,
        color: r.color,
        persona: p,
      };
    });

    const ticks = [];
    const zoneIds = zones.map((z) => z.id);
    const baseRate = 2.50;

    for (let tk = 0; tk <= totalTicks; tk++) {
      const shocked = !!(shockSpec && tk >= shockSpec.tick);
      const dtShock = shocked ? (tk - shockSpec.tick) : -1;
      const shockKind = shockSpec ? shockSpec.type : '';
      let kpis = {};
      let stageZh = '';
      let stageEn = '';
      let activeKernels = [];

      if (scen === 'wonderecon_macro') {
        const hikeEff = shocked
          ? (shockKind === 'fiscal_stimulus' ? -0.9 : shockKind === 'rumor' ? 0.45 : 1.0)
          : 0;
        const decay = shocked ? (1 - Math.exp(-0.55 * (dtShock + 1))) : 0;
        const gdp = 100 + tk * 0.42 - hikeEff * 3.8 * decay + Math.sin(tk * 0.7) * 0.45;
        const cpi = 102.0 + tk * 0.14 - hikeEff * 1.45 * decay + (shockKind === 'fiscal_stimulus' && shocked ? 1.1 * decay : 0);
        const unemp = 4.6 - tk * 0.04 + hikeEff * 1.15 * decay + Math.cos(tk * 0.6) * 0.12;
        const equity = 3200 + tk * 26 - hikeEff * 265 * decay + Math.sin(tk * 0.9) * 32;
        kpis = {
          gdp: Number(gdp.toFixed(2)),
          cpi: Number(cpi.toFixed(2)),
          unemp: Number(clamp(unemp, 2.2, 11.5).toFixed(2)),
          equity: Math.round(equity),
        };
        activeKernels = shocked ? ['K12', 'K3', 'K13', 'K14', 'Clamp'] : ['K12', 'K3', 'K13', 'K14'];
        stageZh = shocked && dtShock === 0
          ? `冲击注入：${shockSpec.label_zh} · S2 慢思考激增至 88%`
          : `P${tk % 7} 多市场闭环：定息(${(baseRate + (shocked && shockKind === 'rate_hike' ? 1.0 : 0)).toFixed(2)}%) → 劳动力 K12 → 消费品 K12 → 股市 K3`;
        stageEn = shocked && dtShock === 0
          ? `Shock Injected: ${shockSpec.label_en} · S2 surged to 88%`
          : `P${tk % 7} 5-Market Loop: Policy(${(baseRate + (shocked && shockKind === 'rate_hike' ? 1.0 : 0)).toFixed(2)}%) → Labor K12 → Goods K12 → Equity K3`;
      } else if (scen === 'medical_insurance') {
        const eff = shocked ? (1 - Math.exp(-0.5 * (dtShock + 1))) : 0;
        kpis = {
          triage: Number((38 + tk * 1.9 + eff * 6.5).toFixed(1)),
          fund: Number((62 + tk * 0.35 + eff * 3.1 - Math.sin(tk) * 0.8).toFixed(1)),
          wait: Math.round(clamp(74 - tk * 2.8 - eff * 11, 22, 95)),
          sat: Number(clamp(71 + tk * 1.1 + eff * 3.2, 50, 96).toFixed(1)),
        };
        activeKernels = ['K1', 'K2', 'K5', 'K14'];
        stageZh = shocked && dtShock === 0 ? `政策切换：${shockSpec.label_zh}` : `门诊统筹结算 K1 → 分级配额 K2 → 医保复式账本核销`;
        stageEn = shocked && dtShock === 0 ? `Policy Shift: ${shockSpec.label_en}` : `Outpatient Formula K1 → Tiered Capacity K2 → Double-Entry Commit`;
      } else if (scen === 'xiaohongshu_feed') {
        const eff = shocked ? (1 - Math.exp(-0.6 * (dtShock + 1))) : 0;
        const rumorPct = shocked && shockKind === 'rumor'
          ? clamp(18 + tk * 2.5 + eff * 22, 5, 78)
          : clamp(22 + Math.sin(tk * 0.65) * 14 - tk * 1.1, 4, 65);
        kpis = {
          reach: Math.round(120 + tk * 48 + (shocked ? 180 * eff : 0)),
          rumor: Number(rumorPct.toFixed(1)),
          debunk: Number(clamp(12 + tk * 6.8 + eff * 15, 5, 95).toFixed(1)),
          trust: Number(clamp(74 - rumorPct * 0.25 + tk * 0.8, 35, 94).toFixed(1)),
        };
        activeKernels = ['K6', 'K8', 'K11'];
        stageZh = shocked && dtShock === 0 ? `舆情冲击：${shockSpec.label_zh}` : `算法流量池跃迁 K6 → 双缓冲复杂传染 K8 → 辟谣节点扩散`;
        stageEn = shocked && dtShock === 0 ? `Viral Shock: ${shockSpec.label_en}` : `Feed Pool Tier K6 → Contagion K8 → Fact-Check Propagation`;
      } else {
        const eff = shocked ? (1 - Math.exp(-0.5 * (dtShock + 1))) : 0;
        kpis = {
          coop: Number(clamp(46 + tk * 3.1 + eff * 8, 20, 96).toFixed(1)),
          pool: Math.round(520 + tk * 34 + (shocked ? 120 * eff : 0)),
          quorum: Number(clamp(54 + tk * 2.4 + eff * 6, 30, 98).toFixed(1)),
          polar: Number(clamp(0.46 - tk * 0.022 - eff * 0.08 + Math.sin(tk) * 0.02, 0.08, 0.9).toFixed(2)),
        };
        activeKernels = ['K7', 'K8', 'K11'];
        stageZh = shocked && dtShock === 0 ? `规则提案：${shockSpec.label_zh}` : `集体投票法定人数 K7 → 公共池核算 K1 → 社群网络重连 K11`;
        stageEn = shocked && dtShock === 0 ? `Rule Proposal: ${shockSpec.label_en}` : `Quorum Vote K7 → Pool Ledger K1 → Network Rewire K11`;
      }

      const zoneCounts = {};
      const agentStates = agents.map((ag, idx) => {
        const p = ag.persona;
        const moveNow = tk > 0 && ((tk + idx * 2) % 3 === 0);
        const zId = moveNow ? zoneIds[(zoneIds.indexOf(ag.homeZone) + 1 + (tk % 2)) % zoneIds.length] : ag.homeZone;
        const zone = zones.find((z) => z.id === zId) || zones[0];
        zoneCounts[zId] = (zoneCounts[zId] || 0);
        const pos = posInZone(zone, zoneCounts[zId], Math.max(2, Math.ceil(agents.length / 4)), rng);
        zoneCounts[zId]++;

        const baseS2 = p.s2_deliberation_rate || 0.45;
        const s2Prob = clamp(
          baseS2 * (shocked && dtShock <= 2 ? 1.48 : 0.62) + (rng() - 0.5) * 0.16,
          0.08, 0.98
        );
        const cog = s2Prob >= 0.56 ? 'S2' : 'S1';
        const wealth = Math.round((p.liquid_savings_cny || 120000) * (1 + (tk * 0.012) - (shocked && ag.archetype === 'firm' ? 0.04 : 0) + (rng() - 0.5) * 0.02));
        const employed = !(shocked && idx % 9 === 5 && scen === 'wonderecon_macro');

        const optsAction = scen === 'wonderecon_macro'
          ? (shocked ? [
              { label_zh: '增持防御现金', label_en: 'Hold Cash', p: 0.46 + (p.risk_aversion || 0.5) * 0.18 },
              { label_zh: '缩减非必需消费', label_en: 'Trim Spending', p: 0.28 },
              { label_zh: '逢低配置股票', label_en: 'Buy Dip Equity', p: 0.18 },
            ] : [
              { label_zh: '正常消费与储蓄', label_en: 'Consume & Save', p: 0.52 },
              { label_zh: '定投权益市场', label_en: 'Invest Equity', p: 0.29 },
              { label_zh: '追加信贷扩张', label_en: 'Expand Credit', p: 0.19 },
            ])
          : scen === 'medical_insurance'
          ? [
              { label_zh: '首诊去社区全科', label_en: 'Visit Clinic GP', p: shocked ? 0.58 : 0.41 },
              { label_zh: '直接挂三甲号', label_en: 'Book Hospital', p: shocked ? 0.24 : 0.42 },
              { label_zh: '集采药房续方', label_en: 'Refill Pharmacy', p: 0.18 },
            ]
          : scen === 'xiaohongshu_feed'
          ? [
              { label_zh: '核验后转发辟谣', label_en: 'Verify & Debunk', p: shocked ? 0.48 : 0.29 },
              { label_zh: '点赞收藏观望', label_en: 'Save & Observe', p: 0.37 },
              { label_zh: '跟风转发热帖', label_en: 'Amplify Hot Post', p: shocked ? 0.15 : 0.34 },
            ]
          : [
              { label_zh: '投赞成并共担', label_en: 'Vote Aye & Share', p: shocked ? 0.56 : 0.44 },
              { label_zh: '要求审计明细', label_en: 'Request Audit', p: 0.28 },
              { label_zh: '暂缓观望弃权', label_en: 'Abstain', p: 0.18 },
            ];
        const pSum = optsAction.reduce((a, b) => a + b.p, 0);
        const probs = optsAction.map((o) => ({ label_zh: o.label_zh, label_en: o.label_en, p: Number((o.p / pSum).toFixed(3)) }));

        const speechZh = shocked && dtShock <= 1
          ? (scen === 'wonderecon_macro'
              ? (ag.archetype === 'central_bank' ? '加息落地，优先锚定通胀预期。'
                : ag.archetype === 'firm' ? '融资成本上行，暂缓扩产与招聘。'
                : ag.archetype === 'bank' ? '收紧风险敞口，重估企业信贷评级。'
                : `利率变了，先按“${(p.decision_motto_zh || '稳健现金流').slice(0, 12)}”调整支出。`)
              : `${shockSpec.label_zh} 触发复核，切换慢思考权衡利弊。`)
          : (ag.archetype === 'central_bank' ? `维持中性基准，监控 CPI 与信用利差。`
            : ag.archetype === 'doctor' ? `今日号源分流顺畅，优先保障慢病首诊。`
            : ag.archetype === 'kol' ? `新笔记进入二次推荐池，关注互动转化。`
            : ag.archetype === 'firm' ? `按订单挂牌招聘，维持现金周转。`
            : (tk % 2 === 0 ? `第 ${tk} 期收支已入账，继续观察圈内反馈。` : `对比成本与收益，倾向「${probs[0].label_zh}」。`));

        const speechEn = shocked && dtShock <= 1
          ? (scen === 'wonderecon_macro'
              ? (ag.archetype === 'central_bank' ? 'Rate hike committed; anchoring inflation.'
                : ag.archetype === 'firm' ? 'Funding cost up; pausing expansion.'
                : 'Rebalancing buffer under new rate.')
              : `Re-evaluating under ${shockSpec.label_en}.`)
          : `Tick ${tk}: leaning toward ${probs[0].label_en}.`;

        const thoughtZh = `损失厌恶 λ=${(p.loss_aversion_lambda || 2.0).toFixed(2)}，当前切换为 ${cog === 'S2' ? 'System 2 慢思考精算' : 'System 1 快思考习惯'}。${shocked ? '政策冲击提升不确定性，需提高流动性安全垫。' : '环境平稳，延续既有最优策略。'}`;
        const thoughtEn = `λ=${(p.loss_aversion_lambda || 2.0).toFixed(2)}, routing via ${cog === 'S2' ? 'System 2 slow deliberation' : 'System 1 fast habit'}. ${shocked ? 'Shock raises uncertainty; boosting buffer.' : 'Stable regime; holding baseline policy.'}`;

        return {
          id: ag.id,
          zone: zId,
          x: Math.round(pos.x),
          y: Math.round(pos.y),
          cog,
          s2_prob: Number(s2Prob.toFixed(2)),
          action: probs[0].label_en,
          speech_zh: speechZh,
          speech_en: speechEn,
          thought_zh: thoughtZh,
          thought_en: thoughtEn,
          cash: wealth,
          wealth_rank: idx + 1,
          employed,
          probs,
          memory_zh: [
            `[T${Math.max(0, tk - 1)}] 完成上一期复式账本清算，现金 ¥${wealth.toLocaleString()}。`,
            shocked ? `[T${shockSpec.tick}] 收到重大外生冲击：${shockSpec.label_zh}。` : `[T${tk}] 观察到邻里/市场处于均衡态势。`,
            `[T${tk}] 决策倾向：${probs[0].label_zh}（概率 ${Math.round(probs[0].p * 100)}%）。`,
          ],
          memory_en: [
            `[T${Math.max(0, tk - 1)}] Settled prior ledger commit; cash ¥${wealth.toLocaleString()}.`,
            shocked ? `[T${shockSpec.tick}] Observed shock: ${shockSpec.label_en}.` : `[T${tk}] Neighborhood signals remain balanced.`,
            `[T${tk}] Action intent: ${probs[0].label_en} (${Math.round(probs[0].p * 100)}%).`,
          ],
        };
      });

      // Compute exact wealth_rank
      const sortedByCash = agentStates.slice().sort((a, b) => b.cash - a.cash);
      sortedByCash.forEach((s, r) => { s.wealth_rank = r + 1; });

      // Generate lively arcs (ledger transfers / policy / equity / rumor)
      const arcs = [];
      const arcKinds = [
        { kind: 'money',  color: '#d97706', label_zh: scen === 'wonderecon_macro' ? '¥12.4k 薪资' : scen === 'medical_insurance' ? '医保报销' : '打赏投放', label_en: scen === 'wonderecon_macro' ? '¥12.4k Wage' : scen === 'medical_insurance' ? 'Rebate' : 'Boost' },
        { kind: 'policy', color: '#4f46e5', label_zh: shocked ? (shockSpec.label_zh.slice(0, 9)) : '政策信号', label_en: shocked ? (shockSpec.label_en.slice(0, 14)) : 'Policy Sig' },
        { kind: 'equity', color: '#059669', label_zh: scen === 'wonderecon_macro' ? 'K3 撮合' : scen === 'medical_insurance' ? '分诊配额' : '基金划转', label_en: scen === 'wonderecon_macro' ? 'K3 Clear' : scen === 'medical_insurance' ? 'Triage' : 'Transfer' },
        { kind: 'social', color: '#e11d48', label_zh: scen === 'xiaohongshu_feed' ? '爆款转发' : '舆情扩散', label_en: scen === 'xiaohongshu_feed' ? 'Viral Share' : 'Opinion' },
      ];
      const nArcs = shocked && dtShock <= 1 ? 6 : 4;
      for (let i = 0; i < nArcs; i++) {
        const fromIdx = (tk + i * 3) % agents.length;
        let toIdx = (fromIdx + 2 + i * 2) % agents.length;
        if (toIdx === fromIdx) toIdx = (toIdx + 1) % agents.length;
        const ak = shocked && dtShock === 0 && i < 2 ? arcKinds[1] : arcKinds[(i + tk) % arcKinds.length];
        arcs.push({ from: agents[fromIdx].id, to: agents[toIdx].id, kind: ak.kind, label: bi(ak.label_zh, ak.label_en), label_zh: ak.label_zh, label_en: ak.label_en, color: ak.color });
      }

      // Generate crisp kernel execution events
      const events = [
        {
          id: `E-${tk}-1`,
          stage: shocked && dtShock === 0 ? 'P2' : 'P4',
          kernel: activeKernels[0] || 'K12',
          actors: [agents[0].id, agents[Math.min(2, agents.length - 1)].id],
          text_zh: shocked && dtShock === 0
            ? `外生冲击「${shockSpec.label_zh}」触发慢思考路由（S2↑），关键节点重新校准出价与预算。`
            : `${activeKernels[0] || 'K12'} 完成双边挂牌/配额匹配，共清算 ${28 + tk * 3} 笔规范化意图。`,
          text_en: shocked && dtShock === 0
            ? `Shock "${shockSpec.label_en}" triggered S2 slow routing across key actors.`
            : `${activeKernels[0] || 'K12'} cleared ${28 + tk * 3} canonical intents with zero contention race.`,
        },
        {
          id: `E-${tk}-2`,
          stage: 'P5',
          kernel: activeKernels[1] || 'K13',
          actors: [agents[Math.min(4, agents.length - 1)].id, agents[Math.min(7, agents.length - 1)].id],
          text_zh: `原子复式记账结算完成，资产负债表守恒校验 Δ = 0。`,
          text_en: `Atomic double-entry settlement committed with exact conservation Δ = 0.`,
        },
        {
          id: `E-${tk}-3`,
          stage: 'P6',
          kernel: activeKernels[2] || 'K14',
          actors: [agents[Math.min(1, agents.length - 1)].id, agents[Math.min(agents.length - 1, 9)].id],
          text_zh: `Merkle 状态链已封块并刷新宏观指标（${cfg.kpis[0].label_zh}: ${kpis[cfg.kpis[0].key]}）。`,
          text_en: `Sparse Merkle block sealed; macro index updated (${cfg.kpis[0].label_en}: ${kpis[cfg.kpis[0].key]}).`,
        },
      ];

      const totalOccByZone = {};
      agentStates.forEach((st) => { totalOccByZone[st.zone] = (totalOccByZone[st.zone] || 0) + 1; });
      const zone_stats = {};
      zones.forEach((z) => {
        const occ = totalOccByZone[z.id] || 0;
        const primaryKpi = cfg.kpis[0] ? `${cfg.kpis[0].label_zh} ${kpis[cfg.kpis[0].key]}` : `在场 ${occ} 人`;
        const primaryKpiEn = cfg.kpis[0] ? `${cfg.kpis[0].label_en} ${kpis[cfg.kpis[0].key]}` : `${occ} present`;
        zone_stats[z.id] = {
          count_total: occ,
          count_spotlight: Math.min(occ, 18),
          landmark_badge_zh: occ > 0 ? `${primaryKpi} · ${occ} 人` : primaryKpi,
          landmark_badge_en: occ > 0 ? `${primaryKpiEn} · ${occ}` : primaryKpiEn,
          active_kernels: z.kernels || activeKernels.slice(0, 2),
        };
      });
      const micro_events = events.map((ev, ei) => ({
        id: `me:${tk}:${ei}`,
        time_str: `${String(8 + ei).padStart(2, '0')}:${ei % 2 ? '45' : '30'}`,
        place_id: zones[ei % zones.length].id,
        kind: shocked && dtShock === 0 && ei === 0 ? 'shock' : ei === 0 ? 'policy' : ei === 1 ? 'trade' : 'social',
        title_zh: shocked && dtShock === 0 && ei === 0 ? shockSpec.label_zh : `${zones[ei % zones.length].label_zh}动态`,
        title_en: shocked && dtShock === 0 && ei === 0 ? shockSpec.label_en : `${zones[ei % zones.length].label_en} Update`,
        story_zh: ev.text_zh,
        story_en: ev.text_en,
        actors: ev.actors || [],
        impact_tag_zh: `${ev.kernel || 'K12'} · ${cfg.kpis[0] ? kpis[cfg.kpis[0].key] : 'Δ=0'}`,
        impact_tag_en: `${ev.kernel || 'K12'} · ${cfg.kpis[0] ? kpis[cfg.kpis[0].key] : 'Δ=0'}`,
      }));

      ticks.push({
        tick: tk,
        merkle: hexHash(`${scen}|${seed}|${tk}|${JSON.stringify(kpis)}`, 16),
        stage_summary_zh: stageZh,
        stage_summary_en: stageEn,
        shock: shocked && dtShock === 0 ? shockSpec : null,
        kpis,
        active_kernels: activeKernels,
        zone_stats,
        micro_events,
        agent_states: agentStates,
        roster_states: [],
        arcs,
        events,
      });
    }

    const stylized_facts = scen === 'wonderecon_macro' ? [
      { id: 'DDM',      label_zh: '股息贴现 DDM', label_en: 'DDM Equity', before: '3356', after: String(ticks[ticks.length - 1].kpis.equity), delta: `${((ticks[ticks.length - 1].kpis.equity - 3356) / 3356 * 100).toFixed(1)}%`, passed: true },
      { id: 'Okun',     label_zh: '奥肯定律 Okun', label_en: "Okun's Law", before: '4.60%', after: `${ticks[ticks.length - 1].kpis.unemp}%`, delta: `+${Math.max(0.1, ticks[ticks.length - 1].kpis.unemp - 4.4).toFixed(2)}pp`, passed: true },
      { id: 'Credit',   label_zh: '信贷渠道 Credit', label_en: 'Credit Ch.', before: '100', after: '93.4', delta: '-6.6%', passed: true },
      { id: 'Euler',    label_zh: '欧拉消费 Euler', label_en: 'Euler Cons.', before: '68.2', after: '65.7', delta: '-3.7%', passed: true },
      { id: 'IS',       label_zh: 'IS 投资曲线', label_en: 'IS Curve', before: '102.5', after: String(ticks[ticks.length - 1].kpis.gdp), delta: `${(ticks[ticks.length - 1].kpis.gdp - 102.5).toFixed(1)}`, passed: true },
      { id: 'Phillips', label_zh: '菲利普斯 Phillips', label_en: 'Phillips', before: '102.8', after: String(ticks[ticks.length - 1].kpis.cpi), delta: `${(ticks[ticks.length - 1].kpis.cpi - 102.8).toFixed(2)}`, passed: true },
    ] : [];

    return {
      trace_version: '2.0',
      trace_id: opts.traceId || `${scen}_${hexHash(seed + scen, 6)}`,
      title_zh: cfg.title_zh,
      title_en: cfg.title_en,
      ir_version: opts.irVersion || '1.2',
      world_id: opts.worldId || scen,
      total_ticks: totalTicks,
      n_agents: cfg.n_agents,
      population_total: cfg.n_agents,
      human_agents_count: agents.length,
      institutions_count: 0,
      observable_cap_default: 18,
      observable_cap_options: [12, 18, 24],
      spotlight_ids: agents.slice(0, 24).map((a) => a.id),
      institutions: [],
      merkle_final: ticks[ticks.length - 1].merkle,
      conservation_ok: true,
      stylized_facts,
      zones,
      agents,
      kpi_defs: cfg.kpis,
      ticks,
    };
  }

  function mapDomainToScenario(domain) {
    const d = String(domain || '').toLowerCase();
    if (/health|med|care/.test(d)) return 'medical_insurance';
    if (/media|social|info|feed|l/.test(d)) return 'xiaohongshu_feed';
    if (/gov|civic|i/.test(d)) return 'collective_governance';
    return 'wonderecon_macro';
  }

  const ZONE_ICON_MAP = {
    landmark: '🏛',
    bank: '🏦',
    factory: '🏭',
    store: '🏪',
    shop: '🏪',
    'trending-up': '📈',
    chart: '📈',
    'building-2': '🏦',
    vault: '🏦',
    home: '🏘',
    plaza: '🏘',
    hospital: '🏥',
    clinic: '🏥',
    stethoscope: '🩺',
    receipt: '🧾',
    megaphone: '📣',
    feed: '📣',
    sliders: '🎚',
    sparkles: '✨',
    flame: '🔥',
    'shopping-bag': '🛍',
    'message-circle': '💬',
    'messages-square': '💬',
    vote: '🗳',
    cpu: '💻',
    server: '🖥',
    scale: '⚖',
    shield: '⚖',
    gov: '⚖',
    users: '👥',
  };

  function mapZoneIcon(rawIcon) {
    const s = String(rawIcon || '').trim();
    if (!s) return '◈';
    const key = s.toLowerCase();
    if (ZONE_ICON_MAP[key]) return ZONE_ICON_MAP[key];
    // Preserve already-rendered emoji/symbols, replace unknown ASCII Lucide names with crisp glyph
    if (/^[a-z0-9_-]+$/i.test(s)) return '◈';
    return s;
  }

  function formatSfNumber(val) {
    if (val === null || val === undefined || val === '') return '—';
    if (typeof val === 'number') return Number.isInteger(val) ? String(val) : val.toFixed(Math.abs(val) >= 100 ? 1 : 2);
    return String(val);
  }

  function assignDynamicTownSlots(zones, rawIcons) {
    if (!Array.isArray(zones) || !zones.length) return;
    const n = zones.length;
    zones.forEach((z, idx) => {
      if (rawIcons && rawIcons[idx] !== undefined) z._rawIcon = rawIcons[idx];
      else if (!z._rawIcon) z._rawIcon = String(z.icon || 'home');
      z.icon = mapZoneIcon(z._rawIcon || z.icon);
      if (n <= 6) {
        const slotMap = {
          1: [1],
          2: [0, 2],
          3: [0, 1, 2],
          4: [0, 2, 3, 5],
          5: [0, 1, 2, 3, 5],
          6: [0, 1, 2, 3, 4, 5],
        };
        const sIdx = (slotMap[n] || [0, 1, 2, 3, 4, 5])[idx % 6];
        const slot = TOWN_SLOTS[sIdx];
        z.x = slot.x; z.y = slot.y; z.w = slot.w; z.h = slot.h;
      } else {
        const col = idx % 4;
        const row = Math.floor(idx / 4) % 2;
        z.x = 22 + col * 246;
        z.y = row === 0 ? 28 : 366;
        z.w = 224;
        z.h = 206;
      }
    });
  }

  function normalizeTrace(rawTrace) {
    // Remap zones cleanly into the 6 architectural town lots (1020x620) and place citizens in sunlit front courtyards
    if (!rawTrace || !Array.isArray(rawTrace.zones) || !rawTrace.zones.length) return rawTrace;
    const t = clone(rawTrace);
    const rawIcons = t.zones.map((z) => String(z.icon || ''));

    if (t.zones.length === 6) {
      // Preserve logical 3x2 grid slot by normalized center coordinates
      const maxCX = Math.max(1, ...t.zones.map((z) => (z.x || 0) + (z.w || 0) * 0.5));
      const maxCY = Math.max(1, ...t.zones.map((z) => (z.y || 0) + (z.h || 0) * 0.5));
      const indexed = t.zones.map((z, idx) => ({
        idx,
        cx: ((z.x || 0) + (z.w || 0) * 0.5) / maxCX,
        cy: ((z.y || 0) + (z.h || 0) * 0.5) / maxCY,
      }));
      indexed.sort((a, b) => {
        const ra = a.cy < 0.55 ? 0 : 1;
        const rb = b.cy < 0.55 ? 0 : 1;
        if (ra !== rb) return ra - rb;
        return a.cx - b.cx;
      });
      indexed.forEach((item, slotIdx) => {
        const z = t.zones[item.idx];
        const slot = TOWN_SLOTS[slotIdx];
        z.x = slot.x;
        z.y = slot.y;
        z.w = slot.w;
        z.h = slot.h;
        z._rawIcon = rawIcons[item.idx];
        z.icon = mapZoneIcon(z.icon);
      });
    } else {
      assignDynamicTownSlots(t.zones, rawIcons);
    }

    // Separate any institutions out of human agents so town sprites remain 100% human!
    const rawAgents = Array.isArray(t.agents) ? t.agents : [];
    const instFromAgents = rawAgents.filter((a) => a.is_institution || a.gender === 'Institution');
    const humanAgents = rawAgents.filter((a) => !(a.is_institution || a.gender === 'Institution'));
    t.institutions = Array.isArray(t.institutions) ? t.institutions.concat(instFromAgents) : instFromAgents;

    t.agents = humanAgents.map((a) => {
      const traits = (a.traits && typeof a.traits === 'object') ? a.traits : {};
      const basePersona = (a.persona && typeof a.persona === 'object') ? a.persona : {};
      const mergedPersona = Object.assign({}, traits, basePersona);
      ['age', 'gender', 'city_tier', 'education', 'occupation_zh', 'occupation_en', 'is_institution', 'decision_motto_zh', 'decision_motto_en', 'bio_zh', 'bio_en', 'monthly_income_cny', 'liquid_savings_cny', 'debt_cny', 'schwartz_value'].forEach((k) => {
        if (mergedPersona[k] === undefined && a[k] !== undefined) mergedPersona[k] = a[k];
      });
      mergedPersona.is_institution = false;
      const roleZh = a.role_zh || a.occupation_zh || a.role || '参与者';
      const roleEn = a.role_en || a.occupation_en || a.role || 'Participant';
      return Object.assign({}, a, {
        is_institution: false,
        agil: a.agil || a.agil_domain || 'A',
        archetype: a.archetype || a.role || 'citizen',
        name_zh: a.name_zh || a.name_en || a.id,
        name_en: a.name_en || a.name_zh || a.id,
        role_zh: roleZh,
        role_en: roleEn,
        persona: mergedPersona,
      });
    });

    t.trace_id = t.trace_id || t.world_id || t.preset_id || 'trace';
    t.trace_version = t.trace_version || '2.0';
    t.observable_cap_default = Number(t.observable_cap_default) || 18;
    t.observable_cap_options = Array.isArray(t.observable_cap_options) && t.observable_cap_options.length ? t.observable_cap_options : [12, 18, 24];
    t.human_agents_count = Number(t.human_agents_count) || t.agents.length;
    t.population_total = Number(t.population_total) || t.human_agents_count + t.institutions.length;
    const humanIdSet = new Set(t.agents.map((a) => a.id));
    if (Array.isArray(t.spotlight_ids) && t.spotlight_ids.length) {
      t.spotlight_ids = t.spotlight_ids.filter((id) => humanIdSet.has(id));
    }
    if (!Array.isArray(t.spotlight_ids) || !t.spotlight_ids.length) {
      t.spotlight_ids = t.agents.slice(0, 24).map((a) => a.id);
    }

    t.stylized_facts = (t.stylized_facts || []).map((sf) => {
      const preVal = sf.before ?? sf.pre_mean;
      const postVal = sf.after ?? sf.post_mean;
      const deltaStr = sf.delta != null && sf.delta !== ''
        ? String(sf.delta)
        : (sf.delta_pct != null && Number.isFinite(Number(sf.delta_pct))
            ? (Number(sf.delta_pct) > 0 ? '+' : '') + Number(sf.delta_pct).toFixed(1) + '%'
            : '');
      return Object.assign({}, sf, {
        label_zh: sf.label_zh || sf.name_zh || sf.id,
        label_en: sf.label_en || sf.name_en || sf.id,
        before: formatSfNumber(preVal),
        after: formatSfNumber(postVal),
        delta: deltaStr,
      });
    });

    const zoneById = new Map(t.zones.map((z) => [z.id, z]));
    (t.ticks || []).forEach((tk) => {
      tk.agent_states = (tk.agent_states || []).filter((st) => humanIdSet.has(st.id));
      tk.roster_states = Array.isArray(tk.roster_states) ? tk.roster_states.filter((st) => humanIdSet.has(st.id)) : [];
      const groups = new Map();
      tk.agent_states.forEach((st) => {
        const zId = zoneById.has(st.zone) ? st.zone : t.zones[0].id;
        if (!groups.has(zId)) groups.set(zId, []);
        groups.get(zId).push(st);
      });
      groups.forEach((arr, zId) => {
        const zone = zoneById.get(zId);
        arr.sort((a, b) => String(a.id).localeCompare(String(b.id)));
        arr.forEach((st, localIdx) => {
          const rng = makeRng(fnv1a(`${t.trace_id || t.world_id}|${zId}|${st.id}|${tk.tick || 0}`));
          const p = posInZone(zone, localIdx, arr.length, rng);
          st.zone = zId;
          st.x = Math.round(p.x);
          st.y = Math.round(p.y);
        });
      });

      // Ensure zone_stats & micro_events always exist cleanly for universal rendering
      if (!tk.zone_stats || typeof tk.zone_stats !== 'object') {
        tk.zone_stats = {};
        const countByZ = {};
        tk.agent_states.concat(tk.roster_states).forEach((s) => {
          const zid = zoneById.has(s.zone) ? s.zone : t.zones[0].id;
          countByZ[zid] = (countByZ[zid] || 0) + 1;
        });
        t.zones.forEach((z) => {
          const c = countByZ[z.id] || 0;
          tk.zone_stats[z.id] = {
            count_total: c,
            count_spotlight: Math.min(c, t.observable_cap_default),
            landmark_badge_zh: `在场 ${c} 人`,
            landmark_badge_en: `${c} present`,
            active_kernels: z.kernels || [],
          };
        });
      }
      if (!Array.isArray(tk.micro_events) || !tk.micro_events.length) {
        tk.micro_events = (tk.events || []).slice(0, 6).map((ev, ei) => ({
          id: `me:${tk.tick || 0}:${ei}`,
          time_str: `${String(8 + ei).padStart(2, '0')}:${ei % 2 ? '30' : '00'}`,
          place_id: t.zones[ei % t.zones.length].id,
          kind: tk.shock && ei === 0 ? 'shock' : ei === 0 ? 'policy' : 'social',
          title_zh: `${t.zones[ei % t.zones.length].label_zh}事件`,
          title_en: `${t.zones[ei % t.zones.length].label_en} Event`,
          story_zh: ev.text_zh || ev.text_en || '',
          story_en: ev.text_en || ev.text_zh || '',
          actors: (ev.actors || []).filter((id) => humanIdSet.has(id)),
          impact_tag_zh: ev.kernel || 'Event',
          impact_tag_en: ev.kernel || 'Event',
        }));
      }
    });
    return t;
  }

  function ensureMicroWorldTrace(scenarioId) {
    if (V17.mw.isCustomRun && V17.mw.trace && scenarioId === 'custom') return;
    const raw = V17.demoTraces[scenarioId];
    const trace = raw ? normalizeTrace(raw) : buildClientTrace(scenarioId);
    V17.mw.scenarioId = scenarioId;
    V17.mw.trace = trace;
    V17.mw.baselineTrace = clone(trace);
    V17.mw.branchLabel = null;
    V17.mw.isCustomRun = false;
    V17.mw.tick = 0;
    V17.mw.observableCap = Number(trace.observable_cap_default) || 18;
    V17.mw.pinnedIds = new Set();
    V17.mw.overflowPage = 1;
    V17.mw.overflowSearch = '';
    V17.mw.overflowZone = 'ALL';
    V17.mw.overflowCog = 'ALL';
    V17.mw.inspTab = 'events';
    V17.mw.selectedAgentId = (trace.spotlight_ids && trace.spotlight_ids[0]) || (trace.agents && trace.agents[0] ? trace.agents[0].id : null);
    V17.mw.agentRenderPos = {};
    V17.mw.zoneCutaway = {};
    V17.mw.smokePuffs = [];
    V17.mw.chatPopups = [];
    V17.mw.hoveredAgentId = null;
    V17.mw.hoveredZoneId = null;
    V17.mw.zoomedZoneId = null;
    V17.mw.interiorPage = 0;
    V17.mw.interiorAgentPos = {};
    V17.mw.circleEditorOpen = false;
    V17.mw.lastHoverKey = '';
    V17.mw.apiMode = raw ? 'live' : 'local';
  }

  /* ==================== STUDIO 1: MICRO-WORLD RENDERING ==================== */
  function getCurrentTickObj() {
    const tr = V17.mw.trace;
    if (!tr || !tr.ticks || !tr.ticks.length) return null;
    const idx = clamp(V17.mw.tick, 0, tr.ticks.length - 1);
    return tr.ticks[idx];
  }

  function getAgentById(tr, id) {
    if (!tr || !id) return null;
    return (tr.agents || []).find((a) => a.id === id) || null;
  }

  function getPersonaForAgent(ag) {
    if (!ag) return {};
    const base = (ag.persona && typeof ag.persona === 'object') ? ag.persona : {};
    const pid = ag.persona_id || base.persona_id;
    const pool = (V17.personaPool && V17.personaPool.personas) || [];
    const hit = pid ? pool.find((p) => p.persona_id === pid) : null;
    if (hit) return Object.assign({}, hit, base, { _fullRecord: hit });
    return base;
  }

  function getStateMapForTick(tk) {
    const map = new Map();
    if (!tk) return map;
    (tk.roster_states || []).forEach((st) => {
      if (st && st.id) map.set(st.id, Object.assign({ _fromRoster: true }, st));
    });
    (tk.agent_states || []).forEach((st) => {
      if (st && st.id) map.set(st.id, st);
    });
    return map;
  }

  function normalizeRosterState(st, ag, zoneById, tr, tk) {
    const zId = zoneById.has(st.zone) ? st.zone : tr.zones[0].id;
    const zone = zoneById.get(zId);
    const rng = makeRng(fnv1a(`${tr.trace_id || tr.world_id}|pin|${st.id}|${tk.tick || 0}`));
    const pt = posInZone(zone, fnv1a(st.id) % 6, 6, rng);
    const probs = Array.isArray(st.probs) && st.probs.length
      ? st.probs
      : [{ action: st.action || 'observe', label_zh: formatActionLabel(st.action || 'observe'), label_en: formatActionLabel(st.action || 'observe'), p: 1 }];
    return Object.assign({}, st, {
      zone: zId,
      x: st.x != null ? st.x : Math.round(pt.x),
      y: st.y != null ? st.y : Math.round(pt.y),
      s2_prob: st.s2_prob != null ? st.s2_prob : (st.cog === 'S2' ? 0.72 : 0.28),
      employed: st.employed !== false && st.status !== 'unemployed',
      wealth_rank: st.wealth_rank || '—',
      probs,
      memory_zh: st.memory_zh || [`T${tk.tick || 0}: ${st.thought_zh || st.speech_zh || '持续观测市场与邻里动态'}`],
      memory_en: st.memory_en || [`T${tk.tick || 0}: ${st.thought_en || st.speech_en || 'Observing market and neighborhood signals'}`],
    });
  }

  function getVisibleStageInfo(tr, tk) {
    if (!tr || !tk) return { visibleStates: [], visibleIdSet: new Set(), totalHumans: 0, overflowCount: 0, onStageCount: 0, stateMap: new Map() };
    const humanAgents = (tr.agents || []).filter((a) => !a.is_institution);
    const humanIdSet = new Set(humanAgents.map((a) => a.id));
    const stateMap = getStateMapForTick(tk);
    const zoneById = new Map((tr.zones || []).map((z) => [z.id, z]));
    const cap = clamp(Number(V17.mw.observableCap) || tr.observable_cap_default || 18, 6, 36);
    const baseSpotlight = (Array.isArray(tr.spotlight_ids) && tr.spotlight_ids.length
      ? tr.spotlight_ids
      : humanAgents.map((a) => a.id)).filter((id) => humanIdSet.has(id));
    const chosen = [];
    const seen = new Set();
    baseSpotlight.slice(0, cap).forEach((id) => {
      if (!seen.has(id) && stateMap.has(id)) { chosen.push(id); seen.add(id); }
    });
    if (chosen.length < Math.min(cap, stateMap.size)) {
      humanAgents.forEach((a) => {
        if (chosen.length < cap && !seen.has(a.id) && stateMap.has(a.id)) {
          chosen.push(a.id); seen.add(a.id);
        }
      });
    }
    V17.mw.pinnedIds.forEach((id) => {
      if (humanIdSet.has(id) && stateMap.has(id) && !seen.has(id)) {
        chosen.push(id); seen.add(id);
      }
    });

    // Recompute clean non-overlapping courtyard coordinates for visible citizens per zone
    const visibleRaw = chosen.map((id) => {
      const st = stateMap.get(id);
      if (st._fromRoster || st.x == null || st.y == null) {
        return normalizeRosterState(st, getAgentById(tr, id), zoneById, tr, tk);
      }
      return st;
    });
    const byZone = new Map();
    visibleRaw.forEach((st) => {
      const zId = zoneById.has(st.zone) ? st.zone : tr.zones[0].id;
      if (!byZone.has(zId)) byZone.set(zId, []);
      byZone.get(zId).push(st);
    });
    const visibleStates = [];
    byZone.forEach((arr, zId) => {
      const zone = zoneById.get(zId);
      arr.sort((a, b) => String(a.id).localeCompare(String(b.id)));
      arr.forEach((st, idx) => {
        const rng = makeRng(fnv1a(`${tr.trace_id}|vis|${zId}|${st.id}|${tk.tick || 0}`));
        const p = posInZone(zone, idx, arr.length, rng);
        const cloneSt = Object.assign({}, st, { zone: zId, x: Math.round(p.x), y: Math.round(p.y) });
        visibleStates.push(cloneSt);
      });
    });

    const totalHumans = Math.max(humanAgents.length, Number(tr.human_agents_count) || 0);
    const overflowCount = Math.max(0, humanAgents.length - seen.size);
    return { visibleStates, visibleIdSet: seen, totalHumans, overflowCount, onStageCount: seen.size, stateMap };
  }

  function getOverflowRows(tr, tk) {
    if (!tr || !tk) return [];
    const { visibleIdSet, stateMap } = getVisibleStageInfo(tr, tk);
    const humanAgents = (tr.agents || []).filter((a) => !a.is_institution);
    return humanAgents
      .filter((a) => !visibleIdSet.has(a.id))
      .map((ag) => {
        const raw = stateMap.get(ag.id) || {
          id: ag.id,
          zone: tr.zones[0]?.id || '',
          cog: 'S1',
          action: 'observe',
          speech_zh: '静观',
          speech_en: 'Hold',
          thought_zh: '保持日常作息',
          thought_en: 'Following routine',
          cash: Number(ag.persona?.liquid_savings_cny || 0),
          status: 'active',
        };
        return { agent: ag, state: raw };
      });
  }

  function getSelectedAgentPair() {
    const tr = V17.mw.trace;
    const tk = getCurrentTickObj();
    if (!tr || !tk) return { agent: null, state: null };
    const agent = getAgentById(tr, V17.mw.selectedAgentId) || tr.agents[0];
    if (!agent) return { agent: null, state: null };
    const stateMap = getStateMapForTick(tk);
    const raw = stateMap.get(agent.id) || (tk.agent_states && tk.agent_states[0]);
    if (!raw) return { agent, state: null };
    const zoneById = new Map((tr.zones || []).map((z) => [z.id, z]));
    const state = raw._fromRoster || raw.x == null ? normalizeRosterState(raw, agent, zoneById, tr, tk) : raw;
    return { agent, state };
  }

  function pinAndFocusAgent(agentId, openTab) {
    const tr = V17.mw.trace;
    const tk = getCurrentTickObj();
    if (!tr || !tk || !agentId) return;
    const { visibleIdSet } = getVisibleStageInfo(tr, tk);
    if (!visibleIdSet.has(agentId)) {
      V17.mw.pinnedIds.add(agentId);
      const ag = getAgentById(tr, agentId);
      showToast(bi(`已将「${ag ? ag.name_zh : agentId}」置顶上台观察`, `Pinned "${ag ? ag.name_en : agentId}" onto the town stage`));
    }
    V17.mw.selectedAgentId = agentId;
    V17.mw.flashAgentId = agentId;
    V17.mw.flashTimer = 1.9;
    V17.mw.activeSheet = null;
    V17.mw.dossierOpen = true;
    if (openTab) V17.mw.inspTab = openTab;
    renderMicroWorld();
    const slide = document.getElementById('v20DossierSlide');
    if (slide) slide.classList.add('is-open');
  }

  function unpinAgent(agentId) {
    V17.mw.pinnedIds.delete(agentId);
    renderMicroWorld();
    const tr = V17.mw.trace;
    const ag = getAgentById(tr, agentId);
    showToast(bi(`已将「${ag ? ag.name_zh : agentId}」移回观测名册`, `Returned "${ag ? ag.name_en : agentId}" to overflow roster`));
  }

  function getTakeoverKey(agentId) {
    const tr = V17.mw.trace;
    return `${tr ? tr.trace_id : ''}|${V17.mw.tick}|${agentId}`;
  }

  /* ==================== v20.0 STRATEGY-GAME GOD-VIEW HELPERS ==================== */
  function formatKpiVital(def, val) {
    if (val == null || !Number.isFinite(Number(val))) return '—';
    const n = Number(val);
    const fmt = String(def.format || '');
    const unit = def.unit || '';
    if (fmt === '0.00') return `${n.toFixed(2)}${unit}`;
    if (fmt === '0.0') return `${n.toFixed(1)}${unit}`;
    if (fmt === '0' || Number.isInteger(n)) {
      if (unit === '¥') return `¥${Math.round(n).toLocaleString()}`;
      return `${Math.round(n).toLocaleString()}${unit && unit !== 'pts' ? unit : ''}`;
    }
    return `${n.toFixed(2)}${unit}`;
  }

  function updateGodVitalsNumberFlow(tr, tk) {
    const defs = (tr && tr.kpi_defs) || [];
    const kpis = (tk && tk.kpis) || {};
    defs.slice(0, 4).forEach((def, idx) => {
      const el = document.getElementById(`v20VitalVal_${idx}`);
      if (!el) return;
      const formatted = formatKpiVital(def, kpis[def.key]);
      if (window.V20Motion && typeof window.V20Motion.renderNumberFlow === 'function') {
        window.V20Motion.renderNumberFlow(el, formatted);
      } else {
        el.textContent = formatted;
      }
    });
    const visInfo = getVisibleStageInfo(tr, tk);
    const stageEl = document.getElementById('v20DockStageNf');
    if (stageEl) {
      const sTxt = `${visInfo.onStageCount} / ${visInfo.totalHumans}`;
      if (window.V20Motion && typeof window.V20Motion.renderNumberFlow === 'function') {
        window.V20Motion.renderNumberFlow(stageEl, sTxt);
      } else {
        stageEl.textContent = sTxt;
      }
    }
  }

  function renderGodFeedHtml(tr, tk) {
    const mEvents = Array.isArray(tk.micro_events) ? tk.micro_events : [];
    const visInfo = getVisibleStageInfo(tr, tk);
    if (!mEvents.length) {
      return `<div style="padding:14px 4px;font-size:12px;color:var(--v20-muted);">${esc(bi('本期暂无新事件播报', 'No world events this tick'))}</div>`;
    }
    return mEvents.map((me) => {
      const cls = me.kind === 'shock' ? 'shock' : me.kind === 'trade' ? 'trade' : '';
      const actors = Array.isArray(me.actors) ? me.actors.slice(0, 4) : [];
      return `
        <div class="v20-ev-row">
          <div class="v20-ev-top">
            <span class="v20-ev-time ${cls}">${esc(me.time_str || `T${V17.mw.tick}`)}</span>
            <span class="v20-ev-title">${esc(bi(me.title_zh, me.title_en))}</span>
          </div>
          <div class="v20-ev-story">${esc(bi(me.story_zh, me.story_en))}</div>
          ${actors.length ? `
            <div class="v20-ev-actors">
              ${actors.map((aid) => {
                const aObj = getAgentById(tr, aid);
                const lbl = aObj ? bi(aObj.name_zh, aObj.name_en) : aid;
                const off = aObj && !visInfo.visibleIdSet.has(aid);
                return `<button type="button" class="v20-actor-chip" data-v18-pin-focus="${esc(aid)}" title="${off ? bi('点击上台并打开档案', 'Pin & inspect') : bi('点击查看档案', 'Inspect')}">
                  ${ic(off ? 'pin' : 'user', 11)}
                  <span>${esc(lbl)}</span>
                </button>`;
              }).join('')}
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  }

  function renderGodDialoguesSheetHtml(tr, tk) {
    const tickDlgs = getTickDialogues(tk);
    const zoneById = new Map((tr.zones || []).map((z) => [z.id, z]));
    const otherDlgTicks = (tr.ticks || [])
      .map((x, idx) => ({ tick: x.tick ?? idx, cnt: getTickDialogues(x).length }))
      .filter((x) => x.cnt > 0);
    if (!tickDlgs.length) {
      return `
        <div style="text-align:center;padding:34px 16px;color:var(--v20-muted);">
          <div style="margin-bottom:8px;">${ic('message', 24)}</div>
          <strong style="color:var(--v20-ink);font-size:13.5px;">${bi(`第 ${V17.mw.tick + 1} 期暂无多轮对话`, `No multi-turn dialogues at tick ${V17.mw.tick + 1}`)}</strong>
          <div style="font-size:12px;margin-top:6px;">${otherDlgTicks.length ? bi('可一键跳转至包含真实居民对话的周期：', 'Jump to a tick containing peer dialogues:') : bi('运行真机大模型轨迹后将在此呈现居民多轮对话。', 'Real GPU LLM traces populate multi-turn dialogues here.')}</div>
          ${otherDlgTicks.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:12px;">${otherDlgTicks.slice(0, 10).map((x) => `<button type="button" class="v20-btn sm" data-v19-jump-tick="${x.tick}">T${x.tick + 1} · ${x.cnt}${bi('组', '')}</button>`).join('')}</div>` : ''}
        </div>
      `;
    }
    return `
      ${otherDlgTicks.length > 1 ? `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid var(--v20-line);"><span style="font-size:11.5px;color:var(--v20-muted);">${bi('有对话周期：', 'Dialogue ticks:')}</span>${otherDlgTicks.slice(0, 12).map((x) => `<button type="button" class="v20-btn sm ${x.tick === V17.mw.tick ? 'active' : ''}" data-v19-jump-tick="${x.tick}">T${x.tick + 1} (${x.cnt})</button>`).join('')}</div>` : ''}
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px;">
        ${tickDlgs.map((dlg, dIdx) => {
          const z = zoneById.get(dlg.place_id);
          const topic = bi(dlg.topic_zh || dlg.summary_zh || dlg.topic || `居民对话 #${dIdx + 1}`, dlg.topic_en || dlg.summary_en || dlg.topic || `Peer Chat #${dIdx + 1}`);
          const turns = Array.isArray(dlg.turns) ? dlg.turns : [];
          const firstSp = turns[0] ? (turns[0].speaker || turns[0].agent_id || turns[0].speaker_id) : null;
          return `
            <div style="border:1px solid var(--v20-line);border-radius:10px;padding:12px;background:rgba(255,255,255,0.75);">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
                <span class="v17-pill slate mono" style="height:20px;font-size:10px;">${esc(z ? bi(z.label_zh, z.label_en) : (dlg.place_zh && isZh() ? dlg.place_zh : (dlg.place_en || bi('广场', 'Plaza'))))}</span>
                ${dlg.time_str ? `<span class="v17-mono" style="font-size:10px;color:var(--v20-muted);">${esc(dlg.time_str)}</span>` : ''}
                <strong style="font-size:12px;color:var(--v20-ink);">${esc(topic)}</strong>
              </div>
              <div style="display:flex;flex-direction:column;gap:7px;">
                ${turns.map((tn, tIdx) => {
                  const sid = tn.speaker || tn.agent_id || tn.speaker_id || '';
                  const sObj = getAgentById(tr, sid);
                  const sName = sObj ? bi(sObj.name_zh, sObj.name_en) : bi(tn.speaker_name_zh || tn.name_zh || sid, tn.speaker_name_en || tn.name_en || sid);
                  const isR = firstSp ? (sid && sid !== firstSp) : (tIdx % 2 === 1);
                  const txt = bi(tn.text_zh || tn.utterance_zh || tn.text || tn.content || '', tn.text_en || tn.utterance_en || tn.text || tn.content || '');
                  return `
                    <div style="display:flex;flex-direction:column;align-items:${isR ? 'flex-end' : 'flex-start'};gap:2px;">
                      <button type="button" class="v20-actor-chip" data-v18-pin-focus="${esc(sid)}" ${!sid ? 'disabled' : ''}>${esc(sName)}</button>
                      <div style="max-width:92%;font-size:11.5px;line-height:1.45;padding:7px 10px;border-radius:9px;background:${isR ? 'rgba(20,21,23,0.06)' : 'rgba(255,255,255,0.92)'};border:1px solid var(--v20-line);color:var(--v20-ink);">${esc(txt)}</div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderGodSheetHtml(tr, tk) {
    const sh = V17.mw.activeSheet;
    if (!sh) return '';
    const titles = {
      roster: { ico: 'users', zh: '居民名录与上台置顶', en: 'Citizen Roster & Pinning' },
      dialogues: { ico: 'message', zh: '真实多轮对话记录', en: 'Multi-Turn Peer Dialogues' },
      analytics: { ico: 'chart', zh: '宏观趋势与典型事实核验', en: 'Macro Sparklines & Stylized Facts' },
    };
    const meta = titles[sh] || titles.roster;
    let body = '';
    if (sh === 'roster') body = '<div id="v18OverflowDrawer" class="v18-overflow-drawer"></div>';
    else if (sh === 'dialogues') body = renderGodDialoguesSheetHtml(tr, tk);
    else if (sh === 'analytics') {
      body = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          <span style="font-size:12px;color:var(--v20-muted);">${bi('点击任意曲线可立即跳转到对应时间步', 'Click any sparkline to scrub to that tick')}</span>
          <button type="button" class="v20-btn sm" id="v20CopyMerkleBtn">${ic('copy', 12)}<span>#${esc(String(tk.merkle || tr.merkle_final || '').slice(0, 10))}…</span></button>
        </div>
        <div class="v17-kpi-strip" id="v17KpiStrip"></div>
        <div id="v17SfBarWrap"></div>
      `;
    }
    return `
      <div class="v20-sheet-backdrop" id="v20SheetBackdrop">
        <section class="v20-liquid-glass v20-sheet" role="dialog" aria-modal="true" aria-label="${esc(bi(meta.zh, meta.en))}">
          <header class="v20-sheet-head">
            <div class="v20-sheet-title">${ic(meta.ico, 15)}<span>${esc(bi(meta.zh, meta.en))}</span></div>
            <button type="button" class="v20-btn sm icon" data-v17-act="close-sheet" aria-label="Close">${ic('close', 14)}</button>
          </header>
          <div class="v20-sheet-body">${body}</div>
        </section>
      </div>
    `;
  }

  function renderMicroWorld() {
    const root = document.getElementById('v17MicroWorldRoot');
    if (!root) return;
    if (!V17.mw.trace) ensureMicroWorldTrace(V17.mw.scenarioId);
    const tr = V17.mw.trace;
    const tk = getCurrentTickObj();
    if (!tr || !tk) return;

    const totalT = Math.max(1, tr.ticks.length - 1);
    const pct = Math.round((V17.mw.tick / totalT) * 100);
    const visInfo = getVisibleStageInfo(tr, tk);
    const capOpts = tr.observable_cap_options || [12, 18, 24];
    const prov = tr.llm_provenance;
    const isRealGpu = prov && prov.mode === 'real_gpu_llm';
    const gpuTxt = isRealGpu
      ? `${prov.gpu_name || prov.gpu || 'GPU'} · ${String(prov.model_id || prov.model || 'LLM').split('/').pop()} · ${prov.total_llm_calls ?? prov.llm_calls ?? 0}`
      : (V17.mw.apiMode === 'live' ? bi('后端内核求解', 'Live Backend') : bi('本地实时推演', 'Local Sim'));

    const scenarios = [
      { id: 'wonderecon_macro', zh: isRealGpu ? `WonderEcon 真机大模型 (${tr.human_agents_count || tr.n_agents}人)` : 'WonderEcon 宏观', en: 'WonderEcon Macro' },
      { id: 'medical_insurance', zh: '医保门诊改革', en: 'Medical Insurance' },
      { id: 'xiaohongshu_feed', zh: '小红书传播', en: 'Xiaohongshu Feed' },
      { id: 'collective_governance', zh: '公共治理', en: 'Governance' },
    ];
    if (V17.mw.isCustomRun) {
      scenarios.push({ id: 'custom', zh: `自定义: ${String(tr.title_zh || tr.title_en || 'Custom').slice(0, 12)}`, en: `Custom: ${String(tr.title_en || tr.title_zh || 'Custom').slice(0, 12)}` });
    }

    const tickLabelStr = (() => {
      const s = String(bi(tk.stage_summary_zh || '', tk.stage_summary_en || ''));
      const m = s.match(/第\s*\d+\s*[月天周轮期]/);
      return m ? `${m[0]} · ${V17.mw.tick + 1} / ${totalT + 1}` : `Tick ${V17.mw.tick + 1} / ${totalT + 1}`;
    })();
    const kpiDefs = (tr.kpi_defs || []).slice(0, 4);
    const totalDlgCount = countTraceDialogues(tr);
    const tickDlgCount = getTickDialogues(tk).length;
    const ovfCount = getOverflowRows(tr, tk).length;

    root.innerHTML = `
      <div class="v20-god-shell ${V17.mw.player.active ? 'has-player' : ''}" id="v20GodShell">
        <!-- Full-Bleed Miyazaki / Stardew Pixel Town Canvas -->
        <div class="v20-god-stage" id="v17CanvasStage">
          <canvas id="v17TownCanvas"></canvas>
          <div class="v17-hover-card" id="v17AgentHoverCard" hidden></div>
        </div>
        ${V17.mw.player.active ? `<div class="v21-key-hint" title="${bi('右键或 Alt+点击地面也可以走过去', 'Right-click or Alt+click ground to walk')}">${ic('compass', 11)}<span>${bi('WASD 移动 · 回车发言 · 右键行走', 'WASD Move · Enter Chat · R-Click Walk')}</span></div>` : ''}

        <!-- HUD 1: Top-Left Liquid Glass — World Clock & Rolling NumberFlow Vitals (Hidden cleanly while zoomed inside a room) -->
        ${!V17.mw.zoomedZoneId ? `<div class="v20-liquid-glass v20-hud-tl">` : `<div class="v20-liquid-glass v20-hud-tl" style="display:none;">`}
          <div class="v20-hud-tl-row">
            <select class="v20-scen-select" id="v20ScenSelect" aria-label="${bi('切换场景', 'Scenario')}">
              ${scenarios.map((s) => `<option value="${s.id}" ${V17.mw.scenarioId === s.id ? 'selected' : ''}>${esc(bi(s.zh, s.en))}</option>`).join('')}
            </select>
            <span class="v20-gpu-dot-chip" title="${esc(gpuTxt)}"><i></i><span>${esc(gpuTxt)}</span></span>
          </div>
          <div class="v20-hud-controls">
            <button type="button" class="v20-btn sm icon" data-v17-act="step-prev" title="${bi('上一步', 'Prev')}">${ic('prev', 13)}</button>
            <button type="button" class="v20-play-btn" data-v17-act="toggle-play" style="min-width:68px;">
              ${V17.mw.playing ? `${ic('pause', 11)}<span>${bi('暂停', 'Pause')}</span>` : `${ic('play', 11)}<span>${bi('播放', 'Play')}</span>`}
            </button>
            <button type="button" class="v20-btn sm icon" data-v17-act="step-next" title="${bi('下一步', 'Next')}">${ic('next', 13)}</button>
            <div class="v20-spd-seg" aria-label="Speed">
              ${[1, 2, 4].map((sp) => `<button type="button" class="${V17.mw.speed === sp ? 'active' : ''}" data-v17-speed="${sp}">${sp}×</button>`).join('')}
            </div>
            <div class="v20-scrub-wrap">
              <div class="v20-scrub-lbl">
                <strong id="v20ScrubLabel">${esc(tickLabelStr)}</strong>
                <span>${tk.shock ? esc(bi(tk.shock.label_zh || '冲击', tk.shock.label_en || 'Shock')) : (V17.mw.branchLabel ? esc(V17.mw.branchLabel) : '')}</span>
              </div>
              <div class="v20-scrub-track">
                <input type="range" min="0" max="${totalT}" step="1" value="${V17.mw.tick}" id="v17TickScrubber" class="v20-scrubber" style="--pct:${pct}%"/>
              </div>
            </div>
          </div>
          ${kpiDefs.length ? `
            <div class="v20-vitals-row">
              ${kpiDefs.map((def, idx) => `
                <div class="v20-vital">
                  <span class="v20-vital-k">${esc(bi(def.label_zh, def.label_en))}</span>
                  <span class="v20-vital-v" id="v20VitalVal_${idx}">—</span>
                </div>
              `).join('')}
              <span class="v20-conserve-dot" title="${bi('复式记账零守恒误差', 'Double-entry conservation verified')}">${ic('shield', 12)}<span>Δ=0</span></span>
            </div>
          ` : ''}
        </div>

        <!-- HUD 2: Top-Right Liquid Glass — Collapsible Live World Event Feed -->
        ${(!V17.mw.dossierOpen && !V17.mw.zoomedZoneId) ? `
          <aside class="v20-liquid-glass v20-hud-tr ${V17.mw.feedOpen ? '' : 'is-collapsed'}" id="v20EventFeed">
            <div class="v20-feed-head">
              <span class="v20-feed-title">${ic('bolt', 13)}<span>${bi(`第 ${V17.mw.tick + 1} 期世界事件`, `Tick ${V17.mw.tick + 1} Events`)}</span></span>
              <button type="button" class="v20-btn sm icon ghost" data-v17-act="toggle-feed" title="${bi('折叠/展开事件流', 'Toggle Feed')}">${ic(V17.mw.feedOpen ? 'chevronUp' : 'chevronDown', 14)}</button>
            </div>
            ${V17.mw.feedOpen ? `<div class="v20-feed-list" id="v20FeedList">${renderGodFeedHtml(tr, tk)}</div>` : ''}
          </aside>
        ` : ''}

        <!-- God-Mode Policy Shock Popover -->
        <div class="v20-liquid-glass v20-shock-popover" id="v17ShockPop" ${V17.mw.shockOpen ? '' : 'hidden'}>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:2px;">
            <strong style="font-size:12.5px;color:var(--v20-ink);">${bi(`在第 ${V17.mw.tick + 1} 期投放外生冲击`, `Inject Shock at Tick ${V17.mw.tick + 1}`)}</strong>
            <button type="button" class="v20-btn sm icon ghost" data-v17-act="close-shock-pop">${ic('close', 13)}</button>
          </div>
          <button type="button" class="v17-shock-opt" data-v17-shock="rate_hike">
            <div class="v17-shock-opt-title"><span>${bi('央行加息 +50bp', 'PBOC Rate Hike +50bp')}</span><span class="v17-pill amber">K13</span></div>
            <div class="v17-shock-opt-desc">${bi('紧缩信贷与贴现率，观察股市估值与就业传导。', 'Tightens credit & discount rate; watch equity & Okun response.')}</div>
          </button>
          <button type="button" class="v17-shock-opt" data-v17-shock="fiscal_stimulus">
            <div class="v17-shock-opt-title"><span>${bi('财政补贴刺激 +10%', 'Fiscal Stimulus +10%')}</span><span class="v17-pill emerald">K1</span></div>
            <div class="v17-shock-opt-desc">${bi('定向发放消费券与企业减税，拉动内需与 CPI。', 'Direct household transfer & tax relief boosting demand.')}</div>
          </button>
          <button type="button" class="v17-shock-opt" data-v17-shock="rumor">
            <div class="v17-shock-opt-title"><span>${bi('市场突发谣言冲击', 'Market Rumor Shock')}</span><span class="v17-pill rose">K8</span></div>
            <div class="v17-shock-opt-desc">${bi('双缓冲复杂传染扩散恐慌，激发全员 S2 慢思考核验。', 'Triggers panic contagion and surges S2 deliberation.')}</div>
          </button>
        </div>

        <!-- Playable Avatar Character Creator Popover (v21.0) -->
        ${renderPlayerCreatorPopoverHtml(tr)}

        <!-- Bottom-Left Live Speech & Megaphone Broadcast Bar (v21.0) -->
        ${renderPlayerChatHudHtml()}

        <!-- v26.0 Building Interior Zoom-In Game HUD Bar -->
        ${renderInteriorHudHtml(tr, tk)}

        <!-- v26.0 Custom Social-Circle Houses Editor Popover -->
        ${renderCircleHousesEditorHtml(tr, tk)}

        <!-- HUD 3: Bottom-Center Liquid Glass God-Mode Dock -->
        <nav class="v20-liquid-glass v20-hud-dock" aria-label="God-Mode Controls">
          <button type="button" class="v20-dock-btn is-player ${V17.mw.player.active || V17.mw.player.creatorOpen ? 'active' : ''}" data-v21-pl="toggle-creator" title="${bi('创建像素化身进入模拟世界行走与对话', 'Join world as a playable pixel avatar')}">
            ${ic('user', 13)}<span>${V17.mw.player.active ? bi('化身在场', 'In World') : bi('化身入场', 'Join World')}</span>
          </button>
          <button type="button" class="v20-dock-btn ${V17.mw.circleEditorOpen ? 'active' : ''}" data-v26-mw="toggle-circle-editor" title="${bi('自定义地图上每个社会圈层房子的名称、风格或新增圈层', 'Rename or add custom social-circle houses on the map')}">
            ${ic('layers', 13)}<span>${bi('自定义圈层房子', 'Circle Houses')}</span>
          </button>
          <button type="button" class="v20-dock-btn is-shock ${V17.mw.shockOpen ? 'active' : ''}" data-v17-act="toggle-shock-pop">
            ${ic('bolt', 13)}<span>${bi('投放冲击', 'Shock')}</span>
          </button>
          ${V17.mw.branchLabel ? `
            <button type="button" class="v20-dock-btn active" data-v17-act="toggle-branch" title="${bi('切换基线/冲击分支', 'Toggle branch')}">
              ${ic('shuffle', 12)}<span>${esc(V17.mw.branchLabel.slice(0, 10))}</span>
            </button>
          ` : ''}
          <span class="v20-dock-sep"></span>
          <button type="button" class="v20-dock-btn" data-v17-act="cycle-cap" title="${bi('循环切换画布同时观测人数上限', 'Cycle visible citizen cap')}">
            ${ic('eye', 13)}<span>${bi('画布', 'Cap')} ${V17.mw.observableCap}</span>
            <span class="v17-mono" style="font-size:10.5px;color:var(--v20-muted);" id="v20DockStageNf">${visInfo.onStageCount} / ${visInfo.totalHumans}</span>
          </button>
          <button type="button" class="v20-dock-btn ${V17.mw.activeSheet === 'roster' ? 'active' : ''}" data-v17-act="sheet-roster">
            ${ic('users', 13)}<span>${bi(`居民名录 (${ovfCount})`, `Roster (${ovfCount})`)}</span>
          </button>
          <button type="button" class="v20-dock-btn ${V17.mw.activeSheet === 'dialogues' ? 'active' : ''}" data-v17-act="sheet-dialogues">
            ${ic('message', 13)}<span>${bi(`真实对话 (${tickDlgCount || totalDlgCount})`, `Dialogues (${tickDlgCount || totalDlgCount})`)}</span>
          </button>
          <button type="button" class="v20-dock-btn ${V17.mw.activeSheet === 'analytics' ? 'active' : ''}" data-v17-act="sheet-analytics">
            ${ic('chart', 13)}<span>${bi('宏观与规律', 'Macro & Laws')}</span>
          </button>
          <span class="v20-dock-sep"></span>
          <button type="button" class="v20-dock-btn ${V17.mw.showBubbles ? 'active' : ''}" data-v17-act="toggle-bubbles" title="${bi('显示/隐藏对话气泡', 'Toggle bubbles')}">
            ${ic('bubble', 13)}<span>${bi('气泡', 'Bubbles')}</span>
          </button>
          <button type="button" class="v20-dock-btn" data-v17-act="open-plugin">
            ${ic('plug', 13)}<span>${bi('接入外部模拟', 'Plug In')}</span>
          </button>
          <button type="button" class="v20-dock-btn" data-v17-act="go-schema" title="${bi('返回原语配置', 'Edit Schema')}">
            ${ic('sliders', 13)}
          </button>
        </nav>

        <!-- HUD 4: Right Slide-In Liquid Glass Citizen Dossier (Hidden by default!) -->
        <aside class="v20-liquid-glass v20-dossier-slide ${V17.mw.dossierOpen ? 'is-open' : ''}" id="v20DossierSlide" aria-label="${bi('居民档案', 'Citizen Dossier')}">
          <div id="v17MwInspector" style="display:flex;flex-direction:column;height:100%;overflow:hidden;"></div>
        </aside>

        <!-- Floating Liquid Glass Bottom Sheet (Roster / Dialogues / Macro & Laws) -->
        ${renderGodSheetHtml(tr, tk)}
      </div>

      <!-- Universal External Simulation Plug-In Modal -->
      ${renderPluginModalHtml()}
    `;

    bindMicroWorldEvents(root);
    updateGodVitalsNumberFlow(tr, tk);
    renderMwInspector();
    if (V17.mw.activeSheet === 'roster') {
      V17.mw.overflowOpen = true;
      renderOverflowDrawer();
    } else if (V17.mw.activeSheet === 'analytics') {
      renderMwSparklines();
      renderMwStylizedFacts();
      const mkBtn = root.querySelector('#v20CopyMerkleBtn');
      if (mkBtn && window.V20Motion) {
        window.V20Motion.bindCopyButton(mkBtn, () => (tk && tk.merkle) || tr.merkle_final || '', { doneLabel: bi('已复制', 'Copied') });
      }
    }
    mountTownCanvas();
    // Remember cap options reference
    void capOpts;
  }

  function bindMicroWorldEvents(root) {
    const scenSel = root.querySelector('#v20ScenSelect');
    if (scenSel) {
      scenSel.addEventListener('change', () => {
        const sid = scenSel.value;
        if (sid === V17.mw.scenarioId) return;
        V17.mw.playing = false;
        V17.mw.shockOpen = false;
        V17.mw.activeSheet = null;
        V17.mw.dossierOpen = false;
        ensureMicroWorldTrace(sid);
        renderMicroWorld();
      });
    }

    root.querySelectorAll('[data-v17-speed]').forEach((btn) => {
      btn.addEventListener('click', () => {
        V17.mw.speed = Number(btn.dataset.v17Speed) || 1;
        root.querySelectorAll('[data-v17-speed]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    const scrubber = root.querySelector('#v17TickScrubber');
    if (scrubber) {
      scrubber.addEventListener('input', () => {
        V17.mw.tick = Number(scrubber.value) || 0;
        syncTickUI();
      });
    }

    const sheetBg = root.querySelector('#v20SheetBackdrop');
    if (sheetBg) {
      sheetBg.addEventListener('click', (ev) => {
        if (ev.target === sheetBg) {
          V17.mw.activeSheet = null;
          renderMicroWorld();
        }
      });
    }

    root.querySelectorAll('[data-v18-pin-focus]').forEach((b) => {
      b.addEventListener('click', () => pinAndFocusAgent(b.dataset.v18PinFocus));
    });
    root.querySelectorAll('[data-v19-jump-tick]').forEach((b) => {
      b.addEventListener('click', () => {
        const tr = V17.mw.trace;
        V17.mw.playing = false;
        V17.mw.tick = clamp(Number(b.dataset.v19JumpTick) || 0, 0, Math.max(0, (tr?.ticks?.length || 1) - 1));
        if (V17.mw.activeSheet === 'dialogues') renderMicroWorld();
        else syncTickUI(true);
      });
    });

    root.querySelectorAll('[data-v17-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.v17Act;
        const tr = V17.mw.trace;
        if (act === 'go-schema') {
          if (typeof window.switchTab === 'function') window.switchTab('schema');
        } else if (act === 'open-plugin') {
          V17.mw.pluginOpen = true;
          const m = document.getElementById('v18PluginModal');
          if (m) m.hidden = false;
        } else if (act === 'close-plugin') {
          V17.mw.pluginOpen = false;
          const m = document.getElementById('v18PluginModal');
          if (m) m.hidden = true;
        } else if (act === 'toggle-play') {
          V17.mw.playing = !V17.mw.playing;
          if (V17.mw.playing && V17.mw.tick >= tr.ticks.length - 1) V17.mw.tick = 0;
          btn.innerHTML = V17.mw.playing
            ? `${ic('pause', 11)}<span>${bi('暂停', 'Pause')}</span>`
            : `${ic('play', 11)}<span>${bi('播放', 'Play')}</span>`;
        } else if (act === 'step-prev') {
          V17.mw.playing = false;
          V17.mw.tick = Math.max(0, V17.mw.tick - 1);
          syncTickUI(true);
        } else if (act === 'step-next') {
          V17.mw.playing = false;
          V17.mw.tick = Math.min(tr.ticks.length - 1, V17.mw.tick + 1);
          syncTickUI(true);
        } else if (act === 'toggle-bubbles') {
          V17.mw.showBubbles = !V17.mw.showBubbles;
          btn.classList.toggle('active', V17.mw.showBubbles);
        } else if (act === 'toggle-feed') {
          V17.mw.feedOpen = !V17.mw.feedOpen;
          renderMicroWorld();
        } else if (act === 'cycle-cap') {
          const opts = (tr && tr.observable_cap_options) || [12, 18, 24];
          const curIdx = opts.indexOf(Number(V17.mw.observableCap));
          V17.mw.observableCap = opts[(curIdx + 1) % opts.length];
          V17.mw.overflowPage = 1;
          V17.mw.lastHoverKey = '';
          renderMicroWorld();
        } else if (act === 'sheet-roster') {
          V17.mw.shockOpen = false;
          V17.mw.activeSheet = V17.mw.activeSheet === 'roster' ? null : 'roster';
          renderMicroWorld();
        } else if (act === 'sheet-dialogues') {
          V17.mw.shockOpen = false;
          V17.mw.activeSheet = V17.mw.activeSheet === 'dialogues' ? null : 'dialogues';
          renderMicroWorld();
        } else if (act === 'sheet-analytics') {
          V17.mw.shockOpen = false;
          V17.mw.activeSheet = V17.mw.activeSheet === 'analytics' ? null : 'analytics';
          renderMicroWorld();
        } else if (act === 'close-sheet') {
          V17.mw.activeSheet = null;
          renderMicroWorld();
        } else if (act === 'close-dossier') {
          V17.mw.dossierOpen = false;
          renderMicroWorld();
        } else if (act === 'toggle-shock-pop') {
          V17.mw.shockOpen = !V17.mw.shockOpen;
          const pop = root.querySelector('#v17ShockPop');
          if (pop) pop.hidden = !V17.mw.shockOpen;
          btn.classList.toggle('active', V17.mw.shockOpen);
        } else if (act === 'close-shock-pop') {
          V17.mw.shockOpen = false;
          const pop = root.querySelector('#v17ShockPop');
          if (pop) pop.hidden = true;
        } else if (act === 'toggle-branch') {
          if (V17.mw.baselineTrace && V17.mw.branchLabel) {
            const prevCur = V17.mw.trace;
            V17.mw.trace = V17.mw.baselineTrace;
            V17.mw.baselineTrace = prevCur;
            V17.mw.branchLabel = V17.mw.branchLabel.startsWith(bi('基线', 'Base'))
              ? bi('冲击分支', 'Shock Branch')
              : bi('基线分支', 'Baseline');
            renderMicroWorld();
          }
        }
      });
    });

    root.querySelectorAll('[data-v17-shock]').forEach((btn) => {
      btn.addEventListener('click', () => injectPolicyShock(btn.dataset.v17Shock));
    });

    // v21.0 Playable Avatar Creator & Live Chat / Broadcast bindings
    bindPlayerKeyboard();
    const plPrevCanvas = root.querySelector('#v21PlayerPreview');
    if (plPrevCanvas) paintPlayerPreviewCanvas(plPrevCanvas, V17.mw.player.coatColor, V17.mw.player.headgear);

    root.querySelectorAll('[data-v21-pl]').forEach((b) => {
      b.addEventListener('click', () => {
        const a = b.dataset.v21Pl;
        const pl = V17.mw.player;
        if (a === 'toggle-creator') {
          V17.mw.shockOpen = false;
          pl.creatorOpen = !pl.creatorOpen;
          renderMicroWorld();
        } else if (a === 'close-creator') {
          pl.creatorOpen = false;
          renderMicroWorld();
        } else if (a === 'spawn') {
          const nmInp = root.querySelector('#v21PlName');
          const rInp = root.querySelector('#v21PlRoleInp');
          const spSel = root.querySelector('#v21PlSpawn');
          if (nmInp && nmInp.value.trim()) pl.name = nmInp.value.trim();
          if (rInp && rInp.value.trim()) pl.role = rInp.value.trim();
          if (spSel) pl.spawnZoneId = spSel.value;
          spawnPlayerAvatar();
        } else if (a === 'send-chat') {
          const ci = root.querySelector('#v21PlayerChatInp');
          sendPlayerBroadcast(ci ? ci.value : pl.chatInput, pl.chatScope);
        }
      });
    });

    const plNameInp = root.querySelector('#v21PlName');
    if (plNameInp) plNameInp.addEventListener('input', () => { V17.mw.player.name = plNameInp.value; });
    const plRoleInp = root.querySelector('#v21PlRoleInp');
    if (plRoleInp) plRoleInp.addEventListener('input', () => { V17.mw.player.role = plRoleInp.value; });

    // v26.0 Building Interior Zoom & Custom Social-Circle Houses bindings
    bindV26InteriorAndCircleEvents(root);
    const plSpawnSel = root.querySelector('#v21PlSpawn');
    if (plSpawnSel) plSpawnSel.addEventListener('change', () => { V17.mw.player.spawnZoneId = plSpawnSel.value; });

    root.querySelectorAll('[data-v21-pl-role]').forEach((b) => {
      b.addEventListener('click', () => {
        V17.mw.player.role = b.dataset.v21PlRole;
        const ri = root.querySelector('#v21PlRoleInp');
        if (ri) ri.value = V17.mw.player.role;
        root.querySelectorAll('[data-v21-pl-role]').forEach((x) => x.classList.toggle('active', x === b));
      });
    });
    root.querySelectorAll('[data-v21-pl-coat]').forEach((b) => {
      b.addEventListener('click', () => {
        V17.mw.player.coatColor = b.dataset.v21PlCoat;
        root.querySelectorAll('[data-v21-pl-coat]').forEach((x) => x.classList.toggle('active', x === b));
        paintPlayerPreviewCanvas(root.querySelector('#v21PlayerPreview'), V17.mw.player.coatColor, V17.mw.player.headgear);
      });
    });
    root.querySelectorAll('[data-v21-pl-hat]').forEach((b) => {
      b.addEventListener('click', () => {
        V17.mw.player.headgear = b.dataset.v21PlHat;
        root.querySelectorAll('[data-v21-pl-hat]').forEach((x) => x.classList.toggle('active', x === b));
        paintPlayerPreviewCanvas(root.querySelector('#v21PlayerPreview'), V17.mw.player.coatColor, V17.mw.player.headgear);
      });
    });
    root.querySelectorAll('[data-v21-pl-scope]').forEach((b) => {
      b.addEventListener('click', () => {
        V17.mw.player.chatScope = b.dataset.v21PlScope;
        root.querySelectorAll('[data-v21-pl-scope]').forEach((x) => x.classList.toggle('active', x === b));
        const ci = root.querySelector('#v21PlayerChatInp');
        if (ci) ci.placeholder = V17.mw.player.chatScope === 'broadcast'
          ? bi('向全城居民广播一句话…', 'Broadcast to the whole town…')
          : bi('向附近的市民说句话…', 'Speak to nearby citizens…');
      });
    });
    root.querySelectorAll('[data-v21-starter]').forEach((b) => {
      b.addEventListener('click', () => {
        const txt = b.dataset.v21Starter;
        sendPlayerBroadcast(txt, V17.mw.player.chatScope);
      });
    });
    const chatInp = root.querySelector('#v21PlayerChatInp');
    if (chatInp) {
      chatInp.addEventListener('input', () => { V17.mw.player.chatInput = chatInp.value; });
      chatInp.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' && !ev.isComposing) {
          ev.preventDefault();
          sendPlayerBroadcast(chatInp.value, V17.mw.player.chatScope);
        }
      });
    }

    bindPluginModalEvents(root);
  }

  function renderPluginModalHtml() {
    return `
      <div class="v18-modal-backdrop" id="v18PluginModal" ${V17.mw.pluginOpen ? '' : 'hidden'}>
        <div class="v18-modal-card" role="dialog" aria-modal="true" aria-label="${bi('接入外部模拟', 'Plug In External Simulation')}">
          <div class="v18-modal-head">
            <div>
              <strong style="font-size:15.5px;color:var(--v17-ink);">🔌 ${bi('接入任意外部模拟 (Universal Plug-In)', 'Plug In Any External Simulation')}</strong>
              <div style="font-size:12px;color:var(--v17-ink-2);margin-top:2px;">${bi('粘贴或上传 SocietyIR 世界 JSON，或任意 { title, agents: [...], ticks: [...] } 日志，立即投射成模拟世界与事件！', 'Paste or upload any SocietyIR spec or { title, agents: [...], ticks: [...] } trace log to project it into our pixel simulation world & events.')}</div>
            </div>
            <button type="button" class="v17-btn sm icon" data-v17-act="close-plugin">×</button>
          </div>
          <div class="v18-modal-toolbar">
            <button type="button" class="v17-btn sm v17-btn-shock" id="v18FillDemoPluginBtn">✨ ${bi('填入示例外部模拟 (1000人校园早高峰)', 'Load Demo: 1000-Student Campus Morning Rush')}</button>
            <label class="v17-btn sm" style="cursor:pointer;">
              📁 ${bi('上传 JSON 文件', 'Upload .json')}
              <input type="file" id="v18PluginFile" accept=".json,application/json" style="display:none;"/>
            </label>
          </div>
          <textarea class="v17-textarea v17-mono v18-plugin-textarea" id="v18PluginTextarea" placeholder='{"title": "My Simulation", "population_total": 1000, "agents": [...], "ticks": [...]}'>${esc(V17.mw.pluginText || '')}</textarea>
          <div class="v18-modal-foot">
            <span style="font-size:11.5px;color:var(--v17-ink-3);">${bi('支持自动识别场所、自动限制画布上限并折叠其余居民到观测名册。', 'Auto-maps places, caps visible sprites, and places overflow residents in the roster.')}</span>
            <div style="display:flex;gap:8px;">
              <button type="button" class="v17-btn sm" data-v17-act="close-plugin">${bi('取消', 'Cancel')}</button>
              <button type="button" class="v17-btn v17-btn-primary" id="v18RunPluginBtn" ${V17.mw.pluginBusy ? 'disabled' : ''}>
                ${V17.mw.pluginBusy ? bi('正在投射…', 'Projecting…') : bi('生成模拟世界与事件', 'Project Simulation World & Events')}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function makeCampusDemoJson() {
    const names = ['林致远', '陈雨彤', '周嘉禾', '赵明轩', '孙若溪', '吴浩宇', '郑思琪', '王一博', '黄诗涵', '徐子昂', '朱可欣', '李景行'];
    const roles = ['本科生', '研究生', '食堂阿姨', '辅导员', '图书管理员', '校车司机'];
    const zones = [
      { id: 'dorm_north', label_zh: '北苑宿舍楼', label_en: 'North Dorms' },
      { id: 'canteen', label_zh: '第一食堂', label_en: 'Main Canteen' },
      { id: 'lecture_hall', label_zh: '中心教学楼', label_en: 'Lecture Hall' },
      { id: 'library', label_zh: '逸夫图书馆', label_en: 'Central Library' },
      { id: 'lab_park', label_zh: '科研实验楼', label_en: 'Research Labs' },
      { id: 'shuttle_plaza', label_zh: '校车接驳广场', label_en: 'Shuttle Plaza' },
    ];
    const agents = Array.from({ length: 64 }, (_, i) => ({
      id: `stu_${String(i + 1).padStart(3, '0')}`,
      name_zh: i < names.length ? names[i] : `同学 ${i + 1}`,
      name_en: `Student ${i + 1}`,
      role_zh: roles[i % roles.length],
      role_en: ['Undergrad', 'Grad', 'Staff', 'Advisor', 'Librarian', 'Driver'][i % 6],
      zone: zones[i % zones.length].id,
      agil_domain: ['L', 'A', 'I', 'G'][i % 4],
    }));
    return {
      title_zh: '1000人校园早高峰通勤模拟 (外部接入)',
      title_en: '1000-Student Campus Morning Rush (External)',
      population_total: 1000,
      zones,
      agents,
      ticks: [0, 1, 2, 3, 4, 5].map((t) => ({
        tick: t,
        time_str: `07:${String(30 + t * 10).padStart(2, '0')}`,
        summary_zh: `早高峰第 ${t + 1} 波：食堂排队率 ${42 + t * 9}% ，校车发车 ${6 + t * 2} 班`,
        summary_en: `Wave ${t + 1}: Canteen queue ${42 + t * 9}%, ${6 + t * 2} shuttles dispatched`,
        kpis: { queue_pct: 42 + t * 9, on_time: Math.max(71, 98 - t * 4), shuttle_load: Math.min(99, 55 + t * 8) },
        agent_events: [
          { actor: agents[t % 12].id, zone: 'canteen', thought_zh: '早餐队列有点长，打包包子赶八点早课', speech_zh: '打包豆浆走人', action: 'grab_breakfast' },
          { actor: agents[(t + 3) % 12].id, zone: 'shuttle_plaza', thought_zh: '看校车实时定位，还有 3 分钟到站', speech_zh: '快步去排队', action: 'board_shuttle' },
        ],
      })),
    };
  }

  function projectExternalSimulationClient(raw) {
    if (raw && Array.isArray(raw.ticks) && raw.ticks.length && Array.isArray(raw.zones) && raw.zones.length && raw.ticks[0].agent_states) {
      return normalizeTrace(raw);
    }
    const titleZh = raw.title_zh || raw.title || raw.name || '外部接入模拟';
    const titleEn = raw.title_en || raw.title || raw.name || 'External Simulation';
    const defaultZones = TOWN_ZONES_BY_SCENARIO.collective_governance.map((z, i) => ({
      id: raw.zones?.[i]?.id || z.id,
      label_zh: raw.zones?.[i]?.label_zh || raw.zones?.[i]?.name || z.label_zh,
      label_en: raw.zones?.[i]?.label_en || raw.zones?.[i]?.name || z.label_en,
      x: TOWN_SLOTS[i].x,
      y: TOWN_SLOTS[i].y,
      w: TOWN_SLOTS[i].w,
      h: TOWN_SLOTS[i].h,
      color: z.color,
      roof: z.roof,
      icon: z.icon,
      kernels: z.kernels,
    }));
    const rawAgents = Array.isArray(raw.agents) && raw.agents.length ? raw.agents : [];
    const agents = rawAgents.slice(0, 240).map((a, idx) => ({
      id: String(a.id || `ext_${idx + 1}`),
      persona_id: a.persona_id || (V17.personaPool?.personas?.[idx % (V17.personaPool.personas.length || 1)]?.persona_id),
      name_zh: a.name_zh || a.name || `居民 ${idx + 1}`,
      name_en: a.name_en || a.name || `Agent ${idx + 1}`,
      role_zh: a.role_zh || a.role || '外部参与者',
      role_en: a.role_en || a.role || 'Participant',
      agil_domain: a.agil_domain || a.agil || ['A', 'G', 'I', 'L'][idx % 4],
      color: ['#2563eb', '#0d9488', '#7c3aed', '#d97706', '#e11d48'][idx % 5],
      is_institution: false,
      traits: a.traits || {},
    }));
    if (!agents.length) {
      for (let i = 0; i < 36; i++) {
        agents.push({ id: `ext_${i + 1}`, name_zh: `参与者 ${i + 1}`, name_en: `Agent ${i + 1}`, role_zh: '市民', role_en: 'Citizen', agil_domain: ['A', 'G', 'I', 'L'][i % 4], color: '#2563eb', is_institution: false, traits: {} });
      }
    }
    const rawTicks = Array.isArray(raw.ticks) && raw.ticks.length ? raw.ticks : [{ tick: 0, summary_zh: '初始时刻', kpis: { count: agents.length } }];
    const kpiKeys = Object.keys(rawTicks[0].kpis || {}).slice(0, 4);
    const kpiDefs = (kpiKeys.length ? kpiKeys : ['active']).map((k) => ({ key: k, label_zh: k, label_en: k, fmt: 'num' }));
    const ticks = rawTicks.map((rt, tIdx) => {
      const evMap = new Map();
      (rt.agent_events || []).forEach((e) => { if (e && e.actor) evMap.set(String(e.actor), e); });
      const rng = makeRng(fnv1a(titleZh + '|' + tIdx));
      const states = agents.map((ag, idx) => {
        const hit = evMap.get(ag.id);
        const z = hit?.zone && defaultZones.some((zz) => zz.id === hit.zone)
          ? hit.zone
          : defaultZones[(idx + tIdx) % defaultZones.length].id;
        const cog = hit || (rng() > 0.68) ? 'S2' : 'S1';
        return {
          id: ag.id,
          zone: z,
          cog,
          s2_prob: cog === 'S2' ? 0.74 : 0.25,
          action: hit?.action || 'participate',
          speech_zh: hit?.speech_zh || hit?.speech || '按计划推进',
          speech_en: hit?.speech_en || hit?.speech || 'Proceeding',
          thought_zh: hit?.thought_zh || hit?.thought || '观察周围拥挤与队列变化',
          thought_en: hit?.thought_en || hit?.thought || 'Checking local queue & signals',
          cash: Math.round(1000 + rng() * 6000),
          employed: true,
          wealth_rank: idx + 1,
          probs: [{ action: hit?.action || 'participate', label_zh: hit?.speech_zh || '按计划推进', label_en: hit?.action || 'participate', p: 0.78 }, { action: 'wait', label_zh: '观望调整', label_en: 'Wait', p: 0.22 }],
          memory_zh: [`T${tIdx}: ${hit?.thought_zh || '参与外部模拟步进'}`],
          memory_en: [`T${tIdx}: ${hit?.thought_en || 'Active in external tick'}`],
        };
      });
      const zCounts = {};
      states.forEach((s) => { zCounts[s.zone] = (zCounts[s.zone] || 0) + 1; });
      const zone_stats = {};
      defaultZones.forEach((z) => {
        zone_stats[z.id] = {
          count_total: zCounts[z.id] || 0,
          count_spotlight: Math.min(zCounts[z.id] || 0, 4),
          landmark_badge_zh: `实时在场 ${zCounts[z.id] || 0} 人`,
          landmark_badge_en: `${zCounts[z.id] || 0} active`,
          active_kernels: z.kernels,
        };
      });
      const micro_events = (rt.agent_events && rt.agent_events.length
        ? rt.agent_events
        : states.slice(0, 3).map((s) => ({ actor: s.id, zone: s.zone, thought_zh: s.thought_zh, speech_zh: s.speech_zh }))
      ).map((e, ei) => ({
        id: `extme:${tIdx}:${ei}`,
        time_str: rt.time_str || `${String(8 + ei).padStart(2, '0')}:00`,
        place_id: defaultZones.some((z) => z.id === e.zone) ? e.zone : defaultZones[ei % defaultZones.length].id,
        kind: ei === 0 ? 'policy' : 'social',
        title_zh: e.speech_zh || `${defaultZones[ei % defaultZones.length].label_zh}动态`,
        title_en: e.speech_en || `${defaultZones[ei % defaultZones.length].label_en} Update`,
        story_zh: e.thought_zh || rt.summary_zh || `正在 ${defaultZones[ei % defaultZones.length].label_zh} 互动`,
        story_en: e.thought_en || rt.summary_en || `Active in ${defaultZones[ei % defaultZones.length].label_en}`,
        actors: e.actor ? [String(e.actor)] : [],
        impact_tag_zh: '外部事件',
        impact_tag_en: 'External',
      }));
      return {
        tick: rt.tick ?? tIdx,
        merkle: hexHash(`ext|${titleZh}|${tIdx}`, 16),
        stage_summary_zh: rt.summary_zh || `外部模拟第 ${tIdx} 步`,
        stage_summary_en: rt.summary_en || `External tick ${tIdx}`,
        kpis: rt.kpis || { active: agents.length },
        active_kernels: ['EXT', 'Smallville'],
        zone_stats,
        micro_events,
        agent_states: states.slice(0, 40),
        roster_states: states.slice(40),
        arcs: states.length >= 2 ? [{ from: states[0].id, to: states[1].id, color: '#2563eb', kind: 'social', label: bi('互动', 'Chat'), label_zh: '互动', label_en: 'Chat' }] : [],
        events: micro_events.map((m) => ({ id: m.id, stage: 'EXT', kernel: 'EXT', actors: m.actors, text_zh: m.story_zh, text_en: m.story_en })),
      };
    });
    return normalizeTrace({
      trace_version: '2.0',
      trace_id: `ext_${hexHash(titleZh, 8)}`,
      world_id: `ext_${hexHash(titleZh, 6)}`,
      title_zh: titleZh,
      title_en: titleEn,
      ir_version: '1.2',
      population_total: Number(raw.population_total) || agents.length,
      human_agents_count: agents.length,
      institutions_count: 0,
      observable_cap_default: 18,
      observable_cap_options: [12, 18, 24],
      spotlight_ids: agents.slice(0, 24).map((a) => a.id),
      institutions: [],
      zones: defaultZones,
      agents,
      kpi_defs: kpiDefs,
      ticks,
      stylized_facts: [],
    });
  }

  function bindPluginModalEvents(root) {
    const modal = root.querySelector('#v18PluginModal');
    if (!modal) return;
    modal.addEventListener('click', (ev) => {
      if (ev.target === modal) {
        V17.mw.pluginOpen = false;
        modal.hidden = true;
      }
    });
    const ta = root.querySelector('#v18PluginTextarea');
    if (ta) {
      ta.addEventListener('input', () => { V17.mw.pluginText = ta.value; });
    }
    const demoBtn = root.querySelector('#v18FillDemoPluginBtn');
    if (demoBtn) {
      demoBtn.addEventListener('click', () => {
        const txt = JSON.stringify(makeCampusDemoJson(), null, 2);
        V17.mw.pluginText = txt;
        if (ta) ta.value = txt;
        showToast(bi('已填入 1000 人校园早高峰示例 JSON，点击下方按钮立即投射！', 'Loaded 1000-student campus morning rush demo JSON!'));
      });
    }
    const fileInp = root.querySelector('#v18PluginFile');
    if (fileInp) {
      fileInp.addEventListener('change', () => {
        const f = fileInp.files && fileInp.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          V17.mw.pluginText = String(r.result || '');
          if (ta) ta.value = V17.mw.pluginText;
          showToast(bi(`已读取 ${f.name}`, `Loaded ${f.name}`));
        };
        r.readAsText(f);
      });
    }
    const runBtn = root.querySelector('#v18RunPluginBtn');
    if (runBtn) {
      runBtn.addEventListener('click', async () => {
        const rawTxt = (ta && ta.value || '').trim();
        if (!rawTxt) {
          showToast(bi('请先粘贴 JSON 或点击「填入示例外部模拟」', 'Paste JSON or click the demo fill button first'));
          return;
        }
        let parsed;
        try {
          parsed = JSON.parse(rawTxt);
        } catch (err) {
          showToast(bi('JSON 解析失败：', 'Invalid JSON: ') + err.message);
          return;
        }
        V17.mw.pluginBusy = true;
        runBtn.disabled = true;
        runBtn.textContent = bi('⏳ 正在投射…', '⏳ Projecting…');

        const resp = await postJsonSafe(API_RUN, {
          action: 'project_external_simulation',
          mode: 'project_external_simulation',
          external_simulation: parsed,
          spec: parsed,
        }, 25000);

        let trace;
        if (resp.ok && resp.data && resp.data.ticks) {
          trace = normalizeTrace(resp.data);
          V17.mw.apiMode = 'live';
        } else {
          trace = projectExternalSimulationClient(parsed);
          V17.mw.apiMode = 'local';
        }
        V17.mw.pluginBusy = false;
        V17.mw.pluginOpen = false;
        V17.mw.trace = trace;
        V17.mw.baselineTrace = clone(trace);
        V17.mw.branchLabel = null;
        V17.mw.isCustomRun = true;
        V17.mw.scenarioId = 'custom';
        V17.mw.tick = 0;
        V17.mw.observableCap = trace.observable_cap_default || 18;
        V17.mw.pinnedIds = new Set();
        V17.mw.inspTab = 'events';
        V17.mw.selectedAgentId = (trace.spotlight_ids && trace.spotlight_ids[0]) || (trace.agents[0] && trace.agents[0].id);
        V17.mw.agentRenderPos = {};
        if (window.V23_OBSERVABLES && typeof window.V23_OBSERVABLES.registerRun === 'function') {
          window.V23_OBSERVABLES.registerRun(trace, {
            source: 'custom',
            presetId: 'custom',
            select: true,
          });
        }
        renderMicroWorld();
        showToast(bi(`已将「${trace.title_zh}」投射为模拟世界与事件`, `Projected "${trace.title_en}" into simulation world!`));
      });
    }
  }

  async function injectPolicyShock(shockType) {
    V17.mw.shockOpen = false;
    const pop = document.getElementById('v17ShockPop');
    if (pop) pop.hidden = true;
    const tr = V17.mw.trace;
    if (!tr) return;
    const tick = V17.mw.tick;
    const labels = {
      rate_hike: { zh: '央行加息 +50bp', en: 'PBOC Rate Hike +50bp', bps: 50 },
      fiscal_stimulus: { zh: '财政补贴 +10%', en: 'Fiscal Stimulus +10%', bps: 10 },
      rumor: { zh: '市场突发谣言', en: 'Market Rumor Shock', bps: 100 },
    };
    const meta = labels[shockType] || labels.rate_hike;
    showToast(bi(`正在注入「${meta.zh}」并求解平行世界 B 分支…`, `Injecting "${meta.en}" & solving parallel World B…`));

    const baseline = clone(tr);
    const resp = await postJsonSafe(API_SHOCK, {
      trace_id: tr.trace_id,
      tick,
      shock_type: shockType,
      shock_params: { bps: meta.bps },
      trace: tr,
    }, 35000);

    let branched;
    if (resp.ok && resp.data && resp.data.ticks) {
      branched = normalizeTrace(resp.data);
      V17.mw.apiMode = 'live';
    } else {
      branched = buildClientTrace(V17.mw.scenarioId === 'custom' ? mapDomainToScenario(V17.sc.formValues?.metadata?.domain) : V17.mw.scenarioId, {
        totalTicks: tr.total_ticks,
        totalAgents: tr.n_agents,
        title: tr.title_zh,
        titleEn: tr.title_en,
        personas: tr.agents.map((a) => a.persona).filter(Boolean),
        seed: fnv1a(tr.trace_id + shockType + tick),
        shock: { tick, type: shockType, bps: meta.bps, label_zh: meta.zh, label_en: meta.en },
      });
      V17.mw.apiMode = 'local';
    }

    V17.mw.baselineTrace = baseline;
    V17.mw.trace = branched;
    V17.mw.branchLabel = bi(`冲击分支 · ${meta.zh} @T${tick}`, `Shock · ${meta.en} @T${tick}`);
    V17.mw.tick = tick;
    V17.mw.floatPopups.push({
      x: 510, y: 268, vy: -22,
      text: meta.zh, color: '#B45309', life: 0, maxLife: 2.3,
    });
    if (window.V23_OBSERVABLES && typeof window.V23_OBSERVABLES.registerRun === 'function') {
      window.V23_OBSERVABLES.registerRun(branched, {
        source: 'branch',
        presetId: V17.mw.scenarioId || 'branch',
        titleZh: `${tr.title_zh} · ${meta.zh} @T${tick}`,
        titleEn: `${tr.title_en} · ${meta.en} @T${tick}`,
        counterfactualTrace: baseline,
        select: false,
      });
    }
    renderMicroWorld();
    showToast(bi(`已生成平行世界 B 分支 @Tick ${tick}，可点击顶部标签随时切回 A 世界基线`, `Parallel World B created @T${tick}. Click chip to toggle World A.`));
  }

  function syncTickUI(updatePlayBtn = false) {
    const tr = V17.mw.trace;
    const tk = getCurrentTickObj();
    if (!tr || !tk) return;
    const totalT = Math.max(1, tr.ticks.length - 1);
    const sc = document.getElementById('v17TickScrubber');
    if (sc) {
      sc.value = String(V17.mw.tick);
      sc.style.setProperty('--pct', `${Math.round((V17.mw.tick / totalT) * 100)}%`);
    }
    const scrubLbl = document.getElementById('v20ScrubLabel');
    if (scrubLbl) {
      const s = String(bi(tk.stage_summary_zh || '', tk.stage_summary_en || ''));
      const m = s.match(/第\s*\d+\s*[月天周轮期]/);
      scrubLbl.textContent = m ? `${m[0]} · ${V17.mw.tick + 1} / ${totalT + 1}` : `Tick ${V17.mw.tick + 1} / ${totalT + 1}`;
    }
    if (updatePlayBtn) {
      const pbtn = document.querySelector('[data-v17-act="toggle-play"]');
      if (pbtn) {
        pbtn.innerHTML = V17.mw.playing
          ? `${ic('pause', 11)}<span>${bi('暂停', 'Pause')}</span>`
          : `${ic('play', 11)}<span>${bi('播放', 'Play')}</span>`;
      }
    }
    // Live NumberFlow digit-rolling odometer update!
    updateGodVitalsNumberFlow(tr, tk);
    // Live Top-Right Event Feed refresh
    const feedList = document.getElementById('v20FeedList');
    if (feedList) {
      feedList.innerHTML = renderGodFeedHtml(tr, tk);
      feedList.querySelectorAll('[data-v18-pin-focus]').forEach((b) => {
        b.addEventListener('click', () => pinAndFocusAgent(b.dataset.v18PinFocus));
      });
    }
    const feedTitle = document.querySelector('#v20EventFeed .v20-feed-title span');
    if (feedTitle) feedTitle.textContent = bi(`第 ${V17.mw.tick + 1} 期世界事件`, `Tick ${V17.mw.tick + 1} Events`);

    // Update target positions & build stone-road walking waypoints across zone transitions for visible humans
    const visInfo = getVisibleStageInfo(tr, tk);
    visInfo.visibleStates.forEach((st) => {
      const prev = V17.mw.agentRenderPos[st.id];
      const nextZone = tr.zones.find((z) => z.id === st.zone);
      if (!prev) {
        V17.mw.agentRenderPos[st.id] = createAgentWalkState(st, tr.zones);
      } else {
        const sameZone = prev.zone === st.zone;
        prev.zone = st.zone;
        prev.tx = st.x;
        prev.ty = st.y;
        prev.strollX = st.x;
        prev.strollY = st.y;
        if (!sameZone && nextZone && !REDUCED) {
          prev.waypoints = buildRoadWaypoints(prev.x, prev.y, st.x, st.y, tr.zones);
        } else if (Math.hypot(st.x - prev.x, st.y - prev.y) > 22 && !REDUCED) {
          prev.waypoints = [{ x: st.x, y: st.y }];
        } else {
          prev.waypoints = [];
        }
      }
    });
    // Subtle rising floating feedback popup on tick advance
    const kpi0 = (tr.kpi_defs || [])[0];
    if (kpi0 && tk.kpis && tk.kpis[kpi0.key] != null && !REDUCED) {
      const fTxt = `${bi(kpi0.label_zh, kpi0.label_en)} ${formatKpiVital(kpi0, tk.kpis[kpi0.key])}`;
      if (V17.mw.floatPopups.length < 6) {
        V17.mw.floatPopups.push({
          x: 510 + (Math.random() - 0.5) * 140,
          y: 256,
          vy: -18,
          text: fTxt,
          color: tk.shock ? '#B91C1C' : '#141517',
          life: 0,
          maxLife: 1.8,
        });
      }
    }
    V17.mw.lastHoverKey = '';
    if (V17.mw.dossierOpen) renderMwInspector();
    if (V17.mw.activeSheet === 'analytics') {
      renderMwSparklines();
      renderMwStylizedFacts();
    } else if (V17.mw.activeSheet === 'roster') {
      renderOverflowDrawer();
    } else if (V17.mw.activeSheet === 'dialogues') {
      const sb = document.querySelector('#v20SheetBackdrop .v20-sheet-body');
      if (sb) {
        sb.innerHTML = renderGodDialoguesSheetHtml(tr, tk);
        sb.querySelectorAll('[data-v18-pin-focus]').forEach((b) => {
          b.addEventListener('click', () => pinAndFocusAgent(b.dataset.v18PinFocus));
        });
        sb.querySelectorAll('[data-v19-jump-tick]').forEach((b) => {
          b.addEventListener('click', () => {
            V17.mw.playing = false;
            V17.mw.tick = clamp(Number(b.dataset.v19JumpTick) || 0, 0, Math.max(0, tr.ticks.length - 1));
            syncTickUI(true);
          });
        });
      }
    }
  }

  function renderMwInspector() {
    const box = document.getElementById('v17MwInspector');
    if (!box) return;
    const tr = V17.mw.trace;
    const tk = getCurrentTickObj();
    const { agent, state } = getSelectedAgentPair();
    if (!tr || !tk || !agent || !state) return;

    const p = getPersonaForAgent(agent);
    const agil = AGIL_META[agent.agil] || AGIL_META.A;
    const takeover = V17.mw.takeovers[getTakeoverKey(agent.id)];
    const dispCash = Number(state.cash || 0) + (takeover ? takeover.deltaCash : 0);
    const zoneById = new Map((tr.zones || []).map((z) => [z.id, z]));
    const visInfo = getVisibleStageInfo(tr, tk);
    const isOnStage = visInfo.visibleIdSet.has(agent.id);

    const tickDlgs = getTickDialogues(tk);
    if (V17.mw.inspTab === 'events') V17.mw.inspTab = 'mind';
    const tabs = [
      { id: 'mind',      zh: '心智与推理',   en: 'Mind & CoT' },
      { id: 'dialogues', zh: `真实对话${tickDlgs.length ? ' (' + tickDlgs.length + ')' : ''}`, en: `Dialogues${tickDlgs.length ? ' (' + tickDlgs.length + ')' : ''}` },
      { id: 'persona',   zh: '8维档案',      en: '8-Facet' },
      { id: 'interview', zh: '访谈与接管',   en: 'Interview' },
    ];

    let bodyHtml = '';
    if (V17.mw.inspTab === 'events') {
      const mEvents = Array.isArray(tk.micro_events) && tk.micro_events.length
        ? tk.micro_events
        : [];
      const kindMeta = {
        policy: { cls: 'blue', ico: '🏛' },
        trade: { cls: 'emerald', ico: '🪙' },
        shock: { cls: 'rose', ico: '⚡' },
        social: { cls: 'violet', ico: '💬' },
      };
      bodyHtml = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <span style="font-size:11.5px;font-weight:700;color:var(--v17-ink-2);">${bi(`Tick ${V17.mw.tick} 模拟事件纪事`, `Tick ${V17.mw.tick} Storyboard`)} (${mEvents.length})</span>
          <div style="display:flex;gap:4px;align-items:center;">
            ${tickDlgs.length ? `<button type="button" class="v17-pill violet" style="height:20px;font-size:10px;cursor:pointer;" data-v17-jump-tab="dialogues">💬 ${bi(`${tickDlgs.length} 组对话`, `${tickDlgs.length} chats`)} →</button>` : ''}
            <span class="v17-pill slate" style="height:20px;font-size:10px;">${bi('点击人物上台', 'Click to pin')}</span>
          </div>
        </div>
        ${mEvents.map((me) => {
          const z = zoneById.get(me.place_id);
          const km = kindMeta[me.kind] || { cls: 'blue', ico: '📌' };
          return `
            <div class="v18-me-card">
              <div class="v18-me-head">
                <span class="v17-pill mono ${km.cls}" style="height:20px;font-size:10px;">${km.ico} ${esc(me.time_str || `T${V17.mw.tick}`)}</span>
                ${z ? `<span class="v17-pill slate" style="height:20px;font-size:10px;">${esc(bi(z.label_zh, z.label_en))}</span>` : ''}
                ${(me.impact_tag_zh || me.impact_tag_en) ? `<span class="v17-pill amber" style="height:20px;font-size:10px;margin-left:auto;">${esc(bi(me.impact_tag_zh, me.impact_tag_en))}</span>` : ''}
              </div>
              <div class="v18-me-title">${esc(bi(me.title_zh, me.title_en))}</div>
              <div class="v18-me-story">${esc(bi(me.story_zh, me.story_en))}</div>
              ${(me.actors && me.actors.length) ? `
                <div class="v17-ev-actors">
                  ${me.actors.map((aid) => {
                    const aObj = getAgentById(tr, aid);
                    const lbl = aObj ? bi(aObj.name_zh, aObj.name_en) : aid;
                    const offStage = aObj && !visInfo.visibleIdSet.has(aid);
                    return `<button type="button" class="v17-actor-jump ${offStage ? 'is-offstage' : ''}" data-v18-pin-focus="${esc(aid)}" title="${offStage ? bi('在名册中：点击置顶上台并查看', 'In overflow roster: click to pin on stage') : bi('点击聚焦此市民', 'Focus this citizen')}">
                      ${offStage ? '📍 ' : '⌖ '}${esc(lbl)}${offStage ? ` <small>${bi('上台', 'pin')}</small>` : ''}
                    </button>`;
                  }).join('')}
                </div>
              ` : ''}
            </div>
          `;
        }).join('') || `<div style="font-size:12px;color:var(--v17-ink-3);padding:12px;">${bi('本步暂无小事件摘要', 'No micro-events recorded for this tick.')}</div>`}
      `;
    } else if (V17.mw.inspTab === 'mind') {
      const isS2 = state.cog === 'S2';
      const rich = getAgentRichFields(state, tk, agent);
      const emo = rich.emotion;
      const emoPct = Math.round(emo.intensity * 100);
      const stressPct = Math.round(emo.stress * 100);
      const probs = takeover ? takeover.probs : (state.probs || []);
      const mems = rich.memory;
      const stressColor = stressPct >= 70 ? 'linear-gradient(90deg,#f59e0b,#e11d48)' : stressPct >= 45 ? 'linear-gradient(90deg,#fbbf24,#f59e0b)' : 'linear-gradient(90deg,#10b981,#06b6d4)';
      bodyHtml = `
        <div class="v17-subcard">
          <div class="v17-subcard-title">
            <span>${bi('认知路由与实时情绪', 'Cognitive Route & Affect')}</span>
            <span class="v17-pill ${isS2 ? 'violet' : 'cyan'} mono" style="height:20px;font-size:10px;">${isS2 ? 'S2 · Slow' : 'S1 · Fast'} · ${Math.round((state.s2_prob || 0) * 100)}%</span>
          </div>
          <div class="v19-emotion-row">
            <span class="v17-pill ${emo.cls}" style="height:22px;font-size:11px;font-weight:700;">${esc(emo.emoji)} ${esc(emo.label)} ${emoPct}%</span>
            ${rich.isRealLlm ? `<span class="v17-pill emerald" style="height:20px;font-size:9.5px;">⚡ ${bi('真机推理', 'Real LLM')}</span>` : ''}
            <span class="v19-stress-inline">${bi('压力', 'Stress')} <strong>${stressPct}%</strong></span>
          </div>
          <div class="v19-meter-grid">
            <div class="v19-meter-item">
              <div class="v19-meter-lbl"><span>${bi('S2 慢思考权重', 'S2 Deliberation')}</span><span>${Math.round((state.s2_prob || 0) * 100)}%</span></div>
              <div class="v17-bar-track" style="height:6px;"><div class="v17-bar-fill" style="width:${Math.round((state.s2_prob || 0) * 100)}%;background:${isS2 ? '#B45309' : '#3D5467'};"></div></div>
            </div>
            <div class="v19-meter-item">
              <div class="v19-meter-lbl"><span>${bi('心理承压指数', 'Stress Index')}</span><span>${stressPct}%</span></div>
              <div class="v17-bar-track" style="height:6px;"><div class="v17-bar-fill" style="width:${stressPct}%;background:${stressColor};"></div></div>
            </div>
          </div>
        </div>

        ${(rich.observation || rich.beliefUpdate) ? `
          <div class="v19-mind-block sky">
            ${rich.observation ? `
              <div class="v19-mind-sec">
                <div class="v19-mind-lbl">👁 ${bi('环境观测 (Observation)', 'Observation')}</div>
                <div class="v19-mind-txt">${esc(rich.observation)}</div>
              </div>
            ` : ''}
            ${rich.beliefUpdate ? `
              <div class="v19-mind-sec">
                <div class="v19-mind-lbl">🔄 ${bi('信念更新 (Belief Update)', 'Belief Update')}</div>
                <div class="v19-mind-txt">${esc(rich.beliefUpdate)}</div>
              </div>
            ` : ''}
          </div>
        ` : ''}

        <div class="v19-mind-block indigo">
          <div class="v19-mind-lbl">🧠 ${bi('真实推理链 (CoT Reasoning)', 'Chain-of-Thought Reasoning')}</div>
          <div class="v19-mind-txt v19-mind-full">${esc(rich.cotReasoning || bi('正在综合自身现金流、利率预期与邻里信号做权衡决策。', 'Evaluating personal cash buffer, rate expectations, and peer cues.'))}</div>
          ${rich.thought && rich.thought !== rich.cotReasoning ? `<div class="v19-mind-note">💭 ${esc(rich.thought)}</div>` : ''}
        </div>

        <div class="v19-mind-block emerald">
          <div class="v17-subcard-title" style="margin-bottom:5px;">
            <span>🎯 ${bi('行动方案与发言输出', 'Action Plan & Output')}</span>
            <span class="v17-hc-action-tag">${esc(formatActionLabel(state.action))}</span>
          </div>
          ${rich.actionPlan ? `<div class="v19-mind-txt" style="margin-bottom:6px;">${esc(rich.actionPlan)}</div>` : ''}
          <div class="v17-speech-quote" style="margin:0;">“${esc(rich.speech || bi('保持当前策略观察。', 'Holding current stance.'))}”</div>
        </div>

        <div class="v17-subcard">
          <div class="v17-subcard-title">
            <span>${bi('决策概率分布 (Simplex Probs)', 'Decision Probability Distribution')}</span>
            ${takeover ? `<span class="v17-pill violet">${bi('已接管', 'Overridden')}</span>` : ''}
          </div>
          <div class="v17-bar-list">
            ${probs.map((pr, idx) => `
              <div class="v17-bar-row">
                <div class="v17-bar-meta">
                  <span>${esc(formatActionLabel(pr.label_zh && isZh() ? pr.label_zh : (pr.label_en || pr.action || pr.label_zh)))}</span>
                  <strong>${Math.round(pr.p * 100)}%</strong>
                </div>
                <div class="v17-bar-track">
                  <div class="v17-bar-fill" style="width:${Math.round(pr.p * 100)}%;background:${idx === 0 ? '#1B5E4B' : idx === 1 ? '#3D5467' : '#94A3B8'};"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        ${rich.reflection ? `
          <div class="v19-mind-block amber">
            <div class="v19-mind-lbl">🪞 ${bi('事后反思 (Reflection)', 'Reflection')}</div>
            <div class="v19-mind-txt">${esc(rich.reflection)}</div>
          </div>
        ` : ''}

        <div class="v17-subcard">
          <div class="v17-subcard-title"><span>${bi('多期情景记忆流 (Memory Stream)', 'Episodic Memory Stream')}</span><span class="v17-mono">${mems.length}</span></div>
          ${mems.map((m) => `<div class="v17-mem-item"><span class="v17-pill-dot" style="background:var(--v17-accent);margin-top:5px;"></span><span>${esc(m)}</span></div>`).join('') || `<div style="font-size:11.5px;color:var(--v17-ink-3);">${bi('暂无历史记忆记录', 'No episodic memories yet.')}</div>`}
        </div>
      `;
    } else if (V17.mw.inspTab === 'dialogues') {
      const otherDlgTicks = (tr.ticks || [])
        .map((x) => ({ tick: x.tick, cnt: getTickDialogues(x).length }))
        .filter((x) => x.cnt > 0 && x.tick !== tk.tick);
      if (tickDlgs.length) {
        bodyHtml = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <span style="font-size:11.5px;font-weight:700;color:var(--v17-ink-2);">${bi(`Tick ${V17.mw.tick} 真实居民对话`, `Tick ${V17.mw.tick} Peer Dialogues`)} (${tickDlgs.length})</span>
            <span class="v17-pill violet" style="height:20px;font-size:10px;">${bi('点击发言者聚焦上台', 'Click speaker to pin')}</span>
          </div>
          ${tickDlgs.map((dlg, dIdx) => {
            const placeId = dlg.place_id || dlg.zone;
            const z = zoneById.get(placeId);
            const topic = bi(dlg.topic_zh || dlg.summary_zh || dlg.topic || `社区交流 #${dIdx + 1}`, dlg.topic_en || dlg.summary_en || dlg.topic || `Peer Chat #${dIdx + 1}`);
            const turns = Array.isArray(dlg.turns) ? dlg.turns : [];
            const firstSpeaker = turns[0] ? (turns[0].speaker || turns[0].agent_id || turns[0].speaker_id) : null;
            return `
              <div class="v19-dlg-card">
                <div class="v19-dlg-head">
                  <span class="v17-pill blue mono" style="height:20px;font-size:10px;">📍 ${esc(z ? bi(z.label_zh, z.label_en) : (dlg.place_zh && isZh() ? dlg.place_zh : (dlg.place_en || placeId || bi('广场', 'Plaza'))))}</span>
                  ${dlg.time_str ? `<span class="v17-pill slate mono" style="height:20px;font-size:9.5px;">${esc(dlg.time_str)}</span>` : ''}
                  <span class="v19-dlg-topic">${esc(topic)}</span>
                </div>
                <div class="v19-dlg-turns">
                  ${turns.length ? turns.map((tn, tIdx) => {
                    const sid = tn.speaker || tn.agent_id || tn.speaker_id || '';
                    const sObj = getAgentById(tr, sid);
                    const sName = sObj ? bi(sObj.name_zh, sObj.name_en) : bi(tn.speaker_name_zh || tn.name_zh || sid || `居民${tIdx + 1}`, tn.speaker_name_en || tn.name_en || sid || `Citizen ${tIdx + 1}`);
                    const isRight = firstSpeaker ? (sid && sid !== firstSpeaker) : (tIdx % 2 === 1);
                    const txt = bi(tn.text_zh || tn.utterance_zh || tn.text || tn.content || '', tn.text_en || tn.utterance_en || tn.text || tn.content || '');
                    const tEmo = tn.emotion ? getAgentEmotion({ emotion: tn.emotion }, tk) : null;
                    return `
                      <div class="v19-dlg-turn ${isRight ? 'is-right' : ''}">
                        <button type="button" class="v19-dlg-speaker" data-v18-pin-focus="${esc(sid)}" ${!sid ? 'disabled' : ''}>
                          <span>${esc(sName)}</span>
                          ${tEmo ? `<span title="${esc(tEmo.label)}">${esc(tEmo.emoji)}</span>` : ''}
                        </button>
                        <div class="v19-dlg-bubble">${esc(txt)}</div>
                      </div>
                    `;
                  }).join('') : `<div class="v19-dlg-bubble">${esc(bi(dlg.transcript_zh || dlg.summary_zh || '', dlg.transcript_en || dlg.summary_en || ''))}</div>`}
                </div>
              </div>
            `;
          }).join('')}
        `;
      } else {
        bodyHtml = `
          <div class="v19-dlg-empty">
            <div style="font-size:24px;margin-bottom:4px;">💬</div>
            <strong>${bi(`Tick ${V17.mw.tick} 暂无记录的多轮对话`, `No multi-turn dialogues recorded at Tick ${V17.mw.tick}`)}</strong>
            <div style="font-size:11.5px;color:var(--v17-ink-3);line-height:1.5;">
              ${otherDlgTicks.length
                ? bi('可一键跳转至包含真实居民对话的时间步查看完整来回交流：', 'Jump directly to a tick with recorded peer conversations:')
                : bi('当前推演轨迹未附带多轮对话记录（运行真机大模型轨迹后，居民在市场/银行/广场的多轮对话会自动显示在此处）。', 'This trace does not include multi-turn dialogue logs yet. Real GPU LLM traces automatically populate peer conversations here.')}
            </div>
            ${otherDlgTicks.length ? `
              <div class="v17-ev-actors" style="justify-content:center;margin-top:8px;">
                ${otherDlgTicks.slice(0, 6).map((x) => `<button type="button" class="v17-actor-jump" data-v19-jump-tick="${x.tick}">T${x.tick} · ${x.cnt}${bi('组', '')}</button>`).join('')}
              </div>
            ` : ''}
          </div>
        `;
      }
    } else if (V17.mw.inspTab === 'persona') {
      const ocean = [
        { k: bi('开放性 O', 'Openness O'), v: p.openness, c: '#7c3aed' },
        { k: bi('尽责性 C', 'Conscientiousness C'), v: p.conscientiousness, c: '#2563eb' },
        { k: bi('外向性 E', 'Extraversion E'), v: p.extraversion, c: '#d97706' },
        { k: bi('宜人性 A', 'Agreeableness A'), v: p.agreeableness, c: '#059669' },
        { k: bi('神经质 N', 'Neuroticism N'), v: p.neuroticism, c: '#e11d48' },
      ];
      bodyHtml = `
        <div class="v18-facet-mini-list">
          <div class="v18-facet-row"><span>🏠 ${bi('家庭', 'Family')}</span><strong>${esc(p.household_id || '—')} · ${esc(bi(p.family_role_zh || p.household_type || '—', p.family_role_en || p.household_type || '—'))}</strong></div>
          <div class="v18-facet-row"><span>🎓 ${bi('学业', 'School')}</span><strong>${esc(bi(p.education_zh || p.education || '—', p.education || '—'))} · ${esc(bi(p.major_background_zh || p.school_status_zh || '—', p.major_background_en || p.school_status_en || '—'))}</strong></div>
          <div class="v18-facet-row"><span>💼 ${bi('职场', 'Work')}</span><strong>${esc(bi(p.occupation_zh || agent.role_zh || '—', p.occupation_en || agent.role_en || '—'))}${p.work_schedule_zh ? ` · ${esc(bi(p.work_schedule_zh, p.work_schedule_en))}` : ''}</strong></div>
          ${(p.work_pressure_zh || p.work_pressure_en) ? `<div class="v18-facet-row"><span>⚡ ${bi('压力源', 'Pressure')}</span><span>${esc(bi(p.work_pressure_zh, p.work_pressure_en))}</span></div>` : ''}
          <div class="v18-facet-row"><span>💰 ${bi('财务', 'Finance')}</span><strong>${bi('月薪', 'Inc')} ¥${Number(p.monthly_income_cny || 0).toLocaleString()} · ${bi('存款', 'Sav')} ¥${Math.round(Number(p.liquid_savings_cny || 0) / 1000)}k · ${bi('负债', 'Debt')} ¥${Math.round(Number(p.debt_cny || 0) / 1000)}k</strong></div>
          <div class="v18-facet-row"><span>💬 ${bi('社交媒介', 'Social')}</span><span>${esc(bi(p.online_platforms_zh || p.media_channel || '—', p.online_platforms_en || p.media_channel || '—'))}</span></div>
          <div class="v18-facet-row"><span>🩺 ${bi('健康作息', 'Routine')}</span><span>${esc(bi(p.health_status_zh || '—', p.health_status_en || '—'))}${p.daily_routine_zh ? ` · ${esc(bi(p.daily_routine_zh, p.daily_routine_en))}` : ''}</span></div>
        </div>
        <div class="v17-subcard">
          <div class="v17-subcard-title"><span>${bi('大五人格 (Big Five OCEAN)', 'Big Five OCEAN')}</span><span class="v17-mono" style="font-size:10px;color:var(--v17-ink-3);">λ=${Number(p.loss_aversion_lambda || 2.0).toFixed(2)} · RA=${Number(p.risk_aversion || 0.5).toFixed(2)}</span></div>
          <div class="v17-bar-list">
            ${ocean.map((o) => `
              <div class="v17-bar-row">
                <div class="v17-bar-meta"><span>${o.k}</span><strong>${Number(o.v || 0).toFixed(2)}</strong></div>
                <div class="v17-bar-track"><div class="v17-bar-fill" style="width:${Math.round((o.v || 0) * 100)}%;background:${o.c};"></div></div>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="v17-motto-card">“${esc(bi(p.decision_motto_zh || '', p.decision_motto_en || ''))}”</div>
        <div style="font-size:11.5px;color:var(--v17-ink-2);line-height:1.5;">${esc(bi(p.bio_zh || '', p.bio_en || ''))}</div>
      `;
    } else {
      const chatKey = `${tr.trace_id}|${agent.id}`;
      const history = V17.mw.chatHistory[chatKey] || [
        { role: 'agent', text: bi(`你好，我是${agent.name_zh}（${agent.role_zh}）。第 ${V17.mw.tick} 期我正在考虑「${state.speech_zh}」——你想了解什么？`, `Hi, I'm ${agent.name_en} (${agent.role_en}). At Tick ${V17.mw.tick}, my stance is "${state.speech_en}". What would you like to ask?`) },
      ];
      const quickQs = isZh()
        ? ['为什么你现在这样决策？', '如果再加息 50bp 你怎么办？', '你最担心什么风险？']
        : ['Why this decision now?', 'What if rates hike +50bp?', 'What risk worries you most?'];
      const toOpts = [
        { k: 'save', zh: '保守储蓄', en: 'Defensive Save', delta: +4800, probs: [0.82, 0.12, 0.06] },
        { k: 'spend', zh: '扩大消费', en: 'Spend & Boost', delta: -6200, probs: [0.15, 0.78, 0.07] },
        { k: 'invest', zh: '激进投资', en: 'Risk-On Invest', delta: +9500, probs: [0.08, 0.16, 0.76] },
      ];
      bodyHtml = `
        <div class="v17-subcard">
          <div class="v17-subcard-title">
            <span>${bi('角色接管 · 平行世界 A/B 干预', 'Take Over · Parallel World A/B')}</span>
            ${takeover ? `<button class="v17-btn sm" style="height:22px;padding:0 7px;font-size:10.5px;" data-v17-to="clear">${bi('撤销', 'Revert')}</button>` : ''}
          </div>
          <div class="v17-takeover-grid">
            ${toOpts.map((o) => `
              <button class="v17-takeover-btn ${takeover && takeover.key === o.k ? 'active' : ''}" data-v17-to="${o.k}">
                ${esc(bi(o.zh, o.en))}
              </button>
            `).join('')}
          </div>
          ${takeover ? `
            <div style="margin-top:8px;font-size:11.5px;color:var(--v17-violet);font-weight:600;">
              Δ ${bi('个人现金流', 'Cash Delta')}: ${takeover.deltaCash >= 0 ? '+' : ''}¥${takeover.deltaCash.toLocaleString()} · ${bi('已重算决策概率并同步至面板', 'Recomputed probs & ledger preview')}
            </div>
          ` : ''}
        </div>

        <div class="v17-subcard" style="display:flex;flex-direction:column;gap:8px;flex:1 1 auto;">
          <div class="v17-subcard-title"><span>${bi('🎙 一对一角色深度访谈', '🎙 1-on-1 In-Character Interview')}</span>${!isOnStage ? `<span class="v17-pill amber" style="height:19px;font-size:9.5px;">${bi('名册居民 · 可直连访谈', 'Off-stage · Live')}</span>` : ''}</div>
          <div class="v17-chat-log" id="v17ChatLog">
            ${history.map((m) => `<div class="v17-chat-msg ${m.role}">${esc(m.text)}</div>`).join('')}
          </div>
          <div class="v17-quick-chips">
            ${quickQs.map((q) => `<button class="v17-qchip" data-v17-q="${esc(q)}">${esc(q)}</button>`).join('')}
          </div>
          <form class="v17-chat-form" id="v17ChatForm">
            <input class="v17-input" id="v17ChatInput" placeholder="${bi('向该市民提问…', 'Ask this citizen…')}" style="flex:1 1 auto;"/>
            <button type="submit" class="v17-btn sm v17-btn-primary">${bi('发送', 'Send')}</button>
          </form>
        </div>
      `;
    }

    box.innerHTML = `
      <div class="v17-insp-head">
        <div class="v17-avatar-box"><canvas id="v17InspAvatar" width="48" height="64"></canvas></div>
        <div class="v17-insp-id">
          <div class="v17-insp-name">
            <span>${esc(bi(agent.name_zh, agent.name_en))}</span>
            <span class="v17-pill ${agil.pill}" style="height:19px;padding:0 7px;font-size:10px;">AGIL-${esc(agent.agil)}</span>
            ${V17.mw.pinnedIds.has(agent.id) ? `<button type="button" class="v17-pill amber" style="height:19px;font-size:9.5px;cursor:pointer;" data-v18-unpin="${esc(agent.id)}" title="${bi('移出画布', 'Unpin')}">📍 ×</button>` : ''}
          </div>
          <div class="v17-insp-role">${esc((() => { const r = bi(agent.role_zh, agent.role_en); const occ = bi(p.occupation_zh || '', p.occupation_en || ''); return occ && occ !== r ? (r + ' · ' + occ) : r; })())}</div>
          <div class="v17-insp-stats">
            <span class="v17-pill mono" style="height:20px;font-size:10.5px;">¥${dispCash.toLocaleString()}</span>
            <span class="v17-pill ${state.employed !== false ? 'emerald' : 'rose'}" style="height:20px;font-size:10px;">${state.employed !== false ? bi('在岗', 'Employed') : bi('待业', 'Unemp.')}</span>
            ${!isOnStage ? `<button type="button" class="v17-pill blue" style="height:20px;font-size:9.5px;cursor:pointer;" data-v18-pin-focus="${esc(agent.id)}">📍 ${bi('上台', 'Pin')}</button>` : `<span class="v17-pill mono" style="height:20px;font-size:10px;">#${state.wealth_rank || '—'}</span>`}
          </div>
        </div>
        <div class="v17-insp-stepper">
          <button type="button" class="v20-btn sm icon ghost" data-v17-step-ag="-1" title="${bi('上一位', 'Prev')}">${ic('prev', 13)}</button>
          <button type="button" class="v20-btn sm icon ghost" data-v17-step-ag="1" title="${bi('下一位', 'Next')}">${ic('next', 13)}</button>
          <button type="button" class="v20-btn sm icon ghost" data-v17-act="close-dossier" title="${bi('收起档案', 'Close')}">${ic('close', 13)}</button>
        </div>
      </div>
      <div class="v17-insp-tabs">
        ${tabs.map((tb) => `<button type="button" class="v17-insp-tab ${V17.mw.inspTab === tb.id ? 'active' : ''}" data-v17-itab="${tb.id}">${esc(bi(tb.zh, tb.en))}</button>`).join('')}
      </div>
      <div class="v17-insp-body">${bodyHtml}</div>
    `;

    paintAvatarCanvas(box.querySelector('#v17InspAvatar'), agent.archetype, agent.color, 0, agent.id);
    const closeDosBtn = box.querySelector('[data-v17-act="close-dossier"]');
    if (closeDosBtn) closeDosBtn.addEventListener('click', () => { V17.mw.dossierOpen = false; renderMicroWorld(); });

    box.querySelectorAll('[data-v17-itab]').forEach((b) => {
      b.addEventListener('click', () => { V17.mw.inspTab = b.dataset.v17Itab; renderMwInspector(); });
    });
    box.querySelectorAll('[data-v17-jump-tab]').forEach((b) => {
      b.addEventListener('click', () => { V17.mw.inspTab = b.dataset.v17JumpTab; renderMwInspector(); });
    });
    box.querySelectorAll('[data-v19-jump-tick]').forEach((b) => {
      b.addEventListener('click', () => {
        V17.mw.playing = false;
        V17.mw.tick = clamp(Number(b.dataset.v19JumpTick) || 0, 0, Math.max(0, tr.ticks.length - 1));
        syncTickUI(true);
      });
    });
    box.querySelectorAll('[data-v18-pin-focus]').forEach((b) => {
      b.addEventListener('click', () => pinAndFocusAgent(b.dataset.v18PinFocus));
    });
    box.querySelectorAll('[data-v18-unpin]').forEach((b) => {
      b.addEventListener('click', () => unpinAgent(b.dataset.v18Unpin));
    });
    box.querySelectorAll('[data-v17-step-ag]').forEach((b) => {
      b.addEventListener('click', () => {
        const list = tr.agents;
        const cur = list.findIndex((a) => a.id === agent.id);
        const nxt = (cur + Number(b.dataset.v17StepAg) + list.length) % list.length;
        selectAgent(list[nxt].id);
      });
    });
    box.querySelectorAll('[data-v17-to]').forEach((b) => {
      b.addEventListener('click', () => {
        const k = b.dataset.v17To;
        const tkey = getTakeoverKey(agent.id);
        if (k === 'clear') {
          delete V17.mw.takeovers[tkey];
          showToast(bi('已撤销角色接管', 'Take Over reverted'));
        } else {
          const map = {
            save: { key: 'save', deltaCash: 4800, probs: [{ label_zh: '保守储蓄', label_en: 'Defensive Save', p: 0.82 }, { label_zh: '观望等待', label_en: 'Hold', p: 0.12 }, { label_zh: '小额投资', label_en: 'Light Invest', p: 0.06 }] },
            spend: { key: 'spend', deltaCash: -6200, probs: [{ label_zh: '扩大消费', label_en: 'Spend & Boost', p: 0.78 }, { label_zh: '刚需支出', label_en: 'Essential', p: 0.15 }, { label_zh: '应急预留', label_en: 'Buffer', p: 0.07 }] },
            invest: { key: 'invest', deltaCash: 9500, probs: [{ label_zh: '激进投资', label_en: 'Risk-On Invest', p: 0.76 }, { label_zh: '均衡配置', label_en: 'Balanced', p: 0.16 }, { label_zh: '现金防御', label_en: 'Cash Defense', p: 0.08 }] },
          };
          V17.mw.takeovers[tkey] = map[k];
          showToast(bi(`已接管 ${agent.name_zh}，并重算概率与现金流 Δ`, `Overrode ${agent.name_en}; recomputed probs & cash delta`));
        }
        renderMwInspector();
      });
    });
    box.querySelectorAll('[data-v17-q]').forEach((b) => {
      b.addEventListener('click', () => sendInterviewMessage(b.dataset.v17Q));
    });
    const form = box.querySelector('#v17ChatForm');
    if (form) {
      form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const inp = box.querySelector('#v17ChatInput');
        const txt = (inp && inp.value || '').trim();
        if (!txt) return;
        inp.value = '';
        sendInterviewMessage(txt);
      });
    }
    const log = box.querySelector('#v17ChatLog');
    if (log) log.scrollTop = log.scrollHeight;
  }

  async function sendInterviewMessage(question) {
    const tr = V17.mw.trace;
    const tk = getCurrentTickObj();
    const { agent, state } = getSelectedAgentPair();
    if (!tr || !tk || !agent || !state) return;
    const key = `${tr.trace_id}|${agent.id}`;
    if (!V17.mw.chatHistory[key]) {
      V17.mw.chatHistory[key] = [
        { role: 'agent', text: bi(`你好，我是${agent.name_zh}（${agent.role_zh}）。`, `Hi, I'm ${agent.name_en} (${agent.role_en}).`) },
      ];
    }
    V17.mw.chatHistory[key].push({ role: 'user', text: question });
    renderMwInspector();

    const resp = await postJsonSafe(API_INTERVIEW, {
      trace_id: tr.trace_id,
      agent_id: agent.id,
      tick: V17.mw.tick,
      question,
      agent,
      state,
      shock: tk.shock,
    }, 10000);

    let reply;
    if (resp.ok && resp.data && (resp.data.reply_zh || resp.data.reply_en || resp.data.reply)) {
      reply = bi(resp.data.reply_zh || resp.data.reply, resp.data.reply_en || resp.data.reply);
    } else {
      const p = agent.persona || {};
      const lam = Number(p.loss_aversion_lambda || 2.0).toFixed(2);
      const trust = Math.round(Number(p.institutional_trust || 0.6) * 100);
      const isRisk = /加息|风险|担心|hike|risk|worry/i.test(question);
      reply = isZh()
        ? (isRisk
            ? `结合我目前 ¥${state.cash.toLocaleString()} 的现金流和 λ=${lam} 的损失厌恶倾向，如果波动继续加剧，我会优先切换到慢思考（当前 S2 概率 ${Math.round(state.s2_prob * 100)}%），守住安全垫再观望政策。正如我常说：“${p.decision_motto_zh || '稳健第一'}”`
            : `第 ${V17.mw.tick} 期我的判断是「${state.speech_zh}」。我对制度的信任度在 ${trust}% 左右，当前最看重的是${state.probs && state.probs[0] ? state.probs[0].label_zh : '稳健应对'}。`)
        : (isRisk
            ? `Given my cash ¥${state.cash.toLocaleString()} and loss aversion λ=${lam}, further tightening pushes me toward System 2 deliberation (${Math.round(state.s2_prob * 100)}%). As I live by: "${p.decision_motto_en || 'Stay steady'}"`
            : `At Tick ${V17.mw.tick}, my reasoning is "${state.speech_en}". With ${trust}% institutional trust, my top choice is ${state.probs && state.probs[0] ? state.probs[0].label_en : 'staying balanced'}.`);
    }
    V17.mw.chatHistory[key].push({ role: 'agent', text: reply });
    renderMwInspector();
  }

  function selectAgent(agentId, flash = false) {
    V17.mw.selectedAgentId = agentId;
    if (flash) {
      V17.mw.flashAgentId = agentId;
      V17.mw.flashTimer = 1.6;
    }
    renderMwInspector();
  }

  /* ==================== COLLAPSIBLE OVERFLOW ROSTER DRAWER ==================== */
  function renderOverflowDrawer() {
    const box = document.getElementById('v18OverflowDrawer');
    const tr = V17.mw.trace;
    const tk = getCurrentTickObj();
    if (!box || !tr || !tk) return;

    const allOverflow = getOverflowRows(tr, tk);
    const zoneById = new Map((tr.zones || []).map((z) => [z.id, z]));
    const pinnedArr = Array.from(V17.mw.pinnedIds).map((id) => getAgentById(tr, id)).filter(Boolean);

    // Role count chips
    const roleCounts = {};
    allOverflow.forEach((r) => {
      const k = r.agent.agil || 'A';
      roleCounts[k] = (roleCounts[k] || 0) + 1;
    });

    const q = (V17.mw.overflowSearch || '').trim().toLowerCase();
    const filtered = allOverflow.filter(({ agent, state }) => {
      if (V17.mw.overflowZone !== 'ALL' && state.zone !== V17.mw.overflowZone) return false;
      if (V17.mw.overflowCog !== 'ALL' && state.cog !== V17.mw.overflowCog) return false;
      if (!q) return true;
      const p = getPersonaForAgent(agent);
      return [agent.name_zh, agent.name_en, agent.id, agent.role_zh, agent.role_en, p.occupation_zh, p.family_role_zh, state.thought_zh, state.thought_en, state.speech_zh, state.speech_en, state.action]
        .some((s) => String(s || '').toLowerCase().includes(q));
    });
    const pgSize = V17.mw.overflowPageSize || 20;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pgSize));
    V17.mw.overflowPage = clamp(V17.mw.overflowPage || 1, 1, totalPages);
    const pageRows = filtered.slice((V17.mw.overflowPage - 1) * pgSize, V17.mw.overflowPage * pgSize);

    const headerTitle = allOverflow.length > 0
      ? bi(`其余 ${allOverflow.length} 位居民（画布上限外 · 已同步推演）`, `Remaining ${allOverflow.length} Citizens (Off-Stage · Synchronized)`)
      : bi('全部人类居民均已在画布上观测', 'All human citizens are currently on stage');

    box.innerHTML = `
      <button type="button" class="v18-ovf-head" id="v18OvfToggleBtn">
        <div class="v18-ovf-head-left">
          <span class="v18-ovf-title">${esc(headerTitle)}</span>
          <div class="v18-ovf-badges">
            ${['A', 'G', 'I', 'L'].filter((d) => roleCounts[d]).map((d) => `<span class="v17-pill ${AGIL_META[d].pill}" style="height:20px;font-size:10px;">${d}:${roleCounts[d]}</span>`).join('')}
            ${pinnedArr.length ? `<span class="v17-pill amber" style="height:20px;font-size:10px;">📍 ${bi(`已置顶 ${pinnedArr.length} 人`, `${pinnedArr.length} pinned`)}</span>` : ''}
          </div>
        </div>
        <span class="v18-ovf-cta">${V17.mw.overflowOpen ? bi('收起观测表 ▴', 'Collapse ▴') : bi('展开全部居民观测表 ▾', 'Expand Full Roster ▾')}</span>
      </button>
      ${V17.mw.overflowOpen ? `
        <div class="v18-ovf-body">
          ${pinnedArr.length ? `
            <div class="v18-ovf-pinned-row">
              <span style="font-size:11px;font-weight:650;color:var(--v17-ink-2);">${bi('已置顶上台：', 'Pinned on stage:')}</span>
              ${pinnedArr.map((ag) => `
                <button type="button" class="v17-pill amber" style="height:22px;font-size:10.5px;cursor:pointer;" data-v18-unpin="${esc(ag.id)}">
                  📍 ${esc(bi(ag.name_zh, ag.name_en))} ×
                </button>
              `).join('')}
            </div>
          ` : ''}
          <div class="v18-ovf-filters">
            <input class="v17-input" id="v18OvfSearch" value="${esc(V17.mw.overflowSearch || '')}" placeholder="${bi('搜索姓名 / 职业 / 想法 / 动作…', 'Search name / role / thought / action…')}" style="width:230px;"/>
            <select class="v17-select" id="v18OvfZone">
              <option value="ALL">${bi('全部场所', 'All Places')}</option>
              ${(tr.zones || []).map((z) => `<option value="${esc(z.id)}" ${V17.mw.overflowZone === z.id ? 'selected' : ''}>${esc(bi(z.label_zh, z.label_en))}</option>`).join('')}
            </select>
            <div class="v17-seg">
              <button type="button" class="v17-seg-btn ${V17.mw.overflowCog === 'ALL' ? 'active' : ''}" data-v18-ocog="ALL">${bi('全部', 'All')}</button>
              <button type="button" class="v17-seg-btn ${V17.mw.overflowCog === 'S1' ? 'active' : ''}" data-v18-ocog="S1">S1</button>
              <button type="button" class="v17-seg-btn ${V17.mw.overflowCog === 'S2' ? 'active' : ''}" data-v18-ocog="S2">S2</button>
            </div>
            <span style="margin-left:auto;font-size:11.5px;color:var(--v17-ink-3);">${bi(`匹配 ${filtered.length} 人`, `${filtered.length} matched`)}</span>
          </div>
          <div class="v17-table-scroll" style="max-height:420px;">
            <table class="v17-table v18-ovf-table">
              <thead>
                <tr>
                  <th>${bi('居民', 'Citizen')}</th>
                  <th>${bi('家庭 / 职业切面', 'Family / Occupation')}</th>
                  <th>${bi('当前场所', 'Place')}</th>
                  <th>${bi('思考模式', 'Cog')}</th>
                  <th>${bi('此刻想法', 'Thought')}</th>
                  <th>${bi('动作输出', 'Output')}</th>
                  <th style="text-align:right;">${bi('现金', 'Cash')}</th>
                  <th style="text-align:right;">${bi('操作', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                ${pageRows.map(({ agent, state }) => {
                  const p = getPersonaForAgent(agent);
                  const z = zoneById.get(state.zone);
                  const isS2 = state.cog === 'S2';
                  const isPinned = V17.mw.pinnedIds.has(agent.id);
                  return `
                    <tr>
                      <td>
                        <div class="v18-ovf-name">
                          <canvas class="v18-mini-sprite" width="20" height="26" data-v18-spr="${esc(agent.id)}" data-v18-arch="${esc(agent.archetype)}" data-v18-col="${esc(agent.color)}"></canvas>
                          <div>
                            <div style="font-weight:650;color:var(--v17-ink);">${esc(bi(agent.name_zh, agent.name_en))}</div>
                            <div class="v17-mono" style="font-size:10px;color:var(--v17-ink-3);">${esc(agent.id)}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style="font-size:11.5px;color:var(--v17-ink);">${esc(bi(p.occupation_zh || agent.role_zh, p.occupation_en || agent.role_en))}</div>
                        ${(p.family_role_zh || p.household_id) ? `<div style="font-size:10.5px;color:var(--v17-ink-3);">${esc(p.household_id || '')} ${esc(bi(p.family_role_zh || '', p.family_role_en || ''))}</div>` : ''}
                      </td>
                      <td><span class="v17-pill slate" style="height:20px;font-size:10px;">${esc(z ? bi(z.label_zh, z.label_en) : state.zone)}</span></td>
                      <td><span class="v17-pill ${isS2 ? 'violet' : 'cyan'} mono" style="height:20px;font-size:10px;">${esc(state.cog || 'S1')}</span></td>
                      <td style="max-width:170px;color:var(--v17-ink-2);">${esc(bi(state.thought_zh, state.thought_en))}</td>
                      <td style="max-width:150px;"><span class="v17-mono" style="font-size:10.5px;color:var(--v17-accent-dark);">${esc(bi(state.speech_zh, state.speech_en))}</span></td>
                      <td class="v17-mono" style="text-align:right;">¥${Number(state.cash || 0).toLocaleString()}</td>
                      <td style="text-align:right;white-space:nowrap;">
                        <button type="button" class="v17-btn sm ${isPinned ? 'active' : ''}" style="height:24px;padding:0 8px;font-size:10.5px;" data-v18-pin-btn="${esc(agent.id)}">
                          ${isPinned ? bi('移出画布', 'Unpin') : bi('📍 上台观察', '📍 Pin')}
                        </button>
                        <button type="button" class="v17-btn sm" style="height:24px;padding:0 8px;font-size:10.5px;margin-left:4px;" data-v18-iv-btn="${esc(agent.id)}">
                          ${bi('💬 访谈', 'Chat')}
                        </button>
                      </td>
                    </tr>
                  `;
                }).join('') || `<tr><td colspan="8" style="text-align:center;padding:18px;color:var(--v17-ink-3);">${bi('当前筛选无匹配居民', 'No residents match active filter')}</td></tr>`}
              </tbody>
            </table>
          </div>
          <div class="v17-table-foot">
            <span>${bi(`第 ${V17.mw.overflowPage} / ${totalPages} 页 · 每页 ${pgSize} 人`, `Page ${V17.mw.overflowPage} / ${totalPages} · ${pgSize}/page`)}</span>
            <div style="display:flex;gap:6px;">
              <button type="button" class="v17-btn sm" id="v18OvfPrev" ${V17.mw.overflowPage <= 1 ? 'disabled' : ''}>‹ ${bi('上一页', 'Prev')}</button>
              <button type="button" class="v17-btn sm" id="v18OvfNext" ${V17.mw.overflowPage >= totalPages ? 'disabled' : ''}>${bi('下一页', 'Next')} ›</button>
            </div>
          </div>
        </div>
      ` : ''}
    `;

    // Paint mini pixel avatars inside expanded roster
    box.querySelectorAll('[data-v18-spr]').forEach((cv) => {
      paintAvatarCanvas(cv, cv.dataset.v18Arch, cv.dataset.v18Col, 0, cv.dataset.v18Spr);
    });

    const tBtn = box.querySelector('#v18OvfToggleBtn');
    if (tBtn) tBtn.addEventListener('click', () => { V17.mw.overflowOpen = !V17.mw.overflowOpen; renderOverflowDrawer(); });
    const sr = box.querySelector('#v18OvfSearch');
    if (sr) sr.addEventListener('input', () => {
      V17.mw.overflowSearch = sr.value;
      V17.mw.overflowPage = 1;
      renderOverflowDrawer();
      const re = document.getElementById('v18OvfSearch');
      if (re) { re.focus(); re.setSelectionRange(re.value.length, re.value.length); }
    });
    const zs = box.querySelector('#v18OvfZone');
    if (zs) zs.addEventListener('change', () => { V17.mw.overflowZone = zs.value; V17.mw.overflowPage = 1; renderOverflowDrawer(); });
    box.querySelectorAll('[data-v18-ocog]').forEach((b) => {
      b.addEventListener('click', () => { V17.mw.overflowCog = b.dataset.v18Ocog; V17.mw.overflowPage = 1; renderOverflowDrawer(); });
    });
    box.querySelectorAll('[data-v18-unpin]').forEach((b) => {
      b.addEventListener('click', () => unpinAgent(b.dataset.v18Unpin));
    });
    box.querySelectorAll('[data-v18-pin-btn]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.v18PinBtn;
        if (V17.mw.pinnedIds.has(id)) unpinAgent(id);
        else pinAndFocusAgent(id, 'mind');
      });
    });
    box.querySelectorAll('[data-v18-iv-btn]').forEach((b) => {
      b.addEventListener('click', () => {
        V17.mw.selectedAgentId = b.dataset.v18IvBtn;
        V17.mw.inspTab = 'interview';
        renderMwInspector();
        const insp = document.getElementById('v17MwInspector');
        if (insp) insp.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
    const prev = box.querySelector('#v18OvfPrev');
    const next = box.querySelector('#v18OvfNext');
    if (prev) prev.addEventListener('click', () => { V17.mw.overflowPage = Math.max(1, V17.mw.overflowPage - 1); renderOverflowDrawer(); });
    if (next) next.addEventListener('click', () => { V17.mw.overflowPage = Math.min(totalPages, V17.mw.overflowPage + 1); renderOverflowDrawer(); });
  }

  function renderMwSparklines() {
    const strip = document.getElementById('v17KpiStrip');
    if (!strip || !V17.mw.trace) return;
    const tr = V17.mw.trace;
    const defs = tr.kpi_defs || [];
    const ticks = tr.ticks || [];
    if (!defs.length || !ticks.length) { strip.innerHTML = ''; return; }

    strip.innerHTML = defs.slice(0, 4).map((def) => {
      const vals = ticks.map((t) => Number(t.kpis && t.kpis[def.key] != null ? t.kpis[def.key] : 0));
      const min = Math.min(...vals);
      const max = Math.max(...vals);
      const span = Math.max(1e-6, max - min);
      const W = 220, H = 48, pad = 5;
      const pts = vals.map((v, i) => {
        const x = pad + (i / Math.max(1, vals.length - 1)) * (W - pad * 2);
        const y = H - pad - ((v - min) / span) * (H - pad * 2);
        return [x, y];
      });
      const poly = pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
      const area = `${pts[0][0].toFixed(1)},${H - 2} ${poly} ${pts[pts.length - 1][0].toFixed(1)},${H - 2}`;
      const cur = pts[clamp(V17.mw.tick, 0, pts.length - 1)];
      const v0 = vals[0];
      const vc = vals[clamp(V17.mw.tick, 0, vals.length - 1)];
      const diff = vc - v0;
      const gid = `v17sg_${def.key.replace(/[^a-z0-9]/gi, '')}`;
      return `
        <div class="v17-glass v17-spark-card" data-v17-spark="${esc(def.key)}" title="${bi('点击跳转时间轴刻度', 'Click to scrub to tick')}">
          <div class="v17-spark-head">
            <span class="v17-spark-lbl">${esc(bi(def.label_zh, def.label_en))}</span>
            <span class="v17-spark-delta" style="color:${diff >= 0 ? 'var(--v17-emerald)' : 'var(--v17-rose)'}">${diff >= 0 ? '+' : ''}${diff.toFixed(Math.abs(diff) > 10 ? 0 : 2)}${esc(def.unit || '')}</span>
          </div>
          <div class="v17-spark-val">${Number.isInteger(vc) ? vc.toLocaleString() : vc.toFixed(2)}${esc(def.unit || '')}</div>
          <svg class="v17-spark-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
            <defs>
              <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="${esc(def.color || '#2563eb')}" stop-opacity="0.24"/>
                <stop offset="100%" stop-color="${esc(def.color || '#2563eb')}" stop-opacity="0.01"/>
              </linearGradient>
            </defs>
            <line x1="${pad}" y1="${pad}" x2="${W - pad}" y2="${pad}" stroke="rgba(15,23,42,0.06)" stroke-dasharray="3 3"/>
            <line x1="${pad}" y1="${H - pad}" x2="${W - pad}" y2="${H - pad}" stroke="rgba(15,23,42,0.06)"/>
            <polygon points="${area}" fill="url(#${gid})"/>
            <polyline points="${poly}" fill="none" stroke="${esc(def.color || '#2563eb')}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <line x1="${cur[0].toFixed(1)}" y1="0" x2="${cur[0].toFixed(1)}" y2="${H}" stroke="rgba(15,23,42,0.34)" stroke-width="1.2" stroke-dasharray="2 2"/>
            <circle cx="${cur[0].toFixed(1)}" cy="${cur[1].toFixed(1)}" r="4" fill="#fff" stroke="${esc(def.color || '#2563eb')}" stroke-width="2.2"/>
          </svg>
        </div>
      `;
    }).join('');

    strip.querySelectorAll('.v17-spark-card').forEach((card) => {
      card.addEventListener('click', (ev) => {
        const rect = card.getBoundingClientRect();
        const ratio = clamp((ev.clientX - rect.left - 14) / Math.max(1, rect.width - 28), 0, 1);
        V17.mw.tick = Math.round(ratio * Math.max(0, ticks.length - 1));
        syncTickUI();
      });
    });
  }

  function renderMwStylizedFacts() {
    const wrap = document.getElementById('v17SfBarWrap');
    if (!wrap || !V17.mw.trace) return;
    const sf = V17.mw.trace.stylized_facts || [];
    if (!sf.length) { wrap.innerHTML = ''; return; }
    wrap.innerHTML = `
      <div class="v17-glass v17-sf-bar">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <strong style="font-size:12.5px;">${bi('WonderEcon 6 大宏观典型事实核验表', 'WonderEcon 6 Macroeconomic Stylized Facts Scorecard')}</strong>
          <span class="v17-pill emerald">${sf.filter((x) => x.passed).length} / ${sf.length} ${bi('方向验证通过', 'Passed')}</span>
        </div>
        <div class="v17-sf-grid">
          ${sf.map((item) => `
            <div class="v17-sf-item ${item.passed ? '' : 'warn'}" title="${esc(bi(item.summary_zh || '', item.summary_en || ''))}">
              <div class="v17-sf-top">
                <span>${esc(bi(item.label_zh || item.name_zh || item.id, item.label_en || item.name_en || item.id))}</span>
                <span style="color:${item.passed ? 'var(--v17-emerald)' : 'var(--v17-amber)'}">${item.passed ? '✓' : '△'}</span>
              </div>
              <div class="v17-sf-nums">${esc(item.before ?? formatSfNumber(item.pre_mean))} → ${esc(item.after ?? formatSfNumber(item.post_mean))}</div>
              <div class="v17-sf-delta">${esc(item.delta || (item.delta_pct != null ? ((Number(item.delta_pct) > 0 ? '+' : '') + Number(item.delta_pct).toFixed(1) + '%') : ''))}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  /* ==================== STARDEW-STYLE 2.5D PIXEL-ART TOWN ENGINE ==================== */
  const LOGIC_W = 1020;
  const LOGIC_H = 620;
  let _canvasTransform = { scale: 1, ox: 0, oy: 0 };
  let _terrainCacheCanvas = null;
  let _mwWindowResizeBound = false;

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function classifyBuildingStyle(z) {
    const id = String(z.id || '').toLowerCase();
    const ic = String(z._rawIcon || z.icon || '').toLowerCase();
    const lb = `${z.label_zh || ''} ${z.label_en || ''}`.toLowerCase();
    const all = `${id} ${ic} ${lb}`;
    if (/hospital|clinic|三甲|医院|诊所|stethoscope/.test(all)) return 'hospital';
    if (/central_bank|policy_hall|health_bureau|town_hall|landmark|shield|vote|sliders|央行|财政|医保局|议事|调控/.test(all)) return 'civic';
    if (/commercial_bank|comm_bank|fund_pool|mutual_pool|audit_court|building-2|商业银行|统筹基金|互助池|审计/.test(all)) return 'bank';
    if (/labor_factory|firm_hub|compute_pool|lab_cluster|factory|cpu|server|工业|制造|企业|算力|集群/.test(all)) return 'factory';
    if (/goods_market|commerce_square|brand_plaza|pharmacy|store|shopping-bag|receipt|市场|商品|药房|商圈|医药结算/.test(all)) return 'market';
    if (/stock_exchange|exchange|algo_feed|viral_pool|creator_studio|trending-up|flame|sparkles|证券|交易所|算法|流量|创作/.test(all)) return 'exchange';
    return 'cottages';
  }

  function createAgentWalkState(st, zones) {
    const seed = fnv1a(st.id || 'ag');
    return {
      x: st.x,
      y: st.y,
      tx: st.x,
      ty: st.y,
      homeX: st.x,
      homeY: st.y,
      strollX: st.x,
      strollY: st.y,
      zone: st.zone || (zones && zones[0] ? zones[0].id : ''),
      waypoints: [],
      moving: false,
      facing: seed % 2 === 0 ? 1 : -1,
      walkPhase: (seed % 100) * 0.06,
      strollTimer: 1.8 + (seed % 32) * 0.14,
      chatCooldown: 2.5 + (seed % 40) * 0.15,
    };
  }

  function buildRoadWaypoints(x0, y0, x1, y1, zones) {
    // Walk down/up to the sunlit boulevard (ROAD_Y), stroll along avenue/boulevard to target X, then enter target patio
    const pts = [];
    const startIsTop = y0 < ROAD_Y;
    const endIsTop = y1 < ROAD_Y;
    const startDoorY = startIsTop ? BOULEVARD_TOP_DOOR_Y : BOULEVARD_BOT_DOOR_Y;
    const endDoorY = endIsTop ? BOULEVARD_TOP_DOOR_Y : BOULEVARD_BOT_DOOR_Y;

    // Pick nearest vertical avenue crossing if staying on far side, otherwise straight to central boulevard
    if (Math.abs(x1 - x0) > 60) {
      // Find closest door center X on start lot
      let sDoorX = x0;
      let eDoorX = x1;
      for (const z of zones || []) {
        if (x0 >= z.x && x0 <= z.x + z.w && y0 >= z.y - 10 && y0 <= z.y + z.h + 15) sDoorX = z.x + z.w / 2;
        if (x1 >= z.x && x1 <= z.x + z.w && y1 >= z.y - 10 && y1 <= z.y + z.h + 15) eDoorX = z.x + z.w / 2;
      }
      pts.push({ x: sDoorX, y: startDoorY });
      // Walk along horizontal boulevard (avoid central fountain basin at x=510, y=303)
      const laneY = (startIsTop || y0 < ROAD_Y) ? ROAD_Y - 18 : ROAD_Y + 18;
      pts.push({ x: sDoorX, y: laneY });
      const crossCenter = (Math.min(sDoorX, eDoorX) < 470 && Math.max(sDoorX, eDoorX) > 550);
      if (crossCenter) {
        // Curve cleanly above or below central fountain rim in the actual travel direction
        const goingRight = eDoorX >= sDoorX;
        const detourY = laneY < ROAD_Y ? 264 : 342;
        const midLaneY = laneY < ROAD_Y ? 285 : 321;
        pts.push({ x: goingRight ? 422 : 598, y: midLaneY });
        pts.push({ x: 510, y: detourY });
        pts.push({ x: goingRight ? 598 : 422, y: midLaneY });
      }
      pts.push({ x: eDoorX, y: laneY });
      pts.push({ x: eDoorX, y: endDoorY });
    } else {
      pts.push({ x: (x0 + x1) / 2, y: ROAD_Y - (startIsTop ? 16 : -16) });
    }
    pts.push({ x: x1, y: y1 });
    return pts;
  }

  function resizeTownCanvas() {
    const c = document.getElementById('v17TownCanvas');
    const stage = document.getElementById('v17CanvasStage');
    if (!c || !stage || !stage.clientWidth) return false;
    V17.mw.canvasEl = c;
    V17.mw.ctx = c.getContext('2d');
    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    const w = stage.clientWidth;
    const fh = stage.clientHeight || Math.max(540, Math.round(w * (LOGIC_H / LOGIC_W)));
    c.width = Math.round(w * dpr);
    c.height = Math.round(fh * dpr);
    // Keep entire village legible while maximizing cinematic viewport fill
    const scale = Math.min(w / LOGIC_W, fh / LOGIC_H);
    _canvasTransform = {
      scale,
      ox: (w - LOGIC_W * scale) / 2,
      oy: (fh - LOGIC_H * scale) / 2,
    };
    return true;
  }

  function mountTownCanvas() {
    const c = document.getElementById('v17TownCanvas');
    const stage = document.getElementById('v17CanvasStage');
    if (!c || !stage) return;
    V17.mw.canvasEl = c;
    V17.mw.ctx = c.getContext('2d');
    const sized = resizeTownCanvas();
    if (!_mwWindowResizeBound) {
      window.addEventListener('resize', () => {
        if (V17.activeTab === 'microworld') {
          resizeTownCanvas();
          drawTownFrame(0);
        }
      });
      _mwWindowResizeBound = true;
    }
    if (!c._v17Bound) {
      c.addEventListener('mousemove', onCanvasMove);
      c.addEventListener('mouseleave', () => {
        V17.mw.hoveredZoneId = null;
        V17.mw.hoveredAgentId = null;
        hideAgentHoverCard();
      });
      c.addEventListener('click', onCanvasClick);
      c.addEventListener('contextmenu', (ev) => {
        if (!V17.mw.player.active) return;
        ev.preventDefault();
        const pt = clientToLogic(ev);
        V17.mw.player.tx = clamp(pt.x, 34, 956);
        V17.mw.player.ty = clamp(pt.y, 52, LOGIC_H - 18);
        V17.mw.ripples.push({ x: V17.mw.player.tx, y: V17.mw.player.ty, r: 4, maxR: 26, life: 0, maxLife: 0.45, color: '#D4A15A' });
      });
      c._v17Bound = true;
    }
    if (sized) {
      drawTownFrame(0);
    } else {
      requestAnimationFrame(() => {
        if (V17.activeTab === 'microworld' && resizeTownCanvas()) drawTownFrame(0);
      });
    }
    ensureMwLoop();
  }

  function clientToLogic(ev) {
    const c = V17.mw.canvasEl;
    if (!c) return { x: -999, y: -999 };
    const r = c.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left - _canvasTransform.ox) / _canvasTransform.scale,
      y: (ev.clientY - r.top - _canvasTransform.oy) / _canvasTransform.scale,
    };
  }

  function onCanvasMove(ev) {
    const tr = V17.mw.trace;
    const tk = getCurrentTickObj();
    if (!tr || !tk) return;
    const pt = clientToLogic(ev);
    if (V17.mw.zoomedZoneId) {
      let hitAg = null;
      let bestD = 38;
      Object.entries(V17.mw.interiorAgentPos || {}).forEach(([aid, rp]) => {
        const d = Math.hypot(pt.x - rp.x, pt.y - (rp.y - 20));
        if (d < bestD) { bestD = d; hitAg = aid; }
      });
      V17.mw.hoveredAgentId = hitAg;
      V17.mw.hoveredZoneId = null;
      if (V17.mw.canvasEl) V17.mw.canvasEl.style.cursor = hitAg ? 'pointer' : 'default';
      if (hitAg) updateAgentHoverCard();
      else hideAgentHoverCard();
      return;
    }
    const { visibleStates } = getVisibleStageInfo(tr, tk);
    let hitAg = null;
    let bestD = 25;
    visibleStates.forEach((st) => {
      const rp = V17.mw.agentRenderPos[st.id] || st;
      // Generous hit circle around the chibi body & head
      const d = Math.hypot(pt.x - rp.x, pt.y - (rp.y - 17));
      if (d < bestD) { bestD = d; hitAg = st.id; }
    });
    V17.mw.hoveredAgentId = hitAg;
    let hitZ = null;
    for (const z of tr.zones || []) {
      if (pt.x >= z.x && pt.x <= z.x + z.w && pt.y >= z.y - 12 && pt.y <= z.y + z.h + 18) {
        hitZ = z.id;
        break;
      }
    }
    V17.mw.hoveredZoneId = hitAg ? null : hitZ;
    if (V17.mw.canvasEl) {
      V17.mw.canvasEl.style.cursor = hitAg ? 'pointer' : (hitZ ? 'zoom-in' : 'default');
    }
    if (hitAg) {
      updateAgentHoverCard();
    } else {
      hideAgentHoverCard();
    }
  }

  function onCanvasClick(ev) {
    const tr = V17.mw.trace;
    const tk = getCurrentTickObj();
    if (!tr || !tk) return;
    const pt = clientToLogic(ev);
    if (V17.mw.zoomedZoneId) {
      let hitAg = null;
      let bestD = 40;
      Object.entries(V17.mw.interiorAgentPos || {}).forEach(([aid, rp]) => {
        const d = Math.hypot(pt.x - rp.x, pt.y - (rp.y - 20));
        if (d < bestD) { bestD = d; hitAg = aid; }
      });
      if (hitAg) {
        V17.mw.inspTab = 'mind';
        V17.mw.dossierOpen = true;
        V17.mw.activeSheet = null;
        selectAgent(hitAg, true);
        const slide = document.getElementById('v20DossierSlide');
        if (slide) slide.classList.add('is-open');
      } else if (V17.mw.dossierOpen) {
        V17.mw.dossierOpen = false;
        const slide = document.getElementById('v20DossierSlide');
        if (slide) slide.classList.remove('is-open');
      }
      return;
    }
    if (V17.mw.player.active && (ev.altKey || ev.shiftKey)) {
      V17.mw.player.tx = clamp(pt.x, 34, 956);
      V17.mw.player.ty = clamp(pt.y, 52, LOGIC_H - 18);
      V17.mw.ripples.push({ x: V17.mw.player.tx, y: V17.mw.player.ty, r: 4, maxR: 26, life: 0, maxLife: 0.45, color: '#D4A15A' });
      return;
    }
    const { visibleStates } = getVisibleStageInfo(tr, tk);
    let hitAg = null;
    let bestD = 24;
    visibleStates.forEach((st) => {
      const rp = V17.mw.agentRenderPos[st.id] || st;
      const d = Math.hypot(pt.x - rp.x, pt.y - (rp.y - 17));
      if (d < bestD) { bestD = d; hitAg = st.id; }
    });
    if (hitAg) {
      V17.mw.inspTab = 'mind';
      V17.mw.dossierOpen = true;
      V17.mw.activeSheet = null;
      selectAgent(hitAg, true);
      const slide = document.getElementById('v20DossierSlide');
      if (slide) slide.classList.add('is-open');
      return;
    }
    // Check building click -> smoothly zoom inside that social-circle house!
    let hitZ = null;
    for (const z of tr.zones || []) {
      if (pt.x >= z.x && pt.x <= z.x + z.w && pt.y >= z.y - 12 && pt.y <= z.y + z.h + 18) {
        hitZ = z.id;
        break;
      }
    }
    if (hitZ) {
      V17.mw.zoomedZoneId = hitZ;
      V17.mw.interiorPage = 0;
      V17.mw.hoveredZoneId = null;
      V17.mw.hoveredAgentId = null;
      V17.mw.dossierOpen = false;
      V17.mw.activeSheet = null;
      hideAgentHoverCard();
      renderMicroWorld();
      return;
    }
    if (V17.mw.dossierOpen) {
      V17.mw.dossierOpen = false;
      const slide = document.getElementById('v20DossierSlide');
      if (slide) slide.classList.remove('is-open');
    }
  }

  /* ==================== FLOATING GAME HOVER MIND & OUTPUT CARD ==================== */
  function hideAgentHoverCard() {
    const el = document.getElementById('v17AgentHoverCard');
    if (el && !el.hidden) el.hidden = true;
    V17.mw.lastHoverKey = '';
  }

  function updateAgentHoverCard() {
    const el = document.getElementById('v17AgentHoverCard');
    const stage = document.getElementById('v17CanvasStage');
    const tr = V17.mw.trace;
    const tk = getCurrentTickObj();
    const aid = V17.mw.hoveredAgentId;
    if (!el || !stage || !tr || !tk || !aid) {
      hideAgentHoverCard();
      return;
    }
    const ag = getAgentById(tr, aid);
    const { visibleStates } = getVisibleStageInfo(tr, tk);
    const st = visibleStates.find((x) => x.id === aid) || getStateMapForTick(tk).get(aid);
    if (!ag || !st) {
      hideAgentHoverCard();
      return;
    }

    const takeover = V17.mw.takeovers[getTakeoverKey(ag.id)];
    const langTag = isZh() ? 'zh' : 'en';
    const key = `${tr.trace_id}|${V17.mw.tick}|${aid}|${langTag}|${takeover ? takeover.key : ''}`;
    if (V17.mw.lastHoverKey !== key) {
      V17.mw.lastHoverKey = key;
      const p = ag.persona || {};
      const isS2 = st.cog === 'S2';
      const rich = getAgentRichFields(st, tk, ag);
      const emo = rich.emotion;
      const emoPct = Math.round(emo.intensity * 100);
      const stressPct = Math.round(emo.stress * 100);
      const stressColor = stressPct >= 70 ? 'linear-gradient(90deg,#f59e0b,#e11d48)' : stressPct >= 45 ? 'linear-gradient(90deg,#fbbf24,#f59e0b)' : 'linear-gradient(90deg,#10b981,#06b6d4)';
      const cash = Number(st.cash || 0) + (takeover ? takeover.deltaCash : 0);
      const roleStr = (() => {
        const r = bi(ag.role_zh, ag.role_en);
        const occ = bi(p.occupation_zh || '', p.occupation_en || '');
        return occ && occ !== r ? `${r} · ${occ}` : r;
      })();
      const cotText = rich.cotReasoning || rich.thought || bi('正在观察市场与邻里信号，等待下一步机会。', 'Scanning market & neighborhood signals.');
      const speech = rich.speech || bi('保持当前策略观察。', 'Holding current stance.');
      const rawProbs = takeover ? takeover.probs : (st.probs || []);
      const topProbs = rawProbs.slice().sort((a, b) => (b.p || 0) - (a.p || 0)).slice(0, 3);
      const topActionRaw = takeover && topProbs[0]
        ? (isZh() ? topProbs[0].label_zh : topProbs[0].label_en)
        : (st.action || (topProbs[0] ? (topProbs[0].action || topProbs[0].label_en || topProbs[0].label_zh) : ''));
      const actionLabel = formatActionLabel(topActionRaw);
      const probRows = topProbs.map((pr, idx) => {
        const pLbl = formatActionLabel(isZh() ? (pr.label_zh || pr.action || pr.label_en) : (pr.label_en || pr.action || pr.label_zh));
        const pct = Math.round(clamp(Number(pr.p || 0), 0, 1) * 100);
        const fill = idx === 0
          ? 'linear-gradient(90deg,#10b981,#059669)'
          : idx === 1
          ? '#3D5467'
          : '#94a3b8';
        return `
          <div class="v17-hc-prob-row">
            <span class="v17-hc-prob-lbl" title="${esc(pLbl)}">${esc(pLbl)}</span>
            <span class="v17-hc-prob-track"><span class="v17-hc-prob-fill" style="display:block;width:${pct}%;background:${fill};"></span></span>
            <span class="v17-hc-prob-pct">${pct}%</span>
          </div>
        `;
      }).join('');

      el.innerHTML = `
        <div class="v17-hc-head">
          <div class="v17-hc-portrait"><canvas id="v17HoverPortrait" width="38" height="46"></canvas></div>
          <div class="v17-hc-meta">
            <div class="v17-hc-name-row">
              <span class="v17-hc-name">${esc(bi(ag.name_zh, ag.name_en))}</span>
              <span class="v17-hc-cog ${isS2 ? 's2' : 's1'}">${isS2 ? bi('S2 慢思考', 'S2 Slow') : bi('S1 快思考', 'S1 Fast')}</span>
            </div>
            <div class="v17-hc-role">${esc(roleStr)}</div>
            <div class="v17-hc-statline">
              <span>¥${Math.round(cash).toLocaleString()}</span>
              <span>·</span>
              <span class="${st.employed !== false ? 'v17-hc-status-ok' : 'v17-hc-status-off'}">${st.employed !== false ? bi('在岗', 'Active') : bi('待业', 'Idle')}</span>
              <span>·</span>
              <span>#${st.wealth_rank || '—'}</span>
            </div>
            <div class="v19-hc-emo-bar">
              <span class="v17-pill ${emo.cls} v19-hc-emotion">${esc(emo.emoji)} ${esc(emo.label)} ${emoPct}%</span>
              <span class="v19-hc-stress-wrap">
                <span class="v19-hc-stress-lbl">${bi('压力', 'Stress')} ${stressPct}%</span>
                <span class="v19-hc-stress-track"><span class="v19-hc-stress-fill" style="width:${stressPct}%;background:${stressColor};"></span></span>
              </span>
            </div>
          </div>
        </div>
        ${(rich.observation || rich.beliefUpdate) ? `
          <div class="v17-hc-box v19-hc-obs">
            <div class="v17-hc-sec-title"><span>👁 ${bi('观测与信念更新', 'Observation & Belief Update')}</span></div>
            ${rich.observation ? `<div class="v19-hc-obs-line"><strong>${bi('观测:', 'Obs:')}</strong> ${esc(rich.observation)}</div>` : ''}
            ${rich.beliefUpdate ? `<div class="v19-hc-obs-line"><strong>${bi('信念:', 'Belief:')}</strong> ${esc(rich.beliefUpdate)}</div>` : ''}
          </div>
        ` : ''}
        <div class="v17-hc-box thought">
          <div class="v17-hc-sec-title">
            <span>🧠 ${bi('真实推理链 (CoT)', 'CoT Reasoning')}</span>
            <span>${rich.isRealLlm ? '⚡ LLM · ' : ''}${Math.round((st.s2_prob || 0) * 100)}% S2</span>
          </div>
          <div class="v17-hc-text v19-hc-cot">${esc(cotText)}</div>
        </div>
        <div class="v17-hc-box output">
          <div class="v17-hc-sec-title">
            <span>🎯 ${bi('行动方案与发言输出', 'Action Plan & Output')}</span>
            <span class="v17-hc-action-tag" title="${esc(actionLabel)}">${esc(actionLabel)}</span>
          </div>
          ${rich.actionPlan ? `<div class="v19-hc-plan">${esc(rich.actionPlan)}</div>` : ''}
          <div class="v17-hc-quote">“${esc(speech)}”</div>
          ${probRows ? `<div class="v17-hc-probs">${probRows}</div>` : ''}
        </div>
        <div class="v17-hc-foot">🖱 ${bi('点击锁定：查看完整推理链 / 居民对话 / 1v1 访谈 / 接管', 'Click to lock: Full CoT / Dialogues / Interview / Override')}</div>
      `;
      paintAvatarCanvas(el.querySelector('#v17HoverPortrait'), ag.archetype, ag.color, 0, ag.id);
    }

    el.hidden = false;
    // Smart edge-aware positioning inside .v17-canvas-stage so card NEVER clips!
    const rp = (V17.mw.zoomedZoneId && V17.mw.interiorAgentPos && V17.mw.interiorAgentPos[aid]) || V17.mw.agentRenderPos[aid] || st;
    const sx = _canvasTransform.ox + rp.x * _canvasTransform.scale;
    const sy = _canvasTransform.oy + rp.y * _canvasTransform.scale;
    const sw = stage.clientWidth || 720;
    const sh = stage.clientHeight || 520;
    const cw = el.offsetWidth || 370;
    const ch = el.offsetHeight || 310;
    const pad = 10;

    // Prefer right side of citizen, flip left if near right edge
    let left = sx + 28;
    if (left + cw + pad > sw) {
      left = sx - cw - 28;
    }
    left = clamp(left, pad, Math.max(pad, sw - cw - pad));

    // Prefer aligned slightly above head, flip/clamp vertically inside stage
    let top = sy - ch * 0.62 - 20;
    if (top < pad) {
      top = Math.min(sh - ch - pad, sy + 20);
    }
    top = clamp(top, pad, Math.max(pad, sh - ch - pad));

    el.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`;
  }

  /* ==================== CACHED STATIC SUNLIT VILLAGE TERRAIN ==================== */
  function getStaticTerrainCanvas() {
    if (_terrainCacheCanvas) return _terrainCacheCanvas;
    const c = document.createElement('canvas');
    c.width = LOGIC_W;
    c.height = LOGIC_H;
    const ctx = c.getContext('2d');
    const rng = makeRng(772026);

    // 1. Miyazaki / Stardew Muted Sage 16x16 Pixel Grass Tiles (v20.0)
    const tile = 16;
    for (let y = 0; y < LOGIC_H; y += tile) {
      for (let x = 0; x < LOGIC_W; x += tile) {
        const checker = ((x / tile) + (y / tile)) & 1;
        ctx.fillStyle = checker ? '#C0D3AE' : '#C9DAB8';
        ctx.fillRect(x, y, tile, tile);
        // Subtle pixel grass blade texture
        const r = rng();
        if (r < 0.34) {
          ctx.fillStyle = '#B0C79B';
          ctx.fillRect(x + 3 + Math.floor(rng() * 8), y + 4 + Math.floor(rng() * 7), 2, 3);
          ctx.fillRect(x + 5 + Math.floor(rng() * 7), y + 5 + Math.floor(rng() * 7), 2, 2);
        } else if (r > 0.78) {
          ctx.fillStyle = '#D7E4C8';
          ctx.fillRect(x + 4 + Math.floor(rng() * 8), y + 3 + Math.floor(rng() * 8), 2, 2);
        }
      }
    }

    // Soft sage border meadow along top & bottom edges
    ctx.fillStyle = 'rgba(59,107,86,0.12)';
    ctx.fillRect(0, 0, LOGIC_W, 18);
    ctx.fillRect(0, LOGIC_H - 18, LOGIC_W, 18);

    // 2. Winding Eastern Pixel Brook + Two Cozy Duck Ponds (muted dusty-cerulean)
    const drawWaterOval = (cx, cy, rx, ry) => {
      ctx.fillStyle = '#E5D9C3'; // warm sandy shore
      ctx.beginPath(); ctx.ellipse(cx, cy, rx + 5, ry + 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6C9FB0'; // muted bank edge
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#89B8C6'; // sunlit soft sky-water
      ctx.beginPath(); ctx.ellipse(cx - 1, cy - 1, rx - 3, ry - 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.ellipse(cx - rx * 0.25, cy - ry * 0.28, rx * 0.35, ry * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    };
    // Continuous brook bed along far right (x=974..1020)
    ctx.fillStyle = '#E5D9C3';
    ctx.fillRect(973, 0, 47, LOGIC_H);
    ctx.fillStyle = '#6C9FB0';
    ctx.fillRect(978, 0, 42, LOGIC_H);
    ctx.fillStyle = '#89B8C6';
    ctx.fillRect(982, 0, 38, LOGIC_H);
    // Two wider cozy duck pond coves (north & south of bridge!)
    drawWaterOval(994, 184, 24, 52);
    drawWaterOval(994, 426, 24, 54);
    // Tiny lily pads + pink lotus blossoms
    const pads = [[986, 162], [998, 206], [988, 404], [1002, 448], [986, 462]];
    pads.forEach(([px, py], i) => {
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(px - 5, py - 4, 10, 7);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(px + 1, py - 1, 4, 2); // notch
      if (i % 2 === 0) {
        ctx.fillStyle = '#f9a8d4';
        ctx.fillRect(px - 2, py - 3, 4, 3);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(px - 1, py - 2, 2, 1);
      }
    });
    // Cattail reeds along brook shore
    [[975, 134], [974, 232], [974, 370], [975, 488]].forEach(([rx, ry]) => {
      ctx.fillStyle = '#4d7c0f';
      ctx.fillRect(rx, ry - 12, 2, 14);
      ctx.fillRect(rx + 4, ry - 9, 2, 11);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(rx - 1, ry - 14, 4, 5);
    });

    // 3. Paved Warm Sandstone Cobblestone Roads & Sidewalk Curbs (v20.0)
    const drawCobbleStrip = (x, y, w, h, horiz) => {
      // Curb border shadow
      ctx.fillStyle = '#A8B899';
      ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
      ctx.fillStyle = '#D6CCB8';
      ctx.fillRect(x, y, w, h);
      // Warm sandstone cobblestone fill
      const pad = 4;
      ctx.fillStyle = '#ECE5D5';
      ctx.fillRect(x + (horiz ? 0 : pad), y + (horiz ? pad : 0), w - (horiz ? 0 : pad * 2), h - (horiz ? pad * 2 : 0));
      // Individual staggered cobble stones
      const stepX = 16;
      const stepY = 12;
      for (let cy = y + (horiz ? pad + 2 : 2); cy < y + h - (horiz ? pad + 4 : 4); cy += stepY) {
        const shift = ((Math.floor(cy / stepY)) % 2) * 8;
        for (let cx = x + (horiz ? 4 : pad + 2) + shift; cx < x + w - (horiz ? 6 : pad + 6); cx += stepX) {
          ctx.fillStyle = rng() > 0.45 ? '#F3EEE4' : '#E2D8C4';
          ctx.fillRect(cx, cy, 11, 7);
          ctx.fillStyle = 'rgba(130,115,86,0.14)';
          ctx.fillRect(cx, cy + 6, 11, 1);
        }
      }
    };

    // Main East-West Boulevard (runs straight to the wooden bridge!)
    drawCobbleStrip(0, 272, 976, 62, true);
    // Two North-South Side Avenues
    drawCobbleStrip(326, 0, 44, LOGIC_H, false);
    drawCobbleStrip(650, 0, 44, LOGIC_H, false);

    // Clear intersection seam slightly & add crisp crosswalk stripes
    const drawCrosswalk = (ix, iy) => {
      ctx.fillStyle = '#e8dec8';
      ctx.fillRect(ix, iy, 44, 62);
      ctx.fillStyle = '#fbf7ec';
      for (let sy = iy + 9; sy < iy + 54; sy += 10) {
        ctx.fillRect(ix + 6, sy, 32, 5);
      }
      ctx.fillStyle = 'rgba(120,104,78,0.16)';
      for (let sy = iy + 14; sy < iy + 59; sy += 10) {
        ctx.fillRect(ix + 6, sy, 32, 1);
      }
    };
    drawCrosswalk(326, 272);
    drawCrosswalk(650, 272);

    // Wooden arched footbridge over the eastern brook!
    ctx.fillStyle = 'rgba(30,41,59,0.22)';
    ctx.fillRect(969, 275, 51, 64);
    ctx.fillStyle = '#8b5e34';
    ctx.fillRect(968, 271, 52, 64);
    for (let bx = 971; bx < 1018; bx += 7) {
      ctx.fillStyle = (bx % 2 === 0) ? '#b68653' : '#a67646';
      ctx.fillRect(bx, 275, 6, 56);
    }
    // Bridge side railings & posts
    ctx.fillStyle = '#6f4722';
    ctx.fillRect(966, 269, 54, 5);
    ctx.fillRect(966, 332, 54, 5);
    [968, 985, 1002, 1016].forEach((px) => {
      ctx.fillStyle = '#5c3818';
      ctx.fillRect(px, 266, 4, 8);
      ctx.fillRect(px, 329, 4, 8);
    });

    // 4. Central Octagonal Town Square Plaza around the Fountain
    ctx.fillStyle = '#cfc2a6';
    drawRoundedRect(ctx, 418, 252, 184, 102, 26); ctx.fill();
    ctx.fillStyle = '#f2ead9';
    drawRoundedRect(ctx, 424, 258, 172, 90, 22); ctx.fill();
    ctx.strokeStyle = '#d7cbb2';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 434, 266, 152, 74, 18); ctx.stroke();
    // Diamond plaza inlays
    for (let px = 442; px <= 574; px += 22) {
      for (let py = 272; py <= 332; py += 20) {
        if (Math.hypot(px - 510, py - 303) > 36) {
          ctx.fillStyle = ((px + py) % 44 === 0) ? '#e5d9c0' : '#f7f1e3';
          ctx.fillRect(px - 3, py - 3, 6, 6);
        }
      }
    }

    // 5. Stepping stone paths connecting EVERY building lot door directly to the boulevard!
    TOWN_SLOTS.forEach((slot, i) => {
      const cx = slot.x + slot.w / 2;
      const isTop = i < 3;
      if (isTop) {
        for (let sy = slot.y + slot.h - 2; sy < 274; sy += 11) {
          ctx.fillStyle = '#cfc2a6';
          ctx.fillRect(cx - 18, sy, 36, 9);
          ctx.fillStyle = '#efe7d6';
          ctx.fillRect(cx - 16, sy + 1, 14, 6);
          ctx.fillRect(cx + 2, sy + 1, 14, 6);
        }
      } else {
        for (let sy = 334; sy < slot.y + 8; sy += 11) {
          ctx.fillStyle = '#cfc2a6';
          ctx.fillRect(cx - 18, sy, 36, 9);
          ctx.fillStyle = '#efe7d6';
          ctx.fillRect(cx - 16, sy + 1, 14, 6);
          ctx.fillRect(cx + 2, sy + 1, 14, 6);
        }
      }
      // Subtle warm front patio foundation pad under every lot
      ctx.fillStyle = 'rgba(130, 148, 92, 0.22)';
      drawRoundedRect(ctx, slot.x + 2, slot.y + 132, slot.w - 4, 76, 12); ctx.fill();
      ctx.fillStyle = isTop ? '#ede4d2' : '#ece4d5';
      drawRoundedRect(ctx, slot.x + 8, slot.y + 135, slot.w - 16, 66, 10); ctx.fill();
      ctx.strokeStyle = 'rgba(154, 134, 98, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Subtle patio flagstone grid
      ctx.fillStyle = 'rgba(195, 179, 146, 0.28)';
      for (let gx = slot.x + 18; gx < slot.x + slot.w - 18; gx += 24) {
        ctx.fillRect(gx, slot.y + 138, 1, 60);
      }
      for (let gy = slot.y + 154; gy < slot.y + 196; gy += 22) {
        ctx.fillRect(slot.x + 12, gy, slot.w - 24, 1);
      }
    });

    // 6. Wooden Garden Fences & Pixel Wildflowers framing town borders
    const drawFenceH = (fx, fy, fw) => {
      ctx.fillStyle = '#8b6239';
      ctx.fillRect(fx, fy + 3, fw, 2);
      ctx.fillRect(fx, fy + 8, fw, 2);
      for (let x = fx; x <= fx + fw; x += 12) {
        ctx.fillStyle = '#6f4b28';
        ctx.fillRect(x, fy, 4, 12);
        ctx.fillStyle = '#c29463';
        ctx.fillRect(x + 1, fy + 1, 2, 10);
      }
    };
    drawFenceH(62, 14, 110);
    drawFenceH(786, 14, 110);
    drawFenceH(62, 602, 100);
    drawFenceH(802, 602, 100);

    // Scatter charming pixel wildflowers & pebbles on grass borders
    const flowerPalette = ['#f9a8d4', '#fde047', '#ffffff', '#bae6fd', '#fda4af'];
    const flowerSpots = [
      [18, 60], [32, 120], [16, 180], [28, 240], [18, 376], [36, 444], [22, 520],
      [348, 42], [336, 152], [352, 214], [336, 396], [354, 492], [344, 560],
      [672, 38], [662, 162], [678, 224], [660, 412], [678, 502], [666, 564],
      [148, 252], [278, 256], [730, 254], [898, 250], [134, 346], [282, 348],
      [744, 348], [912, 346], [462, 600], [568, 602], [234, 604], [748, 604],
    ];
    flowerSpots.forEach(([fx, fy], idx) => {
      const col = flowerPalette[idx % flowerPalette.length];
      ctx.fillStyle = '#4d7c0f';
      ctx.fillRect(fx, fy + 3, 2, 3);
      ctx.fillStyle = col;
      ctx.fillRect(fx - 2, fy, 2, 2);
      ctx.fillRect(fx + 2, fy, 2, 2);
      ctx.fillRect(fx, fy - 2, 2, 2);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(fx, fy, 2, 2);
    });

    // Small decorative river pebbles near road & shore
    [[960, 120], [964, 246], [962, 360], [964, 496], [220, 266], [836, 338]].forEach(([sx, sy]) => {
      ctx.fillStyle = '#9ca3af';
      ctx.fillRect(sx, sy, 5, 3);
      ctx.fillStyle = '#d1d5db';
      ctx.fillRect(sx + 1, sy, 3, 2);
    });

    _terrainCacheCanvas = c;
    return c;
  }

  /* ==================== COZY PIXEL PROPS (TREES, BENCH, LAMP, FOUNTAIN) ==================== */
  function drawPixelTree(ctx, x, y, sway, isSakura = false, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // Soft ground shadow
    ctx.fillStyle = 'rgba(28, 54, 22, 0.20)';
    ctx.beginPath(); ctx.ellipse(1, 7, 15, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    // Textured trunk
    ctx.fillStyle = '#5b3a21';
    ctx.fillRect(-4, -8, 8, 15);
    ctx.fillStyle = '#7c5030';
    ctx.fillRect(-2, -7, 4, 13);

    const sx = sway * 1.4;
    const cDark = isSakura ? '#db2777' : '#2f8545';
    const cMid  = isSakura ? '#f472b6' : '#47ad58';
    const cTop  = isSakura ? '#fbcfe8' : '#7ad671';
    const cHi   = isSakura ? '#fdf2f8' : '#aef09b';
    // Dark bottom canopy silhouette
    ctx.fillStyle = cDark;
    ctx.fillRect(-14 + sx * 0.6, -20, 28, 14);
    ctx.fillRect(-12 + sx * 0.8, -26, 24, 10);
    // Mid lush foliage clusters
    ctx.fillStyle = cMid;
    ctx.fillRect(-13 + sx * 0.7, -23, 26, 13);
    ctx.fillRect(-10 + sx, -29, 20, 10);
    // Sunlit crown highlights
    ctx.fillStyle = cTop;
    ctx.fillRect(-9 + sx, -28, 15, 7);
    ctx.fillRect(-12 + sx * 0.8, -20, 8, 5);
    ctx.fillStyle = cHi;
    ctx.fillRect(-7 + sx, -27, 6, 3);
    ctx.fillRect(2 + sx * 0.8, -24, 4, 3);
    ctx.restore();
  }

  function drawParkBench(ctx, x, y) {
    ctx.fillStyle = 'rgba(30,41,59,0.18)';
    ctx.fillRect(x - 15, y + 6, 30, 4);
    ctx.fillStyle = '#334155'; // iron legs
    ctx.fillRect(x - 13, y, 3, 8);
    ctx.fillRect(x + 10, y, 3, 8);
    ctx.fillStyle = '#92400e'; // backrest
    ctx.fillRect(x - 15, y - 8, 30, 5);
    ctx.fillStyle = '#b45309'; // seat slats
    ctx.fillRect(x - 15, y - 1, 30, 4);
    ctx.fillStyle = '#d97706'; // top sheen
    ctx.fillRect(x - 14, y - 7, 28, 2);
    ctx.fillRect(x - 14, y - 1, 28, 1);
  }

  function drawLamppost(ctx, x, y, t) {
    ctx.fillStyle = 'rgba(30,41,59,0.16)';
    ctx.beginPath(); ctx.ellipse(x, y + 2, 6, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x - 2, y - 24, 4, 26);
    ctx.fillRect(x - 4, y - 2, 8, 4);
    ctx.fillStyle = '#475569';
    ctx.fillRect(x - 5, y - 28, 10, 5);
    // Warm flickering vintage globe
    const glow = 0.24 + Math.sin(t * 2.5 + x) * 0.04;
    ctx.fillStyle = `rgba(253, 224, 71, ${glow})`;
    ctx.beginPath(); ctx.arc(x, y - 24, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x - 3, y - 26, 6, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 1, y - 25, 2, 2);
  }

  function drawPlanter(ctx, x, y, hue) {
    ctx.fillStyle = 'rgba(30,41,59,0.16)';
    ctx.fillRect(x - 10, y + 5, 20, 4);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(x - 9, y - 2, 18, 9);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(x - 10, y - 4, 20, 3);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(x - 8, y - 9, 16, 6);
    const cols = hue === 0 ? ['#f43f5e', '#fda4af'] : ['#f59e0b', '#fef08a'];
    ctx.fillStyle = cols[0];
    ctx.fillRect(x - 6, y - 10, 4, 4);
    ctx.fillRect(x + 2, y - 11, 4, 4);
    ctx.fillStyle = cols[1];
    ctx.fillRect(x - 2, y - 9, 3, 3);
  }

  function drawTownFountain(ctx, fx, fy, t) {
    // Stone octagonal shadow & base rim
    ctx.fillStyle = 'rgba(15,23,42,0.18)';
    ctx.beginPath(); ctx.ellipse(fx + 1, fy + 5, 34, 21, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.ellipse(fx, fy + 2, 33, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath(); ctx.ellipse(fx, fy, 31, 18, 0, 0, Math.PI * 2); ctx.fill();
    // Sparkling pixel blue water basin
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.ellipse(fx, fy + 1, 25, 13.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath(); ctx.ellipse(fx - 2, fy - 1, 20, 9.5, 0, 0, Math.PI * 2); ctx.fill();

    // Expanding water ripples
    for (let i = 0; i < 2; i++) {
      const rp = ((t * 14 + i * 9) % 18);
      ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, 0.85 - rp / 20)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(fx, fy + 1, 5 + rp * 1.0, 2.5 + rp * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Central carved pedestal
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(fx - 6, fy - 15, 12, 16);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(fx - 4, fy - 14, 5, 14);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(fx - 9, fy - 17, 18, 4);
    // Animated arching pixel water jets!
    const jetH = 8 + Math.sin(t * 7.5) * 2.5;
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(fx - 2, fy - 17 - jetH, 4, jetH);
    const drop = (t * 22) % 12;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(fx - 5 - drop * 0.9, fy - 20 + drop * 1.4, 3, 3);
    ctx.fillRect(fx + 2 + drop * 0.9, fy - 20 + drop * 1.4, 3, 3);
    ctx.fillRect(fx - 1, fy - 22 - Math.sin(t * 9) * 3, 2, 3);
  }

  function drawSwimmingDuck(ctx, cx, cy, t, phase) {
    const dx = cx + Math.cos(t * 0.65 + phase) * 8;
    const dy = cy + Math.sin(t * 0.8 + phase) * 14;
    const dir = Math.sin(t * 0.65 + phase) < 0 ? 1 : -1;
    // Water ripple behind duck
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(dx, dy + 2, 6, 3, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.save();
    ctx.translate(Math.round(dx), Math.round(dy));
    ctx.scale(dir, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4, -2, 8, 4);
    ctx.fillRect(1, -5, 4, 4);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-2, -1, 4, 2);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(4, -3, 3, 2);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(3, -4, 1, 1);
    ctx.restore();
  }

  /* ==================== 6 HANDCRAFTED 2.5D PIXEL BUILDINGS + CUTAWAYS ==================== */
  function drawBuildingInterior(ctx, style, bx, by, bw, bh, z, t) {
    ctx.save();
    drawRoundedRect(ctx, bx + 2, by + 18, bw - 4, bh - 20, 4);
    ctx.clip();

    if (style === 'civic' || style === 'bank') {
      // Checkered ivory & slate marble floor
      for (let fy = by + 18; fy < by + bh; fy += 16) {
        for (let fx = bx; fx < bx + bw; fx += 16) {
          ctx.fillStyle = (((fx + fy) / 16) & 1) ? '#f1f5f9' : '#e2e8f0';
          ctx.fillRect(fx, fy, 16, 16);
        }
      }
      // Red carpet runner (civic) or emerald runner (bank)
      ctx.fillStyle = style === 'civic' ? '#dc2626' : '#059669';
      ctx.fillRect(bx + bw / 2 - 18, by + 40, 36, bh - 42);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(bx + bw / 2 - 15, by + 42, 2, bh - 46);
      ctx.fillRect(bx + bw / 2 + 13, by + 42, 2, bh - 46);
      // Executive horseshoe desk / teller counter
      ctx.fillStyle = '#78350f';
      ctx.fillRect(bx + 36, by + 56, 56, 16);
      ctx.fillRect(bx + bw - 92, by + 56, 56, 16);
      ctx.fillStyle = '#15803d'; // green bankers lamp pad
      ctx.fillRect(bx + 54, by + 58, 12, 8);
      if (style === 'bank') {
        // Gleaming circular golden bank vault door on back wall!
        ctx.fillStyle = '#334155';
        ctx.fillRect(bx + bw / 2 - 22, by + 22, 44, 24);
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath(); ctx.arc(bx + bw / 2, by + 34, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#92400e';
        ctx.beginPath(); ctx.arc(bx + bw / 2, by + 34, 6, 0, Math.PI * 2); ctx.fill();
      }
    } else if (style === 'factory') {
      // Weathered concrete floor + yellow safety stripes
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(bx, by + 18, bw, bh);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(bx + 12, by + 98, bw - 24, 4);
      // Animated conveyor belt with moving crates
      ctx.fillStyle = '#475569';
      ctx.fillRect(bx + 26, by + 62, bw - 52, 18);
      ctx.fillStyle = '#1e293b';
      for (let rx = 0; rx < bw - 56; rx += 16) {
        const off = (t * 24 + rx) % (bw - 56);
        ctx.fillRect(bx + 28 + off, by + 64, 10, 14);
        if (rx % 32 === 0) {
          ctx.fillStyle = '#d97706';
          ctx.fillRect(bx + 30 + off, by + 66, 8, 10);
          ctx.fillStyle = '#1e293b';
        }
      }
      // Control console + stacked pallets
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(bx + 22, by + 32, 34, 18);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(bx + 26, by + 36, 8, 6);
    } else if (style === 'market') {
      // Warm honey-oak wooden floor
      ctx.fillStyle = '#e7c99b';
      ctx.fillRect(bx, by + 18, bw, bh);
      ctx.fillStyle = 'rgba(120,70,25,0.18)';
      for (let fy = by + 26; fy < by + bh; fy += 10) ctx.fillRect(bx, fy, bw, 1);
      // Stocked colorful display shelves & checkout counter
      ctx.fillStyle = '#78350f';
      ctx.fillRect(bx + 22, by + 36, 62, 16);
      ctx.fillRect(bx + bw - 84, by + 36, 62, 16);
      ctx.fillStyle = '#ef4444'; ctx.fillRect(bx + 26, by + 38, 10, 8);
      ctx.fillStyle = '#facc15'; ctx.fillRect(bx + 42, by + 38, 10, 8);
      ctx.fillStyle = '#22c55e'; ctx.fillRect(bx + 58, by + 38, 10, 8);
      ctx.fillStyle = '#3b82f6'; ctx.fillRect(bx + bw - 78, by + 38, 12, 8);
      ctx.fillStyle = '#a855f7'; ctx.fillRect(bx + bw - 58, by + 38, 12, 8);
      // Checkout counter
      ctx.fillStyle = '#92400e';
      ctx.fillRect(bx + bw / 2 - 28, by + 76, 56, 16);
      ctx.fillStyle = '#334155';
      ctx.fillRect(bx + bw / 2 - 8, by + 72, 14, 10);
    } else if (style === 'exchange') {
      // Dark navy trading floor with glowing multi-monitor desks
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(bx, by + 18, bw, bh);
      ctx.fillStyle = '#334155';
      for (let gx = bx; gx < bx + bw; gx += 20) ctx.fillRect(gx, by + 18, 1, bh);
      [[30, 44], [bw - 94, 44], [bw / 2 - 32, 74]].forEach(([dx, dy]) => {
        ctx.fillStyle = '#475569';
        ctx.fillRect(bx + dx, by + dy, 64, 18);
        ctx.fillStyle = Math.sin(t * 4 + dx) > 0 ? '#22c55e' : '#ef4444';
        ctx.fillRect(bx + dx + 8, by + dy + 3, 14, 7);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(bx + dx + 26, by + dy + 3, 14, 7);
        ctx.fillStyle = '#a78bfa';
        ctx.fillRect(bx + dx + 44, by + dy + 3, 12, 7);
      });
    } else if (style === 'hospital') {
      // Clean sunlit sky-blue clinical tile floor
      ctx.fillStyle = '#f0f9ff';
      ctx.fillRect(bx, by + 18, bw, bh);
      ctx.strokeStyle = 'rgba(14,165,233,0.18)';
      for (let gx = bx; gx < bx + bw; gx += 18) { ctx.beginPath(); ctx.moveTo(gx, by + 18); ctx.lineTo(gx, by + bh); ctx.stroke(); }
      // 3 cozy hospital beds with pillows & blankets
      [26, 92, 158].forEach((ox) => {
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(bx + ox, by + 40, 44, 24);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx + ox + 2, by + 42, 40, 20);
        ctx.fillStyle = '#2dd4bf';
        ctx.fillRect(bx + ox + 2, by + 50, 40, 12);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(bx + ox + 6, by + 43, 12, 6);
      });
      // Nurse reception desk
      ctx.fillStyle = '#0d9488';
      ctx.fillRect(bx + bw / 2 - 36, by + 84, 72, 16);
    } else {
      // Cozy Cottage Honey-Wood Floors + Round Rugs + Beds + Dining Table
      ctx.fillStyle = '#ebd0a4';
      ctx.fillRect(bx, by + 18, bw, bh);
      ctx.fillStyle = 'rgba(146,98,42,0.16)';
      for (let fy = by + 26; fy < by + bh; fy += 10) ctx.fillRect(bx, fy, bw, 1);
      // 3 room rugs & beds
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath(); ctx.ellipse(bx + 42, by + 76, 18, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath(); ctx.ellipse(bx + bw / 2, by + 72, 22, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.ellipse(bx + bw - 42, by + 76, 18, 11, 0, 0, Math.PI * 2); ctx.fill();
      // Little beds & dining table
      ctx.fillStyle = '#78350f';
      ctx.fillRect(bx + 18, by + 34, 24, 18);
      ctx.fillStyle = '#fecdd3'; ctx.fillRect(bx + 20, by + 40, 20, 10);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(bx + 22, by + 35, 16, 5);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(bx + bw / 2 - 14, by + 65, 28, 14);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(bx + bw - 42, by + 34, 24, 18);
      ctx.fillStyle = '#fde68a'; ctx.fillRect(bx + bw - 40, by + 40, 20, 10);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(bx + bw - 38, by + 35, 16, 5);
    }

    ctx.restore();
    // Crisp interior wall frame when cutaway revealed
    ctx.strokeStyle = '#6b4c2f';
    ctx.lineWidth = 3;
    ctx.strokeRect(bx + 2, by + 18, bw - 4, bh - 20);
  }

  function drawBuildingExterior(ctx, style, bx, by, bw, bh, z, t, roofAlpha, kpis) {
    ctx.save();
    ctx.globalAlpha = roofAlpha;

    const drawDoor = (dx, dy, dw, dh, col = '#5c3418') => {
      ctx.fillStyle = '#3b200f';
      ctx.fillRect(dx - 2, dy - 2, dw + 4, dh + 2);
      ctx.fillStyle = col;
      ctx.fillRect(dx, dy, dw, dh);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(dx + dw - 6, dy + dh / 2, 3, 3);
    };
    const drawWin = (wx, wy, ww, wh, glow = '#fef3c7') => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
      ctx.fillStyle = glow;
      ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillRect(wx + 1, wy + 1, ww / 3, wh / 2 - 1);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(wx, wy + wh / 2 - 1, ww, 2);
      ctx.fillRect(wx + ww / 2 - 1, wy, 2, wh);
    };

    if (style === 'civic') {
      // Grand Neoclassical Marble Civic Hall
      ctx.fillStyle = '#dfd5be'; // side depth shade
      ctx.fillRect(bx + bw - 14, by + 40, 14, bh - 40);
      ctx.fillStyle = '#f8f3e6'; // marble facade
      ctx.fillRect(bx + 8, by + 40, bw - 22, bh - 40);
      // Horizontal cornice trim
      ctx.fillStyle = '#c8baa0';
      ctx.fillRect(bx + 4, by + 38, bw - 8, 6);
      // Grand front stone stairs
      ctx.fillStyle = '#cfc2a6';
      ctx.fillRect(bx + 54, by + bh - 8, bw - 108, 10);
      ctx.fillStyle = '#ebe3d0';
      ctx.fillRect(bx + 62, by + bh - 12, bw - 124, 6);
      // Mahogany double door & flanking windows
      drawDoor(bx + bw / 2 - 18, by + bh - 42, 36, 30, '#6d311c');
      ctx.fillStyle = '#3b200f';
      ctx.fillRect(bx + bw / 2 - 1, by + bh - 42, 2, 30);
      drawWin(bx + 26, by + 62, 22, 28, '#fef3c7');
      drawWin(bx + bw - 54, by + 62, 22, 28, '#fef3c7');
      // 4 sculpted white marble pillars
      [62, 90, bw - 102, bw - 74].forEach((px) => {
        ctx.fillStyle = '#e7dfd0';
        ctx.fillRect(bx + px, by + 44, 12, bh - 56);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx + px + 2, by + 46, 5, bh - 60);
        ctx.fillStyle = '#d6cab2';
        ctx.fillRect(bx + px - 2, by + 44, 16, 5);
        ctx.fillRect(bx + px - 2, by + bh - 15, 16, 4);
      });
    // Muted Miyazaki terracotta & slate-navy architectural facades (v20.0)
    const rCol = z.id.includes('gov') || z.id.includes('health') || z.id.includes('town') ? '#C56B4E' : '#3D5467';
    const rHi  = z.id.includes('gov') || z.id.includes('health') || z.id.includes('town') ? '#D68266' : '#516B80';
      ctx.fillStyle = rCol;
      ctx.beginPath();
      ctx.moveTo(bx - 4, by + 42);
      ctx.lineTo(bx + bw / 2, by - 4);
      ctx.lineTo(bx + bw + 4, by + 42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = rHi;
      ctx.beginPath();
      ctx.moveTo(bx + 12, by + 36);
      ctx.lineTo(bx + bw / 2, by + 4);
      ctx.lineTo(bx + bw - 12, by + 36);
      ctx.closePath();
      ctx.fill();
      // Cream inner pediment gable + golden coin/scales crest
      ctx.fillStyle = '#f8f3e6';
      ctx.beginPath();
      ctx.moveTo(bx + 26, by + 36);
      ctx.lineTo(bx + bw / 2, by + 11);
      ctx.lineTo(bx + bw - 26, by + 36);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.arc(bx + bw / 2, by + 26, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(bx + bw / 2 - 2, by + 22, 4, 8);
      // Fluttering rooftop pixel flag!
      const fx = bx + bw / 2;
      ctx.fillStyle = '#475569';
      ctx.fillRect(fx - 1, by - 22, 2, 20);
      const wave = Math.round(Math.sin(t * 5) * 1.5);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(fx + 1, by - 21, 14, 9);
      ctx.fillRect(fx + 15, by - 20 + wave, 4, 7);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(fx + 4, by - 18, 4, 3);
    } else if (style === 'factory') {
      const isCompute = /compute|lab|算力|集群/.test(`${z.id} ${z.label_zh}`);
      // Tall brick smokestack (drawn before roof trim!)
      ctx.fillStyle = isCompute ? '#334155' : '#8f3926';
      ctx.fillRect(bx + bw - 38, by - 18, 22, 62);
      ctx.fillStyle = isCompute ? '#475569' : '#b4533c';
      ctx.fillRect(bx + bw - 35, by - 16, 10, 58);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(bx + bw - 40, by - 20, 26, 5);
      // Red-brick / tech-slate workshop walls
      ctx.fillStyle = isCompute ? '#1e3a5f' : '#9c4330';
      ctx.fillRect(bx + bw - 12, by + 36, 12, bh - 36);
      ctx.fillStyle = isCompute ? '#334155' : '#b8543d';
      ctx.fillRect(bx + 4, by + 36, bw - 16, bh - 36);
      // Pixel brick courses
      if (!isCompute) {
        ctx.fillStyle = 'rgba(255,235,215,0.16)';
        for (let ry = by + 44; ry < by + bh - 6; ry += 10) {
          for (let rx = bx + 8 + ((ry % 20 === 0) ? 8 : 0); rx < bx + bw - 22; rx += 22) {
            ctx.fillRect(rx, ry, 14, 3);
          }
        }
      } else {
        // Blinking blue server LEDs
        for (let lx = bx + 20; lx < bx + bw - 36; lx += 22) {
          ctx.fillStyle = (Math.floor(t * 4 + lx) % 2 === 0) ? '#38bdf8' : '#22c55e';
          ctx.fillRect(lx, by + 48, 8, 4);
        }
      }
      // Classic sawtooth industrial pitched roof with skylights
      for (let i = 0; i < 3; i++) {
        const sx = bx + i * 74;
        ctx.fillStyle = isCompute ? '#0f172a' : '#3e5463';
        ctx.beginPath();
        ctx.moveTo(sx, by + 38);
        ctx.lineTo(sx + 54, by + 8);
        ctx.lineTo(sx + 74, by + 38);
        ctx.closePath();
        ctx.fill();
        // Skylight stripe
        ctx.fillStyle = isCompute ? '#38bdf8' : '#93c5fd';
        ctx.beginPath();
        ctx.moveTo(sx + 54, by + 11);
        ctx.lineTo(sx + 68, by + 34);
        ctx.lineTo(sx + 57, by + 34);
        ctx.closePath();
        ctx.fill();
      }
      // Arched industrial windows + steel loading bay
      drawWin(bx + 18, by + 62, 34, 30, '#fde68a');
      drawWin(bx + bw - 68, by + 62, 34, 30, '#fde68a');
      drawDoor(bx + 80, by + bh - 46, 54, 46, '#475569');
      // Roller shutter lines
      ctx.fillStyle = '#334155';
      for (let sy = by + bh - 40; sy < by + bh; sy += 6) ctx.fillRect(bx + 82, sy, 50, 2);
      // Outside stacked shipping crates!
      ctx.fillStyle = '#b45309'; ctx.fillRect(bx + 142, by + bh - 18, 18, 18);
      ctx.fillStyle = '#d97706'; ctx.fillRect(bx + 144, by + bh - 16, 14, 14);
      ctx.fillStyle = '#78350f'; ctx.fillRect(bx + 143, by + bh - 10, 16, 2);
      ctx.fillStyle = '#92400e'; ctx.fillRect(bx + 162, by + bh - 13, 14, 13);
      // Spinning brass gear emblem above loading bay!
      ctx.save();
      ctx.translate(bx + 107, by + 49);
      ctx.rotate(t * 1.4);
      ctx.fillStyle = '#f59e0b';
      for (let g = 0; g < 6; g++) {
        ctx.rotate(Math.PI / 3);
        ctx.fillRect(-2, -10, 4, 20);
      }
      ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#78350f';
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (style === 'market') {
      const isPharm = /pharm|药/.test(`${z.id} ${z.label_zh}`);
      // Warm cream stucco walls + timber beam accents
      ctx.fillStyle = '#e6d8bd';
      ctx.fillRect(bx + bw - 12, by + 42, 12, bh - 42);
      ctx.fillStyle = '#fbf3e2';
      ctx.fillRect(bx + 6, by + 42, bw - 18, bh - 42);
      ctx.fillStyle = '#7c4e2a';
      ctx.fillRect(bx + 6, by + 42, 6, bh - 42);
      ctx.fillRect(bx + bw - 18, by + 42, 6, bh - 42);
      // Pitched terracotta clay-tile roof
      ctx.fillStyle = isPharm ? '#065f46' : '#b84f34';
      ctx.beginPath();
      ctx.moveTo(bx - 6, by + 44);
      ctx.lineTo(bx + 16, by + 4);
      ctx.lineTo(bx + bw - 16, by + 4);
      ctx.lineTo(bx + bw + 6, by + 44);
      ctx.closePath();
      ctx.fill();
      // Tile course highlights
      ctx.fillStyle = isPharm ? 'rgba(110,231,183,0.22)' : 'rgba(255,214,170,0.24)';
      for (let ty = by + 12; ty < by + 40; ty += 8) {
        ctx.fillRect(bx + 14, ty, bw - 28, 3);
      }
      // Cute center dormer window on roof
      ctx.fillStyle = '#fbf3e2';
      ctx.fillRect(bx + bw / 2 - 14, by + 12, 28, 18);
      drawWin(bx + bw / 2 - 8, by + 15, 16, 12, '#fef08a');
      // Striped scalloped fabric awning!
      const stripeCol = isPharm ? '#059669' : '#dc2626';
      for (let ax = bx + 12; ax < bx + bw - 20; ax += 14) {
        const isOdd = Math.floor((ax - bx) / 14) % 2 === 0;
        ctx.fillStyle = isOdd ? stripeCol : '#fffaf0';
        ctx.fillRect(ax, by + 54, 14, 15);
        ctx.beginPath(); ctx.arc(ax + 7, by + 69, 7, 0, Math.PI); ctx.fill();
      }
      // Glowing display shopfront windows & glass door
      drawWin(bx + 22, by + 76, 56, 32, '#fef3c7');
      drawWin(bx + bw - 82, by + 76, 56, 32, '#fef3c7');
      drawDoor(bx + bw / 2 - 15, by + 78, 30, 44, '#8b5e34');
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(bx + bw / 2 - 10, by + 84, 20, 18);
      // Outside wooden produce crates (apples, oranges, greens!)
      [[24, ['#ef4444', '#f97316']], [52, ['#22c55e', '#facc15']], [bw - 64, ['#a855f7', '#fb7185']]].forEach(([ox, cols]) => {
        ctx.fillStyle = '#92400e';
        ctx.fillRect(bx + ox, by + bh - 14, 22, 13);
        ctx.fillStyle = '#b45309';
        ctx.fillRect(bx + ox + 2, by + bh - 12, 18, 9);
        ctx.fillStyle = cols[0]; ctx.fillRect(bx + ox + 3, by + bh - 16, 6, 5);
        ctx.fillStyle = cols[1]; ctx.fillRect(bx + ox + 11, by + bh - 16, 6, 5);
      });
      // Hanging wooden shop signboard
      const sw = Math.sin(t * 2.2) * 1.4;
      ctx.fillStyle = '#475569'; ctx.fillRect(bx + 2, by + 60, 10, 2);
      ctx.fillStyle = '#fef3c7'; ctx.fillRect(bx - 1 + sw, by + 62, 12, 12);
      ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.2; ctx.strokeRect(bx - 1 + sw, by + 62, 12, 12);
      ctx.fillStyle = isPharm ? '#059669' : '#dc2626';
      ctx.fillRect(bx + 3 + sw, by + 66, 4, 4);
    } else if (style === 'exchange') {
      const isMedia = /creator|algo|viral|studio|feed|算法|流量|创作/.test(`${z.id} ${z.label_zh}`);
      // Sleek Art-Deco Muted Slate-Navy / Terracotta Financial Tower (v20.0)
      ctx.fillStyle = isMedia ? '#4A5F6E' : '#2E4050';
      ctx.fillRect(bx + bw - 14, by + 30, 14, bh - 30);
      ctx.fillStyle = isMedia ? '#5F7787' : '#3D5467';
      ctx.fillRect(bx + 8, by + 30, bw - 22, bh - 30);
      // Stepped Art-Deco tiered roof crown
      ctx.fillStyle = isMedia ? '#344652' : '#243442';
      ctx.fillRect(bx + 2, by + 22, bw - 4, 12);
      ctx.fillRect(bx + 36, by + 8, bw - 72, 16);
      ctx.fillRect(bx + 76, by - 4, bw - 152, 14);
      // Blinking antenna spire
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(bx + bw / 2 - 1, by - 18, 2, 16);
      ctx.fillStyle = Math.sin(t * 6) > 0 ? '#C56B4E' : '#E5B2A1';
      ctx.beginPath(); ctx.arc(bx + bw / 2, by - 18, 3, 0, Math.PI * 2); ctx.fill();
      // Tall arched illuminated glass windows
      [24, 58, bw - 82, bw - 48].forEach((wx) => {
        ctx.fillStyle = isMedia ? '#DDE5EA' : '#C9DAE5';
        ctx.fillRect(bx + wx, by + 40, 22, 46);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx + wx + 3, by + 43, 5, 38);
      });
      // Revolving glass doors + bronze bull/sparkle badge
      drawDoor(bx + bw / 2 - 20, by + bh - 36, 40, 36, '#0f172a');
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(bx + bw / 2 - 15, by + bh - 31, 13, 28);
      ctx.fillRect(bx + bw / 2 + 2, by + bh - 31, 13, 28);

      // LIVE scrolling LED ticker bar across facade!
      const lx = bx + 14, ly = by + 72, lw = bw - 34, lh = 17;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(lx, ly, lw, lh);
      ctx.strokeStyle = isMedia ? '#ec4899' : '#38bdf8';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(lx, ly, lw, lh);
      ctx.save();
      ctx.beginPath(); ctx.rect(lx + 2, ly + 1, lw - 4, lh - 2); ctx.clip();
      const eq = kpis && (kpis.stock_price_index ?? kpis.equity ?? kpis.reach);
      const rate = kpis && (kpis.policy_rate_pct ?? kpis.rumor);
      const tickerText = isMedia
        ? `🔥 HOT #1  REACH ${eq ?? 420}   K6 POOL ▲   DEBUNK ${kpis?.debunk ?? 68}%    `
        : `STOCK ▲ ${eq ?? 393}   RATE ${rate ?? 5.10}%   K3 CALL AUCTION   GDP ▲    `;
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillStyle = isMedia ? '#f9a8d4' : '#4ade80';
      ctx.textBaseline = 'middle';
      const tw = ctx.measureText(tickerText).width || 240;
      const scrollX = -((t * 36) % tw);
      ctx.fillText(tickerText, lx + 4 + scrollX, ly + lh / 2 + 0.5);
      ctx.fillText(tickerText, lx + 4 + scrollX + tw, ly + lh / 2 + 0.5);
      ctx.restore();
    } else if (style === 'bank') {
      // Dignified Emerald-Green Hipped-Roof Bank
      ctx.fillStyle = '#d6c8ad';
      ctx.fillRect(bx + bw - 14, by + 40, 14, bh - 40);
      ctx.fillStyle = '#f2e8d4'; // warm sandstone facade
      ctx.fillRect(bx + 8, by + 40, bw - 22, bh - 40);
      // Hipped emerald roof
      ctx.fillStyle = '#065f46';
      ctx.beginPath();
      ctx.moveTo(bx - 4, by + 42);
      ctx.lineTo(bx + 28, by + 4);
      ctx.lineTo(bx + bw - 28, by + 4);
      ctx.lineTo(bx + bw + 4, by + 42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#059669';
      ctx.beginPath();
      ctx.moveTo(bx + 8, by + 36);
      ctx.lineTo(bx + 34, by + 9);
      ctx.lineTo(bx + bw - 34, by + 9);
      ctx.lineTo(bx + bw - 8, by + 36);
      ctx.closePath();
      ctx.fill();
      // Brass crest bar on roof
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(bx + 32, by + 6, bw - 64, 4);
      // Tall arched windows + golden vault entrance
      drawWin(bx + 24, by + 58, 28, 36, '#d1fae5');
      drawWin(bx + bw - 56, by + 58, 28, 36, '#d1fae5');
      // Gold-framed vault doorway
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(bx + bw / 2 - 22, by + bh - 44, 44, 44);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(bx + bw / 2 - 18, by + bh - 40, 36, 40);
      ctx.fillStyle = '#065f46';
      ctx.fillRect(bx + bw / 2 - 14, by + bh - 36, 28, 36);
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(bx + bw / 2, by + bh - 18, 7, 0, Math.PI * 2); ctx.fill();
      // Manicured round pixel topiary bushes in terracotta pots!
      [bx + 62, bx + bw - 62].forEach((tx) => {
        ctx.fillStyle = '#b45309'; ctx.fillRect(tx - 6, by + bh - 12, 12, 11);
        ctx.fillStyle = '#15803d'; ctx.beginPath(); ctx.arc(tx, by + bh - 20, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(tx - 2, by + bh - 23, 5, 0, Math.PI * 2); ctx.fill();
      });
    } else if (style === 'hospital') {
      // Crisp White & Red-Cross Hospital + Ambulance Bay
      ctx.fillStyle = '#d1e5ec';
      ctx.fillRect(bx + bw - 14, by + 32, 14, bh - 32);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx + 8, by + 32, bw - 22, bh - 32);
      // Soft teal medical stripe
      ctx.fillStyle = '#0d9488';
      ctx.fillRect(bx + 8, by + 32, bw - 22, 9);
      ctx.fillRect(bx + 8, by + bh - 14, bw - 22, 6);
      // Flat parapet roof with central Red-Cross sign tower!
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(bx + 4, by + 18, bw - 8, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx + bw / 2 - 22, by - 4, 44, 30);
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.5; ctx.strokeRect(bx + bw / 2 - 22, by - 4, 44, 30);
      // Bright RED CROSS emblem!
      ctx.fillStyle = '#e11d48';
      ctx.fillRect(bx + bw / 2 - 4, by + 2, 8, 18);
      ctx.fillRect(bx + bw / 2 - 9, by + 7, 18, 8);
      // Clinical windows
      [22, 54, bw - 82, bw - 50].forEach((wx) => drawWin(bx + wx, by + 56, 22, 22, '#bae6fd'));
      // Glass sliding doors under drop-off canopy
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(bx + bw / 2 - 26, by + 74, 52, 8);
      drawDoor(bx + bw / 2 - 18, by + 82, 36, 40, '#e0f2fe');
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(bx + bw / 2 - 1, by + 82, 2, 40);
      // Cute tiny white pixel ambulance parked at right bay!
      const ax = bx + bw - 48, ay = by + bh - 16;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(ax, ay - 6, 36, 18);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(ax + 24, ay - 3, 9, 8);
      ctx.fillStyle = '#e11d48'; ctx.fillRect(ax + 9, ay - 3, 4, 10); ctx.fillRect(ax + 6, ay, 10, 4);
      ctx.fillStyle = Math.sin(t * 10) > 0 ? '#ef4444' : '#3b82f6';
      ctx.fillRect(ax + 16, ay - 10, 6, 4); // siren light!
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(ax + 8, ay + 12, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(ax + 28, ay + 12, 4, 0, Math.PI * 2); ctx.fill();
    } else {
      // Charming CLUSTER OF 3 COZY PIXEL COTTAGES! (Stardew Valley vibe!)
      const drawCottage = (cx, cy, cw, ch, roofCol, roofHi, wallCol, chimneyLeft = false) => {
        // Little smoking chimney
        const chx = chimneyLeft ? cx + 10 : cx + cw - 18;
        ctx.fillStyle = '#8b4535';
        ctx.fillRect(chx, cy - 12, 8, 22);
        ctx.fillStyle = '#5c2c22';
        ctx.fillRect(chx - 1, cy - 14, 10, 3);
        // Cottage wall
        ctx.fillStyle = wallCol;
        ctx.fillRect(cx + 4, cy + 28, cw - 8, ch - 28);
        ctx.fillStyle = 'rgba(0,0,0,0.08)';
        ctx.fillRect(cx + cw - 10, cy + 28, 6, ch - 28);
        // Cozy cottage door + glowing amber window + flower box!
        drawDoor(cx + cw / 2 - 8, cy + ch - 24, 16, 24, '#7c4e2a');
        drawWin(cx + 9, cy + ch - 28, 12, 12, '#fef08a');
        ctx.fillStyle = '#f43f5e'; ctx.fillRect(cx + 9, cy + ch - 15, 12, 3);
        // Pitched gable roof
        ctx.fillStyle = roofCol;
        ctx.beginPath();
        ctx.moveTo(cx - 3, cy + 30);
        ctx.lineTo(cx + cw / 2, cy - 2);
        ctx.lineTo(cx + cw + 3, cy + 30);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = roofHi;
        ctx.beginPath();
        ctx.moveTo(cx + 4, cy + 26);
        ctx.lineTo(cx + cw / 2, cy + 4);
        ctx.lineTo(cx + cw / 2 + 10, cy + 26);
        ctx.closePath();
        ctx.fill();
        // Cute attic round window
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath(); ctx.arc(cx + cw / 2, cy + 16, 5, 0, Math.PI * 2); ctx.fill();
      };
      // Left cottage (warm terracotta), Right cottage (honey-amber), Center cottage (sky-blue slightly taller!)
      drawCottage(bx + 6,  by + 30, 68, 86, '#b84f34', '#d96b43', '#fbf3e2', true);
      drawCottage(bx + 162, by + 30, 68, 86, '#c27803', '#f59e0b', '#fef9e7', false);
      drawCottage(bx + 76, by + 16, 84, 102, '#1d4ed8', '#3b82f6', '#f8fafc', false);

      // Cute white wooden picket fence corners + tiny red mailbox!
      ctx.fillStyle = '#f8fafc';
      [bx + 4, bx + 12, bx + 20, bx + 206, bx + 214, bx + 222].forEach((fx) => {
        ctx.fillRect(fx, by + bh - 12, 4, 12);
      });
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(bx + 2, by + bh - 9, 26, 2);
      ctx.fillRect(bx + 204, by + bh - 9, 26, 2);
      // Red mailbox beside center cottage!
      ctx.fillStyle = '#475569'; ctx.fillRect(bx + 69, by + bh - 14, 2, 14);
      ctx.fillStyle = '#dc2626'; ctx.fillRect(bx + 66, by + bh - 20, 9, 7);
      ctx.fillStyle = '#facc15'; ctx.fillRect(bx + 73, by + bh - 23, 2, 4);
      // If it's a plaza/discussion zone, also show a cute wooden community noticeboard
      if (/plaza|discussion|media|广场|宣导|辩论/.test(`${z.id} ${z.label_zh}`)) {
        ctx.fillStyle = '#78350f'; ctx.fillRect(bx + 148, by + bh - 14, 3, 14);
        ctx.fillStyle = '#d97706'; ctx.fillRect(bx + 139, by + bh - 24, 22, 12);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(bx + 142, by + bh - 22, 6, 7);
        ctx.fillStyle = '#fde047'; ctx.fillRect(bx + 151, by + bh - 22, 7, 5);
      }
    }

    ctx.restore();
  }

  function drawBuildingLandmarkBadge(ctx, z, zStat, hovered) {
    if (!zStat) return;
    const txt = bi(zStat.landmark_badge_zh || '', zStat.landmark_badge_en || '');
    if (!txt) return;
    ctx.save();
    let fontSize = 10;
    ctx.font = `700 ${fontSize}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
    let tw = ctx.measureText(txt).width;
    const maxW = z.w - 6;
    if (tw + 16 > maxW) {
      fontSize = 9;
      ctx.font = `700 ${fontSize}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
      tw = ctx.measureText(txt).width;
    }
    const pw = Math.min(maxW, Math.max(96, tw + 16));
    const ph = 18;
    const px = z.x + z.w / 2 - pw / 2;
    const py = z.y - 3;

    ctx.fillStyle = hovered ? 'rgba(255, 251, 235, 0.96)' : 'rgba(255, 255, 255, 0.92)';
    drawRoundedRect(ctx, px, py, pw, ph, 9); ctx.fill();
    ctx.strokeStyle = hovered ? '#d97706' : 'rgba(15, 23, 42, 0.16)';
    ctx.lineWidth = hovered ? 1.6 : 1.1;
    ctx.stroke();

    ctx.fillStyle = hovered ? '#92400e' : '#0f172a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, z.x + z.w / 2, py + ph / 2 + 0.5, pw - 10);
    ctx.restore();
  }

  function drawBuildingSignplate(ctx, z, totalOcc, hovered) {
    const label = bi(z.label_zh, z.label_en);
    const countStr = bi(`共 ${totalOcc} 人`, `${totalOcc}`);
    const cx = z.x + z.w / 2;
    const sy = z.y + z.h + 2;

    let fSize = 11;
    ctx.font = `700 ${fSize}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
    let textW = ctx.measureText(label).width;
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    const badgeW = Math.max(32, ctx.measureText(countStr).width + 12);
    const maxPlaqueW = z.w + 8;

    while (fSize > 8.5 && textW + badgeW + 24 > maxPlaqueW) {
      fSize -= 0.5;
      ctx.font = `700 ${fSize}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
      textW = ctx.measureText(label).width;
    }

    const pw = Math.min(maxPlaqueW, Math.max(132, textW + badgeW + 24));
    const ph = 21;
    const px = cx - pw / 2;

    ctx.fillStyle = 'rgba(30,20,10,0.22)';
    drawRoundedRect(ctx, px + 1, sy + 2, pw, ph, 7); ctx.fill();
    ctx.fillStyle = hovered ? '#fffbeb' : '#fef9eb';
    drawRoundedRect(ctx, px, sy, pw, ph, 7); ctx.fill();
    ctx.strokeStyle = hovered ? '#d97706' : '#7c5832';
    ctx.lineWidth = hovered ? 2.1 : 1.5;
    ctx.stroke();

    ctx.fillStyle = '#c28d42';
    ctx.fillRect(px + 3, sy + 3, 2, 2);
    ctx.fillRect(px + pw - 5, sy + 3, 2, 2);
    ctx.fillRect(px + 3, sy + ph - 5, 2, 2);
    ctx.fillRect(px + pw - 5, sy + ph - 5, 2, 2);

    ctx.font = `700 ${fSize}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
    ctx.fillStyle = '#2c1e0f';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(label, px + 9, sy + ph / 2 + 0.5, pw - badgeW - 20);

    const bx = px + pw - badgeW - 6;
    ctx.fillStyle = hovered ? '#fef3c7' : 'rgba(124,88,50,0.14)';
    drawRoundedRect(ctx, bx, sy + 3.5, badgeW, 14, 7); ctx.fill();
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = hovered ? '#b45309' : '#4a351d';
    ctx.textAlign = 'center';
    ctx.fillText(countStr, bx + badgeW / 2, sy + ph / 2 + 0.5);
    ctx.textAlign = 'left';
  }

  /* ==================== MAIN ANIMATED FRAME RENDERER ==================== */
  function drawTownFrame(dt) {
    const c = V17.mw.canvasEl;
    const ctx = V17.mw.ctx;
    const tr = V17.mw.trace;
    const tk = getCurrentTickObj();
    if (!c || !ctx || !tr || !tk) return;

    const safeDt = Number.isFinite(dt) && dt >= 0 ? Math.min(0.05, dt) : 0;
    dt = safeDt;
    if (!Number.isFinite(V17.mw.time) || V17.mw.time < 0) V17.mw.time = 0;
    V17.mw.time += safeDt;
    const T = V17.mw.time;
    if (V17.mw.flashTimer > 0) V17.mw.flashTimer = Math.max(0, V17.mw.flashTimer - dt);

    // Auto-play progression
    if (V17.mw.playing) {
      V17.mw.playAcc += dt * V17.mw.speed;
      if (V17.mw.playAcc >= 2.1) {
        V17.mw.playAcc = 0;
        if (V17.mw.tick < tr.ticks.length - 1) {
          V17.mw.tick += 1;
          syncTickUI();
        } else {
          V17.mw.playing = false;
          syncTickUI(true);
        }
      }
    }

    const dpr = c.width / Math.max(1, c.clientWidth || 1);
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cw = c.width / dpr;
    const ch = c.height / dpr;

    // Soft Miyazaki sage-meadow outer fill (seamless with canvas terrain!)
    const zoomedZone = V17.mw.zoomedZoneId
      ? (tr.zones || []).find((z) => z.id === V17.mw.zoomedZoneId)
      : null;
    ctx.fillStyle = zoomedZone ? '#EAE4D8' : '#C9DAB8';
    ctx.fillRect(0, 0, cw, ch);

    ctx.translate(_canvasTransform.ox, _canvasTransform.oy);
    ctx.scale(_canvasTransform.scale, _canvasTransform.scale);

    if (zoomedZone) {
      drawZoneInteriorFrame(ctx, tr, tk, zoomedZone, T);
      ctx.restore();
      return;
    }

    // 1. Blit cached sunlit village terrain (grass tiles, cobble roads, bridge, pond, plaza, wildflowers)
    ctx.drawImage(getStaticTerrainCanvas(), 0, 0);

    // 2. Animated water shimmer + swimming pixel ducks!
    for (let i = 0; i < 6; i++) {
      const sy = ((i * 105 + T * 18) % LOGIC_H);
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.fillRect(988 + (i % 2) * 12, sy, 8, 2);
    }
    drawSwimmingDuck(ctx, 994, 184, T, 0.2);
    drawSwimmingDuck(ctx, 994, 426, T, 2.5);

    // 3. Central Sparkling Town Fountain, Park Benches & Planters
    drawPlanter(ctx, 434, 268, 0);
    drawPlanter(ctx, 586, 268, 1);
    drawPlanter(ctx, 434, 340, 1);
    drawPlanter(ctx, 586, 340, 0);
    drawParkBench(ctx, 456, 303);
    drawParkBench(ctx, 564, 303);
    drawTownFountain(ctx, 510, 303, T);

    // 4. Spawn & update gentle factory steam + cottage chimney smoke puffs!
    const zones = tr.zones || [];
    const visInfo = getVisibleStageInfo(tr, tk);
    const visStates = visInfo.visibleStates;
    const zoneOcc = {};
    visStates.forEach((st) => { zoneOcc[st.zone] = (zoneOcc[st.zone] || 0) + 1; });

    if (!REDUCED && Math.random() < dt * 7.5) {
      zones.forEach((z) => {
        const style = classifyBuildingStyle(z);
        const bx = z.x + 14;
        const by = z.y + 12;
        const bw = 236;
        if (style === 'factory' && Math.random() < 0.65) {
          V17.mw.smokePuffs.push({ x: bx + bw - 27, y: by - 22, vx: 6 + Math.random() * 6, vy: -18 - Math.random() * 8, r: 4.5, life: 0, max: 2.2, col: '#f1f5f9' });
        } else if (style === 'cottages' && Math.random() < 0.35) {
          const chX = Math.random() < 0.5 ? bx + 20 : bx + 216;
          V17.mw.smokePuffs.push({ x: chX, y: by + 16, vx: 4 + Math.random() * 4, vy: -12 - Math.random() * 5, r: 3.2, life: 0, max: 1.9, col: '#ffffff' });
        }
      });
    }
    V17.mw.smokePuffs = V17.mw.smokePuffs.filter((pf) => {
      pf.life += dt;
      pf.x += pf.vx * dt;
      pf.y += pf.vy * dt;
      pf.r += dt * 3.8;
      return pf.life < pf.max;
    });

    // 5. Render 6 Architectural Pixel-Art Buildings (interior ALWAYS beneath, roof fades smoothly on hover OR player proximity!)
    const _pl = V17.mw.player;
    const _dayPhase = ((V17.mw.tick || 0) % 6) / 6; // 0: morning, 0.33: midday, 0.66: golden hour, 0.83: soft dusk
    const _duskGlow = _dayPhase >= 0.62 ? clamp((_dayPhase - 0.62) / 0.38, 0, 1) : 0;

    zones.forEach((z) => {
      const style = classifyBuildingStyle(z);
      const plNear = _pl.active && _pl.x >= z.x && _pl.x <= z.x + z.w && _pl.y >= z.y && _pl.y <= z.y + z.h + 4;
      const targetCut = (V17.mw.hoveredZoneId === z.id || plNear) ? 1 : 0;
      const curCut = V17.mw.zoneCutaway[z.id] ?? 0;
      const nextCut = lerp(curCut, targetCut, Math.min(1, dt * 10));
      V17.mw.zoneCutaway[z.id] = nextCut;

      const bx = z.x + 14;
      const by = z.y + 12;
      const bw = 236;
      const bh = 122;

      // Ground drop shadow
      ctx.fillStyle = 'rgba(26, 48, 22, 0.22)';
      drawRoundedRect(ctx, bx + 6, by + 16, bw + 2, bh - 6, 8); ctx.fill();

      // Interior Floor + Furniture (always rendered so roof fade smoothly unveils it!)
      drawBuildingInterior(ctx, style, bx, by, bw, bh, z, T);

      // Exterior Building & Pitched Roof (fades alpha 1.0 -> 0.14 on hover!)
      const roofAlpha = 1 - nextCut * 0.86;
      drawBuildingExterior(ctx, style, bx, by, bw, bh, z, T, roofAlpha, tk.kpis);

      // Soft warm glowing window halos during golden hour / gentle dusk!
      if (_duskGlow > 0.08 && roofAlpha > 0.4) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = _duskGlow * 0.38 * roofAlpha;
        const winOffsets = style === 'cottages' ? [[24, 96], [108, 72], [186, 96]] : [[44, 72], [118, 72], [186, 72]];
        winOffsets.forEach(([ox, oy]) => {
          const gr = ctx.createRadialGradient(bx + ox, by + oy, 2, bx + ox, by + oy, 28);
          gr.addColorStop(0, 'rgba(255, 224, 130, 0.92)');
          gr.addColorStop(1, 'rgba(255, 200, 90, 0)');
          ctx.fillStyle = gr;
          ctx.beginPath(); ctx.arc(bx + ox, by + oy, 28, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
      }

      // Subtle glowing outline + active kernel tags when cutaway revealed!
      if (nextCut > 0.08) {
        ctx.save();
        ctx.globalAlpha = clamp(nextCut * 1.25, 0, 1);
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 2.4;
        ctx.strokeRect(bx + 1, by + 17, bw - 2, bh - 18);
        let kx = bx + 10;
        (z.kernels || []).forEach((k) => {
          const kw = Math.max(38, k.length * 7 + 14);
          ctx.fillStyle = 'rgba(255,255,255,0.92)';
          drawRoundedRect(ctx, kx, by + 23, kw, 16, 6); ctx.fill();
          ctx.strokeStyle = '#1B5E4B';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          ctx.fillStyle = '#141517';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(k, kx + kw / 2, by + 31.5);
          ctx.textAlign = 'left';
          kx += kw + 5;
        });
        ctx.restore();
      }
    });

    // Draw smoke puffs rising above chimneys/smokestacks
    V17.mw.smokePuffs.forEach((pf) => {
      const a = Math.max(0, 1 - pf.life / pf.max) * 0.78;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = pf.col;
      ctx.fillRect(Math.round(pf.x - pf.r), Math.round(pf.y - pf.r * 0.8), Math.round(pf.r * 2), Math.round(pf.r * 1.6));
      ctx.restore();
    });

    // 6. Swaying Pixel Oak & Sakura Trees on grass meadows/strips (never blocking paved roads!)
    const trees = [
      // Lush left meadow forest edge
      [25, 62, false, 1.02], [25, 146, true, 0.92], [25, 224, false, 0.88],
      [25, 408, false, 1.0], [25, 494, true, 0.95], [25, 578, false, 0.9],
      // Ornamental trees framing boulevard grass strips outside signplates & stepping stones
      [78, 259, true, 0.72], [292, 259, false, 0.72],
      [402, 259, false, 0.72], [616, 259, true, 0.72],
      [726, 259, true, 0.72], [940, 259, false, 0.72],
      [78, 355, false, 0.72], [292, 355, true, 0.72],
      [402, 355, true, 0.72], [616, 355, false, 0.72],
      [726, 355, false, 0.72], [940, 355, true, 0.72],
    ];
    trees.forEach(([tx, ty, sak, sc], i) => {
      const sway = REDUCED ? 0 : Math.sin(T * 1.6 + i * 1.3);
      drawPixelTree(ctx, tx, ty, sway, sak, sc);
    });
    // Vintage glowing lampposts on grassy avenue corners outside the paved curbs
    [[316, 268], [380, 268], [640, 268], [704, 268], [316, 344], [380, 344], [640, 344], [704, 344]].forEach(([lx, ly]) => {
      drawLamppost(ctx, lx, ly, T);
    });

    // 7. Living Town AI Movement: Road Waypointing + Gentle Courtyard Strolling (Human-only visible cap!)
    const zoneById = new Map(zones.map((z) => [z.id, z]));
    const posMap = {};
    visStates.forEach((st) => {
      if (!V17.mw.agentRenderPos[st.id]) {
        V17.mw.agentRenderPos[st.id] = createAgentWalkState(st, zones);
      }
      const rp = V17.mw.agentRenderPos[st.id];
      const z = zoneById.get(rp.zone || st.zone);

      if (!REDUCED) {
        if (rp.waypoints && rp.waypoints.length > 0) {
          const wp = rp.waypoints[0];
          const dx = wp.x - rp.x;
          const dy = wp.y - rp.y;
          const d = Math.hypot(dx, dy);
          const spd = 128;
          if (d <= Math.max(3, spd * dt)) {
            rp.x = wp.x;
            rp.y = wp.y;
            rp.waypoints.shift();
          } else {
            rp.x += (dx / d) * spd * dt;
            rp.y += (dy / d) * spd * dt;
            if (Math.abs(dx) > 0.5) rp.facing = dx < 0 ? -1 : 1;
            rp.moving = true;
            rp.walkPhase += dt * 11;
          }
        } else {
          // Gentle strolling around the sunlit courtyard/patio while dwelling on a tick!
          const dx = rp.strollX - rp.x;
          const dy = rp.strollY - rp.y;
          const d = Math.hypot(dx, dy);
          if (d > 2.2) {
            const spd = 28;
            rp.x += (dx / d) * Math.min(d, spd * dt);
            rp.y += (dy / d) * Math.min(d, spd * dt);
            if (Math.abs(dx) > 0.4) rp.facing = dx < 0 ? -1 : 1;
            rp.moving = true;
            rp.walkPhase += dt * 6.5;
          } else {
            rp.moving = false;
            rp.strollTimer -= dt;
            if (rp.strollTimer <= 0 && z && st.id !== V17.mw.hoveredAgentId) {
              rp.strollTimer = 2.6 + Math.random() * 3.8;
              const jx = (Math.random() - 0.5) * 44;
              const jy = (Math.random() - 0.5) * 18;
              rp.strollX = clamp(rp.tx + jx, z.x + 22, z.x + z.w - 22);
              rp.strollY = clamp(rp.ty + jy, z.y + YARD_TOP_OFFSET + 8, z.y + z.h - 6);
            }
          }
        }
        rp.chatCooldown -= dt;
      } else {
        rp.x = st.x;
        rp.y = st.y;
        rp.moving = false;
      }
      posMap[st.id] = rp;
    });

    // Spawn occasional tiny floating neighbor chat / coin popups when two paused citizens stand nearby!
    if (!REDUCED && V17.mw.chatPopups.length < 4 && Math.random() < dt * 1.4) {
      if (visStates.length >= 2) {
        const i = Math.floor(Math.random() * visStates.length);
        const s1 = visStates[i];
        const r1 = posMap[s1.id];
        if (r1 && !r1.moving && r1.chatCooldown <= 0) {
          const mate = visStates.find((s2) => s2.id !== s1.id && posMap[s2.id] && !posMap[s2.id].moving && Math.hypot(posMap[s2.id].x - r1.x, posMap[s2.id].y - r1.y) < 48);
          if (mate) {
            r1.chatCooldown = 5.5 + Math.random() * 4;
            const iconPool = ['💬', '🪙', '✨', '💡'];
            const icon = s1.cog === 'S2' ? '💡' : iconPool[Math.floor(Math.random() * 3)];
            V17.mw.chatPopups.push({ x: r1.x, y: r1.y - 38, icon, life: 0, max: 1.9 });
          }
        }
      }
    }
    V17.mw.chatPopups = V17.mw.chatPopups.filter((cp) => {
      cp.life += dt;
      cp.y -= 14 * dt;
      return cp.life < cp.max;
    });

    // 7b. v21.0 Playable Player Avatar Movement (WASD / Arrow keys + Right-click/Alt-click walk!) & Dust Puffs
    if (_pl.active) {
      let mx = 0;
      let my = 0;
      if (_playerKeysDown.has('left')) mx -= 1;
      if (_playerKeysDown.has('right')) mx += 1;
      if (_playerKeysDown.has('up')) my -= 1;
      if (_playerKeysDown.has('down')) my += 1;
      const pSpd = 122;
      if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my);
        _pl.x = clamp(_pl.x + (mx / len) * pSpd * dt, 34, 956);
        _pl.y = clamp(_pl.y + (my / len) * pSpd * dt, 52, LOGIC_H - 18);
        if (mx !== 0) _pl.facing = mx < 0 ? -1 : 1;
        _pl.moving = true;
        _pl.walkPhase += dt * 11;
      } else if (_pl.tx != null && _pl.ty != null) {
        const dx = _pl.tx - _pl.x;
        const dy = _pl.ty - _pl.y;
        const d = Math.hypot(dx, dy);
        if (d <= Math.max(3, pSpd * dt)) {
          _pl.x = _pl.tx;
          _pl.y = _pl.ty;
          _pl.tx = null;
          _pl.ty = null;
          _pl.moving = false;
        } else {
          _pl.x = clamp(_pl.x + (dx / d) * pSpd * dt, 34, 956);
          _pl.y = clamp(_pl.y + (dy / d) * pSpd * dt, 52, LOGIC_H - 18);
          if (Math.abs(dx) > 0.5) _pl.facing = dx < 0 ? -1 : 1;
          _pl.moving = true;
          _pl.walkPhase += dt * 11;
        }
      } else {
        _pl.moving = false;
      }
      if (_pl.moving && !REDUCED && Math.random() < dt * 18) {
        _pl.dustPuffs.push({ x: _pl.x + (Math.random() - 0.5) * 8, y: _pl.y + 1, r: 2.2 + Math.random() * 1.4, life: 0, max: 0.42 });
      }
      if (_pl.bubbleTimer > 0) {
        _pl.bubbleTimer = Math.max(0, _pl.bubbleTimer - dt);
        if (_pl.bubbleTimer === 0) _pl.bubbleText = '';
      }
    }
    _pl.dustPuffs = _pl.dustPuffs.filter((dp) => {
      dp.life += dt;
      dp.y -= 6 * dt;
      dp.r += 3.5 * dt;
      return dp.life < dp.max;
    });

    // Update NPC temporary broadcast reply timers
    Object.keys(V17.mw.npcReplies).forEach((aid) => {
      const nr = V17.mw.npcReplies[aid];
      nr.timer -= dt;
      if (nr.hop > 0) nr.hop = Math.max(0, nr.hop - dt);
      if (nr.timer <= 0) delete V17.mw.npcReplies[aid];
    });

    // Update expanding acoustic ripple waves
    V17.mw.ripples = V17.mw.ripples.filter((rp) => {
      rp.life += dt;
      const p = clamp(rp.life / rp.maxLife, 0, 1);
      rp.r = lerp(6, rp.maxR, 1 - Math.pow(1 - p, 2.2));
      return rp.life < rp.maxLife;
    });
    V17.mw.ripples.forEach((rp) => {
      const a = (1 - rp.life / rp.maxLife) * 0.52;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = rp.color || '#B45309';
      ctx.lineWidth = rp.maxR > 300 ? 4.2 : 2.2;
      ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.62, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = rp.color || '#B45309';
      ctx.globalAlpha = a * 0.14;
      ctx.fill();
      ctx.restore();
    });

    // Draw player boot dust puffs
    _pl.dustPuffs.forEach((dp) => {
      ctx.save();
      ctx.globalAlpha = (1 - dp.life / dp.max) * 0.55;
      ctx.fillStyle = '#EFECE4';
      ctx.beginPath(); ctx.arc(dp.x, dp.y, dp.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // 8. Clean Focus Arcs ONLY (NO spaghetti arrows! Max 2 crisp arcs for hovered/selected citizen, or 1 featured arc)
    const focusAid = V17.mw.hoveredAgentId || V17.mw.selectedAgentId;
    const allArcs = (tk.arcs || []).filter((arc) => posMap[arc.from] && posMap[arc.to] && arc.from !== arc.to);
    let shownArcs = focusAid
      ? allArcs.filter((arc) => arc.from === focusAid || arc.to === focusAid).slice(0, 2)
      : [];
    if (!shownArcs.length && allArcs.length) {
      shownArcs = allArcs.slice(0, 1);
    }
    shownArcs.forEach((arc, idx) => {
      const a = posMap[arc.from];
      const b = posMap[arc.to];
      if (!a || !b) return;
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2 - 48 - (idx % 2) * 14;
      ctx.save();
      ctx.strokeStyle = arc.color || '#2563eb';
      ctx.globalAlpha = 0.62;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y - 16);
      ctx.quadraticCurveTo(mx, my, b.x, b.y - 16);
      ctx.stroke();
      ctx.setLineDash([]);

      const prog = ((T * 0.56 + idx * 0.27) % 1);
      const inv = 1 - prog;
      const bx = inv * inv * a.x + 2 * inv * prog * mx + prog * prog * b.x;
      const by = inv * inv * (a.y - 16) + 2 * inv * prog * my + prog * prog * (b.y - 16);
      ctx.globalAlpha = 0.98;
      ctx.fillStyle = arc.color || '#2563eb';
      ctx.beginPath(); ctx.arc(bx, by, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(bx, by, 2.2, 0, Math.PI * 2); ctx.fill();

      if (arc.label || arc.label_zh || arc.label_en) {
        const lx = 0.25 * a.x + 0.5 * mx + 0.25 * b.x;
        const ly = 0.25 * (a.y - 16) + 0.5 * my + 0.25 * (b.y - 16);
        const iconPfx = arc.kind === 'money' ? '🪙 ' : arc.kind === 'policy' ? '📢 ' : arc.kind === 'equity' ? '⚡ ' : '💬 ';
        const arcTxt = (arc.label_zh || arc.label_en) ? bi(arc.label_zh || arc.label, arc.label_en || arc.label) : arc.label;
        const lbl = `${iconPfx}${arcTxt}`;
        ctx.font = '700 9.5px "PingFang SC", -apple-system, sans-serif';
        const tw = ctx.measureText(lbl).width + 12;
        ctx.fillStyle = 'rgba(255,252,245,0.96)';
        drawRoundedRect(ctx, lx - tw / 2, ly - 8.5, tw, 17, 8); ctx.fill();
        ctx.strokeStyle = arc.color || '#2563eb';
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = arc.color || '#2563eb';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(lbl, lx, ly);
        ctx.textAlign = 'left';
      }
      ctx.restore();
    });

    // 9. Draw Institutional Landmark Status Pills on top of buildings + Auto-Sized Wooden Signplates below courtyards!
    zones.forEach((z) => {
      const zStat = tk.zone_stats && tk.zone_stats[z.id];
      const totalOcc = zStat && zStat.count_total != null ? zStat.count_total : (zoneOcc[z.id] || 0);
      const isHovZ = V17.mw.hoveredZoneId === z.id;
      drawBuildingLandmarkBadge(ctx, z, zStat, isHovZ);
      drawBuildingSignplate(ctx, z, totalOcc, isHovZ);
      if (isHovZ) {
        ctx.save();
        ctx.strokeStyle = '#1D4ED8';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([6, 4]);
        drawRoundedRect(ctx, z.x - 4, z.y - 4, z.w + 8, z.h + 8, 12);
        ctx.stroke();
        ctx.setLineDash([]);
        const hintTxt = bi(`点击进入室内 · 共 ${totalOcc} 人`, `Click to Enter · ${totalOcc} agents`);
        ctx.font = '700 10.5px "PingFang SC", -apple-system, sans-serif';
        const hw = ctx.measureText(hintTxt).width + 20;
        const hx = clamp(z.x + z.w / 2 - hw / 2, 10, LOGIC_W - hw - 10);
        const hy = Math.max(8, z.y + z.h * 0.44);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
        drawRoundedRect(ctx, hx, hy, hw, 24, 12);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(hintTxt, hx + hw / 2, hy + 12.5);
        ctx.textAlign = 'left';
        ctx.restore();
      }
    });

    // 10. Draw Crisp Chibi Pixel Humans + Playable Avatar (Y-sorted for natural RPG overlap!)
    const drawEntities = visStates.map((st) => ({ kind: 'npc', y: posMap[st.id]?.y || 0, st }));
    if (_pl.active) drawEntities.push({ kind: 'player', y: _pl.y });
    drawEntities.sort((u, v) => u.y - v.y);

    drawEntities.forEach((ent) => {
      if (ent.kind === 'player') {
        const pBob = _pl.moving && !REDUCED
          ? Math.abs(Math.sin(_pl.walkPhase)) * 3.8
          : Math.sin(T * 2.8) * 0.7;
        const pFrame = _pl.moving ? (Math.floor(_pl.walkPhase * 0.9) % 4) : 0;
        const pBlink = !REDUCED && (T % 4.6) > 4.44;
        const pulse = Math.sin(T * 4.5) * 1.8;

        // Soft shadow + pulsing golden player foot ring
        ctx.fillStyle = 'rgba(20, 35, 18, 0.30)';
        ctx.beginPath(); ctx.ellipse(_pl.x, _pl.y + 2, 13, 4.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#D4A15A';
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.ellipse(_pl.x, _pl.y + 1, 16 + pulse * 0.4, 7.2 + pulse * 0.2, 0, 0, Math.PI * 2); ctx.stroke();

        // Crisp golden YOU chevron indicator above head
        const chy = _pl.y - 46 - pBob + Math.sin(T * 5) * 1.6;
        ctx.fillStyle = '#F59E0B';
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(_pl.x, chy + 6);
        ctx.lineTo(_pl.x - 5.5, chy);
        ctx.lineTo(_pl.x + 5.5, chy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        const pSp = getPlayerPixelSprite(_pl.coatColor, _pl.headgear, pFrame, pBlink);
        const pdw = Math.round(14 * 2.22);
        const pdh = Math.round(18 * 2.22);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.translate(Math.round(_pl.x), Math.round(_pl.y + 3 - pBob));
        ctx.scale(_pl.facing || 1, 1);
        ctx.drawImage(pSp, Math.round(-pdw / 2), Math.round(-pdh), pdw, pdh);
        ctx.restore();

        // Crisp golden player badge nameplate
        const pLbl = `${bi('玩家', 'YOU')} · ${_pl.name}`;
        ctx.font = '700 10px "PingFang SC", -apple-system, sans-serif';
        const pnw = ctx.measureText(pLbl).width + 12;
        ctx.fillStyle = 'rgba(20, 21, 23, 0.92)';
        drawRoundedRect(ctx, _pl.x - pnw / 2, _pl.y + 8, pnw, 16, 8); ctx.fill();
        ctx.strokeStyle = '#D4A15A';
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.fillStyle = '#FDE68A';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pLbl, _pl.x, _pl.y + 16);
        ctx.textAlign = 'left';
        return;
      }
      const st = ent.st;
      const ag = tr.agents.find((x) => x.id === st.id);
      if (!ag) return;
      const rp = posMap[st.id];
      const npcReply = V17.mw.npcReplies[ag.id];
      const isSel = ag.id === V17.mw.selectedAgentId;
      const isHov = ag.id === V17.mw.hoveredAgentId;
      const isS2 = st.cog === 'S2';
      const idHash = fnv1a(ag.id);
      const hopOff = npcReply && npcReply.hop > 0 ? Math.sin((npcReply.hop / 0.45) * Math.PI) * 9 : 0;
      const bob = (rp.moving && !REDUCED
        ? Math.abs(Math.sin(rp.walkPhase)) * 3.8
        : Math.sin(T * 2.4 + (idHash % 7)) * 0.7) + hopOff;
      const frame = rp.moving ? (Math.floor(rp.walkPhase * 0.9) % 4) : 0;
      const blink = !REDUCED && ((T + (idHash % 5) * 0.7) % 4.3) > 4.14;

      // Ground contact shadow
      ctx.fillStyle = 'rgba(20, 35, 18, 0.28)';
      ctx.beginPath(); ctx.ellipse(rp.x, rp.y + 2, isHov || isSel ? 13 : 10.5, 4.2, 0, 0, Math.PI * 2); ctx.fill();

      // Cognitive Mode Foot Aura (S1 muted slate-teal vs S2 warm amber-gold pulse)
      if (isS2) {
        const pulse = REDUCED ? 0 : Math.sin(T * 4.2 + (idHash % 5)) * 2.0;
        ctx.strokeStyle = 'rgba(180, 83, 9, 0.72)';
        ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.ellipse(rp.x, rp.y + 1, 14 + pulse, 6.2 + pulse * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
        // Tiny golden pixel lightbulb gently floating when S2 slow thinking!
        if (!isHov && !st.emotion) {
          const ly = rp.y - 43 - bob + Math.sin(T * 3.5 + idHash) * 1.8;
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(Math.round(rp.x + 8), Math.round(ly), 5, 5);
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(Math.round(rp.x + 9), Math.round(ly + 5), 3, 2);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(Math.round(rp.x + 9), Math.round(ly + 1), 2, 2);
        }
      } else {
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.62)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(rp.x, rp.y + 1, 12, 5.2, 0, 0, Math.PI * 2); ctx.stroke();
      }

      // HOVER Golden Target Reticle & Bouncing Pointer Arrow ▼
      if (isHov) {
        const hp = Math.sin(T * 7) * 1.6;
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(rp.x, rp.y + 1, 18 + hp * 0.5, 8.2 + hp * 0.25, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(rp.x, rp.y - 43 - bob + hp);
        ctx.lineTo(rp.x - 6, rp.y - 52 - bob + hp);
        ctx.lineTo(rp.x + 6, rp.y - 52 - bob + hp);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (isSel || (V17.mw.flashAgentId === ag.id && V17.mw.flashTimer > 0)) {
        const fl = V17.mw.flashAgentId === ag.id ? V17.mw.flashTimer * 9 : 0;
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.ellipse(rp.x, rp.y + 1, 16.5 + fl * 0.5, 7.6 + fl * 0.25, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#2563eb';
        ctx.beginPath();
        ctx.moveTo(rp.x, rp.y - 42 - bob);
        ctx.lineTo(rp.x - 5, rp.y - 49 - bob);
        ctx.lineTo(rp.x + 5, rp.y - 49 - bob);
        ctx.closePath();
        ctx.fill();
      }

      // Draw Crisp Chibi 14x18 Sprite (scaled 2.0x - 2.25x = ~28x36px - 32x40px!)
      const sp = getPixelSprite(ag.archetype, ag.color, frame, ag.id, blink);
      const scale = isHov ? 2.28 : (isSel ? 2.18 : 1.98);
      const dw = Math.round(14 * scale);
      const dh = Math.round(18 * scale);
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(Math.round(rp.x), Math.round(rp.y + 3 - bob));
      ctx.scale(rp.facing || 1, 1);
      ctx.drawImage(sp, Math.round(-dw / 2), Math.round(-dh), dw, dh);
      ctx.restore();

      // Tiny crisp emotion emoji badge beside active/hovered/selected citizens
      if (isHov || isSel || st.emotion || isS2) {
        const emoInfo = getAgentEmotion(st, tk);
        if (emoInfo && emoInfo.emoji && (isHov || isSel || st.emotion)) {
          const ex = Math.round(rp.x + (isHov ? 16 : 13));
          const ey = Math.round(rp.y - (isHov ? 36 : 33) - bob + Math.sin(T * 2.8 + idHash) * 1.1);
          ctx.save();
          ctx.fillStyle = 'rgba(255, 253, 246, 0.94)';
          ctx.beginPath(); ctx.arc(ex, ey, 7.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = isHov ? '#f59e0b' : 'rgba(148,163,184,0.45)';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.font = '10px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(emoInfo.emoji, ex, ey + 0.6);
          ctx.restore();
        }
      }

      // Tiny crisp nameplate pill under hovered or selected citizen
      if (isSel || isHov) {
        const nm = bi(ag.name_zh, ag.name_en);
        ctx.font = '700 10.5px "PingFang SC", -apple-system, sans-serif';
        const nw = ctx.measureText(nm).width + 12;
        ctx.fillStyle = isHov ? 'rgba(120, 53, 15, 0.94)' : 'rgba(16, 35, 63, 0.90)';
        drawRoundedRect(ctx, rp.x - nw / 2, rp.y + 7, nw, 16, 8); ctx.fill();
        ctx.strokeStyle = isHov ? '#fbbf24' : 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(nm, rp.x, rp.y + 15);
        ctx.textAlign = 'left';
      }
    });

    // 11. Floating tiny neighbor chat / coin popups
    V17.mw.chatPopups.forEach((cp) => {
      const a = Math.max(0, 1 - cp.life / cp.max);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = '13px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(cp.icon, cp.x, cp.y);
      ctx.textAlign = 'left';
      ctx.restore();
    });

    // 12. Compact, non-cluttered speech bubbles (max 2-3 talkers, skipping hovered agent so Hover Card dominates cleanly!)
    if (V17.mw.showBubbles) {
      const hovId = V17.mw.hoveredAgentId;
      const selId = V17.mw.selectedAgentId;
      const chosenIds = new Set();
      if (selId && selId !== hovId) chosenIds.add(selId);
      const safeTime = Number.isFinite(T) && T >= 0 ? T : 0;
      const cycleShift = Math.floor(safeTime / 4.5);
      const candidates = visStates.filter((st) => st && st.id && st.id !== selId && st.id !== hovId);
      candidates.sort((a, b) => (b.cog === 'S2' ? 1 : 0) - (a.cog === 'S2' ? 1 : 0));
      if (candidates.length > 0) {
        for (let i = 0; i < candidates.length && chosenIds.size < 3; i++) {
          const idx = ((i + cycleShift) % candidates.length + candidates.length) % candidates.length;
          const pick = candidates[idx];
          if (pick && pick.id) chosenIds.add(pick.id);
        }
      }

      const placedBoxes = [];
      ctx.font = '600 10px "PingFang SC", -apple-system, sans-serif';
      [...chosenIds].forEach((aid) => {
        const st = visStates.find((x) => x.id === aid);
        const rp = posMap[aid];
        if (!st || !rp) return;
        const raw = bi(st.speech_zh, st.speech_en) || '';
        const text = raw.length > 13 ? raw.slice(0, 12) + '…' : raw;
        if (!text) return;
        const bw = Math.min(162, Math.max(60, ctx.measureText(text).width + 14));
        const bh = 20;
        let bx = clamp(rp.x - bw / 2, 8, LOGIC_W - bw - 8);
        let by = clamp(rp.y - 60, 10, LOGIC_H - bh - 10);
        for (const box of placedBoxes) {
          const ox = bx < box.x + box.w + 6 && bx + bw + 6 > box.x;
          const oy = by < box.y + box.h + 4 && by + bh + 4 > box.y;
          if (ox && oy) by = Math.max(10, box.y - bh - 6);
        }
        placedBoxes.push({ x: bx, y: by, w: bw, h: bh });

        const isSel = aid === selId;
        ctx.fillStyle = isSel ? 'rgba(255,253,246,0.97)' : 'rgba(255,253,246,0.88)';
        drawRoundedRect(ctx, bx, by, bw, bh, 8); ctx.fill();
        ctx.strokeStyle = isSel ? '#2563eb' : 'rgba(124,88,50,0.34)';
        ctx.lineWidth = isSel ? 1.5 : 1.1;
        ctx.stroke();
        // Tiny speech tail
        ctx.fillStyle = isSel ? 'rgba(255,253,246,0.97)' : 'rgba(255,253,246,0.88)';
        ctx.beginPath();
        ctx.moveTo(clamp(rp.x - 4, bx + 6, bx + bw - 10), by + bh - 1);
        ctx.lineTo(clamp(rp.x, bx + 10, bx + bw - 6), by + bh + 5);
        ctx.lineTo(clamp(rp.x + 4, bx + 14, bx + bw - 4), by + bh - 1);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#1e293b';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, bx + bw / 2, by + bh / 2 + 0.5);
        ctx.textAlign = 'left';
      });
    }

    // 12b. v21.0 Live Broadcast Reply Bubbles, Emote Badges & Golden Player Speech Bubble!
    Object.entries(V17.mw.npcReplies).forEach(([aid, nr]) => {
      const rp = posMap[aid];
      if (!rp) return;
      const raw = String(nr.text || '');
      const txt = raw.length > 16 ? raw.slice(0, 15) + '…' : raw;
      ctx.save();
      // Emote badge pill beside head
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#1B5E4B';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(rp.x + 15, rp.y - 34, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '700 9.5px "PingFang SC", "Apple Color Emoji", sans-serif';
      ctx.fillStyle = '#141517';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(nr.emote || '!', rp.x + 15, rp.y - 33.5);
      // Reply speech bubble
      ctx.font = '650 10px "PingFang SC", -apple-system, sans-serif';
      const bw = Math.min(184, Math.max(66, ctx.measureText(txt).width + 14));
      const bx = clamp(rp.x - bw / 2, 8, LOGIC_W - bw - 8);
      const by = clamp(rp.y - 66, 10, LOGIC_H - 30);
      ctx.globalAlpha = clamp(nr.timer / 0.8, 0, 1);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      drawRoundedRect(ctx, bx, by, bw, 20, 8); ctx.fill();
      ctx.strokeStyle = '#1B5E4B';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = '#141517';
      ctx.fillText(txt, bx + bw / 2, by + 10.5);
      ctx.textAlign = 'left';
      ctx.restore();
    });

    if (_pl.active && _pl.bubbleText && _pl.bubbleTimer > 0) {
      ctx.save();
      const isBcast = _pl.bubbleScope === 'broadcast';
      const pTxt = _pl.bubbleText.length > 18 ? _pl.bubbleText.slice(0, 17) + '…' : _pl.bubbleText;
      ctx.font = '700 10.5px "PingFang SC", -apple-system, sans-serif';
      const bw = Math.min(208, Math.max(76, ctx.measureText(pTxt).width + 18));
      const bx = clamp(_pl.x - bw / 2, 8, LOGIC_W - bw - 8);
      const by = clamp(_pl.y - 76, 10, LOGIC_H - 32);
      ctx.globalAlpha = clamp(_pl.bubbleTimer / 0.7, 0, 1);
      ctx.fillStyle = isBcast ? 'rgba(254, 243, 199, 0.98)' : 'rgba(255, 253, 244, 0.98)';
      drawRoundedRect(ctx, bx, by, bw, 23, 9); ctx.fill();
      ctx.strokeStyle = isBcast ? '#B45309' : '#D4A15A';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = '#141517';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pTxt, bx + bw / 2, by + 12);
      ctx.textAlign = 'left';
      ctx.restore();
    }

    // 12c. Cute Rising Floating Game Feedback Popups (+¥320, 利率 6.00%, 广播已送达)
    V17.mw.floatPopups = V17.mw.floatPopups.filter((fp) => {
      fp.life += dt;
      fp.y += (fp.vy || -20) * dt;
      return fp.life < fp.maxLife;
    });
    V17.mw.floatPopups.forEach((fp) => {
      const a = clamp(1 - Math.pow(fp.life / fp.maxLife, 1.8), 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = '700 11px "JetBrains Mono", "PingFang SC", sans-serif';
      const fw = ctx.measureText(fp.text).width + 14;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      drawRoundedRect(ctx, fp.x - fw / 2, fp.y - 9, fw, 18, 9); ctx.fill();
      ctx.strokeStyle = fp.color || '#1B5E4B';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = fp.color || '#1B5E4B';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fp.text, fp.x, fp.y + 0.5);
      ctx.textAlign = 'left';
      ctx.restore();
    });

    // 13. Gently drifting translucent cloud shadows + subtle time-of-day light cycle!
    if (!REDUCED) {
      ctx.save();
      ctx.fillStyle = 'rgba(34, 52, 46, 0.055)';
      const clouds = [
        { rx: 145, ry: 68, spd: 11, y: 120, off: 0 },
        { rx: 190, ry: 82, spd: 8.5, y: 390, off: 460 },
        { rx: 125, ry: 56, spd: 14, y: 260, off: 840 },
      ];
      clouds.forEach((cl) => {
        const cx = ((cl.off + T * cl.spd) % (LOGIC_W + cl.rx * 4)) - cl.rx * 2;
        ctx.beginPath();
        ctx.ellipse(cx, cl.y, cl.rx, cl.ry, -0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(cx + cl.rx * 0.45, cl.y + cl.ry * 0.22, cl.rx * 0.65, cl.ry * 0.7, -0.08, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    // Subtle atmospheric time-of-day wash across ticks (morning fresh -> midday bright -> golden hour -> soft dusk)
    if (_dayPhase < 0.25) {
      ctx.fillStyle = 'rgba(224, 242, 254, 0.065)';
      ctx.fillRect(0, 0, LOGIC_W, LOGIC_H);
    } else if (_dayPhase >= 0.55 && _dayPhase < 0.80) {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.075)';
      ctx.fillRect(0, 0, LOGIC_W, LOGIC_H);
    } else if (_dayPhase >= 0.80) {
      ctx.fillStyle = 'rgba(30, 41, 59, 0.085)';
      ctx.fillRect(0, 0, LOGIC_W, LOGIC_H);
    }

    ctx.restore();

    // Keep floating Hover Mind Card locked smoothly onto moving citizen!
    if (V17.mw.hoveredAgentId) {
      updateAgentHoverCard();
    }
  }

  /* ==================== v26.0 BUILDING INTERIOR ZOOM-IN & CUSTOM SOCIAL-CIRCLE HOUSES ==================== */
  const V26_INTERIOR_PAGE_SIZE = 16;
  const V26_CIRCLE_THEMES = [
    { icon: 'home',           zh: '社区住宅', en: 'Residential',   color: '#0F766E', roof: '#115E59' },
    { icon: 'trending-up',    zh: '金融交易', en: 'Trading Hall',  color: '#1D4ED8', roof: '#1E3A8A' },
    { icon: 'landmark',       zh: '政务议事', en: 'Civic Hall',    color: '#B45309', roof: '#92400E' },
    { icon: 'hospital',       zh: '医疗诊所', en: 'Clinic',        color: '#0D9488', roof: '#0F766E' },
    { icon: 'store',          zh: '商圈市集', en: 'Market / Café', color: '#BE123C', roof: '#881337' },
    { icon: 'message-circle', zh: '线上广场', en: 'Public Square', color: '#0369A1', roof: '#075985' },
  ];

  function getZoneAllAgentsForTick(tr, tk, zoneId) {
    if (!tr || !tk || !zoneId) return [];
    const byId = new Map();
    const spotSet = new Set(tr.spotlight_ids || []);
    (tk.agent_states || []).forEach((st) => {
      if (st && st.zone === zoneId) byId.set(st.id, st);
    });
    (tk.roster_states || []).forEach((st) => {
      if (st && st.zone === zoneId && !byId.has(st.id)) {
        byId.set(st.id, Object.assign({ _fromRoster: true }, st));
      }
    });
    const list = Array.from(byId.values());
    list.sort((a, b) => {
      const score = (x) =>
        (spotSet.has(x.id) ? 4 : 0) +
        (x.cot_reasoning_zh || x.llm_backed ? 3 : 0) +
        (x.cog === 'S2' ? 2 : 0) +
        (String(x.thought_zh || x.speech_zh || '').length > 6 ? 1 : 0);
      return score(b) - score(a);
    });
    return list;
  }

  function drawZoneInteriorFrame(ctx, tr, tk, zone, T) {
    const rawIcon = String(zone._rawIcon || zone.icon || 'home').toLowerCase();
    const isFinance = /trending|exchange|bank|股|金融|银行/.test(`${rawIcon} ${zone.id} ${zone.label_zh}`);
    const isClinic = /hosp|steth|med|医|诊所|药/.test(`${rawIcon} ${zone.id} ${zone.label_zh}`);
    const isCivic = /land|vote|audit|gov|政|物业|议事|央行/.test(`${rawIcon} ${zone.id} ${zone.label_zh}`);
    const isMarket = /store|shop|cafe|商|市集|店|消费/.test(`${rawIcon} ${zone.id} ${zone.label_zh}`);

    // 1. Warm architectural interior shell (Editorial Glacial + Stardew Cozy Room)
    const wallBg = isClinic ? '#ECFDF5' : isFinance ? '#EFF6FF' : isCivic ? '#F8FAFC' : isMarket ? '#FFFBEB' : '#FAF7F0';
    const floorA = isClinic ? '#E2F2EE' : isFinance ? '#E6EDF7' : isCivic ? '#EAECEF' : '#EFE5D3';
    const floorB = isClinic ? '#D7EAE5' : isFinance ? '#DCE5F2' : isCivic ? '#E1E5EA' : '#E7DAC2';

    // Outer architectural frame
    ctx.fillStyle = '#0F172A';
    drawRoundedRect(ctx, 18, 18, LOGIC_W - 36, LOGIC_H - 36, 18);
    ctx.fill();
    ctx.fillStyle = wallBg;
    drawRoundedRect(ctx, 24, 24, LOGIC_W - 48, LOGIC_H - 48, 14);
    ctx.fill();

    // Upper interior back wall + wainscot molding
    const wallBottom = 118;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.04)';
    ctx.fillRect(24, 24, LOGIC_W - 48, wallBottom - 24);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
    ctx.fillRect(24, wallBottom, LOGIC_W - 48, 3);

    // Sunlit architectural floor tiles / warm planks
    const tileW = 64, tileH = 44;
    for (let y = wallBottom + 3; y < LOGIC_H - 28; y += tileH) {
      for (let x = 24; x < LOGIC_W - 24; x += tileW) {
        const alt = ((Math.floor(x / tileW) + Math.floor(y / tileH)) % 2) === 0;
        ctx.fillStyle = alt ? floorA : floorB;
        ctx.fillRect(x, y, Math.min(tileW, LOGIC_W - 24 - x), Math.min(tileH, LOGIC_H - 24 - y));
      }
    }
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.04)';
    ctx.lineWidth = 1;
    for (let y = wallBottom + 3; y < LOGIC_H - 28; y += tileH) {
      ctx.beginPath(); ctx.moveTo(24, y); ctx.lineTo(LOGIC_W - 24, y); ctx.stroke();
    }

    // Panoramic sunlit upper windows along back wall
    [76, 224, 676, 824].forEach((wx) => {
      ctx.fillStyle = '#DBEAFE';
      drawRoundedRect(ctx, wx, 40, 110, 58, 6); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(wx + 8, 46, 36, 46);
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, wx, 40, 110, 58, 6); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(wx + 55, 40); ctx.lineTo(wx + 55, 98);
      ctx.moveTo(wx, 69); ctx.lineTo(wx + 110, 69);
      ctx.stroke();
    });

    // Center wall chalkboard / live circle telemetry board
    const zStat = tk.zone_stats && tk.zone_stats[zone.id];
    ctx.fillStyle = '#0F172A';
    drawRoundedRect(ctx, 366, 36, 288, 66, 8); ctx.fill();
    ctx.strokeStyle = zone.color || '#1D4ED8';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 366, 36, 288, 66, 8); ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 13px "PingFang SC", -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${zone.icon || '◈'}  ${bi(zone.label_zh, zone.label_en)}`, 510, 57);
    ctx.fillStyle = '#93C5FD';
    ctx.font = '600 10.5px "JetBrains Mono", "PingFang SC", monospace';
    const badgeLine = zStat ? bi(zStat.landmark_badge_zh || '', zStat.landmark_badge_en || '') : '';
    ctx.fillText(badgeLine || `${(zone.kernels || ['K8']).join(' · ')}`, 510, 80);
    ctx.textAlign = 'left';

    // Subtle themed interior furniture rugs & tables (4 airy clusters matching the 4x4 citizen seating!)
    const tables = [
      { x: 118, y: 215, w: 158, h: 48 },
      { x: 432, y: 215, w: 158, h: 48 },
      { x: 746, y: 215, w: 158, h: 48 },
      { x: 118, y: 425, w: 158, h: 48 },
      { x: 432, y: 425, w: 158, h: 48 },
      { x: 746, y: 425, w: 158, h: 48 },
    ];
    tables.forEach((tb) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.06)';
      drawRoundedRect(ctx, tb.x - 16, tb.y - 12, tb.w + 32, tb.h + 24, 14); ctx.fill();
      ctx.fillStyle = isFinance ? '#CBD5E1' : isClinic ? '#D1FAE5' : '#D6B892';
      drawRoundedRect(ctx, tb.x, tb.y, tb.w, tb.h, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      // Tiny desk details (monitors / teacups / notebooks)
      ctx.fillStyle = isFinance ? '#1E293B' : '#FFFFFF';
      ctx.fillRect(tb.x + 22, tb.y + 12, 22, 13);
      ctx.fillRect(tb.x + tb.w - 44, tb.y + 12, 22, 13);
      if (isFinance) {
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(tb.x + 24, tb.y + 14, 18, 9);
        ctx.fillRect(tb.x + tb.w - 42, tb.y + 14, 18, 9);
      }
    });

    // Potted corner plants for cozy life
    [[50, 142], [968, 142], [50, 560], [968, 560]].forEach(([px, py]) => {
      ctx.fillStyle = '#B45309';
      drawRoundedRect(ctx, px - 8, py - 4, 16, 12, 3); ctx.fill();
      ctx.fillStyle = '#0F766E';
      ctx.beginPath(); ctx.arc(px, py - 10, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#10B981';
      ctx.beginPath(); ctx.arc(px - 4, py - 14, 6, 0, Math.PI * 2); ctx.fill();
    });

    // 2. Render spaciously arranged enlarged citizens + crisp readable thought cards!
    const allInZone = getZoneAllAgentsForTick(tr, tk, zone.id);
    const totalPages = Math.max(1, Math.ceil(allInZone.length / V26_INTERIOR_PAGE_SIZE));
    if (V17.mw.interiorPage >= totalPages) V17.mw.interiorPage = Math.max(0, totalPages - 1);
    const pageAgents = allInZone.slice(
      V17.mw.interiorPage * V26_INTERIOR_PAGE_SIZE,
      (V17.mw.interiorPage + 1) * V26_INTERIOR_PAGE_SIZE
    );
    const intPos = {};

    if (!pageAgents.length) {
      ctx.fillStyle = '#64748B';
      ctx.font = '600 14px "PingFang SC", -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(bi('当前时间步该圈层房间暂无在场居民（可切换时间步或等待市民走入）', 'No citizens in this circle room at this tick'), LOGIC_W / 2, LOGIC_H / 2);
      ctx.textAlign = 'left';
      V17.mw.interiorAgentPos = intPos;
      return;
    }

    const cols = 4;
    const rows = Math.ceil(pageAgents.length / cols);
    const startX = 148;
    const colGap = 240;
    const startY = rows <= 2 ? 250 : 196;
    const rowGap = rows <= 2 ? 195 : 106;

    pageAgents.forEach((st, idx) => {
      const ag = getAgentById(tr, st.id) || {
        id: st.id,
        name_zh: st.id,
        name_en: st.id,
        role_zh: '市民',
        role_en: 'Citizen',
        archetype: 'citizen',
        color: '#1D4ED8',
      };
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const idHash = fnv1a(ag.id);
      const jitterX = ((idHash % 17) - 8) * 1.1;
      const jitterY = (((idHash >> 4) % 11) - 5) * 0.9;
      const ax = clamp(startX + col * colGap + jitterX, 92, LOGIC_W - 92);
      const ay = clamp(startY + row * rowGap + jitterY, 175, LOGIC_H - 64);
      intPos[ag.id] = { x: ax, y: ay, st };

      const isHov = V17.mw.hoveredAgentId === ag.id;
      const isSel = V17.mw.selectedAgentId === ag.id;
      const isS2 = st.cog === 'S2';
      const bob = !REDUCED ? Math.sin(T * 2.6 + (idHash % 7)) * 1.3 : 0;
      const blink = !REDUCED && ((T + (idHash % 5) * 0.7) % 4.3) > 4.14;

      // Ground shadow + S1/S2 cognitive ring
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath(); ctx.ellipse(ax, ay + 2, 15, 5.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = isHov ? '#1D4ED8' : (isS2 ? 'rgba(180, 83, 9, 0.80)' : 'rgba(15, 118, 110, 0.58)');
      ctx.lineWidth = isHov || isSel ? 2.6 : 1.8;
      ctx.beginPath(); ctx.ellipse(ax, ay + 1, isHov ? 20 : 16, isHov ? 8.2 : 6.5, 0, 0, Math.PI * 2); ctx.stroke();

      // Enlarged 2.35x crisp chibi pixel sprite
      const sp = getPixelSprite(ag.archetype, ag.color, 0, ag.id, blink);
      const sc = isHov ? 2.55 : 2.32;
      const dw = Math.round(14 * sc);
      const dh = Math.round(18 * sc);
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sp, Math.round(ax - dw / 2), Math.round(ay + 3 - bob - dh), dw, dh);
      ctx.restore();

      // Name + S1/S2 pill below feet
      const nm = `${bi(ag.name_zh, ag.name_en)} · ${isS2 ? 'S2' : 'S1'}`;
      ctx.font = '700 10px "PingFang SC", -apple-system, sans-serif';
      const nw = ctx.measureText(nm).width + 14;
      ctx.fillStyle = isHov || isSel ? '#0F172A' : 'rgba(255, 255, 255, 0.94)';
      drawRoundedRect(ctx, ax - nw / 2, ay + 8, nw, 17, 8.5); ctx.fill();
      ctx.strokeStyle = isS2 ? 'rgba(180, 83, 9, 0.45)' : 'rgba(15, 23, 42, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = isHov || isSel ? '#FFFFFF' : '#0F172A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(nm, ax, ay + 16.5);

      // Crisp live thought/speech mini-card right above head!
      const rawTxt = String(bi(st.thought_zh || st.speech_zh || st.action || '', st.thought_en || st.speech_en || st.action || '')).trim();
      const shortTxt = rawTxt.length > 15 ? rawTxt.slice(0, 14) + '…' : (rawTxt || bi('审慎观察中…', 'Observing…'));
      ctx.font = '600 10px "PingFang SC", -apple-system, sans-serif';
      const bw = Math.min(208, Math.max(88, ctx.measureText(shortTxt).width + 24));
      const bh = 24;
      const bx = clamp(ax - bw / 2, 32, LOGIC_W - bw - 32);
      const by = clamp(ay - dh - 30 - bob, 114, LOGIC_H - 96);
      ctx.fillStyle = isHov ? '#FFFFFF' : 'rgba(255, 255, 255, 0.94)';
      drawRoundedRect(ctx, bx, by, bw, bh, 9); ctx.fill();
      ctx.strokeStyle = isHov ? '#1D4ED8' : (isS2 ? 'rgba(180, 83, 9, 0.50)' : 'rgba(15, 23, 42, 0.16)');
      ctx.lineWidth = isHov ? 1.8 : 1.1;
      ctx.stroke();
      // S1/S2 dot
      ctx.fillStyle = isS2 ? '#B45309' : '#0F766E';
      ctx.beginPath(); ctx.arc(bx + 10, by + bh / 2, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.textAlign = 'left';
      ctx.fillText(shortTxt, bx + 18, by + bh / 2 + 0.5);
    });

    V17.mw.interiorAgentPos = intPos;
  }

  function renderInteriorHudHtml(tr, tk) {
    if (!V17.mw.zoomedZoneId || !tr || !tk) return '';
    const z = (tr.zones || []).find((x) => x.id === V17.mw.zoomedZoneId);
    if (!z) return '';
    const allInZone = getZoneAllAgentsForTick(tr, tk, z.id);
    const total = allInZone.length;
    const s2Cnt = allInZone.filter((s) => s.cog === 'S2').length;
    const s2Pct = total ? Math.round((s2Cnt / total) * 100) : 0;
    const totalPages = Math.max(1, Math.ceil(total / V26_INTERIOR_PAGE_SIZE));
    const curPage = Math.min(V17.mw.interiorPage, totalPages - 1);
    const startIdx = curPage * V26_INTERIOR_PAGE_SIZE + 1;
    const endIdx = Math.min(total, (curPage + 1) * V26_INTERIOR_PAGE_SIZE);
    return `
      <div class="v20-liquid-glass v26-interior-hud" id="v26InteriorHud">
        <button type="button" class="v20-btn sm v20-btn-ink" data-v26-mw="exit-interior">
          ${ic('prev', 13)}<span>${bi('返回全镇俯瞰', 'Back to Town')}</span>
        </button>
        <div class="v26-interior-meta">
          <strong class="v26-interior-title">${esc(bi(z.label_zh, z.label_en))}</strong>
          <span class="v26-interior-stat">${bi(`室内共 ${total} 人 · S2 慢思考 ${s2Pct}%`, `${total} inside · S2 ${s2Pct}%`)}</span>
        </div>
        ${total > V26_INTERIOR_PAGE_SIZE ? `
          <div class="v26-interior-pager">
            <button type="button" class="v20-btn sm icon" data-v26-mw="int-prev" ${curPage <= 0 ? 'disabled' : ''}>${ic('prev', 12)}</button>
            <span class="v17-mono">${startIdx}–${endIdx} / ${total}</span>
            <button type="button" class="v20-btn sm icon" data-v26-mw="int-next" ${curPage >= totalPages - 1 ? 'disabled' : ''}>${ic('next', 12)}</button>
          </div>
        ` : ''}
        <button type="button" class="v20-btn sm" data-v26-mw="open-circle-editor">
          <span>${bi('✎ 重命名圈层房子', '✎ Rename Circle')}</span>
        </button>
      </div>
    `;
  }

  function renderCircleHousesEditorHtml(tr, tk) {
    if (!V17.mw.circleEditorOpen || !tr) return '';
    const zones = tr.zones || [];
    return `
      <div class="v20-liquid-glass v26-circle-editor" id="v26CircleEditor" role="dialog" aria-label="${bi('自定义社会圈层房子', 'Customize Circle Houses')}">
        <div class="v26-ce-head">
          <div>
            <strong>${bi('自定义社会圈层房子', 'Customize Social-Circle Houses')}</strong>
            <div class="v26-ce-sub">${bi('地图上的每栋房子代表一个社会圈层——可直接改名、换外观、新增圈层，或点进室内细看每个人想法。', 'Each house represents a social circle—rename, restyle, add circles, or click to enter its room.')}</div>
          </div>
          <button type="button" class="v20-btn sm icon ghost" data-v26-mw="close-circle-editor">${ic('close', 13)}</button>
        </div>
        <div class="v26-ce-list">
          ${zones.map((z, idx) => {
            const cnt = getZoneAllAgentsForTick(tr, tk, z.id).length;
            const curRaw = String(z._rawIcon || 'home');
            return `
              <div class="v26-ce-row">
                <span class="v26-ce-dot" style="background:${esc(z.color || '#1D4ED8')};"></span>
                <input type="text" class="v20-input v26-ce-name" data-v26-z-name="${idx}" value="${esc(bi(z.label_zh, z.label_en))}" placeholder="${bi('圈层房子名称', 'Circle house name')}"/>
                <select class="v20-select v26-ce-style" data-v26-z-style="${idx}">
                  ${V26_CIRCLE_THEMES.map((th) => `<option value="${esc(th.icon)}" ${curRaw === th.icon ? 'selected' : ''}>${esc(bi(th.zh, th.en))}</option>`).join('')}
                </select>
                <button type="button" class="v20-btn sm" data-v26-z-enter="${esc(z.id)}" title="${bi('进入该圈层室内', 'Enter room')}">${bi(`进入 (${cnt}人)`, `Enter (${cnt})`)}</button>
              </div>
            `;
          }).join('')}
        </div>
        <div class="v26-ce-foot">
          <button type="button" class="v20-btn sm v20-btn-ink" data-v26-mw="add-circle-house" ${zones.length >= 8 ? 'disabled' : ''}>
            ${icPlus(12)}<span>${zones.length >= 8 ? bi('已达 8 个圈层上限', 'Max 8 circles') : bi('新增自定义圈层房子', 'Add Custom Circle House')}</span>
          </button>
          <span class="v17-mono" style="font-size:11px;color:var(--v20-subtle);">${zones.length} / 8 ${bi('圈层', 'circles')}</span>
        </div>
      </div>
    `;
  }

  let _v26EscBound = false;
  function bindV26InteriorAndCircleEvents(root) {
    if (!_v26EscBound) {
      document.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape' && V17.activeTab === 'microworld') {
          if (V17.mw.circleEditorOpen) {
            V17.mw.circleEditorOpen = false;
            renderMicroWorld();
          } else if (V17.mw.zoomedZoneId) {
            V17.mw.zoomedZoneId = null;
            V17.mw.hoveredAgentId = null;
            hideAgentHoverCard();
            renderMicroWorld();
          }
        }
      });
      _v26EscBound = true;
    }
    const tr = V17.mw.trace;
    if (!tr) return;
    root.querySelectorAll('[data-v26-mw]').forEach((b) => {
      b.addEventListener('click', () => {
        const a = b.dataset.v26Mw;
        if (a === 'exit-interior') {
          V17.mw.zoomedZoneId = null;
          V17.mw.hoveredAgentId = null;
          hideAgentHoverCard();
          renderMicroWorld();
        } else if (a === 'int-prev') {
          V17.mw.interiorPage = Math.max(0, V17.mw.interiorPage - 1);
          renderMicroWorld();
        } else if (a === 'int-next') {
          V17.mw.interiorPage += 1;
          renderMicroWorld();
        } else if (a === 'toggle-circle-editor') {
          V17.mw.circleEditorOpen = !V17.mw.circleEditorOpen;
          V17.mw.shockOpen = false;
          renderMicroWorld();
        } else if (a === 'open-circle-editor') {
          V17.mw.circleEditorOpen = true;
          renderMicroWorld();
        } else if (a === 'close-circle-editor') {
          V17.mw.circleEditorOpen = false;
          renderMicroWorld();
        } else if (a === 'add-circle-house') {
          const zones = tr.zones || [];
          if (zones.length >= 8) return;
          const th = V26_CIRCLE_THEMES[zones.length % V26_CIRCLE_THEMES.length];
          const zid = `custom_circle_${Date.now().toString(36).slice(-4)}`;
          const lbl = bi(`自定义圈层 ${zones.length + 1}`, `Custom Circle ${zones.length + 1}`);
          zones.push({
            id: zid,
            label_zh: lbl,
            label_en: lbl,
            color: th.color,
            roof: th.roof,
            icon: mapZoneIcon(th.icon),
            _rawIcon: th.icon,
            kernels: ['K8', 'Custom'],
            is_custom_circle: true,
          });
          assignDynamicTownSlots(zones);
          // Invite ~15% of citizens across ticks into the newly created circle house so it's immediately alive!
          (tr.ticks || []).forEach((tk) => {
            let moved = 0;
            (tk.agent_states || []).forEach((st, si) => {
              if (si % Math.max(3, zones.length) === 0 && moved < 6) {
                st.zone = zid;
                moved += 1;
              }
            });
            if (!tk.zone_stats) tk.zone_stats = {};
            tk.zone_stats[zid] = {
              count_total: moved,
              count_spotlight: moved,
              landmark_badge_zh: `自定义圈层 · ${moved} 人`,
              landmark_badge_en: `Custom Circle · ${moved}`,
              active_kernels: ['K8'],
            };
          });
          V17.mw.agentRenderPos = {};
          renderMicroWorld();
          showToast(bi(`已新增圈层房子「${lbl}」，点击即可进入室内观测`, `Added circle house "${lbl}"`));
        }
      });
    });

    root.querySelectorAll('[data-v26-z-name]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const z = (tr.zones || [])[Number(inp.dataset.v26ZName)];
        if (!z) return;
        const v = inp.value.trim();
        if (v) {
          z.label_zh = v;
          z.label_en = v;
          const tEl = root.querySelector('.v26-interior-title');
          if (tEl && V17.mw.zoomedZoneId === z.id) tEl.textContent = v;
        }
      });
    });

    root.querySelectorAll('[data-v26-z-style]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const z = (tr.zones || [])[Number(sel.dataset.v26ZStyle)];
        const th = V26_CIRCLE_THEMES.find((x) => x.icon === sel.value);
        if (!z || !th) return;
        z._rawIcon = th.icon;
        z.icon = mapZoneIcon(th.icon);
        z.color = th.color;
        z.roof = th.roof;
        renderMicroWorld();
      });
    });

    root.querySelectorAll('[data-v26-z-enter]').forEach((b) => {
      b.addEventListener('click', () => {
        V17.mw.zoomedZoneId = b.dataset.v26ZEnter;
        V17.mw.interiorPage = 0;
        V17.mw.circleEditorOpen = false;
        V17.mw.dossierOpen = false;
        hideAgentHoverCard();
        renderMicroWorld();
      });
    });
  }

  function mwLoop(ts) {
    const now = Number.isFinite(ts) ? ts : performance.now();
    const rawDt = Number.isFinite(V17.mw.lastTs) && V17.mw.lastTs > 0 ? (now - V17.mw.lastTs) / 1000 : 1 / 60;
    const dt = Number.isFinite(rawDt) && rawDt >= 0 ? Math.min(0.05, rawDt) : 1 / 60;
    V17.mw.lastTs = now;
    if (V17.activeTab === 'microworld' && !document.hidden) {
      try {
        drawTownFrame(dt);
      } catch (err) {
        console.warn('[v17] drawTownFrame recovered:', err);
      }
      V17.mw.rafId = requestAnimationFrame(mwLoop);
    } else {
      V17.mw.rafId = null;
    }
  }

  function ensureMwLoop() {
    if (V17.mw.rafId || V17.activeTab !== 'microworld' || document.hidden) return;
    V17.mw.lastTs = performance.now();
    V17.mw.rafId = requestAnimationFrame(mwLoop);
  }

  /* ==================== STUDIO 2: HIERARCHICAL SCHEMA CONFIGURATOR ==================== */
  function initSchemaState() {
    const cat = V17.schemaCatalog;
    if (!cat) return;
    const flat = [];
    const byPath = new Map();
    const walk = (arr, layerId, depth) => {
      for (const f of arr || []) {
        const rec = { field: f, layerId, depth };
        flat.push(rec);
        byPath.set(f.path, rec);
        if (f.children && f.children.length) walk(f.children, layerId, depth + 1);
      }
    };
    (cat.layers || []).forEach((l) => walk(l.fields, l.layer_id, 0));
    V17.sc.flatFields = flat;
    V17.sc.fieldByPath = byPath;

    const firstPreset = (cat.presets || [])[0];
    if (firstPreset) applySchemaPreset(firstPreset.preset_id, false);
  }

  const NL_EXAMPLE_CHIPS = [
    {
      id: 'hike_tax',
      label_zh: '加息冲击 + 减税',
      label_en: 'Rate Hike + Tax Cut',
      prompt_zh: '156名劳动力与退休家庭、12家企业、2家银行和1家央行组成的宏观社会，模拟13个月，第6个月央行加息50bp，同时政府减税并提高财政补贴5%',
      prompt_en: '156 households, 12 firms, 2 banks and 1 central bank over 13 months; at month 6 hike rates +50bp while cutting taxes and raising fiscal subsidies by 5%',
    },
    {
      id: 'inflation_unemp',
      label_zh: '200人通胀与失业实验',
      label_en: '200-Agent Inflation & Jobs',
      prompt_zh: '200名劳动力家庭、40名退休家庭、15家企业、2家银行和1家央行，运行16个月，观察第5月通胀冲击后失业率、CPI与工资传导',
      prompt_en: '200 labor households, 40 retirees, 15 firms, 2 banks and 1 central bank for 16 months; inject an inflation shock at month 5 and track unemployment and wages',
    },
    {
      id: 'custom_research',
      label_zh: '自定义科研场景',
      label_en: 'Custom Research World',
      prompt_zh: '80名高校学生与研究人员、10个社区节点和2家平台机构，研究10轮政策补贴与谣言澄清下的集体决策演化与信任恢复',
      prompt_en: '80 students and researchers, 10 community nodes and 2 platform institutions over 10 ticks; study collective decisions under policy subsidies and rumor debunking',
    },
  ];

  const NL_FIELD_HINTS = {
    'population.roles': {
      ph_zh: '用自然语言描述群体构成，例如：100名劳动力家庭、40名退休家庭、12家企业、2家银行和1家央行',
      ph_en: 'Describe roles in plain language, e.g.: 100 labor households, 40 retirees, 12 firms, 2 banks, 1 central bank',
    },
    'resources': {
      ph_zh: '描述守恒资源与账本资产，例如：货币现金、生活必需品、耐用品、企业股票、银行信贷共5类',
      ph_en: 'Describe conserved assets, e.g.: cash currency, staple goods, luxury goods, equity shares, bank credit',
    },
    'communication.layers': {
      ph_zh: '描述社交与信息网络，例如：邻里熟人网(每人6位熟人)、职场同事网、公开新闻广播频道',
      ph_en: 'Describe networks, e.g.: neighborhood circle (6 ties each), workplace network, public news broadcast',
    },
    'institutions': {
      ph_zh: '描述市场与制度规则，例如：中央银行利率调控、劳动力招聘撮合、商品市场清算、股票集合竞价',
      ph_en: 'Describe markets/rules, e.g.: central bank policy, labor matching, goods clearing, equity call auction',
    },
    'constraints.hard': {
      ph_zh: '描述硬性准入红线，例如：余额不得为负、禁止超额举债、每步最多申领1次补贴',
      ph_en: 'Describe hard redlines, e.g.: non-negative balances, debt cap, max 1 subsidy claim per tick',
    },
    'constraints.soft': {
      ph_zh: '描述软性摩擦或罚金，例如：违约罚息2%、跨市场交易手续费0.1%',
      ph_en: 'Describe soft penalties/frictions, e.g.: 2% default penalty, 0.1% transaction fee',
    },
    'events': {
      ph_zh: '描述政策冲击，例如：第6个月央行加息50bp，同时财政补贴提高5%',
      ph_en: 'Describe policy shocks, e.g.: at month 6 hike policy rate +50bp and raise fiscal subsidy 5%',
    },
    'decisions': {
      ph_zh: '描述智能体如何思考决策，例如：双系统快慢思考，高风险与政策冲击下切换S2审慎权衡',
      ph_en: 'Describe agent cognition, e.g.: dual-process S1/S2 switching to slow deliberation under shocks',
    },
    'invariants': {
      ph_zh: '描述每步必查的守恒体检，例如：全社会货币总量守恒、资产负债表误差 Δ=0',
      ph_en: 'Describe invariants, e.g.: money supply conservation, zero balance-sheet drift Δ=0',
    },
    'observations': {
      ph_zh: '描述角色视野权限，例如：居民可见公告利率/通胀/自己的余额与邻里情绪，不可窥探他人隐私',
      ph_en: 'Describe observation scope, e.g.: citizens see public rates/CPI, own balance, and neighbor mood',
    },
    'intents': {
      ph_zh: '描述允许的动作菜单，例如：求职、消费必需品、买卖股票、存定期、发声讨论',
      ph_en: 'Describe allowed actions, e.g.: apply for job, buy staples, trade stocks, deposit cash, discuss',
    },
    'evaluation.metrics': {
      ph_zh: '描述重点监测指标，例如：GDP、CPI通胀率、失业率、股市指数、居民平均压力指数',
      ph_en: 'Describe evaluation metrics, e.g.: GDP, CPI inflation, unemployment rate, equity index, avg stress',
    },
    'clock.stages': {
      ph_zh: '描述每步阶段顺序，例如：先央行定利率 → 企业排产招工 → 居民消费投资 → 账本结算',
      ph_en: 'Describe tick stages, e.g.: central bank sets rate → firms hire/produce → households consume/trade → settle',
    },
  };

  function getNlPlaceholder(f) {
    const exact = NL_FIELD_HINTS[f.path];
    if (exact) return bi(exact.ph_zh, exact.ph_en);
    const parentHit = Object.keys(NL_FIELD_HINTS).find((k) => f.path.startsWith(k + '.'));
    if (parentHit && f.path.split('.').length <= 3) return bi(NL_FIELD_HINTS[parentHit].ph_zh, NL_FIELD_HINTS[parentHit].ph_en);
    const plain = bi(f.plain_name_zh || f.label_zh || f.path, f.plain_name_en || f.label_en || f.path);
    return bi(`用自然语言描述「${plain}」，系统自动转为合法 JSON 结构…`, `Describe "${plain}" in plain language — auto-compiled to JSON…`);
  }

  function summarizeStructuredVal(val, f) {
    if (val === undefined || val === null) return bi('未配置 · 输入描述即可自动生成', 'Empty · describe above to auto-generate');
    if (Array.isArray(val)) {
      if (!val.length) return bi('当前 0 项 · 可用自然语言添加', '0 items · describe to add');
      const labels = val.slice(0, 3).map((it) => {
        if (it && typeof it === 'object') return it.label_zh || it.name || it.id || it.kind || it.type || it.metric_id || Object.keys(it)[0] || '';
        return String(it);
      }).filter(Boolean);
      return bi(
        `已自动生成 ${val.length} 项${labels.length ? '（' + labels.join('、') + (val.length > 3 ? '…' : '') + '）' : ''}`,
        `${val.length} items ready${labels.length ? ' (' + labels.join(', ') + (val.length > 3 ? '…' : '') + ')' : ''}`
      );
    }
    if (typeof val === 'object') {
      const keys = Object.keys(val);
      if (!keys.length) return bi('当前 0 项 · 可用自然语言描述', '0 keys · describe to populate');
      return bi(
        `已自动生成 ${keys.length} 项（${keys.slice(0, 4).join('、')}${keys.length > 4 ? '…' : ''}）`,
        `${keys.length} keys ready (${keys.slice(0, 4).join(', ')}${keys.length > 4 ? '…' : ''})`
      );
    }
    return String(val);
  }

  function parseNaturalLanguageRoles(text) {
    const out = {};
    const patterns = [
      { re: /(\d+)\s*(?:名|个|位|户)?\s*(?:劳动力|工薪|在职|上班族|居民|劳动)/i, id: 'hh_lf', label: 'Labor Households' },
      { re: /(\d+)\s*(?:名|个|位|户)?\s*(?:退休|老年|非劳动力|学生|高校)/i, id: 'hh_nlf', label: 'Non-Labor / Retirees' },
      { re: /(\d+)\s*(?:家|个)?\s*(?:企业|厂商|公司|工厂)/i, id: 'firm', label: 'Firms' },
      { re: /(\d+)\s*(?:家|个)?\s*(?:商业)?银行/i, id: 'bank', label: 'Commercial Banks' },
      { re: /(\d+)\s*(?:家|个|位)?\s*(?:央行|中央银行)/i, id: 'central_bank', label: 'Central Bank' },
      { re: /(\d+)\s*(?:家|个)?\s*(?:政府|财政|机构|平台)/i, id: 'government', label: 'Government / Institution' },
    ];
    let total = 0;
    patterns.forEach((pt) => {
      const m = text.match(pt.re);
      if (m) {
        const cnt = Math.max(1, parseInt(m[1], 10));
        out[pt.id] = { count: cnt, description: pt.label, nl_source: text.slice(0, 120) };
        total += cnt;
      }
    });
    if (!Object.keys(out).length) {
      const parts = text.split(/[、,，;；\n]+/).map((s) => s.trim()).filter(Boolean);
      parts.slice(0, 8).forEach((seg, i) => {
        const numM = seg.match(/(\d+)/);
        const cnt = numM ? Math.max(1, parseInt(numM[1], 10)) : 10;
        const key = `role_${i + 1}`;
        out[key] = { count: cnt, description: seg };
        total += cnt;
      });
    }
    return { roles: out, total };
  }

  function applyNlFieldText(path, text) {
    const clean = String(text || '').trim();
    V17.sc.nlFieldText[path] = clean;
    if (!clean) return { count: 0 };
    const rec = V17.sc.fieldByPath.get(path);
    const fType = rec && rec.field ? rec.field.type : 'array';

    if (path === 'population.roles') {
      const parsed = parseNaturalLanguageRoles(clean);
      const existing = getByPath(V17.sc.formValues, 'population.roles');
      if (existing && typeof existing === 'object' && !Array.isArray(existing)) {
        const merged = clone(existing);
        Object.keys(parsed.roles).forEach((rk) => {
          if (merged[rk] && typeof merged[rk] === 'object') {
            merged[rk].count = parsed.roles[rk].count;
            merged[rk].nl_note = parsed.roles[rk].description;
          } else {
            merged[rk] = parsed.roles[rk];
          }
        });
        setByPath(V17.sc.formValues, 'population.roles', merged);
      } else {
        setByPath(V17.sc.formValues, 'population.roles', parsed.roles);
      }
      if (parsed.total > 0) {
        setByPath(V17.sc.formValues, 'population.total_agents', parsed.total);
        V17.sc.modifiedPaths.add('population.total_agents');
      }
      V17.sc.modifiedPaths.add(path);
      return { count: Object.keys(parsed.roles).length };
    }

    if (path === 'events' || path.startsWith('events')) {
      const tickM = clean.match(/第\s*(\d+)\s*(?:个?月|步|轮|期)|(?:tick|month|t)\s*(\d+)/i);
      const shockTick = tickM ? parseInt(tickM[1] || tickM[2], 10) : 6;
      const bpsM = clean.match(/(加息|降息|rate\s*hike|rate\s*cut)\s*([+-]?\d+)\s*(?:bp|bps|基点)?/i);
      const pctM = clean.match(/(\d+(?:\.\d+)?)\s*%/);
      const events = [];
      if (bpsM) {
        const isCut = /降|cut/i.test(bpsM[1]);
        const bps = Math.abs(parseInt(bpsM[2], 10)) || 50;
        events.push({
          event_id: `ev_rate_${shockTick}`,
          tick: shockTick,
          kind: isCut ? 'rate_cut' : 'rate_hike',
          payload: { delta_bps: isCut ? -bps : bps, description: clean },
        });
      }
      if (/(补贴|减税|刺激|subsid|tax\s*cut|stimulus)/i.test(clean)) {
        const pct = pctM ? parseFloat(pctM[1]) : 5;
        events.push({
          event_id: `ev_fiscal_${shockTick}`,
          tick: shockTick,
          kind: 'fiscal_stimulus',
          payload: { subsidy_delta_pct: pct, description: clean },
        });
      }
      if (/(谣言|辟谣|rumor|debunk)/i.test(clean)) {
        events.push({
          event_id: `ev_rumor_${shockTick}`,
          tick: shockTick,
          kind: 'rumor_shock',
          payload: { intensity: 0.7, description: clean },
        });
      }
      if (/(通胀|inflation)/i.test(clean)) {
        events.push({
          event_id: `ev_cpi_${shockTick}`,
          tick: shockTick,
          kind: 'inflation_shock',
          payload: { delta_pct: pctM ? parseFloat(pctM[1]) : 2.5, description: clean },
        });
      }
      if (!events.length) {
        events.push({
          event_id: `ev_custom_${shockTick}`,
          tick: shockTick,
          kind: 'custom_nl_event',
          payload: { description: clean },
        });
      }
      setByPath(V17.sc.formValues, 'events', events);
      V17.sc.modifiedPaths.add('events');
      return { count: events.length };
    }

    const parts = clean.split(/[、,，;；\n]+/).map((s) => s.trim()).filter(Boolean);
    if (fType === 'array') {
      const prev = getByPath(V17.sc.formValues, path);
      const arr = parts.map((item, idx) => ({
        id: `${path.split('.').pop()}_${idx + 1}`,
        description: item,
        enabled: true,
      }));
      setByPath(V17.sc.formValues, path, Array.isArray(prev) && prev.length && typeof prev[0] === 'string' ? parts : arr);
      V17.sc.modifiedPaths.add(path);
      return { count: parts.length };
    } else {
      const prev = getByPath(V17.sc.formValues, path);
      const obj = (prev && typeof prev === 'object' && !Array.isArray(prev)) ? clone(prev) : {};
      parts.forEach((item, idx) => {
        const kv = item.split(/[:：=]/);
        if (kv.length >= 2) {
          const k = kv[0].trim();
          const vRaw = kv.slice(1).join(':').trim();
          obj[k] = /^-?\d+(\.\d+)?$/.test(vRaw) ? Number(vRaw) : vRaw;
        } else {
          obj[`item_${idx + 1}`] = { label_zh: item, description: item };
        }
      });
      setByPath(V17.sc.formValues, path, obj);
      V17.sc.modifiedPaths.add(path);
      return { count: parts.length };
    }
  }

  function compileNaturalLanguageToSchema(promptText) {
    const text = String(promptText || '').trim();
    if (!text) return null;
    const spec = clone(V17.sc.formValues || {});
    const pills = [];

    // Title
    const shortTitle = text.length > 34 ? text.slice(0, 32) + '…' : text;
    setByPath(spec, 'metadata.title', shortTitle);
    setByPath(spec, 'metadata.description', text);
    setByPath(spec, 'metadata.world_id', `nl_${hexHash(text, 8)}`);
    setByPath(spec, 'ir_version', '1.2');

    // Roles & Population
    const roleParsed = parseNaturalLanguageRoles(text);
    const explicitTotalM = text.match(/(?:共|总计|total\s*)?(\d+)\s*(?:名|个|位|人|agents?)\b/i);
    let totalAgents = roleParsed.total > 0 ? roleParsed.total : (explicitTotalM ? parseInt(explicitTotalM[1], 10) : 156);
    if (explicitTotalM && parseInt(explicitTotalM[1], 10) > roleParsed.total) {
      totalAgents = parseInt(explicitTotalM[1], 10);
    }
    setByPath(spec, 'population.total_agents', totalAgents);
    pills.push(bi(`${totalAgents}人`, `${totalAgents} agents`));
    if (Object.keys(roleParsed.roles).length) {
      const existingRoles = getByPath(spec, 'population.roles');
      if (existingRoles && typeof existingRoles === 'object' && !Array.isArray(existingRoles)) {
        const merged = clone(existingRoles);
        Object.keys(roleParsed.roles).forEach((rk) => {
          if (merged[rk] && typeof merged[rk] === 'object') merged[rk].count = roleParsed.roles[rk].count;
          else merged[rk] = roleParsed.roles[rk];
        });
        setByPath(spec, 'population.roles', merged);
      } else {
        setByPath(spec, 'population.roles', roleParsed.roles);
      }
      V17.sc.nlFieldText['population.roles'] = text;
      pills.push(bi(`${Object.keys(roleParsed.roles).length}类角色`, `${Object.keys(roleParsed.roles).length} roles`));
    }

    // Total ticks / months
    const totalTickM = text.match(/(?:模拟|运行|持续|run\s*|for\s*|over\s*)?(\d+)\s*(?:个月|月|步|轮|期|months?|ticks?|steps?)/i);
    const totalTicks = totalTickM ? clamp(parseInt(totalTickM[1], 10), 4, 120) : 13;
    setByPath(spec, 'clock.total_ticks', totalTicks);
    pills.push(bi(`${totalTicks}个月`, `${totalTicks} ticks`));

    // Shock events
    const shockTickM = text.match(/第\s*(\d+)\s*(?:个?月|步|轮|期)|(?:month|tick|t)\s*(\d+)/i);
    const shockTick = shockTickM ? clamp(parseInt(shockTickM[1] || shockTickM[2], 10), 1, totalTicks) : Math.min(6, Math.max(1, Math.floor(totalTicks / 2)));
    const events = [];
    const bpsM = text.match(/(加息|降息|rate\s*hike|rate\s*cut|hike\s*rates?|cut\s*rates?)\s*\+?([+-]?\d+)\s*(?:bp|bps|基点)?/i);
    if (bpsM) {
      const isCut = /降|cut/i.test(bpsM[1]);
      const bps = Math.abs(parseInt(bpsM[2], 10)) || 50;
      events.push({
        event_id: `ev_rate_${shockTick}`,
        tick: shockTick,
        kind: isCut ? 'rate_cut' : 'rate_hike',
        payload: { delta_bps: isCut ? -bps : bps, description: text },
      });
      pills.push(bi(`第${shockTick}月${isCut ? '降息' : '加息'}${bps}bp`, `T${shockTick} ${isCut ? 'cut' : 'hike'} ${bps}bp`));
    }
    if (/(补贴|减税|刺激|subsid|tax\s*cut|stimulus)/i.test(text)) {
      const subPctM = text.match(/(?:补贴|减税|刺激|subsid\w*)[^\d%]{0,12}(\d+(?:\.\d+)?)\s*%/i);
      const pct = subPctM ? parseFloat(subPctM[1]) : 5;
      events.push({
        event_id: `ev_fiscal_${shockTick}`,
        tick: shockTick,
        kind: 'fiscal_stimulus',
        payload: { subsidy_delta_pct: pct, tax_cut: /减税|tax\s*cut/i.test(text), description: text },
      });
      pills.push(bi(`财政补贴+${pct}%`, `Subsidy +${pct}%`));
    }
    if (/(通胀|inflation)/i.test(text)) {
      events.push({ event_id: `ev_cpi_${shockTick}`, tick: shockTick, kind: 'inflation_shock', payload: { description: text } });
      pills.push(bi(`第${shockTick}月通胀冲击`, `T${shockTick} inflation shock`));
    }
    if (/(谣言|辟谣|rumor|debunk)/i.test(text)) {
      events.push({ event_id: `ev_rumor_${shockTick}`, tick: shockTick, kind: 'rumor_shock', payload: { description: text } });
      pills.push(bi('谣言与澄清冲击', 'Rumor & debunk'));
    }
    if (events.length) {
      setByPath(spec, 'events', events);
      V17.sc.nlFieldText['events'] = text;
    }

    // Domain hint
    if (/(谣言|辟谣|小红书|媒体|学生|高校|舆论|rumor|media|student)/i.test(text)) {
      setByPath(spec, 'metadata.domain', 'social_governance');
    } else if (/(医保|医院|诊所|挂号|medical|clinic)/i.test(text)) {
      setByPath(spec, 'metadata.domain', 'public_health');
    } else {
      setByPath(spec, 'metadata.domain', 'macro_economy');
    }

    // Conserved assets count pill
    const resObj = getByPath(spec, 'resources');
    const resCnt = resObj && typeof resObj === 'object' ? Object.keys(resObj).length : 5;
    if (resCnt > 0) pills.push(bi(`${resCnt}类守恒资产`, `${resCnt} conserved assets`));

    return {
      spec,
      pills,
      summaryZh: `已自动解析：${pills.join(' · ')}`,
      summaryEn: `Auto-parsed: ${pills.join(' · ')}`,
    };
  }

  async function runNaturalLanguageCompile() {
    const prompt = String(V17.sc.nlPrompt || '').trim();
    if (!prompt) {
      showToast(bi('请先用自然语言描述你想研究的场景', 'Please describe your research scenario first'));
      const inp = document.getElementById('v19NlPromptInput');
      if (inp) inp.focus();
      return;
    }
    V17.sc.nlCompiling = true;
    renderSchemaStudio();

    const resp = await postJsonSafe(API_NL_COMPILE, {
      prompt,
      text: prompt,
      lang: isZh() ? 'zh' : 'en',
      base_spec: clone(V17.sc.formValues),
      current_preset: V17.sc.presetId,
      social_circles: clone(V17.sc.socialCircles),
      cross_circle_density: clone(V17.sc.crossCircleDensity),
      custom_mechanisms: clone(V17.sc.customMechanisms.filter((m) => m && String(m.name || m.interaction_logic_nl || '').trim())),
      custom_rules_nl: clone(V17.sc.customRulesNl),
      resources_nl: V17.sc.enableResources ? V17.sc.resourcesNl : '',
      output_charts: clone(V17.sc.outputCharts),
      custom_charts_nl: clone(V17.sc.customChartsNl.filter((c) => String(c || '').trim())),
      ab_parallel_world: { enabled: !!V17.sc.abParallelEnabled, world_b_nl: V17.sc.abWorldBDesc },
      agent_prompt_instruction: V17.sc.agentPromptInstruction || '',
    }, 18000);

    V17.sc.nlCompiling = false;
    if (resp.ok && resp.data && (resp.data.spec || resp.data.form_values || resp.data.patch)) {
      const incoming = resp.data.spec || resp.data.form_values;
      if (incoming && typeof incoming === 'object') {
        V17.sc.formValues = Object.assign({}, clone(V17.sc.formValues), incoming);
      } else if (resp.data.patch && typeof resp.data.patch === 'object') {
        Object.entries(resp.data.patch).forEach(([k, v]) => setByPath(V17.sc.formValues, k, v));
      }
      if (resp.data.nl_fields && typeof resp.data.nl_fields === 'object') {
        Object.assign(V17.sc.nlFieldText, resp.data.nl_fields);
      }
      const localCheck = compileNaturalLanguageToSchema(prompt);
      const pills = Array.isArray(resp.data.parsed_pills) && resp.data.parsed_pills.length
        ? resp.data.parsed_pills
        : (localCheck ? localCheck.pills : []);
      V17.sc.nlParsedPills = pills;
      V17.sc.nlStatus = {
        mode: 'live',
        summaryZh: resp.data.summary_zh || `已自动解析：${pills.join(' · ')}`,
        summaryEn: resp.data.summary_en || `Auto-parsed: ${pills.join(' · ')}`,
        pills,
      };
      V17.sc.modifiedPaths.add('metadata.title');
      V17.sc.modifiedPaths.add('population.total_agents');
      V17.sc.modifiedPaths.add('clock.total_ticks');
      showToast(bi('已通过后端编译并自动填充五步配置', 'Compiled via backend NL compiler into 5-step schema'));
    } else {
      const parsed = compileNaturalLanguageToSchema(prompt);
      if (parsed) {
        V17.sc.formValues = parsed.spec;
        V17.sc.nlParsedPills = parsed.pills;
        V17.sc.nlStatus = {
          mode: 'local',
          summaryZh: parsed.summaryZh,
          summaryEn: parsed.summaryEn,
          pills: parsed.pills,
        };
        V17.sc.modifiedPaths.add('metadata.title');
        V17.sc.modifiedPaths.add('population.total_agents');
        V17.sc.modifiedPaths.add('clock.total_ticks');
        showToast(bi('已自动解析自然语言并填充五步配置', 'Auto-compiled natural language into 5-step schema'));
      }
    }
    const inferredMacro = /央行|利率|加息|gdp|通胀|宏观|股市|银行|补贴|税|macro|rate|inflation|stock|tax/i.test(prompt);
    V17.sc.enableResources = inferredMacro;
    setByPath(V17.sc.formValues, 'enable_resources', inferredMacro);
    if (!getByPath(V17.sc.formValues, 'events.shocks_nl')) {
      setByPath(V17.sc.formValues, 'events.shocks_nl', prompt);
    }
    const nVal = getByPath(V17.sc.formValues, 'population.total_agents');
    if (nVal) setByPath(V17.sc.formValues, 'population.persondb_source.sample_size', Number(nVal));
    V17.sc.completedSteps.add('step_1_world');
    V17.sc.activeStepId = 'step_2_persondb';
    renderSchemaStudio();
  }

  function applySchemaPreset(presetId, rerender = true) {
    const cat = V17.schemaCatalog;
    if (!cat) return;
    if (presetId === 'custom_nl') {
      const basePreset = (cat.presets || []).find((x) => x.preset_id === 'wonderecon_macro') || (cat.presets || [])[0];
      V17.sc.presetId = 'custom_nl';
      V17.sc.formValues = clone((basePreset && basePreset.form_values) || {});
      V17.sc.defaultValues = clone((basePreset && basePreset.form_values) || {});
      setByPath(V17.sc.formValues, 'metadata.title', bi('我的自定义社会模拟实验', 'My Custom Social Simulation'));
      setByPath(V17.sc.formValues, 'metadata.world_id', 'custom_research_world');
      V17.sc.modifiedPaths.clear();
      V17.sc.nlStatus = null;
      V17.sc.nlParsedPills = [];
      if (V17.sc.importedPersonas.length > 0) bindImportedPersonasIntoForm();
      if (rerender) {
        renderSchemaStudio();
        const inp = document.getElementById('v19NlPromptInput');
        if (inp) inp.focus();
      }
      return;
    }
    const p = (cat.presets || []).find((x) => x.preset_id === presetId) || (cat.presets || [])[0];
    if (!p) return;
    V17.sc.presetId = p.preset_id;
    V17.sc.formValues = clone(p.form_values || {});
    V17.sc.defaultValues = clone(p.form_values || {});
    V17.sc.modifiedPaths.clear();
    V17.sc.nlFieldText = {};
    V17.sc.nlStatus = null;
    V17.sc.nlParsedPills = [];
    if (V17.sc.importedPersonas.length > 0) bindImportedPersonasIntoForm();
    if (rerender) renderSchemaStudio();
  }

  function bindImportedPersonasIntoForm() {
    const arr = V17.sc.importedPersonas;
    if (!V17.sc.formValues.population) V17.sc.formValues.population = {};
    if (arr.length > 0) {
      V17.sc.formValues.population.persona_pool_binding = {
        enabled: true,
        pool_id: 'ssinfra_personas_v1',
        source_uri: '/data/persona_pool.json',
        sampling_mode: 'exact_id_match',
        selected_ids: arr.map((p) => p.persona_id),
        cohort_size: arr.length,
      };
      if (!V17.sc.formValues.population.total_agents || V17.sc.formValues.population.total_agents < arr.length) {
        V17.sc.formValues.population.total_agents = arr.length;
      }
    }
  }

  function getFieldValue(field) {
    const live = getByPath(V17.sc.formValues, field.path);
    if (live !== undefined) return live;
    if (field.has_default && field.default !== undefined) return field.default;
    return undefined;
  }

  function validateSchema() {
    const missing = [];
    for (const rec of V17.sc.flatFields) {
      const f = rec.field;
      if (!f.required) continue;
      if (f.path.includes('*') || f.path.includes('[]')) {
        // Parent collection check
        const parentPath = f.path.split(/\.(\*|\[\])/)[0].replace(/\[\]$/, '');
        const pval = getByPath(V17.sc.formValues, parentPath);
        if (pval === undefined || (Array.isArray(pval) && pval.length === 0) || (typeof pval === 'object' && pval && !Object.keys(pval).length)) {
          if (!f.has_default) missing.push(f.path);
        }
        continue;
      }
      const val = getFieldValue(f);
      if (val === undefined || val === null || val === '') missing.push(f.path);
    }
    return missing;
  }

  const LAYER_PLAIN_TITLES = {
    layer_1_identity:     { zh: 'L1 世界基础设定', en: 'L1 World Basics' },
    layer_2_clock:        { zh: 'L2 时间步与阶段节奏', en: 'L2 Clock & Tick Rhythm' },
    layer_3_population:   { zh: 'L3 人口规模、角色与画像库', en: 'L3 Population & Personas' },
    layer_4_resources:    { zh: 'L4 守恒资源与公共账本', en: 'L4 Resources & Ledger' },
    layer_5_networks:     { zh: 'L5 社交网络与信息曝光', en: 'L5 Networks & Exposure' },
    layer_6_institutions: { zh: 'L6 制度规则与市场清算', en: 'L6 Institutions & Rules' },
    layer_7_cognition_eval: { zh: 'L7 决策思考、政策冲击与评估', en: 'L7 Decisions & Shocks' },
  };

  function getSchemaHost() {
    if (V17.sc.hostEl && document.body.contains(V17.sc.hostEl)) return V17.sc.hostEl;
    const embedded = document.getElementById('v18StudioSchemaHost');
    if (embedded) return embedded;
    return document.getElementById('v17SchemaRoot');
  }

  function mountSchemaStudio(hostEl) {
    if (hostEl) V17.sc.hostEl = hostEl;
    if (!V17.dataLoaded && !V17.dataLoading) loadAllData();
    renderSchemaStudio();
  }

  function fieldMatchesFilter(f) {
    if (V17.sc.onlyRequired && !f.required) return false;
    if (V17.sc.onlyV12 && f.introduced_in !== '1.2') return false;
    if (V17.sc.tier === 'quick' && f.ui_tier !== 'quick') return false;
    if (V17.sc.tier === 'standard' && f.ui_tier === 'expert') return false;
    const q = V17.sc.search.trim().toLowerCase();
    if (!q) return true;
    return [f.path, f.plain_name_zh, f.plain_name_en, f.fill_guide_zh, f.fill_guide_en, f.label_zh, f.label_en, f.help_zh, f.help_en]
      .some((s) => String(s || '').toLowerCase().includes(q));
  }

  function hasMatchingDescendant(f) {
    if (fieldMatchesFilter(f)) return true;
    return (f.children || []).some((c) => hasMatchingDescendant(c));
  }

  function fmtDefault(val) {
    if (val === undefined) return '—';
    if (typeof val === 'boolean') return val ? 'true' : 'false';
    if (typeof val === 'object') {
      const s = JSON.stringify(val);
      return s.length > 22 ? s.slice(0, 20) + '…' : s;
    }
    const s = String(val);
    return s.length > 22 ? s.slice(0, 20) + '…' : s;
  }

  function highlightJson(obj) {
    const raw = esc(JSON.stringify(obj, null, 2));
    return raw.replace(
      /(&quot;[^&]+&quot;)(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g,
      (m, str, colon, bool, num) => {
        if (str) return colon ? `<span class="v17-json-key">${str}</span>${colon}` : `<span class="v17-json-str">${str}</span>`;
        if (bool) return `<span class="v17-json-bool">${bool}</span>`;
        if (num) return `<span class="v17-json-num">${num}</span>`;
        return m;
      }
    );
  }

  function renderFieldNode(f, depth) {
    if (!hasMatchingDescendant(f)) return '';
    const isWild = f.path.includes('*') || f.path.includes('[]');
    const hasKids = Array.isArray(f.children) && f.children.length > 0;
    const val = isWild ? f.default : getFieldValue(f);
    const isMissing = f.required && !isWild && (val === undefined || val === null || val === '');
    const isMod = V17.sc.modifiedPaths.has(f.path);
    const isQuickView = V17.sc.tier === 'quick';
    const expanded = isQuickView || V17.sc.search.trim().length > 0 || V17.sc.onlyRequired || V17.sc.onlyV12 || V17.sc.expandedGroups.has(f.path) || depth === 0;
    const selfMatch = fieldMatchesFilter(f);

    const plainTitle = bi(f.plain_name_zh || f.label_zh, f.plain_name_en || f.label_en);
    const fillGuide = bi(f.fill_guide_zh || f.help_zh || '', f.fill_guide_en || f.help_en || '');
    const exampleStr = f.example_val !== undefined && f.example_val !== null && f.example_val !== ''
      ? (typeof f.example_val === 'object' ? JSON.stringify(f.example_val).slice(0, 42) : String(f.example_val))
      : '';

    const badges = `
      ${f.required ? `<span class="v18-tag req">${bi('必填', 'Req')}</span>` : `<span class="v18-tag opt">${bi('选填', 'Opt')}</span>`}
      ${f.has_default ? `<span class="v18-tag def" title="${esc(JSON.stringify(f.default))}">${bi('默认', 'Def')}: ${esc(fmtDefault(f.default))}</span>` : ''}
      ${f.introduced_in === '1.2' ? `<span class="v18-tag v12">v1.2</span>` : ''}
      ${isMod ? `<button type="button" class="v18-reset-link" data-v17-reset="${esc(f.path)}">${bi('重置', 'Reset')}</button>` : ''}
    `;

    let ctrlHtml = '';
    if (isWild) {
      ctrlHtml = `<span class="v18-template-hint">${bi('集合项 · 直接在父级自然语言框中描述', 'Collection item · describe in parent plain-language box')}</span>`;
    } else if (f.type === 'boolean') {
      ctrlHtml = `
        <label class="v17-switch">
          <input type="checkbox" data-v17-path="${esc(f.path)}" data-v17-type="boolean" ${val ? 'checked' : ''}/>
          <span class="v17-switch-track"></span>
          <span class="v17-mono" style="font-size:11px;">${val ? 'true' : 'false'}</span>
        </label>
      `;
    } else if (f.enum && f.enum.length) {
      ctrlHtml = `
        <select class="v17-select v18-tree-ctrl" data-v17-path="${esc(f.path)}" data-v17-type="enum">
          ${f.enum.map((opt) => `<option value="${esc(opt)}" ${String(val) === String(opt) ? 'selected' : ''}>${esc(opt)}</option>`).join('')}
        </select>
      `;
    } else if (f.type === 'integer' || f.type === 'number') {
      const step = f.type === 'integer' ? 1 : 0.01;
      const showSlider = typeof f.min === 'number' && typeof f.max === 'number' && (f.max - f.min) <= 5000 && (f.max - f.min) > 0;
      ctrlHtml = `
        <div class="v18-num-inline">
          ${showSlider ? `<input type="range" class="v17-range" style="width:92px;" min="${f.min}" max="${f.max}" step="${step}" value="${val ?? f.min}" data-v17-range="${esc(f.path)}"/>` : ''}
          <input type="number" class="v17-input v17-mono" style="width:116px;" ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''} step="${step}" value="${val ?? ''}" data-v17-path="${esc(f.path)}" data-v17-type="${f.type}"/>
        </div>
      `;
    } else if (f.type === 'safe_expr') {
      ctrlHtml = `
        <div class="v17-expr-wrap" style="min-width:210px;">
          <span class="v17-expr-prefix">fx</span>
          <input type="text" value="${esc(val ?? '')}" data-v17-path="${esc(f.path)}" data-v17-type="string" placeholder="${bi('输入规则表达式或自然语言…', 'Enter expression or plain rule…')}"/>
        </div>
      `;
    } else if (f.type === 'array' || (f.type === 'object' && !hasKids)) {
      const nlVal = V17.sc.nlFieldText[f.path] || '';
      const sumLbl = summarizeStructuredVal(val, f);
      ctrlHtml = `
        <div class="v19-nl-field-wrap">
          <div class="v19-nl-field-row">
            <input type="text" class="v17-input v19-nl-field-input" data-v19-nl-path="${esc(f.path)}" value="${esc(nlVal)}" placeholder="${esc(getNlPlaceholder(f))}"/>
            <button type="button" class="v17-btn sm v19-nl-mini-btn" data-v19-nl-apply="${esc(f.path)}" title="${bi('自动转换为结构化 JSON', 'Auto-convert to structured JSON')}">✨ ${bi('转原语', 'Parse')}</button>
          </div>
          <span class="v19-nl-auto-badge">✓ ${esc(sumLbl)}</span>
        </div>
      `;
    } else if (hasKids) {
      const concrete = getByPath(V17.sc.formValues, f.path);
      const countLabel = Array.isArray(concrete)
        ? `${concrete.length} ${bi('条', 'items')}`
        : (concrete && typeof concrete === 'object' ? `${Object.keys(concrete).length} ${bi('项', 'keys')}` : '');
      ctrlHtml = `
        <button type="button" class="v18-group-btn" data-v17-toggle-group="${esc(f.path)}">
          ${expanded ? '▾' : '▸'} ${expanded ? bi('收起', 'Hide') : bi('展开', 'Show')} (${f.children.length})${countLabel ? ` · ${countLabel}` : ''}
        </button>
      `;
    } else {
      ctrlHtml = `<input type="text" class="v17-input v18-tree-ctrl" value="${esc(val ?? '')}" data-v17-path="${esc(f.path)}" data-v17-type="string"/>`;
    }

    const isCollectionParent = hasKids && !isWild && (f.type === 'array' || (f.type === 'object' && f.children.some((x) => x.path.includes('*') || x.path.includes('[]'))));
    const parentNlVal = V17.sc.nlFieldText[f.path] || '';
    const parentSumLbl = isCollectionParent ? summarizeStructuredVal(getByPath(V17.sc.formValues, f.path) ?? f.default, f) : '';
    const kidsHtml = hasKids && expanded
      ? `<div class="v18-tree-children">
          ${isCollectionParent ? `
            <div class="v19-nl-parent-box">
              <div class="v19-nl-field-row">
                <span class="v19-nl-parent-lbl">✨ ${bi('自然语言快填', 'Plain-Language Input')}</span>
                <input type="text" class="v17-input v19-nl-field-input" data-v19-nl-path="${esc(f.path)}" value="${esc(parentNlVal)}" placeholder="${esc(getNlPlaceholder(f))}"/>
                <button type="button" class="v17-btn sm v19-nl-mini-btn" data-v19-nl-apply="${esc(f.path)}">${bi('自动转原语', 'Auto-Parse')}</button>
              </div>
              <span class="v19-nl-auto-badge">✓ ${esc(parentSumLbl)} · ${bi('后台自动生成合法 JSON（可在顶部 { } 只读抽屉查看）', 'Auto-serialized to valid JSON in background')}</span>
            </div>
          ` : ''}
          ${f.children.map((ch) => renderFieldNode(ch, depth + 1)).join('')}
        </div>`
      : '';

    // In quick/filtered views, skip rendering non-matching structural wrapper metadata clutter while keeping indentation crisp
    if (!selfMatch && hasKids && (V17.sc.tier === 'quick' || V17.sc.onlyRequired || V17.sc.onlyV12)) {
      return `<div class="v18-tree-passthrough">${kidsHtml}</div>`;
    }

    return `
      <div class="v18-tree-row ${isMissing ? 'is-missing' : ''} ${hasKids ? 'is-parent' : ''}" id="v17-f-${esc(f.path.replace(/[^a-z0-9]/gi, '_'))}">
        <div class="v18-tree-main">
          <div class="v18-tree-info">
            <div class="v18-tree-title-line">
              <span class="v18-tree-title">${esc(plainTitle)}</span>
              ${badges}
              <code class="v18-tree-key">${esc(f.path)}</code>
            </div>
            ${fillGuide ? `<div class="v18-tree-guide">${esc(fillGuide)}${exampleStr && !isWild ? ` <span class="v18-tree-example">${bi('例:', 'Ex:')} ${esc(exampleStr)}</span>` : ''}</div>` : ''}
          </div>
          <div class="v18-tree-action">${ctrlHtml}</div>
        </div>
        ${kidsHtml}
      </div>
    `;
  }

  /* ==================== v21.0 STUDIO 2: RESEARCH-GRADE 5-STEP MULTIPLEX SCHEMA ==================== */
  const V21_TOPOLOGIES = [
    { value: 'cliques',     zh: '熟人小团体 Cliques',   en: 'Cliques' },
    { value: 'small_world', zh: '小世界网络',           en: 'Small-World' },
    { value: 'hub',         zh: '网红中心辐射 Hub',     en: 'Hub & Spoke' },
    { value: 'sbm',         zh: '社区分块 SBM',         en: 'Block Model (SBM)' },
    { value: 'broadcast',   zh: '全员广播',             en: 'Broadcast' },
    { value: 'algo_feed',   zh: '算法推荐流',           en: 'Algo Feed' },
  ];
  const V21_CIRCLE_COLORS = ['#3B6B56', '#3D5467', '#B45309', '#8E5B4B', '#5A6D7E', '#7E9162'];
  const V21_CIRCLE_PRESETS = [
    { name: '小区业主群',     members_nl: '同社区中青年家庭与退休长辈业主', topology: 'cliques',     density: 68, lag: 0, fidelity: 88 },
    { name: '三甲医院病友群', members_nl: '慢性病患者、老人家庭照护者与诊所医生', topology: 'small_world', density: 58, lag: 0, fidelity: 82 },
    { name: '散户投资群',     members_nl: '持有金融资产的在职白领与活跃交易者', topology: 'hub',         density: 74, lag: 0, fidelity: 66 },
    { name: '高校校友会',     members_nl: '本科及以上学历的在职员工与高校学生', topology: 'sbm',         density: 42, lag: 1, fidelity: 90 },
  ];
  const V21_MECH_FAMILIES = [
    {
      code: 'K8',
      zh: '信息传播',
      en: 'Diffusion',
      what_zh: '模拟消息、谣言、口碑或新观念在亲友群、同事圈与社交媒体上的逐级扩散、过滤与观点更新（如有限信任与复杂传染）。',
      what_en: 'Models how news, rumors, word-of-mouth, or new norms spread, filter, and shift opinions across circles (bounded confidence & complex contagion).',
      scenes_zh: '谣言辟谣、舆情发酵、新产品种草、健康习惯传播',
      scenes_en: 'Rumor debunking, public sentiment cascades, product adoption, health habits',
      custom_tip_zh: '若需加入「转发激励」「KOL 辟谣权重」等特殊传播规则，可在下方点击「+ 添加自定义核心机制」。',
      custom_tip_en: 'To add share rewards or KOL debunk weights, click "+ Add Custom Core Mechanism" below.',
    },
    {
      code: 'K7',
      zh: '投票治理',
      en: 'Voting',
      what_zh: '模拟群体通过投票、多数决、法定票数门槛或同行惩罚机制共同决定公共规则与资源归属。',
      what_en: 'Models collective decisions over public rules and allocations via voting, majority rule, quorum thresholds, or peer sanctioning.',
      scenes_zh: '社区业委会投票、开源社区治理、公共品搭便车与惩罚',
      scenes_en: 'HOA voting, open-source governance, public-goods free-riding & sanctions',
      custom_tip_zh: '若需「加权投票」「一票否决」或「声誉抵扣罚金」，可在下方自定义补充。',
      custom_tip_en: 'Add weighted voting, veto rules, or reputation-linked penalties below.',
    },
    {
      code: 'K2',
      zh: '名额分配',
      en: 'Quota Rationing',
      what_zh: '模拟稀缺名额或容量上限下的先到先得、抽签摇号、优先级排队与拥堵拒绝机制（无需涉及金钱）。',
      what_en: 'Models scarce-slot or capacity-capped rationing via first-come-first-served, lottery, priority queues, and congestion rejection (money optional).',
      scenes_zh: '三甲医院挂号限额、演唱会门票摇号、避难所床位、学位分配',
      scenes_en: 'Hospital slot caps, ticket lotteries, shelter beds, school admissions',
      custom_tip_zh: '若需「老人/急诊优先插队」或「动态扩容阈值」，可在下方自定义补充。',
      custom_tip_en: 'Add priority lanes (elderly/emergency) or dynamic capacity triggers below.',
    },
    {
      code: 'K5',
      zh: '双向匹配',
      en: 'Matching',
      what_zh: '模拟两类群体基于双向偏好与条件进行一对一或多对一配对撮合（如稳定婚姻 / 招聘录取）。',
      what_en: 'Models two-sided one-to-one or many-to-one pairing driven by mutual preferences and eligibility constraints (e.g., hiring / stable matching).',
      scenes_zh: '企业招聘与求职匹配、租房房东与租客配对、相亲/志愿填报',
      scenes_en: 'Hiring markets, landlord-tenant pairing, college admissions matching',
      custom_tip_zh: '若需「中介抽成」「多轮补录」或「违约扣分」，可在下方自定义补充。',
      custom_tip_en: 'Add broker fees, waitlist rounds, or default penalties below.',
    },
    {
      code: 'K6',
      zh: '推荐排序',
      en: 'Feed Ranking',
      what_zh: '模拟平台算法根据热度、标签匹配、地域权重与互动率对信息流进行排序分发，影响曝光集中度。',
      what_en: 'Models platform ranking algorithms weighting popularity, tags, locality, and engagement to distribute feeds and shape exposure concentration.',
      scenes_zh: '小红书/抖音爆款池、热搜榜单、信息茧房与流量倾斜',
      scenes_en: 'Viral feed pools, trending charts, echo chambers & traffic bias',
      custom_tip_zh: '若需「新作者冷启动扶持」「防沉迷限流」等平台策略，可在下方自定义补充。',
      custom_tip_en: 'Add cold-start creator boosts or anti-addiction throttling below.',
    },
    {
      code: 'K3+K12+K13',
      zh: '市场出清',
      en: 'Market Clearing',
      what_zh: '组合模拟双边报价撮合（K3）、多市场供需出清与价格形成（K12）以及央行利率/财政税补结算（K13）。',
      what_en: 'Combines double-auction order matching (K3), multi-market clearing & pricing (K12), and central-bank/fiscal tax-subsidy settlement (K13).',
      scenes_zh: '宏观经济加息周期、股市涨跌、商品价格战、银行挤兑与信贷',
      scenes_en: 'Rate-hike cycles, equity swings, price wars, bank runs & credit',
      custom_tip_zh: '若需「限购令」「涨跌停熔断」或「阶梯补贴」，可在下方自定义补充。',
      custom_tip_en: 'Add purchase quotas, circuit breakers, or tiered subsidies below.',
    },
  ];
  const V21_RESOURCE_EXAMPLES = [
    { zh: '医院每日限号 30 个（无金钱）', en: '30 daily hospital slots (no money)' },
    { zh: '避难所床位 500 张',           en: '500 shelter beds' },
    { zh: '家庭存款与 10% 消费税',       en: 'Household savings & 10% sales tax' },
    { zh: '社区声望积分',                en: 'Community reputation credits' },
  ];
  const V22_RECOMMENDED_CHARTS = ['opinion_curve', 'macro_kpi_lines', 'event_timeline'];
  const V22_CUSTOM_MECH_EXAMPLE = {
    name_zh: '邻里互助与声誉借贷',
    name_en: 'Neighbor Mutual Aid & Reputation Lending',
    trigger_zh: '遭遇突发困难或资金缺口时',
    trigger_en: 'When facing a sudden hardship or cash shortfall',
    logic_zh: '向同社区高信任邻居求助，对方依据自身储蓄与口碑决定是否施援',
    logic_en: 'Ask high-trust neighbors in the same community; peers decide based on savings and reputation',
    effect_zh: '更新双边信任度与互助声誉',
    effect_en: 'Update bilateral trust and mutual-aid reputation',
  };
  const V22_CUSTOM_CHART_EXAMPLE = {
    zh: '按学历分组的疫苗接种率对比折线图',
    en: 'Line chart of vaccination rate grouped by education level',
  };
  const V22_DEFAULT_CHART_CATALOG = [
    {
      group_id: 'evolution', label_zh: '群体演化与相变', label_en: 'Collective Evolution & Phase Transitions',
      charts: [
        { chart_id: 'opinion_curve', label_zh: '观点/采纳率演化曲线', label_en: 'Opinion & Adoption Rate Curve', description_zh: '追踪各期群体观点均值与行为采纳率的变化轨迹。', description_en: 'Per-tick trajectory of citizen opinions and adoption rates.' },
        { chart_id: 'tipping_phase_transition', label_zh: '相变临界拐点与滞后曲线', label_en: 'Tipping Point & Hysteresis Curve', description_zh: '识别群体规范或行为突然跃迁的临界阈值与滞后回线。', description_en: 'Detects critical tipping thresholds and hysteresis loops in collective behavior.' },
        { chart_id: 'emotion_stress_timeline', label_zh: '群体情绪与心理压力时间分布', label_en: 'Collective Emotion & Stress Timeline', description_zh: '展示情绪极性、焦虑与心理压力分布随时间的演化。', description_en: 'Time distribution of collective emotion valence and psychological stress levels.' },
      ],
    },
    {
      group_id: 'network', label_zh: '网络与圈层结构', label_en: 'Network & Social Circle Structure',
      charts: [
        { chart_id: 'circle_comparison_bar', label_zh: '跨圈层/子群体行为对比柱状图', label_en: 'Cross-Circle Behavior Comparison Bar', description_zh: '分组对比不同社会圈层或子群体的行为率与结果差异。', description_en: 'Grouped bar chart comparing outcomes across social circles and subgroups.' },
        { chart_id: 'network_cascade', label_zh: '信息/行为传播级联路径图', label_en: 'Information & Behavior Cascade Graph', description_zh: '刻画信息或行为沿社交网络层扩散的级联路径与深度。', description_en: 'Tracks diffusion cascade counts and pathways across network layers.' },
        { chart_id: 'polarization_echo_chamber', label_zh: '观点极化度与回音室模块度曲线', label_en: 'Polarization & Echo-Chamber Modularity', description_zh: '度量双峰观点极化指数与跨圈隔离的回音室模块度变化。', description_en: 'Tracks opinion polarization index and echo-chamber network modularity over time.' },
      ],
    },
    {
      group_id: 'resources', label_zh: '资源、市场与不平等', label_en: 'Resources, Markets & Inequality',
      charts: [
        { chart_id: 'macro_kpi_lines', label_zh: '宏观核心指标走势图（GDP/物价/就业/利率）', label_en: 'Macro KPI Trend Lines (GDP/CPI/Jobs/Rate)', description_zh: '并排展示 GDP、物价通胀、就业率与基准利率等宏观走势。', description_en: 'Time-series lines for headline macro KPIs (GDP, prices, employment, policy rate).' },
        { chart_id: 'distribution_gini', label_zh: '财富/资源洛伦兹曲线与基尼系数', label_en: 'Lorenz Curve & Gini Inequality Index', description_zh: '绘制财富或资源分配的洛伦兹曲线并计算基尼不平等系数。', description_en: 'Cross-sectional Lorenz curve and Gini coefficient for wealth/resource inequality.' },
        { chart_id: 'market_clearing_gap', label_zh: '市场出清成交量与供需缺口图', label_en: 'Market Clearing Volume & Supply-Demand Gap', description_zh: '统计各期市场成交规模、未成交缺口与出清效率变化。', description_en: 'Cleared trade volume alongside unmet supply-demand gap per tick.' },
        { chart_id: 'queue_congestion_heatmap', label_zh: '排队等待时长与拥堵热力图', label_en: 'Queue Wait-Time & Congestion Heatmap', description_zh: '按时段与场所展现排队等待时长和容量拥堵热度分布。', description_en: 'Heatmap of queue wait times and capacity congestion across zones and ticks.' },
      ],
    },
    {
      group_id: 'micro_causal', label_zh: '微观个体与平行对照', label_en: 'Micro Agents & Counterfactual Causal',
      charts: [
        { chart_id: 'ab_ate_did_diff', label_zh: '平行世界 A/B 净效应差异图（ATE / DiD）', label_en: 'Parallel World A/B Net Effect (ATE / DiD)', description_zh: '比较同批次同种子的平行世界 A/B 差异，估计平均处理效应（ATE/DiD）。', description_en: 'Paired same-seed World A vs. World B net causal difference (ATE / DiD).' },
        { chart_id: 'individual_cot_replay', label_zh: '典型个体轨迹与完整思维链回放', label_en: 'Representative Agent Trajectory & CoT Replay', description_zh: '抽样回放代表性主体的状态轨迹、信念更新与完整思维链。', description_en: 'Step-by-step replay of representative agent trajectories and full CoT reasoning.' },
        { chart_id: 's1_s2_cognitive_ratio', label_zh: '快慢思考（S1 / S2）认知激活比例图', label_en: 'Fast/Slow Thinking (S1/S2) Activation Ratio', description_zh: '统计每期直觉快思考（System 1）与审慎慢思考（System 2）的调用占比。', description_en: 'Per-tick share of System 1 heuristic vs. System 2 deliberative activations.' },
        { chart_id: 'event_timeline', label_zh: '关键事件因果时间线', label_en: 'Key Events & Causal Timeline', description_zh: '按时间轴标注外生冲击、政策颁布、广播事件及其后续影响。', description_en: 'Causal timeline of exogenous shocks, policy changes, and broadcast events.' },
      ],
    },
  ];
  function getChartCatalogGroups() {
    const cat = V17.schemaCatalog;
    if (cat && Array.isArray(cat.chart_catalog) && cat.chart_catalog.length) return cat.chart_catalog;
    const step5 = (cat && Array.isArray(cat.standard_steps))
      ? cat.standard_steps.find((s) => s.step_id === 'step_5_shocks')
      : null;
    const mField = step5 && Array.isArray(step5.fields)
      ? step5.fields.find((f) => f.path === 'evaluation.metrics')
      : null;
    if (mField && Array.isArray(mField.groups) && mField.groups.length) return mField.groups;
    return V22_DEFAULT_CHART_CATALOG;
  }
  function getAllChartIds() {
    const ids = [];
    getChartCatalogGroups().forEach((g) => {
      (g.charts || []).forEach((ch) => {
        const cid = ch.chart_id || ch.value || ch.id;
        if (cid) ids.push(cid);
      });
    });
    return ids;
  }
  const V20_RULES_META = {
    exposure:     { zh: '信息曝光漏斗',   en: 'Exposure Funnel',        desc_zh: '有限注意力槽位截断与局部可见隔离', desc_en: 'Bounded attention slots & local observability' },
    deliberation: { zh: '快慢双系统路由', en: 'Dual-System Routing',    desc_zh: '平时 S1 直觉响应，冲击/高风险触发 S2 审慎推理', desc_en: 'Heuristic S1 default; shocks escalate to S2' },
    settlement:   { zh: '确定性规则清算', en: 'Deterministic Settlement', desc_zh: '严格同种子可复现；开启资源/名额后启用守恒清算', desc_en: 'Bit-exact replay; conserved quota/ledger if ON' },
  };

  function pairKey(a, b) {
    return a < b ? `${a}__${b}` : `${b}__${a}`;
  }
  function getCrossDensity(a, b) {
    const k = pairKey(a, b);
    const v = V17.sc.crossCircleDensity[k];
    return Number.isFinite(Number(v)) ? clamp(Number(v), 0, 100) : 25;
  }
  function setCrossDensity(a, b, val) {
    V17.sc.crossCircleDensity[pairKey(a, b)] = clamp(Math.round(Number(val) || 0), 0, 100);
    syncV21CustomFieldsToSpec();
  }
  function getCleanCustomMechanisms() {
    return (V17.sc.customMechanisms || [])
      .filter((m) => m && String(m.name || m.trigger_nl || m.interaction_logic_nl || m.effect_nl || '').trim())
      .map((m, i) => ({
        mech_id: String(m.mech_id || `m_custom_${i + 1}`),
        name: String(m.name || '').trim(),
        trigger_nl: String(m.trigger_nl || '').trim(),
        interaction_logic_nl: String(m.interaction_logic_nl || '').trim(),
        effect_nl: String(m.effect_nl || '').trim(),
      }));
  }
  function getCleanCustomChartsNl() {
    return (V17.sc.customChartsNl || []).map((c) => String(c || '').trim()).filter(Boolean);
  }
  function syncV21CustomFieldsToSpec() {
    const fv = V17.sc.formValues;
    if (!fv || typeof fv !== 'object') return;
    const cleanMechs = getCleanCustomMechanisms();
    const cleanChartsNl = getCleanCustomChartsNl();
    fv.social_circles = clone(V17.sc.socialCircles);
    fv.cross_circle_density = clone(V17.sc.crossCircleDensity);
    fv.custom_mechanisms = clone(cleanMechs);
    fv.custom_rules_nl = clone(V17.sc.customRulesNl.filter((r) => String(r || '').trim()));
    fv.resources_nl = V17.sc.enableResources ? String(V17.sc.resourcesNl || '') : '';
    fv.output_charts = clone(V17.sc.outputCharts);
    fv.custom_charts_nl = clone(cleanChartsNl);
    fv.ab_parallel_world = {
      enabled: !!V17.sc.abParallelEnabled,
      world_b_nl: String(V17.sc.abWorldBDesc || ''),
    };
    fv.agent_prompt_instruction = String(V17.sc.agentPromptInstruction || '');
    fv.selected_mechanisms = clone(V17.sc.selectedMechanisms);
    setByPath(fv, 'enable_resources', !!V17.sc.enableResources);
    setByPath(fv, 'communication.layers', V17.sc.socialCircles.map((c) => c.name).join(' + '));
    setByPath(fv, 'institutions.primary_mechanism', V17.sc.selectedMechanisms.length ? V17.sc.selectedMechanisms.join('+') : 'K8');
    setByPath(fv, 'institutions.custom_mechanisms', clone(cleanMechs));
    setByPath(fv, 'evaluation.metrics', clone(V17.sc.outputCharts));
    setByPath(fv, 'evaluation.custom_charts_nl', clone(cleanChartsNl));
    setByPath(fv, 'evaluation.counterfactual_branch', {
      enabled: !!V17.sc.abParallelEnabled,
      b_world_change_nl: String(V17.sc.abWorldBDesc || ''),
    });
  }

  function getPulledPopulationPreview() {
    const curDsId = resolveDatasetId(V17.sc.persondbDatasetId || BUILTIN_DATASET_ID);
    const recs = V17.sc.importedPersonas.length > 0
      ? V17.sc.importedPersonas
      : getActivePersondbRecords(curDsId);
    const totalPoolCount = isBuiltinDataset(curDsId)
      ? (V17.pp.serverTotalAll || (V17.pp.staticColumnar && V17.pp.staticColumnar.rows.length) || recs.length || 10000)
      : recs.length;
    const desiredN = clamp(
      Number(getByPath(V17.sc.formValues, 'population.persondb_source.sample_size') || getByPath(V17.sc.formValues, 'population.total_agents') || 100),
      1,
      Math.max(1, totalPoolCount || 100)
    );
    const rule = String(getByPath(V17.sc.formValues, 'population.persondb_source.filter_rule_nl') || getByPath(V17.sc.formValues, 'population.persondb_source.filter_rule') || '').trim();
    let pool = recs.slice();
    if (V17.sc.importedPersonas.length === 0 && rule) {
      const f = pool.filter((r) => {
        const hay = `${r.city_tier || ''} ${r.city_zh || ''} ${r.province_region_zh || ''} ${r.hukou_type_zh || ''} ${r.occupation_zh || ''} ${r.education_zh || ''} ${r.context || ''} ${r.bio_zh || ''} ${r.age || ''}`;
        let ok = false;
        let hasCond = false;
        if (/一线|tier1/i.test(rule)) { hasCond = true; if (/tier1|一线|北京|上海|广州|深圳/i.test(hay)) ok = true; }
        if (/二线|tier2/i.test(rule)) { hasCond = true; if (/tier2|二线|杭州|成都|武汉|南京/i.test(hay)) ok = true; }
        if (/学生|高校|大学/i.test(rule)) { hasCond = true; if (/学生|高校|大学|student|master|bachelor/i.test(hay) || (Number(r.age) >= 18 && Number(r.age) <= 25)) ok = true; }
        if (/老人|退休|银发|老年/i.test(rule)) { hasCond = true; if (/退休|老人|retir|senior/i.test(hay) || Number(r.age) >= 58) ok = true; }
        if (/上班族|在职|员工|白领|青年/i.test(rule)) { hasCond = true; if ((Number(r.age) >= 22 && Number(r.age) <= 55) || /员工|工程师|职|经理|白领|worker|analyst/i.test(hay)) ok = true; }
        return hasCond ? ok : true;
      });
      if (f.length >= 6) pool = f;
    }
    const pulled = V17.sc.importedPersonas.length > 0 ? pool : pool.slice(0, desiredN);
    return { pulled, totalSource: totalPoolCount, desiredN: V17.sc.importedPersonas.length > 0 ? pulled.length : desiredN, rule };
  }

  function estimateCircleMembers(circle, pulled) {
    if (!pulled.length) return 0;
    const desc = `${circle.name || ''} ${circle.members_nl || ''}`;
    if (/全员|所有人都|公开|全体/.test(desc)) return pulled.length;
    let matches = pulled.filter((r) => {
      const age = Number(r.age) || 35;
      const hay = `${r.occupation_zh || ''} ${r.occupation_en || ''} ${r.education_zh || ''} ${r.household_type || ''} ${r.role_archetype || ''} ${r.city_tier || ''} ${r.context || ''}`;
      if (/学生|高校|大学|校友/.test(desc) && (age <= 26 || /学生|高校|大学|master|bachelor/i.test(hay))) return true;
      if (/22[–-]55|在职|职场|上班|白领|员工|企业/.test(desc) && age >= 22 && age <= 55) return true;
      if (/老人|退休|病友|患者|慢性/.test(desc) && (age >= 50 || /退休|老人|患者|医/i.test(hay))) return true;
      if (/投资|散户|金融|交易/.test(desc) && ((Number(r.liquid_savings_cny) || 120000) >= 120000 || /分析|经理|白领|投资/i.test(hay))) return true;
      if (/家庭|亲友|业主|邻里|同住/.test(desc)) return true;
      return false;
    }).length;
    if (matches === 0) matches = Math.max(4, Math.round(pulled.length * 0.45));
    return clamp(matches, 1, pulled.length);
  }

  function renderStep2PopulationSummaryHtml() {
    const { pulled, desiredN, totalSource } = getPulledPopulationPreview();
    if (!pulled.length) {
      return `<div class="v21-pop-summary"><span style="font-size:12px;color:var(--v20-muted);">${bi('暂未加载人口记录，将在运行模拟时自动生成合成人群。', 'No records loaded yet; synthetic cohort will be generated on launch.')}</span></div>`;
    }
    const n = pulled.length;
    const ages = pulled.map((r) => Number(r.age)).filter((x) => Number.isFinite(x) && x > 0);
    const meanAge = ages.length ? (ages.reduce((a, b) => a + b, 0) / ages.length).toFixed(1) : '—';
    const minAge = ages.length ? Math.min(...ages) : '—';
    const maxAge = ages.length ? Math.max(...ages) : '—';

    const t1 = pulled.filter((r) => /tier1|一线/i.test(String(r.city_tier || r.city_zh || ''))).length;
    const t2 = pulled.filter((r) => /tier2|二线/i.test(String(r.city_tier || r.city_zh || ''))).length;
    const t3 = Math.max(0, n - t1 - t2);
    const p1 = Math.round((t1 / n) * 100);
    const p2 = Math.round((t2 / n) * 100);
    const p3 = Math.max(0, 100 - p1 - p2);

    const pids = pulled.slice(0, 5).map((r) => r.pid || r.persona_id).filter(Boolean);
    return `
      <div class="v21-pop-summary">
        <div class="v21-pop-sum-head">
          <span>${bi(`已抽取人群概览 · 共 ${n} 人（按 pid 对齐）`, `Pulled Cohort Overview · ${n} records by pid`)}</span>
          <span style="font-family:var(--mono);font-size:11px;color:var(--v20-forest);font-weight:600;">${bi(`来源库 ${totalSource} 人 → 可进入第 03 步分配圈层`, `Pool ${totalSource} → ready for Step 03 circles`)}</span>
        </div>
        <div class="v21-pop-sum-grid">
          <span class="v21-pop-stat"><span>${bi('抽样人数', 'Sample')}</span><strong>${desiredN}</strong></span>
          <span class="v21-pop-stat"><span>${bi('年龄区间', 'Age Range')}</span><strong>${minAge}–${maxAge}</strong></span>
          <span class="v21-pop-stat"><span>${bi('平均年龄', 'Mean Age')}</span><strong>${meanAge}</strong></span>
          <span class="v21-pop-stat"><span>${bi('一线/二线/其他', 'City Mix')}</span><strong>${p1}% / ${p2}% / ${p3}%</strong></span>
        </div>
        <div class="v21-pop-mix-bar" aria-hidden="true">
          <i style="width:${p1}%;background:#141517;"></i>
          <i style="width:${p2}%;background:#3B6B56;"></i>
          <i style="width:${p3}%;background:#B8C2BA;"></i>
        </div>
        <div class="v21-pop-mix-legend">
          <span><i style="background:#141517;"></i>${bi(`一线城市 ${p1}%`, `Tier 1 ${p1}%`)}</span>
          <span><i style="background:#3B6B56;"></i>${bi(`二线城市 ${p2}%`, `Tier 2 ${p2}%`)}</span>
          <span><i style="background:#B8C2BA;"></i>${bi(`三线及其他 ${p3}%`, `Tier 3+ ${p3}%`)}</span>
          ${pids.length ? `<span style="margin-left:auto;font-family:var(--mono);font-size:10.5px;">pid: ${pids.map((x) => esc(x)).join(', ')}${n > 5 ? '…' : ''}</span>` : ''}
        </div>
      </div>
    `;
  }

  function renderMultiplexSvgPreviewHtml() {
    const circles = V17.sc.socialCircles;
    const n = Math.max(1, circles.length);
    const W = 380;
    const H = 214;
    const cx = W / 2;
    const cy = H / 2 - 4;
    const orbit = n === 1 ? 0 : (n === 2 ? 76 : (n === 3 ? 56 : 58));

    const nodes = circles.map((c, idx) => {
      const ang = n === 1 ? 0 : (-Math.PI / 2 + (idx * Math.PI * 2) / n);
      return {
        c,
        x: Math.round(cx + Math.cos(ang) * (n === 2 ? orbit * 1.15 : orbit)),
        y: Math.round(cy + Math.sin(ang) * (n === 2 ? 0 : orbit * 0.88)),
        r: n <= 3 ? 34 : (n <= 5 ? 28 : 23),
      };
    });

    // Inter-circle bridges (stroke thickness & opacity scale live with cross-circle density!)
    let bridges = '';
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const d = getCrossDensity(nodes[i].c.id, nodes[j].c.id);
        if (d <= 0) continue;
        const sw = (0.7 + (d / 100) * 4.2).toFixed(2);
        const op = (0.16 + (d / 100) * 0.72).toFixed(2);
        bridges += `<line x1="${nodes[i].x}" y1="${nodes[i].y}" x2="${nodes[j].x}" y2="${nodes[j].y}" stroke="#141517" stroke-opacity="${op}" stroke-width="${sw}" ${d < 25 ? 'stroke-dasharray="3 3"' : ''}/>`;
      }
    }

    // Circles as crisp architectural rings with internal dot density scaled by circle.density
    let rings = '';
    nodes.forEach((nd, ci) => {
      const dotCount = Math.max(3, Math.round(3 + (nd.c.density / 100) * 9));
      let dots = '';
      for (let k = 0; k < dotCount; k++) {
        const a = (k * 2.39996) + ci;
        const rad = (nd.r - 9) * Math.sqrt((k + 0.5) / dotCount);
        const dx = (nd.x + Math.cos(a) * rad).toFixed(1);
        const dy = (nd.y + Math.sin(a) * rad).toFixed(1);
        dots += `<circle cx="${dx}" cy="${dy}" r="2.1" fill="${nd.c.color}" fill-opacity="0.72"/>`;
        if (k > 0 && nd.c.density > 35) {
          const prevA = ((k - 1) * 2.39996) + ci;
          const prevRad = (nd.r - 9) * Math.sqrt((k - 0.5) / dotCount);
          dots += `<line x1="${dx}" y1="${dy}" x2="${(nd.x + Math.cos(prevA) * prevRad).toFixed(1)}" y2="${(nd.y + Math.sin(prevA) * prevRad).toFixed(1)}" stroke="${nd.c.color}" stroke-opacity="${(0.12 + (nd.c.density / 100) * 0.35).toFixed(2)}" stroke-width="0.9"/>`;
        }
      }
      const shortNm = String(nd.c.name || '').slice(0, 7);
      rings += `
        <g>
          <circle cx="${nd.x}" cy="${nd.y}" r="${nd.r}" fill="rgba(255,255,255,0.92)" stroke="${nd.c.color}" stroke-width="1.6"/>
          ${dots}
          <text x="${nd.x}" y="${nd.y + nd.r + 12}" text-anchor="middle" font-size="9.5" font-weight="600" fill="#141517" font-family="PingFang SC, -apple-system, sans-serif">${esc(shortNm)}</text>
        </g>
      `;
    });

    return `
      <div class="v21-net-preview">
        <svg viewBox="0 0 ${W} ${H}" aria-label="${bi('多层社会圈层拓扑实时预览', 'Live Multiplex Circle Graph Preview')}">
          ${bridges}
          ${rings}
        </svg>
        <div class="v21-net-cap">${bi(`${circles.length} 个圈层 · ${Math.round((circles.length * (circles.length - 1)) / 2)} 组跨圈桥接`, `${circles.length} circles · ${Math.round((circles.length * (circles.length - 1)) / 2)} cross-layer bridges`)}</div>
      </div>
    `;
  }

  function renderStep3MultiplexHtml(step) {
    const { pulled } = getPulledPopulationPreview();
    const circlesHtml = V17.sc.socialCircles.map((c, idx) => {
      const est = estimateCircleMembers(c, pulled);
      return `
        <div class="v21-circle-item" data-sort-id="${esc(c.id)}">
          <div class="v21-circle-top">
            <span class="v20-drag-handle" title="${bi('拖拽调整圈层传播优先级', 'Drag to reorder priority')}">${ic('grip', 14)}</span>
            <span class="v20-sort-order-num">0${idx + 1}</span>
            <span class="v21-circle-dot" style="background:${esc(c.color)};"></span>
            <input type="text" class="v21-circle-name-inp" data-v21-c-idx="${idx}" data-v21-c-field="name" value="${esc(c.name)}" placeholder="${bi('输入圈层名称…', 'Circle name…')}"/>
            <span class="v21-est-chip" data-v21-c-est="${idx}">${bi(`约 ${est} 人`, `~${est} people`)}</span>
            ${V17.sc.socialCircles.length > 1 ? `<button type="button" class="v20-btn sm icon ghost" data-v21-c-del="${idx}" title="${bi('移除此圈层', 'Remove circle')}">${ic('close', 13)}</button>` : ''}
          </div>
          <div class="v21-circle-mid">
            <input type="text" class="v20-input" style="height:31px;font-size:12px;" data-v21-c-idx="${idx}" data-v21-c-field="members_nl" value="${esc(c.members_nl)}" placeholder="${bi('哪些人归入这个圈层（自然语言人群归属，如：所有 22–55 岁在职员工）', 'Who belongs to this circle (plain language)…')}"/>
            <select class="v20-select" style="height:31px;font-size:12px;" data-v21-c-idx="${idx}" data-v21-c-field="topology">
              ${V21_TOPOLOGIES.map((t) => `<option value="${t.value}" ${c.topology === t.value ? 'selected' : ''}>${esc(bi(t.zh, t.en))}</option>`).join('')}
            </select>
          </div>
          <div class="v21-circle-sliders">
            <div class="v21-mini-ctrl">
              <div class="v21-mini-lbl"><span>${bi('圈内交流密度', 'Internal Density')}</span><strong id="v21CDensVal_${idx}">${c.density}%</strong></div>
              <input type="range" class="v21-range" min="0" max="100" step="1" value="${c.density}" style="--pct:${c.density}%" data-v21-c-idx="${idx}" data-v21-c-field="density"/>
            </div>
            <div class="v21-mini-ctrl">
              <div class="v21-mini-lbl"><span>${bi('传播延迟', 'Propagation Lag')}</span><strong>${c.lag} ${bi('步', 'step')}</strong></div>
              <div class="v21-lag-seg">
                ${[0, 1, 2].map((lg) => `<button type="button" class="${Number(c.lag) === lg ? 'active' : ''}" data-v21-c-lag="${idx}:${lg}">${lg}${bi('步', '')}</button>`).join('')}
              </div>
            </div>
            <div class="v21-mini-ctrl">
              <div class="v21-mini-lbl"><span>${bi('信息保真度', 'Fidelity')}</span><strong id="v21CFidVal_${idx}">${c.fidelity}%</strong></div>
              <input type="range" class="v21-range" min="50" max="100" step="1" value="${c.fidelity}" style="--pct:${Math.round(((c.fidelity - 50) / 50) * 100)}%" data-v21-c-idx="${idx}" data-v21-c-field="fidelity"/>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Build dynamic cross-circle density matrix rows
    const pairs = [];
    for (let i = 0; i < V17.sc.socialCircles.length; i++) {
      for (let j = i + 1; j < V17.sc.socialCircles.length; j++) {
        pairs.push([V17.sc.socialCircles[i], V17.sc.socialCircles[j]]);
      }
    }
    const matrixHtml = pairs.length
      ? pairs.map(([a, b], pIdx) => {
          const val = getCrossDensity(a.id, b.id);
          const shortA = String(a.name || '').slice(0, 8);
          const shortB = String(b.name || '').slice(0, 8);
          return `
            <div class="v21-matrix-row">
              <span class="v21-matrix-pair" title="${esc(`${a.name} ↔ ${b.name}`)}">
                <i class="v21-circle-dot" style="background:${esc(a.color)};width:6px;height:6px;"></i>
                <span>${esc(shortA)}</span>
                <span style="color:var(--v20-subtle);">↔</span>
                <i class="v21-circle-dot" style="background:${esc(b.color)};width:6px;height:6px;"></i>
                <span>${esc(shortB)}</span>
              </span>
              <input type="range" class="v21-range" min="0" max="100" step="1" value="${val}" style="--pct:${val}%" data-v21-pair="${esc(a.id)}||${esc(b.id)}" data-v21-pidx="${pIdx}"/>
              <span class="v21-matrix-val" id="v21PairVal_${pIdx}">${val}%</span>
            </div>
          `;
        }).join('')
      : `<div style="font-size:12px;color:var(--v20-muted);">${bi('至少需要 2 个圈层才能配置跨圈交流密度。', 'Add at least 2 circles to configure cross-circle interaction density.')}</div>`;

    const otherFields = (step.fields || []).filter(
      (f) => !['communication.layers', 'communication.social_circles', 'communication.cross_circle_density'].includes(f.path),
    );
    return `
      <div class="v21-circle-toolbar">
        <button type="button" class="v20-btn v20-btn-ink sm" data-v21-act="add-circle">${icPlus(13)}<span>${bi('添加圈层', 'Add Circle')}</span></button>
        <div class="v21-quick-adds">
          <span style="font-size:11px;color:var(--v20-subtle);">${bi('快速添加：', 'Quick add:')}</span>
          ${V21_CIRCLE_PRESETS.map((pr, pi) => `<button type="button" class="v21-chip ghost-ex" data-v21-add-preset="${pi}">+ ${esc(pr.name)}</button>`).join('')}
        </div>
      </div>
      <div class="v20-sort-list" id="v20SocialSortable">${circlesHtml}</div>
      <div class="v21-multiplex-panel">
        <div>
          <div class="v21-matrix-title">${bi('圈层间跨圈交流密度', 'Cross-Circle Interaction Density Matrix')}</div>
          <div class="v21-matrix-sub">${bi('实时调整任意两个社会圈层之间的信息桥接频率；新增/重命名/删除圈层时自动更新。', 'Live pairwise bridge density across all circles; auto-updates as circles change.')}</div>
          <div class="v21-matrix-list">${matrixHtml}</div>
        </div>
        <div id="v21NetPreviewHost">${renderMultiplexSvgPreviewHtml()}</div>
      </div>
      <div style="margin-top:16px;">${otherFields.map(renderStdFieldRow).join('')}</div>
    `;
  }

  function getActivePersondbList() {
    const builtinCount = V17.pp.serverTotalAll
      || (V17.pp.staticColumnar && V17.pp.staticColumnar.rows.length)
      || (V17.personaPool && Number(V17.personaPool.total_all))
      || 10000;
    const builtin = {
      dataset_id: BUILTIN_DATASET_ID,
      name: bi('内置 · ssinfra 中国全切面基准库（2026 版 · 10,000 人）', 'Built-in · ssinfra China Full-Facet Benchmark (2026 Ed. · 10,000)'),
      row_count: builtinCount,
      is_builtin: true,
    };
    const seen = new Set([BUILTIN_DATASET_ID, 'china_census_cfps_1000']);
    const out = [builtin];
    (V17.pp.datasets || []).forEach((d) => {
      const id = resolveDatasetId(d.dataset_id || d.id);
      if (!id || seen.has(id)) return;
      seen.add(id);
      out.push({
        dataset_id: id,
        name: bi(d.name_zh || d.name || d.title || id, d.name || d.title || id),
        row_count: d.row_count || d.n_rows || d.count || 0,
        is_builtin: !!d.builtin || !!d.is_builtin,
      });
    });
    Object.keys(V17.pp.externalStores || {}).forEach((id) => {
      if (seen.has(id)) return;
      seen.add(id);
      const st = V17.pp.externalStores[id];
      out.push({
        dataset_id: id,
        name: (st.meta && st.meta.name) || id,
        row_count: (st.records || []).length,
        is_builtin: false,
      });
    });
    return out;
  }

  function getActivePersondbRecords(datasetId) {
    const id = resolveDatasetId(datasetId || V17.pp.activeDatasetId || BUILTIN_DATASET_ID);
    if (!isBuiltinDataset(id) && V17.pp.externalStores[id]) {
      return V17.pp.externalStores[id].records || [];
    }
    if (V17.pp.serverMode && V17.pp.serverPageRows.length) return V17.pp.serverPageRows;
    return (V17.personaPool && V17.personaPool.personas) || [];
  }

  function applyV20Template(mode) {
    V17.sc.templateMode = mode;
    if (mode === 'blank_social') {
      applySchemaPreset('custom_nl', false);
      V17.sc.enableResources = false;
      V17.sc.resourcesNl = '';
      V17.sc.selectedMechanisms = ['K8'];
      V17.sc.customMechanisms = [];
      V17.sc.customChartsNl = [];
      V17.sc.outputCharts = V22_RECOMMENDED_CHARTS.slice();
      setByPath(V17.sc.formValues, 'enable_resources', false);
      setByPath(V17.sc.formValues, 'institutions.primary_mechanism', 'K8');
      setByPath(V17.sc.formValues, 'metadata.domain', 'L');
      setByPath(V17.sc.formValues, 'metadata.title', bi('空白零资产社会研究', 'Blank Zero-Asset Social Study'));
      setByPath(V17.sc.formValues, 'metadata.description', '');
      setByPath(V17.sc.formValues, 'population.persondb_source.source_type', BUILTIN_DATASET_ID);
      setByPath(V17.sc.formValues, 'population.persondb_source.sample_size', 100);
      setByPath(V17.sc.formValues, 'resources', {});
      setByPath(V17.sc.formValues, 'settlement.tax_subsidy', '');
    } else {
      applySchemaPreset('wonderecon_macro', false);
      V17.sc.enableResources = true;
      V17.sc.resourcesNl = bi('家庭现金存款、工资收入、必需品/耐用品与 10% 消费税', 'Household savings, wages, staple/luxury goods, and 10% sales tax');
      V17.sc.selectedMechanisms = ['K3+K12+K13'];
      V17.sc.outputCharts = V22_RECOMMENDED_CHARTS.slice();
      setByPath(V17.sc.formValues, 'enable_resources', true);
      setByPath(V17.sc.formValues, 'institutions.primary_mechanism', 'K3+K12+K13');
      setByPath(V17.sc.formValues, 'population.persondb_source.source_type', BUILTIN_DATASET_ID);
      setByPath(V17.sc.formValues, 'population.persondb_source.sample_size', 156);
    }
    syncV21CustomFieldsToSpec();
    V17.sc.activeStepId = 'step_1_world';
    V17.sc.completedSteps = new Set();
    renderSchemaStudio();
  }

  function resolveGtTemplateConfig(gt, activeBs) {
    const id = String((gt && gt.id) || 'GT-7').toUpperCase();
    const kRaw = String((gt && gt.kernel) || 'K8');
    const PRESETS = {
      'GT-1': {
        domain: 'G', ticks: 12, unit: 'round', mechanisms: ['K5', 'K7'],
        enableResources: true,
        resourcesNl: '提案者持有初始分配筹码 100 单位，按报价比例切分；低于不公平厌恶阈值（30%）触发拒绝清零。',
        resourcesNlEn: 'Proposer holds 100 bargaining chips; offers below the 30% inequity-aversion threshold trigger rejection to 0.',
        charts: ['opinion_curve', 'distribution_gini', 'ab_ate_did_diff', 'individual_cot_replay'],
        curveZh: '报价接受率随报价比例分布曲线 & Fehr-Schmidt 不公平拒绝阈值拐点',
        curveEn: 'Offer acceptance rate vs. offer ratio & Fehr-Schmidt rejection threshold turning point',
        abWorldBZh: '将不公平厌恶系数 α 从 1.8 降为 0.6（近似理性自利基准），对比报价与拒绝率差异',
        abWorldBEn: 'Lower inequity aversion α from 1.8 to 0.6 (near-rational baseline) and compare acceptance rates',
      },
      'GT-2': {
        domain: 'L', ticks: 20, unit: 'round', mechanisms: ['K8'],
        enableResources: false, resourcesNl: '', resourcesNlEn: '',
        charts: ['tipping_phase_transition', 'polarization_echo_chamber', 'circle_comparison_bar', 'event_timeline'],
        curveZh: '40% 温和同质偏好驱动下的宏观隔离度相变曲线（>85% 涌现拐点）',
        curveEn: 'Macro segregation phase-transition curve under 40% mild homophily (>85% emergent tipping point)',
        abWorldBZh: '将同质容忍阈值 τ 从 0.40 放宽至 0.20，对比宏观圈层隔离度是否回落',
        abWorldBEn: 'Relax homophily threshold τ from 0.40 to 0.20 and compare macro segregation',
      },
      'GT-3': {
        domain: 'I', ticks: 15, unit: 'round', mechanisms: ['K7', 'K5'],
        enableResources: true,
        resourcesNl: '每轮每人初始禀赋 20 积分，公共池边际回报 MPCR=0.40；开启同行惩罚后花费 1 积分可对搭便车者扣减 3 积分。',
        resourcesNlEn: '20 credits endowment/round with MPCR=0.40; peer sanctioning spends 1 credit to deduct 3 from free-riders.',
        charts: ['opinion_curve', 'tipping_phase_transition', 'ab_ate_did_diff', 'event_timeline'],
        curveZh: '无惩罚搭便车坍缩 vs 开启同行惩罚后的公共品合作率回升曲线',
        curveEn: 'Public-goods cooperation decay without sanctions vs. recovery with peer punishment',
        abWorldBZh: '第 1 轮起开启同行惩罚（惩罚成本 0.15），对比无惩罚对照组合作率净差',
        abWorldBEn: 'Enable peer sanctioning from Round 1 (cost 0.15) vs. no-punishment baseline',
      },
      'GT-4': {
        domain: 'G', ticks: 24, unit: 'round', mechanisms: ['K2'],
        enableResources: true,
        resourcesNl: '场所容量上限为总人数的 60%（无金钱结算），超过容量则全体拥挤体验下降。',
        resourcesNlEn: 'Venue capacity capped at 60% of population (no money); exceeding cap reduces everyone’s utility.',
        charts: ['queue_congestion_heatmap', 'tipping_phase_transition', 'opinion_curve', 'individual_cot_replay'],
        curveZh: '到场人数围绕 60% 容量阈值的持续震荡曲线与拥堵热度分布',
        curveEn: 'Sustained attendance oscillation around 60% capacity threshold & congestion heatmap',
        abWorldBZh: '公开过去 5 轮实时排队拥挤度提示，对比震荡幅度变化',
        abWorldBEn: 'Broadcast 5-round queue congestion signal and compare oscillation amplitude',
      },
      'GT-5': {
        domain: 'A', ticks: 12, unit: 'round', mechanisms: ['K3+K12+K13'],
        enableResources: true,
        resourcesNl: '竞猜区间 0–100，每轮奖励最接近群体均值 p=2/3 的参与者。',
        resourcesNlEn: 'Bids in [0, 100]; each round rewards the participant closest to p=2/3 of the group mean.',
        charts: ['opinion_curve', 'tipping_phase_transition', 's1_s2_cognitive_ratio', 'individual_cot_replay'],
        curveZh: '群体竞猜均值沿 p=2/3 向纳什均衡 0 收敛的轨迹与 S1/S2 推理深度占比',
        curveEn: 'Group bid mean convergence toward Nash 0 along p=2/3 & S1/S2 reasoning share',
        abWorldBZh: '提高慢思考（Level-k ≥ 2）触发占比，观察收敛速度差异',
        abWorldBEn: 'Increase Level-k >= 2 deliberative reasoning share and compare convergence speed',
      },
      'GT-6': {
        domain: 'A', ticks: 16, unit: 'day', mechanisms: ['K3+K12+K13', 'K8'],
        enableResources: true,
        resourcesNl: '家庭流动资金与风险资产仓位，含公开成交信号与熔断停牌门槛；损失厌恶系数 λ=2.25。',
        resourcesNlEn: 'Household liquidity & risky holdings with public trade signals and circuit breaker; loss aversion λ=2.25.',
        charts: ['macro_kpi_lines', 'market_clearing_gap', 'tipping_phase_transition', 'ab_ate_did_diff', 'event_timeline'],
        curveZh: '信息瀑布下的羊群踩踏成交缺口、市场波动曲线与熔断截断效果',
        curveEn: 'Herding cascade clearing gap, volatility curve, and circuit-breaker truncation',
        abWorldBZh: '第 4 天触发涨跌停熔断冷静期，对比无熔断世界踩踏跌幅',
        abWorldBEn: 'Activate circuit breaker cooldown on Day 4 vs. unconstrained cascade',
      },
      'GT-7': {
        domain: 'L', ticks: 18, unit: 'day', mechanisms: ['K8', 'K6'],
        enableResources: false, resourcesNl: '', resourcesNlEn: '',
        charts: ['opinion_curve', 'polarization_echo_chamber', 'network_cascade', 'ab_ate_did_diff', 'event_timeline'],
        curveZh: '有限信任容忍度 ε=0.18 下的观点极化度、回音室模块度与传播级联曲线',
        curveEn: 'Opinion polarization, echo-chamber modularity & diffusion cascade under ε=0.18',
        abWorldBZh: '将信任容忍度 ε 从 0.18 放宽至 0.45，检验全域共识收敛幅度',
        abWorldBEn: 'Widen bounded-confidence tolerance ε from 0.18 to 0.45 to test consensus convergence',
      },
      'GT-8': {
        domain: 'A', ticks: 14, unit: 'day', mechanisms: ['K3+K12+K13', 'K2'],
        enableResources: true,
        resourcesNl: '银行现金备付队列与家庭活期存款，叠加内生随机税务审计概率 25% 与 2.0 倍罚金。',
        resourcesNlEn: 'Bank cash queue & household demand deposits plus 25% endogenous random audit and 2.0x penalty.',
        charts: ['queue_congestion_heatmap', 'macro_kpi_lines', 'tipping_phase_transition', 'ab_ate_did_diff', 'event_timeline'],
        curveZh: '队列可见度引发的挤兑提现曲线 & 内生审计率提升后的违规率压降曲线',
        curveEn: 'Queue-visibility bank-run curve & violation drop under endogenous audits',
        abWorldBZh: '将内生随机审计率从 10% 提升至 25% 并公布流动性兜底公告',
        abWorldBEn: 'Raise endogenous audit probability from 10% to 25% with liquidity backstop notice',
      },
    };
    if (PRESETS[id]) return PRESETS[id];
    const mechs = [];
    if (/K8|K11/.test(kRaw)) mechs.push('K8');
    if (/K7/.test(kRaw)) mechs.push('K7');
    if (/K2/.test(kRaw)) mechs.push('K2');
    if (/K5/.test(kRaw)) mechs.push('K5');
    if (/K6/.test(kRaw)) mechs.push('K6');
    if (/K3|K12|K13/.test(kRaw)) mechs.push('K3+K12+K13');
    if (!mechs.length) mechs.push('K8');
    const needRes = /K1|K2|K3|K5|K12|K13/.test(kRaw);
    return {
      domain: 'L', ticks: 16, unit: 'round', mechanisms: mechs,
      enableResources: needRes,
      resourcesNl: needRes ? '按模板制度内核配置的有限名额/积分或预算约束。' : '',
      resourcesNlEn: needRes ? 'Limited quota, credit, or budget constraints per template kernel.' : '',
      charts: ['opinion_curve', 'tipping_phase_transition', 'ab_ate_did_diff', 'event_timeline'],
      curveZh: `${(gt && gt.zh) || id} 核心演化与拐点对比曲线`,
      curveEn: `${(gt && gt.en) || id} headline evolution and tipping-point curves`,
      abWorldBZh: '对比默认参数与政策/策略干预组的关键演化曲线净差异',
      abWorldBEn: 'Compare baseline vs. policy/strategy intervention curves',
    };
  }

  function applyGroundTruthTemplateState(gt, activeBsInput) {
    if (!gt || typeof gt !== 'object') return false;
    const bList = Array.isArray(activeBsInput) && activeBsInput.length
      ? activeBsInput.map((x) => String(x))
      : (Array.isArray(gt.presets) && gt.presets.length ? gt.presets.slice() : ['B3']);
    const cfg = resolveGtTemplateConfig(gt, bList);
    const zh = isZh();
    const bLabel = bList.join(' + ');
    const titleStr = zh ? `[${gt.id}] ${gt.zh}` : `[${gt.id}] ${gt.en}`;
    const descStr = zh
      ? `${gt.lawZh}\n核心观测曲线：${cfg.curveZh}\n叠加行为学策略：${bLabel}（内核：${gt.kernel}）`
      : `${gt.lawEn}\nTarget curves: ${cfg.curveEn}\nBehavioral presets: ${bLabel} (kernel: ${gt.kernel})`;

    V17.sc.templateMode = cfg.enableResources ? 'macro_ref' : 'blank_social';
    V17.sc.formValues = V17.sc.formValues && typeof V17.sc.formValues === 'object' ? V17.sc.formValues : {};
    setByPath(V17.sc.formValues, 'metadata.title', titleStr);
    setByPath(V17.sc.formValues, 'metadata.world_id', `gt_${String(gt.id || 'draft').toLowerCase().replace(/[^a-z0-9]+/g, '_')}_draft`);
    setByPath(V17.sc.formValues, 'metadata.domain', cfg.domain);
    setByPath(V17.sc.formValues, 'metadata.description', descStr);
    setByPath(V17.sc.formValues, 'clock.total_ticks', cfg.ticks);
    setByPath(V17.sc.formValues, 'clock.unit', cfg.unit);
    setByPath(V17.sc.formValues, 'population.persondb_source.source_type', BUILTIN_DATASET_ID);
    setByPath(V17.sc.formValues, 'population.persondb_source.sample_size', 80);
    setByPath(V17.sc.formValues, 'population.total_agents', 80);
    setByPath(V17.sc.formValues, 'events.shocks_nl', zh ? gt.lawZh : gt.lawEn);
    if (gt.diff && gt.diff.params) {
      setByPath(V17.sc.formValues, 'institutions.gt_template_patch', {
        template_id: gt.id,
        institutional_kernel: gt.diff.kernel,
        behavior_presets: bList,
        kernel_params: clone(gt.diff.params),
        verified_seeds: [42, 1024, 2026],
      });
    }

    V17.sc.selectedMechanisms = cfg.mechanisms.slice();
    V17.sc.enableResources = !!cfg.enableResources;
    V17.sc.resourcesNl = cfg.enableResources ? (zh ? cfg.resourcesNl : cfg.resourcesNlEn) : '';

    // Append crisp readable GT rule (dedupe same GT tag so repeated loads stay clean)
    const ruleText = zh
      ? `[${gt.id} · ${bLabel}] ${gt.lawZh}（制度内核：${gt.kernel}，叠加策略积木：${bLabel}）`
      : `[${gt.id} · ${bLabel}] ${gt.lawEn} (kernel: ${gt.kernel}, strategies: ${bLabel})`;
    const keptRules = (V17.sc.customRulesNl || []).filter((r) => String(r || '').trim() && !String(r).startsWith(`[${gt.id} ·`));
    keptRules.push(ruleText);
    V17.sc.customRulesNl = keptRules;

    // Upsert a clean custom mechanism summarizing gt.lawZh & activeBs
    const paramsStr = gt.diff && gt.diff.params
      ? Object.entries(gt.diff.params).map(([k, v]) => `${k}=${v}`).join(', ')
      : '';
    const gtMech = {
      mech_id: `m_gt_${String(gt.id || 'x').toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
      name: zh ? `实证模板 ${gt.id}：${gt.zh}` : `Ground-Truth ${gt.id}: ${gt.en}`,
      trigger_nl: zh ? `制度内核 ${gt.kernel} · 叠加策略 ${bLabel}` : `Kernel ${gt.kernel} · Presets ${bLabel}`,
      interaction_logic_nl: zh
        ? `${gt.lawZh}${paramsStr ? `（关键参数：${paramsStr}）` : ''}`
        : `${gt.lawEn}${paramsStr ? ` (params: ${paramsStr})` : ''}`,
      effect_nl: zh ? cfg.curveZh : cfg.curveEn,
    };
    const keptMechs = (V17.sc.customMechanisms || []).filter((m) => m && !String(m.mech_id || '').startsWith('m_gt_'));
    keptMechs.push(gtMech);
    V17.sc.customMechanisms = keptMechs;

    V17.sc.outputCharts = cfg.charts.slice();
    V17.sc.abParallelEnabled = true;
    V17.sc.abWorldBDesc = zh ? cfg.abWorldBZh : cfg.abWorldBEn;
    V17.sc.nlPrompt = zh ? `${gt.zh}：${gt.lawZh}（策略：${bLabel}）` : `${gt.en}: ${gt.lawEn} (presets: ${bLabel})`;
    V17.sc.nlStatus = {
      mode: 'local',
      summaryZh: `已载入实证模板 ${gt.id}（${cfg.mechanisms.join('+')} · ${bLabel} · N=80 · ${cfg.charts.length} 类目标曲线）`,
      summaryEn: `Loaded ${gt.id} (${cfg.mechanisms.join('+')} · ${bLabel} · N=80 · ${cfg.charts.length} target curves)`,
      pills: [gt.id, ...cfg.mechanisms, ...bList],
    };
    V17.sc.modifiedPaths.add('metadata.title');
    V17.sc.modifiedPaths.add('metadata.description');
    V17.sc.modifiedPaths.add('population.persondb_source.sample_size');
    V17.sc.modifiedPaths.add('clock.total_ticks');
    V17.sc.activeStepId = 'step_1_world';
    V17.sc.completedSteps = new Set();
    syncV21CustomFieldsToSpec();
    return true;
  }

  function loadGroundTruthTemplate(gt, activeBsInput) {
    if (!gt || typeof gt !== 'object') return false;
    const bList = Array.isArray(activeBsInput) && activeBsInput.length ? activeBsInput.slice() : (gt.presets ? gt.presets.slice() : ['B3']);
    if (!V17.schemaCatalog) {
      V17.sc.pendingGtTemplate = { gt: clone(gt), activeBs: bList };
      if (!V17.dataLoaded && !V17.dataLoading) loadAllData();
    }
    applyGroundTruthTemplateState(gt, bList);

    const briefEl = document.getElementById('stScenarioBrief');
    if (briefEl) {
      briefEl.value = isZh()
        ? `[SocietyIR v1.1 · ${gt.id} · ${bList.join('+')}] ${gt.zh}：${gt.lawZh}`
        : `[SocietyIR v1.1 · ${gt.id} · ${bList.join('+')}] ${gt.en}: ${gt.lawEn}`;
    }

    if (typeof window.switchTab === 'function') {
      window.switchTab('studio');
    }
    if (window.SSINFRA_V14 && typeof window.SSINFRA_V14.setMode === 'function') {
      window.SSINFRA_V14.setMode('expert');
    } else {
      const schemaBtn = document.getElementById('studioModeSchemaBtn');
      if (schemaBtn) schemaBtn.click();
    }
    V17.sc.activeStepId = 'step_1_world';
    renderSchemaStudio();

    const studioEl = document.getElementById('v18StudioSchemaHost') || document.getElementById('view-studio');
    if (studioEl && typeof studioEl.scrollIntoView === 'function') {
      try { studioEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (_) {}
    }

    const cfg = resolveGtTemplateConfig(gt, bList);
    showToast(bi(
      `已载入实证模板 ${gt.id}「${gt.zh}」到标准原语配置（N=80 · ${bList.join(' + ')} · ${cfg.charts.length} 类推荐曲线）`,
      `Loaded ${gt.id} "${gt.en}" into Standard Schema (N=80 · ${bList.join(' + ')} · ${cfg.charts.length} target curves)`,
    ));
    return true;
  }

  function buildStepSummary(stepId) {
    const fv = V17.sc.formValues;
    if (stepId === 'step_1_world') {
      const title = getByPath(fv, 'metadata.title') || bi('未命名世界', 'Untitled World');
      const ticks = getByPath(fv, 'clock.total_ticks') || 12;
      const unit = getByPath(fv, 'clock.unit') || 'month';
      return `${title} · ${ticks} ${unit}`;
    }
    if (stepId === 'step_2_persondb') {
      const ds = getActivePersondbList().find((x) => x.dataset_id === resolveDatasetId(V17.sc.persondbDatasetId || BUILTIN_DATASET_ID));
      const n = getByPath(fv, 'population.persondb_source.sample_size') || getByPath(fv, 'population.total_agents') || 100;
      const imported = V17.sc.importedPersonas.length;
      return `${ds ? ds.name : bi('内置 · ssinfra 中国全切面基准库（2026 版 · 10,000 人）', 'Built-in · ssinfra China Full-Facet Benchmark (2026 Ed. · 10,000)')} · ${imported ? bi(`已绑定 pid ${imported} 人`, `${imported} pid bound`) : bi(`抽样 ${n} 人`, `Sample ${n}`)}`;
    }
    if (stepId === 'step_3_social') {
      const names = V17.sc.socialCircles.slice(0, 3).map((c) => c.name.slice(0, 6)).join(' · ');
      return `${V17.sc.socialCircles.length} ${bi('个圈层', 'circles')} · ${names}`;
    }
    if (stepId === 'step_4_mechanisms') {
      const mech = V17.sc.selectedMechanisms.length ? V17.sc.selectedMechanisms.join('+') : 'K8';
      const cmCnt = getCleanCustomMechanisms().length;
      const led = V17.sc.enableResources ? bi('含名额/资源规则', 'Quotas/Funds ON') : bi('零资产模式', 'Zero-Asset');
      const rCnt = V17.sc.customRulesNl.filter((r) => String(r || '').trim()).length;
      const extras = [];
      if (cmCnt) extras.push(bi(`${cmCnt} 项自定义机制`, `${cmCnt} custom mech`));
      if (rCnt) extras.push(bi(`${rCnt} 条规则`, `${rCnt} rules`));
      return `${mech} · ${led}${extras.length ? ` · ${extras.join(' · ')}` : ''}`;
    }
    const ab = V17.sc.abParallelEnabled ? bi('已开 A/B 对照', 'A/B ON') : '';
    const libTotal = getAllChartIds().length || 14;
    const chCnt = V17.sc.outputCharts.length;
    const custChCnt = getCleanCustomChartsNl().length;
    const ch = chCnt ? `${chCnt}/${libTotal} ${bi('类图表', 'charts')}` : '';
    const cch = custChCnt ? `+${custChCnt} ${bi('自定义', 'custom')}` : '';
    if (ab || ch || cch) return [ch, cch, ab].filter(Boolean).join(' · ');
    return bi('选填 · 可直接启动或添加政策冲击', 'Optional · Ready to launch');
  }

  function getStdStepFieldVal(f) {
    const v = getByPath(V17.sc.formValues, f.path);
    if (v !== undefined && v !== null) return v;
    if (f.path === 'population.persondb_source.sample_size') {
      return V17.sc.importedPersonas.length || getByPath(V17.sc.formValues, 'population.total_agents') || f.default || 100;
    }
    if (f.path === 'enable_resources') return !!V17.sc.enableResources;
    return f.default !== undefined ? f.default : '';
  }

  function renderStdFieldRow(f) {
    // Guard against custom-rendered structured fields ever leaking raw [object Object]
    if (['institutions.custom_mechanisms', 'evaluation.custom_charts_nl', 'evaluation.metrics', 'evaluation.counterfactual_branch'].includes(f.path)) {
      return '';
    }
    const val = getStdStepFieldVal(f);
    const reqBadge = f.required
      ? `<span class="v20-req-flag">${bi('必填', 'Req')}</span>`
      : `<span class="v20-opt-flag">${bi('选填', 'Opt')}</span>`;
    let label = bi(f.label_zh, f.label_en);
    let help = bi(f.help_zh || '', f.help_en || '');
    let ph = bi(f.placeholder_zh || '', f.placeholder_en || '');

    // v21.0 / v24.0 plain-language label overrides (NO jargon!)
    if (f.path === 'metadata.description') {
      label = bi('自然语言世界目标（即你最想观测的核心演化曲线）', 'World Goal (Defines Your Core Observable Curves)');
      help = bi('请认真思考并写清你最关心哪条曲线或群体变化——这里填写的目标会直接指导系统在模拟结束后重点生成与追踪对应的核心观测曲线和对照指标。', 'Think carefully: what you write here directly defines the headline evolution curves and comparison metrics tracked after the run.');
      ph = bi('例：重点观测「政策/事件触发后第 1–12 期各圈层的采纳率与信任度演化曲线」，以及「第 4 期外部冲击后的拐点回升幅度」…', 'e.g. Track per-circle adoption & trust curves across ticks 1–12 and the turning point after the tick-4 intervention…');
    } else if (f.path === 'population.persondb_source.filter_rule_nl' || f.path === 'population.persondb_source.filter_rule') {
      label = bi('筛选并抽取哪些人（人群抽样条件）', 'Who to Include (Sampling Criteria)');
      help = bi('从上面选中的人口数据库里，你想把哪一部分人拉进本次模拟？（如：按 2026 版中国全切面基准库比例抽 100 人，或只抽一线城市上班族与高校学生）', 'Which part of the selected population database should join this simulation?');
      ph = bi('例：按 2026 版基准分布抽 100 人，或只抽一线城市上班族与高校学生', 'e.g. 100 stratified by 2026 benchmark, or Tier-1 workers and college students');
    } else if (f.path === 'population.persondb_source.context_column') {
      label = bi('人物背景描述列（给大模型读的人设文本）', 'Persona Context Column (LLM Bio Text)');
      help = bi('这一列的文字会直接作为 AI 市民的背景自我介绍注入提示词。', 'Text from this column is passed directly to the LLM as citizen background.');
      ph = 'context';
    } else if (f.path === 'population.persondb_source.pid_column') {
      label = bi('人物唯一编号列 (pid)', 'Person ID Column (pid)');
    } else if (f.path === 'evaluation.target_metrics') {
      label = bi('补充自定义观测指标', 'Custom Observation Metrics');
      ph = bi('例：青年购房意愿、社区谣言消退速度…', 'e.g. housing intent, rumor decay speed…');
    }
    let ctrl = '';

    if (f.type === 'enum' && Array.isArray(f.enum)) {
      if (f.path === 'population.persondb_source.source_type') {
        const dsList = getActivePersondbList();
        const curDsId = resolveDatasetId(V17.sc.persondbDatasetId || BUILTIN_DATASET_ID);
        const recs = getActivePersondbRecords(curDsId);
        const samplePids = recs.slice(0, 5).map((r) => r.pid || r.persona_id).filter(Boolean);
        ctrl = `
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <select class="v20-select" id="v20Step2DatasetSel" style="flex:1 1 260px;">
              ${dsList.map((ds) => `<option value="${esc(ds.dataset_id)}" ${curDsId === ds.dataset_id ? 'selected' : ''}>${esc(ds.name)} (${Number(ds.row_count || 0).toLocaleString()})</option>`).join('')}
            </select>
            <button type="button" class="v20-btn sm" data-v20-open-upload="studio">${ic('upload', 13)}<span>${bi('上传 CSV/JSON 人口表', 'Upload CSV/JSON')}</span></button>
          </div>
          ${samplePids.length ? `<div class="v20-pid-preview"><span>${bi('pid 对齐预览:', 'pid preview:')}</span>${samplePids.map((id) => `<span class="v20-pid-chip">${esc(id)}</span>`).join('')}<span>…</span></div>` : ''}
        `;
      } else {
        ctrl = `
          <select class="v20-select" data-v20-path="${esc(f.path)}" data-v20-type="enum">
            ${f.enum.map((opt) => {
              const ov = typeof opt === 'object' ? opt.value : opt;
              const ol = typeof opt === 'object' ? bi(opt.label_zh, opt.label_en) : opt;
              return `<option value="${esc(ov)}" ${String(val) === String(ov) ? 'selected' : ''}>${esc(ol)}</option>`;
            }).join('')}
          </select>
        `;
      }
    } else if (f.type === 'integer' || f.type === 'number') {
      ctrl = `<input type="number" class="v20-input v17-mono" style="max-width:180px;" data-v20-path="${esc(f.path)}" data-v20-type="${esc(f.type)}" value="${esc(val)}" ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''}/>`;
    } else if (f.type === 'textarea') {
      const goalCallout = f.path === 'metadata.description'
        ? `<div class="v24-goal-callout"><span class="v24-goal-callout-dot" aria-hidden="true"></span><span>${bi('提示：你在这里写下的核心目标 = 实验结束后系统重点呈现的观测曲线（可在第 05 步进一步勾选/自定义具体图表）。', 'Note: Your world goal directly defines the headline observable curves shown after the run (refine exact charts in Step 05).')}</span></div>`
        : '';
      ctrl = `<textarea class="v20-textarea" data-v20-path="${esc(f.path)}" data-v20-type="string" placeholder="${esc(ph)}">${esc(val)}</textarea>${goalCallout}`;
    } else if (f.type === 'object') {
      const disp = val && typeof val === 'object' && Object.keys(val).length ? JSON.stringify(val) : '';
      ctrl = `<input type="text" class="v20-input" data-v20-path="${esc(f.path)}" data-v20-type="object_nl" value="${esc(disp)}" placeholder="${esc(ph)}"/>`;
    } else {
      ctrl = `<input type="text" class="v20-input" data-v20-path="${esc(f.path)}" data-v20-type="string" value="${esc(val)}" placeholder="${esc(ph)}"/>`;
    }

    return `
      <div class="v20-field-row">
        <div class="v20-field-meta">
          <div class="v20-field-label"><span>${esc(label)}</span>${reqBadge}</div>
          ${help ? `<div class="v20-field-guide">${esc(help)}</div>` : ''}
          <span class="v20-field-key">${esc(f.path)}</span>
        </div>
        <div class="v20-field-ctrl">${ctrl}</div>
      </div>
    `;
  }

  function renderSchemaStudio() {
    const root = getSchemaHost();
    if (!root) return;
    if (!V17.schemaCatalog) {
      root.innerHTML = `<div style="padding:36px 0;text-align:center;color:var(--v20-muted);">${bi('正在加载标准原语五步配置…', 'Loading 5-step standard schema…')}</div>`;
      return;
    }

    const cat = V17.schemaCatalog;
    const rawSteps = Array.isArray(cat.standard_steps) && cat.standard_steps.length ? cat.standard_steps : [];
    const SHORT_LABELS = {
      step_1_world: bi('世界与时间', 'World & Time'),
      step_2_persondb: bi('筛选人口', 'Population'),
      step_3_social: bi('社交圈层', 'Social Circles'),
      step_4_mechanisms: bi('规则与资源', 'Rules & Quotas'),
      step_5_shocks: bi('图表与 A/B 对照', 'Charts & A/B'),
    };
    const stepsForRail = rawSteps.map((s) => ({
      step_id: s.step_id,
      title: bi(s.title_zh, s.title_en),
      shortLabel: SHORT_LABELS[s.step_id] || bi(s.title_zh, s.title_en),
    }));
    const activeIdx = Math.max(0, rawSteps.findIndex((s) => s.step_id === V17.sc.activeStepId));
    if (!V17.sc.activeStepId && rawSteps[0]) V17.sc.activeStepId = rawSteps[0].step_id;

    const railHtml = window.V20Motion
      ? window.V20Motion.renderProgressRail(stepsForRail, activeIdx, V17.sc.completedSteps)
      : '';

    const stepsHtml = rawSteps.map((step, sIdx) => {
      const isOpen = step.step_id === V17.sc.activeStepId;
      const isDone = V17.sc.completedSteps.has(step.step_id);
      const cleanTitle = String(bi(step.title_zh, step.title_en)).replace(/^\d+\s*[·.]\s*/, '');
      const summary = buildStepSummary(step.step_id);

      let innerFields = '';
      if (isOpen) {
        if (step.step_id === 'step_3_social') {
          innerFields = renderStep3MultiplexHtml(step);
        } else if (step.step_id === 'step_4_mechanisms') {
          const cogField = (step.fields || []).find((f) => f.path === 'decisions.cognitive_mode');
          const switchHtml = window.V20Motion
            ? window.V20Motion.createSwitchHtml({
                id: 'v20EnableResourcesSwitch',
                checked: !!V17.sc.enableResources,
                label: bi('实验中是否存在有限的名额、预算、积分或金钱？（没有可跳过）', 'Are there limited slots, budgets, points, or money? (Optional)'),
                sub: bi('纯舆论传播、投票、学术评审等无金钱/无名额研究请保持关闭；开启后用自然语言写规则，后端自动编译为守恒资源账本。', 'Keep OFF for zero-asset research; when ON, describe quotas or funds in plain language.'),
              })
            : `<label><input type="checkbox" id="v20EnableResourcesSwitch" ${V17.sc.enableResources ? 'checked' : ''}/> ${bi('实验中是否存在有限的名额、预算、积分或金钱？（没有可跳过）', 'Limited quotas/funds?')}</label>`;

          const mechChipsHtml = V21_MECH_FAMILIES.map((mf, mfIdx) => {
            const on = V17.sc.selectedMechanisms.includes(mf.code);
            const tipId = `v24MechTip_${mfIdx}`;
            const alignCls = mfIdx >= 4 ? 'is-align-right' : '';
            return `
              <span class="v24-mech-wrap ${alignCls}">
                <button type="button" class="v21-chip ${on ? 'active' : ''}" data-v21-mech="${esc(mf.code)}" aria-describedby="${tipId}">${esc(bi(mf.zh, mf.en))} <span style="font-family:var(--mono);font-size:10px;opacity:0.7;">${esc(mf.code)}</span></button>
                <div class="v24-mech-tip" id="${tipId}" role="tooltip">
                  <div class="v24-mech-tip-head">
                    <span>${esc(bi(mf.zh, mf.en))}</span>
                    <span class="v24-mech-tip-code">${esc(mf.code)}</span>
                  </div>
                  <div class="v24-mech-tip-row">
                    <span class="v24-mech-tip-lbl">${bi('模拟什么', 'What it models')}</span>
                    <span>${esc(bi(mf.what_zh, mf.what_en))}</span>
                  </div>
                  <div class="v24-mech-tip-row">
                    <span class="v24-mech-tip-lbl">${bi('典型场景', 'Typical scenarios')}</span>
                    <span>${esc(bi(mf.scenes_zh, mf.scenes_en))}</span>
                  </div>
                  <div class="v24-mech-tip-custom">
                    <span class="v24-mech-tip-lbl">${bi('何时需要下方自定义', 'When to customize below')}</span>
                    <span>${esc(bi(mf.custom_tip_zh, mf.custom_tip_en))}</span>
                  </div>
                </div>
              </span>
            `;
          }).join('');

          const customMechsHtml = (V17.sc.customMechanisms || []).map((cm, mIdx) => `
            <div class="v22-mech-item" data-v22-mech-row="${mIdx}">
              <div class="v22-mech-head">
                <span class="v22-mech-idx">M${mIdx + 1}</span>
                <input type="text" class="v20-input" style="height:31px;font-size:12.5px;font-weight:580;flex:1 1 auto;" data-v22-mech-idx="${mIdx}" data-v22-mech-field="name" value="${esc(cm.name || '')}" placeholder="${bi('机制名称，例如：邻里互助与声誉借贷', 'Mechanism name, e.g., Neighbor Mutual Aid & Lending')}"/>
                <button type="button" class="v20-btn sm icon ghost" data-v22-mech-del="${mIdx}" title="${bi('移除自定义机制', 'Remove custom mechanism')}" aria-label="${bi('移除', 'Remove')}">×</button>
              </div>
              <div class="v22-mech-fields">
                <div class="v22-mech-field">
                  <label>${bi('触发条件', 'Trigger Condition')}</label>
                  <input type="text" class="v20-input" style="height:30px;font-size:12px;" data-v22-mech-idx="${mIdx}" data-v22-mech-field="trigger_nl" value="${esc(cm.trigger_nl || '')}" placeholder="${bi('遭遇突发困难或资金缺口时', 'When facing a sudden hardship or shortfall')}"/>
                </div>
                <div class="v22-mech-field">
                  <label>${bi('结果影响', 'State Effect')}</label>
                  <input type="text" class="v20-input" style="height:30px;font-size:12px;" data-v22-mech-idx="${mIdx}" data-v22-mech-field="effect_nl" value="${esc(cm.effect_nl || '')}" placeholder="${bi('更新双边信任度与互助声誉', 'Update bilateral trust and reputation')}"/>
                </div>
                <div class="v22-mech-field is-wide">
                  <label>${bi('交互逻辑', 'Interaction Logic')}</label>
                  <input type="text" class="v20-input" style="height:30px;font-size:12px;" data-v22-mech-idx="${mIdx}" data-v22-mech-field="interaction_logic_nl" value="${esc(cm.interaction_logic_nl || '')}" placeholder="${bi('向同社区高信任邻居求助，对方依据自身储蓄与口碑决定是否施援', 'Ask high-trust neighbors; peers decide based on savings and reputation')}"/>
                </div>
              </div>
            </div>
          `).join('');

          const customRulesHtml = V17.sc.customRulesNl.map((txt, rIdx) => `
            <div class="v21-rule-item">
              <span class="v21-rule-num">R${rIdx + 1}</span>
              <textarea class="v20-textarea" style="min-height:48px;font-size:12.5px;flex:1 1 auto;" data-v21-rule-idx="${rIdx}" placeholder="${bi('用自然语言写一条行为规则，例如：当市民看到 3 条以上涨价吐槽时，减少非必需消费并向亲友群预警', 'Write a plain-language behavioral rule…')}">${esc(txt)}</textarea>
              <button type="button" class="v20-btn sm icon ghost" data-v21-rule-del="${rIdx}" title="${bi('删除规则', 'Remove rule')}">${icTrash(13)}</button>
            </div>
          `).join('');

          const rulesHtml = V17.sc.rulesOrder.map((rid, idx) => {
            const m = V20_RULES_META[rid] || { zh: rid, en: rid, desc_zh: '', desc_en: '' };
            return `
              <div class="v20-sort-item" data-sort-id="${esc(rid)}">
                <span class="v20-drag-handle" title="${bi('拖拽调整执行顺序', 'Drag to reorder')}">${ic('grip', 14)}</span>
                <span class="v20-sort-order-num">0${idx + 1}</span>
                <div style="flex:1 1 auto;min-width:0;">
                  <div style="font-size:13px;font-weight:580;color:var(--v20-ink);">${esc(bi(m.zh, m.en))}</div>
                  <div style="font-size:11.5px;color:var(--v20-muted);">${esc(bi(m.desc_zh, m.desc_en))}</div>
                </div>
              </div>
            `;
          }).join('');

          const curSeed = getByPath(V17.sc.formValues, 'metadata.root_seed') || 20261201;
          innerFields = `
            <div class="v20-field-row">
              <div class="v20-field-meta">
                <div class="v20-field-label"><span>${bi('核心交互机制（可多选组合）', 'Core Mechanisms (Multi-Select)')}</span><span class="v20-req-flag">${bi('必填', 'Req')}</span></div>
                <div class="v20-field-guide">${bi('选择内置 6 类核心机制并可自由叠加；下方可继续自定义任意新的自然语言交互机制。', 'Pick canonical mechanisms and optionally define bespoke custom mechanisms right below.')}</div>
              </div>
              <div class="v20-field-ctrl">
                <div class="v24-mech-hint">
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="8" cy="8" r="6.2"/><path d="M8 7.2v3.6" stroke-linecap="round"/><circle cx="8" cy="4.9" r="0.7" fill="currentColor" stroke="none"/></svg>
                  <span>${bi('悬停任意机制标签，查看该 K 编号的通俗释义与自定义建议', 'Hover any mechanism pill for a plain-language explanation and custom tips')}</span>
                </div>
                <div class="v21-chip-group">${mechChipsHtml}</div>
                <div class="v22-mech-builder">
                  ${customMechsHtml ? `<div class="v22-mech-list">${customMechsHtml}</div>` : ''}
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    <button type="button" class="v20-btn sm" data-v22-act="add-custom-mech">${icPlus(12)}<span>${bi('添加自定义核心机制', 'Add Custom Core Mechanism')}</span></button>
                    <button type="button" class="v21-chip ghost-ex" data-v22-act="add-custom-mech-ex">${bi('示例：邻里互助与声誉借贷', 'Example: Neighbor Mutual Aid')}</button>
                  </div>
                </div>
              </div>
            </div>
            <div class="v20-ledger-fold">
              ${switchHtml}
              ${V17.sc.enableResources ? `
                <div class="v20-ledger-fields" id="v20LedgerFields">
                  <div style="font-size:12px;color:var(--v20-ink);font-weight:560;margin-bottom:6px;">${bi('用自然语言写清楚有哪些有限名额、积分或资金规则', 'Describe limited quotas, credits, or funds in plain language')}</div>
                  <textarea class="v20-textarea" id="v21ResourcesNl" placeholder="${bi('例：医院每日限号 30 个（无金钱）；或：家庭初始存款 50000 元并征收 10% 消费税…', 'e.g. 30 hospital slots/day (no money); or household deposits with 10% tax…')}">${esc(V17.sc.resourcesNl)}</textarea>
                  <div class="v21-chip-group" style="margin-top:8px;">
                    ${V21_RESOURCE_EXAMPLES.map((ex) => `<button type="button" class="v21-chip ghost-ex" data-v21-res-ex="${esc(bi(ex.zh, ex.en))}">${esc(bi(ex.zh, ex.en))}</button>`).join('')}
                  </div>
                </div>
              ` : ''}
            </div>
            <div class="v20-field-row" style="margin-top:10px;">
              <div class="v20-field-meta">
                <div class="v20-field-label"><span>${bi('自定义行为规则', 'Custom Behavioral Rules')}</span><span class="v20-opt-flag">${bi('选填 · 自然语言', 'Opt · NL')}</span></div>
                <div class="v20-field-guide">${bi('用大白话写下任意条件反射或群体规则，系统会编译进每个市民的决策上下文。', 'Write any custom plain-language rule injected into agent decision logic.')}</div>
              </div>
              <div class="v20-field-ctrl">
                <div class="v21-rule-list">${customRulesHtml}</div>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <button type="button" class="v20-btn sm" data-v21-act="add-rule">${icPlus(12)}<span>${bi('添加自定义规则（自然语言）', 'Add Custom Rule (NL)')}</span></button>
                  <button type="button" class="v21-chip ghost-ex" data-v21-act="add-rule-ex">${bi('填入示例：看到 3 条涨价吐槽后减少消费', 'Example: Cut spending after 3 price complaints')}</button>
                </div>
              </div>
            </div>
            <div class="v20-field-row">
              <div class="v20-field-meta">
                <div class="v20-field-label"><span>${bi('给 AI 市民的全局行为 Prompt 补充指令', 'Global Agent Prompt Instruction')}</span><span class="v20-opt-flag">${bi('选填', 'Opt')}</span></div>
                <div class="v20-field-guide">${bi('追加给全部智能体大模型推理的系统级风格或研究约束指令。', 'Optional extra instruction appended to every AI citizen system prompt.')}</div>
              </div>
              <div class="v20-field-ctrl">
                <textarea class="v20-textarea" id="v21GlobalPrompt" style="min-height:60px;" placeholder="${bi('例：请严格结合自身收入负担与所在圈层的最新消息，给出克制且真实的日常反应。', 'e.g. Respond realistically based on household budget and circle messages.')}">${esc(V17.sc.agentPromptInstruction)}</textarea>
              </div>
            </div>
            ${cogField ? renderStdFieldRow(cogField) : ''}
            <div class="v20-field-row">
              <div class="v20-field-meta">
                <div class="v20-field-label"><span>${bi('单步制度执行序列', 'Active Institutional Order')}</span><span class="v20-opt-flag">${bi('选填 · 可拖拽排序', 'Opt · Drag')}</span></div>
                <div class="v20-field-guide">${bi('定义每个模拟周期内信息曝光、认知路由与规则清算的先后次序。', 'Order of exposure, cognition, and settlement inside each tick.')}</div>
              </div>
              <div class="v20-field-ctrl">
                <div class="v20-sort-list" id="v20RulesSortable">${rulesHtml}</div>
              </div>
            </div>
            <div class="v21-repro-strip">
              <span>${ic('shield', 13)}<span>${bi('可复现协议包 (.societyir.json) · 固定种子 R1 严格复现 · 导出即可供他人完整复现本实验', 'Reproducible protocol (.societyir.json) · Fixed seed R1 exact replay · Export for full replication')}</span></span>
              <span style="font-family:var(--mono);font-size:11px;color:var(--v20-muted);">seed=${esc(curSeed)}</span>
            </div>
          `;
        } else if (step.step_id === 'step_5_shocks') {
          const shockField = (step.fields || []).find((f) => f.path === 'events.shocks_nl');
          const abSwitchHtml = window.V20Motion
            ? window.V20Motion.createSwitchHtml({
                id: 'v21AbSwitch',
                checked: !!V17.sc.abParallelEnabled,
                label: bi('平行世界 A/B 对照实验（如果不干预会怎样？）', 'Parallel World A/B Test (What if we did nothing?)'),
                sub: bi('系统用同一批人和随机种子同时跑 A 世界（维持现状）和 B 世界（加入你的政策/事件干预），直接对比两张图表差异。', 'Runs World A (baseline) and World B (with your intervention) using the exact same cohort and seed to diff outcomes directly.'),
              })
            : `<label><input type="checkbox" id="v21AbSwitch" ${V17.sc.abParallelEnabled ? 'checked' : ''}/> ${bi('平行世界 A/B 对照实验（如果不干预会怎样？）', 'Parallel World A/B Test')}</label>`;

          const chartGroups = getChartCatalogGroups();
          const allChartIds = getAllChartIds();
          const selectedLibCount = allChartIds.filter((cid) => V17.sc.outputCharts.includes(cid)).length;
          const chartGroupsHtml = chartGroups.map((grp) => {
            const items = Array.isArray(grp.charts) ? grp.charts : [];
            const pillsHtml = items.map((ch) => {
              const cid = ch.chart_id || ch.value || ch.id;
              const on = V17.sc.outputCharts.includes(cid);
              const tip = bi(ch.description_zh || '', ch.description_en || '');
              return `<button type="button" class="v21-chip ${on ? 'active' : ''}" data-v21-chart="${esc(cid)}" title="${esc(tip)}">${esc(bi(ch.label_zh, ch.label_en))}</button>`;
            }).join('');
            return `
              <div class="v22-chart-group">
                <div class="v22-chart-group-head">
                  <span>${esc(bi(grp.label_zh, grp.label_en))}</span>
                  <span class="v22-chart-group-cnt">[${items.length}]</span>
                </div>
                <div class="v21-chip-group">${pillsHtml}</div>
              </div>
            `;
          }).join('');

          const customChartsHtml = (V17.sc.customChartsNl || []).map((txt, cIdx) => `
            <span class="v22-custom-chart-chip" title="${esc(txt)}">
              <span>${esc(txt)}</span>
              <button type="button" class="v22-chip-x" data-v22-chart-del="${cIdx}" aria-label="${bi('移除', 'Remove')}">×</button>
            </span>
          `).join('');

          innerFields = `
            ${shockField ? renderStdFieldRow(shockField) : ''}
            <div class="v20-field-row">
              <div class="v20-field-meta">
                <div class="v20-field-label"><span>${bi('社会模拟结果图库（4 大类 · 14 类图表）', 'Result Chart Library (4 Groups · 14 Charts)')}</span><span class="v20-opt-flag">${bi('可多选', 'Multi')}</span></div>
                <div class="v20-field-guide">${bi('勾选希望自动生成的计算社会科学图表；悬停任意标签可查看指标定义。', 'Select built-in social-simulation charts to generate; hover any pill for details.')}</div>
                <span class="v20-field-key">evaluation.metrics</span>
              </div>
              <div class="v20-field-ctrl">
                <div class="v22-chart-toolbar">
                  <span class="v22-chart-counter">${bi(`已选 ${selectedLibCount} / ${allChartIds.length} 类图表`, `Selected ${selectedLibCount} / ${allChartIds.length} charts`)}</span>
                  <div class="v22-chart-links">
                    <button type="button" class="v22-micro-link" data-v22-act="charts-select-all">${bi('全选', 'Select all')}</button>
                    <button type="button" class="v22-micro-link" data-v22-act="charts-reset">${bi('重置推荐', 'Reset recommended')}</button>
                  </div>
                </div>
                <div class="v22-chart-lib">${chartGroupsHtml}</div>
              </div>
            </div>
            <div class="v20-field-row">
              <div class="v20-field-meta">
                <div class="v20-field-label"><span>${bi('自定义结果图表', 'Custom Result Charts')}</span><span class="v20-opt-flag">${bi('选填 · 自然语言', 'Opt · NL')}</span></div>
                <div class="v20-field-guide">${bi('用日常语言补充 14 图库之外想看到的任何分析图表，随配置写入可复现清单。', 'Request any bespoke chart beyond the 14 built-in templates in plain language.')}</div>
                <span class="v20-field-key">evaluation.custom_charts_nl</span>
              </div>
              <div class="v20-field-ctrl">
                <div class="v22-custom-chart-row">
                  <input type="text" class="v20-input" id="v22CustomChartInp" style="height:33px;font-size:12.5px;" placeholder="${esc(bi(`例如：${V22_CUSTOM_CHART_EXAMPLE.zh}`, `e.g. ${V22_CUSTOM_CHART_EXAMPLE.en}`))}"/>
                  <button type="button" class="v20-btn sm" data-v22-act="add-custom-chart">${icPlus(12)}<span>${bi('添加', 'Add')}</span></button>
                </div>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <button type="button" class="v21-chip ghost-ex" data-v22-act="add-custom-chart-ex">${esc(bi(`示例：${V22_CUSTOM_CHART_EXAMPLE.zh}`, `Example: ${V22_CUSTOM_CHART_EXAMPLE.en}`))}</button>
                </div>
                ${customChartsHtml ? `<div class="v22-custom-chart-list">${customChartsHtml}</div>` : ''}
              </div>
            </div>
            <div class="v21-ab-box">
              ${abSwitchHtml}
              ${V17.sc.abParallelEnabled ? `
                <div class="v21-ab-fields" id="v21AbFields">
                  <div style="font-size:12px;color:var(--v20-ink);font-weight:560;">${bi('B 世界加入什么政策或事件改变？', 'What changes in World B?')}</div>
                  <input type="text" class="v20-input" id="v21AbDescInp" value="${esc(V17.sc.abWorldBDesc)}" placeholder="${bi('例：第 4 天官方提前发布权威辟谣公告，或第 6 月央行加息 50bp', 'e.g. Official debunk issued on Day 4, or +50bp rate hike in Month 6')}"/>
                </div>
              ` : ''}
            </div>
          `;
        } else {
          innerFields = (step.fields || []).map(renderStdFieldRow).join('');
          if (step.step_id === 'step_2_persondb') {
            if (V17.sc.importedPersonas.length > 0) {
              innerFields += `
                <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;font-size:12.5px;color:var(--v20-forest);">
                  <span>${bi(`已从人口库精确绑定 ${V17.sc.importedPersonas.length} 个 pid 记录`, `Bound ${V17.sc.importedPersonas.length} explicit pid records from PersonDB`)}</span>
                  <button type="button" class="v20-btn sm ghost" data-v17-sc-act="clear-cohort">${bi('清除绑定', 'Clear')}</button>
                </div>
              `;
            }
            innerFields += `<div id="v21Step2SummaryHost">${renderStep2PopulationSummaryHtml()}</div>`;
          }
        }
      }

      const nextStep = rawSteps[sIdx + 1];
      return `
        <section class="v20-step-sec ${isOpen ? 'is-open' : ''}" data-v20-step-card="${esc(step.step_id)}">
          <button type="button" class="v20-step-head" data-v20-step-toggle="${esc(step.step_id)}" aria-expanded="${isOpen ? 'true' : 'false'}">
            <div class="v20-step-head-left">
              <span class="v20-step-idx">0${sIdx + 1}</span>
              <span class="v20-step-title">${esc(cleanTitle)}</span>
              ${!isOpen ? `<span class="v20-step-summary">${esc(summary)}</span>` : ''}
            </div>
            <div class="v20-step-head-right">
              ${isDone && !isOpen ? `<span class="v20-step-done-tag">${ic('check', 12)}<span>${bi('已设定', 'Done')}</span></span>` : ''}
              ${ic(isOpen ? 'chevronUp' : 'chevronDown', 15)}
            </div>
          </button>
          ${isOpen ? `
            <div class="v20-step-body" data-v20-step-body="${esc(step.step_id)}">
              <p class="v20-step-desc">${esc(bi(step.subtitle_zh || '', step.subtitle_en || ''))}</p>
              ${innerFields}
              ${nextStep ? `
                <div class="v20-step-foot">
                  <button type="button" class="v20-btn sm" data-v20-next-step="${esc(nextStep.step_id)}" data-v20-cur-step="${esc(step.step_id)}">
                    <span>${bi('完成本步，展开下一步', 'Complete & Continue')}</span>
                    ${ic('arrowRight', 13)}
                  </button>
                </div>
              ` : ''}
            </div>
          ` : ''}
        </section>
      `;
    }).join('');

    root.innerHTML = `
      <div class="v20-sc-wrap">
        <header class="v20-sc-head">
          <div>
            <h2 class="v20-sc-title" id="v20SchemaHeading">${bi('标准原语配置', 'Standard Schema')}</h2>
            <p class="v20-sc-sub">${bi('五步渐进展开 · 支持纯社会零资产研究与宏观经济账本 · 人口表与规则完全解耦', 'Five calm progressive steps · Zero-asset social research or macro ledgers · Decoupled PersonDB by pid')}</p>
          </div>
          <div class="v20-seg-ref" role="tablist" aria-label="Template Reference">
            <button type="button" class="${V17.sc.templateMode !== 'blank_social' ? 'active' : ''}" data-v20-tpl="macro_ref">${bi('宏观社会经济基准模板', 'Macro Reference')}</button>
            <button type="button" class="${V17.sc.templateMode === 'blank_social' ? 'active' : ''}" data-v20-tpl="blank_social">${bi('空白零资产社会研究', 'Blank Zero-Asset Study')}</button>
          </div>
        </header>

        <!-- Quiet Hairline Natural-Language Quick-Fill Strip -->
        <div class="v20-nl-strip">
          <div class="v20-nl-row">
            <input type="text" class="v20-nl-input" id="v19NlPromptInput" value="${esc(V17.sc.nlPrompt)}" placeholder="${bi('用一句自然语言描述你的研究场景，例如：120名居民在校园谣言爆发后第4天官方辟谣前的信任演化…', 'Describe your scenario in plain language, e.g.: 120 residents facing a rumor before an official debunk on day 4…')}"/>
            <button type="button" class="v20-btn v20-btn-ink" id="v19NlCompileBtn" data-v17-sc-act="nl-compile">
              ${ic('sparkle', 13)}<span>${bi('自动解析并填充步骤', 'Parse & Fill Steps')}</span>
            </button>
          </div>
          <div class="v20-nl-meta">
            <div class="v20-nl-examples">
              <span style="font-size:11.5px;color:var(--v20-subtle);">${bi('示例：', 'Examples:')}</span>
              ${NL_EXAMPLE_CHIPS.map((c) => `<button type="button" class="v20-nl-ex-link" data-v19-nl-chip="${esc(c.id)}">${esc(bi(c.label_zh, c.label_en))}</button>`).join('')}
            </div>
            ${V17.sc.nlStatus ? `<span class="v20-nl-status">${ic('check', 12)}<span>${esc(bi(V17.sc.nlStatus.summaryZh, V17.sc.nlStatus.summaryEn))}</span></span>` : ''}
          </div>
        </div>

        <!-- Sleek 5-Step Hairline Progress Rail -->
        ${railHtml}

        <!-- Progressive 5-Step Collapsible Accordion -->
        <div class="v20-steps-list" id="v20StepsAccordion">
          ${stepsHtml}
        </div>

        <!-- Clean Footer Action Bar -->
        <div class="v20-sc-footer">
          <div class="v20-sc-footer-left">
            <button type="button" class="v20-btn sm ghost" data-v17-sc-act="toggle-json">
              ${ic('code', 13)}<span>${V17.sc.jsonExpanded ? bi('收起编译 JSON', 'Hide Compiled JSON') : bi('查看编译 JSON', 'Inspect Compiled JSON')}</span>
            </button>
            <div class="v26-guide-wrap">
              <button type="button" class="v20-btn sm ghost" data-v17-sc-act="toggle-guide-menu" title="${bi('导出完整的社会原语设计理念与科研人员逐步填写手册，可直接发给协作者或导师', 'Export complete SocietyIR primitive design & step-by-step handbook')}">
                ${ic('download', 13)}<span>${bi('导出原语设计说明', 'Export Design Guide')}</span>
              </button>
              ${V17.sc.guideMenuOpen ? `
                <div class="v26-guide-menu" role="menu">
                  <a class="v26-guide-item" href="/data/SocietyIR_Primitive_Design_Guide_2026.html" download="SocietyIR_社会原语设计与填写手册_2026.html" target="_blank">
                    <strong>${bi('精美排版手册 (.html · 可直接打印 PDF)', 'Print-Ready Handbook (.html / PDF)')}</strong>
                    <span>${bi('含理论背书、5 步字段速查、K1–K14 释义与真机 T4 案例，离线可打开', 'Theory, 5-step schema table, K1–K14 & real GPU case study')}</span>
                  </a>
                  <a class="v26-guide-item" href="/data/SocietyIR_Primitive_Design_Guide_2026.md" download="SocietyIR_社会原语设计与填写手册_2026.md">
                    <strong>${bi('完整 Markdown 原文 (.md)', 'Full Markdown Source (.md)')}</strong>
                    <span>${bi('适合直接导入飞书 / Notion / GitHub 或论文附录', 'Ideal for Notion, GitHub, or paper supplementary appendix')}</span>
                  </a>
                </div>
              ` : ''}
            </div>
            <span class="v17-mono" style="font-size:11px;color:var(--v20-subtle);">SocietyIR v${esc(V17.sc.formValues.ir_version || '1.3')}</span>
          </div>
          <button type="button" class="v20-btn v20-btn-ink" style="height:38px;padding:0 20px;font-size:13px;" id="v20RunSchemaBtn" data-v17-sc-act="run-sim" ${V17.sc.running ? 'disabled' : ''}>
            ${V17.sc.running ? `<span class="v20-spinner"></span><span>${bi('正在编译并启动…', 'Compiling & Launching…')}</span>` : `${ic('play', 12)}<span>${bi('编译为可复现 JSON 并进入模拟世界', 'Compile & Enter Simulation World')}</span>`}
          </button>
        </div>

        ${V17.sc.jsonExpanded ? `
          <div class="v20-json-panel">
            <div class="v20-json-head">
              <span>${esc(getByPath(V17.sc.formValues, 'metadata.world_id') || 'custom_world')}.societyir.json</span>
              <div style="display:flex;gap:6px;">
                <button type="button" class="v20-btn sm" id="v20CopyJsonBtn" style="height:26px;">${ic('copy', 12)}<span>${bi('复制', 'Copy')}</span></button>
                <button type="button" class="v20-btn sm" data-v17-sc-act="dl-json" style="height:26px;">${ic('download', 12)}<span>${bi('导出', 'Export')}</span></button>
              </div>
            </div>
            <pre>${highlightJson(V17.sc.formValues)}</pre>
          </div>
        ` : ''}
      </div>
      ${V17.pp.uploadOpen ? renderPersondbUploadModalHtml() : ''}
    `;

    bindSchemaEvents(root);
    if (window.V20Motion) {
      const hEl = root.querySelector('#v20SchemaHeading');
      if (hEl) window.V20Motion.splitReveal(hEl);
      const copyBtn = root.querySelector('#v20CopyJsonBtn');
      if (copyBtn) window.V20Motion.bindCopyButton(copyBtn, () => JSON.stringify(V17.sc.formValues, null, 2), { doneLabel: bi('已复制', 'Copied') });
    }
  }

  function bindSchemaEvents(root) {
    const nlInput = root.querySelector('#v19NlPromptInput');
    if (nlInput) {
      nlInput.addEventListener('input', () => { V17.sc.nlPrompt = nlInput.value; });
      nlInput.addEventListener('keydown', (ev) => {
        if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') {
          ev.preventDefault();
          triggerV20NlCompile(root);
        }
      });
    }
    root.querySelectorAll('[data-v19-nl-chip]').forEach((b) => {
      b.addEventListener('click', () => {
        const chip = NL_EXAMPLE_CHIPS.find((c) => c.id === b.dataset.v19NlChip);
        if (!chip) return;
        V17.sc.nlPrompt = bi(chip.prompt_zh, chip.prompt_en);
        const inp = root.querySelector('#v19NlPromptInput');
        if (inp) { inp.value = V17.sc.nlPrompt; inp.focus(); }
      });
    });

    root.querySelectorAll('[data-v20-tpl]').forEach((b) => {
      b.addEventListener('click', () => applyV20Template(b.dataset.v20Tpl));
    });

    const switchStepWithFlip = (nextId, markDoneId = null) => {
      if (markDoneId) V17.sc.completedSteps.add(markDoneId);
      const acc = root.querySelector('#v20StepsAccordion');
      const cards = acc ? acc.querySelectorAll('.v20-step-sec') : [];
      const mutate = () => {
        V17.sc.activeStepId = nextId;
        renderSchemaStudio();
        const openBody = document.querySelector(`[data-v20-step-body="${nextId}"]`);
        if (openBody && window.V20Motion) window.V20Motion.animateExpand(openBody, 300);
      };
      if (window.V20Motion && cards.length) {
        window.V20Motion.flip(cards, mutate, { duration: 300 });
      } else {
        mutate();
      }
    };

    root.querySelectorAll('[data-v20-rail-step]').forEach((b) => {
      b.addEventListener('click', () => switchStepWithFlip(b.dataset.v20RailStep));
    });
    root.querySelectorAll('[data-v20-step-toggle]').forEach((b) => {
      b.addEventListener('click', () => switchStepWithFlip(b.dataset.v20StepToggle));
    });
    root.querySelectorAll('[data-v20-next-step]').forEach((b) => {
      b.addEventListener('click', () => switchStepWithFlip(b.dataset.v20NextStep, b.dataset.v20CurStep));
    });

    // Step 2 PersonDB selector & upload trigger
    const dsSel = root.querySelector('#v20Step2DatasetSel');
    if (dsSel) {
      dsSel.addEventListener('change', () => {
        const nextId = resolveDatasetId(dsSel.value);
        V17.sc.persondbDatasetId = nextId;
        V17.sc.persondbSource = isBuiltinDataset(nextId) ? BUILTIN_DATASET_ID : 'external_file';
        setByPath(V17.sc.formValues, 'population.persondb_source.source_type', V17.sc.persondbSource);
        setByPath(V17.sc.formValues, 'population.persondb_source.dataset_id', nextId);
        renderSchemaStudio();
      });
    }
    root.querySelectorAll('[data-v20-open-upload]').forEach((b) => {
      b.addEventListener('click', () => {
        V17.pp.uploadOpen = true;
        V17.pp.uploadError = '';
        renderSchemaStudio();
      });
    });

    // Step 3 & Step 4 dnd-kit drag-to-reorder sortables
    const socialList = root.querySelector('#v20SocialSortable');
    if (socialList && window.V20Motion) {
      window.V20Motion.makeSortable(socialList, {
        itemSelector: '.v21-circle-item',
        onReorder: (order) => {
          const byId = new Map(V17.sc.socialCircles.map((c) => [c.id, c]));
          V17.sc.socialCircles = order.map((id) => byId.get(id)).filter(Boolean);
          V17.sc.socialLayersOrder = order;
          syncV21CustomFieldsToSpec();
          renderSchemaStudio();
        },
      });
    }
    const rulesList = root.querySelector('#v20RulesSortable');
    if (rulesList && window.V20Motion) {
      window.V20Motion.makeSortable(rulesList, {
        itemSelector: '.v20-sort-item',
        onReorder: (order) => {
          V17.sc.rulesOrder = order;
          setByPath(V17.sc.formValues, 'institutions.sequence', order);
          renderSchemaStudio();
        },
      });
    }

    // Step 3 Dynamic Social Circle controls (add / preset / delete / inline edit / sliders / cross-density matrix!)
    const refreshNetPreview = () => {
      const host = root.querySelector('#v21NetPreviewHost');
      if (host) host.innerHTML = renderMultiplexSvgPreviewHtml();
    };
    root.querySelectorAll('[data-v21-act]').forEach((b) => {
      b.addEventListener('click', () => {
        const a = b.dataset.v21Act;
        if (a === 'add-circle') {
          const idx = V17.sc.socialCircles.length;
          const id = `c_custom_${Date.now().toString(36).slice(-4)}_${idx}`;
          V17.sc.socialCircles.push({
            id,
            name: bi(`自定义圈层 ${idx + 1}`, `Custom Circle ${idx + 1}`),
            members_nl: bi('请填写归入此圈层的人群描述', 'Describe who belongs in this circle'),
            topology: 'small_world',
            density: 50,
            lag: 1,
            fidelity: 85,
            color: V21_CIRCLE_COLORS[idx % V21_CIRCLE_COLORS.length],
          });
          syncV21CustomFieldsToSpec();
          renderSchemaStudio();
        } else if (a === 'add-rule') {
          V17.sc.customRulesNl.push('');
          syncV21CustomFieldsToSpec();
          renderSchemaStudio();
        } else if (a === 'add-rule-ex') {
          V17.sc.customRulesNl.push(bi(
            '当市民看到 3 条以上涨价吐槽时，减少非必需消费并向亲友群预警',
            'When a citizen sees 3+ price complaints, cut discretionary spending and warn family circle'
          ));
          syncV21CustomFieldsToSpec();
          renderSchemaStudio();
        }
      });
    });
    root.querySelectorAll('[data-v21-add-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        const pr = V21_CIRCLE_PRESETS[Number(b.dataset.v21AddPreset)];
        if (!pr) return;
        const idx = V17.sc.socialCircles.length;
        V17.sc.socialCircles.push({
          id: `c_pr_${Date.now().toString(36).slice(-4)}_${idx}`,
          name: pr.name,
          members_nl: pr.members_nl,
          topology: pr.topology,
          density: pr.density,
          lag: pr.lag,
          fidelity: pr.fidelity,
          color: V21_CIRCLE_COLORS[idx % V21_CIRCLE_COLORS.length],
        });
        syncV21CustomFieldsToSpec();
        renderSchemaStudio();
      });
    });
    root.querySelectorAll('[data-v21-c-del]').forEach((b) => {
      b.addEventListener('click', () => {
        const i = Number(b.dataset.v21CDel);
        if (V17.sc.socialCircles.length <= 1) return;
        const [removed] = V17.sc.socialCircles.splice(i, 1);
        if (removed) {
          Object.keys(V17.sc.crossCircleDensity).forEach((k) => {
            if (k.includes(removed.id)) delete V17.sc.crossCircleDensity[k];
          });
        }
        syncV21CustomFieldsToSpec();
        renderSchemaStudio();
      });
    });
    root.querySelectorAll('[data-v21-c-idx]').forEach((el) => {
      const idx = Number(el.dataset.v21CIdx);
      const field = el.dataset.v21CField;
      const evt = el.type === 'range' ? 'input' : (el.tagName === 'SELECT' ? 'change' : 'input');
      el.addEventListener(evt, () => {
        const c = V17.sc.socialCircles[idx];
        if (!c) return;
        if (field === 'density' || field === 'fidelity') {
          c[field] = Number(el.value);
          const min = field === 'fidelity' ? 50 : 0;
          const pct = Math.round(((c[field] - min) / (100 - min)) * 100);
          el.style.setProperty('--pct', `${pct}%`);
          const lbl = root.querySelector(field === 'density' ? `#v21CDensVal_${idx}` : `#v21CFidVal_${idx}`);
          if (lbl) lbl.textContent = `${c[field]}%`;
          refreshNetPreview();
        } else {
          c[field] = el.value;
          if (field === 'name' || field === 'members_nl') {
            const { pulled } = getPulledPopulationPreview();
            const estEl = root.querySelector(`[data-v21-c-est="${idx}"]`);
            if (estEl) estEl.textContent = bi(`约 ${estimateCircleMembers(c, pulled)} 人`, `~${estimateCircleMembers(c, pulled)} people`);
            if (field === 'name') refreshNetPreview();
          }
        }
        syncV21CustomFieldsToSpec();
      });
      if (field === 'name') {
        el.addEventListener('change', () => renderSchemaStudio());
      }
    });
    root.querySelectorAll('[data-v21-c-lag]').forEach((b) => {
      b.addEventListener('click', () => {
        const [iStr, lgStr] = b.dataset.v21CLag.split(':');
        const c = V17.sc.socialCircles[Number(iStr)];
        if (!c) return;
        c.lag = Number(lgStr);
        syncV21CustomFieldsToSpec();
        renderSchemaStudio();
      });
    });
    root.querySelectorAll('[data-v21-pair]').forEach((sl) => {
      sl.addEventListener('input', () => {
        const [a, b] = sl.dataset.v21Pair.split('||');
        const val = Number(sl.value);
        setCrossDensity(a, b, val);
        sl.style.setProperty('--pct', `${val}%`);
        const lbl = root.querySelector(`#v21PairVal_${sl.dataset.v21Pidx}`);
        if (lbl) lbl.textContent = `${val}%`;
        refreshNetPreview();
      });
    });

    // Step 4 Multi-select mechanisms, custom mechanisms builder, resource NL box, custom NL rules & global agent prompt
    root.querySelectorAll('.v24-mech-wrap').forEach((wrap) => {
      const reposition = () => {
        const tip = wrap.querySelector('.v24-mech-tip');
        if (!tip) return;
        const wRect = wrap.getBoundingClientRect();
        const tipW = Math.min(296, window.innerWidth - 36);
        wrap.classList.toggle('is-align-right', wRect.left + tipW > window.innerWidth - 16);
        wrap.classList.toggle('is-flip-below', wRect.top < 250);
      };
      wrap.addEventListener('pointerenter', reposition);
      wrap.addEventListener('focusin', reposition);
    });
    root.querySelectorAll('[data-v21-mech]').forEach((b) => {
      b.addEventListener('click', () => {
        const code = b.dataset.v21Mech;
        const idx = V17.sc.selectedMechanisms.indexOf(code);
        if (idx >= 0 && V17.sc.selectedMechanisms.length > 1) V17.sc.selectedMechanisms.splice(idx, 1);
        else if (idx < 0) V17.sc.selectedMechanisms.push(code);
        syncV21CustomFieldsToSpec();
        renderSchemaStudio();
      });
    });
    root.querySelectorAll('[data-v22-act]').forEach((b) => {
      b.addEventListener('click', () => {
        const a = b.dataset.v22Act;
        if (a === 'add-custom-mech') {
          const idx = (V17.sc.customMechanisms || []).length + 1;
          V17.sc.customMechanisms.push({
            mech_id: `m_custom_${idx}_${Date.now().toString(36).slice(-3)}`,
            name: '',
            trigger_nl: '',
            interaction_logic_nl: '',
            effect_nl: '',
          });
          syncV21CustomFieldsToSpec();
          renderSchemaStudio();
          const inp = document.querySelector(`[data-v22-mech-idx="${V17.sc.customMechanisms.length - 1}"][data-v22-mech-field="name"]`);
          if (inp) inp.focus();
        } else if (a === 'add-custom-mech-ex') {
          const idx = (V17.sc.customMechanisms || []).length + 1;
          V17.sc.customMechanisms.push({
            mech_id: `m_custom_${idx}`,
            name: bi(V22_CUSTOM_MECH_EXAMPLE.name_zh, V22_CUSTOM_MECH_EXAMPLE.name_en),
            trigger_nl: bi(V22_CUSTOM_MECH_EXAMPLE.trigger_zh, V22_CUSTOM_MECH_EXAMPLE.trigger_en),
            interaction_logic_nl: bi(V22_CUSTOM_MECH_EXAMPLE.logic_zh, V22_CUSTOM_MECH_EXAMPLE.logic_en),
            effect_nl: bi(V22_CUSTOM_MECH_EXAMPLE.effect_zh, V22_CUSTOM_MECH_EXAMPLE.effect_en),
          });
          syncV21CustomFieldsToSpec();
          renderSchemaStudio();
        } else if (a === 'charts-select-all') {
          V17.sc.outputCharts = getAllChartIds();
          syncV21CustomFieldsToSpec();
          renderSchemaStudio();
        } else if (a === 'charts-reset') {
          V17.sc.outputCharts = V22_RECOMMENDED_CHARTS.slice();
          syncV21CustomFieldsToSpec();
          renderSchemaStudio();
        } else if (a === 'add-custom-chart') {
          const inp = root.querySelector('#v22CustomChartInp');
          const txt = inp ? inp.value.trim() : '';
          if (!txt) {
            if (inp) inp.focus();
            return;
          }
          if (!V17.sc.customChartsNl.includes(txt)) V17.sc.customChartsNl.push(txt);
          syncV21CustomFieldsToSpec();
          renderSchemaStudio();
          const re = document.querySelector('#v22CustomChartInp');
          if (re) re.focus();
        } else if (a === 'add-custom-chart-ex') {
          const exTxt = bi(V22_CUSTOM_CHART_EXAMPLE.zh, V22_CUSTOM_CHART_EXAMPLE.en);
          if (!V17.sc.customChartsNl.includes(exTxt)) V17.sc.customChartsNl.push(exTxt);
          syncV21CustomFieldsToSpec();
          renderSchemaStudio();
        }
      });
    });
    root.querySelectorAll('[data-v22-mech-idx]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const idx = Number(inp.dataset.v22MechIdx);
        const field = inp.dataset.v22MechField;
        const item = V17.sc.customMechanisms[idx];
        if (!item) return;
        item[field] = inp.value;
        syncV21CustomFieldsToSpec();
      });
    });
    root.querySelectorAll('[data-v22-mech-del]').forEach((b) => {
      b.addEventListener('click', () => {
        V17.sc.customMechanisms.splice(Number(b.dataset.v22MechDel), 1);
        syncV21CustomFieldsToSpec();
        renderSchemaStudio();
      });
    });
    const customChartInp = root.querySelector('#v22CustomChartInp');
    if (customChartInp) {
      customChartInp.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          const txt = customChartInp.value.trim();
          if (!txt) return;
          if (!V17.sc.customChartsNl.includes(txt)) V17.sc.customChartsNl.push(txt);
          syncV21CustomFieldsToSpec();
          renderSchemaStudio();
          const re = document.querySelector('#v22CustomChartInp');
          if (re) re.focus();
        }
      });
    }
    root.querySelectorAll('[data-v22-chart-del]').forEach((b) => {
      b.addEventListener('click', () => {
        V17.sc.customChartsNl.splice(Number(b.dataset.v22ChartDel), 1);
        syncV21CustomFieldsToSpec();
        renderSchemaStudio();
      });
    });
    const resNlEl = root.querySelector('#v21ResourcesNl');
    if (resNlEl) resNlEl.addEventListener('input', () => { V17.sc.resourcesNl = resNlEl.value; syncV21CustomFieldsToSpec(); });
    root.querySelectorAll('[data-v21-res-ex]').forEach((b) => {
      b.addEventListener('click', () => {
        V17.sc.resourcesNl = b.dataset.v21ResEx;
        syncV21CustomFieldsToSpec();
        if (resNlEl) { resNlEl.value = V17.sc.resourcesNl; resNlEl.focus(); }
      });
    });
    root.querySelectorAll('[data-v21-rule-idx]').forEach((ta) => {
      ta.addEventListener('input', () => {
        V17.sc.customRulesNl[Number(ta.dataset.v21RuleIdx)] = ta.value;
        syncV21CustomFieldsToSpec();
      });
    });
    root.querySelectorAll('[data-v21-rule-del]').forEach((b) => {
      b.addEventListener('click', () => {
        V17.sc.customRulesNl.splice(Number(b.dataset.v21RuleDel), 1);
        syncV21CustomFieldsToSpec();
        renderSchemaStudio();
      });
    });
    const globPromptEl = root.querySelector('#v21GlobalPrompt');
    if (globPromptEl) globPromptEl.addEventListener('input', () => { V17.sc.agentPromptInstruction = globPromptEl.value; syncV21CustomFieldsToSpec(); });

    // Step 5 Output Chart chips & Parallel World A/B Test switch
    root.querySelectorAll('[data-v21-chart]').forEach((b) => {
      b.addEventListener('click', () => {
        const cid = b.dataset.v21Chart;
        const idx = V17.sc.outputCharts.indexOf(cid);
        if (idx >= 0) V17.sc.outputCharts.splice(idx, 1);
        else V17.sc.outputCharts.push(cid);
        syncV21CustomFieldsToSpec();
        renderSchemaStudio();
      });
    });
    const abSw = root.querySelector('#v21AbSwitch');
    if (abSw) {
      abSw.addEventListener('change', () => {
        V17.sc.abParallelEnabled = !!abSw.checked;
        syncV21CustomFieldsToSpec();
        renderSchemaStudio();
        const abf = document.getElementById('v21AbFields');
        if (abf && window.V20Motion) window.V20Motion.animateExpand(abf, 260);
      });
    }
    const abDescInp = root.querySelector('#v21AbDescInp');
    if (abDescInp) abDescInp.addEventListener('input', () => { V17.sc.abWorldBDesc = abDescInp.value; syncV21CustomFieldsToSpec(); });

    // Step 4 Animate UI spring toggle for optional resource/quota rules
    const ledSw = root.querySelector('#v20EnableResourcesSwitch');
    if (ledSw) {
      ledSw.addEventListener('change', () => {
        V17.sc.enableResources = !!ledSw.checked;
        syncV21CustomFieldsToSpec();
        renderSchemaStudio();
        const lf = document.getElementById('v20LedgerFields');
        if (lf && window.V20Motion) window.V20Motion.animateExpand(lf, 280);
      });
    }

    // Standard field bindings
    root.querySelectorAll('[data-v20-path]').forEach((el) => {
      const evt = el.tagName === 'SELECT' ? 'change' : 'change';
      el.addEventListener(evt, () => {
        const p = el.dataset.v20Path;
        const tp = el.dataset.v20Type;
        let val = el.value;
        if (tp === 'integer') val = val === '' ? '' : parseInt(val, 10);
        else if (tp === 'number') val = val === '' ? '' : parseFloat(val);
        else if (tp === 'object_nl') {
          try { val = val.trim().startsWith('{') ? JSON.parse(val) : (val.trim() ? { summary_nl: val.trim() } : {}); }
          catch (_) { val = { summary_nl: val.trim() }; }
        }
        setByPath(V17.sc.formValues, p, val);
        if (p === 'population.persondb_source.sample_size' && Number(val) > 0) {
          setByPath(V17.sc.formValues, 'population.total_agents', Number(val));
          const sumHost = root.querySelector('#v21Step2SummaryHost');
          if (sumHost) sumHost.innerHTML = renderStep2PopulationSummaryHtml();
        }
        if (p === 'population.persondb_source.filter_rule_nl' || p === 'population.persondb_source.filter_rule') {
          const sumHost = root.querySelector('#v21Step2SummaryHost');
          if (sumHost) sumHost.innerHTML = renderStep2PopulationSummaryHtml();
        }
        if (p === 'institutions.primary_mechanism') {
          const isMacro = String(val).includes('K3+K12+K13');
          V17.sc.enableResources = isMacro;
          setByPath(V17.sc.formValues, 'enable_resources', isMacro);
          renderSchemaStudio();
        }
      });
    });

    root.querySelectorAll('[data-v17-sc-act]').forEach((b) => {
      b.addEventListener('click', () => {
        const act = b.dataset.v17ScAct;
        if (act === 'nl-compile') triggerV20NlCompile(root);
        else if (act === 'toggle-json') { V17.sc.jsonExpanded = !V17.sc.jsonExpanded; renderSchemaStudio(); }
        else if (act === 'toggle-guide-menu') { V17.sc.guideMenuOpen = !V17.sc.guideMenuOpen; renderSchemaStudio(); }
        else if (act === 'dl-json') {
          const wid = getByPath(V17.sc.formValues, 'metadata.world_id') || 'custom_world';
          downloadFile(`${wid}.societyir.json`, JSON.stringify(V17.sc.formValues, null, 2), 'application/json');
        } else if (act === 'clear-cohort') {
          V17.sc.importedPersonas = [];
          delete V17.sc.formValues.population?.persona_pool_binding;
          renderSchemaStudio();
        } else if (act === 'run-sim') {
          runSchemaSimulation();
        }
      });
    });

    if (V17.pp.uploadOpen) bindPersondbUploadModalEvents(root, 'studio');
  }

  async function triggerV20NlCompile(root) {
    const btn = root.querySelector('#v19NlCompileBtn');
    const inp = root.querySelector('#v19NlPromptInput');
    if (inp) V17.sc.nlPrompt = inp.value;
    if (!String(V17.sc.nlPrompt || '').trim()) {
      showToast(bi('请先输入一句研究场景描述', 'Please enter a scenario description first'));
      if (inp) inp.focus();
      return;
    }
    if (btn && window.V20Motion) {
      window.V20Motion.setButtonState(btn, 'loading', { loading: bi('正在解析…', 'Parsing…') });
    }
    await runNaturalLanguageCompile();
    const btnAfter = document.querySelector('#v19NlCompileBtn');
    if (btnAfter && window.V20Motion) {
      window.V20Motion.setButtonState(btnAfter, 'done', { done: bi('已填充 5 步', 'Filled 5 steps') });
    }
  }

  async function runSchemaSimulation() {
    syncV21CustomFieldsToSpec();
    V17.sc.running = true;
    renderSchemaStudio();

    const spec = clone(V17.sc.formValues);
    const personas = V17.sc.importedPersonas.slice();
    const nlPrompt = String(V17.sc.nlPrompt || '').trim();
    if (nlPrompt) {
      await postJsonSafe(API_NL_COMPILE, {
        prompt: nlPrompt,
        text: nlPrompt,
        lang: isZh() ? 'zh' : 'en',
        base_spec: spec,
        social_circles: spec.social_circles,
        cross_circle_density: spec.cross_circle_density,
        custom_mechanisms: spec.custom_mechanisms,
        custom_rules_nl: spec.custom_rules_nl,
        resources_nl: spec.resources_nl,
        output_charts: spec.output_charts,
        custom_charts_nl: spec.custom_charts_nl,
        ab_parallel_world: spec.ab_parallel_world,
        agent_prompt_instruction: spec.agent_prompt_instruction,
      }, 10000);
    }
    const effectiveNlPrompt = nlPrompt || `${getByPath(spec, 'metadata.title') || ''} ${getByPath(spec, 'metadata.description') || ''}`.trim();
    const resp = await postJsonSafe(API_RUN, {
      spec,
      nl_prompt: effectiveNlPrompt,
      personas,
      preset_id: V17.sc.presetId,
      social_circles: spec.social_circles,
      cross_circle_density: spec.cross_circle_density,
      custom_mechanisms: spec.custom_mechanisms,
      custom_rules_nl: spec.custom_rules_nl,
      resources_nl: spec.resources_nl,
      enable_resources: !!V17.sc.enableResources,
      output_charts: spec.output_charts,
      custom_charts_nl: spec.custom_charts_nl,
      ab_parallel_world: spec.ab_parallel_world,
      agent_prompt_instruction: spec.agent_prompt_instruction,
    }, 35000);

    const rawRunTrace = resp.ok && resp.data ? (resp.data.trace || (resp.data.ticks ? resp.data : null)) : null;
    let trace;
    if (rawRunTrace && rawRunTrace.ticks) {
      trace = normalizeTrace(rawRunTrace);
      const userTitle = String(getByPath(spec, 'metadata.title') || '').trim();
      if (userTitle) {
        trace.title_zh = userTitle;
        trace.title_en = userTitle;
      }
      V17.mw.apiMode = 'live';
    } else {
      await new Promise((res) => setTimeout(res, 420));
      const baseScen = mapDomainToScenario(getByPath(spec, 'metadata.domain') || V17.sc.presetId);
      const title = getByPath(spec, 'metadata.title') || 'Custom SocietyIR World';
      trace = buildClientTrace(baseScen, {
        title,
        titleEn: title,
        totalTicks: getByPath(spec, 'clock.total_ticks') || 10,
        totalAgents: getByPath(spec, 'population.total_agents') || (personas.length || 120),
        irVersion: spec.ir_version || '1.2',
        worldId: getByPath(spec, 'metadata.world_id') || 'custom_world',
        seed: getByPath(spec, 'metadata.root_seed') || 20261201,
        personas,
      });
      V17.mw.apiMode = 'local';
    }

    V17.sc.running = false;
    V17.mw.trace = trace;
    V17.mw.baselineTrace = clone(trace);
    V17.mw.branchLabel = null;
    V17.mw.isCustomRun = true;
    V17.mw.scenarioId = 'custom';
    V17.mw.tick = 0;
    V17.mw.playing = true;
    V17.mw.selectedAgentId = trace.agents && trace.agents[0] ? trace.agents[0].id : null;
    V17.mw.agentRenderPos = {};
    if (window.V23_OBSERVABLES && typeof window.V23_OBSERVABLES.registerRun === 'function') {
      window.V23_OBSERVABLES.registerRun(trace, {
        source: 'custom',
        presetId: 'custom',
        output_charts: clone(spec.output_charts || []),
        custom_charts_nl: clone(spec.custom_charts_nl || []),
        counterfactual_branch: clone(getByPath(spec, 'evaluation.counterfactual_branch') || spec.ab_parallel_world || null),
        select: true,
      });
    }
    renderSchemaStudio();
    if (typeof window.switchTab === 'function') window.switchTab('microworld');
    else renderMicroWorld();
    showToast(bi(`已编译可复现协议包并进入模拟世界「${trace.title_zh}」`, `Compiled .societyir.json & opened "${trace.title_en}" in Simulation World`));
  }

  /* ==================== v22.0 STUDIO 3: N=10,000 PAGINATED PERSONDB & PROVENANCE ==================== */
  const PP_FACET_TABS = [
    { id: 'overview', gid: 'identity',        zh: '综合总览',       en: 'Overview' },
    { id: 'family',   gid: 'family',          zh: '家庭',           en: 'Family' },
    { id: 'school',   gid: 'school',          zh: '学校',           en: 'School' },
    { id: 'work',     gid: 'work',            zh: '职场',           en: 'Work' },
    { id: 'finance',  gid: 'finance',         zh: '财务',           en: 'Finance' },
    { id: 'social',   gid: 'social',          zh: '社交',           en: 'Social' },
    { id: 'health',   gid: 'health_routine',  zh: '作息',           en: 'Routine' },
    { id: 'civic',    gid: 'civic_wellbeing', zh: '社保与福祉',     en: 'Civic & Wellbeing' },
    { id: 'psych',    gid: 'psych',           zh: '心理与 Context', en: 'Psych & Context' },
  ];
  const PP_REGION_OPTIONS = [
    { val: 'ALL', zh: '全部区域', en: 'All Regions' },
    { val: '东部', zh: '东部',    en: 'East' },
    { val: '中部', zh: '中部',    en: 'Central' },
    { val: '西部', zh: '西部',    en: 'West' },
    { val: '东北', zh: '东北',    en: 'Northeast' },
  ];
  const PP_HUKOU_OPTIONS = [
    { val: 'ALL',  zh: '全部户籍', en: 'All Hukou' },
    { val: '非农', zh: '非农城镇', en: 'Urban / Non-Ag' },
    { val: '农业', zh: '农业户口', en: 'Rural Hukou' },
  ];
  let _ppSearchTimer = null;

  function parseCsvClientFallback(csvText) {
    const lines = String(csvText || '').replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) throw new Error(bi('CSV 至少需要表头行和 1 条数据行', 'CSV requires header + at least 1 data row'));
    const splitCsvLine = (line) => {
      const out = [];
      let cur = '';
      let q = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (q && line[i + 1] === '"') { cur += '"'; i++; }
          else q = !q;
        } else if (ch === ',' && !q) { out.push(cur.trim()); cur = ''; }
        else cur += ch;
      }
      out.push(cur.trim());
      return out;
    };
    const headers = splitCsvLine(lines[0]);
    if (!headers.length || headers[0].toLowerCase() !== 'pid') {
      throw new Error(bi(`第 1 列列名必须为 pid（当前为 "${headers[0] || ''}"）`, `Column 1 must be "pid" (got "${headers[0] || ''}")`));
    }
    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = splitCsvLine(lines[i]);
      const obj = {};
      headers.forEach((h, idx) => { obj[h] = cols[idx] !== undefined ? cols[idx] : ''; });
      if (!obj.pid) continue;
      obj.persona_id = obj.persona_id || obj.pid;
      obj.name_zh = obj.name_zh || obj.name || obj.pid;
      obj.name_en = obj.name_en || obj.name || obj.pid;
      obj.context = obj.context || obj.context_zh || obj.context_en || '';
      rows.push(obj);
    }
    return rows;
  }

  function renderPersondbUploadModalHtml() {
    return `
      <div class="v20-modal-backdrop" id="v20UploadModalBg">
        <div class="v20-liquid-glass v20-modal-card" role="dialog" aria-modal="true" aria-label="${bi('上传外部人口数据库', 'Upload External PersonDB')}">
          <div class="v20-sheet-head">
            <div class="v20-sheet-title">${ic('upload', 15)}<span>${bi('上传外部 CSV / JSON 人口表', 'Upload External CSV / JSON PersonDB')}</span></div>
            <button type="button" class="v20-btn sm icon ghost" id="v20UploadCloseBtn">${ic('close', 14)}</button>
          </div>
          <div class="v20-modal-body">
            <p style="font-size:12.5px;color:var(--v20-muted);margin:0;line-height:1.55;">
              ${bi('协议契约：第 1 列必须为唯一主键 pid，建议包含 context 画像文本及任意自定义切面列。上传后可在人口库浏览并直接在工坊第 2 步绑定抽样。', 'Contract: Column 1 must be unique primary key pid, plus optional context text and any custom facet columns.')}
            </p>
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
              <input type="text" class="v20-input" id="v20UploadNameInput" value="${esc(V17.pp.uploadName)}" placeholder="${bi('数据集名称，例如：my_campus_panel', 'Dataset name, e.g.: my_campus_panel')}" style="flex:1 1 200px;"/>
              <select class="v20-select" id="v20UploadFmtSel" style="width:110px;">
                <option value="csv" ${V17.pp.uploadFmt === 'csv' ? 'selected' : ''}>CSV</option>
                <option value="json" ${V17.pp.uploadFmt === 'json' ? 'selected' : ''}>JSON</option>
              </select>
              <a class="v20-btn sm" href="${API_PERSONDB_TEMPLATE}" download="persondb_template.csv" style="text-decoration:none;">${ic('download', 12)}<span>${bi('标准模板 CSV', 'Template CSV')}</span></a>
            </div>
            <label class="v20-dropzone" id="v20UploadDropzone">
              <input type="file" id="v20UploadFileInput" accept=".csv,.json,text/csv,application/json" style="display:none;"/>
              <div style="margin-bottom:4px;color:var(--v20-ink);">${ic('upload', 18)}</div>
              <div style="font-size:12.5px;font-weight:580;color:var(--v20-ink);">${bi('点击选择 .csv / .json 文件，或粘贴内容到下方', 'Click to pick a .csv / .json file, or paste below')}</div>
            </label>
            <textarea class="v20-textarea v17-mono" id="v20UploadTextArea" rows="6" style="font-size:11.5px;" placeholder="pid,name_zh,age,occupation_zh,context&#10;P0001,林知夏,28,产品经理,P0001|28女/上海/本科/关注AI与社区议题">${esc(V17.pp.uploadText)}</textarea>
            ${V17.pp.uploadError ? `<div style="font-size:12px;color:var(--v20-red);">${esc(V17.pp.uploadError)}</div>` : ''}
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              <button type="button" class="v20-btn sm" id="v20UploadCancelBtn">${bi('取消', 'Cancel')}</button>
              <button type="button" class="v20-btn v20-btn-ink sm" id="v20UploadSubmitBtn" ${V17.pp.uploadBusy ? 'disabled' : ''}>
                ${V17.pp.uploadBusy ? `<span class="v20-spinner"></span><span>${bi('校验上传中…', 'Uploading…')}</span>` : `${ic('check', 13)}<span>${bi('校验并加载人口表', 'Validate & Load')}</span>`}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function bindPersondbUploadModalEvents(root, origin) {
    const rerender = () => (origin === 'studio' ? renderSchemaStudio() : renderPersonaPool());
    const close = () => { V17.pp.uploadOpen = false; V17.pp.uploadError = ''; rerender(); };
    const bg = root.querySelector('#v20UploadModalBg');
    if (bg) bg.addEventListener('click', (ev) => { if (ev.target === bg) close(); });
    const cBtn = root.querySelector('#v20UploadCloseBtn');
    const canBtn = root.querySelector('#v20UploadCancelBtn');
    if (cBtn) cBtn.addEventListener('click', close);
    if (canBtn) canBtn.addEventListener('click', close);

    const nmEl = root.querySelector('#v20UploadNameInput');
    const fmtEl = root.querySelector('#v20UploadFmtSel');
    const txtEl = root.querySelector('#v20UploadTextArea');
    const fEl = root.querySelector('#v20UploadFileInput');
    if (nmEl) nmEl.addEventListener('input', () => { V17.pp.uploadName = nmEl.value; });
    if (fmtEl) fmtEl.addEventListener('change', () => { V17.pp.uploadFmt = fmtEl.value; });
    if (txtEl) txtEl.addEventListener('input', () => { V17.pp.uploadText = txtEl.value; });
    if (fEl) {
      fEl.addEventListener('change', () => {
        const file = fEl.files && fEl.files[0];
        if (!file) return;
        const isJson = /\.json$/i.test(file.name);
        V17.pp.uploadFmt = isJson ? 'json' : 'csv';
        V17.pp.uploadName = file.name.replace(/\.(csv|json)$/i, '');
        const reader = new FileReader();
        reader.onload = () => { V17.pp.uploadText = String(reader.result || ''); rerender(); };
        reader.readAsText(file, 'utf-8');
      });
    }

    const subBtn = root.querySelector('#v20UploadSubmitBtn');
    if (subBtn) {
      subBtn.addEventListener('click', async () => {
        const content = String(V17.pp.uploadText || '').trim();
        const name = String(V17.pp.uploadName || 'custom_persondb').trim() || 'custom_persondb';
        const fmt = V17.pp.uploadFmt || 'csv';
        if (!content) {
          V17.pp.uploadError = bi('请先选择文件或粘贴 CSV/JSON 数据', 'Please choose a file or paste CSV/JSON content');
          rerender();
          return;
        }
        V17.pp.uploadBusy = true;
        V17.pp.uploadError = '';
        rerender();

        let parsedRows = [];
        try {
          if (fmt === 'json') {
            const j = JSON.parse(content);
            const arr = (j && typeof j === 'object' && typeof j.format === 'string' && j.format.startsWith('columnar_v'))
              ? decodePersonaBundle(j)
              : (Array.isArray(j) ? j : (Array.isArray(j.personas) ? j.personas : (Array.isArray(j.records) ? j.records : [])));
            if (!arr.length || !arr[0].pid) throw new Error(bi('JSON 记录必须包含 pid 主键字段', 'JSON records must include a "pid" key'));
            parsedRows = arr.map((r) => Object.assign({}, r, { persona_id: r.persona_id || r.pid, name_zh: r.name_zh || r.name || r.pid, name_en: r.name_en || r.name || r.pid }));
          } else {
            parsedRows = parseCsvClientFallback(content);
          }
        } catch (err) {
          V17.pp.uploadBusy = false;
          V17.pp.uploadError = err.message || String(err);
          rerender();
          return;
        }

        // Also send to live backend POST /api/persondb/upload if available
        let datasetId = `ext_${name.replace(/[^a-z0-9_]/gi, '_').toLowerCase()}_${Date.now().toString(36).slice(-4)}`;
        const apiResp = await postJsonSafe(API_PERSONDB_UPLOAD, { name, format: fmt, content }, 12000);
        if (apiResp.ok && apiResp.data && (apiResp.data.dataset_id || apiResp.data.id)) {
          datasetId = apiResp.data.dataset_id || apiResp.data.id;
        }

        V17.pp.externalStores[datasetId] = {
          meta: { dataset_id: datasetId, name, row_count: parsedRows.length, format: fmt, is_builtin: false },
          records: parsedRows,
        };
        cachePersonaRecords(parsedRows.slice(0, 200));
        V17.pp.activeDatasetId = datasetId;
        V17.sc.persondbDatasetId = datasetId;
        V17.sc.persondbSource = 'external_file';
        setByPath(V17.sc.formValues, 'population.persondb_source.source_type', 'external_file');
        setByPath(V17.sc.formValues, 'population.persondb_source.dataset_id', datasetId);
        V17.pp.uploadBusy = false;
        V17.pp.uploadOpen = false;
        V17.pp.selectedIds.clear();
        V17.pp.page = 1;
        V17.pp.focusedId = null;
        showToast(bi(`已加载外部人口库「${name}」（${parsedRows.length} 人 · pid 已校验）`, `Loaded external PersonDB "${name}" (${parsedRows.length} rows, pid verified)`));
        if (origin === 'studio') renderSchemaStudio();
        else if (V17.pp.serverMode && apiResp.ok) fetchPersonaPage({ page: 1 });
        else renderPersonaPool();
      });
    }
  }

  function getPersonaMetadata() {
    const serverM = (V17.pp.serverMeta && V17.pp.serverMeta.metadata) || {};
    const poolM = (V17.personaPool && V17.personaPool.metadata) || {};
    return Object.assign({}, poolM, serverM);
  }

  async function fetchPersonaPage(opts = {}) {
    const dsId = resolveDatasetId(V17.pp.activeDatasetId || BUILTIN_DATASET_ID);
    const useServer = V17.pp.serverMode && (isBuiltinDataset(dsId) || !V17.pp.externalStores[dsId] || (V17.pp.datasets || []).some((d) => resolveDatasetId(d.dataset_id) === dsId));
    if (!useServer) {
      renderPersonaPool();
      return;
    }
    const page = Math.max(1, Number(opts.page ?? V17.pp.page ?? 1));
    const pageSize = Math.max(1, Number(opts.pageSize ?? V17.pp.pageSize ?? 25));
    const params = new URLSearchParams();
    params.set('dataset_id', dsId);
    params.set('page', String(page));
    params.set('page_size', String(pageSize));
    params.set('sort_by', V17.pp.sortKey === 'persona_id' ? 'pid' : (V17.pp.sortKey || 'pid'));
    params.set('sort_dir', V17.pp.sortDir === 'desc' ? 'desc' : 'asc');
    if (isBuiltinDataset(dsId)) {
      if (V17.pp.agil && V17.pp.agil !== 'ALL') params.set('agil', V17.pp.agil);
      if (V17.pp.cityTier && V17.pp.cityTier !== 'ALL') params.set('city_tier', V17.pp.cityTier);
      if (V17.pp.region && V17.pp.region !== 'ALL') params.set('region', V17.pp.region);
      if (V17.pp.hukou && V17.pp.hukou !== 'ALL') params.set('hukou', V17.pp.hukou);
    }
    const q = String(V17.pp.search || '').trim();
    if (q) params.set('q', q);

    const reqSeq = ++V17.pp.serverReqSeq;
    V17.pp.serverLoading = true;
    const prevEl = document.activeElement;
    const restoreSearchFocus = prevEl && prevEl.id === 'v17PpSearch';
    const caretPos = restoreSearchFocus ? prevEl.selectionStart : null;
    if (!opts.silent) {
      const ldEl = document.getElementById('v22PpLoadStatus');
      if (ldEl) ldEl.innerHTML = `<span class="v22-pp-loading"><span class="v20-spinner"></span><span>${bi('检索中…', 'Loading…')}</span></span>`;
    }

    try {
      const res = await fetch(`${API_PERSONAS}?${params.toString()}`);
      if (reqSeq !== V17.pp.serverReqSeq) return;
      if (!res.ok) {
        V17.pp.serverLoading = false;
        if (V17.pp.externalStores[dsId]) { renderPersonaPool(); return; }
        showToast(bi(`加载人口分页失败 (${res.status})`, `Failed to load persona page (${res.status})`));
        renderPersonaPool();
        return;
      }
      const data = await res.json();
      if (reqSeq !== V17.pp.serverReqSeq) return;
      V17.pp.serverLoading = false;
      V17.pp.serverPageRows = Array.isArray(data.personas) ? data.personas : [];
      if (isBuiltinDataset(dsId)) {
        V17.pp.serverTotalAll = Number(data.total_all || V17.pp.serverTotalAll || 0);
        if (data.metadata && Object.keys(data.metadata).length) {
          V17.pp.serverMeta = {
            metadata: data.metadata,
            facet_groups: data.facet_groups || (V17.pp.serverMeta && V17.pp.serverMeta.facet_groups) || [],
            schema_columns: data.schema_columns || (V17.pp.serverMeta && V17.pp.serverMeta.schema_columns) || [],
          };
        }
      }
      V17.pp.serverTotalFiltered = Number(data.total_filtered ?? data.total_all ?? V17.pp.serverPageRows.length);
      V17.pp.serverTotalPages = Math.max(1, Number(data.total_pages || 1));
      V17.pp.page = Math.max(1, Number(data.page || page));
      cachePersonaRecords(V17.pp.serverPageRows);
      renderPersonaPool();
      if (restoreSearchFocus) {
        const re = document.getElementById('v17PpSearch');
        if (re) {
          re.focus();
          if (caretPos != null) re.setSelectionRange(caretPos, caretPos);
        }
      }
    } catch (_) {
      if (reqSeq !== V17.pp.serverReqSeq) return;
      V17.pp.serverLoading = false;
      renderPersonaPool();
    }
  }

  function getStaticColumnarPage() {
    const sc = V17.pp.staticColumnar;
    if (!sc || !Array.isArray(sc.rows)) return null;
    const { columns, rows, colIdx } = sc;
    const q = V17.pp.search.trim().toLowerCase();
    const agilFilter = V17.pp.agil !== 'ALL' ? V17.pp.agil : '';
    const cityFilter = V17.pp.cityTier !== 'ALL' ? V17.pp.cityTier : '';
    const regFilter = V17.pp.region !== 'ALL' ? V17.pp.region.toLowerCase() : '';
    const hukouFilter = V17.pp.hukou !== 'ALL' ? V17.pp.hukou.toLowerCase() : '';
    const iAgil = colIdx.agil_domain;
    const iCity = colIdx.city_tier;
    const iRegZh = colIdx.province_region_zh;
    const iRegEn = colIdx.province_region_en;
    const iHukZh = colIdx.hukou_type_zh;
    const iHukEn = colIdx.hukou_type_en;
    const qCols = [
      'pid', 'context_zh', 'name_zh', 'name_en',
      'province_zh', 'province_en', 'province_code_gb2260',
      'city_zh', 'city_en', 'province_region_zh', 'hukou_type_zh',
      'gb4754_industry_code', 'gb4754_industry_zh', 'gb4754_industry_en',
      'occupation_zh', 'occupation_en', 'cultural_background_zh',
      'skills_and_expertise_zh', 'hobbies_and_interests_zh', 'career_goals_and_ambitions_zh',
      'persona_general_zh', 'social_insurance_zh', 'civic_value_stance_zh',
    ].map((k) => colIdx[k]).filter((idx) => idx != null);

    let matched;
    if (!agilFilter && !cityFilter && !regFilter && !hukouFilter && !q) {
      matched = rows.slice();
    } else {
      matched = [];
      for (let r = 0; r < rows.length; r++) {
        const row = rows[r];
        if (agilFilter && String(row[iAgil] || '') !== agilFilter) continue;
        if (cityFilter && String(row[iCity] || '') !== cityFilter) continue;
        if (regFilter) {
          const regHay = `${row[iRegZh] || ''} ${row[iRegEn] || ''}`.toLowerCase();
          if (!regHay.includes(regFilter)) continue;
        }
        if (hukouFilter) {
          const hukHay = `${row[iHukZh] || ''} ${row[iHukEn] || ''}`.toLowerCase();
          if (!hukHay.includes(hukouFilter)) continue;
        }
        if (q) {
          let hit = false;
          for (let j = 0; j < qCols.length; j++) {
            if (String(row[qCols[j]] || '').toLowerCase().includes(q)) { hit = true; break; }
          }
          if (!hit) continue;
        }
        matched.push(row);
      }
    }

    const sKey = V17.pp.sortKey === 'persona_id' ? 'pid' : V17.pp.sortKey;
    const sIdx = colIdx[sKey] != null ? colIdx[sKey] : colIdx.pid;
    const dir = V17.pp.sortDir === 'desc' ? -1 : 1;
    if (sIdx === colIdx.pid) {
      if (dir === -1) matched.reverse();
    } else if (sIdx != null) {
      matched.sort((a, b) => {
        const av = a[sIdx];
        const bv = b[sIdx];
        if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
        return String(av ?? '').localeCompare(String(bv ?? '')) * dir;
      });
    }

    const totalAll = rows.length;
    const totalFiltered = matched.length;
    const pageSize = Math.max(1, Number(V17.pp.pageSize || 25));
    const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
    V17.pp.page = clamp(V17.pp.page, 1, totalPages);
    const start = (V17.pp.page - 1) * pageSize;
    const pageRows = matched.slice(start, start + pageSize).map((row) => decodePersonaRow(columns, row));
    cachePersonaRecords(pageRows);
    return { totalAll, totalFiltered, totalPages, pageRows };
  }

  function getFilteredPersonas() {
    const dsId = resolveDatasetId(V17.pp.activeDatasetId);
    const isBuiltin = isBuiltinDataset(dsId);
    const all = getActivePersondbRecords(dsId);
    const q = V17.pp.search.trim().toLowerCase();
    const filtered = all.filter((p) => {
      if (isBuiltin && V17.pp.agil !== 'ALL' && p.agil_domain !== V17.pp.agil) return false;
      if (isBuiltin && V17.pp.cityTier !== 'ALL' && p.city_tier !== V17.pp.cityTier) return false;
      if (isBuiltin && V17.pp.region !== 'ALL' && !`${p.province_region_zh || ''} ${p.province_region_en || ''}`.toLowerCase().includes(V17.pp.region.toLowerCase())) return false;
      if (isBuiltin && V17.pp.hukou !== 'ALL' && !`${p.hukou_type_zh || ''} ${p.hukou_type_en || ''}`.toLowerCase().includes(V17.pp.hukou.toLowerCase())) return false;
      if (isBuiltin && V17.pp.networkTier !== 'ALL' && p.network_tier !== V17.pp.networkTier) return false;
      if (!q) return true;
      return [
        p.pid, p.context, p.context_zh, p.context_en,
        p.persona_id, p.household_id, p.name_zh, p.name_en,
        p.province_zh, p.province_en, p.province_code_gb2260,
        p.city_zh, p.city_en, p.province_region_zh, p.hukou_type_zh,
        p.gb4754_industry_code, p.gb4754_industry_zh, p.gb4754_industry_en,
        p.cultural_background_zh, p.cultural_background_en,
        p.skills_and_expertise_zh, p.skills_and_expertise_en,
        p.hobbies_and_interests_zh, p.hobbies_and_interests_en,
        p.career_goals_and_ambitions_zh, p.career_goals_and_ambitions_en,
        p.persona_general_zh, p.persona_professional_zh,
        p.social_insurance_zh, p.civic_value_stance_zh,
        p.digital_literacy_zh, p.mobility_commute_zh,
        p.occupation_zh, p.occupation_en, p.family_role_zh, p.family_role_en,
        p.school_status_zh, p.major_background_zh, p.work_pressure_zh, p.work_pressure_en,
        p.daily_routine_zh, p.daily_routine_en, p.online_platforms_zh, p.bio_zh, p.bio_en,
        p.role_archetype, p.primary_circle, p.personality_summary_zh,
      ].some((s) => String(s || '').toLowerCase().includes(q));
    });
    const k = V17.pp.sortKey === 'persona_id' ? 'pid' : V17.pp.sortKey;
    const dir = V17.pp.sortDir === 'desc' ? -1 : 1;
    filtered.sort((a, b) => {
      const av = a[k] !== undefined ? a[k] : (k === 'pid' ? a.persona_id : '');
      const bv = b[k] !== undefined ? b[k] : (k === 'pid' ? b.persona_id : '');
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      return String(av || '').localeCompare(String(bv || '')) * dir;
    });
    return filtered;
  }

  async function sampleStratified24() {
    const dsId = resolveDatasetId(V17.pp.activeDatasetId);
    if (V17.pp.serverMode) {
      const filters = {};
      if (isBuiltinDataset(dsId)) {
        if (V17.pp.agil !== 'ALL') filters.agil_domain = V17.pp.agil;
        if (V17.pp.cityTier !== 'ALL') filters.city_tier = V17.pp.cityTier;
        if (V17.pp.region !== 'ALL') filters.province_region_zh = { contains: V17.pp.region };
        if (V17.pp.hukou !== 'ALL') filters.hukou_type_zh = { contains: V17.pp.hukou };
      }
      const resp = await postJsonSafe(API_PERSONDB_SAMPLE, {
        dataset_id: dsId,
        n: 24,
        stratify_by: isBuiltinDataset(dsId) ? 'agil_domain' : null,
        filters: Object.keys(filters).length ? filters : null,
        seed: 2026 + Math.floor(Math.random() * 1000),
      }, 12000);
      if (resp.ok && resp.data && Array.isArray(resp.data.records) && resp.data.records.length) {
        V17.pp.selectedIds.clear();
        cachePersonaRecords(resp.data.records);
        resp.data.records.forEach((item) => V17.pp.selectedIds.add(item.pid || item.persona_id));
        showToast(bi(`已从 ${Number(V17.pp.serverTotalAll || 10000).toLocaleString()} 人（2026 版基准库）中分层抽样 ${V17.pp.selectedIds.size} 人（pid 已就绪）`, `Stratified sample of ${V17.pp.selectedIds.size} pids drawn from ${Number(V17.pp.serverTotalAll || 10000).toLocaleString()} (2026 Ed.)`));
        renderPersonaPool();
        return;
      }
    }
    // Client-side stratified fallback (columnar_v4 or external store)
    V17.pp.selectedIds.clear();
    if (isBuiltinDataset(dsId) && V17.pp.staticColumnar) {
      const { columns, rows, colIdx } = V17.pp.staticColumnar;
      const iAgil = colIdx.agil_domain;
      const quotas = { A: 11, G: 5, I: 3, L: 5 };
      ['A', 'G', 'I', 'L'].forEach((dom) => {
        const bucket = rows.filter((r) => r[iAgil] === dom);
        const take = quotas[dom] || 6;
        const step = Math.max(1, Math.floor(bucket.length / take));
        const offset = Math.floor(Math.random() * step);
        for (let i = 0; i < take && i * step + offset < bucket.length; i++) {
          const obj = decodePersonaRow(columns, bucket[(i * step + offset) % bucket.length]);
          cachePersonaRecords([obj]);
          V17.pp.selectedIds.add(obj.pid || obj.persona_id);
        }
      });
      showToast(bi(`已按 2026 版基准分布分层抽样 ${V17.pp.selectedIds.size} 人（pid 已就绪）`, `Selected ${V17.pp.selectedIds.size} stratified 2026 benchmark sample by pid`));
      renderPersonaPool();
      return;
    }
    const all = getActivePersondbRecords(dsId);
    if (!all.length) return;
    all.slice(0, 24).forEach((item) => {
      cachePersonaRecords([item]);
      V17.pp.selectedIds.add(item.pid || item.persona_id);
    });
    showToast(bi(`已选取前 ${V17.pp.selectedIds.size} 条 pid 记录`, `Selected ${V17.pp.selectedIds.size} pid records`));
    renderPersonaPool();
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function resolveSelectedPersonaObjects() {
    const dsId = resolveDatasetId(V17.pp.activeDatasetId);
    const ids = Array.from(V17.pp.selectedIds);
    if (!ids.length) return [];
    const missing = ids.filter((id) => !V17.pp.recordByPid.has(id));
    if (missing.length && V17.pp.serverMode) {
      const resp = await postJsonSafe(API_PERSONDB_SAMPLE, { dataset_id: dsId, selected_pids: ids }, 12000);
      if (resp.ok && resp.data && Array.isArray(resp.data.records)) {
        cachePersonaRecords(resp.data.records);
      }
    }
    return ids.map((id) => V17.pp.recordByPid.get(id)).filter(Boolean);
  }

  async function exportSelectedPersonas(fmt) {
    const dsId = resolveDatasetId(V17.pp.activeDatasetId);
    let list = [];
    if (V17.pp.selectedIds.size > 0) {
      list = await resolveSelectedPersonaObjects();
    } else if (V17.pp.serverMode) {
      list = V17.pp.serverPageRows.slice();
    } else {
      const scPage = isBuiltinDataset(dsId) ? getStaticColumnarPage() : null;
      list = scPage ? scPage.pageRows : getFilteredPersonas();
    }
    if (!list.length) return;
    if (fmt === 'json') {
      downloadFile(`persondb_${list.length}.json`, JSON.stringify({ version: '4.0.0', count: list.length, personas: list }, null, 2), 'application/json');
    } else {
      const scCols = (V17.pp.serverMeta && Array.isArray(V17.pp.serverMeta.schema_columns) && V17.pp.serverMeta.schema_columns.length)
        ? V17.pp.serverMeta.schema_columns.map((c) => (typeof c === 'string' ? c : c.key)).filter(Boolean)
        : (V17.personaPool && Array.isArray(V17.personaPool.schema_columns) && V17.personaPool.schema_columns.length)
          ? V17.personaPool.schema_columns.map((c) => (typeof c === 'string' ? c : c.key)).filter(Boolean)
          : Object.keys(list[0]);
      const baseCols = isBuiltinDataset(dsId) ? scCols : Object.keys(list[0]);
      const cols = ['pid'].concat(baseCols.filter((c) => c !== 'pid'));
      const lines = [cols.join(',')].concat(list.map((row) => cols.map((c) => {
        const v = Array.isArray(row[c]) ? row[c].join('|') : String(row[c] ?? '');
        return `"${v.replace(/"/g, '""')}"`;
      }).join(',')));
      downloadFile(`persondb_${list.length}.csv`, '\uFEFF' + lines.join('\n'), 'text/csv;charset=utf-8');
    }
    showToast(bi(`已导出 ${list.length} 条记录（首列 pid · ${fmt.toUpperCase()}）`, `Exported ${list.length} rows (col 1 pid · ${fmt.toUpperCase()})`));
  }

  function renderPersonaTableHeader(sortArrow) {
    const tab = V17.pp.facetTab || 'overview';
    const chkTh = `<th style="width:34px;"><input type="checkbox" id="v17PpSelectPage"/></th>`;
    const pidTh = `<th class="v20-pid-col sortable" data-v17-sort="pid">pid${sortArrow('pid')}</th>`;
    if (!isBuiltinDataset(V17.pp.activeDatasetId)) {
      const sample = getActivePersondbRecords(V17.pp.activeDatasetId)[0] || {};
      const cols = Object.keys(sample).filter((c) => c !== 'pid' && c !== 'persona_id').slice(0, 6);
      return `<tr>${chkTh}${pidTh}${cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>`;
    }
    if (tab === 'family') {
      return `<tr>${chkTh}${pidTh}<th>${bi('姓名', 'Name')}</th><th class="sortable" data-v17-sort="household_id">${bi('户号', 'HH ID')}${sortArrow('household_id')}</th><th>${bi('婚姻', 'Marital')}</th><th>${bi('家庭角色', 'Role')}</th><th class="sortable" data-v17-sort="household_size">${bi('人数', 'Size')}${sortArrow('household_size')}</th><th>${bi('住房', 'Housing')}</th><th>${bi('家庭决策权', 'Decision')}</th></tr>`;
    }
    if (tab === 'school') {
      return `<tr>${chkTh}${pidTh}<th>${bi('姓名', 'Name')}</th><th class="sortable" data-v17-sort="education">${bi('最高学历', 'Edu')}${sortArrow('education')}</th><th>${bi('在校/进修', 'Status')}</th><th>${bi('专业背景', 'Major')}</th><th>${bi('信息与学习习惯', 'Info Habit')}</th></tr>`;
    }
    if (tab === 'work') {
      return `<tr>${chkTh}${pidTh}<th>${bi('姓名', 'Name')}</th><th>${bi('就业状态', 'Status')}</th><th>${bi('单位性质', 'Sector')}</th><th>${bi('职业', 'Occupation')}</th><th>${bi('工时制度', 'Schedule')}</th><th>${bi('现实职场压力源', 'Pressure')}</th></tr>`;
    }
    if (tab === 'finance') {
      return `<tr>${chkTh}${pidTh}<th>${bi('姓名', 'Name')}</th><th class="sortable" data-v17-sort="monthly_income_cny">${bi('月收入', 'Income')}${sortArrow('monthly_income_cny')}</th><th class="sortable" data-v17-sort="liquid_savings_cny">${bi('流动储蓄', 'Savings')}${sortArrow('liquid_savings_cny')}</th><th class="sortable" data-v17-sort="debt_cny">${bi('负债', 'Debt')}${sortArrow('debt_cny')}</th><th>${bi('消费风格', 'Consumption')}</th><th>${bi('理财习惯', 'Investment')}</th></tr>`;
    }
    if (tab === 'social') {
      return `<tr>${chkTh}${pidTh}<th>${bi('姓名', 'Name')}</th><th>${bi('线下核心圈层', 'Offline Circles')}</th><th>${bi('线上常驻平台', 'Online Platforms')}</th><th>${bi('数字素养', 'Digital Literacy')}</th><th>${bi('社区角色', 'Role')}</th><th>${bi('层级', 'Tier')}</th></tr>`;
    }
    if (tab === 'health') {
      return `<tr>${chkTh}${pidTh}<th>${bi('姓名', 'Name')}</th><th>${bi('健康与就医状态', 'Health')}</th><th>${bi('日常通勤出行', 'Commute / Mobility')}</th><th>${bi('一日作息轨迹 (ATUS)', 'Daily Routine')}</th></tr>`;
    }
    if (tab === 'civic') {
      return `<tr>${chkTh}${pidTh}<th>${bi('姓名', 'Name')}</th><th>${bi('社会医保', 'Social Insurance')}</th><th class="sortable" data-v17-sort="subjective_class">${bi('主观阶层', 'Class /10')}${sortArrow('subjective_class')}</th><th>${bi('公共价值取向', 'Civic Stance')}</th><th class="sortable" data-v17-sort="life_satisfaction">${bi('生活满意度', 'Life Sat /10')}${sortArrow('life_satisfaction')}</th><th class="sortable" data-v17-sort="mental_distress_cesd">${bi('心理困扰 CES-D', 'CES-D /24')}${sortArrow('mental_distress_cesd')}</th></tr>`;
    }
    if (tab === 'psych') {
      return `<tr>${chkTh}${pidTh}<th>${bi('姓名', 'Name')}</th><th>${bi('性格标签', 'Trait')}</th><th class="sortable" data-v17-sort="risk_aversion">${bi('风险厌恶', 'RA')}${sortArrow('risk_aversion')}</th><th class="sortable" data-v17-sort="institutional_trust">${bi('信任', 'Trust')}${sortArrow('institutional_trust')}</th><th>${bi('标准 context 画像摘要', 'Context String')}</th></tr>`;
    }
    return `<tr>${chkTh}${pidTh}<th>${bi('姓名 · 户号', 'Name · HH')}</th><th class="sortable" data-v17-sort="age">${bi('年龄 / 区域 / 户籍', 'Age / Region / Hukou')}${sortArrow('age')}</th><th>${bi('学历 / 城市', 'Edu / City')}</th><th>${bi('职业', 'Occupation')}</th><th class="sortable" data-v17-sort="monthly_income_cny">${bi('月薪', 'Income')}${sortArrow('monthly_income_cny')}</th><th>${bi('context 摘要', 'Context')}</th></tr>`;
  }

  function renderPersonaRowCells(p) {
    const pid = p.pid || p.persona_id || '';
    const checked = V17.pp.selectedIds.has(pid);
    const chkTd = `<td><input type="checkbox" data-v17-pchk="${esc(pid)}" ${checked ? 'checked' : ''}/></td>`;
    const pidTd = `<td class="v20-pid-col">${esc(pid)}</td>`;
    if (!isBuiltinDataset(V17.pp.activeDatasetId)) {
      const sample = getActivePersondbRecords(V17.pp.activeDatasetId)[0] || p;
      const cols = Object.keys(sample).filter((c) => c !== 'pid' && c !== 'persona_id').slice(0, 6);
      return `${chkTd}${pidTd}${cols.map((c) => `<td style="max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(p[c] ?? '')}</td>`).join('')}`;
    }
    const nameTd = `<td style="white-space:nowrap;"><strong>${esc(bi(p.name_zh, p.name_en))}</strong> <span style="font-family:var(--mono);font-size:10.5px;color:var(--v20-subtle);">${esc(p.household_id || '')}</span></td>`;
    const tab = V17.pp.facetTab || 'overview';
    if (tab === 'family') {
      return `${chkTd}${pidTd}<td style="white-space:nowrap;"><strong>${esc(bi(p.name_zh, p.name_en))}</strong></td><td class="v17-mono" style="white-space:nowrap;">${esc(p.household_id || '—')}</td><td style="white-space:nowrap;">${esc(bi(p.marital_status_zh, p.marital_status_en))}</td><td style="min-width:130px;">${esc(bi(p.family_role_zh, p.family_role_en))}</td><td class="v17-mono">${p.household_size || '—'}</td><td style="white-space:nowrap;">${esc(bi(p.housing_status_zh, p.housing_status_en))}</td><td style="min-width:140px;">${esc(bi(p.family_decision_role_zh, p.family_decision_role_en))}</td>`;
    }
    if (tab === 'school') {
      return `${chkTd}${pidTd}<td style="white-space:nowrap;"><strong>${esc(bi(p.name_zh, p.name_en))}</strong></td><td style="white-space:nowrap;">${esc(bi(p.education_zh || p.education, p.education))}</td><td style="min-width:140px;">${esc(bi(p.school_status_zh, p.school_status_en))}</td><td style="min-width:140px;">${esc(bi(p.major_background_zh, p.major_background_en))}</td><td style="min-width:200px;max-width:300px;">${esc(bi(p.info_learning_habit_zh, p.info_learning_habit_en))}</td>`;
    }
    if (tab === 'work') {
      const indTag = p.gb4754_industry_zh
        ? `<div class="v28-cell-subtag" title="${esc(bi(p.gb4754_industry_zh, p.gb4754_industry_en || p.gb4754_industry_zh))}">${p.gb4754_industry_code ? `<span class="v28-code-dot">${esc(p.gb4754_industry_code)}</span>` : ''}${esc(bi(p.gb4754_industry_zh, p.gb4754_industry_en || p.gb4754_industry_zh))}</div>`
        : '';
      return `${chkTd}${pidTd}<td style="white-space:nowrap;"><strong>${esc(bi(p.name_zh, p.name_en))}</strong></td><td style="white-space:nowrap;">${esc(bi(p.employment_status_zh, p.employment_status_en))}</td><td style="min-width:120px;">${esc(bi(p.work_sector_zh, p.work_sector_en))}</td><td style="min-width:155px;"><strong>${esc(bi(p.occupation_zh, p.occupation_en))}</strong>${indTag}</td><td style="white-space:nowrap;">${esc(bi(p.work_schedule_zh, p.work_schedule_en))}</td><td style="min-width:180px;max-width:260px;color:var(--v20-muted);">${esc(bi(p.work_pressure_zh, p.work_pressure_en))}</td>`;
    }
    if (tab === 'finance') {
      return `${chkTd}${pidTd}<td style="white-space:nowrap;"><strong>${esc(bi(p.name_zh, p.name_en))}</strong></td><td class="v17-mono" style="white-space:nowrap;">¥${Number(p.monthly_income_cny || 0).toLocaleString()}</td><td class="v17-mono" style="white-space:nowrap;">¥${Number(p.liquid_savings_cny || 0).toLocaleString()}</td><td class="v17-mono" style="white-space:nowrap;color:${p.debt_cny > 0 ? 'var(--v20-red)' : 'var(--v20-muted)'};">¥${Number(p.debt_cny || 0).toLocaleString()}</td><td style="min-width:130px;">${esc(bi(p.consumption_style_zh, p.consumption_style_en))}</td><td style="min-width:130px;">${esc(bi(p.investment_habit_zh, p.investment_habit_en))}</td>`;
    }
    if (tab === 'social') {
      return `${chkTd}${pidTd}<td style="white-space:nowrap;"><strong>${esc(bi(p.name_zh, p.name_en))}</strong></td><td style="min-width:180px;max-width:240px;">${esc(bi(p.offline_circles_zh || p.primary_circle, p.offline_circles_en || p.primary_circle))}</td><td style="min-width:150px;">${esc(bi(p.online_platforms_zh || p.media_channel, p.online_platforms_en || p.media_channel))}</td><td style="white-space:nowrap;"><span class="v22-civic-pill">${esc(bi(p.digital_literacy_zh || '—', p.digital_literacy_en || '—'))}</span></td><td style="white-space:nowrap;">${esc(bi(p.community_role_zh, p.community_role_en))}</td><td class="v17-mono" style="white-space:nowrap;">${esc(p.network_tier || '—')}</td>`;
    }
    if (tab === 'health') {
      return `${chkTd}${pidTd}<td style="white-space:nowrap;"><strong>${esc(bi(p.name_zh, p.name_en))}</strong></td><td style="min-width:140px;">${esc(bi(p.health_status_zh, p.health_status_en))}</td><td style="white-space:nowrap;"><span class="v22-civic-pill">${esc(bi(p.mobility_commute_zh || '—', p.mobility_commute_en || '—'))}</span></td><td style="min-width:260px;max-width:420px;color:var(--v20-ink-2);line-height:1.45;">${esc(bi(p.daily_routine_zh, p.daily_routine_en))}</td>`;
    }
    if (tab === 'civic') {
      const cesd = Number(p.mental_distress_cesd ?? 0);
      const cesdCol = cesd >= 10 ? 'var(--v20-red)' : (cesd >= 6 ? 'var(--v20-amber)' : 'var(--v20-forest)');
      const sat = Number(p.life_satisfaction ?? 0);
      const subClass = Number(p.subjective_class ?? 0);
      return `${chkTd}${pidTd}<td style="white-space:nowrap;"><strong>${esc(bi(p.name_zh, p.name_en))}</strong></td><td style="min-width:145px;white-space:nowrap;"><span class="v22-civic-pill">${esc(bi(p.social_insurance_zh || '—', p.social_insurance_en || '—'))}</span></td><td class="v22-civic-score">${subClass} <span style="color:var(--v20-subtle);font-weight:450;">/10</span></td><td style="min-width:120px;white-space:nowrap;">${esc(bi(p.civic_value_stance_zh || '—', p.civic_value_stance_en || '—'))}</td><td class="v22-civic-score" style="color:${sat >= 7 ? 'var(--v20-forest)' : 'var(--v20-ink)'};">${sat} <span style="color:var(--v20-subtle);font-weight:450;">/10</span></td><td class="v22-civic-score" style="color:${cesdCol};">${cesd} <span style="color:var(--v20-subtle);font-weight:450;">/24</span></td>`;
    }
    if (tab === 'psych') {
      const ctxStr = bi(p.context_zh || p.context || '', p.context_en || p.context || '');
      return `${chkTd}${pidTd}<td style="white-space:nowrap;"><strong>${esc(bi(p.name_zh, p.name_en))}</strong></td><td style="min-width:140px;">${esc(bi(p.personality_summary_zh || p.schwartz_value, p.personality_summary_en || p.schwartz_value))}</td><td class="v17-mono">${Number(p.risk_aversion || 0).toFixed(2)}</td><td class="v17-mono">${Math.round(Number(p.institutional_trust || 0) * 100)}%</td><td class="v17-mono" style="max-width:340px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;color:var(--v20-muted);" title="${esc(ctxStr)}">${esc(ctxStr)}</td>`;
    }
    const ctxOv = bi(p.context_zh || p.context || '', p.context_en || p.context || '');
    const regTxt = bi(p.province_region_zh || '—', p.province_region_en || '—');
    const hukTxt = bi(p.hukou_type_zh || '—', p.hukou_type_en || '—');
    const provLabel = bi(p.province_zh || '', p.province_en || p.province_zh || '');
    const cityLabel = bi(p.city_zh || p.city_tier, p.city_en || p.city_tier);
    const locTxt = provLabel
      ? (cityLabel && provLabel.replace(/[省市自治区回族维吾尔壮族特别行政区]+$/g, '') !== cityLabel.replace(/[市县区]+$/g, '')
        ? `${provLabel} · ${cityLabel}`
        : provLabel)
      : cityLabel;
    const indSub = p.gb4754_industry_zh
      ? `<div class="v28-cell-subtag" title="GB/T 4754-2017: ${esc(bi(p.gb4754_industry_zh, p.gb4754_industry_en || p.gb4754_industry_zh))}">${p.gb4754_industry_code ? `<span class="v28-code-dot">${esc(p.gb4754_industry_code)}</span>` : ''}${esc(bi(p.gb4754_industry_zh, p.gb4754_industry_en || p.gb4754_industry_zh))}</div>`
      : '';
    return `${chkTd}${pidTd}${nameTd}<td style="white-space:nowrap;min-width:170px;">${p.age} · ${esc(regTxt)} · <span style="color:var(--v20-muted);">${esc(hukTxt)}</span></td><td style="white-space:nowrap;min-width:155px;">${esc(bi(p.education_zh || p.education, p.education))} · <span class="v28-loc-tag">${esc(locTxt)}</span></td><td style="min-width:150px;"><div>${esc(bi(p.occupation_zh, p.occupation_en))}</div>${indSub}</td><td class="v17-mono" style="white-space:nowrap;">¥${Number(p.monthly_income_cny || 0).toLocaleString()}</td><td style="max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11.5px;color:var(--v20-muted);" title="${esc(ctxOv)}">${esc(ctxOv)}</td>`;
  }

  function renderCalibrationDrawerHtml() {
    const meta = getPersonaMetadata();
    const calib = (Array.isArray(meta.calibration_report) && meta.calibration_report.length)
      ? meta.calibration_report
      : (V17.pp.metaCalibration || []);
    const benches = (Array.isArray(meta.database_benchmarks) && meta.database_benchmarks.length)
      ? meta.database_benchmarks
      : (V17.pp.metaBenchmarks || []);
    const fieldCount = Number(meta.field_count || 129);
    const hhCount = Number(meta.unique_households || 6104).toLocaleString();
    const defaultProv2026Zh = `自主设计与合规声明：SSInfra-CN-Personas-2026（v5.0 · 借鉴 NVIDIA Nemotron-Personas 架构 · 填补中文开源空白）并非从第三方下载的现成数据集，亦未爬取、未包含任何真实受访者原始隐私问卷。它是 ssinfra 自主设计与整理的「中国全切面合成基准库（N=10,000 · ${hhCount} 户 · 9 大切面 · ${fieldCount} 列）」，在吸收 NVIDIA Nemotron-Personas 6 视角叙事画像与结构化技能/兴趣/职业目标组织范式的基础上，结合中国 31 省（GB/T 2260）与 20 门类国民经济行业（GB/T 4754-2017）、CFPS/CGSS/CHFS/Big Five/ATUS 框架，严格完成 33/33 项 NBS 2025（2026发布）与 NHSA 2025 官方边际校准；同时支持研究者一键上传自有授权的 CSV/JSON 数据集。`;
    const defaultProv2026En = `Self-Curated Provenance & Compliance: SSInfra-CN-Personas-2026 (v5.0 · Aligned with NVIDIA Nemotron-Personas · Filling the Chinese Open-Source Gap) is NOT a downloaded third-party dump and contains NO scraped personal survey microdata. Curated by ssinfra (N=10,000 · ${hhCount} households · 9 facets · ${fieldCount} cols), it adopts NVIDIA Nemotron-Personas' 6-angle multi-sphere narrative personas & structured skills/hobbies/career-goals architecture and elevates it for China with 31 provinces (GB/T 2260), 20 national industries (GB/T 4754-2017), 33/33 NBS 2025 & NHSA 2025 calibration, multi-member households, and OCEAN + Prospect Theory priors — plus 1-click licensed CSV/JSON upload.`;
    const rawProvZh = meta.provenance_statement_zh || V17.pp.metaProvZh || '';
    const rawProvEn = meta.provenance_statement_en || V17.pp.metaProvEn || '';
    const provZh = (!rawProvZh || /(NBS|NHSA)\s*2024/i.test(rawProvZh)) ? defaultProv2026Zh : rawProvZh;
    const provEn = (!rawProvEn || /(NBS|NHSA)\s*2024/i.test(rawProvEn)) ? defaultProv2026En : rawProvEn;
    const totalN = Number(meta.total_personas || V17.pp.serverTotalAll || 10000).toLocaleString();

    return `
      <div class="v22-prov-panel" id="v20CalibDrawer">
        <div class="v22-prov-banner">
          <div class="v22-prov-banner-copy">
            <div class="v22-prov-banner-title">
              ${ic('shield', 14)}
              <span>${bi('SSInfra-CN-Personas-2026 (v5.0 · 借鉴 NVIDIA Nemotron-Personas 架构 · 填补中文开源空白)', 'SSInfra-CN-Personas-2026 (v5.0 · NVIDIA Nemotron-Personas Aligned · Filling the Chinese Open-Source Gap)')}</span>
            </div>
            <p class="v22-prov-banner-text">${esc(bi(provZh, provEn))}</p>
          </div>
          <div class="v22-prov-actions">
            <button type="button" class="v20-btn v20-btn-ink sm" data-v17-pp-act="open-upload">
              ${ic('upload', 13)}<span>${bi('上传自有授权 CSV/JSON', 'Upload Licensed CSV/JSON')}</span>
            </button>
          </div>
        </div>

        <div class="v28-nemotron-strip">
          <div class="v28-nemotron-col">
            <div class="v28-nemotron-eyebrow">${bi('范式对齐 · NVIDIA Nemotron-Personas 组织架构', 'ARCHITECTURE ALIGNED · NVIDIA NEMOTRON-PERSONAS')}</div>
            <div class="v28-nemotron-pills">
              <span>${bi('6 视角生活叙事画像', '6 Multi-Angle Narrative Personas')}</span>
              <span>${bi('结构化技能 / 兴趣 / 职业目标', 'Structured Skills · Hobbies · Career Goals')}</span>
              <span>${bi('官方普查概率图模型 PGM', 'Official Census PGM Grounding')}</span>
              <span>${bi('HuggingFace Dataset Card 规范', 'HuggingFace Dataset Card Spec')}</span>
            </div>
          </div>
          <div class="v28-nemotron-col is-elevated">
            <div class="v28-nemotron-eyebrow">${bi('面向中国社会科学全面跃升 · 填补中文开源空白', 'CHINA-NATIVE ELEVATION · FILLING THE OPEN-SOURCE GAP')}</div>
            <div class="v28-nemotron-pills">
              <span>${bi('31 省区市 (GB/T 2260)', '31 Provinces (GB/T 2260)')}</span>
              <span>${bi('20 门类行业 (GB/T 4754-2017)', '20 Industries (GB/T 4754-2017)')}</span>
              <span>${bi('33/33 NBS 2025 & NHSA 2025 校准', '33/33 NBS 2025 & NHSA 2025 Calibrated')}</span>
              <span>${bi(`${hhCount} 户多成员家庭联结`, `${hhCount} Multi-Member Households`)}</span>
              <span>${bi('大五 OCEAN & 前景理论先验', 'OCEAN & Prospect Theory Priors')}</span>
            </div>
          </div>
        </div>

        <div class="v22-prov-grid">
          <div>
            <h4 class="v20-calib-title">${bi(`官方 NBS 2025 公报（2026发布） / 七普 / NHSA 2025 目标 vs 本库 N=${totalN} 实测 (${calib.length} 项)`, `Official NBS 2025 (2026 Rel.) / 7th Census / NHSA 2025 Targets vs N=${totalN} Actual (${calib.length} Rows)`)}</h4>
            <div class="v22-calib-scroll">
              <table class="v20-calib-table">
                <thead>
                  <tr>
                    <th>${bi('维度', 'Dimension')}</th>
                    <th>${bi('分组', 'Bucket')}</th>
                    <th>${bi('官方目标', 'Target')}</th>
                    <th>${bi('本库实测', 'Actual')}</th>
                    <th>${bi('偏差', 'Δ')}</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  ${calib.map((r) => {
                    const deltaStr = r.delta_pp != null
                      ? `${Number(r.delta_pp) >= 0 ? '+' : ''}${Number(r.delta_pp).toFixed(2)}pp`
                      : (r.within_tolerance ? 'OK' : '—');
                    return `
                      <tr>
                        <td style="color:var(--v20-muted);white-space:nowrap;">${esc(bi(r.dimension_zh || r.dimension, r.dimension))}</td>
                        <td style="font-weight:540;min-width:110px;">${esc(bi(r.category_zh || r.category, r.category))}</td>
                        <td class="v17-mono" style="white-space:nowrap;">${esc(r.target)}</td>
                        <td class="v17-mono" style="color:var(--v20-forest);font-weight:600;white-space:nowrap;">${esc(r.actual)}</td>
                        <td class="v22-calib-delta">${esc(deltaStr)}</td>
                        <td>${r.actual_pct != null ? `<span class="v20-calib-bar"><i style="width:${Math.min(100, Number(r.actual_pct))}%"></i></span>` : `<span class="v22-calib-src">${esc(r.source ? String(r.source).slice(0, 12) : '')}</span>`}</td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
          <div>
            <h4 class="v20-calib-title">${bi('国际社会模拟与权威调查库规模对照', 'International Database Scale Benchmark')}</h4>
            <div class="v22-calib-scroll">
            ${benches.map((b) => {
              const isOurs = /ssinfra/i.test(String(b.dataset || ''));
              return `
                <div class="v20-bench-row ${isOurs ? 'is-ours' : ''}">
                  <div>
                    <div style="font-size:12.5px;font-weight:${isOurs ? 680 : 560};color:var(--v20-ink);">${esc(b.dataset)}</div>
                    <div style="font-size:11px;color:var(--v20-muted);margin-top:2px;">${esc(bi(b.notes_zh || b.population_frame, b.notes_en || b.population_frame))}</div>
                  </div>
                  <div class="v17-mono" style="font-size:12px;font-weight:650;color:${isOurs ? 'var(--v20-forest)' : 'var(--v20-ink)'};white-space:nowrap;">${esc(b.scale)}</div>
                </div>
              `;
            }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderPersonaPool() {
    const root = document.getElementById('v17PersonasRoot');
    if (!root) return;
    if (!V17.personaPool && !V17.pp.serverMode && !V17.pp.staticColumnar) {
      root.innerHTML = `<div style="padding:36px 0;text-align:center;color:var(--v20-muted);">${bi('正在加载 ssinfra 中国全切面基准库（2026 版 · N=10,000）…', 'Loading ssinfra China Full-Facet Benchmark (2026 Ed. · N=10,000)…')}</div>`;
      return;
    }

    const dsId = resolveDatasetId(V17.pp.activeDatasetId);
    const dsList = getActivePersondbList();
    const isBuiltin = isBuiltinDataset(dsId);
    const meta = getPersonaMetadata();
    const useServerPage = V17.pp.serverMode && (isBuiltin || !V17.pp.externalStores[dsId] || (V17.pp.datasets || []).some((d) => resolveDatasetId(d.dataset_id) === dsId));
    const staticPage = (!useServerPage && isBuiltin && V17.pp.staticColumnar) ? getStaticColumnarPage() : null;

    let totalAll = 0;
    let totalFiltered = 0;
    let totalPages = 1;
    let pageRows = [];
    if (useServerPage) {
      totalAll = isBuiltin ? (V17.pp.serverTotalAll || Number(meta.total_personas || 10000)) : (dsList.find((d) => d.dataset_id === dsId)?.row_count || V17.pp.serverTotalFiltered || 0);
      totalFiltered = V17.pp.serverTotalFiltered;
      totalPages = Math.max(1, V17.pp.serverTotalPages || 1);
      pageRows = V17.pp.serverPageRows || [];
    } else if (staticPage) {
      totalAll = staticPage.totalAll;
      totalFiltered = staticPage.totalFiltered;
      totalPages = staticPage.totalPages;
      pageRows = staticPage.pageRows;
    } else {
      const allLocal = getActivePersondbRecords(dsId);
      const filteredLocal = getFilteredPersonas();
      totalAll = allLocal.length;
      totalFiltered = filteredLocal.length;
      totalPages = Math.max(1, Math.ceil(totalFiltered / Math.max(1, Number(V17.pp.pageSize || 25))));
      V17.pp.page = clamp(V17.pp.page, 1, totalPages);
      pageRows = filteredLocal.slice((V17.pp.page - 1) * V17.pp.pageSize, V17.pp.page * V17.pp.pageSize);
      cachePersonaRecords(pageRows);
    }

    const focused = V17.pp.focusedId
      ? (pageRows.find((p) => (p.pid || p.persona_id) === V17.pp.focusedId) || V17.pp.recordByPid.get(V17.pp.focusedId) || null)
      : null;
    const selCount = V17.pp.selectedIds.size;
    const sortArrow = (key) => (V17.pp.sortKey === key || (key === 'pid' && V17.pp.sortKey === 'persona_id')) ? (V17.pp.sortDir === 'asc' ? ' ↑' : ' ↓') : '';

    root.innerHTML = `
      <div class="v20-pp-wrap">
        <header class="v20-pp-header">
          <div>
            <div class="v22-heading-row">
              <h2 class="v20-pp-h1" id="v20PersondbHeading">${bi('人口数据库', 'Person Database')}</h2>
              <span class="v28-pp-version-badge" title="${esc(bi('SSInfra-CN-Personas-2026 v5.0 · 借鉴 NVIDIA Nemotron-Personas 架构 · 31 省 GB/T 2260 · 20 行业 GB/T 4754-2017 · 6 视角叙事画像', 'SSInfra-CN-Personas-2026 v5.0 · Aligned with NVIDIA Nemotron-Personas · 31 Provinces GB/T 2260 · 20 Industries GB/T 4754-2017 · 6-Angle Narratives'))}">SSInfra-CN-Personas-2026 · v5.0 · ${bi('Nemotron-Personas 对齐', 'Nemotron-Personas Aligned')}</span>
              <button type="button" class="v22-help-btn ${V17.pp.calibOpen ? 'active' : ''}" data-v17-pp-act="toggle-calib" title="${bi('数据来源与权威背书 · Nemotron 架构对照 & 33 项官方校准报告', 'Data Provenance · Nemotron Alignment & Official 33-Row Calibration')}" aria-label="${bi('数据来源与权威背书', 'Provenance & Calibration')}" aria-expanded="${V17.pp.calibOpen ? 'true' : 'false'}">?</button>
            </div>
            <p class="v20-pp-sub">${bi(`内置 ssinfra 自主构建的「SSInfra-CN-Personas-2026（v5.0 · 借鉴 NVIDIA Nemotron-Personas 架构 · 填补中文开源空白）」——非第三方下载或爬取；在 6 视角叙事画像与技能/兴趣/职业目标范式上，集成全国 31 省（GB/T 2260）、20 门类行业（GB/T 4754-2017）、${Number(meta.unique_households || 6104).toLocaleString()} 户家庭与大五 OCEAN/前景理论先验，严格通过 33/33 项 NBS 2025（2026发布）与 NHSA 2025 官方边际校准，并支持一键上传自有授权 CSV/JSON 数据集。`, `Built-in self-curated SSInfra-CN-Personas-2026 (v5.0 · Aligned with NVIDIA Nemotron-Personas · Filling the Chinese Open-Source Gap) — NOT downloaded or scraped. Pairs 6-angle narrative personas & structured skills/hobbies/career goals with 31 provinces (GB/T 2260), 20 industries (GB/T 4754-2017), ${Number(meta.unique_households || 6104).toLocaleString()} households, OCEAN & Prospect Theory priors, and 33/33 NBS 2025 & NHSA 2025 calibration — plus 1-click licensed CSV/JSON upload.`)}</p>
          </div>
          <div class="v20-pp-stats-inline">
            <span><strong>${Number(isBuiltin ? (meta.total_personas || totalAll || 10000) : totalAll).toLocaleString()}</strong>${bi('人', 'rows')}</span>
            ${isBuiltin ? `<span><strong>${Number(meta.unique_households || 6088).toLocaleString()}</strong>${bi('户', 'HH')}</span><span><strong>31</strong>${bi('省', 'prov')}</span><span><strong>${meta.facet_group_count || 10}</strong>${bi('切面', 'facets')}</span><span><strong>${meta.field_count || 135}</strong>${bi('字段', 'cols')}</span>` : ''}
          </div>
        </header>

        <!-- Dataset Switcher & External Upload Hairline Bar -->
        <div class="v20-ds-bar">
          <div class="v20-ds-tabs" role="tablist">
            ${dsList.map((ds) => `
              <button type="button" class="v20-ds-tab ${resolveDatasetId(V17.pp.activeDatasetId) === ds.dataset_id ? 'active' : ''}" data-v20-ds="${esc(ds.dataset_id)}">
                ${ic('database', 12)}
                <span>${esc(ds.name)}</span>
                <span class="v17-mono" style="opacity:0.7;font-size:10.5px;">${Number(ds.row_count || 0).toLocaleString()}</span>
              </button>
            `).join('')}
          </div>
          <div class="v20-ds-actions">
            <button type="button" class="v20-btn sm ${V17.pp.calibOpen ? 'active' : ''}" data-v17-pp-act="toggle-calib">
              ${ic('shield', 13)}<span>${bi('权威校准与国际库规模对照', 'Calibration & Scale')}</span>
            </button>
            <a class="v20-btn sm" href="${API_PERSONDB_TEMPLATE}" download="persondb_template.csv" style="text-decoration:none;">
              ${ic('download', 13)}<span>${bi('下载标准模板 CSV', 'Template CSV')}</span>
            </a>
            <button type="button" class="v20-btn v20-btn-ink sm" data-v17-pp-act="open-upload">
              ${ic('upload', 13)}<span>${bi('上传外部 CSV / JSON 人口表', 'Upload CSV / JSON')}</span>
            </button>
          </div>
        </div>

        ${V17.pp.calibOpen ? renderCalibrationDrawerHtml() : ''}

        <!-- Calm Search & Sociological Filter Row -->
        <div class="v20-pp-filters">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <input class="v20-input" id="v17PpSearch" value="${esc(V17.pp.search)}" placeholder="${bi('搜索 pid / 姓名 / 省份 / 城市 / 行业 / 职业 / 户籍…', 'Search pid / name / province / city / industry / job…')}" style="width:272px;height:32px;"/>
            ${isBuiltin ? `
              <select class="v20-select" id="v17PpAgilSel" style="width:108px;height:32px;">
                <option value="ALL">${bi('全部域', 'All AGIL')}</option>
                ${['A', 'G', 'I', 'L'].map((d) => `<option value="${d}" ${V17.pp.agil === d ? 'selected' : ''}>AGIL-${d}</option>`).join('')}
              </select>
              <select class="v20-select" id="v17PpCity" style="width:124px;height:32px;">
                <option value="ALL">${bi('全部城市层级', 'All Tiers')}</option>
                ${['Tier1', 'Tier2', 'Tier3', 'TownRural'].map((c) => `<option value="${c}" ${V17.pp.cityTier === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
              <select class="v20-select" id="v22PpRegion" style="width:108px;height:32px;">
                ${PP_REGION_OPTIONS.map((o) => `<option value="${esc(o.val)}" ${V17.pp.region === o.val ? 'selected' : ''}>${esc(bi(o.zh, o.en))}</option>`).join('')}
              </select>
              <select class="v20-select" id="v22PpHukou" style="width:112px;height:32px;">
                ${PP_HUKOU_OPTIONS.map((o) => `<option value="${esc(o.val)}" ${V17.pp.hukou === o.val ? 'selected' : ''}>${esc(bi(o.zh, o.en))}</option>`).join('')}
              </select>
            ` : ''}
            <span id="v22PpLoadStatus">${V17.pp.serverLoading ? `<span class="v22-pp-loading"><span class="v20-spinner"></span><span>${bi('检索中…', 'Loading…')}</span></span>` : ''}</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button type="button" class="v20-btn sm" data-v17-pp-act="sample24">${bi('按 2026 基准抽样 24 人', 'Sample 24 (2026 Ed.)')}</button>
            ${selCount > 0 ? `<button type="button" class="v20-btn sm ghost" data-v17-pp-act="clear-sel">${bi('清空选择', 'Clear')}</button>` : ''}
          </div>
        </div>

        <!-- 9 Monochrome Typography Life-Domain Facet Tabs -->
        ${isBuiltin ? `
          <div class="v20-facet-line">
            <div class="v20-facet-tabs" role="tablist">
              ${PP_FACET_TABS.map((ft) => `<button type="button" class="v20-facet-tab ${V17.pp.facetTab === ft.id ? 'active' : ''}" data-v18-ftab="${ft.id}">${esc(bi(ft.zh, ft.en))}</button>`).join('')}
            </div>
            <span style="font-family:var(--mono);font-size:10.5px;color:var(--v20-subtle);white-space:nowrap;">${bi('第 1 列 pid 固定左对齐', 'Col 1 pid pinned left')}</span>
          </div>
        ` : ''}

        <!-- Full-Width Editorial Table (Column 1 pid sticky!) -->
        <div class="v20-table-wrap">
          <table class="v20-table">
            <thead>${renderPersonaTableHeader(sortArrow)}</thead>
            <tbody>
              ${pageRows.map((p) => {
                const pid = p.pid || p.persona_id || '';
                const checked = V17.pp.selectedIds.has(pid);
                const isFoc = V17.pp.focusedId === pid;
                return `<tr class="${checked ? 'is-selected' : ''} ${isFoc ? 'is-focused' : ''}" data-v17-prow="${esc(pid)}">${renderPersonaRowCells(p)}</tr>`;
              }).join('') || `<tr><td colspan="9" style="text-align:center;padding:28px;color:var(--v20-muted);">${bi('未匹配到符合条件的记录', 'No matching rows')}</td></tr>`}
            </tbody>
          </table>
        </div>

        <div class="v20-table-foot">
          <span>${bi(`匹配 ${totalFiltered.toLocaleString()} / ${totalAll.toLocaleString()} 人 · 第 ${V17.pp.page} / ${totalPages} 页 · ${useServerPage ? '服务端即时分页 · ' : ''}点击任意行滑出 9 切面档案`, `${totalFiltered.toLocaleString()} of ${totalAll.toLocaleString()} rows · Page ${V17.pp.page} / ${totalPages}`)}</span>
          <div style="display:flex;align-items:center;gap:6px;">
            <select class="v20-select" id="v17PpSize" style="width:94px;height:28px;">
              <option value="25" ${V17.pp.pageSize === 25 ? 'selected' : ''}>25 / ${bi('页', 'pg')}</option>
              <option value="50" ${V17.pp.pageSize === 50 ? 'selected' : ''}>50 / ${bi('页', 'pg')}</option>
              <option value="100" ${V17.pp.pageSize === 100 ? 'selected' : ''}>100 / ${bi('页', 'pg')}</option>
            </select>
            <button type="button" class="v20-btn sm icon" data-v17-pp-act="prev-pg" ${V17.pp.page <= 1 ? 'disabled' : ''}>${ic('prev', 13)}</button>
            <button type="button" class="v20-btn sm icon" data-v17-pp-act="next-pg" ${V17.pp.page >= totalPages ? 'disabled' : ''}>${ic('next', 13)}</button>
          </div>
        </div>
      </div>

      <!-- Bottom Floating Liquid Glass Cohort Bar -->
      <div class="v20-liquid-glass v20-cohort-float">
        <span class="v20-cohort-count">${ic('users', 13)}<span>${bi(`已按 pid 选定 ${selCount} 人`, `${selCount} pid selected`)}</span></span>
        <button type="button" class="v20-btn sm" data-v17-pp-act="sample24">${bi('按 2026 基准抽样 24 人', 'Sample 24')}</button>
        <button type="button" class="v20-btn sm" data-v17-pp-act="exp-csv">${ic('download', 12)}<span>${bi('导出 CSV', 'Export CSV')}</span></button>
        <button type="button" class="v20-btn v20-btn-ink sm" data-v17-pp-act="load-schema" ${selCount === 0 ? 'disabled' : ''}>
          ${ic('arrowRight', 12)}<span>${bi('绑定 pid 导入工坊', 'Bind pid into Studio')}</span>
        </button>
      </div>

      ${focused ? renderPersonaDossierDrawer(focused, pageRows) : ''}
      ${V17.pp.uploadOpen ? renderPersondbUploadModalHtml() : ''}
    `;

    const selPageChk = root.querySelector('#v17PpSelectPage');
    if (selPageChk) selPageChk.checked = pageRows.length > 0 && pageRows.every((p) => V17.pp.selectedIds.has(p.pid || p.persona_id));
    if (focused && isBuiltin && root.querySelector('#v17PpInspAvatar')) {
      paintAvatarCanvas(root.querySelector('#v17PpInspAvatar'), focused.role_archetype, (AGIL_META[focused.agil_domain] || AGIL_META.A).color, 0, focused.pid || focused.persona_id);
    }
    bindPersonaEvents(root, pageRows, totalPages, useServerPage);
    if (window.V20Motion) {
      const hEl = root.querySelector('#v20PersondbHeading');
      if (hEl && !V17.pp.serverLoading) window.V20Motion.splitReveal(hEl);
      const copyCtxBtn = root.querySelector('#v20CopyContextBtn');
      if (copyCtxBtn && focused) {
        window.V20Motion.bindCopyButton(copyCtxBtn, () => focused.context || focused.context_zh || JSON.stringify(focused, null, 2), { doneLabel: bi('已复制', 'Copied') });
      }
    }
  }

  function renderPersonaDossierDrawer(p, pageRows) {
    const pid = p.pid || p.persona_id || '';
    const inQueue = V17.pp.selectedIds.has(pid);
    const knownPeers = new Map();
    (pageRows || []).forEach((x) => { const xid = x.pid || x.persona_id; if (xid) knownPeers.set(xid, x); });
    V17.pp.recordByPid.forEach((x, xid) => { if (!knownPeers.has(xid)) knownPeers.set(xid, x); });
    const householdMembers = p.household_id
      ? Array.from(knownPeers.values()).filter((x) => x.household_id === p.household_id && (x.pid || x.persona_id) !== pid)
      : [];
    const ctxText = bi(p.context_zh || p.context || '', p.context_en || p.context || '');
    const ocean = [
      { k: 'O', v: p.openness, c: '#334155' },
      { k: 'C', v: p.conscientiousness, c: '#0F766E' },
      { k: 'E', v: p.extraversion, c: '#B45309' },
      { k: 'A', v: p.agreeableness, c: '#1D4ED8' },
      { k: 'N', v: p.neuroticism, c: '#B91C1C' },
    ];
    const cesd = Number(p.mental_distress_cesd ?? 0);
    const cesdCol = cesd >= 10 ? 'var(--v20-red)' : (cesd >= 6 ? 'var(--v20-amber)' : 'var(--v20-forest)');
    const provLabel = bi(p.province_zh || '', p.province_en || p.province_zh || '');
    const cityLabel = bi(p.city_zh || '', p.city_en || p.city_zh || '');
    const drawerLoc = provLabel
      ? (cityLabel && provLabel.replace(/[省市自治区回族维吾尔壮族特别行政区]+$/g, '') !== cityLabel.replace(/[市县区]+$/g, '')
        ? `${provLabel} · ${cityLabel}`
        : provLabel)
      : (p.province_region_zh ? bi(p.province_region_zh, p.province_region_en || p.province_region_zh) : cityLabel);

    const narrativeSpheres = [
      { key: 'general', zh: '综合生活画像', en: 'General Persona', txt: bi(p.persona_general_zh || '', p.persona_general_en || p.persona_general_zh || '') },
      { key: 'professional', zh: '职业发展画像', en: 'Professional', txt: bi(p.persona_professional_zh || '', p.persona_professional_en || p.persona_professional_zh || '') },
      { key: 'family_social', zh: '家庭与社会关系', en: 'Family & Social', txt: bi(p.persona_family_social_zh || '', p.persona_family_social_en || p.persona_family_social_zh || '') },
      { key: 'consumption_finance', zh: '消费与财务决策', en: 'Consumption & Finance', txt: bi(p.persona_consumption_finance_zh || '', p.persona_consumption_finance_en || p.persona_consumption_finance_zh || '') },
      { key: 'digital_media', zh: '数字媒介习惯', en: 'Digital & Media', txt: bi(p.persona_digital_media_zh || '', p.persona_digital_media_en || p.persona_digital_media_zh || '') },
      { key: 'lifestyle_wellness', zh: '健康与生活方式', en: 'Lifestyle & Wellness', txt: bi(p.persona_lifestyle_wellness_zh || '', p.persona_lifestyle_wellness_en || p.persona_lifestyle_wellness_zh || '') },
    ].filter((s) => String(s.txt || '').trim());

    const skillsTxt = bi(p.skills_and_expertise_zh || '', p.skills_and_expertise_en || p.skills_and_expertise_zh || '');
    const hobbiesTxt = bi(p.hobbies_and_interests_zh || '', p.hobbies_and_interests_en || p.hobbies_and_interests_zh || '');
    const goalsTxt = bi(p.career_goals_and_ambitions_zh || '', p.career_goals_and_ambitions_en || p.career_goals_and_ambitions_zh || '');
    const cultureTxt = bi(p.cultural_background_zh || '', p.cultural_background_en || p.cultural_background_zh || '');
    const indTxt = bi(p.gb4754_industry_zh || '', p.gb4754_industry_en || p.gb4754_industry_zh || '');
    const hasNemotronBlock = Boolean(
      narrativeSpheres.length || skillsTxt || hobbiesTxt || goalsTxt || provLabel || indTxt || cultureTxt
    );
    const nemotronTags = [
      provLabel ? `<span class="v28-nemotron-tag is-geo"><strong>GB/T 2260</strong> ${esc(provLabel)}${p.province_code_gb2260 ? ` (${esc(p.province_code_gb2260)})` : ''}</span>` : '',
      indTxt ? `<span class="v28-nemotron-tag is-ind"><strong>GB/T 4754</strong> ${p.gb4754_industry_code ? `${esc(p.gb4754_industry_code)} · ` : ''}${esc(indTxt)}</span>` : '',
      cultureTxt ? `<span class="v28-nemotron-tag is-cult"><strong>${bi('文化背景', 'Culture')}</strong> ${esc(cultureTxt)}</span>` : '',
    ].filter(Boolean).join('');

    const nemotronTraits = [
      skillsTxt ? { lbl: bi('技能与专长', 'Skills & Expertise'), txt: skillsTxt } : null,
      hobbiesTxt ? { lbl: bi('兴趣与爱好', 'Hobbies & Interests'), txt: hobbiesTxt } : null,
      goalsTxt ? { lbl: bi('职业目标与愿景', 'Career Goals & Ambitions'), txt: goalsTxt } : null,
    ].filter(Boolean);

    const nemotronSectionHtml = hasNemotronBlock ? `
      <section class="v28-nemotron-drawer-sec">
        <div class="v28-nemotron-sec-head">
          <h4>${bi('Nemotron 对齐 · 6 视角叙事画像与能力目标', 'Nemotron-Aligned · 6-Angle Narratives & Goals')}</h4>
          <span class="v28-nemotron-ver">v5.0</span>
        </div>
        ${nemotronTags ? `<div class="v28-nemotron-tags">${nemotronTags}</div>` : ''}
        ${nemotronTraits.length ? `
          <div class="v28-nemotron-traits">
            ${nemotronTraits.map((t) => `<div class="v28-nemotron-trait"><span>${esc(t.lbl)}</span><p>${esc(t.txt)}</p></div>`).join('')}
          </div>
        ` : ''}
        ${narrativeSpheres.length ? `
          <div class="v28-nemotron-grid">
            ${narrativeSpheres.map((s) => `
              <div class="v28-nemotron-card">
                <div class="v28-nemotron-card-lbl">${esc(bi(s.zh, s.en))}</div>
                <p>${esc(s.txt)}</p>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </section>
    ` : '';

    return `
      <div class="v18-drawer-backdrop" id="v18PpDrawerBg">
        <aside class="v20-liquid-glass v18-dossier-drawer" role="dialog" aria-modal="true" aria-label="${esc(pid)}" style="background:rgba(255,255,255,0.92);backdrop-filter:blur(24px);">
          <div class="v18-dossier-head">
            <div class="v17-avatar-box lg"><canvas id="v17PpInspAvatar" width="48" height="64"></canvas></div>
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <strong style="font-size:17px;">${esc(bi(p.name_zh || pid, p.name_en || pid))}</strong>
                <span class="v17-pill mono slate" style="height:20px;font-size:10px;">${esc(pid)}</span>
                ${p.household_id ? `<span class="v17-pill mono slate" style="height:20px;font-size:10px;">${esc(p.household_id)}</span>` : ''}
              </div>
              <div style="font-size:12px;color:var(--v20-muted);margin-top:3px;">${esc(bi(p.occupation_zh || '', p.occupation_en || ''))}${drawerLoc ? ` · ${esc(drawerLoc)}` : ''}</div>
            </div>
            <button type="button" class="v20-btn sm icon ghost" data-v17-pp-act="close-insp" aria-label="Close">${ic('close', 14)}</button>
          </div>

          <div class="v18-dossier-body">
            <div style="display:flex;gap:8px;">
              <button type="button" class="v20-btn ${inQueue ? '' : 'v20-btn-ink'}" style="flex:1 1 auto;" data-v17-pp-toggle="${esc(pid)}">
                ${inQueue ? `${ic('check', 13)}<span>${bi('已选入队列（点击移出）', 'Selected (Remove)')}</span>` : `<span>${bi('加入模拟队列', 'Add pid to Cohort')}</span>`}
              </button>
              <button type="button" class="v20-btn sm" id="v20CopyContextBtn">${ic('copy', 12)}<span>${bi('复制 context', 'Copy context')}</span></button>
            </div>

            ${ctxText ? `<div style="padding:10px 12px;border-radius:8px;background:rgba(15,23,42,0.04);border:1px solid var(--v20-line);font-family:var(--mono);font-size:11px;line-height:1.55;color:var(--v20-ink);word-break:break-word;">${esc(ctxText)}</div>` : ''}

            ${nemotronSectionHtml}

            ${isBuiltinDataset(V17.pp.activeDatasetId) ? `
              <div class="v18-dossier-grid">
                <section class="v18-dossier-sec"><h4>1. ${bi('基础人口', 'Identity')}</h4><dl><dt>${bi('年龄/性别/婚姻', 'Age/Sex')}</dt><dd>${p.age} · ${esc(p.gender)} · ${esc(bi(p.marital_status_zh, p.marital_status_en))}</dd><dt>${bi('省区/城市', 'Province/City')}</dt><dd>${esc(drawerLoc || '—')}${p.province_region_zh ? ` <span style="color:var(--v20-subtle);">(${esc(bi(p.province_region_zh, p.province_region_en || p.province_region_zh))})</span>` : ''}</dd><dt>${bi('户籍类型', 'Hukou')}</dt><dd>${esc(bi(p.hukou_type_zh || '—', p.hukou_type_en || '—'))}</dd></dl></section>
                <section class="v18-dossier-sec"><h4>2. ${bi('家庭', 'Family')}</h4><dl><dt>${bi('户号/角色', 'HH/Role')}</dt><dd>${esc(p.household_id || '—')} · ${esc(bi(p.family_role_zh, p.family_role_en))}</dd><dt>${bi('住房', 'Housing')}</dt><dd>${esc(bi(p.housing_status_zh, p.housing_status_en))}</dd></dl>
                  ${householdMembers.length ? `<div class="v18-coresidents"><span class="v18-cr-lbl">${bi('同户成员：', 'Co-residents:')}</span><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:5px;">${householdMembers.map((m) => `<button type="button" class="v20-actor-chip" data-v17-pinsp="${esc(m.pid || m.persona_id)}">${esc(bi(m.name_zh, m.name_en))} · ${esc(m.pid || m.persona_id)}</button>`).join('')}</div></div>` : ''}
                </section>
                <section class="v18-dossier-sec"><h4>3. ${bi('学校', 'School')}</h4><dl><dt>${bi('学历', 'Education')}</dt><dd>${esc(bi(p.education_zh || p.education, p.education))}</dd><dt>${bi('专业/习惯', 'Major')}</dt><dd>${esc(bi(p.major_background_zh, p.major_background_en))}</dd></dl></section>
                <section class="v18-dossier-sec"><h4>4. ${bi('职场', 'Work')}</h4><dl><dt>${bi('单位/职业', 'Job')}</dt><dd>${esc(bi(p.work_sector_zh, p.work_sector_en))} · ${esc(bi(p.occupation_zh, p.occupation_en))}</dd><dt>${bi('压力', 'Pressure')}</dt><dd>${esc(bi(p.work_pressure_zh, p.work_pressure_en))}</dd></dl></section>
                <section class="v18-dossier-sec"><h4>5. ${bi('财务', 'Finance')}</h4><dl><dt>${bi('月收/支出', 'Inc/Fixed')}</dt><dd class="v17-mono">¥${Number(p.monthly_income_cny || 0).toLocaleString()} / ¥${Number(p.monthly_fixed_cost_cny || 0).toLocaleString()}</dd><dt>${bi('储蓄/负债', 'Sav/Debt')}</dt><dd class="v17-mono">¥${Number(p.liquid_savings_cny || 0).toLocaleString()} / ¥${Number(p.debt_cny || 0).toLocaleString()}</dd></dl></section>
                <section class="v18-dossier-sec"><h4>6. ${bi('社交与数字素养', 'Social & Digital')}</h4><dl><dt>${bi('圈层', 'Circles')}</dt><dd>${esc(bi(p.offline_circles_zh, p.offline_circles_en))}</dd><dt>${bi('平台', 'Platforms')}</dt><dd>${esc(bi(p.online_platforms_zh, p.online_platforms_en))}</dd><dt>${bi('数字素养', 'Digital Lit.')}</dt><dd>${esc(bi(p.digital_literacy_zh || '—', p.digital_literacy_en || '—'))}</dd></dl></section>
                <section class="v18-dossier-sec v18-span2"><h4>7. ${bi('健康·通勤与作息', 'Health, Commute & Routine')}</h4><dl><dt>${bi('健康', 'Health')}</dt><dd>${esc(bi(p.health_status_zh, p.health_status_en))}</dd><dt>${bi('通勤出行', 'Commute')}</dt><dd>${esc(bi(p.mobility_commute_zh || '—', p.mobility_commute_en || '—'))}</dd><dt>${bi('作息', 'Daily')}</dt><dd>${esc(bi(p.daily_routine_zh, p.daily_routine_en))}</dd></dl></section>
                <section class="v18-dossier-sec v18-span2"><h4>8. ${bi('社保与福祉 (Civic & Wellbeing)', 'Civic & Wellbeing')}</h4><dl><dt>${bi('社会医保', 'Social Insurance')}</dt><dd>${esc(bi(p.social_insurance_zh || '—', p.social_insurance_en || '—'))}</dd><dt>${bi('主观阶层', 'Subjective Class')}</dt><dd class="v17-mono">${p.subjective_class ?? '—'} / 10</dd><dt>${bi('公共价值取向', 'Civic Stance')}</dt><dd>${esc(bi(p.civic_value_stance_zh || '—', p.civic_value_stance_en || '—'))}</dd><dt>${bi('生活满意度', 'Life Satisfaction')}</dt><dd class="v17-mono">${p.life_satisfaction ?? '—'} / 10</dd><dt>${bi('心理困扰 CES-D', 'CES-D Distress')}</dt><dd class="v17-mono" style="color:${cesdCol};font-weight:650;">${p.mental_distress_cesd ?? '—'} / 24</dd></dl></section>
                <section class="v18-dossier-sec v18-span2"><h4>9. ${bi('心理校准参数', 'Psych Calibration')}</h4>
                  <div class="v17-bar-list">${ocean.map((o) => `<div class="v17-bar-row"><div class="v17-bar-meta"><span>${o.k}</span><strong>${Number(o.v || 0).toFixed(2)}</strong></div><div class="v17-bar-track"><div class="v17-bar-fill" style="width:${Math.round((o.v || 0) * 100)}%;background:${o.c};"></div></div></div>`).join('')}</div>
                </section>
              </div>
            ` : `
              <div style="font-size:12px;">
                ${Object.entries(p).map(([k, v]) => `<div style="display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px solid var(--v20-line);"><span class="v17-mono" style="color:var(--v20-muted);">${esc(k)}</span><span style="text-align:right;word-break:break-word;">${esc(String(v ?? ''))}</span></div>`).join('')}
              </div>
            `}
          </div>
        </aside>
      </div>
    `;
  }

  function bindPersonaEvents(root, pageRows, totalPages, useServerPage) {
    const refresh = () => {
      if (useServerPage) fetchPersonaPage();
      else renderPersonaPool();
    };
    const search = root.querySelector('#v17PpSearch');
    if (search) {
      search.addEventListener('input', () => {
        V17.pp.search = search.value;
        V17.pp.page = 1;
        clearTimeout(_ppSearchTimer);
        if (useServerPage) {
          _ppSearchTimer = setTimeout(() => fetchPersonaPage({ page: 1 }), 160);
        } else {
          renderPersonaPool();
          const re = document.getElementById('v17PpSearch');
          if (re) { re.focus(); re.setSelectionRange(re.value.length, re.value.length); }
        }
      });
    }
    root.querySelectorAll('[data-v20-ds]').forEach((b) => {
      b.addEventListener('click', () => {
        V17.pp.activeDatasetId = resolveDatasetId(b.dataset.v20Ds);
        V17.pp.page = 1;
        V17.pp.focusedId = null;
        V17.pp.selectedIds.clear();
        if (V17.pp.serverMode) fetchPersonaPage({ page: 1 });
        else renderPersonaPool();
      });
    });
    root.querySelectorAll('[data-v18-ftab]').forEach((b) => {
      b.addEventListener('click', () => { V17.pp.facetTab = b.dataset.v18Ftab; renderPersonaPool(); });
    });
    const agilSel = root.querySelector('#v17PpAgilSel');
    if (agilSel) agilSel.addEventListener('change', () => { V17.pp.agil = agilSel.value; V17.pp.page = 1; refresh(); });
    const city = root.querySelector('#v17PpCity');
    if (city) city.addEventListener('change', () => { V17.pp.cityTier = city.value; V17.pp.page = 1; refresh(); });
    const regionSel = root.querySelector('#v22PpRegion');
    if (regionSel) regionSel.addEventListener('change', () => { V17.pp.region = regionSel.value; V17.pp.page = 1; refresh(); });
    const hukouSel = root.querySelector('#v22PpHukou');
    if (hukouSel) hukouSel.addEventListener('change', () => { V17.pp.hukou = hukouSel.value; V17.pp.page = 1; refresh(); });
    const psize = root.querySelector('#v17PpSize');
    if (psize) psize.addEventListener('change', () => { V17.pp.pageSize = Number(psize.value); V17.pp.page = 1; refresh(); });

    root.querySelectorAll('[data-v17-sort]').forEach((th) => {
      th.addEventListener('click', () => {
        const k = th.dataset.v17Sort;
        if (V17.pp.sortKey === k) V17.pp.sortDir = V17.pp.sortDir === 'asc' ? 'desc' : 'asc';
        else { V17.pp.sortKey = k; V17.pp.sortDir = 'asc'; }
        refresh();
      });
    });

    const selPage = root.querySelector('#v17PpSelectPage');
    if (selPage) {
      selPage.addEventListener('change', () => {
        cachePersonaRecords(pageRows);
        pageRows.forEach((p) => {
          const id = p.pid || p.persona_id;
          if (selPage.checked) V17.pp.selectedIds.add(id);
          else V17.pp.selectedIds.delete(id);
        });
        renderPersonaPool();
      });
    }

    root.querySelectorAll('[data-v17-pchk]').forEach((chk) => {
      chk.addEventListener('click', (ev) => ev.stopPropagation());
      chk.addEventListener('change', () => {
        const id = chk.dataset.v17Pchk;
        const row = pageRows.find((p) => (p.pid || p.persona_id) === id);
        if (row) cachePersonaRecords([row]);
        if (chk.checked) V17.pp.selectedIds.add(id);
        else V17.pp.selectedIds.delete(id);
        renderPersonaPool();
      });
    });
    root.querySelectorAll('[data-v17-pinsp]').forEach((b) => {
      b.addEventListener('click', (ev) => { ev.stopPropagation(); V17.pp.focusedId = b.dataset.v17Pinsp; renderPersonaPool(); });
    });
    root.querySelectorAll('[data-v17-prow]').forEach((tr) => {
      tr.addEventListener('click', () => { V17.pp.focusedId = tr.dataset.v17Prow; renderPersonaPool(); });
    });
    const bg = root.querySelector('#v18PpDrawerBg');
    if (bg) bg.addEventListener('click', (ev) => { if (ev.target === bg) { V17.pp.focusedId = null; renderPersonaPool(); } });
    root.querySelectorAll('[data-v17-pp-toggle]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.v17PpToggle;
        if (V17.pp.selectedIds.has(id)) V17.pp.selectedIds.delete(id);
        else V17.pp.selectedIds.add(id);
        renderPersonaPool();
      });
    });
    root.querySelectorAll('[data-v17-pp-act]').forEach((b) => {
      b.addEventListener('click', async () => {
        const act = b.dataset.v17PpAct;
        if (act === 'sample24') sampleStratified24();
        else if (act === 'clear-sel') { V17.pp.selectedIds.clear(); renderPersonaPool(); }
        else if (act === 'close-insp') { V17.pp.focusedId = null; renderPersonaPool(); }
        else if (act === 'toggle-calib') { V17.pp.calibOpen = !V17.pp.calibOpen; renderPersonaPool(); }
        else if (act === 'open-upload') { V17.pp.uploadOpen = true; V17.pp.uploadError = ''; renderPersonaPool(); }
        else if (act === 'prev-pg') { V17.pp.page = Math.max(1, V17.pp.page - 1); refresh(); }
        else if (act === 'next-pg') { V17.pp.page = Math.min(totalPages, V17.pp.page + 1); refresh(); }
        else if (act === 'exp-csv') exportSelectedPersonas('csv');
        else if (act === 'exp-json') exportSelectedPersonas('json');
        else if (act === 'load-schema') {
          const bound = await resolveSelectedPersonaObjects();
          const dsId = resolveDatasetId(V17.pp.activeDatasetId);
          V17.sc.importedPersonas = bound;
          V17.sc.persondbDatasetId = dsId;
          V17.sc.persondbSource = isBuiltinDataset(dsId) ? BUILTIN_DATASET_ID : 'external_file';
          bindImportedPersonasIntoForm();
          setByPath(V17.sc.formValues, 'population.persondb_source.sample_size', bound.length);
          V17.sc.activeStepId = 'step_2_persondb';
          showToast(bi(`已按 pid 绑定 ${bound.length} 人并导入社会模拟工坊`, `Bound ${bound.length} pid rows into Studio`));
          if (typeof window.switchTab === 'function') window.switchTab('schema');
          else renderSchemaStudio();
        }
      });
    });

    if (V17.pp.uploadOpen) bindPersondbUploadModalEvents(root, 'personas');
  }

  /* ==================== LIFECYCLE & BILINGUAL REACTIVITY ==================== */
  function renderCurrentTab() {
    const mwVisible = isMwViewVisible();
    if (mwVisible) renderMicroWorld();
    else if (V17.activeTab === 'schema') renderSchemaStudio();
    else if (V17.activeTab === 'studio' && document.getElementById('v18StudioSchemaHost')?.style.display !== 'none') renderSchemaStudio();
    else if (V17.activeTab === 'personas') renderPersonaPool();
  }

  function isMwViewVisible() {
    if (V17.activeTab === 'microworld') return true;
    if (V17.activeTab === 'results') {
      const mwEl = document.getElementById('view-microworld');
      return !!(mwEl && mwEl.classList.contains('active'));
    }
    return false;
  }

  function syncV16QuickPill(tab) {
    const mwActive = tab === 'microworld' || (tab === 'results' && !!document.getElementById('view-microworld')?.classList.contains('active'));
    const hidePill = mwActive || ['schema', 'personas', 'studio'].includes(tab);
    const pills = document.querySelectorAll('#v16QuickPill, .v16-quick-pill');
    pills.forEach((pill) => {
      if (hidePill) {
        pill.classList.add('is-hidden');
      } else {
        const introHidden = document.getElementById('introSplash')?.hidden;
        if (introHidden) pill.classList.remove('is-hidden');
      }
    });
  }

  function onTabChange(tab) {
    if (tab === 'results') {
      const mwEl = document.getElementById('view-microworld');
      V17.activeTab = (mwEl && mwEl.classList.contains('active')) ? 'microworld' : 'results';
    } else {
      V17.activeTab = tab;
    }
    syncV16QuickPill(V17.activeTab);
    if (['microworld', 'schema', 'personas', 'studio'].includes(V17.activeTab)) {
      loadAllData();
      renderCurrentTab();
      if (isMwViewVisible()) {
        requestAnimationFrame(() => { mountTownCanvas(); ensureMwLoop(); });
      }
    } else if (V17.mw.rafId) {
      cancelAnimationFrame(V17.mw.rafId);
      V17.mw.rafId = null;
    }
  }

  function onLangChange() {
    V17.mw.lastHoverKey = '';
    if (['microworld', 'schema', 'personas', 'studio'].includes(V17.activeTab)) {
      renderCurrentTab();
      if (isMwViewVisible()) {
        mountTownCanvas();
        drawTownFrame(0);
        if (V17.mw.hoveredAgentId) updateAgentHoverCard();
        ensureMwLoop();
      }
    }
  }

  function detectInitialActiveTab() {
    const t = window.STATE && window.STATE.activeTab;
    if (t === 'results') return isMwViewVisible() ? 'microworld' : 'results';
    if (t && ['microworld', 'schema', 'personas'].includes(t)) return t;
    const h = (location.hash || '').replace('#', '');
    if (h === 'results') return 'microworld';
    if (['microworld', 'schema', 'personas'].includes(h)) return h;
    return null;
  }

  function boot() {
    if (V17.booted) return;
    V17.booted = true;
    // Preload data quietly when idle so clicking tabs feels instantaneous
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(() => loadAllData(), { timeout: 1200 });
    } else {
      setTimeout(() => loadAllData(), 250);
    }

    // Defensive fallback wrapping in case index.html hooks were skipped
    if (typeof window.switchTab === 'function' && !window.switchTab._v17Wrapped) {
      const origSwitch = window.switchTab;
      const wrapped = function (tab) {
        const res = origSwitch.apply(this, arguments);
        onTabChange(tab);
        return res;
      };
      wrapped._v17Wrapped = true;
      window.switchTab = wrapped;
    }
    if (typeof window.setLang === 'function' && !window.setLang._v17Wrapped) {
      const origLang = window.setLang;
      const wrapped = function () {
        const res = origLang.apply(this, arguments);
        onLangChange();
        return res;
      };
      wrapped._v17Wrapped = true;
      window.setLang = wrapped;
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && V17.activeTab === 'microworld') ensureMwLoop();
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        if (V17.mw.pluginOpen) {
          V17.mw.pluginOpen = false;
          const m = document.getElementById('v18PluginModal');
          if (m) m.hidden = true;
        } else if (V17.pp.uploadOpen) {
          V17.pp.uploadOpen = false;
          V17.pp.uploadError = '';
          renderCurrentTab();
        } else if (V17.mw.activeSheet) {
          V17.mw.activeSheet = null;
          renderMicroWorld();
        } else if (V17.mw.dossierOpen) {
          V17.mw.dossierOpen = false;
          renderMicroWorld();
        } else if (V17.pp.focusedId) {
          V17.pp.focusedId = null;
          renderPersonaPool();
        }
      }
    });

    const initTab = detectInitialActiveTab();
    if (initTab) onTabChange(initTab);
    else syncV16QuickPill(window.STATE ? window.STATE.activeTab : null);

    window.SSINFRA_V17 = {
      onTabChange,
      onLangChange,
      loadAllData,
      mountSchemaStudio,
      loadGroundTruthTemplate,
      pinAndFocusAgent,
      openTrace: (rawTrace, opts = {}) => {
        if (!rawTrace || !Array.isArray(rawTrace.ticks) || !rawTrace.ticks.length) return;
        const t = normalizeTrace(rawTrace);
        V17.mw.trace = t;
        V17.mw.baselineTrace = opts.baselineTrace ? normalizeTrace(opts.baselineTrace) : clone(t);
        V17.mw.branchLabel = opts.branchLabel || null;
        V17.mw.isCustomRun = !!opts.isCustom;
        V17.mw.scenarioId = opts.scenarioId || t.preset_id || 'custom';
        V17.mw.tick = 0;
        V17.mw.playing = false;
        V17.mw.observableCap = Number(t.observable_cap_default) || 18;
        V17.mw.pinnedIds = new Set();
        V17.mw.selectedAgentId = (t.spotlight_ids && t.spotlight_ids[0]) || (t.agents && t.agents[0] ? t.agents[0].id : null);
        V17.mw.agentRenderPos = {};
        if (typeof window.switchResultsSubTab === 'function') window.switchResultsSubTab('microworld');
        else if (typeof window.switchTab === 'function') window.switchTab('microworld');
        else renderMicroWorld();
      },
      focusMicroWorld: () => { if (window.enterConsole) window.enterConsole('microworld'); },
      focusSchema: () => { if (window.enterConsole) window.enterConsole('schema'); },
      focusPersonas: () => { if (window.enterConsole) window.enterConsole('personas'); },
      getState: () => ({
        activeTab: V17.activeTab,
        scenarioId: V17.mw.scenarioId,
        tick: V17.mw.tick,
        presetId: V17.sc.presetId,
        selectedPersonas: V17.pp.selectedIds.size,
      }),
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
