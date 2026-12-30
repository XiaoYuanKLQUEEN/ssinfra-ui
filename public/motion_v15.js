/* ============================================================================
 * ssinfra v15.0 — "Living Infrastructure" Pure-Code Motion & Interactive Engine
 * Modules:
 *   1. Shared Single-RAF Scheduler (IntersectionObserver + visibilitychange + reduced-motion)
 *   2. Hero Living Social Field (200 3D-projected nodes, 6 communities, 1.6s Click-to-Propagate
 *      with 120ms bridge-node pause & cross-community cascade)
 *   3. 3-Tab Live Interactive Playground:
 *        - Tab 1: 60-node Watts-Strogatz Rumor vs Debunk + Counterfactual Ghost Trail
 *        - Tab 2: 40-particle Concert Ticket Race (priority_score vs seeded_lottery)
 *        - Tab 3: SocietyIR v1.1 Behavior (B1-B13) x Institution (K1-K11) Dual-Algebra Crystal
 *   4. Cluster Brain Packet Hover Inspection (20% topology dimming + Wire Stream cross-highlight)
 *   5. Reading Progress Hairline, Subtle Spotlight Hairlines & Studio v1.1 Strategy Drawer
 * ============================================================================ */
(function () {
  'use strict';

  const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const FINE_PTR = !!(window.matchMedia && window.matchMedia('(pointer: fine)').matches);
  const isZh = () => (window.STATE ? window.STATE.lang === 'zh' : document.documentElement.lang !== 'en');

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function easeOutCubic(t) { return 1 - Math.pow(1 - clamp(t, 0, 1), 3); }
  function makeRng(seed) {
    let s = (seed >>> 0) || 1;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function escHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  /* ==================== 1. SHARED SINGLE-RAF SCHEDULER ==================== */
  const Scheduler = (() => {
    const tasks = new Map();
    let rafId = null;
    let lastTs = 0;

    function tick(now) {
      rafId = null;
      if (document.hidden) return;
      const dt = Math.min(0.05, lastTs ? (now - lastTs) / 1000 : 1 / 60);
      lastTs = now;
      let anyActive = false;
      tasks.forEach((t) => {
        if (!t.active) return;
        anyActive = true;
        try { t.fn(now, dt); } catch (e) { console.error('[v15]', e); }
      });
      if (anyActive) rafId = requestAnimationFrame(tick);
    }

    function ensure() {
      if (!rafId && !document.hidden) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      } else {
        let any = false;
        tasks.forEach(t => { if (t.active) any = true; });
        if (any) ensure();
      }
    });

    return {
      register(id, fn) { tasks.set(id, { fn, active: false }); },
      setActive(id, on) {
        const t = tasks.get(id);
        if (!t) return;
        t.active = !!on;
        if (on) ensure();
      },
      renderOnce(id) {
        const t = tasks.get(id);
        if (t) { try { t.fn(performance.now(), 1 / 60); } catch (_) {} }
      }
    };
  })();

  /* Cached soft radial glow sprite generator (zero per-frame createRadialGradient inside node loops!) */
  const SpriteCache = new Map();
  function getGlowSprite(rgbStr, size) {
    const key = `${rgbStr}_${size}`;
    if (SpriteCache.has(key)) return SpriteCache.get(key);
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const g = c.getContext('2d');
    const r = size / 2;
    const grad = g.createRadialGradient(r, r, 0, r, r, r);
    grad.addColorStop(0, `rgba(${rgbStr}, 0.92)`);
    grad.addColorStop(0.32, `rgba(${rgbStr}, 0.34)`);
    grad.addColorStop(0.7, `rgba(${rgbStr}, 0.08)`);
    grad.addColorStop(1, `rgba(${rgbStr}, 0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    SpriteCache.set(key, c);
    return c;
  }

  /* ==================== 2. READING PROGRESS & SUBTLE CARD SPOTLIGHT ==================== */
  function initScrollProgress() {
    const bar = document.getElementById('v15ScrollProgress');
    if (!bar) return;
    let ticking = false;
    const update = () => {
      ticking = false;
      const introOn = window.STATE ? window.STATE.introVisible : true;
      if (!introOn) { bar.style.transform = 'scaleX(0)'; return; }
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = clamp(window.scrollY / maxScroll, 0, 1);
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  function initSubtleSpotlights() {
    if (!FINE_PTR || REDUCED) return;
    const selectors = '.scen-card, .how-step, .pillar-item, .uh-kpi-card, .worker-tile, .v15-gt-card';
    document.addEventListener('pointermove', (e) => {
      const card = e.target && e.target.closest ? e.target.closest(selectors) : null;
      if (!card) return;
      if (!card.classList.contains('v15-spot-card')) card.classList.add('v15-spot-card');
      const r = card.getBoundingClientRect();
      card.style.setProperty('--v15-mx', `${(e.clientX - r.left).toFixed(1)}px`);
      card.style.setProperty('--v15-my', `${(e.clientY - r.top).toFixed(1)}px`);
    }, { passive: true });
  }

  /* ==================== 3. HERO — LIVING SOCIAL FIELD (WOW MOMENT #1) ==================== */
  const HeroField = (() => {
    const PALETTE = [
      '37,99,235',   // cobalt
      '59,130,246',  // sky cobalt
      '13,148,136',  // bridge teal
      '79,70,229',   // indigo
      '14,165,233',  // cerulean
      '37,99,235',   // cobalt
    ];
    const COMM_NAMES = [
      { zh: '邻里社群', en: 'Neighborhood' },
      { zh: '职场圈层', en: 'Workplace' },
      { zh: '学术校园', en: 'Campus' },
      { zh: '公共论坛', en: 'Public Forum' },
      { zh: '兴趣同好', en: 'Interest Guild' },
      { zh: '同城网络', en: 'Civic Network' },
    ];

    const st = {
      canvas: null, ctx: null, w: 0, h: 0, dpr: 1,
      inView: true, ready: false,
      nodes: [], edges: [], commHubs: [], bridgeNodes: [], bridgeEdges: [],
      packets: [], cascades: [], ripples: [],
      mouse: { x: -9999, y: -9999, active: false },
      nextPacketAt: 0,
      hasClickedOnce: false,
      cascadeBannerTimer: null,
    };

    function build() {
      const canvas = document.getElementById('introCanvas');
      const stage = document.getElementById('introHeroSec');
      if (!canvas || !stage) return;
      const rect = stage.getBoundingClientRect();
      const W = Math.max(320, Math.floor(rect.width || window.innerWidth));
      const H = Math.max(460, Math.floor(rect.height || 580));
      const mobile = W < 820;
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);

      st.canvas = canvas;
      st.w = W; st.h = H; st.dpr = dpr;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      st.ctx = canvas.getContext('2d');
      st.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const rng = makeRng(202615);
      // 6 balanced, airy communities framed cleanly on the right 55% (desktop) or gentle full width (mobile)
      const centers = mobile ? [
        [0.24, 0.62], [0.54, 0.56], [0.80, 0.60],
        [0.36, 0.80], [0.68, 0.82], [0.84, 0.34],
      ] : [
        [0.54, 0.34], // 0 Neighborhood
        [0.64, 0.66], // 1 Workplace
        [0.73, 0.25], // 2 Campus
        [0.79, 0.52], // 3 Public Forum
        [0.88, 0.31], // 4 Interest Guild
        [0.86, 0.75], // 5 Civic Network
      ];

      const totalN = mobile ? 112 : 200;
      const perComm = Math.floor((totalN - 14) / centers.length);
      const nodes = [];
      const commHubs = [];
      let nid = 0;

      centers.forEach(([fx, fy], cIdx) => {
        const cx = fx * W, cy = fy * H;
        const rx = (mobile ? 0.14 : 0.085 + (cIdx % 2) * 0.015) * W;
        const ry = (mobile ? 0.11 : 0.145 + (cIdx % 3) * 0.014) * H;
        const hub = {
          id: nid++, cIdx, isHub: true, isBridge: false,
          z: 0.85,
          homeX: cx, homeY: cy, x: cx, y: cy, vx: 0, vy: 0,
          r: 4.1, phase: rng() * Math.PI * 2,
          energy: 0.28, cascadeEnergy: 0, bridgePauseGlow: 0,
          neighbors: [], adjEdges: [],
        };
        nodes.push(hub);
        commHubs.push(hub);

        for (let k = 1; k < perComm; k++) {
          const ang = rng() * Math.PI * 2;
          const dist = Math.pow(rng(), 0.72);
          const z = (rng() * 2 - 1); // -1 back to +1 front
          const tx = clamp(cx + Math.cos(ang) * dist * rx * 1.38, 16, W - 16);
          const ty = clamp(cy + Math.sin(ang) * dist * ry * 1.30, 18, H - 24);
          nodes.push({
            id: nid++, cIdx, isHub: false, isBridge: false,
            z,
            homeX: tx, homeY: ty, x: tx, y: ty, vx: 0, vy: 0,
            r: 1.5 + (z + 1) * 1.05, // 1.5px .. 3.6px by depth
            phase: rng() * Math.PI * 2,
            energy: 0.16 + rng() * 0.14, cascadeEnergy: 0, bridgePauseGlow: 0,
            neighbors: [], adjEdges: [],
          });
        }
      });

      // Soft ambient foreground/background floaters bridging gently into left margin
      while (nodes.length < totalN) {
        const tx = (0.14 + rng() * 0.82) * W;
        const ty = (0.12 + rng() * 0.78) * H;
        let bestC = 0, bestD = 1e9;
        centers.forEach(([fx, fy], idx) => {
          const d = Math.hypot(fx * W - tx, fy * H - ty);
          if (d < bestD) { bestD = d; bestC = idx; }
        });
        const z = rng() * 2 - 1;
        nodes.push({
          id: nid++, cIdx: bestC, isHub: false, isBridge: false, z,
          homeX: tx, homeY: ty, x: tx, y: ty, vx: 0, vy: 0,
          r: 1.4 + (z + 1) * 0.8, phase: rng() * Math.PI * 2,
          energy: 0.12, cascadeEnergy: 0, bridgePauseGlow: 0,
          neighbors: [], adjEdges: [],
        });
      }

      const edges = [], seen = new Set();
      const addEdge = (a, b, kind) => {
        if (a.id === b.id) return null;
        const k = a.id < b.id ? `${a.id}_${b.id}` : `${b.id}_${a.id}`;
        if (seen.has(k)) return null;
        seen.add(k);
        const mx = (a.homeX + b.homeX) * 0.5;
        const my = (a.homeY + b.homeY) * 0.5;
        const dx = b.homeX - a.homeX, dy = b.homeY - a.homeY;
        const len = Math.hypot(dx, dy) || 1;
        const bend = (kind === 'bridge' ? 0.16 : 0.08) * len * ((a.id + b.id) % 2 === 0 ? 1 : -1);
        const e = { a, b, kind, bend, glow: 0, activeUntil: 0 };
        edges.push(e);
        a.neighbors.push(b); b.neighbors.push(a);
        a.adjEdges.push(e); b.adjEdges.push(e);
        return e;
      };

      nodes.forEach((m) => {
        const hub = commHubs[m.cIdx];
        if (hub && m !== hub && Math.hypot(m.homeX - hub.homeX, m.homeY - hub.homeY) < W * 0.12) {
          addEdge(hub, m, 'spoke');
        }
        const same = nodes
          .filter(o => o !== m && o.cIdx === m.cIdx)
          .map(o => ({ o, d: Math.hypot(o.homeX - m.homeX, o.homeY - m.homeY) }))
          .sort((p, q) => p.d - q.d);
        for (let k = 0; k < Math.min(2, same.length); k++) {
          if (same[k].d < W * 0.098) addEdge(m, same[k].o, 'intra');
        }
      });

      // Explicit crisp cross-community bridge nodes & edges (guarantee every community connects cleanly!)
      const bridgePairs = [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 4], [3, 5], [1, 5], [4, 5]];
      const bridgeEdges = [];
      bridgePairs.forEach(([ca, cb]) => {
        const listA = nodes.filter(n => n.cIdx === ca && !n.isHub);
        const listB = nodes.filter(n => n.cIdx === cb && !n.isHub);
        let bestPair = null, bestD = 1e9;
        for (let i = 0; i < listA.length; i++) {
          for (let j = 0; j < listB.length; j++) {
            const d = Math.hypot(listA[i].homeX - listB[j].homeX, listA[i].homeY - listB[j].homeY);
            if (d < bestD) { bestD = d; bestPair = [listA[i], listB[j]]; }
          }
        }
        if (bestPair) {
          bestPair[0].isBridge = true;
          bestPair[1].isBridge = true;
          bestPair[0].r = Math.max(bestPair[0].r, 3.6);
          bestPair[1].r = Math.max(bestPair[1].r, 3.6);
          const be = addEdge(bestPair[0], bestPair[1], 'bridge');
          if (be) bridgeEdges.push(be);
        }
      });

      st.nodes = nodes;
      st.edges = edges;
      st.commHubs = commHubs;
      st.bridgeEdges = bridgeEdges;
      st.bridgeNodes = nodes.filter(n => n.isBridge);
      st.packets = [];
      st.cascades = [];
      st.ripples = [];
      st.ready = true;

      // Seed 4 calm pearl/cobalt curved signal packets right away (max 6 total)
      const now = performance.now();
      for (let i = 0; i < 4; i++) spawnAmbientPacket(now - i * 320);
    }

    function spawnAmbientPacket(now) {
      if (!st.edges.length || st.packets.length >= 6) return;
      const useBridge = Math.random() < 0.34 && st.bridgeEdges.length > 0;
      const pool = useBridge ? st.bridgeEdges : st.edges;
      const edge = pool[Math.floor(Math.random() * pool.length)];
      if (!edge) return;
      const rev = Math.random() < 0.5;
      const from = rev ? edge.b : edge.a;
      const to = rev ? edge.a : edge.b;
      const len = Math.hypot(to.x - from.x, to.y - from.y) || 80;
      const speed = 85 + Math.random() * 50; // 85-135 px/s
      const dur = clamp((len / speed) * 1000, 620, 1850);
      st.packets.push({
        from, to, edge, isBridge: edge.kind === 'bridge',
        start: now, dur, isCascade: false,
      });
    }

    /* WOW MOMENT #1: Click blank canvas -> 1.6s real-edge propagation with 120ms bridge pause */
    function triggerClickPropagation(px, py) {
      if (!st.ready || !st.nodes.length) return;
      const now = performance.now();

      // Dismiss first-visit hint gracefully
      if (!st.hasClickedOnce) {
        st.hasClickedOnce = true;
        const hint = document.getElementById('v15HeroHint');
        if (hint) hint.classList.add('is-dismissed');
      }

      // Find nearest node to click
      let seed = st.nodes[0], bestD = 1e9;
      for (let i = 0; i < st.nodes.length; i++) {
        const d = Math.hypot(st.nodes[i].x - px, st.nodes[i].y - py);
        if (d < bestD) { bestD = d; seed = st.nodes[i]; }
      }
      st.ripples.push({ x: seed.x, y: seed.y, start: now, dur: 950, rgb: '37,99,235', maxR: 92 });
      if (st.ripples.length > 5) st.ripples.shift();

      // BFS within seed's community (up to 14 nodes, depth <= 3) -> then pick a bridge edge -> PAUSE 120ms -> cascade distant community!
      const localComm = seed.cIdx;
      const visited = new Set([seed.id]);
      const queue = [{ node: seed, hop: 0 }];
      const localHops = [];
      let chosenBridgeEdge = null;
      let bridgeFrom = null;
      let bridgeTo = null;

      while (queue.length && localHops.length < 18) {
        const { node, hop } = queue.shift();
        if (hop >= 3) continue;
        for (const e of node.adjEdges) {
          const nb = e.a === node ? e.b : e.a;
          if (e.kind === 'bridge' && nb.cIdx !== localComm) {
            if (!chosenBridgeEdge) {
              chosenBridgeEdge = e;
              bridgeFrom = node;
              bridgeTo = nb;
            }
            continue;
          }
          if (nb.cIdx === localComm && !visited.has(nb.id)) {
            visited.add(nb.id);
            localHops.push({ from: node, to: nb, edge: e, hop: hop + 1 });
            queue.push({ node: nb, hop: hop + 1 });
          }
        }
      }

      // Fallback bridge if local BFS didn't hit one directly
      if (!chosenBridgeEdge) {
        const be = st.bridgeEdges.find(e => e.a.cIdx === localComm || e.b.cIdx === localComm) || st.bridgeEdges[0];
        if (be) {
          chosenBridgeEdge = be;
          bridgeFrom = be.a.cIdx === localComm ? be.a : be.b;
          bridgeTo = bridgeFrom === be.a ? be.b : be.a;
        }
      }

      // Schedule Stage 1: local community spread (0ms -> 520ms)
      seed.cascadeEnergy = 1.0;
      localHops.forEach((h, idx) => {
        const tStart = now + (h.hop - 1) * 145 + (idx % 4) * 26;
        st.cascades.push({
          from: h.from, to: h.to, edge: h.edge,
          start: tStart, dur: 250, rgb: '37,99,235', isBridgeCross: false,
        });
      });

      // Stage 2: Bridge node arrival + dramatic 120ms PAUSE + cross-community bridge leap (560ms -> 1080ms)
      let remoteComm = (localComm + 1) % COMM_NAMES.length;
      let remoteReached = 0;
      if (chosenBridgeEdge && bridgeFrom && bridgeTo) {
        remoteComm = bridgeTo.cIdx;
        const arriveBridgeAt = now + 460;
        const pauseMs = 120; // Explicit 120ms bridge-node pause!
        const crossStart = arriveBridgeAt + pauseMs;

        // Bridge node sonar pause ring
        st.ripples.push({ x: bridgeFrom.x, y: bridgeFrom.y, start: arriveBridgeAt, dur: 620, rgb: '13,148,136', maxR: 54 });
        st.cascades.push({
          from: bridgeFrom, to: bridgeTo, edge: chosenBridgeEdge,
          start: crossStart, dur: 380, rgb: '13,148,136', isBridgeCross: true,
          pauseNode: bridgeFrom, pauseAt: arriveBridgeAt, pauseEnd: crossStart,
        });

        // Stage 3: Distant community sequential cascade (960ms -> 1600ms)
        const rVis = new Set([bridgeTo.id]);
        const rQ = [{ node: bridgeTo, hop: 0 }];
        const rHops = [];
        while (rQ.length && rHops.length < 14) {
          const { node, hop } = rQ.shift();
          if (hop >= 2) continue;
          for (const e of node.adjEdges) {
            const nb = e.a === node ? e.b : e.a;
            if (nb.cIdx === remoteComm && !rVis.has(nb.id)) {
              rVis.add(nb.id);
              rHops.push({ from: node, to: nb, edge: e, hop: hop + 1 });
              rQ.push({ node: nb, hop: hop + 1 });
            }
          }
        }
        remoteReached = rVis.size;
        rHops.forEach((h, idx) => {
          const tStart = crossStart + 360 + (h.hop - 1) * 140 + (idx % 4) * 28;
          st.cascades.push({
            from: h.from, to: h.to, edge: h.edge,
            start: tStart, dur: 260, rgb: '13,148,136', isBridgeCross: false,
          });
        });
      }

      // Show a crisp, non-blocking live propagation readout pill for 2.4s (exact deduplicated reach count!)
      const pill = document.getElementById('v15HeroCascadePill');
      if (pill) {
        const c1 = COMM_NAMES[localComm] || COMM_NAMES[0];
        const c2 = COMM_NAMES[remoteComm] || COMM_NAMES[1];
        const reached = visited.size + remoteReached;
        pill.innerHTML = `<span class="v15-pg-dot" style="background:#0D9488;"></span>` + (isZh()
          ? `信号跨圈传播：${c1.zh} → 桥接节点停顿 120ms → ${c2.zh}（触达 ${reached} 人）`
          : `Signal cascade: ${c1.en} → 120ms bridge relay → ${c2.en} (${reached} reached)`);
        pill.classList.add('is-visible');
        if (st.cascadeBannerTimer) clearTimeout(st.cascadeBannerTimer);
        st.cascadeBannerTimer = setTimeout(() => pill.classList.remove('is-visible'), 2500);
      }
      if (REDUCED) {
        st.cascades.forEach(c => { c.to.cascadeEnergy = 0.85; c.edge.glow = 0.7; });
        st.cascades = [];
        Scheduler.renderOnce('hero');
      } else {
        Scheduler.setActive('hero', true);
      }
    }

    function drawBezierPt(a, b, bend, u) {
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5;
      const dx = b.x - a.x, dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const cpx = mx + (-dy / len) * bend;
      const cpy = my + (dx / len) * bend;
      const mu = 1 - u;
      return [
        mu * mu * a.x + 2 * mu * u * cpx + u * u * b.x,
        mu * mu * a.y + 2 * mu * u * cpy + u * u * b.y,
        cpx, cpy,
      ];
    }

    function drawFrame(now, dt) {
      if (!st.ready || !st.ctx) return;
      if (window.STATE && !window.STATE.introVisible) return;
      const ctx = st.ctx, W = st.w, H = st.h;
      const tSec = now * 0.001;
      const mobile = W < 820;

      ctx.clearRect(0, 0, W, H);
      const narrow = W < 640;
      const leftAttn = (x, y) => {
        if (narrow) return 0.14 + 0.86 * smoothstep(0.28, 0.54, (y || 0) / H);
        if (mobile) return 0.86;
        return 0.06 + 0.94 * smoothstep(0.18, 0.52, x / W);
      };

      // Keep max 6 gentle ambient signal packets flowing
      if (!REDUCED && now >= st.nextPacketAt) {
        if (st.packets.length < 6) spawnAmbientPacket(now);
        st.nextPacketAt = now + 520 + Math.random() * 440;
      }

      // 1. Update node positions (18s gentle breathing drift + 160px magnetic bend max 12px spring)
      const mx = st.mouse.x, my = st.mouse.y;
      const springK = 260, springD = 28;
      for (let i = 0; i < st.nodes.length; i++) {
        const p = st.nodes[i];
        p.energy = Math.max(0.18, p.energy - dt * 0.42);
        p.cascadeEnergy = Math.max(0, p.cascadeEnergy - dt * 0.72);
        p.bridgePauseGlow = Math.max(0, p.bridgePauseGlow - dt * 2.2);

        if (!REDUCED) {
          const depthScale = 0.65 + (p.z + 1) * 0.25;
          const driftX = Math.sin((tSec * 2 * Math.PI) / 18 + p.phase) * 3.4 * depthScale;
          const driftY = Math.cos((tSec * 2 * Math.PI) / 20 + p.phase * 1.2) * 3.0 * depthScale;
          let targetX = p.homeX + driftX;
          let targetY = p.homeY + driftY;
          let hoverW = 0;
          if (st.mouse.active) {
            const dx = mx - p.homeX, dy = my - p.homeY;
            const d = Math.hypot(dx, dy) || 1;
            if (d < 160) {
              hoverW = Math.exp(-(d * d) / (2 * 74 * 74));
              const pull = Math.min(12, 12 * hoverW * (p.isHub ? 0.5 : 1.0));
              targetX += (dx / d) * pull;
              targetY += (dy / d) * pull;
            }
          }
          p.hoverW = hoverW;
          // Damped spring integration
          const ax = springK * (targetX - p.x) - springD * p.vx;
          const ay = springK * (targetY - p.y) - springD * p.vy;
          p.vx += ax * dt; p.vy += ay * dt;
          p.x += p.vx * dt; p.y += p.vy * dt;
        }
      }

      // 2. Soft pale sapphire/indigo community auroras (cached sprites, zero gradient churn)
      for (let i = 0; i < st.commHubs.length; i++) {
        const hub = st.commHubs[i];
        const attn = leftAttn(hub.x, hub.y);
        if (attn < 0.08) continue;
        const breathe = 1 + 0.05 * Math.sin((tSec * 2 * Math.PI) / (16 + i * 1.3) + hub.phase);
        const sz = (mobile ? 150 : 230) * breathe;
        const sp = getGlowSprite(PALETTE[i % PALETTE.length], 128);
        ctx.globalAlpha = (0.14 + hub.cascadeEnergy * 0.14) * attn;
        ctx.drawImage(sp, hub.x - sz / 2, hub.y - sz / 2, sz, sz);
      }
      ctx.globalAlpha = 1;

      // 3. Delicate curved edges (alpha 6–16% at rest, illuminated on cascade/hover)
      for (let i = 0; i < st.edges.length; i++) {
        const e = st.edges[i];
        e.glow = Math.max(0, e.glow - dt * 1.25);
        const attn = leftAttn((e.a.x + e.b.x) * 0.5, (e.a.y + e.b.y) * 0.5);
        if (attn < 0.05) continue;
        const hw = Math.max(e.a.hoverW || 0, e.b.hoverW || 0);
        const ce = Math.max(e.glow, Math.max(e.a.cascadeEnergy, e.b.cascadeEnergy) * 0.5);
        const isBridge = e.kind === 'bridge';
        const baseA = (isBridge ? 0.15 : 0.11) * attn;
        const alpha = clamp(baseA + hw * 0.24 + ce * 0.56, 0, 0.85);
        const [, , cpx, cpy] = drawBezierPt(e.a, e.b, e.bend, 0.5);

        ctx.beginPath();
        ctx.moveTo(e.a.x, e.a.y);
        ctx.quadraticCurveTo(cpx, cpy, e.b.x, e.b.y);
        ctx.strokeStyle = ce > 0.18
          ? `rgba(${isBridge ? '13,148,136' : '37,99,235'},${alpha.toFixed(3)})`
          : `rgba(${isBridge ? '13,148,136' : '71,85,105'},${alpha.toFixed(3)})`;
        ctx.lineWidth = ce > 0.2 ? (isBridge ? 1.8 : 1.35) : (hw > 0.2 ? 1.1 : 0.78);
        ctx.stroke();
      }

      // 4. Expanding click & bridge-pause ripples
      st.ripples = st.ripples.filter(rp => (now - rp.start) < rp.dur);
      for (let i = 0; i < st.ripples.length; i++) {
        const rp = st.ripples[i];
        const u = (now - rp.start) / rp.dur;
        if (u < 0) continue;
        const rad = rp.maxR * easeOutCubic(u);
        const op = 0.36 * (1 - u) * (1 - u);
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rad, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rp.rgb},${op.toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // 5. Ambient pearl-white/cobalt curved signal packets (max 6)
      const nextPkts = [];
      for (let i = 0; i < st.packets.length; i++) {
        const pl = st.packets[i];
        const u = (now - pl.start) / pl.dur;
        if (u < 0) { nextPkts.push(pl); continue; }
        if (u >= 1) {
          pl.to.energy = Math.min(1, pl.to.energy + 0.55);
          continue;
        }
        const [px, py] = drawBezierPt(pl.from, pl.to, pl.edge.bend, u);
        const attn = leftAttn(px, py);
        if (attn > 0.08) {
          const rgb = pl.isBridge ? '13,148,136' : '37,99,235';
          const [tx, ty] = drawBezierPt(pl.from, pl.to, pl.edge.bend, Math.max(0, u - 0.16));
          ctx.beginPath();
          ctx.moveTo(tx, ty); ctx.lineTo(px, py);
          ctx.strokeStyle = `rgba(${rgb},${(0.45 * attn).toFixed(3)})`;
          ctx.lineWidth = 1.8;
          ctx.lineCap = 'round';
          ctx.stroke();

          const halo = getGlowSprite(rgb, 32);
          ctx.globalAlpha = 0.55 * attn;
          ctx.drawImage(halo, px - 10, py - 10, 20, 20);
          ctx.globalAlpha = 1;

          ctx.beginPath();
          ctx.arc(px, py, 2.3, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.strokeStyle = `rgba(${rgb},${(0.92 * attn).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
        nextPkts.push(pl);
      }
      st.packets = nextPkts;

      // 6. Click-to-Propagate real-edge cascades (with visible 120ms bridge-node hold!)
      const nextCas = [];
      for (let i = 0; i < st.cascades.length; i++) {
        const c = st.cascades[i];
        // Handle 120ms dramatic bridge-node charge-up pause!
        if (c.pauseNode && now >= c.pauseAt && now < c.pauseEnd) {
          c.pauseNode.bridgePauseGlow = 1.0;
          c.pauseNode.cascadeEnergy = 1.0;
          nextCas.push(c);
          continue;
        }
        const u = (now - c.start) / c.dur;
        if (u < 0) { nextCas.push(c); continue; }
        if (u >= 1) {
          c.to.cascadeEnergy = 1.0;
          c.edge.glow = 0.85;
          continue;
        }
        c.edge.glow = Math.max(c.edge.glow, 0.72);
        const [px, py] = drawBezierPt(c.from, c.to, c.edge.bend, easeOutCubic(u));
        const [tx, ty] = drawBezierPt(c.from, c.to, c.edge.bend, Math.max(0, easeOutCubic(u) - 0.25));
        ctx.beginPath();
        ctx.moveTo(tx, ty); ctx.lineTo(px, py);
        ctx.strokeStyle = `rgba(${c.rgb},0.85)`;
        ctx.lineWidth = c.isBridgeCross ? 2.6 : 2.0;
        ctx.lineCap = 'round';
        ctx.stroke();

        const halo = getGlowSprite(c.rgb, 32);
        ctx.globalAlpha = 0.82;
        ctx.drawImage(halo, px - 12, py - 12, 24, 24);
        ctx.globalAlpha = 1;

        ctx.beginPath();
        ctx.arc(px, py, c.isBridgeCross ? 3.2 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = `rgba(${c.rgb},1)`;
        ctx.lineWidth = 1.3;
        ctx.stroke();
        nextCas.push(c);
      }
      st.cascades = nextCas;

      // 7. Depth-sorted luminous nodes (r = 1.5–4.1px)
      for (let i = 0; i < st.nodes.length; i++) {
        const p = st.nodes[i];
        const attn = leftAttn(p.x, p.y);
        if (attn < 0.05) continue;
        const hw = p.hoverW || 0;
        const ce = p.cascadeEnergy || 0;
        const depthA = 0.45 + (p.z + 1) * 0.26;
        const rgb = p.isBridge ? '13,148,136' : PALETTE[p.cIdx % PALETTE.length];
        const rad = p.r + hw * 1.4 + ce * 1.9 + p.bridgePauseGlow * 2.2;

        if (p.isHub || p.isBridge || ce > 0.25 || hw > 0.3) {
          const sp = getGlowSprite(rgb, 32);
          const gSz = rad * 4.6;
          ctx.globalAlpha = clamp((0.18 + ce * 0.55 + p.bridgePauseGlow * 0.4 + hw * 0.22) * attn, 0, 0.9);
          ctx.drawImage(sp, p.x - gSz / 2, p.y - gSz / 2, gSz, gSz);
          ctx.globalAlpha = 1;
        }

        // Extra crisp teal double-ring when a bridge node holds for 120ms!
        if (p.bridgePauseGlow > 0.05) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad + 4.5, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(13,148,136,${(p.bridgePauseGlow * 0.9).toFixed(3)})`;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        const alpha = clamp((depthA * 0.72 + ce * 0.45 + hw * 0.25) * attn, 0.14, 0.98);
        ctx.fillStyle = p.isHub || ce > 0.6
          ? '#FFFFFF'
          : `rgba(${rgb},${alpha.toFixed(3)})`;
        ctx.fill();
        if (p.isHub || p.isBridge || ce > 0.6) {
          ctx.strokeStyle = `rgba(${rgb},${clamp(alpha + 0.15, 0.5, 1).toFixed(3)})`;
          ctx.lineWidth = p.isBridge ? 1.65 : 1.35;
          ctx.stroke();
        }
      }
    }

    function init() {
      if (window.__V22_PIXEL_HERO_ACTIVE__) return;
      const stage = document.getElementById('introHeroSec');
      const canvas = document.getElementById('introCanvas');
      if (!stage || !canvas) return;

      // Cleanly supersede v14 Hero RAF loop so there is strictly ONE scheduler!
      if (typeof window.stopIntroCanvasLoop === 'function') window.stopIntroCanvasLoop();
      window.buildDenseSocietyCanvas = build;
      window.drawSocietyFrame = () => Scheduler.renderOnce('hero');
      window.startIntroCanvasLoop = () => {
        if (!st.ready) build();
        if (REDUCED) Scheduler.renderOnce('hero');
        else Scheduler.setActive('hero', !!(st.inView && (!window.STATE || window.STATE.introVisible)));
      };
      window.stopIntroCanvasLoop = () => Scheduler.setActive('hero', false);

      // Clone canvas to strip old v14 click/pointermove listeners cleanly
      const freshCanvas = canvas.cloneNode(true);
      canvas.parentNode.replaceChild(freshCanvas, canvas);

      Scheduler.register('hero', drawFrame);
      build();
      if (REDUCED) Scheduler.renderOnce('hero');
      else Scheduler.setActive('hero', !window.STATE || window.STATE.introVisible);

      if ('ResizeObserver' in window) {
        new ResizeObserver(() => {
          if (!window.STATE || window.STATE.introVisible) {
            build();
            Scheduler.renderOnce('hero');
          }
        }).observe(stage);
      }
      if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
          st.inView = entries[0]?.isIntersecting ?? true;
          if (REDUCED) return;
          Scheduler.setActive('hero', st.inView && (!window.STATE || window.STATE.introVisible));
        }, { threshold: 0.04 }).observe(stage);
      }

      freshCanvas.addEventListener('pointermove', (e) => {
        const r = freshCanvas.getBoundingClientRect();
        st.mouse.x = e.clientX - r.left;
        st.mouse.y = e.clientY - r.top;
        st.mouse.active = true;
      });
      freshCanvas.addEventListener('pointerleave', () => {
        st.mouse.active = false;
        st.mouse.x = -9999; st.mouse.y = -9999;
      });
      freshCanvas.addEventListener('click', (e) => {
        const r = freshCanvas.getBoundingClientRect();
        triggerClickPropagation(e.clientX - r.left, e.clientY - r.top);
      });
    }

    return { init, triggerClickPropagation };
  })();

  /* ==================== 4. 3-TAB LIVE INTERACTIVE PLAYGROUND (WOW MOMENT #2) ==================== */
  const Playground = (() => {
    const ALGEBRA_PRESETS = [
      {
        id: 'B1', code: 'B1',
        zh: '前景理论 (损失厌恶)', en: 'Prospect Theory',
        kernels: ['K1', 'K7'], gt: 'GT-6',
        lawZh: '同等损失带来的痛苦约为收益的 2.25×，在价格暴跌时触发非对称抛售。',
        lawEn: 'Losses hurt ~2.25× more than equal gains, triggering asymmetric panic selling.',
        studioScenario: 'scen_a_stock_circuit_breaker',
      },
      {
        id: 'B3', code: 'B3',
        zh: '有限信任 (回音室)', en: 'Bounded Confidence',
        kernels: ['K8', 'K11'], gt: 'GT-7',
        lawZh: '当观点差超过容忍阈值 ε，个体拒绝同化并主动断边，自发分裂为双极回音室。',
        lawEn: 'When opinion gap exceeds tolerance ε, agents ignore peers & rewire into polarized echo chambers.',
        studioScenario: 'L_S4_hot_controversy_polarization',
      },
      {
        id: 'B5', code: 'B5',
        zh: '阈值从众 (信息瀑布)', en: 'Threshold Herding',
        kernels: ['K8', 'K4'], gt: 'GT-6',
        lawZh: '邻居采纳比例越过个人阈值即触发级联扩散，解释爆款种草与谣言雪崩。',
        lawEn: 'Adoption triggers once peer share crosses personal threshold, driving viral cascades.',
        studioScenario: 'L_S3_food_safety_rumor_debunk',
      },
      {
        id: 'B7', code: 'B7',
        zh: '不公平厌恶 (底线拒绝)', en: 'Inequity Aversion',
        kernels: ['K1', 'K10'], gt: 'GT-1',
        lawZh: '最后通牒博弈中低于 30% 的不公平分配被高频拒绝，纯理性零和模型无法解释。',
        lawEn: 'In Ultimatum Games, offers below ~30% are routinely rejected despite positive payoff.',
        studioScenario: 'G_S02',
      },
      {
        id: 'B8', code: 'B8',
        zh: '谢林同质偏好 (隔离)', en: 'Schelling Homophily',
        kernels: ['K11', 'K8'], gt: 'GT-2',
        lawZh: '即便个体只需 40% 相似邻居，微弱偏好经多轮搬迁仍会涌现 >85% 宏观隔离。',
        lawEn: 'Even mild 40% homophily cascades via rewiring into >85% macro-level segregation.',
        studioScenario: 'L_S4_hot_controversy_polarization',
      },
      {
        id: 'B10', code: 'B10',
        zh: '有条件合作 (公共品)', en: 'Conditional Coop',
        kernels: ['K1', 'K5'], gt: 'GT-3',
        lawZh: '无惩罚时搭便车导致合作率持续滑坡；引入温和同伴惩罚后合作稳定回升。',
        lawEn: 'Without sanctioning, free-riding erodes cooperation; peer punishment restores high public goods.',
        studioScenario: 'I_SC03',
      },
      {
        id: 'B6', code: 'B6',
        zh: '反拥挤策略 (酒吧博弈)', en: 'El Farol Anti-Crowd',
        kernels: ['K2', 'K3'], gt: 'GT-4',
        lawZh: '预测拥挤则回避、预测冷清则前往，群体人数围绕容量阈值自发持续振荡。',
        lawEn: 'Agents avoid predicted crowds & flock to quiet spots, oscillating around bar capacity.',
        studioScenario: 'G_S03',
      },
      {
        id: 'B12', code: 'B12',
        zh: '恐慌挤兑 (自我实现)', en: 'Panic Bank Run',
        kernels: ['K1', 'K2'], gt: 'GT-8',
        lawZh: '队列可见度引发“别人会取光”的二阶预期，流动性兜底可瞬间切断挤兑链条。',
        lawEn: 'Visible queues spark self-fulfilling withdrawal panics; liquidity backstops break the cascade.',
        studioScenario: 'scen_a_bank_run_backstop',
      },
    ];

    const KERNELS = [
      { id: 'K1', zh: 'K1 收益/公共品', en: 'K1 Payoff/PGG', shortZh: 'K1 收益', shortEn: 'K1 Payoff' },
      { id: 'K2', zh: 'K2 容量/拥挤', en: 'K2 Capacity', shortZh: 'K2 容量', shortEn: 'K2 Cap' },
      { id: 'K3', zh: 'K3 观测遥测', en: 'K3 Telemetry', shortZh: 'K3 遥测', shortEn: 'K3 Telem' },
      { id: 'K4', zh: 'K4 信息暴露', en: 'K4 Exposure', shortZh: 'K4 暴露', shortEn: 'K4 Expos' },
      { id: 'K5', zh: 'K5 声誉惩罚', en: 'K5 Sanction', shortZh: 'K5 惩罚', shortEn: 'K5 Sanct' },
      { id: 'K7', zh: 'K7 价格/市场', en: 'K7 Market', shortZh: 'K7 市场', shortEn: 'K7 Mkt' },
      { id: 'K8', zh: 'K8 观点/拓扑', en: 'K8 Opinion', shortZh: 'K8 观点', shortEn: 'K8 Opin' },
      { id: 'K10', zh: 'K10 博弈协议', en: 'K10 Protocol', shortZh: 'K10 协议', shortEn: 'K10 Proto' },
      { id: 'K11', zh: 'K11 动态改边', en: 'K11 Rewiring', shortZh: 'K11 改边', shortEn: 'K11 Rewire' },
    ];

    const st = {
      tab: 'rumor', // 'rumor' | 'ticket' | 'algebra'
      seed: 42,
      inView: false,
      canvas: null, ctx: null, w: 0, h: 0, dpr: 1,
      // Tab 1: 60-node small-world rumor + debunk ghost trail
      debunkHour: 8,
      prevCurve: null,        // Ghost trail of previous slider setting!
      baselineCurve: null,    // Unintervened baseline curve
      currentCurve: null,     // Current debunk curve
      rumorNodes: [],
      rumorEdges: [],
      rumorPlayT: 0,          // 0..30 animated playback time
      rumorSpeed: 11,         // hours per sec
      rumorSavedCount: 19,
      // Tab 2: 40-particle Concert Ticket Race
      ticketMode: 'priority_score', // 'priority_score' | 'seeded_lottery'
      ticketParticles: [],
      ticketSlots: [],
      ticketElapsed: 0,
      ticketFansWon: 2,
      ticketScalpersWon: 10,
      ticketSpeedFans: 2,
      ticketLotteryFans: 10,
      // Tab 3: Dual-Algebra Crystal
      selectedPreset: 'B3',
      crystalHover: { x: 0, y: 0, active: false },
      crystalTiltX: 0,
      crystalTiltY: 0,
    };

    /* ---- Tab 1 Simulation: Real 60-node Watts-Strogatz Small-World Graph ---- */
    function buildRumorWorld() {
      const rng = makeRng(1000 + st.seed * 73);
      const N = 60;
      const nodes = [];
      for (let i = 0; i < N; i++) {
        // Place in 3 sculptural organic communities filling the upper graph area cleanly
        const c = i % 3;
        const cx = c === 0 ? 0.21 : (c === 1 ? 0.51 : 0.80);
        const cy = c === 0 ? 0.52 : (c === 1 ? 0.42 : 0.55);
        const ang = (i / (N / 3)) * Math.PI * 2 + rng() * 0.62;
        const r = 0.06 + Math.pow(rng(), 0.70) * 0.14;
        nodes.push({
          id: i, c,
          nx: clamp(cx + Math.cos(ang) * r * 1.05, 0.06, 0.94),
          ny: clamp(cy + Math.sin(ang) * r * 1.95, 0.14, 0.90),
          thresh: 0.18 + rng() * 0.34,
          rumorAt: 999,
          debunkAt: 999,
          baseRumorAt: 999,
          neighbors: [],
        });
      }
      const edges = [], seen = new Set();
      const addE = (a, b, isBridge) => {
        if (a === b) return;
        const k = a < b ? `${a}_${b}` : `${b}_${a}`;
        if (seen.has(k)) return;
        seen.add(k);
        edges.push({ a, b, isBridge });
        nodes[a].neighbors.push(b);
        nodes[b].neighbors.push(a);
      };
      // Local small-world ring + shortcuts
      for (let i = 0; i < N; i++) {
        for (let k = 1; k <= 2; k++) {
          const j = (i + k * 3) % N;
          if (rng() < 0.18) {
            const target = Math.floor(rng() * N);
            addE(i, target, nodes[i].c !== nodes[target].c);
          } else {
            addE(i, j, nodes[i].c !== nodes[j].c);
          }
        }
      }
      // Guarantee bridge links between clusters 0-1 and 1-2
      addE(0, 1, true); addE(1, 2, true); addE(6, 7, true); addE(10, 11, true);
      st.rumorNodes = nodes;
      st.rumorEdges = edges;
      recomputeRumorTrajectories(false);
    }

    function runRumorCascade(debunkHour) {
      const N = st.rumorNodes.length;
      const rumorAt = new Array(N).fill(999);
      const debunkAt = new Array(N).fill(999);
      // Seed rumor at node 0 (Cluster 0) and node 3
      rumorAt[0] = 0; rumorAt[3] = 1;
      // Official debunk enters hub nodes in Cluster 1 & 2 at debunkHour
      const debunkSeeds = [1, 7, 11, 2];

      const curve = [];
      for (let t = 0; t <= 30; t++) {
        if (debunkHour <= 30 && t === debunkHour) {
          debunkSeeds.forEach(idx => {
            if (debunkAt[idx] > t) debunkAt[idx] = t;
          });
        }
        const nextRumor = [];
        const nextDebunk = [];
        for (let i = 0; i < N; i++) {
          const nbs = st.rumorNodes[i].neighbors;
          if (!nbs.length) continue;
          if (debunkAt[i] > t && t >= debunkHour) {
            const debNbs = nbs.filter(j => debunkAt[j] <= t).length;
            if (debNbs >= 1 && (debNbs / nbs.length) >= 0.22) nextDebunk.push(i);
          }
          if (rumorAt[i] > t && debunkAt[i] > t) {
            const rumNbs = nbs.filter(j => rumorAt[j] <= t && debunkAt[j] > t).length;
            if (rumNbs >= 1 && (rumNbs / nbs.length) >= st.rumorNodes[i].thresh) nextRumor.push(i);
          }
        }
        nextDebunk.forEach(i => { debunkAt[i] = t + 1; });
        nextRumor.forEach(i => { if (debunkAt[i] > t + 1) rumorAt[i] = t + 1; });
        const infected = rumorAt.filter((rt, i) => rt <= t && debunkAt[i] > t).length;
        // Cumulative ever-misled without debunking protection
        const everMisled = rumorAt.filter(rt => rt <= t).length;
        curve.push({ t, activePct: (infected / N) * 100, everPct: (everMisled / N) * 100, everCount: everMisled });
      }
      return { curve, rumorAt, debunkAt };
    }

    function recomputeRumorTrajectories(saveGhost) {
      if (saveGhost && st.currentCurve) {
        st.prevCurve = st.currentCurve.slice();
      }
      const base = runRumorCascade(99);
      const cur = runRumorCascade(st.debunkHour);
      st.baselineCurve = base.curve;
      st.currentCurve = cur.curve;
      for (let i = 0; i < st.rumorNodes.length; i++) {
        st.rumorNodes[i].baseRumorAt = base.rumorAt[i];
        st.rumorNodes[i].rumorAt = cur.rumorAt[i];
        st.rumorNodes[i].debunkAt = cur.debunkAt[i];
      }
      const baseFinal = base.curve[30].everCount;
      const curFinal = cur.curve[30].everCount;
      st.rumorSavedCount = Math.max(0, baseFinal - curFinal);
      st.rumorPlayT = REDUCED ? 30 : Math.min(st.debunkHour + 1, 4);
      updatePlaygroundReadout();
    }

    /* ---- Tab 2 Simulation: 40-Particle Concert Ticket Race (Same Composition!) ---- */
    function buildTicketRace() {
      const rng = makeRng(2000 + st.seed * 97);
      const N = 40;
      const slots = 12;
      const particles = [];
      for (let i = 0; i < N; i++) {
        const isScalper = i < 10; // 10 automated scalpers vs 30 ordinary fans
        const row = i % 10;
        const col = Math.floor(i / 10);
        particles.push({
          id: i, isScalper,
          startX: 0.08 + col * 0.052 + (rng() - 0.5) * 0.015,
          startY: 0.16 + (row / 9) * 0.72,
          // Speed score: scalpers have 2.3x faster bot click latency
          speedScore: isScalper ? (0.82 + rng() * 0.18) : (0.28 + rng() * 0.58),
          lotteryRoll: rng(),
          wonSlot: -1,
          x: 0.1, y: 0.5,
        });
      }
      st.ticketParticles = particles;
      assignTicketWinners();
    }

    function assignTicketWinners() {
      const slots = 12;
      st.ticketParticles.forEach(p => { p.wonSlot = -1; });
      const speedRank = st.ticketParticles.slice().sort((a, b) => b.speedScore - a.speedScore);
      const lotteryRank = st.ticketParticles.slice().sort((a, b) => b.lotteryRoll - a.lotteryRoll);
      st.ticketSpeedFans = speedRank.slice(0, slots).filter(p => !p.isScalper).length;
      st.ticketLotteryFans = lotteryRank.slice(0, slots).filter(p => !p.isScalper).length;

      const ranked = st.ticketMode === 'priority_score' ? speedRank : lotteryRank;
      let fans = 0, scalpers = 0;
      ranked.slice(0, slots).forEach((p, idx) => {
        p.wonSlot = idx;
        if (p.isScalper) scalpers++;
        else fans++;
      });
      st.ticketFansWon = fans;
      st.ticketScalpersWon = scalpers;
      st.ticketElapsed = REDUCED ? 2.8 : 0;
      updatePlaygroundReadout();
    }

    /* ---- Render UI Controls & Bilingual Copy for Active Tab ---- */
    function renderPlaygroundShell() {
      const host = document.getElementById('v15Playground');
      if (!host) return;
      const zh = isZh();

      const tabsHtml = [
        { id: 'rumor', num: '01', zh: '谣言辟谣反事实', en: 'Rumor Counterfactual' },
        { id: 'ticket', num: '02', zh: '演唱会抢票规则', en: 'Ticket Queue vs Lottery' },
        { id: 'algebra', num: '03', zh: '行为×制度晶体', en: 'Dual-Algebra Crystal' },
      ].map(tb => `
        <button type="button" class="v15-pg-tab ${st.tab === tb.id ? 'active' : ''}" role="tab" aria-selected="${st.tab === tb.id}" data-pg-tab="${tb.id}">
          <span class="v15-pg-tab-num">${tb.num}</span>
          <span>${zh ? tb.zh : tb.en}</span>
        </button>
      `).join('');

      let title = '', desc = '', ctrlHtml = '', legendHtml = '';
      if (st.tab === 'rumor') {
        title = zh ? '如果官方辟谣早发几个小时呢？' : 'What If Official Fact-Check Arrived Earlier?';
        desc = zh
          ? '60 节点小世界网络实时推演。左右拖动辟谣时刻滑块，灰色残影保留上一次结果，蓝色轨迹即时展示干预后的真实减损。'
          : 'Live 60-node small-world cascade. Drag the intervention slider—the grey ghost trail remembers the prior trajectory so you see the exact counterfactual delta.';
        ctrlHtml = `
          <div class="v15-pg-ctrl-row">
            <span>${zh ? '官方辟谣发布时刻' : 'Official Debunk Release Time'}</span>
            <span class="v15-pg-val-pill" id="dbHourVal">T = ${st.debunkHour} h</span>
          </div>
          <input type="range" class="prop-range" style="width:100%;" id="dbSlider" min="2" max="24" step="1" value="${st.debunkHour}" aria-label="${zh ? '官方辟谣发布时刻' : 'Debunk timing slider'}"/>
        `;
        legendHtml = `
          <span class="v15-pg-legend-item"><i class="v15-pg-dot" style="background:#EA580C;"></i>${zh ? '受谣言影响' : 'Rumor'}</span>
          <span class="v15-pg-legend-item"><i class="v15-pg-dot" style="background:#2563EB;"></i>${zh ? '辟谣免疫' : 'Debunked'}</span>
          <span class="v15-pg-legend-item"><i class="v15-pg-dot" style="background:#94A3B8;"></i>${zh ? '基线/残影' : 'Ghost'}</span>
        `;
      } else if (st.tab === 'ticket') {
        title = zh ? '同一批人抢 12 张票，只改一条规则' : 'Same 40 Fans & Bots, 12 Tickets — Change One Rule';
        desc = zh
          ? '固定 10 名抢票黄牛与 30 名普通粉丝，一键切换“按手速排队”与“公平摇号”，观察同一批人群中普通人的中签率跃升。'
          : 'Fixed population of 10 automated scalpers and 30 ordinary fans. Switch between speed-queue and seeded lottery to watch fairness flip in place.';
        ctrlHtml = `
          <div class="v15-pg-ctrl-row">
            <span>${zh ? '制度分配内核 (K2/K9)' : 'Allocation Kernel (K2/K9)'}</span>
            <span class="v15-pg-val-pill">${st.ticketMode === 'priority_score' ? 'priority_score' : 'seeded_lottery'}</span>
          </div>
          <div class="v15-pg-seg" role="radiogroup">
            <button type="button" class="v15-pg-seg-btn ${st.ticketMode === 'priority_score' ? 'active' : ''}" data-mode="priority_score">${zh ? '按手速排队' : 'Speed Queue'}</button>
            <button type="button" class="v15-pg-seg-btn ${st.ticketMode === 'seeded_lottery' ? 'active' : ''}" data-mode="seeded_lottery">${zh ? '公平摇号抽签' : 'Seeded Lottery'}</button>
          </div>
        `;
        legendHtml = `
          <span class="v15-pg-legend-item"><i class="v15-pg-dot" style="background:#2563EB;"></i>${zh ? '普通粉丝 (30)' : 'Fans (30)'}</span>
          <span class="v15-pg-legend-item"><i class="v15-pg-dot" style="background:#EA580C;"></i>${zh ? '外挂黄牛 (10)' : 'Scalpers (10)'}</span>
          <span class="v15-pg-legend-item"><i class="v15-pg-dot" style="background:#0D9488;"></i>${zh ? '12 张门票' : '12 Tickets'}</span>
        `;
      } else {
        title = zh ? '行为代数 × 制度内核：可解释社会规律晶体' : 'Behavior × Institution Dual-Algebra Crystal';
        desc = zh
          ? '点击任意心理学/行为学原语 (B1–B13)，即时点亮其在 SocietyIR v1.1 中耦合的制度内核 (K1–K11) 与实证验证规律。'
          : 'Select any behavioral strategy primitive (B1–B13) to illuminate its exact coupled institutional kernels (K1–K11) and verified empirical law.';
        const chipsHtml = ALGEBRA_PRESETS.map(p => `
          <button type="button" class="v15-alg-chip ${st.selectedPreset === p.id ? 'active' : ''}" data-alg-id="${p.id}">
            <strong>${p.code}</strong> ${zh ? p.zh.split(' ')[0] : p.en}
          </button>
        `).join('');
        ctrlHtml = `
          <div class="v15-pg-ctrl-row">
            <span>${zh ? '选择行为学策略原语' : 'Select Behavioral Primitive'}</span>
            <span class="v15-pg-val-pill">SocietyIR v1.1</span>
          </div>
          <div class="v15-alg-chips">${chipsHtml}</div>
        `;
        legendHtml = `
          <span class="v15-pg-legend-item"><i class="v15-pg-dot" style="background:#2563EB;"></i>${zh ? '行为原语 B' : 'Behavior B'}</span>
          <span class="v15-pg-legend-item"><i class="v15-pg-dot" style="background:#0D9488;"></i>${zh ? '制度内核 K' : 'Kernel K'}</span>
        `;
      }

      host.innerHTML = `
        <div class="v15-pg-header">
          <div class="v15-pg-tabs" role="tablist">${tabsHtml}</div>
          <div class="v15-pg-meta">
            <span class="v15-pg-demo-badge">
              <span class="v15-pg-dot" style="background:#2563EB;"></span>
              <span>${zh ? '教学示意 · 本地实时引擎' : 'Interactive Demo · Local Engine'}</span>
            </span>
          </div>
        </div>
        <div class="v15-pg-body">
          <div class="v15-pg-left">
            <div>
              <h3 class="v15-pg-title">${escHtml(title)}</h3>
              <p class="v15-pg-desc">${escHtml(desc)}</p>
            </div>
            <div class="v15-pg-control-box">${ctrlHtml}</div>
            <div class="v15-pg-readout">
              <div class="v15-pg-kpi ${st.tab === 'ticket' && st.ticketMode === 'seeded_lottery' ? 'teal' : ''}" id="v15PgKpi">—</div>
              <div class="v15-pg-summary" id="v15PgSummary">—</div>
            </div>
            <div class="v15-pg-actions">
              <div class="v15-pg-btn-group">
                <button type="button" class="v15-pg-mini-btn" id="v15PgReplay">
                  <svg class="ico ico-sm"><use href="#i-refresh"/></svg>
                  <span>${zh ? '重播' : 'Replay'}</span>
                </button>
                <button type="button" class="v15-pg-mini-btn" id="v15PgSeed">
                  <span>${zh ? `随机种子 #${st.seed}` : `Seed #${st.seed}`}</span>
                </button>
              </div>
              <button type="button" class="v15-pg-studio-btn" id="v15PgOpenStudio">
                <span>${zh ? '在 Studio 中继续实验' : 'Continue in Studio'}</span>
                <svg class="ico ico-sm"><use href="#i-arrow-r"/></svg>
              </button>
            </div>
          </div>
          <div class="v15-pg-stage-wrap">
            <div class="v15-pg-stage-legend">
              <div class="v15-pg-legend-pills">${legendHtml}</div>
              <div class="v15-pg-legend-pills mono" id="v15PgClockPill">T = 0h</div>
            </div>
            <canvas id="v15PgCanvas"></canvas>
          </div>
        </div>
      `;

      // Bind Tab switching
      host.querySelectorAll('[data-pg-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          const next = btn.getAttribute('data-pg-tab');
          if (next === st.tab) return;
          st.tab = next;
          if (next === 'rumor') st.rumorPlayT = REDUCED ? 30 : 0;
          if (next === 'ticket') st.ticketElapsed = REDUCED ? 2.6 : 0;
          renderPlaygroundShell();
        });
      });

      // Bind Tab 1 slider (saves Ghost Trail on each adjustment!)
      const slider = host.querySelector('#dbSlider');
      if (slider) {
        slider.addEventListener('input', (e) => {
          st.debunkHour = Number(e.target.value);
          const lbl = document.getElementById('dbHourVal');
          if (lbl) lbl.textContent = `T = ${st.debunkHour} h`;
          recomputeRumorTrajectories(true);
          if (REDUCED) Scheduler.renderOnce('playground');
          else Scheduler.setActive('playground', st.inView);
        });
      }

      // Bind Tab 2 mode toggle
      host.querySelectorAll('[data-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
          st.ticketMode = btn.getAttribute('data-mode');
          assignTicketWinners();
          renderPlaygroundShell();
          if (!REDUCED) Scheduler.setActive('playground', st.inView);
        });
      });

      // Bind Tab 3 preset chips
      host.querySelectorAll('[data-alg-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          st.selectedPreset = btn.getAttribute('data-alg-id');
          renderPlaygroundShell();
          if (!REDUCED) Scheduler.setActive('playground', st.inView);
        });
      });

      // Bind Replay, Seed, Studio jump
      const repBtn = host.querySelector('#v15PgReplay');
      if (repBtn) repBtn.addEventListener('click', () => {
        if (st.tab === 'rumor') st.rumorPlayT = REDUCED ? 30 : 0;
        if (st.tab === 'ticket') st.ticketElapsed = REDUCED ? 2.8 : 0;
        if (st.tab === 'algebra') { st.crystalTiltX = 0.25; st.crystalTiltY = -0.18; }
        if (REDUCED) Scheduler.renderOnce('playground');
        else Scheduler.setActive('playground', true);
      });
      const seedBtn = host.querySelector('#v15PgSeed');
      if (seedBtn) seedBtn.addEventListener('click', () => {
        st.seed = (st.seed % 99) + 1;
        buildRumorWorld();
        buildTicketRace();
        renderPlaygroundShell();
      });
      const stBtn = host.querySelector('#v15PgOpenStudio');
      if (stBtn) stBtn.addEventListener('click', () => {
        if (typeof window.enterConsole === 'function') window.enterConsole('studio', 'user');
        setTimeout(() => {
          if (typeof window.closeSccWelcomeModal === 'function') window.closeSccWelcomeModal();
          if (window.SSINFRA_V14 && typeof window.SSINFRA_V14.jumpWithPrompt === 'function') {
            if (st.tab === 'rumor') {
              window.SSINFRA_V14.jumpWithPrompt('', 'L_S3_food_safety_rumor_debunk');
            } else if (st.tab === 'ticket') {
              window.SSINFRA_V14.jumpWithPrompt(
                zh ? `演唱会 12 张热门门票在${st.ticketMode === 'seeded_lottery' ? '公平摇号抽签' : '按手速排队'}规则下，普通粉丝与黄牛的中签公平性对比`
                   : `Concert ticket allocation fairness under ${st.ticketMode} with ordinary fans vs scalpers`,
                null
              );
            } else {
              const p = ALGEBRA_PRESETS.find(x => x.id === st.selectedPreset) || ALGEBRA_PRESETS[0];
              window.SSINFRA_V14.jumpWithPrompt('', p.studioScenario);
            }
          }
        }, 120);
      });

      attachCanvas();
      updatePlaygroundReadout();
      Scheduler.renderOnce('playground');
    }

    function updatePlaygroundReadout() {
      const kpi = document.getElementById('v15PgKpi');
      const sum = document.getElementById('v15PgSummary');
      if (!kpi || !sum) return;
      const zh = isZh();

      if (st.tab === 'rumor') {
        const baseFinal = st.baselineCurve ? st.baselineCurve[30].everCount : 48;
        const curFinal = st.currentCurve ? st.currentCurve[30].everCount : 29;
        const diffCount = Math.max(0, baseFinal - curFinal);
        const diffPp = ((diffCount / 60) * 100).toFixed(1);
        kpi.classList.remove('teal');
        kpi.innerHTML = zh
          ? `<span>少影响了</span><span class="v15-pg-kpi-num">${diffCount}</span><span>人</span><span class="v15-pg-lift-badge">−${diffPp} pp</span>`
          : `<span class="v15-pg-kpi-num">${diffCount}</span><span>Fewer Affected</span><span class="v15-pg-lift-badge">−${diffPp} pp</span>`;
        sum.textContent = zh
          ? `未干预基线波及 ${baseFinal}/60 人；第 ${st.debunkHour} 小时辟谣将受谣言误导人数压降至 ${curFinal}/60 人。`
          : `Unintervened baseline reaches ${baseFinal}/60 agents; debunking at T=${st.debunkHour}h limits reach to ${curFinal}/60.`;
      } else if (st.tab === 'ticket') {
        const pct = Math.round((st.ticketFansWon / 12) * 100);
        const gainFans = Math.max(0, st.ticketLotteryFans - st.ticketSpeedFans);
        const gainPp = Math.round((gainFans / 12) * 100);
        kpi.classList.toggle('teal', st.ticketMode === 'seeded_lottery');
        const liftTag = st.ticketMode === 'seeded_lottery' && gainFans > 0
          ? `<span class="v15-pg-lift-badge">${zh ? `较手速 +${gainPp}pp · 多 ${gainFans} 位粉丝` : `+${gainPp}pp vs Speed · +${gainFans} fans`}</span>`
          : '';
        kpi.innerHTML = zh
          ? `<span>普通粉丝中签</span><span class="v15-pg-kpi-num">${st.ticketFansWon} / 12（${pct}%）</span>${liftTag}`
          : `<span>Ordinary Fans:</span><span class="v15-pg-kpi-num">${st.ticketFansWon} / 12 (${pct}%)</span>${liftTag}`;
        sum.textContent = st.ticketMode === 'priority_score'
          ? (zh ? `手速排队下，10 名外挂黄牛抢走 ${st.ticketScalpersWon} 张票；切换“公平摇号”立即在原地重跑对比。` : `Under speed-queue, 10 scalpers grab ${st.ticketScalpersWon} tickets. Switch to Seeded Lottery to re-run in place.`)
          : (zh ? `公平摇号下，同一批人群中普通粉丝中签跃升至 ${st.ticketFansWon}/12，黄牛被压降至 ${st.ticketScalpersWon} 张。` : `Under seeded lottery, the exact same crowd yields ${st.ticketFansWon}/12 tickets to fans and only ${st.ticketScalpersWon} to scalpers.`);
      } else {
        const p = ALGEBRA_PRESETS.find(x => x.id === st.selectedPreset) || ALGEBRA_PRESETS[0];
        kpi.classList.add('teal');
        kpi.innerHTML = `<span class="v15-pg-kpi-num">${escHtml(p.code)} ↔ ${escHtml(p.kernels.join(' + '))}</span><span class="v15-pg-lift-badge">${escHtml(p.gt)}</span>`;
        sum.textContent = zh ? p.lawZh : p.lawEn;
      }
    }

    function resizeCanvas() {
      const c = document.getElementById('v15PgCanvas');
      if (!c) return;
      st.canvas = c;
      const rect = c.getBoundingClientRect();
      const W = Math.max(300, Math.floor(rect.width || 560));
      const H = Math.max(300, Math.floor(rect.height || 358));
      const dpr = Math.min(window.devicePixelRatio || 1, W < 640 ? 1.5 : 2);
      st.w = W; st.h = H; st.dpr = dpr;
      c.width = Math.floor(W * dpr);
      c.height = Math.floor(H * dpr);
      st.ctx = c.getContext('2d');
      st.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function attachCanvas() {
      resizeCanvas();
      const c = st.canvas;
      if (!c || c.dataset.v15Bound === '1') return;
      c.dataset.v15Bound = '1';
      c.addEventListener('pointermove', (e) => {
        if (st.tab !== 'algebra') return;
        const r = c.getBoundingClientRect();
        st.crystalHover.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        st.crystalHover.y = ((e.clientY - r.top) / r.height) * 2 - 1;
        st.crystalHover.active = true;
      });
      c.addEventListener('pointerleave', () => { st.crystalHover.active = false; });
      c.addEventListener('click', () => {
        if (st.tab === 'rumor') {
          st.rumorPlayT = REDUCED ? 30 : 0;
          if (!REDUCED) Scheduler.setActive('playground', true); else Scheduler.renderOnce('playground');
        } else if (st.tab === 'ticket') {
          st.ticketElapsed = REDUCED ? 2.8 : 0;
          if (!REDUCED) Scheduler.setActive('playground', true); else Scheduler.renderOnce('playground');
        } else {
          const idx = ALGEBRA_PRESETS.findIndex(x => x.id === st.selectedPreset);
          st.selectedPreset = ALGEBRA_PRESETS[(idx + 1) % ALGEBRA_PRESETS.length].id;
          renderPlaygroundShell();
        }
      });
    }

    function drawRumorStage(ctx, W, H, dt) {
      if (!REDUCED) {
        st.rumorPlayT = Math.min(30, st.rumorPlayT + dt * st.rumorSpeed);
      } else {
        st.rumorPlayT = 30;
      }
      const curT = st.rumorPlayT;
      const clk = document.getElementById('v15PgClockPill');
      if (clk) clk.textContent = `T = ${curT.toFixed(0)}h / 30h`;

      const graphTop = W < 460 ? 44 : 36, graphH = H * (W < 460 ? 0.52 : 0.56);
      // 1. Small-world edges
      for (let i = 0; i < st.rumorEdges.length; i++) {
        const e = st.rumorEdges[i];
        const a = st.rumorNodes[e.a], b = st.rumorNodes[e.b];
        const ax = a.nx * W, ay = graphTop + a.ny * graphH;
        const bx = b.nx * W, by = graphTop + b.ny * graphH;
        const aMisled = a.rumorAt <= curT;
        const bMisled = b.rumorAt <= curT;
        const aSaved = !aMisled && a.debunkAt <= curT;
        const bSaved = !bMisled && b.debunkAt <= curT;
        ctx.beginPath();
        ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
        ctx.strokeStyle = (aMisled && bMisled)
          ? 'rgba(234,88,12,0.34)'
          : ((aSaved && bSaved) ? 'rgba(37,99,235,0.30)' : (e.isBridge ? 'rgba(13,148,136,0.22)' : 'rgba(100,116,139,0.13)'));
        ctx.lineWidth = (aMisled && bMisled) || (aSaved && bSaved) ? 1.25 : 0.75;
        ctx.stroke();
      }

      // 2. 60 Small-world nodes (Warm Coral = ever misled by rumor; Cobalt = protected/immunized in time; Dashed Grey Halo = saved vs baseline!)
      for (let i = 0; i < st.rumorNodes.length; i++) {
        const n = st.rumorNodes[i];
        const nx = n.nx * W, ny = graphTop + n.ny * graphH;
        const isEverMisled = n.rumorAt <= curT;
        const isProtected = !isEverMisled && n.debunkAt <= curT;
        const isSavedVsBase = !isEverMisled && n.baseRumorAt <= curT;

        if (isSavedVsBase) {
          ctx.beginPath();
          ctx.arc(nx, ny, 7.6, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(37,99,235,0.34)';
          ctx.setLineDash([2.2, 2.2]);
          ctx.lineWidth = 1.1;
          ctx.stroke();
          ctx.setLineDash([]);
        }
        if (isEverMisled || isProtected) {
          const sp = getGlowSprite(isEverMisled ? '234,88,12' : '37,99,235', 32);
          ctx.globalAlpha = isEverMisled ? 0.50 : 0.40;
          ctx.drawImage(sp, nx - 11, ny - 11, 22, 22);
          ctx.globalAlpha = 1;
        }
        ctx.beginPath();
        ctx.arc(nx, ny, isEverMisled ? 4.5 : (isProtected ? 4.2 : 3.2), 0, Math.PI * 2);
        ctx.fillStyle = isEverMisled ? '#EA580C' : (isProtected ? '#2563EB' : '#CBD5E1');
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.15;
        ctx.stroke();
      }

      // 3. Lower 32%: Counterfactual Curve + Grey Ghost Trail (WOW MOMENT #2!)
      const cTop = H * 0.70, cBot = H - 22, cLeft = 40, cRight = W - 18;
      const sx = t => cLeft + (t / 30) * (cRight - cLeft);
      const sy = pct => cBot - (clamp(pct, 0, 100) / 100) * (cBot - cTop);

      // Hairline horizontal guides
      ctx.strokeStyle = 'rgba(71,85,105,0.10)';
      ctx.lineWidth = 1;
      [0, 50, 100].forEach(yv => {
        const yy = sy(yv);
        ctx.beginPath(); ctx.moveTo(cLeft, yy); ctx.lineTo(cRight, yy); ctx.stroke();
        ctx.fillStyle = '#64748B';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${yv}%`, cLeft - 6, yy + 3);
      });

      // Debunk intervention vertical marker + crisp pill
      const dx = sx(st.debunkHour);
      ctx.beginPath();
      ctx.setLineDash([4, 3]);
      ctx.moveTo(dx, cTop - 6); ctx.lineTo(dx, cBot);
      ctx.strokeStyle = 'rgba(37,99,235,0.58)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.setLineDash([]);
      const lblX = clamp(dx, cLeft + 40, cRight - 46);
      ctx.fillStyle = '#EFF6FF';
      ctx.strokeStyle = 'rgba(37,99,235,0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(lblX - 36, cTop - 16, 72, 16, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1D4ED8';
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${isZh() ? '辟谣' : 'Debunk'} ${st.debunkHour}h`, lblX, cTop - 5);

      // Unintervened Baseline Curve (dashed slate)
      if (st.baselineCurve) {
        ctx.beginPath();
        st.baselineCurve.forEach((pt, idx) => {
          const px = sx(pt.t), py = sy(pt.everPct);
          if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = 'rgba(148,163,184,0.72)';
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Previous Slider Setting Ghost Trail (translucent grey silhouette!)
      if (st.prevCurve) {
        ctx.beginPath();
        st.prevCurve.forEach((pt, idx) => {
          const px = sx(pt.t), py = sy(pt.everPct);
          if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = 'rgba(100,116,139,0.34)';
        ctx.lineWidth = 2.8;
        ctx.stroke();
      }

      // Shaded saved-area ribbon + live animated cobalt intervention trajectory
      if (st.currentCurve && st.baselineCurve) {
        const maxIdx = Math.min(30, Math.floor(curT));
        ctx.beginPath();
        for (let i = 0; i <= maxIdx; i++) {
          const px = sx(st.baselineCurve[i].t), py = sy(st.baselineCurve[i].everPct);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        for (let i = maxIdx; i >= 0; i--) {
          ctx.lineTo(sx(st.currentCurve[i].t), sy(st.currentCurve[i].everPct));
        }
        ctx.closePath();
        ctx.fillStyle = 'rgba(37,99,235,0.10)';
        ctx.fill();

        ctx.beginPath();
        for (let i = 0; i <= maxIdx; i++) {
          const px = sx(st.currentCurve[i].t), py = sy(st.currentCurve[i].everPct);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = '#2563EB';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        const head = st.currentCurve[maxIdx];
        ctx.beginPath();
        ctx.arc(sx(head.t), sy(head.everPct), 4.2, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF'; ctx.fill();
        ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 2.1; ctx.stroke();
      }
    }

    function drawTicketStage(ctx, W, H, dt) {
      if (!REDUCED) st.ticketElapsed = Math.min(2.8, st.ticketElapsed + dt);
      else st.ticketElapsed = 2.8;

      const prog = clamp(st.ticketElapsed / 2.1, 0, 1);
      const isLottery = st.ticketMode === 'seeded_lottery';
      const clk = document.getElementById('v15PgClockPill');
      if (clk) clk.textContent = prog < 1
        ? (isLottery ? (isZh() ? '随机抽签中…' : 'Drawing…') : (isZh() ? '抢票冲刺中…' : 'Racing…'))
        : (isZh() ? '12 票已分配' : '12 Allocated');

      const compact = W < 460;
      const slotW = compact ? 74 : 98;
      const slotX = compact ? (W - slotW - 10) : Math.min(W * 0.78, W - 92);
      const slotTop = 54, slotBot = H - 24;
      const slotGap = (slotBot - slotTop) / 11;
      const gateX = compact ? (slotX - 44) : Math.min(W * 0.56, slotX - 96);

      // Zone 1: Left Waiting Crowd Arena (soft structured backdrop — balanced even on 390px mobile!)
      const arenaLeft = compact ? 10 : 18;
      const arenaW = Math.max(88, gateX - (compact ? 26 : 42));
      ctx.beginPath();
      ctx.roundRect(arenaLeft, 48, arenaW, H - 64, 14);
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(71,85,105,0.10)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#64748B';
      ctx.font = `600 ${compact ? 9.5 : 10.5}px sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillText(
        compact
          ? (isZh() ? '候补池 · 40人' : 'Pool · 40')
          : (isZh() ? '候补人群池 · 30 粉丝 + 10 黄牛' : 'Applicant Pool · 30 Fans + 10 Bots'),
        arenaLeft + 10, 66
      );

      // Zone 2: Center Allocation Mechanism Gate (Speed Gate vs Seeded Lottery Ring)
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.moveTo(gateX, 50); ctx.lineTo(gateX, H - 18);
      ctx.strokeStyle = isLottery ? 'rgba(13,148,136,0.40)' : 'rgba(37,99,235,0.30)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.setLineDash([]);

      if (isLottery) {
        const ringY = H * 0.54;
        ctx.beginPath();
        ctx.arc(gateX, ringY, 26, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(240,253,250,0.92)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(13,148,136,0.48)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#0F766E';
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(isZh() ? '摇号池' : 'LOTTERY', gateX, ringY + 3);
      } else {
        const ringY = H * 0.54;
        ctx.beginPath();
        ctx.roundRect(gateX - 28, ringY - 12, 56, 24, 12);
        ctx.fillStyle = 'rgba(239,246,255,0.94)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(37,99,235,0.36)';
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.fillStyle = '#1D4ED8';
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(isZh() ? '手速闸' : 'SPEED', gateX, ringY + 3.5);
      }

      // Zone 3: 12 Glowing Ticket Slots on the Right
      for (let s = 0; s < 12; s++) {
        const sy = slotTop + s * slotGap;
        const winner = st.ticketParticles.find(p => p.wonSlot === s);
        const arrived = prog >= 0.86;
        const winRgb = winner ? (winner.isScalper ? '234,88,12' : '37,99,235') : '13,148,136';

        ctx.beginPath();
        ctx.roundRect(slotX - (compact ? 4 : 14), sy - 8.5, slotW, 17, 8.5);
        ctx.fillStyle = arrived ? `rgba(${winRgb},0.10)` : '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = arrived ? `rgba(${winRgb},0.55)` : 'rgba(13,148,136,0.32)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.fillStyle = arrived ? `rgb(${winRgb})` : '#0F766E';
        ctx.font = `600 ${compact ? 9 : 10}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'left';
        const tag = arrived && winner
          ? (winner.isScalper ? (isZh() ? '黄牛' : 'BOT') : (isZh() ? '粉丝' : 'FAN'))
          : `#${String(s + 1).padStart(2, '0')}`;
        const prefix = compact ? `T${String(s + 1).padStart(2, '0')}` : `TKT ${String(s + 1).padStart(2, '0')}`;
        ctx.fillText(`${prefix} · ${tag}`, slotX - (compact ? 0 : 5), sy + 3.2);
      }

      // Draw 40 animated participants cleanly inside Zone 1 + winner Bezier trails!
      let nonWinIdx = 0;
      const cols = compact ? 4 : 5;
      const innerPadX = compact ? 14 : 20;
      const innerW = Math.max(40, arenaW - innerPadX * 2);
      for (let i = 0; i < st.ticketParticles.length; i++) {
        const p = st.ticketParticles[i];
        const col = i % cols;
        const row = Math.floor(i / cols);
        const sx = arenaLeft + innerPadX + (col / Math.max(1, cols - 1)) * innerW;
        const sy = 84 + row * ((H - 114) / (Math.ceil(40 / cols) - 1));
        let tx, ty;
        if (p.wonSlot >= 0) {
          tx = slotX - (compact ? 11 : 24);
          ty = slotTop + p.wonSlot * slotGap;
        } else {
          const nc = nonWinIdx % cols;
          const nr = Math.floor(nonWinIdx / cols);
          nonWinIdx++;
          tx = arenaLeft + innerPadX + (nc / Math.max(1, cols - 1)) * innerW;
          ty = 86 + nr * ((H - 118) / (Math.ceil(28 / cols) - 1));
        }

        if (!isLottery) {
          const speedBoost = p.isScalper ? 1.32 : 0.86;
          const u = easeOutCubic(clamp(prog * speedBoost, 0, 1));
          p.x = lerp(sx, tx, u);
          p.y = lerp(sy, ty, u);
        } else {
          if (prog < 0.44) {
            const u1 = easeOutCubic(prog / 0.44);
            const poolX = gateX * 0.56 + Math.cos(p.id * 1.7) * 58;
            const poolY = H * 0.55 + Math.sin(p.id * 1.9) * 78;
            p.x = lerp(sx, poolX, u1);
            p.y = lerp(sy, poolY, u1);
          } else {
            const u2 = easeOutCubic((prog - 0.44) / 0.56);
            const poolX = gateX * 0.56 + Math.cos(p.id * 1.7) * 58;
            const poolY = H * 0.55 + Math.sin(p.id * 1.9) * 78;
            p.x = lerp(poolX, tx, u2);
            p.y = lerp(poolY, ty, u2);
          }
        }

        const rgb = p.isScalper ? '234,88,12' : '37,99,235';
        const won = p.wonSlot >= 0;

        // Draw delicate curved trajectory trail for winners!
        if (won && prog > 0.25) {
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(gateX, H * 0.54, p.x, p.y);
          ctx.strokeStyle = `rgba(${rgb},0.18)`;
          ctx.lineWidth = 1.25;
          ctx.stroke();

          const sp = getGlowSprite(rgb, 32);
          ctx.globalAlpha = 0.52;
          ctx.drawImage(sp, p.x - 11, p.y - 11, 22, 22);
          ctx.globalAlpha = 1;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, won ? 5.0 : (p.isScalper ? 4.3 : 3.8), 0, Math.PI * 2);
        ctx.fillStyle = won ? `rgb(${rgb})` : `rgba(${rgb},0.56)`;
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = won ? 1.5 : 1.0;
        ctx.stroke();
      }
    }

    function drawAlgebraCrystalStage(ctx, W, H, dt) {
      const clk = document.getElementById('v15PgClockPill');
      const preset = ALGEBRA_PRESETS.find(x => x.id === st.selectedPreset) || ALGEBRA_PRESETS[0];
      if (clk) clk.textContent = `${preset.code} × ${preset.kernels.join('+')}`;

      // Calm interactive hover tilt (NO auto-spinning screensaver!)
      const tgtX = st.crystalHover.active ? st.crystalHover.x * 0.16 : 0;
      const tgtY = st.crystalHover.active ? st.crystalHover.y * 0.12 : 0;
      st.crystalTiltX += (tgtX - st.crystalTiltX) * Math.min(1, dt * 6);
      st.crystalTiltY += (tgtY - st.crystalTiltY) * Math.min(1, dt * 6);

      const compact = W < 460;
      const leftX = compact ? 42 : W * 0.17;
      const rightX = compact ? (W - 76) : W * 0.83;
      const cx = (leftX + rightX) * 0.5 + st.crystalTiltX * (compact ? 8 : 18);
      const cy = H * 0.54 + st.crystalTiltY * (compact ? 8 : 14);
      const rx = Math.min((rightX - leftX) * 0.34, 116);
      const ry = Math.min(H * 0.28, 106);

      // Soft translucent prism core in center
      const poly = [
        [cx, cy - ry * 0.85],
        [cx + rx * 0.72, cy - ry * 0.28],
        [cx + rx * 0.62, cy + ry * 0.52],
        [cx, cy + ry * 0.86],
        [cx - rx * 0.62, cy + ry * 0.52],
        [cx - rx * 0.72, cy - ry * 0.28],
      ];
      ctx.beginPath();
      poly.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
      ctx.closePath();
      const grad = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
      grad.addColorStop(0, 'rgba(219, 234, 254, 0.58)');
      grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.78)');
      grad.addColorStop(1, 'rgba(204, 251, 241, 0.52)');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.22)';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // Inner crystal facet ribs
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.10)';
      ctx.lineWidth = 0.9;
      for (let i = 0; i < poly.length; i++) {
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(poly[i][0], poly[i][1]); ctx.stroke();
      }

      // Left arc: Behavior nodes (B1..B12); Right arc: Institutional kernels (K1..K11)
      const topY = 62, botY = H - 24;
      const arcPush = compact ? 8 : 18;
      const bCoords = ALGEBRA_PRESETS.map((p, i) => ({
        ...p,
        x: leftX + Math.sin((i / (ALGEBRA_PRESETS.length - 1)) * Math.PI) * arcPush,
        y: lerp(topY, botY, i / (ALGEBRA_PRESETS.length - 1)),
      }));
      const kCoords = KERNELS.map((k, i) => ({
        ...k,
        x: rightX - Math.sin((i / (KERNELS.length - 1)) * Math.PI) * arcPush,
        y: lerp(topY, botY, i / (KERNELS.length - 1)),
      }));

      // Geodesic connections routed cleanly through crystal center + calm animated spark along active edges
      const pulseU = REDUCED ? 0.5 : ((performance.now() * 0.00055) % 1);
      bCoords.forEach(b => {
        const activeB = b.id === preset.id;
        b.kernels.forEach((kid, kIdx) => {
          const k = kCoords.find(x => x.id === kid);
          if (!k) return;
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.quadraticCurveTo(cx, cy, k.x, k.y);
          ctx.strokeStyle = activeB ? 'rgba(37, 99, 235, 0.78)' : 'rgba(100, 116, 139, 0.11)';
          ctx.lineWidth = activeB ? 2.4 : 0.9;
          ctx.stroke();

          if (activeB && !REDUCED) {
            const u = (pulseU + kIdx * 0.38) % 1;
            const mu = 1 - u;
            const sxp = mu * mu * b.x + 2 * mu * u * cx + u * u * k.x;
            const syp = mu * mu * b.y + 2 * mu * u * cy + u * u * k.y;
            const sp = getGlowSprite('13,148,136', 32);
            ctx.drawImage(sp, sxp - 11, syp - 11, 22, 22);
            ctx.beginPath();
            ctx.arc(sxp, syp, 2.8, 0, Math.PI * 2);
            ctx.fillStyle = '#FFFFFF'; ctx.fill();
            ctx.strokeStyle = '#0D9488'; ctx.lineWidth = 1.3; ctx.stroke();
          }
        });
      });

      // Crisp frosted badge floating cleanly ON TOP of crystal center (zero line overlap!)
      ctx.beginPath();
      ctx.roundRect(cx - 50, cy - 22, 100, 44, 13);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.24)';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      ctx.fillStyle = '#101C2C';
      ctx.font = '700 12.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(preset.gt, cx, cy - 3);
      ctx.fillStyle = '#0F766E';
      ctx.font = '600 10.5px sans-serif';
      ctx.fillText(isZh() ? '已实证复现' : 'Verified Law', cx, cy + 13);

      // Draw Left Behavior Nodes
      bCoords.forEach(b => {
        const active = b.id === preset.id;
        if (active) {
          const sp = getGlowSprite('37,99,235', 32);
          ctx.drawImage(sp, b.x - 14, b.y - 14, 28, 28);
        }
        ctx.beginPath();
        ctx.arc(b.x, b.y, active ? 5.6 : 3.6, 0, Math.PI * 2);
        ctx.fillStyle = active ? '#2563EB' : '#94A3B8';
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.4; ctx.stroke();

        ctx.fillStyle = active ? '#101C2C' : '#64748B';
        ctx.font = `${active ? '700' : '500'} 11px "JetBrains Mono", monospace`;
        ctx.textAlign = 'right';
        ctx.fillText(b.code, b.x - 10, b.y + 4);
      });

      // Draw Right Kernel Nodes
      kCoords.forEach(k => {
        const active = preset.kernels.includes(k.id);
        if (active) {
          const sp = getGlowSprite('13,148,136', 32);
          ctx.drawImage(sp, k.x - 14, k.y - 14, 28, 28);
        }
        ctx.beginPath();
        ctx.arc(k.x, k.y, active ? 5.6 : 3.6, 0, Math.PI * 2);
        ctx.fillStyle = active ? '#0D9488' : '#94A3B8';
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.4; ctx.stroke();

        ctx.fillStyle = active ? '#0F766E' : '#64748B';
        ctx.font = `${active ? '700' : '500'} ${compact ? 9.5 : 10.5}px sans-serif`;
        ctx.textAlign = 'left';
        const kLbl = compact ? (isZh() ? k.shortZh : k.shortEn) : (isZh() ? k.zh : k.en);
        ctx.fillText(kLbl, k.x + (compact ? 8 : 10), k.y + 3.5);
      });
    }

    function drawFrame(now, dt) {
      if (!st.ctx || !st.w) return;
      if (window.STATE && !window.STATE.introVisible) return;
      const ctx = st.ctx, W = st.w, H = st.h;
      ctx.clearRect(0, 0, W, H);
      if (st.tab === 'rumor') {
        drawRumorStage(ctx, W, H, dt);
        if (st.rumorPlayT >= 30) Scheduler.setActive('playground', false);
      } else if (st.tab === 'ticket') {
        drawTicketStage(ctx, W, H, dt);
        if (st.ticketElapsed >= 2.8) Scheduler.setActive('playground', false);
      } else {
        drawAlgebraCrystalStage(ctx, W, H, dt);
      }
    }

    function init() {
      const host = document.getElementById('v15Playground');
      if (!host) return;
      buildRumorWorld();
      buildTicketRace();
      Scheduler.register('playground', drawFrame);
      renderPlaygroundShell();

      // Override legacy renderDebunkWidget cleanly so applyI18nStatic & external calls stay 100% synced
      window.renderDebunkWidget = (hr) => {
        if (typeof hr === 'number' && !Number.isNaN(hr) && hr !== st.debunkHour) {
          st.debunkHour = hr;
          recomputeRumorTrajectories(false);
        }
        renderPlaygroundShell();
      };

      if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
          st.inView = entries[0]?.isIntersecting ?? false;
          if (REDUCED) {
            if (st.inView) Scheduler.renderOnce('playground');
            return;
          }
          Scheduler.setActive('playground', st.inView && (!window.STATE || window.STATE.introVisible));
        }, { threshold: 0.08 }).observe(host);
      }
      if ('ResizeObserver' in window) {
        new ResizeObserver(() => {
          if (st.canvas && (!window.STATE || window.STATE.introVisible)) {
            resizeCanvas();
            Scheduler.renderOnce('playground');
          }
        }).observe(host);
      }
    }

    return { init, onLangChange: renderPlaygroundShell };
  })();

  /* ==================== 5. CLUSTER BRAIN PACKET INSPECTION (WOW MOMENT #3) ==================== */
  const BrainInspector = (() => {
    let tooltipEl = null;
    let hoveredCometKey = null;
    let lastLeaseCount = -1;

    function ensureTooltip() {
      if (tooltipEl) return tooltipEl;
      const wrap = document.getElementById('brainStageWrap');
      if (!wrap) return null;
      tooltipEl = document.createElement('div');
      tooltipEl.className = 'v15-packet-tooltip';
      tooltipEl.id = 'v15PacketTooltip';
      wrap.appendChild(tooltipEl);
      return tooltipEl;
    }

    function findWorkerIdByEndpoint(c) {
      if (!window.BRAIN_FX || !window.BRAIN_FX.geom) return '';
      let bestWid = '', bestD = 26;
      window.BRAIN_FX.geom.forEach((g, wid) => {
        const d1 = Math.hypot(g.ex - c.ex, g.ey - c.ey);
        const d2 = Math.hypot(g.ex - c.sx, g.ey - c.sy);
        const d = Math.min(d1, d2);
        if (d < bestD) { bestD = d; bestWid = wid; }
      });
      return bestWid;
    }

    function clearPacketInspect() {
      if (!hoveredCometKey) return;
      hoveredCometKey = null;
      const svg = document.getElementById('brainTopoSvg');
      if (svg) {
        svg.classList.remove('v15-packet-inspect');
        svg.querySelectorAll('.v15-pkt-match').forEach(el => el.classList.remove('v15-pkt-match'));
      }
      document.querySelectorAll('#wireList .v15-pkt-wire-hit').forEach(el => el.classList.remove('v15-pkt-wire-hit'));
      if (tooltipEl) tooltipEl.classList.remove('show');
    }

    function highlightPacket(comet, wid, sxPx, syPx) {
      const svg = document.getElementById('brainTopoSvg');
      if (!svg) return;
      const key = `${comet.sid}_${wid}`;
      hoveredCometKey = key;

      svg.classList.add('v15-packet-inspect');
      svg.querySelectorAll('.v15-pkt-match').forEach(el => el.classList.remove('v15-pkt-match'));
      if (wid) {
        svg.querySelector(`.orb-node[data-wid="${CSS.escape(wid)}"]`)?.classList.add('v15-pkt-match');
        svg.querySelector(`.base-rail[data-wid="${CSS.escape(wid)}"]`)?.classList.add('v15-pkt-match');
      }
      svg.querySelectorAll(`.beam-group[data-sim="${CSS.escape(comet.sid)}"]`).forEach(el => el.classList.add('v15-pkt-match'));

      // Highlight matching protocol event log rows on the right panel!
      const st = window.STATE && window.STATE.status;
      const worker = st && st.workers ? st.workers[wid] : null;
      const simObj = st && st.simulations ? st.simulations[comet.sid] : null;
      const nodeName = worker ? (worker.node_name || wid) : (wid || 'worker');
      document.querySelectorAll('#wireList .wire-card-row').forEach(row => {
        const txt = (row.textContent || '') + (row.getAttribute('onclick') || '');
        const hit = (wid && txt.includes(wid)) || (nodeName && txt.includes(nodeName)) || (comet.sid && txt.includes(comet.sid));
        row.classList.toggle('v15-pkt-wire-hit', !!hit);
      });

      // Position frosted packet badge cleanly inside stage with human-friendly experiment title!
      const tip = ensureTooltip();
      if (tip) {
        const zh = isZh();
        const isCommit = comet.hex === '#0D9488';
        const ckPrefix = simObj && simObj.color_key ? `${simObj.color_key} · ` : '';
        const friendlyTitle = (typeof window.simTitle === 'function' && simObj)
          ? window.simTitle(simObj, comet.sid)
          : (simObj ? (simObj.title || simObj.name || comet.sid) : comet.sid);
        const simLabel = friendlyTitle.startsWith(ckPrefix) ? friendlyTitle : `${ckPrefix}${friendlyTitle}`;
        tip.innerHTML = `
          <div class="v15-pkt-head">
            <span class="v15-pg-dot" style="background:${escHtml(comet.hex)};"></span>
            <span>${escHtml(isCommit ? (zh ? '校验回传 (Commit)' : 'Verified Commit') : (zh ? '租约派发 (Dispatch)' : 'Lease Dispatch'))}</span>
          </div>
          <div class="v15-pkt-sub">${escHtml(simLabel)}</div>
          <div class="v15-pkt-sub">${isCommit ? '←' : '→'} ${escHtml(nodeName)}</div>
        `;
        const halfW = Math.max(95, (tip.offsetWidth || 190) / 2 + 8);
        tip.style.left = `${clamp(sxPx, halfW, Math.max(halfW, (svg.clientWidth || 640) - halfW))}px`;
        tip.style.top = `${clamp(syPx, 64, Math.max(64, (svg.clientHeight || 360) - 24))}px`;
        tip.classList.add('show');
      }
    }

    function init() {
      const wrap = document.getElementById('brainStageWrap');
      if (!wrap) return;

      // Cap BRAIN_FX comets at 32 & trigger 280ms 3% hub pulse when active leases change
      const origPatch = window.patchBrainSvgState;
      if (typeof origPatch === 'function') {
        window.patchBrainSvgState = function (svg, st, entries) {
          origPatch.call(this, svg, st, entries);
          if (window.BRAIN_FX && Array.isArray(window.BRAIN_FX.comets) && window.BRAIN_FX.comets.length > 32) {
            window.BRAIN_FX.comets = window.BRAIN_FX.comets.slice(0, 32);
          }
          const leases = typeof window.countLeases === 'function' ? window.countLeases(st) : 0;
          if (leases > 0 && leases !== lastLeaseCount && !REDUCED) {
            lastLeaseCount = leases;
            const core = document.getElementById('brainCoreGroup');
            if (core) {
              core.classList.remove('v15-hub-pulse');
              void core.getBoundingClientRect();
              core.classList.add('v15-hub-pulse');
            }
          }
        };
      }

      // Hover hit-test over live moving Bezier comets (24px hit radius)
      wrap.addEventListener('pointermove', (e) => {
        if (!window.BRAIN_FX || !window.BRAIN_FX.comets || !window.BRAIN_FX.comets.length) {
          clearPacketInspect();
          return;
        }
        const canvas = document.getElementById('brainFxCanvas');
        if (!canvas) return;
        const r = canvas.getBoundingClientRect();
        const mx = e.clientX - r.left, my = e.clientY - r.top;
        const sc = window.BRAIN_FX.scale || 1, ox = window.BRAIN_FX.ox || 0, oy = window.BRAIN_FX.oy || 0;
        const tSec = performance.now() * 0.001;

        let best = null, bestD = 26, bestPt = [0, 0];
        const comets = window.BRAIN_FX.comets;
        for (let i = 0; i < comets.length; i++) {
          const c = comets[i];
          const u = ((tSec / c.dur) + c.phase) % 1;
          const mu = 1 - u;
          const vx = mu * mu * c.sx + 2 * mu * u * c.cpx + u * u * c.ex;
          const vy = mu * mu * c.sy + 2 * mu * u * c.cpy + u * u * c.ey;
          const px = ox + vx * sc, py = oy + vy * sc;
          const d = Math.hypot(mx - px, my - py);
          if (d < bestD) { bestD = d; best = c; bestPt = [px, py]; }
        }
        if (best) {
          const wid = findWorkerIdByEndpoint(best);
          highlightPacket(best, wid, bestPt[0], bestPt[1]);
        } else {
          clearPacketInspect();
        }
      });
      wrap.addEventListener('pointerleave', clearPacketInspect);
    }

    return { init, clearPacketInspect };
  })();

  /* ==================== 6. STUDIO v1.1 GROUND-TRUTH & B1-B13 STRATEGY DRAWER ==================== */
  const StudioDrawer = (() => {
    const GT_TEMPLATES = [
      {
        id: 'GT-1', kernel: 'K1 + K10', presets: ['B7'],
        zh: '最后通牒公平博弈', en: 'Ultimatum Fairness Game',
        lawZh: '报价 <30% 触发高频拒绝，验证 Fehr-Schmidt 不公平厌恶规律（3 种子精确复现）。',
        lawEn: 'Offers <30% rejected via Fehr-Schmidt inequity aversion (3-seed verified).',
        scenarioId: 'G_S02',
        diff: { behavior: ['B7_inequity_aversion'], kernel: 'K1_payoff_transfer', params: { alpha_envy: 1.8, reject_threshold: 0.30 } },
      },
      {
        id: 'GT-2', kernel: 'K11 + K8', presets: ['B8'],
        zh: '谢林空间隔离相变', en: 'Schelling Segregation Phase',
        lawZh: '温和 40% 同质偏好经动态改边自发涌现 >85% 宏观圈层隔离。',
        lawEn: 'Mild 40% homophily drives >85% macro segregation via atomic rewiring.',
        scenarioId: 'L_S4_hot_controversy_polarization',
        diff: { behavior: ['B8_homophily_rewire'], kernel: 'K11_network_rewire', params: { homophily_tau: 0.40, rewire_rate: 0.25 } },
      },
      {
        id: 'GT-3', kernel: 'K1 + K5', presets: ['B10', 'B9'],
        zh: '公共品合作衰减与惩罚', en: 'Public Goods MPCR & Sanction',
        lawZh: 'MPCR=0.4 无惩罚时搭便车导致合作坍缩；开启同伴惩罚后合作率稳定回升。',
        lawEn: 'Cooperation decays under MPCR=0.4 without punishment; peer sanctioning restores it.',
        scenarioId: 'I_SC03',
        diff: { behavior: ['B10_conditional_coop', 'B9_peer_punish'], kernel: 'K1_public_goods_mpcr', params: { mpcr: 0.40, sanction_cost: 0.15 } },
      },
      {
        id: 'GT-4', kernel: 'K2 + K3', presets: ['B6'],
        zh: 'El Farol 酒吧拥挤振荡', en: 'El Farol Bar Oscillation',
        lawZh: '反拥挤策略使到场人数围绕 60% 容量阈值持续震荡且永不收敛到僵死稳态。',
        lawEn: 'Anti-crowd predictors oscillate steadily around the 60% capacity threshold.',
        scenarioId: 'G_S03',
        diff: { behavior: ['B6_anti_crowd_predictor'], kernel: 'K2_all_crowded', params: { capacity_ratio: 0.60, memory_window: 5 } },
      },
      {
        id: 'GT-5', kernel: 'K1 + K3', presets: ['B4'],
        zh: '凯恩斯选美竞赛 p-均值收敛', en: 'Keynesian Beauty Contest',
        lawZh: 'Level-k 有限深度推理使群体竞猜均值沿 p=2/3 逐轮向纳什均衡 0 收敛。',
        lawEn: 'Level-k bounded reasoning drives group bids iteratively toward Nash equilibrium 0.',
        scenarioId: 'scen_a_stock_circuit_breaker',
        diff: { behavior: ['B4_level_k_reasoning'], kernel: 'K1_aggregate_contest', params: { p_factor: 0.667, max_depth_k: 2 } },
      },
      {
        id: 'GT-6', kernel: 'K7 + K8', presets: ['B5', 'B1'],
        zh: '金融信息瀑布与羊群踩踏', en: 'Financial Herding Cascade',
        lawZh: '私有信号被公开行动淹没，损失厌恶放大羊群踩踏，熔断门槛可有效截断。',
        lawEn: 'Public actions drown private signals; loss aversion amplifies herding runs.',
        scenarioId: 'scen_a_stock_circuit_breaker',
        diff: { behavior: ['B5_threshold_herd', 'B1_prospect_loss'], kernel: 'K7_market_clearing', params: { lambda_loss: 2.25, herd_weight: 0.68 } },
      },
      {
        id: 'GT-7', kernel: 'K8 + K11', presets: ['B3', 'B11'],
        zh: '有限信任极化与沉默螺旋', en: 'Bounded-Confidence Polarization',
        lawZh: '窄容忍度 ε=0.18 产生多极回音室，宽容忍度 ε=0.45 促成全域共识收敛。',
        lawEn: 'Narrow ε=0.18 splits society into echo chambers; wide ε=0.45 reaches consensus.',
        scenarioId: 'L_S3_food_safety_rumor_debunk',
        diff: { behavior: ['B3_bounded_confidence', 'B11_spiral_silence'], kernel: 'K8_opinion_bc', params: { epsilon: 0.18, mu_converge: 0.30 } },
      },
      {
        id: 'GT-8', kernel: 'K1 + K2', presets: ['B12', 'B13'],
        zh: '银行挤兑与内生税务审计', en: 'Bank Run & Endogenous Audit',
        lawZh: '队列可见度引发自我实现挤兑；内生随机审计率提升显著压低逃逸/违规比例。',
        lawEn: 'Queue visibility triggers self-fulfilling runs; endogenous audits curb evasion.',
        scenarioId: 'scen_a_bank_run_backstop',
        diff: { behavior: ['B12_panic_run', 'B13_audit_deterrence'], kernel: 'K1_endogenous_audit', params: { audit_prob: 0.25, penalty_mult: 2.0 } },
      },
    ];

    const B_PRESETS = [
      { id: 'B1', zh: 'B1 前景理论', en: 'B1 Prospect' },
      { id: 'B2', zh: 'B2 双曲贴现', en: 'B2 Hyperbolic' },
      { id: 'B3', zh: 'B3 有限信任', en: 'B3 Bounded Conf.' },
      { id: 'B4', zh: 'B4 Level-k推理', en: 'B4 Level-k' },
      { id: 'B5', zh: 'B5 阈值从众', en: 'B5 Threshold Herd' },
      { id: 'B6', zh: 'B6 反拥挤博弈', en: 'B6 Anti-Crowd' },
      { id: 'B7', zh: 'B7 不公平厌恶', en: 'B7 Inequity Avers.' },
      { id: 'B8', zh: 'B8 谢林同质', en: 'B8 Homophily' },
      { id: 'B9', zh: 'B9 利他惩罚', en: 'B9 Peer Punish' },
      { id: 'B10', zh: 'B10 有条件合作', en: 'B10 Cond. Coop' },
      { id: 'B11', zh: 'B11 沉默螺旋', en: 'B11 Silence Spiral' },
      { id: 'B12', zh: 'B12 挤兑恐慌', en: 'B12 Panic Run' },
      { id: 'B13', zh: 'B13 审计威慑', en: 'B13 Audit Deter' },
    ];

    let selectedGt = 'GT-7';
    let activeBs = new Set(['B3', 'B11']);
    let isOpen = false;
    let lastTriggerEl = null;
    let delegateBound = false;

    function ensureDom() {
      if (document.getElementById('v15StudioDrawer')) return;
      const bd = document.createElement('div');
      bd.className = 'v15-drawer-backdrop';
      bd.id = 'v15DrawerBackdrop';
      bd.addEventListener('click', close);

      const dr = document.createElement('aside');
      dr.className = 'v15-studio-drawer';
      dr.id = 'v15StudioDrawer';
      dr.setAttribute('role', 'dialog');
      dr.setAttribute('aria-modal', 'true');
      dr.setAttribute('aria-label', isZh() ? 'SocietyIR v1.1 实证规律与策略库' : 'SocietyIR v1.1 Ground-Truth & Strategy Library');
      dr.inert = true;

      document.body.appendChild(bd);
      document.body.appendChild(dr);
    }

    function render(opts = {}) {
      const dr = document.getElementById('v15StudioDrawer');
      if (!dr) return;
      const preserveScroll = opts.preserveScroll !== false;
      const prevBodyEl = dr.querySelector('.v15-dr-body');
      const prevGtListEl = dr.querySelector('.v15-gt-list');
      const prevDiffEl = dr.querySelector('.v15-diff-box');
      const savedBodyScroll = preserveScroll && prevBodyEl ? prevBodyEl.scrollTop : 0;
      const savedGtListScroll = preserveScroll && prevGtListEl ? prevGtListEl.scrollTop : 0;
      const savedDiffScroll = preserveScroll && prevDiffEl ? prevDiffEl.scrollTop : 0;
      const focusRestoreAttr = opts.focusSelector || null;

      const zh = isZh();
      dr.setAttribute('aria-label', zh ? 'SocietyIR v1.1 实证规律与策略库' : 'SocietyIR v1.1 Ground-Truth & Strategy Library');
      const gt = GT_TEMPLATES.find(x => x.id === selectedGt) || GT_TEMPLATES[0];

      const gtHtml = GT_TEMPLATES.map(g => `
        <button type="button" class="v15-gt-card ${g.id === selectedGt ? 'selected' : ''}" data-gt-id="${g.id}">
          <div class="v15-gt-top">
            <span class="v15-gt-name">${g.id} · ${escHtml(zh ? g.zh : g.en)}</span>
            <span class="v15-gt-badge">${zh ? '实证一致' : 'EXACT MATCH'} · ${escHtml(g.kernel)}</span>
          </div>
          <div class="v15-gt-law">${escHtml(zh ? g.lawZh : g.lawEn)}</div>
        </button>
      `).join('');

      const bHtml = B_PRESETS.map(b => `
        <button type="button" class="v15-b-chip ${activeBs.has(b.id) ? 'active' : ''}" data-b-id="${b.id}">
          ${escHtml(zh ? b.zh : b.en)}
        </button>
      `).join('');

      const diffSpec = {
        _comment: zh ? 'SocietyIR v1.1 声明式行为×制度差异预览（零 eval 纯 JSON）' : 'SocietyIR v1.1 declarative behavior x institution patch',
        template_id: gt.id,
        institutional_kernel: gt.diff.kernel,
        behavior_presets: Array.from(activeBs),
        kernel_params: gt.diff.params,
        verified_seeds: [42, 1024, 2026],
      };

      dr.innerHTML = `
        <div class="v15-dr-head">
          <div>
            <div class="v15-dr-title">${zh ? 'SocietyIR v1.1 实证规律与策略库' : 'SocietyIR v1.1 Ground-Truth & Strategy Library'}</div>
            <div class="v15-dr-sub">${zh ? '8 大实证复现模板 (GT-1..8) × 13 种行为学策略积木 (B1–B13)' : '8 Verified Ground-Truth Templates × 13 Behavioral Presets'}</div>
          </div>
          <button type="button" class="v15-dr-close" id="v15DrCloseBtn" aria-label="Close">×</button>
        </div>
        <div class="v15-dr-body">
          <div>
            <div class="v15-dr-sec-lbl">
              <span>${zh ? '1. 实证规律模板 (8/8 EXACT_GT_MATCH)' : '1. Verified Ground-Truth Templates'}</span>
              <span class="mono">K1–K11</span>
            </div>
            <div class="v15-gt-list">${gtHtml}</div>
          </div>
          <div>
            <div class="v15-dr-sec-lbl">
              <span>${zh ? '2. 叠加行为学策略积木 (可多选组合)' : '2. Behavioral Strategy Algebra (Composable)'}</span>
              <span class="mono">${activeBs.size} / 13</span>
            </div>
            <div class="v15-b-grid">${bHtml}</div>
          </div>
          <div>
            <div class="v15-dr-sec-lbl">
              <span>${zh ? '3. 参数差异预览 (应用前确认)' : '3. Parameter Diff Preview'}</span>
              <span class="mono">v1.1 JSON</span>
            </div>
            <pre class="v15-diff-box">${escHtml(JSON.stringify(diffSpec, null, 2))}</pre>
          </div>
        </div>
        <div class="v15-dr-foot">
          <button type="button" class="v15-pg-mini-btn" id="v15DrExportBtn">
            <span>${zh ? '复制 v1.1 JSON' : 'Copy v1.1 JSON'}</span>
          </button>
          <button type="button" class="v15-pg-studio-btn" id="v15DrApplyBtn">
            <span>${zh ? '载入实验草稿' : 'Load Experiment Draft'}</span>
          </button>
        </div>
      `;

      // Restore scroll positions synchronously so clicking GT-1..8 / B1..13 never jumps to top
      if (preserveScroll) {
        const nextBodyEl = dr.querySelector('.v15-dr-body');
        const nextGtListEl = dr.querySelector('.v15-gt-list');
        const nextDiffEl = dr.querySelector('.v15-diff-box');
        if (nextBodyEl) nextBodyEl.scrollTop = savedBodyScroll;
        if (nextGtListEl) nextGtListEl.scrollTop = savedGtListScroll;
        if (nextDiffEl) nextDiffEl.scrollTop = savedDiffScroll;
      }

      if (focusRestoreAttr) {
        const restoreEl = dr.querySelector(focusRestoreAttr);
        if (restoreEl) {
          try { restoreEl.focus({ preventScroll: true }); } catch (_) {}
        }
      }

      dr.querySelector('#v15DrCloseBtn')?.addEventListener('click', close);
      dr.querySelectorAll('[data-gt-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          const gid = btn.getAttribute('data-gt-id');
          selectedGt = gid;
          const found = GT_TEMPLATES.find(x => x.id === selectedGt);
          if (found) activeBs = new Set(found.presets);
          render({ preserveScroll: true, focusSelector: `[data-gt-id="${gid}"]` });
        });
      });
      dr.querySelectorAll('[data-b-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-b-id');
          if (activeBs.has(id)) {
            if (activeBs.size > 1) activeBs.delete(id);
          } else {
            activeBs.add(id);
          }
          render({ preserveScroll: true, focusSelector: `[data-b-id="${id}"]` });
        });
      });
      dr.querySelector('#v15DrExportBtn')?.addEventListener('click', () => {
        const jsonStr = JSON.stringify(diffSpec, null, 2);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(jsonStr).catch(() => {});
        }
        if (typeof window.showToast === 'function') {
          window.showToast(zh ? `已复制 ${gt.id} SocietyIR v1.1 中文注释 JSON` : `Copied ${gt.id} SocietyIR v1.1 JSON`);
        }
      });
      dr.querySelector('#v15DrApplyBtn')?.addEventListener('click', () => {
        const bList = Array.from(activeBs);
        if (window.STATE) window.STATE.v15SocietyIRPatch = diffSpec;

        const briefEl = document.getElementById('stScenarioBrief');
        if (briefEl) {
          briefEl.value = zh
            ? `[SocietyIR v1.1 · ${gt.id} · ${bList.join('+')}] ${gt.zh}：${gt.lawZh}`
            : `[SocietyIR v1.1 · ${gt.id} · ${bList.join('+')}] ${gt.en}: ${gt.lawEn}`;
        }

        let loadedIntoV17 = false;
        if (window.SSINFRA_V17 && typeof window.SSINFRA_V17.loadGroundTruthTemplate === 'function') {
          loadedIntoV17 = !!window.SSINFRA_V17.loadGroundTruthTemplate(gt, bList);
        } else if (window.SSINFRA_V14 && typeof window.SSINFRA_V14.jumpWithPrompt === 'function') {
          window.SSINFRA_V14.jumpWithPrompt('', gt.scenarioId);
        }

        if (!loadedIntoV17 && typeof window.showToast === 'function') {
          window.showToast(zh ? `已载入 ${gt.id} 实验草稿（含 ${bList.join(' + ')} 策略补丁）` : `Loaded ${gt.id} draft (${bList.join(' + ')} patch)`);
        }
        close({ skipFocusRestore: loadedIntoV17 });
      });
    }

    function open() {
      ensureDom();
      const activeEl = document.activeElement;
      if (activeEl && activeEl !== document.body && !document.getElementById('v15StudioDrawer')?.contains(activeEl)) {
        lastTriggerEl = activeEl;
      }
      isOpen = true;
      const dr = document.getElementById('v15StudioDrawer');
      if (dr) dr.inert = false;
      render({ preserveScroll: false });
      document.getElementById('v15DrawerBackdrop')?.classList.add('open');
      dr?.classList.add('open');
      setTimeout(() => {
        if (!isOpen) return;
        try { document.getElementById('v15DrCloseBtn')?.focus({ preventScroll: true }); } catch (_) {}
      }, 40);
    }

    function close(opts = {}) {
      isOpen = false;
      const dr = document.getElementById('v15StudioDrawer');
      if (dr && dr.contains(document.activeElement)) {
        try { document.activeElement.blur(); } catch (_) {}
      }
      document.getElementById('v15DrawerBackdrop')?.classList.remove('open');
      dr?.classList.remove('open');
      if (dr) dr.inert = true;
      if (!opts || !opts.skipFocusRestore) {
        const candidates = [lastTriggerEl, document.getElementById('v15OpenStrategyDrawerBtn'), document.getElementById('v14BtnV15Laws')];
        for (const el of candidates) {
          if (el && el.isConnected && el.offsetParent !== null) {
            try { el.focus({ preventScroll: true }); } catch (_) {}
            break;
          }
        }
      }
    }

    function init() {
      if (!delegateBound) {
        delegateBound = true;
        document.addEventListener('click', (e) => {
          const trigger = e.target && e.target.closest ? e.target.closest('#v15OpenStrategyDrawerBtn') : null;
          if (!trigger) return;
          e.preventDefault();
          open();
        });
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && isOpen) close();
        });
      }
    }

    return {
      init, open, close,
      onLangChange() {
        const btnTxt = document.getElementById('v15DrawerBtnTxt');
        if (btnTxt) btnTxt.textContent = isZh() ? 'v1.1 规律与策略库' : 'v1.1 Laws & Strategies';
        if (isOpen) render();
      }
    };
  })();

  /* ==================== 7. BOOTSTRAP & PUBLIC API ==================== */
  function updateHeroHintLang() {
    const hintTxt = document.getElementById('v15HeroHintTxt');
    if (hintTxt) {
      hintTxt.textContent = isZh() ? '点击画布，向这个社会发送一条消息' : 'Click canvas to send a signal into this society';
    }
  }

  function initConsolePolish() {
    // 1. Immediately clear #v14HoverCard whenever view tabs switch so no faded ghost card ever lingers!
    const hideHoverCard = () => {
      const hc = document.getElementById('v14HoverCard');
      if (hc) hc.classList.remove('visible');
    };
    const origSwitch = window.switchTab;
    if (typeof origSwitch === 'function') {
      window.switchTab = function (...args) {
        hideHoverCard();
        const res = origSwitch.apply(this, args);
        if (args[0] === 'benchmarks') animateBenchmarkKpisOnce();
        return res;
      };
    }
    const origEnter = window.enterConsole;
    if (typeof origEnter === 'function') {
      window.enterConsole = function (...args) {
        hideHoverCard();
        return origEnter.apply(this, args);
      };
    }

    // 2. Smooth 600ms tabular-nums count-up on #benchKpis first reveal (respects prefers-reduced-motion)
    let benchAnimated = false;
    function animateBenchmarkKpisOnce() {
      if (benchAnimated || REDUCED) return;
      setTimeout(() => {
        const vals = Array.from(document.querySelectorAll('#benchKpis .kpi-val'));
        if (!vals.length) return;
        benchAnimated = true;
        vals.forEach(el => {
          const raw = (el.textContent || '').trim();
          const m = raw.match(/^([\d.]+)(.*)$/);
          if (!m) return;
          const target = parseFloat(m[1]), suffix = m[2];
          const dec = (m[1].split('.')[1] || '').length;
          const t0 = performance.now(), dur = 600;
          const step = (now) => {
            const u = easeOutCubic((now - t0) / dur);
            el.textContent = (target * u).toFixed(dec) + suffix;
            if (u < 1) requestAnimationFrame(step);
            else el.textContent = raw;
          };
          requestAnimationFrame(step);
        });
      }, 120);
    }
  }

  function boot() {
    initScrollProgress();
    initSubtleSpotlights();
    HeroField.init();
    Playground.init();
    BrainInspector.init();
    StudioDrawer.init();
    initConsolePolish();
    updateHeroHintLang();
  }

  window.SSINFRA_V15 = {
    boot,
    openStrategyDrawer: StudioDrawer.open,
    closeStrategyDrawer: StudioDrawer.close,
    triggerHeroDemoCascade: () => HeroField.triggerClickPropagation(
      (document.getElementById('introCanvas')?.clientWidth || 1200) * 0.66,
      (document.getElementById('introCanvas')?.clientHeight || 540) * 0.44
    ),
    onLangChange() {
      updateHeroHintLang();
      Playground.onLangChange();
      StudioDrawer.onLangChange();
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
