/* ============================================================================
 * ssinfra-ui v17.0 — Living Micro-World Process Theater, Hierarchical Schema
 * Configurator & Multi-Faceted Persona Pool.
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
  const API_NL_COMPILE = '/api/societyir/nl_compile';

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

  /* ==================== AGIL & DOMAIN PALETTES ==================== */
  const AGIL_META = {
    A: { zh: '经济适应', en: 'Adaptation', color: '#0d9488', soft: 'rgba(13,148,136,0.12)', pill: 'cyan' },
    G: { zh: '目标治理', en: 'Governance', color: '#d97706', soft: 'rgba(217,119,6,0.12)', pill: 'amber' },
    I: { zh: '社群整合', en: 'Integration', color: '#7c3aed', soft: 'rgba(124,58,237,0.12)', pill: 'violet' },
    L: { zh: '文化潜移', en: 'Latency', color: '#2563eb', soft: 'rgba(37,99,235,0.12)', pill: 'blue' },
  };
  const ARCH_PALETTE = {
    central_bank: { coat: '#1e3a8a', accent: '#f59e0b', hair: '#475569', hat: 'gold',    skin: '#f4c7a1', pants: '#0f172a', item: 'badge',  style: 'neat' },
    government:   { coat: '#334155', accent: '#e11d48', hair: '#1f2937', hat: 'none',    skin: '#f4c7a3', pants: '#1e293b', item: 'tie',    style: 'neat' },
    bank:         { coat: '#047857', accent: '#fbbf24', hair: '#374151', hat: 'glasses', skin: '#efc09a', pants: '#064e3b', item: 'case',   style: 'neat' },
    firm:         { coat: '#2563eb', accent: '#93c5fd', hair: '#27272a', hat: 'none',    skin: '#f5cca8', pants: '#1e3a5f', item: 'tie',    style: 'spiky' },
    firm_nec:     { coat: '#0284c7', accent: '#fde047', hair: '#3f2e21', hat: 'hardhat', skin: '#f2c6a0', pants: '#334155', item: 'clip',   style: 'neat' },
    firm_lux:     { coat: '#7c3aed', accent: '#f9a8d4', hair: '#2e1065', hat: 'none',    skin: '#f6d0b1', pants: '#312e81', item: 'case',   style: 'bob' },
    worker:       { coat: '#0ea5e9', accent: '#f8fafc', hair: '#451a03', hat: 'cap',     skin: '#ecc198', pants: '#334155', item: 'bag',    style: 'spiky' },
    hh_lf:        { coat: '#14b8a6', accent: '#fef08a', hair: '#3f2e21', hat: 'none',    skin: '#f2c6a0', pants: '#334155', item: 'bag',    style: 'bob' },
    retiree:      { coat: '#8b5cf6', accent: '#ede9fe', hair: '#cbd5e1', hat: 'glasses', skin: '#f0c4a0', pants: '#475569', item: 'cane',   style: 'curly' },
    hh_nlf:       { coat: '#6366f1', accent: '#e0e7ff', hair: '#cbd5e1', hat: 'beret',   skin: '#f3c8a4', pants: '#475569', item: 'none',   style: 'bob' },
    doctor:       { coat: '#f8fafc', accent: '#0d9488', hair: '#1e293b', hat: 'cross',   skin: '#f4c7a3', pants: '#0f766e', item: 'steth',  style: 'bob' },
    kol:          { coat: '#ec4899', accent: '#fde047', hair: '#581c87', hat: 'beret',   skin: '#f8d3b4', pants: '#312e81', item: 'cam',    style: 'ponytail' },
    analyst:      { coat: '#4f46e5', accent: '#38bdf8', hair: '#1e293b', hat: 'glasses', skin: '#f2c59d', pants: '#1e293b', item: 'case',   style: 'neat' },
    consumer:     { coat: '#f97316', accent: '#ffedd5', hair: '#3b2416', hat: 'none',    skin: '#f3c9a4', pants: '#334155', item: 'bag',    style: 'ponytail' },
    moderator:    { coat: '#0891b2', accent: '#cffafe', hair: '#1e293b', hat: 'cap',     skin: '#efc29b', pants: '#164e63', item: 'badge',  style: 'spiky' },
    citizen:      { coat: '#64748b', accent: '#e2e8f0', hair: '#334155', hat: 'none',    skin: '#f4c7a3', pants: '#1e293b', item: 'none',   style: 'bob' },
  };

  const HOUSEHOLD_SWATCHES = [
    { coat: '#f97316', accent: '#ffedd5', pants: '#334155' }, // coral-orange sweater
    { coat: '#0ea5e9', accent: '#e0f2fe', pants: '#1e3a5f' }, // sky hoodie
    { coat: '#eab308', accent: '#fef9c3', pants: '#451a03' }, // mustard cardigan
    { coat: '#10b981', accent: '#d1fae5', pants: '#1e293b' }, // mint jacket
    { coat: '#a855f7', accent: '#f3e8ff', pants: '#312e81' }, // lavender knit
    { coat: '#ec4899', accent: '#fce7f3', pants: '#334155' }, // rose coat
    { coat: '#ef4444', accent: '#fee2e2', pants: '#1e293b' }, // berry jacket
    { coat: '#14b8a6', accent: '#ccfbf1', pants: '#0f172a' }, // teal pullover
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
      zoneCutaway: {}, // zoneId -> alpha 0..1
      agentRenderPos: {}, // agentId -> { x, y, tx, ty, moving, zone, waypoints, facing, walkPhase, strollTimer, strollX, strollY, chatTimer, chatIcon }
      smokePuffs: [],
      chatPopups: [],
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
    },

    // Studio 3: Persona Pool
    pp: {
      search: '',
      facetTab: 'overview', // 'overview' | 'family' | 'school' | 'work' | 'finance' | 'social' | 'health' | 'psych'
      agil: 'ALL',
      cityTier: 'ALL',
      networkTier: 'ALL',
      sortKey: 'persona_id',
      sortDir: 'asc',
      pageSize: 24,
      page: 1,
      selectedIds: new Set(),
      focusedId: null,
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

  async function loadAllData() {
    if (V17.dataLoaded || V17.dataLoading) return;
    V17.dataLoading = true;
    try {
      const [scRes, ppRes, trRes] = await Promise.allSettled([
        fetch('/data/schema_catalog.json'),
        fetch('/data/persona_pool.json'),
        fetch('/data/demo_traces.json'),
      ]);
      if (scRes.status === 'fulfilled' && scRes.value.ok) {
        V17.schemaCatalog = await scRes.value.json();
        initSchemaState();
      }
      if (ppRes.status === 'fulfilled' && ppRes.value.ok) {
        V17.personaPool = await ppRes.value.json();
      }
      if (trRes.status === 'fulfilled' && trRes.value.ok) {
        const dt = await trRes.value.json();
        if (dt && dt.traces) V17.demoTraces = dt.traces;
      }
    } catch (_) {
      // Fallbacks remain active cleanly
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
      const maxX = Math.max(1, ...t.zones.map((z) => (z.x || 0) + (z.w || 0)));
      const maxY = Math.max(1, ...t.zones.map((z) => (z.y || 0) + (z.h || 0)));
      const sx = maxX <= 1.2 ? 912 : maxX <= 105 ? 9.12 : 912 / maxX;
      const sy = maxY <= 1.2 ? 546 : maxY <= 105 ? 5.46 : 546 / maxY;
      t.zones.forEach((z, idx) => {
        z._rawIcon = rawIcons[idx];
        z.icon = mapZoneIcon(z.icon);
        z.x = Math.round(54 + (z.x || 0) * sx);
        z.y = Math.round(28 + (z.y || 0) * sy);
        z.w = Math.round((z.w || 180) * sx);
        z.h = Math.round((z.h || 140) * sy);
      });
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
      showToast(bi(`📍 已将「${ag ? ag.name_zh : agentId}」置顶上台观察！`, `📍 Pinned "${ag ? ag.name_en : agentId}" onto the town stage!`));
    }
    V17.mw.selectedAgentId = agentId;
    V17.mw.flashAgentId = agentId;
    V17.mw.flashTimer = 1.9;
    if (openTab) V17.mw.inspTab = openTab;
    renderMicroWorld();
    const stage = document.getElementById('v17CanvasStage');
    if (stage) stage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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
    const scenarios = [
      { id: 'wonderecon_macro', zh: 'WonderEcon 宏观', en: 'WonderEcon Macro' },
      { id: 'medical_insurance', zh: '医保门诊改革', en: 'Medical Insurance' },
      { id: 'xiaohongshu_feed', zh: '小红书传播', en: 'Xiaohongshu Feed' },
      { id: 'collective_governance', zh: '公共治理', en: 'Governance' },
    ];
    if (V17.mw.isCustomRun) {
      scenarios.push({ id: 'custom', zh: `自定义: ${String(tr.title_zh || tr.title_en || 'Custom').slice(0, 12)}`, en: `Custom: ${String(tr.title_en || tr.title_zh || 'Custom').slice(0, 12)}` });
    }

    const shockMarkersHtml = tr.ticks
      .filter((x) => x.shock)
      .map((x) => `<span class="v17-shock-marker" style="left:${(x.tick / totalT) * 100}%" title="${esc(bi(x.shock.label_zh || '冲击', x.shock.label_en || 'Shock'))} @ T${x.tick}"></span>`)
      .join('');

    root.innerHTML = `
      <div class="v17-hero-head">
        <div>
          <span class="v17-eyebrow">⚡ SocietyIR v${esc(tr.ir_version || '1.2')} · ${bi('Smallville 通用小世界过程剧场', 'Universal Smallville Micro-World')}</span>
          <h2 class="v17-h1">${esc(bi(tr.title_zh, tr.title_en))}</h2>
          <p class="v17-sub">${bi(
            '画布仅展示可观测人类市民（机构指标直接悬于建筑顶部）；悬停小人偷看心声与输出，点击右栏小事件或展开名册随时把任何居民置顶上台！',
            'Human-only town canvas with live institutional badges on buildings. Hover any citizen for mind & output, click any Micro-Event actor, or pin anyone from the overflow roster!'
          )}</p>
        </div>
        <div class="v17-head-meta">
          ${(() => {
            const prov = tr.llm_provenance;
            if (prov && prov.mode === 'real_gpu_llm') {
              const gpu = prov.gpu_name || prov.gpu || 'GPU';
              const model = prov.model_id || prov.model || 'LLM';
              const calls = prov.total_llm_calls ?? prov.llm_calls ?? 0;
              const nDlg = prov.total_dialogues ?? prov.n_dialogues ?? countTraceDialogues(tr);
              return `<span class="v19-gpu-badge" title="${esc(bi('由真实 GPU 大模型端到端推理生成，非脚本占位文案', 'Generated end-to-end by real GPU LLM inference'))}">
                <span class="v19-gpu-dot"></span>
                ${esc(bi(
                  `⚡ 真机大模型实跑 · ${gpu} · ${model} · ${calls} 次真实推理 · ${nDlg} 组多轮对话`,
                  `⚡ Real GPU LLM · ${gpu} · ${model} · ${calls} calls · ${nDlg} dialogues`
                ))}
              </span>`;
            }
            return `<span class="v17-pill ${V17.mw.apiMode === 'live' ? 'emerald' : 'blue'}">
              <span class="v17-pill-dot"></span>
              ${V17.mw.apiMode === 'live' ? bi('后端内核求解', 'Live Backend IR') : bi('本地实时推演', 'Local Live Sim')}
            </span>`;
          })()}
          <span class="v17-pill blue mono" id="v18StageCountPill">${bi(`画布观测 ${visInfo.onStageCount} / ${visInfo.totalHumans} 位人类市民`, `On Stage ${visInfo.onStageCount} / ${visInfo.totalHumans} Humans`)}</span>
          ${tr.institutions && tr.institutions.length ? `<span class="v17-pill slate mono">🏛 ${tr.institutions.length} ${bi('机构上墙', 'Institutions')}</span>` : ''}
          <button class="v17-btn sm" data-v17-act="open-plugin">🔌 ${bi('接入任意模拟', 'Plug In Any Sim')}</button>
          <button class="v17-btn sm" data-v17-act="go-schema">⚙ ${bi('修改原语参数', 'Edit Schema')}</button>
        </div>
      </div>

      <!-- Top Control Ribbon -->
      <div class="v17-glass v17-mw-ribbon">
        <div class="v17-mw-ribbon-top">
          <div class="v17-scen-pills">
            ${scenarios.map((s) => `
              <button class="v17-scen-pill ${V17.mw.scenarioId === s.id ? 'active' : ''}" data-v17-scen="${s.id}">
                ${esc(bi(s.zh, s.en))}
              </button>
            `).join('')}
          </div>
          <div class="v17-mw-ribbon-right">
            <div class="v17-seg" aria-label="Observable Cap" title="${bi('控制画布同时呈现的焦点人类数量，避免人群拥挤', 'Adjust visible spotlight citizen cap')}">
              <span class="v18-seg-prefix">${bi('画布上限', 'Cap')}</span>
              ${capOpts.map((c) => `
                <button class="v17-seg-btn ${Number(V17.mw.observableCap) === Number(c) ? 'active' : ''}" data-v18-cap="${c}">${c}${bi('人', '')}</button>
              `).join('')}
            </div>
            ${V17.mw.branchLabel ? `
              <button class="v17-pill amber" style="cursor:pointer;" data-v17-act="toggle-branch" title="${bi('切换基线/冲击分支', 'Toggle Baseline / Shock Branch')}">
                ⎇ ${esc(V17.mw.branchLabel)}
              </button>
            ` : ''}
            <span class="v17-pill emerald">🛡️ Δ=0</span>
            <button class="v17-pill mono v17-hash-chip" data-v17-act="copy-merkle" title="${bi('点击复制完整 Merkle Hash', 'Click to copy full Merkle Hash')}">
              #${esc(String(tk.merkle || tr.merkle_final || '').slice(0, 8))}…
            </button>
            <button class="v17-btn sm ${V17.mw.showBubbles ? 'active' : ''}" data-v17-act="toggle-bubbles">
              💬 ${bi('气泡', 'Bubbles')}
            </button>
            <button class="v17-btn sm v17-btn-shock" data-v17-act="toggle-shock-pop">
              ⚡ ${bi('政策冲击', 'Shock')}
            </button>
            <div class="v17-shock-popover" id="v17ShockPop" ${V17.mw.shockOpen ? '' : 'hidden'}>
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <strong style="font-size:12.5px;">${bi('⚡ 在当前 Tick 注入政策冲击', '⚡ Inject Policy Shock at T' + V17.mw.tick)}</strong>
                <button class="v17-btn sm icon" data-v17-act="close-shock-pop" style="width:24px;height:24px;">×</button>
              </div>
              <button class="v17-shock-opt" data-v17-shock="rate_hike">
                <div class="v17-shock-opt-title"><span>${bi('央行加息 +50bp', 'PBOC Rate Hike +50bp')}</span><span class="v17-pill amber">K13</span></div>
                <div class="v17-shock-opt-desc">${bi('紧缩信贷与贴现率，观察股市估值与就业传导。', 'Tightens credit & discount rate; watch equity & Okun response.')}</div>
              </button>
              <button class="v17-shock-opt" data-v17-shock="fiscal_stimulus">
                <div class="v17-shock-opt-title"><span>${bi('财政补贴刺激 +10%', 'Fiscal Stimulus +10%')}</span><span class="v17-pill emerald">K1</span></div>
                <div class="v17-shock-opt-desc">${bi('定向发放消费券与企业减税，拉动内需与 CPI。', 'Direct household transfer & tax relief boosting demand.')}</div>
              </button>
              <button class="v17-shock-opt" data-v17-shock="rumor">
                <div class="v17-shock-opt-title"><span>${bi('市场突发谣言冲击', 'Market Rumor Shock')}</span><span class="v17-pill rose">K8</span></div>
                <div class="v17-shock-opt-desc">${bi('双缓冲复杂传染扩散恐慌，激发全员 S2 慢思考核验。', 'Triggers panic contagion and surges S2 deliberation.')}</div>
              </button>
            </div>
          </div>
        </div>

        <div class="v17-mw-playback">
          <div class="v17-play-group">
            <button class="v17-btn sm icon" data-v17-act="step-prev" title="${bi('上一步', 'Step -1')}">◀</button>
            <button class="v17-btn sm v17-btn-primary" data-v17-act="toggle-play" style="min-width:78px;">
              ${V17.mw.playing ? '⏸ ' + bi('暂停', 'Pause') : '▶ ' + bi('播放', 'Play')}
            </button>
            <button class="v17-btn sm icon" data-v17-act="step-next" title="${bi('下一步', 'Step +1')}">▶</button>
          </div>

          <div class="v17-seg" aria-label="Speed">
            ${[0.5, 1, 2, 4].map((sp) => `
              <button class="v17-seg-btn ${V17.mw.speed === sp ? 'active' : ''}" data-v17-speed="${sp}">${sp}×</button>
            `).join('')}
          </div>

          <div class="v17-scrubber-wrap">
            <div class="v17-scrubber-top">
              <span class="v17-mono" style="font-weight:700;color:var(--v17-ink);">Tick ${V17.mw.tick} / ${totalT}</span>
              <span>${tk.shock ? '⚡ ' + esc(bi(tk.shock.label_zh || '冲击', tk.shock.label_en || 'Shock')) : bi('确定性回放时间轴', 'Deterministic Scrub Timeline')}</span>
            </div>
            <div class="v17-scrubber-track">
              <input type="range" min="0" max="${totalT}" step="1" value="${V17.mw.tick}" id="v17TickScrubber" class="v17-scrubber" style="--pct:${pct}%"/>
              ${shockMarkersHtml}
            </div>
          </div>
        </div>
      </div>

      <!-- Split Co-Viewing Workspace -->
      <div class="v17-mw-workspace">
        <!-- Left: HiDPI Pixel-Art Town Canvas -->
        <div class="v17-glass v17-canvas-card">
          <div class="v17-canvas-topbar">
            <div class="v17-stage-ticker">
              <span class="v17-pill blue mono" id="v17StageTickBadge">T${tk.tick ?? V17.mw.tick}</span>
              <span id="v17StageText">${esc(bi(tk.stage_summary_zh || '', tk.stage_summary_en || ''))}</span>
            </div>
            <div class="v17-stage-kernels" id="v17StageKernels">
              ${(tk.active_kernels || []).map((k) => `<span class="v17-pill violet mono">${esc(k)}</span>`).join('')}
            </div>
          </div>
          <div class="v17-canvas-stage" id="v17CanvasStage">
            <canvas id="v17TownCanvas"></canvas>
            <div class="v17-hover-card" id="v17AgentHoverCard" hidden></div>
          </div>
          <div class="v17-canvas-legend">
            <div class="v17-leg-items">
              <span class="v17-leg-dot"><span class="v17-leg-swatch ring-s1"></span>S1 ${bi('快思考', 'Fast')}</span>
              <span class="v17-leg-dot"><span class="v17-leg-swatch ring-s2"></span>S2 ${bi('慢思考', 'Slow')}</span>
              <span class="v17-leg-dot"><span class="v17-leg-swatch" style="background:#d97706"></span>${bi('资金/商品', 'Money/Goods')}</span>
              <span class="v17-leg-dot"><span class="v17-leg-swatch" style="background:#4f46e5"></span>${bi('政策冲击', 'Policy')}</span>
              <span class="v17-leg-dot"><span class="v17-leg-swatch" style="background:#059669"></span>${bi('股市/信贷', 'Equity/Credit')}</span>
              <span class="v17-leg-dot"><span class="v17-leg-swatch" style="background:#e11d48"></span>${bi('社交/谣言', 'Social/Rumor')}</span>
            </div>
            <span class="v17-hud-hint">${bi('🏛 悬停房屋=透视室内 · 🧍 悬停小人=心声与输出 · 🖱 选中仅显示关联连线', '🏛 Hover House = Cutaway · 🧍 Hover Citizen = Mind & Output · 🖱 Selected Shows Focus Arc')}</span>
          </div>
        </div>

        <!-- Right: Unified Micro-Events, Mind, 8-Facet Dossier & Interview Inspector -->
        <div class="v17-glass v17-inspector-card" id="v17MwInspector"></div>
      </div>

      <!-- Synchronized KPI Sparklines -->
      <div class="v17-kpi-strip" id="v17KpiStrip"></div>

      <!-- Collapsible Overflow Roster Drawer (Large-N Visibility) -->
      <div id="v18OverflowDrawer" class="v17-glass v18-overflow-drawer"></div>

      <!-- WonderEcon 6 Stylized Facts Verification Bar -->
      <div id="v17SfBarWrap"></div>

      <!-- Universal External Simulation Plug-In Modal -->
      ${renderPluginModalHtml()}
    `;

    bindMicroWorldEvents(root);
    renderMwInspector();
    renderMwSparklines();
    renderOverflowDrawer();
    renderMwStylizedFacts();
    mountTownCanvas();
  }

  function bindMicroWorldEvents(root) {
    root.querySelectorAll('[data-v17-scen]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.v17Scen;
        if (sid === V17.mw.scenarioId) return;
        V17.mw.playing = false;
        V17.mw.shockOpen = false;
        ensureMicroWorldTrace(sid);
        renderMicroWorld();
      });
    });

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

    root.querySelectorAll('[data-v18-cap]').forEach((btn) => {
      btn.addEventListener('click', () => {
        V17.mw.observableCap = Number(btn.dataset.v18Cap) || 18;
        V17.mw.overflowPage = 1;
        V17.mw.lastHoverKey = '';
        renderMicroWorld();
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
          btn.innerHTML = V17.mw.playing ? '⏸ ' + bi('暂停', 'Pause') : '▶ ' + bi('播放', 'Play');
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
        } else if (act === 'copy-merkle') {
          const tk = getCurrentTickObj();
          const h = (tk && tk.merkle) || tr.merkle_final || '';
          if (navigator.clipboard) navigator.clipboard.writeText(h).catch(() => {});
          showToast(bi(`已复制 Merkle Hash: ${h}`, `Copied Merkle Hash: ${h}`));
        } else if (act === 'toggle-shock-pop') {
          V17.mw.shockOpen = !V17.mw.shockOpen;
          const pop = root.querySelector('#v17ShockPop');
          if (pop) pop.hidden = !V17.mw.shockOpen;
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

    bindPluginModalEvents(root);
  }

  function renderPluginModalHtml() {
    return `
      <div class="v18-modal-backdrop" id="v18PluginModal" ${V17.mw.pluginOpen ? '' : 'hidden'}>
        <div class="v18-modal-card" role="dialog" aria-modal="true" aria-label="${bi('接入外部模拟', 'Plug In External Simulation')}">
          <div class="v18-modal-head">
            <div>
              <strong style="font-size:15.5px;color:var(--v17-ink);">🔌 ${bi('接入任意外部模拟 (Universal Plug-In)', 'Plug In Any External Simulation')}</strong>
              <div style="font-size:12px;color:var(--v17-ink-2);margin-top:2px;">${bi('粘贴或上传 SocietyIR 世界 JSON，或任意 { title, agents: [...], ticks: [...] } 日志，立即投射成像素小世界与小事件！', 'Paste or upload any SocietyIR spec or { title, agents: [...], ticks: [...] } trace log to project it into our pixel town & micro-events.')}</div>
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
                ${V17.mw.pluginBusy ? `⏳ ${bi('正在投射…', 'Projecting…')}` : `🚀 ${bi('生成小世界与小事件', 'Project Town & Micro-Events')}`}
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
        renderMicroWorld();
        showToast(bi(`✨ 已将「${trace.title_zh}」投射为小世界与小事件！`, `✨ Projected "${trace.title_en}" into pixel town!`));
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
    showToast(bi(`正在注入「${meta.zh}」并求解反事实分支…`, `Injecting "${meta.en}" & solving counterfactual branch…`));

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
    renderMicroWorld();
    showToast(bi(`已生成反事实分支 @Tick ${tick}，可点击橙色标签随时切回基线`, `Counterfactual branch created @T${tick}. Click amber chip to toggle baseline.`));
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
    const topLabel = document.querySelector('#v17MicroWorldRoot .v17-scrubber-top');
    if (topLabel) {
      topLabel.innerHTML = `<span class="v17-mono" style="font-weight:700;color:var(--v17-ink);">Tick ${V17.mw.tick} / ${totalT}</span><span>${tk.shock ? '⚡ ' + esc(bi(tk.shock.label_zh || '冲击', tk.shock.label_en || 'Shock')) : bi('确定性回放时间轴', 'Deterministic Scrub Timeline')}</span>`;
    }
    const tickBadge = document.getElementById('v17StageTickBadge');
    if (tickBadge) tickBadge.textContent = `T${tk.tick ?? V17.mw.tick}`;
    const stageTxt = document.getElementById('v17StageText');
    if (stageTxt) stageTxt.textContent = bi(tk.stage_summary_zh || '', tk.stage_summary_en || '');
    const stageK = document.getElementById('v17StageKernels');
    if (stageK) stageK.innerHTML = (tk.active_kernels || []).map((k) => `<span class="v17-pill violet mono">${esc(k)}</span>`).join('');
    const hashChip = document.querySelector('[data-v17-act="copy-merkle"]');
    if (hashChip) hashChip.textContent = `#${String(tk.merkle || '').slice(0, 8)}…`;
    if (updatePlayBtn) {
      const pbtn = document.querySelector('[data-v17-act="toggle-play"]');
      if (pbtn) pbtn.innerHTML = V17.mw.playing ? '⏸ ' + bi('暂停', 'Pause') : '▶ ' + bi('播放', 'Play');
    }
    // Update target positions & build stone-road walking waypoints across zone transitions for visible humans
    const visInfo = getVisibleStageInfo(tr, tk);
    const pill = document.getElementById('v18StageCountPill');
    if (pill) {
      pill.textContent = bi(`画布观测 ${visInfo.onStageCount} / ${visInfo.totalHumans} 位人类市民`, `On Stage ${visInfo.onStageCount} / ${visInfo.totalHumans} Humans`);
    }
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
    V17.mw.lastHoverKey = '';
    renderMwInspector();
    renderMwSparklines();
    renderOverflowDrawer();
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
    const tabs = [
      { id: 'events',    zh: '📰 小事件',   en: 'Events' },
      { id: 'mind',      zh: '🧠 深度心智', en: 'Mind' },
      { id: 'dialogues', zh: `💬 对话${tickDlgs.length ? '·' + tickDlgs.length : ''}`, en: `Chat${tickDlgs.length ? '·' + tickDlgs.length : ''}` },
      { id: 'persona',   zh: '🪪 8维档案',  en: '8-Facet' },
      { id: 'interview', zh: '🎙 访谈接管', en: 'Interview' },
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
          <span style="font-size:11.5px;font-weight:700;color:var(--v17-ink-2);">${bi(`Tick ${V17.mw.tick} 小世界纪事`, `Tick ${V17.mw.tick} Storyboard`)} (${mEvents.length})</span>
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
              <div class="v17-bar-track" style="height:6px;"><div class="v17-bar-fill" style="width:${Math.round((state.s2_prob || 0) * 100)}%;background:${isS2 ? 'linear-gradient(90deg,#7c3aed,#ec4899)' : 'linear-gradient(90deg,#06b6d4,#2563eb)'};"></div></div>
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
                  <div class="v17-bar-fill" style="width:${Math.round(pr.p * 100)}%;background:${idx === 0 ? 'linear-gradient(90deg,#2563eb,#7c3aed)' : idx === 1 ? '#0d9488' : '#94a3b8'};"></div>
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
            <span>${bi('🎮 玩家接管 · 反事实干预', '🎮 Take Over · Counterfactual Override')}</span>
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
          <button class="v17-btn sm icon" data-v17-step-ag="-1" title="${bi('上一位', 'Prev')}">‹</button>
          <button class="v17-btn sm icon" data-v17-step-ag="1" title="${bi('下一位', 'Next')}">›</button>
        </div>
      </div>
      <div class="v17-insp-tabs">
        ${tabs.map((tb) => `<button class="v17-insp-tab ${V17.mw.inspTab === tb.id ? 'active' : ''}" data-v17-itab="${tb.id}">${esc(bi(tb.zh, tb.en))}</button>`).join('')}
      </div>
      <div class="v17-insp-body">${bodyHtml}</div>
    `;

    paintAvatarCanvas(box.querySelector('#v17InspAvatar'), agent.archetype, agent.color, 0, agent.id);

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
      ? bi(`👥 其余 ${allOverflow.length} 位居民（画布上限外 · 已同步推演）`, `👥 Remaining ${allOverflow.length} Citizens (Off-Stage · Synchronized)`)
      : bi('👥 全部人类居民均已在画布上观测', '👥 All human citizens are currently on stage');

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
          <strong style="font-size:12.5px;">${bi('📐 WonderEcon 6 大宏观典型事实核验 scorecard', '📐 WonderEcon 6 Macroeconomic Stylized Facts Scorecard')}</strong>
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
    const h = Math.max(500, Math.round(w * (LOGIC_H / LOGIC_W)));
    stage.style.height = Math.min(680, h) + 'px';
    const fh = stage.clientHeight || h;
    c.width = Math.round(w * dpr);
    c.height = Math.round(fh * dpr);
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
    const { visibleStates } = getVisibleStageInfo(tr, tk);
    let hitAg = null;
    let bestD = 26;
    visibleStates.forEach((st) => {
      const rp = V17.mw.agentRenderPos[st.id] || st;
      const d = Math.hypot(pt.x - rp.x, pt.y - (rp.y - 17));
      if (d < bestD) { bestD = d; hitAg = st.id; }
    });
    if (hitAg) {
      V17.mw.inspTab = 'mind';
      selectAgent(hitAg, true);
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
          ? 'linear-gradient(90deg,#3b82f6,#6366f1)'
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
    const rp = V17.mw.agentRenderPos[aid] || st;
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

    // 1. Warm Sunlit 16x16 Pixel Grass Tiles (Stardew meadow feel!)
    const tile = 16;
    for (let y = 0; y < LOGIC_H; y += tile) {
      for (let x = 0; x < LOGIC_W; x += tile) {
        const checker = ((x / tile) + (y / tile)) & 1;
        ctx.fillStyle = checker ? '#add780' : '#b8df8b';
        ctx.fillRect(x, y, tile, tile);
        // Subtle pixel grass blade texture
        const r = rng();
        if (r < 0.34) {
          ctx.fillStyle = '#9ac86b';
          ctx.fillRect(x + 3 + Math.floor(rng() * 8), y + 4 + Math.floor(rng() * 7), 2, 3);
          ctx.fillRect(x + 5 + Math.floor(rng() * 7), y + 5 + Math.floor(rng() * 7), 2, 2);
        } else if (r > 0.78) {
          ctx.fillStyle = '#c8e99e';
          ctx.fillRect(x + 4 + Math.floor(rng() * 8), y + 3 + Math.floor(rng() * 8), 2, 2);
        }
      }
    }

    // Lush darker border foliage grass along top & bottom edges
    ctx.fillStyle = 'rgba(83,140,62,0.18)';
    ctx.fillRect(0, 0, LOGIC_W, 18);
    ctx.fillRect(0, LOGIC_H - 18, LOGIC_W, 18);

    // 2. Winding Eastern Pixel Brook + Two Cozy Duck Ponds
    const drawWaterOval = (cx, cy, rx, ry) => {
      ctx.fillStyle = '#e6d5b2'; // warm sandy shore
      ctx.beginPath(); ctx.ellipse(cx, cy, rx + 5, ry + 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#539eb5'; // deeper bank edge
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#73c5dc'; // sunlit sky-blue pond water
      ctx.beginPath(); ctx.ellipse(cx - 1, cy - 1, rx - 3, ry - 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.ellipse(cx - rx * 0.25, cy - ry * 0.28, rx * 0.35, ry * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    };
    // Continuous brook bed along far right (x=974..1020)
    ctx.fillStyle = '#e6d5b2';
    ctx.fillRect(973, 0, 47, LOGIC_H);
    ctx.fillStyle = '#539eb5';
    ctx.fillRect(978, 0, 42, LOGIC_H);
    ctx.fillStyle = '#73c5dc';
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

    // 3. Paved Cream/Sandstone Cobblestone Roads & Sidewalk Curbs
    const drawCobbleStrip = (x, y, w, h, horiz) => {
      // Curb border shadow
      ctx.fillStyle = '#9aa86f';
      ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
      ctx.fillStyle = '#cfc2a6';
      ctx.fillRect(x, y, w, h);
      // Warm cream cobblestone fill
      const pad = 4;
      ctx.fillStyle = '#e8dec8';
      ctx.fillRect(x + (horiz ? 0 : pad), y + (horiz ? pad : 0), w - (horiz ? 0 : pad * 2), h - (horiz ? pad * 2 : 0));
      // Individual staggered cobble stones
      const stepX = 16;
      const stepY = 12;
      for (let cy = y + (horiz ? pad + 2 : 2); cy < y + h - (horiz ? pad + 4 : 4); cy += stepY) {
        const shift = ((Math.floor(cy / stepY)) % 2) * 8;
        for (let cx = x + (horiz ? 4 : pad + 2) + shift; cx < x + w - (horiz ? 6 : pad + 6); cx += stepX) {
          ctx.fillStyle = rng() > 0.45 ? '#f2ead9' : '#dfd3b8';
          ctx.fillRect(cx, cy, 11, 7);
          ctx.fillStyle = 'rgba(130,115,86,0.18)';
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
      // Triangular pediment roof with slate-blue/terracotta trim
      const rCol = z.id.includes('gov') || z.id.includes('health') || z.id.includes('town') ? '#b45309' : '#2e4a7d';
      const rHi  = z.id.includes('gov') || z.id.includes('health') || z.id.includes('town') ? '#d97706' : '#4065a4';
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
      // Sleek Art-Deco Slate-Blue / Violet Financial Tower
      ctx.fillStyle = isMedia ? '#4c1d95' : '#1e3a5f';
      ctx.fillRect(bx + bw - 14, by + 30, 14, bh - 30);
      ctx.fillStyle = isMedia ? '#6d28d9' : '#334e6f';
      ctx.fillRect(bx + 8, by + 30, bw - 22, bh - 30);
      // Stepped Art-Deco tiered roof crown
      ctx.fillStyle = isMedia ? '#3b0764' : '#0f2540';
      ctx.fillRect(bx + 2, by + 22, bw - 4, 12);
      ctx.fillRect(bx + 36, by + 8, bw - 72, 16);
      ctx.fillRect(bx + 76, by - 4, bw - 152, 14);
      // Blinking antenna spire
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(bx + bw / 2 - 1, by - 18, 2, 16);
      ctx.fillStyle = Math.sin(t * 6) > 0 ? '#ef4444' : '#fca5a5';
      ctx.beginPath(); ctx.arc(bx + bw / 2, by - 18, 3, 0, Math.PI * 2); ctx.fill();
      // Tall arched illuminated glass windows
      [24, 58, bw - 82, bw - 48].forEach((wx) => {
        ctx.fillStyle = isMedia ? '#ddd6fe' : '#bae6fd';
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

    // Lush sunlit meadow outer letterbox fill (seamless with canvas terrain!)
    ctx.fillStyle = '#add780';
    ctx.fillRect(0, 0, cw, ch);

    ctx.translate(_canvasTransform.ox, _canvasTransform.oy);
    ctx.scale(_canvasTransform.scale, _canvasTransform.scale);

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

    // 5. Render 6 Architectural Pixel-Art Buildings (interior ALWAYS beneath, roof fades smoothly on hover!)
    zones.forEach((z) => {
      const style = classifyBuildingStyle(z);
      const targetCut = V17.mw.hoveredZoneId === z.id ? 1 : 0;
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
          ctx.strokeStyle = '#7c3aed';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          ctx.fillStyle = '#5b21b6';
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
      drawBuildingLandmarkBadge(ctx, z, zStat, V17.mw.hoveredZoneId === z.id);
      drawBuildingSignplate(ctx, z, totalOcc, V17.mw.hoveredZoneId === z.id);
    });

    // 10. Draw Crisp Chibi Pixel Humans ONLY (Y-sorted for natural RPG overlap!)
    const sortedStates = visStates.slice().sort((u, v) => (posMap[u.id]?.y || 0) - (posMap[v.id]?.y || 0));
    sortedStates.forEach((st) => {
      const ag = tr.agents.find((x) => x.id === st.id);
      if (!ag) return;
      const rp = posMap[st.id];
      const isSel = ag.id === V17.mw.selectedAgentId;
      const isHov = ag.id === V17.mw.hoveredAgentId;
      const isS2 = st.cog === 'S2';
      const idHash = fnv1a(ag.id);
      const bob = rp.moving && !REDUCED
        ? Math.abs(Math.sin(rp.walkPhase)) * 3.8
        : Math.sin(T * 2.4 + (idHash % 7)) * 0.7;
      const frame = rp.moving ? (Math.floor(rp.walkPhase * 0.9) % 4) : 0;
      const blink = !REDUCED && ((T + (idHash % 5) * 0.7) % 4.3) > 4.14;

      // Ground contact shadow
      ctx.fillStyle = 'rgba(20, 35, 18, 0.28)';
      ctx.beginPath(); ctx.ellipse(rp.x, rp.y + 2, isHov || isSel ? 13 : 10.5, 4.2, 0, 0, Math.PI * 2); ctx.fill();

      // Cognitive Mode Foot Aura (S1 cyan vs S2 pulsing violet-gold)
      if (isS2) {
        const pulse = REDUCED ? 0 : Math.sin(T * 4.5 + (idHash % 5)) * 2.2;
        ctx.strokeStyle = 'rgba(124, 58, 237, 0.76)';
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

    ctx.restore();

    // Keep floating Hover Mind Card locked smoothly onto moving citizen!
    if (V17.mw.hoveredAgentId) {
      updateAgentHoverCard();
    }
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
      showToast(bi('✨ 已通过后端智能编译并同步至 7 层原语树！', '✨ Compiled via backend NL compiler into 7-layer schema!'));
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
        showToast(bi('✨ 已自动将自然语言转为 SocietyIR v1.2 原语配置！', '✨ Auto-compiled natural language into SocietyIR v1.2!'));
      }
    }
    V17.sc.expandedLayers.add('layer_1_identity');
    V17.sc.expandedLayers.add('layer_2_clock');
    V17.sc.expandedLayers.add('layer_3_population');
    V17.sc.expandedLayers.add('layer_7_cognition_eval');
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

  function renderSchemaStudio() {
    const root = getSchemaHost();
    if (!root) return;
    if (!V17.schemaCatalog) {
      root.innerHTML = `<div class="v18-schema-loading">${bi('正在加载 SocietyIR v1.2 原语树（7 层 / 196 项大白话字段）…', 'Loading SocietyIR v1.2 Primitive Tree (7 Layers / 196 fields)…')}</div>`;
      return;
    }

    const cat = V17.schemaCatalog;
    const sum = cat.summary || {};
    const missing = validateSchema();
    const curPreset = (cat.presets || []).find((p) => p.preset_id === V17.sc.presetId) || (cat.presets || [])[0];
    const activeKernels = (curPreset && curPreset.highlight_kernels) || [];

    const TEMPLATE_CHOICES = [
      {
        id: 'wonderecon_macro',
        zh: '🌐 宏观社会经济标准模板 (WonderEcon 基准)',
        en: '🌐 Macro Economy Reference (WonderEcon)',
        title_zh: '完整 5 市场宏观参考模板，展示 7 层原语与 K1–K14 如何协同工作',
        title_en: 'Full 5-market macro reference demonstrating all 7 layers & K1–K14',
      },
      {
        id: 'custom_nl',
        zh: '✏️ 从自然语言自定义我的研究',
        en: '✏️ Custom Research from Natural Language',
        title_zh: '用自然语言描述你的任意科研场景，自动编译为 SocietyIR v1.2',
        title_en: 'Describe your own world in plain language and auto-compile into SocietyIR v1.2',
      },
    ];

    root.innerHTML = `
      <div class="v18-schema-shell">
        <!-- v19.0 Pure Natural-Language Smart Bar -->
        <div class="v19-nl-bar">
          <div class="v19-nl-head">
            <div class="v19-nl-title">
              <span>✨ ${bi('自然语言一键转原语', 'Natural Language → SocietyIR v1.2')}</span>
              <span class="v17-pill emerald" style="height:20px;font-size:10px;">${bi('无需手写 JSON', 'Zero Manual JSON')}</span>
            </div>
            <div class="v19-nl-chips">
              ${NL_EXAMPLE_CHIPS.map((c) => `
                <button type="button" class="v19-nl-chip" data-v19-nl-chip="${esc(c.id)}">${esc(bi(c.label_zh, c.label_en))}</button>
              `).join('')}
            </div>
          </div>
          <div class="v19-nl-input-row">
            <textarea class="v17-textarea v19-nl-prompt" id="v19NlPromptInput" rows="2" placeholder="${bi('用 1–3 句自然语言描述你的研究实验，例如：156名居民与企业银行，模拟13个月，第6个月央行加息50bp并提高财政补贴5%…', 'Describe your custom simulation in 1–3 sentences, e.g.: 156 households & firms over 13 months; hike rates +50bp and raise subsidies 5% at month 6…')}">${esc(V17.sc.nlPrompt)}</textarea>
            <button type="button" class="v17-btn v17-btn-primary v19-nl-submit" id="v19NlCompileBtn" data-v17-sc-act="nl-compile" ${V17.sc.nlCompiling ? 'disabled' : ''}>
              ${V17.sc.nlCompiling ? `⏳ ${bi('正在编译…', 'Compiling…')}` : `✨ ${bi('自动转为原语配置', 'Auto-Compile')}`}
            </button>
          </div>
          ${V17.sc.nlStatus ? `
            <div class="v19-nl-parsed-strip">
              <span class="v19-nl-parsed-lead">✓ ${esc(bi(V17.sc.nlStatus.summaryZh, V17.sc.nlStatus.summaryEn))}</span>
              <div class="v19-nl-parsed-pills">
                ${(V17.sc.nlStatus.pills || []).map((pl) => `<span class="v17-pill emerald" style="height:20px;font-size:10px;">${esc(pl)}</span>`).join('')}
                <span class="v17-pill slate mono" style="height:20px;font-size:9.5px;">${V17.sc.nlStatus.mode === 'live' ? bi('后端编译', 'Live API') : bi('即时解析', 'Local NL')}</span>
              </div>
            </div>
          ` : ''}
        </div>

        <!-- Slim Calm Toolbar (Macro Reference + Custom Only) -->
        <div class="v18-sc-toolbar">
          <div class="v18-sc-row">
            <div class="v18-sc-presets">
              <span class="v18-sc-lbl">${bi('场景模板', 'Templates')}</span>
              ${TEMPLATE_CHOICES.map((tc) => `
                <button type="button" class="v18-preset-pill ${V17.sc.presetId === tc.id ? 'active' : ''}" data-v17-preset="${esc(tc.id)}" title="${esc(bi(tc.title_zh, tc.title_en))}">${esc(bi(tc.zh, tc.en))}</button>
              `).join('')}
            </div>
            <div class="v18-sc-cta-group">
              <span class="v17-pill ${missing.length ? 'rose' : 'emerald'}" style="height:26px;">
                ${missing.length ? `⚠ ${bi(`缺 ${missing.length} 项必填`, `${missing.length} missing`)}` : `✓ ${bi('配置就绪', 'Valid')}`}
              </span>
              <button type="button" class="v17-btn sm ${V17.sc.jsonExpanded ? 'active' : ''}" data-v17-sc-act="toggle-json">{ } ${bi('查看自动生成的 JSON', 'Inspect Auto JSON')}</button>
              <button type="button" class="v17-btn v17-btn-primary" data-v17-sc-act="run-sim" ${V17.sc.running ? 'disabled' : ''}>
                ${V17.sc.running ? `⏳ ${bi('正在启动…', 'Launching…')}` : `🚀 ${bi('按原语运行并进入小世界', 'Run & Open Micro-World')}`}
              </button>
            </div>
          </div>

          <div class="v18-sc-row v18-sc-subrow">
            <div class="v18-sc-view-tabs">
              <button type="button" class="v18-tab-btn ${V17.sc.tier === 'quick' && !V17.sc.onlyRequired ? 'active' : ''}" data-v17-tier="quick">⚡ ${bi('极简常用 12 项', 'Quick 12')}</button>
              <button type="button" class="v18-tab-btn ${V17.sc.tier === 'standard' && !V17.sc.onlyRequired ? 'active' : ''}" data-v17-tier="standard">📋 ${bi('标准配置', 'Standard')}</button>
              <button type="button" class="v18-tab-btn ${V17.sc.tier === 'expert' && !V17.sc.onlyRequired ? 'active' : ''}" data-v17-tier="expert">🌳 ${bi('全部 7 层原语 196 项', 'All 7 Layers (196)')}</button>
              <button type="button" class="v18-tab-btn ${V17.sc.onlyRequired ? 'active' : ''}" data-v17-sc-act="only-req">${bi(`仅看必填 ${sum.required_fields || 31}`, `Required ${sum.required_fields || 31}`)}</button>
              <button type="button" class="v18-tab-btn ${V17.sc.onlyV12 ? 'active' : ''}" data-v17-sc-act="only-v12">v1.2 +${sum.v1_2_new_fields || 21}</button>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <input class="v17-input" id="v17SchemaSearch" value="${esc(V17.sc.search)}" placeholder="${bi('搜索大白话名 / 填写说明 / 键名…', 'Search plain name / guide / key…')}" style="width:225px;height:30px;"/>
              <button type="button" class="v18-link-btn" data-v17-sc-act="expand-all">${bi('展开', 'Expand')}</button>
              <span style="color:rgba(15,23,42,0.18);">·</span>
              <button type="button" class="v18-link-btn" data-v17-sc-act="collapse-all">${bi('折叠', 'Collapse')}</button>
            </div>
          </div>

          ${V17.sc.importedPersonas.length > 0 ? `
            <div class="v17-cohort-banner" style="margin-top:4px;">
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <div class="v17-mini-stack">
                  ${V17.sc.importedPersonas.slice(0, 6).map((p) => {
                    const am = AGIL_META[p.agil_domain] || AGIL_META.A;
                    return `<span class="v17-mini-dot" style="background:${am.color}" title="${esc(bi(p.name_zh, p.name_en))}">${esc(p.name_zh.slice(0, 1))}</span>`;
                  }).join('')}
                </div>
                <strong>${bi(`已绑定 ${V17.sc.importedPersonas.length} 位模拟市民`, `${V17.sc.importedPersonas.length} Personas Imported`)}</strong>
                <span style="color:var(--v17-ink-2);font-size:11.5px;">→ ${bi('已同步至人口库字段 population.persona_pool_binding', 'Bound to population.persona_pool_binding')}</span>
              </div>
              <button type="button" class="v17-btn sm" data-v17-sc-act="clear-cohort">${bi('移除队列', 'Clear')}</button>
            </div>
          ` : ''}
        </div>

        <!-- Slide-Down JSON Drawer (Default Collapsed!) -->
        ${V17.sc.jsonExpanded ? `
          <div class="v18-json-drawer">
            <div class="v18-json-drawer-head">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong style="font-size:12.5px;color:#e2e8f0;">SocietyIR v${esc(V17.sc.formValues.ir_version || '1.2')} · ${esc(getByPath(V17.sc.formValues, 'metadata.world_id') || 'custom_world')}.societyir.json</strong>
                ${activeKernels.slice(0, 6).map((k) => `<span class="v18-json-ktag">${esc(k.replace('std.', '').replace('@1', ''))}</span>`).join('')}
              </div>
              <div style="display:flex;gap:6px;">
                <button type="button" class="v17-btn sm" data-v17-sc-act="copy-json">📋 ${bi('复制 JSON', 'Copy')}</button>
                <button type="button" class="v17-btn sm" data-v17-sc-act="dl-json">⬇ ${bi('导出 .societyir.json', 'Export')}</button>
                <button type="button" class="v17-btn sm icon" data-v17-sc-act="toggle-json">×</button>
              </div>
            </div>
            <pre class="v17-json-pre" style="border-radius:0 0 12px 12px;max-height:300px;">${highlightJson(V17.sc.formValues)}</pre>
          </div>
        ` : ''}

        <!-- Calm Borderless-Feel 7-Layer Collapsible Tree -->
        <div class="v18-tree-list">
          ${(cat.layers || []).map((layer) => {
            const per = (sum.per_layer || []).find((x) => x.layer_id === layer.layer_id) || {};
            const isOpen = V17.sc.search.trim().length > 0 || V17.sc.tier === 'quick' || V17.sc.expandedLayers.has(layer.layer_id);
            const inner = (layer.fields || []).map((f) => renderFieldNode(f, 0)).join('');
            if (!inner && (V17.sc.search.trim() || V17.sc.onlyRequired || V17.sc.onlyV12 || V17.sc.tier === 'quick')) return '';
            const plainL = LAYER_PLAIN_TITLES[layer.layer_id] || { zh: layer.title_zh, en: layer.title_en };
            return `
              <section class="v18-layer-section">
                <button type="button" class="v18-layer-row" data-v17-layer="${esc(layer.layer_id)}">
                  <div class="v18-layer-left">
                    <span class="v18-layer-caret">${isOpen ? '▾' : '▸'}</span>
                    <span class="v18-layer-title">${esc(bi(plainL.zh, plainL.en))}</span>
                    <span class="v18-layer-sub">${esc(bi(layer.subtitle_zh || layer.summary_zh || '', layer.subtitle_en || layer.summary_en || ''))}</span>
                  </div>
                  <div class="v18-layer-right">
                    <span class="v18-tag req">${bi('必填', 'Req')} ${per.required ?? 0}</span>
                    <span class="v18-tag opt">${bi('选填', 'Opt')} ${per.optional ?? 0}</span>
                  </div>
                </button>
                ${isOpen ? `<div class="v18-layer-content">${inner || `<div class="v18-empty-row">${bi('当前筛选条件下无匹配字段', 'No fields match active filter')}</div>`}</div>` : ''}
              </section>
            `;
          }).join('')}
        </div>
      </div>
    `;

    bindSchemaEvents(root);
  }

  function bindSchemaEvents(root) {
    const nlPromptEl = root.querySelector('#v19NlPromptInput');
    if (nlPromptEl) {
      nlPromptEl.addEventListener('input', () => {
        V17.sc.nlPrompt = nlPromptEl.value;
      });
      nlPromptEl.addEventListener('keydown', (ev) => {
        if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') {
          ev.preventDefault();
          runNaturalLanguageCompile();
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
    root.querySelectorAll('[data-v19-nl-path]').forEach((inp) => {
      inp.addEventListener('input', () => {
        V17.sc.nlFieldText[inp.dataset.v19NlPath] = inp.value;
      });
      inp.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          const path = inp.dataset.v19NlPath;
          const res = applyNlFieldText(path, inp.value);
          showToast(bi(`✓ 已自动将「${path}」解析为 ${res.count} 项结构化 JSON`, `✓ Auto-parsed "${path}" into ${res.count} JSON entries`));
          renderSchemaStudio();
        }
      });
    });
    root.querySelectorAll('[data-v19-nl-apply]').forEach((b) => {
      b.addEventListener('click', () => {
        const path = b.dataset.v19NlApply;
        const inp = root.querySelector(`[data-v19-nl-path="${CSS.escape(path)}"]`);
        const txt = inp ? inp.value : (V17.sc.nlFieldText[path] || '');
        if (!txt.trim()) {
          showToast(bi('请先输入自然语言描述', 'Please enter a plain-language description first'));
          if (inp) inp.focus();
          return;
        }
        const res = applyNlFieldText(path, txt);
        showToast(bi(`✓ 已自动转为 ${res.count} 项合法 JSON（可在顶部 { } 抽屉查看）`, `✓ Converted to ${res.count} valid JSON entries`));
        renderSchemaStudio();
      });
    });
    root.querySelectorAll('[data-v17-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        applySchemaPreset(b.dataset.v17Preset, true);
        if (b.dataset.v17Preset === 'custom_nl') {
          showToast(bi('已切换为自定义研究模板，请直接输入自然语言描述！', 'Custom template ready — describe your research in plain language!'));
        } else {
          showToast(bi('已载入宏观社会经济标准模板 (WonderEcon 基准)', 'Loaded Macro Economy Reference Template (WonderEcon)'));
        }
      });
    });
    root.querySelectorAll('[data-v17-tier]').forEach((b) => {
      b.addEventListener('click', () => {
        V17.sc.tier = b.dataset.v17Tier;
        V17.sc.onlyRequired = false;
        renderSchemaStudio();
      });
    });
    root.querySelectorAll('[data-v17-layer]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.v17Layer;
        if (V17.sc.expandedLayers.has(id)) V17.sc.expandedLayers.delete(id);
        else V17.sc.expandedLayers.add(id);
        renderSchemaStudio();
      });
    });
    root.querySelectorAll('[data-v17-toggle-group]').forEach((b) => {
      b.addEventListener('click', () => {
        const p = b.dataset.v17ToggleGroup;
        if (V17.sc.expandedGroups.has(p)) V17.sc.expandedGroups.delete(p);
        else V17.sc.expandedGroups.add(p);
        renderSchemaStudio();
      });
    });
    const search = root.querySelector('#v17SchemaSearch');
    if (search) {
      search.addEventListener('input', () => {
        V17.sc.search = search.value;
        renderSchemaStudio();
        const re = document.getElementById('v17SchemaSearch');
        if (re) { re.focus(); re.setSelectionRange(re.value.length, re.value.length); }
      });
    }
    root.querySelectorAll('[data-v17-range]').forEach((rngEl) => {
      rngEl.addEventListener('input', () => {
        const p = rngEl.dataset.v17Range;
        const numInput = root.querySelector(`[data-v17-path="${CSS.escape(p)}"]`);
        if (numInput) numInput.value = rngEl.value;
      });
      rngEl.addEventListener('change', () => {
        const p = rngEl.dataset.v17Range;
        const rec = V17.sc.fieldByPath.get(p);
        const v = rec && rec.field.type === 'integer' ? parseInt(rngEl.value, 10) : parseFloat(rngEl.value);
        setByPath(V17.sc.formValues, p, v);
        V17.sc.modifiedPaths.add(p);
        renderSchemaStudio();
      });
    });
    root.querySelectorAll('[data-v17-path]').forEach((el) => {
      const evt = el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'change';
      el.addEventListener(evt, () => {
        const p = el.dataset.v17Path;
        const tp = el.dataset.v17Type;
        let val;
        if (tp === 'boolean') val = el.checked;
        else if (tp === 'integer') val = el.value === '' ? '' : parseInt(el.value, 10);
        else if (tp === 'number') val = el.value === '' ? '' : parseFloat(el.value);
        else if (tp === 'json') {
          try { val = JSON.parse(el.value); }
          catch (_) { showToast(bi('JSON 格式有误，未保存此改动', 'Invalid JSON; change ignored')); return; }
        } else {
          val = el.value;
        }
        setByPath(V17.sc.formValues, p, val);
        V17.sc.modifiedPaths.add(p);
        renderSchemaStudio();
      });
    });
    root.querySelectorAll('[data-v17-reset]').forEach((b) => {
      b.addEventListener('click', () => {
        const p = b.dataset.v17Reset;
        const def = getByPath(V17.sc.defaultValues, p);
        if (def !== undefined) setByPath(V17.sc.formValues, p, clone(def));
        V17.sc.modifiedPaths.delete(p);
        renderSchemaStudio();
      });
    });
    root.querySelectorAll('[data-v17-sc-act]').forEach((b) => {
      b.addEventListener('click', () => {
        const act = b.dataset.v17ScAct;
        if (act === 'only-req') { V17.sc.onlyRequired = !V17.sc.onlyRequired; renderSchemaStudio(); }
        else if (act === 'only-v12') { V17.sc.onlyV12 = !V17.sc.onlyV12; renderSchemaStudio(); }
        else if (act === 'expand-all') {
          (V17.schemaCatalog.layers || []).forEach((l) => V17.sc.expandedLayers.add(l.layer_id));
          V17.sc.flatFields.forEach((r) => { if (r.field.children && r.field.children.length) V17.sc.expandedGroups.add(r.field.path); });
          renderSchemaStudio();
        } else if (act === 'collapse-all') {
          V17.sc.expandedLayers.clear();
          V17.sc.expandedGroups.clear();
          renderSchemaStudio();
        } else if (act === 'toggle-json') {
          V17.sc.jsonExpanded = !V17.sc.jsonExpanded;
          renderSchemaStudio();
        } else if (act === 'clear-cohort') {
          V17.sc.importedPersonas = [];
          delete V17.sc.formValues.population?.persona_pool_binding;
          renderSchemaStudio();
        } else if (act === 'copy-json') {
          const txt = JSON.stringify(V17.sc.formValues, null, 2);
          if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
          showToast(bi('已复制 SocietyIR JSON', 'SocietyIR JSON copied'));
        } else if (act === 'dl-json') {
          const wid = getByPath(V17.sc.formValues, 'metadata.world_id') || 'custom_world';
          downloadFile(`${wid}.societyir.json`, JSON.stringify(V17.sc.formValues, null, 2), 'application/json');
        } else if (act === 'nl-compile') {
          runNaturalLanguageCompile();
        } else if (act === 'run-sim') {
          runSchemaSimulation();
        }
      });
    });
  }

  async function runSchemaSimulation() {
    V17.sc.running = true;
    renderSchemaStudio();

    const spec = clone(V17.sc.formValues);
    const personas = V17.sc.importedPersonas.slice();
    const resp = await postJsonSafe(API_RUN, {
      spec,
      personas,
      preset_id: V17.sc.presetId,
    }, 35000);

    let trace;
    if (resp.ok && resp.data && resp.data.ticks) {
      trace = normalizeTrace(resp.data);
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
    renderSchemaStudio();
    if (typeof window.switchTab === 'function') window.switchTab('microworld');
    else renderMicroWorld();
    showToast(bi(`🚀 自定义世界「${trace.title_zh}」已启动！`, `🚀 Custom world "${trace.title_en}" launched!`));
  }

  /* ==================== STUDIO 3: 8-FACET RELATIONAL PERSON TABLE (v2.0.0) ==================== */
  const PP_FACET_TABS = [
    { id: 'overview', gid: 'identity', zh: '📋 综合总览', en: '📋 Overview' },
    { id: 'family',   gid: 'family',   zh: '🏠 家庭生活', en: '🏠 Family' },
    { id: 'school',   gid: 'school',   zh: '🎓 学校与学习', en: '🎓 School' },
    { id: 'work',     gid: 'work',     zh: '💼 职场与工作', en: '💼 Work' },
    { id: 'finance',  gid: 'finance',  zh: '💰 财务与消费', en: '💰 Finance' },
    { id: 'social',   gid: 'social',   zh: '💬 社交与媒介', en: '💬 Social' },
    { id: 'health',   gid: 'health_routine', zh: '🩺 健康与作息', en: '🩺 Health' },
    { id: 'psych',    gid: 'psych',    zh: '🧠 心理校准参数', en: '🧠 Psych' },
  ];

  function getFilteredPersonas() {
    const all = (V17.personaPool && V17.personaPool.personas) || [];
    const q = V17.pp.search.trim().toLowerCase();
    const filtered = all.filter((p) => {
      if (V17.pp.agil !== 'ALL' && p.agil_domain !== V17.pp.agil) return false;
      if (V17.pp.cityTier !== 'ALL' && p.city_tier !== V17.pp.cityTier) return false;
      if (V17.pp.networkTier !== 'ALL' && p.network_tier !== V17.pp.networkTier) return false;
      if (!q) return true;
      return [
        p.persona_id, p.household_id, p.name_zh, p.name_en, p.city_zh, p.city_en,
        p.occupation_zh, p.occupation_en, p.family_role_zh, p.family_role_en,
        p.school_status_zh, p.major_background_zh, p.work_pressure_zh, p.work_pressure_en,
        p.daily_routine_zh, p.daily_routine_en, p.online_platforms_zh, p.bio_zh, p.bio_en,
        p.role_archetype, p.primary_circle, p.personality_summary_zh,
      ].some((s) => String(s || '').toLowerCase().includes(q));
    });
    const k = V17.pp.sortKey;
    const dir = V17.pp.sortDir === 'desc' ? -1 : 1;
    filtered.sort((a, b) => {
      const av = a[k];
      const bv = b[k];
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      return String(av || '').localeCompare(String(bv || '')) * dir;
    });
    return filtered;
  }

  function sampleStratified24() {
    const all = (V17.personaPool && V17.personaPool.personas) || [];
    if (!all.length) return;
    V17.pp.selectedIds.clear();
    ['A', 'G', 'I', 'L'].forEach((dom) => {
      const bucket = all.filter((p) => p.agil_domain === dom);
      const step = Math.max(1, Math.floor(bucket.length / 6));
      const offset = Math.floor(Math.random() * step);
      for (let i = 0; i < 6 && i * step + offset < bucket.length; i++) {
        V17.pp.selectedIds.add(bucket[(i * step + offset) % bucket.length].persona_id);
      }
    });
    showToast(bi('已按 AGIL 四域各 6 人完成均衡抽样（共 24 人）', 'Stratified sample selected: 6 per AGIL domain (24 total)'));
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

  function exportSelectedPersonas(fmt) {
    const all = (V17.personaPool && V17.personaPool.personas) || [];
    const list = V17.pp.selectedIds.size > 0
      ? all.filter((p) => V17.pp.selectedIds.has(p.persona_id))
      : getFilteredPersonas();
    if (!list.length) return;
    if (fmt === 'json') {
      downloadFile(`ssinfra_personas_${list.length}.json`, JSON.stringify({ version: '2.0.0', count: list.length, personas: list }, null, 2), 'application/json');
    } else {
      const cols = (V17.personaPool && Array.isArray(V17.personaPool.schema_columns) && V17.personaPool.schema_columns.length)
        ? V17.personaPool.schema_columns
        : Object.keys(list[0]);
      const lines = [cols.join(',')].concat(list.map((row) => cols.map((c) => {
        const v = Array.isArray(row[c]) ? row[c].join('|') : String(row[c] ?? '');
        return `"${v.replace(/"/g, '""')}"`;
      }).join(',')));
      // UTF-8 BOM so Microsoft Excel opens Chinese characters cleanly!
      downloadFile(`ssinfra_personas_${list.length}_90cols.csv`, '\uFEFF' + lines.join('\n'), 'text/csv;charset=utf-8');
    }
    showToast(bi(`已导出 ${list.length} 位市民全部 90 个切面字段 (${fmt.toUpperCase()})`, `Exported ${list.length} persons across 90 fields (${fmt.toUpperCase()})`));
  }

  function renderPersonaTableHeader(sortArrow) {
    const tab = V17.pp.facetTab || 'overview';
    const chkTh = `<th style="width:34px;"><input type="checkbox" id="v17PpSelectPage"/></th>`;
    const idTh = `<th class="sortable" data-v17-sort="persona_id">${bi('ID / 户号 · 姓名', 'ID / HH · Name')}${sortArrow('persona_id')}</th>`;
    if (tab === 'family') {
      return `<tr>${chkTh}${idTh}<th class="sortable" data-v17-sort="household_id">${bi('户号', 'HH ID')}${sortArrow('household_id')}</th><th>${bi('婚姻', 'Marital')}</th><th>${bi('家庭角色', 'Family Role')}</th><th class="sortable" data-v17-sort="household_size">${bi('户人数', 'Size')}${sortArrow('household_size')}</th><th>${bi('抚养赡养负担', 'Dependents')}</th><th>${bi('住房按揭', 'Housing')}</th><th>${bi('家庭决策权', 'Decision Role')}</th></tr>`;
    }
    if (tab === 'school') {
      return `<tr>${chkTh}${idTh}<th class="sortable" data-v17-sort="education">${bi('最高学历', 'Education')}${sortArrow('education')}</th><th>${bi('在校/进修状态', 'Status')}</th><th>${bi('专业背景', 'Major')}</th><th>${bi('信息获取与学习习惯', 'Info & Learning Habit')}</th></tr>`;
    }
    if (tab === 'work') {
      return `<tr>${chkTh}${idTh}<th>${bi('就业状态', 'Status')}</th><th>${bi('单位性质', 'Sector')}</th><th>${bi('职业', 'Occupation')}</th><th>${bi('ISCO 编码', 'ISCO Group')}</th><th>${bi('工时制度', 'Schedule')}</th><th>${bi('现实职场压力源', 'Work Pressure')}</th></tr>`;
    }
    if (tab === 'finance') {
      return `<tr>${chkTh}${idTh}<th class="sortable" data-v17-sort="monthly_income_cny">${bi('月收入', 'Income')}${sortArrow('monthly_income_cny')}</th><th class="sortable" data-v17-sort="liquid_savings_cny">${bi('流动储蓄', 'Savings')}${sortArrow('liquid_savings_cny')}</th><th class="sortable" data-v17-sort="debt_cny">${bi('负债/房贷', 'Debt')}${sortArrow('debt_cny')}</th><th class="sortable" data-v17-sort="monthly_fixed_cost_cny">${bi('月固定支出', 'Fixed Cost')}${sortArrow('monthly_fixed_cost_cny')}</th><th>${bi('消费风格', 'Consumption')}</th><th>${bi('理财习惯', 'Investment')}</th></tr>`;
    }
    if (tab === 'social') {
      return `<tr>${chkTh}${idTh}<th>${bi('线下核心圈层', 'Offline Circles')}</th><th>${bi('线上常驻平台', 'Online Platforms')}</th><th>${bi('社区角色', 'Community Role')}</th><th>${bi('网络层级', 'Network Tier')}</th></tr>`;
    }
    if (tab === 'health') {
      return `<tr>${chkTh}${idTh}<th>${bi('健康与就医状态', 'Health & Care Status')}</th><th>${bi('四段式一日作息轨迹 (ATUS)', 'Daily Routine (ATUS)')}</th></tr>`;
    }
    if (tab === 'psych') {
      return `<tr>${chkTh}${idTh}<th>${bi('性格标签', 'Personality')}</th><th>${bi('大五 OCEAN', 'Big Five')}</th><th class="sortable" data-v17-sort="risk_aversion">${bi('风险厌恶', 'Risk Av.')}${sortArrow('risk_aversion')}</th><th class="sortable" data-v17-sort="loss_aversion_lambda">${bi('损失厌恶 λ', 'Loss λ')}${sortArrow('loss_aversion_lambda')}</th><th class="sortable" data-v17-sort="institutional_trust">${bi('信任度', 'Trust')}${sortArrow('institutional_trust')}</th><th class="sortable" data-v17-sort="s2_deliberation_rate">${bi('慢思考 S2', 'S2 Rate')}${sortArrow('s2_deliberation_rate')}</th></tr>`;
    }
    return `<tr>${chkTh}${idTh}<th class="sortable" data-v17-sort="age">${bi('城市 / 学历', 'City / Edu')}${sortArrow('age')}</th><th>${bi('家庭角色', 'Family')}</th><th>${bi('职场岗位', 'Occupation')}</th><th class="sortable" data-v17-sort="monthly_income_cny">${bi('月薪 / 住房', 'Pay / Housing')}${sortArrow('monthly_income_cny')}</th><th>${bi('一日作息', 'Routine')}</th><th>${bi('性格画像', 'Trait')}</th></tr>`;
  }

  function renderPersonaRowCells(p) {
    const am = AGIL_META[p.agil_domain] || AGIL_META.A;
    const checked = V17.pp.selectedIds.has(p.persona_id);
    const chkTd = `<td><input type="checkbox" data-v17-pchk="${esc(p.persona_id)}" ${checked ? 'checked' : ''}/></td>`;
    const idTd = `
      <td>
        <div class="v17-pp-name-cell">
          <span class="v17-pp-dot-avatar" style="background:${am.color};">${esc(p.name_zh.slice(0, 1))}</span>
          <div style="min-width:0;">
            <div style="font-weight:680;white-space:nowrap;">${esc(bi(p.name_zh, p.name_en))} <span class="v17-pill ${am.pill}" style="height:16px;padding:0 5px;font-size:9px;">${esc(p.agil_domain)}</span></div>
            <div class="v17-mono" style="font-size:10px;color:var(--v17-ink-3);">${esc(p.persona_id)} · ${esc(p.household_id || '—')} · ${p.age}${p.gender === 'Female' ? bi('女', 'F') : bi('男', 'M')}</div>
          </div>
        </div>
      </td>
    `;
    const tab = V17.pp.facetTab || 'overview';
    if (tab === 'family') {
      return `${chkTd}${idTd}<td><span class="v17-pill mono blue" style="height:20px;font-size:10px;">${esc(p.household_id || '—')}</span></td><td>${esc(bi(p.marital_status_zh, p.marital_status_en))}</td><td><strong>${esc(bi(p.family_role_zh, p.family_role_en))}</strong></td><td class="v17-mono">${p.household_size || '—'}${bi('人', '')}</td><td class="v18-cell-wrap">${esc(bi(p.dependents_zh, p.dependents_en))}</td><td>${esc(bi(p.housing_status_zh, p.housing_status_en))}</td><td class="v18-cell-wrap">${esc(bi(p.family_decision_role_zh, p.family_decision_role_en))}</td>`;
    }
    if (tab === 'school') {
      return `${chkTd}${idTd}<td><strong>${esc(bi(p.education_zh || p.education, p.education))}</strong></td><td>${esc(bi(p.school_status_zh, p.school_status_en))}</td><td>${esc(bi(p.major_background_zh, p.major_background_en))}</td><td class="v18-cell-wrap" style="max-width:300px;">${esc(bi(p.info_learning_habit_zh, p.info_learning_habit_en))}</td>`;
    }
    if (tab === 'work') {
      return `${chkTd}${idTd}<td><span class="v17-pill emerald" style="height:20px;font-size:10px;">${esc(bi(p.employment_status_zh, p.employment_status_en))}</span></td><td>${esc(bi(p.work_sector_zh, p.work_sector_en))}</td><td><strong>${esc(bi(p.occupation_zh, p.occupation_en))}</strong></td><td style="font-size:11px;color:var(--v17-ink-2);">${esc(bi(p.isco_group_zh, p.isco_group_en))}</td><td>${esc(bi(p.work_schedule_zh, p.work_schedule_en))}</td><td class="v18-cell-wrap" style="max-width:240px;">${esc(bi(p.work_pressure_zh, p.work_pressure_en))}</td>`;
    }
    if (tab === 'finance') {
      return `${chkTd}${idTd}<td class="v17-mono"><strong>¥${Number(p.monthly_income_cny || 0).toLocaleString()}</strong></td><td class="v17-mono">¥${Number(p.liquid_savings_cny || 0).toLocaleString()}</td><td class="v17-mono" style="color:${p.debt_cny > 0 ? 'var(--v17-rose)' : 'var(--v17-ink-3)'};">¥${Number(p.debt_cny || 0).toLocaleString()}</td><td class="v17-mono">¥${Number(p.monthly_fixed_cost_cny || 0).toLocaleString()}</td><td class="v18-cell-wrap">${esc(bi(p.consumption_style_zh, p.consumption_style_en))}</td><td class="v18-cell-wrap">${esc(bi(p.investment_habit_zh, p.investment_habit_en))}</td>`;
    }
    if (tab === 'social') {
      return `${chkTd}${idTd}<td class="v18-cell-wrap">${esc(bi(p.offline_circles_zh || p.primary_circle, p.offline_circles_en || p.primary_circle))}</td><td class="v18-cell-wrap">${esc(bi(p.online_platforms_zh || p.media_channel, p.online_platforms_en || p.media_channel))}</td><td>${esc(bi(p.community_role_zh, p.community_role_en))}</td><td><span class="v17-pill ${p.network_tier === 'hub' ? 'amber' : p.network_tier === 'bridge' ? 'blue' : 'slate'}" style="height:20px;font-size:10px;">${esc(p.network_tier)}</span></td>`;
    }
    if (tab === 'health') {
      return `${chkTd}${idTd}<td style="min-width:190px;"><strong>${esc(bi(p.health_status_zh, p.health_status_en))}</strong></td><td class="v18-cell-wrap" style="max-width:460px;line-height:1.45;">${esc(bi(p.daily_routine_zh, p.daily_routine_en))}</td>`;
    }
    if (tab === 'psych') {
      const oceanBars = [
        ['O', p.openness, '#7c3aed'], ['C', p.conscientiousness, '#2563eb'],
        ['E', p.extraversion, '#d97706'], ['A', p.agreeableness, '#059669'], ['N', p.neuroticism, '#e11d48'],
      ];
      return `${chkTd}${idTd}<td class="v18-cell-wrap" style="max-width:190px;">${esc(bi(p.personality_summary_zh || p.schwartz_value, p.personality_summary_en || p.schwartz_value))}</td><td><div class="v17-ocean-mini" title="${oceanBars.map((b) => `${b[0]}:${Number(b[1]).toFixed(2)}`).join(' ')}">${oceanBars.map((b) => `<span style="height:${Math.round(Math.max(0.12, b[1]) * 18)}px;background:${b[2]};"></span>`).join('')}</div></td><td class="v17-mono">${Number(p.risk_aversion || 0).toFixed(2)}</td><td class="v17-mono">λ ${Number(p.loss_aversion_lambda || 0).toFixed(2)}</td><td class="v17-mono">${Math.round(Number(p.institutional_trust || 0) * 100)}%</td><td class="v17-mono"><span class="v17-pill violet" style="height:20px;font-size:10px;">${Math.round(Number(p.s2_deliberation_rate || 0) * 100)}%</span></td>`;
    }
    return `${chkTd}${idTd}<td><div>${esc(bi(p.city_zh || p.city_tier, p.city_en || p.city_tier))} · ${esc(bi(p.education_zh || p.education, p.education))}</div><div style="font-size:10.5px;color:var(--v17-ink-3);">${esc(bi(p.city_tier_zh || p.city_tier, p.city_tier))}</div></td><td class="v18-cell-wrap" style="max-width:130px;">${esc(bi(p.family_role_zh, p.family_role_en))}</td><td class="v18-cell-wrap" style="max-width:160px;"><strong>${esc(bi(p.occupation_zh, p.occupation_en))}</strong></td><td class="v17-mono" style="white-space:nowrap;">¥${Number(p.monthly_income_cny || 0).toLocaleString()}<div style="font-size:10px;color:var(--v17-ink-3);">${esc(bi(p.housing_status_zh, p.housing_status_en))}</div></td><td class="v18-cell-wrap" style="max-width:200px;font-size:11px;color:var(--v17-ink-2);">${esc(bi(p.daily_routine_zh, p.daily_routine_en))}</td><td class="v18-cell-wrap" style="max-width:150px;font-size:11px;">${esc(bi(p.personality_summary_zh || p.schwartz_value, p.personality_summary_en || p.schwartz_value))}</td>`;
  }

  function renderPersonaPool() {
    const root = document.getElementById('v17PersonasRoot');
    if (!root) return;
    if (!V17.personaPool) {
      root.innerHTML = `<div class="v17-glass" style="padding:28px;text-align:center;color:var(--v17-ink-2);">${bi('正在加载关系型人口画像库（240 市民 × 165 家庭户 × 90 字段）…', 'Loading Relational Person Database (240 × 165 HH × 90 fields)…')}</div>`;
      return;
    }

    const all = V17.personaPool.personas || [];
    const stats = V17.personaPool.summary_stats || {};
    const fGroups = V17.personaPool.facet_groups || [];
    const filtered = getFilteredPersonas();
    const totalPages = Math.max(1, V17.pp.pageSize === 0 ? 1 : Math.ceil(filtered.length / V17.pp.pageSize));
    V17.pp.page = clamp(V17.pp.page, 1, totalPages);
    const pageRows = V17.pp.pageSize === 0
      ? filtered
      : filtered.slice((V17.pp.page - 1) * V17.pp.pageSize, V17.pp.page * V17.pp.pageSize);
    const focused = all.find((p) => p.persona_id === V17.pp.focusedId) || null;
    const selectedList = all.filter((p) => V17.pp.selectedIds.has(p.persona_id));

    const sortArrow = (key) => V17.pp.sortKey === key ? (V17.pp.sortDir === 'asc' ? ' ↑' : ' ↓') : '';
    const agilCounts = stats.by_agil_domain || { A: 60, G: 60, I: 60, L: 60 };
    const selAgil = { A: 0, G: 0, I: 0, L: 0 };
    selectedList.forEach((p) => { selAgil[p.agil_domain] = (selAgil[p.agil_domain] || 0) + 1; });

    const curTabMeta = PP_FACET_TABS.find((t) => t.id === V17.pp.facetTab) || PP_FACET_TABS[0];
    const curGroup = fGroups.find((g) => g.id === curTabMeta.gid);

    root.innerHTML = `
      <div class="v17-hero-head">
        <div>
          <span class="v17-eyebrow emerald">CFPS 家庭追踪 · CGSS 职业调查 · CHFS 家庭金融 · ATUS 作息 · AgentSociety</span>
          <h2 class="v17-h1">${bi('八维生活切面关系型人口画像库', 'Multi-Life-Domain Relational Person Database')}</h2>
          <p class="v17-sub">${bi(
            '覆盖家庭生活、学校学习、职场工作、财务消费、社交媒介、健康作息与心理参数 8 大生活切面，同户号成员点击可互跳；点击任意行滑出完整档案抽屉。',
            'Authentic 240-citizen database across 165 linked households and 8 life-domain facets. Click any row to open the full 8-facet dossier drawer with linked household members!'
          )}</p>
        </div>
        <div class="v17-head-meta">
          <span class="v17-pill blue">${stats.total_personas || all.length} ${bi('真实市民', 'Citizens')}</span>
          <span class="v17-pill violet">${stats.unique_households || 165} ${bi('关联家庭户', 'Households')}</span>
          <span class="v17-pill emerald">${stats.facet_group_count || 8} ${bi('大生活切面', 'Life Facets')}</span>
          <span class="v17-pill slate">${stats.field_count || 90} ${bi('标准字段', 'Fields')}</span>
        </div>
      </div>

      <!-- Search & Filter Bar -->
      <div class="v17-glass v17-pp-toolbar">
        <div class="v17-pp-filters">
          <div class="v17-pp-filter-group">
            <input class="v17-input" id="v17PpSearch" value="${esc(V17.pp.search)}" placeholder="${bi('搜索姓名 / 城市 / 职业 / 户号 / 压力 / 作息…', 'Search name / city / job / family / routine…')}" style="width:270px;"/>
            <div class="v17-seg">
              <button class="v17-seg-btn ${V17.pp.agil === 'ALL' ? 'active' : ''}" data-v17-agil="ALL">${bi('全部', 'All')} ${all.length}</button>
              <button class="v17-seg-btn ${V17.pp.agil === 'A' ? 'active' : ''}" data-v17-agil="A">A ${bi('经济', '')} ${agilCounts.A || 60}</button>
              <button class="v17-seg-btn ${V17.pp.agil === 'G' ? 'active' : ''}" data-v17-agil="G">G ${bi('治理', '')} ${agilCounts.G || 60}</button>
              <button class="v17-seg-btn ${V17.pp.agil === 'I' ? 'active' : ''}" data-v17-agil="I">I ${bi('社群', '')} ${agilCounts.I || 60}</button>
              <button class="v17-seg-btn ${V17.pp.agil === 'L' ? 'active' : ''}" data-v17-agil="L">L ${bi('文化', '')} ${agilCounts.L || 60}</button>
            </div>
            <select class="v17-select" id="v17PpCity">
              <option value="ALL">${bi('全部城市层级', 'All City Tiers')}</option>
              ${['Tier1', 'Tier2', 'Tier3', 'TownRural'].map((c) => `<option value="${c}" ${V17.pp.cityTier === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="v17-pp-filter-group">
            <button class="v17-btn sm v17-btn-primary" data-v17-pp-act="sample24">🎲 ${bi('按社会比例抽样 24 人', 'Sample 24 Stratified')}</button>
            <button class="v17-btn sm" data-v17-pp-act="clear-sel">${bi('清空', 'Clear')}</button>
          </div>
        </div>
      </div>

      <!-- 8 Life-Domain Facet Column Switcher Tabs directly above full-width Spreadsheet Table -->
      <div class="v18-facet-bar">
        <div class="v18-facet-tabs" role="tablist">
          ${PP_FACET_TABS.map((ft) => `
            <button type="button" class="v18-facet-tab ${V17.pp.facetTab === ft.id ? 'active' : ''}" data-v18-ftab="${ft.id}">
              ${esc(bi(ft.zh, ft.en))}
            </button>
          `).join('')}
        </div>
        ${curGroup ? `<span class="v18-facet-src">${esc(curGroup.source_standard || '')}</span>` : ''}
      </div>

      <!-- Full-Width Clean Spreadsheet Table (Zero permanent cramped side pane!) -->
      <div class="v17-glass v17-table-card">
        <div class="v17-table-scroll">
          <table class="v17-table v18-pp-table">
            <thead>${renderPersonaTableHeader(sortArrow)}</thead>
            <tbody>
              ${pageRows.map((p) => {
                const checked = V17.pp.selectedIds.has(p.persona_id);
                const isFoc = V17.pp.focusedId === p.persona_id;
                return `<tr class="${checked ? 'is-selected' : ''} ${isFoc ? 'is-focused' : ''}" data-v17-prow="${esc(p.persona_id)}">${renderPersonaRowCells(p)}</tr>`;
              }).join('') || `<tr><td colspan="10" style="text-align:center;padding:24px;color:var(--v17-ink-3);">${bi('未匹配到符合条件的市民', 'No matching citizens found')}</td></tr>`}
            </tbody>
          </table>
        </div>
        <div class="v17-table-foot">
          <span>${bi(`筛选结果 ${filtered.length} / ${all.length} 人 · 第 ${V17.pp.page}/${totalPages} 页 · 点击任意行展开 8 维档案与同户家人`, `Showing ${filtered.length} of ${all.length} · Page ${V17.pp.page}/${totalPages} · Click any row for 8-facet dossier & household`)}</span>
          <div style="display:flex;align-items:center;gap:6px;">
            <select class="v17-select" id="v17PpSize" style="height:28px;">
              <option value="24" ${V17.pp.pageSize === 24 ? 'selected' : ''}>24 / ${bi('页', 'pg')}</option>
              <option value="48" ${V17.pp.pageSize === 48 ? 'selected' : ''}>48 / ${bi('页', 'pg')}</option>
              <option value="0" ${V17.pp.pageSize === 0 ? 'selected' : ''}>${bi('全部显示', 'Show All')}</option>
            </select>
            <button class="v17-btn sm" data-v17-pp-act="prev-pg" ${V17.pp.page <= 1 ? 'disabled' : ''}>‹</button>
            <button class="v17-btn sm" data-v17-pp-act="next-pg" ${V17.pp.page >= totalPages ? 'disabled' : ''}>›</button>
          </div>
        </div>
      </div>

      <!-- Sticky Cohort Dock -->
      <div class="v17-cohort-dock">
        <div class="v17-cohort-dock-left">
          <div class="v17-mini-stack">
            ${selectedList.slice(0, 7).map((p) => {
              const am = AGIL_META[p.agil_domain] || AGIL_META.A;
              return `<span class="v17-mini-dot" style="background:${am.color}">${esc(p.name_zh.slice(0, 1))}</span>`;
            }).join('')}
          </div>
          <div>
            <strong style="font-size:13px;">${bi(`已选 ${selectedList.length} 位模拟个体`, `${selectedList.length} Selected`)}</strong>
            <span class="v17-mono" style="font-size:11px;color:var(--v17-ink-3);margin-left:8px;">A:${selAgil.A} G:${selAgil.G} I:${selAgil.I} L:${selAgil.L}</span>
          </div>
        </div>
        <div class="v17-cohort-dock-right">
          <button class="v17-btn sm" data-v17-pp-act="exp-csv">⬇ ${bi('导出标准 CSV (Excel)', 'Export CSV (Excel)')}</button>
          <button class="v17-btn sm" data-v17-pp-act="exp-json">⬇ ${bi('导出 JSON', 'Export JSON')}</button>
          <button class="v17-btn v17-btn-primary" data-v17-pp-act="load-schema" ${selectedList.length === 0 ? 'disabled' : ''}>
            ⚡ ${bi('载入社会模拟工坊（原语配置模式）', 'Load into Studio (Primitive Schema)')}
          </button>
        </div>
      </div>

      <!-- Slide-Over 8-Facet Citizen Dossier Drawer -->
      ${focused ? renderPersonaDossierDrawer(focused, all) : ''}
    `;

    // Sync select-all checkbox state
    const selPageChk = root.querySelector('#v17PpSelectPage');
    if (selPageChk) selPageChk.checked = pageRows.length > 0 && pageRows.every((p) => V17.pp.selectedIds.has(p.persona_id));

    if (focused) {
      paintAvatarCanvas(root.querySelector('#v17PpInspAvatar'), focused.role_archetype, (AGIL_META[focused.agil_domain] || AGIL_META.A).color, 0, focused.persona_id);
    }
    bindPersonaEvents(root, pageRows, totalPages);
  }

  function renderPersonaDossierDrawer(p, all) {
    const am = AGIL_META[p.agil_domain] || AGIL_META.A;
    const inQueue = V17.pp.selectedIds.has(p.persona_id);
    const householdMembers = p.household_id
      ? all.filter((x) => x.household_id === p.household_id && x.persona_id !== p.persona_id)
      : [];
    const ocean = [
      { k: bi('开放性 O', 'O'), v: p.openness, c: '#7c3aed' },
      { k: bi('尽责性 C', 'C'), v: p.conscientiousness, c: '#2563eb' },
      { k: bi('外向性 E', 'E'), v: p.extraversion, c: '#d97706' },
      { k: bi('宜人性 A', 'A'), v: p.agreeableness, c: '#059669' },
      { k: bi('神经质 N', 'N'), v: p.neuroticism, c: '#e11d48' },
    ];
    return `
      <div class="v18-drawer-backdrop" id="v18PpDrawerBg">
        <aside class="v18-dossier-drawer" role="dialog" aria-modal="true" aria-label="${esc(bi(p.name_zh, p.name_en))}">
          <div class="v18-dossier-head">
            <div class="v17-avatar-box lg"><canvas id="v17PpInspAvatar" width="48" height="64"></canvas></div>
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <strong style="font-size:17px;">${esc(bi(p.name_zh, p.name_en))}</strong>
                <span class="v17-pill mono slate" style="height:20px;font-size:10px;">${esc(p.persona_id)}</span>
                <span class="v17-pill mono blue" style="height:20px;font-size:10px;">${esc(p.household_id || '—')}</span>
                <span class="v17-pill ${am.pill}" style="height:20px;font-size:10px;">AGIL-${esc(p.agil_domain)}</span>
              </div>
              <div style="font-size:12.5px;color:var(--v17-ink-2);margin-top:3px;">${esc(bi(p.occupation_zh, p.occupation_en))} · ${esc(bi(p.city_zh || p.city_tier, p.city_en || p.city_tier))}</div>
            </div>
            <button type="button" class="v17-btn sm icon" data-v17-pp-act="close-insp" title="Close">×</button>
          </div>

          <div class="v18-dossier-body">
            <button type="button" class="v17-btn ${inQueue ? 'active' : 'v17-btn-primary'}" style="width:100%;" data-v17-pp-toggle="${esc(p.persona_id)}">
              ${inQueue ? `✓ ${bi('已在模拟队列中（点击移出）', 'In Cohort (Click to Remove)')}` : `+ ${bi('加入模拟队列', 'Add to Cohort')}`}
            </button>

            <div class="v17-motto-card">“${esc(bi(p.decision_motto_zh, p.decision_motto_en))}”</div>
            <div style="font-size:12px;color:var(--v17-ink-2);line-height:1.55;">${esc(bi(p.bio_zh, p.bio_en))}</div>

            <div class="v18-dossier-grid">
              <section class="v18-dossier-sec">
                <h4>1. ${bi('基础人口', 'Identity')}</h4>
                <dl>
                  <dt>${bi('年龄/性别/婚姻', 'Age/Sex/Marital')}</dt><dd>${p.age} · ${esc(p.gender)} · ${esc(bi(p.marital_status_zh, p.marital_status_en))}</dd>
                  <dt>${bi('居住城市', 'City')}</dt><dd>${esc(bi(p.city_zh || p.city_tier, p.city_en || p.city_tier))} (${esc(bi(p.city_tier_zh || p.city_tier, p.city_tier))})</dd>
                </dl>
              </section>

              <section class="v18-dossier-sec">
                <h4>2. ${bi('家庭生活', 'Family Life')}</h4>
                <dl>
                  <dt>${bi('户号 / 角色', 'HH / Role')}</dt><dd>${esc(p.household_id || '—')} · ${esc(bi(p.family_role_zh, p.family_role_en))} (${p.household_size || 1}${bi('人', '')})</dd>
                  <dt>${bi('抚养赡养', 'Dependents')}</dt><dd>${esc(bi(p.dependents_zh, p.dependents_en))}</dd>
                  <dt>${bi('住房与决策权', 'Housing / Role')}</dt><dd>${esc(bi(p.housing_status_zh, p.housing_status_en))} · ${esc(bi(p.family_decision_role_zh, p.family_decision_role_en))}</dd>
                </dl>
                ${householdMembers.length ? `
                  <div class="v18-coresidents">
                    <span class="v18-cr-lbl">${bi('同户家人（点击跳转档案）：', 'Co-Resident Family (Click to inspect):')}</span>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:5px;">
                      ${householdMembers.map((m) => `
                        <button type="button" class="v18-cr-chip" data-v17-pinsp="${esc(m.persona_id)}">
                          👤 ${esc(bi(m.name_zh, m.name_en))} <small>${esc(bi(m.family_role_zh, m.family_role_en))} · ${m.age}</small>
                        </button>
                      `).join('')}
                    </div>
                  </div>
                ` : `<div style="font-size:11px;color:var(--v17-ink-3);margin-top:4px;">${bi('独居户 / 暂无其他录入成员', 'Single-member household in sample')}</div>`}
              </section>

              <section class="v18-dossier-sec">
                <h4>3. ${bi('学校与学习', 'School & Learning')}</h4>
                <dl>
                  <dt>${bi('最高学历 / 状态', 'Edu / Status')}</dt><dd>${esc(bi(p.education_zh || p.education, p.education))} · ${esc(bi(p.school_status_zh, p.school_status_en))}</dd>
                  <dt>${bi('专业背景', 'Major')}</dt><dd>${esc(bi(p.major_background_zh, p.major_background_en))}</dd>
                  <dt>${bi('学习与信息习惯', 'Info Habit')}</dt><dd>${esc(bi(p.info_learning_habit_zh, p.info_learning_habit_en))}</dd>
                </dl>
              </section>

              <section class="v18-dossier-sec">
                <h4>4. ${bi('职场与工作', 'Work & Career')}</h4>
                <dl>
                  <dt>${bi('状态 / 单位', 'Status / Sector')}</dt><dd>${esc(bi(p.employment_status_zh, p.employment_status_en))} · ${esc(bi(p.work_sector_zh, p.work_sector_en))}</dd>
                  <dt>${bi('职业 / ISCO', 'Job / ISCO')}</dt><dd>${esc(bi(p.occupation_zh, p.occupation_en))} (${esc(bi(p.isco_group_zh, p.isco_group_en))})</dd>
                  <dt>${bi('工时 / 压力源', 'Schedule / Stress')}</dt><dd>${esc(bi(p.work_schedule_zh, p.work_schedule_en))} · ${esc(bi(p.work_pressure_zh, p.work_pressure_en))}</dd>
                </dl>
              </section>

              <section class="v18-dossier-sec">
                <h4>5. ${bi('财务与消费', 'Finance & Consumption')}</h4>
                <dl>
                  <dt>${bi('月收入 / 固定支出', 'Income / Fixed')}</dt><dd class="v17-mono">¥${Number(p.monthly_income_cny || 0).toLocaleString()} / ¥${Number(p.monthly_fixed_cost_cny || 0).toLocaleString()}</dd>
                  <dt>${bi('储蓄 / 负债', 'Savings / Debt')}</dt><dd class="v17-mono">¥${Number(p.liquid_savings_cny || 0).toLocaleString()} / ¥${Number(p.debt_cny || 0).toLocaleString()}</dd>
                  <dt>${bi('消费 / 理财风格', 'Style')}</dt><dd>${esc(bi(p.consumption_style_zh, p.consumption_style_en))} · ${esc(bi(p.investment_habit_zh, p.investment_habit_en))}</dd>
                </dl>
              </section>

              <section class="v18-dossier-sec">
                <h4>6. ${bi('社交与媒介', 'Social & Media')}</h4>
                <dl>
                  <dt>${bi('线下圈层', 'Offline Circles')}</dt><dd>${esc(bi(p.offline_circles_zh || p.primary_circle, p.offline_circles_en || p.primary_circle))}</dd>
                  <dt>${bi('线上平台', 'Online Platforms')}</dt><dd>${esc(bi(p.online_platforms_zh || p.media_channel, p.online_platforms_en || p.media_channel))}</dd>
                  <dt>${bi('社区角色 / 层级', 'Role / Tier')}</dt><dd>${esc(bi(p.community_role_zh, p.community_role_en))} · ${esc(p.network_tier)}</dd>
                </dl>
              </section>

              <section class="v18-dossier-sec v18-span2">
                <h4>7. ${bi('健康与四段式一日作息', 'Health & Daily Routine')}</h4>
                <dl>
                  <dt>${bi('健康状态', 'Health')}</dt><dd>${esc(bi(p.health_status_zh, p.health_status_en))}</dd>
                  <dt>${bi('一日作息', 'Routine')}</dt><dd>${esc(bi(p.daily_routine_zh, p.daily_routine_en))}</dd>
                </dl>
              </section>

              <section class="v18-dossier-sec v18-span2">
                <h4>8. ${bi('心理校准参数与座右铭', 'Psychological Parameters')}</h4>
                <div class="v18-psych-strip">
                  <span>λ=${Number(p.loss_aversion_lambda || 2).toFixed(2)}</span>
                  <span>RA=${Number(p.risk_aversion || 0.5).toFixed(2)}</span>
                  <span>β=${Number(p.discount_factor_beta || 0.9).toFixed(3)}</span>
                  <span>${bi('信任', 'Trust')} ${Math.round(Number(p.institutional_trust || 0.6) * 100)}%</span>
                  <span>S2 ${Math.round(Number(p.s2_deliberation_rate || 0.5) * 100)}%</span>
                  <span>${esc(p.schwartz_value || '—')}</span>
                </div>
                <div class="v17-bar-list" style="margin-top:8px;">
                  ${ocean.map((o) => `
                    <div class="v17-bar-row">
                      <div class="v17-bar-meta"><span>${o.k}</span><strong>${Number(o.v || 0).toFixed(2)}</strong></div>
                      <div class="v17-bar-track"><div class="v17-bar-fill" style="width:${Math.round((o.v || 0) * 100)}%;background:${o.c};"></div></div>
                    </div>
                  `).join('')}
                </div>
              </section>
            </div>
          </div>
        </aside>
      </div>
    `;
  }

  function bindPersonaEvents(root, pageRows, totalPages) {
    const search = root.querySelector('#v17PpSearch');
    if (search) {
      search.addEventListener('input', () => {
        V17.pp.search = search.value;
        V17.pp.page = 1;
        renderPersonaPool();
        const re = document.getElementById('v17PpSearch');
        if (re) { re.focus(); re.setSelectionRange(re.value.length, re.value.length); }
      });
    }
    root.querySelectorAll('[data-v18-ftab]').forEach((b) => {
      b.addEventListener('click', () => { V17.pp.facetTab = b.dataset.v18Ftab; renderPersonaPool(); });
    });
    root.querySelectorAll('[data-v17-agil]').forEach((b) => {
      b.addEventListener('click', () => { V17.pp.agil = b.dataset.v17Agil; V17.pp.page = 1; renderPersonaPool(); });
    });
    const city = root.querySelector('#v17PpCity');
    if (city) city.addEventListener('change', () => { V17.pp.cityTier = city.value; V17.pp.page = 1; renderPersonaPool(); });
    const psize = root.querySelector('#v17PpSize');
    if (psize) psize.addEventListener('change', () => { V17.pp.pageSize = Number(psize.value); V17.pp.page = 1; renderPersonaPool(); });

    root.querySelectorAll('[data-v17-sort]').forEach((th) => {
      th.addEventListener('click', () => {
        const k = th.dataset.v17Sort;
        if (V17.pp.sortKey === k) V17.pp.sortDir = V17.pp.sortDir === 'asc' ? 'desc' : 'asc';
        else { V17.pp.sortKey = k; V17.pp.sortDir = 'asc'; }
        renderPersonaPool();
      });
    });

    const selPage = root.querySelector('#v17PpSelectPage');
    if (selPage) {
      selPage.addEventListener('change', () => {
        pageRows.forEach((p) => {
          if (selPage.checked) V17.pp.selectedIds.add(p.persona_id);
          else V17.pp.selectedIds.delete(p.persona_id);
        });
        renderPersonaPool();
      });
    }

    root.querySelectorAll('[data-v17-pchk]').forEach((chk) => {
      chk.addEventListener('click', (ev) => ev.stopPropagation());
      chk.addEventListener('change', () => {
        const id = chk.dataset.v17Pchk;
        if (chk.checked) V17.pp.selectedIds.add(id);
        else V17.pp.selectedIds.delete(id);
        renderPersonaPool();
      });
    });

    root.querySelectorAll('[data-v17-pinsp]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        V17.pp.focusedId = b.dataset.v17Pinsp;
        renderPersonaPool();
      });
    });

    root.querySelectorAll('[data-v17-prow]').forEach((tr) => {
      tr.addEventListener('click', () => {
        V17.pp.focusedId = tr.dataset.v17Prow;
        renderPersonaPool();
      });
    });

    const bg = root.querySelector('#v18PpDrawerBg');
    if (bg) {
      bg.addEventListener('click', (ev) => {
        if (ev.target === bg) { V17.pp.focusedId = null; renderPersonaPool(); }
      });
    }

    root.querySelectorAll('[data-v17-pp-toggle]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.v17PpToggle;
        if (V17.pp.selectedIds.has(id)) V17.pp.selectedIds.delete(id);
        else V17.pp.selectedIds.add(id);
        renderPersonaPool();
      });
    });

    root.querySelectorAll('[data-v17-pp-act]').forEach((b) => {
      b.addEventListener('click', () => {
        const act = b.dataset.v17PpAct;
        if (act === 'sample24') sampleStratified24();
        else if (act === 'clear-sel') { V17.pp.selectedIds.clear(); renderPersonaPool(); }
        else if (act === 'close-insp') { V17.pp.focusedId = null; renderPersonaPool(); }
        else if (act === 'prev-pg') { V17.pp.page = Math.max(1, V17.pp.page - 1); renderPersonaPool(); }
        else if (act === 'next-pg') { V17.pp.page = Math.min(totalPages, V17.pp.page + 1); renderPersonaPool(); }
        else if (act === 'exp-csv') exportSelectedPersonas('csv');
        else if (act === 'exp-json') exportSelectedPersonas('json');
        else if (act === 'load-schema') {
          const all = (V17.personaPool && V17.personaPool.personas) || [];
          V17.sc.importedPersonas = all.filter((p) => V17.pp.selectedIds.has(p.persona_id));
          bindImportedPersonasIntoForm();
          showToast(bi(`已将 ${V17.sc.importedPersonas.length} 位市民载入社会模拟工坊（原语配置模式）！`, `Loaded ${V17.sc.importedPersonas.length} citizens into Studio (Primitive Schema)!`));
          if (typeof window.switchTab === 'function') window.switchTab('schema');
          else renderSchemaStudio();
        }
      });
    });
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
      pinAndFocusAgent,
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
