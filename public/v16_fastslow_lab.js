/* ============================================================================
 * ssinfra-ui v16.0 — Living Dual-Process Studio & v11 Real-Hardware Stress Lab
 * Pure-code 60fps HTML5 Canvas Particle Highway + Pure-SVG Interactive Charts
 * + SocietyIR v1.1 7-Phase Deterministic Pipeline & K1-K8 Kernel Matrix.
 * 100% Real Measured Hardware Data (H100 80GB HBM3 + RTX 5090 32GB + SenseCore CPU).
 * Full Bilingual Reactivity (中文 / EN), Zero External Dependencies.
 * ============================================================================ */
(function () {
  'use strict';

  const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const isZh = () => (window.STATE ? window.STATE.lang === 'zh' : document.documentElement.lang !== 'en');
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  /* ==================== 100% REAL MEASURED HARDWARE DATA ==================== */
  const REAL = {
    // From route1_prefix_cache_h100.json & route2_distill_1p7b_h100.json & stress reports
    kValues: [2, 3, 5, 8],
    engines: {
      v10: {
        id: 'v10',
        color: '#64748B',
        dot: '#94A3B8',
        pillBg: 'rgba(100,116,139,0.12)',
        pillFg: '#475569',
        fastLabel: { zh: 'YN-9b K× 重复 Prefill', en: 'YN-9b K× Prefill' },
        title: { zh: 'v10 基线', en: 'v10 Baseline' },
        pill: { zh: '1.0× 基准', en: '1.0× Ref' },
        sub: { zh: 'K=3: 17.6 ag/s · 50.4 GB H100', en: 'K=3: 17.6 ag/s · 50.4 GB H100' },
        vram: '50.4 GB H100',
        vramSub: { zh: 'RTX 5090 23.4 GB (0 OOM)', en: 'RTX 5090 23.4 GB (0 OOM)' },
        fidelity: 'JSD ≤ 0.0063',
        fidelitySub: { zh: '6/6 方向 · H100↔5090 4.7e-5', en: '6/6 dir · H100↔5090 4.7e-5' },
        baseS2Rate: 0.24,
        particleSpeed: 0.42,
        kMetrics: {
          2: { ags: 29.32, ms: 34.10, speedupVsV10: 1.0, speedupVsV9: 1.0 },
          3: { ags: 17.64, ms: 56.70, speedupVsV10: 1.0, speedupVsV9: 1.47 },
          5: { ags: 9.94,  ms: 100.55, speedupVsV10: 1.0, speedupVsV9: 1.0 },
          8: { ags: 5.61,  ms: 178.40, speedupVsV10: 1.0, speedupVsV9: 1.0 },
        },
      },
      route1: {
        id: 'route1',
        color: '#2563EB',
        dot: '#2563EB',
        pillBg: 'rgba(37,99,235,0.12)',
        pillFg: '#2563EB',
        fastLabel: { zh: '精确 LCP PrefixCache', en: 'Exact LCP PrefixCache' },
        title: { zh: '路线 ① v11-PrefixCache', en: 'Route ① v11-PrefixCache' },
        pill: { zh: '3.75× (K=8)', en: '3.75× (K=8)' },
        sub: { zh: 'K=3: 34.8 ag/s · JSD 4.69e-6', en: 'K=3: 34.8 ag/s · JSD 4.69e-6' },
        vram: '20.7 GB 5090',
        vramSub: { zh: 'H100 降 26.8 GB · 0 OOM', en: 'H100 −26.8 GB · 0 OOM' },
        fidelity: 'JSD 4.69e-6',
        fidelitySub: { zh: 'Top-1 100.0% · 零重训精确等价', en: 'Top-1 100.0% · Zero-retrain exact' },
        baseS2Rate: 0.22,
        particleSpeed: 0.72,
        kMetrics: {
          2: { ags: 39.17, ms: 25.53, speedupVsV10: 1.34, speedupVsV9: 1.34 },
          3: { ags: 34.81, ms: 28.73, speedupVsV10: 1.97, speedupVsV9: 2.90 },
          5: { ags: 28.12, ms: 35.56, speedupVsV10: 2.83, speedupVsV9: 2.83 },
          8: { ags: 21.03, ms: 47.56, speedupVsV10: 3.75, speedupVsV9: 3.75 },
        },
      },
      route2: {
        id: 'route2',
        color: '#7C3AED',
        dot: '#7C3AED',
        pillBg: 'rgba(124,58,237,0.12)',
        pillFg: '#7C3AED',
        fastLabel: { zh: 'Qwen3-1.7B 单前向 S1', en: 'Qwen3-1.7B Single-Pass' },
        title: { zh: '路线 ② v11-Asymmetric', en: 'Route ② v11-Asymmetric' },
        pill: { zh: '66.5× (K=8)', en: '66.5× (K=8)' },
        sub: { zh: '1.7B+9B · K=3: 383.5 ag/s · 20.36 GB', en: '1.7B+9B · K=3: 383.5 ag/s · 20.36 GB' },
        vram: { zh: '20.36 GB 共驻', en: '20.36 GB Co-Res' },
        vramSub: { zh: '1.7B+9B 稳装 32GB 5090', en: '1.7B+9B fits 32GB 5090' },
        fidelity: 'Top-1 96.2%',
        fidelitySub: { zh: 'val JSD 0.00423 (−93.4%)', en: 'val JSD 0.00423 (−93.4%)' },
        baseS2Rate: 0.18,
        particleSpeed: 1.28,
        kMetrics: {
          2: { ags: 346.4, ms: 2.89, speedupVsV10: 11.8, speedupVsV9: 11.8 },
          3: { ags: 383.5, ms: 2.61, speedupVsV10: 21.7, speedupVsV9: 31.9 },
          5: { ags: 378.7, ms: 2.64, speedupVsV10: 38.1, speedupVsV9: 38.1 },
          8: { ags: 373.2, ms: 2.68, speedupVsV10: 66.5, speedupVsV9: 66.5 },
        },
      },
    },

    // Chart 1: 4-Stage K-Scaling (H100 single-card Fast S1)
    kScaling: {
      ks: [2, 3, 5, 8],
      v9_v10: [29.32, 17.64, 9.94, 5.61],
      route1: [39.17, 34.81, 28.12, 21.03],
      route2: [346.4, 383.5, 378.7, 373.2],
    },

    // Chart 2: RTX 5090 32GB OOM Elimination & Long-Memory 36-entry (5,476 chars)
    rtx5090: [
      { stage: 'v9',     vramGb: 30.82, oom: 291, mem36s: 16.15, h100Mem36s: 8.28, color: '#E11D48' },
      { stage: 'v10',    vramGb: 23.42, oom: 0,   mem36s: 15.86, h100Mem36s: 8.47, color: '#D97706' },
      { stage: 'v11-PC', vramGb: 20.72, oom: 0,   mem36s: 6.77,  h100Mem36s: 3.88, color: '#2563EB' },
    ],

    // Chart 3: Route ② 4-Epoch H100 KL Distillation (1,440 train / 288 val, 111.6s)
    distill: [
      { label: '0-shot', jsd: 0.06391, p95: 0.23192, top1: 65.97, kl: null },
      { label: 'Ep 1',   jsd: 0.00593, p95: 0.01984, top1: 95.14, kl: 0.06735 },
      { label: 'Ep 2',   jsd: 0.00503, p95: 0.01817, top1: 94.79, kl: 0.01527 },
      { label: 'Ep 3',   jsd: 0.00460, p95: 0.01545, top1: 94.79, kl: 0.01310 },
      { label: 'Ep 4',   jsd: 0.00423, p95: 0.01658, top1: 96.18, kl: 0.01196 },
    ],

    // Chart 4: Coordinator 48-Thread HTTP /v1/status Latency
    httpLoad: [
      { label: 'v9',     p50: 5.21,  p95: 17.00,  p99: 1044.82, polls: 46500, qps: 570.7, color: '#94A3B8' },
      { label: 'v10',    p50: 4.32,  p95: 13.65,  p99: 1051.61, polls: 60097, qps: 593.1, color: '#D97706' },
      { label: 'v11-PC', p50: 27.48, p95: 102.23, p99: 118.20,  polls: 34042, qps: 538.4, color: '#059669' },
    ],

    // 6-Scenario AGIL Validity (remote_v11_route1_prefixcache.json)
    scenarios: [
      { id: 'med_jev_care', agil: 'G', color: '#D97706', bg: '#FFFBEB', zh: '医疗分级诊疗', en: 'Tiered Care', s1: 0.2380, s15: 0.2632, s2: 0.3265, jsdS1: 0.02617, jsdS15: 0.00683, xhw: '3.2e-5', top1: '100%' },
      { id: 'info_cascade', agil: 'L', color: '#2563EB', bg: '#EFF6FF', zh: '食安谣言辟谣', en: 'Rumor Debunk', s1: 0.4192, s15: 0.5065, s2: 0.6013, jsdS1: 0.02879, jsdS15: 0.00835, xhw: '2.2e-5', top1: '100%' },
      { id: 'fin_market_run', agil: 'A', color: '#0D9488', bg: '#F0FDFA', zh: '银行挤兑救市', en: 'Bank Run Rescue', s1: 0.2611, s15: 0.1201, s2: 0.1211, jsdS1: 0.07217, jsdS15: 0.01285, xhw: '7.0e-5', top1: '100%' },
      { id: 'workplace_org', agil: 'I', color: '#7C3AED', bg: '#F5F3FF', zh: '职场弹性改革', en: 'Flex-Work Reform', s1: 0.5515, s15: 0.4770, s2: 0.3886, jsdS1: 0.01831, jsdS15: 0.00360, xhw: '6.3e-5', top1: '100%' },
      { id: 'campus_gov', agil: 'G', color: '#D97706', bg: '#FFFBEB', zh: '校园补贴治理', en: 'Campus Subsidy', s1: 0.5065, s15: 0.4611, s2: 0.4314, jsdS1: 0.01214, jsdS15: 0.00239, xhw: '3.4e-5', top1: '100%' },
      { id: 'market_ticket', agil: 'A', color: '#0D9488', bg: '#F0FDFA', zh: '票务公平摇号', en: 'Ticket Lottery', s1: 0.4451, s15: 0.3821, s2: 0.2998, jsdS1: 0.02287, jsdS15: 0.00376, xhw: '6.1e-5', top1: '100%' },
    ],

    // SocietyIR v1.1 7-Phase Pipeline (from societyir/semantics/engine.py)
    phases: [
      { code: 'P0', zh: '激活', en: 'Activate', hint: 'tick, X_{t-1}', descZh: '按逻辑时钟与事件队列激活本轮到期主体与调度事件，锁定只读快照 X_{t-1}。', descEn: 'Activates eligible agents & due events at logical tick t, freezing snapshot X_{t-1}.', tag: 'FrozenView' },
      { code: 'P1', zh: '观测', en: 'Observe', hint: 'multiplex funnel', descZh: '基于多层社会图与大 V 镜像构建局部观测视图，与物理分片顺序完全解耦。', descEn: 'Builds bounded local views via multiplex graph & hub mirrors, independent of shard order.', tag: 'O(1) Mem' },
      { code: 'P2', zh: '决策', en: 'Decide', hint: 'S1 / S1.5 / S2', descZh: '调用 Fast-S1 / Adaptive-S1.5 / Slow-S2 输出单纯形概率与 AddressedRNG 采样意图。', descEn: 'Runs Fast-S1 / S1.5 / Slow-S2 policies with AddressedRNG producing canonical Intents.', tag: 'CRN Tape' },
      { code: 'P3', zh: '准入', en: 'Admit', hint: 'canonical sort', descZh: '按 (logical_time, logical_seq, tie_u64, intent_id) 规范化排序并校验预算前置条件。', descEn: 'Validates preconditions and orders Intents canonically by logical key & BLAKE2b tie.', tag: 'Zero-Race' },
      { code: 'P4', zh: '裁决', en: 'Resolve', hint: 'K1–K11 algebra', descZh: '经由纯整数确定性制度内核与四大代数算子裁决竞争，生成只读 ResolutionPlan。', descEn: 'Executes pure-integer institutional kernels & combinators to emit a ResolutionPlan.', tag: 'No Floats' },
      { code: 'P5', zh: '结算', en: 'Settle', hint: 'double-entry', descZh: '原子复式记账结算（支持失败回滚与 Assert 不变量断言），守恒零误差。', descEn: 'Atomic integer double-entry ledger commit with rollback and Assert invariants.', tag: 'Theorem 2' },
      { code: 'P6', zh: '发布', en: 'Publish', hint: 'Merkle root', descZh: '更新增量稀疏 Merkle 状态链与反事实分支锚点，保证调度无关位精确一致。', descEn: 'Commits sparse Merkle block & fork anchor — bit-exact across shard schedules.', tag: 'Theorem 1' },
    ],

    // K1–K8 Canonical Kernels (+ K9–K11 registered extensions)
    kernels: [
      { id: 'K1', kid: 'std.formula_budgeted@1', zh: '公式再分配', en: 'Formula Budget', cx: 'O(M log M)', descZh: '医保报销/累进税补贴，Hamilton 最大余数零漂移分配', descEn: 'Medical/tax redistribution via exact Hamilton rounding' },
      { id: 'K2', kid: 'std.allocate.capacity@1', zh: '稀缺配额', en: 'Capacity Alloc', cx: 'O(M log M)', descZh: 'FIFO / 随机摇号 / 优先级 / 水位填充四规可换', descEn: 'FIFO, seeded lottery, priority score, or Hamilton water-filling' },
      { id: 'K3', kid: 'std.auction.uniform_call@1', zh: '集合竞价', en: 'Call Auction', cx: 'O(M log M)', descZh: '扫描线统一清算价拍卖，精确多边零漂移交割', descEn: 'Sweep-line uniform-price clearing auction & certificate' },
      { id: 'K4', kid: 'std.lob.continuous@1', zh: '连续限价簿', en: 'Continuous LOB', cx: 'O(log M)', descZh: '纯逻辑时序价格时间优先撮合，含 STP/IOC/FOK', descEn: 'Price-time LOB ordered strictly by logical time, zero wall-clock race' },
      { id: 'K5', kid: 'std.match.bilateral@1', zh: '双边匹配', en: 'Bilateral Match', cx: 'O(Σ|L|log q)', descZh: 'Gale-Shapley 延迟接受稳定匹配（附无阻塞对证明）', descEn: 'Order-independent Gale-Shapley stable matching w/ certificate' },
      { id: 'K6', kid: 'std.rank.feed_exposure@1', zh: '推荐流排序', en: 'Feed Ranking', cx: 'O(M log M)', descZh: '整数基点打分、创作者多样性上限与流量池跃迁', descEn: 'Integer-bp feed scoring, diversity cap & viral tier promotion' },
      { id: 'K7', kid: 'std.vote.collective@1', zh: '集体投票', en: 'Collective Vote', cx: 'O(M)', descZh: '法定人数/弃权/加权交叉相乘精确判定规则变迁', descEn: 'Exact cross-multiplied quorum/threshold voting & rule Enact' },
      { id: 'K8', kid: 'std.flow.contagion@1', zh: '复杂传染', en: 'Contagion Flow', cx: 'O(|E|)', descZh: '双缓冲 Granovetter/Centola 阈值传染与 Ostrom 公共池', descEn: 'Double-buffered complex contagion & Ostrom CPR aggregation' },
      { id: 'K9', kid: 'std.auction.sealed_bid@1', zh: '暗标拍卖', en: 'Sealed-Bid', cx: 'O(M log M)', ext: true, descZh: '扩展内核：密封竞价与二价机制（Vickrey）', descEn: 'Extended: sealed-bid & second-price auction clearing' },
      { id: 'K10', kid: 'std.protocol.bargain@1', zh: '协议议价', en: 'Bargain FSM', cx: 'O(rounds)', ext: true, descZh: '扩展内核：有限状态机多轮议价与托管履约', descEn: 'Extended: multi-round FSM bargaining & escrow protocol' },
      { id: 'K11', kid: 'std.network.rewire@1', zh: '网络重连', en: 'Net Rewire', cx: 'O(Δ|E|)', ext: true, descZh: '扩展内核：内生关系断边/建边动态拓扑演化', descEn: 'Extended: endogenous dynamic graph rewiring delta' },
    ],

    combinators: [
      { id: 'Seq', zh: '顺序', en: 'Seq', kid: 'seq(K₁ → K₂)', descZh: '前序变更可见于后序视图，严格流水线组合', descEn: 'Sequential composition passing updated FrozenView' },
      { id: 'Par', zh: '并行', en: 'Par', kid: 'par(K₁ ∥ K₂)', descZh: '静态写集不相交检测，杜绝 Write-Skew 冲突', descEn: 'Parallel composition with disjoint write-set check' },
      { id: 'GroupBy', zh: '分组', en: 'GroupBy', kid: 'groupby(k, K)', descZh: '按资产/市场/社群分区并行执行，规范化归并', descEn: 'Partition-parallel execution keyed by asset or market' },
      { id: 'Fix', zh: '不动点', en: 'Fix', kid: 'fix[B](K)', descZh: '有界微步迭代直至收敛，溢出即快速失败', descEn: 'Bounded microstep fixpoint iteration until convergence' },
    ],
  };

  /* ==================== RUNTIME STATE ==================== */
  const V16 = {
    engine: 'route2',      // 'v10' | 'route1' | 'route2'
    K: 3,                  // 2 | 3 | 5 | 8
    shockActive: false,    // true -> S2 surges to 100%
    habituatedPulse: 0,    // >0 flashes hab=2 calm ring
    targetS2: 0.18,
    displayS2: 0.18,
    shockWaveT: -1,        // 0..1 expanding shock ring
    logScale: false,       // Chart 1 log/linear toggle
    activeScenario: 'market_ticket',
    activePhase: 0,
    autoPlayPhase: true,
    phaseTimer: 0,
    selectedChip: { kind: 'kernel', id: 'K2' },
    mounted: false,
    visible: false,
    particles: [],
    sparks: [],
    canvasCtx: null,
    canvasEl: null,
    cw: 800,
    ch: 290,
    rafId: null,
    lastTs: 0,
    spawnAcc: 0,
    ledgerPulse: 0,
    s2OrbPulse: 0,
    phaseInterval: null,
  };

  const t = (obj) => (isZh() ? obj.zh : obj.en);

  /* ==================== TOOLTIP HELPER ==================== */
  let ttEl = null;
  function ensureTooltip() {
    if (!ttEl) {
      ttEl = document.createElement('div');
      ttEl.id = 'v16SvgTooltip';
      ttEl.className = 'v16-tooltip';
      document.body.appendChild(ttEl);
    }
    return ttEl;
  }

  function showTip(evt, title, rows) {
    const el = ensureTooltip();
    el.innerHTML = `<div class="v16-tt-title">${esc(title)}</div>` +
      rows.map(([k, v]) => `<div class="v16-tt-row"><span>${esc(k)}</span><span class="v16-tt-val">${esc(v)}</span></div>`).join('');
    el.classList.add('is-visible');
    moveTip(evt);
  }

  function moveTip(evt) {
    if (!ttEl || !ttEl.classList.contains('is-visible')) return;
    const pad = 14;
    const tw = ttEl.offsetWidth || 180;
    const th = ttEl.offsetHeight || 60;
    let x = evt.clientX + 14;
    let y = evt.clientY - th - 12;
    if (x + tw + pad > window.innerWidth) x = evt.clientX - tw - 14;
    if (y < pad) y = evt.clientY + 18;
    ttEl.style.left = `${clamp(x, pad, window.innerWidth - tw - pad)}px`;
    ttEl.style.top = `${clamp(y, pad, window.innerHeight - th - pad)}px`;
  }

  function hideTip() {
    if (ttEl) ttEl.classList.remove('is-visible');
  }

  /* ==================== HTML RENDERING ==================== */
  function buildQuickPill() {
    if (document.getElementById('v16QuickJumpPill')) return;
    const btn = document.createElement('button');
    btn.id = 'v16QuickJumpPill';
    btn.type = 'button';
    btn.className = 'v16-quick-pill';
    btn.onclick = () => focusLab();
    document.body.appendChild(btn);
    updateQuickPill();
  }

  function updateQuickPill() {
    const btn = document.getElementById('v16QuickJumpPill');
    if (!btn) return;
    const zh = isZh();
    btn.innerHTML = `
      <span class="v16-qp-dot"></span>
      <span class="v16-qp-tag">v11</span>
      <span>${zh ? '快慢双系统压测舱' : 'Fast-Slow Stress Lab'}</span>
      <span class="v16-qp-metric">383.5 ag/s</span>
      <span class="v16-qp-arrow">→</span>
    `;
    const onBench = document.getElementById('view-benchmarks')?.classList.contains('active') &&
      !(window.STATE && window.STATE.introVisible);
    btn.classList.toggle('is-hidden', !!onBench);
  }

  function renderLabShell() {
    const root = document.getElementById('v16LabRoot');
    if (!root) return;
    const zh = isZh();

    root.innerHTML = `
      <!-- FEATURE A: Interactive v11 Dual-Process Fluid Particle Engine -->
      <section class="v16-glass-card v16-highway-card" id="v16HighwaySec">
        <div class="v16-card-head">
          <div>
            <div class="v16-eyebrow">⚡ v16.0 · ${zh ? '快慢双系统认知高速路' : 'Dual-Process Cognitive Highway'}</div>
            <div class="v16-title">${zh ? 'v11 真机双引擎流体推演舱（System 1.5）' : 'v11 Dual-Process Fluid Particle Engine'}</div>
            <div class="v16-subtitle">${zh ? 'H100 80GB + RTX 5090 32GB 真机实测驱动 · 零近似 Mock · 实时响应冲击与动作数 K' : 'Driven by live H100 80GB + RTX 5090 32GB benchmarks · Interactive shock & K-scaling'}</div>
          </div>
          <span class="v16-badge-live">${zh ? '>43K 真实决策 · 0% 报错' : '>43K Real Decisions · 0% Err'}</span>
        </div>

        <div class="v16-engine-bar" id="v16EngineBar" role="tablist" aria-label="Engine selector">
          ${['v10', 'route1', 'route2'].map((eid) => {
            const e = REAL.engines[eid];
            const act = V16.engine === eid ? 'is-active' : '';
            return `
              <button type="button" class="v16-eng-btn ${act}" data-engine="${eid}" role="tab" aria-selected="${V16.engine === eid}">
                <div class="v16-eng-top">
                  <span class="v16-eng-dot" style="background:${e.dot};"></span>
                  <span>${esc(t(e.title))}</span>
                  <span class="v16-eng-pill" style="background:${e.pillBg};color:${e.pillFg};">${esc(t(e.pill))}</span>
                </div>
                <div class="v16-eng-sub">${esc(t(e.sub))}</div>
              </button>`;
          }).join('')}
        </div>

        <div class="v16-stat-ribbon" id="v16StatRibbon"></div>

        <div class="v16-canvas-wrap">
          <canvas id="v16HighwayCanvas" class="v16-highway-canvas"></canvas>
          <div class="v16-canvas-hud" id="v16CanvasHud"></div>
        </div>

        <div class="v16-ctrl-dock">
          <div class="v16-ctrl-group">
            <button type="button" id="v16ShockBtn" class="v16-pill-btn is-shock-btn ${V16.shockActive ? 'is-active' : ''}">
              <span>⚡</span><span>${zh ? (V16.shockActive ? '冲击波生效中 (S2=100%)' : '触发政策冲击') : (V16.shockActive ? 'Shock Active (S2=100%)' : 'Trigger Policy Shock')}</span>
            </button>
            <button type="button" id="v16HabBtn" class="v16-pill-btn is-hab-btn">
              <span>🧠</span><span>${zh ? '习惯化 (hab=2)' : 'Habituate (hab=2)'}</span>
            </button>
          </div>
          <div class="v16-ctrl-group">
            <div class="v16-k-control">
              <span class="v16-k-label">${zh ? '动作菜单 K' : 'Action Menu K'}</span>
              <div class="v16-k-seg" id="v16KSeg">
                ${REAL.kValues.map((k) => `<button type="button" class="v16-k-btn ${V16.K === k ? 'is-active' : ''}" data-k="${k}">K=${k}</button>`).join('')}
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- FEATURE B: Real-Hardware v9 -> v11 Stress Lab (2×2 SVG Grid + AGIL Strip) -->
      <div class="v16-section-label-bar">
        <div class="v16-section-label">
          <span>${zh ? 'v9 → v11 真机压测实验室（H100 + RTX 5090 + SenseCore CPU）' : 'v9 → v11 Real-Hardware Stress Lab'}</span>
          <span class="v16-chart-chip v16-chip-blue">${zh ? '悬停查看精确数值' : 'Hover for exact values'}</span>
        </div>
        <span class="v16-section-label-meta">140,639 HTTP polls · 0 errors · 403/200 Privacy Gate</span>
      </div>

      <div class="v16-charts-grid">
        <article class="v16-glass-card v16-chart-card">
          <div class="v16-chart-head">
            <div>
              <div class="v16-chart-title">${zh ? '① 四代 Fast S1 吞吐与 K 扩展曲线' : '① 4-Stage Fast S1 Throughput & K-Scaling'}</div>
              <div class="v16-chart-sub">${zh ? '单卡 H100 80GB · ag/s（越高越快）' : 'Single H100 80GB · ag/s (higher is better)'}</div>
            </div>
            <div class="v16-mini-toggle" id="v16ScaleToggle">
              <button type="button" data-log="0" class="${!V16.logScale ? 'is-active' : ''}">LIN</button>
              <button type="button" data-log="1" class="${V16.logScale ? 'is-active' : ''}">LOG</button>
            </div>
          </div>
          <div class="v16-svg-box" id="v16ChartK"></div>
          <div class="v16-legend">
            <span class="v16-leg-item"><i class="v16-leg-sw" style="background:#94A3B8;"></i>v9/v10 YN-9b K×</span>
            <span class="v16-leg-item"><i class="v16-leg-sw" style="background:#2563EB;"></i>Route ① PrefixCache</span>
            <span class="v16-leg-item"><i class="v16-leg-sw" style="background:#7C3AED;"></i>Route ② 1.7B+9B</span>
          </div>
        </article>

        <article class="v16-glass-card v16-chart-card">
          <div class="v16-chart-head">
            <div>
              <div class="v16-chart-title">${zh ? '② RTX 5090 显存瘦身与长记忆提速' : '② RTX 5090 OOM Elimination & Long-Memory'}</div>
              <div class="v16-chart-sub">${zh ? '32GB 上限 (31.36 GB) · 36 条长记忆 (5,476 字符)' : '32GB cap (31.36 GB) · 36-entry memory (5,476 chars)'}</div>
            </div>
            <span class="v16-chart-chip v16-chip-emerald">291 → 0 OOM</span>
          </div>
          <div class="v16-svg-box" id="v16Chart5090"></div>
          <div class="v16-legend">
            <span class="v16-leg-item"><i class="v16-leg-sw" style="background:#E11D48;"></i>v9 (30.8GB · 291 OOM)</span>
            <span class="v16-leg-item"><i class="v16-leg-sw" style="background:#D97706;"></i>v10 (23.4GB · 0 OOM)</span>
            <span class="v16-leg-item"><i class="v16-leg-sw" style="background:#2563EB;"></i>v11-PC (20.7GB · 6.77s)</span>
          </div>
        </article>

        <article class="v16-glass-card v16-chart-card">
          <div class="v16-chart-head">
            <div>
              <div class="v16-chart-title">${zh ? '③ 路线 ② 4-Epoch H100 KL 蒸馏收敛' : '③ Route ② 4-Epoch H100 KL Distillation'}</div>
              <div class="v16-chart-sub">${zh ? '1,440 训练 / 288 验证 · 总耗时 111.6s · LoRA r=16' : '1,440 train / 288 val · 111.6s total · LoRA r=16'}</div>
            </div>
            <span class="v16-chart-chip v16-chip-violet">JSD −93.4% · 96.2%</span>
          </div>
          <div class="v16-svg-box" id="v16ChartDistill"></div>
          <div class="v16-legend">
            <span class="v16-leg-item"><i class="v16-leg-sw" style="background:#2563EB;"></i>${zh ? '验证集 mean JSD (左轴)' : 'val mean JSD (left)'}</span>
            <span class="v16-leg-item"><i class="v16-leg-sw" style="background:#059669;"></i>${zh ? 'Top-1 一致率 % (右轴)' : 'Top-1 agree % (right)'}</span>
          </div>
        </article>

        <article class="v16-glass-card v16-chart-card">
          <div class="v16-chart-head">
            <div>
              <div class="v16-chart-title">${zh ? '④ 协调器 48 线程 HTTP /v1/status P99 骤降' : '④ Live Coordinator 48-Thread HTTP P99 Drop'}</div>
              <div class="v16-chart-sub">${zh ? 'request_queue_size=256 消除 SYN-RTO 抖动 · 0 报错' : 'request_queue_size=256 kills SYN-RTO tail · 0 err'}</div>
            </div>
            <span class="v16-chart-chip v16-chip-emerald">8.9× P99 ↓</span>
          </div>
          <div class="v16-svg-box" id="v16ChartHttp"></div>
          <div class="v16-legend">
            <span class="v16-leg-item"><i class="v16-leg-sw" style="background:#CBD5E1;"></i>P50</span>
            <span class="v16-leg-item"><i class="v16-leg-sw" style="background:#60A5FA;"></i>P95</span>
            <span class="v16-leg-item"><i class="v16-leg-sw" style="background:#2563EB;"></i>P99 (${zh ? '主对比' : 'tail'})</span>
          </div>
        </article>
      </div>

      <!-- 6-Scenario AGIL Validity Pill Strip -->
      <section class="v16-glass-card v16-agil-strip-card">
        <div class="v16-agil-head">
          <div class="v16-section-label">
            <span>${zh ? '6 大 AGIL 场景跨卡效度验证' : '6-Scenario AGIL Validity Strip'}</span>
            <span class="v16-chart-chip v16-chip-teal">${zh ? '6/6 方向命中 · JSD 降 71%–83%' : '6/6 Dir Hits · JSD −71% to −83%'}</span>
          </div>
          <span class="v16-section-label-meta">H100 ↔ RTX 5090: JSD ≤ 7.0e-5 · Top-1 100%</span>
        </div>
        <div class="v16-agil-pills" id="v16AgilPills"></div>
        <div class="v16-agil-detail" id="v16AgilDetail"></div>
      </section>

      <!-- FEATURE C: SocietyIR v1.1 7-Phase Pipeline & K1-K8 Matrix -->
      <section class="v16-glass-card v16-ir-card">
        <div class="v16-card-head" style="margin-bottom:10px;">
          <div>
            <div class="v16-eyebrow">SocietyIR v1.1 · ${zh ? '确定性执行语义' : 'Deterministic Semantics'}</div>
            <div class="v16-title">${zh ? '7 阶段确定性流水线与 K1–K8 规范内核矩阵' : '7-Phase Pipeline & K1–K8 Canonical Kernel Matrix'}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <button type="button" class="v16-pill-btn" id="v16PhasePlayBtn" style="padding:4px 11px;font-size:11px;">
              ${V16.autoPlayPhase ? (zh ? '⏸ 自动脉冲' : '⏸ Auto-Pulse') : (zh ? '▶ 继续脉冲' : '▶ Play Pulse')}
            </button>
            <span class="v16-badge-live">Theorem 1 Merkle · 232/232 Linux & Win PASS</span>
          </div>
        </div>

        <div class="v16-phase-scroll">
          <div class="v16-phase-track" id="v16PhaseTrack"></div>
        </div>
        <div class="v16-inspector" id="v16PhaseInspector"></div>

        <div class="v16-matrix-row">
          <div>
            <div class="v16-chip-group-title">${zh ? '规范制度内核 K1–K8（虚线为 K9–K11 扩展注册内核）' : 'Canonical Kernels K1–K8 (dashed: K9–K11 extensions)'}</div>
            <div class="v16-chip-grid" id="v16KernelGrid"></div>
          </div>
          <div>
            <div class="v16-chip-group-title">${zh ? '4 大代数合成算子' : '4 Algebraic Combinators'}</div>
            <div class="v16-chip-grid" id="v16CombGrid"></div>
          </div>
        </div>
        <div class="v16-chip-inspector" id="v16ChipInspector"></div>
      </section>
    `;

    bindShellEvents();
    updateStatRibbon();
    renderAllCharts();
    renderAgilStrip();
    renderPipelineAndMatrix();
    setupCanvas();
  }

  function updateStatRibbon() {
    const ribbon = document.getElementById('v16StatRibbon');
    const hud = document.getElementById('v16CanvasHud');
    if (!ribbon) return;
    const zh = isZh();
    const eng = REAL.engines[V16.engine];
    const km = eng.kMetrics[V16.K];
    const s2Pct = Math.round((V16.shockActive ? 1.0 : eng.baseS2Rate) * 100);
    const ratioLabel = V16.engine === 'route2'
      ? `${km.speedupVsV9.toFixed(1)}× vs v9`
      : V16.engine === 'route1'
        ? `${km.speedupVsV10.toFixed(2)}× vs v10`
        : (zh ? '基线基准' : 'Baseline');

    ribbon.innerHTML = `
      <div class="v16-stat-tile">
        <div class="v16-stat-lbl">${zh ? `Fast S1 吞吐 (K=${V16.K})` : `Fast S1 Throughput (K=${V16.K})`}</div>
        <div class="v16-stat-val ${V16.engine === 'route2' ? 'is-violet' : V16.engine === 'route1' ? 'is-accent' : ''}">${km.ags.toFixed(1)} <span style="font-size:12px;font-weight:600;">ag/s</span></div>
        <div class="v16-stat-delta">${esc(ratioLabel)}</div>
      </div>
      <div class="v16-stat-tile">
        <div class="v16-stat-lbl">${zh ? '单智能体耗时' : 'Per-Agent Latency'}</div>
        <div class="v16-stat-val">${km.ms.toFixed(2)} <span style="font-size:12px;font-weight:600;">ms</span></div>
        <div class="v16-stat-delta">${V16.engine === 'route2' ? (zh ? '与 K 无关单前向' : 'K-invariant single pass') : (zh ? `H100 批测 (N=64)` : `H100 measured (N=64)`)}</div>
      </div>
      <div class="v16-stat-tile">
        <div class="v16-stat-lbl">${zh ? '峰值显存占用' : 'Peak VRAM'}</div>
        <div class="v16-stat-val is-emerald">${esc(typeof eng.vram === 'string' ? eng.vram : t(eng.vram))}</div>
        <div class="v16-stat-delta">${esc(t(eng.vramSub))}</div>
      </div>
      <div class="v16-stat-tile">
        <div class="v16-stat-lbl">${zh ? '相对 9B 教师保真度' : 'Teacher Fidelity'}</div>
        <div class="v16-stat-val">${esc(eng.fidelity)}</div>
        <div class="v16-stat-delta">${esc(t(eng.fidelitySub))}</div>
      </div>
    `;

    if (hud) {
      hud.innerHTML = `
        <span class="v16-hud-chip">K=${V16.K} · ${km.ms.toFixed(2)}ms</span>
        <span class="v16-hud-chip ${V16.shockActive ? 'is-shock' : ''}">S2 → ${s2Pct}%</span>
      `;
    }
  }

  /* ==================== FEATURE B: PURE-SVG INTERACTIVE CHARTS ==================== */
  function renderChartK() {
    const box = document.getElementById('v16ChartK');
    if (!box) return;
    const W = 440, H = 205, PL = 48, PR = 18, PT = 16, PB = 30;
    const pw = W - PL - PR, ph = H - PT - PB;
    const ks = REAL.kScaling.ks;
    const isLog = V16.logScale;
    const maxV = isLog ? 500 : 430;
    const minV = isLog ? 4 : 0;

    const mapX = (i) => PL + (i / (ks.length - 1)) * pw;
    const mapY = (v) => {
      if (isLog) {
        const t = (Math.log10(v) - Math.log10(minV)) / (Math.log10(maxV) - Math.log10(minV));
        return PT + ph - clamp(t, 0, 1) * ph;
      }
      return PT + ph - (v / maxV) * ph;
    };

    const yTicks = isLog ? [5, 10, 30, 100, 400] : [0, 100, 200, 300, 400];
    const grid = yTicks.map((tv) => {
      const y = mapY(tv);
      return `<line x1="${PL}" y1="${y}" x2="${W - PR}" y2="${y}" stroke="rgba(148,163,184,0.22)" stroke-dasharray="${tv === 0 ? 'none' : '3 3'}"/>` +
        `<text x="${PL - 8}" y="${y + 3.5}" text-anchor="end" font-size="9.5" fill="#64748B" font-family="ui-monospace,monospace">${tv}</text>`;
    }).join('');

    const series = [
      { key: 'v9_v10', name: 'v9/v10 YN-9b K×', color: '#94A3B8', vals: REAL.kScaling.v9_v10 },
      { key: 'route1', name: 'Route ① PrefixCache', color: '#2563EB', vals: REAL.kScaling.route1 },
      { key: 'route2', name: 'Route ② 1.7B+9B', color: '#7C3AED', vals: REAL.kScaling.route2 },
    ];

    const lines = series.map((s) => {
      const pts = s.vals.map((v, i) => `${mapX(i).toFixed(1)},${mapY(v).toFixed(1)}`).join(' ');
      const area = s.key === 'route2'
        ? `<polygon points="${PL},${PT + ph} ${pts} ${W - PR},${PT + ph}" fill="url(#v16GradViolet)" opacity="0.22"/>`
        : s.key === 'route1'
          ? `<polygon points="${PL},${PT + ph} ${pts} ${W - PR},${PT + ph}" fill="url(#v16GradBlue)" opacity="0.16"/>`
          : '';
      const dots = s.vals.map((v, i) =>
        `<circle class="v16-svg-hit" cx="${mapX(i).toFixed(1)}" cy="${mapY(v).toFixed(1)}" r="4.5" fill="#FFFFFF" stroke="${s.color}" stroke-width="2.4" data-kidx="${i}" data-skey="${s.key}"/>`
      ).join('');
      return `${area}<polyline fill="none" stroke="${s.color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/>${dots}`;
    }).join('');

    const labels = ks.map((k, i) =>
      `<text x="${mapX(i)}" y="${H - 10}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#475569" font-family="ui-monospace,monospace">K=${k}</text>`
    ).join('');

    // Peak callouts
    const peak2 = REAL.kScaling.route2[1];
    const peak1 = REAL.kScaling.route1[1];
    const callouts = `
      <text x="${mapX(1)}" y="${mapY(peak2) - 9}" text-anchor="middle" font-size="10" font-weight="800" fill="#7C3AED" font-family="ui-monospace,monospace">383.5</text>
      <text x="${mapX(3) - 6}" y="${mapY(REAL.kScaling.route2[3]) - 9}" text-anchor="end" font-size="9.5" font-weight="700" fill="#7C3AED" font-family="ui-monospace,monospace">66.5×</text>
      <text x="${mapX(1)}" y="${mapY(peak1) - 8}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#2563EB" font-family="ui-monospace,monospace">${isLog ? '34.8' : ''}</text>
    `;

    box.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" aria-label="4-Stage Fast S1 throughput chart">
        <defs>
          <linearGradient id="v16GradViolet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7C3AED" stop-opacity="0.7"/>
            <stop offset="100%" stop-color="#7C3AED" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="v16GradBlue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2563EB" stop-opacity="0.7"/>
            <stop offset="100%" stop-color="#2563EB" stop-opacity="0"/>
          </linearGradient>
        </defs>
        ${grid}${lines}${callouts}${labels}
      </svg>`;

    box.querySelectorAll('[data-kidx]').forEach((el) => {
      const i = +el.dataset.kidx;
      const k = ks[i];
      const v0 = REAL.kScaling.v9_v10[i], v1 = REAL.kScaling.route1[i], v2 = REAL.kScaling.route2[i];
      el.addEventListener('pointerenter', (e) => showTip(e, `H100 Fast S1 · K=${k}`, [
        ['v9/v10 K×', `${v0.toFixed(2)} ag/s`],
        ['Route ① PC', `${v1.toFixed(2)} ag/s (${(v1 / v0).toFixed(2)}×)`],
        ['Route ② 1.7B', `${v2.toFixed(1)} ag/s (${(v2 / v0).toFixed(1)}×)`],
      ]));
      el.addEventListener('pointermove', moveTip);
      el.addEventListener('pointerleave', hideTip);
    });
  }

  function renderChart5090() {
    const box = document.getElementById('v16Chart5090');
    if (!box) return;
    const zh = isZh();
    const W = 440, H = 205, PT = 22, PB = 34;
    const data = REAL.rtx5090;

    // Left mini-panel: Peak VRAM (GB) vs 31.36 GB cap
    const lX0 = 36, lW = 166, maxV = 35, ph = H - PT - PB;
    const capY = PT + ph - (31.36 / maxV) * ph;
    const lBars = data.map((d, i) => {
      const bw = 34, gap = 19, x = lX0 + 10 + i * (bw + gap);
      const bh = (d.vramGb / maxV) * ph, y = PT + ph - bh;
      return `
        <g class="v16-svg-hit" data-r5090="${i}">
          <rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="6" fill="${d.color}" opacity="0.88"/>
          <text x="${x + bw / 2}" y="${y - 5}" text-anchor="middle" font-size="9.5" font-weight="800" fill="${d.color}" font-family="ui-monospace,monospace">${d.vramGb.toFixed(1)}</text>
          <text x="${x + bw / 2}" y="${H - 16}" text-anchor="middle" font-size="10" font-weight="700" fill="#475569" font-family="ui-monospace,monospace">${d.stage}</text>
          <text x="${x + bw / 2}" y="${H - 4}" text-anchor="middle" font-size="8.6" font-weight="700" fill="${d.oom > 0 ? '#E11D48' : '#059669'}" font-family="ui-monospace,monospace">${d.oom > 0 ? d.oom + ' OOM' : '0 OOM'}</text>
        </g>`;
    }).join('');

    // Right mini-panel: 36-entry Long-Memory (5,476 chars) Latency (s)
    const rX0 = 248, rW = 176, maxT = 19;
    const rBars = data.map((d, i) => {
      const bw = 34, gap = 19, x = rX0 + 12 + i * (bw + gap);
      const bh = (d.mem36s / maxT) * ph, y = PT + ph - bh;
      return `
        <g class="v16-svg-hit" data-r5090="${i}">
          <rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="6" fill="${d.color}" opacity="0.88"/>
          <text x="${x + bw / 2}" y="${y - 5}" text-anchor="middle" font-size="9.5" font-weight="800" fill="${d.color}" font-family="ui-monospace,monospace">${d.mem36s.toFixed(2)}s</text>
          <text x="${x + bw / 2}" y="${H - 16}" text-anchor="middle" font-size="10" font-weight="700" fill="#475569" font-family="ui-monospace,monospace">${d.stage}</text>
          <text x="${x + bw / 2}" y="${H - 4}" text-anchor="middle" font-size="8.6" font-weight="700" fill="#64748B" font-family="ui-monospace,monospace">${i === 2 ? '2.34×' : (i === 1 ? '0 OOM' : '+3 OOM')}</text>
        </g>`;
    }).join('');

    box.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" aria-label="RTX 5090 VRAM and long memory latency chart">
        <text x="${lX0 + lW / 2}" y="12" text-anchor="middle" font-size="10" font-weight="700" fill="#334155">${zh ? '5090 峰值显存 (GB)' : '5090 Peak VRAM (GB)'}</text>
        <text x="${rX0 + rW / 2}" y="12" text-anchor="middle" font-size="10" font-weight="700" fill="#334155">${zh ? '长记忆 36 条耗时 (5090)' : 'Long-Mem 36 Latency (5090)'}</text>
        <line x1="${lX0}" y1="${PT + ph}" x2="${lX0 + lW}" y2="${PT + ph}" stroke="rgba(148,163,184,0.35)"/>
        <line x1="${rX0}" y1="${PT + ph}" x2="${rX0 + rW}" y2="${PT + ph}" stroke="rgba(148,163,184,0.35)"/>
        <line x1="${lX0}" y1="${capY}" x2="${lX0 + lW}" y2="${capY}" stroke="#E11D48" stroke-width="1.2" stroke-dasharray="4 3"/>
        <text x="${lX0 - 4}" y="${capY + 3}" text-anchor="end" font-size="8.5" font-weight="700" fill="#E11D48" font-family="ui-monospace,monospace">31.4</text>
        <line x1="224" y1="${PT}" x2="224" y2="${H - 12}" stroke="rgba(148,163,184,0.22)" stroke-dasharray="3 3"/>
        ${lBars}${rBars}
      </svg>`;

    box.querySelectorAll('[data-r5090]').forEach((el) => {
      const d = data[+el.dataset.r5090];
      el.addEventListener('pointerenter', (e) => showTip(e, `RTX 5090 32GB · ${d.stage}`, [
        [zh ? 'S6 峰值显存' : 'S6 Peak VRAM', `${d.vramGb.toFixed(2)} / 31.36 GB`],
        [zh ? 'OOM 回退次数' : 'OOM Backoffs', `${d.oom}`],
        [zh ? '长记忆 5090' : 'Long-Mem 5090', `${d.mem36s.toFixed(2)} s`],
        [zh ? '长记忆 H100' : 'Long-Mem H100', `${d.h100Mem36s.toFixed(2)} s`],
      ]));
      el.addEventListener('pointermove', moveTip);
      el.addEventListener('pointerleave', hideTip);
    });
  }

  function renderChartDistill() {
    const box = document.getElementById('v16ChartDistill');
    if (!box) return;
    const W = 440, H = 205, PL = 46, PR = 44, PT = 18, PB = 30;
    const pw = W - PL - PR, ph = H - PT - PB;
    const d = REAL.distill;
    const maxJsd = 0.072;

    const mapX = (i) => PL + (i / (d.length - 1)) * pw;
    const mapJ = (v) => PT + ph - (v / maxJsd) * ph;
    const mapT = (v) => PT + ph - ((v - 55) / 45) * ph; // 55..100%

    const jGrid = [0, 0.02, 0.04, 0.06].map((tv) => {
      const y = mapJ(tv);
      return `<line x1="${PL}" y1="${y}" x2="${W - PR}" y2="${y}" stroke="rgba(148,163,184,0.20)" stroke-dasharray="${tv === 0 ? 'none' : '3 3'}"/>` +
        `<text x="${PL - 6}" y="${y + 3}" text-anchor="end" font-size="9" fill="#2563EB" font-family="ui-monospace,monospace">${tv.toFixed(2)}</text>`;
    }).join('');

    const tGrid = [60, 80, 100].map((tv) =>
      `<text x="${W - PR + 6}" y="${mapT(tv) + 3}" text-anchor="start" font-size="9" fill="#059669" font-family="ui-monospace,monospace">${tv}%</text>`
    ).join('');

    const jPts = d.map((p, i) => `${mapX(i).toFixed(1)},${mapJ(p.jsd).toFixed(1)}`).join(' ');
    const tPts = d.map((p, i) => `${mapX(i).toFixed(1)},${mapT(p.top1).toFixed(1)}`).join(' ');

    const nodes = d.map((p, i) => `
      <g class="v16-svg-hit" data-ep="${i}">
        <rect x="${mapX(i) - 24}" y="${PT}" width="48" height="${ph}" fill="transparent"/>
        <circle cx="${mapX(i).toFixed(1)}" cy="${mapJ(p.jsd).toFixed(1)}" r="4.5" fill="#FFFFFF" stroke="#2563EB" stroke-width="2.4"/>
        <circle cx="${mapX(i).toFixed(1)}" cy="${mapT(p.top1).toFixed(1)}" r="4.5" fill="#FFFFFF" stroke="#059669" stroke-width="2.4"/>
        <text x="${mapX(i)}" y="${H - 10}" text-anchor="middle" font-size="10" font-weight="650" fill="#475569" font-family="ui-monospace,monospace">${p.label}</text>
      </g>`).join('');

    box.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" aria-label="Route 2 KL distillation convergence chart">
        <defs>
          <linearGradient id="v16GradJsd" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2563EB" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#2563EB" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        ${jGrid}${tGrid}
        <polygon points="${PL},${PT + ph} ${jPts} ${W - PR},${PT + ph}" fill="url(#v16GradJsd)"/>
        <polyline fill="none" stroke="#2563EB" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${jPts}"/>
        <polyline fill="none" stroke="#059669" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${tPts}"/>
        <text x="${mapX(0) + 4}" y="${mapJ(d[0].jsd) - 7}" font-size="9" font-weight="800" fill="#2563EB" font-family="ui-monospace,monospace">0.0639</text>
        <text x="${mapX(4)}" y="${mapJ(d[4].jsd) - 9}" text-anchor="end" font-size="9.5" font-weight="800" fill="#2563EB" font-family="ui-monospace,monospace">0.00423</text>
        <text x="${mapX(4)}" y="${mapT(d[4].top1) - 8}" text-anchor="end" font-size="9.5" font-weight="800" fill="#059669" font-family="ui-monospace,monospace">96.2%</text>
        <text x="${mapX(0) + 4}" y="${mapT(d[0].top1) + 14}" font-size="9" font-weight="700" fill="#059669" font-family="ui-monospace,monospace">66.0%</text>
        ${nodes}
      </svg>`;

    box.querySelectorAll('[data-ep]').forEach((el) => {
      const p = d[+el.dataset.ep];
      el.addEventListener('pointerenter', (e) => showTip(e, `Qwen3-1.7B KL Distill · ${p.label}`, [
        ['val mean JSD', p.jsd.toFixed(5)],
        ['val P95 JSD', p.p95.toFixed(5)],
        ['val Top-1', `${p.top1.toFixed(2)}%`],
        ['Train KL', p.kl === null ? '— (zero-shot)' : p.kl.toFixed(5)],
      ]));
      el.addEventListener('pointermove', moveTip);
      el.addEventListener('pointerleave', hideTip);
    });
  }

  function renderChartHttp() {
    const box = document.getElementById('v16ChartHttp');
    if (!box) return;
    const W = 440, H = 205, PL = 64, PR = 62, PT = 14, PB = 16;
    const pw = W - PL - PR;
    const maxMs = 1150;
    const d = REAL.httpLoad;
    const rowH = (H - PT - PB) / d.length;

    const grid = [0, 300, 600, 900, 1100].map((ms) => {
      const x = PL + (ms / maxMs) * pw;
      return `<line x1="${x}" y1="${PT}" x2="${x}" y2="${H - PB}" stroke="rgba(148,163,184,0.20)" stroke-dasharray="3 3"/>` +
        `<text x="${x}" y="${H - 3}" text-anchor="middle" font-size="8.8" fill="#64748B" font-family="ui-monospace,monospace">${ms}</text>`;
    }).join('');

    const rows = d.map((r, i) => {
      const y0 = PT + i * rowH + 10;
      const w50 = Math.max(3, (r.p50 / maxMs) * pw);
      const w95 = Math.max(6, (r.p95 / maxMs) * pw);
      const w99 = Math.max(10, (r.p99 / maxMs) * pw);
      return `
        <g class="v16-svg-hit" data-http="${i}">
          <rect x="0" y="${y0 - 6}" width="${W}" height="${rowH - 4}" fill="transparent"/>
          <text x="${PL - 10}" y="${y0 + 18}" text-anchor="end" font-size="11" font-weight="750" fill="#1E293B" font-family="ui-monospace,monospace">${r.label}</text>
          <text x="${PL - 10}" y="${y0 + 30}" text-anchor="end" font-size="8.5" fill="#64748B" font-family="ui-monospace,monospace">${(r.polls / 1000).toFixed(1)}K req</text>
          <rect x="${PL}" y="${y0 + 2}" width="${w99}" height="12" rx="4" fill="${i === 2 ? '#059669' : '#2563EB'}" opacity="0.9"/>
          <rect x="${PL}" y="${y0 + 16}" width="${w95}" height="7" rx="3" fill="${i === 2 ? '#34D399' : '#60A5FA'}" opacity="0.85"/>
          <rect x="${PL}" y="${y0 + 25}" width="${w50}" height="5.5" rx="2.5" fill="#CBD5E1"/>
          <text x="${PL + w99 + 7}" y="${y0 + 12}" font-size="10.5" font-weight="800" fill="${i === 2 ? '#059669' : '#1E293B'}" font-family="ui-monospace,monospace">${r.p99.toFixed(1)}ms</text>
        </g>`;
    }).join('');

    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-label="HTTP status 48-thread P99 latency chart">${grid}${rows}</svg>`;

    box.querySelectorAll('[data-http]').forEach((el) => {
      const r = d[+el.dataset.http];
      el.addEventListener('pointerenter', (e) => showTip(e, `HTTP /v1/status (48t) · ${r.label}`, [
        ['P50 / P95 / P99', `${r.p50.toFixed(1)} / ${r.p95.toFixed(1)} / ${r.p99.toFixed(1)} ms`],
        ['Polls / QPS', `${r.polls.toLocaleString()} / ${r.qps.toFixed(1)} rps`],
        ['HTTP Errors', '0 (0.00%)'],
      ]));
      el.addEventListener('pointermove', moveTip);
      el.addEventListener('pointerleave', hideTip);
    });
  }

  function renderAllCharts() {
    renderChartK();
    renderChart5090();
    renderChartDistill();
    renderChartHttp();
  }

  /* ==================== 6-SCENARIO AGIL VALIDITY STRIP ==================== */
  function renderAgilStrip() {
    const pillsEl = document.getElementById('v16AgilPills');
    const detEl = document.getElementById('v16AgilDetail');
    if (!pillsEl || !detEl) return;
    const zh = isZh();

    pillsEl.innerHTML = REAL.scenarios.map((s) => `
      <button type="button" class="v16-scen-pill ${V16.activeScenario === s.id ? 'is-active' : ''}" data-scen="${s.id}">
        <span class="v16-agil-tag" style="background:${s.bg};color:${s.color};">${s.agil}</span>
        <span>${esc(t(s))}</span>
        <span style="font-family:var(--v16-mono);font-size:10px;color:#059669;">−${(((s.jsdS1 - s.jsdS15) / s.jsdS1) * 100).toFixed(0)}%</span>
      </button>`).join('');

    const cur = REAL.scenarios.find((s) => s.id === V16.activeScenario) || REAL.scenarios[0];
    const jsdDrop = ((cur.jsdS1 - cur.jsdS15) / cur.jsdS1) * 100;
    const maxLift = Math.max(cur.s1, cur.s15, cur.s2, 0.65);

    detEl.innerHTML = `
      <div class="v16-lift-rows">
        <div style="font-size:12px;font-weight:700;color:var(--v16-ink);margin-bottom:2px;">
          ${esc(t(cur))} <span style="font-family:var(--v16-mono);font-size:10.5px;color:var(--v16-ink-3);font-weight:600;">· ${zh ? '目标动作概率跃升 ΔP' : 'Target Action Lift ΔP'}</span>
        </div>
        ${[
          ['S1 Fast', cur.s1, '#94A3B8'],
          ['S1.5 Adp', cur.s15, '#2563EB'],
          ['S2 Pure', cur.s2, '#7C3AED'],
        ].map(([lbl, val, col]) => `
          <div class="v16-lift-row">
            <span style="color:#475569;font-weight:700;">${lbl}</span>
            <div class="v16-lift-track"><div class="v16-lift-fill" style="width:${((val / maxLift) * 100).toFixed(1)}%;background:${col};"></div></div>
            <span style="text-align:right;font-weight:750;color:${col};">+${(val * 100).toFixed(1)}pp</span>
          </div>`).join('')}
      </div>
      <div class="v16-agil-stats">
        <div class="v16-agil-kv"><small>S1 → S1.5 JSD</small><strong style="color:#059669;">−${jsdDrop.toFixed(1)}%</strong></div>
        <div class="v16-agil-kv"><small>S1.5 vs S2</small><strong>${cur.jsdS15.toFixed(5)}</strong></div>
        <div class="v16-agil-kv"><small>H100↔5090</small><strong style="color:#2563EB;">${cur.xhw}</strong></div>
        <div class="v16-agil-kv"><small>Top-1</small><strong style="color:#059669;">${cur.top1}</strong></div>
      </div>`;

    pillsEl.querySelectorAll('[data-scen]').forEach((btn) => {
      const pick = () => {
        V16.activeScenario = btn.dataset.scen;
        renderAgilStrip();
      };
      btn.addEventListener('click', pick);
      btn.addEventListener('pointerenter', pick);
    });
  }

  /* ==================== FEATURE C: 7-PHASE PIPELINE & K1-K8 MATRIX ==================== */
  function renderPipelineAndMatrix() {
    const track = document.getElementById('v16PhaseTrack');
    const insp = document.getElementById('v16PhaseInspector');
    const kGrid = document.getElementById('v16KernelGrid');
    const cGrid = document.getElementById('v16CombGrid');
    const cInsp = document.getElementById('v16ChipInspector');
    if (!track || !insp || !kGrid || !cGrid || !cInsp) return;
    const zh = isZh();

    track.innerHTML = REAL.phases.map((p, i) => `
      <button type="button" class="v16-phase-node ${V16.activePhase === i ? 'is-active' : ''}" data-phase="${i}">
        <span class="v16-phase-code">${p.code}</span>
        <span class="v16-phase-name">${esc(t(p))}</span>
        <span class="v16-phase-hint">${esc(p.hint)}</span>
      </button>`).join('');

    const cp = REAL.phases[V16.activePhase];
    insp.innerHTML = `
      <div class="v16-inspector-main">
        <span class="v16-inspector-tag">${cp.code} · ${esc(t(cp))}</span>
        <span>${esc(zh ? cp.descZh : cp.descEn)}</span>
      </div>
      <span class="v16-inspector-meta">✓ ${esc(cp.tag)}</span>`;

    kGrid.innerHTML = REAL.kernels.map((k) => {
      const act = V16.selectedChip.kind === 'kernel' && V16.selectedChip.id === k.id ? 'is-active' : '';
      return `<button type="button" class="v16-kernel-chip ${k.ext ? 'is-ext' : ''} ${act}" data-kid="${k.id}"><code>${k.id}</code><span>${esc(t(k))}</span></button>`;
    }).join('');

    cGrid.innerHTML = REAL.combinators.map((c) => {
      const act = V16.selectedChip.kind === 'comb' && V16.selectedChip.id === c.id ? 'is-active' : '';
      return `<button type="button" class="v16-kernel-chip is-comb ${act}" data-cid="${c.id}"><code>${c.id}</code><span>${esc(t(c))}</span></button>`;
    }).join('');

    const item = V16.selectedChip.kind === 'comb'
      ? REAL.combinators.find((x) => x.id === V16.selectedChip.id) || REAL.combinators[0]
      : REAL.kernels.find((x) => x.id === V16.selectedChip.id) || REAL.kernels[0];
    cInsp.innerHTML = `
      <span><code>${esc(item.kid)}</code> — ${esc(zh ? item.descZh : item.descEn)}</span>
      <span style="font-family:var(--v16-mono);font-size:10.5px;color:var(--v16-ink-3);">${esc(item.cx || 'Algebraic Combinator')}</span>`;

    track.querySelectorAll('[data-phase]').forEach((btn) => {
      btn.addEventListener('click', () => {
        V16.activePhase = +btn.dataset.phase;
        V16.autoPlayPhase = false;
        updatePhasePlayBtn();
        renderPipelineAndMatrix();
      });
    });

    kGrid.querySelectorAll('[data-kid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        V16.selectedChip = { kind: 'kernel', id: btn.dataset.kid };
        renderPipelineAndMatrix();
      });
    });

    cGrid.querySelectorAll('[data-cid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        V16.selectedChip = { kind: 'comb', id: btn.dataset.cid };
        renderPipelineAndMatrix();
      });
    });
  }

  function updatePhasePlayBtn() {
    const b = document.getElementById('v16PhasePlayBtn');
    if (!b) return;
    const zh = isZh();
    b.textContent = V16.autoPlayPhase ? (zh ? '⏸ 自动脉冲' : '⏸ Auto-Pulse') : (zh ? '▶ 继续脉冲' : '▶ Play Pulse');
  }

  /* ==================== EVENTS ==================== */
  function bindShellEvents() {
    document.querySelectorAll('#v16EngineBar [data-engine]').forEach((btn) => {
      btn.addEventListener('click', () => setEngine(btn.dataset.engine));
    });
    document.querySelectorAll('#v16KSeg [data-k]').forEach((btn) => {
      btn.addEventListener('click', () => setK(+btn.dataset.k));
    });
    const shockBtn = document.getElementById('v16ShockBtn');
    if (shockBtn) shockBtn.addEventListener('click', () => triggerShock());
    const habBtn = document.getElementById('v16HabBtn');
    if (habBtn) habBtn.addEventListener('click', () => habituate());
    document.querySelectorAll('#v16ScaleToggle [data-log]').forEach((btn) => {
      btn.addEventListener('click', () => {
        V16.logScale = btn.dataset.log === '1';
        document.querySelectorAll('#v16ScaleToggle button').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderChartK();
      });
    });
    const playBtn = document.getElementById('v16PhasePlayBtn');
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        V16.autoPlayPhase = !V16.autoPlayPhase;
        updatePhasePlayBtn();
      });
    }
  }

  function setEngine(eid) {
    if (!REAL.engines[eid]) return;
    V16.engine = eid;
    V16.targetS2 = V16.shockActive ? 1.0 : REAL.engines[eid].baseS2Rate;
    document.querySelectorAll('#v16EngineBar [data-engine]').forEach((btn) => {
      const act = btn.dataset.engine === eid;
      btn.classList.toggle('is-active', act);
      btn.setAttribute('aria-selected', String(act));
    });
    updateStatRibbon();
  }

  function setK(k) {
    if (!REAL.kValues.includes(k)) return;
    V16.K = k;
    document.querySelectorAll('#v16KSeg [data-k]').forEach((btn) => {
      btn.classList.toggle('is-active', +btn.dataset.k === k);
    });
    updateStatRibbon();
  }

  function triggerShock() {
    V16.shockActive = true;
    V16.targetS2 = 1.0;
    V16.shockWaveT = 0;
    V16.habituatedPulse = 0;
    const btn = document.getElementById('v16ShockBtn');
    if (btn) {
      const zh = isZh();
      btn.classList.add('is-active');
      btn.innerHTML = `<span>⚡</span><span>${zh ? '冲击波生效中 (S2=100%)' : 'Shock Active (S2=100%)'}</span>`;
    }
    // Spawn a crisp surge of S2-bound particles
    for (let i = 0; i < 12; i++) spawnParticle(true, i * 0.025);
    updateStatRibbon();
  }

  function habituate() {
    V16.shockActive = false;
    V16.targetS2 = 0.0;
    V16.habituatedPulse = 1.0;
    const btn = document.getElementById('v16ShockBtn');
    if (btn) {
      const zh = isZh();
      btn.classList.remove('is-active');
      btn.innerHTML = `<span>⚡</span><span>${zh ? '触发政策冲击' : 'Trigger Policy Shock'}</span>`;
    }
    updateStatRibbon();
  }

  /* ==================== FEATURE A: 60FPS HTML5 CANVAS ENGINE ==================== */
  let resizeObs = null;
  function setupCanvas() {
    const canvas = document.getElementById('v16HighwayCanvas');
    if (!canvas) return;
    V16.canvasEl = canvas;
    V16.canvasCtx = canvas.getContext('2d');
    sizeCanvas();

    if (resizeObs) resizeObs.disconnect();
    if (window.ResizeObserver) {
      resizeObs = new ResizeObserver(() => sizeCanvas());
      resizeObs.observe(canvas.parentElement || canvas);
    }

    // Seed initial luminous flow so frame 1 is immediately rich
    if (!V16.particles.length) {
      for (let i = 0; i < 24; i++) {
        const p = makeParticle(i % 5 === 0);
        p.t = (i / 24) * 0.96;
        V16.particles.push(p);
      }
    }
    drawCanvasFrame(performance.now(), 1 / 60);
    ensureLoop();
  }

  function sizeCanvas() {
    const canvas = V16.canvasEl;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width || 800));
    const h = Math.max(200, Math.round(rect.height || 290));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    V16.cw = w;
    V16.ch = h;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    if (V16.canvasCtx) V16.canvasCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeParticle(forceSlow) {
    const isSlow = forceSlow !== undefined ? forceSlow : Math.random() < V16.displayS2;
    const originIdx = Math.floor(Math.random() * 3);
    const speedFactor = 0.85 + Math.random() * 0.35;
    return {
      t: 0,
      originIdx,
      isSlow,
      laneOff: (Math.random() - 0.5) * 18,
      speed: speedFactor,
      radius: isSlow ? 4.2 : 3.2,
      trail: [],
      hue: isSlow ? 'violet' : (V16.engine === 'route2' ? 'sapphire' : (V16.engine === 'route1' ? 'blue' : 'slate')),
    };
  }

  function spawnParticle(forceSlow, tInit) {
    if (V16.particles.length > 90) return;
    const p = makeParticle(forceSlow);
    if (tInit) p.t = tInit;
    V16.particles.push(p);
  }

  function roundRectPath(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y);
    g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r);
    g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r);
    g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }

  function quadBez(p0, p1, p2, t) {
    const u = 1 - t;
    return {
      x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
      y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
    };
  }

  function drawCanvasFrame(now, dt) {
    const g = V16.canvasCtx;
    const W = V16.cw, H = V16.ch;
    if (!g || W < 10 || H < 10) return;

    const eng = REAL.engines[V16.engine];
    const km = eng.kMetrics[V16.K];
    const zh = isZh();

    // Smoothly approach target S2 rate
    V16.displayS2 = lerp(V16.displayS2, V16.targetS2, clamp(dt * 3.5, 0, 1));
    if (V16.shockWaveT >= 0) {
      V16.shockWaveT += dt * 0.9;
      if (V16.shockWaveT > 1.2) V16.shockWaveT = -1;
    }
    if (V16.habituatedPulse > 0) V16.habituatedPulse = Math.max(0, V16.habituatedPulse - dt * 1.1);
    V16.ledgerPulse = Math.max(0, V16.ledgerPulse - dt * 3.2);
    V16.s2OrbPulse = Math.max(0, V16.s2OrbPulse - dt * 2.4);

    // Coordinate layout (responsive to W, H)
    const compact = W < 540;
    const srcX = W * 0.11;
    const fastX0 = W * 0.23;
    const fastX1 = W * 0.56;
    const fastY = H * 0.67;
    const gateX = W * 0.59;
    const gateY = fastY;
    const s2X = W * 0.67;
    const s2Y = H * 0.27;
    const sinkX = W * 0.90;
    const sinkY = H * 0.58;
    const origins = [
      { x: srcX, y: H * 0.36, lbl: zh ? '邻里' : 'Peer', c: '#2563EB' },
      { x: srcX - (compact ? 4 : 8), y: H * 0.62, lbl: zh ? '职场' : 'Work', c: '#0D9488' },
      { x: srcX + 2, y: H * 0.84, lbl: zh ? '舆论' : 'Feed', c: '#7C3AED' },
    ];

    // Clear with subtle crystalline grid
    g.clearRect(0, 0, W, H);
    g.save();
    g.fillStyle = 'rgba(37, 99, 235, 0.055)';
    const step = 28;
    for (let x = 14; x < W; x += step) {
      for (let y = 14; y < H; y += step) {
        g.fillRect(x, y, 1.4, 1.4);
      }
    }
    g.restore();

    // Shock wave expansion ring
    if (V16.shockWaveT >= 0) {
      const sw = V16.shockWaveT;
      g.save();
      g.beginPath();
      g.arc(gateX, gateY, sw * W * 0.52, 0, Math.PI * 2);
      g.strokeStyle = `rgba(217, 119, 6, ${(1 - sw / 1.2) * 0.45})`;
      g.lineWidth = 3.5;
      g.stroke();
      g.restore();
    }

    // Habituate calm teal ripple
    if (V16.habituatedPulse > 0) {
      g.save();
      const tH = 1 - V16.habituatedPulse;
      g.beginPath();
      g.arc(gateX, gateY, 24 + tH * W * 0.35, 0, Math.PI * 2);
      g.strokeStyle = `rgba(13, 148, 136, ${V16.habituatedPulse * 0.5})`;
      g.lineWidth = 2.5;
      g.stroke();
      g.restore();
    }

    // Draw guide rails (origins -> fast lane -> gate -> sink & gate -> S2 -> sink)
    g.save();
    origins.forEach((o) => {
      g.beginPath();
      g.moveTo(o.x, o.y);
      g.quadraticCurveTo((o.x + fastX0) * 0.5, o.y * 0.65 + fastY * 0.35, fastX0, fastY);
      g.strokeStyle = 'rgba(37, 99, 235, 0.16)';
      g.lineWidth = 1.6;
      g.stroke();
    });

    // S2 Escalation Arc Rail
    g.beginPath();
    g.moveTo(gateX, gateY - 8);
    g.quadraticCurveTo(gateX - 18, s2Y + 6, s2X - 42, s2Y);
    g.strokeStyle = V16.shockActive ? 'rgba(217, 119, 6, 0.50)' : 'rgba(124, 58, 237, 0.24)';
    g.lineWidth = V16.shockActive ? 2.6 : 1.8;
    g.setLineDash([5, 5]);
    g.stroke();

    // S2 Return Calibration Rail
    g.beginPath();
    g.moveTo(s2X + 46, s2Y + 2);
    g.quadraticCurveTo(W * 0.85, s2Y + 12, sinkX - 14, sinkY - 22);
    g.strokeStyle = 'rgba(124, 58, 237, 0.22)';
    g.stroke();
    g.setLineDash([]);

    // Fast Bypass Direct Rail (gate -> sink)
    g.beginPath();
    g.moveTo(gateX + 14, gateY);
    g.quadraticCurveTo((gateX + sinkX) * 0.5, fastY + 4, sinkX - 16, sinkY + 6);
    g.strokeStyle = V16.engine === 'route2' ? 'rgba(37, 99, 235, 0.36)' : 'rgba(37, 99, 235, 0.22)';
    g.lineWidth = 2.4;
    g.stroke();
    g.restore();

    // Fast-S1 Express Lane Frosted Chamber
    const laneH = compact ? 42 : 48;
    const laneGrad = g.createLinearGradient(fastX0, fastY, fastX1, fastY);
    if (V16.engine === 'route2') {
      laneGrad.addColorStop(0, 'rgba(37, 99, 235, 0.14)');
      laneGrad.addColorStop(1, 'rgba(124, 58, 237, 0.16)');
    } else if (V16.engine === 'route1') {
      laneGrad.addColorStop(0, 'rgba(37, 99, 235, 0.13)');
      laneGrad.addColorStop(1, 'rgba(14, 165, 233, 0.13)');
    } else {
      laneGrad.addColorStop(0, 'rgba(100, 116, 139, 0.10)');
      laneGrad.addColorStop(1, 'rgba(148, 163, 184, 0.10)');
    }
    roundRectPath(g, fastX0, fastY - laneH / 2, fastX1 - fastX0, laneH, 16);
    g.fillStyle = laneGrad;
    g.fill();
    g.strokeStyle = V16.engine === 'route2' ? 'rgba(124, 58, 237, 0.38)' : V16.engine === 'route1' ? 'rgba(37, 99, 235, 0.36)' : 'rgba(100, 116, 139, 0.30)';
    g.lineWidth = 1.5;
    g.stroke();

    // Animated speed chevrons inside Express Lane
    const chevCount = 4;
    const chevPhase = (now * 0.001 * eng.particleSpeed * 1.4) % 1;
    g.save();
    g.strokeStyle = V16.engine === 'v10' ? 'rgba(100,116,139,0.22)' : 'rgba(37,99,235,0.24)';
    g.lineWidth = 1.8;
    for (let i = 0; i < chevCount; i++) {
      const f = (i / chevCount + chevPhase / chevCount) % 1;
      const cx = lerp(fastX0 + 16, fastX1 - 16, f);
      g.beginPath();
      g.moveTo(cx - 5, fastY - 10);
      g.lineTo(cx + 3, fastY);
      g.lineTo(cx - 5, fastY + 10);
      g.stroke();
    }
    g.restore();

    // Fast Lane Label
    g.save();
    g.font = `700 ${compact ? 10 : 11}px ui-monospace, SFMono-Regular, monospace`;
    g.fillStyle = V16.engine === 'v10' ? '#475569' : '#1E3A8A';
    g.textAlign = 'center';
    g.fillText(t(eng.fastLabel), (fastX0 + fastX1) / 2, fastY - laneH / 2 - 8);
    g.font = `600 9.5px ui-monospace, monospace`;
    g.fillStyle = '#64748B';
    g.fillText(`${km.ags.toFixed(1)} ag/s · ${km.ms.toFixed(2)} ms`, (fastX0 + fastX1) / 2, fastY + laneH / 2 + 13);
    g.restore();

    // Slow-S2 Deliberation Chamber (top-right violet-amber frosted box)
    const s2W = compact ? 132 : 166;
    const s2H = compact ? 50 : 58;
    const s2Grad = g.createLinearGradient(s2X - s2W / 2, s2Y - s2H / 2, s2X + s2W / 2, s2Y + s2H / 2);
    if (V16.shockActive || V16.s2OrbPulse > 0.25) {
      s2Grad.addColorStop(0, 'rgba(254, 243, 199, 0.92)');
      s2Grad.addColorStop(1, 'rgba(237, 233, 254, 0.94)');
    } else {
      s2Grad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      s2Grad.addColorStop(1, 'rgba(245, 243, 255, 0.92)');
    }
    g.save();
    if (V16.s2OrbPulse > 0.05 || V16.shockActive) {
      g.shadowColor = V16.shockActive ? 'rgba(217,119,6,0.34)' : 'rgba(124,58,237,0.28)';
      g.shadowBlur = 18 + V16.s2OrbPulse * 14;
    }
    roundRectPath(g, s2X - s2W / 2, s2Y - s2H / 2, s2W, s2H, 16);
    g.fillStyle = s2Grad;
    g.fill();
    g.restore();
    roundRectPath(g, s2X - s2W / 2, s2Y - s2H / 2, s2W, s2H, 16);
    g.strokeStyle = V16.shockActive ? 'rgba(217, 119, 6, 0.62)' : 'rgba(124, 58, 237, 0.36)';
    g.lineWidth = V16.shockActive ? 2.0 : 1.5;
    g.stroke();

    g.save();
    g.textAlign = 'center';
    g.font = `700 ${compact ? 10 : 11}px system-ui, sans-serif`;
    g.fillStyle = V16.shockActive ? '#92400E' : '#5B21B6';
    g.fillText(zh ? 'Slow-S2 慢思辩证室' : 'Slow-S2 Deliberation', s2X, s2Y - 6);
    g.font = `600 9.5px ui-monospace, monospace`;
    g.fillStyle = '#64748B';
    g.fillText(`Qwen3.5-9B · S2=${Math.round(V16.displayS2 * 100)}%`, s2X, s2Y + 12);
    g.restore();

    // Gate Splitter Ring
    g.save();
    g.beginPath();
    g.arc(gateX, gateY, 15, 0, Math.PI * 2);
    g.fillStyle = '#FFFFFF';
    g.fill();
    g.strokeStyle = V16.shockActive ? '#D97706' : '#2563EB';
    g.lineWidth = 2.4;
    g.stroke();
    g.font = '800 8.5px ui-monospace, monospace';
    g.fillStyle = V16.shockActive ? '#B45309' : '#2563EB';
    g.textAlign = 'center';
    g.fillText('H/Δ', gateX, gateY + 3);
    g.restore();

    // Origin Social Circle Nodes
    origins.forEach((o, i) => {
      const pulse = 1 + Math.sin(now * 0.0028 + i * 2.1) * 0.09;
      g.save();
      g.beginPath();
      g.arc(o.x, o.y, 16 * pulse, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255,255,255,0.92)';
      g.fill();
      g.strokeStyle = o.c;
      g.lineWidth = 2;
      g.stroke();
      g.font = `700 ${compact ? 8.5 : 9.5}px system-ui, sans-serif`;
      g.fillStyle = o.c;
      g.textAlign = 'center';
      g.fillText(o.lbl, o.x, o.y + 3);
      g.restore();
    });

    // Merkle Ledger Output Bar (Right)
    const skW = compact ? 38 : 48, skH = compact ? 86 : 100;
    g.save();
    if (V16.ledgerPulse > 0.05) {
      g.shadowColor = 'rgba(5,150,105,0.40)';
      g.shadowBlur = 16 * V16.ledgerPulse;
    }
    roundRectPath(g, sinkX - skW / 2, sinkY - skH / 2, skW, skH, 13);
    g.fillStyle = 'rgba(236, 253, 245, 0.94)';
    g.fill();
    g.strokeStyle = 'rgba(5, 150, 105, 0.44)';
    g.lineWidth = 1.8;
    g.stroke();
    g.restore();

    g.save();
    g.textAlign = 'center';
    g.font = '800 9px ui-monospace, monospace';
    g.fillStyle = '#047857';
    g.fillText('MERKLE', sinkX, sinkY - 4);
    g.font = '600 8px ui-monospace, monospace';
    g.fillStyle = '#059669';
    g.fillText('LEDGER', sinkX, sinkY + 9);
    g.restore();

    // Update & draw particles
    if (!REDUCED) {
      const kScale = V16.engine === 'route2' ? 1.0 : lerp(1.12, 0.62, (V16.K - 2) / 6);
      const spawnRate = (V16.engine === 'route2' ? 18 : V16.engine === 'route1' ? 10 : 6) * kScale;
      V16.spawnAcc += dt * spawnRate;
      while (V16.spawnAcc >= 1) {
        V16.spawnAcc -= 1;
        spawnParticle();
      }
    }

    const baseRate = eng.particleSpeed * 0.42 * (V16.engine === 'route2' ? 1.0 : lerp(1.12, 0.65, (V16.K - 2) / 6));
    const alive = [];
    for (let i = 0; i < V16.particles.length; i++) {
      const p = V16.particles[i];
      if (!REDUCED) p.t += dt * baseRate * p.speed;
      if (p.t >= 1.0) {
        V16.ledgerPulse = Math.min(1, V16.ledgerPulse + 0.35);
        continue;
      }

      let pos;
      const o = origins[p.originIdx];
      if (p.t < 0.22) {
        const u = p.t / 0.22;
        pos = quadBez(o, { x: (o.x + fastX0) * 0.5, y: o.y * 0.65 + fastY * 0.35 }, { x: fastX0, y: fastY + p.laneOff * 0.6 }, u);
      } else if (p.t < 0.56) {
        const u = (p.t - 0.22) / 0.34;
        pos = { x: lerp(fastX0, gateX, u), y: fastY + p.laneOff * 0.72 };
      } else if (!p.isSlow) {
        const u = (p.t - 0.56) / 0.44;
        pos = quadBez({ x: gateX, y: fastY + p.laneOff * 0.5 }, { x: (gateX + sinkX) * 0.5, y: fastY + p.laneOff * 0.4 }, { x: sinkX - skW / 2, y: sinkY + p.laneOff * 0.9 }, u);
      } else {
        // Arc up into Slow-S2, brief dwell/orbit, then return calibrated to Merkle Ledger
        if (p.t < 0.75) {
          const u = (p.t - 0.56) / 0.19;
          pos = quadBez({ x: gateX, y: gateY - 6 }, { x: gateX - 18, y: s2Y + 4 }, { x: s2X - 24, y: s2Y }, u);
          if (u > 0.92) V16.s2OrbPulse = Math.min(1, V16.s2OrbPulse + 0.22);
        } else if (p.t < 0.84) {
          const u = (p.t - 0.75) / 0.09;
          pos = { x: lerp(s2X - 24, s2X + 30, u), y: s2Y + Math.sin(u * Math.PI * 2) * 5 };
        } else {
          const u = (p.t - 0.84) / 0.16;
          pos = quadBez({ x: s2X + 30, y: s2Y }, { x: W * 0.84, y: s2Y + 12 }, { x: sinkX - skW / 2, y: sinkY - 22 }, u);
        }
      }

      if (!REDUCED) {
        p.trail.push({ x: pos.x, y: pos.y });
        if (p.trail.length > (p.isSlow ? 14 : 9)) p.trail.shift();
      }

      // Draw luminous trail
      const rgb = p.isSlow
        ? (V16.shockActive ? '217,119,6' : '124,58,237')
        : (V16.engine === 'route2' ? '37,99,235' : V16.engine === 'route1' ? '14,165,233' : '100,116,139');
      if (p.trail.length > 1) {
        for (let j = 1; j < p.trail.length; j++) {
          const a = (j / p.trail.length) * (p.isSlow ? 0.56 : 0.42);
          g.beginPath();
          g.moveTo(p.trail[j - 1].x, p.trail[j - 1].y);
          g.lineTo(p.trail[j].x, p.trail[j].y);
          g.strokeStyle = `rgba(${rgb},${a.toFixed(3)})`;
          g.lineWidth = (j / p.trail.length) * (p.radius * 1.4);
          g.lineCap = 'round';
          g.stroke();
        }
      }

      // Core glowing dot
      g.beginPath();
      g.arc(pos.x, pos.y, p.radius * 2.1, 0, Math.PI * 2);
      g.fillStyle = `rgba(${rgb}, 0.18)`;
      g.fill();
      g.beginPath();
      g.arc(pos.x, pos.y, p.radius, 0, Math.PI * 2);
      g.fillStyle = `rgba(${rgb}, 0.96)`;
      g.fill();
      g.beginPath();
      g.arc(pos.x - 0.8, pos.y - 0.8, p.radius * 0.36, 0, Math.PI * 2);
      g.fillStyle = '#FFFFFF';
      g.fill();

      alive.push(p);
    }
    V16.particles = alive;
  }

  function tick(now) {
    V16.rafId = null;
    if (document.hidden || !V16.visible) return;
    const dt = Math.min(0.05, V16.lastTs ? (now - V16.lastTs) / 1000 : 1 / 60);
    V16.lastTs = now;
    drawCanvasFrame(now, dt);
    if (!REDUCED) V16.rafId = requestAnimationFrame(tick);
  }

  function ensureLoop() {
    if (REDUCED || V16.rafId || document.hidden || !V16.visible) return;
    V16.lastTs = performance.now();
    V16.rafId = requestAnimationFrame(tick);
  }

  function updateVisibility() {
    const view = document.getElementById('view-benchmarks');
    const introOn = window.STATE ? window.STATE.introVisible : false;
    V16.visible = !!(view && view.classList.contains('active') && !introOn && !document.hidden);
    if (V16.visible) {
      if (!V16.mounted) mountIntoBenchmarks();
      sizeCanvas();
      ensureLoop();
    } else if (V16.rafId) {
      cancelAnimationFrame(V16.rafId);
      V16.rafId = null;
    }
    updateQuickPill();
  }

  /* ==================== MOUNT & HOOKS ==================== */
  function mountIntoBenchmarks() {
    const view = document.getElementById('view-benchmarks');
    if (!view) return;
    let root = document.getElementById('v16LabRoot');
    if (!root) {
      root = document.createElement('div');
      root.id = 'v16LabRoot';
      root.className = 'v16-lab-root';
      const benchKpis = document.getElementById('benchKpis');
      if (benchKpis && benchKpis.parentNode === view) {
        view.insertBefore(root, benchKpis);
      } else {
        view.appendChild(root);
      }
    }
    V16.mounted = true;
    renderLabShell();

    if (!V16.phaseInterval && !REDUCED) {
      V16.phaseInterval = setInterval(() => {
        if (!V16.visible || !V16.autoPlayPhase) return;
        V16.activePhase = (V16.activePhase + 1) % REAL.phases.length;
        renderPipelineAndMatrix();
      }, 2100);
    }
  }

  function focusLab() {
    if (typeof window.enterConsole === 'function') {
      window.enterConsole('benchmarks');
    }
    if (typeof window.switchTab === 'function') {
      window.switchTab('benchmarks');
    }
    setTimeout(() => {
      updateVisibility();
      const target = document.getElementById('v16HighwaySec');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }

  function onLangChange() {
    updateQuickPill();
    if (V16.mounted) {
      renderLabShell();
    }
  }

  function hookLifecycle() {
    // 1. Chain into SSINFRA_V15.onLangChange (called directly by applyI18nStatic)
    const v15 = window.SSINFRA_V15;
    if (v15 && typeof v15.onLangChange === 'function' && !v15._v16Wrapped) {
      const origLang = v15.onLangChange.bind(v15);
      v15.onLangChange = function () {
        const res = origLang.apply(this, arguments);
        onLangChange();
        return res;
      };
      v15._v16Wrapped = true;
    }

    // 2. Fallback wrap on window.setLang
    if (typeof window.setLang === 'function' && !window.setLang._v16Wrapped) {
      const origSetLang = window.setLang;
      const wrapped = function () {
        const res = origSetLang.apply(this, arguments);
        onLangChange();
        return res;
      };
      wrapped._v16Wrapped = true;
      window.setLang = wrapped;
    }

    // 3. Wrap switchTab / enterConsole / setIntroVisible
    ['switchTab', 'enterConsole', 'setIntroVisible'].forEach((fnName) => {
      const orig = window[fnName];
      if (typeof orig === 'function' && !orig._v16Wrapped) {
        const wrapped = function () {
          hideTip();
          const res = orig.apply(this, arguments);
          requestAnimationFrame(updateVisibility);
          return res;
        };
        wrapped._v16Wrapped = true;
        window[fnName] = wrapped;
      }
    });

    document.addEventListener('visibilitychange', updateVisibility);
  }

  function boot() {
    buildQuickPill();
    mountIntoBenchmarks();
    hookLifecycle();
    updateVisibility();
    // Optional non-blocking sync note if benchmarks_bundle.json exposes v11_real_hardware_breakthrough
    window.SSINFRA_V16 = {
      onLangChange,
      setEngine,
      setK,
      triggerShock,
      habituate,
      focusLab,
      getState: () => ({ engine: V16.engine, K: V16.K, shockActive: V16.shockActive }),
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
