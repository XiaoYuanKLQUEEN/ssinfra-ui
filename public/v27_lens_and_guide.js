/* ============================================================================
 * ssinfra-ui v27.0 — Moving Optical / Liquid-Glass Lens Transition
 *                  & Standard Schema Pixel Guide + Interactive Visual Handbook
 * ----------------------------------------------------------------------------
 * Self-contained module (zero edits to index.html or v17_microworld_studio.js):
 *   1. window.V27_LENS  — GPU-accelerated 520ms optical liquid-glass lens +
 *                         spring iris pop-through when entering the console
 *                         from the Landing Hero (#introSplash / #introOverlay).
 *   2. window.V27_GUIDE — 16-bit animated Pixel Mentor researcher stage banner,
 *                         inline Good-vs-Bad comparison drawer, 1-click prompt
 *                         autofill & compile, and 4-tab Interactive Visual
 *                         Handbook Modal for Standard Schema (.v20-sc-wrap).
 * ============================================================================ */
(function () {
  'use strict';

  /* ==================== SHARED UTILITIES ==================== */

  function isZh() {
    if (window.STATE && window.STATE.lang) return window.STATE.lang !== 'en';
    return (document.documentElement.lang || 'zh').toLowerCase().startsWith('zh');
  }

  function bi(zh, en) {
    return isZh() ? zh : en;
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  /* ==========================================================================
   * FEATURE 1: MOVING OPTICAL / LIQUID-GLASS LENS TRANSITION (window.V27_LENS)
   * ========================================================================== */

  const Lens = (function createLensController() {
    let animating = false;
    let origEnterConsole = null;
    let safetyTimer = null;

    const lastPointer = { x: 0, y: 0, t: 0 };
    const trailPointer = { x: 0, y: 0, valid: false };

    function isIntroCurrentlyVisible() {
      if (window.STATE && typeof window.STATE.introVisible === 'boolean') {
        return window.STATE.introVisible === true;
      }
      const splash = document.getElementById('introSplash') || document.getElementById('introOverlay');
      return !!(splash && !splash.hidden && splash.offsetParent !== null);
    }

    // Track pointer click & subtle approach trail in capture phase
    document.addEventListener('pointerdown', (e) => {
      if (typeof e.clientX === 'number' && typeof e.clientY === 'number') {
        lastPointer.x = e.clientX;
        lastPointer.y = e.clientY;
        lastPointer.t = Date.now();
      }
    }, true);

    document.addEventListener('click', (e) => {
      if (typeof e.clientX === 'number' && typeof e.clientY === 'number' && (e.clientX !== 0 || e.clientY !== 0)) {
        lastPointer.x = e.clientX;
        lastPointer.y = e.clientY;
        lastPointer.t = Date.now();
      }
    }, true);

    document.addEventListener('pointermove', (e) => {
      if (!isIntroCurrentlyVisible()) return;
      trailPointer.x = e.clientX;
      trailPointer.y = e.clientY;
      trailPointer.valid = true;
    }, { passive: true });

    function resolveOrigin(opts) {
      const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;

      if (opts && typeof opts.x === 'number' && typeof opts.y === 'number') {
        return { cx: clamp(opts.x, 12, vw - 12), cy: clamp(opts.y, 12, vh - 12) };
      }

      if (Date.now() - lastPointer.t < 480 && (lastPointer.x > 0 || lastPointer.y > 0)) {
        return {
          cx: clamp(lastPointer.x, 12, vw - 12),
          cy: clamp(lastPointer.y, 12, vh - 12),
        };
      }

      const activeEl = document.activeElement;
      if (activeEl && activeEl !== document.body && typeof activeEl.getBoundingClientRect === 'function') {
        const r = activeEl.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh) {
          return {
            cx: clamp(r.left + r.width / 2, 12, vw - 12),
            cy: clamp(r.top + r.height / 2, 12, vh - 12),
          };
        }
      }

      return { cx: vw * 0.5, cy: vh * 0.5 };
    }

    function buildReticleTicksSvg() {
      const ticks = [];
      for (let i = 0; i < 12; i++) {
        const angle = (i * 30 * Math.PI) / 180;
        const major = i % 3 === 0;
        const r1 = major ? 33 : 35.5;
        const r2 = 40;
        const x1 = (42 + Math.cos(angle) * r1).toFixed(2);
        const y1 = (42 + Math.sin(angle) * r1).toFixed(2);
        const x2 = (42 + Math.cos(angle) * r2).toFixed(2);
        const y2 = (42 + Math.sin(angle) * r2).toFixed(2);
        ticks.push(
          `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${major ? '#1D4ED8' : '#0284C7'}" stroke-opacity="${major ? '0.82' : '0.45'}" stroke-width="${major ? '1.5' : '1'}" stroke-linecap="round"/>`
        );
      }
      return `<svg class="v27-lens-ticks" viewBox="0 0 84 84" aria-hidden="true">${ticks.join('')}</svg>`;
    }

    function cleanupStage(stage, introEl, consoleEl) {
      if (safetyTimer) {
        clearTimeout(safetyTimer);
        safetyTimer = null;
      }
      if (introEl) {
        try {
          if (typeof introEl.getAnimations === 'function') {
            introEl.getAnimations().forEach((a) => { try { a.cancel(); } catch (_) {} });
          }
        } catch (_) {}
        introEl.classList.remove('v27-hero-underlay');
        introEl.style.top = '';
        introEl.style.transform = '';
        introEl.style.transformOrigin = '';
        introEl.style.filter = '';
        introEl.style.opacity = '';
        if (window.STATE && window.STATE.introVisible === false) {
          introEl.hidden = true;
        }
      }
      if (consoleEl) {
        try {
          if (typeof consoleEl.getAnimations === 'function') {
            consoleEl.getAnimations().forEach((a) => { try { a.cancel(); } catch (_) {} });
          }
        } catch (_) {}
        consoleEl.classList.remove('v27-console-iris-active');
        consoleEl.style.clipPath = '';
        consoleEl.style.webkitClipPath = '';
        consoleEl.style.transform = '';
        consoleEl.style.transformOrigin = '';
        consoleEl.style.opacity = '';
      }
      if (stage && stage.parentNode) {
        stage.parentNode.removeChild(stage);
      }
      animating = false;
    }

    function trigger(opts = {}) {
      const revealFn = typeof opts.onReveal === 'function'
        ? opts.onReveal
        : () => {
            if (typeof origEnterConsole === 'function') {
              origEnterConsole(opts.tab ?? null, opts.role ?? null);
            }
          };

      if (prefersReducedMotion()) {
        revealFn();
        return;
      }
      if (animating) {
        return;
      }

      const introEl = document.getElementById('introSplash') || document.getElementById('introOverlay');
      const consoleEl = document.getElementById('consoleShell');

      if (!introEl || !consoleEl) {
        revealFn();
        return;
      }

      animating = true;

      const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      const { cx, cy } = resolveOrigin(opts);
      const maxRadius = Math.ceil(Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy))) + 36;
      const ringEndScale = Math.max(12, (maxRadius * 2.08) / 84);

      // Compute subtle glide entry vector for the moving reticle
      let startX = cx - 24;
      let startY = cy - 14;
      if (trailPointer.valid) {
        const dx = cx - trailPointer.x;
        const dy = cy - trailPointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 6 && dist < 240) {
          startX = cx - clamp(dx * 0.45, -34, 34);
          startY = cy - clamp(dy * 0.45, -24, 24);
        }
      }

      const prevScrollY = window.scrollY || window.pageYOffset || 0;

      // Remove any stale lens overlay just in case
      const existing = document.getElementById('v27LensStage');
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

      const stage = document.createElement('div');
      stage.id = 'v27LensStage';
      stage.setAttribute('aria-hidden', 'true');

      const wash = document.createElement('div');
      wash.className = 'v27-lens-wash';
      wash.style.background = `radial-gradient(circle at ${cx}px ${cy}px, rgba(224,242,254,0.22) 0%, rgba(244,247,250,0.06) 36%, rgba(15,23,42,0.08) 100%)`;

      const reticle = document.createElement('div');
      reticle.className = 'v27-lens-reticle';
      reticle.innerHTML = buildReticleTicksSvg();
      reticle.style.transform = `translate3d(${startX}px, ${startY}px, 0) scale(1.06)`;

      const irisRing = document.createElement('div');
      irisRing.className = 'v27-lens-iris-ring';
      irisRing.style.transform = `translate3d(${cx}px, ${cy}px, 0) scale(0.92)`;

      const echoRing = document.createElement('div');
      echoRing.className = 'v27-lens-echo-ring';
      echoRing.style.transform = `translate3d(${cx}px, ${cy}px, 0) scale(0.86)`;

      const glints = [];
      for (let i = 0; i < 8; i++) {
        const g = document.createElement('div');
        g.className = 'v27-lens-glint';
        const deg = i * 45 + 15;
        g.style.transform = `translate3d(${cx}px, ${cy}px, 0) rotate(${deg}deg) translateX(34px) scaleX(0.5)`;
        glints.push({ el: g, deg });
        stage.appendChild(g);
      }

      stage.appendChild(wash);
      stage.appendChild(echoRing);
      stage.appendChild(irisRing);
      stage.appendChild(reticle);
      document.body.appendChild(stage);

      // Fail-safe cleanup guarantee (never leaves DOM locked)
      safetyTimer = setTimeout(() => {
        cleanupStage(stage, introEl, consoleEl);
      }, 760);

      // PHASE 1 (0–110ms): Anticipation & Moving Lens Reticle glides onto (cx, cy) & compresses
      try {
        reticle.animate(
          [
            { transform: `translate3d(${startX}px, ${startY}px, 0) scale(1.08) rotate(-14deg)`, opacity: 0.25 },
            { transform: `translate3d(${cx}px, ${cy}px, 0) scale(1.0) rotate(0deg)`, opacity: 1, offset: 0.58 },
            { transform: `translate3d(${cx}px, ${cy}px, 0) scale(0.90) rotate(6deg)`, opacity: 1 },
          ],
          { duration: 110, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
        );
        wash.animate(
          [
            { opacity: 0 },
            { opacity: 0.85 },
          ],
          { duration: 110, easing: 'ease-out', fill: 'forwards' }
        );
      } catch (_) {
        // Fallback if Web Animations API unavailable
      }

      // PHASE 2 (110–370ms): "砰!" Spring Iris Pop-Through
      setTimeout(() => {
        try {
          // Execute real console entry synchronously before next paint
          revealFn();

          // Keep outgoing hero as pinned underlay for brief radial zoom-blur
          introEl.hidden = false;
          introEl.classList.add('v27-hero-underlay');
          introEl.style.top = `-${prevScrollY}px`;
          introEl.style.transformOrigin = `${cx}px ${cy + prevScrollY}px`;

          consoleEl.classList.add('v27-console-iris-active');
          consoleEl.style.transformOrigin = `${cx}px ${cy}px`;

          // Outgoing Hero radial zoom-blur
          introEl.animate(
            [
              { transform: 'scale(1)', filter: 'blur(0px)', opacity: 1 },
              { transform: 'scale(1.042)', filter: 'blur(4.5px)', opacity: 0.48 },
            ],
            { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
          );

          // Live Console Iris Pop-Through from (cx, cy)
          consoleEl.animate(
            [
              {
                clipPath: `circle(36px at ${cx}px ${cy}px)`,
                transform: 'scale(0.986)',
                opacity: 0.92,
              },
              {
                clipPath: `circle(${maxRadius}px at ${cx}px ${cy}px)`,
                transform: 'scale(0.988)',
                opacity: 0.96,
              },
            ],
            { duration: 260, easing: 'cubic-bezier(0.22, 1.18, 0.36, 1)', fill: 'forwards' }
          );

          // Reticle pops outward & dissolves into the expanding refractive ring
          reticle.animate(
            [
              { transform: `translate3d(${cx}px, ${cy}px, 0) scale(0.90)`, opacity: 1 },
              { transform: `translate3d(${cx}px, ${cy}px, 0) scale(2.6)`, opacity: 0 },
            ],
            { duration: 150, easing: 'cubic-bezier(0.22, 1.18, 0.36, 1)', fill: 'forwards' }
          );

          // Primary refractive outer ring expands with the iris
          irisRing.animate(
            [
              { transform: `translate3d(${cx}px, ${cy}px, 0) scale(0.90)`, opacity: 0.95 },
              { transform: `translate3d(${cx}px, ${cy}px, 0) scale(${(ringEndScale * 0.62).toFixed(2)})`, opacity: 0.65, offset: 0.55 },
              { transform: `translate3d(${cx}px, ${cy}px, 0) scale(${ringEndScale.toFixed(2)})`, opacity: 0 },
            ],
            { duration: 280, easing: 'cubic-bezier(0.22, 1.18, 0.36, 1)', fill: 'forwards' }
          );

          // Crisp secondary caustic echo ring
          echoRing.animate(
            [
              { transform: `translate3d(${cx}px, ${cy}px, 0) scale(0.84)`, opacity: 0.85 },
              { transform: `translate3d(${cx}px, ${cy}px, 0) scale(${(ringEndScale * 0.78).toFixed(2)})`, opacity: 0 },
            ],
            { duration: 300, delay: 24, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }
          );

          // Kinetic refractive glints around the "砰!" origin
          glints.forEach(({ el, deg }) => {
            el.animate(
              [
                { transform: `translate3d(${cx}px, ${cy}px, 0) rotate(${deg}deg) translateX(30px) scaleX(0.6)`, opacity: 0.95 },
                { transform: `translate3d(${cx}px, ${cy}px, 0) rotate(${deg}deg) translateX(96px) scaleX(1.35)`, opacity: 0 },
              ],
              { duration: 210, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }
            );
          });

          wash.animate(
            [
              { opacity: 0.85 },
              { opacity: 0 },
            ],
            { duration: 240, easing: 'ease-out', fill: 'forwards' }
          );
        } catch (_) {
          cleanupStage(stage, introEl, consoleEl);
          return;
        }

        // PHASE 3 (370–520ms): Crisp Focus Settle (scale 0.986 -> 1.0, opacity 0.92 -> 1.0)
        setTimeout(() => {
          try {
            // Cancel Phase 2 fill:forwards animations so clip-path NEVER sticks on tall scrolled pages
            try {
              if (typeof introEl.getAnimations === 'function') {
                introEl.getAnimations().forEach((a) => { try { a.cancel(); } catch (_) {} });
              }
              if (typeof consoleEl.getAnimations === 'function') {
                consoleEl.getAnimations().forEach((a) => { try { a.cancel(); } catch (_) {} });
              }
            } catch (_) {}

            // Immediately retire hero underlay once iris covers viewport
            introEl.classList.remove('v27-hero-underlay');
            introEl.style.top = '';
            introEl.style.transform = '';
            introEl.style.transformOrigin = '';
            introEl.style.filter = '';
            introEl.style.opacity = '';
            introEl.hidden = true;

            // Clear clip-path cleanly and settle crisp focus
            consoleEl.classList.remove('v27-console-iris-active');
            consoleEl.style.clipPath = '';
            consoleEl.style.webkitClipPath = '';

            const settleAnim = consoleEl.animate(
              [
                { transform: 'scale(0.988)', opacity: 0.95 },
                { transform: 'scale(1)', opacity: 1 },
              ],
              { duration: 150, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'none' }
            );

            stage.animate(
              [{ opacity: 1 }, { opacity: 0 }],
              { duration: 140, easing: 'ease-out', fill: 'forwards' }
            );

            settleAnim.onfinish = () => {
              try { settleAnim.cancel(); } catch (_) {}
              cleanupStage(stage, introEl, consoleEl);
            };
          } catch (_) {
            cleanupStage(stage, introEl, consoleEl);
          }
        }, 260);
      }, 110);
    }

    function installWrapper() {
      if (typeof window.enterConsole !== 'function') return false;
      if (window.enterConsole.__v27Wrapped) return true;

      origEnterConsole = window.enterConsole;
      const wrappedEnterConsole = function (tab = null, role = null) {
        if (isIntroCurrentlyVisible() && !prefersReducedMotion() && !animating) {
          trigger({
            tab,
            role,
            onReveal: () => origEnterConsole(tab, role),
          });
          return;
        }
        return origEnterConsole(tab, role);
      };
      wrappedEnterConsole.__v27Wrapped = true;
      window.enterConsole = wrappedEnterConsole;
      return true;
    }

    return {
      installWrapper,
      trigger,
      isAnimating: () => animating,
    };
  })();

  window.V27_LENS = {
    trigger: Lens.trigger,
    isAnimating: Lens.isAnimating,
  };


  /* ==========================================================================
   * FEATURE 2: STANDARD SCHEMA PIXEL GUIDE & INTERACTIVE VISUAL HANDBOOK
   * ========================================================================== */

  const DEFAULT_GOOD_PROMPT_ZH = '模拟三甲医院将门诊延长至21点后，120名患者与医护在患者家属群、科室医护群和医院公众号三个圈层中连续12期的演化：重点观测急诊拥挤率、患者平均等待时长、医护过劳率三条曲线，第4期上线40个夜间号源分流，并与不延长门诊的平行世界A做因果对比。';
  const DEFAULT_GOOD_PROMPT_EN = 'Simulate a tertiary hospital extending evening outpatient clinics to 9 PM over 12 ticks with 120 patients and clinicians across Patient-Family, Clinical-Team, and Hospital-Broadcast circles: track ER crowding rate, mean wait time, and clinician burnout, introduce 40 night-clinic slots at tick 4, and compare causally against baseline World A.';

  const INLINE_COMPARE_PAIRS = [
    {
      stepZh: '世界目标与指标',
      stepEn: 'World Goal & Metrics',
      badZh: '“模拟一下医院”',
      badEn: '"Simulate a hospital"',
      badWhyZh: '缺少干预措施、周期长度、观测指标与对照组，系统不知道要突出哪条演化曲线。',
      badWhyEn: 'No intervention, horizon, metrics, or baseline—the engine cannot know which curves matter.',
      goodZh: '“模拟三甲医院将门诊延长至21点后，急诊拥挤率、患者平均等待时长、医护过劳率三条曲线在12期内的变化，并与不延长门诊的平行世界A做对比”',
      goodEn: '"Simulate extending hospital outpatient hours to 9 PM over 12 ticks: track ER crowding, wait time, and staff burnout vs. baseline World A."',
      goodWhyZh: '时间范围（12期）+ 政策动作（延长门诊）+ 3 条可量化曲线 + 平行对照一目了然。',
      goodWhyEn: 'Clear horizon (12 ticks), policy lever, 3 quantitative metrics, and A/B baseline.',
      promptZh: DEFAULT_GOOD_PROMPT_ZH,
      promptEn: DEFAULT_GOOD_PROMPT_EN,
    },
    {
      stepZh: '社会圈层与关系',
      stepEn: 'Social Circles & Density',
      badZh: '“大家互相聊天”',
      badEn: '"Everyone chats with everyone"',
      badWhyZh: '所有人混成一锅粥，看不出熟人强关系、跨圈弱关系和官方广播的传播差异。',
      badWhyEn: 'Flat all-to-all chat hides echo chambers, weak-tie bridges, and official broadcast lag.',
      goodZh: '“设 3 个圈层：宿舍熟人小群（高密 80%）、小红书校园话题（KOL 星型 25%）、校方官微（高保真广播），跨圈桥接设 30%，第 4 期官方辟谣”',
      goodEn: '"3 circles: Dorm Cliques (80% density), Campus KOL Hub (25%), Official Broadcast (95% fidelity), 30% cross-circle bridges, official debunk at tick 4."',
      goodWhyZh: '真实还原多圈层重叠与桥接扩散，谣言爆发和辟谣拐点清晰可辨。',
      goodWhyEn: 'Captures realistic multiplex ties so rumor cascades and debunk inflection points pop out.',
      promptZh: '研究120名高校师生在12天内校园谣言的信任演化：设宿舍熟人小群（80%密度）、校园小红书话题（KOL星型25%）和官方通报广播三层圈层，跨圈桥接30%，第4天校方发布带证据辟谣通报，观测各圈层相信率曲线、跨圈级联峰值与信任回升拐点，并与不辟谣世界A做A/B对比。',
      promptEn: 'Study rumor trust evolution among 120 campus agents over 12 days across Dorm Cliques (80%), Campus KOL Hub (25%), and Official Broadcast with 30% cross-circle bridges; trigger an evidence-backed debunk on day 4, tracking belief curves, cascade peaks, and trust rebound vs. no-debunk World A.',
    },
    {
      stepZh: '机制规则与 A/B 对照',
      stepEn: 'Rules & A/B Control',
      badZh: '“加点规则，随便出个图”',
      badEn: '"Add some rules and plot anything"',
      badWhyZh: '没有具体触发条件和资源上限，且不做 A/B 对照，分不清变化是政策起效还是随机抖动。',
      badWhyEn: 'No triggers or quotas, and no A/B control—impossible to separate policy effect from noise.',
      goodZh: '“60 位车主竞争 18 个充电桩，第 4 期上线谷电补贴 +30 积分；固定种子开 A/B 对照，输出错峰采纳率、排队热力图与 ATE 净效应曲线”',
      goodEn: '"60 EV owners share 18 chargers; tick 4 adds off-peak subsidy (+30 pts). Fixed-seed A/B comparing off-peak adoption, queue heatmap, and ATE."',
      goodWhyZh: '资源约束 + 量化激励 + 同种子 A/B 对照，直接产出可复现的论文级因果结论。',
      goodWhyEn: 'Hard quota + quantified incentive + matched-seed A/B produces publication-grade causal ATE.',
      promptZh: '60位新能源车主在18个共享充电桩上限下连续10天博弈，设业主微信群、高通勤车主群与物业公告栏三个圈层，第4天上线峰谷电价补贴（错峰充电+30积分、晚高峰超时占用扣分），固定随机种子开启平行世界A/B对照，重点观测错峰采纳率曲线、晚高峰排队热力图、邻里信任拐点与A/B净效应。',
      promptEn: '60 EV owners compete for 18 shared chargers over 10 days across Resident Group, Heavy-Commuter Circle, and Property Bulletin; on day 4 launch off-peak pricing subsidy (+30 pts) and overtime penalty; fixed-seed A/B tracking off-peak adoption, queue heatmap, neighbor trust, and causal ATE.',
    },
  ];

  const FIVE_STEP_GOOD_BAD = [
    {
      stepNo: 'Step 1',
      titleZh: '世界目标与观测曲线',
      titleEn: 'World Goal & Target Curves',
      badZh: '“模拟一下医院”',
      badEn: '"Simulate a hospital"',
      badWhyZh: '太宽泛：没有说明医院实行什么新政策、跑几天、以及最后要观察哪几条关键指标，编译后只能给出泛泛的默认设置。',
      badWhyEn: 'Too vague: no policy intervention, duration, or target metrics, leaving the compiler to guess.',
      goodZh: '“模拟三甲医院将门诊延长至21点后，急诊拥挤率、患者平均等待时长、医护过劳率三条曲线在12期内的变化，并与不延长门诊的平行世界A做对比”',
      goodEn: '"Simulate extending tertiary hospital outpatient hours to 9 PM over 12 ticks: track ER crowding rate, mean patient wait time, and clinician burnout vs. baseline World A."',
      goodWhyZh: '一次性明确了场景主体、政策杠杆、3 条定量观测指标、12 期窗口和 A/B 平行基线，系统能精准自动填充全部 5 步。',
      goodWhyEn: 'Specifies domain, policy lever, 3 quantitative observables, 12-tick window, and A/B baseline in one crisp sentence.',
      promptZh: DEFAULT_GOOD_PROMPT_ZH,
      promptEn: DEFAULT_GOOD_PROMPT_EN,
    },
    {
      stepNo: 'Step 2',
      titleZh: '人口数据与抽样',
      titleEn: 'Population & Sampling',
      badZh: '“随便选100人”',
      badEn: '"Pick 100 random people"',
      badWhyZh: '忽略了人群异质性（年龄、慢性病需求、通勤压力、收入或职业角色），导致不同亚组的政策响应差异被平均掉。',
      badWhyEn: 'Ignores demographic & role heterogeneity, washing out subgroup policy responses.',
      goodZh: '“从 2026 合成人口基准库分层抽取 120 人（覆盖 18–75 岁慢性病老年群体、上班族患者与医院医护三类核心人群），试点验证通过后再扩至 500 人”',
      goodEn: '"Stratified sample of 120 agents from the 2026 synthetic PersonDB (seniors with chronic needs, working commuters, and clinicians), validated at N=120 before scaling to 500."',
      goodWhyZh: '按研究问题精准锁定人群切面并遵循“小样本试点 → 大样本复现”最佳实践，兼顾科学代表性与运行速度。',
      goodWhyEn: 'Aligns cohort strata to the research question and follows pilot-then-scale best practice.',
      promptZh: '从2026合成人口库分层抽取120人（包含慢性病老年群体、晚归上班族患者与三甲医院医护三类画像），模拟延长夜间门诊至21点后12期内的急诊拥挤率、平均等待时长与医护疲劳度变化，并与不延长门诊的平行世界A做对比。',
      promptEn: 'Stratified sample of 120 agents from 2026 PersonDB (chronic-care seniors, late-shift commuters, hospital clinicians) simulating 12 ticks of extended 9 PM outpatient clinic, tracking ER crowding, wait time, and staff fatigue vs. baseline World A.',
    },
    {
      stepNo: 'Step 3',
      titleZh: '社会圈层与交流密度',
      titleEn: 'Social Circles & Cross-Circle Density',
      badZh: '“大家互相聊天”',
      badEn: '"Everyone chats freely"',
      badWhyZh: '单圈 100% 全连接在现实中几乎不存在，既看不到信息茧房，也测不出口碑或谣言跨圈桥接的滞后效应。',
      badWhyEn: 'A single 100%-connected pool eliminates echo chambers, bridge nodes, and realistic propagation lag.',
      goodZh: '“设 3 个异质圈层：① 患者家属群（熟人小团体 80% 密度）、② 科室医护群（小世界 55%）、③ 医院官方公众号（广播 95% 保真），跨圈桥接密度 25%”',
      goodEn: '"3 heterogeneous circles: Patient-Family Cliques (80% density), Clinical Small-World (55%), Official Hospital Broadcast (95% fidelity), with 25% cross-circle bridging."',
      goodWhyZh: '每个圈层都会映射为模拟世界里的独立空间房子，强关系 + 弱关系 + 广播三层并存，传播路径直观可见。',
      goodWhyEn: 'Each circle becomes a spatial building in the microworld, revealing realistic multi-layer diffusion.',
      promptZh: '模拟120名患者与医护在3个异质圈层中的12期演化：患者家属群（熟人小团体80%密度）、科室医护群（小世界55%密度）、医院官方公众号（一对多广播95%保真），跨圈桥接密度25%；第4期宣布延长门诊至21点，观测急诊分流率与跨圈口碑扩散速度，并与基线A对照。',
      promptEn: 'Simulate 120 patients & clinicians over 12 ticks across 3 circles: Patient-Family Cliques (80%), Clinical Small-World (55%), Official Hospital Broadcast (95% fidelity), 25% cross-circle bridges; announce 9 PM clinic extension at tick 4 and compare ER diversion & word-of-mouth vs. World A.',
    },
    {
      stepNo: 'Step 4',
      titleZh: '核心交互机制与规则',
      titleEn: 'Interaction Mechanisms & Quotas',
      badZh: '“加点规则”',
      badEn: '"Add some rules"',
      badWhyZh: '缺乏“何时触发、受什么上限约束、结果怎样奖惩”的机制描述，AI 市民只能泛泛发言，无法形成真实的排队拥堵或制度博弈。',
      badWhyEn: 'Without triggers, quotas, or payoff feedback, agents only chat and never form queues or strategic trade-offs.',
      goodZh: '“启用排队分诊机制（K2）与 40 个夜间号源上限：第 4 期起若急诊等待超 45 分钟，轻症患者按 60% 概率分流至夜间门诊，医护连班超 2 期疲劳度 +15%”',
      goodEn: '"Enable Queue Triage (K2) with a 40-slot night quota: from tick 4, if ER wait > 45 min, mild cases divert to night clinic (60% propensity); staff working >2 consecutive shifts gain +15% fatigue."',
      goodWhyZh: '清晰定义了触发阈值、有限资源名额与量化正负反馈，后端可直接编译为可验证的 K 内核与确定性状态转移。',
      goodWhyEn: 'Defines explicit thresholds, hard quota, and measurable feedback that compile cleanly into deterministic K-kernels.',
      promptZh: '模拟120名患者与医护在12期内的医院夜间门诊分流实验：启用排队分诊机制K2与40个夜间号源上限，第4期起若急诊等待超45分钟则轻症患者分流至21点夜间门诊，医护连续排班超2期疲劳度上升15%，观测急诊拥挤率、等待时长与医护过劳率并与不延长门诊世界A做对照。',
      promptEn: 'Simulate 120 patients & staff over 12 ticks using Queue Triage K2 with 40 night-clinic slots: from tick 4, ER waits >45 min divert mild cases to 9 PM clinic while staff >2 shifts gain +15% fatigue; track ER crowding, wait time, and burnout vs. World A.',
    },
    {
      stepNo: 'Step 5',
      titleZh: '观测图表与平行对照',
      titleEn: 'Observables & Parallel A/B Worlds',
      badZh: '“随便出个图”',
      badEn: '"Output any chart"',
      badWhyZh: '只看单一世界的随机折线图，无法回答“如果没有这项政策，世界原本会怎样”，难以支撑严谨的因果推断。',
      badWhyEn: 'A single-world line chart cannot answer the counterfactual—what would have happened without the policy?',
      goodZh: '“固定随机种子并开启平行世界 A/B：世界 A 维持 17 点停诊，世界 B 第 4 期延长至 21 点，输出急诊拥挤曲线、等待热力图、A/B 净效应（ATE/DiD）与个体思考回放”',
      goodEn: '"Lock root seed and enable Parallel World A/B: World A closes at 5 PM, World B extends to 9 PM at tick 4; output ER crowding curve, wait heatmap, causal ATE/DiD diff, and individual CoT replay."',
      goodWhyZh: '同一批人、同一圈层、同一种子下仅改变单一政策变量，直接给出干净的因果净效应（ATE / DiD）与微观心路证据。',
      goodWhyEn: 'Identical agents, circles, and seed isolate the single policy lever for clean ATE/DiD and micro CoT evidence.',
      promptZh: DEFAULT_GOOD_PROMPT_ZH,
      promptEn: DEFAULT_GOOD_PROMPT_EN,
    },
  ];

  const THREE_RECIPES = [
    {
      id: 'recipe_health',
      domainClass: 'health',
      domainZh: '范例 A · 公共卫生',
      domainEn: 'Recipe A · Public Health',
      titleZh: '三甲医院延长夜间门诊与急诊分流对照实验',
      titleEn: 'Tertiary Hospital Night-Clinic Extension & ER Diversion A/B',
      stepsZh: [
        { k: 'Step 1', v: '12 期窗口 · 观测急诊拥挤、等待时长与医护过劳' },
        { k: 'Step 2', v: '120 人分层抽样（慢病老人 + 上班族患者 + 医护）' },
        { k: 'Step 3', v: '家属群(80%) + 医护群(55%) + 公众号广播，跨圈 25%' },
        { k: 'Step 4', v: 'K2 排队分诊 + 40 夜间号源上限 + 连班疲劳规则' },
        { k: 'Step 5', v: '第 4 期延至 21 点 · 平行世界 A/B 净效应对照' },
      ],
      stepsEn: [
        { k: 'Step 1', v: '12 ticks · ER crowding, wait time & clinician burnout' },
        { k: 'Step 2', v: '120 stratified agents (seniors, commuters, staff)' },
        { k: 'Step 3', v: 'Family (80%) + Staff (55%) + Broadcast, 25% bridge' },
        { k: 'Step 4', v: 'K2 Queue triage + 40 night slots + shift fatigue' },
        { k: 'Step 5', v: 'Tick 4 9 PM policy · Matched-seed World A/B ATE' },
      ],
      curvesZh: ['急诊拥挤率曲线', '患者平均等待热力图', '医护过劳率', 'A/B 净效应 (ATE)'],
      curvesEn: ['ER Crowding Curve', 'Wait-Time Heatmap', 'Clinician Burnout', 'Causal A/B ATE'],
      promptZh: DEFAULT_GOOD_PROMPT_ZH,
      promptEn: DEFAULT_GOOD_PROMPT_EN,
    },
    {
      id: 'recipe_media',
      domainClass: 'media',
      domainZh: '范例 B · 舆论传播',
      domainEn: 'Recipe B · Media & Rumors',
      titleZh: '校园 / 小红书谣言爆发与第 4 期官方辟谣的信任演化',
      titleEn: 'Campus / Social-Feed Rumor Cascade & Day-4 Official Debunk',
      stepsZh: [
        { k: 'Step 1', v: '12 天窗口 · 观测谣言相信率、级联峰值与信任回升' },
        { k: 'Step 2', v: '120 名高校师生（本科生、研究生、教职工混合）' },
        { k: 'Step 3', v: '宿舍熟人团(80%) + 小红书 KOL 星型(25%) + 官微广播' },
        { k: 'Step 4', v: 'K8 传播核 · 零资产纯社会研究 · S1/S2 快慢思考' },
        { k: 'Step 5', v: '第 4 天官方带证据辟谣 · 对比不辟谣平行世界 A' },
      ],
      stepsEn: [
        { k: 'Step 1', v: '12 days · Belief rate, cascade peak & trust rebound' },
        { k: 'Step 2', v: '120 campus agents (undergrads, grads, faculty)' },
        { k: 'Step 3', v: 'Dorm Cliques (80%) + KOL Hub (25%) + Official Feed' },
        { k: 'Step 4', v: 'K8 Contagion · Zero-asset social study · S1/S2' },
        { k: 'Step 5', v: 'Day-4 evidence debunk vs. no-debunk World A' },
      ],
      curvesZh: ['各圈层相信率曲线', '跨圈级联峰值', '极化回音室指数', '信任回升拐点'],
      curvesEn: ['Circle Belief Curves', 'Cross-Circle Cascade', 'Polarization Index', 'Trust Rebound'],
      promptZh: '研究120名高校师生在12天内校园小红书谣言爆发与官方辟谣的信任演化：设宿舍熟人小群（80%密度）、小红书校园话题（KOL星型25%密度）与校方官微广播（95%保真）三个圈层，跨圈桥接30%，启用K8传播核并保持零资产纯社会研究；第4天校方发布带核查证据的辟谣通报，观测各圈层相信率曲线、跨圈级联峰值、回音室极化度与信任回升拐点，并与不辟谣的平行世界A做A/B对比。',
      promptEn: 'Study rumor cascade & official debunk among 120 campus agents over 12 days across Dorm Cliques (80%), Social-Feed KOL Hub (25%), and Official Broadcast (95% fidelity) with 30% cross-circle bridges; use K8 contagion (zero-asset study); release evidence-backed debunk on day 4, tracking circle belief curves, cascade peak, echo-chamber polarization, and trust rebound vs. no-debunk World A.',
    },
    {
      id: 'recipe_energy',
      domainClass: 'energy',
      domainZh: '范例 C · 能源与经济',
      domainEn: 'Recipe C · Energy & Econ',
      titleZh: '居民新能源汽车峰谷电价补贴与错峰充电扩散',
      titleEn: 'Residential EV Time-of-Use Subsidy & Off-Peak Charging Diffusion',
      stepsZh: [
        { k: 'Step 1', v: '10 天博弈 · 观测错峰采纳率、排队清零与邻里信任' },
        { k: 'Step 2', v: '60 位社区新能源车主（高通勤刚需 vs 弹性居家）' },
        { k: 'Step 3', v: '业主微信群(65%) + 同楼栋邻里(80%) + 物业公告栏' },
        { k: 'Step 4', v: 'K2 排队 + 18 共享桩上限 + 夜间谷电 +30 积分激励' },
        { k: 'Step 5', v: '第 4 天上线峰谷补贴 · A/B 对照无补贴基线世界 A' },
      ],
      stepsEn: [
        { k: 'Step 1', v: '10 days · Off-peak adoption, queue clearing & trust' },
        { k: 'Step 2', v: '60 EV owners (heavy commuters vs. flexible home)' },
        { k: 'Step 3', v: 'Resident Group (65%) + Building (80%) + Bulletin' },
        { k: 'Step 4', v: 'K2 Queue + 18 charger cap + off-peak +30 pts' },
        { k: 'Step 5', v: 'Day-4 ToU subsidy vs. no-subsidy World A' },
      ],
      curvesZh: ['错峰采纳率曲线', '晚高峰排队热力图', '邻里信任拐点', 'A/B 净效应 (DiD)'],
      curvesEn: ['Off-Peak Adoption', 'Peak Queue Heatmap', 'Neighbor Trust', 'A/B DiD Effect'],
      promptZh: '60位新能源车主在18个共享充电桩上限下连续10天博弈，设业主微信群（65%小世界）、同楼栋邻里（80%熟人团）与物业公告栏广播三个圈层，跨圈密度35%；第4天上线居民峰谷电价补贴（夜间谷电错峰充电+30积分、晚高峰超时占用扣分），固定随机种子开启平行世界A/B对照，观测错峰采纳率曲线、晚高峰排队拥堵热力图、邻里信任拐点与A/B净效应。',
      promptEn: '60 EV owners compete for 18 shared chargers over 10 days across Resident Group (65% small-world), Building Neighbors (80% cliques), and Property Bulletin with 35% cross-circle bridges; on day 4 launch Time-of-Use off-peak subsidy (+30 pts off-peak, peak overtime penalty); fixed-seed A/B tracking off-peak adoption, queue heatmap, neighbor trust, and causal DiD.',
    },
  ];

  /* -------------------- 16-BIT PIXEL MENTOR RESEARCHER -------------------- */

  const MENTOR_PALETTE = {
    o: '#0F172A', // crisp obsidian outline
    h: '#1E293B', // hair & shoes
    H: '#475569', // hair highlight
    s: '#FDE6D0', // warm skin
    d: '#F2C5A4', // skin shadow
    p: '#F472B6', // cheerful blush
    e: '#0F172A', // pupil
    g: '#1D4ED8', // glasses frame & cobalt accents
    G: '#BAE6FD', // glasses lens sheen
    w: '#FFFFFF', // crisp white lab coat
    c: '#E2E8F0', // lab coat shadow
    t: '#0F766E', // teal lab badge
    a: '#F59E0B', // amber badge clip / sparkle
    k: '#B45309', // pointer stick wood
    K: '#0284C7', // pointer tip highlight
    n: '#334155', // trousers
  };

  // Hand-crafted 16x22 pixel sprites for our Pixel Mentor Researcher
  // Features: glasses (g/G), white lab coat (w/c), cobalt collar (g), teal+gold lab badge (t/a)
  const MENTOR_SPRITES = {
    idle: [
      '.....oooooo.....',
      '....ohHHHHho....',
      '...ohhhHHhhho...',
      '...ohoooooooh...',
      '...osssssssso...',
      '..ogGegssgGego..',
      '..ogggssssgggo..',
      '...ospddddpso...',
      '....osssssso....',
      '...oowgwwgwoo...',
      '..owwwgwwgwwwo..',
      '..owwwgwwtawwo..',
      '..oswwgwwtwwso..',
      '..oowwcwwcwwoo..',
      '...owwcwwcwwo...',
      '...owwcwwcwwo...',
      '...oonnooonno...',
      '....onno.onno...',
      '....onno.onno...',
      '...ohHho.ohHho..',
      '...ooooo.ooooo..',
      '................',
    ],
    blink: [
      '.....oooooo.....',
      '....ohHHHHho....',
      '...ohhhHHhhho...',
      '...ohoooooooh...',
      '...osssssssso...',
      '..ogggssssgggo..',
      '..ogooossooogo..',
      '...ospddddpso...',
      '....osssssso....',
      '...oowgwwgwoo...',
      '..owwwgwwgwwwo..',
      '..owwwgwwtawwo..',
      '..oswwgwwtwwso..',
      '..oowwcwwcwwoo..',
      '...owwcwwcwwo...',
      '...owwcwwcwwo...',
      '...oonnooonno...',
      '....onno.onno...',
      '....onno.onno...',
      '...ohHho.ohHho..',
      '...ooooo.ooooo..',
      '................',
    ],
    lookRight: [
      '.....oooooo.....',
      '....ohHHHHho....',
      '...ohhhHHhhho...',
      '...ohoooooooh...',
      '...osssssssso...',
      '..ogGegssgGego..',
      '..ogGegssgGego..',
      '...osspdddspo...',
      '....osssssso....',
      '...oowgwwgwoo...',
      '..owwwgwwgwwwo..',
      '..owwwgwwtawwo..',
      '..oswwgwwtwwso..',
      '..oowwcwwcwwoo..',
      '...owwcwwcwwo...',
      '...owwcwwcwwo...',
      '...oonnooonno...',
      '....onno.onno...',
      '....onno.onno...',
      '...ohHho.ohHho..',
      '...ooooo.ooooo..',
      '................',
    ],
    walkA: [
      '.....oooooo.....',
      '....ohHHHHho....',
      '...ohhhHHhhho...',
      '...ohoooooooh...',
      '...osssssssso...',
      '..ogGegssgGego..',
      '..ogggssssgggo..',
      '...ospddddpso...',
      '....osssssso....',
      '...oowgwwgwoo...',
      '..owwwgwwgwwwo..',
      '.oswwwgwwtawwo..',
      '..oowwgwwtwwso..',
      '...owwcwwcwwoo..',
      '...owwcwwcwwo...',
      '...oonnooonno...',
      '..onno....onno..',
      '..onno....onno..',
      '.ohHho....ohHho.',
      '.ooooo....ooooo.',
      '................',
      '................',
    ],
    walkB: [
      '................',
      '.....oooooo.....',
      '....ohHHHHho....',
      '...ohhhHHhhho...',
      '...ohoooooooh...',
      '...osssssssso...',
      '..ogGegssgGego..',
      '..ogggssssgggo..',
      '...ospddddpso...',
      '....osssssso....',
      '...oowgwwgwoo...',
      '..owwwgwwgwwwo..',
      '..owwwgwwtawwso.',
      '..oswwgwwtwwso..',
      '...owwcwwcwwo...',
      '...owwcwwcwwo...',
      '....oonnnooo....',
      '....onno.onno...',
      '...ohHho.ohHho..',
      '...ooooo.ooooo..',
      '................',
      '................',
    ],
    point: [
      '.....oooooo.....',
      '....ohHHHHho....',
      '...ohhhHHhhho...',
      '...ohoooooooh...',
      '...osssssssso...',
      '..ogGegssgGego..',
      '..ogggssssgggo..',
      '...ospddddpso...',
      '....osssssso....',
      '...oowgwwgwoo...',
      '..owwwgwwgwwwo..',
      '..owwwgwwtawwsoo',
      '..oswwgwwtwwwoo.',
      '..oowwcwwcwwo...',
      '...owwcwwcwwo...',
      '...owwcwwcwwo...',
      '...oonnooonno...',
      '....onno.onno...',
      '....onno.onno...',
      '...ohHho.ohHho..',
      '...ooooo.ooooo..',
      '................',
    ],
    wave: [
      '.....oooooo.....',
      '....ohHHHHho....',
      '...ohhhHHhhho...',
      '...ohoooooooh..o',
      '...osssssssso.os',
      '..ogGegssgGegoso',
      '..ogggssssgggwo.',
      '...ospddddpswo..',
      '....osssssswo...',
      '...oowgwwgwwo...',
      '..owwwgwwgwwo...',
      '..owwwgwwtawo...',
      '..oswwgwwtwwo...',
      '..oowwcwwcwwo...',
      '...owwcwwcwwo...',
      '...owwcwwcwwo...',
      '...oonnooonno...',
      '....onno.onno...',
      '....onno.onno...',
      '...ohHho.ohHho..',
      '...ooooo.ooooo..',
      '................',
    ],
    cheer: [
      'o....oooooo....o',
      'so..ohHHHHho..os',
      'oso.ohhhHHhh.oso',
      '.owoohooooohoow.',
      '..owossssssowo..',
      '..ogGegssgGego..',
      '..ogggssssgggo..',
      '...ospddddpso...',
      '....osssssso....',
      '...oowgwwgwoo...',
      '...owwgwwgwwo...',
      '...owwgwwtawo...',
      '...owwgwwtwwo...',
      '...owwcwwcwwo...',
      '...owwcwwcwwo...',
      '...oonnooonno...',
      '..onno....onno..',
      '..ohHho..ohHho..',
      '..ooooo..ooooo..',
      '................',
      '................',
      '................',
    ],
  };

  function bakeSpriteCanvas(rows) {
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 22;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.' || !MENTOR_PALETTE[ch]) continue;
        g.fillStyle = MENTOR_PALETTE[ch];
        g.fillRect(x, y, 1, 1);
      }
    }
    return c;
  }

  const BAKED_SPRITES = {};
  Object.keys(MENTOR_SPRITES).forEach((k) => {
    BAKED_SPRITES[k] = bakeSpriteCanvas(MENTOR_SPRITES[k]);
  });

  /* -------------------- GUIDE CONTROLLER STATE -------------------- */

  const Guide = (function createGuideController() {
    const CANVAS_W = 160;
    const CANVAS_H = 84;
    const FLOOR_Y = 74;
    const TARGET_X = 68;

    let collapsed = false;
    try {
      collapsed = sessionStorage.getItem('ssinfra_v27_guide_collapsed') === '1';
    } catch (_) {}

    const state = {
      compareOpen: false,
      modalOpen: false,
      modalTab: 'overview',
      hasPlayedEntrance: false,
      mode: 'entrance', // 'entrance' | 'idle' | 'celebrate' | 'wave'
      modeStart: 0,
      celebrateUntil: 0,
      waveUntil: 0,
      nextBlinkAt: 0,
      blinkUntil: 0,
      particles: [],
      dust: [],
    };

    let activeRafId = null;
    let activeCanvas = null;
    let observer = null;
    let mountQueued = false;

    function stopRaf() {
      if (activeRafId != null) {
        cancelAnimationFrame(activeRafId);
        activeRafId = null;
      }
    }

    function spawnSparkles(cx, cy, count = 12) {
      const colors = ['#1D4ED8', '#0284C7', '#0F766E', '#F59E0B', '#60A5FA'];
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const spd = 24 + Math.random() * 44;
        state.particles.push({
          x: cx + (Math.random() - 0.5) * 14,
          y: cy + (Math.random() - 0.5) * 10,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 26,
          size: i % 3 === 0 ? 3 : 2,
          color: colors[i % colors.length],
          life: 0,
          maxLife: 0.55 + Math.random() * 0.45,
        });
      }
    }

    function spawnDust(x, y) {
      state.dust.push({
        x,
        y,
        vx: -12 - Math.random() * 14,
        vy: -6 - Math.random() * 8,
        life: 0,
        maxLife: 0.36,
      });
    }

    function celebrate() {
      const now = performance.now();
      state.mode = 'celebrate';
      state.modeStart = now;
      state.celebrateUntil = now + 1550;
      spawnSparkles(TARGET_X + 18, FLOOR_Y - 38, 16);
      ensureRafRunning();
    }

    function waveHello() {
      const now = performance.now();
      if (now < state.celebrateUntil) return;
      state.mode = 'wave';
      state.modeStart = now;
      state.waveUntil = now + 950;
      spawnSparkles(TARGET_X + 26, FLOOR_Y - 48, 6);
      ensureRafRunning();
    }

    function drawStageBackground(ctx) {
      // Crisp studio floor & subtle architectural grid
      ctx.fillStyle = '#F4F7FA';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Soft blueprint sky band
      ctx.fillStyle = '#EDF3FA';
      ctx.fillRect(0, 0, CANVAS_W, FLOOR_Y);

      // Subtle drafting dots
      ctx.fillStyle = 'rgba(15, 23, 42, 0.06)';
      for (let gx = 10; gx < CANVAS_W; gx += 16) {
        for (let gy = 10; gy < FLOOR_Y - 4; gy += 16) {
          ctx.fillRect(gx, gy, 1, 1);
        }
      }

      // Miniature pixel whiteboard / chart easel on the left
      const bx = 10;
      const by = 22;
      // Easel legs
      ctx.fillStyle = '#64748B';
      ctx.fillRect(bx + 7, by + 28, 2, 24);
      ctx.fillRect(bx + 29, by + 28, 2, 24);
      // Board frame
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(bx, by, 38, 30);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(bx + 2, by + 2, 34, 26);
      // Tiny chart axes inside board
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(bx + 5, by + 23, 28, 1);
      ctx.fillRect(bx + 5, by + 6, 1, 18);
      // Tiny World A (cobalt) & World B (teal) pixel curves
      const curveA = [[7, 20], [11, 18], [15, 14], [19, 12], [23, 13], [27, 15], [31, 16]];
      const curveB = [[7, 20], [11, 19], [15, 17], [19, 18], [23, 19], [27, 21], [31, 21]];
      ctx.fillStyle = '#1D4ED8';
      curveA.forEach(([px, py]) => ctx.fillRect(bx + px, by + py, 2, 2));
      ctx.fillStyle = '#0F766E';
      curveB.forEach(([px, py]) => ctx.fillRect(bx + px, by + py, 2, 2));

      // Ground floor hairline
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(0, FLOOR_Y, CANVAS_W, 1);
      ctx.fillStyle = '#E8EFF6';
      ctx.fillRect(0, FLOOR_Y + 1, CANVAS_W, CANVAS_H - FLOOR_Y - 1);

      // Tiny arrow indicator on the far right edge pointing toward speech bubble
      ctx.fillStyle = 'rgba(29, 78, 216, 0.25)';
      ctx.fillRect(146, 40, 6, 2);
      ctx.fillRect(150, 38, 2, 6);
      ctx.fillRect(152, 40, 2, 2);
    }

    function drawPointerStick(ctx, handX, handY, angleOffset) {
      // Pixelated wooden pointer stick with cobalt indicator tip pointing right-up
      const len = 24;
      const dx = Math.cos(angleOffset) * len;
      const dy = Math.sin(angleOffset) * len;
      const steps = 12;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = Math.round(handX + dx * t);
        const py = Math.round(handY + dy * t);
        ctx.fillStyle = i >= steps - 2 ? '#1D4ED8' : (i === 0 ? '#0F172A' : '#B45309');
        ctx.fillRect(px, py, 2, 2);
      }
      // Subtle glow pixel at tip
      const tx = Math.round(handX + dx);
      const ty = Math.round(handY + dy);
      ctx.fillStyle = '#0284C7';
      ctx.fillRect(tx + 2, ty - 1, 2, 2);
    }

    function drawMiniCue(ctx, x, y, type, now) {
      const floatY = Math.round(Math.sin(now / 260) * 1.5);
      const bx = Math.round(x);
      const by = Math.round(y + floatY);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(bx, by, 14, 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(bx + 1, by + 1, 12, 10);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(bx + 3, by + 12, 3, 2);

      if (type === '!') {
        ctx.fillStyle = '#1D4ED8';
        ctx.fillRect(bx + 6, by + 2, 2, 5);
        ctx.fillRect(bx + 6, by + 8, 2, 2);
      } else if (type === 'ok') {
        ctx.fillStyle = '#0F766E';
        ctx.fillRect(bx + 3, by + 6, 2, 2);
        ctx.fillRect(bx + 5, by + 8, 2, 2);
        ctx.fillRect(bx + 7, by + 6, 2, 2);
        ctx.fillRect(bx + 9, by + 4, 2, 2);
      } else {
        // mini book icon
        ctx.fillStyle = '#1D4ED8';
        ctx.fillRect(bx + 3, by + 3, 8, 6);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(bx + 4, by + 4, 2, 4);
        ctx.fillRect(bx + 8, by + 4, 2, 4);
      }
    }

    let lastTickTime = 0;

    function renderFrame(now) {
      activeRafId = null;
      if (!activeCanvas || !document.body.contains(activeCanvas)) return;
      if (collapsed || document.hidden || activeCanvas.offsetParent === null) return;

      const dt = lastTickTime ? Math.min(0.05, (now - lastTickTime) / 1000) : 0.016;
      lastTickTime = now;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const wantW = Math.round(CANVAS_W * dpr);
      const wantH = Math.round(CANVAS_H * dpr);
      if (activeCanvas.width !== wantW || activeCanvas.height !== wantH) {
        activeCanvas.width = wantW;
        activeCanvas.height = wantH;
      }

      const ctx = activeCanvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.imageSmoothingEnabled = false;

      drawStageBackground(ctx);

      if (!state.modeStart) state.modeStart = now;
      if (!state.nextBlinkAt) state.nextBlinkAt = now + 2600;

      let mx = TARGET_X;
      let jumpY = 0;
      let scaleX = 1;
      let scaleY = 1;
      let spriteKey = 'idle';
      let showPointer = false;
      let pointerAngle = -0.22;
      let cueType = 'book';

      if (prefersReducedMotion()) {
        state.mode = 'idle';
        state.hasPlayedEntrance = true;
        spriteKey = 'point';
        showPointer = true;
      } else if (state.mode === 'celebrate' && now < state.celebrateUntil) {
        const el = (now - state.modeStart) / 1000;
        // Double victory hop!
        const hopPhase = (el * 3.1) % 1;
        jumpY = -Math.sin(hopPhase * Math.PI) * 14;
        if (hopPhase < 0.14 || hopPhase > 0.88) {
          scaleX = 1.08;
          scaleY = 0.92;
        } else {
          scaleX = 0.96;
          scaleY = 1.05;
        }
        spriteKey = 'cheer';
        cueType = 'ok';
        if (Math.random() < 0.16) {
          spawnSparkles(mx + 18, FLOOR_Y - 38 + jumpY, 2);
        }
      } else if (state.mode === 'celebrate' && now >= state.celebrateUntil) {
        state.mode = 'idle';
        state.modeStart = now;
      } else if (state.mode === 'wave' && now < state.waveUntil) {
        const el = (now - state.modeStart) / 1000;
        jumpY = -Math.abs(Math.sin(el * Math.PI * 2.2)) * 6;
        spriteKey = Math.floor(el * 7) % 2 === 0 ? 'wave' : 'idle';
        cueType = '!';
      } else if (state.mode === 'wave' && now >= state.waveUntil) {
        state.mode = 'idle';
        state.modeStart = now;
      } else if (state.mode === 'entrance') {
        const el = (now - state.modeStart) / 1000;
        if (el < 0.72) {
          // Run in from left edge
          const t = clamp(el / 0.72, 0, 1);
          const eased = 1 - Math.pow(1 - t, 2.2);
          mx = -24 + (TARGET_X + 24) * eased;
          spriteKey = Math.floor(el * 12) % 2 === 0 ? 'walkA' : 'walkB';
          if (Math.random() < 0.28) spawnDust(mx + 10, FLOOR_Y - 1);
          cueType = '!';
        } else if (el < 1.15) {
          // Cheerful little hop!
          const ht = (el - 0.72) / 0.43;
          jumpY = -Math.sin(ht * Math.PI) * 13;
          scaleX = ht > 0.85 ? 1.09 : 0.96;
          scaleY = ht > 0.85 ? 0.91 : 1.05;
          spriteKey = 'wave';
          cueType = '!';
          if (ht > 0.45 && ht < 0.52) spawnSparkles(TARGET_X + 22, FLOOR_Y - 46, 7);
        } else if (el < 1.75) {
          // Point proudly toward the handbook CTA
          spriteKey = 'point';
          showPointer = true;
          pointerAngle = -0.22 + Math.sin((el - 1.15) * 10) * 0.08;
          cueType = 'book';
        } else {
          state.mode = 'idle';
          state.modeStart = now;
          state.hasPlayedEntrance = true;
        }
      } else {
        // IDLE: gentle breathing, blinking, curious look-around & periodic pointing
        const cycle = ((now - state.modeStart) / 1000) % 7.2;
        if (now > state.nextBlinkAt) {
          state.blinkUntil = now + 145;
          state.nextBlinkAt = now + 3100 + Math.random() * 1900;
        }
        const breath = Math.sin(now / 420) > 0.35 ? -1 : 0;
        jumpY = breath;

        if (now < state.blinkUntil) {
          spriteKey = 'blink';
        } else if (cycle > 1.6 && cycle < 4.2) {
          spriteKey = 'point';
          showPointer = true;
          pointerAngle = -0.2 + Math.sin(now / 260) * 0.09;
          cueType = 'book';
        } else if (cycle >= 5.0 && cycle < 6.0) {
          spriteKey = 'lookRight';
          cueType = '!';
        } else {
          spriteKey = 'idle';
          cueType = 'book';
        }
      }

      // Draw dust puffs
      for (let i = state.dust.length - 1; i >= 0; i--) {
        const d = state.dust[i];
        d.life += dt;
        if (d.life >= d.maxLife) {
          state.dust.splice(i, 1);
          continue;
        }
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        const alpha = (1 - d.life / d.maxLife) * 0.55;
        ctx.fillStyle = `rgba(148, 163, 184, ${alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(d.x), Math.round(d.y), 3, 2);
      }

      // Ground shadow under mentor's feet (shrinks when hopping!)
      const shadowScale = clamp(1 + jumpY / 36, 0.55, 1);
      const sw = Math.round(28 * shadowScale);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.fillRect(Math.round(mx + 20 - sw / 2), FLOOR_Y - 1, sw, 3);

      // Draw Pixel Mentor sprite at crisp 2.5x/3x scale (42x58 logical px)
      const sprite = BAKED_SPRITES[spriteKey] || BAKED_SPRITES.idle;
      const drawW = Math.round(16 * 2.6 * scaleX);
      const drawH = Math.round(22 * 2.6 * scaleY);
      const drawX = Math.round(mx + (42 - drawW) / 2);
      const drawY = Math.round(FLOOR_Y - drawH + jumpY + 2);
      ctx.drawImage(sprite, drawX, drawY, drawW, drawH);

      // Pointer stick in right hand when pointing
      if (showPointer) {
        drawPointerStick(ctx, drawX + drawW - 3, drawY + Math.round(drawH * 0.54), pointerAngle);
      }

      // Mini pixel speech cue above mentor's right shoulder
      if (mx > 30) {
        drawMiniCue(ctx, drawX + drawW - 2, Math.max(6, drawY - 4), cueType, now);
      }

      // Draw celebratory pixel sparkles
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          state.particles.splice(i, 1);
          continue;
        }
        p.vy += 88 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = clamp(1 - p.life / p.maxLife, 0, 1);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        ctx.globalAlpha = 1;
      }

      ctx.restore();

      if (!prefersReducedMotion()) {
        activeRafId = requestAnimationFrame(renderFrame);
      }
    }

    function ensureRafRunning() {
      if (collapsed || document.hidden) return;
      if (!activeCanvas || !document.body.contains(activeCanvas)) return;
      if (activeCanvas.offsetParent === null) return;
      if (activeRafId != null) return;
      lastTickTime = 0;
      activeRafId = requestAnimationFrame(renderFrame);
    }

    /* -------------------- SCHEMA PROMPT INTEGRATION -------------------- */

    function findSchemaContainer() {
      const studioHost = document.getElementById('v18StudioSchemaHost');
      if (studioHost && studioHost.style.display !== 'none') {
        const wrap = studioHost.querySelector('.v20-sc-wrap');
        if (wrap) return { host: studioHost, wrap };
      }
      const viewSchema = document.getElementById('view-schema');
      if (viewSchema) {
        const wrap = viewSchema.querySelector('.v20-sc-wrap');
        if (wrap) return { host: viewSchema, wrap };
      }
      if (studioHost) {
        const wrap = studioHost.querySelector('.v20-sc-wrap');
        if (wrap) return { host: studioHost, wrap };
      }
      const anyWrap = document.querySelector('.v20-sc-wrap');
      if (anyWrap) return { host: anyWrap.parentElement, wrap: anyWrap };
      return null;
    }

    function applyPrompt(promptText) {
      const text = String(promptText || bi(DEFAULT_GOOD_PROMPT_ZH, DEFAULT_GOOD_PROMPT_EN)).trim();
      const found = findSchemaContainer();
      const scope = (found && found.wrap) || document;
      const inp = scope.querySelector('#v19NlPromptInput') || document.getElementById('v19NlPromptInput');
      const btn = scope.querySelector('#v19NlCompileBtn')
        || scope.querySelector('[data-v17-sc-act="nl-compile"]')
        || document.getElementById('v19NlCompileBtn');

      if (state.modalOpen) closeModal();
      if (collapsed) setCollapsed(false);

      celebrate();

      if (inp) {
        inp.value = text;
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        inp.dispatchEvent(new Event('change', { bubbles: true }));
        try {
          inp.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
        } catch (_) {}
      }

      if (btn) {
        setTimeout(() => {
          btn.click();
          celebrate();
        }, 120);
      }
    }

    /* -------------------- BANNER HTML & EVENT WIRING -------------------- */

    function iconSvg(name) {
      const icons = {
        book: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
        compare: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/></svg>',
        sparkle: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 10.7l-5.1 3.7 1.9 5.6L12 16.5 7.2 20l1.9-5.6L4 10.7l6.1-1.9z"/></svg>',
        chevronUp: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>',
        chevronDown: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
        download: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
        external: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
      };
      return icons[name] || '';
    }

    function renderInlineCompareHtml() {
      const zh = isZh();
      return `
        <div class="v27-compare-drawer" id="v27InlineCompareDrawer">
          <div class="v27-compare-head">
            <div>
              <h4>${esc(zh ? '30 秒避坑：❌ 坏例子 vs ✅ 好例子（红黑速查）' : '30-Second Cheat Sheet: Bad vs. Good Examples')}</h4>
              <div class="v27-compare-sub">${esc(zh ? '核心秘诀：说清「对象 + 人数/周期 + 圈层 + 第几期冲击 + 观测曲线 + A/B 对照」' : 'Golden rule: People + Horizon + Circles + Shock Tick + Target Curves + A/B Control')}</div>
            </div>
            <button type="button" class="v27-btn v27-btn-sm" data-v27-act="open-modal-gb">
              ${iconSvg('book')}<span>${esc(zh ? '查看全部 5 步红黑对照' : 'See All 5 Steps')}</span>
            </button>
          </div>
          <div class="v27-cmp-pairs">
            ${INLINE_COMPARE_PAIRS.map((p, idx) => `
              <div class="v27-cmp-pair">
                <div class="v27-cmp-box is-bad">
                  <div class="v27-cmp-tag">❌ ${esc(zh ? `坏例子 · ${p.stepZh}` : `Bad · ${p.stepEn}`)}</div>
                  <div class="v27-cmp-quote">${esc(zh ? p.badZh : p.badEn)}</div>
                  <div class="v27-cmp-why">${esc(zh ? `为什么不好：${p.badWhyZh}` : `Why it fails: ${p.badWhyEn}`)}</div>
                </div>
                <div class="v27-cmp-box is-good">
                  <div class="v27-cmp-tag">✅ ${esc(zh ? `好例子 · ${p.stepZh}` : `Good · ${p.stepEn}`)}</div>
                  <div class="v27-cmp-quote">${esc(zh ? p.goodZh : p.goodEn)}</div>
                  <div class="v27-cmp-good-foot">
                    <span class="v27-cmp-why">${esc(zh ? `为什么好：${p.goodWhyZh}` : `Why it works: ${p.goodWhyEn}`)}</span>
                    <button type="button" class="v27-btn v27-btn-sm v27-btn-apply" data-v27-apply-inline="${idx}">
                      ${iconSvg('sparkle')}<span>${esc(zh ? '一键试填此好例子' : 'Try This Good Example')}</span>
                    </button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    function renderBannerHtml() {
      const zh = isZh();
      if (collapsed) {
        return `
          <div class="v27-guide-docked" id="v27PixelGuideBanner" data-v27-collapsed="1">
            <div class="v27-docked-left">
              <span class="v27-docked-badge" aria-hidden="true">${iconSvg('book')}</span>
              <span>${esc(zh ? '小人向导已收起 · 重新打开图文手册与好/坏例子' : 'Pixel Guide collapsed · Reopen Visual Handbook & Good/Bad Examples')}</span>
            </div>
            <div class="v27-docked-actions">
              <button type="button" class="v27-btn v27-btn-sm v27-btn-primary" data-v27-act="open-modal">
                ${iconSvg('book')}<span>${esc(zh ? '打开图文使用手册' : 'Open Handbook')}</span>
              </button>
              <button type="button" class="v27-btn v27-btn-sm v27-btn-compare" data-v27-act="open-modal-gb">
                ${iconSvg('compare')}<span>${esc(zh ? '好例子 vs 坏例子' : 'Good vs. Bad')}</span>
              </button>
              <button type="button" class="v27-btn v27-btn-sm" data-v27-act="expand">
                ${iconSvg('chevronDown')}<span>${esc(zh ? '展开向导' : 'Expand Guide')}</span>
              </button>
            </div>
          </div>
        `;
      }

      return `
        <section class="v27-guide-banner" id="v27PixelGuideBanner" aria-label="${esc(zh ? '标准原语新手像素向导' : 'Standard Schema Pixel Guide')}">
          <div class="v27-guide-main">
            <div class="v27-pixel-stage" id="v27PixelStage" role="button" tabindex="0" title="${esc(zh ? '点一下小人向导打个招呼' : 'Click the Pixel Guide to wave')}">
              <span class="v27-pixel-tag"><span class="v27-pixel-dot"></span><span>${esc(zh ? '向导在线' : 'GUIDE LIVE')}</span></span>
              <canvas class="v27-pixel-canvas" id="v27PixelCanvas" width="160" height="84"></canvas>
            </div>
            <div class="v27-guide-bubble">
              <div class="v27-guide-top">
                <div style="min-width:0;">
                  <div class="v27-guide-eyebrow">${esc(zh ? 'PIXEL MENTOR · 新手先看 30 秒' : 'PIXEL MENTOR · 30s QUICKSTART')}</div>
                  <h3 class="v27-guide-title">${esc(zh ? '第一次自定义社会实验？先让像素向导带你 30 秒看懂《原语使用说明》' : 'First custom social experiment? Let the Pixel Guide walk you through the Handbook in 30s')}</h3>
                  <p class="v27-guide-sub">${esc(zh ? '不用懂 JSON 或代码！看懂「好例子 vs 坏例子」，照着 5 步填就能跑出有因果对照的模拟世界。' : 'No JSON or code required! Learn Good vs. Bad examples and fill 5 plain-language steps to run a causal A/B microworld.')}</p>
                </div>
                <button type="button" class="v27-guide-collapse-btn" data-v27-act="collapse" title="${esc(zh ? '收起为单行停靠条' : 'Collapse into single-line bar')}">
                  ${iconSvg('chevronUp')}<span>${esc(zh ? '收起向导' : 'Collapse')}</span>
                </button>
              </div>
              <div class="v27-guide-actions">
                <button type="button" class="v27-btn v27-btn-primary" data-v27-act="open-modal">
                  ${iconSvg('book')}<span>${esc(zh ? '打开图文使用手册' : 'Open Visual Handbook')}</span>
                </button>
                <button type="button" class="v27-btn v27-btn-compare ${state.compareOpen ? 'is-open' : ''}" data-v27-act="toggle-compare" aria-expanded="${state.compareOpen ? 'true' : 'false'}">
                  ${iconSvg('compare')}<span>${esc(zh ? '好例子 vs 坏例子' : 'Good vs. Bad Examples')}</span>
                </button>
                <button type="button" class="v27-btn v27-btn-apply" data-v27-act="apply-default-good">
                  ${iconSvg('sparkle')}<span>${esc(zh ? '一键套用好例子示范' : 'Apply Good Example')}</span>
                </button>
              </div>
            </div>
          </div>
          ${state.compareOpen ? renderInlineCompareHtml() : ''}
        </section>
      `;
    }

    function bindBannerEvents(bannerEl) {
      if (!bannerEl) return;
      const stage = bannerEl.querySelector('#v27PixelStage');
      if (stage) {
        stage.addEventListener('click', () => waveHello());
        stage.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            waveHello();
          }
        });
      }

      bannerEl.querySelectorAll('[data-v27-act]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const act = btn.dataset.v27Act;
          if (act === 'open-modal') {
            celebrate();
            openModal('overview');
          } else if (act === 'open-modal-gb') {
            celebrate();
            openModal('good_bad');
          } else if (act === 'toggle-compare') {
            toggleCompare();
          } else if (act === 'apply-default-good') {
            applyPrompt(bi(DEFAULT_GOOD_PROMPT_ZH, DEFAULT_GOOD_PROMPT_EN));
          } else if (act === 'collapse') {
            setCollapsed(true);
          } else if (act === 'expand') {
            setCollapsed(false);
          }
        });
      });

      bannerEl.querySelectorAll('[data-v27-apply-inline]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.v27ApplyInline);
          const pair = INLINE_COMPARE_PAIRS[idx];
          if (!pair) return;
          applyPrompt(bi(pair.promptZh, pair.promptEn));
        });
      });
    }

    function mountIntoWrap(wrap, forceReplace = false) {
      if (!wrap) return;
      const existing = wrap.querySelector('#v27PixelGuideBanner');
      if (existing && !forceReplace) {
        const cvs = existing.querySelector('#v27PixelCanvas');
        if (cvs && cvs !== activeCanvas) {
          stopRaf();
          activeCanvas = cvs;
        }
        ensureRafRunning();
        return;
      }

      stopRaf();
      if (existing && existing.parentNode) {
        existing.parentNode.removeChild(existing);
      }

      const tpl = document.createElement('div');
      tpl.innerHTML = renderBannerHtml().trim();
      const bannerEl = tpl.firstElementChild;
      if (!bannerEl) return;

      const head = wrap.querySelector('.v20-sc-head');
      if (head && head.parentNode === wrap) {
        wrap.insertBefore(bannerEl, head.nextSibling);
      } else {
        wrap.insertBefore(bannerEl, wrap.firstChild);
      }

      bindBannerEvents(bannerEl);

      const cvs = bannerEl.querySelector('#v27PixelCanvas');
      activeCanvas = cvs || null;

      if (!collapsed && activeCanvas) {
        if (!state.hasPlayedEntrance) {
          state.mode = 'entrance';
          state.modeStart = performance.now();
        }
        ensureRafRunning();
      }
    }

    function mount(forceReplace = false) {
      const wraps = document.querySelectorAll('.v20-sc-wrap');
      if (!wraps.length) {
        stopRaf();
        activeCanvas = null;
        return;
      }
      // Prefer the currently visible wrap if multiple exist
      let targetWrap = null;
      wraps.forEach((w) => {
        if (!targetWrap && w.offsetParent !== null) targetWrap = w;
      });
      if (!targetWrap) targetWrap = wraps[0];
      mountIntoWrap(targetWrap, forceReplace);
    }

    function scheduleMount(forceReplace = false) {
      if (mountQueued && !forceReplace) return;
      mountQueued = true;
      requestAnimationFrame(() => {
        mountQueued = false;
        mount(forceReplace);
      });
    }

    function setCollapsed(val) {
      collapsed = !!val;
      try {
        sessionStorage.setItem('ssinfra_v27_guide_collapsed', collapsed ? '1' : '0');
      } catch (_) {}
      if (collapsed) stopRaf();
      mount(true);
    }

    function toggleCompare(forceVal) {
      state.compareOpen = typeof forceVal === 'boolean' ? forceVal : !state.compareOpen;
      if (collapsed && state.compareOpen) collapsed = false;
      mount(true);
    }

    /* -------------------- INTERACTIVE VISUAL HANDBOOK MODAL -------------------- */

    function renderModalBodyHtml() {
      const zh = isZh();

      if (state.modalTab === 'overview') {
        return `
          <div class="v27-flow-grid">
            <div class="v27-flow-card is-cobalt">
              <div class="v27-flow-step-no">STEP 01</div>
              <h4>${esc(zh ? '① 用一句人话写想法' : '1. Describe in Plain Words')}</h4>
              <p>${esc(zh ? '把你想测试的政策、人数、周期和想看的指标写成一句话，系统自动解析填充 5 步。' : 'Write your policy, scale, duration, and target curves in one sentence to auto-fill all 5 steps.')}</p>
            </div>
            <div class="v27-flow-card is-sky">
              <div class="v27-flow-step-no">STEP 02</div>
              <h4>${esc(zh ? '② 5 步原语积木微调' : '2. Tune 5 Visual Blocks')}</h4>
              <p>${esc(zh ? '人口、圈层房子、互动规则与冲击时间点完全解耦，像搭积木一样勾选和修改。' : 'Population, social-circle houses, interaction rules, and shocks are cleanly decoupled.')}</p>
            </div>
            <div class="v27-flow-card is-amber">
              <div class="v27-flow-step-no">STEP 03</div>
              <h4>${esc(zh ? '③ 平行世界 A/B 对照' : '3. Parallel World A/B')}</h4>
              <p>${esc(zh ? '同一批人、同一圈层、同一随机种子，只改一项政策开关，直接测出干净因果净效应。' : 'Same agents, circles, and seed—change only one policy lever for clean causal ATE/DiD.')}</p>
            </div>
            <div class="v27-flow-card is-forest">
              <div class="v27-flow-step-no">STEP 04</div>
              <h4>${esc(zh ? '④ 模拟世界 + 观测曲线' : '4. Microworld & Curves')}</h4>
              <p>${esc(zh ? '一键进入可视化模拟世界看市民串门、发言与心路回放，同时导出论文级观测曲线。' : 'Enter the live pixel microworld to inspect agent behavior alongside publication-grade curves.')}</p>
            </div>
          </div>

          <div class="v27-formula-callout">
            <strong>${esc(zh ? '万能好提示词公式：' : 'Universal High-Quality Prompt Formula:')}</strong>
            ${esc(zh
              ? '「研究对象 + 样本规模与周期 + 2–3 个社会圈层 + 第几期发什么冲击 + 想看哪 3 条观测曲线 + 开启平行世界 A/B 对照」。只要写全这六要素，零代码也能跑出高质量因果实验！'
              : '"Target group + sample size & horizon + 2–3 social circles + intervention tick & action + 3 quantitative curves + Parallel World A/B." Include these six elements to get publication-grade runs with zero code!')}
          </div>

          <div class="v27-five-steps-grid">
            <div class="v27-step-decoder-card">
              <div class="v27-step-decoder-hd"><span class="v27-step-pill">Step 1</span><strong>${esc(zh ? '世界目标与观测曲线' : 'World Goal & Target Curves')}</strong></div>
              <p>${esc(zh ? '决定模拟一共跑多少期（如 12 天 / 24 月），并告诉引擎重点追踪、高亮哪几条核心曲线与政策拐点。' : 'Sets simulation length (e.g., 12 days / 24 months) and tells the engine which target curves and inflection points to track.')}</p>
            </div>
            <div class="v27-step-decoder-card">
              <div class="v27-step-decoder-hd"><span class="v27-step-pill">Step 2</span><strong>${esc(zh ? '人口数据与抽样' : 'Population & Sampling')}</strong></div>
              <p>${esc(zh ? '决定“谁住在世界里”：可直接从内置 2026 版 10,000 人合成人口库按年龄/职业抽样，或上传自己的 CSV。' : 'Defines who lives in the world: sample from the built-in 10,000-person synthetic PersonDB or upload your own CSV.')}</p>
            </div>
            <div class="v27-step-decoder-card">
              <div class="v27-step-decoder-hd"><span class="v27-step-pill">Step 3</span><strong>${esc(zh ? '社会圈层与交流密度' : 'Social Circles & Bridges')}</strong></div>
              <p>${esc(zh ? '你建的每一个圈层（如家属群、医护群、官微）都会变成模拟世界里的一座真实房子，控制谁能听到谁的话。' : 'Every circle you add (e.g., Family, Colleagues, Broadcast) becomes a real building in the microworld controlling who hears whom.')}</p>
            </div>
            <div class="v27-step-decoder-card">
              <div class="v27-step-decoder-hd"><span class="v27-step-pill">Step 4</span><strong>${esc(zh ? '核心交互机制与规则' : 'Mechanisms, Quotas & Rules')}</strong></div>
              <p>${esc(zh ? '控制市民怎么互动（排队、传播、投票、匹配等）以及是否存在名额/补贴上限；纯舆论研究可完全关闭金钱账本。' : 'Controls how agents interact (queues, contagion, voting, matching) and optional quotas/budgets; keep budgets OFF for pure opinion studies.')}</p>
            </div>
            <div class="v27-step-decoder-card">
              <div class="v27-step-decoder-hd"><span class="v27-step-pill">Step 5</span><strong>${esc(zh ? '外生冲击、观测图表与平行 A/B 对照' : 'Exogenous Shocks, Charts & Parallel A/B')}</strong></div>
              <p>${esc(zh ? '设定第几期发生政策变化或辟谣、勾选想输出的观测图表，并强烈建议开启“平行世界 A/B”来测政策净效应（ATE / DiD）。' : 'Schedule policy shocks or debunks on a specific tick, pick output charts, and enable Parallel World A/B to measure causal ATE / DiD.')}</p>
            </div>
          </div>
        `;
      }

      if (state.modalTab === 'good_bad') {
        return `
          <div class="v27-gb-list">
            ${FIVE_STEP_GOOD_BAD.map((item, idx) => `
              <div class="v27-gb-step-block">
                <div class="v27-gb-step-bar">
                  <div class="v27-gb-step-title">
                    <span class="v27-step-pill">${esc(item.stepNo)}</span>
                    <span>${esc(zh ? item.titleZh : item.titleEn)}</span>
                  </div>
                  <button type="button" class="v27-btn v27-btn-sm v27-btn-apply" data-v27-apply-gb="${idx}">
                    ${iconSvg('sparkle')}<span>${esc(zh ? '直接套用这个好例子' : 'Apply This Good Example')}</span>
                  </button>
                </div>
                <div class="v27-gb-step-grid">
                  <div class="v27-cmp-box is-bad">
                    <div class="v27-cmp-tag">❌ ${esc(zh ? '坏例子（避免这样写）' : 'Bad Example (Avoid)')}</div>
                    <div class="v27-cmp-quote">${esc(zh ? item.badZh : item.badEn)}</div>
                    <div class="v27-cmp-why">${esc(zh ? `为什么不好：${item.badWhyZh}` : `Why it fails: ${item.badWhyEn}`)}</div>
                  </div>
                  <div class="v27-cmp-box is-good">
                    <div class="v27-cmp-tag">✅ ${esc(zh ? '好例子（推荐写法）' : 'Good Example (Recommended)')}</div>
                    <div class="v27-cmp-quote">${esc(zh ? item.goodZh : item.goodEn)}</div>
                    <div class="v27-cmp-why">${esc(zh ? `为什么好：${item.goodWhyZh}` : `Why it works: ${item.goodWhyEn}`)}</div>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        `;
      }

      if (state.modalTab === 'recipes') {
        return `
          <div class="v27-recipe-grid">
            ${THREE_RECIPES.map((rec) => `
              <article class="v27-recipe-card">
                <div class="v27-recipe-top">
                  <div>
                    <span class="v27-domain-pill ${esc(rec.domainClass)}">${esc(zh ? rec.domainZh : rec.domainEn)}</span>
                    <h4 class="v27-recipe-title">${esc(zh ? rec.titleZh : rec.titleEn)}</h4>
                  </div>
                  <button type="button" class="v27-btn v27-btn-primary" data-v27-apply-recipe="${esc(rec.id)}">
                    ${iconSvg('sparkle')}<span>${esc(zh ? '一键载入到原语配置' : 'Load into Schema Studio')}</span>
                  </button>
                </div>
                <div class="v27-recipe-steps">
                  ${(zh ? rec.stepsZh : rec.stepsEn).map((st) => `
                    <div class="v27-recipe-step-cell">
                      <strong>${esc(st.k)}</strong>
                      <span>${esc(st.v)}</span>
                    </div>
                  `).join('')}
                </div>
                <div class="v27-recipe-curves">
                  <span>${esc(zh ? '预期观测曲线：' : 'Expected curves:')}</span>
                  ${(zh ? rec.curvesZh : rec.curvesEn).map((c) => `<span class="v27-curve-chip">${esc(c)}</span>`).join('')}
                </div>
              </article>
            `).join('')}
          </div>
        `;
      }

      // Tab 4: Export & Share
      return `
        <div class="v27-export-grid">
          <div class="v27-export-card">
            <div>
              <span class="v27-domain-pill media">${esc(zh ? '推荐 · 可打印 PDF' : 'Recommended · Print to PDF')}</span>
              <h4>${esc(zh ? '精美排版图文手册 (.html)' : 'Print-Ready Illustrated Handbook (.html)')}</h4>
              <p>${esc(zh ? '零外部依赖、离线直接打开。包含「5 步好/坏例子红黑对照表」、社会科学理论背书、完整字段速查表、K1–K14 机制说明与真实 GPU 端到端案例，浏览器按 Ctrl+P 即可导出高清 A4 PDF 发给导师或协作者。' : 'Zero external dependencies, opens offline. Includes the 5-step Good-vs-Bad table, social-science theory, schema lookup, K1–K14 guide, and real GPU case study. Print directly to A4 PDF.')}</p>
            </div>
            <div class="v27-export-btns">
              <a class="v27-btn v27-btn-primary" href="/data/SocietyIR_Primitive_Design_Guide_2026.html" target="_blank" rel="noopener">
                ${iconSvg('external')}<span>${esc(zh ? '新窗口预览 / 打印 PDF' : 'Preview & Print PDF')}</span>
              </a>
              <a class="v27-btn" href="/data/SocietyIR_Primitive_Design_Guide_2026.html" download="SocietyIR_社会原语设计与填写手册_2026.html">
                ${iconSvg('download')}<span>${esc(zh ? '下载离线 .html' : 'Download .html')}</span>
              </a>
            </div>
          </div>

          <div class="v27-export-card">
            <div>
              <span class="v27-domain-pill health">${esc(zh ? '适合文档库与论文附录' : 'Docs & Paper Appendix')}</span>
              <h4>${esc(zh ? '完整 Markdown 原文 (.md)' : 'Complete Markdown Source (.md)')}</h4>
              <p>${esc(zh ? '纯文本结构化文档，可直接导入飞书文档、Notion、Obsidian、GitHub README 或直接改编为论文 Supplementary Material 协议附录。' : 'Clean structured Markdown ready for Notion, Feishu, Obsidian, GitHub README, or paper supplementary appendices.')}</p>
            </div>
            <div class="v27-export-btns">
              <a class="v27-btn v27-btn-primary" href="/data/SocietyIR_Primitive_Design_Guide_2026.md" download="SocietyIR_社会原语设计与填写手册_2026.md">
                ${iconSvg('download')}<span>${esc(zh ? '下载 .md 原文' : 'Download .md')}</span>
              </a>
              <a class="v27-btn" href="/data/SocietyIR_Primitive_Design_Guide_2026.md" target="_blank" rel="noopener">
                ${iconSvg('external')}<span>${esc(zh ? '在线查看原文' : 'View Raw .md')}</span>
              </a>
            </div>
          </div>
        </div>

        <div class="v27-formula-callout" style="margin-bottom:0;">
          <strong>${esc(zh ? '协作复现小贴士：' : 'Reproducibility Tip:')}</strong>
          ${esc(zh
            ? '在页面底栏点击「查看编译 JSON → 导出」，把生成的 .societyir.json 协议包连同这份手册一起发给协作者，即可在任意 GPU / 算力节点上 100% 复现完全一致的人群、圈层与随机种子。'
            : 'Click "Inspect Compiled JSON → Export" at the bottom of Standard Schema and share the .societyir.json file with collaborators for 100% deterministic reproduction across machines.')}
        </div>
      `;
    }

    function renderModal() {
      let backdrop = document.getElementById('v27HandbookModal');
      if (!state.modalOpen) {
        if (backdrop && backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
        document.documentElement.classList.remove('v27-modal-open');
        return;
      }

      const zh = isZh();
      const tabs = [
        { id: 'overview', num: '1', zh: '1 分钟看懂怎么玩', en: '1-Min Quickstart' },
        { id: 'good_bad', num: '2', zh: '好例子 vs 坏例子（5 步逐项对照）', en: 'Good vs. Bad (5 Steps)' },
        { id: 'recipes', num: '3', zh: '3 套可直接套用的跨学科范例', en: '3 Ready Recipes' },
        { id: 'export', num: '4', zh: '导出与发给协作者', en: 'Export & Share' },
      ];

      if (!backdrop) {
        backdrop = document.createElement('div');
        backdrop.id = 'v27HandbookModal';
        backdrop.className = 'v27-modal-backdrop';
        backdrop.setAttribute('role', 'dialog');
        backdrop.setAttribute('aria-modal', 'true');
        backdrop.setAttribute('aria-labelledby', 'v27HandbookTitle');
        backdrop.addEventListener('click', (e) => {
          if (e.target === backdrop) closeModal();
        });
        document.body.appendChild(backdrop);
      }

      document.documentElement.classList.add('v27-modal-open');

      backdrop.innerHTML = `
        <div class="v27-modal-dialog">
          <div class="v27-modal-header">
            <div>
              <div class="v27-modal-kicker">SocietyIR v1.3 · ${esc(zh ? '互动图文使用手册' : 'INTERACTIVE VISUAL HANDBOOK')}</div>
              <h2 class="v27-modal-title" id="v27HandbookTitle">${esc(zh ? '《SocietyIR 社会原语图文使用手册》' : 'SocietyIR Visual Primitives Handbook')}</h2>
              <p class="v27-modal-sub">${esc(zh ? '零 JSON 门槛 · 5 步红黑对照 · 点任意好例子即可一键填充到当前表单' : 'Zero JSON jargon · 5-step Good vs. Bad comparisons · Click any good example to auto-fill')}</p>
            </div>
            <button type="button" class="v27-modal-close" id="v27ModalCloseBtn" aria-label="${esc(zh ? '关闭手册' : 'Close handbook')}">&times;</button>
          </div>

          <div class="v27-modal-tabs" role="tablist">
            ${tabs.map((t) => `
              <button type="button" role="tab" class="v27-tab-btn ${state.modalTab === t.id ? 'is-active' : ''}" aria-selected="${state.modalTab === t.id ? 'true' : 'false'}" data-v27-tab="${t.id}">
                <span class="v27-tab-num">${t.num}</span>
                <span>${esc(zh ? t.zh : t.en)}</span>
              </button>
            `).join('')}
          </div>

          <div class="v27-modal-body" id="v27ModalBody">
            ${renderModalBodyHtml()}
          </div>

          <div class="v27-modal-footer">
            <span>${esc(zh ? '提示：按 ESC 或点击空白遮罩可随时关闭手册' : 'Tip: Press ESC or click outside to close anytime')}</span>
            <div style="display:flex;gap:8px;">
              <button type="button" class="v27-btn v27-btn-sm v27-btn-apply" id="v27ModalQuickApply">
                ${iconSvg('sparkle')}<span>${esc(zh ? '一键套用默认好例子' : 'Apply Flagship Example')}</span>
              </button>
              <button type="button" class="v27-btn v27-btn-sm" id="v27ModalDoneBtn">${esc(zh ? '开始配置' : 'Start Configuring')}</button>
            </div>
          </div>
        </div>
      `;

      const closeBtn = backdrop.querySelector('#v27ModalCloseBtn');
      const doneBtn = backdrop.querySelector('#v27ModalDoneBtn');
      const quickApply = backdrop.querySelector('#v27ModalQuickApply');
      if (closeBtn) closeBtn.addEventListener('click', closeModal);
      if (doneBtn) doneBtn.addEventListener('click', closeModal);
      if (quickApply) quickApply.addEventListener('click', () => applyPrompt(bi(DEFAULT_GOOD_PROMPT_ZH, DEFAULT_GOOD_PROMPT_EN)));

      backdrop.querySelectorAll('[data-v27-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.modalTab = btn.dataset.v27Tab;
          renderModal();
        });
      });

      backdrop.querySelectorAll('[data-v27-apply-gb]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = FIVE_STEP_GOOD_BAD[Number(btn.dataset.v27ApplyGb)];
          if (!item) return;
          applyPrompt(bi(item.promptZh, item.promptEn));
        });
      });

      backdrop.querySelectorAll('[data-v27-apply-recipe]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const rec = THREE_RECIPES.find((r) => r.id === btn.dataset.v27ApplyRecipe);
          if (!rec) return;
          applyPrompt(bi(rec.promptZh, rec.promptEn));
        });
      });
    }

    function openModal(tab = 'overview') {
      state.modalTab = ['overview', 'good_bad', 'recipes', 'export'].includes(tab) ? tab : 'overview';
      state.modalOpen = true;
      renderModal();
    }

    function closeModal() {
      if (!state.modalOpen) return;
      state.modalOpen = false;
      renderModal();
    }

    /* -------------------- LIFECYCLE OBSERVERS & HOOKS -------------------- */

    function installObservers() {
      // Wrap global hooks idempotently (safe to call on retry after deferred scripts load)
      if (typeof window.switchTab === 'function' && !window.switchTab.__v27Wrapped) {
        const origSwitchTab = window.switchTab;
        const wrappedSwitchTab = function (tab) {
          const res = origSwitchTab.apply(this, arguments);
          if (tab === 'schema' || tab === 'studio') {
            setTimeout(() => scheduleMount(false), 60);
            setTimeout(() => scheduleMount(false), 260);
          } else {
            stopRaf();
          }
          return res;
        };
        wrappedSwitchTab.__v27Wrapped = true;
        window.switchTab = wrappedSwitchTab;
      }

      if (typeof window.setLang === 'function' && !window.setLang.__v27Wrapped) {
        const origSetLang = window.setLang;
        const wrappedSetLang = function (lang) {
          const res = origSetLang.apply(this, arguments);
          scheduleMount(true);
          if (state.modalOpen) renderModal();
          return res;
        };
        wrappedSetLang.__v27Wrapped = true;
        window.setLang = wrappedSetLang;
      }

      if (window.SSINFRA_V17 && typeof window.SSINFRA_V17.mountSchemaStudio === 'function' && !window.SSINFRA_V17.mountSchemaStudio.__v27Wrapped) {
        const origMount = window.SSINFRA_V17.mountSchemaStudio;
        const wrappedMount = function () {
          const res = origMount.apply(this, arguments);
          scheduleMount(false);
          return res;
        };
        wrappedMount.__v27Wrapped = true;
        window.SSINFRA_V17.mountSchemaStudio = wrappedMount;
      }

      if (observer) return;

      const observeTarget = (el) => {
        if (!el) return;
        observer.observe(el, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['style', 'class', 'hidden'],
        });
      };

      observer = new MutationObserver((mutations) => {
        for (let i = 0; i < mutations.length; i++) {
          const m = mutations[i];
          if (m.target && (m.target.id === 'v27PixelGuideBanner' || m.target.closest?.('#v27PixelGuideBanner'))) {
            continue;
          }
          scheduleMount(false);
          break;
        }
      });

      observeTarget(document.getElementById('view-schema'));
      observeTarget(document.getElementById('view-studio'));
      observeTarget(document.getElementById('v18StudioSchemaHost'));

      // Pause RAF cleanly when page hides; resume on visibility return
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopRaf();
        else ensureRafRunning();
      });

      // ESC closes the interactive handbook modal
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && state.modalOpen) {
          e.preventDefault();
          e.stopPropagation();
          closeModal();
        }
      }, true);
    }

    return {
      installObservers,
      mount: () => mount(false),
      openModal,
      closeModal,
      toggleCompare,
      setCollapsed,
      applyPrompt,
      celebrate,
    };
  })();

  window.V27_GUIDE = {
    openModal: Guide.openModal,
    closeModal: Guide.closeModal,
    toggleCompare: Guide.toggleCompare,
    setCollapsed: Guide.setCollapsed,
    applyPrompt: Guide.applyPrompt,
    celebrate: Guide.celebrate,
    mount: Guide.mount,
  };

  /* ==================== BOOTSTRAP ==================== */

  function boot() {
    Lens.installWrapper();
    Guide.installObservers();
    Guide.mount();

    // Retry hook once after deferred scripts finish booting (e.g. agil_studio_v14 / v17)
    setTimeout(() => {
      Lens.installWrapper();
      Guide.installObservers();
      Guide.mount();
    }, 350);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
