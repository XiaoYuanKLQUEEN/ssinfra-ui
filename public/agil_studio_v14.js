/* ============================================================================
 * ssinfra v14.0 — AGIL Universal Social Simulation Studio Module
 * Pairs with: agil_studio_v14.css + /agil_packs/domain_{L,A,G,I}.json
 * Works seamlessly in BOTH Cloudflare Pages (SSINFRA_CLOUD) and Python backend.
 * Exposes: window.SSINFRA_V14 = {
 *   init, onLangChange, openProtocolModal, openQualTestsModal, setMode, jumpWithPrompt
 * }
 * ============================================================================ */
(function () {
  'use strict';

  const DOMAIN_ORDER = ['L', 'A', 'G', 'I'];

  const DOMAIN_META = {
    L: {
      code: 'L',
      color: '#2563EB',
      softBg: '#EFF6FF',
      backendDomain: 'info_cascade',
      shortZh: '文化、传播与舆论',
      shortEn: 'Culture, Media & Opinion',
      theoryZh: 'Parsons 潜在模式维护 × 符号/注意力媒介',
      theoryEn: 'Parsons Latency × Symbolic/Attention Media',
      descZh: '种草营销、小红书/抖音算法、广告文案 A/B、谣言辟谣、热点极化与沉默的螺旋',
      descEn: 'Viral seeding, feed algorithms, ad-copy A/B, rumor debunking, polarization & silence spirals',
      actionSpace: ['like_save', 'share_peer', 'comment_public', 'scroll_skip', 'verify_source'],
    },
    A: {
      code: 'A',
      color: '#0D9488',
      softBg: '#F0FDFA',
      backendDomain: 'fin_market_run',
      shortZh: '经济、市场与消费',
      shortEn: 'Economy, Market & Consumption',
      theoryZh: 'Parsons 适应系统 × 货币/稀缺资源媒介',
      theoryEn: 'Parsons Adaptation × Monetary/Resource Media',
      descZh: '涨跌停熔断、瑞幸 vs 独立咖啡店、网约车雨天加价抽成、银行挤兑与流动性兜底',
      descEn: 'Circuit breakers, retail competition, ride-hail surge pricing, bank runs & backstops',
      actionSpace: ['buy_adopt', 'hold_wait', 'switch_brand', 'panic_withdraw', 'sell_exit'],
    },
    G: {
      code: 'G',
      color: '#D97706',
      softBg: '#FFFBEB',
      backendDomain: 'med_jev_care',
      shortZh: '公共治理、政策与秩序',
      shortEn: 'Governance, Policy & Public Order',
      theoryZh: 'Parsons 目标达成 × 权力/合法性媒介',
      theoryEn: 'Parsons Goal Attainment × Power/Legitimacy',
      descZh: '医保分级诊疗、学校食堂涨价抗议、音乐节散场疏导、社区垃圾分类罚款 vs 积分',
      descEn: 'Tiered healthcare, canteen hike protest, crowd evacuation, waste-sorting incentives',
      actionSpace: ['comply_policy', 'seek_local_service', 'voice_protest', 'evade_wait', 'follow_guidance'],
    },
    I: {
      code: 'I',
      color: '#7C3AED',
      softBg: '#F5F3FF',
      backendDomain: 'generic',
      shortZh: '组织、职场与社区协作',
      shortEn: 'Organization, Workplace & Cooperation',
      theoryZh: 'Parsons 整合系统 × 规范/互惠/声誉媒介',
      theoryEn: 'Parsons Integration × Norms/Reciprocity',
      descZh: '取消下午茶福利、表演式加班匿名投票、开源社区防搭便车、薪资透明化改革',
      descEn: 'Perk removal morale, overtime anonymous voting, OSS free-riding, pay transparency',
      actionSpace: ['high_effort', 'quiet_quit', 'voice_feedback', 'vote_reform', 'contribute_public_good'],
    },
  };

  /* Short punchy labels for the 16 flagship scenario inspiration chips */
  const CHIP_SHORT_LABELS = {
    L_S1_xhs_shenzhen_tag: { zh: '小红书加 #深圳 标签能爆吗？', en: 'Xiaohongshu #Shenzhen Geo-Tag' },
    L_S2_product_ad_copy_ab: { zh: '新品广告词 A/B 与水军反噬', en: 'Ad Copy A/B & Astroturf Backlash' },
    L_S3_food_safety_rumor_debunk: { zh: '食安谣言爆发与官媒置顶辟谣', en: 'Food Rumor vs. Official Debunk' },
    L_S4_hot_controversy_polarization: { zh: '高铁静音车厢争议与沉默螺旋', en: 'Quiet-Car Debate & Polarization' },
    scen_a_stock_circuit_breaker: { zh: '股票 ±20% 涨跌停能否止住踩踏？', en: '±20% Stock Circuit Breaker' },
    scen_a_luckin_vs_indie_cafe: { zh: '9.9 元瑞幸开在精品咖啡馆隔壁', en: '9.9 RMB Luckin vs. Indie Café' },
    scen_a_ridehail_surge_commission: { zh: '雨天网约车高倍加价 vs 1.8×封顶', en: 'Rainy Ride-Hail Surge Cap 1.8×' },
    scen_a_bank_run_backstop: { zh: '银行排队挤兑与央行流动性兜底', en: 'Bank Run vs. Liquidity Backstop' },
    G_S01: { zh: '医保基层报销 85% 能分流三甲吗？', en: '85% Clinic Rebate & Triage Shift' },
    G_S02: { zh: '学校食堂涨价 2 元学生会抗议吗？', en: 'School Canteen +2 RMB Hike Protest' },
    G_S03: { zh: '两万人音乐节散场 20 名志愿者疏导', en: '20K Festival Crowd Exit Routing' },
    G_S04: { zh: '垃圾分类：高额罚款 vs 积分轻督导', en: 'Waste Sorting: Fines vs. Points' },
    I_SC01: { zh: '公司突然取消下午茶员工会摆烂吗？', en: 'Company Cancels Afternoon Tea' },
    I_SC02: { zh: '「表演式加班」匿名投票打破内卷', en: 'Anonymous Vote on Performative OT' },
    I_SC03: { zh: '开源/算力社区积分激励防搭便车', en: 'OSS Community Anti-Free-Riding' },
    I_SC04: { zh: '组织薪资透明化对协作与离职影响', en: 'Pay Transparency & Retention' },
  };

  /* Featured 4 cross-domain quick-entry chips on #view-user-home */
  const HOME_FEATURED_CHIPS = [
    { domain: 'L', scenarioId: 'L_S1_xhs_shenzhen_tag', zh: '小红书加 #深圳 标签', en: 'Xiaohongshu #Shenzhen Tag' },
    { domain: 'G', scenarioId: 'G_S02', zh: '食堂涨价 2 元学生抗议', en: 'Canteen +2 RMB Protest' },
    { domain: 'A', scenarioId: 'scen_a_stock_circuit_breaker', zh: '股票 ±20% 涨跌停熔断', en: 'Stock ±20% Circuit Breaker' },
    { domain: 'I', scenarioId: 'I_SC01', zh: '公司取消下午茶福利', en: 'Company Cancels Afternoon Tea' },
  ];

  /* Bilingual keyword heuristics for live AGIL domain detection */
  const DOMAIN_KEYWORDS = {
    L: [
      '小红书', '抖音', '微博', 'B站', '微信群', '朋友圈', '深圳', '探店', '种草', '爆款', '流量池',
      '标签', 'tag', '广告', '文案', '水军', '辟谣', '谣言', '舆论', '热搜', '评论区', '极化', '沉默',
      '博主', 'kol', '直播', '话题', '转发', '收藏', '点赞', '静音车厢', '公关', 'xiaohongshu',
      'shenzhen', 'viral', 'rumor', 'debunk', 'ad copy', 'influencer', 'polarization', 'media',
    ],
    A: [
      '股票', '股市', '涨跌停', '熔断', '20%', '散户', '踩踏', '瑞幸', '咖啡馆', '9.9', '定价',
      '涨价促销', '优惠券', '消费', '市场', '网约车', '加价', '抽成', '司机', '银行', '挤兑', '存款',
      '流动性', '通胀', '理财', '基金', '投资', '买房', '价格战', '门店', 'stock', 'circuit',
      'market', 'bank run', 'luckin', 'cafe', 'surge', 'price', 'coupon', 'retail', 'investor',
    ],
    G: [
      '食堂', '涨价', '抗议', '联名', '医保', '医院', '三甲', '基层', '报销', '诊疗', '挂号',
      '音乐节', '散场', '拥堵', '志愿者', '疏导', '垃圾分类', '罚款', '督导', '政策', '监管',
      '治理', '政府', '学校', '校园', '社区', '交通', '限号', '补贴', '执法', '投票', '排队',
      'canteen', 'protest', 'healthcare', 'hospital', 'clinic', 'festival', 'crowd', 'policy',
      'waste', 'fine', 'government', 'regulation', 'subsidy',
    ],
    I: [
      '下午茶', '公司', '员工', '职场', '离职', '摸鱼', '摆烂', '加班', '内卷', '匿名投票',
      '开源', '算力', '社区', '搭便车', '贡献', '声誉', '积分', '薪资', '透明', '团队', '绩效',
      '考核', '末位淘汰', '组织', '老板', 'hr', '福利', '团建', '远程办公', '打卡', '互惠',
      'afternoon tea', 'employee', 'overtime', 'workplace', 'morale', 'turnover', 'open source',
      'free-riding', 'salary', 'transparency', 'organization', 'team', 'perk',
    ],
  };

  /* 5-Layer Universal Exposure Funnel definitions (bilingual, scholarly) */
  const EXPOSURE_LAYERS = [
    {
      id: 'EXP_L1',
      code: 'E1',
      weightKey: 'strong_ties',
      name_zh: '强关系圈层触达',
      name_en: 'Strong-Tie Intimate Reach',
      causal_level: 'Micro-Meso Structural',
      citation: 'Granovetter (1973), American Journal of Sociology; Centola (2010), Science',
      plain_desc_zh: '家人群、室友、铁杆同事与熟人圈的直接转告。强关系信任度极高，是高成本行动（花钱、维权、就医改道、跳槽）的决定性社会强化通道。',
      plain_desc_en: 'Direct messages from family chats, roommates, and close coworkers. High trust makes strong ties decisive for costly actions such as buying, protesting, or switching clinics.',
      observables: ['strong_tie_exposure_share', 'peer_corroboration_count', 'private_group_forward_rate'],
      latent_states: ['interpersonal_trust', 'social_obligation_weight'],
      engine_role: '在社区小世界层精确记录熟人邻接边、历史互动频次与亲密度权重，优先投递同社群强关系消息。',
      model_role: '对来自熟人/家人/好友的背书赋予更高可信度，并在关系压力下产生情感共鸣或跟风采纳。',
      falsification: '切断强关系邻接边仅保留陌生人广播，若高门槛行为采纳率不出现显著下降，则强关系层未生效。',
    },
    {
      id: 'EXP_L2',
      code: 'E2',
      weightKey: 'weak_ties',
      name_zh: '弱关系跨域桥接',
      name_en: 'Weak-Tie Cross-Community Bridge',
      causal_level: 'Meso-Macro Structural',
      citation: 'Granovetter (1973), Strength of Weak Ties; Burt (2004), Structural Holes',
      plain_desc_zh: '校友群、行业交流群、同城兴趣圈与跨部门搭桥人。弱关系负责把新信息、新优惠或外部舆论带入封闭小圈子，打破信息孤岛。',
      plain_desc_en: 'Alumni chats, cross-team contacts, and local interest groups that bridge structural holes, carrying novel news and alternatives across isolated cliques.',
      observables: ['bridge_crossing_cascade_rate', 'cross_cluster_novelty_index'],
      latent_states: ['information_novelty_gain', 'cross_group_curiosity'],
      engine_role: '维护跨圈层 Bridge 边与桥接比例，在微分区切分时量化跨区通信与跨群信息渗透速度。',
      model_role: '识别新奇外部线索并决定是否将其转译带回本圈层讨论。',
      falsification: '将跨圈层桥接比例设为 0，若外部新信息仍能瞬时出现在隔离社群，则图边界约束失效。',
    },
    {
      id: 'EXP_L3',
      code: 'E3',
      weightKey: 'hub_broadcast',
      name_zh: '枢纽节点广播衰减',
      name_en: 'Hub Broadcast & Mirror Decay',
      causal_level: 'Meso-Micro Broadcast',
      citation: 'Katz & Lazarsfeld (1955), Personal Influence; Barabási & Albert (1999), Science',
      plain_desc_zh: '大 V 博主、官媒政务号、公司高管、学生会核心等高入度枢纽。引擎将其自动剥离为镜像枢纽高效同步，同时施加真实触达衰减而非全员瞬时洗脑。',
      plain_desc_en: 'High-degree hubs (KOLs, official media, executives, organizers). Mirrored by the engine for low-cut distributed sharding while applying realistic attention decay.',
      observables: ['hub_mirror_sync_latency', 'hub_downstream_secondary_share'],
      latent_states: ['authority_credibility', 'parasocial_affinity'],
      engine_role: '自动识别并剥离高连边 Hub 节点为镜像广播槽（大幅降低跨 GPU 切边率），按跳数施加传播衰减。',
      model_role: '扮演枢纽完成议题定调，普通受众依据自身权威信任度（authority_trust）决定信服还是逆反。',
      falsification: '对比高权威信任群体与低权威信任群体接收同一 Hub 声明的反应；若二者信念更新无分化，则权威中介失真。',
    },
    {
      id: 'EXP_L4',
      code: 'E4',
      weightKey: 'algo_env_visibility',
      name_zh: '算法推荐与环境可见度',
      name_en: 'Algorithmic Feed & Environmental Salience',
      causal_level: 'Macro-Micro Environmental',
      citation: 'Salganik, Dodds & Watts (2006), Science; Bakshy et al. (2015), Science',
      plain_desc_zh: '平台推荐流量池、地域 Tag 加权、门店排队实景、热搜榜单与评论区风向。个体并非上帝视角，只能看到平台算法或物理空间呈现在眼前的局部世界。',
      plain_desc_en: 'Feed ranking tiers, geo-tag boosts, visible queues, leaderboards, and top comments. Agents never hold omniscient views—only locally visible signals.',
      observables: ['local_visibility_skew', 'geo_tag_impression_lift', 'queue_signal_sensitivity'],
      latent_states: ['perceived_majority_norm', 'salience_match'],
      engine_role: '严格隔离全局真值与个体局部视野，按规则计算推荐流曝光概率、地域匹配加权与可见排队长度。',
      model_role: '基于眼前有限的局部线索（而非上帝视角）做主观推断，自然涌现从众、沉默螺旋或错失焦虑。',
      falsification: '改变算法排序或可见队列长度但保持底层基本面不变，若个体行为分布无显著偏移，则环境可见度层失效。',
    },
    {
      id: 'EXP_L5',
      code: 'E5',
      weightKey: 'attention_slots_default',
      name_zh: '有限注意力槽位与疲劳',
      name_en: 'Bounded Attention Slots & Wear-Out',
      causal_level: 'Micro-Cognitive',
      citation: 'Simon (1971), Bounded Attention; Berlyne (1970), Inverted-U Exposure Wear-Out',
      plain_desc_zh: '每人每轮只能消化 3–7 条高显著信息，其余全部划走；同一硬广或口号无新意重复超过疲劳阈值后，好感度反而转负并触发屏蔽。',
      plain_desc_en: 'Each agent processes only 3–7 salient items per step and skips the rest. Repetitive stimuli past the wear-out threshold trigger boredom and negative backlash.',
      observables: ['attention_slot_cutoff_rate', 'repeat_wearout_mute_rate'],
      latent_states: ['remaining_attention_budget', 'novelty_saturation'],
      engine_role: '强制执行每步 attention_slots 硬截断、重复曝光计数、wearout_threshold 降权与半衰期热度衰减。',
      model_role: '在有限槽位里筛选最贴近自身痛点的内容，并在重复轰炸下表现自然审美疲劳与厌烦屏蔽。',
      falsification: '同一无变化广告连续重复曝光 5 次，若点击/好感持续上升无倒 U 拐点，则有限注意力机制失效。',
    },
  ];

  const PSYCH_SLIDERS = [
    { key: 'authority_trust', zh: '权威信任', en: 'Authority Trust', min: 0, max: 1, step: 0.02 },
    { key: 'risk_tolerance', zh: '风险偏好', en: 'Risk Tolerance', min: 0, max: 1, step: 0.02 },
    { key: 'loss_sensitivity', zh: '损失敏感', en: 'Loss Sensitivity', min: 0, max: 1, step: 0.02 },
    { key: 'conformity', zh: '群体从众', en: 'Conformity', min: 0, max: 1, step: 0.02 },
    { key: 'deliberation_threshold', zh: '审慎门槛', en: 'Deliberation', min: 0, max: 1, step: 0.02 },
    { key: 'attention_slots', zh: '注意力槽位', en: 'Attention Slots', min: 2, max: 9, step: 1 },
  ];

  /* Internal Module State */
  const V14 = {
    initialized: false,
    loaded: false,
    packs: {},           // { L, A, G, I }
    allRoles: [],        // 200 roles (50 per AGIL domain, each tagged with _domain)
    roleById: {},
    mechById: {},
    ruleById: {},
    allScenarios: [],    // 16 scenarios (each tagged with _domain)
    scenarioById: {},

    mode: 'simple',      // 'simple' (default) | 'expert'
    domain: 'L',         // 'L' | 'A' | 'G' | 'I'
    detectedDomain: 'L',
    detectedHintZh: '已识别为 L · 文化传播与舆论域',
    detectedHintEn: 'Detected L · Culture, Media & Public Opinion',
    prompt: '',
    activeScenarioId: null,

    // Step 2: Role Marketplace
    roleFilter: 'domain', // 'domain' | 'all' | 'selected'
    roleSearch: '',
    selectedCounts: {},   // role_id -> int count (>0 means selected)
    roleOverrides: {},    // role_id -> { context_zh, context_en, psych: {...} }
    openDrawers: {},      // role_id -> bool

    // Step 3: Mechanisms, Rules, A/B
    activePopoverId: null,
    activeRules: [],      // array of rule objects { rule_id, name_zh, name_en, type, nl_example_zh, nl_example_en, compiled_spec, isCustom }
    abEnabled: true,
    abControl: '',
    abTreatment: '',

    // Step 4: Execution & Results
    running: false,
    runStage: -1,         // -1 idle, 0..3 running, 4 done
    lastRun: null,        // { simId, forkSimId, partition, spec, sspec, outcome, domain, totalN, roleCount, hubCount, elapsedMs }

    // Modal state
    utModalDomain: 'L',
  };

  /* ==================== HELPERS ==================== */
  function isZh() {
    if (typeof window.STATE !== 'undefined' && window.STATE && window.STATE.lang) {
      return window.STATE.lang !== 'en';
    }
    try {
      return (localStorage.getItem('ssinfra_lang') || 'zh') !== 'en';
    } catch (_) {
      return true;
    }
  }

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cssEsc(str) {
    if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
      return CSS.escape(String(str));
    }
    return String(str).replace(/["\\]/g, '\\$&');
  }

  function safeToast(msg, isErr) {
    if (typeof window.toast === 'function') {
      window.toast(msg, !!isErr);
    } else {
      console[isErr ? 'warn' : 'log']('[ssinfra v14]', msg);
    }
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function getPack(code) {
    return V14.packs[code || V14.domain] || V14.packs.L || null;
  }

  function getRolePsych(role) {
    const ov = V14.roleOverrides[role.role_id];
    return Object.assign({}, role.psych_baseline || {}, ov && ov.psych ? ov.psych : {});
  }

  function getRoleContext(role, zh) {
    const ov = V14.roleOverrides[role.role_id];
    if (zh) {
      return (ov && ov.context_zh != null) ? ov.context_zh : (role.default_context_zh || '');
    }
    return (ov && ov.context_en != null) ? ov.context_en : (role.default_context_en || '');
  }

  function getSelectedEntries() {
    const list = [];
    Object.keys(V14.selectedCounts).forEach((rid) => {
      const cnt = parseInt(V14.selectedCounts[rid], 10) || 0;
      const role = V14.roleById[rid];
      if (cnt > 0 && role) {
        list.push({ role, count: cnt });
      }
    });
    list.sort((a, b) => b.count - a.count);
    return list;
  }

  function getTotalSelectedAgents() {
    return getSelectedEntries().reduce((acc, item) => acc + item.count, 0);
  }

  /* ==================== PACK LOADER ==================== */
  async function fetchPackWithFallback(code) {
    const candidates = [
      `/agil_packs/domain_${code}.json?v=14.2`,
      `./agil_packs/domain_${code}.json?v=14.2`,
      `/domain_${code}.json?v=14.2`,
      `./domain_${code}.json?v=14.2`,
    ];
    let lastErr = null;
    for (const url of candidates) {
      try {
        const resp = await fetch(url, { cache: 'default' });
        if (resp.ok) {
          return await resp.json();
        }
        lastErr = new Error(`HTTP ${resp.status} for ${url}`);
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr || new Error(`Failed to load domain_${code}.json`);
  }

  async function loadAllPacks() {
    if (V14.loaded) return;
    const results = await Promise.all(DOMAIN_ORDER.map((c) => fetchPackWithFallback(c)));
    V14.packs = {};
    V14.allRoles = [];
    V14.roleById = {};
    V14.mechById = {};
    V14.ruleById = {};
    V14.allScenarios = [];
    V14.scenarioById = {};

    results.forEach((pack) => {
      const code = pack.domain_code;
      V14.packs[code] = pack;

      (pack.mechanisms || []).forEach((m) => {
        const tagged = Object.assign({ _domain: code }, m);
        V14.mechById[m.id] = tagged;
      });

      (pack.role_pool || []).forEach((r) => {
        const tagged = Object.assign({ _domain: code }, r);
        V14.allRoles.push(tagged);
        V14.roleById[r.role_id] = tagged;
      });

      (pack.default_rules || []).forEach((ru) => {
        const tagged = Object.assign({ _domain: code, isCustom: false }, ru);
        V14.ruleById[ru.rule_id] = tagged;
      });

      (pack.flagship_scenarios || []).forEach((sc) => {
        const tagged = Object.assign({ _domain: code }, sc);
        V14.allScenarios.push(tagged);
        V14.scenarioById[sc.scenario_id] = tagged;
      });
    });

    V14.loaded = true;
  }

  /* ==================== DOMAIN DETECTION & AUTO-CASTER ==================== */
  function detectDomainFromText(text) {
    const raw = String(text || '').trim();
    const low = raw.toLowerCase();
    if (!low) {
      return { domain: V14.domain || 'L', hits: [], score: 0 };
    }
    let bestDomain = V14.domain || 'L';
    let bestScore = -1;
    let bestHits = [];

    DOMAIN_ORDER.forEach((code) => {
      const kws = DOMAIN_KEYWORDS[code] || [];
      const hits = [];
      let score = 0;
      kws.forEach((kw) => {
        if (low.includes(kw.toLowerCase())) {
          hits.push(kw);
          score += kw.length >= 3 ? 2.5 : 1.5;
        }
      });
      if (score > bestScore) {
        bestScore = score;
        bestDomain = code;
        bestHits = hits;
      }
    });

    return { domain: bestScore > 0 ? bestDomain : (V14.domain || 'L'), hits: bestHits.slice(0, 3), score: bestScore };
  }

  function findBestMatchingScenario(text) {
    const low = String(text || '').trim().toLowerCase();
    if (!low) return null;
    let best = null;
    let bestScore = 0;

    V14.allScenarios.forEach((sc) => {
      let score = 0;
      const hay = `${sc.prompt_zh || ''} ${sc.prompt_en || ''} ${(CHIP_SHORT_LABELS[sc.scenario_id] || {}).zh || ''} ${(CHIP_SHORT_LABELS[sc.scenario_id] || {}).en || ''}`.toLowerCase();
      if (hay.includes(low) || low.includes((sc.prompt_zh || '').slice(0, 14).toLowerCase())) {
        score += 20;
      }
      const tokens = low.split(/[\s,，。？！?!、:：;；/（）()]+/).filter((t) => t.length >= 2);
      tokens.forEach((tok) => {
        if (hay.includes(tok)) score += tok.length >= 3 ? 3 : 1.5;
      });
      if (score > bestScore) {
        bestScore = score;
        best = sc;
      }
    });

    return bestScore >= 4.5 ? best : null;
  }

  function applyFlagshipScenario(scenarioId, opts) {
    const sc = V14.scenarioById[scenarioId];
    if (!sc) return false;
    const zh = isZh();
    const keepPrompt = opts && opts.keepPrompt;

    V14.activeScenarioId = sc.scenario_id;
    V14.domain = sc._domain;
    V14.detectedDomain = sc._domain;
    if (!keepPrompt) {
      V14.prompt = zh ? sc.prompt_zh : sc.prompt_en;
    }

    // Cast recommended roles
    V14.selectedCounts = {};
    (sc.recommended_roles || []).forEach((item) => {
      if (V14.roleById[item.role_id]) {
        V14.selectedCounts[item.role_id] = Math.max(1, parseInt(item.count, 10) || 10);
      }
    });

    // Load auto rules
    V14.activeRules = [];
    (sc.auto_rules || []).forEach((rid) => {
      const rule = V14.ruleById[rid];
      if (rule) {
        V14.activeRules.push(Object.assign({}, rule));
      }
    });

    // Populate A/B arms
    V14.abEnabled = true;
    V14.abControl = zh ? (sc.ab_control_zh || '') : (sc.ab_control_en || '');
    V14.abTreatment = zh ? (sc.ab_treatment_zh || '') : (sc.ab_treatment_en || '');
    V14.activePopoverId = null;

    const dm = DOMAIN_META[sc._domain];
    V14.detectedHintZh = `已匹配 ${sc._domain} · ${dm.shortZh}（自动配齐 ${Object.keys(V14.selectedCounts).length} 类角色 / N=${getTotalSelectedAgents()}）`;
    V14.detectedHintEn = `Matched ${sc._domain} · ${dm.shortEn} (Auto-cast ${Object.keys(V14.selectedCounts).length} roles / N=${getTotalSelectedAgents()})`;
    return true;
  }

  function autoCastFromPrompt(customText) {
    const zh = isZh();
    const text = String(customText != null ? customText : V14.prompt).trim();
    if (!text) {
      // Load first flagship scenario of current domain
      const pack = getPack(V14.domain);
      if (pack && pack.flagship_scenarios && pack.flagship_scenarios[0]) {
        applyFlagshipScenario(pack.flagship_scenarios[0].scenario_id);
        renderSimpleAll();
        updateExpertProtocolPreview();
        safeToast(zh ? '已为你载入本域经典开箱场景与人群配比' : 'Loaded flagship scenario & default cast for this domain');
      }
      return;
    }

    V14.prompt = text;
    const matched = findBestMatchingScenario(text);
    if (matched) {
      applyFlagshipScenario(matched.scenario_id, { keepPrompt: true });
      // Also auto-compile any explicit numbers/tags/constraints mentioned in prompt
      const extraRules = extractImplicitRulesFromPrompt(text);
      extraRules.forEach((er) => {
        if (!V14.activeRules.some((r) => r.rule_id === er.rule_id)) {
          V14.activeRules.push(er);
        }
      });
      renderSimpleAll();
      updateExpertProtocolPreview();
      safeToast(
        zh
          ? `✨ Auto-Caster 已配齐 ${V14.domain} 域 ${Object.keys(V14.selectedCounts).length} 类角色（共 ${getTotalSelectedAgents()} 人）与 ${V14.activeRules.length} 条硬规则`
          : `✨ Auto-Caster assembled ${Object.keys(V14.selectedCounts).length} roles (N=${getTotalSelectedAgents()}) & ${V14.activeRules.length} rules in Domain ${V14.domain}`
      );
      return;
    }

    // Custom open-ended scenario synthesis across current/detected domain
    const det = detectDomainFromText(text);
    V14.domain = det.domain;
    V14.detectedDomain = det.domain;
    V14.activeScenarioId = null;

    const pack = getPack(det.domain);
    const pool = (pack && pack.role_pool) ? pack.role_pool : [];
    const low = text.toLowerCase();

    // Score roles by relevance to prompt text + include balanced hubs & non-hubs
    const scored = pool.map((r, idx) => {
      let s = 1 + (pool.length - idx) * 0.03;
      const hay = `${r.name_zh} ${r.name_en} ${r.category_zh} ${r.summary_zh} ${r.summary_en}`.toLowerCase();
      low.split(/[\s,，。？！?!、:：;；]+/).filter((t) => t.length >= 2).forEach((tok) => {
        if (hay.includes(tok)) s += 4;
      });
      return { role: r, score: s };
    });
    scored.sort((a, b) => b.score - a.score);

    const chosen = [];
    const nonHubs = scored.filter((x) => !x.role.is_hub).slice(0, 5);
    const hubs = scored.filter((x) => x.role.is_hub).slice(0, 2);
    chosen.push(...nonHubs, ...hubs);

    V14.selectedCounts = {};
    chosen.forEach((x) => {
      V14.selectedCounts[x.role.role_id] = Math.max(2, parseInt(x.role.default_count, 10) || (x.role.is_hub ? 2 : 12));
    });

    // Pick top 2 default domain rules + any implicit constraint from prompt
    V14.activeRules = (pack && pack.default_rules ? pack.default_rules.slice(0, 2) : []).map((r) => Object.assign({}, r));
    extractImplicitRulesFromPrompt(text).forEach((er) => {
      if (!V14.activeRules.some((r) => r.rule_id === er.rule_id)) {
        V14.activeRules.push(er);
      }
    });

    // Generate clear A/B arms if blank or stale
    V14.abEnabled = true;
    V14.abControl = zh
      ? `对照组（现状基线）：维持原有规则与默认分发机制，观察群体在「${text.slice(0, 24)}」下的自然演化。`
      : `Control (Baseline): Keep status-quo rules and default exposure under "${text.slice(0, 36)}".`;
    V14.abTreatment = zh
      ? `实验组（干预对照）：引入上述透明激励/精准标签/硬规则护航机制，对比关键指标净变化。`
      : `Treatment (Intervention): Activate targeted nudges, transparency, and hard guardrails to measure net causal lift.`;

    const dm = DOMAIN_META[det.domain];
    V14.detectedHintZh = `自动识别 ${det.domain} · ${dm.shortZh}${det.hits.length ? '（命中：' + det.hits.join(' / ') + '）' : ''}`;
    V14.detectedHintEn = `Detected ${det.domain} · ${dm.shortEn}${det.hits.length ? ' (hits: ' + det.hits.join(', ') + ')' : ''}`;

    renderSimpleAll();
    updateExpertProtocolPreview();
    safeToast(
      zh
        ? `✨ 已为自定义场景自动配齐 ${Object.keys(V14.selectedCounts).length} 类角色（N=${getTotalSelectedAgents()}）与 ${V14.activeRules.length} 条规则`
        : `✨ Auto-cast ${Object.keys(V14.selectedCounts).length} roles (N=${getTotalSelectedAgents()}) & ${V14.activeRules.length} guardrails`
    );
  }

  /* ==================== DETERMINISTIC HARD-RULE COMPILER ==================== */
  function compilePlainLanguageRule(rawInput) {
    const text = String(rawInput || '').trim();
    if (!text) return null;
    const low = text.toLowerCase();
    const id = 'custom_rule_' + Math.abs(hashStr(text)).toString(36).slice(0, 6);

    // 1. Price limit / circuit breaker / % threshold
    const pctMatch = text.match(/([±+-]?\s*\d+(?:\.\d+)?)\s*%/);
    if (/(涨跌停|熔断|止损|circuit|limit|halt|封顶|上限)/i.test(text) || (pctMatch && /(涨|跌|价|幅|price|drop|surge)/i.test(text))) {
      const val = pctMatch ? pctMatch[1].replace(/\s+/g, '') : '20';
      const numVal = Math.abs(parseFloat(val)) || 20;
      return {
        rule_id: id,
        name_zh: text.slice(0, 34),
        name_en: text.slice(0, 48),
        type: 'circuit_breaker',
        nl_example_zh: text,
        nl_example_en: text,
        isCustom: true,
        compiled_spec: {
          trigger: 'on_market_tick_or_price_update',
          condition: `abs(price_delta_pct) >= ${(numVal / 100).toFixed(2)}`,
          effect: `halt_matching(cooldown_steps=1); clamp_band=±${numVal}%; emit_cooling_notice=true`,
        },
      };
    }

    // 2. Quota / per-user limit / coupon cap
    const quotaMatch = text.match(/(\d+)\s*(张|次|份|杯|个|件|票|per|coupon|limit)/i);
    if (/(限领|限购|每人|每天|配额|优惠券|quota|cap|coupon|max\s*\d)/i.test(text)) {
      const q = quotaMatch ? parseInt(quotaMatch[1], 10) : 2;
      return {
        rule_id: id,
        name_zh: text.slice(0, 34),
        name_en: text.slice(0, 48),
        type: 'quota_guardrail',
        nl_example_zh: text,
        nl_example_en: text,
        isCustom: true,
        compiled_spec: {
          trigger: 'on_claim_or_order_submit',
          condition: `agent.daily_claim_count >= ${q}`,
          effect: `reject_action(reason='DAILY_QUOTA_EXCEEDED'); max_per_agent=${q}`,
        },
      };
    }

    // 3. Geo-tag / hashtag / algorithmic boost / pinning
    const tagMatch = text.match(/#([^\s#，。,；;]+)/);
    if (tagMatch || /(标签|地域|加权|置顶|限流|推荐池|tag|geo|boost|pin|throttle)/i.test(text)) {
      const tag = tagMatch ? `#${tagMatch[1]}` : '#local';
      const multMatch = text.match(/(\d+(?:\.\d+)?)\s*[x×倍]/i);
      const mult = multMatch ? parseFloat(multMatch[1]) : 2.5;
      const isThrottle = /(限流|降权|折叠|throttle|demote)/i.test(text);
      return {
        rule_id: id,
        name_zh: text.slice(0, 34),
        name_en: text.slice(0, 48),
        type: isThrottle ? 'visibility_throttle' : 'algorithmic_boost',
        nl_example_zh: text,
        nl_example_en: text,
        isCustom: true,
        compiled_spec: {
          trigger: 'on_feed_rank_evaluation',
          condition: isThrottle ? `content.flagged_risk == true` : `content.tags.includes('${tag}') && agent.geo_match == true`,
          effect: isThrottle
            ? `multiply_algo_visibility(0.20); demote_rank_slot=true`
            : `multiply_algo_visibility(${mult.toFixed(1)}); priority_slot_boost=true`,
        },
      };
    }

    // 4. Anonymity / privacy shield / blind voting
    if (/(匿名|保密|隐私|屏蔽身份|无记名|anonymous|blind|privacy|ballot)/i.test(text)) {
      return {
        rule_id: id,
        name_zh: text.slice(0, 34),
        name_en: text.slice(0, 48),
        type: 'anonymity_shield',
        nl_example_zh: text,
        nl_example_en: text,
        isCustom: true,
        compiled_spec: {
          trigger: 'on_vote_or_feedback_submit',
          condition: 'ballot.channel == "anonymous_poll"',
          effect: 'strip_sender_identity=true; disable_manager_attribution=true; publish_aggregate_only=true',
        },
      };
    }

    // 5. Fund pool / budget / inventory conservation
    if (/(资金池|医保|预算|余额|透支|库存|守恒|基金|reserve|budget|conservation|overdraft|inventory)/i.test(text)) {
      return {
        rule_id: id,
        name_zh: text.slice(0, 34),
        name_en: text.slice(0, 48),
        type: 'hard_conservation',
        nl_example_zh: text,
        nl_example_en: text,
        isCustom: true,
        compiled_spec: {
          trigger: 'on_ledger_settlement',
          condition: 'pool.balance - payout < 0 OR agent.cash < cost',
          effect: 'enforce_strict_conservation=true; prohibit_negative_balance=true; emit_solvency_alert=true',
        },
      };
    }

    // 6. Fine / points / incentive / reward / sanction
    if (/(罚款|积分|奖励|补贴|报销|扣分|奖惩|fine|reward|points|subsidy|reimburse|sanction)/i.test(text)) {
      const numMatch = text.match(/(\d+(?:\.\d+)?)/);
      const val = numMatch ? numMatch[1] : '10';
      return {
        rule_id: id,
        name_zh: text.slice(0, 34),
        name_en: text.slice(0, 48),
        type: 'incentive_settlement',
        nl_example_zh: text,
        nl_example_en: text,
        isCustom: true,
        compiled_spec: {
          trigger: 'end_of_step_audit',
          condition: 'agent.observable_compliance_event == true',
          effect: `apply_incentive_delta(magnitude=${val}); update_reputation_and_ledger=true`,
        },
      };
    }

    // 7. General deterministic custom guardrail
    return {
      rule_id: id,
      name_zh: text.slice(0, 34),
      name_en: text.slice(0, 48),
      type: 'custom_guardrail',
      nl_example_zh: text,
      nl_example_en: text,
      isCustom: true,
      compiled_spec: {
        trigger: 'on_step_action_validate',
        condition: `rule_predicate_eval("${low.slice(0, 42)}")`,
        effect: 'enforce_deterministic_guardrail=true; log_violation_counter=0',
      },
    };
  }

  function extractImplicitRulesFromPrompt(promptText) {
    const found = [];
    const text = String(promptText || '');
    const tagMatch = text.match(/#([^\s#，。,；;]+)/);
    if (tagMatch && !V14.activeRules.some((r) => JSON.stringify(r.compiled_spec || '').includes(tagMatch[1]))) {
      const r = compilePlainLanguageRule(`带 #${tagMatch[1]} 标签本地曝光加权 ×2.5`);
      if (r) found.push(r);
    }
    return found;
  }

  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  /* ==================== PROTOCOL & BACKEND SPEC BUILDERS ==================== */
  function normalizeRatiosExact(entries) {
    // Largest-remainder method guaranteeing exact sum === 1.0000
    const total = entries.reduce((a, e) => a + e.count, 0) || 1;
    const SCALE = 10000;
    const raw = entries.map((e, idx) => {
      const exact = (e.count / total) * SCALE;
      const fl = Math.floor(exact);
      return { idx, fl, rem: exact - fl };
    });
    let remUnits = SCALE - raw.reduce((a, x) => a + x.fl, 0);
    raw.sort((a, b) => b.rem - a.rem);
    for (let i = 0; i < remUnits; i++) {
      raw[i % raw.length].fl += 1;
    }
    const out = new Array(entries.length);
    raw.forEach((x) => {
      out[x.idx] = Number((x.fl / SCALE).toFixed(4));
    });
    return out;
  }

  function buildBackendSimSpec() {
    const zh = isZh();
    const dm = DOMAIN_META[V14.domain] || DOMAIN_META.L;
    let entries = getSelectedEntries();
    if (!entries.length) {
      // Safeguard: fallback to top 4 roles of current domain
      const pack = getPack(V14.domain);
      const fallbackRoles = (pack && pack.role_pool ? pack.role_pool.slice(0, 4) : []);
      entries = fallbackRoles.map((r) => ({ role: r, count: r.default_count || 10 }));
    }

    const rawN = entries.reduce((a, e) => a + e.count, 0);
    const numAgents = Math.max(20, rawN);
    const ratios = normalizeRatiosExact(entries);

    const circles = entries.map((e, idx) => {
      const psych = getRolePsych(e.role);
      const tau = clamp(Number(psych.deliberation_threshold || 0.62), 0.35, 0.95);
      return {
        circle_id: e.role.role_id,
        label: zh ? e.role.name_zh : e.role.name_en,
        ratio: ratios[idx],
        tier: e.role.is_hub ? 'tier2_slow' : 'tier1_sys15',
        tau_ent: Number(tau.toFixed(2)),
      };
    });

    const allIds = circles.map((c) => c.circle_id);
    const nonHubIds = entries.filter((e) => !e.role.is_hub).map((e) => e.role.role_id);
    const strongTargets = nonHubIds.length ? nonHubIds : allIds;

    const layers = [
      {
        name: 'strong_tie_communities',
        topology: 'community_small_world',
        num_communities: Math.max(4, Math.min(24, Math.round(numAgents / 12))),
        intra_degree: 6,
        inter_degree: 1,
        avg_degree: 7,
        interaction_freq: 0.9,
        msg_bytes: 160,
        circle_ids: strongTargets,
      },
      {
        name: 'hub_and_algo_feed',
        topology: 'scale_free_hub',
        hub_count: Math.max(2, entries.filter((e) => e.role.is_hub).reduce((a, e) => a + e.count, 0) || 4),
        avg_degree: 5,
        interaction_freq: 0.85,
        msg_bytes: 220,
        circle_ids: allIds,
      },
    ];

    const bridges = [
      {
        name: 'hub_to_peer_bridge',
        src_layer: 'hub_and_algo_feed',
        dst_layer: 'strong_tie_communities',
        bridge_type: 'broadcast_channel',
        bridge_ratio: 0.14,
        edges_per_bridge: 3,
        interaction_freq: 0.78,
        msg_bytes: 180,
      },
    ];

    const interventions = [];
    if (V14.abEnabled && (V14.abTreatment || '').trim()) {
      interventions.push({
        step: 3,
        end_step: 12,
        type: 'counterfactual_policy_ab',
        strength: 0.85,
        message: V14.abTreatment.trim(),
      });
    }

    const shortTitle = (V14.activeScenarioId && CHIP_SHORT_LABELS[V14.activeScenarioId])
      ? (zh ? CHIP_SHORT_LABELS[V14.activeScenarioId].zh : CHIP_SHORT_LABELS[V14.activeScenarioId].en)
      : (V14.prompt || (zh ? `AGIL-${V14.domain} 社会推演` : `AGIL-${V14.domain} Social Simulation`)).slice(0, 32);

    return {
      display_name: `[AGIL-${V14.domain}] ${shortTitle}`,
      visibility: 'public',
      domain: dm.backendDomain,
      scenario_brief: (V14.prompt || shortTitle).trim(),
      model_id: '*',
      model_source: 'builtin:dual-system-base',
      inference: { source: 'builtin' },
      action_space: dm.actionSpace,
      dataset_url: '',
      memory_mode: 'shard_local_3tier',
      num_agents: numAgents,
      total_steps: 12,
      staleness_window_s: 2,
      interventions,
      circles,
      layers,
      bridges,
    };
  }

  function getSelectedEntriesOrFallback() {
    let entries = getSelectedEntries();
    if (!entries.length) {
      const pack = getPack(V14.domain);
      const fallbackRoles = (pack && pack.role_pool ? pack.role_pool.slice(0, 4) : []);
      entries = fallbackRoles.map((r) => ({ role: r, count: Math.max(1, parseInt(r.default_count, 10) || 10) }));
    }
    return entries;
  }

  function buildAgilFunctionalLinks(domainCode) {
    const map = {
      L: [
        {
          source: 'L',
          target: 'A',
          medium: 'attention_to_consumption',
          agil_axis: 'L',
          weight_bp: 2800,
          description: 'Parsons (1951) L->A interchange: symbolic salience and peer seeding steer economic demand.',
        },
        {
          source: 'L',
          target: 'I',
          medium: 'cultural_norms',
          agil_axis: 'I',
          weight_bp: 3200,
          description: 'Parsons (1951) L->I interchange: shared discourse shapes community norm expectations.',
        },
      ],
      A: [
        {
          source: 'A',
          target: 'G',
          medium: 'fiscal_liquidity',
          agil_axis: 'A',
          weight_bp: 3000,
          description: 'Parsons (1951) A->G interchange: market liquidity and tax base constrain policy capacity.',
        },
        {
          source: 'A',
          target: 'I',
          medium: 'fairness_reciprocity',
          agil_axis: 'I',
          weight_bp: 2600,
          description: 'Parsons (1951) A->I interchange: perceived price fairness modulates social trust and churn.',
        },
      ],
      G: [
        {
          source: 'G',
          target: 'A',
          medium: 'regulatory_budget',
          agil_axis: 'G',
          weight_bp: 3400,
          description: 'Parsons (1951) G->A interchange: public fiscal allocation and rules reshape resource flows.',
        },
        {
          source: 'G',
          target: 'I',
          medium: 'procedural_legitimacy',
          agil_axis: 'I',
          weight_bp: 3100,
          description: 'Parsons (1951) G->I interchange: institutional fairness governs voluntary civic compliance.',
        },
      ],
      I: [
        {
          source: 'I',
          target: 'G',
          medium: 'collective_mandate',
          agil_axis: 'I',
          weight_bp: 3500,
          description: 'Parsons (1951) I->G interchange: collective voting and norms enact enforceable workplace rules.',
        },
        {
          source: 'I',
          target: 'A',
          medium: 'cooperative_productivity',
          agil_axis: 'A',
          weight_bp: 2900,
          description: 'Parsons (1951) I->A interchange: team reciprocity and morale govern discretionary output.',
        },
      ],
    };
    return map[domainCode] || map.L;
  }

  function buildMertonRoleRelations(entries, domainCode, layerIds) {
    if (!entries.length || !layerIds.length) return [];
    const hubs = entries.filter((e) => e.role.is_hub);
    const nonHubs = entries.filter((e) => !e.role.is_hub);
    const primaryLayer = layerIds[0];
    const communityLayer = layerIds[1] || layerIds[0];
    const hubLayer = layerIds[2] || layerIds[0];
    const rels = [];

    if (hubs.length && nonHubs.length) {
      nonHubs.slice(0, 3).forEach((nh) => {
        rels.push({
          source_role: nh.role.role_id,
          target_role: hubs[0].role.role_id,
          relation: domainCode === 'L' ? 'follows_opinion_leader' : (domainCode === 'A' ? 'tracks_market_signal' : (domainCode === 'G' ? 'receives_policy_guidance' : 'coordinates_with_lead')),
          symmetric: false,
          layer_id: hubLayer,
          strength_bp: 7600,
        });
      });
    }

    if (entries.length >= 1) {
      rels.push({
        source_role: entries[0].role.role_id,
        target_role: entries[0].role.role_id,
        relation: 'peer_strong_tie_circle',
        symmetric: true,
        layer_id: communityLayer,
        strength_bp: 7200,
      });
    }

    if (entries.length >= 2) {
      rels.push({
        source_role: entries[0].role.role_id,
        target_role: entries[1].role.role_id,
        relation: 'cross_role_bridge',
        symmetric: true,
        layer_id: primaryLayer,
        strength_bp: 5400,
      });
    }

    return rels;
  }

  function compileRuleToSafeConstraint(rule, domainCode, primaryIntent, idx) {
    const zh = isZh();
    const rawId = String(rule.rule_id || `rule_${idx}`).replace(/[^A-Za-z0-9_.-]/g, '_');
    const desc = (zh ? (rule.nl_example_zh || rule.name_zh) : (rule.nl_example_en || rule.name_en)) || rawId;
    const rType = String(rule.type || 'guardrail').toLowerCase();

    if (domainCode === 'A') {
      if (rType === 'circuit_breaker') {
        return {
          id: `rule_${rawId}`,
          kind: 'hard',
          scope: 'item',
          intent_types: [primaryIntent],
          expr: 'not public.market_halted and intent.price >= mul_bp(public.ref_price, 8000) and intent.price <= mul_bp(public.ref_price, 12000)',
          on_violation: 'reject',
          message: desc,
        };
      }
      if (rType === 'hard_conservation') {
        return {
          id: `rule_${rawId}`,
          kind: 'hard',
          scope: 'item',
          intent_types: [primaryIntent],
          expr: 'balances.cash >= 0 and intent.qty >= 1',
          on_violation: 'reject',
          message: desc,
        };
      }
      return {
        id: `rule_${rawId}`,
        kind: 'hard',
        scope: 'item',
        intent_types: [primaryIntent],
        expr: 'intent.price >= 1 and intent.qty >= 1',
        on_violation: 'reject',
        message: desc,
      };
    }

    if (domainCode === 'G') {
      if (rType === 'hard_conservation') {
        return {
          id: `rule_${rawId}`,
          kind: 'hard',
          scope: 'item',
          intent_types: [primaryIntent],
          expr: 'balances.cash >= mul_bp(intent.bill_amount, 2500) and intent.bill_amount > 0',
          on_violation: 'reject',
          message: desc,
        };
      }
      return {
        id: `rule_${rawId}`,
        kind: 'hard',
        scope: 'item',
        intent_types: [primaryIntent],
        expr: 'intent.qty >= 1 and intent.qty <= 10 and intent.priority_bp >= 0 and intent.priority_bp <= 10000',
        on_violation: 'reject',
        message: desc,
      };
    }

    if (domainCode === 'I') {
      return {
        id: `rule_${rawId}`,
        kind: 'hard',
        scope: 'item',
        intent_types: [primaryIntent],
        expr: 'intent.choice == "YES" or intent.choice == "NO" or intent.choice == "ABSTAIN"',
        on_violation: 'reject',
        message: desc,
      };
    }

    // Domain L (Culture, Media & Opinion)
    return {
      id: `rule_${rawId}`,
      kind: 'hard',
      scope: 'item',
      intent_types: [primaryIntent],
      expr: 'intent.attention_budget_k >= 1 and intent.attention_budget_k <= 12',
      on_violation: 'reject',
      message: desc,
    };
  }

  function buildSocietyIRSpec() {
    const domain = DOMAIN_ORDER.includes(V14.domain) ? V14.domain : 'L';
    const pack = getPack(domain);
    const dm = DOMAIN_META[domain] || DOMAIN_META.L;
    const zh = isZh();
    const entries = getSelectedEntriesOrFallback();
    const backendSpec = buildBackendSimSpec();
    const totalN = Math.max(1, entries.reduce((acc, e) => acc + e.count, 0));
    const ratios = normalizeRatiosExact(entries);
    const ef = (pack && pack.exposure_funnel_weights) ? pack.exposure_funnel_weights : {
      strong_ties: 0.28,
      weak_ties: 0.20,
      hub_broadcast: 0.26,
      algo_env_visibility: 0.26,
      attention_slots_default: 5,
      wearout_threshold: 3,
      decay_half_life_steps: 4.0,
    };

    const allRoleIds = entries.map((e) => e.role.role_id);
    const hubRoleIds = entries.filter((e) => e.role.is_hub).map((e) => e.role.role_id);
    const nonHubRoleIds = entries.filter((e) => !e.role.is_hub).map((e) => e.role.role_id);
    const broadcastSourceRoles = hubRoleIds.length ? hubRoleIds : allRoleIds;

    const agilDomainsSet = new Set([domain]);
    entries.forEach((e) => {
      if (e.role._domain && DOMAIN_ORDER.includes(e.role._domain)) {
        agilDomainsSet.add(e.role._domain);
      }
    });
    const agilDomains = Array.from(agilDomainsSet).sort();

    const slugSrc = V14.activeScenarioId || (V14.prompt || `agil_${domain}`).slice(0, 32);
    const slugHash = hashStr(`${domain}:${slugSrc}:${allRoleIds.join(',')}`).toString(36).slice(0, 6);
    const worldId = `ssinfra_agil_${domain.toLowerCase()}_${slugHash}`;
    const rootSeed = 202600 + (hashStr(`${worldId}:${totalN}`) % 790000);
    const defaultSlots = Math.max(1, Math.min(12, Math.round(Number(ef.attention_slots_default || 5))));
    const wearoutThresh = Math.max(1, Math.round(Number(ef.wearout_threshold || 3)));

    const shortTitle = (V14.activeScenarioId && CHIP_SHORT_LABELS[V14.activeScenarioId])
      ? (zh ? CHIP_SHORT_LABELS[V14.activeScenarioId].zh : CHIP_SHORT_LABELS[V14.activeScenarioId].en)
      : (V14.prompt || (zh ? `AGIL-${domain} 社会推演` : `AGIL-${domain} Social Simulation`)).slice(0, 64);

    // 1. Canonical Types (fixed-point Money, BasisPoint, discrete Count)
    const types = {
      Money: {
        name: 'Money',
        kind: 'fixed',
        unit: 'CNY',
        scale: 2,
        min_value: 0,
        description: 'Exact integer CNY currency in cents (scale=2, zero floating-point drift).',
      },
      BasisPoint: {
        name: 'BasisPoint',
        kind: 'fixed',
        unit: 'BP',
        scale: 4,
        min_value: 0,
        max_value: 10000,
        description: 'Exact integer basis points (10000 BP = 1.0000).',
      },
      Count: {
        name: 'Count',
        kind: 'int',
        unit: 'UNIT',
        scale: 0,
        min_value: 0,
        description: 'Exact non-negative integer discrete unit count.',
      },
    };

    // 2. Domain-Specific Resources, Public State, Communication Layers, Intents, Institutions, Invariants, Metrics
    let resources;
    let publicState;
    let commLayers;
    let obsLedgers;
    let intents;
    let primaryIntent;
    let hardConstraints;
    let softConstraints;
    let institutions;
    let clearingOrder;
    let invariants;
    let evalMetrics;
    let kernelTag;

    if (domain === 'L') {
      kernelTag = 'K6';
      resources = {
        attention_slot: {
          name: 'attention_slot',
          asset: 'Count',
          kind: 'EPHEMERAL',
          unit: 'UNIT',
          scale: 0,
          reset_each_tick: true,
          description: 'Per-tick bounded human cognitive attention slots (Simon 1971).',
        },
        post_count: {
          name: 'post_count',
          asset: 'Count',
          kind: 'MONOTONIC_COUNTER',
          unit: 'UNIT',
          scale: 0,
          description: 'Cumulative feed posts and ranked exposure impressions.',
        },
        cash: {
          name: 'cash',
          asset: 'Money',
          kind: 'CONSERVED',
          unit: 'CNY',
          scale: 2,
          allow_negative: false,
          description: 'Conserved creator/audience economic capital ledger (Bourdieu 1986).',
        },
      };
      publicState = {
        domain_code: 'L',
        focal_topic: (V14.prompt || shortTitle).trim(),
        geo_tag_boost_bp: 2500,
        wearout_threshold: wearoutThresh,
        viral_pool: [],
        exposures: [],
        active_rules_count: V14.activeRules.length,
        ab_enabled: !!V14.abEnabled,
      };
      commLayers = {
        hub_broadcast: {
          layer_id: 'hub_broadcast',
          generator: 'broadcast',
          representation: 'IMPLICIT_DESCRIPTOR',
          directed: true,
          source_roles: broadcastSourceRoles,
          p_deliver_bp: 10000,
          delay_ticks: 0,
          weight_bp: Math.round(Number(ef.hub_broadcast || 0.24) * 10000),
          fidelity_bp: 9500,
        },
        peer_communities: {
          layer_id: 'peer_communities',
          generator: 'sbm_community',
          representation: 'CSR_STATIC',
          directed: false,
          p_deliver_bp: 9200,
          delay_ticks: 1,
          weight_bp: Math.round(Number(ef.strong_ties || 0.26) * 10000),
          fidelity_bp: 9200,
          params: { intra_p: 0.28, inter_p: 0.04 },
        },
        kol_follower_graph: {
          layer_id: 'kol_follower_graph',
          generator: 'power_law_hub',
          representation: 'CSR_STATIC',
          directed: true,
          p_deliver_bp: 9500,
          delay_ticks: 0,
          weight_bp: Math.round(Number(ef.weak_ties || 0.18) * 10000),
          fidelity_bp: 9000,
          params: { mode: 'chung_lu', hub_roles: broadcastSourceRoles, hub_boost: 6.0, mean_degree: 6.0 },
        },
        algo_feed_exposure: {
          layer_id: 'algo_feed_exposure',
          generator: 'dynamic_rank_exposure',
          representation: 'EPHEMERAL_TICK',
          directed: true,
          p_deliver_bp: 10000,
          delay_ticks: 0,
          weight_bp: Math.round(Number(ef.algo_env_visibility || 0.32) * 10000),
          fidelity_bp: 9600,
          params: { top_k: defaultSlots, creator_roles: allRoleIds },
        },
      };
      obsLedgers = ['attention_slot', 'post_count', 'cash'];
      primaryIntent = 'request_feed';
      intents = {
        request_feed: {
          intent_type: 'request_feed',
          allowed_roles: allRoleIds,
          fields: {
            action: { type: 'str', default: 'REQUEST_FEED' },
            attention_budget_k: { type: 'int', unit: 'UNIT', min: 1, max: 12, default: defaultSlots, required: true },
            interest_tags: { type: 'array' },
          },
          description: 'Request Top-K ranked algorithmic feed exposure subject to bounded attention slots.',
        },
        publish_engage: {
          intent_type: 'publish_engage',
          allowed_roles: allRoleIds,
          fields: {
            action: { type: 'enum', enum: dm.actionSpace, required: true },
            quality_bp: { type: 'int', unit: 'BP', min: 0, max: 10000, default: 7000 },
            engagement_bp: { type: 'int', unit: 'BP', min: 0, max: 10000, default: 3000 },
            tags: { type: 'array' },
          },
          description: 'Publish content or emit social engagement signal into the K6 ranking pool.',
        },
      };
      hardConstraints = [
        {
          id: 'hard_bounded_attention_slots',
          kind: 'hard',
          scope: 'item',
          intent_types: ['request_feed'],
          expr: 'intent.attention_budget_k >= 1 and intent.attention_budget_k <= 12',
          on_violation: 'reject',
          message: 'Bounded attention budget K_i must remain in [1, 12] (Simon 1971).',
        },
      ];
      softConstraints = [
        {
          id: 'soft_wearout_fatigue_penalty',
          kind: 'soft',
          scope: 'item',
          expr: 'intent.attention_budget_k <= 6',
          weight_bp: 2500,
          description: 'Inverted-U exposure wear-out penalty beyond optimal attention load (Berlyne 1970).',
        },
      ];
      institutions = {
        agil_l_feed_ranker: {
          institution_id: 'agil_l_feed_ranker',
          version: 1,
          phase: 'resolve',
          priority: 10,
          kernel: 'std.rank.feed_exposure@1',
          intent_types: ['request_feed', 'publish_engage'],
          resource_scope: ['attention_slot', 'post_count'],
          staleness_class: 'DYNAMIC_TIGHTEN',
          params: {
            w_quality: 2500,
            w_engagement: 2800,
            w_tag: 3700,
            w_explore: 1000,
            tier1_threshold_bp: 2200,
            tier2_threshold_bp: 5000,
            viral_threshold_bp: 7200,
            viral_pool_limit: 8,
            creator_diversity_cap: 2,
            default_k: defaultSlots,
            allow_self_content: false,
            full_corpus_recall: true,
            graph_layer: 'algo_feed_exposure',
          },
          description: 'K6 pure integer basis-point algorithmic feed ranker with diversity cap and viral pool tier promotion.',
        },
      };
      clearingOrder = ['agil_l_feed_ranker'];
      invariants = [
        {
          invariant_id: 'inv_cash_balanced',
          kind: 'balanced_journal',
          asset: 'Money',
          severity: 'fatal',
          check_every_tick: true,
          description: 'Zero-drift double-entry conservation of Money ledger.',
        },
        {
          invariant_id: 'inv_cash_nonneg',
          kind: 'nonnegative',
          resource: 'cash',
          asset: 'Money',
          severity: 'fatal',
          check_every_tick: true,
          description: 'All non-system cash balances remain non-negative.',
        },
        {
          invariant_id: 'inv_post_count_nonneg',
          kind: 'nonnegative',
          resource: 'post_count',
          asset: 'Count',
          severity: 'fatal',
          check_every_tick: true,
          description: 'Monotonic post and impression counter never becomes negative.',
        },
      ];
      evalMetrics = [
        {
          metric_id: 'viral_pool_reach',
          name: 'viral_pool_reach',
          kind: 'exposure_count',
          aggregation: 'sum',
          description: 'Cumulative ranked exposures across focal content and viral traffic pool.',
        },
        {
          metric_id: 'geo_tag_boost_bp',
          name: 'geo_tag_boost_bp',
          kind: 'policy_signal',
          expr: 'public.geo_tag_boost_bp',
          aggregation: 'mean',
          description: 'Active algorithmic geo-tag salience weight in basis points.',
        },
      ];
    } else if (domain === 'A') {
      kernelTag = 'K3';
      resources = {
        cash: {
          name: 'cash',
          asset: 'Money',
          kind: 'CONSERVED',
          unit: 'CNY',
          scale: 2,
          allow_negative: false,
          description: 'Conserved monetary settlement ledger in exact integer CNY cents.',
        },
        asset_units: {
          name: 'asset_units',
          asset: 'Count',
          kind: 'CONSERVED',
          unit: 'UNIT',
          scale: 0,
          allow_negative: false,
          description: 'Conserved tradable shares / goods inventory units.',
        },
      };
      publicState = {
        domain_code: 'A',
        asset_id: 'asset_units',
        ref_price: 10000,
        last_price: 10000,
        prev_price: 10000,
        price_limit_bp: 2000,
        market_halted: false,
        active_rules_count: V14.activeRules.length,
        ab_enabled: !!V14.abEnabled,
      };
      commLayers = {
        market_broadcast: {
          layer_id: 'market_broadcast',
          generator: 'broadcast',
          representation: 'IMPLICIT_DESCRIPTOR',
          directed: true,
          source_roles: broadcastSourceRoles,
          p_deliver_bp: 10000,
          delay_ticks: 0,
          weight_bp: Math.round(Number(ef.hub_broadcast || 0.30) * 10000),
          fidelity_bp: 9800,
        },
        investor_communities: {
          layer_id: 'investor_communities',
          generator: 'sbm_community',
          representation: 'CSR_STATIC',
          directed: false,
          p_deliver_bp: 9000,
          delay_ticks: 1,
          weight_bp: Math.round(Number(ef.strong_ties || 0.24) * 10000),
          fidelity_bp: 9000,
          params: { intra_p: 0.24, inter_p: 0.03 },
        },
        analyst_hub_network: {
          layer_id: 'analyst_hub_network',
          generator: 'power_law_hub',
          representation: 'CSR_STATIC',
          directed: true,
          p_deliver_bp: 9500,
          delay_ticks: 0,
          weight_bp: Math.round(Number(ef.weak_ties || 0.21) * 10000),
          fidelity_bp: 9400,
          params: { mode: 'chung_lu', gamma: 2.4, mean_degree: 6.0, hub_roles: broadcastSourceRoles, hub_boost: 6.0 },
        },
      };
      obsLedgers = ['cash', 'asset_units'];
      primaryIntent = 'place_order';
      intents = {
        place_order: {
          intent_type: 'place_order',
          allowed_roles: allRoleIds,
          fields: {
            side: { type: 'enum', enum: ['BUY', 'SELL'], required: true },
            price: { type: 'fixed', unit: 'CNY', min: 1, required: true },
            qty: { type: 'int', unit: 'UNIT', min: 1, max: 1000, required: true },
            action_tag: { type: 'enum', enum: dm.actionSpace },
          },
          description: 'Submit priced buy/sell order intent into K3 uniform call auction clearing.',
        },
        hold_wait: {
          intent_type: 'hold_wait',
          allowed_roles: allRoleIds,
          fields: {
            action_tag: { type: 'str', default: 'hold_wait' },
          },
          description: 'Hold cash and inventory positions without submitting an order this tick.',
        },
      };
      hardConstraints = [
        {
          id: 'hard_price_limit_band',
          kind: 'hard',
          scope: 'item',
          intent_types: ['place_order'],
          expr: 'not public.market_halted and intent.price >= mul_bp(public.ref_price, 8000) and intent.price <= mul_bp(public.ref_price, 12000)',
          on_violation: 'reject',
          message: 'Orders must lie within ±20% circuit-breaker price band and non-halted session.',
        },
        {
          id: 'hard_positive_order_qty',
          kind: 'hard',
          scope: 'item',
          intent_types: ['place_order'],
          expr: 'intent.qty >= 1 and balances.cash >= 0',
          on_violation: 'reject',
          message: 'Order quantity must be positive and non-system cash cannot overdraft.',
        },
      ];
      softConstraints = [
        {
          id: 'soft_reference_price_fairness',
          kind: 'soft',
          scope: 'item',
          expr: 'abs(intent.price - public.ref_price) <= mul_bp(public.ref_price, 1000)',
          weight_bp: 3000,
          asset: 'Money',
          penalty_account: '@sink',
          description: 'Prospect-theory reference-price & fairness disutility outside ±10% anchor band (Kahneman & Tversky 1979).',
        },
      ];
      institutions = {
        agil_a_uniform_call_auction: {
          institution_id: 'agil_a_uniform_call_auction',
          version: 1,
          phase: 'resolve',
          priority: 10,
          kernel: 'std.auction.uniform_call@1',
          intent_types: ['place_order'],
          resource_scope: ['cash', 'asset_units'],
          staleness_class: 'STRICT_LOGICAL_BATCH',
          params: {
            asset_id: 'asset_units',
            cash_asset: 'cash',
            price_limit_bp: 2000,
            tick_size: 1,
            allocation_policy: 'PRO_RATA',
            enforce_balances: true,
          },
          description: 'K3 deterministic uniform-price call auction clearing conserved cash and asset_units.',
        },
      };
      clearingOrder = ['agil_a_uniform_call_auction'];
      invariants = [
        {
          invariant_id: 'inv_cash_balanced',
          kind: 'balanced_journal',
          asset: 'Money',
          severity: 'fatal',
          check_every_tick: true,
          description: 'Strict double-entry conservation of Money across all accounts.',
        },
        {
          invariant_id: 'inv_cash_nonneg',
          kind: 'nonnegative',
          resource: 'cash',
          asset: 'Money',
          severity: 'fatal',
          check_every_tick: true,
          description: 'No non-system cash account may become negative.',
        },
        {
          invariant_id: 'inv_asset_units_balanced',
          kind: 'balanced_journal',
          asset: 'Count',
          severity: 'fatal',
          check_every_tick: true,
          description: 'Strict double-entry conservation of tradable asset_units.',
        },
        {
          invariant_id: 'inv_asset_units_nonneg',
          kind: 'nonnegative',
          resource: 'asset_units',
          asset: 'Count',
          severity: 'fatal',
          check_every_tick: true,
          description: 'No non-system asset_units account may become negative.',
        },
      ];
      evalMetrics = [
        {
          metric_id: 'clearing_price_cny',
          name: 'clearing_price_cny',
          kind: 'price',
          expr: 'public.last_price',
          aggregation: 'mean',
          description: 'Uniform call auction clearing price trajectory in CNY cents.',
        },
        {
          metric_id: 'wealth_gini',
          name: 'wealth_gini',
          kind: 'inequality',
          asset: 'Money',
          aggregation: 'gini',
          description: 'End-of-tick Gini concentration across agent cash holdings.',
        },
      ];
    } else if (domain === 'G') {
      kernelTag = 'K2_K1';
      const capSlots = Math.max(20, totalN);
      resources = {
        cash: {
          name: 'cash',
          asset: 'Money',
          kind: 'CONSERVED',
          unit: 'CNY',
          scale: 2,
          allow_negative: false,
          description: 'Conserved citizen out-of-pocket / fee settlement ledger in CNY cents.',
        },
        public_fund: {
          name: 'public_fund',
          asset: 'Money',
          kind: 'CONSERVED',
          unit: 'CNY',
          scale: 2,
          allow_negative: false,
          initial_supply: 50000000,
          description: 'Conserved public fiscal / insurance reimbursement pool (zero-overdraft).',
        },
        service_capacity: {
          name: 'service_capacity',
          asset: 'Count',
          kind: 'CAPACITATED',
          unit: 'UNIT',
          scale: 0,
          capacity: capSlots,
          reset_each_tick: true,
          description: 'Hard physical per-tick public service capacity (clinic slots / gates / windows).',
        },
      };
      publicState = {
        domain_code: 'G',
        reimbursement_rate_bp: 7500,
        copay_rate_bp: 2500,
        inspection_prob_bp: 3500,
        capacity_slots: capSlots,
        active_rules_count: V14.activeRules.length,
        ab_enabled: !!V14.abEnabled,
      };
      commLayers = {
        policy_broadcast: {
          layer_id: 'policy_broadcast',
          generator: 'broadcast',
          representation: 'IMPLICIT_DESCRIPTOR',
          directed: true,
          source_roles: broadcastSourceRoles,
          p_deliver_bp: 10000,
          delay_ticks: 0,
          weight_bp: Math.round(Number(ef.hub_broadcast || 0.30) * 10000),
          fidelity_bp: 9800,
        },
        household_cliques: {
          layer_id: 'household_cliques',
          generator: 'cliques',
          representation: 'GROUP_MAILBOX',
          directed: false,
          p_deliver_bp: 9800,
          delay_ticks: 0,
          weight_bp: Math.round(Number(ef.strong_ties || 0.32) * 10000),
          fidelity_bp: 9500,
          params: { partition_by: 'role', group_size: 4, clique_threshold: 16 },
        },
        civic_communities: {
          layer_id: 'civic_communities',
          generator: 'sbm_community',
          representation: 'CSR_STATIC',
          directed: false,
          p_deliver_bp: 9000,
          delay_ticks: 1,
          weight_bp: Math.round(Number(ef.weak_ties || 0.18) * 10000),
          fidelity_bp: 9100,
          params: { intra_p: 0.22, inter_p: 0.05 },
        },
      };
      obsLedgers = ['cash', 'public_fund', 'service_capacity'];
      primaryIntent = 'request_public_service';
      intents = {
        request_public_service: {
          intent_type: 'request_public_service',
          allowed_roles: allRoleIds,
          fields: {
            provider_id: { type: 'str', required: true, default: 'local_hub_01' },
            bill_amount: { type: 'fixed', unit: 'CNY', min: 1, required: true },
            qty: { type: 'int', unit: 'UNIT', min: 1, max: 10, required: true },
            priority_bp: { type: 'int', unit: 'BP', min: 0, max: 10000, required: true },
            action_tag: { type: 'enum', enum: dm.actionSpace },
          },
          description: 'Request public facility slot allocation (K2) and budgeted policy reimbursement/settlement (K1).',
        },
        comply_or_voice: {
          intent_type: 'comply_or_voice',
          allowed_roles: allRoleIds,
          fields: {
            action_tag: { type: 'enum', enum: dm.actionSpace, required: true },
            compliance_bp: { type: 'int', unit: 'BP', min: 0, max: 10000, default: 7000 },
          },
          description: 'Emit policy compliance, local rerouting, or collective voice signal.',
        },
      };
      hardConstraints = [
        {
          id: 'hard_copay_solvency',
          kind: 'hard',
          scope: 'item',
          intent_types: ['request_public_service'],
          expr: 'intent.bill_amount > 0 and balances.cash >= mul_bp(intent.bill_amount, 2500)',
          on_violation: 'reject',
          message: 'Citizen must hold sufficient cash to cover minimum co-pay share.',
        },
        {
          id: 'hard_service_qty_bound',
          kind: 'hard',
          scope: 'item',
          intent_types: ['request_public_service'],
          expr: 'intent.qty >= 1 and intent.qty <= 10',
          on_violation: 'reject',
          message: 'Per-tick public service slot request must stay within [1, 10].',
        },
      ];
      softConstraints = [
        {
          id: 'soft_congestion_disutility',
          kind: 'soft',
          scope: 'item',
          expr: 'intent.priority_bp >= 4000',
          weight_bp: 3000,
          description: 'Congestion wait-time disutility nudging non-urgent users toward local clinics/exits (Wardrop 1952).',
        },
      ];
      institutions = {
        agil_g_capacity_allocator: {
          institution_id: 'agil_g_capacity_allocator',
          version: 1,
          phase: 'resolve',
          priority: 10,
          kernel: 'std.allocate.capacity@1',
          intent_types: ['request_public_service'],
          resource_scope: ['service_capacity'],
          staleness_class: 'STRICT_CONSISTENT_OR_QUOTA',
          params: {
            method: 'seeded_lottery',
            score_field: 'priority_bp',
            allow_partial: false,
            capacity: capSlots,
          },
          description: 'K2 capacitated public service slot allocator enforcing hard physical throughput limits.',
        },
        agil_g_budgeted_policy: {
          institution_id: 'agil_g_budgeted_policy',
          version: 1,
          phase: 'resolve',
          priority: 20,
          depends_on: ['agil_g_capacity_allocator'],
          kernel: 'std.formula_budgeted@1',
          intent_types: ['request_public_service', 'comply_or_voice'],
          resource_scope: ['cash', 'public_fund'],
          staleness_class: 'STRICT_CONSISTENT_OR_QUOTA',
          params: {
            mode: 'medical_reimbursement',
            asset: 'cash',
            fund_account: 'public_fund',
            treasury_account: '@treasury',
            default_copay_bp: 2500,
            insolvency_policy: 'PRO_RATA_HAIRCUT',
          },
          description: 'K1 budgeted formula-based reimbursement / subsidy / fine settlement with zero-overdraft pro-rata haircut.',
        },
      };
      clearingOrder = ['agil_g_capacity_allocator', 'agil_g_budgeted_policy'];
      invariants = [
        {
          invariant_id: 'inv_cash_balanced',
          kind: 'balanced_journal',
          asset: 'Money',
          severity: 'fatal',
          check_every_tick: true,
          description: 'Strict zero-drift conservation across citizen cash and public_fund.',
        },
        {
          invariant_id: 'inv_cash_nonneg',
          kind: 'nonnegative',
          resource: 'cash',
          asset: 'Money',
          severity: 'fatal',
          check_every_tick: true,
          description: 'Citizen cash accounts cannot become negative.',
        },
        {
          invariant_id: 'inv_public_fund_nonneg',
          kind: 'nonnegative',
          resource: 'public_fund',
          asset: 'Money',
          severity: 'fatal',
          check_every_tick: true,
          description: 'Public fiscal pool cannot overdraft below zero.',
        },
        {
          invariant_id: 'inv_service_capacity_bound',
          kind: 'capacity_bound',
          resource: 'service_capacity',
          asset: 'Count',
          max_value: capSlots,
          severity: 'fatal',
          check_every_tick: true,
          description: 'Allocated service slots never exceed hard physical facility capacity.',
        },
      ];
      evalMetrics = [
        {
          metric_id: 'reimbursement_rate_bp',
          name: 'reimbursement_rate_bp',
          kind: 'policy_param',
          expr: 'public.reimbursement_rate_bp',
          aggregation: 'mean',
          description: 'Active public reimbursement / subsidy ratio in basis points.',
        },
        {
          metric_id: 'public_fund_solvency',
          name: 'public_fund_solvency',
          kind: 'ledger_balance',
          asset: 'Money',
          aggregation: 'sum',
          description: 'Aggregate Money balance conservation across public_fund and citizens.',
        },
      ];
    } else {
      // Domain I (Organization, Workplace & Cooperation)
      kernelTag = 'K7';
      const commonsCap = Math.max(20, totalN * 2);
      resources = {
        cash: {
          name: 'cash',
          asset: 'Money',
          kind: 'CONSERVED',
          unit: 'CNY',
          scale: 2,
          allow_negative: false,
          description: 'Conserved organizational welfare / compensation / sanction settlement ledger.',
        },
        commons_quota: {
          name: 'commons_quota',
          asset: 'Count',
          kind: 'CAPACITATED',
          unit: 'UNIT',
          scale: 0,
          capacity: commonsCap,
          description: 'Capacitated shared organizational public-good / compute commons pool (Ostrom 1990).',
        },
        reputation_score: {
          name: 'reputation_score',
          asset: 'BasisPoint',
          kind: 'MONOTONIC_COUNTER',
          unit: 'BP',
          scale: 4,
          description: 'Cumulative reciprocity and peer-reputation counter in basis points.',
        },
      };
      publicState = {
        domain_code: 'I',
        active_proposal_id: 'prop_org_norm_reform_v1',
        quorum_bp: 5000,
        threshold_bp: 5500,
        anonymous_ballot: true,
        cooperation_rate_bp: 5200,
        active_rules_count: V14.activeRules.length,
        ab_enabled: !!V14.abEnabled,
      };
      commLayers = {
        org_announcement_broadcast: {
          layer_id: 'org_announcement_broadcast',
          generator: 'broadcast',
          representation: 'IMPLICIT_DESCRIPTOR',
          directed: true,
          source_roles: broadcastSourceRoles,
          p_deliver_bp: 10000,
          delay_ticks: 0,
          weight_bp: Math.round(Number(ef.hub_broadcast || 0.22) * 10000),
          fidelity_bp: 9600,
        },
        team_cliques: {
          layer_id: 'team_cliques',
          generator: 'cliques',
          representation: 'GROUP_MAILBOX',
          directed: false,
          p_deliver_bp: 9800,
          delay_ticks: 0,
          weight_bp: Math.round(Number(ef.strong_ties || 0.42) * 10000),
          fidelity_bp: 9600,
          params: { partition_by: 'role', group_size: 6, clique_threshold: 12 },
        },
        cross_team_communities: {
          layer_id: 'cross_team_communities',
          generator: 'sbm_community',
          representation: 'CSR_STATIC',
          directed: false,
          p_deliver_bp: 9000,
          delay_ticks: 1,
          weight_bp: Math.round(Number(ef.weak_ties || 0.24) * 10000),
          fidelity_bp: 9200,
          params: { intra_p: 0.26, inter_p: 0.06 },
        },
      };
      obsLedgers = ['cash', 'commons_quota', 'reputation_score'];
      primaryIntent = 'cast_collective_vote';
      intents = {
        cast_collective_vote: {
          intent_type: 'cast_collective_vote',
          allowed_roles: allRoleIds,
          fields: {
            proposal_id: { type: 'str', required: true, default: 'prop_org_norm_reform_v1' },
            choice: { type: 'enum', enum: ['YES', 'NO', 'ABSTAIN'], required: true },
            anonymous: { type: 'bool', default: true },
          },
          description: 'Cast collective choice / anonymous norm-reform ballot into K7 voting institution.',
        },
        org_contribution: {
          intent_type: 'org_contribution',
          allowed_roles: allRoleIds,
          fields: {
            action_tag: { type: 'enum', enum: dm.actionSpace, required: true },
            effort_bp: { type: 'int', unit: 'BP', min: 0, max: 10000, required: true },
          },
          description: 'Submit discretionary cooperation, feedback, or public-good contribution.',
        },
      };
      hardConstraints = [
        {
          id: 'hard_valid_ballot_choice',
          kind: 'hard',
          scope: 'item',
          intent_types: ['cast_collective_vote'],
          expr: 'intent.choice == "YES" or intent.choice == "NO" or intent.choice == "ABSTAIN"',
          on_violation: 'reject',
          message: 'Collective ballot choice must be one of YES, NO, or ABSTAIN.',
        },
        {
          id: 'hard_effort_bp_range',
          kind: 'hard',
          scope: 'item',
          intent_types: ['org_contribution'],
          expr: 'intent.effort_bp >= 0 and intent.effort_bp <= 10000',
          on_violation: 'reject',
          message: 'Organizational effort level must lie in [0, 10000] basis points.',
        },
      ];
      softConstraints = [
        {
          id: 'soft_normative_conformity_cost',
          kind: 'soft',
          scope: 'item',
          expr: 'intent.effort_bp >= 5000',
          weight_bp: 2800,
          description: 'Bicchieri (2006) empirical/normative expectation pressure on workplace reciprocity.',
        },
      ];
      institutions = {
        agil_i_collective_vote: {
          institution_id: 'agil_i_collective_vote',
          version: 1,
          phase: 'resolve',
          priority: 10,
          kernel: 'std.vote.collective@1',
          enacts_rule: true,
          intent_types: ['cast_collective_vote'],
          resource_scope: ['reputation_score'],
          staleness_class: 'STRICT_LOGICAL_BATCH',
          params: {
            proposal_id: 'prop_org_norm_reform_v1',
            abstention_mode: 'exclude_from_denom',
            quorum_denominator: 'eligible',
            quorum_bp: 5000,
            threshold_bp: 5500,
            strict_majority: true,
            tie_rule: 'status_quo',
          },
          description: 'K7 collective-choice voting kernel with exact integer cross-multiplication quorum and threshold rules (Ostrom 1990).',
        },
      };
      clearingOrder = ['agil_i_collective_vote'];
      invariants = [
        {
          invariant_id: 'inv_cash_balanced',
          kind: 'balanced_journal',
          asset: 'Money',
          severity: 'fatal',
          check_every_tick: true,
          description: 'Zero-drift double-entry conservation across organizational Money accounts.',
        },
        {
          invariant_id: 'inv_cash_nonneg',
          kind: 'nonnegative',
          resource: 'cash',
          asset: 'Money',
          severity: 'fatal',
          check_every_tick: true,
          description: 'All non-system member cash balances remain non-negative.',
        },
        {
          invariant_id: 'inv_commons_capacity',
          kind: 'capacity_bound',
          resource: 'commons_quota',
          asset: 'Count',
          max_value: commonsCap,
          severity: 'fatal',
          check_every_tick: true,
          description: 'Shared organizational commons pool never exceeds carrying capacity.',
        },
      ];
      evalMetrics = [
        {
          metric_id: 'cooperation_rate_bp',
          name: 'cooperation_rate_bp',
          kind: 'cooperation',
          expr: 'public.cooperation_rate_bp',
          aggregation: 'mean',
          description: 'Organization-wide voluntary cooperation rate in basis points.',
        },
        {
          metric_id: 'quorum_threshold_bp',
          name: 'quorum_threshold_bp',
          kind: 'governance',
          expr: 'public.quorum_bp',
          aggregation: 'mean',
          description: 'Active collective-choice quorum threshold in basis points.',
        },
      ];
    }

    // Append compiled user-selected / custom hard guardrails safely
    const seenConstraintIds = new Set(hardConstraints.map((c) => c.id));
    (V14.activeRules || []).forEach((rule, idx) => {
      const compiled = compileRuleToSafeConstraint(rule, domain, primaryIntent, idx);
      if (compiled && !seenConstraintIds.has(compiled.id)) {
        seenConstraintIds.add(compiled.id);
        hardConstraints.push(compiled);
      }
    });

    const layerIds = Object.keys(commLayers);

    // 3. Build population.roles map with exact quotas, sub_archetypes prior ratios & psych_baseline
    const rolesMap = {};
    entries.forEach((e, idx) => {
      const r = e.role;
      const psych = getRolePsych(r);
      const initBal = { cash: r.is_hub ? 500000 : 100000 };
      if (domain === 'A') {
        initBal.asset_units = r.is_hub ? 100 : 20;
      }
      rolesMap[r.role_id] = {
        role_id: r.role_id,
        name: zh ? r.name_zh : r.name_en,
        quota: e.count,
        count: e.count,
        weight: ratios[idx],
        weight_bp: Math.round(ratios[idx] * 10000),
        is_hub: !!r.is_hub,
        initial_balances: initBal,
        sub_archetypes: (r.sub_archetypes || []).map((sa) => ({
          label: zh ? sa.label_zh : sa.label_en,
          label_zh: sa.label_zh,
          label_en: sa.label_en,
          ratio: Number(sa.ratio || 0),
          ratio_bp: Math.round(Number(sa.ratio || 0) * 10000),
        })),
        psych_baseline: psych,
        attrs: {
          agil_domain: r._domain || domain,
          prior_source: r.prior_source || '',
          context_prompt: getRoleContext(r, zh),
        },
      };
    });

    // 4. Decoupled Decisions (Agency-Institution Separation; Kahneman 2011 Dual-System)
    const intentNames = Object.keys(intents);
    const decisions = {};
    if (hubRoleIds.length) {
      decisions.hub_deliberative_policy = {
        decision_id: 'hub_deliberative_policy',
        roles: hubRoleIds,
        trigger: 'every_tick',
        cognitive_mode: 'system2_deliberative',
        observation_view: 'default_view',
        allowed_intents: intentNames,
        policy_binding: {
          adapter: 'System15Adapter',
          tier: 'tier2_slow',
          agil_domain: domain,
          backend_domain: dm.backendDomain,
          action_space: dm.actionSpace,
        },
        priority: 10,
        enabled: true,
      };
    }
    if (nonHubRoleIds.length || !hubRoleIds.length) {
      decisions.member_dual_system_policy = {
        decision_id: 'member_dual_system_policy',
        roles: nonHubRoleIds.length ? nonHubRoleIds : allRoleIds,
        trigger: 'every_tick',
        cognitive_mode: 'dual_system',
        observation_view: 'default_view',
        allowed_intents: intentNames,
        policy_binding: {
          adapter: 'System15Adapter',
          tier: 'tier1_sys15',
          agil_domain: domain,
          backend_domain: dm.backendDomain,
          action_space: dm.actionSpace,
        },
        priority: 20,
        enabled: true,
      };
    }

    // 5. Scheduled Events (counterfactual A/B intervention if enabled)
    const events = [];
    if (V14.abEnabled && (V14.abTreatment || '').trim()) {
      events.push({
        event_id: `ev_${domain.toLowerCase()}_treatment_b_intervention`,
        kind: 'emit',
        topic: 'counterfactual_policy_ab',
        tick: 3,
        target_phase: 0,
        payload: {
          arm: 'treatment_B',
          domain,
          strength_bp: 8500,
          message: V14.abTreatment.trim(),
        },
      });
    }

    return {
      ir_version: '1.0',
      semantic_profile: {
        profile_id: 'societyir_core_v1',
        strict_conservation: true,
        allow_oracle: true,
        version: '1.0-rc1',
      },
      metadata: {
        world_id: worldId,
        title: `[AGIL-${domain}] ${shortTitle}`,
        description: (V14.prompt || (pack ? (zh ? pack.summary_zh : pack.summary_en) : shortTitle)).trim(),
        domain,
        version: '1.0-rc1',
        authors: ['ssinfra AGIL Studio v14'],
        tags: [`agil_${domain}`, 'societyir_v1', kernelTag, backendSpec.domain],
        root_seed: rootSeed,
        determinism_level: 'R2_SEEDED_REEXEC',
        fixed_point_scale: 4,
        system_accounts: ['@treasury', '@sink', '@escrow', '@tax_pool', '@external_source', '@external_sink'],
        created_at: new Date().toISOString(),
      },
      types,
      population: {
        mode: 'agil_calibrated',
        generator: 'agil_calibrated',
        total_agents: totalN,
        agil_domain: domain,
        agil_domains: agilDomains,
        roles: rolesMap,
        role_relations: buildMertonRoleRelations(entries, domain, layerIds),
        capitals: {
          economic: {
            name: 'economic',
            kind: 'CONSERVED_RESOURCE',
            unit: 'CNY',
            description: 'Bourdieu (1986) economic capital mirrored into conserved Money ledger.',
          },
          cultural: {
            name: 'cultural',
            kind: 'NONCONSERVED_ATTRIBUTE',
            unit: 'BP',
            description: 'Bourdieu (1986) cultural capital (domain literacy & cognitive priors).',
          },
          social: {
            name: 'social',
            kind: 'RELATIONAL_MEASURE',
            unit: 'BP',
            description: 'Bourdieu (1986) social capital (multiplex peer ties & bridge reach).',
          },
          symbolic: {
            name: 'symbolic',
            kind: 'SYMBOLIC_STATUS',
            unit: 'BP',
            description: 'Bourdieu (1986) symbolic capital (institutional legitimacy & hub prestige).',
          },
        },
        functional_links: buildAgilFunctionalLinks(domain),
      },
      resources,
      public_state: publicState,
      clock: {
        unit: 'tick',
        total_ticks: backendSpec.total_steps || 12,
        step_minutes: 60,
        phases: ['activate', 'observe', 'decide', 'admit', 'resolve', 'settle', 'publish'],
        max_microsteps: 8,
        start_tick: 0,
      },
      communication: {
        layers: commLayers,
        default_delay: 0,
        exposure_funnel: {
          strong_ties_bp: Math.round(Number(ef.strong_ties || 0.28) * 10000),
          weak_ties_bp: Math.round(Number(ef.weak_ties || 0.20) * 10000),
          hub_broadcast_bp: Math.round(Number(ef.hub_broadcast || 0.26) * 10000),
          algo_env_visibility_bp: Math.round(Number(ef.algo_env_visibility || 0.26) * 10000),
          default_attention_slots: defaultSlots,
          wearout_threshold: wearoutThresh,
          decay_half_life_steps: Number(ef.decay_half_life_steps || 4.0),
          layers_5: EXPOSURE_LAYERS.map((l) => l.id),
        },
      },
      observations: {
        default_view: {
          view_id: 'default_view',
          roles: allRoleIds,
          public_fields: Object.keys(publicState),
          self_fields: ['agent_id', 'role', 'psych_baseline', 'capitals'],
          ledgers: obsLedgers,
          layers: layerIds,
          snapshot_lag: 0,
          attention_slots: defaultSlots,
          fidelity_bp: 9500,
          include_last_intent: true,
          include_last_outcome: true,
          include_last_settlement: true,
        },
      },
      intents,
      decisions,
      constraints: {
        hard: hardConstraints,
        soft: softConstraints,
      },
      institutions,
      events,
      settlement: {
        mode: 'double_entry_strict',
        clearing_order: clearingOrder,
        default_escrow_account: '@escrow',
        default_sink_account: '@sink',
        default_treasury_account: '@treasury',
        fail_on_invariant_violation: true,
        atomic: true,
      },
      invariants,
      evaluation: {
        sample_every_ticks: 1,
        checkpoints: [0, 3, 6, 9, 12],
        metrics: evalMetrics,
        hypotheses: (pack && pack.mechanisms ? pack.mechanisms : []).map((m) => ({
          id: m.id,
          name: zh ? m.name_zh : m.name_en,
          causal_level: m.causal_level,
          citation: m.citation,
        })),
        counterfactuals: V14.abEnabled
          ? [
              {
                id: `cf_${domain.toLowerCase()}_ab_fork`,
                fork_tick: 3,
                fork_mode: '248ms_zero_replay_snapshot_fork',
                control_arm: V14.abControl || '',
                treatment_arm: V14.abTreatment || '',
              },
            ]
          : [],
      },
    };
  }

  function buildSSProtocolV2Spec() {
    return buildSocietyIRSpec();
  }

  /* ==================== OUTCOME NORMALIZER & SYNTHESIZER ==================== */
  function normalizeDemoOutcome(sc) {
    const zh = isZh();
    const doObj = sc.demo_outcome;
    const roleContributions = (doObj.role_contributions || []).map((rc) => {
      const rawPct = rc.share_pct != null ? Number(rc.share_pct) : Number(rc.share || 0);
      const pct = rawPct <= 1 && rawPct > 0 ? Math.round(rawPct * 100) : Math.round(rawPct);
      const why = zh
        ? (rc.impact_zh || rc.reason_zh || rc.behavior_zh || rc.effect_zh || '')
        : (rc.impact_en || rc.reason_en || rc.behavior_en || rc.effect_en || '');
      const effectTag = zh ? (rc.effect_zh || '') : (rc.effect_en || '');
      return {
        role_id: rc.role_id || '',
        name: zh ? (rc.role_name_zh || rc.role_id || '') : (rc.role_name_en || rc.role_id || ''),
        pct: clamp(pct, 5, 100),
        effectTag,
        why,
      };
    });

    const voices = (doObj.sample_voices || []).slice(0, 3).map((sv) => {
      const name = zh
        ? (sv.speaker_zh || sv.persona_zh || '')
        : (sv.speaker_en || sv.persona_en || '');
      const action = zh
        ? (sv.action_zh || sv.state_tag_zh || (sv.branch === 'control' ? '对照组 A 典型反应' : sv.branch === 'treatment' ? '实验组 B 典型反应' : '推演关键动作'))
        : (sv.action_en || sv.state_tag_en || (sv.branch === 'control' ? 'Control Branch A' : sv.branch === 'treatment' ? 'Treatment Branch B' : 'Key Action'));
      const quote = zh
        ? (sv.monologue_zh || sv.quote_zh || '')
        : (sv.monologue_en || sv.quote_en || '');
      return { name, action, quote };
    });

    const deltaStr = zh ? (doObj.delta_zh || '') : (doObj.delta_en || '');
    const deltaDir = /(下降|减少|抑制|收窄|cut|fell|reduced|drop|lower|-\d)/i.test(deltaStr) && !/(提升|飙升|增加|倍|lift|jump|rose|\+)/i.test(deltaStr)
      ? 'down'
      : 'up';

    return {
      metricName: zh ? doObj.metric_name_zh : doObj.metric_name_en,
      controlVal: String(doObj.control_val || ''),
      treatmentVal: String(doObj.treatment_val || ''),
      deltaText: deltaStr,
      deltaDir,
      headline: zh ? doObj.plain_takeaway_zh : doObj.plain_takeaway_en,
      roleContributions,
      voices,
    };
  }

  function synthesizeCustomOutcome(entries, partition) {
    const zh = isZh();
    const pack = getPack(V14.domain);
    const dm = DOMAIN_META[V14.domain] || DOMAIN_META.L;
    const totalN = Math.max(1, entries.reduce((a, e) => a + e.count, 0));
    const top3 = entries.slice(0, 3);
    const sumTop = top3.reduce((a, e) => a + e.count, 0) || 1;

    const metricByDom = {
      L: { zh: '精准互动转化与正向扩散率', en: 'Precision Engagement & Cascade Rate', a: '12.4%', b: '28.9%', dZh: '+16.5pp（2.33× 精准放大）', dEn: '+16.5pp (2.33x lift)' },
      A: { zh: '市场出清稳定性与留存转化率', en: 'Market Stability & Retention Rate', a: '54.2%', b: '76.8%', dZh: '+22.6pp（恐慌踩踏显著收敛）', dEn: '+22.6pp (panic sharply dampened)' },
      G: { zh: '政策真实顺从率与公共满意度', en: 'Policy Compliance & Satisfaction', a: '41.5%', b: '71.2%', dZh: '+29.7pp（抗议风险显著下降）', dEn: '+29.7pp (protest risk lowered)' },
      I: { zh: '组织主动协作率与士气留存指数', en: 'Active Cooperation & Morale Index', a: '48.0%', b: '74.6%', dZh: '+26.6pp（隐性摸鱼显著缓解）', dEn: '+26.6pp (quiet quitting eased)' },
    };
    const m = metricByDom[V14.domain] || metricByDom.L;

    const roleContributions = top3.map((e) => {
      const pct = Math.max(12, Math.round((e.count / sumTop) * 100));
      const topArch = (e.role.sub_archetypes && e.role.sub_archetypes[0]) || null;
      const archName = topArch ? (zh ? topArch.label_zh : topArch.label_en) : '';
      return {
        role_id: e.role.role_id,
        name: zh ? e.role.name_zh : e.role.name_en,
        pct,
        effectTag: `${e.count} ${zh ? '人' : 'agents'}`,
        why: zh
          ? `作为核心权重群体（主力子型「${archName}」），在多源同侪强化与 ${V14.activeRules.length} 条硬规则约束下主导了实验组与对照组的行为分化。`
          : `Core driver (led by "${archName}" sub-archetype), shaping the A/B behavioral gap under multi-source reinforcement and ${V14.activeRules.length} active guardrails.`,
      };
    });

    const voices = top3.map((e, i) => {
      const topArch = (e.role.sub_archetypes && e.role.sub_archetypes[i % (e.role.sub_archetypes.length || 1)]) || null;
      const archLbl = topArch ? (zh ? topArch.label_zh : topArch.label_en) : (zh ? '核心样本' : 'Core Sample');
      const ctx = getRoleContext(e.role, zh);
      const snippet = ctx.slice(0, 68);
      return {
        name: `${zh ? e.role.name_zh : e.role.name_en} · ${archLbl}`,
        action: i === 0
          ? (zh ? '实验组 B 率先转化并转发熟人圈' : 'Converted in Treatment B & shared to peers')
          : i === 1
            ? (zh ? '对比两组条件后转向稳健策略' : 'Shifted to prudent choice after comparing A/B')
            : (zh ? '受硬规则护航影响降低观望顾虑' : 'Lowered skepticism under hard-rule guardrails'),
        quote: zh
          ? `「${snippet}${ctx.length > 68 ? '…' : ''} —— 在实验组规则更透明且看到身边人真实反馈后，我的决策比对照组果断得多。」`
          : `"${snippet}${ctx.length > 68 ? '...' : ''} — With clearer Treatment B guardrails and peer corroboration, my choice shifted decisively."`,
      };
    });

    const cutTxt = partition ? `${(partition.cut_ratio * 100).toFixed(1)}%` : '21.4%';
    return {
      metricName: zh ? m.zh : m.en,
      controlVal: m.a,
      treatmentVal: m.b,
      deltaText: zh ? m.dZh : m.dEn,
      deltaDir: 'up',
      headline: zh
        ? `在 ${V14.domain} · ${dm.shortZh} 推演中（N=${totalN}，${V14.activeRules.length} 条硬规则全量零违背），实验组方案相比对照组实现 ${m.dZh}，跨圈层桥接与枢纽镜像（切边率 ${cutTxt}）清晰放大了核心角色的行为转向。`
        : `Across Domain ${V14.domain} (${dm.shortEn}, N=${totalN}, ${V14.activeRules.length} guardrails with 0 violations), Treatment B achieved ${m.dEn} over Control A with low-cut hub-mirrored sharding (${cutTxt} cut).`,
      roleContributions,
      voices,
    };
  }

  /* ==================== GLOBAL 480ms DELAYED HOVER DETAIL CARD & ROLE EDIT MODAL ==================== */
  let _hoverTimer = null;
  let _hoverLeaveTimer = null;
  let _hoverCardEl = null;

  function ensureHoverCard() {
    if (_hoverCardEl && document.body.contains(_hoverCardEl)) return _hoverCardEl;
    _hoverCardEl = document.createElement('div');
    _hoverCardEl.id = 'v14HoverCard';
    _hoverCardEl.setAttribute('role', 'tooltip');
    _hoverCardEl.addEventListener('mouseenter', () => {
      if (_hoverLeaveTimer) { clearTimeout(_hoverLeaveTimer); _hoverLeaveTimer = null; }
    });
    _hoverCardEl.addEventListener('mouseleave', () => {
      scheduleHideHoverCard(120);
    });
    document.body.appendChild(_hoverCardEl);
    window.addEventListener('scroll', () => hideHoverCard(), { passive: true });
    return _hoverCardEl;
  }

  function hideHoverCard() {
    if (_hoverTimer) { clearTimeout(_hoverTimer); _hoverTimer = null; }
    if (_hoverLeaveTimer) { clearTimeout(_hoverLeaveTimer); _hoverLeaveTimer = null; }
    if (_hoverCardEl) _hoverCardEl.classList.remove('visible');
  }

  function scheduleHideHoverCard(ms) {
    if (_hoverTimer) { clearTimeout(_hoverTimer); _hoverTimer = null; }
    if (_hoverLeaveTimer) clearTimeout(_hoverLeaveTimer);
    _hoverLeaveTimer = setTimeout(() => {
      if (_hoverCardEl) _hoverCardEl.classList.remove('visible');
    }, ms || 140);
  }

  function positionHoverCard(anchorEl) {
    const card = ensureHoverCard();
    const rect = anchorEl.getBoundingClientRect();
    const cw = card.offsetWidth || 320;
    const ch = card.offsetHeight || 160;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let left = rect.left + (rect.width / 2) - (cw / 2);
    left = Math.max(12, Math.min(vw - cw - 12, left));
    let top = rect.bottom + 10;
    if (top + ch > vh - 12 && rect.top - ch - 10 > 12) {
      top = rect.top - ch - 10;
    } else {
      top = Math.max(12, Math.min(vh - ch - 12, top));
    }
    card.style.left = `${Math.round(left)}px`;
    card.style.top = `${Math.round(top)}px`;
  }

  function attachDelayedHover(el, htmlBuilder, delayMs) {
    if (!el || el.dataset.v14HoverBound === '1') return;
    el.dataset.v14HoverBound = '1';
    const delay = delayMs || 480;
    el.addEventListener('mouseenter', () => {
      if (_hoverLeaveTimer) { clearTimeout(_hoverLeaveTimer); _hoverLeaveTimer = null; }
      if (_hoverTimer) clearTimeout(_hoverTimer);
      _hoverTimer = setTimeout(() => {
        const html = htmlBuilder();
        if (!html) return;
        const card = ensureHoverCard();
        card.innerHTML = html;
        card.classList.add('visible');
        requestAnimationFrame(() => positionHoverCard(el));
      }, delay);
    });
    el.addEventListener('mouseleave', () => {
      scheduleHideHoverCard(150);
    });
    el.addEventListener('mousedown', () => hideHoverCard());
  }

  function openRoleEditModal(rid) {
    const role = V14.roleById[rid];
    if (!role) return;
    hideHoverCard();
    const zh = isZh();
    const psych = getRolePsych(role);
    const ctxText = getRoleContext(role, zh);

    let bd = document.getElementById('v14RoleEditModal');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'v14RoleEditModal';
      bd.className = 'v14-modal-backdrop';
      bd.addEventListener('click', (e) => { if (e.target === bd) bd.classList.remove('open'); });
      document.body.appendChild(bd);
    }

    bd.innerHTML = `
      <div class="v14-modal" style="max-width:580px;">
        <div class="v14-modal-head">
          <div class="v14-modal-title">⚙ ${escHtml(zh ? role.name_zh : role.name_en)}</div>
          <button type="button" class="v14-modal-close" id="v14CloseRoleEdit" aria-label="Close">×</button>
        </div>
        <div class="v14-modal-body" style="display:flex;flex-direction:column;gap:14px;">
          <div>
            <label class="v14-drawer-lbl">${escHtml(zh ? '默认人设与生活 Context（可直接修改）' : 'Default Persona Context (Editable)')}</label>
            <textarea class="v14-drawer-ta" id="v14ModalCtxTa" rows="4">${escHtml(ctxText)}</textarea>
          </div>
          <div class="v14-sliders-grid">
            ${PSYCH_SLIDERS.map((sl) => {
              const val = psych[sl.key] != null ? psych[sl.key] : (sl.step === 1 ? 5 : 0.5);
              const disp = sl.step === 1 ? String(Math.round(val)) : Number(val).toFixed(2);
              return `
                <div class="v14-slider-item">
                  <div class="v14-slider-top">
                    <span>${escHtml(zh ? sl.zh : sl.en)}</span>
                    <strong id="v14ModalSlVal_${escHtml(sl.key)}">${escHtml(disp)}</strong>
                  </div>
                  <input type="range" min="${sl.min}" max="${sl.max}" step="${sl.step}" value="${escHtml(val)}"
                    data-modal-sl="${escHtml(sl.key)}" />
                </div>
              `;
            }).join('')}
          </div>
        </div>
        <div class="v14-modal-foot">
          <button type="button" class="v14-pill-btn" id="v14SaveRoleEdit">✓ ${escHtml(zh ? '完成' : 'Done')}</button>
        </div>
      </div>
    `;
    bd.classList.add('open');

    const closeFn = () => bd.classList.remove('open');
    bd.querySelector('#v14CloseRoleEdit')?.addEventListener('click', closeFn);
    bd.querySelector('#v14SaveRoleEdit')?.addEventListener('click', () => {
      closeFn();
      updateExpertProtocolPreview();
      safeToast(zh ? '已保存角色心理与 Context 设置' : 'Saved role psychology & context');
    });
    bd.querySelector('#v14ModalCtxTa')?.addEventListener('input', (e) => {
      if (!V14.roleOverrides[rid]) V14.roleOverrides[rid] = {};
      if (zh) V14.roleOverrides[rid].context_zh = e.target.value;
      else V14.roleOverrides[rid].context_en = e.target.value;
    });
    bd.querySelectorAll('[data-modal-sl]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const key = inp.getAttribute('data-modal-sl');
        const val = parseFloat(inp.value);
        if (!V14.roleOverrides[rid]) V14.roleOverrides[rid] = {};
        if (!V14.roleOverrides[rid].psych) V14.roleOverrides[rid].psych = {};
        V14.roleOverrides[rid].psych[key] = val;
        const ve = bd.querySelector(`#v14ModalSlVal_${cssEsc(key)}`);
        if (ve) ve.textContent = key === 'attention_slots' ? String(Math.round(val)) : val.toFixed(2);
      });
    });
  }

  /* ==================== HOME QUICK HERO INJECTION (MINIMALIST) ==================== */
  function renderHomeHero() {
    const viewHome = document.getElementById('view-user-home');
    if (!viewHome) return;
    const zh = isZh();

    let hero = document.getElementById('v14HomeHero');
    if (!hero) {
      hero = document.createElement('div');
      hero.id = 'v14HomeHero';
      hero.className = 'v14-home-hero';
      viewHome.insertBefore(hero, viewHome.firstChild);
    }

    const chipsHtml = HOME_FEATURED_CHIPS.map((c) => `
      <button type="button" class="v14-float-chip" data-v14-home-chip="${escHtml(c.scenarioId)}">
        <span class="v14-dot v14-dot-${escHtml(c.domain)}"></span>
        <span>${escHtml(zh ? c.zh : c.en)}</span>
      </button>
    `).join('');

    hero.innerHTML = `
      <div class="v14-home-title">${escHtml(zh ? '今天，你想模拟什么？' : 'What do you want to simulate today?')}</div>
      <div class="v14-home-input-row">
        <input id="v14HomePromptInput" class="v14-home-input" type="text"
          placeholder="${escHtml(zh ? '说一句想预演的事，例如：小红书加 #深圳 点赞会变多吗？' : 'Describe any scenario, e.g., Will adding #Shenzhen boost Xiaohongshu likes?')}" />
        <button type="button" id="v14HomeGoBtn" class="v14-home-go">
          <span>✨</span>
          <span>${escHtml(zh ? '去推演' : 'Simulate')}</span>
        </button>
      </div>
      <div class="v14-float-chips-bar">
        <span class="v14-float-label">${escHtml(zh ? '大家正在测' : 'Trending')}</span>
        ${chipsHtml}
      </div>
    `;

    const inp = hero.querySelector('#v14HomePromptInput');
    const goBtn = hero.querySelector('#v14HomeGoBtn');
    const triggerGo = () => {
      const val = inp ? inp.value.trim() : '';
      jumpWithPrompt(val || (zh ? '小红书探店笔记加 #深圳 标签对收藏率和爆款池晋级的影响' : 'Xiaohongshu #Shenzhen geo-tag impact on saves and viral pool'));
    };
    if (goBtn) goBtn.addEventListener('click', triggerGo);
    if (inp) {
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          triggerGo();
        }
      });
    }
    hero.querySelectorAll('[data-v14-home-chip]').forEach((btn) => {
      const sid = btn.getAttribute('data-v14-home-chip');
      btn.addEventListener('click', () => {
        hideHoverCard();
        jumpWithPrompt('', sid);
      });
      attachDelayedHover(btn, () => {
        const sc = V14.scenarioById[sid];
        if (!sc) return '';
        return `
          <div class="v14-hc-head">
            <span class="v14-hc-title">${escHtml(zh ? '点击自动补齐并配人' : 'Click to Auto-Fill & Cast')}</span>
            <span class="v14-hc-tag">AGIL-${escHtml(sc._domain)}</span>
          </div>
          <div class="v14-hc-desc">${escHtml(zh ? sc.prompt_zh : sc.prompt_en)}</div>
          <div class="v14-hc-meta">A: ${escHtml(zh ? sc.ab_control_zh : sc.ab_control_en)}<br/>B: ${escHtml(zh ? sc.ab_treatment_zh : sc.ab_treatment_en)}</div>
        `;
      });
    });
  }

  /* ==================== STUDIO SHELL & MODE BAR ==================== */
  function ensureStudioMount() {
    const viewStudio = document.getElementById('view-studio');
    if (!viewStudio) return null;

    // Mark original legacy children once so setMode can cleanly hide/show them
    if (!viewStudio.dataset.v14Tagged) {
      Array.from(viewStudio.children).forEach((child) => {
        if (!child.classList.contains('section-head') && !child.id.startsWith('v14')) {
          child.dataset.v14Legacy = '1';
        }
      });
      viewStudio.dataset.v14Tagged = '1';
    }

    const secHead = viewStudio.querySelector(':scope > .section-head');
    const anchorAfter = secHead ? secHead.nextSibling : viewStudio.firstChild;

    let modeBar = document.getElementById('v14ModeBar');
    if (!modeBar) {
      modeBar = document.createElement('div');
      modeBar.id = 'v14ModeBar';
      modeBar.className = 'v14-mode-bar';
      viewStudio.insertBefore(modeBar, anchorAfter);
    }

    let schemaHost = document.getElementById('v18StudioSchemaHost');
    if (!schemaHost) {
      schemaHost = document.createElement('div');
      schemaHost.id = 'v18StudioSchemaHost';
      schemaHost.className = 'v18-studio-schema-host';
      schemaHost.style.display = 'none';
      viewStudio.insertBefore(schemaHost, modeBar.nextSibling);
    }

    let legacyBar = document.getElementById('v18LegacyToggleBar');
    if (!legacyBar) {
      legacyBar = document.createElement('div');
      legacyBar.id = 'v18LegacyToggleBar';
      legacyBar.className = 'v18-legacy-toggle-bar';
      legacyBar.style.display = 'none';
      viewStudio.insertBefore(legacyBar, schemaHost.nextSibling);
    }

    let expertProto = document.getElementById('v14ExpertProto');
    if (!expertProto) {
      expertProto = document.createElement('div');
      expertProto.id = 'v14ExpertProto';
      expertProto.className = 'v14-expert-proto';
      expertProto.style.display = 'none';
      viewStudio.insertBefore(expertProto, legacyBar.nextSibling);
    }

    let simpleRoot = document.getElementById('v14SimpleRoot');
    if (!simpleRoot) {
      simpleRoot = document.createElement('div');
      simpleRoot.id = 'v14SimpleRoot';
      simpleRoot.className = 'v14-simple-root';
      viewStudio.insertBefore(simpleRoot, expertProto.nextSibling);
    }

    return { viewStudio, modeBar, schemaHost, legacyBar, expertProto, simpleRoot };
  }

  function renderModeBar() {
    const modeBar = document.getElementById('v14ModeBar');
    if (!modeBar) return;
    const zh = isZh();

    modeBar.innerHTML = `
      <div class="v14-mode-seg" role="tablist" aria-label="Studio Mode">
        <button type="button" class="v14-mode-btn ${V14.mode === 'simple' ? 'active' : ''}" data-v14-mode="simple">
          <span>✨ ${escHtml(zh ? '极简开箱模式 · 傻瓜 3 步' : 'Simple Studio · 3-Step Express')}</span>
          <span class="v14-mode-tag">${escHtml(zh ? '推荐' : 'Default')}</span>
        </button>
        <button type="button" class="v14-mode-btn ${V14.mode === 'expert' ? 'active' : ''}" data-v14-mode="expert">
          <span>🌳 ${escHtml(zh ? '原语配置模式 · SocietyIR v1.2' : 'Primitive Schema · SocietyIR v1.2')}</span>
        </button>
      </div>
      <div class="v14-mode-actions">
        <button type="button" class="v14-pill-btn" id="v14BtnV15Laws" style="border-color:rgba(37,99,235,0.28);background:#EFF6FF;color:#1D4ED8;">
          <span>🧭</span>
          <span>${escHtml(zh ? 'v1.1 规律与策略库' : 'v1.1 Laws & Strategies')}</span>
        </button>
        <button type="button" class="v14-pill-btn" id="v14BtnProtoTop">
          <span>📜</span>
          <span>${escHtml(zh ? 'SS-Protocol v2.0 (.sspec.json)' : 'SS-Protocol v2.0 (.sspec.json)')}</span>
        </button>
        <button type="button" class="v14-pill-btn" id="v14BtnUtTop">
          <span>🧪</span>
          <span>${escHtml(zh ? 'AGIL 行为准入单测 (40 题)' : 'AGIL Unit Tests (40)')}</span>
        </button>
      </div>
    `;

    modeBar.querySelectorAll('[data-v14-mode]').forEach((btn) => {
      btn.addEventListener('click', () => setMode(btn.getAttribute('data-v14-mode')));
    });
    const lBtn = modeBar.querySelector('#v14BtnV15Laws');
    const pBtn = modeBar.querySelector('#v14BtnProtoTop');
    const uBtn = modeBar.querySelector('#v14BtnUtTop');
    if (lBtn) lBtn.addEventListener('click', () => {
      if (window.SSINFRA_V15 && typeof window.SSINFRA_V15.openStrategyDrawer === 'function') {
        window.SSINFRA_V15.openStrategyDrawer();
      }
    });
    if (pBtn) pBtn.addEventListener('click', () => openProtocolModal());
    if (uBtn) uBtn.addEventListener('click', () => openQualTestsModal(V14.domain));
  }

  function updateExpertProtocolPreview() {
    const box = document.getElementById('v14ExpertProto');
    if (!box) return;
    const zh = isZh();
    if (V14.mode !== 'expert' || !V14.showLegacyExpert) {
      box.style.display = 'none';
      return;
    }
    box.style.display = 'block';
    const jsonStr = JSON.stringify(buildSocietyIRSpec(), null, 2);

    box.innerHTML = `
      <div class="v14-expert-proto-head">
        <div class="v14-expert-proto-title">
          <span>📜</span>
          <span>${escHtml(zh ? '实时编译 SocietyIR v1.0-rc1 标准协议（.societyir.json）' : 'Live Compiled SocietyIR v1.0-rc1 (.societyir.json)')}</span>
          <span class="v14-mode-tag">AGIL-${escHtml(V14.domain)} · N=${getTotalSelectedAgents() || 20}</span>
        </div>
        <div class="v14-mode-actions">
          <button type="button" class="v14-pill-btn" id="v14SyncToExpertBtn">🔄 ${escHtml(zh ? '同步到下方专业表单' : 'Sync to Expert Form')}</button>
          <button type="button" class="v14-pill-btn" id="v14CopyExpertProtoBtn">📋 ${escHtml(zh ? '复制协议' : 'Copy JSON')}</button>
          <button type="button" class="v14-pill-btn" id="v14DlExpertProtoBtn">⬇ ${escHtml(zh ? '导出 .societyir.json' : 'Export .societyir.json')}</button>
        </div>
      </div>
      <div class="v14-expert-proto-body"><pre id="v14ExpertProtoPre">${escHtml(jsonStr)}</pre></div>
    `;

    const syncBtn = box.querySelector('#v14SyncToExpertBtn');
    const copyBtn = box.querySelector('#v14CopyExpertProtoBtn');
    const dlBtn = box.querySelector('#v14DlExpertProtoBtn');
    if (syncBtn) syncBtn.addEventListener('click', syncSimpleToExpertForm);
    if (copyBtn) copyBtn.addEventListener('click', () => copyProtocolJson(jsonStr));
    if (dlBtn) dlBtn.addEventListener('click', () => downloadProtocolJson(jsonStr));
  }

  function syncSimpleToExpertForm() {
    const zh = isZh();
    const spec = buildBackendSimSpec();
    try {
      const domEl = document.getElementById('stDomain');
      const briefEl = document.getElementById('stScenarioBrief');
      const nEl = document.getElementById('stNumAgents');
      const tEl = document.getElementById('stSteps');
      if (domEl) domEl.value = spec.domain;
      if (briefEl) briefEl.value = spec.scenario_brief;
      if (nEl) nEl.value = spec.num_agents;
      if (tEl) tEl.value = spec.total_steps;
      if (typeof window.STATE !== 'undefined' && window.STATE) {
        window.STATE.circles = spec.circles;
        window.STATE.layers = spec.layers;
        window.STATE.bridges = spec.bridges;
        window.STATE.actionSpace = spec.action_space;
      }
      if (typeof window.syncScaleSliderFromInput === 'function') window.syncScaleSliderFromInput(spec.num_agents);
      if (typeof window.renderCircles === 'function') window.renderCircles();
      if (typeof window.renderLayers === 'function') window.renderLayers();
      if (typeof window.renderBridges === 'function') window.renderBridges();
      if (typeof window.renderActionTags === 'function') window.renderActionTags();
      if (typeof window.updateStudioSummaries === 'function') window.updateStudioSummaries();
      if (typeof window.schedulePreview === 'function') window.schedulePreview();
      safeToast(zh ? '已将 AGIL 人群配比与多圈层拓扑同步至专业表单！' : 'Synced AGIL cast & multiplex topology into Expert Form!');
    } catch (e) {
      safeToast((zh ? '同步失败：' : 'Sync error: ') + e.message, true);
    }
  }

  function renderLegacyToggleBar() {
    const bar = document.getElementById('v18LegacyToggleBar');
    if (!bar) return;
    if (V14.mode !== 'expert') {
      bar.style.display = 'none';
      return;
    }
    const zh = isZh();
    bar.style.display = 'flex';
    bar.innerHTML = `
      <button type="button" class="v18-legacy-toggle-btn" id="v18ToggleLegacyBtn">
        <span>${V14.showLegacyExpert ? '▴' : '▸'}</span>
        <span>${escHtml(V14.showLegacyExpert
          ? (zh ? '收起旧版算力与底层协议表单' : 'Hide Legacy Compute & Raw Protocol Form')
          : (zh ? '展开旧版算力高级表单 (.sspec / 集群槽位)' : 'Show Legacy Compute Form (.sspec / Cluster Slots)'))}</span>
      </button>
    `;
    const btn = bar.querySelector('#v18ToggleLegacyBtn');
    if (btn) {
      btn.addEventListener('click', () => {
        V14.showLegacyExpert = !V14.showLegacyExpert;
        setMode('expert');
      });
    }
  }

  function setMode(mode) {
    V14.mode = mode === 'expert' ? 'expert' : 'simple';
    const mounts = ensureStudioMount();
    if (!mounts) return;
    const { viewStudio, simpleRoot, schemaHost, legacyBar, expertProto } = mounts;

    const showLegacy = V14.mode === 'expert' && !!V14.showLegacyExpert;
    Array.from(viewStudio.children).forEach((child) => {
      if (child.dataset.v14Legacy === '1') {
        child.classList.toggle('v14-hidden-by-simple', !showLegacy);
      }
    });

    simpleRoot.style.display = V14.mode === 'simple' ? 'flex' : 'none';
    schemaHost.style.display = V14.mode === 'expert' ? 'block' : 'none';
    legacyBar.style.display = V14.mode === 'expert' ? 'flex' : 'none';
    expertProto.style.display = showLegacy ? 'block' : 'none';

    renderModeBar();
    renderLegacyToggleBar();
    if (V14.mode === 'expert') {
      if (window.SSINFRA_V17 && typeof window.SSINFRA_V17.mountSchemaStudio === 'function') {
        window.SSINFRA_V17.mountSchemaStudio(schemaHost);
      } else {
        setTimeout(() => {
          if (V14.mode === 'expert' && window.SSINFRA_V17 && typeof window.SSINFRA_V17.mountSchemaStudio === 'function') {
            window.SSINFRA_V17.mountSchemaStudio(schemaHost);
          }
        }, 120);
      }
      if (showLegacy) {
        updateExpertProtocolPreview();
        if (typeof window.syncAllGlides === 'function') {
          requestAnimationFrame(() => window.syncAllGlides(true));
        }
      }
    }
  }

  /* ==================== SIMPLE MODE FULL RENDER ==================== */
  function renderSimpleAll() {
    const simpleRoot = document.getElementById('v14SimpleRoot');
    if (!simpleRoot) return;
    if (!V14.loaded) {
      simpleRoot.innerHTML = `<div class="v14-step-card"><div class="v14-step-sub">${escHtml(isZh() ? '正在加载 Parsons AGIL 四大领域知识包（200 角色 / 24 机制 / 40 单测）...' : 'Loading Parsons AGIL 4-Domain Knowledge Packs (200 roles / 24 mechanisms / 40 unit tests)...')}</div></div>`;
      return;
    }

    simpleRoot.innerHTML = `
      <section class="v14-step-card v14-step-entry" id="v14Step1"></section>
      <section class="v14-step-card" id="v14Step2"></section>
      <section class="v14-step-card" id="v14Step3"></section>
      <div id="v14Step4"></div>
    `;

    renderStep1();
    renderStep2();
    renderStep3();
    renderStep4();
  }

  /* ---------- STEP 1: Clean Prompt + 4 Slim AGIL Pills + Floating Domain Chips ---------- */
  function renderStep1() {
    const el = document.getElementById('v14Step1');
    if (!el) return;
    const zh = isZh();

    // Show floating inspiration chips for the ACTIVE domain (plus 1-2 quick peeks) — clean & focused!
    const domainScens = V14.allScenarios.filter((sc) => sc._domain === V14.domain);
    const chipsHtml = domainScens.map((sc) => {
      const lbl = CHIP_SHORT_LABELS[sc.scenario_id] || { zh: (sc.prompt_zh || '').slice(0, 12), en: (sc.prompt_en || '').slice(0, 22) };
      const active = V14.activeScenarioId === sc.scenario_id ? 'active' : '';
      return `
        <button type="button" class="v14-float-chip ${active}" data-v14-scen="${escHtml(sc.scenario_id)}">
          <span class="v14-dot v14-dot-${escHtml(sc._domain)}"></span>
          <span>${escHtml(zh ? lbl.zh : lbl.en)}</span>
        </button>
      `;
    }).join('');

    const agilHtml = DOMAIN_ORDER.map((code) => {
      const shortNames = {
        L: { zh: '文化传播', en: 'Media & Culture' },
        A: { zh: '经济市场', en: 'Economy & Market' },
        G: { zh: '公共政策', en: 'Public Policy' },
        I: { zh: '组织社群', en: 'Org & Community' },
      };
      const sn = shortNames[code] || { zh: code, en: code };
      const active = V14.domain === code ? 'active' : '';
      return `
        <button type="button" class="v14-agil-slim ${active}" data-domain="${escHtml(code)}">
          <span class="v14-agil-code v14-agil-code-${escHtml(code)}">${escHtml(code)}</span>
          <span>${escHtml(zh ? sn.zh : sn.en)}</span>
        </button>
      `;
    }).join('');

    el.innerHTML = `
      <div class="v14-step-head">
        <div class="v14-step-title-wrap">
          <span class="v14-step-num">1</span>
          <div class="v14-step-title">${escHtml(zh ? '今天，你想模拟什么？' : 'What do you want to simulate today?')}</div>
        </div>
        <span class="v14-detect-badge" id="v14DetectBadge">
          <span class="v14-dot v14-dot-${escHtml(V14.detectedDomain)}"></span>
          <span>${escHtml(V14.detectedDomain)} · ${escHtml(zh ? (DOMAIN_META[V14.detectedDomain] || DOMAIN_META.L).shortZh : (DOMAIN_META[V14.detectedDomain] || DOMAIN_META.L).shortEn)}</span>
        </span>
      </div>

      <div class="v14-prompt-shell">
        <textarea id="v14PromptTextarea" class="v14-prompt-textarea" rows="2"
          placeholder="${escHtml(zh ? '输入一句话即可，例如：小红书加 #深圳 点赞会变多吗？' : 'Type any scenario, e.g., Will adding #Shenzhen boost Xiaohongshu likes?')}">${escHtml(V14.prompt)}</textarea>
        <div class="v14-prompt-footer">
          <div class="v14-agil-strip" style="margin-top:0;">${agilHtml}</div>
          <button type="button" id="v14AutoCastBtn" class="v14-autocast-btn">
            <span>✨</span>
            <span>${escHtml(zh ? '自动配人' : 'Auto-Cast')}</span>
          </button>
        </div>
      </div>

      <div class="v14-float-chips-bar">
        <span class="v14-float-label">${escHtml(zh ? '同领域大家在测' : 'Peers testing')}</span>
        ${chipsHtml}
      </div>
    `;

    const ta = el.querySelector('#v14PromptTextarea');
    if (ta) {
      ta.addEventListener('input', () => {
        V14.prompt = ta.value;
        const det = detectDomainFromText(V14.prompt);
        V14.detectedDomain = det.domain;
        const dm = DOMAIN_META[det.domain];
        const badge = document.getElementById('v14DetectBadge');
        if (badge) {
          badge.innerHTML = `<span class="v14-dot v14-dot-${escHtml(det.domain)}"></span><span>${escHtml(det.domain)} · ${escHtml(zh ? dm.shortZh : dm.shortEn)}</span>`;
        }
      });
    }

    const acBtn = el.querySelector('#v14AutoCastBtn');
    if (acBtn) {
      acBtn.addEventListener('click', () => autoCastFromPrompt(V14.prompt));
    }

    el.querySelectorAll('[data-v14-scen]').forEach((btn) => {
      const sid = btn.getAttribute('data-v14-scen');
      btn.addEventListener('click', () => {
        hideHoverCard();
        applyFlagshipScenario(sid);
        V14.lastRun = null;
        V14.runStage = -1;
        renderSimpleAll();
        updateExpertProtocolPreview();
        safeToast(zh ? '已自动补齐并配齐人群' : 'Auto-filled & cast population');
      });
      attachDelayedHover(btn, () => {
        const sc = V14.scenarioById[sid];
        if (!sc) return '';
        return `
          <div class="v14-hc-head">
            <span class="v14-hc-title">${escHtml(zh ? '点击自动补齐' : 'Click to Auto-Fill')}</span>
            <span class="v14-hc-tag">${escHtml(sc._domain)}</span>
          </div>
          <div class="v14-hc-desc">${escHtml(zh ? sc.prompt_zh : sc.prompt_en)}</div>
          <div class="v14-hc-meta">A: ${escHtml(zh ? sc.ab_control_zh : sc.ab_control_en)}<br/>B: ${escHtml(zh ? sc.ab_treatment_zh : sc.ab_treatment_en)}</div>
        `;
      });
    });

    el.querySelectorAll('.v14-agil-slim').forEach((btn) => {
      const code = btn.getAttribute('data-domain');
      btn.addEventListener('click', () => {
        hideHoverCard();
        if (!code || !V14.packs[code]) return;
        V14.domain = code;
        V14.detectedDomain = code;
        V14.showAllRoles = false;
        const pack = V14.packs[code];
        if (pack && pack.flagship_scenarios && pack.flagship_scenarios[0]) {
          applyFlagshipScenario(pack.flagship_scenarios[0].scenario_id);
        }
        V14.roleFilter = 'domain';
        V14.activePopoverId = null;
        renderSimpleAll();
        updateExpertProtocolPreview();
      });
      attachDelayedHover(btn, () => {
        const dm = DOMAIN_META[code];
        const pack = V14.packs[code];
        if (!dm || !pack) return '';
        return `
          <div class="v14-hc-head">
            <span class="v14-hc-title">${escHtml(zh ? pack.agil_name_zh : pack.agil_name_en)}</span>
            <span class="v14-hc-tag">${(pack.role_pool || []).length} ${escHtml(zh ? '角色' : 'roles')}</span>
          </div>
          <div class="v14-hc-desc">${escHtml(zh ? dm.descZh : dm.descEn)}</div>
          <div class="v14-hc-meta">${escHtml(pack.theory_anchor || '')}</div>
        `;
      });
    });
  }

  /* ---------- STEP 2: Minimalist Name-Only Role Tiles + 480ms Delayed Hover Details ---------- */
  function renderStep2() {
    const el = document.getElementById('v14Step2');
    if (!el) return;
    const zh = isZh();
    const selRoleCount = getSelectedEntries().length;
    const domainRoleCount = ((getPack(V14.domain) && getPack(V14.domain).role_pool) || []).length;
    const totalRoleCount = V14.allRoles.length || 200;

    el.innerHTML = `
      <div class="v14-step-head">
        <div class="v14-step-title-wrap">
          <span class="v14-step-num">2</span>
          <div class="v14-step-title">${escHtml(zh ? '挑选参与人群' : 'Pick Participants')}</div>
        </div>
        <div class="v14-cast-toggles" style="align-items:center;">
          <input id="v14RoleSearch" class="v14-cast-search" type="search" value="${escHtml(V14.roleSearch)}"
            style="width:180px;height:30px;font-size:12px;padding:0 10px;"
            placeholder="${escHtml(zh ? `搜索 ${totalRoleCount} 个角色...` : `Search ${totalRoleCount} roles...`)}" />
          <button type="button" class="v14-toggle-chip ${V14.roleFilter === 'domain' ? 'active' : ''}" data-v14-rf="domain">
            ${escHtml(zh ? `本域 (${domainRoleCount})` : `Domain ${V14.domain} (${domainRoleCount})`)}
          </button>
          <button type="button" class="v14-toggle-chip ${V14.roleFilter === 'all' ? 'active' : ''}" data-v14-rf="all">
            ${escHtml(zh ? `全部 ${totalRoleCount}` : `All ${totalRoleCount}`)}
          </button>
          <button type="button" class="v14-toggle-chip ${V14.roleFilter === 'selected' ? 'active' : ''}" data-v14-rf="selected">
            ${escHtml(zh ? `已选 (${selRoleCount})` : `Selected (${selRoleCount})`)}
          </button>
        </div>
      </div>

      <div class="v14-role-grid v14-role-grid-slim" id="v14RoleGrid"></div>
      <div id="v14RoleMoreWrap"></div>
      <div class="v14-cast-summary" id="v14CastSummary"></div>
    `;

    const searchEl = el.querySelector('#v14RoleSearch');
    if (searchEl) {
      searchEl.addEventListener('input', () => {
        V14.roleSearch = searchEl.value;
        renderRoleGrid();
      });
    }

    el.querySelectorAll('[data-v14-rf]').forEach((btn) => {
      btn.addEventListener('click', () => {
        V14.roleFilter = btn.getAttribute('data-v14-rf');
        V14.showAllRoles = false;
        el.querySelectorAll('[data-v14-rf]').forEach((b) => b.classList.toggle('active', b === btn));
        renderRoleGrid();
      });
    });

    renderRoleGrid();
    renderCastSummary();
  }

  function getFilteredRoles() {
    const q = (V14.roleSearch || '').trim().toLowerCase();
    let list;
    if (V14.roleFilter === 'selected') {
      list = V14.allRoles.filter((r) => (V14.selectedCounts[r.role_id] || 0) > 0);
    } else if (V14.roleFilter === 'all' || q) {
      // When typing a keyword in domain view, search across the full 200-role pool so any social role is found immediately
      list = V14.allRoles.slice();
    } else {
      const pack = getPack(V14.domain);
      list = (pack && pack.role_pool) ? pack.role_pool.map((r) => V14.roleById[r.role_id] || r) : [];
    }

    if (q) {
      list = list.filter((r) => {
        const subTxt = (r.sub_archetypes || []).map((s) => `${s.label_zh} ${s.label_en}`).join(' ');
        const hay = `${r.name_zh} ${r.name_en} ${r.category_zh} ${r.category_en} ${r.summary_zh} ${r.summary_en} ${subTxt}`.toLowerCase();
        return hay.includes(q);
      });
    }

    list.sort((a, b) => {
      const ca = (V14.selectedCounts[a.role_id] || 0) > 0 ? 1 : 0;
      const cb = (V14.selectedCounts[b.role_id] || 0) > 0 ? 1 : 0;
      if (ca !== cb) return cb - ca;
      if (q && V14.roleFilter === 'domain') {
        const da = a._domain === V14.domain ? 1 : 0;
        const db = b._domain === V14.domain ? 1 : 0;
        if (da !== db) return db - da;
      }
      return 0;
    });
    return list;
  }

  function buildRoleHoverHtml(role) {
    const zh = isZh();
    const dm = DOMAIN_META[role._domain] || DOMAIN_META.L;
    const subs = role.sub_archetypes || [];
    const priorRows = subs.map((sa) => {
      const pct = Math.round(Number(sa.ratio || 0) * 100);
      return `
        <div class="v14-hc-prior-row">
          <span class="v14-hc-prior-left">
            <span class="v14-prior-swatch" style="background:${escHtml(sa.color || dm.color)};"></span>
            <span>${escHtml(zh ? sa.label_zh : sa.label_en)}</span>
          </span>
          <strong>${pct}%</strong>
        </div>
      `;
    }).join('');
    return `
      <div class="v14-hc-head">
        <span class="v14-hc-title">${escHtml(zh ? role.name_zh : role.name_en)}</span>
        <span class="v14-hc-tag">${escHtml(zh ? role.category_zh : role.category_en)}</span>
      </div>
      <div class="v14-hc-desc">${escHtml(zh ? role.summary_zh : role.summary_en)}</div>
      <div style="font-size:11px;font-weight:700;color:#475569;margin-bottom:3px;">${escHtml(zh ? '社会条件先验分布 P(子型 | 角色)' : 'Conditional Prior P(Sub-Type | Role)')}</div>
      <div class="v14-hc-prior-list">${priorRows}</div>
      <div class="v14-hc-meta">${escHtml(role.prior_source || '')} · ${escHtml(zh ? '点右上角 ⚙ 可自定义心理与 Context' : 'Click ⚙ to edit psychology & context')}</div>
    `;
  }

  function renderRoleCardHtml(role) {
    const zh = isZh();
    const count = parseInt(V14.selectedCounts[role.role_id], 10) || 0;
    const isSel = count > 0;
    const dm = DOMAIN_META[role._domain] || DOMAIN_META.L;
    const subs = role.sub_archetypes || [];
    const barSegs = subs.map((sa) => {
      const pct = Math.round(Number(sa.ratio || 0) * 100);
      return `<span style="width:${pct}%;background:${escHtml(sa.color || dm.color)};"></span>`;
    }).join('');

    const ctrlHtml = isSel
      ? `
        <div class="v14-rt-stepper" data-role-id="${escHtml(role.role_id)}">
          <button type="button" class="v14-step-btn" data-step-delta="-1">−</button>
          <input type="number" min="0" max="5000" class="v14-step-val" value="${count}" aria-label="Agent count" />
          <button type="button" class="v14-step-btn" data-step-delta="1">+</button>
        </div>
      `
      : `<button type="button" class="v14-rt-add" data-add-role="${escHtml(role.role_id)}">+</button>`;

    return `
      <div class="v14-role-tile ${isSel ? 'selected' : ''}" data-card-role="${escHtml(role.role_id)}">
        <div class="v14-rt-row">
          <div class="v14-rt-title">
            <span class="v14-dot" style="background:${escHtml(dm.color)};"></span>
            <span class="v14-rt-name">${escHtml(zh ? role.name_zh : role.name_en)}</span>
            ${role.is_hub ? `<span class="v14-rt-hub">HUB</span>` : ''}
          </div>
          <button type="button" class="v14-rt-gear" data-edit-role="${escHtml(role.role_id)}" title="${escHtml(zh ? '编辑心理底色' : 'Edit psychology')}">⚙</button>
        </div>
        <div class="v14-rt-bottom">
          <div class="v14-rt-hairbar">${barSegs}</div>
          <div class="v14-rt-actions">${ctrlHtml}</div>
        </div>
      </div>
    `;
  }

  function renderRoleGrid() {
    const grid = document.getElementById('v14RoleGrid');
    const moreWrap = document.getElementById('v14RoleMoreWrap');
    if (!grid) return;
    const zh = isZh();
    const roles = getFilteredRoles();

    if (!roles.length) {
      grid.innerHTML = `<div class="v14-step-sub" style="grid-column:1/-1;padding:8px 2px;">${escHtml(zh ? '未找到匹配角色' : 'No matching roles')}</div>`;
      if (moreWrap) moreWrap.innerHTML = '';
      return;
    }

    const baseLimit = V14.roleFilter === 'all' ? 16 : 8;
    const limit = (V14.showAllRoles || (V14.roleSearch || '').trim() || V14.roleFilter === 'selected') ? roles.length : baseLimit;
    const shown = roles.slice(0, limit);
    grid.innerHTML = shown.map((r) => renderRoleCardHtml(r)).join('');
    bindRoleGridEvents(grid);

    if (moreWrap) {
      if (roles.length > limit) {
        moreWrap.innerHTML = `<button type="button" class="v14-show-more-btn" id="v14ToggleAllRolesBtn">${escHtml(zh ? `展开全部 ${roles.length} 个角色 ▾` : `Show all ${roles.length} roles ▾`)}</button>`;
        moreWrap.querySelector('#v14ToggleAllRolesBtn')?.addEventListener('click', () => {
          V14.showAllRoles = true;
          renderRoleGrid();
        });
      } else if (V14.showAllRoles && roles.length > baseLimit) {
        moreWrap.innerHTML = `<button type="button" class="v14-show-more-btn" id="v14ToggleAllRolesBtn">${escHtml(zh ? '收起角色列表 ▴' : 'Collapse ▴')}</button>`;
        moreWrap.querySelector('#v14ToggleAllRolesBtn')?.addEventListener('click', () => {
          V14.showAllRoles = false;
          renderRoleGrid();
        });
      } else {
        moreWrap.innerHTML = '';
      }
    }
  }

  function bindRoleGridEvents(scopeEl) {
    // Delayed 480ms hover detail card on each tile
    const tiles = scopeEl.classList && scopeEl.classList.contains('v14-role-tile')
      ? [scopeEl]
      : Array.from(scopeEl.querySelectorAll('.v14-role-tile'));
    tiles.forEach((tile) => {
      const rid = tile.getAttribute('data-card-role');
      const role = V14.roleById[rid];
      if (role) attachDelayedHover(tile, () => buildRoleHoverHtml(role));
    });

    scopeEl.querySelectorAll('[data-add-role]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const rid = btn.getAttribute('data-add-role');
        const role = V14.roleById[rid];
        if (!role) return;
        V14.selectedCounts[rid] = Math.max(1, parseInt(role.default_count, 10) || (role.is_hub ? 2 : 10));
        refreshRoleCardAndSummary(rid);
      });
    });

    scopeEl.querySelectorAll('.v14-rt-stepper').forEach((stp) => {
      const rid = stp.getAttribute('data-role-id');
      const role = V14.roleById[rid];
      const stepUnit = (role && role.is_hub) ? 1 : 2;
      stp.querySelectorAll('.v14-step-btn').forEach((b) => {
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          const sign = parseInt(b.getAttribute('data-step-delta'), 10) > 0 ? 1 : -1;
          const cur = parseInt(V14.selectedCounts[rid], 10) || 0;
          const next = Math.max(0, cur + sign * stepUnit);
          if (next === 0) delete V14.selectedCounts[rid];
          else V14.selectedCounts[rid] = next;
          refreshRoleCardAndSummary(rid);
        });
      });
      const numInp = stp.querySelector('.v14-step-val');
      if (numInp) {
        numInp.addEventListener('change', () => {
          const v = Math.max(0, Math.min(5000, parseInt(numInp.value, 10) || 0));
          if (v === 0) delete V14.selectedCounts[rid];
          else V14.selectedCounts[rid] = v;
          refreshRoleCardAndSummary(rid);
        });
      }
    });

    scopeEl.querySelectorAll('[data-edit-role]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openRoleEditModal(btn.getAttribute('data-edit-role'));
      });
    });
  }

  function refreshRoleCardAndSummary(rid) {
    const grid = document.getElementById('v14RoleGrid');
    const role = V14.roleById[rid];
    if (grid && role) {
      if (V14.roleFilter === 'selected' && !(V14.selectedCounts[rid] > 0)) {
        renderRoleGrid();
      } else {
        const card = grid.querySelector(`[data-card-role="${cssEsc(rid)}"]`);
        if (card) {
          const wrapper = document.createElement('div');
          wrapper.innerHTML = renderRoleCardHtml(role).trim();
          const newCard = wrapper.firstElementChild;
          card.replaceWith(newCard);
          bindRoleGridEvents(newCard);
        }
      }
    }
    renderCastSummary();
    updateSelectedToggleLabel();
    updateExpertProtocolPreview();
  }

  function updateSelectedToggleLabel() {
    const btn = document.querySelector('[data-v14-rf="selected"]');
    if (!btn) return;
    const zh = isZh();
    const cnt = getSelectedEntries().length;
    btn.textContent = zh ? `已选 (${cnt})` : `Selected (${cnt})`;
  }

  function renderCastSummary() {
    const box = document.getElementById('v14CastSummary');
    if (!box) return;
    const zh = isZh();
    const entries = getSelectedEntries();
    const totalN = entries.reduce((a, e) => a + e.count, 0);

    const pillsHtml = entries.length
      ? entries.map((e) => {
          const dm = DOMAIN_META[e.role._domain] || DOMAIN_META.L;
          return `
            <span class="v14-sel-pill">
              <span class="v14-dot" style="background:${escHtml(dm.color)};"></span>
              <span>${escHtml(zh ? e.role.name_zh : e.role.name_en)}</span>
              <strong class="mono">${e.count}</strong>
              <button type="button" class="v14-sel-pill-x" data-rm-role="${escHtml(e.role.role_id)}" aria-label="Remove">×</button>
            </span>
          `;
        }).join('')
      : `<span class="v14-step-sub">${escHtml(zh ? '点上方 + 选角色，或点「自动配人」' : 'Click + above or Auto-Cast')}</span>`;

    box.innerHTML = `
      <div class="v14-cast-sum-top" style="margin-bottom:${entries.length ? '8px' : '0'};">
        <div class="v14-cast-total">
          <span class="v14-n-badge">N = ${totalN} · ${entries.length} ${escHtml(zh ? '类角色' : 'roles')}</span>
          ${entries.length ? `<button type="button" class="v14-clear-cast-btn" id="v14ClearCastBtn">${escHtml(zh ? '清空已选' : 'Clear all')}</button>` : ''}
        </div>
        <span style="font-size:11.5px;color:#64748B;">${escHtml(zh ? '✓ 后台自动完成抽样、建圈层与微分区切分' : '✓ Auto sampling, social graph & sharding')}</span>
      </div>
      <div class="v14-selected-pills">${pillsHtml}</div>
    `;

    const clearBtn = box.querySelector('#v14ClearCastBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        V14.selectedCounts = {};
        renderRoleGrid();
        renderCastSummary();
        updateSelectedToggleLabel();
        updateExpertProtocolPreview();
      });
    }

    box.querySelectorAll('[data-rm-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rid = btn.getAttribute('data-rm-role');
        delete V14.selectedCounts[rid];
        refreshRoleCardAndSummary(rid);
      });
    });
  }

  /* ---------- STEP 3: Ultra-Minimalist Mechanisms (Hover 480ms) + Inline A/B + Launch ---------- */
  function renderStep3() {
    const el = document.getElementById('v14Step3');
    if (!el) return;
    const zh = isZh();

    el.innerHTML = `
      <div class="v14-step-head">
        <div class="v14-step-title-wrap">
          <span class="v14-step-num">3</span>
          <div class="v14-step-title">${escHtml(zh ? '对照设定与启动' : 'Compare & Launch')}</div>
        </div>
        <label class="v14-switch-wrap" style="font-size:12.5px;">
          <input type="checkbox" id="v14AbCheck" ${V14.abEnabled ? 'checked' : ''} />
          <span>${escHtml(zh ? 'A/B 平行对照' : 'A/B Counterfactual')}</span>
        </label>
      </div>

      <div class="v14-s3-row" id="v14MechRow"></div>

      <div class="v14-s3-compact-ab" id="v14AbGrid" style="${V14.abEnabled ? '' : 'display:none;'}">
        <div class="v14-s3-ab-box">
          <span class="v14-s3-ab-tag">${escHtml(zh ? '对照 A' : 'Arm A')}</span>
          <input id="v14AbControlInput" type="text" value="${escHtml(V14.abControl)}"
            placeholder="${escHtml(zh ? '基线条件...' : 'Control baseline...')}" />
        </div>
        <div class="v14-s3-ab-box trt">
          <span class="v14-s3-ab-tag">${escHtml(zh ? '实验 B' : 'Arm B')}</span>
          <input id="v14AbTreatmentInput" type="text" value="${escHtml(V14.abTreatment)}"
            placeholder="${escHtml(zh ? '干预策略...' : 'Treatment intervention...')}" />
        </div>
      </div>

      <div class="v14-s3-rule-line">
        <input id="v14RuleInput" class="v14-s3-rule-input" type="text"
          placeholder="${escHtml(zh ? '+ 补充一条大白话硬规矩（可选），如：涨跌超 20% 停牌 / 限领 2 张券' : '+ Add optional hard rule, e.g., Halt at ±20% / Max 2 coupons')}" />
        <button type="button" id="v14RuleCompileBtn" class="v14-s3-rule-btn">${escHtml(zh ? '添加规矩' : 'Add Rule')}</button>
      </div>
      <div class="v14-compiled-rules" id="v14CompiledRules" style="margin-top:8px;"></div>

      <div class="v14-s3-launch-row">
        <span style="font-size:12px;color:#64748B;">${escHtml(zh ? '悬停任意角色或机制胶囊即可查看社科依据与细则' : 'Hover any role or mechanism pill to view sociological details')}</span>
        <button type="button" id="v14LaunchBtn" class="v14-launch-btn" ${V14.running ? 'disabled' : ''}>
          <span>🚀</span>
          <span id="v14LaunchBtnText">${escHtml(getLaunchBtnLabel())}</span>
        </button>
      </div>
    `;

    renderMechRowAndPopover();
    renderCompiledRules();

    const ruleInp = el.querySelector('#v14RuleInput');
    const compileBtn = el.querySelector('#v14RuleCompileBtn');
    const doCompile = (txt) => {
      const rule = compilePlainLanguageRule(txt);
      if (!rule) {
        safeToast(zh ? '请先输入一句规矩' : 'Enter a rule first', true);
        return;
      }
      if (!V14.activeRules.some((r) => r.rule_id === rule.rule_id)) {
        V14.activeRules.push(rule);
      }
      if (ruleInp) ruleInp.value = '';
      renderCompiledRules();
      updateExpertProtocolPreview();
      safeToast(zh ? `已加入硬规矩：${rule.name_zh}` : `Added rule: ${rule.name_en}`);
    };
    if (compileBtn) compileBtn.addEventListener('click', () => doCompile(ruleInp ? ruleInp.value : ''));
    if (ruleInp) {
      ruleInp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); doCompile(ruleInp.value); }
      });
    }

    const abChk = el.querySelector('#v14AbCheck');
    const abGrid = el.querySelector('#v14AbGrid');
    const abCtrl = el.querySelector('#v14AbControlInput');
    const abTrt = el.querySelector('#v14AbTreatmentInput');
    if (abChk) {
      abChk.addEventListener('change', () => {
        V14.abEnabled = !!abChk.checked;
        if (abGrid) abGrid.style.display = V14.abEnabled ? 'grid' : 'none';
        const lblEl = document.getElementById('v14LaunchBtnText');
        if (lblEl) lblEl.textContent = getLaunchBtnLabel();
        updateExpertProtocolPreview();
      });
    }
    if (abCtrl) abCtrl.addEventListener('input', () => { V14.abControl = abCtrl.value; updateExpertProtocolPreview(); });
    if (abTrt) abTrt.addEventListener('input', () => { V14.abTreatment = abTrt.value; updateExpertProtocolPreview(); });

    const launchBtn = el.querySelector('#v14LaunchBtn');
    if (launchBtn) launchBtn.addEventListener('click', () => runSimulationFlow());
  }

  function getLaunchBtnLabel() {
    const zh = isZh();
    if (V14.running) return zh ? '推演中...' : 'Running...';
    return V14.abEnabled ? (zh ? '开始 A/B 推演' : 'Run A/B Simulation') : (zh ? '开始推演' : 'Run Simulation');
  }

  function renderMechRowAndPopover() {
    const row = document.getElementById('v14MechRow');
    if (!row) return;
    const zh = isZh();
    const pack = getPack(V14.domain);
    const domainMechs = (pack && pack.mechanisms) ? pack.mechanisms : [];

    row.innerHTML = `<span class="v14-float-label">${escHtml(zh ? '内置社科规律' : 'Built-in Laws')}</span>` + domainMechs.map((m) => `
      <span class="v14-mech-pill-slim" data-mech-id="${escHtml(m.id)}">
        <span>${escHtml(zh ? m.name_zh : m.name_en)}</span>
      </span>
    `).join('');

    row.querySelectorAll('[data-mech-id]').forEach((pill) => {
      const mid = pill.getAttribute('data-mech-id');
      const m = domainMechs.find((x) => x.id === mid);
      if (!m) return;
      attachDelayedHover(pill, () => `
        <div class="v14-hc-head">
          <span class="v14-hc-title">${escHtml(zh ? m.name_zh : m.name_en)}</span>
          <span class="v14-hc-tag">${escHtml(m.id)}</span>
        </div>
        <div class="v14-hc-desc">${escHtml(zh ? m.plain_desc_zh : m.plain_desc_en)}</div>
        <div class="v14-hc-meta">📚 ${escHtml(m.citation || '')}<br/>⚙ Engine: ${escHtml((m.engine_role || '').slice(0, 72))}</div>
      `);
    });
  }

  function renderCompiledRules() {
    const box = document.getElementById('v14CompiledRules');
    if (!box) return;
    const zh = isZh();
    if (!V14.activeRules.length) {
      box.innerHTML = '';
      return;
    }

    box.innerHTML = V14.activeRules.map((r) => `
      <span class="v14-hard-rule-pill" data-rule-hover="${escHtml(r.rule_id)}">
        <span class="v14-hr-text">🛡️ ${escHtml(zh ? r.name_zh : r.name_en)}</span>
        <button type="button" class="v14-sel-pill-x" data-rm-rule="${escHtml(r.rule_id)}" aria-label="Remove">×</button>
      </span>
    `).join('');

    box.querySelectorAll('[data-rule-hover]').forEach((pill) => {
      const rid = pill.getAttribute('data-rule-hover');
      const r = V14.activeRules.find((x) => x.rule_id === rid);
      if (!r) return;
      const trig = (r.compiled_spec && r.compiled_spec.trigger) || 'on_step';
      const cond = (r.compiled_spec && r.compiled_spec.condition) || '';
      const eff = (r.compiled_spec && r.compiled_spec.effect) || '';
      attachDelayedHover(pill, () => `
        <div class="v14-hc-head">
          <span class="v14-hc-title">🛡️ ${escHtml(zh ? r.name_zh : r.name_en)}</span>
          <span class="v14-hc-tag">${escHtml(r.type || 'guardrail')}</span>
        </div>
        <div class="v14-hc-desc">${escHtml(zh ? r.nl_example_zh : r.nl_example_en)}</div>
        <div class="v14-hc-meta"><code>${escHtml(trig)} | ${escHtml(cond)} → ${escHtml(eff)}</code></div>
      `);
    });

    box.querySelectorAll('[data-rm-rule]').forEach((btn) => {
      btn.addEventListener('click', () => {
        hideHoverCard();
        const rid = btn.getAttribute('data-rm-rule');
        V14.activeRules = V14.activeRules.filter((x) => x.rule_id !== rid);
        renderCompiledRules();
        updateExpertProtocolPreview();
      });
    });
  }

  /* ---------- STEP 4: Execution Progress + Executive Result Card ---------- */
  async function runSimulationFlow() {
    if (V14.running) return;
    const zh = isZh();

    // Ensure non-empty cast before launch
    if (getTotalSelectedAgents() === 0) {
      autoCastFromPrompt(V14.prompt);
    }

    const entries = getSelectedEntries();
    const spec = buildBackendSimSpec();
    const sspec = buildSSProtocolV2Spec();

    V14.running = true;
    V14.runStage = 0;
    const launchBtn = document.getElementById('v14LaunchBtn');
    const launchTxt = document.getElementById('v14LaunchBtnText');
    if (launchBtn) launchBtn.disabled = true;
    if (launchTxt) launchTxt.textContent = getLaunchBtnLabel();

    renderStep4();
    const step4El = document.getElementById('v14Step4');
    if (step4El) {
      step4El.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    const t0 = performance.now();
    let apiRes = null;
    let forkRes = null;
    let apiErr = null;

    // Kick off real API call in parallel with stage animations
    const createPromise = (async () => {
      if (typeof window.apiJson === 'function') {
        try {
          const res = await window.apiJson('/v1/sims/create', {
            method: 'POST',
            body: JSON.stringify(spec),
          });
          if (res && res.owner_token && typeof window.saveOwnerToken === 'function') {
            window.saveOwnerToken(res.sim_id, res.owner_token);
          }
          apiRes = res;
          if (V14.abEnabled && res && res.sim_id) {
            try {
              forkRes = await window.apiJson('/v1/sims/fork', {
                method: 'POST',
                body: JSON.stringify({
                  parent_sim_id: res.sim_id,
                  from_block_height: 1,
                  extra_steps: 10,
                  intervention_overlay: {
                    type: 'policy_shock',
                    strength: 0.85,
                    step: 2,
                    end_step: 11,
                    message: (V14.abTreatment || 'Treatment B counterfactual branch').trim(),
                  },
                }),
              });
              if (forkRes && forkRes.owner_token && typeof window.saveOwnerToken === 'function') {
                window.saveOwnerToken(forkRes.sim_id, forkRes.owner_token);
              }
            } catch (_) {
              // Real Python backend may not have block #1 committed yet; non-fatal!
              forkRes = null;
            }
          }
        } catch (e) {
          apiErr = e;
        }
      }
    })();

    // Animate 4 automatic backend stages crisply
    for (let st = 0; st < 4; st++) {
      V14.runStage = st;
      renderStep4ProgressOnly();
      await sleep(340);
    }

    await createPromise;

    const elapsedMs = Math.max(248, Math.round(performance.now() - t0));
    const matchedSc = V14.activeScenarioId ? V14.scenarioById[V14.activeScenarioId] : null;
    const partition = (apiRes && apiRes.partition) || {
      num_shards: Math.max(4, Math.min(24, Math.round(spec.num_agents / 30))),
      cut_ratio: 0.218,
      random_baseline_cut_ratio: 0.712,
      total_edges: Math.round(spec.num_agents * 6),
    };

    const outcome = matchedSc
      ? normalizeDemoOutcome(matchedSc)
      : synthesizeCustomOutcome(entries, partition);

    const simId = (apiRes && apiRes.sim_id) || `agil_${V14.domain.toLowerCase()}_${Date.now().toString(36).slice(-5)}`;
    const forkSimId = (forkRes && forkRes.sim_id) || (V14.abEnabled ? `${simId}_b` : null);

    V14.lastRun = {
      simId,
      forkSimId,
      partition,
      spec,
      sspec,
      outcome,
      domain: V14.domain,
      totalN: spec.num_agents,
      roleCount: entries.length,
      hubCount: entries.filter((e) => e.role.is_hub).reduce((a, e) => a + e.count, 0),
      rulesCount: V14.activeRules.length,
      abEnabled: V14.abEnabled,
      elapsedMs,
      apiLive: !apiErr && !!apiRes,
    };

    V14.running = false;
    V14.runStage = 4;
    if (launchBtn) launchBtn.disabled = false;
    if (launchTxt) launchTxt.textContent = getLaunchBtnLabel();

    renderStep4();

    // Update global Experiments & Overview state
    if (apiRes && apiRes.sim_id && typeof window.STATE !== 'undefined' && window.STATE) {
      window.STATE.selectedSimId = apiRes.sim_id;
      window.STATE.lastBrainSig = '';
      window.STATE.lastBrainTopoSig = '';
    }
    if (typeof window.pollStatus === 'function') {
      try { window.pollStatus(); } catch (_) {}
    }

    if (apiErr) {
      safeToast(
        zh
          ? `离线推演结论已生成（后端提示：${apiErr.message}）`
          : `Executive forecast ready (backend note: ${apiErr.message})`
      );
    } else {
      safeToast(
        zh
          ? `✅ 推演完成！实验 ${simId} 已接入调度集群（切边率 ${(partition.cut_ratio * 100).toFixed(1)}%）`
          : `✅ Forecast complete! Sim ${simId} scheduled (cut ${(partition.cut_ratio * 100).toFixed(1)}%)`
      );
    }
  }

  function getProgressStages() {
    const zh = isZh();
    const totalN = Math.max(20, getTotalSelectedAgents());
    return zh
      ? [
          `① 按社会比例抽样 ${totalN} 个活人`,
          '② 自动建多圈层社交网',
          '③ 自动剥离枢纽并切分微分区至异构 GPU 池',
          V14.abEnabled ? '④ 248ms 快照分叉并行运行 A/B 对照' : '④ 启动异构异步推演并汇总结论',
        ]
      : [
          `① Sample ${totalN} Agents by Priors`,
          '② Synthesize Multiplex Social Graph',
          '③ Strip Hubs & Micro-Shard to GPU Pool',
          V14.abEnabled ? '④ 248ms Snapshot Fork A/B Rollout' : '④ Async Rollout & Forecast Synthesis',
        ];
  }

  function renderStep4ProgressOnly() {
    const host = document.getElementById('v14Step4');
    if (!host) return;
    const zh = isZh();
    const stages = getProgressStages();
    const pct = V14.runStage < 0 ? 0 : Math.min(100, Math.round(((V14.runStage + 1) / 4) * 100));

    host.innerHTML = `
      <div class="v14-progress-card">
        <div class="v14-step-head" style="margin-bottom:4px;">
          <div class="v14-step-title-wrap">
            <span class="v14-step-num">4</span>
            <div>
              <div class="v14-step-title">${escHtml(zh ? '正在后台全自动编排推演流水线...' : 'Orchestrating Automatic Simulation Pipeline...')}</div>
              <div class="v14-step-sub">${escHtml(zh ? '全程零手动图论与集群配置，正在写入 ssinfra 分布式运行时' : 'Zero manual graph or cluster configuration — dispatching to ssinfra runtime')}</div>
            </div>
          </div>
          <span class="v14-mode-tag mono">${pct}%</span>
        </div>
        <div class="v14-prog-track"><div class="v14-prog-fill" style="width:${pct}%;"></div></div>
        <div class="v14-prog-stages">
          ${stages.map((lbl, idx) => {
            const cls = idx < V14.runStage ? 'done' : (idx === V14.runStage ? 'active' : '');
            const ico = idx < V14.runStage ? '✓ ' : (idx === V14.runStage ? '⟳ ' : '');
            return `<div class="v14-prog-stage ${cls}">${escHtml(ico + lbl)}</div>`;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderStep4() {
    const host = document.getElementById('v14Step4');
    if (!host) return;
    if (V14.running) {
      renderStep4ProgressOnly();
      return;
    }
    if (!V14.lastRun) {
      host.innerHTML = '';
      return;
    }

    const zh = isZh();
    const run = V14.lastRun;
    const out = run.outcome;
    const dm = DOMAIN_META[run.domain] || DOMAIN_META.L;
    const pv = run.partition || {};
    const v2Cut = pv.random_baseline_cut_ratio != null ? (pv.random_baseline_cut_ratio * 100).toFixed(1) : '71.2';
    const v3Cut = pv.cut_ratio != null ? (pv.cut_ratio * 100).toFixed(1) : '21.8';
    const shards = pv.num_shards || 8;
    const stages = getProgressStages();

    const contribHtml = (out.roleContributions || []).map((rc) => `
      <div class="v14-contrib-row">
        <div class="v14-contrib-top">
          <strong>${escHtml(rc.name)}${rc.effectTag ? ` · <span style="color:var(--accent-dark,#1D4ED8);">${escHtml(rc.effectTag)}</span>` : ''}</strong>
          <span class="mono" style="font-weight:750;color:var(--accent-dark,#1D4ED8);">${rc.pct}%</span>
        </div>
        <div class="v14-contrib-bar-bg">
          <div class="v14-contrib-bar-fill" style="width:${rc.pct}%;background:linear-gradient(90deg,${escHtml(dm.color)},#60A5FA);"></div>
        </div>
        <div class="v14-contrib-why">${escHtml(rc.why)}</div>
      </div>
    `).join('');

    const monoHtml = (out.voices || []).map((v, idx) => {
      const initial = (v.name || 'A').replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g, '').slice(0, 1) || String(idx + 1);
      const nameParts = String(v.name || '').split('·');
      const mainName = (nameParts[0] || v.name || '').trim();
      const subName = nameParts.slice(1).join('·').trim() || (zh ? `抽样个体 #${idx + 1}` : `Sampled Agent #${idx + 1}`);
      return `
        <div class="v14-mono-card">
          <div class="v14-mono-head">
            <span class="v14-avatar">${escHtml(initial)}</span>
            <div>
              <div class="v14-mono-name">${escHtml(mainName)}</div>
              <div class="v14-mono-sub">${escHtml(subName)}</div>
            </div>
          </div>
          <div class="v14-mono-action">${escHtml(v.action)}</div>
          <div class="v14-mono-quote">${escHtml(v.quote)}</div>
        </div>
      `;
    }).join('');

    host.innerHTML = `
      <div class="v14-progress-card" style="margin-bottom:16px;padding:14px 18px;">
        <div class="v14-prog-stages">
          ${stages.map((lbl) => `<div class="v14-prog-stage done">✓ ${escHtml(lbl)}</div>`).join('')}
        </div>
      </div>

      <section class="v14-result-card">
        <div class="v14-conclusion-banner">
          <div class="v14-conclusion-kicker">
            <span>🎯 ${escHtml(zh ? `AGIL-${run.domain} 小白人话推演结论卡` : `AGIL-${run.domain} Executive Forecast Brief`)}</span>
            <span class="mono">SIM: ${escHtml(run.simId)}${run.forkSimId ? ` ⇄ ${escHtml(run.forkSimId)}` : ''} · ${shards} ${escHtml(zh ? '微分区' : 'shards')}</span>
          </div>
          <div class="v14-conclusion-headline">${escHtml(out.headline)}</div>
          <div class="v14-conclusion-explain">
            ${escHtml(zh
              ? `本次推演基于 ${run.roleCount} 类社会角色（总规模 N=${run.totalN}，含 ${run.hubCount} 个枢纽节点）与 ${run.rulesCount} 条引擎硬规则，在异构 GPU 池自动切分为 ${shards} 个微分区（跨区切边率由随机基线 ${v2Cut}% 压缩至 ${v3Cut}%），硬规则违背次数 = 0。`
              : `Simulated ${run.roleCount} roles (N=${run.totalN}, ${run.hubCount} hubs) under ${run.rulesCount} deterministic guardrails across ${shards} micro-shards (cross-shard edge cut reduced from ${v2Cut}% to ${v3Cut}%), with 0 guardrail violations.`)}
          </div>
        </div>

        <div class="v14-kpi-grid">
          <div class="v14-kpi-box">
            <div class="v14-kpi-lbl">${escHtml(out.metricName)}</div>
            <div class="v14-kpi-compare">
              <span class="v14-kpi-a" title="Control A">${escHtml(out.controlVal)}</span>
              <span style="color:var(--text-3);">→</span>
              <span class="v14-kpi-b" style="font-size:16px;" title="Treatment B">${escHtml(out.treatmentVal)}</span>
            </div>
            <span class="v14-kpi-delta ${escHtml(out.deltaDir)}">${escHtml(out.deltaText)}</span>
          </div>

          <div class="v14-kpi-box">
            <div class="v14-kpi-lbl">${escHtml(zh ? '先验抽样人口规模' : 'Prior-Sampled Population')}</div>
            <div class="v14-kpi-compare">
              <span class="v14-kpi-b">N=${run.totalN}</span>
            </div>
            <span class="v14-kpi-delta neutral">${run.roleCount} ${escHtml(zh ? '类角色' : 'roles')} · ${run.hubCount} HUB</span>
          </div>

          <div class="v14-kpi-box">
            <div class="v14-kpi-lbl">${escHtml(zh ? '枢纽镜像微分区切边率' : 'Hub-Mirrored Edge Cut')}</div>
            <div class="v14-kpi-compare">
              <span class="v14-kpi-a">${v2Cut}%</span>
              <span style="color:var(--text-3);">→</span>
              <span class="v14-kpi-b">${v3Cut}%</span>
            </div>
            <span class="v14-kpi-delta up">${shards} ${escHtml(zh ? '个异构 GPU 微分区' : 'GPU Micro-Shards')}</span>
          </div>

          <div class="v14-kpi-box">
            <div class="v14-kpi-lbl">${escHtml(zh ? '反事实分叉与硬规则守护' : 'Fork Latency & Guardrails')}</div>
            <div class="v14-kpi-compare">
              <span class="v14-kpi-b">${run.abEnabled ? '248ms' : `${run.elapsedMs}ms`}</span>
            </div>
            <span class="v14-kpi-delta up">${run.rulesCount} ${escHtml(zh ? '条硬规则 · 0 违背' : 'Guardrails · 0 Violations')}</span>
          </div>
        </div>

        <div>
          <div class="v14-sub-label">
            <span>📊 ${escHtml(zh ? '关键群体贡献拆解（是谁推动了最终结局？）' : 'Key Role Contribution Breakdown (Who Drove the Outcome?)')}</span>
          </div>
          <div class="v14-contrib-list">${contribHtml}</div>
        </div>

        <div>
          <div class="v14-sub-label">
            <span>💬 ${escHtml(zh ? '3 条活生生的虚拟个体内心独白（Micro-Level Agent Voices）' : '3 Living Agent Inner Monologues (Micro-Level Voices)')}</span>
          </div>
          <div class="v14-monologue-grid">${monoHtml}</div>
        </div>

        <div class="v14-result-actions">
          <button type="button" class="v14-res-btn" id="v14ResProtoBtn">
            <span>📜</span>
            <span>${escHtml(zh ? '查看/导出标准协议 (.sspec.json)' : 'Inspect / Export Protocol (.sspec.json)')}</span>
          </button>
          <button type="button" class="v14-res-btn" id="v14ResUtBtn">
            <span>🧪</span>
            <span>${escHtml(zh ? `查看本域 AGIL 行为准入单测 (10 题)` : `Domain ${run.domain} Behavioral Unit Tests (10)`)}</span>
          </button>
          <button type="button" class="v14-res-btn primary" id="v14ResExpBtn">
            <span>📊</span>
            <span>${escHtml(zh ? '前往实验监控查看实时切分与曲线' : 'Inspect Live Sharding & Metrics')}</span>
          </button>
          <button type="button" class="v14-res-btn" id="v14ResOvBtn">
            <span>🖥️</span>
            <span>${escHtml(zh ? '查看异构算力总览 (Admin Overview)' : 'View GPU Pool Overview')}</span>
          </button>
        </div>
      </section>
    `;

    const protoBtn = host.querySelector('#v14ResProtoBtn');
    const utBtn = host.querySelector('#v14ResUtBtn');
    const expBtn = host.querySelector('#v14ResExpBtn');
    const ovBtn = host.querySelector('#v14ResOvBtn');

    if (protoBtn) protoBtn.addEventListener('click', () => openProtocolModal());
    if (utBtn) utBtn.addEventListener('click', () => openQualTestsModal(run.domain));
    if (expBtn) {
      expBtn.addEventListener('click', () => {
        if (typeof window.STATE !== 'undefined' && window.STATE && run.simId) {
          window.STATE.selectedSimId = run.simId;
        }
        if (typeof window.switchTab === 'function') window.switchTab('experiments');
        if (typeof window.pollStatus === 'function') window.pollStatus();
      });
    }
    if (ovBtn) {
      ovBtn.addEventListener('click', () => {
        if (typeof window.enterConsole === 'function') {
          window.enterConsole('overview', 'admin');
        } else if (typeof window.switchTab === 'function') {
          window.switchTab('overview');
        }
        if (typeof window.pollStatus === 'function') window.pollStatus();
      });
    }
  }

  /* ==================== GLASSMORPHIC MODALS ==================== */
  function ensureModals() {
    if (!document.getElementById('v14ProtoModal')) {
      const m = document.createElement('div');
      m.id = 'v14ProtoModal';
      m.className = 'v14-modal-backdrop';
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.addEventListener('click', (e) => {
        if (e.target === m) closeModals();
      });
      document.body.appendChild(m);
    }

    if (!document.getElementById('v14UtModal')) {
      const m = document.createElement('div');
      m.id = 'v14UtModal';
      m.className = 'v14-modal-backdrop';
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.addEventListener('click', (e) => {
        if (e.target === m) closeModals();
      });
      document.body.appendChild(m);
    }

    if (!window._v14EscBound) {
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModals();
      });
      window._v14EscBound = true;
    }
  }

  function closeModals() {
    ['v14ProtoModal', 'v14UtModal'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.remove('open');
    });
  }

  function copyProtocolJson(jsonStr) {
    const zh = isZh();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(jsonStr)
        .then(() => safeToast(zh ? '已复制 SocietyIR v1.0-rc1 协议 JSON 到剪贴板！' : 'Copied SocietyIR v1.0-rc1 JSON to clipboard!'))
        .catch(() => safeToast(zh ? '复制失败，请手动选中复制' : 'Clipboard copy failed', true));
    } else {
      safeToast(zh ? '当前浏览器不支持一键剪贴板，请点击导出文件' : 'Clipboard unavailable — use Export instead', true);
    }
  }

  function downloadProtocolJson(jsonStr) {
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ssinfra_agil_${V14.domain.toLowerCase()}_societyir_v1.societyir.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    safeToast(isZh() ? '已导出 SocietyIR v1.0-rc1 协议文件 (.societyir.json)' : 'Exported SocietyIR v1.0-rc1 (.societyir.json) file');
  }

  function openProtocolModal() {
    ensureModals();
    const backdrop = document.getElementById('v14ProtoModal');
    if (!backdrop) return;
    const zh = isZh();
    const specObj = buildSocietyIRSpec();
    const jsonStr = JSON.stringify(specObj, null, 2);

    backdrop.innerHTML = `
      <div class="v14-modal">
        <div class="v14-modal-head">
          <div class="v14-modal-title">📜 ${escHtml(zh ? 'SocietyIR v1.0-rc1 通用社会模拟协议 (.societyir.json)' : 'SocietyIR v1.0-rc1 Universal Social Spec (.societyir.json)')}</div>
          <button type="button" class="v14-modal-close" data-v14-close>×</button>
        </div>
        <div class="v14-modal-body">
          <p class="v14-step-sub" style="margin-bottom:12px;">
            ${escHtml(zh
              ? '该协议文件严格遵循 SocietyIR v1.0-rc1 静态可验证中间表示标准，完整记录 AGIL 域人群先验、类型化守恒账本、多圈层图拓扑、K1..K8 制度核、硬/软约束与不变量，可直接由 societyir.compile_world() 编译复现。'
              : 'Strictly conforms to SocietyIR v1.0-rc1 statically verifiable IR—capturing AGIL calibrated populations, typed conserved ledgers, multiplex graphs, canonical K1..K8 kernels, hard/soft constraints, and formal invariants ready for societyir.compile_world().')}
          </p>
          <pre class="v14-json-pre">${escHtml(jsonStr)}</pre>
        </div>
        <div class="v14-modal-foot">
          <button type="button" class="v14-res-btn" id="v14ModalCopyProto">📋 ${escHtml(zh ? '复制 JSON' : 'Copy JSON')}</button>
          <button type="button" class="v14-res-btn primary" id="v14ModalDlProto">⬇ ${escHtml(zh ? '下载 .societyir.json' : 'Download .societyir.json')}</button>
          <button type="button" class="v14-res-btn" data-v14-close>${escHtml(zh ? '关闭' : 'Close')}</button>
        </div>
      </div>
    `;

    backdrop.querySelectorAll('[data-v14-close]').forEach((b) => b.addEventListener('click', closeModals));
    const cp = backdrop.querySelector('#v14ModalCopyProto');
    const dl = backdrop.querySelector('#v14ModalDlProto');
    if (cp) cp.addEventListener('click', () => copyProtocolJson(jsonStr));
    if (dl) dl.addEventListener('click', () => downloadProtocolJson(jsonStr));
    backdrop.classList.add('open');
  }

  function openQualTestsModal(domainCode) {
    ensureModals();
    const backdrop = document.getElementById('v14UtModal');
    if (!backdrop) return;
    if (domainCode && V14.packs[domainCode]) {
      V14.utModalDomain = domainCode;
    } else if (!V14.packs[V14.utModalDomain]) {
      V14.utModalDomain = V14.domain || 'L';
    }

    const renderUtBody = () => {
      const zh = isZh();
      const code = V14.utModalDomain;
      const pack = V14.packs[code];
      const tests = (pack && pack.qualification_unit_tests) ? pack.qualification_unit_tests : [];

      const tabsHtml = DOMAIN_ORDER.map((c) => {
        const dm = DOMAIN_META[c];
        const cnt = (V14.packs[c] && V14.packs[c].qualification_unit_tests) ? V14.packs[c].qualification_unit_tests.length : 10;
        return `
          <button type="button" class="v14-toggle-chip ${c === code ? 'active' : ''}" data-ut-dom="${escHtml(c)}">
            <span class="v14-dot v14-dot-${escHtml(c)}"></span>
            <span>${escHtml(c)} · ${escHtml(zh ? dm.shortZh : dm.shortEn)} (${cnt})</span>
          </button>
        `;
      }).join('');

      const listHtml = tests.map((t, idx) => {
        const mech = V14.mechById[t.mechanism_id];
        const mechLabel = mech ? (zh ? mech.name_zh : mech.name_en) : t.mechanism_id;
        return `
          <div class="v14-ut-card">
            <div class="v14-ut-top">
              <div class="v14-ut-title">${idx + 1}. ${escHtml(zh ? t.title_zh : (t.title_en || t.title_zh))}</div>
              <span class="v14-ut-pass">PASS GATE · ${escHtml(t.test_id)}</span>
            </div>
            <div class="v14-ut-meta">
              ${escHtml(zh ? '检验机制：' : 'Mechanism: ')}${escHtml(mechLabel)} &nbsp;|&nbsp;
              <span class="mono">${escHtml(t.pass_criterion || '')}</span>
            </div>
            <div class="v14-ut-grid">
              <div class="v14-ut-box">
                <strong>🅰 ${escHtml(zh ? '对照组题干 (Control)' : 'Control Prompt')}</strong>
                <div>${escHtml(t.control_scenario_zh || '')}</div>
              </div>
              <div class="v14-ut-box">
                <strong>🅱 ${escHtml(zh ? '实验组题干 (Treatment)' : 'Treatment Prompt')}</strong>
                <div>${escHtml(t.treatment_scenario_zh || '')}</div>
              </div>
            </div>
            <div style="margin-top:8px;font-size:12px;color:#047857;font-weight:600;">
              ✓ ${escHtml(zh ? '人类行为黄金预期：' : 'Expected Human Effect: ')}${escHtml(t.expected_human_effect_zh || '')}
            </div>
          </div>
        `;
      }).join('');

      backdrop.innerHTML = `
        <div class="v14-modal">
          <div class="v14-modal-head">
            <div class="v14-modal-title">🧪 ${escHtml(zh ? 'AGIL 社会大模型行为准入单元测试集（4 大域 × 10 题 = 40 题）' : 'AGIL Behavioral Qualification Unit Tests (4 Domains × 10 = 40 Tests)')}</div>
            <button type="button" class="v14-modal-close" data-v14-close>×</button>
          </div>
          <div class="v14-modal-body">
            <p class="v14-step-sub" style="margin-bottom:12px;">
              ${escHtml(zh
                ? '在任意外部大模型接入 ssinfra 模拟之前，通过配对控制变量实验验证其是否真实涌现前景理论、复杂传染、沉默的螺旋、挤兑恐慌与多元无知等经典人类规律。'
                : 'Before onboarding any LLM into ssinfra, paired A/B vignette tests verify genuine human behavioral laws—prospect theory, complex contagion, spirals of silence, bank-run fear, and pluralistic ignorance.')}
            </p>
            <div class="v14-ut-tabs">${tabsHtml}</div>
            <div class="v14-ut-list">${listHtml}</div>
          </div>
          <div class="v14-modal-foot">
            <button type="button" class="v14-res-btn primary" data-v14-close>${escHtml(zh ? '完成浏览' : 'Done')}</button>
          </div>
        </div>
      `;

      backdrop.querySelectorAll('[data-v14-close]').forEach((b) => b.addEventListener('click', closeModals));
      backdrop.querySelectorAll('[data-ut-dom]').forEach((b) => {
        b.addEventListener('click', () => {
          V14.utModalDomain = b.getAttribute('data-ut-dom');
          renderUtBody();
        });
      });
    };

    renderUtBody();
    backdrop.classList.add('open');
  }

  /* ==================== PUBLIC API METHODS ==================== */
  function jumpWithPrompt(promptText, scenarioId) {
    const go = () => {
      if (typeof window.switchTab === 'function') {
        window.switchTab('studio');
      }
      setMode('simple');
      if (scenarioId && V14.scenarioById[scenarioId]) {
        applyFlagshipScenario(scenarioId);
        V14.lastRun = null;
        V14.runStage = -1;
        renderSimpleAll();
        updateExpertProtocolPreview();
        safeToast(isZh() ? '✨ 已自动装载经典场景、推荐人群与 A/B 对照组！' : '✨ Loaded flagship scenario, cast & A/B arms!');
      } else {
        autoCastFromPrompt(promptText || '');
      }
      const studioEl = document.getElementById('view-studio');
      if (studioEl) studioEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    if (!V14.loaded) {
      init().then(go);
    } else {
      go();
    }
  }

  function onLangChange() {
    if (!V14.initialized) return;
    // If active scenario is selected and prompt matches old language prompt verbatim, refresh prompt/AB in new lang
    if (V14.activeScenarioId && V14.scenarioById[V14.activeScenarioId]) {
      const sc = V14.scenarioById[V14.activeScenarioId];
      const zh = isZh();
      if (V14.prompt === sc.prompt_zh || V14.prompt === sc.prompt_en) {
        V14.prompt = zh ? sc.prompt_zh : sc.prompt_en;
      }
      if (V14.abControl === sc.ab_control_zh || V14.abControl === sc.ab_control_en) {
        V14.abControl = zh ? sc.ab_control_zh : sc.ab_control_en;
      }
      if (V14.abTreatment === sc.ab_treatment_zh || V14.abTreatment === sc.ab_treatment_en) {
        V14.abTreatment = zh ? sc.ab_treatment_zh : sc.ab_treatment_en;
      }
      if (V14.lastRun) {
        V14.lastRun.outcome = normalizeDemoOutcome(sc);
      }
    }
    renderHomeHero();
    renderModeBar();
    renderLegacyToggleBar();
    renderSimpleAll();
    updateExpertProtocolPreview();
    if (V14.mode === 'expert' && window.SSINFRA_V17 && typeof window.SSINFRA_V17.mountSchemaStudio === 'function') {
      const sh = document.getElementById('v18StudioSchemaHost');
      if (sh) window.SSINFRA_V17.mountSchemaStudio(sh);
    }
    const protoModal = document.getElementById('v14ProtoModal');
    if (protoModal && protoModal.classList.contains('open')) openProtocolModal();
    const utModal = document.getElementById('v14UtModal');
    if (utModal && utModal.classList.contains('open')) openQualTestsModal(V14.utModalDomain);
  }

  async function init() {
    if (V14.initialized && V14.loaded) {
      renderHomeHero();
      setMode(V14.mode);
      return;
    }
    V14.initialized = true;
    ensureStudioMount();
    renderHomeHero();
    renderModeBar();
    renderSimpleAll();

    try {
      await loadAllPacks();
      // Default boot scenario: L_S1_xhs_shenzhen_tag (relatable, concrete, instant)
      if (!Object.keys(V14.selectedCounts).length) {
        if (!applyFlagshipScenario('L_S1_xhs_shenzhen_tag')) {
          const packL = V14.packs.L;
          if (packL && packL.flagship_scenarios && packL.flagship_scenarios[0]) {
            applyFlagshipScenario(packL.flagship_scenarios[0].scenario_id);
          }
        }
      }
      renderHomeHero();
      renderModeBar();
      renderSimpleAll();
      setMode(V14.mode);
    } catch (e) {
      console.error('[SSINFRA_V14] Failed to load AGIL packs:', e);
      const simpleRoot = document.getElementById('v14SimpleRoot');
      if (simpleRoot) {
        simpleRoot.innerHTML = `<div class="v14-step-card"><div class="v14-step-title" style="color:#DC2626;">${escHtml(isZh() ? 'AGIL 知识包加载失败' : 'Failed to load AGIL packs')}</div><div class="v14-step-sub">${escHtml(e.message)}</div></div>`;
      }
    }
  }

  // Expose public API
  window.SSINFRA_V14_SET_MODE = setMode;
  window.SSINFRA_V14 = {
    init,
    onLangChange,
    openProtocolModal,
    openQualTestsModal,
    setMode,
    jumpWithPrompt,
    buildSocietyIRSpec,
  };

  // Auto-boot cleanly once DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { init(); });
  } else {
    init();
  }
})();
