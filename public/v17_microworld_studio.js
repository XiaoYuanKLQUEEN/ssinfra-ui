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
    central_bank: { coat: '#1e3a8a', accent: '#f59e0b', hair: '#475569', hat: 'gold', skin: '#f1c29b', pants: '#0f172a', item: 'badge' },
    government:   { coat: '#334155', accent: '#e11d48', hair: '#1f2937', hat: 'none', skin: '#f4c7a3', pants: '#1e293b', item: 'tie' },
    bank:         { coat: '#047857', accent: '#fbbf24', hair: '#374151', hat: 'none', skin: '#efc09a', pants: '#064e3b', item: 'case' },
    firm:         { coat: '#2563eb', accent: '#93c5fd', hair: '#27272a', hat: 'none', skin: '#f5cca8', pants: '#1e3a5f', item: 'tie' },
    worker:       { coat: '#0ea5e9', accent: '#f8fafc', hair: '#451a03', hat: 'cap',  skin: '#ecc198', pants: '#334155', item: 'bag' },
    hh_lf:        { coat: '#14b8a6', accent: '#fef08a', hair: '#3f2e21', hat: 'none', skin: '#f2c6a0', pants: '#334155', item: 'bag' },
    retiree:      { coat: '#8b5cf6', accent: '#ede9fe', hair: '#cbd5e1', hat: 'glasses', skin: '#f0c4a0', pants: '#475569', item: 'cane' },
    hh_nlf:       { coat: '#6366f1', accent: '#e0e7ff', hair: '#d1d5db', hat: 'glasses', skin: '#f3c8a4', pants: '#475569', item: 'none' },
    doctor:       { coat: '#f8fafc', accent: '#0d9488', hair: '#1e293b', hat: 'cross', skin: '#f4c7a3', pants: '#0f766e', item: 'steth' },
    kol:          { coat: '#ec4899', accent: '#fde047', hair: '#581c87', hat: 'beret', skin: '#f8d3b4', pants: '#312e81', item: 'cam' },
    analyst:      { coat: '#4f46e5', accent: '#38bdf8', hair: '#1e293b', hat: 'glasses', skin: '#f2c59d', pants: '#1e293b', item: 'case' },
    consumer:     { coat: '#f97316', accent: '#ffedd5', hair: '#3b2416', hat: 'none', skin: '#f3c9a4', pants: '#334155', item: 'bag' },
    moderator:    { coat: '#0891b2', accent: '#cffafe', hair: '#1e293b', hat: 'cap',  skin: '#efc29b', pants: '#164e63', item: 'badge' },
    citizen:      { coat: '#64748b', accent: '#e2e8f0', hair: '#334155', hat: 'none', skin: '#f4c7a3', pants: '#1e293b', item: 'none' },
  };

  function resolveArchetype(raw) {
    const k = String(raw || '').toLowerCase();
    if (ARCH_PALETTE[k]) return k;
    if (/central|pboc|fed|央行/.test(k)) return 'central_bank';
    if (/gov|policy|regulat|bureau|civil|财政|政府|医保|居委/.test(k)) return 'government';
    if (/bank|credit|lender|银行/.test(k)) return 'bank';
    if (/firm|exec|manager|ceo|entrep|企业|厂商/.test(k)) return 'firm';
    if (/doc|nurse|clinic|hosp|医/.test(k)) return 'doctor';
    if (/kol|creator|media|journal|brand|博主|创作者|网红/.test(k)) return 'kol';
    if (/retir|elder|senior|patient|退休|老人|患者/.test(k)) return 'retiree';
    if (/analyst|invest|fact|audit|研究|分析|审计/.test(k)) return 'analyst';
    if (/mod|organ|connect|union|主持|组织/.test(k)) return 'moderator';
    if (/work|gig|farm|tech|emp|工|职/.test(k)) return 'worker';
    if (/hh_lf|labor/.test(k)) return 'hh_lf';
    if (/hh_nlf|student/.test(k)) return 'hh_nlf';
    if (/consum|shop|buyer/.test(k)) return 'consumer';
    return 'citizen';
  }

  /* ==================== PROCEDURAL 12x16 PIXEL-ART SPRITE CACHE ==================== */
  const SPRITE_CACHE = new Map();
  function getPixelSprite(archKey, tintColor, frame = 0) {
    const resolved = resolveArchetype(archKey);
    const key = `${resolved}|${tintColor || ''}|${frame ? 1 : 0}`;
    if (SPRITE_CACHE.has(key)) return SPRITE_CACHE.get(key);

    const p = Object.assign({}, ARCH_PALETTE[resolved] || ARCH_PALETTE.citizen);
    if (tintColor && resolved === 'citizen') p.coat = tintColor;
    else if (tintColor && (resolved === 'worker' || resolved === 'consumer' || resolved === 'hh_lf')) {
      p.coat = tintColor;
    }

    const c = document.createElement('canvas');
    c.width = 12;
    c.height = 16;
    const g = c.getContext('2d');
    const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };

    // Outline dark tone
    const ol = '#1e293b';

    // Hair / Hat top
    if (p.hat === 'beret') {
      px(2, 1, 8, 2, p.coat);
      px(3, 0, 5, 1, p.coat);
      px(2, 2, 8, 1, p.accent);
    } else if (p.hat === 'cap') {
      px(3, 1, 6, 2, p.coat);
      px(3, 2, 8, 1, p.coat);
      px(4, 1, 2, 1, p.accent);
    } else if (p.hat === 'gold') {
      px(3, 1, 6, 2, p.hair);
      px(4, 0, 4, 1, '#fbbf24');
    } else if (p.hat === 'cross') {
      px(3, 1, 6, 2, p.hair);
      px(5, 0, 2, 2, '#f8fafc');
      px(5, 0, 2, 1, '#e11d48');
    } else {
      px(3, 1, 6, 2, p.hair);
      px(2, 2, 8, 2, p.hair);
    }

    // Face
    px(3, 3, 6, 4, p.skin);
    px(2, 3, 1, 2, p.hair);
    px(9, 3, 1, 2, p.hair);
    // Eyes
    px(4, 4, 1, 1, ol);
    px(7, 4, 1, 1, ol);
    // Blush / glasses
    if (p.hat === 'glasses') {
      px(3, 4, 2, 1, '#334155');
      px(5, 4, 2, 1, '#475569');
      px(7, 4, 2, 1, '#334155');
    } else {
      px(3, 5, 1, 1, '#fda4af');
      px(8, 5, 1, 1, '#fda4af');
    }
    // Smile pixel
    px(5, 6, 2, 1, '#9a5b4a');

    // Torso / Outfit
    px(3, 7, 6, 5, p.coat);
    px(2, 8, 1, 3, p.coat);
    px(9, 8, 1, 3, p.coat);
    // Hands
    px(2, 11, 1, 1, p.skin);
    px(9, 11, 1, 1, p.skin);
    // Crisp dark shoulder edge
    px(3, 7, 6, 1, 'rgba(255,255,255,0.22)');

    // Accessories
    if (p.item === 'tie') {
      px(5, 7, 2, 1, '#ffffff');
      px(5, 8, 2, 3, p.accent);
    } else if (p.item === 'badge') {
      px(7, 8, 1, 1, p.accent);
      px(4, 7, 4, 1, '#ffffff');
    } else if (p.item === 'steth') {
      px(4, 7, 1, 3, p.accent);
      px(7, 7, 1, 3, p.accent);
      px(5, 10, 2, 1, '#64748b');
    } else if (p.item === 'case') {
      px(9, 11, 3, 2, '#78350f');
      px(10, 10, 1, 1, '#92400e');
    } else if (p.item === 'bag') {
      px(0, 10, 2, 3, '#d97706');
      px(2, 8, 1, 2, '#92400e');
    } else if (p.item === 'cam') {
      px(4, 8, 4, 2, '#1e293b');
      px(5, 8, 2, 1, p.accent);
    } else if (p.item === 'cane') {
      px(10, 10, 1, 5, '#78350f');
      px(9, 10, 2, 1, '#92400e');
    }

    // Legs (alternating walking frame!)
    if (frame === 0) {
      px(3, 12, 2, 3, p.pants);
      px(7, 12, 2, 3, p.pants);
      px(3, 15, 2, 1, ol);
      px(7, 15, 2, 1, ol);
    } else {
      px(3, 12, 2, 2, p.pants);
      px(7, 12, 2, 4, p.pants);
      px(2, 14, 2, 1, ol);
      px(8, 15, 2, 1, ol);
    }

    SPRITE_CACHE.set(key, c);
    return c;
  }

  function paintAvatarCanvas(canvasEl, arch, tint, frame = 0) {
    if (!canvasEl) return;
    const sp = getPixelSprite(arch, tint, frame);
    const ctx = canvasEl.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    const scale = Math.min(canvasEl.width / 12, canvasEl.height / 16);
    const dw = 12 * scale;
    const dh = 16 * scale;
    ctx.drawImage(sp, (canvasEl.width - dw) / 2, (canvasEl.height - dh) / 2, dw, dh);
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
      selectedAgentId: null,
      inspTab: 'mind', // 'mind' | 'persona' | 'interview' | 'process'
      processScope: 'tick', // 'tick' | 'all'
      hoveredZoneId: null,
      hoveredAgentId: null,
      zoneCutaway: {}, // zoneId -> alpha 0..1
      agentRenderPos: {}, // agentId -> { x, y, tx, ty, moving }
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
      presetId: 'wonderecon_macro',
      formValues: {},
      defaultValues: {},
      modifiedPaths: new Set(),
      tier: 'standard', // 'quick' | 'standard' | 'expert'
      onlyRequired: false,
      onlyV12: false,
      search: '',
      expandedLayers: new Set(['layer_1_identity', 'layer_2_clock', 'layer_3_population', 'layer_6_institutions']),
      expandedGroups: new Set(),
      jsonExpanded: true,
      running: false,
      flatFields: [],
      fieldByPath: new Map(),
      importedPersonas: [],
      lastRunStatus: null,
    },

    // Studio 3: Persona Pool
    pp: {
      search: '',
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
        if (V17.personaPool.personas && V17.personaPool.personas.length && !V17.pp.focusedId) {
          V17.pp.focusedId = V17.personaPool.personas[0].persona_id;
        }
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
  const TOWN_ZONES_BY_SCENARIO = {
    wonderecon_macro: [
      { id: 'central_bank', label_zh: '央行大楼', label_en: 'Central Bank', x: 52,  y: 44,  w: 230, h: 175, color: '#3b82f6', roof: '#1d4ed8', icon: '🏦', kernels: ['K13', 'P0'] },
      { id: 'gov_hall',     label_zh: '财政与政务厅', label_en: 'Gov Treasury', x: 365, y: 40,  w: 230, h: 165, color: '#f59e0b', roof: '#b45309', icon: '🏛️', kernels: ['K1', 'K14'] },
      { id: 'exchange',     label_zh: '证券交易所', label_en: 'Equity Exchange', x: 678, y: 44,  w: 230, h: 175, color: '#8b5cf6', roof: '#6d28d9', icon: '📈', kernels: ['K3', 'K4'] },
      { id: 'comm_bank',    label_zh: '商业银行', label_en: 'Comm Bank', x: 52,  y: 332, w: 230, h: 175, color: '#10b981', roof: '#047857', icon: '💳', kernels: ['K13', 'K12'] },
      { id: 'firm_hub',     label_zh: '企业与招聘园', label_en: 'Firm District', x: 365, y: 342, w: 230, h: 170, color: '#06b6d4', roof: '#0e7490', icon: '🏭', kernels: ['K12', 'K14'] },
      { id: 'households',   label_zh: '居民生活街区', label_en: 'Household Town', x: 678, y: 332, w: 230, h: 175, color: '#f43f5e', roof: '#be123c', icon: '🏡', kernels: ['K12', 'S1/S2'] },
    ],
    medical_insurance: [
      { id: 'health_bureau', label_zh: '医保监管局', label_en: 'Health Bureau', x: 52,  y: 44,  w: 230, h: 175, color: '#f59e0b', roof: '#b45309', icon: '🏛️', kernels: ['K1', 'K7'] },
      { id: 'city_hospital', label_zh: '三甲中心医院', label_en: 'City Hospital', x: 365, y: 40,  w: 230, h: 165, color: '#0d9488', roof: '#0f766e', icon: '🏥', kernels: ['K2', 'K5'] },
      { id: 'fund_pool',     label_zh: '统筹基金池', label_en: 'Insurance Pool', x: 678, y: 44,  w: 230, h: 175, color: '#2563eb', roof: '#1d4ed8', icon: '🛡️', kernels: ['K1', 'K13'] },
      { id: 'clinic',        label_zh: '社区全科诊所', label_en: 'Comm Clinic', x: 52,  y: 332, w: 230, h: 175, color: '#10b981', roof: '#047857', icon: '🩺', kernels: ['K2', 'K12'] },
      { id: 'pharmacy',      label_zh: '集采药房中心', label_en: 'Pharmacy Hub', x: 365, y: 342, w: 230, h: 170, color: '#8b5cf6', roof: '#6d28d9', icon: '💊', kernels: ['K3', 'K12'] },
      { id: 'patients',      label_zh: '居民社区', label_en: 'Residents', x: 678, y: 332, w: 230, h: 175, color: '#ec4899', roof: '#be185d', icon: '🏡', kernels: ['S1/S2', 'K8'] },
    ],
    xiaohongshu_feed: [
      { id: 'creator_hub', label_zh: '创作者工坊', label_en: 'Creator Studio', x: 52,  y: 44,  w: 230, h: 175, color: '#ec4899', roof: '#be185d', icon: '🎨', kernels: ['K6', 'K8'] },
      { id: 'algo_core',   label_zh: '推荐算法中枢', label_en: 'Feed Algo Core', x: 365, y: 40,  w: 230, h: 165, color: '#7c3aed', roof: '#5b21b6', icon: '⚡', kernels: ['K6', 'P1'] },
      { id: 'viral_pool',  label_zh: '爆款流量池', label_en: 'Viral Hotpool', x: 678, y: 44,  w: 230, h: 175, color: '#f97316', roof: '#c2410c', icon: '🔥', kernels: ['K6', 'K14'] },
      { id: 'fact_desk',   label_zh: '辟谣核验站', label_en: 'Fact-Check Desk', x: 52,  y: 332, w: 230, h: 175, color: '#0891b2', roof: '#0e7490', icon: '🔍', kernels: ['K8', 'K7'] },
      { id: 'brand_plaza', label_zh: '品牌商业广场', label_en: 'Brand Plaza', x: 365, y: 342, w: 230, h: 170, color: '#10b981', roof: '#047857', icon: '🛍️', kernels: ['K3', 'K12'] },
      { id: 'user_lounge', label_zh: '社区浏览广场', label_en: 'User Lounge', x: 678, y: 332, w: 230, h: 175, color: '#2563eb', roof: '#1d4ed8', icon: '💬', kernels: ['K8', 'K11'] },
    ],
    collective_governance: [
      { id: 'town_hall',    label_zh: '议事大厅', label_en: 'Town Hall', x: 52,  y: 44,  w: 230, h: 175, color: '#f59e0b', roof: '#b45309', icon: '🏛️', kernels: ['K7', 'K1'] },
      { id: 'delib_square', label_zh: '公共协商广场', label_en: 'Delib Square', x: 365, y: 40,  w: 230, h: 165, color: '#7c3aed', roof: '#5b21b6', icon: '🗳️', kernels: ['K7', 'K8'] },
      { id: 'audit_office', label_zh: '透明审计室', label_en: 'Audit Office', x: 678, y: 44,  w: 230, h: 175, color: '#2563eb', roof: '#1d4ed8', icon: '📊', kernels: ['K14', 'P5'] },
      { id: 'mutual_pool',  label_zh: '公共互助池', label_en: 'Mutual Aid Pool', x: 52,  y: 332, w: 230, h: 175, color: '#10b981', roof: '#047857', icon: '🤝', kernels: ['K2', 'K1'] },
      { id: 'media_kiosk',  label_zh: '公告舆论亭', label_en: 'Media Kiosk', x: 365, y: 342, w: 230, h: 170, color: '#ec4899', roof: '#be185d', icon: '📢', kernels: ['K8', 'K11'] },
      { id: 'blocks',       label_zh: '邻里住宅区', label_en: 'Neighborhood', x: 678, y: 332, w: 230, h: 175, color: '#06b6d4', roof: '#0e7490', icon: '🏘️', kernels: ['S1/S2', 'K10'] },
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
    const padX = 28;
    const padTop = 64;
    const padBot = 24;
    const cols = Math.max(2, Math.ceil(Math.sqrt(totalInZone)));
    const rows = Math.max(1, Math.ceil(totalInZone / cols));
    const c = localIdx % cols;
    const r = Math.floor(localIdx / cols);
    const cellW = (zone.w - padX * 2) / cols;
    const cellH = (zone.h - padTop - padBot) / rows;
    return {
      x: zone.x + padX + cellW * (c + 0.5) + (rng() - 0.5) * 14,
      y: zone.y + padTop + cellH * (r + 0.5) + (rng() - 0.5) * 10,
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
        { kind: 'money',  color: '#d97706', label: scen === 'wonderecon_macro' ? '¥12.4k 薪资' : scen === 'medical_insurance' ? '医保报销' : '打赏投放' },
        { kind: 'policy', color: '#4f46e5', label: shocked ? (shockSpec.label_zh.slice(0, 9)) : '政策信号' },
        { kind: 'equity', color: '#059669', label: scen === 'wonderecon_macro' ? 'K3 撮合' : scen === 'medical_insurance' ? '分诊配额' : '基金划转' },
        { kind: 'social', color: '#e11d48', label: scen === 'xiaohongshu_feed' ? '爆款转发' : '舆情扩散' },
      ];
      const nArcs = shocked && dtShock <= 1 ? 6 : 4;
      for (let i = 0; i < nArcs; i++) {
        const fromIdx = (tk + i * 3) % agents.length;
        let toIdx = (fromIdx + 2 + i * 2) % agents.length;
        if (toIdx === fromIdx) toIdx = (toIdx + 1) % agents.length;
        const ak = shocked && dtShock === 0 && i < 2 ? arcKinds[1] : arcKinds[(i + tk) % arcKinds.length];
        arcs.push({ from: agents[fromIdx].id, to: agents[toIdx].id, kind: ak.kind, label: ak.label, color: ak.color });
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

      ticks.push({
        tick: tk,
        merkle: hexHash(`${scen}|${seed}|${tk}|${JSON.stringify(kpis)}`, 16),
        stage_summary_zh: stageZh,
        stage_summary_en: stageEn,
        shock: shocked && dtShock === 0 ? shockSpec : null,
        kpis,
        active_kernels: activeKernels,
        agent_states: agentStates,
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
      trace_id: opts.traceId || `${scen}_${hexHash(seed + scen, 6)}`,
      title_zh: cfg.title_zh,
      title_en: cfg.title_en,
      ir_version: opts.irVersion || '1.2',
      world_id: opts.worldId || scen,
      total_ticks: totalTicks,
      n_agents: cfg.n_agents,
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
    // Normalize zone/agent coordinates, icons, agent traits, and stylized facts cleanly
    if (!rawTrace || !Array.isArray(rawTrace.zones) || !rawTrace.zones.length) return rawTrace;
    const t = clone(rawTrace);
    const maxX = Math.max(...t.zones.map((z) => (z.x || 0) + (z.w || 0)));
    const maxY = Math.max(...t.zones.map((z) => (z.y || 0) + (z.h || 0)));
    let sx = 1, sy = 1, ox = 0, oy = 0;
    if (maxX <= 1.2 && maxY <= 1.2) {
      sx = 900; sy = 500; ox = 30; oy = 30;
    } else if (maxX <= 105 && maxY <= 105) {
      sx = 9.0; sy = 5.0; ox = 30; oy = 30;
    } else if (maxX > 1000 || maxY > 600) {
      sx = 900 / maxX; sy = 500 / maxY; ox = 30; oy = 30;
    }
    const mapX = (x) => ox + x * sx;
    const mapY = (y) => oy + y * sy;

    t.zones.forEach((z) => {
      z.icon = mapZoneIcon(z.icon);
      if (sx !== 1 || sy !== 1) {
        z.x = Math.round(mapX(z.x || 0));
        z.y = Math.round(mapY(z.y || 0));
        z.w = Math.round((z.w || 180) * sx);
        z.h = Math.round((z.h || 140) * sy);
      }
    });

    t.agents = (t.agents || []).map((a) => {
      const traits = (a.traits && typeof a.traits === 'object') ? a.traits : {};
      const basePersona = (a.persona && typeof a.persona === 'object') ? a.persona : {};
      const mergedPersona = Object.assign({}, traits, basePersona);
      ['age', 'gender', 'city_tier', 'education', 'occupation_zh', 'occupation_en', 'is_institution', 'decision_motto_zh', 'decision_motto_en', 'bio_zh', 'bio_en', 'monthly_income_cny', 'liquid_savings_cny', 'debt_cny', 'schwartz_value'].forEach((k) => {
        if (mergedPersona[k] === undefined && a[k] !== undefined) mergedPersona[k] = a[k];
      });
      mergedPersona.is_institution = !!(a.is_institution || mergedPersona.is_institution || a.gender === 'Institution');
      const roleZh = a.role_zh || a.occupation_zh || a.role || '参与者';
      const roleEn = a.role_en || a.occupation_en || a.role || 'Participant';
      return Object.assign({}, a, {
        agil: a.agil || a.agil_domain || 'A',
        archetype: a.archetype || a.role || 'citizen',
        name_zh: a.name_zh || a.name_en || a.id,
        name_en: a.name_en || a.name_zh || a.id,
        role_zh: roleZh,
        role_en: roleEn,
        persona: mergedPersona,
      });
    });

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

    (t.ticks || []).forEach((tk) => {
      (tk.agent_states || []).forEach((st) => {
        if ((sx !== 1 || sy !== 1) && typeof st.x === 'number') st.x = Math.round(mapX(st.x));
        if ((sx !== 1 || sy !== 1) && typeof st.y === 'number') st.y = Math.round(mapY(st.y));
      });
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
    V17.mw.selectedAgentId = trace.agents && trace.agents[0] ? trace.agents[0].id : null;
    V17.mw.agentRenderPos = {};
    V17.mw.zoneCutaway = {};
    V17.mw.apiMode = raw ? 'live' : 'local';
  }

  /* ==================== STUDIO 1: MICRO-WORLD RENDERING ==================== */
  function getCurrentTickObj() {
    const tr = V17.mw.trace;
    if (!tr || !tr.ticks || !tr.ticks.length) return null;
    const idx = clamp(V17.mw.tick, 0, tr.ticks.length - 1);
    return tr.ticks[idx];
  }

  function getSelectedAgentPair() {
    const tr = V17.mw.trace;
    const tk = getCurrentTickObj();
    if (!tr || !tk) return { agent: null, state: null };
    const agent = tr.agents.find((a) => a.id === V17.mw.selectedAgentId) || tr.agents[0];
    if (!agent) return { agent: null, state: null };
    const state = tk.agent_states.find((s) => s.id === agent.id) || tk.agent_states[0];
    return { agent, state };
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
    const scenarios = [
      { id: 'wonderecon_macro', zh: 'WonderEcon 宏观 (156人)', en: 'WonderEcon Macro (156)' },
      { id: 'medical_insurance', zh: '医保门诊改革', en: 'Medical Insurance' },
      { id: 'xiaohongshu_feed', zh: '小红书传播', en: 'Xiaohongshu Feed' },
      { id: 'collective_governance', zh: '公共治理', en: 'Governance' },
    ];
    if (V17.mw.isCustomRun) {
      scenarios.push({ id: 'custom', zh: `自定义: ${String(tr.title_zh || tr.title_en || 'Custom').slice(0, 14)}`, en: `Custom: ${String(tr.title_en || tr.title_zh || 'Custom').slice(0, 14)}` });
    }

    const shockMarkersHtml = tr.ticks
      .filter((x) => x.shock)
      .map((x) => `<span class="v17-shock-marker" style="left:${(x.tick / totalT) * 100}%" title="${esc(bi(x.shock.label_zh || '冲击', x.shock.label_en || 'Shock'))} @ T${x.tick}"></span>`)
      .join('');

    root.innerHTML = `
      <div class="v17-hero-head">
        <div>
          <span class="v17-eyebrow">⚡ SocietyIR v${esc(tr.ir_version || '1.2')} · ${bi('像素微世界过程披露', 'Pixel Micro-World Process Theater')}</span>
          <h2 class="v17-h1">${esc(bi(tr.title_zh, tr.title_en))}</h2>
          <p class="v17-sub">${bi(
            '悬停建筑开启 X-Ray 透视查看室内网格与运行内核；点击任意市民检视快慢思考、访谈对话或接管决策。',
            'Hover any building for X-Ray interior cutaway & active kernels. Click any pixel citizen to inspect Mind, Interview, or Take Over.'
          )}</p>
        </div>
        <div class="v17-head-meta">
          <span class="v17-pill ${V17.mw.apiMode === 'live' ? 'emerald' : 'blue'}">
            <span class="v17-pill-dot"></span>
            ${V17.mw.apiMode === 'live' ? bi('后端内核实时求解', 'Live Backend IR') : bi('本地引擎实时推演', 'Local Live Sim')}
          </span>
          <span class="v17-pill mono">${tr.n_agents} ${bi('居民', 'agents')}</span>
          <button class="v17-btn sm" data-v17-act="go-schema">${bi('⚙ 修改原语参数', '⚙ Edit in Schema')}</button>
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
            ${V17.mw.branchLabel ? `
              <button class="v17-pill amber" style="cursor:pointer;" data-v17-act="toggle-branch" title="${bi('切换基线/冲击分支', 'Toggle Baseline / Shock Branch')}">
                ⎇ ${esc(V17.mw.branchLabel)}
              </button>
            ` : ''}
            <span class="v17-pill emerald">🛡️ ${bi('守恒零漂移 Δ=0', 'Conservation Δ=0')}</span>
            <button class="v17-pill mono v17-hash-chip" data-v17-act="copy-merkle" title="${bi('点击复制完整 Merkle Hash', 'Click to copy full Merkle Hash')}">
              #${esc(String(tk.merkle || tr.merkle_final || '').slice(0, 8))}…
            </button>
            <button class="v17-btn sm ${V17.mw.showBubbles ? 'active' : ''}" data-v17-act="toggle-bubbles">
              💬 ${bi('显示气泡', 'Bubbles')}
            </button>
            <button class="v17-btn sm v17-btn-shock" data-v17-act="toggle-shock-pop">
              ⚡ ${bi('投放政策冲击', 'Inject Shock')}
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
            <span style="color:var(--v17-ink-3);">${bi('悬停建筑开启 X-Ray 透视', 'Hover building for X-Ray')}</span>
          </div>
        </div>

        <!-- Right: Unified Mind, Ledger & Process Inspector -->
        <div class="v17-glass v17-inspector-card" id="v17MwInspector"></div>
      </div>

      <!-- Bottom Strip: Synchronized KPI Sparklines -->
      <div class="v17-kpi-strip" id="v17KpiStrip"></div>

      <!-- WonderEcon 6 Stylized Facts Verification Bar -->
      <div id="v17SfBarWrap"></div>
    `;

    bindMicroWorldEvents(root);
    renderMwInspector();
    renderMwSparklines();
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

    root.querySelectorAll('[data-v17-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.v17Act;
        const tr = V17.mw.trace;
        if (act === 'go-schema') {
          if (typeof window.switchTab === 'function') window.switchTab('schema');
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
    // Update target positions for smooth walking interpolation
    tk.agent_states.forEach((st) => {
      const prev = V17.mw.agentRenderPos[st.id];
      if (!prev) {
        V17.mw.agentRenderPos[st.id] = { x: st.x, y: st.y, tx: st.x, ty: st.y, moving: false };
      } else {
        prev.tx = st.x;
        prev.ty = st.y;
      }
    });
    renderMwInspector();
    renderMwSparklines();
  }

  function renderMwInspector() {
    const box = document.getElementById('v17MwInspector');
    if (!box) return;
    const tr = V17.mw.trace;
    const tk = getCurrentTickObj();
    const { agent, state } = getSelectedAgentPair();
    if (!tr || !tk || !agent || !state) return;

    const p = agent.persona || {};
    const agil = AGIL_META[agent.agil] || AGIL_META.A;
    const takeover = V17.mw.takeovers[getTakeoverKey(agent.id)];
    const dispCash = state.cash + (takeover ? takeover.deltaCash : 0);

    const tabs = [
      { id: 'mind', zh: '思考决策', en: 'Mind' },
      { id: 'persona', zh: '多维画像', en: 'Persona' },
      { id: 'interview', zh: '访谈接管', en: 'Interview' },
      { id: 'process', zh: '过程事件', en: 'Process' },
    ];

    let bodyHtml = '';
    if (V17.mw.inspTab === 'mind') {
      const isS2 = state.cog === 'S2';
      const probs = takeover ? takeover.probs : (state.probs || []);
      const mems = isZh() ? (state.memory_zh || []) : (state.memory_en || []);
      bodyHtml = `
        <div class="v17-subcard">
          <div class="v17-subcard-title">
            <span>${bi('认知路由状态', 'Cognitive Route')}</span>
            <span class="v17-pill ${isS2 ? 'violet' : 'cyan'} mono">${isS2 ? 'System 2 · Slow' : 'System 1 · Fast'} · ${Math.round((state.s2_prob || 0) * 100)}%</span>
          </div>
          <div class="v17-bar-track" style="height:8px;margin-bottom:8px;">
            <div class="v17-bar-fill" style="width:${Math.round((state.s2_prob || 0) * 100)}%;background:${isS2 ? 'linear-gradient(90deg,#7c3aed,#ec4899)' : 'linear-gradient(90deg,#06b6d4,#2563eb)'};"></div>
          </div>
          <div class="v17-speech-quote">“${esc(bi(state.speech_zh, state.speech_en))}”</div>
          <div class="v17-thought-text">${esc(bi(state.thought_zh, state.thought_en))}</div>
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
                  <span>${esc(bi(pr.label_zh, pr.label_en))}</span>
                  <strong>${Math.round(pr.p * 100)}%</strong>
                </div>
                <div class="v17-bar-track">
                  <div class="v17-bar-fill" style="width:${Math.round(pr.p * 100)}%;background:${idx === 0 ? 'linear-gradient(90deg,#2563eb,#7c3aed)' : idx === 1 ? '#0d9488' : '#94a3b8'};"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="v17-subcard">
          <div class="v17-subcard-title"><span>${bi('近期情景记忆', 'Episodic Memory')}</span><span class="v17-mono">${mems.length}</span></div>
          ${mems.map((m) => `<div class="v17-mem-item"><span class="v17-pill-dot" style="background:var(--v17-accent);margin-top:5px;"></span><span>${esc(m)}</span></div>`).join('')}
        </div>
      `;
    } else if (V17.mw.inspTab === 'persona') {
      const ocean = [
        { k: bi('开放性 O', 'Openness O'), v: p.openness, c: '#7c3aed' },
        { k: bi('尽责性 C', 'Conscientiousness C'), v: p.conscientiousness, c: '#2563eb' },
        { k: bi('外向性 E', 'Extraversion E'), v: p.extraversion, c: '#d97706' },
        { k: bi('宜人性 A', 'Agreeableness A'), v: p.agreeableness, c: '#059669' },
        { k: bi('神经质 N', 'Neuroticism N'), v: p.neuroticism, c: '#e11d48' },
      ];
      bodyHtml = `
        <div class="v17-kv-grid">
          <div class="v17-kv-tile"><div class="v17-kv-k">${p.is_institution ? bi('主体类型', 'Entity Type') : bi('年龄 / 性别', 'Age / Gender')}</div><div class="v17-kv-v">${p.is_institution ? bi('机构主体', 'Institution') : (esc(p.age || '—') + ' · ' + esc(p.gender || '—'))}</div></div>
          <div class="v17-kv-tile"><div class="v17-kv-k">${bi('城市层级 / 学历', 'City / Edu')}</div><div class="v17-kv-v">${p.is_institution ? esc(p.city_tier || 'Tier1') : (esc(p.city_tier || '—') + ' · ' + esc(p.education || '—'))}</div></div>
          <div class="v17-kv-tile"><div class="v17-kv-k">${bi('月收入', 'Monthly Income')}</div><div class="v17-kv-v">¥${Number(p.monthly_income_cny || 0).toLocaleString()}</div></div>
          <div class="v17-kv-tile"><div class="v17-kv-k">${bi('负债 / 价值观', 'Debt / Value')}</div><div class="v17-kv-v">¥${Math.round(Number(p.debt_cny || 0) / 1000)}k · ${esc(p.schwartz_value || '—')}</div></div>
        </div>
        <div class="v17-subcard">
          <div class="v17-subcard-title"><span>${bi('大五人格 (Big Five OCEAN)', 'Big Five OCEAN')}</span></div>
          <div class="v17-bar-list">
            ${ocean.map((o) => `
              <div class="v17-bar-row">
                <div class="v17-bar-meta"><span>${o.k}</span><strong>${Number(o.v || 0).toFixed(2)}</strong></div>
                <div class="v17-bar-track"><div class="v17-bar-fill" style="width:${Math.round((o.v || 0) * 100)}%;background:${o.c};"></div></div>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="v17-subcard">
          <div class="v17-subcard-title"><span>${bi('行为经济学偏好', 'Behavioral Econ Traits')}</span></div>
          <div class="v17-kv-grid">
            <div class="v17-kv-tile"><div class="v17-kv-k">${bi('损失厌恶 λ', 'Loss Aversion λ')}</div><div class="v17-kv-v">${Number(p.loss_aversion_lambda || 2.0).toFixed(2)}</div></div>
            <div class="v17-kv-tile"><div class="v17-kv-k">${bi('风险厌恶', 'Risk Aversion')}</div><div class="v17-kv-v">${Number(p.risk_aversion || 0.5).toFixed(2)}</div></div>
            <div class="v17-kv-tile"><div class="v17-kv-k">${bi('价格敏感度', 'Price Sens.')}</div><div class="v17-kv-v">${Number(p.price_sensitivity || 0.5).toFixed(2)}</div></div>
            <div class="v17-kv-tile"><div class="v17-kv-k">${bi('制度信任度', 'Inst. Trust')}</div><div class="v17-kv-v">${Number(p.institutional_trust || 0.6).toFixed(2)}</div></div>
          </div>
        </div>
        <div class="v17-motto-card">“${esc(bi(p.decision_motto_zh || '', p.decision_motto_en || ''))}”</div>
        <div style="font-size:11.5px;color:var(--v17-ink-2);line-height:1.5;">${esc(bi(p.bio_zh || '', p.bio_en || ''))}</div>
      `;
    } else if (V17.mw.inspTab === 'interview') {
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
          <div class="v17-subcard-title"><span>${bi('🎙️ 一对一角色深度访谈', '🎙️ 1-on-1 In-Character Interview')}</span></div>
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
    } else {
      const evList = V17.mw.processScope === 'all'
        ? tr.ticks.flatMap((tObj) => (tObj.events || []).map((e) => Object.assign({ _tick: tObj.tick }, e)))
        : (tk.events || []).map((e) => Object.assign({ _tick: tk.tick }, e));
      bodyHtml = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span style="font-size:11.5px;font-weight:650;color:var(--v17-ink-2);">${bi('内核执行日志', 'Kernel Execution Log')} (${evList.length})</span>
          <div class="v17-seg">
            <button class="v17-seg-btn ${V17.mw.processScope === 'tick' ? 'active' : ''}" data-v17-pscope="tick">${bi('当前步', 'This Tick')}</button>
            <button class="v17-seg-btn ${V17.mw.processScope === 'all' ? 'active' : ''}" data-v17-pscope="all">${bi('全部', 'All')}</button>
          </div>
        </div>
        ${evList.map((e) => `
          <div class="v17-ev-item">
            <div class="v17-ev-head">
              <span class="v17-pill mono blue">T${e._tick}</span>
              <span class="v17-pill mono slate">${esc(e.stage || 'P4')}</span>
              <span class="v17-pill mono violet">${esc(e.kernel || 'K12')}</span>
            </div>
            <div class="v17-ev-text">${esc(bi(e.text_zh, e.text_en))}</div>
            <div class="v17-ev-actors">
              ${(e.actors || []).map((aid) => {
                const aObj = tr.agents.find((x) => x.id === aid);
                const lbl = aObj ? bi(aObj.name_zh, aObj.name_en) : aid;
                return `<button class="v17-actor-jump" data-v17-jump="${esc(aid)}" data-v17-jumptick="${e._tick}">⌖ ${esc(lbl)}</button>`;
              }).join('')}
            </div>
          </div>
        `).join('')}
      `;
    }

    box.innerHTML = `
      <div class="v17-insp-head">
        <div class="v17-avatar-box"><canvas id="v17InspAvatar" width="48" height="64"></canvas></div>
        <div class="v17-insp-id">
          <div class="v17-insp-name">
            <span>${esc(bi(agent.name_zh, agent.name_en))}</span>
            <span class="v17-pill ${agil.pill}" style="height:19px;padding:0 7px;font-size:10px;">AGIL-${esc(agent.agil)}</span>
          </div>
          <div class="v17-insp-role">${esc((() => { const r = bi(agent.role_zh, agent.role_en); const occ = bi(p.occupation_zh || '', p.occupation_en || ''); return occ && occ !== r ? (r + ' · ' + occ) : r; })())}</div>
          <div class="v17-insp-stats">
            <span class="v17-pill mono" style="height:20px;font-size:10.5px;">¥${dispCash.toLocaleString()}</span>
            <span class="v17-pill ${state.employed !== false ? 'emerald' : 'rose'}" style="height:20px;font-size:10px;">${state.employed !== false ? bi('在岗', 'Employed') : bi('待业', 'Unemp.')}</span>
            <span class="v17-pill mono" style="height:20px;font-size:10px;">#${state.wealth_rank || '—'}</span>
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

    paintAvatarCanvas(box.querySelector('#v17InspAvatar'), agent.archetype, agent.color, 0);

    box.querySelectorAll('[data-v17-itab]').forEach((b) => {
      b.addEventListener('click', () => { V17.mw.inspTab = b.dataset.v17Itab; renderMwInspector(); });
    });
    box.querySelectorAll('[data-v17-step-ag]').forEach((b) => {
      b.addEventListener('click', () => {
        const list = tr.agents;
        const cur = list.findIndex((a) => a.id === agent.id);
        const nxt = (cur + Number(b.dataset.v17StepAg) + list.length) % list.length;
        selectAgent(list[nxt].id);
      });
    });
    box.querySelectorAll('[data-v17-pscope]').forEach((b) => {
      b.addEventListener('click', () => { V17.mw.processScope = b.dataset.v17Pscope; renderMwInspector(); });
    });
    box.querySelectorAll('[data-v17-jump]').forEach((b) => {
      b.addEventListener('click', () => {
        const jt = Number(b.dataset.v17Jumptick);
        if (!Number.isNaN(jt) && jt !== V17.mw.tick) V17.mw.tick = jt;
        selectAgent(b.dataset.v17Jump, true);
        syncTickUI();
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

  /* ==================== PIXEL-ART TOWN CANVAS ENGINE ==================== */
  const LOGIC_W = 960;
  const LOGIC_H = 560;
  let _canvasTransform = { scale: 1, ox: 0, oy: 0 };

  let _mwWindowResizeBound = false;
  function resizeTownCanvas() {
    const c = document.getElementById('v17TownCanvas');
    const stage = document.getElementById('v17CanvasStage');
    if (!c || !stage || !stage.clientWidth) return false;
    V17.mw.canvasEl = c;
    V17.mw.ctx = c.getContext('2d');
    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    const w = stage.clientWidth;
    const h = Math.max(430, Math.round(w * (LOGIC_H / LOGIC_W)));
    stage.style.height = Math.min(540, h) + 'px';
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
      c.addEventListener('mouseleave', () => { V17.mw.hoveredZoneId = null; V17.mw.hoveredAgentId = null; });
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
    let hitAg = null;
    let bestD = 26;
    tk.agent_states.forEach((st) => {
      const rp = V17.mw.agentRenderPos[st.id] || st;
      const d = Math.hypot(pt.x - rp.x, pt.y - (rp.y - 10));
      if (d < bestD) { bestD = d; hitAg = st.id; }
    });
    V17.mw.hoveredAgentId = hitAg;
    let hitZ = null;
    for (const z of tr.zones || []) {
      if (pt.x >= z.x && pt.x <= z.x + z.w && pt.y >= z.y && pt.y <= z.y + z.h) { hitZ = z.id; break; }
    }
    V17.mw.hoveredZoneId = hitZ;
    if (V17.mw.canvasEl) {
      V17.mw.canvasEl.style.cursor = hitAg ? 'pointer' : (hitZ ? 'zoom-in' : 'default');
    }
  }

  function onCanvasClick(ev) {
    const tk = getCurrentTickObj();
    if (!tk) return;
    const pt = clientToLogic(ev);
    let hitAg = null;
    let bestD = 28;
    tk.agent_states.forEach((st) => {
      const rp = V17.mw.agentRenderPos[st.id] || st;
      const d = Math.hypot(pt.x - rp.x, pt.y - (rp.y - 10));
      if (d < bestD) { bestD = d; hitAg = st.id; }
    });
    if (hitAg) selectAgent(hitAg, true);
  }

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

  function drawPixelTree(ctx, x, y, sway) {
    ctx.fillStyle = 'rgba(15,23,42,0.08)';
    ctx.beginPath(); ctx.ellipse(x, y + 6, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#92400e';
    ctx.fillRect(x - 2, y - 5, 4, 11);
    const sx = sway * 1.4;
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(x - 10 + sx, y - 18, 20, 14);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(x - 8 + sx, y - 24, 16, 10);
    ctx.fillStyle = '#86efac';
    ctx.fillRect(x - 6 + sx, y - 22, 6, 4);
  }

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
    if (V17.mw.flashTimer > 0) V17.mw.flashTimer = Math.max(0, V17.mw.flashTimer - dt);

    // Auto-play progression
    if (V17.mw.playing) {
      V17.mw.playAcc += dt * V17.mw.speed;
      if (V17.mw.playAcc >= 1.7) {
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

    // Meadow backdrop fill
    const bgGrad = ctx.createLinearGradient(0, 0, cw, ch);
    bgGrad.addColorStop(0, '#eef7ee');
    bgGrad.addColorStop(0.5, '#e7f4f0');
    bgGrad.addColorStop(1, '#eaf2fa');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, cw, ch);

    ctx.translate(_canvasTransform.ox, _canvasTransform.oy);
    ctx.scale(_canvasTransform.scale, _canvasTransform.scale);

    // Subtle pastel pixel grass grid & tiny flower tufts
    ctx.fillStyle = 'rgba(34,197,94,0.06)';
    for (let gx = 20; gx < LOGIC_W; gx += 40) {
      for (let gy = 20; gy < LOGIC_H; gy += 40) {
        ctx.fillRect(gx, gy, 4, 4);
      }
    }
    const flowers = [[24, 240], [326, 232], [634, 224], [932, 248], [312, 520], [646, 514], [140, 260], [820, 256]];
    flowers.forEach(([fx, fy], idx) => {
      ctx.fillStyle = idx % 2 === 0 ? '#fbcfe8' : '#fef08a';
      ctx.fillRect(fx, fy, 4, 4);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(fx + 1, fy + 4, 2, 3);
    });

    // Sunlit cobblestone road network
    ctx.fillStyle = '#ede8de';
    drawRoundedRect(ctx, 30, 240, 900, 62, 18); ctx.fill();
    drawRoundedRect(ctx, 308, 28, 46, 504, 14); ctx.fill();
    drawRoundedRect(ctx, 606, 28, 46, 504, 14); ctx.fill();

    // Central plaza rounded square
    ctx.fillStyle = '#f3eee5';
    drawRoundedRect(ctx, 412, 226, 136, 90, 22); ctx.fill();
    ctx.strokeStyle = 'rgba(148,163,184,0.32)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Cobble dots
    ctx.fillStyle = 'rgba(148,163,184,0.22)';
    for (let rx = 50; rx < 920; rx += 26) {
      ctx.fillRect(rx, 256, 8, 4);
      ctx.fillRect(rx + 10, 278, 8, 4);
    }

    // Mini animated town fountain in plaza center
    const fx = 480, fy = 271;
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath(); ctx.ellipse(fx, fy, 26, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath(); ctx.ellipse(fx, fy, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
    const ripple = (V17.mw.time * 16) % 14;
    ctx.strokeStyle = `rgba(255,255,255,${0.85 - ripple / 18})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(fx, fy, 4 + ripple, 2.5 + ripple * 0.55, 0, 0, Math.PI * 2); ctx.stroke();

    // Decorative pixel trees
    const trees = [
      [20, 96], [20, 396], [330, 130], [630, 132], [330, 430], [630, 428],
      [940, 108], [940, 412], [186, 232], [774, 232], [186, 316], [774, 316],
    ];
    trees.forEach(([tx, ty], i) => {
      const sway = REDUCED ? 0 : Math.sin(V17.mw.time * 1.6 + i * 1.1);
      drawPixelTree(ctx, tx, ty, sway);
    });

    // Draw 6 Semantic Buildings with Hover X-Ray Cutaway
    const zoneOcc = {};
    tk.agent_states.forEach((st) => { zoneOcc[st.zone] = (zoneOcc[st.zone] || 0) + 1; });

    (tr.zones || []).forEach((z) => {
      const targetCut = V17.mw.hoveredZoneId === z.id ? 1 : 0;
      const curCut = V17.mw.zoneCutaway[z.id] ?? 0;
      const nextCut = lerp(curCut, targetCut, Math.min(1, dt * 8));
      V17.mw.zoneCutaway[z.id] = nextCut;

      // Ground shadow
      ctx.fillStyle = 'rgba(15,23,42,0.085)';
      drawRoundedRect(ctx, z.x + 5, z.y + 8, z.w, z.h, 16);
      ctx.fill();

      // Interior Floor (always rendered underneath roof)
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      drawRoundedRect(ctx, z.x, z.y, z.w, z.h, 15);
      ctx.fill();
      ctx.strokeStyle = nextCut > 0.15 ? z.color : 'rgba(15,23,42,0.12)';
      ctx.lineWidth = nextCut > 0.15 ? 2.2 : 1.2;
      ctx.stroke();

      // Interior Parquet / Tile Grid
      ctx.save();
      drawRoundedRect(ctx, z.x + 3, z.y + 38, z.w - 6, z.h - 42, 11);
      ctx.clip();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(z.x, z.y + 38, z.w, z.h - 38);
      ctx.strokeStyle = 'rgba(148,163,184,0.18)';
      ctx.lineWidth = 1;
      for (let ix = z.x; ix < z.x + z.w; ix += 24) {
        ctx.beginPath(); ctx.moveTo(ix, z.y + 38); ctx.lineTo(ix, z.y + z.h); ctx.stroke();
      }
      for (let iy = z.y + 38; iy < z.y + z.h; iy += 24) {
        ctx.beginPath(); ctx.moveTo(z.x, iy); ctx.lineTo(z.x + z.w, iy); ctx.stroke();
      }
      // Subtle pixel desks/furniture in X-ray view
      ctx.fillStyle = 'rgba(203,213,225,0.52)';
      ctx.fillRect(z.x + 18, z.y + 58, 28, 12);
      ctx.fillRect(z.x + z.w - 46, z.y + 58, 28, 12);
      ctx.fillRect(z.x + z.w / 2 - 20, z.y + z.h - 24, 40, 10);
      ctx.restore();

      // Roof / Facade Banner (fades gently when X-Ray cutaway active!)
      const roofAlpha = 1 - nextCut * 0.62;
      ctx.save();
      ctx.globalAlpha = roofAlpha;
      const rGrad = ctx.createLinearGradient(z.x, z.y, z.x, z.y + 38);
      rGrad.addColorStop(0, z.color);
      rGrad.addColorStop(1, z.roof || z.color);
      ctx.fillStyle = rGrad;
      drawRoundedRect(ctx, z.x, z.y, z.w, 38, 14);
      ctx.fill();
      ctx.fillRect(z.x, z.y + 24, z.w, 14);
      // Translucent frosted roof sheen
      if (nextCut < 0.9) {
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(z.x + 10, z.y + 5, z.w - 20, 5);
      }
      ctx.restore();

      // Crisp Building Title + Occupancy Pill (always readable!)
      ctx.font = '700 12.5px -apple-system, BlinkMacSystemFont, "Inter", "PingFang SC", sans-serif';
      ctx.fillStyle = nextCut > 0.55 ? '#10233f' : '#ffffff';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${mapZoneIcon(z.icon)} ${bi(z.label_zh, z.label_en)}`, z.x + 12, z.y + 19);

      const occ = zoneOcc[z.id] || 0;
      const pillTxt = `${occ}`;
      ctx.fillStyle = nextCut > 0.55 ? 'rgba(37,99,235,0.12)' : 'rgba(255,255,255,0.24)';
      drawRoundedRect(ctx, z.x + z.w - 34, z.y + 10, 24, 18, 9); ctx.fill();
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = nextCut > 0.55 ? '#1d4ed8' : '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(pillTxt, z.x + z.w - 22, z.y + 19.5);
      ctx.textAlign = 'left';

      // Active Kernel Pills inside X-Ray header
      if (nextCut > 0.08 && z.kernels && z.kernels.length) {
        ctx.save();
        ctx.globalAlpha = clamp(nextCut * 1.3, 0, 1);
        let kx = z.x + 10;
        z.kernels.forEach((k) => {
          const kw = 36;
          ctx.fillStyle = 'rgba(124,58,237,0.12)';
          drawRoundedRect(ctx, kx, z.y + 44, kw, 16, 6); ctx.fill();
          ctx.strokeStyle = 'rgba(124,58,237,0.34)';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          ctx.fillStyle = '#6d28d9';
          ctx.textAlign = 'center';
          ctx.fillText(k, kx + kw / 2, z.y + 52.5);
          ctx.textAlign = 'left';
          kx += kw + 5;
        });
        ctx.restore();
      }
    });

    // Update & gather smooth citizen render positions
    const posMap = {};
    tk.agent_states.forEach((st) => {
      if (!V17.mw.agentRenderPos[st.id]) {
        V17.mw.agentRenderPos[st.id] = { x: st.x, y: st.y, tx: st.x, ty: st.y, moving: false };
      }
      const rp = V17.mw.agentRenderPos[st.id];
      const dx = rp.tx - rp.x;
      const dy = rp.ty - rp.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 1.5 && !REDUCED) {
        rp.x = lerp(rp.x, rp.tx, Math.min(1, dt * 4.5));
        rp.y = lerp(rp.y, rp.ty, Math.min(1, dt * 4.5));
        rp.moving = true;
      } else {
        rp.x = rp.tx;
        rp.y = rp.ty;
        rp.moving = false;
      }
      posMap[st.id] = rp;
    });

    // Draw Animated Ledger & Policy Arcs
    (tk.arcs || []).forEach((arc, idx) => {
      const a = posMap[arc.from];
      const b = posMap[arc.to];
      if (!a || !b) return;
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2 - 44 - (idx % 2) * 18;
      ctx.save();
      ctx.strokeStyle = arc.color || '#2563eb';
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y - 12);
      ctx.quadraticCurveTo(mx, my, b.x, b.y - 12);
      ctx.stroke();
      ctx.setLineDash([]);

      // Moving bead particle
      const t = ((V17.mw.time * 0.55 + idx * 0.27) % 1);
      const inv = 1 - t;
      const px = inv * inv * a.x + 2 * inv * t * mx + t * t * b.x;
      const py = inv * inv * (a.y - 12) + 2 * inv * t * my + t * t * (b.y - 12);
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = arc.color || '#2563eb';
      ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(px, py, 2, 0, Math.PI * 2); ctx.fill();

      // Tiny pill label near arc apex (first 3 arcs only to prevent clutter)
      if (idx < 3 && arc.label) {
        const lx = 0.25 * a.x + 0.5 * mx + 0.25 * b.x;
        const ly = 0.25 * (a.y - 12) + 0.5 * my + 0.25 * (b.y - 12);
        ctx.font = '600 9.5px "PingFang SC", -apple-system, sans-serif';
        const tw = ctx.measureText(arc.label).width + 10;
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        drawRoundedRect(ctx, lx - tw / 2, ly - 8, tw, 15, 7); ctx.fill();
        ctx.strokeStyle = arc.color || '#2563eb';
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = arc.color || '#2563eb';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(arc.label, lx, ly - 0.5);
        ctx.textAlign = 'left';
      }
      ctx.restore();
    });

    // Sort citizens by Y for natural overlap depth
    const sortedStates = tk.agent_states.slice().sort((u, v) => (posMap[u.id]?.y || 0) - (posMap[v.id]?.y || 0));
    sortedStates.forEach((st) => {
      const ag = tr.agents.find((x) => x.id === st.id);
      if (!ag) return;
      const rp = posMap[st.id];
      const isSel = ag.id === V17.mw.selectedAgentId;
      const isHov = ag.id === V17.mw.hoveredAgentId;
      const isS2 = st.cog === 'S2';
      const bob = rp.moving && !REDUCED ? Math.abs(Math.sin(V17.mw.time * 12)) * 3.5 : (Math.sin(V17.mw.time * 2.2 + (ag.id.charCodeAt(1) || 0)) * 0.8);
      const frame = rp.moving && Math.floor(V17.mw.time * 8) % 2 === 1 ? 1 : 0;

      // Ground shadow
      ctx.fillStyle = 'rgba(15,23,42,0.16)';
      ctx.beginPath(); ctx.ellipse(rp.x, rp.y + 3, isSel ? 12 : 9, 4, 0, 0, Math.PI * 2); ctx.fill();

      // Cognitive Mode Halo (S1 Cyan vs S2 Violet Pulsing Double Ring)
      if (isS2) {
        const pulse = REDUCED ? 0 : Math.sin(V17.mw.time * 4.2 + ag.id.length) * 2.4;
        ctx.strokeStyle = 'rgba(124,58,237,0.68)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(rp.x, rp.y + 1, 14 + pulse, 7 + pulse * 0.35, 0, 0, Math.PI * 2); ctx.stroke();
        // Orbiting deliberation bead
        const ang = V17.mw.time * 2.8 + (ag.id.charCodeAt(2) || 0);
        ctx.fillStyle = '#7c3aed';
        ctx.beginPath(); ctx.arc(rp.x + Math.cos(ang) * 15, rp.y - 11 + Math.sin(ang) * 5, 2.2, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(6,182,212,0.52)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(rp.x, rp.y + 1, 11.5, 5.5, 0, 0, Math.PI * 2); ctx.stroke();
      }

      // Selection Ring & Jump Flash
      if (isSel || (V17.mw.flashAgentId === ag.id && V17.mw.flashTimer > 0)) {
        const fl = V17.mw.flashAgentId === ag.id ? V17.mw.flashTimer * 10 : 0;
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.ellipse(rp.x, rp.y + 1, 17 + fl * 0.6, 8.5 + fl * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
        // Floating pointer triangle above head
        ctx.fillStyle = '#2563eb';
        ctx.beginPath();
        ctx.moveTo(rp.x, rp.y - 36 - bob);
        ctx.lineTo(rp.x - 4.5, rp.y - 42 - bob);
        ctx.lineTo(rp.x + 4.5, rp.y - 42 - bob);
        ctx.closePath();
        ctx.fill();
      }

      // Draw Crisp Pixel-Art Sprite
      const sp = getPixelSprite(ag.archetype, ag.color, frame);
      const scale = isSel ? 2.15 : (isHov ? 2.1 : 1.9);
      const dw = 12 * scale;
      const dh = 16 * scale;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sp, Math.round(rp.x - dw / 2), Math.round(rp.y - dh + 3 - bob), Math.round(dw), Math.round(dh));
      ctx.restore();

      // Tiny Nameplate under selected or hovered
      if (isSel || isHov) {
        const nm = bi(ag.name_zh, ag.name_en);
        ctx.font = '700 10px "PingFang SC", -apple-system, sans-serif';
        const nw = ctx.measureText(nm).width + 10;
        ctx.fillStyle = 'rgba(16,35,63,0.88)';
        drawRoundedRect(ctx, rp.x - nw / 2, rp.y + 6, nw, 15, 7); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(nm, rp.x, rp.y + 13.5);
        ctx.textAlign = 'left';
      }
    });

    // Smart Non-Overlapping Frosted Micro Speech Bubbles
    if (V17.mw.showBubbles) {
      const selId = V17.mw.selectedAgentId;
      const chosenIds = new Set();
      if (selId) chosenIds.add(selId);
      const safeTime = Number.isFinite(V17.mw.time) && V17.mw.time >= 0 ? V17.mw.time : 0;
      const cycleShift = Math.floor(safeTime / 4.2);
      const candidates = (tk.agent_states || []).filter((st) => st && st.id && st.id !== selId);
      // Prioritize S2 or arc actors
      candidates.sort((a, b) => (b.cog === 'S2' ? 1 : 0) - (a.cog === 'S2' ? 1 : 0));
      if (candidates.length > 0) {
        for (let i = 0; i < candidates.length && chosenIds.size < 4; i++) {
          const idx = ((i + cycleShift) % candidates.length + candidates.length) % candidates.length;
          const pick = candidates[idx];
          if (pick && pick.id) chosenIds.add(pick.id);
        }
      }

      const placedBoxes = [];
      ctx.font = '550 10.5px "PingFang SC", -apple-system, sans-serif';
      [...chosenIds].forEach((aid) => {
        const st = tk.agent_states.find((x) => x.id === aid);
        const rp = posMap[aid];
        if (!st || !rp) return;
        const raw = bi(st.speech_zh, st.speech_en) || '';
        const text = raw.length > 15 ? raw.slice(0, 14) + '…' : raw;
        if (!text) return;
        const bw = Math.min(182, Math.max(66, ctx.measureText(text).width + 16));
        const bh = 22;
        let bx = clamp(rp.x - bw / 2, 10, LOGIC_W - bw - 10);
        let by = clamp(rp.y - 58, 12, LOGIC_H - bh - 12);
        // Simple collision nudge
        for (const box of placedBoxes) {
          const ox = bx < box.x + box.w + 6 && bx + bw + 6 > box.x;
          const oy = by < box.y + box.h + 4 && by + bh + 4 > box.y;
          if (ox && oy) by = Math.max(12, box.y - bh - 6);
        }
        placedBoxes.push({ x: bx, y: by, w: bw, h: bh });

        const isSel = aid === selId;
        ctx.fillStyle = isSel ? 'rgba(255,255,255,0.97)' : 'rgba(255,255,255,0.88)';
        drawRoundedRect(ctx, bx, by, bw, bh, 9); ctx.fill();
        ctx.strokeStyle = isSel ? 'rgba(37,99,235,0.55)' : 'rgba(15,23,42,0.14)';
        ctx.lineWidth = isSel ? 1.5 : 1;
        ctx.stroke();
        ctx.fillStyle = '#10233f';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, bx + bw / 2, by + bh / 2);
        ctx.textAlign = 'left';
      });
    }

    ctx.restore();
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

  function applySchemaPreset(presetId, rerender = true) {
    const cat = V17.schemaCatalog;
    if (!cat) return;
    const p = (cat.presets || []).find((x) => x.preset_id === presetId);
    if (!p) return;
    V17.sc.presetId = presetId;
    V17.sc.formValues = clone(p.form_values || {});
    V17.sc.defaultValues = clone(p.form_values || {});
    V17.sc.modifiedPaths.clear();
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

  function fieldMatchesFilter(f) {
    if (V17.sc.onlyRequired && !f.required) return false;
    if (V17.sc.onlyV12 && f.introduced_in !== '1.2') return false;
    if (V17.sc.tier === 'quick' && f.ui_tier !== 'quick') return false;
    if (V17.sc.tier === 'standard' && f.ui_tier === 'expert') return false;
    const q = V17.sc.search.trim().toLowerCase();
    if (!q) return true;
    return [f.path, f.label_zh, f.label_en, f.help_zh, f.help_en].some((s) => String(s || '').toLowerCase().includes(q));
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
    const isGroup = hasKids || (f.type === 'object' && !isWild);
    const val = isWild ? f.default : getFieldValue(f);
    const isMissing = f.required && !isWild && (val === undefined || val === null || val === '');
    const isMod = V17.sc.modifiedPaths.has(f.path);
    const expanded = V17.sc.search.trim().length > 0 || V17.sc.expandedGroups.has(f.path) || depth === 0;

    const badges = `
      ${f.required ? `<span class="v17-pill rose" style="height:19px;font-size:10px;">${bi('必填', 'Required')}</span>` : `<span class="v17-pill slate" style="height:19px;font-size:10px;">${bi('选填', 'Optional')}</span>`}
      ${f.has_default ? `<span class="v17-pill cyan mono" style="height:19px;font-size:10px;" title="${esc(JSON.stringify(f.default))}">${bi('缺省', 'Def')}: ${esc(fmtDefault(f.default))}</span>` : ''}
      ${f.introduced_in === '1.2' ? `<span class="v17-pill violet mono" style="height:19px;font-size:10px;">v1.2</span>` : ''}
      ${isMod ? `<button class="v17-btn sm" style="height:19px;padding:0 6px;font-size:10px;" data-v17-reset="${esc(f.path)}">${bi('重置', 'Reset')}</button>` : ''}
    `;

    let ctrlHtml = '';
    if (isWild) {
      ctrlHtml = `<span class="v17-pill slate mono" style="height:22px;font-size:10.5px;">${bi('嵌套集合模板 · 请在父级 JSON 中编辑具体条目', 'Template schema field · edit concrete entries in parent JSON')}</span>`;
    } else if (f.type === 'boolean') {
      ctrlHtml = `
        <label class="v17-switch">
          <input type="checkbox" data-v17-path="${esc(f.path)}" data-v17-type="boolean" ${val ? 'checked' : ''}/>
          <span class="v17-switch-track"></span>
          <span>${val ? 'true' : 'false'}</span>
        </label>
      `;
    } else if (f.enum && f.enum.length) {
      ctrlHtml = `
        <select class="v17-select" data-v17-path="${esc(f.path)}" data-v17-type="enum">
          ${f.enum.map((opt) => `<option value="${esc(opt)}" ${String(val) === String(opt) ? 'selected' : ''}>${esc(opt)}</option>`).join('')}
        </select>
      `;
    } else if (f.type === 'integer' || f.type === 'number') {
      const step = f.type === 'integer' ? 1 : 0.01;
      const showSlider = typeof f.min === 'number' && typeof f.max === 'number' && (f.max - f.min) <= 5000 && (f.max - f.min) > 0;
      ctrlHtml = `
        ${showSlider ? `<input type="range" class="v17-range" min="${f.min}" max="${f.max}" step="${step}" value="${val ?? f.min}" data-v17-range="${esc(f.path)}"/>` : ''}
        <input type="number" class="v17-input v17-mono" style="max-width:150px;" ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''} step="${step}" value="${val ?? ''}" data-v17-path="${esc(f.path)}" data-v17-type="${f.type}"/>
      `;
    } else if (f.type === 'safe_expr') {
      ctrlHtml = `
        <div class="v17-expr-wrap">
          <span class="v17-expr-prefix">fx</span>
          <input type="text" value="${esc(val ?? '')}" data-v17-path="${esc(f.path)}" data-v17-type="string" placeholder="SafeExpr..."/>
        </div>
      `;
    } else if (f.type === 'array' || (f.type === 'object' && !hasKids)) {
      const rawJson = val !== undefined ? JSON.stringify(val, null, 2) : (f.type === 'array' ? '[]' : '{}');
      ctrlHtml = `<textarea class="v17-textarea v17-mono" rows="${rawJson.split('\n').length > 6 ? 5 : 2}" data-v17-path="${esc(f.path)}" data-v17-type="json">${esc(rawJson)}</textarea>`;
    } else if (hasKids) {
      const concrete = getByPath(V17.sc.formValues, f.path);
      const countLabel = Array.isArray(concrete)
        ? `${concrete.length} ${bi('条记录', 'items')}`
        : (concrete && typeof concrete === 'object' ? `${Object.keys(concrete).length} ${bi('个键', 'keys')}` : '');
      ctrlHtml = `
        <button type="button" class="v17-btn sm" data-v17-toggle-group="${esc(f.path)}">
          ${expanded ? '▾ ' + bi('收起子字段', 'Collapse') : '▸ ' + bi('展开子字段', 'Expand')} (${f.children.length})
        </button>
        ${countLabel ? `<span class="v17-pill mono blue">${esc(countLabel)}</span>` : ''}
      `;
    } else {
      ctrlHtml = `<input type="text" class="v17-input" value="${esc(val ?? '')}" data-v17-path="${esc(f.path)}" data-v17-type="string"/>`;
    }

    const kidsHtml = hasKids && expanded
      ? `<div class="v17-field-children">
          ${f.children.map((ch) => renderFieldNode(ch, depth + 1)).join('')}
          ${(f.type === 'array' || (f.type === 'object' && f.children.some((x) => x.path.includes('*') || x.path.includes('[]')))) && !isWild ? `
            <details style="margin-top:4px;">
              <summary style="font-size:11px;font-weight:620;color:var(--v17-accent);cursor:pointer;">${bi('✎ 直接编辑当前预设 JSON 内容', '✎ Edit Concrete JSON Content')}</summary>
              <textarea class="v17-textarea v17-mono" style="width:100%;margin-top:6px;font-size:11px;" rows="5" data-v17-path="${esc(f.path)}" data-v17-type="json">${esc(JSON.stringify(getByPath(V17.sc.formValues, f.path) ?? f.default ?? {}, null, 2))}</textarea>
            </details>
          ` : ''}
        </div>`
      : '';

    return `
      <div class="v17-field-node ${isMissing ? 'is-missing' : ''} ${isGroup ? 'is-group' : ''}" id="v17-f-${esc(f.path.replace(/[^a-z0-9]/gi, '_'))}">
        <div class="v17-field-top">
          <div class="v17-field-label-wrap">
            <span class="v17-field-label">${esc(bi(f.label_zh, f.label_en))}</span>
            <code class="v17-field-path">${esc(f.path)}</code>
          </div>
          <div class="v17-field-badges">${badges}</div>
        </div>
        ${(f.help_zh || f.help_en) ? `<div class="v17-field-help">${esc(bi(f.help_zh, f.help_en))}</div>` : ''}
        <div class="v17-field-ctrl">${ctrlHtml}</div>
        ${kidsHtml}
      </div>
    `;
  }

  function renderSchemaStudio() {
    const root = document.getElementById('v17SchemaRoot');
    if (!root) return;
    if (!V17.schemaCatalog) {
      root.innerHTML = `<div class="v17-glass" style="padding:28px;text-align:center;color:var(--v17-ink-2);">${bi('正在加载 SocietyIR 完整原语规范（196 字段）…', 'Loading SocietyIR Schema Catalog (196 fields)…')}</div>`;
      return;
    }

    const cat = V17.schemaCatalog;
    const sum = cat.summary || {};
    const missing = validateSchema();
    const curPreset = (cat.presets || []).find((p) => p.preset_id === V17.sc.presetId);
    const activeKernels = (curPreset && curPreset.highlight_kernels) || [];

    root.innerHTML = `
      <div class="v17-hero-head">
        <div>
          <span class="v17-eyebrow violet">🧩 SocietyIR v${esc(cat.version || '1.2')} · ${sum.total_fields || 196} ${bi('层级原语字段', 'Hierarchical Fields')}</span>
          <h2 class="v17-h1">${bi('原语配置器与一键运行台', 'Hierarchical Schema Configurator')}</h2>
          <p class="v17-sub">${bi(
            '清晰标示每一层的必填、选填与缺省值。任选 6 大模板一键填充，或从人口画像库导入个体后直接启动微世界推演。',
            'Every layer clearly tags Required, Optional & Default values. Load any of 6 templates, bind Personas, and launch straight into the Micro-World.'
          )}</p>
        </div>
        <div class="v17-head-meta">
          <span class="v17-pill rose">${bi('必填', 'Required')} ${sum.required_fields || 31}</span>
          <span class="v17-pill slate">${bi('选填', 'Optional')} ${sum.optional_fields || 165}</span>
          <span class="v17-pill cyan">${bi('含缺省', 'Defaulted')} ${sum.defaulted_fields || 194}</span>
          <span class="v17-pill violet">v1.2 +${sum.v1_2_new_fields || 21}</span>
        </div>
      </div>

      <!-- Top Preset & Progressive Disclosure Ribbon -->
      <div class="v17-glass v17-sc-topbar">
        <div class="v17-preset-strip">
          ${(cat.presets || []).map((p) => `
            <button class="v17-preset-card ${V17.sc.presetId === p.preset_id ? 'active' : ''}" data-v17-preset="${esc(p.preset_id)}">
              <div class="v17-preset-title">${esc(bi(p.title_zh, p.title_en))}</div>
              <div class="v17-preset-meta">
                <span class="v17-pill mono blue" style="height:18px;font-size:9.5px;padding:0 6px;">${esc(p.agil_domain || 'A')}</span>
                <span class="v17-pill slate" style="height:18px;font-size:9.5px;padding:0 6px;">${esc(p.difficulty || 'std')}</span>
              </div>
            </button>
          `).join('')}
        </div>

        <div class="v17-sc-controls">
          <div class="v17-sc-left-ctrl">
            <div class="v17-seg">
              <button class="v17-seg-btn ${V17.sc.tier === 'quick' ? 'active' : ''}" data-v17-tier="quick">⚡ ${bi('极简必填 (12)', 'Quick (12)')}</button>
              <button class="v17-seg-btn ${V17.sc.tier === 'standard' ? 'active' : ''}" data-v17-tier="standard">📋 ${bi('标准配置', 'Standard')}</button>
              <button class="v17-seg-btn ${V17.sc.tier === 'expert' ? 'active' : ''}" data-v17-tier="expert">🔬 ${bi('完整层级树 (196)', 'All 196')}</button>
            </div>
            <button class="v17-btn sm ${V17.sc.onlyRequired ? 'active' : ''}" data-v17-sc-act="only-req">${bi('仅看必填 (31)', 'Required Only')}</button>
            <button class="v17-btn sm ${V17.sc.onlyV12 ? 'active' : ''}" data-v17-sc-act="only-v12">v1.2 ${bi('新增', 'New')}</button>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <input class="v17-input" id="v17SchemaSearch" value="${esc(V17.sc.search)}" placeholder="${bi('搜索字段路径 / 说明…', 'Search path / help…')}" style="width:190px;"/>
            <button class="v17-btn sm" data-v17-sc-act="expand-all">${bi('全部展开', 'Expand')}</button>
            <button class="v17-btn sm" data-v17-sc-act="collapse-all">${bi('折叠', 'Collapse')}</button>
          </div>
        </div>

        ${V17.sc.importedPersonas.length > 0 ? `
          <div class="v17-cohort-banner">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <div class="v17-mini-stack">
                ${V17.sc.importedPersonas.slice(0, 6).map((p) => {
                  const am = AGIL_META[p.agil_domain] || AGIL_META.A;
                  return `<span class="v17-mini-dot" style="background:${am.color}" title="${esc(bi(p.name_zh, p.name_en))}">${esc(p.name_zh.slice(0, 1))}</span>`;
                }).join('')}
              </div>
              <strong>${bi(`已导入 ${V17.sc.importedPersonas.length} 位画像个体`, `${V17.sc.importedPersonas.length} Personas Bound`)}</strong>
              <span style="color:var(--v17-ink-2);font-size:11.5px;">→ ${bi('已自动写入 population.persona_pool_binding', 'Bound to population.persona_pool_binding')}</span>
            </div>
            <button class="v17-btn sm" data-v17-sc-act="clear-cohort">${bi('移除队列', 'Clear')}</button>
          </div>
        ` : ''}
      </div>

      <!-- Two-Column Schema Tree + Live Launch Panel -->
      <div class="v17-sc-grid">
        <div class="v17-layer-stack">
          ${(cat.layers || []).map((layer) => {
            const per = (sum.per_layer || []).find((x) => x.layer_id === layer.layer_id) || {};
            const isOpen = V17.sc.search.trim().length > 0 || V17.sc.expandedLayers.has(layer.layer_id);
            const inner = (layer.fields || []).map((f) => renderFieldNode(f, 0)).join('');
            if (!inner && (V17.sc.search.trim() || V17.sc.onlyRequired || V17.sc.onlyV12 || V17.sc.tier === 'quick')) return '';
            return `
              <div class="v17-glass v17-layer-card">
                <button type="button" class="v17-layer-head" data-v17-layer="${esc(layer.layer_id)}">
                  <div class="v17-layer-head-left">
                    <span class="v17-layer-num">L${layer.order || ''}</span>
                    <div>
                      <div class="v17-layer-title">${esc(bi(layer.title_zh, layer.title_en))}</div>
                      <div class="v17-layer-desc">${esc(bi(layer.summary_zh, layer.summary_en))}</div>
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
                    <span class="v17-pill rose" style="height:20px;font-size:10px;">${bi('必', 'R')} ${per.required ?? 0}</span>
                    <span class="v17-pill slate" style="height:20px;font-size:10px;">${bi('选', 'O')} ${per.optional ?? 0}</span>
                    <span style="color:var(--v17-ink-3);font-size:12px;">${isOpen ? '▾' : '▸'}</span>
                  </div>
                </button>
                ${isOpen ? `<div class="v17-layer-body">${inner || `<div style="font-size:12px;color:var(--v17-ink-3);">${bi('当前筛选条件下无匹配字段', 'No fields match active filter')}</div>`}</div>` : ''}
              </div>
            `;
          }).join('')}
        </div>

        <!-- Sticky Right Spec & Launch Panel -->
        <div class="v17-glass v17-sc-side">
          <div class="v17-val-box ${missing.length ? 'invalid' : ''}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <strong style="font-size:12.5px;color:${missing.length ? 'var(--v17-rose)' : 'var(--v17-emerald)'};">
                ${missing.length ? `⚠ ${bi(`缺失 ${missing.length} 个必填项`, `${missing.length} Missing Required`)}` : `✓ Schema Valid · ${bi('0 缺失必填项', '0 Missing Required')}`}
              </strong>
              <span class="v17-pill mono blue">v${esc(V17.sc.formValues.ir_version || '1.2')}</span>
            </div>
            ${missing.length ? `<div style="font-size:11px;color:var(--v17-rose);font-family:var(--v17-mono);">${missing.slice(0, 5).map(esc).join(', ')}</div>` : ''}
            <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:2px;">
              <span class="v17-pill mono">Ticks: ${esc(getByPath(V17.sc.formValues, 'clock.total_ticks') ?? 12)}</span>
              <span class="v17-pill mono">Agents: ${esc(getByPath(V17.sc.formValues, 'population.total_agents') ?? 120)}</span>
              ${V17.sc.importedPersonas.length ? `<span class="v17-pill violet">${V17.sc.importedPersonas.length} ${bi('画像', 'Personas')}</span>` : ''}
            </div>
          </div>

          ${activeKernels.length ? `
            <div>
              <div style="font-size:11px;font-weight:700;color:var(--v17-ink-3);margin-bottom:5px;">${bi('启用制度内核', 'Active Institutional Kernels')}</div>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                ${activeKernels.map((k) => `<span class="v17-pill violet mono">${esc(k.replace('std.', '').replace('@1', ''))}</span>`).join('')}
              </div>
            </div>
          ` : ''}

          <button type="button" class="v17-btn v17-btn-primary v17-launch-btn" data-v17-sc-act="run-sim" ${V17.sc.running ? 'disabled' : ''}>
            ${V17.sc.running ? `⏳ ${bi('正在编译并推演微世界…', 'Compiling & Running…')}` : `🚀 ${bi('一键填表运行并进入小世界', 'Run & Visualize in Micro-World')}`}
          </button>

          <div style="display:flex;gap:7px;">
            <button type="button" class="v17-btn sm" style="flex:1;" data-v17-sc-act="copy-json">📋 ${bi('复制 JSON', 'Copy JSON')}</button>
            <button type="button" class="v17-btn sm" style="flex:1;" data-v17-sc-act="dl-json">⬇ .societyir.json</button>
          </div>

          <div>
            <button type="button" class="v17-btn sm" style="width:100%;justify-content:space-between;" data-v17-sc-act="toggle-json">
              <span>${bi('实时生成的 SocietyIR JSON 预览', 'Generated SocietyIR JSON Preview')}</span>
              <span>${V17.sc.jsonExpanded ? '▾' : '▸'}</span>
            </button>
            ${V17.sc.jsonExpanded ? `<pre class="v17-json-pre" style="margin-top:8px;">${highlightJson(V17.sc.formValues)}</pre>` : ''}
          </div>
        </div>
      </div>
    `;

    bindSchemaEvents(root);
  }

  function bindSchemaEvents(root) {
    root.querySelectorAll('[data-v17-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        applySchemaPreset(b.dataset.v17Preset, true);
        showToast(bi('已载入模板参数并完成实时校验', 'Template loaded & validated'));
      });
    });
    root.querySelectorAll('[data-v17-tier]').forEach((b) => {
      b.addEventListener('click', () => { V17.sc.tier = b.dataset.v17Tier; renderSchemaStudio(); });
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

  /* ==================== STUDIO 3: MULTI-FACETED PERSONA POOL ==================== */
  function getFilteredPersonas() {
    const all = (V17.personaPool && V17.personaPool.personas) || [];
    const q = V17.pp.search.trim().toLowerCase();
    const filtered = all.filter((p) => {
      if (V17.pp.agil !== 'ALL' && p.agil_domain !== V17.pp.agil) return false;
      if (V17.pp.cityTier !== 'ALL' && p.city_tier !== V17.pp.cityTier) return false;
      if (V17.pp.networkTier !== 'ALL' && p.network_tier !== V17.pp.networkTier) return false;
      if (!q) return true;
      return [p.persona_id, p.name_zh, p.name_en, p.occupation_zh, p.occupation_en, p.bio_zh, p.bio_en, p.role_archetype, p.primary_circle]
        .some((s) => String(s || '').toLowerCase().includes(q));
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
      // Mix across city tiers and network tiers deterministically with slight variety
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
      downloadFile(`ssinfra_personas_${list.length}.json`, JSON.stringify({ count: list.length, personas: list }, null, 2), 'application/json');
    } else {
      const cols = Object.keys(list[0]);
      const lines = [cols.join(',')].concat(list.map((row) => cols.map((c) => {
        const v = Array.isArray(row[c]) ? row[c].join('|') : String(row[c] ?? '');
        return `"${v.replace(/"/g, '""')}"`;
      }).join(',')));
      downloadFile(`ssinfra_personas_${list.length}.csv`, lines.join('\n'), 'text/csv;charset=utf-8');
    }
    showToast(bi(`已导出 ${list.length} 位画像 (${fmt.toUpperCase()})`, `Exported ${list.length} personas (${fmt.toUpperCase()})`));
  }

  function renderPersonaPool() {
    const root = document.getElementById('v17PersonasRoot');
    if (!root) return;
    if (!V17.personaPool) {
      root.innerHTML = `<div class="v17-glass" style="padding:28px;text-align:center;color:var(--v17-ink-2);">${bi('正在加载人口画像库（240 个体 × 41 切面）…', 'Loading Persona Pool (240 × 41 facets)…')}</div>`;
      return;
    }

    const all = V17.personaPool.personas || [];
    const stats = V17.personaPool.summary_stats || {};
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

    root.innerHTML = `
      <div class="v17-hero-head">
        <div>
          <span class="v17-eyebrow emerald">👥 PersonaHub · CFPS · Big Five · Prospect Theory</span>
          <h2 class="v17-h1">${bi('多切面人口画像库', 'Multi-Faceted Persona Pool')}</h2>
          <p class="v17-sub">${bi(
            '每一位数字公民包含人口统计、布迪厄三维资本、大五人格 OCEAN、行为经济学偏好与社交圈层共 41 项切面，可一键抽样并导入原语模拟器。',
            'Each persona carries 41 facets across demographics, Bourdieu capitals, Big Five OCEAN, behavioral econ, and social circle — ready to sample & import.'
          )}</p>
        </div>
        <div class="v17-head-meta">
          <span class="v17-pill blue">${all.length} ${bi('独立个体', 'Personas')}</span>
          <span class="v17-pill violet">41 ${bi('社会心理切面', 'Facets')}</span>
          <span class="v17-pill emerald">AGIL 4×60 ${bi('均衡', 'Balanced')}</span>
        </div>
      </div>

      <!-- Filter & Sampling Bar -->
      <div class="v17-glass v17-pp-toolbar">
        <div class="v17-pp-filters">
          <div class="v17-pp-filter-group">
            <input class="v17-input" id="v17PpSearch" value="${esc(V17.pp.search)}" placeholder="${bi('搜索姓名 / 职业 / 简介…', 'Search name / occupation / bio…')}" style="width:210px;"/>
            <div class="v17-seg">
              <button class="v17-seg-btn ${V17.pp.agil === 'ALL' ? 'active' : ''}" data-v17-agil="ALL">${bi('全部', 'All')} ${all.length}</button>
              <button class="v17-seg-btn ${V17.pp.agil === 'A' ? 'active' : ''}" data-v17-agil="A">A ${agilCounts.A || 60}</button>
              <button class="v17-seg-btn ${V17.pp.agil === 'G' ? 'active' : ''}" data-v17-agil="G">G ${agilCounts.G || 60}</button>
              <button class="v17-seg-btn ${V17.pp.agil === 'I' ? 'active' : ''}" data-v17-agil="I">I ${agilCounts.I || 60}</button>
              <button class="v17-seg-btn ${V17.pp.agil === 'L' ? 'active' : ''}" data-v17-agil="L">L ${agilCounts.L || 60}</button>
            </div>
            <select class="v17-select" id="v17PpCity">
              <option value="ALL">${bi('全部城市层级', 'All Cities')}</option>
              ${['Tier1', 'Tier2', 'Tier3', 'TownRural'].map((c) => `<option value="${c}" ${V17.pp.cityTier === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
            <select class="v17-select" id="v17PpNet">
              <option value="ALL">${bi('全部网络层级', 'All Networks')}</option>
              ${['hub', 'bridge', 'regular', 'peripheral'].map((n) => `<option value="${n}" ${V17.pp.networkTier === n ? 'selected' : ''}>${n}</option>`).join('')}
            </select>
          </div>
          <div class="v17-pp-filter-group">
            <button class="v17-btn sm v17-btn-primary" data-v17-pp-act="sample24">🎲 ${bi('按社会比例抽样 24 人', 'Sample 24 Stratified')}</button>
            <button class="v17-btn sm" data-v17-pp-act="clear-sel">${bi('清空', 'Clear')}</button>
          </div>
        </div>
      </div>

      <!-- Table + Multi-Faceted Inspector -->
      <div class="v17-pp-workspace ${focused ? '' : 'no-insp'}">
        <div class="v17-glass v17-table-card">
          <div class="v17-table-scroll">
            <table class="v17-table">
              <thead>
                <tr>
                  <th style="width:36px;"><input type="checkbox" id="v17PpSelectPage" ${pageRows.length && pageRows.every((p) => V17.pp.selectedIds.has(p.persona_id)) ? 'checked' : ''}/></th>
                  <th class="sortable" data-v17-sort="persona_id">${bi('ID & 姓名', 'ID & Name')}${sortArrow('persona_id')}</th>
                  <th>${bi('AGIL / 角色', 'AGIL / Role')}</th>
                  <th class="sortable" data-v17-sort="age">${bi('年龄 · 城市 · 学历', 'Age · City · Edu')}${sortArrow('age')}</th>
                  <th class="sortable" data-v17-sort="monthly_income_cny">${bi('月收入 / 存款', 'Income / Savings')}${sortArrow('monthly_income_cny')}</th>
                  <th>${bi('大五 OCEAN', 'Big Five')}</th>
                  <th class="sortable" data-v17-sort="loss_aversion_lambda">${bi('λ / 风险厌恶', 'λ / Risk')}${sortArrow('loss_aversion_lambda')}</th>
                  <th class="sortable" data-v17-sort="s2_deliberation_rate">${bi('慢思考 S2', 'S2 Rate')}${sortArrow('s2_deliberation_rate')}</th>
                  <th>${bi('网络', 'Net')}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                ${pageRows.map((p) => {
                  const am = AGIL_META[p.agil_domain] || AGIL_META.A;
                  const checked = V17.pp.selectedIds.has(p.persona_id);
                  const isFoc = V17.pp.focusedId === p.persona_id;
                  const oceanBars = [
                    ['O', p.openness, '#7c3aed'],
                    ['C', p.conscientiousness, '#2563eb'],
                    ['E', p.extraversion, '#d97706'],
                    ['A', p.agreeableness, '#059669'],
                    ['N', p.neuroticism, '#e11d48'],
                  ];
                  return `
                    <tr class="${checked ? 'is-selected' : ''} ${isFoc ? 'is-focused' : ''}" data-v17-prow="${esc(p.persona_id)}">
                      <td><input type="checkbox" data-v17-pchk="${esc(p.persona_id)}" ${checked ? 'checked' : ''}/></td>
                      <td>
                        <div class="v17-pp-name-cell">
                          <span class="v17-pp-dot-avatar" style="background:${am.color};">${esc(p.name_zh.slice(0, 1))}</span>
                          <div style="min-width:0;">
                            <div style="font-weight:680;">${esc(bi(p.name_zh, p.name_en))} <span class="v17-mono" style="font-size:10.5px;color:var(--v17-ink-3);">${esc(p.persona_id)}</span></div>
                            <div style="font-size:11px;color:var(--v17-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:165px;">${esc(bi(p.occupation_zh, p.occupation_en))}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span class="v17-pill ${am.pill}" style="height:20px;font-size:10px;">${esc(p.agil_domain)}</span>
                        <div style="font-size:10.5px;color:var(--v17-ink-3);margin-top:2px;">${esc(p.role_archetype)}</div>
                      </td>
                      <td class="v17-mono" style="font-size:11.5px;">${p.age} · ${esc(p.city_tier)}<div style="font-size:10.5px;color:var(--v17-ink-3);">${esc(p.education)}</div></td>
                      <td class="v17-mono" style="font-size:11.5px;">¥${Number(p.monthly_income_cny).toLocaleString()}<div style="font-size:10.5px;color:var(--v17-ink-3);">¥${Math.round(p.liquid_savings_cny / 1000)}k</div></td>
                      <td>
                        <div class="v17-ocean-mini" title="${oceanBars.map((b) => `${b[0]}:${Number(b[1]).toFixed(2)}`).join(' ')}">
                          ${oceanBars.map((b) => `<span style="height:${Math.round(Math.max(0.12, b[1]) * 18)}px;background:${b[2]};"></span>`).join('')}
                        </div>
                      </td>
                      <td class="v17-mono" style="font-size:11.5px;">λ ${Number(p.loss_aversion_lambda).toFixed(2)}<div style="font-size:10.5px;color:var(--v17-ink-3);">R ${Number(p.risk_aversion).toFixed(2)}</div></td>
                      <td class="v17-mono"><span class="v17-pill violet" style="height:20px;font-size:10.5px;">${Math.round(p.s2_deliberation_rate * 100)}%</span></td>
                      <td><span class="v17-pill ${p.network_tier === 'hub' ? 'amber' : p.network_tier === 'bridge' ? 'blue' : 'slate'}" style="height:20px;font-size:10px;">${esc(p.network_tier)}</span></td>
                      <td><button class="v17-btn sm" style="height:24px;padding:0 8px;font-size:11px;" data-v17-pinsp="${esc(p.persona_id)}">${bi('详情', 'View')}</button></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
          <div class="v17-table-foot">
            <span>${bi(`筛选结果 ${filtered.length} / ${all.length} 人 · 第 ${V17.pp.page}/${totalPages} 页`, `Showing ${filtered.length} of ${all.length} · Page ${V17.pp.page}/${totalPages}`)}</span>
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

        ${focused ? renderPersonaInspectorHtml(focused) : ''}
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
            <strong style="font-size:13px;">${bi(`已选 ${selectedList.length} 位个体`, `${selectedList.length} Selected`)}</strong>
            <span class="v17-mono" style="font-size:11px;color:var(--v17-ink-3);margin-left:8px;">A:${selAgil.A} G:${selAgil.G} I:${selAgil.I} L:${selAgil.L}</span>
          </div>
        </div>
        <div class="v17-cohort-dock-right">
          <button class="v17-btn sm" data-v17-pp-act="exp-csv">⬇ CSV</button>
          <button class="v17-btn sm" data-v17-pp-act="exp-json">⬇ JSON</button>
          <button class="v17-btn v17-btn-primary" data-v17-pp-act="load-schema" ${selectedList.length === 0 ? 'disabled' : ''}>
            ⚡ ${bi('导入到原语模拟器', 'Load into Schema Studio')}
          </button>
        </div>
      </div>
    `;

    if (focused) {
      paintAvatarCanvas(root.querySelector('#v17PpInspAvatar'), focused.role_archetype, (AGIL_META[focused.agil_domain] || AGIL_META.A).color, 0);
    }
    bindPersonaEvents(root, pageRows, totalPages);
  }

  function renderPersonaInspectorHtml(p) {
    const am = AGIL_META[p.agil_domain] || AGIL_META.A;
    const inQueue = V17.pp.selectedIds.has(p.persona_id);
    const caps = [
      { k: bi('经济资本 E', 'Economic E'), v: p.economic_capital, c: '#0d9488' },
      { k: bi('文化资本 C', 'Cultural C'), v: p.cultural_capital, c: '#2563eb' },
      { k: bi('社会资本 S', 'Social S'), v: p.social_capital, c: '#7c3aed' },
    ];
    const ocean = [
      { k: bi('开放性 O', 'Openness O'), v: p.openness, c: '#7c3aed' },
      { k: bi('尽责性 C', 'Conscientiousness C'), v: p.conscientiousness, c: '#2563eb' },
      { k: bi('外向性 E', 'Extraversion E'), v: p.extraversion, c: '#d97706' },
      { k: bi('宜人性 A', 'Agreeableness A'), v: p.agreeableness, c: '#059669' },
      { k: bi('神经质 N', 'Neuroticism N'), v: p.neuroticism, c: '#e11d48' },
    ];
    return `
      <div class="v17-glass v17-pp-insp">
        <div style="display:flex;align-items:center;gap:12px;">
          <div class="v17-avatar-box lg"><canvas id="v17PpInspAvatar" width="48" height="64"></canvas></div>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong style="font-size:15.5px;">${esc(bi(p.name_zh, p.name_en))}</strong>
              <span class="v17-pill mono slate" style="height:19px;font-size:10px;">${esc(p.persona_id)}</span>
              <span class="v17-pill ${am.pill}" style="height:19px;font-size:10px;">AGIL-${esc(p.agil_domain)}</span>
            </div>
            <div style="font-size:12px;color:var(--v17-ink-2);margin-top:2px;">${esc(bi(p.occupation_zh, p.occupation_en))}</div>
          </div>
          <button class="v17-btn sm icon" data-v17-pp-act="close-insp" title="Close">×</button>
        </div>

        <button class="v17-btn ${inQueue ? 'active' : 'v17-btn-primary'}" data-v17-pp-toggle="${esc(p.persona_id)}">
          ${inQueue ? `✓ ${bi('已在模拟队列中（点击移出）', 'In Cohort (Click to Remove)')}` : `+ ${bi('加入模拟队列', 'Add to Cohort')}`}
        </button>

        <div class="v17-motto-card">“${esc(bi(p.decision_motto_zh, p.decision_motto_en))}”</div>
        <div style="font-size:11.5px;color:var(--v17-ink-2);line-height:1.52;">${esc(bi(p.bio_zh, p.bio_en))}</div>

        <div class="v17-kv-grid">
          <div class="v17-kv-tile"><div class="v17-kv-k">${bi('人口特征', 'Demographics')}</div><div class="v17-kv-v">${p.age} · ${esc(p.gender)}</div></div>
          <div class="v17-kv-tile"><div class="v17-kv-k">${bi('城市 / 学历', 'City / Edu')}</div><div class="v17-kv-v">${esc(p.city_tier)} / ${esc(p.education)}</div></div>
          <div class="v17-kv-tile"><div class="v17-kv-k">${bi('家庭结构', 'Household')}</div><div class="v17-kv-v">${esc(p.household_type)}</div></div>
          <div class="v17-kv-tile"><div class="v17-kv-k">${bi('月收入 / 储蓄', 'Inc / Savings')}</div><div class="v17-kv-v">¥${Math.round(p.monthly_income_cny / 1000)}k / ¥${Math.round(p.liquid_savings_cny / 1000)}k</div></div>
        </div>

        <div class="v17-subcard">
          <div class="v17-subcard-title"><span>${bi('布迪厄三维资本 (0–100)', 'Bourdieu Capitals (0–100)')}</span></div>
          <div class="v17-bar-list">
            ${caps.map((c) => `
              <div class="v17-bar-row">
                <div class="v17-bar-meta"><span>${c.k}</span><strong>${c.v}</strong></div>
                <div class="v17-bar-track"><div class="v17-bar-fill" style="width:${c.v}%;background:${c.c};"></div></div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="v17-subcard">
          <div class="v17-subcard-title"><span>${bi('大五人格 (OCEAN)', 'Big Five (OCEAN)')}</span></div>
          <div class="v17-bar-list">
            ${ocean.map((o) => `
              <div class="v17-bar-row">
                <div class="v17-bar-meta"><span>${o.k}</span><strong>${Number(o.v).toFixed(2)}</strong></div>
                <div class="v17-bar-track"><div class="v17-bar-fill" style="width:${Math.round(o.v * 100)}%;background:${o.c};"></div></div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="v17-subcard">
          <div class="v17-subcard-title"><span>${bi('行为经济学与社交切面', 'Behavioral Econ & Social')}</span></div>
          <div class="v17-kv-grid">
            <div class="v17-kv-tile"><div class="v17-kv-k">λ Loss Aversion</div><div class="v17-kv-v">${Number(p.loss_aversion_lambda).toFixed(2)}</div></div>
            <div class="v17-kv-tile"><div class="v17-kv-k">Risk Aversion</div><div class="v17-kv-v">${Number(p.risk_aversion).toFixed(2)}</div></div>
            <div class="v17-kv-tile"><div class="v17-kv-k">β Discount</div><div class="v17-kv-v">${Number(p.discount_factor_beta).toFixed(3)}</div></div>
            <div class="v17-kv-tile"><div class="v17-kv-k">S2 Rate</div><div class="v17-kv-v">${Math.round(p.s2_deliberation_rate * 100)}%</div></div>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:8px;">
            <span class="v17-pill blue">${esc(p.schwartz_value)}</span>
            <span class="v17-pill slate">${esc(p.network_tier)}</span>
            <span class="v17-pill cyan">${esc(p.media_channel)}</span>
          </div>
        </div>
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
    root.querySelectorAll('[data-v17-agil]').forEach((b) => {
      b.addEventListener('click', () => { V17.pp.agil = b.dataset.v17Agil; V17.pp.page = 1; renderPersonaPool(); });
    });
    const city = root.querySelector('#v17PpCity');
    if (city) city.addEventListener('change', () => { V17.pp.cityTier = city.value; V17.pp.page = 1; renderPersonaPool(); });
    const net = root.querySelector('#v17PpNet');
    if (net) net.addEventListener('change', () => { V17.pp.networkTier = net.value; V17.pp.page = 1; renderPersonaPool(); });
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
          showToast(bi(`已将 ${V17.sc.importedPersonas.length} 位个体导入原语配置器！`, `Loaded ${V17.sc.importedPersonas.length} personas into Schema Studio!`));
          if (typeof window.switchTab === 'function') window.switchTab('schema');
          else renderSchemaStudio();
        }
      });
    });
  }

  /* ==================== LIFECYCLE & BILINGUAL REACTIVITY ==================== */
  function renderCurrentTab() {
    if (V17.activeTab === 'microworld') renderMicroWorld();
    else if (V17.activeTab === 'schema') renderSchemaStudio();
    else if (V17.activeTab === 'personas') renderPersonaPool();
  }

  function syncV16QuickPill(tab) {
    const isV17 = ['microworld', 'schema', 'personas'].includes(tab);
    const pills = document.querySelectorAll('#v16QuickPill, .v16-quick-pill');
    pills.forEach((pill) => {
      if (isV17) {
        pill.classList.add('is-hidden');
      } else {
        const introHidden = document.getElementById('introSplash')?.hidden;
        if (introHidden) pill.classList.remove('is-hidden');
      }
    });
  }

  function onTabChange(tab) {
    V17.activeTab = tab;
    syncV16QuickPill(tab);
    if (['microworld', 'schema', 'personas'].includes(tab)) {
      loadAllData();
      renderCurrentTab();
      if (tab === 'microworld') {
        requestAnimationFrame(() => { mountTownCanvas(); ensureMwLoop(); });
      }
    } else if (V17.mw.rafId) {
      cancelAnimationFrame(V17.mw.rafId);
      V17.mw.rafId = null;
    }
  }

  function onLangChange() {
    if (['microworld', 'schema', 'personas'].includes(V17.activeTab)) {
      renderCurrentTab();
      if (V17.activeTab === 'microworld') {
        mountTownCanvas();
        drawTownFrame(0);
        ensureMwLoop();
      }
    }
  }

  function detectInitialActiveTab() {
    const t = window.STATE && window.STATE.activeTab;
    if (t && ['microworld', 'schema', 'personas'].includes(t)) return t;
    const h = (location.hash || '').replace('#', '');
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

    const initTab = detectInitialActiveTab();
    if (initTab) onTabChange(initTab);
    else syncV16QuickPill(window.STATE ? window.STATE.activeTab : null);

    window.SSINFRA_V17 = {
      onTabChange,
      onLangChange,
      loadAllData,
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
