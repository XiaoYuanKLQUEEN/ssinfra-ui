/* ============================================================================
 * ssinfra v26.0 — Pixar Reveal-on-Stomp, Scroll-Companion Hero & Full-Page
 *                 Editorial Glacial Atmospheric Backdrop
 * ----------------------------------------------------------------------------
 * Self-contained landing choreography & atmospheric polish (zero index.html edits):
 *   1. Reveal-on-Stomp (踩一个字、蹦出一个字) on #introH1:
 *        - All .v25-hop-char spans start hidden (.v25-char-hidden) on entrance
 *          and on replay (never hidden in prefers-reduced-motion!).
 *        - On the EXACT landing frame of each stomp, removes .v25-char-hidden,
 *          fires a lively Pixar pop-up spring squash-and-rebound, emits a
 *          micro sparkle burst, and ripples revealed neighbors (i±1: 38%, i±2: 14%).
 *   2. Scroll-Companion 16-bit Pixel Hero Across All Landing Headings:
 *        - Viewport-fixed HiDPI overlay (#v25PixarCanvas, z-index: 45) &
 *          floating replay trigger (#v25HangingTrigger, z-index: 46).
 *        - Tracks #introH1 → #secHow → #secWhy → #secScenarios → #secScc
 *          section h2.story-h2 headings on scroll (passive + RAF + IO).
 *        - Detaches playfully from its current hanging spot, leaps in a
 *          sweeping parabolic vault straight onto the newly active heading,
 *          hops briskly across its characters (~2.4–3.2s), and hangs off the
 *          final non-punctuation glyph!
 *        - Strictly 0% CPU when entering the console (STATE.introVisible === false),
 *          when #introSplash is hidden, tab is hidden, or reduced-motion is on.
 *   3. Continuous Editorial Glacial Atmospheric Backdrop Below the Fold:
 *        - Seamless architectural drafting dot-grid (#v25DraftingGrid, 28×28px)
 *          spanning the entire landing page behind below-the-fold sections.
 *        - Full-bleed ultra-soft alternating atmospheric washes per chapter
 *          (.intro-pillars-wrap, #secHow, #secWhy, #secScenarios, #secScc,
 *          #introFooter) transitioning seamlessly from #introHeroSec (#EDF3F9).
 *        - Crisp frosted elevated card surfaces with subtle hairlines.
 * ============================================================================ */
(function () {
  'use strict';

  const SPLASH_ID = 'introSplash';
  const HERO_STAGE_ID = 'introHeroSec';
  const H1_ID = 'introH1';
  const CANVAS_ID = 'v25PixarCanvas';
  const STYLE_ID = 'v25PixarStyles';
  const GRID_ID = 'v25DraftingGrid';
  const TRIGGER_ID = 'v25HangingTrigger';
  const PILL_ID = 'v25ReplayPill';

  const DEFAULT_ZH_HTML = '模拟真实的社会关系<br/>看见个体如何影响群体';
  const DEFAULT_EN_HTML = 'Simulate Real Social Connections.<br/>See How Individuals Shape Society.';

  const TARGET_SPECS = [
    { id: 'hero', selector: '#introH1', sectionId: 'introHeroSec', isHero: true },
    { id: 'secHow', selector: '#secHow h2.story-h2', sectionId: 'secHow', isHero: false },
    { id: 'secWhy', selector: '#secWhy h2.story-h2', sectionId: 'secWhy', isHero: false },
    { id: 'secScenarios', selector: '#secScenarios h2.story-h2', sectionId: 'secScenarios', isHero: false },
    { id: 'secScc', selector: '#secScc h2.story-h2', sectionId: 'secScc', isHero: false },
  ];

  // ---------- 1. PIXEL-ART PALETTE (EDITORIAL GLACIAL INK) ----------
  const PALETTE = {
    o: '#0F172A', // crisp dark obsidian outline
    h: '#1E293B', // slate-dark hair / sneakers
    H: '#475569', // hair / shoe highlight
    s: '#FDE6D0', // warm ivory skin
    d: '#F2C5A4', // skin shade
    p: '#F472B6', // cheeky rose blush
    e: '#0F172A', // eye dark
    w: '#FFFFFF', // eye catchlight / sneaker sole / cuff
    b: '#1D4ED8', // vibrant cobalt explorer hoodie
    B: '#60A5FA', // cobalt highlight
    D: '#1E3A8A', // cobalt shadow / pocket
    a: '#F59E0B', // warm amber-gold scarf
    A: '#FCD34D', // bright amber scarf highlight
    y: '#B45309', // amber scarf shade
  };

  // ---------- 2. HAND-CRAFTED 16×20 16-BIT PIXEL SPRITE MATRICES ----------
  // Every matrix is strictly 16 columns × 20 rows.
  // Grounded poses use anchor (8, 19) (bottom center feet).
  // Hanging poses use anchor (8, 1) (top-center hands gripping letter edge).
  const SPRITES = {
    run0: [
      '......oooo......',
      '....oohHHhoo....',
      '...ohHHHHhhho...',
      '...ohohhhhooo...',
      '...oossdsssso...',
      '...osswesweso...',
      '...ospeeseepo...',
      '....osssssso....',
      '....ooyAAaaoo...',
      '...oAaayyaaao...',
      '..ooBbbbbbbDoo..',
      '.osbBbbbbbbDso..',
      '..obBbbDDbbDo...',
      '...obbbbbbbDo...',
      '...ooDDooDDoo...',
      '..ohhoo..ohhoo..',
      '.ohHho....ohHho.',
      '.ohwho....ohwho.',
      '..ooo......ooo..',
      '................',
    ],
    run1: [
      '................',
      '......oooo......',
      '....oohHHhoo....',
      '...ohHHHHhhho...',
      '...ohohhhhooo...',
      '...oossdsssso...',
      '...osswesweso...',
      '...ospeeseepo...',
      '....osssssso....',
      '....ooyAAaaoo...',
      '...oAaayyaaao...',
      '...obBbbbbbbDo..',
      '...osBbbbbbbso..',
      '...obBbbDDbbDo..',
      '....oDDbbDDoo...',
      '....ohhohhoo....',
      '....ohho.ohho...',
      '...ohwho.ohwho..',
      '...oooo..oooo...',
      '................',
    ],
    run2: [
      '......oooo......',
      '....oohHHhoo....',
      '...ohHHHHhhho...',
      '...ohohhhhooo...',
      '...oossdsssso...',
      '...osswesweso...',
      '...ospeeseepo...',
      '....osssssso....',
      '....ooaAAaaoo...',
      '...oAaayyaaao...',
      '...obBbbbbbbDoo.',
      '..osBbbbbbbbDso.',
      '...obBbbDDbbDo..',
      '...obbbbbbbDo...',
      '...ooDDooDDoo...',
      '..ohhoo..ohhoo..',
      '..ohHho...ohHho.',
      '..ohwho...ohwho.',
      '...ooo.....ooo..',
      '................',
    ],
    run3: [
      '................',
      '......oooo......',
      '....oohHHhoo....',
      '...ohHHHHhhho...',
      '...ohohhhhooo...',
      '...oossdsssso...',
      '...osswesweso...',
      '...ospeeseepo...',
      '....osssssso....',
      '....ooyAAaaoo...',
      '...oAaayyaaao...',
      '...obBbbbbbbDo..',
      '...obBbbbsbbDo..',
      '...obBbbDDbbDo..',
      '....ooDDbDDoo...',
      '.....ohhohho....',
      '....ohho.ohho...',
      '....owho.ohwo...',
      '....ooo...ooo...',
      '................',
    ],
    crouch: [
      '................',
      '................',
      '................',
      '................',
      '......oooo......',
      '....oohHHhoo....',
      '...ohHHHHhhho...',
      '...ohohhhhooo...',
      '...oossdsssso...',
      '...osswesweso...',
      '..oospeeseepoo..',
      '.osoooAAAaaooso.',
      '.oDbbBbbbbbDbDo.',
      '..oDDbbDDbbDDo..',
      '..ohhoDDDDohho..',
      '.ohHhoooooohHho.',
      '.ohwwho..ohwwho.',
      '..oooo....oooo..',
      '................',
      '................',
    ],
    jumpUp: [
      '..oo........oo..',
      '.osso.oooo.osso.',
      '.obooohHHhooboo.',
      '..obohHHHHhhbo..',
      '..obohohhhhooo..',
      '..oboossdsssso..',
      '...oosswesweso..',
      '...oospeeseepo..',
      '....ooAAAaaoo...',
      '....oAaayyaao...',
      '....obBbbbbDo...',
      '....obBbbDbDo...',
      '....obbbDbbDo...',
      '....oDDooDDDo...',
      '....ohho.ohho...',
      '...ohHho.ohHho..',
      '...ohwo...ohwo..',
      '...ooo....owho..',
      '..........ooo...',
      '................',
    ],
    jumpApex: [
      '................',
      '......oooo......',
      '....oohHHhoo....',
      '...ohHHHHhhho...',
      '...ohohhhhooo...',
      '...oossdsssso...',
      '...osswesweso...',
      '...ospeeseepo...',
      '....ooyAAaaoo...',
      '..ooAaayyaaaoo..',
      '.osbBbbbbbbbDso.',
      '..obBbbDDbbbDo..',
      '...obbbbbbbDo...',
      '...ooDhhohDoo...',
      '..ohHho.ohHho...',
      '..ohwho.ohwho...',
      '...ooo...ooo....',
      '................',
      '................',
      '................',
    ],
    jumpFall: [
      '.oo..........oo.',
      'osso..oooo..osso',
      '.obooohHHhooboo.',
      '..obohHHHHhhbo..',
      '..ooohohhhhooo..',
      '...oossdsssso...',
      '...osswesweso...',
      '...ospeeseepo...',
      '....ooAAAaaoo...',
      '....oAaayyaao...',
      '....obBbbbbDo...',
      '....obBbbDbDo...',
      '....obbbDDbDo...',
      '....oDDooDDDo...',
      '....ohho.ohho...',
      '....ohho.ohho...',
      '...ohHho.ohHho..',
      '...ohwho.ohwho..',
      '...oooo..oooo...',
      '................',
    ],
    land: [
      '................',
      '................',
      '................',
      '......oooo......',
      '....oohHHhoo....',
      '...ohHHHHhhho...',
      '...ohohhhhooo...',
      '...oossdsssso...',
      '...osswesweso...',
      '..oospeeseepoo..',
      '.osoooyAAaaooso.',
      '.oDbbBbbbbbDbDo.',
      '..ooBbbDDbbDoo..',
      '..ooDDbDDbDDoo..',
      '.ohhoo....ohhoo.',
      '.ohHho....ohHho.',
      '.ohwwho..ohwwho.',
      '..oooo....oooo..',
      '................',
      '................',
    ],
    hang: [
      '....ooo..ooo....',
      '...osso..osso...',
      '...oboo..oobo...',
      '....obooooobo...',
      '....ohHHhhho....',
      '...ohHHHHhhho...',
      '...ohohhhhooo...',
      '...oossdsssso...',
      '...osswesweso...',
      '...ospeeseepo...',
      '....ooyAAaaoo...',
      '....obBbbbbDo...',
      '....obBbbDbDo...',
      '....oDbbbbDDo...',
      '....ooDDooDoo...',
      '....ohho.ohho...',
      '...ohHho.ohHho..',
      '...ohwho.ohwho..',
      '...oooo..oooo...',
      '................',
    ],
    hangWave: [
      '....ooo.........',
      '...osso...oo.oo.',
      '...oboo..oossso.',
      '....oboooobboo..',
      '....ohHHhhhbo...',
      '...ohHHHHhhbo...',
      '...ohohhhhooo...',
      '...oossdsssso...',
      '...osswesweso...',
      '...ospeeseepo...',
      '....ooyAAaaoo...',
      '....obBbbbbDo...',
      '....obBbbDbDo...',
      '....oDbbbbDDo...',
      '....ooDDooDoo...',
      '...ohho...ohho..',
      '..ohHho...ohHho.',
      '..ohwho...ohwho.',
      '..oooo.....ooo..',
      '................',
    ],
  };

  // ---------- 3. MATH & ENV HELPERS ----------
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutCubic(t) { return 1 - Math.pow(1 - clamp(t, 0, 1), 3); }
  function easeInOutQuad(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  }
  function isZh() {
    if (window.STATE && window.STATE.lang) return window.STATE.lang !== 'en';
    const lang = (document.documentElement && document.documentElement.lang) || 'zh';
    return lang.toLowerCase().startsWith('zh');
  }
  function getReducedMotion() {
    if (typeof window.matchMedia !== 'function') return false;
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
    catch (_) { return false; }
  }
  function getViewportSize() {
    const vw = Number(window.innerWidth) || (document.documentElement && document.documentElement.clientWidth) || 1280;
    const vh = Number(window.innerHeight) || (document.documentElement && document.documentElement.clientHeight) || 720;
    return {
      w: Math.max(320, Math.round(vw)),
      h: Math.max(260, Math.round(vh)),
    };
  }
  function getScrollY() {
    if (typeof window.scrollY === 'number') return window.scrollY;
    if (typeof window.pageYOffset === 'number') return window.pageYOffset;
    if (document.documentElement && typeof document.documentElement.scrollTop === 'number') {
      return document.documentElement.scrollTop;
    }
    return 0;
  }
  function addCls(el, cls) {
    if (!el) return;
    if (el.classList && typeof el.classList.add === 'function') {
      el.classList.add(cls);
      return;
    }
    const cur = String(el.className || '').split(/\s+/).filter(Boolean);
    if (cur.indexOf(cls) === -1) {
      cur.push(cls);
      el.className = cur.join(' ');
    }
  }
  function removeCls(el, cls) {
    if (!el) return;
    if (el.classList && typeof el.classList.remove === 'function') {
      el.classList.remove(cls);
      return;
    }
    const cur = String(el.className || '').split(/\s+/).filter(x => x && x !== cls);
    el.className = cur.join(' ');
  }
  function hasCls(el, cls) {
    if (!el) return false;
    if (el.classList && typeof el.classList.contains === 'function') {
      return el.classList.contains(cls);
    }
    return String(el.className || '').split(/\s+/).indexOf(cls) !== -1;
  }

  // ---------- 4. SCOPED STYLES & EDITORIAL GLACIAL ATMOSPHERIC BACKDROP ----------
  function injectStyles() {
    if (!document.head || document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      /* --- Split Typography & Reveal-on-Stomp --- */
      #${SPLASH_ID} .v25-hop-char {
        display: inline-block;
        transform-origin: 50% 88%;
        will-change: transform, opacity;
        position: relative;
        opacity: 1;
        transition: opacity 72ms ease-out;
      }
      #${SPLASH_ID} .v25-hop-char.v25-char-hidden {
        opacity: 0 !important;
        transform: translate3d(0, 14px, 0) scale(0.32) !important;
        pointer-events: none;
        transition: none !important;
      }
      #${SPLASH_ID} .v25-measuring .v25-hop-char,
      #${SPLASH_ID} .v25-measuring .v25-hop-char.v25-char-hidden {
        transform: none !important;
        transition: none !important;
      }
      #${SPLASH_ID} .v25-hop-word {
        display: inline-block;
        white-space: nowrap;
      }

      /* --- Viewport-Fixed HiDPI Pixel Hero Overlay --- */
      #${CANVAS_ID} {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        display: block;
        pointer-events: none;
        z-index: 45;
      }
      #${TRIGGER_ID} {
        position: fixed;
        z-index: 46;
        width: 44px;
        height: 52px;
        padding: 0;
        margin: 0;
        border: none;
        border-radius: 10px;
        background: transparent;
        cursor: pointer;
        display: none;
        outline: none;
        pointer-events: auto;
        transform: translate(-50%, -4px);
      }
      #${TRIGGER_ID}:focus-visible {
        box-shadow: 0 0 0 2px #1D4ED8, 0 0 0 4px rgba(255, 255, 255, 0.92);
      }
      #${PILL_ID} {
        position: absolute;
        left: 50%;
        bottom: calc(100% + 6px);
        transform: translate(-50%, 5px) scale(0.96);
        opacity: 0;
        pointer-events: none;
        white-space: nowrap;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.92);
        color: #F8FAFC;
        font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.01em;
        line-height: 1.25;
        box-shadow: 0 6px 18px -6px rgba(15, 23, 42, 0.42);
        transition: opacity 160ms ease, transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      #${PILL_ID}::after {
        content: "";
        position: absolute;
        left: 50%;
        top: 100%;
        transform: translateX(-50%);
        border: 4px solid transparent;
        border-top-color: rgba(15, 23, 42, 0.92);
      }
      #${TRIGGER_ID}:hover #${PILL_ID},
      #${TRIGGER_ID}:focus-visible #${PILL_ID},
      #${TRIGGER_ID}.is-hovered #${PILL_ID} {
        opacity: 1;
        transform: translate(-50%, 0) scale(1);
      }

      /* --- Continuous Editorial Glacial Atmospheric Backdrop (Below the Fold) --- */
      #${SPLASH_ID} {
        position: relative;
        isolation: isolate;
        overflow-x: clip;
        background-color: #F6F8FC;
      }
      #${GRID_ID} {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 0;
        background-image: radial-gradient(rgba(15, 23, 42, 0.055) 1px, transparent 1px);
        background-size: 28px 28px;
      }
      #${HERO_STAGE_ID} {
        position: relative;
        z-index: 2;
      }
      #${SPLASH_ID} .intro-pillars-wrap,
      #${SPLASH_ID} #secHow,
      #${SPLASH_ID} #secWhy,
      #${SPLASH_ID} #secScenarios,
      #${SPLASH_ID} #secScc,
      #${SPLASH_ID} #introFooter {
        position: relative;
        border-top-color: transparent;
      }
      #${SPLASH_ID} .intro-pillars-wrap::before,
      #${SPLASH_ID} #secHow::before,
      #${SPLASH_ID} #secWhy::before,
      #${SPLASH_ID} #secScenarios::before,
      #${SPLASH_ID} #secScc::before,
      #${SPLASH_ID} #introFooter::before {
        content: "";
        position: absolute;
        top: 0;
        bottom: 0;
        left: 50%;
        width: 100vw;
        transform: translateX(-50%);
        pointer-events: none;
        z-index: -1;
        border-top: 1px solid rgba(15, 23, 42, 0.065);
      }
      #${SPLASH_ID} .intro-pillars {
        border-top-color: rgba(15, 23, 42, 0.055);
      }
      #${SPLASH_ID} .intro-pillars-wrap::before {
        border-top-color: rgba(15, 23, 42, 0.05);
        background:
          radial-gradient(ellipse 68% 92% at 18% 0%, rgba(226, 238, 252, 0.56) 0%, transparent 72%),
          radial-gradient(ellipse 56% 78% at 86% 24%, rgba(232, 241, 251, 0.42) 0%, transparent 72%),
          linear-gradient(180deg, #EDF3F9 0%, #F5F8FC 46%, #F7F9FB 100%);
      }
      #${SPLASH_ID} #secHow::before {
        background:
          radial-gradient(ellipse 62% 58% at 88% 12%, #E8F1FB 0%, rgba(232, 241, 251, 0.48) 42%, transparent 74%),
          radial-gradient(ellipse 58% 58% at 10% 88%, #EAF4EE 0%, rgba(234, 244, 238, 0.42) 45%, transparent 76%),
          linear-gradient(180deg, #F7F9FC 0%, #F5F8FC 54%, #F8F9FB 100%);
      }
      #${SPLASH_ID} #secWhy::before {
        background:
          radial-gradient(ellipse 56% 54% at 12% 16%, #FAF3E6 0%, rgba(250, 243, 230, 0.42) 45%, transparent 74%),
          radial-gradient(ellipse 60% 58% at 90% 84%, #ECF2FC 0%, rgba(236, 242, 252, 0.45) 45%, transparent 76%),
          linear-gradient(180deg, #F8F9FB 0%, #F7F9FB 56%, #F5F9F7 100%);
      }
      #${SPLASH_ID} #secScenarios::before {
        background:
          radial-gradient(ellipse 62% 58% at 84% 16%, #E7F3EE 0%, rgba(231, 243, 238, 0.46) 44%, transparent 74%),
          radial-gradient(ellipse 58% 60% at 12% 86%, #EBF2FC 0%, rgba(235, 242, 252, 0.44) 46%, transparent 76%),
          linear-gradient(180deg, #F5F9F7 0%, #F4F8F6 54%, #F9F8F5 100%);
      }
      #${SPLASH_ID} #secScc::before {
        background:
          radial-gradient(ellipse 60% 58% at 14% 18%, #FBF2E1 0%, rgba(251, 242, 225, 0.46) 44%, transparent 74%),
          radial-gradient(ellipse 56% 56% at 88% 82%, #E8F4F2 0%, rgba(232, 244, 242, 0.44) 46%, transparent 76%),
          linear-gradient(180deg, #F9F8F5 0%, #F7F6F2 58%, #F1F5F9 100%);
      }
      #${SPLASH_ID} #introFooter::before {
        bottom: calc(-112px - env(safe-area-inset-bottom, 0px));
        border-top: 1px solid rgba(15, 23, 42, 0.085);
        background: linear-gradient(180deg, #F1F5F9 0%, #ECF1F6 100%);
      }

      /* --- Frosted Elevated Cards for Crisp 10/10 Contrast --- */
      #${SPLASH_ID} .live-pulse-strip,
      #${SPLASH_ID} .how-step,
      #${SPLASH_ID} .scenario-tile,
      #${SPLASH_ID} .scc-calc-card,
      #${SPLASH_ID} #v15Playground,
      #${SPLASH_ID} .why-col-ours {
        background: rgba(255, 255, 255, 0.86);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        border: 1px solid rgba(15, 23, 42, 0.08);
        box-shadow:
          0 1px 0 rgba(255, 255, 255, 0.94) inset,
          0 12px 30px -22px rgba(15, 23, 42, 0.16);
      }
      #${SPLASH_ID} .scenario-tile:hover {
        background: rgba(255, 255, 255, 0.96);
        border-color: rgba(15, 23, 42, 0.13);
        box-shadow:
          0 1px 0 rgba(255, 255, 255, 0.98) inset,
          0 16px 36px -20px rgba(15, 23, 42, 0.22);
      }
      #${SPLASH_ID} .why-switcher,
      #${SPLASH_ID} .scc-tier-seg {
        background: rgba(255, 255, 255, 0.66);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        border: 1px solid rgba(15, 23, 42, 0.08);
      }

      @media (prefers-reduced-motion: reduce) {
        #${SPLASH_ID} .v25-hop-char {
          opacity: 1 !important;
          transform: none !important;
          will-change: auto;
          transition: none !important;
        }
        #${SPLASH_ID} .v25-hop-char.v25-char-hidden {
          opacity: 1 !important;
          transform: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  // ---------- 5. RUNTIME STATE ----------
  const S = {
    splash: null,
    grid: null,
    canvas: null,
    ctx: null,
    trigger: null,
    pill: null,
    targets: [],          // ordered target records
    targetMap: {},        // id -> target record
    activeTargetId: 'hero',
    pendingTargetId: null,
    scrollSwitchTimer: null,
    scrollRafPending: false,
    resizeObserver: null,
    splashObserver: null,
    io: null,
    viewW: 1280,
    viewH: 720,
    dpr: 1,
    px: 2,

    // Active choreography timeline
    mode: 'entrance',     // entrance | companion | hang
    segments: [],
    totalAnimDur: 0,
    time: 0,
    vaultOrigin: { x: 0, y: 0 },
    phase: 'init',        // run | crouch | vault | hop | lineLeap | land | finaleBounce | latch | hang
    pose: 'run0',
    facing: 1,
    heroX: 0,
    heroY: 0,
    heroSX: 1,
    heroSY: 1,
    heroRot: 0,
    gripX: 0,
    gripY: 0,
    shadowX: 0,
    shadowY: 0,
    shadowAlpha: 0,
    shadowScale: 1,
    activeAnchorPos: -1,
    activeCharIdx: -1,
    triggeredSegs: new Set(),
    impactEvents: 0,
    particles: [],
    scarf: [],
    lastRunDustT: -1,
    blinkTimer: 2.6,
    isBlinking: false,
    hovering: false,
    paused: false,
    reducedMotion: getReducedMotion(),
    rafId: null,
    lastTs: 0,
    mutatingDom: false,
    measureDirty: true,
    scrollDirty: false,
    initialized: false,
    listenersBound: false,
  };

  function getActiveTarget() {
    return S.targetMap[S.activeTargetId] || S.targets[0] || null;
  }

  function getHeroTarget() {
    return S.targetMap.hero || S.targets[0] || null;
  }

  // ---------- 6. HEADLINE & SECTION H2 CHARACTER SPLITTING ----------
  function isTrailingPunct(ch) {
    return /^[.,!?;:。，！？；：、…—"'”’）)]$/.test(ch);
  }

  function extractRawLines(el, isHero) {
    const lines = [[]];
    const children = el.childNodes || [];
    for (let i = 0; i < children.length; i++) {
      const node = children[i];
      if (!node) continue;
      if (node.nodeType === 1 && String(node.tagName || '').toUpperCase() === 'BR') {
        lines.push([]);
      } else {
        lines[lines.length - 1].push(node.textContent || '');
      }
    }
    const joined = lines
      .map(parts => parts.join('').replace(/\s+/g, ' ').trim())
      .filter(s => s.length > 0);
    if (!joined.length) {
      if (isHero) {
        return (isZh() ? DEFAULT_ZH_HTML : DEFAULT_EN_HTML)
          .split(/<br\s*\/?>/i)
          .map(s => s.trim());
      }
      const txt = String(el.textContent || '').replace(/\s+/g, ' ').trim();
      return txt ? [txt] : [];
    }
    return joined;
  }

  function makeCharRecord(el, ch, rawLine, idx, hidden) {
    return {
      el,
      ch,
      rawLine,
      line: rawLine,
      idx,
      isPunct: isTrailingPunct(ch),
      revealed: !hidden,
      baseLeft: 0,
      baseTop: 0,
      baseW: 34,
      baseH: 42,
      // Independent damped harmonic spring state
      y: 0,
      vy: 0,
      sx: 1,
      vsx: 0,
      sy: 1,
      vsy: 0,
      rot: 0,
      vrot: 0,
      hitCount: 0,
    };
  }

  function createCharSpan(ch, idx, hidden) {
    const sp = document.createElement('span');
    sp.className = hidden ? 'v25-hop-char v25-char-hidden' : 'v25-hop-char';
    sp.textContent = ch;
    if (sp.setAttribute) {
      sp.setAttribute('aria-hidden', 'true');
      sp.setAttribute('data-idx', String(idx));
    }
    return sp;
  }

  function splitTarget(target, hideChars) {
    if (!target || !target.el) return;
    const rawLines = extractRawLines(target.el, target.isHero);
    if (!rawLines.length) return;
    const fullLabel = rawLines.join(' ');
    target.lastSignature = rawLines.join('\n');
    const shouldHide = Boolean(hideChars && target.isHero && !S.reducedMotion);

    S.mutatingDom = true;
    try {
      while (target.el.firstChild) target.el.removeChild(target.el.firstChild);
      if (target.el.setAttribute) target.el.setAttribute('aria-label', fullLabel);

      target.chars = [];
      target.lines = [];

      let globalIdx = 0;
      rawLines.forEach((lineText, lineIdx) => {
        if (lineIdx > 0) target.el.appendChild(document.createElement('br'));
        const lineIndices = [];
        target.lines.push(lineIndices);

        const hasAsciiWords = /[A-Za-z]{2,}/.test(lineText);
        if (hasAsciiWords) {
          const tokens = lineText.match(/(\s+|\S+)/g) || [];
          tokens.forEach(tok => {
            if (/^\s+$/.test(tok)) {
              target.el.appendChild(document.createTextNode(' '));
              return;
            }
            const wordWrap = document.createElement('span');
            wordWrap.className = 'v25-hop-word';
            Array.from(tok).forEach(ch => {
              const sp = createCharSpan(ch, globalIdx, shouldHide);
              wordWrap.appendChild(sp);
              target.chars.push(makeCharRecord(sp, ch, lineIdx, globalIdx, shouldHide));
              lineIndices.push(globalIdx);
              globalIdx++;
            });
            target.el.appendChild(wordWrap);
          });
        } else {
          Array.from(lineText).forEach(ch => {
            if (/\s/.test(ch)) {
              target.el.appendChild(document.createTextNode(' '));
              return;
            }
            const sp = createCharSpan(ch, globalIdx, shouldHide);
            target.el.appendChild(sp);
            target.chars.push(makeCharRecord(sp, ch, lineIdx, globalIdx, shouldHide));
            lineIndices.push(globalIdx);
            globalIdx++;
          });
        }
      });
    } finally {
      S.mutatingDom = false;
    }

    measureTarget(target);
  }

  function setTargetHiddenState(target, hidden) {
    if (!target) return;
    const hide = Boolean(hidden && target.isHero && !S.reducedMotion);
    for (let i = 0; i < target.chars.length; i++) {
      const c = target.chars[i];
      c.revealed = !hide;
      if (hide) {
        addCls(c.el, 'v25-char-hidden');
        if (c.el && c.el.style) c.el.style.transform = '';
      } else {
        removeCls(c.el, 'v25-char-hidden');
      }
    }
  }

  function revealChar(c) {
    if (!c) return false;
    const wasHidden = !c.revealed || hasCls(c.el, 'v25-char-hidden');
    c.revealed = true;
    removeCls(c.el, 'v25-char-hidden');
    return wasHidden;
  }

  function revealAllChars(target) {
    if (!target) return;
    for (let i = 0; i < target.chars.length; i++) {
      revealChar(target.chars[i]);
    }
  }

  // ---------- 7. GEOMETRY MEASUREMENT & VISUAL LINE DETECTION ----------
  function syncCanvasSize() {
    const vp = getViewportSize();
    S.viewW = vp.w;
    S.viewH = vp.h;
    S.px = S.viewW < 520 ? 1.5 : 2;
    if (!S.canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    S.dpr = dpr;
    const targetW = Math.round(S.viewW * dpr);
    const targetH = Math.round(S.viewH * dpr);
    if (S.canvas.width !== targetW || S.canvas.height !== targetH) {
      S.canvas.width = targetW;
      S.canvas.height = targetH;
    }
    if (S.ctx && S.ctx.setTransform) {
      S.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function detectVisualLines(target) {
    if (!target.chars.length) {
      target.lines = [];
      return;
    }
    const groups = [];
    let curLine = [];
    let curRawLine = target.chars[0].rawLine;
    let curMidY = target.chars[0].baseTop + target.chars[0].baseH * 0.5;

    for (let i = 0; i < target.chars.length; i++) {
      const c = target.chars[i];
      const midY = c.baseTop + c.baseH * 0.5;
      const lineBreak = c.rawLine !== curRawLine;
      const wrapped = Math.abs(midY - curMidY) > Math.max(14, c.baseH * 0.56);
      if (i > 0 && (lineBreak || wrapped)) {
        groups.push(curLine);
        curLine = [];
        curRawLine = c.rawLine;
        curMidY = midY;
      } else if (curLine.length > 0) {
        curMidY = lerp(curMidY, midY, 0.25);
      }
      c.line = groups.length;
      curLine.push(i);
    }
    if (curLine.length) groups.push(curLine);
    target.lines = groups;
  }

  function buildHopAnchors(target) {
    target.hopAnchors = [];
    if (!target.chars.length) {
      target.lastCharIdx = -1;
      return;
    }
    const lastLine = target.lines[target.lines.length - 1] || [];
    let hangIdx = target.chars.length - 1;
    for (let i = lastLine.length - 1; i >= 0; i--) {
      const idx = lastLine[i];
      if (!target.chars[idx].isPunct) {
        hangIdx = idx;
        break;
      }
    }
    target.lastCharIdx = hangIdx;

    target.lines.forEach((indices, lIdx) => {
      if (!indices.length) return;
      const isLastLine = lIdx === target.lines.length - 1;
      const endTarget = isLastLine ? hangIdx : indices[indices.length - 1];
      const usable = indices.filter(idx => idx <= endTarget);
      if (!usable.length) return;

      if (target.isHero) {
        // Hero #introH1: hop EVERY single character for CJK lines (<= 14 chars/line)
        // so reveal-on-stomp reveals strictly 1-by-1!
        if (usable.length <= 14) {
          usable.forEach(idx => target.hopAnchors.push(idx));
          return;
        }
        const picked = new Set([usable[0], usable[usable.length - 1]]);
        const step = Math.max(2, Math.round((usable.length - 1) / 8));
        for (let i = step; i < usable.length - 1; i += step) {
          let best = usable[i];
          if (target.chars[best].isPunct && i > 0) best = usable[i - 1];
          if (target.chars[best].isPunct && i + 1 < usable.length) best = usable[i + 1];
          picked.add(best);
        }
        usable.filter(idx => picked.has(idx)).forEach(idx => target.hopAnchors.push(idx));
      } else {
        // Section h2.story-h2 (~19–24 CJK chars or longer EN): brisk comedic tempo
        // (~2.4–3.2s total), hopping every 1st or 2nd glyph!
        const maxPerTarget = target.lines.length > 1 ? 7 : 12;
        if (usable.length <= 10) {
          usable.forEach(idx => target.hopAnchors.push(idx));
          return;
        }
        const picked = new Set([usable[0], usable[usable.length - 1]]);
        const step = usable.length <= 26 ? 2 : Math.max(2, Math.round((usable.length - 1) / maxPerTarget));
        for (let i = step; i < usable.length - 1; i += step) {
          let best = usable[i];
          if (target.chars[best].isPunct && i > 0) best = usable[i - 1];
          if (target.chars[best].isPunct && i + 1 < usable.length) best = usable[i + 1];
          picked.add(best);
        }
        usable.filter(idx => picked.has(idx)).forEach(idx => target.hopAnchors.push(idx));
      }
    });

    if (target.hopAnchors[target.hopAnchors.length - 1] !== hangIdx) {
      target.hopAnchors.push(hangIdx);
    }
  }

  function measureTarget(target) {
    if (!target || !target.el || !target.chars.length) return;
    const savedTransforms = target.chars.map(c => (c.el && c.el.style) ? c.el.style.transform : '');
    const savedHidden = target.chars.map(c => hasCls(c.el, 'v25-char-hidden'));

    // Disable transforms cleanly during measurement so hidden scale(0.32) never skews geometry!
    addCls(target.el, 'v25-measuring');
    target.chars.forEach(c => {
      if (c.el && c.el.style && c.el.style.transform) c.el.style.transform = '';
    });

    const er = target.el.getBoundingClientRect
      ? target.el.getBoundingClientRect()
      : { left: 80, top: 180, width: 620, height: 80 };
    target.elLeft = Number.isFinite(er.left) ? er.left : 0;
    target.elTop = Number.isFinite(er.top) ? er.top : 0;

    target.chars.forEach((c, i) => {
      if (!c.el || !c.el.getBoundingClientRect) return;
      const r = c.el.getBoundingClientRect();
      c.baseLeft = Number.isFinite(r.left) ? r.left : target.elLeft + i * 32;
      c.baseTop = Number.isFinite(r.top) ? r.top : target.elTop;
      c.baseW = Math.max(8, Number.isFinite(r.width) && r.width > 0 ? r.width : c.baseW);
      c.baseH = Math.max(16, Number.isFinite(r.height) && r.height > 0 ? r.height : c.baseH);
      if (c.el.style && savedTransforms[i] && !savedHidden[i]) {
        c.el.style.transform = savedTransforms[i];
      }
    });

    removeCls(target.el, 'v25-measuring');
    detectVisualLines(target);
    buildHopAnchors(target);

    if (target.id === S.activeTargetId) {
      const last = target.chars[target.lastCharIdx];
      if (last) {
        S.gripX = last.baseLeft + last.baseW - 2;
        S.gripY = last.baseTop + Math.min(8, last.baseH * 0.17);
      }
    }
  }

  function measureAllTargets() {
    syncCanvasSize();
    for (let i = 0; i < S.targets.length; i++) {
      measureTarget(S.targets[i]);
    }
    S.measureDirty = false;
    S.scrollDirty = false;
  }

  // Fast 1-rect per-frame viewport lock so scrolling stays razor-crisp at 60/120Hz!
  function syncTargetViewportOffset(target) {
    if (!target || !target.el || !target.el.getBoundingClientRect || !target.chars.length) {
      return { dx: 0, dy: 0 };
    }
    const r = target.el.getBoundingClientRect();
    if (!Number.isFinite(r.left) || !Number.isFinite(r.top)) return { dx: 0, dy: 0 };
    const dx = r.left - target.elLeft;
    const dy = r.top - target.elTop;
    if (Math.abs(dx) < 0.2 && Math.abs(dy) < 0.2) return { dx: 0, dy: 0 };

    target.elLeft = r.left;
    target.elTop = r.top;
    for (let i = 0; i < target.chars.length; i++) {
      target.chars[i].baseLeft += dx;
      target.chars[i].baseTop += dy;
    }
    return { dx, dy };
  }

  function getCharTopCenter(target, idx, includeSpring) {
    const c = target && target.chars[idx];
    if (!c) return { x: S.viewW * 0.3, y: S.viewH * 0.3 };
    const dy = includeSpring ? c.y + (1 - c.sy) * (c.baseH * 0.72) : 0;
    return {
      x: c.baseLeft + c.baseW * 0.5,
      y: c.baseTop + Math.min(5, c.baseH * 0.10) + dy,
    };
  }

  function getHangGrip(target, includeSpring) {
    const c = target && target.chars[target.lastCharIdx];
    if (!c) return { x: S.gripX, y: S.gripY };
    const dy = includeSpring ? c.y + (1 - c.sy) * (c.baseH * 0.72) : 0;
    return {
      x: c.baseLeft + c.baseW - (c.isPunct ? 0 : 2) + (includeSpring ? Math.sin(c.rot) * (c.baseH * 0.25) : 0),
      y: c.baseTop + Math.min(8, c.baseH * 0.17) + dy,
    };
  }

  // ---------- 8. SPRING PHYSICS, REVEAL-ON-STOMP & CHAIN-REACTION RIPPLES ----------
  function applyCharTransform(c) {
    if (!c || !c.el || !c.el.style) return;
    if (!c.revealed) {
      c.el.style.transform = '';
      return;
    }
    const deg = (c.rot * 57.2958).toFixed(2);
    c.el.style.transform = `translate3d(0, ${c.y.toFixed(2)}px, 0) rotate(${deg}deg) scale(${c.sx.toFixed(3)}, ${c.sy.toFixed(3)})`;
  }

  function applyCharImpulse(c, strength, dir) {
    if (!c) return;
    const s = clamp(strength, 0.1, 1.8);
    c.vy += 178 * s;
    c.sy = clamp(c.sy - 0.072 * s, 0.64, 1.32);
    c.vsy -= 6.2 * s;
    c.sx = clamp(c.sx + 0.058 * s, 0.78, 1.32);
    c.vsx += 5.0 * s;
    c.vrot += (dir || 0) * 0.25 * s;
    c.hitCount++;
  }

  function applyRevealPopImpulse(c, strength, dir) {
    if (!c) return;
    const s = clamp(strength, 0.75, 1.55);
    c.y = 10.5;
    c.vy = -196 * s;
    c.sy = 0.68;
    c.vsy = 6.7 * s;
    c.sx = 1.26;
    c.vsx = -4.9 * s;
    c.rot = 0;
    c.vrot = (dir || 1) * 0.92;
    c.hitCount++;
    applyCharTransform(c);
  }

  function triggerLandingImpact(target, charIdx, strength, fromDir, revealMode) {
    const c = target && target.chars[charIdx];
    if (!c) return;
    S.impactEvents++;

    // Reveal-on-stomp: if landing on a hidden hero char, pop it straight out of the page!
    let poppedNew = false;
    if (revealMode) {
      // Also catch any skipped glyphs before this char on the same line (e.g. long English lines)
      const lineIndices = target.lines[c.line] || [];
      for (let i = 0; i < lineIndices.length; i++) {
        const li = lineIndices[i];
        if (li < charIdx && !target.chars[li].revealed) {
          revealChar(target.chars[li]);
          applyRevealPopImpulse(target.chars[li], strength * 0.72, (fromDir || 1) * 0.3);
        }
      }
      if (revealChar(c)) {
        poppedNew = true;
        applyRevealPopImpulse(c, strength, (fromDir || 1) * 0.55);
      } else {
        applyCharImpulse(c, strength, (fromDir || 1) * 0.55);
      }
      // If landing on the final hang glyph, pop any trailing punctuation on the same line too
      if (charIdx === target.lastCharIdx) {
        for (let i = charIdx + 1; i < target.chars.length; i++) {
          const tc = target.chars[i];
          if (tc.line === c.line && !tc.revealed) {
            revealChar(tc);
            applyRevealPopImpulse(tc, 0.78, 0.35);
          }
        }
      }
    } else {
      revealChar(c);
      applyCharImpulse(c, strength, (fromDir || 1) * 0.55);
    }

    // Same-line chain-reaction ripples: only disturb characters that are already revealed!
    const lineIndices = target.lines[c.line] || [];
    const posInLine = lineIndices.indexOf(charIdx);
    if (posInLine !== -1) {
      const neighbors = [
        { offset: -1, mul: 0.38, tilt: -2.0 },
        { offset: 1, mul: 0.38, tilt: 2.0 },
        { offset: -2, mul: 0.14, tilt: -1.1 },
        { offset: 2, mul: 0.14, tilt: 1.1 },
      ];
      neighbors.forEach(nb => {
        const nPos = posInLine + nb.offset;
        if (nPos < 0 || nPos >= lineIndices.length) return;
        const nc = target.chars[lineIndices[nPos]];
        if (!nc || !nc.revealed) return;
        const ns = strength * nb.mul;
        nc.vy += 175 * ns;
        nc.sy = clamp(nc.sy - 0.06 * ns, 0.74, 1.24);
        nc.vsy -= 4.2 * ns;
        nc.sx = clamp(nc.sx + 0.05 * ns, 0.84, 1.24);
        nc.vsx += 3.4 * ns;
        nc.vrot += nb.tilt * 0.19 * strength;
      });
    }

    const pt = getCharTopCenter(target, charIdx, true);
    spawnLandingParticles(pt.x, pt.y + 1, strength, poppedNew);
  }

  function stepSprings(dt) {
    const steps = 2;
    const h = dt / steps;
    const kY = 235, cY = 14.2;
    const kS = 260, cS = 11.4;
    const kR = 195, cR = 11.5;

    for (let tIdx = 0; tIdx < S.targets.length; tIdx++) {
      const target = S.targets[tIdx];
      for (let i = 0; i < target.chars.length; i++) {
        const c = target.chars[i];
        if (!c.revealed) continue;
        // Skip sleeping characters cleanly for low CPU overhead
        const hasEnergy = Math.abs(c.y) > 0.04 || Math.abs(c.vy) > 0.25
          || Math.abs(c.sx - 1) > 0.002 || Math.abs(c.vsx) > 0.01
          || Math.abs(c.sy - 1) > 0.002 || Math.abs(c.vsy) > 0.01
          || Math.abs(c.rot) > 0.0015 || Math.abs(c.vrot) > 0.01;
        if (!hasEnergy) {
          if (c.y !== 0 || c.sx !== 1 || c.sy !== 1 || c.rot !== 0) {
            c.y = 0; c.vy = 0; c.sx = 1; c.vsx = 0; c.sy = 1; c.vsy = 0; c.rot = 0; c.vrot = 0;
            if (c.el && c.el.style && c.el.style.transform) c.el.style.transform = '';
          }
          continue;
        }
        for (let st = 0; st < steps; st++) {
          const ay = -kY * c.y - cY * c.vy;
          c.vy += ay * h;
          c.y += c.vy * h;

          const asx = -kS * (c.sx - 1) - cS * c.vsx;
          c.vsx += asx * h;
          c.sx += c.vsx * h;

          const asy = -kS * (c.sy - 1) - cS * c.vsy;
          c.vsy += asy * h;
          c.sy += c.vsy * h;

          const ar = -kR * c.rot - cR * c.vrot;
          c.vrot += ar * h;
          c.rot += c.vrot * h;
        }

        if (!Number.isFinite(c.y) || !Number.isFinite(c.sx) || !Number.isFinite(c.sy) || !Number.isFinite(c.rot)) {
          c.y = 0; c.vy = 0; c.sx = 1; c.vsx = 0; c.sy = 1; c.vsy = 0; c.rot = 0; c.vrot = 0;
        }
        c.sx = clamp(c.sx, 0.58, 1.48);
        c.sy = clamp(c.sy, 0.58, 1.42);
        c.rot = clamp(c.rot, -0.35, 0.35);

        const awake = Math.abs(c.y) > 0.04 || Math.abs(c.vy) > 0.25
          || Math.abs(c.sx - 1) > 0.002 || Math.abs(c.sy - 1) > 0.002
          || Math.abs(c.rot) > 0.0015 || Math.abs(c.vrot) > 0.01;
        if (!awake) {
          c.y = 0; c.vy = 0; c.sx = 1; c.vsx = 0; c.sy = 1; c.vsy = 0; c.rot = 0; c.vrot = 0;
          if (c.el && c.el.style && c.el.style.transform) c.el.style.transform = '';
        } else {
          applyCharTransform(c);
        }
      }
    }
  }

  function resetTargetSprings(target) {
    if (!target) return;
    target.chars.forEach(c => {
      c.y = 0; c.vy = 0; c.sx = 1; c.vsx = 0; c.sy = 1; c.vsy = 0; c.rot = 0; c.vrot = 0;
      c.hitCount = 0;
      if (c.el && c.el.style) c.el.style.transform = '';
    });
  }

  // ---------- 9. PIXEL PARTICLES & SECONDARY-MOTION SCARF ----------
  function spawnLandingParticles(x, y, strength, extraSparkle) {
    const count = extraSparkle ? 7 : (strength > 1.1 ? 6 : 4);
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const isSpark = extraSparkle ? i >= 3 : (strength > 1.05 && i >= count - 2);
      S.particles.push({
        x: x + side * (3 + Math.random() * 7),
        y: y + (extraSparkle ? 2 : 0) - Math.random() * 3,
        vx: side * (26 + Math.random() * 54) * (isSpark ? 1.18 : 0.9),
        vy: -(24 + Math.random() * 52) * (isSpark ? 1.32 : 0.85),
        life: 0,
        maxLife: isSpark ? 0.42 : (0.28 + Math.random() * 0.12),
        size: isSpark ? 3 : (Math.random() < 0.5 ? 2 : 3),
        color: isSpark ? (i % 2 === 0 ? '#FCD34D' : '#60A5FA') : (Math.random() < 0.55 ? '#94A3B8' : '#CBD5E1'),
        gravity: isSpark ? 128 : 185,
      });
    }
  }

  function spawnRunDust(x, y) {
    for (let i = 0; i < 2; i++) {
      S.particles.push({
        x: x - 6 - Math.random() * 6,
        y: y - 2 - Math.random() * 4,
        vx: -(18 + Math.random() * 26),
        vy: -(10 + Math.random() * 22),
        life: 0,
        maxLife: 0.24 + Math.random() * 0.10,
        size: 2,
        color: i === 0 ? '#CBD5E1' : '#94A3B8',
        gravity: 40,
      });
    }
  }

  function spawnHoverSparkle(x, y) {
    for (let i = 0; i < 3; i++) {
      S.particles.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y + 6 + Math.random() * 14,
        vx: (Math.random() - 0.5) * 24,
        vy: -(18 + Math.random() * 26),
        life: 0,
        maxLife: 0.45,
        size: 2,
        color: i === 0 ? '#FCD34D' : '#60A5FA',
        gravity: 16,
      });
    }
  }

  function updateParticles(dt) {
    for (let i = S.particles.length - 1; i >= 0; i--) {
      const p = S.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        S.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  function initScarf(x, y) {
    S.scarf = [];
    for (let i = 0; i < 4; i++) {
      S.scarf.push({ x: x - i * 4, y: y - 16 });
    }
  }

  function updateScarf(dt, anchorX, anchorY, t) {
    if (!S.scarf.length) initScarf(anchorX, anchorY);
    const n0 = S.scarf[0];
    n0.x = anchorX;
    n0.y = anchorY;
    const isHanging = S.phase === 'hang';
    const windX = isHanging
      ? Math.sin(t * 2.1) * 3.4 - 2.6
      : -S.facing * 4.5;
    const segLen = 3.6;

    for (let i = 1; i < S.scarf.length; i++) {
      const prev = S.scarf[i - 1];
      const cur = S.scarf[i];
      const flutter = Math.sin(t * (isHanging ? 5.2 : 13.0) + i * 1.1) * (isHanging ? 1.8 : 2.6);
      const targetX = prev.x + windX * 0.72;
      const targetY = prev.y + (isHanging ? 2.6 : 0.8) + flutter;
      const k = clamp(dt * 18, 0.12, 0.55);
      cur.x = lerp(cur.x, targetX, k);
      cur.y = lerp(cur.y, targetY, k);

      const dx = cur.x - prev.x;
      const dy = cur.y - prev.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist > segLen) {
        cur.x = prev.x + (dx / dist) * segLen;
        cur.y = prev.y + (dy / dist) * segLen;
      }
    }
  }

  // ---------- 10. PIXAR TIMELINE COMPILERS (ENTRANCE + SCROLL-COMPANION) ----------
  function compileEntranceTimeline(target) {
    S.mode = 'entrance';
    S.segments = [];
    S.triggeredSegs.clear();
    if (!target || !target.hopAnchors.length) {
      S.totalAnimDur = 0;
      return;
    }

    let t = 0;
    const addSeg = (seg) => {
      seg.t0 = t;
      seg.t1 = t + seg.dur;
      S.segments.push(seg);
      t = seg.t1;
    };

    // Act A — Snappy sprint-in & crouch-vault onto first hidden char
    addSeg({ kind: 'run', dur: 0.36, anchorIdx: target.hopAnchors[0], facing: 1 });
    addSeg({ kind: 'crouch', dur: 0.13, anchorIdx: target.hopAnchors[0], facing: 1, preVault: true });
    addSeg({
      kind: 'vault',
      dur: 0.26,
      fromAnchor: target.hopAnchors[0],
      toAnchor: target.hopAnchors[0],
      arcH: 52,
      facing: 1,
      impactStrength: 1.24,
    });

    // Acts B, C, D — Sequential stomp-reveal cascade across Line 1 & Line 2
    const totalHops = target.hopAnchors.length - 1;
    for (let i = 0; i < totalHops; i++) {
      const fromIdx = target.hopAnchors[i];
      const toIdx = target.hopAnchors[i + 1];
      const fromLine = target.chars[fromIdx].line;
      const toLine = target.chars[toIdx].line;
      const isLineLeap = toLine > fromLine;
      const isLastHop = i === totalHops - 1;

      if (isLineLeap) {
        addSeg({ kind: 'crouch', dur: 0.15, anchorIdx: fromIdx, facing: -1, lookDown: true });
        addSeg({
          kind: 'lineLeap',
          dur: 0.42,
          fromAnchor: fromIdx,
          toAnchor: toIdx,
          arcH: 54,
          facing: -1,
          impactStrength: 1.30,
        });
      } else if (isLastHop) {
        addSeg({ kind: 'crouch', dur: 0.11, anchorIdx: fromIdx, facing: 1, preFinale: true });
        addSeg({
          kind: 'hop',
          dur: 0.24,
          fromAnchor: fromIdx,
          toAnchor: toIdx,
          arcH: 50,
          facing: 1,
          impactStrength: 1.36,
          isFinale: true,
        });
      } else {
        const onLine2 = fromLine > 0;
        const progress = totalHops > 0 ? i / totalHops : 0;
        const crouchDur = onLine2 ? lerp(0.068, 0.054, progress) : 0.070;
        const hopDur = onLine2 ? lerp(0.136, 0.118, progress) : 0.142;
        addSeg({ kind: 'crouch', dur: crouchDur, anchorIdx: fromIdx, facing: 1 });
        addSeg({
          kind: 'hop',
          dur: hopDur,
          fromAnchor: fromIdx,
          toAnchor: toIdx,
          arcH: 34 + (i % 3) * 5,
          facing: 1,
          impactStrength: 0.98 + (i % 2) * 0.12,
        });
      }
    }

    // Act E — Comic double-bounce & latch onto top-right corner of final glyph
    addSeg({ kind: 'landPause', dur: 0.10, anchorIdx: target.lastCharIdx, facing: 1 });
    addSeg({ kind: 'finaleBounce', dur: 0.24, anchorIdx: target.lastCharIdx, arcH: 26, impactStrength: 0.86 });
    addSeg({ kind: 'latch', dur: 0.20, anchorIdx: target.lastCharIdx, arcH: 20 });

    S.totalAnimDur = t;
  }

  function compileCompanionTimeline(target, origin) {
    S.mode = 'companion';
    S.segments = [];
    S.triggeredSegs.clear();
    if (!target || !target.hopAnchors.length) {
      S.totalAnimDur = 0;
      return;
    }

    let t = 0;
    const addSeg = (seg) => {
      seg.t0 = t;
      seg.t1 = t + seg.dur;
      S.segments.push(seg);
      t = seg.t1;
    };

    const firstPt = getCharTopCenter(target, target.hopAnchors[0], false);
    const dist = Math.hypot(firstPt.x - origin.x, firstPt.y - origin.y);
    const vaultFacing = firstPt.x >= origin.x ? 1 : -1;
    const vaultArc = clamp(58 + dist * 0.14, 68, 138);
    const vaultDur = clamp(0.46 + dist / 2600, 0.46, 0.62);

    // Sweeping parabolic vault from previous hanging spot directly onto target's first glyph!
    addSeg({
      kind: 'companionVault',
      dur: vaultDur,
      toAnchor: target.hopAnchors[0],
      arcH: vaultArc,
      facing: vaultFacing,
      impactStrength: 1.24,
    });

    // Brisk rhythmic stomp across the section heading (~2.4–3.2s total!)
    const totalHops = target.hopAnchors.length - 1;
    for (let i = 0; i < totalHops; i++) {
      const fromIdx = target.hopAnchors[i];
      const toIdx = target.hopAnchors[i + 1];
      const fromLine = target.chars[fromIdx].line;
      const toLine = target.chars[toIdx].line;
      const isLineLeap = toLine > fromLine;
      const isLastHop = i === totalHops - 1;

      if (isLineLeap) {
        addSeg({ kind: 'crouch', dur: 0.08, anchorIdx: fromIdx, facing: -1, lookDown: true });
        addSeg({
          kind: 'lineLeap',
          dur: 0.28,
          fromAnchor: fromIdx,
          toAnchor: toIdx,
          arcH: 46,
          facing: -1,
          impactStrength: 1.22,
        });
      } else if (isLastHop) {
        addSeg({ kind: 'crouch', dur: 0.075, anchorIdx: fromIdx, facing: 1, preFinale: true });
        addSeg({
          kind: 'hop',
          dur: 0.18,
          fromAnchor: fromIdx,
          toAnchor: toIdx,
          arcH: 44,
          facing: 1,
          impactStrength: 1.30,
          isFinale: true,
        });
      } else {
        const progress = totalHops > 0 ? i / totalHops : 0;
        const crouchDur = totalHops > 10 ? 0.042 : 0.048;
        const hopDur = lerp(0.132, 0.114, progress);
        addSeg({ kind: 'crouch', dur: crouchDur, anchorIdx: fromIdx, facing: 1 });
        addSeg({
          kind: 'hop',
          dur: hopDur,
          fromAnchor: fromIdx,
          toAnchor: toIdx,
          arcH: 30 + (i % 3) * 4,
          facing: 1,
          impactStrength: 0.94 + (i % 2) * 0.14,
        });
      }
    }

    addSeg({ kind: 'landPause', dur: 0.06, anchorIdx: target.lastCharIdx, facing: 1 });
    addSeg({ kind: 'finaleBounce', dur: 0.18, anchorIdx: target.lastCharIdx, arcH: 22, impactStrength: 0.84 });
    addSeg({ kind: 'latch', dur: 0.18, anchorIdx: target.lastCharIdx, arcH: 18 });

    S.totalAnimDur = t;
  }

  // ---------- 11. CHOREOGRAPHY EVALUATOR ----------
  function evaluateChoreography(target, t) {
    if (!target || !target.chars.length || !S.segments.length) return;

    const first = target.chars[target.hopAnchors[0]];
    const runStartX = Math.max(-24, first.baseLeft - 118);
    const runEndX = first.baseLeft - Math.min(26, first.baseW * 0.65);
    const runGroundY = first.baseTop + first.baseH;
    const isRevealRun = S.mode === 'entrance' && target.isHero && !S.reducedMotion;

    // Trigger landing impacts strictly once as timeline crosses each landing boundary
    for (let i = 0; i < S.segments.length; i++) {
      const seg = S.segments[i];
      const isLanding = seg.kind === 'vault'
        || seg.kind === 'companionVault'
        || seg.kind === 'hop'
        || seg.kind === 'lineLeap'
        || seg.kind === 'finaleBounce';
      if (isLanding && t >= seg.t1 && !S.triggeredSegs.has(i)) {
        S.triggeredSegs.add(i);
        const charIdx = seg.toAnchor !== undefined ? seg.toAnchor : seg.anchorIdx;
        triggerLandingImpact(target, charIdx, seg.impactStrength || 1.0, seg.facing || 1, isRevealRun);
      }
    }

    // Hang / idle state after choreography finishes
    if (t >= S.totalAnimDur) {
      if (isRevealRun) revealAllChars(target);
      S.phase = 'hang';
      const settleT = t - S.totalAnimDur;
      const grip = getHangGrip(target, true);
      S.gripX = grip.x;
      S.gripY = grip.y;
      S.heroX = grip.x;
      S.heroY = grip.y;
      S.facing = 1;
      S.heroSX = 1;
      S.heroSY = 1;
      const pendulum = 0.44 * Math.exp(-2.35 * settleT) * Math.sin(7.4 * settleT);
      const breeze = Math.sin(settleT * 1.65) * 0.048;
      const hoverKick = S.hovering ? Math.sin(settleT * 11.5) * 0.085 : 0;
      S.heroRot = pendulum + breeze + hoverKick;
      S.pose = S.hovering ? 'hangWave' : 'hang';
      S.shadowAlpha = 0;
      S.activeCharIdx = target.lastCharIdx;
      S.activeAnchorPos = target.hopAnchors.length - 1;
      syncTriggerButton(true, target);
      return;
    }

    syncTriggerButton(false, target);

    let seg = S.segments[S.segments.length - 1];
    for (let i = 0; i < S.segments.length; i++) {
      if (t >= S.segments[i].t0 && t < S.segments[i].t1) {
        seg = S.segments[i];
        break;
      }
    }
    const u = clamp((t - seg.t0) / (seg.dur || 1), 0, 1);
    S.heroRot = 0;

    if (seg.kind === 'run') {
      S.phase = 'run';
      S.facing = 1;
      const easeU = easeOutCubic(u * 0.92 + u * 0.08);
      S.heroX = lerp(runStartX, runEndX, easeU);
      const strideBob = Math.abs(Math.sin(t * 22)) * 2.5;
      S.heroY = runGroundY - strideBob;
      S.pose = 'run' + (Math.floor(t * 16) % 4);
      S.heroSX = 1.03;
      S.heroSY = 0.98;
      S.shadowX = S.heroX;
      S.shadowY = runGroundY;
      S.shadowScale = 0.9;
      S.shadowAlpha = 0.14;
      S.activeCharIdx = seg.anchorIdx;
      S.activeAnchorPos = 0;
      if (t - S.lastRunDustT > 0.085 && S.heroX > 0) {
        S.lastRunDustT = t;
        spawnRunDust(S.heroX, runGroundY);
      }
    } else if (seg.kind === 'crouch') {
      S.phase = 'crouch';
      S.facing = seg.facing || 1;
      if (seg.preVault) {
        S.heroX = runEndX + 2;
        S.heroY = runGroundY;
        S.shadowX = S.heroX;
        S.shadowY = runGroundY;
        S.shadowScale = 1.1;
        S.shadowAlpha = 0.16;
      } else {
        const pt = getCharTopCenter(target, seg.anchorIdx, true);
        S.heroX = pt.x;
        S.heroY = pt.y;
        S.shadowX = pt.x;
        S.shadowY = pt.y + 1;
        S.shadowScale = 1.15;
        S.shadowAlpha = 0.20;
      }
      const sq = Math.sin(u * Math.PI);
      S.pose = u < 0.32 ? 'land' : 'crouch';
      S.heroSX = 1 + 0.18 * sq;
      S.heroSY = 1 - 0.18 * sq;
      S.activeCharIdx = seg.anchorIdx;
      S.activeAnchorPos = target.hopAnchors.indexOf(seg.anchorIdx);
    } else if (seg.kind === 'vault') {
      S.phase = 'vault';
      S.facing = 1;
      const p0 = { x: runEndX + 2, y: runGroundY };
      const p1 = getCharTopCenter(target, seg.toAnchor, false);
      const lift = 4 * seg.arcH * u * (1 - u);
      S.heroX = lerp(p0.x, p1.x, u);
      S.heroY = lerp(p0.y, p1.y, u) - lift;
      setJumpPoseAndStretch(u);
      const targetVisible = !!(target.chars[seg.toAnchor] && target.chars[seg.toAnchor].revealed);
      const baseY = lerp(p0.y, p1.y, u);
      S.shadowX = S.heroX;
      S.shadowY = targetVisible && u > 0.45 ? p1.y + 1 : baseY;
      S.shadowScale = clamp(1 - lift / 95, 0.35, 1);
      S.shadowAlpha = targetVisible ? clamp(0.18 * (1 - lift / 80), 0.04, 0.18) : clamp(0.11 * (1 - u), 0.0, 0.11);
      S.activeCharIdx = seg.toAnchor;
      S.activeAnchorPos = 0;
    } else if (seg.kind === 'companionVault') {
      S.phase = 'vault';
      const p0 = S.vaultOrigin;
      const p1 = getCharTopCenter(target, seg.toAnchor, false);
      const easeU = easeInOutQuad(u);
      const lift = 4 * seg.arcH * u * (1 - u);
      S.facing = p1.x >= p0.x ? 1 : -1;
      S.heroX = lerp(p0.x, p1.x, easeU);
      S.heroY = lerp(p0.y, p1.y, easeU) - lift;
      setJumpPoseAndStretch(u);
      S.heroRot = S.facing * Math.sin(u * Math.PI) * 0.16;
      S.shadowX = p1.x;
      S.shadowY = p1.y + 1;
      S.shadowScale = clamp(0.45 + 0.55 * u, 0.45, 1.0);
      S.shadowAlpha = clamp(0.18 * u * u, 0, 0.18);
      S.activeCharIdx = seg.toAnchor;
      S.activeAnchorPos = 0;
    } else if (seg.kind === 'hop' || seg.kind === 'lineLeap') {
      S.phase = seg.kind;
      S.facing = seg.facing || 1;
      const p0 = getCharTopCenter(target, seg.fromAnchor, true);
      const p1 = getCharTopCenter(target, seg.toAnchor, false);
      const lift = 4 * seg.arcH * u * (1 - u);
      S.heroX = lerp(p0.x, p1.x, u);
      S.heroY = lerp(p0.y, p1.y, u) - lift;
      setJumpPoseAndStretch(u);
      const destRevealed = !!(target.chars[seg.toAnchor] && target.chars[seg.toAnchor].revealed);
      S.shadowX = S.heroX;
      S.shadowY = (u < 0.5 || !destRevealed) ? p0.y + 1 : p1.y + 1;
      S.shadowScale = clamp(1 - lift / 85, 0.36, 1.0);
      const shadowMul = (!destRevealed && u >= 0.5) ? 0.38 : 1;
      S.shadowAlpha = clamp(0.16 * (1 - lift / 72) * shadowMul, 0.02, 0.16);
      S.activeCharIdx = seg.toAnchor;
      S.activeAnchorPos = target.hopAnchors.indexOf(seg.toAnchor);
    } else if (seg.kind === 'landPause') {
      S.phase = 'land';
      S.facing = 1;
      const pt = getCharTopCenter(target, seg.anchorIdx, true);
      S.heroX = pt.x;
      S.heroY = pt.y;
      S.pose = 'land';
      const sq = Math.sin(u * Math.PI);
      S.heroSX = 1 + 0.22 * sq;
      S.heroSY = 1 - 0.20 * sq;
      S.shadowX = pt.x;
      S.shadowY = pt.y + 1;
      S.shadowScale = 1.15;
      S.shadowAlpha = 0.22;
      S.activeCharIdx = seg.anchorIdx;
    } else if (seg.kind === 'finaleBounce') {
      S.phase = 'finaleBounce';
      S.facing = 1;
      const pt = getCharTopCenter(target, seg.anchorIdx, true);
      const lc = target.chars[seg.anchorIdx];
      const offsetX = lerp(0, Math.min(8, lc.baseW * 0.22), u);
      const lift = 4 * seg.arcH * u * (1 - u);
      S.heroX = pt.x + offsetX;
      S.heroY = pt.y - lift;
      setJumpPoseAndStretch(u);
      S.shadowX = S.heroX;
      S.shadowY = pt.y + 1;
      S.shadowScale = clamp(1 - lift / 56, 0.5, 1);
      S.shadowAlpha = clamp(0.18 * (1 - lift / 50), 0.06, 0.18);
      S.activeCharIdx = seg.anchorIdx;
    } else if (seg.kind === 'latch') {
      S.phase = 'latch';
      S.facing = 1;
      const pt = getCharTopCenter(target, seg.anchorIdx, true);
      const lc = target.chars[seg.anchorIdx];
      const startX = pt.x + Math.min(8, lc.baseW * 0.22);
      const startY = pt.y;
      const grip = getHangGrip(target, true);
      const easeU = easeInOutQuad(u);
      const lift = 4 * seg.arcH * u * (1 - u);
      S.heroX = lerp(startX, grip.x, easeU);
      S.heroY = lerp(startY, grip.y, easeU) - lift;
      S.pose = u < 0.58 ? 'jumpApex' : 'hang';
      S.heroSX = 1;
      S.heroSY = 1;
      S.heroRot = lerp(0.18, 0.42, easeU);
      S.shadowAlpha = 0.08 * (1 - u);
      S.activeCharIdx = seg.anchorIdx;
    }
  }

  function setJumpPoseAndStretch(u) {
    if (u < 0.34) {
      S.pose = 'jumpUp';
      const k = 1 - u / 0.34;
      S.heroSX = 1 - 0.12 * k;
      S.heroSY = 1 + 0.16 * k;
    } else if (u < 0.68) {
      S.pose = 'jumpApex';
      S.heroSX = 1.04;
      S.heroSY = 0.96;
    } else {
      S.pose = 'jumpFall';
      const k = (u - 0.68) / 0.32;
      S.heroSX = 1 - 0.08 * k;
      S.heroSY = 1 + 0.10 * k;
    }
  }

  // ---------- 12. INTERACTIVE HANGING HIT TARGET (VIEWPORT-FIXED) ----------
  function syncTriggerButton(visible, target) {
    if (!S.trigger) return;
    if (!visible || !target || !isEnvironmentActive()) {
      if (S.trigger.style.display !== 'none') S.trigger.style.display = 'none';
      return;
    }
    const grip = getHangGrip(target, true);
    // Avoid blocking clicks on the sticky navbar when scrolled up
    if (grip.y < 54 || grip.y > S.viewH + 12 || grip.x < -30 || grip.x > S.viewW + 30) {
      if (S.trigger.style.display !== 'none') S.trigger.style.display = 'none';
      return;
    }
    const bodyH = 20 * S.px;
    S.trigger.style.display = 'block';
    S.trigger.style.left = `${Math.round(grip.x)}px`;
    S.trigger.style.top = `${Math.round(grip.y)}px`;
    S.trigger.style.height = `${Math.round(bodyH + 14)}px`;
    if (S.trigger.setAttribute) {
      S.trigger.setAttribute('aria-label', isZh() ? '点击重播标题跳跃动画' : 'Click to replay title hop animation');
    }
    if (S.pill) {
      S.pill.textContent = isZh() ? '点我再跳一遍' : 'Replay hop';
    }
  }

  // ---------- 13. CRISP 16-BIT PIXEL CANVAS RENDERER ----------
  function drawSprite(ctx, matrix, px, anchorX, anchorY, isBlink) {
    for (let r = 0; r < matrix.length; r++) {
      const row = matrix[r];
      for (let c = 0; c < row.length; c++) {
        const key = row[c];
        if (key === '.') continue;
        let color = PALETTE[key];
        if (isBlink && (key === 'e' || key === 'w') && r >= 4 && r <= 10) {
          const below = matrix[r + 1] ? matrix[r + 1][c] : '.';
          color = below === 'e' ? PALETTE.s : '#1E293B';
        }
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(
          Math.round((c - anchorX) * px),
          Math.round((r - anchorY) * px),
          Math.ceil(px),
          Math.ceil(px)
        );
      }
    }
  }

  function drawScarf(ctx, px) {
    if (S.scarf.length < 2) return;
    const size = Math.max(2, Math.round(px * 1.45));
    ctx.fillStyle = '#0F172A';
    for (let i = 1; i < S.scarf.length; i++) {
      const n = S.scarf[i];
      ctx.fillRect(Math.round(n.x) - 1, Math.round(n.y) - 1, size + 2, size + 2);
    }
    for (let i = 1; i < S.scarf.length; i++) {
      const n = S.scarf[i];
      ctx.fillStyle = i === S.scarf.length - 1 ? '#FCD34D' : (i === 1 ? '#B45309' : '#F59E0B');
      ctx.fillRect(Math.round(n.x), Math.round(n.y), size, size);
    }
  }

  function drawParticles(ctx) {
    for (let i = 0; i < S.particles.length; i++) {
      const p = S.particles[i];
      const alpha = clamp(1 - p.life / p.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      const sz = Math.round(p.size);
      ctx.fillRect(Math.round(p.x - sz * 0.5), Math.round(p.y - sz * 0.5), sz, sz);
    }
    ctx.globalAlpha = 1;
  }

  function renderFrame() {
    const ctx = S.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, S.viewW, S.viewH);
    const active = getActiveTarget();
    if (!active || !active.chars.length) return;
    if (!Number.isFinite(S.heroX) || !Number.isFinite(S.heroY)) return;

    // 1. Contact shadow
    if (S.shadowAlpha > 0.01 && Number.isFinite(S.shadowX) && Number.isFinite(S.shadowY)) {
      ctx.save();
      ctx.fillStyle = `rgba(15, 23, 42, ${S.shadowAlpha.toFixed(3)})`;
      const sw = Math.round(13 * S.px * S.shadowScale);
      const sh = Math.round(3 * S.shadowScale + 1);
      ctx.fillRect(Math.round(S.shadowX - sw * 0.5), Math.round(S.shadowY - sh * 0.5), sw, sh);
      ctx.restore();
    }

    // 2. Dynamic amber-gold scarf behind hero
    drawScarf(ctx, S.px);

    // 3. Pixel-art hero character
    const sprite = SPRITES[S.pose] || SPRITES.hang;
    const isHanging = S.pose === 'hang' || S.pose === 'hangWave';
    const anchorX = 8;
    const anchorY = isHanging ? 1 : 19;

    ctx.save();
    ctx.translate(Math.round(S.heroX), Math.round(S.heroY));
    if (Math.abs(S.heroRot) > 0.001) ctx.rotate(S.heroRot);
    ctx.scale(S.facing * S.heroSX, S.heroSY);
    drawSprite(ctx, sprite, S.px, anchorX, anchorY, S.isBlinking);
    ctx.restore();

    // 4. Crisp impact dust & reveal sparkles
    if (S.particles.length) drawParticles(ctx);
  }

  // ---------- 14. MAIN SIMULATION STEP (SHARED BY RAF & HEADLESS TESTS) ----------
  function step(dtRaw) {
    const dt = clamp(Number(dtRaw) || 0.016, 0, 0.033);
    if (S.measureDirty) measureAllTargets();
    const active = getActiveTarget();
    if (!active || !active.chars.length) return;

    // Keep cached target coordinates glued to viewport during scrolling!
    const delta = syncTargetViewportOffset(active);
    if (delta.dx !== 0 || delta.dy !== 0) {
      if (S.phase === 'hang') {
        S.heroX += delta.dx;
        S.heroY += delta.dy;
        S.gripX += delta.dx;
        S.gripY += delta.dy;
      }
      for (let i = 0; i < S.scarf.length; i++) {
        S.scarf[i].x += delta.dx;
        S.scarf[i].y += delta.dy;
      }
      for (let i = 0; i < S.particles.length; i++) {
        S.particles[i].x += delta.dx;
        S.particles[i].y += delta.dy;
      }
    }

    S.time += dt;

    if (S.phase === 'hang') {
      S.blinkTimer -= dt;
      if (S.blinkTimer <= 0) {
        if (S.isBlinking) {
          S.isBlinking = false;
          S.blinkTimer = 3.2 + Math.random() * 1.1;
        } else {
          S.isBlinking = true;
          S.blinkTimer = 0.13;
        }
      }
    } else {
      S.isBlinking = false;
    }

    evaluateChoreography(active, S.time);
    stepSprings(dt);

    const isHanging = S.pose === 'hang' || S.pose === 'hangWave';
    const scarfAnchorX = S.heroX + (isHanging ? Math.sin(S.heroRot) * -10 * S.px - 2 : -S.facing * 4);
    const scarfAnchorY = S.heroY + (isHanging ? 9 * S.px : -10 * S.px);
    updateScarf(dt, scarfAnchorX, scarfAnchorY, S.time);

    updateParticles(dt);
    renderFrame();
  }

  function isEnvironmentActive() {
    if (S.paused) return false;
    const splash = S.splash || document.getElementById(SPLASH_ID);
    if (splash && splash.hidden) return false;
    if (window.STATE && window.STATE.introVisible === false) return false;
    if (document.hidden) return false;
    return true;
  }

  function syncEnvironmentVisibility() {
    const active = isEnvironmentActive();
    if (S.canvas && S.canvas.style) {
      S.canvas.style.display = active ? 'block' : 'none';
    }
    if (!active) {
      if (S.trigger && S.trigger.style) S.trigger.style.display = 'none';
      stopLoop();
      return false;
    }
    if (S.reducedMotion) {
      settleImmediately(getActiveTarget());
      return true;
    }
    if (S.rafId === null) startLoop();
    return true;
  }

  function tick(ts) {
    if (!isEnvironmentActive()) {
      syncEnvironmentVisibility();
      return;
    }
    if (!S.lastTs) S.lastTs = ts;
    const dt = clamp((ts - S.lastTs) / 1000, 0, 0.033);
    S.lastTs = ts;
    step(dt);
    if (S.reducedMotion || !isEnvironmentActive()) {
      S.rafId = null;
      return;
    }
    S.rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (S.rafId !== null || S.reducedMotion) return;
    if (!isEnvironmentActive()) return;
    if (S.canvas && S.canvas.style) S.canvas.style.display = 'block';
    S.lastTs = 0;
    S.rafId = window.requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (S.rafId !== null && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(S.rafId);
    }
    S.rafId = null;
    S.lastTs = 0;
  }

  // ---------- 15. REDUCED-MOTION STATIC PERCH ----------
  function settleImmediately(target) {
    const t = target || getActiveTarget();
    if (!t || !t.chars.length) return;
    revealAllChars(t);
    resetTargetSprings(t);
    syncTargetViewportOffset(t);
    S.particles = [];
    S.time = S.totalAnimDur + 4.0;
    S.mode = 'hang';
    S.phase = 'hang';
    S.pose = 'hang';
    S.facing = 1;
    S.heroSX = 1;
    S.heroSY = 1;
    S.heroRot = 0;
    const grip = getHangGrip(t, false);
    S.gripX = grip.x;
    S.gripY = grip.y;
    S.heroX = grip.x;
    S.heroY = grip.y;
    S.shadowAlpha = 0;
    S.activeCharIdx = t.lastCharIdx;
    S.activeAnchorPos = t.hopAnchors.length - 1;
    initScarf(grip.x - 2, grip.y + 9 * S.px);
    if (S.canvas && S.canvas.style) {
      S.canvas.style.display = isEnvironmentActive() ? 'block' : 'none';
    }
    syncTriggerButton(true, t);
    renderFrame();
    stopLoop();
  }

  // ---------- 16. SCROLL-COMPANION TARGET SELECTION & SWITCHING ----------
  function pickActiveTargetId() {
    if (!S.targets.length) return 'hero';
    const scrollY = getScrollY();
    if (scrollY < 180) return 'hero';

    const vh = S.viewH || getViewportSize().h;
    const minTop = 68;
    const maxTop = vh * 0.62;
    const focusY = vh * 0.32;

    let bestId = null;
    let bestDist = Infinity;

    for (let i = 0; i < S.targets.length; i++) {
      const t = S.targets[i];
      if (!t || !t.el || !t.el.getBoundingClientRect) continue;
      const r = t.el.getBoundingClientRect();
      if ((r.width === 0 && r.height === 0) || !Number.isFinite(r.top)) continue;
      if (r.top >= minTop && r.top <= maxTop) {
        const dist = Math.abs(r.top - focusY);
        if (dist < bestDist) {
          bestDist = dist;
          bestId = t.id;
        }
      }
    }

    if (bestId) return bestId;

    // Sticky hysteresis: if user is reading inside a tall section between headings,
    // stay on the current target instead of jumping prematurely back to hero.
    const cur = getActiveTarget();
    if (cur && cur.el && cur.el.getBoundingClientRect) {
      const cr = cur.el.getBoundingClientRect();
      if (cr.top < maxTop && cr.bottom > -vh * 1.6) {
        return cur.id;
      }
    }

    // Fallback: last heading scrolled above upper-middle threshold
    let fallbackId = 'hero';
    for (let i = 0; i < S.targets.length; i++) {
      const t = S.targets[i];
      if (!t || !t.el || !t.el.getBoundingClientRect) continue;
      const r = t.el.getBoundingClientRect();
      if (Number.isFinite(r.top) && r.top <= maxTop) {
        fallbackId = t.id;
      }
    }
    return fallbackId;
  }

  function switchTarget(nextId, opts) {
    const next = S.targetMap[nextId];
    if (!next || !next.chars.length) return false;
    const options = opts || {};
    const prev = getActiveTarget();

    if (prev && prev.id === next.id && !options.force) {
      return false;
    }

    // Never leave #introH1 stuck partially hidden if user scrolls away mid-entrance!
    if (prev && prev.isHero && prev.id !== next.id) {
      revealAllChars(prev);
      for (let i = 0; i < prev.chars.length; i++) {
        applyCharTransform(prev.chars[i]);
      }
    }

    // Clamp starting viewport coordinates so even large nav-dock jumps vault cleanly into view
    const rawX = Number.isFinite(S.heroX) && (S.heroX !== 0 || S.heroY !== 0)
      ? S.heroX
      : (prev && prev.chars.length ? getHangGrip(prev, false).x : S.viewW * 0.25);
    const rawY = Number.isFinite(S.heroY) && (S.heroX !== 0 || S.heroY !== 0)
      ? S.heroY
      : (prev && prev.chars.length ? getHangGrip(prev, false).y : -28);
    const startX = clamp(rawX, 24, Math.max(24, S.viewW - 24));
    const startY = clamp(rawY, -42, S.viewH + 42);

    S.activeTargetId = next.id;
    S.reducedMotion = getReducedMotion();
    syncCanvasSize();
    measureTarget(next);
    revealAllChars(next);
    resetTargetSprings(next);

    if (S.reducedMotion && !options.allowReduced) {
      settleImmediately(next);
      return true;
    }

    S.vaultOrigin = { x: startX, y: startY };
    S.time = 0;
    S.phase = 'vault';
    S.pose = 'jumpUp';
    S.heroX = startX;
    S.heroY = startY;
    S.heroSX = 1;
    S.heroSY = 1;
    S.heroRot = 0;
    S.shadowAlpha = 0;
    S.lastRunDustT = -1;
    S.particles = [];
    compileCompanionTimeline(next, S.vaultOrigin);
    initScarf(startX, startY - 10 * S.px);
    syncTriggerButton(false, next);
    renderFrame();
    if (isEnvironmentActive()) startLoop();
    return true;
  }

  function evaluateScrollTarget(immediate) {
    if (!isEnvironmentActive()) {
      syncEnvironmentVisibility();
      return S.activeTargetId;
    }
    const nextId = pickActiveTargetId();
    if (nextId === S.activeTargetId) {
      S.pendingTargetId = null;
      if (S.scrollSwitchTimer) {
        clearTimeout(S.scrollSwitchTimer);
        S.scrollSwitchTimer = null;
      }
      return S.activeTargetId;
    }
    if (immediate) {
      S.pendingTargetId = null;
      if (S.scrollSwitchTimer) {
        clearTimeout(S.scrollSwitchTimer);
        S.scrollSwitchTimer = null;
      }
      switchTarget(nextId);
      return S.activeTargetId;
    }
    S.pendingTargetId = nextId;
    if (S.scrollSwitchTimer) clearTimeout(S.scrollSwitchTimer);
    S.scrollSwitchTimer = setTimeout(() => {
      S.scrollSwitchTimer = null;
      const targetNow = pickActiveTargetId();
      if (targetNow !== S.activeTargetId) {
        switchTarget(targetNow);
      }
    }, 95);
    return nextId;
  }

  // ---------- 17. PUBLIC API ----------
  function replay(allowReduced) {
    const active = getActiveTarget();
    if (!active || !active.chars.length) return;
    S.reducedMotion = getReducedMotion();
    S.paused = false;
    S.measureDirty = true;
    measureAllTargets();
    resetTargetSprings(active);
    S.particles = [];
    S.triggeredSegs.clear();
    S.impactEvents = 0;
    S.lastRunDustT = -1;

    if (S.reducedMotion && !allowReduced) {
      settleImmediately(active);
      return;
    }

    if (active.isHero) {
      // Full Pixar reveal-on-stomp entrance from hidden letters!
      setTargetHiddenState(active, !S.reducedMotion || Boolean(allowReduced));
      if (allowReduced && S.reducedMotion) {
        // Explicit user click replay even under reduced-motion: honor request cleanly
        for (let i = 0; i < active.chars.length; i++) {
          active.chars[i].revealed = false;
          addCls(active.chars[i].el, 'v25-char-hidden');
        }
      }
      compileEntranceTimeline(active);
      // Force entrance reveal semantics if user explicitly clicked replay
      S.mode = 'entrance';
      const first = active.chars[active.hopAnchors[0]];
      const startX = first ? Math.max(-24, first.baseLeft - 118) : 0;
      const startY = first ? first.baseTop + first.baseH : 120;
      S.time = 0;
      S.phase = 'run';
      S.pose = 'run0';
      S.facing = 1;
      S.heroX = startX;
      S.heroY = startY;
      S.heroRot = 0;
      S.heroSX = 1;
      S.heroSY = 1;
      initScarf(startX, startY - 10 * S.px);
    } else {
      // On section h2 headings, keep reading text visible and do a lively re-hop!
      revealAllChars(active);
      const first = active.chars[active.hopAnchors[0]];
      const originX = first ? Math.max(20, first.baseLeft - 48) : 40;
      const originY = first ? first.baseTop + 8 : 140;
      S.vaultOrigin = { x: originX, y: originY };
      compileCompanionTimeline(active, S.vaultOrigin);
      S.time = 0;
      S.phase = 'vault';
      S.pose = 'jumpUp';
      S.facing = 1;
      S.heroX = originX;
      S.heroY = originY;
      S.heroRot = 0;
      S.heroSX = 1;
      S.heroSY = 1;
      initScarf(originX, originY - 10 * S.px);
    }

    syncTriggerButton(false, active);
    if (S.canvas && S.canvas.style) {
      S.canvas.style.display = isEnvironmentActive() ? 'block' : 'none';
    }
    renderFrame();
    if (isEnvironmentActive()) {
      if (allowReduced && S.reducedMotion) {
        S.reducedMotion = false;
      }
      startLoop();
    }
  }

  function pause() {
    S.paused = true;
    stopLoop();
  }

  function resume() {
    S.paused = false;
    syncEnvironmentVisibility();
  }

  function getState() {
    const active = getActiveTarget();
    const hero = getHeroTarget();
    const activeChars = active ? active.chars : [];
    const revealedCount = activeChars.reduce((acc, c) => acc + (c.revealed ? 1 : 0), 0);
    const heroRevealedCount = hero ? hero.chars.reduce((acc, c) => acc + (c.revealed ? 1 : 0), 0) : 0;
    return {
      activeTargetId: S.activeTargetId,
      mode: S.mode,
      phase: S.phase,
      pose: S.pose,
      time: Number(S.time.toFixed(4)),
      totalAnimDur: Number(S.totalAnimDur.toFixed(4)),
      charCount: activeChars.length,
      anchorCount: active ? active.hopAnchors.length : 0,
      revealedCount,
      heroRevealedCount,
      activeAnchorPos: S.activeAnchorPos,
      activeCharIdx: S.activeCharIdx,
      lastCharIdx: active ? active.lastCharIdx : -1,
      lastChar: active && active.chars[active.lastCharIdx] ? active.chars[active.lastCharIdx].ch : '',
      heroX: Number(S.heroX.toFixed(2)),
      heroY: Number(S.heroY.toFixed(2)),
      gripX: Number(S.gripX.toFixed(2)),
      gripY: Number(S.gripY.toFixed(2)),
      heroRot: Number(S.heroRot.toFixed(4)),
      impactEvents: S.impactEvents,
      paused: S.paused,
      running: S.rafId !== null,
      canvasVisible: !(S.canvas && S.canvas.style && S.canvas.style.display === 'none'),
      lang: isZh() ? 'zh' : 'en',
      reducedMotion: S.reducedMotion,
      particles: S.particles.length,
      targets: S.targets.map(t => ({
        id: t.id,
        charCount: t.chars.length,
        anchorCount: t.hopAnchors.length,
        revealedCount: t.chars.reduce((acc, c) => acc + (c.revealed ? 1 : 0), 0),
        lastChar: t.chars[t.lastCharIdx] ? t.chars[t.lastCharIdx].ch : '',
        elTop: Number((t.elTop || 0).toFixed(1)),
      })),
      chars: activeChars.map(c => ({
        idx: c.idx,
        ch: c.ch,
        line: c.line,
        revealed: c.revealed,
        hiddenClass: hasCls(c.el, 'v25-char-hidden'),
        y: Number(c.y.toFixed(3)),
        vy: Number(c.vy.toFixed(3)),
        sx: Number(c.sx.toFixed(3)),
        sy: Number(c.sy.toFixed(3)),
        rot: Number(c.rot.toFixed(4)),
        hitCount: c.hitCount,
      })),
    };
  }

  // ---------- 18. DOM SETUP, OBSERVERS & LANGUAGE SYNC ----------
  function ensureOverlayElements() {
    const parent = S.splash || document.body;

    // 1. Continuous architectural drafting dot-grid behind below-the-fold sections
    if (S.splash) {
      let grid = document.getElementById(GRID_ID);
      if (!grid) {
        grid = document.createElement('div');
        grid.id = GRID_ID;
        if (grid.setAttribute) grid.setAttribute('aria-hidden', 'true');
        if (typeof S.splash.insertBefore === 'function' && S.splash.firstChild) {
          S.splash.insertBefore(grid, S.splash.firstChild);
        } else {
          S.splash.appendChild(grid);
        }
      }
      S.grid = grid;
    }

    // 2. Viewport-fixed HiDPI pixel hero canvas
    let canvas = document.getElementById(CANVAS_ID);
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = CANVAS_ID;
      if (canvas.setAttribute) canvas.setAttribute('aria-hidden', 'true');
      parent.appendChild(canvas);
    } else if (canvas.parentNode !== parent && parent.appendChild) {
      parent.appendChild(canvas);
    }
    S.canvas = canvas;
    S.ctx = canvas.getContext ? canvas.getContext('2d') : null;

    // 3. Viewport-fixed interactive hanging trigger + hover pill
    let trigger = document.getElementById(TRIGGER_ID);
    if (!trigger) {
      trigger = document.createElement('button');
      trigger.id = TRIGGER_ID;
      trigger.type = 'button';
      const pill = document.createElement('span');
      pill.id = PILL_ID;
      pill.textContent = isZh() ? '点我再跳一遍' : 'Replay hop';
      trigger.appendChild(pill);
      trigger.addEventListener('mouseenter', () => {
        S.hovering = true;
        addCls(trigger, 'is-hovered');
        const active = getActiveTarget();
        if (active) {
          const grip = getHangGrip(active, true);
          spawnHoverSparkle(grip.x, grip.y + 8);
        }
      });
      trigger.addEventListener('mouseleave', () => {
        S.hovering = false;
        removeCls(trigger, 'is-hovered');
      });
      trigger.addEventListener('focus', () => { S.hovering = true; });
      trigger.addEventListener('blur', () => { S.hovering = false; });
      trigger.addEventListener('click', (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        replay(true);
      });
      parent.appendChild(trigger);
    } else if (trigger.parentNode !== parent && parent.appendChild) {
      parent.appendChild(trigger);
    }
    S.trigger = trigger;
    S.pill = document.getElementById(PILL_ID);
  }

  function registerTargets() {
    S.targets = [];
    S.targetMap = {};
    for (let i = 0; i < TARGET_SPECS.length; i++) {
      const spec = TARGET_SPECS[i];
      let el = null;
      if (spec.isHero) {
        el = document.getElementById(H1_ID);
      } else if (typeof document.querySelector === 'function') {
        el = document.querySelector(spec.selector);
      }
      if (!el) continue;
      const target = {
        id: spec.id,
        selector: spec.selector,
        sectionId: spec.sectionId,
        isHero: spec.isHero,
        el,
        chars: [],
        lines: [],
        hopAnchors: [],
        lastCharIdx: -1,
        lastSignature: '',
        elLeft: 0,
        elTop: 0,
        observer: null,
      };
      S.targets.push(target);
      S.targetMap[spec.id] = target;
    }
  }

  function handleTargetMutation(target) {
    if (S.mutatingDom || !target || !target.el) return;
    const raw = extractRawLines(target.el, target.isHero).join('\n');
    if (raw === target.lastSignature) return;
    const shouldHide = target.isHero && S.activeTargetId === target.id && !S.reducedMotion;
    splitTarget(target, shouldHide);
    if (S.activeTargetId === target.id) {
      if (S.reducedMotion) {
        settleImmediately(target);
      } else {
        replay(false);
      }
    }
  }

  function bindObservers() {
    // 1. Observe text/i18n mutations on all registered headings
    if (typeof window.MutationObserver === 'function') {
      S.targets.forEach(target => {
        if (target.observer) return;
        target.observer = new window.MutationObserver(() => handleTargetMutation(target));
        target.observer.observe(target.el, { childList: true, characterData: true, subtree: true });
      });

      // 2. Observe #introSplash hidden/class/style changes (0% CPU inside console!)
      if (S.splash && !S.splashObserver) {
        S.splashObserver = new window.MutationObserver(() => {
          const active = syncEnvironmentVisibility();
          if (active) {
            S.measureDirty = true;
            measureAllTargets();
          }
        });
        S.splashObserver.observe(S.splash, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
      }
    }

    if (S.listenersBound) return;
    S.listenersBound = true;

    // 3. Double-click on #introH1 replays reveal-on-stomp entrance
    const hero = getHeroTarget();
    if (hero && hero.el && hero.el.addEventListener) {
      hero.el.addEventListener('dblclick', () => {
        if (S.activeTargetId !== 'hero') switchTarget('hero');
        replay(true);
      });
    }

    // 4. ResizeObserver + window.resize keep hero locked accurately
    const onResize = () => {
      S.measureDirty = true;
      measureAllTargets();
      const active = getActiveTarget();
      if (active && (S.phase === 'hang' || S.reducedMotion)) {
        const grip = getHangGrip(active, false);
        S.gripX = grip.x;
        S.gripY = grip.y;
        S.heroX = grip.x;
        S.heroY = grip.y;
        syncTriggerButton(true, active);
        renderFrame();
      }
    };
    if (typeof window.ResizeObserver === 'function') {
      S.resizeObserver = new window.ResizeObserver(onResize);
      if (S.splash) S.resizeObserver.observe(S.splash);
      S.targets.forEach(t => { if (t.el) S.resizeObserver.observe(t.el); });
    }
    if (window.addEventListener) {
      window.addEventListener('resize', onResize, { passive: true });
    }

    // 5. Passive scroll listener (RAF-throttled viewport lock + debounced target switch)
    const onScroll = () => {
      if (!isEnvironmentActive()) {
        syncEnvironmentVisibility();
        return;
      }
      S.scrollDirty = true;
      evaluateScrollTarget(false);
      if (!S.scrollRafPending && typeof window.requestAnimationFrame === 'function') {
        S.scrollRafPending = true;
        window.requestAnimationFrame(() => {
          S.scrollRafPending = false;
          if (!isEnvironmentActive()) return;
          const active = getActiveTarget();
          if (!active) return;
          const delta = syncTargetViewportOffset(active);
          if (S.phase === 'hang' || S.reducedMotion) {
            const grip = getHangGrip(active, !S.reducedMotion);
            S.gripX = grip.x;
            S.gripY = grip.y;
            S.heroX = grip.x;
            S.heroY = grip.y;
            if (delta.dx !== 0 || delta.dy !== 0) {
              for (let i = 0; i < S.scarf.length; i++) {
                S.scarf[i].x += delta.dx;
                S.scarf[i].y += delta.dy;
              }
            }
            syncTriggerButton(true, active);
            if (S.reducedMotion) renderFrame();
          }
        });
      }
    };
    if (window.addEventListener) {
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('hashchange', () => {
        setTimeout(() => syncEnvironmentVisibility(), 0);
      }, { passive: true });
    }

    // 6. IntersectionObserver wakes scroll target detection cleanly
    if (typeof window.IntersectionObserver === 'function') {
      S.io = new window.IntersectionObserver(() => {
        if (!isEnvironmentActive()) {
          syncEnvironmentVisibility();
          return;
        }
        evaluateScrollTarget(false);
      }, { rootMargin: '-68px 0px -36% 0px', threshold: [0, 0.25, 0.75] });
      S.targets.forEach(t => { if (t.el) S.io.observe(t.el); });
    }

    // 7. Tab visibility pauses completely when hidden
    if (document.addEventListener) {
      document.addEventListener('visibilitychange', () => {
        syncEnvironmentVisibility();
      });
    }

    // 8. Re-measure once webfonts finish loading
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(() => {
        S.measureDirty = true;
        measureAllTargets();
        const active = getActiveTarget();
        if (active && (S.phase === 'hang' || S.reducedMotion)) {
          const grip = getHangGrip(active, false);
          S.gripX = grip.x;
          S.gripY = grip.y;
          S.heroX = grip.x;
          S.heroY = grip.y;
          syncTriggerButton(true, active);
          renderFrame();
        }
      }).catch(() => {});
    }
  }

  function init() {
    S.splash = document.getElementById(SPLASH_ID);
    registerTargets();
    if (!S.targets.length) return false;

    S.reducedMotion = getReducedMotion();
    injectStyles();
    ensureOverlayElements();
    syncCanvasSize();

    // Split all headings: #introH1 starts hidden for reveal-on-stomp; section h2s stay visible!
    const initialTargetId = pickActiveTargetId();
    for (let i = 0; i < S.targets.length; i++) {
      const t = S.targets[i];
      const hideOnInit = t.isHero && initialTargetId === 'hero' && !S.reducedMotion;
      splitTarget(t, hideOnInit);
    }

    S.activeTargetId = S.targetMap[initialTargetId] ? initialTargetId : S.targets[0].id;
    bindObservers();

    const active = getActiveTarget();
    if (!isEnvironmentActive()) {
      syncEnvironmentVisibility();
      return true;
    }

    if (S.reducedMotion) {
      settleImmediately(active);
    } else if (active.isHero) {
      replay(false);
    } else {
      // Loaded mid-page: hero stays visible, companion vaults straight onto active h2
      const hero = getHeroTarget();
      if (hero) revealAllChars(hero);
      const first = active.chars[active.hopAnchors[0]];
      const originX = first ? Math.max(24, first.baseLeft - 56) : 48;
      const originY = -28;
      S.vaultOrigin = { x: originX, y: originY };
      compileCompanionTimeline(active, S.vaultOrigin);
      S.time = 0;
      S.phase = 'vault';
      S.pose = 'jumpUp';
      S.heroX = originX;
      S.heroY = originY;
      initScarf(originX, originY - 10 * S.px);
      syncTriggerButton(false, active);
      renderFrame();
      startLoop();
    }

    S.initialized = true;
    return true;
  }

  window.V25_PIXAR_TITLE = {
    replay,
    pause,
    resume,
    getState,
    setActiveTarget: switchTarget,
    _evaluateScrollTarget: evaluateScrollTarget,
    _syncVisibility: syncEnvironmentVisibility,
    _step: step,
    _init: init,
  };

  if (document.readyState === 'loading' && document.addEventListener) {
    document.addEventListener('DOMContentLoaded', () => { init(); });
  } else {
    init();
  }
})();
