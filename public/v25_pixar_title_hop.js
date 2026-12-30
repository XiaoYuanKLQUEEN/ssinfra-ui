/* ============================================================================
 * ssinfra v25.0 — Pixar-Grade 16-bit Pixel Title-Hop Entrance & Spring Physics
 * ----------------------------------------------------------------------------
 * Self-contained hero headline choreography for #introH1 inside #introHeroSec:
 *   1. Splits #introH1 text cleanly into independent <span class="v25-hop-char">
 *      elements (preserving <br/>, word wrapping, and screen-reader aria-label).
 *   2. Per-character damped harmonic spring integrator ({y, vy, sx, vsx, sy, vsy,
 *      rot, vrot}) with chain-reaction neighbor ripples (i±1: 38%, i±2: 14%).
 *   3. Crisp hand-crafted 16×20 pixel-art explorer character (obsidian outline,
 *      ivory skin, rose blush, cobalt hoodie, amber-gold scarf with Verlet tail,
 *      slate sneakers) rendered integer-snapped onto #v25PixarCanvas (z-index: 8).
 *   4. Pixar acting beats (~6.0s):
 *        Act A: Brisk 4-frame sprint in from left + anticipation crouch + vault
 *        Act B: Line 1 elastic parabolic cascade
 *        Act C: Playful look-down beat + sweeping diagonal leap to Line 2
 *        Act D: Line 2 accelerating finale to final glyph
 *        Act E: Comic double-squash bounce → latches & dangles on top-right
 *               corner of the last letter with damped pendulum sway, blinking,
 *               scarf breeze, hover wave, and click-to-replay pill!
 *   5. Strictly 0% CPU when #introSplash is hidden, tab is hidden, scrolled out
 *      of view, or prefers-reduced-motion is enabled.
 * ============================================================================ */
(function () {
  'use strict';

  const STAGE_ID = 'introHeroSec';
  const H1_ID = 'introH1';
  const CANVAS_ID = 'v25PixarCanvas';
  const STYLE_ID = 'v25PixarStyles';
  const TRIGGER_ID = 'v25HangingTrigger';
  const PILL_ID = 'v25ReplayPill';

  const DEFAULT_ZH_HTML = '模拟真实的社会关系<br/>看见个体如何影响群体';
  const DEFAULT_EN_HTML = 'Simulate Real Social Connections.<br/>See How Individuals Shape Society.';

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
  // Grounded poses use anchor (8, 20) (bottom center feet).
  // Hanging poses use anchor (8, 1) (top-center hands gripping letter edge).
  const SPRITES = {
    // 4-frame energetic sprint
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
    // Pixar anticipation crouch (knees bent low, head tucked, arms swept back)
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
    // Stretched upward launch (arms reaching skyward, front knee tucked!)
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
    // Tucked joyful crest mid-air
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
    // Feet extending downward preparing for cushioned contact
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
    // Cushioned impact landing pose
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
    // Signature Pixar hanging pose — hands grip at top (col 4..11, row 0..1)!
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
    // Hover wave hanging pose — left hand stays gripped, right hand waves!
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

  // ---------- 3. MATH & EASING HELPERS ----------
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

  // ---------- 4. SCOPED STYLES (INJECTED ONCE) ----------
  function injectStyles() {
    if (!document.head || document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${STAGE_ID} .v25-hop-char {
        display: inline-block;
        transform-origin: 50% 88%;
        will-change: transform;
        position: relative;
      }
      #${STAGE_ID} .v25-hop-word {
        display: inline-block;
        white-space: nowrap;
      }
      #${CANVAS_ID} {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        display: block;
        pointer-events: none;
        z-index: 8;
      }
      #${TRIGGER_ID} {
        position: absolute;
        z-index: 9;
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
        box-shadow: 0 0 0 2px #1D4ED8, 0 0 0 4px rgba(255, 255, 255, 0.9);
      }
      #${PILL_ID} {
        position: absolute;
        left: 50%;
        bottom: calc(100% + 6px);
        transform: translate(-50%, 5px) scale(0.96);
        opacity: 0;
        pointer-events: none;
        white-space: nowrap;
        padding: 4px 9px;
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
      @media (prefers-reduced-motion: reduce) {
        #${STAGE_ID} .v25-hop-char {
          transform: none !important;
          will-change: auto;
        }
      }
    `;
    document.head.appendChild(style);
  }

  // ---------- 5. RUNTIME STATE ----------
  const S = {
    stage: null,
    h1: null,
    canvas: null,
    ctx: null,
    trigger: null,
    pill: null,
    observer: null,
    resizeObserver: null,
    io: null,
    dpr: 1,
    stageW: 1200,
    stageH: 520,
    px: 2, // integer pixel scale (2x on desktop!)

    // Split characters & independent springs
    chars: [],        // { el, ch, line, idx, isPunct, baseLeft, baseTop, baseW, baseH, y, vy, sx, vsx, sy, vsy, rot, vrot, hitCount }
    lines: [],        // array of arrays of char indices
    hopAnchors: [],   // indices into S.chars visited by the hero
    lastCharIdx: -1,  // final hang glyph index in S.chars
    segments: [],     // compiled Pixar choreography timeline
    totalAnimDur: 0,
    time: 0,
    phase: 'init',    // run | crouch | vault | hop | lineLeap | finaleBounce | latch | hang | idle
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
    scarf: [],        // 4-node Verlet scarf trail
    lastRunDustT: -1,
    blinkTimer: 2.6,
    isBlinking: false,
    hovering: false,
    inView: true,
    paused: false,
    reducedMotion: getReducedMotion(),
    rafId: null,
    lastTs: 0,
    mutatingDom: false,
    lastSignature: '',
    measureDirty: true,
  };

  // ---------- 6. HEADLINE CHARACTER SPLITTING ----------
  function isTrailingPunct(ch) {
    return /^[.,!?;:。，！？；：、…—"'”’）)]$/.test(ch);
  }

  function extractRawLines(h1) {
    const lines = [[]];
    const children = h1.childNodes || [];
    for (let i = 0; i < children.length; i++) {
      const node = children[i];
      if (!node) continue;
      if (node.nodeType === 1 && String(node.tagName || '').toUpperCase() === 'BR') {
        lines.push([]);
      } else {
        const txt = node.textContent || '';
        lines[lines.length - 1].push(txt);
      }
    }
    const joined = lines
      .map(parts => parts.join('').replace(/\s+/g, ' ').trim())
      .filter(s => s.length > 0);
    if (!joined.length) {
      const fallback = (isZh() ? DEFAULT_ZH_HTML : DEFAULT_EN_HTML).split(/<br\s*\/?>/i);
      return fallback.map(s => s.trim());
    }
    return joined;
  }

  function createSpan(cls, text) {
    const sp = document.createElement('span');
    sp.className = cls;
    sp.textContent = text;
    if (sp.setAttribute) sp.setAttribute('aria-hidden', 'true');
    return sp;
  }

  function splitHeadline() {
    if (!S.h1) return;
    const rawLines = extractRawLines(S.h1);
    const fullLabel = rawLines.join(' ');
    S.lastSignature = rawLines.join('\n');

    S.mutatingDom = true;
    try {
      // Clear cleanly without relying solely on innerHTML
      while (S.h1.firstChild) S.h1.removeChild(S.h1.firstChild);
      if (S.h1.setAttribute) S.h1.setAttribute('aria-label', fullLabel);

      S.chars = [];
      S.lines = [];

      let globalIdx = 0;
      rawLines.forEach((lineText, lineIdx) => {
        if (lineIdx > 0) {
          S.h1.appendChild(document.createElement('br'));
        }
        const lineIndices = [];
        S.lines.push(lineIndices);

        // Detect Latin-heavy line so we wrap words cleanly against mid-word breaks
        const hasAsciiWords = /[A-Za-z]{2,}/.test(lineText);
        if (hasAsciiWords) {
          const tokens = lineText.match(/(\s+|\S+)/g) || [];
          tokens.forEach(tok => {
            if (/^\s+$/.test(tok)) {
              S.h1.appendChild(document.createTextNode(' '));
              return;
            }
            const wordWrap = document.createElement('span');
            wordWrap.className = 'v25-hop-word';
            const glyphs = Array.from(tok);
            glyphs.forEach(ch => {
              const sp = createSpan('v25-hop-char', ch);
              if (sp.setAttribute) sp.setAttribute('data-idx', String(globalIdx));
              wordWrap.appendChild(sp);
              const rec = makeCharRecord(sp, ch, lineIdx, globalIdx);
              S.chars.push(rec);
              lineIndices.push(globalIdx);
              globalIdx++;
            });
            S.h1.appendChild(wordWrap);
          });
        } else {
          const glyphs = Array.from(lineText);
          glyphs.forEach(ch => {
            if (/\s/.test(ch)) {
              S.h1.appendChild(document.createTextNode(' '));
              return;
            }
            const sp = createSpan('v25-hop-char', ch);
            if (sp.setAttribute) sp.setAttribute('data-idx', String(globalIdx));
            S.h1.appendChild(sp);
            const rec = makeCharRecord(sp, ch, lineIdx, globalIdx);
            S.chars.push(rec);
            lineIndices.push(globalIdx);
            globalIdx++;
          });
        }
      });
    } finally {
      S.mutatingDom = false;
    }

    buildHopAnchors();
    S.measureDirty = true;
    measureChars();
  }

  function makeCharRecord(el, ch, line, idx) {
    return {
      el,
      ch,
      line,
      idx,
      isPunct: isTrailingPunct(ch),
      baseLeft: 0,
      baseTop: 0,
      baseW: 36,
      baseH: 46,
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

  function buildHopAnchors() {
    S.hopAnchors = [];
    if (!S.chars.length) {
      S.lastCharIdx = -1;
      return;
    }
    const lastLine = S.lines[S.lines.length - 1] || [];
    // Prefer the last visible non-punctuation glyph for hanging (e.g. '体', 'y', 's')
    let hangIdx = S.chars.length - 1;
    for (let i = lastLine.length - 1; i >= 0; i--) {
      const idx = lastLine[i];
      if (!S.chars[idx].isPunct) {
        hangIdx = idx;
        break;
      }
    }
    S.lastCharIdx = hangIdx;

    // For CJK lines (<= 14 chars per line): hop EVERY single character!
    // For longer English lines: hop across evenly spaced rhythmic anchors (~8-9/line)
    // while always hitting line start, line end, and hangIdx!
    S.lines.forEach((indices, lIdx) => {
      if (!indices.length) return;
      const isLastLine = lIdx === S.lines.length - 1;
      const endTarget = isLastLine ? hangIdx : indices[indices.length - 1];
      const usable = indices.filter(idx => idx <= endTarget);
      if (!usable.length) return;

      if (usable.length <= 14) {
        usable.forEach(idx => S.hopAnchors.push(idx));
        return;
      }

      // Smart English word-crest selection (first letter of words + final glyph)
      const picked = new Set([usable[0], usable[usable.length - 1]]);
      const step = Math.max(2, Math.round((usable.length - 1) / 8));
      for (let i = step; i < usable.length - 1; i += step) {
        let best = usable[i];
        // Snap gently away from tiny punctuation
        if (S.chars[best].isPunct && i > 0) best = usable[i - 1];
        if (S.chars[best].isPunct && i + 1 < usable.length) best = usable[i + 1];
        picked.add(best);
      }
      const ordered = usable.filter(idx => picked.has(idx));
      ordered.forEach(idx => S.hopAnchors.push(idx));
    });

    if (S.hopAnchors[S.hopAnchors.length - 1] !== hangIdx) {
      S.hopAnchors.push(hangIdx);
    }
  }

  // ---------- 7. GEOMETRY MEASUREMENT ----------
  function measureChars() {
    if (!S.stage || !S.chars.length) return;
    const sr = S.stage.getBoundingClientRect
      ? S.stage.getBoundingClientRect()
      : { left: 0, top: 0, width: S.stageW || 1200, height: S.stageH || 520 };
    const W = Math.max(320, Math.round(sr.width || S.stage.clientWidth || 1200));
    const H = Math.max(260, Math.round(sr.height || S.stage.clientHeight || 520));
    S.stageW = W;
    S.stageH = H;

    // Integer-crisp pixel scale (2px on desktop, 1.5px-2px responsive)
    S.px = W < 520 ? 1.5 : 2;

    if (S.canvas) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      S.dpr = dpr;
      const targetW = Math.round(W * dpr);
      const targetH = Math.round(H * dpr);
      if (S.canvas.width !== targetW || S.canvas.height !== targetH) {
        S.canvas.width = targetW;
        S.canvas.height = targetH;
      }
      if (S.ctx && S.ctx.setTransform) {
        S.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    // Measure exact untransformed rects (saves & restores active transforms to prevent resize drift)
    const savedTransforms = S.chars.map(c => (c.el && c.el.style) ? c.el.style.transform : '');
    S.chars.forEach(c => {
      if (c.el && c.el.style && c.el.style.transform) c.el.style.transform = '';
    });
    S.chars.forEach((c, i) => {
      if (!c.el || !c.el.getBoundingClientRect) return;
      const r = c.el.getBoundingClientRect();
      c.baseLeft = r.left - sr.left;
      c.baseTop = r.top - sr.top;
      c.baseW = Math.max(8, r.width || c.baseW);
      c.baseH = Math.max(16, r.height || c.baseH);
      if (c.el.style && savedTransforms[i]) c.el.style.transform = savedTransforms[i];
    });

    // Update anchor grip point for the hanging pose
    const last = S.chars[S.lastCharIdx];
    if (last) {
      S.gripX = last.baseLeft + last.baseW - 2;
      S.gripY = last.baseTop + Math.min(8, last.baseH * 0.17);
    }

    S.measureDirty = false;
  }

  function getCharTopCenter(idx, includeSpring) {
    const c = S.chars[idx];
    if (!c) return { x: 200, y: 200 };
    const dy = includeSpring ? c.y + (1 - c.sy) * (c.baseH * 0.72) : 0;
    return {
      x: c.baseLeft + c.baseW * 0.5,
      y: c.baseTop + Math.min(5, c.baseH * 0.10) + dy,
    };
  }

  function getHangGrip(includeSpring) {
    const c = S.chars[S.lastCharIdx];
    if (!c) return { x: S.gripX, y: S.gripY };
    const dy = includeSpring ? c.y + (1 - c.sy) * (c.baseH * 0.72) : 0;
    return {
      x: c.baseLeft + c.baseW - (c.isPunct ? 0 : 2) + (includeSpring ? Math.sin(c.rot) * (c.baseH * 0.25) : 0),
      y: c.baseTop + Math.min(8, c.baseH * 0.17) + dy,
    };
  }

  // ---------- 8. SPRING PHYSICS & CHAIN-REACTION RIPPLES ----------
  function applyCharImpulse(idx, strength, dir) {
    const c = S.chars[idx];
    if (!c) return;
    const s = clamp(strength, 0.1, 1.8);
    // Direct impact: unmistakable downward dip (+6..8.5px), cartoon squash (sy ~ 0.72, sx ~ 1.24),
    // followed by lively spring rebound (sy ~ 1.11) catapulting the character upward!
    c.vy += 178 * s;
    c.sy = clamp(c.sy - 0.068 * s, 0.65, 1.30);
    c.vsy -= 6.1 * s;
    c.sx = clamp(c.sx + 0.056 * s, 0.78, 1.30);
    c.vsx += 4.9 * s;
    c.vrot += (dir || 0) * 0.24 * s;
    c.hitCount++;
  }

  function triggerLandingImpact(charIdx, strength, fromDir) {
    const c = S.chars[charIdx];
    if (!c) return;
    S.impactEvents++;

    // Direct target character
    applyCharImpulse(charIdx, strength, (fromDir || 1) * 0.55);

    // Same-line chain-reaction ripples: i±1 receive 38% + outward tilt; i±2 receive 14%
    const lineIndices = S.lines[c.line] || [];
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
        const nIdx = lineIndices[nPos];
        const nc = S.chars[nIdx];
        if (!nc) return;
        const ns = strength * nb.mul;
        nc.vy += 175 * ns;
        nc.sy = clamp(nc.sy - 0.06 * ns, 0.74, 1.24);
        nc.vsy -= 4.2 * ns;
        nc.sx = clamp(nc.sx + 0.05 * ns, 0.84, 1.24);
        nc.vsx += 3.4 * ns;
        nc.vrot += nb.tilt * 0.19 * strength;
      });
    }

    // Crisp pixel dust & impact sparkles
    const pt = getCharTopCenter(charIdx, true);
    spawnLandingParticles(pt.x, pt.y + 1, strength);
  }

  function stepSprings(dt) {
    const steps = 2;
    const h = dt / steps;
    // Underdamped harmonic constants (ζ ≈ 0.38–0.47 for crisp Pixar elastic rebound!)
    const kY = 235, cY = 14.2;
    const kS = 260, cS = 11.4;
    const kR = 195, cR = 11.5;

    for (let i = 0; i < S.chars.length; i++) {
      const c = S.chars[i];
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

      // Guard against numerical drift / NaN
      if (!Number.isFinite(c.y) || !Number.isFinite(c.sx) || !Number.isFinite(c.sy) || !Number.isFinite(c.rot)) {
        c.y = 0; c.vy = 0; c.sx = 1; c.vsx = 0; c.sy = 1; c.vsy = 0; c.rot = 0; c.vrot = 0;
      }
      c.sx = clamp(c.sx, 0.58, 1.48);
      c.sy = clamp(c.sy, 0.58, 1.42);
      c.rot = clamp(c.rot, -0.35, 0.35);

      // Sleep threshold so resting letters stay pixel-sharp at identity transform
      const awake = Math.abs(c.y) > 0.04 || Math.abs(c.vy) > 0.25
        || Math.abs(c.sx - 1) > 0.002 || Math.abs(c.sy - 1) > 0.002
        || Math.abs(c.rot) > 0.0015 || Math.abs(c.vrot) > 0.01;
      if (!awake) {
        c.y = 0; c.vy = 0; c.sx = 1; c.vsx = 0; c.sy = 1; c.vsy = 0; c.rot = 0; c.vrot = 0;
        if (c.el && c.el.style && c.el.style.transform) c.el.style.transform = '';
      } else if (c.el && c.el.style) {
        const deg = (c.rot * 57.2958).toFixed(2);
        c.el.style.transform = `translate3d(0, ${c.y.toFixed(2)}px, 0) rotate(${deg}deg) scale(${c.sx.toFixed(3)}, ${c.sy.toFixed(3)})`;
      }
    }
  }

  function resetSprings() {
    S.chars.forEach(c => {
      c.y = 0; c.vy = 0; c.sx = 1; c.vsx = 0; c.sy = 1; c.vsy = 0; c.rot = 0; c.vrot = 0;
      c.hitCount = 0;
      if (c.el && c.el.style) c.el.style.transform = '';
    });
  }

  // ---------- 9. PIXEL PARTICLES & SECONDARY-MOTION SCARF ----------
  function spawnLandingParticles(x, y, strength) {
    const count = strength > 1.1 ? 6 : 4;
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const isSpark = strength > 1.05 && i >= count - 2;
      S.particles.push({
        x: x + side * (3 + Math.random() * 6),
        y: y - Math.random() * 3,
        vx: side * (28 + Math.random() * 52) * (isSpark ? 1.2 : 0.9),
        vy: -(24 + Math.random() * 48) * (isSpark ? 1.35 : 0.85),
        life: 0,
        maxLife: isSpark ? 0.42 : (0.28 + Math.random() * 0.12),
        size: isSpark ? 3 : (Math.random() < 0.5 ? 2 : 3),
        color: isSpark ? (i % 2 === 0 ? '#FCD34D' : '#60A5FA') : (Math.random() < 0.55 ? '#94A3B8' : '#CBD5E1'),
        gravity: isSpark ? 130 : 185,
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
      S.scarf.push({ x: x - i * 4, y: y - 16, vx: 0, vy: 0 });
    }
  }

  function updateScarf(dt, anchorX, anchorY, t) {
    if (!S.scarf.length) initScarf(anchorX, anchorY);
    const n0 = S.scarf[0];
    n0.x = anchorX;
    n0.y = anchorY;
    const isHanging = S.phase === 'hang' || S.phase === 'idle';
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

  // ---------- 10. PIXAR CHOREOGRAPHY TIMELINE COMPILER ----------
  function compileTimeline() {
    S.segments = [];
    S.triggeredSegs.clear();
    if (!S.hopAnchors.length) {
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

    // Act A — Run-In & Vault onto first character
    addSeg({ kind: 'run', dur: 0.44, anchorIdx: S.hopAnchors[0], facing: 1 });
    addSeg({ kind: 'crouch', dur: 0.15, anchorIdx: S.hopAnchors[0], facing: 1, preVault: true });
    addSeg({
      kind: 'vault',
      dur: 0.29,
      fromAnchor: S.hopAnchors[0],
      toAnchor: S.hopAnchors[0],
      arcH: 54,
      facing: 1,
      impactStrength: 1.24,
    });

    // Acts B, C, D — Line 1 cascade → sweeping Line-2 leap → Line 2 accelerating finale
    const totalHops = S.hopAnchors.length - 1;
    for (let i = 0; i < totalHops; i++) {
      const fromIdx = S.hopAnchors[i];
      const toIdx = S.hopAnchors[i + 1];
      const fromLine = S.chars[fromIdx].line;
      const toLine = S.chars[toIdx].line;
      const isLineLeap = toLine > fromLine;
      const isLastHop = i === totalHops - 1;

      if (isLineLeap) {
        // Playful extra anticipation beat looking down toward Line 2!
        addSeg({ kind: 'crouch', dur: 0.17, anchorIdx: fromIdx, facing: -1, lookDown: true });
        addSeg({
          kind: 'lineLeap',
          dur: 0.46,
          fromAnchor: fromIdx,
          toAnchor: toIdx,
          arcH: 54,
          facing: -1,
          impactStrength: 1.30,
        });
      } else if (isLastHop) {
        // Slight breath before the triumphant finale leap!
        addSeg({ kind: 'crouch', dur: 0.12, anchorIdx: fromIdx, facing: 1, preFinale: true });
        addSeg({
          kind: 'hop',
          dur: 0.26,
          fromAnchor: fromIdx,
          toAnchor: toIdx,
          arcH: 52,
          facing: 1,
          impactStrength: 1.38,
          isFinale: true,
        });
      } else {
        // Accelerates playfully across Line 2 (snappy Pixar cadence ~5.8–6.3s total)
        const onLine2 = fromLine > 0;
        const progress = totalHops > 0 ? i / totalHops : 0;
        const crouchDur = onLine2 ? lerp(0.072, 0.058, progress) : 0.074;
        const hopDur = onLine2 ? lerp(0.142, 0.124, progress) : 0.148;
        addSeg({ kind: 'crouch', dur: crouchDur, anchorIdx: fromIdx, facing: 1 });
        addSeg({
          kind: 'hop',
          dur: hopDur,
          fromAnchor: fromIdx,
          toAnchor: toIdx,
          arcH: 34 + (i % 3) * 5,
          facing: 1,
          impactStrength: 0.96 + (i % 2) * 0.12,
        });
      }
    }

    // Act E — Comic Double-Bounce ("Boing!") & Latch onto top-right corner of final glyph!
    addSeg({ kind: 'landPause', dur: 0.10, anchorIdx: S.lastCharIdx, facing: 1 });
    addSeg({ kind: 'finaleBounce', dur: 0.26, anchorIdx: S.lastCharIdx, arcH: 26, impactStrength: 0.86 });
    addSeg({ kind: 'latch', dur: 0.22, anchorIdx: S.lastCharIdx, arcH: 20 });

    S.totalAnimDur = t;
  }

  // ---------- 11. CHOREOGRAPHY EVALUATOR ----------
  function evaluateChoreography(t, dt) {
    if (!S.chars.length || !S.segments.length) return;

    const first = S.chars[S.hopAnchors[0]];
    const runStartX = Math.max(-24, first.baseLeft - 118);
    const runEndX = first.baseLeft - Math.min(26, first.baseW * 0.65);
    const runGroundY = first.baseTop + first.baseH;

    // Trigger landing impacts strictly once as timeline crosses each landing boundary
    for (let i = 0; i < S.segments.length; i++) {
      const seg = S.segments[i];
      if ((seg.kind === 'vault' || seg.kind === 'hop' || seg.kind === 'lineLeap' || seg.kind === 'finaleBounce')
          && t >= seg.t1 && !S.triggeredSegs.has(i)) {
        S.triggeredSegs.add(i);
        const target = seg.toAnchor !== undefined ? seg.toAnchor : seg.anchorIdx;
        triggerLandingImpact(target, seg.impactStrength || 1.0, seg.facing || 1);
      }
    }

    // Hang / idle state after choreography finishes!
    if (t >= S.totalAnimDur) {
      S.phase = 'hang';
      const settleT = t - S.totalAnimDur;
      const grip = getHangGrip(true);
      S.gripX = grip.x;
      S.gripY = grip.y;
      S.heroX = grip.x;
      S.heroY = grip.y;
      S.facing = 1;
      S.heroSX = 1;
      S.heroSY = 1;
      // Damped pendulum swing settling gracefully into alive gentle breeze sway!
      const pendulum = 0.44 * Math.exp(-2.35 * settleT) * Math.sin(7.4 * settleT);
      const breeze = Math.sin(settleT * 1.65) * 0.048;
      const hoverKick = S.hovering ? Math.sin(settleT * 11.5) * 0.085 : 0;
      S.heroRot = pendulum + breeze + hoverKick;
      S.pose = S.hovering ? 'hangWave' : 'hang';
      S.shadowAlpha = 0;
      S.activeCharIdx = S.lastCharIdx;
      S.activeAnchorPos = S.hopAnchors.length - 1;
      syncTriggerButton(true);
      return;
    }

    syncTriggerButton(false);

    // Find active segment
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
      const frame = Math.floor(t * 16) % 4;
      S.pose = 'run' + frame;
      S.heroSX = 1.03;
      S.heroSY = 0.98;
      S.shadowX = S.heroX;
      S.shadowY = runGroundY;
      S.shadowScale = 0.9;
      S.shadowAlpha = 0.16;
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
        S.shadowAlpha = 0.18;
      } else {
        const pt = getCharTopCenter(seg.anchorIdx, true);
        S.heroX = pt.x;
        S.heroY = pt.y;
        S.shadowX = pt.x;
        S.shadowY = pt.y + 1;
        S.shadowScale = 1.15;
        S.shadowAlpha = 0.20;
      }
      // Classic Pixar squash-and-recover beat synchronized with letter rebound!
      const sq = Math.sin(u * Math.PI);
      S.pose = u < 0.32 ? 'land' : 'crouch';
      S.heroSX = 1 + 0.18 * sq;
      S.heroSY = 1 - 0.18 * sq;
      S.activeCharIdx = seg.anchorIdx;
      S.activeAnchorPos = S.hopAnchors.indexOf(seg.anchorIdx);
    } else if (seg.kind === 'vault') {
      S.phase = 'vault';
      S.facing = 1;
      const p0 = { x: runEndX + 2, y: runGroundY };
      const p1 = getCharTopCenter(seg.toAnchor, false);
      const lift = 4 * seg.arcH * u * (1 - u);
      S.heroX = lerp(p0.x, p1.x, u);
      S.heroY = lerp(p0.y, p1.y, u) - lift;
      setJumpPoseAndStretch(u);
      const baseY = lerp(p0.y, p1.y, u);
      S.shadowX = S.heroX;
      S.shadowY = u > 0.45 ? p1.y + 1 : baseY;
      S.shadowScale = clamp(1 - lift / 95, 0.35, 1);
      S.shadowAlpha = clamp(0.18 * (1 - lift / 80), 0.04, 0.18);
      S.activeCharIdx = seg.toAnchor;
      S.activeAnchorPos = 0;
    } else if (seg.kind === 'hop' || seg.kind === 'lineLeap') {
      S.phase = seg.kind;
      S.facing = seg.facing || 1;
      const p0 = getCharTopCenter(seg.fromAnchor, true);
      const p1 = getCharTopCenter(seg.toAnchor, false);
      const lift = 4 * seg.arcH * u * (1 - u);
      S.heroX = lerp(p0.x, p1.x, u);
      S.heroY = lerp(p0.y, p1.y, u) - lift;
      setJumpPoseAndStretch(u);
      S.shadowX = S.heroX;
      S.shadowY = u < 0.5 ? p0.y + 1 : p1.y + 1;
      S.shadowScale = clamp(1 - lift / 85, 0.36, 1.0);
      S.shadowAlpha = clamp(0.16 * (1 - lift / 72), 0.04, 0.16);
      S.activeCharIdx = seg.toAnchor;
      S.activeAnchorPos = S.hopAnchors.indexOf(seg.toAnchor);
    } else if (seg.kind === 'landPause') {
      S.phase = 'land';
      S.facing = 1;
      const pt = getCharTopCenter(seg.anchorIdx, true);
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
      // Comic mini "Boing!" drifting slightly right toward the corner
      S.phase = 'finaleBounce';
      S.facing = 1;
      const pt = getCharTopCenter(seg.anchorIdx, true);
      const lc = S.chars[seg.anchorIdx];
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
      // Vaults playfully from top of final char onto its top-right hanging corner!
      S.phase = 'latch';
      S.facing = 1;
      const pt = getCharTopCenter(seg.anchorIdx, true);
      const lc = S.chars[seg.anchorIdx];
      const startX = pt.x + Math.min(8, lc.baseW * 0.22);
      const startY = pt.y;
      const grip = getHangGrip(true);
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

  // ---------- 12. INTERACTIVE HANGING HIT TARGET ----------
  function syncTriggerButton(visible) {
    if (!S.trigger) return;
    if (!visible) {
      if (S.trigger.style.display !== 'none') S.trigger.style.display = 'none';
      return;
    }
    const grip = getHangGrip(true);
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
        // Blink smoothly replaces pupils/catchlights on eye row with warm ivory skin
        let color = PALETTE[key];
        if (isBlink && (key === 'e' || key === 'w') && r >= 4 && r <= 10) {
          // Upper eye row turns into skin; lower eye row becomes crisp closed-eye lash!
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
    // Tiny obsidian backing outline first for crisp editorial contrast
    ctx.fillStyle = '#0F172A';
    for (let i = 1; i < S.scarf.length; i++) {
      const n = S.scarf[i];
      ctx.fillRect(Math.round(n.x) - 1, Math.round(n.y) - 1, size + 2, size + 2);
    }
    // Amber-gold tail with bright tip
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
    ctx.clearRect(0, 0, S.stageW, S.stageH);
    if (!S.chars.length) return;

    // 1. Grounded contact shadow on top of letter / runway
    if (S.shadowAlpha > 0.01) {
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

    // 4. Crisp impact dust & sparkles
    if (S.particles.length) drawParticles(ctx);
  }

  // ---------- 14. MAIN SIMULATION STEP (SHARED BY RAF & HEADLESS TESTS) ----------
  function step(dtRaw) {
    const dt = clamp(Number(dtRaw) || 0.016, 0, 0.033);
    if (S.measureDirty) measureChars();
    if (!S.chars.length) return;

    S.time += dt;

    // Periodic cute blinks every ~3.4–4.2s once settled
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

    evaluateChoreography(S.time, dt);
    stepSprings(dt);

    // Update trailing amber scarf from exact shoulder collar position
    const isHanging = S.pose === 'hang' || S.pose === 'hangWave';
    const scarfAnchorX = S.heroX + (isHanging ? Math.sin(S.heroRot) * -10 * S.px - 2 : -S.facing * 4);
    const scarfAnchorY = S.heroY + (isHanging ? 9 * S.px : -10 * S.px);
    updateScarf(dt, scarfAnchorX, scarfAnchorY, S.time);

    updateParticles(dt);
    renderFrame();
  }

  function isEnvironmentActive() {
    if (S.paused) return false;
    if (!S.stage) return false;
    const splash = document.getElementById('introSplash');
    if (splash && splash.hidden) return false;
    if (window.STATE && window.STATE.introVisible === false) return false;
    if (document.hidden) return false;
    if (!S.inView) return false;
    return true;
  }

  function tick(ts) {
    if (!isEnvironmentActive()) {
      S.rafId = null;
      return;
    }
    if (!S.lastTs) S.lastTs = ts;
    const dt = clamp((ts - S.lastTs) / 1000, 0, 0.033);
    S.lastTs = ts;
    step(dt);
    if (S.reducedMotion) {
      S.rafId = null;
      return;
    }
    S.rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (S.rafId !== null || S.reducedMotion) return;
    if (!isEnvironmentActive()) return;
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

  // ---------- 15. STATIC REDUCED-MOTION PERCH ----------
  function settleImmediately() {
    if (!S.chars.length) return;
    resetSprings();
    S.particles = [];
    S.time = S.totalAnimDur + 4.0;
    S.phase = 'hang';
    S.pose = 'hang';
    S.facing = 1;
    S.heroSX = 1;
    S.heroSY = 1;
    S.heroRot = 0;
    const grip = getHangGrip(false);
    S.gripX = grip.x;
    S.gripY = grip.y;
    S.heroX = grip.x;
    S.heroY = grip.y;
    S.shadowAlpha = 0;
    S.activeCharIdx = S.lastCharIdx;
    S.activeAnchorPos = S.hopAnchors.length - 1;
    initScarf(grip.x - 2, grip.y + 9 * S.px);
    syncTriggerButton(true);
    renderFrame();
    stopLoop();
  }

  // ---------- 16. PUBLIC API ----------
  function replay(allowReduced) {
    if (!S.h1 || !S.stage) return;
    S.reducedMotion = getReducedMotion();
    S.paused = false;
    S.measureDirty = true;
    measureChars();
    resetSprings();
    S.particles = [];
    S.triggeredSegs.clear();
    S.impactEvents = 0;
    S.lastRunDustT = -1;
    compileTimeline();

    if (S.reducedMotion && !allowReduced) {
      settleImmediately();
      return;
    }

    const first = S.chars[S.hopAnchors[0]];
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
    syncTriggerButton(false);
    renderFrame();
    startLoop();
  }

  function pause() {
    S.paused = true;
    stopLoop();
  }

  function resume() {
    S.paused = false;
    if (S.reducedMotion) {
      settleImmediately();
      return;
    }
    startLoop();
  }

  function getState() {
    return {
      phase: S.phase,
      pose: S.pose,
      time: Number(S.time.toFixed(4)),
      totalAnimDur: Number(S.totalAnimDur.toFixed(4)),
      charCount: S.chars.length,
      anchorCount: S.hopAnchors.length,
      activeAnchorPos: S.activeAnchorPos,
      activeCharIdx: S.activeCharIdx,
      lastCharIdx: S.lastCharIdx,
      lastChar: S.chars[S.lastCharIdx] ? S.chars[S.lastCharIdx].ch : '',
      heroX: Number(S.heroX.toFixed(2)),
      heroY: Number(S.heroY.toFixed(2)),
      gripX: Number(S.gripX.toFixed(2)),
      gripY: Number(S.gripY.toFixed(2)),
      heroRot: Number(S.heroRot.toFixed(4)),
      impactEvents: S.impactEvents,
      paused: S.paused,
      running: S.rafId !== null,
      lang: isZh() ? 'zh' : 'en',
      reducedMotion: S.reducedMotion,
      particles: S.particles.length,
      chars: S.chars.map(c => ({
        idx: c.idx,
        ch: c.ch,
        line: c.line,
        y: Number(c.y.toFixed(3)),
        vy: Number(c.vy.toFixed(3)),
        sx: Number(c.sx.toFixed(3)),
        sy: Number(c.sy.toFixed(3)),
        rot: Number(c.rot.toFixed(4)),
        hitCount: c.hitCount,
      })),
    };
  }

  // ---------- 17. DOM SETUP, OBSERVERS & LANGUAGE SYNC ----------
  function ensureOverlayElements() {
    let canvas = document.getElementById(CANVAS_ID);
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = CANVAS_ID;
      if (canvas.setAttribute) canvas.setAttribute('aria-hidden', 'true');
      S.stage.appendChild(canvas);
    }
    S.canvas = canvas;
    S.ctx = canvas.getContext ? canvas.getContext('2d') : null;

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
        if (trigger.classList) trigger.classList.add('is-hovered');
        const grip = getHangGrip(true);
        spawnHoverSparkle(grip.x, grip.y + 8);
      });
      trigger.addEventListener('mouseleave', () => {
        S.hovering = false;
        if (trigger.classList) trigger.classList.remove('is-hovered');
      });
      trigger.addEventListener('focus', () => { S.hovering = true; });
      trigger.addEventListener('blur', () => { S.hovering = false; });
      trigger.addEventListener('click', (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        replay(true);
      });
      S.stage.appendChild(trigger);
    }
    S.trigger = trigger;
    S.pill = document.getElementById(PILL_ID);
  }

  function handleHeadlineMutation() {
    if (S.mutatingDom || !S.h1) return;
    const raw = extractRawLines(S.h1).join('\n');
    if (raw === S.lastSignature) return;
    splitHeadline();
    compileTimeline();
    if (S.reducedMotion) {
      settleImmediately();
    } else {
      replay(false);
    }
  }

  function bindObservers() {
    // 1. Observe #introH1 updates (e.g. setLang / applyI18nStatic)
    if (typeof window.MutationObserver === 'function' && S.h1 && !S.observer) {
      S.observer = new window.MutationObserver(handleHeadlineMutation);
      S.observer.observe(S.h1, { childList: true, characterData: true, subtree: true });
    }

    // 2. Observe #introSplash hidden attribute changes (0% CPU inside console!)
    const splash = document.getElementById('introSplash');
    if (typeof window.MutationObserver === 'function' && splash) {
      const splashObs = new window.MutationObserver(() => {
        if (isEnvironmentActive()) {
          S.measureDirty = true;
          startLoop();
        } else {
          stopLoop();
        }
      });
      splashObs.observe(splash, { attributes: true, attributeFilter: ['hidden', 'class'] });
    }

    // 3. Double-click on #introH1 replays the entrance
    if (S.h1 && S.h1.addEventListener) {
      S.h1.addEventListener('dblclick', () => replay(true));
    }

    // 4. ResizeObserver + window.resize keep hanging hero locked onto final glyph!
    const onResize = () => {
      S.measureDirty = true;
      measureChars();
      if (S.phase === 'hang' || S.reducedMotion) {
        const grip = getHangGrip(false);
        S.gripX = grip.x;
        S.gripY = grip.y;
        S.heroX = grip.x;
        S.heroY = grip.y;
        syncTriggerButton(true);
        renderFrame();
      }
    };
    if (typeof window.ResizeObserver === 'function') {
      S.resizeObserver = new window.ResizeObserver(onResize);
      S.resizeObserver.observe(S.stage);
      if (S.h1) S.resizeObserver.observe(S.h1);
    }
    if (window.addEventListener) window.addEventListener('resize', onResize, { passive: true });

    // 5. IntersectionObserver pauses completely when scrolled offscreen (0% CPU!)
    if (typeof window.IntersectionObserver === 'function') {
      S.io = new window.IntersectionObserver((entries) => {
        const entry = entries[0];
        S.inView = !!(entry ? entry.isIntersecting : true);
        if (isEnvironmentActive()) startLoop();
        else stopLoop();
      }, { threshold: 0.04 });
      S.io.observe(S.stage);
    }

    // 6. Tab visibility pauses completely when hidden
    if (document.addEventListener) {
      document.addEventListener('visibilitychange', () => {
        if (isEnvironmentActive()) startLoop();
        else stopLoop();
      });
    }

    // 7. Re-measure once webfonts finish loading (if supported)
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(() => {
        S.measureDirty = true;
        measureChars();
        if (S.phase === 'hang' || S.reducedMotion) {
          const grip = getHangGrip(false);
          S.gripX = grip.x;
          S.gripY = grip.y;
          S.heroX = grip.x;
          S.heroY = grip.y;
          syncTriggerButton(true);
          renderFrame();
        }
      }).catch(() => {});
    }
  }

  function init() {
    S.stage = document.getElementById(STAGE_ID);
    S.h1 = document.getElementById(H1_ID);
    if (!S.stage || !S.h1) return false;

    injectStyles();
    ensureOverlayElements();
    splitHeadline();
    compileTimeline();
    bindObservers();

    // Respect reduced-motion on initial mount
    S.reducedMotion = getReducedMotion();
    if (S.reducedMotion) {
      settleImmediately();
    } else {
      replay(false);
    }
    return true;
  }

  // Expose public API immediately (works in both browser & Node smoke harness)
  window.V25_PIXAR_TITLE = {
    replay,
    pause,
    resume,
    getState,
    // Internal step helper exposed cleanly for deterministic smoke verification
    _step: step,
    _init: init,
  };

  if (document.readyState === 'loading' && document.addEventListener) {
    document.addEventListener('DOMContentLoaded', () => { init(); });
  } else {
    init();
  }
})();
