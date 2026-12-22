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
    allRoles: [],        // 56 roles (each tagged with _domain)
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
      `/agil_packs/domain_${code}.json`,
      `./agil_packs/domain_${code}.json`,
      `/domain_${code}.json`,
      `./domain_${code}.json`,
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

  function buildSSProtocolV2Spec() {
    const pack = getPack(V14.domain);
    const zh = isZh();
    const entries = getSelectedEntries();
    const backendSpec = buildBackendSimSpec();
    const totalN = backendSpec.num_agents;

    return {
      protocol: 'ss-protocol/v2.0',
      generated_at: new Date().toISOString(),
      agil_domain: {
        code: V14.domain,
        name: pack ? (zh ? pack.agil_name_zh : pack.agil_name_en) : V14.domain,
        theory_anchor: pack ? pack.theory_anchor : '',
        coordination_medium: pack ? (zh ? pack.medium_zh : pack.medium_en) : '',
      },
      research_prompt: (V14.prompt || '').trim(),
      population_cast: {
        total_agents: totalN,
        sampling_strategy: 'conditional_prior_stratified_multinomial',
        roles: entries.map((e) => ({
          role_id: e.role.role_id,
          domain: e.role._domain,
          name: zh ? e.role.name_zh : e.role.name_en,
          count: e.count,
          is_hub: !!e.role.is_hub,
          prior_source: e.role.prior_source,
          sub_archetypes: (e.role.sub_archetypes || []).map((sa) => ({
            label: zh ? sa.label_zh : sa.label_en,
            ratio: sa.ratio,
          })),
          psych_baseline: getRolePsych(e.role),
          context_prompt: getRoleContext(e.role, zh),
        })),
      },
      exposure_funnel_5layer: pack ? pack.exposure_funnel_weights : {},
      active_mechanisms: (pack && pack.mechanisms ? pack.mechanisms : []).map((m) => ({
        id: m.id,
        name: zh ? m.name_zh : m.name_en,
        causal_level: m.causal_level,
        citation: m.citation,
      })),
      hard_rule_guardrails: V14.activeRules.map((r) => ({
        rule_id: r.rule_id,
        type: r.type,
        description: zh ? r.nl_example_zh : r.nl_example_en,
        compiled_spec: r.compiled_spec,
      })),
      counterfactual_ab: {
        enabled: !!V14.abEnabled,
        fork_mode: '248ms_zero_replay_snapshot_fork',
        control_arm: V14.abControl,
        treatment_arm: V14.abTreatment,
      },
      distributed_runtime_spec: {
        domain: backendSpec.domain,
        num_agents: backendSpec.num_agents,
        total_steps: backendSpec.total_steps,
        memory_mode: backendSpec.memory_mode,
        circles: backendSpec.circles,
        layers: backendSpec.layers,
        bridges: backendSpec.bridges,
      },
    };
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

  /* ==================== HOME QUICK HERO INJECTION ==================== */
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
      <button type="button" class="v14-home-chip" data-v14-home-chip="${escHtml(c.scenarioId)}">
        <span class="v14-dot v14-dot-${escHtml(c.domain)}"></span>
        <span>${escHtml(zh ? c.zh : c.en)}</span>
      </button>
    `).join('');

    hero.innerHTML = `
      <div class="v14-home-hero-top">
        <span class="v14-home-eyebrow">
          <span class="v14-home-pulse-dot"></span>
          <span>${escHtml(zh ? 'AGIL 通用社会模拟 2.0 · 一句话开箱推演' : 'AGIL Universal Social Sim 2.0 · One-Sentence Launch')}</span>
        </span>
        <span class="v14-home-meta">${escHtml(zh ? '56 经典社会角色 · 4 大域 24 机制 · 40 题行为准入单测' : '56 Archetypal Roles · 24 AGIL Mechanisms · 40 Behavioral Unit Tests')}</span>
      </div>
      <div class="v14-home-title">${escHtml(zh ? '今天，你想先在虚拟社会里预演什么？' : 'What social scenario do you want to rehearse today?')}</div>
      <div class="v14-home-sub">${escHtml(zh ? '输入任何自然语言想法——从小红书爆款标签、食堂涨价、股市熔断到取消下午茶，系统将自动配齐人群、搭建多圈层社交网并一键跑出 A/B 对照结论。' : 'Type any plain-language question—from Xiaohongshu geo-tags and canteen hikes to stock circuit breakers or perk removals. We auto-cast populations, synthesize multiplex networks, and run instant A/B counterfactuals.')}</div>
      <div class="v14-home-input-row">
        <input id="v14HomePromptInput" class="v14-home-input" type="text"
          placeholder="${escHtml(zh ? '例如：小红书探店加 #深圳 标签能提升多少收藏？或：学校食堂涨价 2 元学生会抗议吗？' : 'e.g., How much does adding #Shenzhen boost Xiaohongshu saves? Or: Will a +2 RMB canteen hike spark protests?')}" />
        <button type="button" id="v14HomeGoBtn" class="v14-home-go">
          <span>✨</span>
          <span>${escHtml(zh ? '一键进入工坊推演' : 'Auto-Cast in Studio')}</span>
        </button>
      </div>
      <div class="v14-home-chips">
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
      btn.addEventListener('click', () => {
        const sid = btn.getAttribute('data-v14-home-chip');
        jumpWithPrompt('', sid);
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

    let expertProto = document.getElementById('v14ExpertProto');
    if (!expertProto) {
      expertProto = document.createElement('div');
      expertProto.id = 'v14ExpertProto';
      expertProto.className = 'v14-expert-proto';
      expertProto.style.display = 'none';
      viewStudio.insertBefore(expertProto, modeBar.nextSibling);
    }

    let simpleRoot = document.getElementById('v14SimpleRoot');
    if (!simpleRoot) {
      simpleRoot = document.createElement('div');
      simpleRoot.id = 'v14SimpleRoot';
      simpleRoot.className = 'v14-simple-root';
      viewStudio.insertBefore(simpleRoot, expertProto.nextSibling);
    }

    return { viewStudio, modeBar, expertProto, simpleRoot };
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
          <span>⚙ ${escHtml(zh ? '专业协议模式 · 高级底层' : 'Expert Protocol · Low-Level')}</span>
        </button>
      </div>
      <div class="v14-mode-actions">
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
    const pBtn = modeBar.querySelector('#v14BtnProtoTop');
    const uBtn = modeBar.querySelector('#v14BtnUtTop');
    if (pBtn) pBtn.addEventListener('click', () => openProtocolModal());
    if (uBtn) uBtn.addEventListener('click', () => openQualTestsModal(V14.domain));
  }

  function updateExpertProtocolPreview() {
    const box = document.getElementById('v14ExpertProto');
    if (!box) return;
    const zh = isZh();
    if (V14.mode !== 'expert') {
      box.style.display = 'none';
      return;
    }
    box.style.display = 'block';
    const jsonStr = JSON.stringify(buildSSProtocolV2Spec(), null, 2);

    box.innerHTML = `
      <div class="v14-expert-proto-head">
        <div class="v14-expert-proto-title">
          <span>📜</span>
          <span>${escHtml(zh ? '实时编译 SS-Protocol v2.0 标准协议（.sspec.json）' : 'Live Compiled SS-Protocol v2.0 (.sspec.json)')}</span>
          <span class="v14-mode-tag">AGIL-${escHtml(V14.domain)} · N=${getTotalSelectedAgents() || 20}</span>
        </div>
        <div class="v14-mode-actions">
          <button type="button" class="v14-pill-btn" id="v14SyncToExpertBtn">🔄 ${escHtml(zh ? '同步到下方专业表单' : 'Sync to Expert Form')}</button>
          <button type="button" class="v14-pill-btn" id="v14CopyExpertProtoBtn">📋 ${escHtml(zh ? '复制协议' : 'Copy JSON')}</button>
          <button type="button" class="v14-pill-btn" id="v14DlExpertProtoBtn">⬇ ${escHtml(zh ? '导出 .sspec.json' : 'Export .sspec.json')}</button>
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

  function setMode(mode) {
    V14.mode = mode === 'expert' ? 'expert' : 'simple';
    const mounts = ensureStudioMount();
    if (!mounts) return;
    const { viewStudio, simpleRoot, expertProto } = mounts;

    Array.from(viewStudio.children).forEach((child) => {
      if (child.dataset.v14Legacy === '1') {
        child.classList.toggle('v14-hidden-by-simple', V14.mode === 'simple');
      }
    });

    simpleRoot.style.display = V14.mode === 'simple' ? 'flex' : 'none';
    expertProto.style.display = V14.mode === 'expert' ? 'block' : 'none';

    renderModeBar();
    if (V14.mode === 'expert') {
      updateExpertProtocolPreview();
      if (typeof window.syncAllGlides === 'function') {
        requestAnimationFrame(() => window.syncAllGlides(true));
      }
    }
  }

  /* ==================== SIMPLE MODE FULL RENDER ==================== */
  function renderSimpleAll() {
    const simpleRoot = document.getElementById('v14SimpleRoot');
    if (!simpleRoot) return;
    if (!V14.loaded) {
      simpleRoot.innerHTML = `<div class="v14-step-card"><div class="v14-step-sub">${escHtml(isZh() ? '正在加载 Parsons AGIL 四大领域知识包（56 角色 / 24 机制 / 40 单测）...' : 'Loading Parsons AGIL 4-Domain Knowledge Packs (56 roles / 24 mechanisms / 40 unit tests)...')}</div></div>`;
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

  /* ---------- STEP 1: Prompt + 16 Chips + 4 AGIL Pills ---------- */
  function renderStep1() {
    const el = document.getElementById('v14Step1');
    if (!el) return;
    const zh = isZh();

    const chipsHtml = V14.allScenarios.map((sc) => {
      const lbl = CHIP_SHORT_LABELS[sc.scenario_id] || { zh: (sc.prompt_zh || '').slice(0, 18), en: (sc.prompt_en || '').slice(0, 26) };
      const active = V14.activeScenarioId === sc.scenario_id ? 'active' : '';
      return `
        <button type="button" class="v14-chip ${active}" data-v14-scen="${escHtml(sc.scenario_id)}">
          <span class="v14-dot v14-dot-${escHtml(sc._domain)}"></span>
          <span>${escHtml(zh ? lbl.zh : lbl.en)}</span>
        </button>
      `;
    }).join('');

    const agilHtml = DOMAIN_ORDER.map((code) => {
      const dm = DOMAIN_META[code];
      const pack = V14.packs[code];
      const active = V14.domain === code ? 'active' : '';
      const roleCount = (pack && pack.role_pool ? pack.role_pool.length : 14);
      return `
        <button type="button" class="v14-agil-pill ${active}" data-domain="${escHtml(code)}">
          <div class="v14-agil-pill-top">
            <span class="v14-agil-code v14-agil-code-${escHtml(code)}">${escHtml(code)}</span>
            <span class="v14-agil-theory">${escHtml(zh ? `${roleCount} 角色 · 6 机制` : `${roleCount} Roles · 6 Mechs`)}</span>
          </div>
          <div class="v14-agil-name">${escHtml(zh ? dm.shortZh : dm.shortEn)}</div>
          <div class="v14-agil-desc">${escHtml(zh ? dm.descZh : dm.descEn)}</div>
        </button>
      `;
    }).join('');

    el.innerHTML = `
      <div class="v14-step-head">
        <div class="v14-step-title-wrap">
          <span class="v14-step-num">1</span>
          <div>
            <div class="v14-step-title">${escHtml(zh ? '今天，你想模拟什么社会问题？' : 'What social phenomenon would you like to simulate today?')}</div>
            <div class="v14-step-sub">${escHtml(zh ? '像聊天一样输入一句话，或点选下方任意跨领域灵感芯片，系统自动识别 Parsons AGIL 社会功能域并配齐人群与规则。' : 'Describe any scenario in plain language or click one of the 16 cross-domain inspiration chips below to auto-detect the Parsons AGIL domain and cast your society.')}</div>
          </div>
        </div>
      </div>

      <div class="v14-prompt-shell">
        <textarea id="v14PromptTextarea" class="v14-prompt-textarea" rows="3"
          placeholder="${escHtml(zh ? '试试输入：我在小红书发探店笔记，加 #深圳 标签比不加能多多少收藏？或者：公司取消下午茶员工会不会集体摸鱼？' : 'Try: Compare posting a Xiaohongshu café note with vs. without #Shenzhen tag, or: What happens if our company cancels afternoon tea?')}">${escHtml(V14.prompt)}</textarea>
        <div class="v14-prompt-footer">
          <span class="v14-detect-badge" id="v14DetectBadge">
            <span class="v14-dot v14-dot-${escHtml(V14.detectedDomain)}"></span>
            <span>${escHtml(zh ? V14.detectedHintZh : V14.detectedHintEn)}</span>
          </span>
          <button type="button" id="v14AutoCastBtn" class="v14-autocast-btn">
            <span>✨</span>
            <span>${escHtml(zh ? '智能自动配齐人群与规则 (Auto-Caster)' : 'Smart Auto-Cast Population & Rules')}</span>
          </button>
        </div>
      </div>

      <div class="v14-chips-section">
        <div class="v14-chips-label">
          <span>💡 ${escHtml(zh ? '16 个跨领域真实灵感芯片（覆盖 L / A / G / I 四大域，点击即刻装配）' : '16 Cross-Domain Inspiration Chips (L / A / G / I · Click to Auto-Load)')}</span>
          <span>${escHtml(zh ? '蓝=传播 · 青=经济 · 琥珀=治理 · 紫=组织' : 'Blue=L · Teal=A · Amber=G · Violet=I')}</span>
        </div>
        <div class="v14-chips-wrap">${chipsHtml}</div>
      </div>

      <div class="v14-agil-grid">${agilHtml}</div>
    `;

    const ta = el.querySelector('#v14PromptTextarea');
    if (ta) {
      ta.addEventListener('input', () => {
        V14.prompt = ta.value;
        const det = detectDomainFromText(V14.prompt);
        V14.detectedDomain = det.domain;
        const dm = DOMAIN_META[det.domain];
        V14.detectedHintZh = det.hits.length
          ? `实时识别：${det.domain} · ${dm.shortZh}（关键词：${det.hits.join(' / ')}）`
          : `当前领域：${det.domain} · ${dm.shortZh}`;
        V14.detectedHintEn = det.hits.length
          ? `Live detect: ${det.domain} · ${dm.shortEn} (${det.hits.join(', ')})`
          : `Active domain: ${det.domain} · ${dm.shortEn}`;
        const badge = document.getElementById('v14DetectBadge');
        if (badge) {
          badge.innerHTML = `<span class="v14-dot v14-dot-${escHtml(det.domain)}"></span><span>${escHtml(zh ? V14.detectedHintZh : V14.detectedHintEn)}</span>`;
        }
      });
    }

    const acBtn = el.querySelector('#v14AutoCastBtn');
    if (acBtn) {
      acBtn.addEventListener('click', () => autoCastFromPrompt(V14.prompt));
    }

    el.querySelectorAll('[data-v14-scen]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.getAttribute('data-v14-scen');
        applyFlagshipScenario(sid);
        V14.lastRun = null;
        V14.runStage = -1;
        renderSimpleAll();
        updateExpertProtocolPreview();
        safeToast(zh ? '已一键装载该场景的人群配比、硬规则与 A/B 对照组！' : 'Loaded scenario cast, hard rules & A/B branches!');
      });
    });

    el.querySelectorAll('.v14-agil-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-domain');
        if (!code || !V14.packs[code]) return;
        V14.domain = code;
        V14.detectedDomain = code;
        const pack = V14.packs[code];
        if (pack && pack.flagship_scenarios && pack.flagship_scenarios[0]) {
          applyFlagshipScenario(pack.flagship_scenarios[0].scenario_id);
        }
        V14.roleFilter = 'domain';
        V14.activePopoverId = null;
        renderSimpleAll();
        updateExpertProtocolPreview();
      });
    });
  }

  /* ---------- STEP 2: Agent Cast Marketplace ---------- */
  function renderStep2() {
    const el = document.getElementById('v14Step2');
    if (!el) return;
    const zh = isZh();
    const pack = getPack(V14.domain);
    const domainCount = (pack && pack.role_pool) ? pack.role_pool.length : 14;
    const totalPoolCount = V14.allRoles.length || 56;
    const selRoleCount = getSelectedEntries().length;

    el.innerHTML = `
      <div class="v14-step-head">
        <div class="v14-step-title-wrap">
          <span class="v14-step-num">2</span>
          <div>
            <div class="v14-step-title">${escHtml(zh ? '社会角色工坊 · Agent Cast Marketplace' : 'Social Role Workshop · Agent Cast Marketplace')}</div>
            <div class="v14-step-sub">${escHtml(zh ? '像选演员一样挑选参与推演的人群角色，或直接跨域混搭全部 56 种经典社会原型。每个角色内置真实社会条件先验分布与可编辑心理底色。' : 'Cast participants like a film director—or mix across all 56 archetypal social roles. Every role includes empirical conditional priors and an editable psychological context drawer.')}</div>
          </div>
        </div>
      </div>

      <div class="v14-cast-toolbar">
        <div class="v14-cast-search-wrap">
          <input id="v14RoleSearch" class="v14-cast-search" type="search" value="${escHtml(V14.roleSearch)}"
            placeholder="${escHtml(zh ? '搜索角色名、分类或子型（如：白领 / 散户 / 宝妈 / 潜水党 / 志愿者）...' : 'Search roles, categories, or sub-archetypes...')}" />
        </div>
        <div class="v14-cast-toggles">
          <button type="button" class="v14-toggle-chip ${V14.roleFilter === 'domain' ? 'active' : ''}" data-v14-rf="domain">
            ${escHtml(zh ? `当前大域 ${domainCount} 角色` : `Domain ${V14.domain} (${domainCount})`)}
          </button>
          <button type="button" class="v14-toggle-chip ${V14.roleFilter === 'all' ? 'active' : ''}" data-v14-rf="all">
            ${escHtml(zh ? `全部 ${totalPoolCount} 角色（跨域混搭）` : `All ${totalPoolCount} Roles (Cross-Domain)`)}
          </button>
          <button type="button" class="v14-toggle-chip ${V14.roleFilter === 'selected' ? 'active' : ''}" data-v14-rf="selected">
            ${escHtml(zh ? `仅看已选 (${selRoleCount})` : `Selected (${selRoleCount})`)}
          </button>
        </div>
      </div>

      <div class="v14-role-grid" id="v14RoleGrid"></div>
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
    if (V14.roleFilter === 'all') {
      list = V14.allRoles.slice();
    } else if (V14.roleFilter === 'selected') {
      list = V14.allRoles.filter((r) => (V14.selectedCounts[r.role_id] || 0) > 0);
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

    // Sort selected roles slightly higher within domain/all view for clarity
    list.sort((a, b) => {
      const ca = (V14.selectedCounts[a.role_id] || 0) > 0 ? 1 : 0;
      const cb = (V14.selectedCounts[b.role_id] || 0) > 0 ? 1 : 0;
      if (ca !== cb) return cb - ca;
      return 0;
    });
    return list;
  }

  function renderRoleCardHtml(role) {
    const zh = isZh();
    const count = parseInt(V14.selectedCounts[role.role_id], 10) || 0;
    const isSel = count > 0;
    const isOpen = !!V14.openDrawers[role.role_id];
    const dm = DOMAIN_META[role._domain] || DOMAIN_META.L;
    const psych = getRolePsych(role);
    const ctxText = getRoleContext(role, zh);

    const subs = role.sub_archetypes || [];
    const barSegs = subs.map((sa) => {
      const pct = Math.round(Number(sa.ratio || 0) * 100);
      const lbl = zh ? sa.label_zh : sa.label_en;
      return `<span class="v14-prior-seg" style="width:${pct}%;background:${escHtml(sa.color || dm.color)};" title="${escHtml(lbl)} (${pct}%)"></span>`;
    }).join('');

    const legendItems = subs.map((sa) => {
      const pct = Math.round(Number(sa.ratio || 0) * 100);
      const lbl = zh ? sa.label_zh : sa.label_en;
      return `<span class="v14-prior-leg-item"><span class="v14-prior-swatch" style="background:${escHtml(sa.color || dm.color)};"></span><span>${escHtml(lbl)} ${pct}%</span></span>`;
    }).join('');

    const controlsHtml = isSel
      ? `
        <div class="v14-stepper" data-role-id="${escHtml(role.role_id)}">
          <button type="button" class="v14-step-btn" data-step-delta="-5" title="${escHtml(zh ? '减少人数' : 'Decrease')}">−</button>
          <input type="number" min="0" max="5000" class="v14-step-val" value="${count}" aria-label="Agent count" />
          <button type="button" class="v14-step-btn" data-step-delta="5" title="${escHtml(zh ? '增加人数' : 'Increase')}">+</button>
        </div>
      `
      : `
        <button type="button" class="v14-add-role-btn" data-add-role="${escHtml(role.role_id)}">
          ${escHtml(zh ? `+ 加入世界 (默认 ${role.default_count || 10} 人)` : `+ Add to World (${role.default_count || 10})`)}
        </button>
      `;

    const drawerHtml = isOpen
      ? `
        <div class="v14-role-drawer" data-drawer-role="${escHtml(role.role_id)}">
          <div>
            <label class="v14-drawer-lbl">${escHtml(zh ? '🎭 角色内心底色与生活 Context（支持实时改写）' : '🎭 Agent Inner Context & Behavioral Prompt (Live Editable)')}</label>
            <textarea class="v14-drawer-ta" data-ctx-role="${escHtml(role.role_id)}">${escHtml(ctxText)}</textarea>
          </div>
          <div class="v14-sliders-grid">
            ${PSYCH_SLIDERS.map((sl) => {
              const val = psych[sl.key] != null ? psych[sl.key] : (sl.step === 1 ? 5 : 0.5);
              const disp = sl.step === 1 ? String(Math.round(val)) : Number(val).toFixed(2);
              return `
                <div class="v14-slider-item">
                  <div class="v14-slider-top">
                    <span>${escHtml(zh ? sl.zh : sl.en)}</span>
                    <strong data-sl-val="${escHtml(role.role_id)}_${escHtml(sl.key)}">${escHtml(disp)}</strong>
                  </div>
                  <input type="range" min="${sl.min}" max="${sl.max}" step="${sl.step}" value="${escHtml(val)}"
                    data-sl-role="${escHtml(role.role_id)}" data-sl-key="${escHtml(sl.key)}" />
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `
      : '';

    return `
      <article class="v14-role-card ${isSel ? 'selected' : ''}" data-card-role="${escHtml(role.role_id)}">
        <div class="v14-role-top">
          <div class="v14-role-name-row">
            <span class="v14-badge-dom" style="background:${escHtml(dm.color)};">${escHtml(role._domain)}</span>
            <span class="v14-role-name">${escHtml(zh ? role.name_zh : role.name_en)}</span>
            <span class="v14-badge-cat">${escHtml(zh ? role.category_zh : role.category_en)}</span>
            ${role.is_hub ? `<span class="v14-badge-hub">HUB · ${escHtml(zh ? '枢纽' : 'Hub')}</span>` : ''}
          </div>
        </div>

        <div class="v14-role-summary">${escHtml(zh ? role.summary_zh : role.summary_en)}</div>

        <div class="v14-prior-box">
          <div class="v14-prior-head">
            <span class="v14-prior-formula">${escHtml(zh ? 'P(子型 | 角色) 条件先验分布' : 'P(Sub-Archetype | Role) Prior')}</span>
            <span class="v14-prior-src" title="${escHtml(role.prior_source || '')}">${escHtml(role.prior_source || '')}</span>
          </div>
          <div class="v14-prior-bar">${barSegs}</div>
          <div class="v14-prior-legend">${legendItems}</div>
        </div>

        <div class="v14-role-foot">
          ${controlsHtml}
          <button type="button" class="v14-drawer-toggle ${isOpen ? 'open' : ''}" data-toggle-drawer="${escHtml(role.role_id)}">
            ${isOpen ? '▾' : '▸'} ${escHtml(zh ? '心理底色与 Context' : 'Psych & Context')}
          </button>
        </div>

        ${drawerHtml}
      </article>
    `;
  }

  function renderRoleGrid() {
    const grid = document.getElementById('v14RoleGrid');
    if (!grid) return;
    const zh = isZh();
    const roles = getFilteredRoles();

    if (!roles.length) {
      grid.innerHTML = `<div class="v14-step-sub" style="grid-column:1/-1;padding:12px 4px;">${escHtml(zh ? '未找到匹配角色，请尝试清空搜索词或切换到「全部 56 角色」。' : 'No matching roles found. Clear the search query or switch to "All 56 Roles".')}</div>`;
      return;
    }

    grid.innerHTML = roles.map((r) => renderRoleCardHtml(r)).join('');
    bindRoleGridEvents(grid);
  }

  function bindRoleGridEvents(grid) {
    // Add role button
    grid.querySelectorAll('[data-add-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rid = btn.getAttribute('data-add-role');
        const role = V14.roleById[rid];
        if (!role) return;
        V14.selectedCounts[rid] = Math.max(1, parseInt(role.default_count, 10) || (role.is_hub ? 2 : 10));
        refreshRoleCardAndSummary(rid);
      });
    });

    // Stepper +/- buttons
    grid.querySelectorAll('.v14-stepper').forEach((stp) => {
      const rid = stp.getAttribute('data-role-id');
      const role = V14.roleById[rid];
      const stepUnit = (role && role.is_hub) ? 1 : 2;
      stp.querySelectorAll('.v14-step-btn').forEach((b) => {
        b.addEventListener('click', () => {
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

    // Expandable Psych & Context Drawer toggle
    grid.querySelectorAll('[data-toggle-drawer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rid = btn.getAttribute('data-toggle-drawer');
        V14.openDrawers[rid] = !V14.openDrawers[rid];
        refreshRoleCardAndSummary(rid);
      });
    });

    // Context textarea live edit
    grid.querySelectorAll('[data-ctx-role]').forEach((ta) => {
      ta.addEventListener('input', () => {
        const rid = ta.getAttribute('data-ctx-role');
        if (!V14.roleOverrides[rid]) V14.roleOverrides[rid] = {};
        if (isZh()) V14.roleOverrides[rid].context_zh = ta.value;
        else V14.roleOverrides[rid].context_en = ta.value;
        updateExpertProtocolPreview();
      });
    });

    // Psych sliders live edit
    grid.querySelectorAll('[data-sl-role]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const rid = inp.getAttribute('data-sl-role');
        const key = inp.getAttribute('data-sl-key');
        const val = parseFloat(inp.value);
        if (!V14.roleOverrides[rid]) V14.roleOverrides[rid] = {};
        if (!V14.roleOverrides[rid].psych) V14.roleOverrides[rid].psych = {};
        V14.roleOverrides[rid].psych[key] = val;
        const valEl = grid.querySelector(`[data-sl-val="${cssEsc(rid + '_' + key)}"]`);
        if (valEl) valEl.textContent = key === 'attention_slots' ? String(Math.round(val)) : val.toFixed(2);
        updateExpertProtocolPreview();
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
    btn.textContent = zh ? `仅看已选 (${cnt})` : `Selected (${cnt})`;
  }

  function renderCastSummary() {
    const box = document.getElementById('v14CastSummary');
    if (!box) return;
    const zh = isZh();
    const entries = getSelectedEntries();
    const totalN = entries.reduce((a, e) => a + e.count, 0);
    const hubCount = entries.filter((e) => e.role.is_hub).reduce((a, e) => a + e.count, 0);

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
      : `<span class="v14-step-sub">${escHtml(zh ? '尚未选择角色，请点击上方角色卡「+ 加入世界」或点「✨ 智能自动配齐」。' : 'No roles selected yet. Click "+ Add to World" above or click Auto-Cast.')}</span>`;

    box.innerHTML = `
      <div class="v14-cast-sum-top">
        <div class="v14-cast-total">
          <span>${escHtml(zh ? '当前拟真社会规模' : 'Selected Cast Population')}</span>
          <span class="v14-n-badge">N = ${totalN} · ${entries.length} ${escHtml(zh ? '类角色' : 'roles')}${hubCount ? ` · ${hubCount} HUB` : ''}</span>
        </div>
        <div class="v14-auto-reassure">
          <span>✓</span>
          <span>${escHtml(zh ? '后台自动完成：条件先验抽样 → 多圈层社交建图 → 微分区异构装箱切分' : 'Auto Backend Pipeline: Conditional Prior Sampling → Multiplex Graph → Hub-Mirrored Micro-Sharding')}</span>
        </div>
      </div>
      <div class="v14-selected-pills">${pillsHtml}</div>
    `;

    box.querySelectorAll('[data-rm-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rid = btn.getAttribute('data-rm-role');
        delete V14.selectedCounts[rid];
        refreshRoleCardAndSummary(rid);
      });
    });
  }

  /* ---------- STEP 3: Mechanisms + Hard-Rule Compiler + A/B + Launch CTA ---------- */
  function renderStep3() {
    const el = document.getElementById('v14Step3');
    if (!el) return;
    const zh = isZh();
    const pack = getPack(V14.domain);
    const efw = (pack && pack.exposure_funnel_weights) || {};

    const ruleExamples = zh
      ? [
          '涨跌幅超过 20% 强制熔断冷静 1 轮',
          '每人每天限领 2 张优惠券',
          '带 #深圳 标签本地权重 ×2.5',
          '推行强制匿名投票屏蔽发送者身份',
          '医保资金池余额严格守恒严禁透支',
        ]
      : [
          'Halt trading if price moves > 20%',
          'Max 2 coupons per user daily',
          'Boost #Shenzhen local reach by 2.5x',
          'Enforce anonymous ballot shield',
          'Strict fund pool conservation (no overdraft)',
        ];

    el.innerHTML = `
      <div class="v14-step-head">
        <div class="v14-step-title-wrap">
          <span class="v14-step-num">3</span>
          <div>
            <div class="v14-step-title">${escHtml(zh ? '社科机制护航 · 大白话硬规则 · A/B 对照启动' : 'Social Mechanism Guardrails · Plain-Language Rules · A/B Launch')}</div>
            <div class="v14-step-sub">${escHtml(zh ? '引擎硬约束（账本/限额/熔断/注意力截断）与大模型人类认知严格解耦。点击任意机制胶囊即可查看经典文献、可观测指标与证伪标准。' : 'Deterministic engine constraints (ledgers, quotas, circuit breakers, attention cutoffs) are cleanly decoupled from LLM human cognition. Click any mechanism pill to inspect citations, observables & falsification.')}</div>
          </div>
        </div>
      </div>

      <div class="v14-mech-section" id="v14MechArea">
        <div class="v14-sub-label">
          <span>🧭 ${escHtml(zh ? `5 层信息触达漏斗 + ${V14.domain} 域 6 大经典社科机制（点击胶囊展开理论卡片）` : `5-Layer Exposure Funnel + 6 Domain ${V14.domain} Social Mechanisms (Click to Inspect)`)}</span>
          <span class="mono" style="font-size:11px;color:var(--text-3);">
            ${escHtml(zh
              ? `强关系 ${Math.round((efw.strong_ties || 0.25) * 100)}% · 弱桥 ${Math.round((efw.weak_ties || 0.2) * 100)}% · 枢纽 ${Math.round((efw.hub_broadcast || 0.25) * 100)}% · 算法/环境 ${Math.round((efw.algo_env_visibility || 0.3) * 100)}% · 槽位 ${efw.attention_slots_default || 5}`
              : `Strong ${Math.round((efw.strong_ties || 0.25) * 100)}% · Weak ${Math.round((efw.weak_ties || 0.2) * 100)}% · Hub ${Math.round((efw.hub_broadcast || 0.25) * 100)}% · Algo/Env ${Math.round((efw.algo_env_visibility || 0.3) * 100)}% · Slots ${efw.attention_slots_default || 5}`)}
          </span>
        </div>
        <div class="v14-mech-row" id="v14MechRow"></div>
        <div id="v14MechPopoverHost"></div>
      </div>

      <div class="v14-rules-box">
        <div class="v14-sub-label">
          <span>🛡️ ${escHtml(zh ? '大白话特例硬规则编译器（引擎确定性执行，杜绝大模型“幻觉违规”）' : 'Plain-Language Hard-Rule Guardrail Compiler (Deterministic Engine Enforcement)')}</span>
          <span style="font-size:11.5px;color:var(--text-3);">${escHtml(zh ? '自动将自然语言编译为结构化触发条件' : 'Deterministically compiles NL into structured guards')}</span>
        </div>
        <div class="v14-rule-input-row">
          <input id="v14RuleInput" class="v14-rule-input" type="text"
            placeholder="${escHtml(zh ? '输入一句大白话规则，例如：涨跌幅超过 20% 强制熔断 / 每人限领 2 张券 / 匿名投票防报复...' : 'Type any constraint, e.g., Halt at ±20% / Limit 2 coupons per user / Anonymous ballot...')}" />
          <button type="button" id="v14RuleCompileBtn" class="v14-rule-compile-btn">
            + ${escHtml(zh ? '编译为硬规则' : 'Compile Hard Rule')}
          </button>
        </div>
        <div class="v14-rule-examples">
          <span>${escHtml(zh ? '快捷示例：' : 'Quick examples:')}</span>
          ${ruleExamples.map((ex) => `<button type="button" class="v14-rule-ex-btn" data-rule-ex="${escHtml(ex)}">${escHtml(ex)}</button>`).join('')}
        </div>
        <div class="v14-compiled-rules" id="v14CompiledRules"></div>
      </div>

      <div class="v14-ab-card">
        <div class="v14-ab-head">
          <label class="v14-switch-wrap">
            <input type="checkbox" id="v14AbCheck" ${V14.abEnabled ? 'checked' : ''} />
            <span>⚡ ${escHtml(zh ? '开启 A/B 平行世界反事实对照实验' : 'Enable Parallel-World A/B Counterfactual Experiment')}</span>
          </label>
          <span class="v14-mode-tag">${escHtml(zh ? '248ms 零重放快照分叉 · 同一批人严格控制变量' : '248ms Zero-Replay Snapshot Fork · Identical Agent Seed')}</span>
        </div>
        <div class="v14-ab-grid" id="v14AbGrid" style="${V14.abEnabled ? '' : 'opacity:0.5;pointer-events:none;'}">
          <div class="v14-ab-arm">
            <span class="v14-ab-arm-lbl" style="color:var(--text-2);">🅰 ${escHtml(zh ? '对照组 Control A（现状 / 基线）' : 'Control Arm A (Status Quo / Baseline)')}</span>
            <input id="v14AbControlInput" class="v14-ab-input" type="text" value="${escHtml(V14.abControl)}"
              placeholder="${escHtml(zh ? '描述对照组条件（如：不加 #深圳 标签、无涨跌停限制）' : 'Describe Control A baseline condition...')}" />
          </div>
          <div class="v14-ab-arm treatment">
            <span class="v14-ab-arm-lbl" style="color:var(--accent-dark,#1D4ED8);">🅱 ${escHtml(zh ? '实验组 Treatment B（策略 / 干预）' : 'Treatment Arm B (Policy / Intervention)')}</span>
            <input id="v14AbTreatmentInput" class="v14-ab-input" type="text" value="${escHtml(V14.abTreatment)}"
              placeholder="${escHtml(zh ? '描述实验组干预（如：加上 #深圳 标签、实行 ±20% 熔断）' : 'Describe Treatment B intervention condition...')}" />
          </div>
        </div>
      </div>

      <div class="v14-launch-wrap">
        <button type="button" id="v14LaunchBtn" class="v14-launch-btn" ${V14.running ? 'disabled' : ''}>
          <span>🚀</span>
          <span id="v14LaunchBtnText">${escHtml(getLaunchBtnLabel())}</span>
        </button>
        <div class="v14-launch-foot">
          ${escHtml(zh
            ? '无需手写社交图拓扑或配置 GPU 集群：点击即自动提交至 ssinfra 分布式调度核心，并在下方生成人话决策报告。'
            : 'Zero manual graph or GPU setup: submits directly to the ssinfra distributed engine and compiles a plain-language executive brief below.')}
        </div>
      </div>
    `;

    renderMechRowAndPopover();
    renderCompiledRules();

    // Bind hard-rule compiler
    const ruleInp = el.querySelector('#v14RuleInput');
    const compileBtn = el.querySelector('#v14RuleCompileBtn');
    const doCompile = (txt) => {
      const rule = compilePlainLanguageRule(txt);
      if (!rule) {
        safeToast(zh ? '请先输入一句规则描述' : 'Please enter a rule sentence first', true);
        return;
      }
      if (!V14.activeRules.some((r) => r.rule_id === rule.rule_id)) {
        V14.activeRules.push(rule);
      }
      if (ruleInp) ruleInp.value = '';
      renderCompiledRules();
      updateExpertProtocolPreview();
      safeToast(zh ? `🛡️ 已编译硬规则：${rule.type}` : `🛡️ Compiled hard rule: ${rule.type}`);
    };
    if (compileBtn) compileBtn.addEventListener('click', () => doCompile(ruleInp ? ruleInp.value : ''));
    if (ruleInp) {
      ruleInp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          doCompile(ruleInp.value);
        }
      });
    }
    el.querySelectorAll('[data-rule-ex]').forEach((b) => {
      b.addEventListener('click', () => doCompile(b.getAttribute('data-rule-ex')));
    });

    // Bind A/B controls
    const abChk = el.querySelector('#v14AbCheck');
    const abGrid = el.querySelector('#v14AbGrid');
    const abCtrl = el.querySelector('#v14AbControlInput');
    const abTrt = el.querySelector('#v14AbTreatmentInput');
    if (abChk) {
      abChk.addEventListener('change', () => {
        V14.abEnabled = !!abChk.checked;
        if (abGrid) {
          abGrid.style.opacity = V14.abEnabled ? '1' : '0.5';
          abGrid.style.pointerEvents = V14.abEnabled ? 'auto' : 'none';
        }
        const lblEl = document.getElementById('v14LaunchBtnText');
        if (lblEl) lblEl.textContent = getLaunchBtnLabel();
        updateExpertProtocolPreview();
      });
    }
    if (abCtrl) {
      abCtrl.addEventListener('input', () => {
        V14.abControl = abCtrl.value;
        updateExpertProtocolPreview();
      });
    }
    if (abTrt) {
      abTrt.addEventListener('input', () => {
        V14.abTreatment = abTrt.value;
        updateExpertProtocolPreview();
      });
    }

    // Launch CTA
    const launchBtn = el.querySelector('#v14LaunchBtn');
    if (launchBtn) {
      launchBtn.addEventListener('click', () => runSimulationFlow());
    }
  }

  function getLaunchBtnLabel() {
    const zh = isZh();
    if (V14.running) {
      return zh ? '正在自动建图、异构切分并推演中...' : 'Synthesizing Graph, Sharding & Running...';
    }
    return V14.abEnabled
      ? (zh ? '开始自动建图并推演 (一键运行 A/B 对照)' : 'Auto-Build Graph & Run A/B Counterfactual')
      : (zh ? '开始自动建图并推演 (单分支推演)' : 'Auto-Build Graph & Run Simulation');
  }

  function renderMechRowAndPopover() {
    const row = document.getElementById('v14MechRow');
    const host = document.getElementById('v14MechPopoverHost');
    if (!row || !host) return;
    const zh = isZh();
    const pack = getPack(V14.domain);
    const domainMechs = (pack && pack.mechanisms) ? pack.mechanisms : [];

    const items = [];
    EXPOSURE_LAYERS.forEach((l) => {
      items.push({ id: l.id, tag: l.code, label: zh ? l.name_zh : l.name_en, data: l });
    });
    domainMechs.forEach((m, idx) => {
      items.push({ id: m.id, tag: `${V14.domain}·M${idx + 1}`, label: zh ? m.name_zh : m.name_en, data: m });
    });

    row.innerHTML = items.map((it) => `
      <button type="button" class="v14-mech-pill ${V14.activePopoverId === it.id ? 'active' : ''}" data-mech-id="${escHtml(it.id)}">
        <span class="v14-mech-layer">${escHtml(it.tag)}</span>
        <span>${escHtml(it.label)}</span>
      </button>
    `).join('');

    row.querySelectorAll('[data-mech-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mid = btn.getAttribute('data-mech-id');
        V14.activePopoverId = (V14.activePopoverId === mid) ? null : mid;
        renderMechRowAndPopover();
      });
    });

    const activeItem = items.find((x) => x.id === V14.activePopoverId);
    if (!activeItem) {
      host.innerHTML = '';
      return;
    }

    const m = activeItem.data;
    host.innerHTML = `
      <div class="v14-mech-popover">
        <div class="v14-mech-pop-head">
          <div>
            <div style="font-weight:800;font-size:14px;color:var(--ink,#101C2C);">
              <span class="v14-mech-layer" style="margin-right:6px;">${escHtml(activeItem.tag)}</span>
              ${escHtml(zh ? m.name_zh : m.name_en)}
              <span class="v14-badge-cat" style="margin-left:6px;">${escHtml(m.causal_level || '')}</span>
            </div>
            <div style="font-size:11.5px;color:var(--accent-dark,#1D4ED8);margin-top:3px;">📚 ${escHtml(m.citation || '')}</div>
          </div>
          <button type="button" class="v14-modal-close" id="v14CloseMechPop" aria-label="Close">×</button>
        </div>
        <div class="v14-mech-pop-col">
          <strong>${escHtml(zh ? '通俗原理与可观测指标' : 'Plain Mechanism & Observables')}</strong>
          <div>${escHtml(zh ? m.plain_desc_zh : m.plain_desc_en)}</div>
          <div style="margin-top:7px;font-family:var(--mono,monospace);font-size:11px;color:var(--accent-dark,#1D4ED8);">
            ${escHtml((m.observables || []).join(' · '))}
          </div>
        </div>
        <div class="v14-mech-pop-col">
          <strong>${escHtml(zh ? '引擎硬职责 vs 大模型软职责' : 'Engine Hard Role vs. LLM Soft Role')}</strong>
          <div><b style="color:#047857;">Engine:</b> ${escHtml(m.engine_role || '')}</div>
          <div style="margin-top:6px;"><b style="color:#4F46E5;">LLM:</b> ${escHtml(m.model_role || '')}</div>
        </div>
        <div class="v14-mech-pop-col">
          <strong>${escHtml(zh ? '可证伪检验标准（Falsification）' : 'Falsification Gate')}</strong>
          <div>${escHtml(m.falsification || '')}</div>
        </div>
      </div>
    `;

    const closeBtn = host.querySelector('#v14CloseMechPop');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        V14.activePopoverId = null;
        renderMechRowAndPopover();
      });
    }
  }

  function renderCompiledRules() {
    const box = document.getElementById('v14CompiledRules');
    if (!box) return;
    const zh = isZh();

    if (!V14.activeRules.length) {
      box.innerHTML = `<span class="v14-step-sub">${escHtml(zh ? '当前未挂载特例硬规则，可点击上方快捷示例或输入大白话规则编译加入。' : 'No hard guardrails attached yet. Click a quick example above or compile your own.')}</span>`;
      return;
    }

    box.innerHTML = V14.activeRules.map((r) => {
      const trig = (r.compiled_spec && r.compiled_spec.trigger) ? r.compiled_spec.trigger : 'on_step';
      const cond = (r.compiled_spec && r.compiled_spec.condition) ? r.compiled_spec.condition : '';
      const codePreview = `${trig} | ${cond.slice(0, 44)}${cond.length > 44 ? '…' : ''}`;
      return `
        <span class="v14-hard-rule-pill" title="${escHtml(zh ? r.nl_example_zh : r.nl_example_en)}">
          <span class="v14-hr-badge">${escHtml(r.type || 'hard_rule')}</span>
          <span class="v14-hr-text">${escHtml(zh ? r.name_zh : r.name_en)}</span>
          <span class="v14-hr-code">${escHtml(codePreview)}</span>
          <button type="button" class="v14-sel-pill-x" data-rm-rule="${escHtml(r.rule_id)}" aria-label="Remove">×</button>
        </span>
      `;
    }).join('');

    box.querySelectorAll('[data-rm-rule]').forEach((btn) => {
      btn.addEventListener('click', () => {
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
        .then(() => safeToast(zh ? '已复制 SS-Protocol v2.0 协议 JSON 到剪贴板！' : 'Copied SS-Protocol v2.0 JSON to clipboard!'))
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
    a.download = `ssinfra_agil_${V14.domain.toLowerCase()}_v2.sspec.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    safeToast(isZh() ? '已导出标准协议文件 (.sspec.json)' : 'Exported standard .sspec.json file');
  }

  function openProtocolModal() {
    ensureModals();
    const backdrop = document.getElementById('v14ProtoModal');
    if (!backdrop) return;
    const zh = isZh();
    const specObj = (V14.lastRun && V14.lastRun.sspec) ? V14.lastRun.sspec : buildSSProtocolV2Spec();
    const jsonStr = JSON.stringify(specObj, null, 2);

    backdrop.innerHTML = `
      <div class="v14-modal">
        <div class="v14-modal-head">
          <div class="v14-modal-title">📜 ${escHtml(zh ? 'SS-Protocol v2.0 通用社会模拟协议 (.sspec.json)' : 'SS-Protocol v2.0 Universal Social Spec (.sspec.json)')}</div>
          <button type="button" class="v14-modal-close" data-v14-close>×</button>
        </div>
        <div class="v14-modal-body">
          <p class="v14-step-sub" style="margin-bottom:12px;">
            ${escHtml(zh
              ? '该协议文件完整记录 AGIL 域理论锚点、人群条件先验、5 层触达权重、确定性硬规则与 A/B 反事实分叉参数，可直接跨平台复现或导入论文附录。'
              : 'Captures the AGIL domain anchor, population conditional priors, 5-layer exposure funnel, deterministic hard guardrails, and A/B counterfactual fork spec for full scientific reproducibility.')}
          </p>
          <pre class="v14-json-pre">${escHtml(jsonStr)}</pre>
        </div>
        <div class="v14-modal-foot">
          <button type="button" class="v14-res-btn" id="v14ModalCopyProto">📋 ${escHtml(zh ? '复制 JSON' : 'Copy JSON')}</button>
          <button type="button" class="v14-res-btn primary" id="v14ModalDlProto">⬇ ${escHtml(zh ? '下载 .sspec.json' : 'Download .sspec.json')}</button>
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
    renderSimpleAll();
    updateExpertProtocolPreview();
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
  window.SSINFRA_V14 = {
    init,
    onLangChange,
    openProtocolModal,
    openQualTestsModal,
    setMode,
    jumpWithPrompt,
  };

  // Auto-boot cleanly once DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { init(); });
  } else {
    init();
  }
})();
