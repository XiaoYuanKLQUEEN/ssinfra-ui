/* ============================================================================
 * ssinfra v24.0 — Full-Bleed Panoramic Backdrop Hero Director
 * ----------------------------------------------------------------------------
 * Edge-to-edge 1440×600 horizontal panoramic backdrop drawn directly UNDERNEATH
 * the hero headline ("模拟真实的社会关系 / 看见个体如何影响群体") & CTAs:
 *   Scale 1 (macro, 8.8s)  — 全幅宏观城市全景与多圈层社会 (1440×600)
 *     West terrace apartments, riverside promenade, arched bridge, full-width
 *     tramway (left backdrop zone right behind copy!) + 5 crystal-clear focal
 *     landmarks on the center-right · 96 animated pixel citizens · social arcs
 *   Transition 1→2 (1.35s) — Smooth Dive into 星河雅苑 Tower A
 *   Scale 2 (meso, 8.8s)   — 全幅摩天楼宇群与宽景剖面 (1440×600)
 *     Adjacent Tower B & brick pavilion on left with cross-building social-tie
 *     cables + 4-story Tower A cutaway on right (1F–4F, 7 units, glass elevator,
 *     4F bubbles safely below rooftop pergola)
 *   Transition 2→3 (1.35s) — Smooth Dive into Unit 3F-A
 *   Scale 3 (micro, 9.2s)  — 全幅家庭微观测验室与宽景窗外城景 (1440×600)
 *     Extended cozy living-room corner & panoramic balcony window on left +
 *     Unit 3F-A dining table (3 animated family members) + 4-stage SYSTEM 1 → 2
 *     cognitive timeline on far right + dual emerald rational feedback arcs
 *   Transition 3→1 (1.40s) — Cinematic Pull-Back + 5-District Consensus Ripple
 *
 * Localized soft radial mist ONLY behind .hero-copy (zero hard box, zero dead
 * white margin!). Clean top-right corner, fixed Scale 01 landmark hover cards,
 * minimal bottom-right #v23ScaleBar, strict 0% CPU when hidden/offscreen/console.
 * ============================================================================ */
(function () {
  'use strict';

  const SW = 1440; // Full-bleed panoramic stage logical width
  const SH = 600;  // Full-bleed panoramic stage logical height

  const D_MACRO = 8.8;
  const D_T12 = 1.35;
  const D_MESO = 8.8;
  const D_T23 = 1.35;
  const D_MICRO = 9.2;
  const D_T31 = 1.4;
  const TOTAL_DUR = D_MACRO + D_T12 + D_MESO + D_T23 + D_MICRO + D_T31; // 30.90s

  const PHASE_T12 = D_MACRO;
  const PHASE_MESO = PHASE_T12 + D_T12;
  const PHASE_T23 = PHASE_MESO + D_MESO;
  const PHASE_MICRO = PHASE_T23 + D_T23;
  const PHASE_T31 = PHASE_MICRO + D_MICRO;

  const REDUCED_MOTION = (typeof window.matchMedia === 'function')
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  const FONT_SANS = '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
  const FONT_MONO = '"JetBrains Mono", "SFMono-Regular", Consolas, Menlo, monospace';

  function isZh() {
    if (window.STATE && window.STATE.lang) return window.STATE.lang !== 'en';
    return (document.documentElement.lang || 'zh').toLowerCase().startsWith('zh');
  }

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(a, b, x) {
    const t = clamp((x - a) / (b - a || 1), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function easeInOutQuart(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
  }
  function easeOutCubic(t) { return 1 - Math.pow(1 - clamp(t, 0, 1), 3); }
  function easeInOutCubic(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }
  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shadeHex(hex, amt) {
    const n = parseInt(hex.replace('#', ''), 16);
    const r = clamp(((n >> 16) & 255) + amt, 0, 255);
    const g = clamp(((n >> 8) & 255) + amt, 0, 255);
    const b = clamp((n & 255) + amt, 0, 255);
    return `rgb(${r},${g},${b})`;
  }
  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, rad);
    } else {
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    }
  }
  function wrapText(ctx, text, maxW, isLatin) {
    const lines = [];
    if (isLatin) {
      const words = String(text).split(/\s+/);
      let line = '';
      for (let i = 0; i < words.length; i++) {
        const test = line ? line + ' ' + words[i] : words[i];
        if (ctx.measureText(test).width > maxW && line) {
          lines.push(line);
          line = words[i];
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);
      return lines;
    }
    let cur = '';
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '\n') { lines.push(cur); cur = ''; continue; }
      const test = cur + ch;
      if (ctx.measureText(test).width > maxW && cur.length > 0) {
        lines.push(cur);
        cur = ch;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  // ---------- 1. SCOPED EDITORIAL STYLES (INJECTED ONCE) ----------
  function injectStyles() {
    if (document.getElementById('v23HeroStyles')) return;
    const style = document.createElement('style');
    style.id = 'v23HeroStyles';
    style.textContent = `
      /* Clean top-right editorial breathing room */
      #introHeroSec .cluster-legend,
      #introHeroSec #v15HeroHint,
      #introHeroSec #v15HeroCascadePill {
        display: none !important;
        opacity: 0 !important;
        pointer-events: none !important;
      }

      /* Full-bleed panoramic canvas sits seamlessly behind headline copy */
      #introHeroSec {
        position: relative;
        overflow: hidden;
        background: #EDF3F9;
      }
      #introCanvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        display: block;
        z-index: 1;
        cursor: default;
      }
      #introHeroSec .hero-content {
        position: relative;
        z-index: 3;
        pointer-events: none;
      }
      #introHeroSec .hero-copy {
        pointer-events: auto;
        /* Zero hard rectangle — readability mist is painted seamlessly on canvas */
        background: transparent;
        box-shadow: none;
        border: none;
      }

      /* Minimal Bottom-Right Scale Controller */
      #v23ScaleBar {
        position: absolute;
        bottom: 16px;
        right: 24px;
        z-index: 6;
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 4px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.84);
        backdrop-filter: blur(18px) saturate(160%);
        -webkit-backdrop-filter: blur(18px) saturate(160%);
        border: 1px solid rgba(15, 23, 42, 0.10);
        box-shadow: 0 10px 28px -12px rgba(15, 23, 42, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.92);
        font-family: ${FONT_SANS};
        user-select: none;
      }
      .v23-sc-btn {
        position: relative;
        appearance: none;
        border: none;
        background: transparent;
        color: #475569;
        font-size: 11.5px;
        font-weight: 580;
        line-height: 1;
        padding: 7px 11px 8px;
        border-radius: 999px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        white-space: nowrap;
        overflow: hidden;
        transition: color 160ms ease, background-color 160ms ease;
      }
      .v23-sc-btn:hover {
        color: #0F172A;
        background: rgba(15, 23, 42, 0.045);
      }
      .v23-sc-btn.is-active {
        color: #0F172A;
        background: rgba(255, 255, 255, 0.96);
        box-shadow: 0 1px 3px rgba(15, 23, 42, 0.09);
        font-weight: 660;
      }
      .v23-sc-num {
        font-family: ${FONT_MONO};
        font-size: 10px;
        font-weight: 680;
        color: #94A3B8;
        transition: color 160ms ease;
      }
      .v23-sc-btn.is-active .v23-sc-num { color: #1D4ED8; }
      .v23-sc-prog {
        position: absolute;
        left: 10px;
        right: 10px;
        bottom: 2px;
        height: 1.8px;
        border-radius: 2px;
        background: rgba(15, 23, 42, 0.07);
        overflow: hidden;
        opacity: 0;
        pointer-events: none;
        transition: opacity 160ms ease;
      }
      .v23-sc-btn.is-active .v23-sc-prog { opacity: 1; }
      .v23-sc-prog > i {
        display: block;
        height: 100%;
        width: 0%;
        border-radius: 2px;
        background: linear-gradient(90deg, #1D4ED8, #0F766E);
      }
      .v23-sc-sep {
        width: 1px;
        height: 16px;
        background: rgba(15, 23, 42, 0.10);
        margin: 0 2px;
      }
      .v23-sc-play {
        appearance: none;
        border: none;
        background: transparent;
        width: 26px;
        height: 26px;
        border-radius: 999px;
        color: #334155;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: background-color 140ms ease, color 140ms ease;
      }
      .v23-sc-play:hover {
        background: rgba(15, 23, 42, 0.07);
        color: #0F172A;
      }
      @media (max-width: 720px) {
        #v23ScaleBar {
          right: 50%;
          transform: translateX(50%);
          bottom: 12px;
          padding: 3px;
        }
        .v23-sc-btn { font-size: 10.5px; padding: 6px 8px 7px; }
        .v23-sc-num { display: none; }
      }

      /* Rich Frosted Hover Attribute Card */
      #v23HeroTip {
        position: absolute;
        left: 0;
        top: 0;
        z-index: 8;
        width: 262px;
        padding: 12px 13px 11px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.95);
        backdrop-filter: blur(20px) saturate(165%);
        -webkit-backdrop-filter: blur(20px) saturate(165%);
        border: 1px solid rgba(15, 23, 42, 0.11);
        box-shadow: 0 18px 42px -14px rgba(15, 23, 42, 0.22), 0 4px 12px -4px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255,255,255,0.95);
        pointer-events: none;
        opacity: 0;
        transform: translate3d(-9999px, -9999px, 0);
        transition: opacity 150ms cubic-bezier(0.22, 1, 0.36, 1);
        font-family: ${FONT_SANS};
        color: #0F172A;
      }
      #v23HeroTip.is-open { opacity: 1; }
      .v23-tip-hd { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; margin-bottom: 3px; }
      .v23-tip-title { font-size: 12.5px; font-weight: 700; color: #0F172A; line-height: 1.25; }
      .v23-tip-badge {
        flex-shrink: 0; font-size: 10px; font-weight: 650; padding: 2px 6.5px; border-radius: 999px;
        background: rgba(29, 78, 216, 0.08); color: #1D4ED8; font-family: ${FONT_MONO}; white-space: nowrap;
      }
      .v23-tip-badge.is-teal { background: rgba(15, 118, 110, 0.09); color: #0F766E; }
      .v23-tip-badge.is-amber { background: rgba(180, 83, 9, 0.10); color: #B45309; }
      .v23-tip-sub { font-size: 10.8px; color: #64748B; margin-bottom: 8px; line-height: 1.35; }
      .v23-tip-bars {
        display: flex; flex-direction: column; gap: 4.5px; margin-bottom: 8px; padding: 7px 0;
        border-top: 1px solid rgba(15, 23, 42, 0.07); border-bottom: 1px solid rgba(15, 23, 42, 0.07);
      }
      .v23-tip-brow {
        display: grid; grid-template-columns: 74px 1fr 34px; align-items: center; gap: 6px;
        font-size: 10.2px; color: #475569;
      }
      .v23-tip-track { height: 4px; border-radius: 999px; background: rgba(15, 23, 42, 0.08); overflow: hidden; }
      .v23-tip-fill { display: block; height: 100%; border-radius: 999px; }
      .v23-tip-val { font-family: ${FONT_MONO}; font-size: 9.8px; font-weight: 600; color: #334155; text-align: right; }
      .v23-tip-thought { font-size: 11px; line-height: 1.45; color: #1E293B; font-weight: 500; }
      .v23-tip-cta { margin-top: 6px; font-size: 10px; font-weight: 600; color: #1D4ED8; display: flex; align-items: center; gap: 4px; }
    `;
    document.head.appendChild(style);
  }

  // ---------- 2. STRUCTURED FULL-BLEED PANORAMIC DATA (1440×600) ----------
  // Scale 1: 5 Focal Landmarks on center-right (x = 680..1380) + West Terrace backdrop
  const LANDMARKS = [
    {
      id: 'residential',
      cx: 786, cy: 386, hx: 698, hy: 148, hw: 168, hh: 274,
      diveX: 788, diveY: 278,
      plaqueX: 786, plaqueY: 408,
      zh: '星河雅苑住宅高楼群', en: 'Starlight Residences',
      roleZh: '住宅社区 · Towers A & B', roleEn: 'Residential · Towers A & B',
      scaleZh: '320户 · 1,040人', scaleEn: '320 homes · 1,040',
      badgeZh: '聚焦楼宇', badgeEn: 'Focus', tone: 'amber', dot: '#B45309',
      risk: 0.72, trust: 0.64, s2: 0.56,
      thoughtZh: '“320 户家庭正在重估月度预算，3F-A 成为理性核查节点 →”',
      thoughtEn: '“320 households reassessing monthly budgets — 3F-A checks facts →”',
      ctaZh: '点击下钻至楼宇剖面', ctaEn: 'Click to dive into building cutaway',
    },
    {
      id: 'civic',
      cx: 1004, cy: 266, hx: 924, hy: 152, hw: 158, hh: 144,
      plaqueX: 1004, plaqueY: 286,
      zh: '三甲医院与政务中心', en: 'Hospital & Civic Hall',
      roleZh: '公共机构 · 权威信源', roleEn: 'Civic Hall & Medical',
      scaleZh: '18科室 · 日访2.1k', scaleEn: '18 depts · 2.1k/d',
      badgeZh: '权威节点', badgeEn: 'Anchor', tone: 'teal', dot: '#0F766E',
      risk: 0.61, trust: 0.88, s2: 0.82,
      thoughtZh: '“发布通胀与民生保障指引，回应社区关切”',
      thoughtEn: '“Publishing policy guidance & clinic capacity updates”',
      ctaZh: '点击查看星河雅苑剖面', ctaEn: 'Click to zoom into Tower A',
    },
    {
      id: 'cbd',
      cx: 1258, cy: 298, hx: 1188, hy: 80, hw: 148, hh: 256,
      plaqueX: 1258, plaqueY: 322,
      zh: 'CBD 金融职场摩天楼', en: 'CBD Financial Tower',
      roleZh: '职场圈 · 信息高敏群', roleEn: 'Workplace · High Signal',
      scaleZh: '42企业 · 3,400人', scaleEn: '42 firms · 3,400',
      badgeZh: '高敏圈层', badgeEn: 'CBD', tone: 'cobalt', dot: '#1D4ED8',
      risk: 0.44, trust: 0.71, s2: 0.76,
      thoughtZh: '“加息预期升温，重估现金流与房贷利率窗口”',
      thoughtEn: '“Rate hike odds climbing — reassessing household cash flow”',
      ctaZh: '点击追踪传导至社区', ctaEn: 'Click to trace impact into Tower A',
    },
    {
      id: 'plaza',
      cx: 1026, cy: 422, hx: 930, hy: 300, hw: 190, hh: 174,
      plaqueX: 1026, plaqueY: 462,
      zh: '城市议事广场与媒体塔', en: 'Civic Square & Media Spire',
      roleZh: '舆论广场 · 跨圈枢纽', roleEn: 'Public Discourse Hub',
      scaleZh: '日触达 68% 圈层', scaleEn: '68% cross-sphere reach',
      badgeZh: '舆论枢纽', badgeEn: 'Hub', tone: 'teal', dot: '#0F766E',
      risk: 0.50, trust: 0.58, s2: 0.48,
      thoughtZh: '“政策热议扩散 · 辟谣与焦虑观点交汇碰撞”',
      thoughtEn: '“Policy debate spreading — rumor & verification collide”',
      ctaZh: '点击下钻至星河雅苑', ctaEn: 'Click to inspect Tower A',
    },
    {
      id: 'market',
      cx: 1268, cy: 460, hx: 1178, hy: 386, hw: 176, hh: 122,
      plaqueX: 1268, plaqueY: 498,
      zh: '烟火商圈与步行街', en: 'Market & Café District',
      roleZh: '消费圈 · 线下强口碑', roleEn: 'Retail & Street Life',
      scaleZh: '68商户 · 高频交互', scaleEn: '68 shops · lively',
      badgeZh: '消费前线', badgeEn: 'Market', tone: 'amber', dot: '#C87A62',
      risk: 0.57, trust: 0.52, s2: 0.41,
      thoughtZh: '“客流对折扣更敏感，商户酝酿早鸟稳价套餐”',
      thoughtEn: '“Price sensitivity rising — cafés plan early-bird bundles”',
      ctaZh: '点击下钻至楼宇剖面', ctaEn: 'Click to inspect Tower A',
    },
  ];

  // Macro Floating Thought Wisps (cleanly positioned in open sky over right focal panorama)
  const MACRO_WISPS = [
    {
      anchorX: 1002, anchorY: 64, targetX: 1236, targetY: 162, w: 220,
      dot: '#1D4ED8', start: 0.4, end: 8.6,
      tagZh: '职场圈', tagEn: 'CBD Circle',
      textZh: '加息预期升温，重估现金流',
      textEn: 'Rate hike odds up · cash flow',
    },
    {
      anchorX: 842, anchorY: 300, targetX: 992, targetY: 398, w: 214,
      dot: '#0F766E', start: 1.5, end: 8.6,
      tagZh: '舆论广场', tagEn: 'Public Square',
      textZh: '政策热议扩散 · 跨圈触达 68%',
      textEn: 'Policy debate · 68% reach',
    },
    {
      anchorX: 650, anchorY: 82, targetX: 774, targetY: 178, w: 232,
      dot: '#B45309', start: 2.6, end: 8.7,
      tagZh: '住宅社区', tagEn: 'Residential',
      textZh: '320 户家庭重估月度预算 →',
      textEn: '320 homes rethinking budgets →',
    },
  ];

  // Scale 2: Wide Panoramic Building Cutaway (Tower A on right half, x = 696..1316)
  const BLD = {
    x: 696, y: 112, w: 620, h: 396,
    shaftX: 976, shaftW: 60,
    bayLW: 280, bayRX: 1036, bayRW: 280,
    floors: [
      { id: '4F', y: 112, h: 96 },
      { id: '3F', y: 212, h: 96 },
      { id: '2F', y: 312, h: 96 },
      { id: '1F', y: 412, h: 96 },
    ],
  };

  const MESO_UNITS = [
    {
      id: '4F-A', x: 700, y: 116, w: 272, h: 90,
      roleZh: '青年程序员', roleEn: 'Young Software Dev',
      floorZh: '4F-A · 业主群信息哨', floorEn: '4F-A · Group Fact-Checker',
      scaleZh: '单身公寓 · 28岁', scaleEn: 'Studio · Age 28',
      badgeZh: 'System 2', badgeEn: 'System 2', tone: 'cobalt', dot: '#1D4ED8',
      risk: 0.42, trust: 0.81, s2: 0.84,
      chipZh: '核查公告', chipEn: 'Fact-check',
      quoteZh: '先查央行公告原文，不盲目调仓',
      quoteEn: 'Reading primary central bank filing first.',
      thoughtStart: 0.3, thoughtDur: 4.1,
    },
    {
      id: '4F-B', x: 1040, y: 116, w: 272, h: 90,
      roleZh: '新消费博主', roleEn: 'Lifestyle Creator',
      floorZh: '4F-B · 舆论桥接节点', floorEn: '4F-B · Discourse Bridge',
      scaleZh: '工作室 · 26岁', scaleEn: 'Loft · Age 26',
      badgeZh: '舆论桥接', badgeEn: 'Bridge', tone: 'teal', dot: '#0F766E',
      risk: 0.38, trust: 0.62, s2: 0.54,
      chipZh: '舆论桥接', chipEn: 'Bridge',
      quoteZh: '整理物价对比发条避坑笔记',
      quoteEn: 'Drafting a calm price-check guide post.',
      thoughtStart: 1.5, thoughtDur: 4.1,
    },
    {
      id: '3F-A', x: 700, y: 216, w: 272, h: 90, focus: true,
      roleZh: '三口之家', roleEn: 'Three-Gen Household',
      floorZh: '3F-A · 下钻聚焦户', floorEn: '3F-A · Dive-In Focus Unit',
      scaleZh: '两室一厅 · 3人', scaleEn: '2BR Apt · 3 members',
      badgeZh: '聚焦户', badgeEn: 'Focus', tone: 'amber', dot: '#B45309',
      risk: 0.68, trust: 0.72, s2: 0.64,
      chipZh: '家庭商议', chipEn: 'Discuss',
      quoteZh: '房贷与日用开支要统筹，晚上商议 →',
      quoteEn: 'Balancing mortgage & groceries tonight →',
      thoughtStart: 5.5, thoughtDur: 3.4,
    },
    {
      id: '3F-B', x: 1040, y: 216, w: 272, h: 90,
      roleZh: '退休教师夫妇', roleEn: 'Retired Teachers',
      floorZh: '3F-B · 稳健保守群', floorEn: '3F-B · Risk-Averse Pair',
      scaleZh: '两室一厅 · 66/68岁', scaleEn: '2BR Apt · Ages 66/68',
      badgeZh: '高风险厌恶', badgeEn: 'Cautious', tone: 'amber', dot: '#B45309',
      risk: 0.89, trust: 0.76, s2: 0.61,
      chipZh: '高风险厌恶', chipEn: 'Risk-Averse',
      quoteZh: '稳健定存最安心，绝不跟风抢购',
      quoteEn: 'Sticking with deposits; no panic buying.',
      thoughtStart: 2.7, thoughtDur: 3.9,
    },
    {
      id: '2F-A', x: 700, y: 316, w: 272, h: 90,
      roleZh: '独立咖啡店主', roleEn: 'Indie Café Owner',
      floorZh: '2F-A · 动态定价者', floorEn: '2F-A · Adaptive Pricing',
      scaleZh: '商住loft · 31岁', scaleEn: 'Live-Work · Age 31',
      badgeZh: '动态定价', badgeEn: 'Pricing', tone: 'cobalt', dot: '#1D4ED8',
      risk: 0.51, trust: 0.59, s2: 0.71,
      chipZh: '动态定价', chipEn: 'Pricing',
      quoteZh: '通勤族变省了，推 19 元早鸟套餐',
      quoteEn: 'Commuters economize — launching ¥19 set.',
      thoughtStart: 3.7, thoughtDur: 3.9,
    },
    {
      id: '2F-B', x: 1040, y: 316, w: 272, h: 90,
      roleZh: '建筑设计师夫妇', roleEn: 'Architect Couple',
      floorZh: '2F-B · 邻里理性派', floorEn: '2F-B · Civic Moderates',
      scaleZh: '工作室 · 33/34岁', scaleEn: 'Studio · Ages 33/34',
      badgeZh: '慢思考', badgeEn: 'S2', tone: 'cobalt', dot: '#1D4ED8',
      risk: 0.54, trust: 0.79, s2: 0.78,
      chipZh: '比价储蓄', chipEn: 'Compare',
      quoteZh: '对比近三年 CPI，波动还在常态内',
      quoteEn: '3-year CPI still inside normal corridor.',
      thoughtStart: 0.9, thoughtDur: 2.7,
    },
    {
      id: '1F', x: 700, y: 416, w: 612, h: 88,
      roleZh: '社区便利店与门厅', roleEn: 'Corner Market & Lobby',
      floorZh: '1F · 线下强关系节点', floorEn: '1F · Strong-Tie Hub',
      scaleZh: '全楼动线必经 · 日均190次对话', scaleEn: 'Lobby & Café · 190 chats/d',
      badgeZh: '线下强关系', badgeEn: 'Strong Ties', tone: 'teal', dot: '#0F766E',
      risk: 0.62, trust: 0.67, s2: 0.45,
      chipZh: '线下强关系', chipEn: 'Word of Mouth',
      quoteZh: '街坊都在议论新政策，货架先稳价',
      quoteEn: 'Neighbors buzzing — keeping shelves steady.',
      thoughtStart: 4.5, thoughtDur: 4.0,
    },
  ];

  const MESO_TIES = [
    { from: '4F-A', to: '3F-A', labelZh: '业主微信群', labelEn: 'Owner WeChat', color: '#1D4ED8', phase: 0.0, arch: -28 },
    { from: '4F-B', to: '2F-A', labelZh: '同事私聊', labelEn: 'DM Chat', color: '#0F766E', phase: 0.34, arch: 30 },
    { from: '1F', to: '3F-B', labelZh: '楼下口碑', labelEn: 'Lobby Talk', color: '#B45309', phase: 0.67, arch: 26 },
    { from: '2F-B', to: '4F-A', labelZh: '数据互证', labelEn: 'Fact-Check', color: '#059669', phase: 0.18, arch: 20 },
  ];

  // Scale 3: Micro Panoramic Interior (Left living corner x=0..594, Unit 3F-A Dining x=604..1052, Timeline x=1082..1404)
  const MICRO_ROOM = { x: 604, y: 92, w: 448, h: 406, winX: 862, winY: 146, winW: 158, winH: 138 };
  const MICRO_BALCONY = { x: 274, y: 120, w: 280, h: 206 };
  const MICRO_MEMBERS = [
    {
      id: 'mother', x: 716, y: 344, r: 46,
      nameZh: '林母', nameEn: 'Mrs. Lin',
      roleZh: '65岁 · 退休教师', roleEn: 'Age 65 · Retired Teacher',
      unitZh: '3F-A · 长辈直觉视角', unitEn: '3F-A · Intuition Anchor',
      badgeZh: '高风险厌恶', badgeEn: 'Risk-Averse', tone: 'amber', dot: '#B45309',
      risk: 0.88, trust: 0.68, s2: 0.42,
      statesZh: [
        '听闻群里传言物价要涨，略有担忧',
        '快思考直觉：“要不要先囤点粮油？”',
        '看到明远展示官方库存与账本，安心不少',
        '点头赞成：“把核查结果也告诉楼下老李”',
      ],
      statesEn: [
        'Heard rumors of rising prices in chat',
        'S1 instinct: “Should we stock up on oil & rice?”',
        'Reassured after seeing verified reserves & ledger',
        'Nods: “Let’s share this calmly with neighbors”',
      ],
    },
    {
      id: 'mingyuan', x: 824, y: 308, r: 46,
      nameZh: '林明远', nameEn: 'Mingyuan Lin',
      roleZh: '38岁 · 工程师', roleEn: 'Age 38 · Engineer',
      unitZh: '3F-A · 理性核查者', unitEn: '3F-A · Fact-Checker',
      badgeZh: 'System 2', badgeEn: 'System 2', tone: 'cobalt', dot: '#1D4ED8',
      risk: 0.56, trust: 0.82, s2: 0.86,
      statesZh: [
        '手机弹出业主群消息与央行快讯',
        '克制情绪：“先别听群里传言，查原文”',
        '核对 11 个月应急储蓄与官方物价公告',
        '在业主群发出核查摘要，理性光弧外溢',
      ],
      statesEn: [
        'Receives group chat alert & central bank news',
        'Holds back: “Let’s verify before reacting”',
        'Checks 11-month emergency buffer & official data',
        'Posts verified summary to the neighborhood group',
      ],
    },
    {
      id: 'siqi', x: 932, y: 344, r: 46,
      nameZh: '陈思琪', nameEn: 'Siqi Chen',
      roleZh: '36岁 · 家庭采购主理人', roleEn: 'Age 36 · Household Lead',
      unitZh: '3F-A · 预算统筹者', unitEn: '3F-A · Budget Planner',
      badgeZh: '统筹协调', badgeEn: 'Planner', tone: 'teal', dot: '#0F766E',
      risk: 0.62, trust: 0.74, s2: 0.72,
      statesZh: [
        '留意到生鲜与乳制品本周报价小幅波动',
        '权衡：“刚需照常买，大件先观望一周”',
        '核算家庭月入 ¥24,500，提出增配 8% 稳健储蓄',
        '同步更新本月预算表，全家达成共识',
      ],
      statesEn: [
        'Noted slight weekly shifts in grocery prices',
        'Weighs: “Buy staples normally, pause big items”',
        'Proposes +8% safe savings on ¥24,500 income',
        'Updates monthly ledger; full family consensus',
      ],
    },
  ];

  const MICRO_STEPS = [
    {
      num: '01', start: 0.0, accent: '#1D4ED8',
      titleZh: '接收信号', titleEn: 'Signal Intake',
      bodyZh: '手机弹出业主群消息与新闻推送：物价波动 · 利率上调预期',
      bodyEn: 'Group chat & news alert arrive: price swings · rate hike signal',
      tagZh: '输入事件', tagEn: 'Trigger',
    },
    {
      num: '02', start: 2.0, accent: '#B45309',
      titleZh: '快思考 S1', titleEn: 'Fast Thinking (S1)',
      bodyZh: '林母：“要不要先囤点粮油？” · 明远：“先别听群里传言”',
      bodyEn: 'Mrs. Lin: “Stock up on staples?” · Mingyuan: “Don’t follow rumors”',
      tagZh: '直觉分歧', tagEn: 'Divergence',
    },
    {
      num: '03', start: 4.3, accent: '#0F766E',
      titleZh: '慢思考 S2', titleEn: 'Slow Thinking (S2)',
      bodyZh: '调取家庭账本（月入 ¥24,500 · 应急储蓄 11 月）→ 核查官方数据 → 共识：不恐慌囤货，增配 8% 稳健储蓄',
      bodyEn: 'Audits ledger (¥24.5k/mo · 11-mo buffer) → official data → Consensus: no panic buying, +8% safe savings',
      tagZh: '审慎收敛', tagEn: 'Consensus',
    },
    {
      num: '04', start: 6.9, accent: '#059669',
      titleZh: '反馈社会', titleEn: 'Social Feedback',
      bodyZh: '在业主群发出核查结论 → 翡翠绿理性光弧飞出窗外，汇入整座城市网络！',
      bodyEn: 'Posts verified conclusion → emerald rational beam exits both windows into the city!',
      tagZh: '正向扩散', tagEn: 'Ripple Out',
    },
  ];

  // ---------- 3. CRISP 14×18 PIXEL SPRITE BAKER ----------
  const SPRITE_W = 14, SPRITE_H = 18;
  const CITIZEN_PALETTES = [
    { coat: '#F8FAFC', trim: '#0F766E', pants: '#334155', hair: '#1E293B', hat: 'none', prop: 'steth', roleZh: '医生', roleEn: 'Doctor', sys: 'System 2' },
    { coat: '#3B6491', trim: '#D97706', pants: '#1E293B', hair: '#27272A', hat: 'cap', prop: 'bag', roleZh: '大学生', roleEn: 'Student', sys: 'System 1' },
    { coat: '#334155', trim: '#1D4ED8', pants: '#0F172A', hair: '#0F172A', hat: 'glasses', prop: 'laptop', roleZh: '工程师', roleEn: 'Engineer', sys: 'System 2' },
    { coat: '#7C6F64', trim: '#CBD5E1', pants: '#334155', hair: '#CBD5E1', hat: 'beret', prop: 'cane', roleZh: '退休教师', roleEn: 'Retiree', sys: 'System 2' },
    { coat: '#1D4ED8', trim: '#F59E0B', pants: '#1E293B', hair: '#1C1917', hat: 'helmet', prop: 'parcel', roleZh: '外卖骑手', roleEn: 'Courier', sys: 'System 1' },
    { coat: '#1E293B', trim: '#E2E8F0', pants: '#0F172A', hair: '#3B2F2F', hat: 'none', prop: 'brief', roleZh: '金融分析师', roleEn: 'Analyst', sys: 'System 2' },
    { coat: '#B46957', trim: '#FAF8F5', pants: '#334155', hair: '#292524', hat: 'bun', prop: 'tote', roleZh: '家庭主理人', roleEn: 'Parent', sys: 'System 1' },
    { coat: '#5E7C6D', trim: '#FDE68A', pants: '#334155', hair: '#3F2D21', hat: 'none', prop: 'phone', roleZh: '新消费博主', roleEn: 'Creator', sys: 'System 1' },
    { coat: '#C08552', trim: '#FFFFFF', pants: '#44403C', hair: '#292524', hat: 'straw', prop: 'tote', roleZh: '商圈店主', roleEn: 'Merchant', sys: 'System 1' },
    { coat: '#274463', trim: '#60A5FA', pants: '#0F172A', hair: '#1E293B', hat: 'glasses', prop: 'brief', roleZh: '公务员', roleEn: 'Planner', sys: 'System 2' },
  ];
  const SKINS = ['#F5D2B8', '#EDC19E', '#E0AE87', '#F2C9AC', '#D7A37C'];

  function bakeCitizenFrames(cfg, skin) {
    const frames = [];
    const out = '#1E293B';
    const coatDark = shadeHex(cfg.coat, -22);
    const strides = [
      { ly: 0, ry: 0, la: 0, ra: 0, bob: 0 },
      { ly: -1, ry: 1, la: 1, ra: -1, bob: -1 },
      { ly: 0, ry: 0, la: 0, ra: 0, bob: 0 },
      { ly: 1, ry: -1, la: -1, ra: 1, bob: -1 },
    ];
    for (let f = 0; f < 4; f++) {
      const c = document.createElement('canvas');
      c.width = SPRITE_W; c.height = SPRITE_H;
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      const s = strides[f], by = s.bob;
      const px = (x, y, col, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
      px(4, 1 + by, out, 6, 1); px(3, 2 + by, out, 1, 5); px(10, 2 + by, out, 1, 5);
      if (cfg.hat === 'helmet') { px(3, 1 + by, '#1D4ED8', 8, 3); px(3, 3 + by, '#F59E0B', 8, 1); }
      else if (cfg.hat === 'straw') { px(4, 1 + by, '#D6B97A', 6, 2); px(2, 3 + by, '#C4A05C', 10, 1); }
      else if (cfg.hat === 'cap') { px(4, 1 + by, '#1E3A8A', 7, 2); px(4, 2 + by, '#1E3A8A', 8, 1); }
      else if (cfg.hat === 'beret') { px(3, 1 + by, '#8F4D46', 7, 2); px(4, 2 + by, cfg.hair, 6, 2); }
      else if (cfg.hat === 'bun') { px(5, 0 + by, cfg.hair, 4, 2); px(4, 2 + by, cfg.hair, 6, 2); }
      else { px(4, 2 + by, cfg.hair, 6, 2); px(4, 3 + by, cfg.hair, 1, 2); px(9, 3 + by, cfg.hair, 1, 2); }
      px(4, 4 + by, skin, 6, 3);
      if (cfg.hat === 'glasses') {
        px(5, 4 + by, '#0F172A', 2, 1); px(8, 4 + by, '#0F172A', 2, 1);
        px(5, 5 + by, '#CBD5E1', 2, 1); px(8, 5 + by, '#CBD5E1', 2, 1);
      } else {
        px(5, 5 + by, '#0F172A', 1, 1); px(8, 5 + by, '#0F172A', 1, 1);
      }
      px(4, 6 + by, '#E2A28D', 1, 1); px(9, 6 + by, '#E2A28D', 1, 1);
      if (cfg.prop === 'bag') px(2, 7 + by, cfg.trim, 2, 5);
      if (cfg.prop === 'parcel') px(0, 8 + by, '#F59E0B', 3, 4);
      px(4, 7 + by, out, 6, 1);
      px(3, 8 + by, coatDark, 2, 4 + s.la);
      px(9, 8 + by, coatDark, 2, 4 + s.ra);
      px(4, 8 + by, cfg.coat, 6, 5);
      px(3, 11 + by + s.la, skin, 1, 1);
      px(10, 11 + by + s.ra, skin, 1, 1);
      if (cfg.prop === 'brief') px(10, 11 + by + s.ra, '#44322A', 3, 3);
      else if (cfg.prop === 'tote') px(10, 10 + by + s.ra, '#E7E2D8', 3, 3);
      else if (cfg.prop === 'cane') px(11, 10 + by, '#78553A', 1, 7);
      else if (cfg.prop === 'steth') { px(5, 7 + by, '#0F766E', 1, 3); px(8, 7 + by, '#0F766E', 1, 3); }
      else if (cfg.prop === 'phone') px(11, 9 + by + s.ra, '#38BDF8', 2, 2);
      px(4, 13, cfg.pants, 2, Math.max(1, 3 + s.ly));
      px(8, 13, cfg.pants, 2, Math.max(1, 3 + s.ry));
      px(4, clamp(16 + s.ly, 15, 17), '#0F172A', 2, 1);
      px(8, clamp(16 + s.ry, 15, 17), '#0F172A', 2, 1);
      frames.push(c);
    }
    return frames;
  }

  // ---------- 4. SHARED ILLUSTRATION HELPERS ----------
  function drawCloud(ctx, x, y, s, alpha) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x, y, 16 * s, 0, Math.PI * 2);
    ctx.arc(x + 17 * s, y - 5 * s, 14 * s, 0, Math.PI * 2);
    ctx.arc(x + 33 * s, y + 1 * s, 12 * s, 0, Math.PI * 2);
    ctx.arc(x - 14 * s, y + 3 * s, 11 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSunTree(ctx, x, y, r, variant) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.10)';
    ctx.beginPath(); ctx.ellipse(x + 4, y + 2, r * 0.95, r * 0.34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = variant === 'cypress' ? '#6D5442' : '#7F624C';
    ctx.fillRect(x - 2.2, y - r * 0.95, 4.4, r * 1.05);
    if (variant === 'cypress') {
      ctx.fillStyle = '#4E7A62';
      ctx.beginPath(); ctx.ellipse(x, y - r * 1.55, r * 0.56, r * 1.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6E9A7D';
      ctx.beginPath(); ctx.ellipse(x - r * 0.18, y - r * 1.65, r * 0.28, r * 0.85, 0, 0, Math.PI * 2); ctx.fill();
    } else if (variant === 'blossom') {
      ctx.fillStyle = '#E8B8BC';
      ctx.beginPath(); ctx.arc(x, y - r * 1.2, r * 0.88, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F5D5D8';
      ctx.beginPath(); ctx.arc(x - r * 0.28, y - r * 1.4, r * 0.52, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#537E63';
      ctx.beginPath(); ctx.arc(x + r * 0.24, y - r * 1.05, r * 0.72, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#699776';
      ctx.beginPath(); ctx.arc(x - r * 0.12, y - r * 1.25, r * 0.82, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#89B48E';
      ctx.beginPath(); ctx.arc(x - r * 0.34, y - r * 1.48, r * 0.44, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawSkylineBackdrop(ctx, totalW, baseY, opacity) {
    ctx.save();
    ctx.globalAlpha = opacity;
    const pat = [
      { w: 62, h: 120 }, { w: 48, h: 175 }, { w: 72, h: 145 }, { w: 44, h: 205 },
      { w: 66, h: 132 }, { w: 58, h: 162 }, { w: 80, h: 190 }, { w: 52, h: 140 },
      { w: 74, h: 215 }, { w: 48, h: 158 }, { w: 68, h: 182 }, { w: 64, h: 135 },
    ];
    let x = -20, i = 0;
    while (x < totalW + 40) {
      const tw = pat[i % pat.length];
      const h = tw.h * (0.86 + ((i * 7) % 5) * 0.05);
      const grad = ctx.createLinearGradient(0, baseY - h, 0, baseY);
      grad.addColorStop(0, i % 2 === 0 ? '#D8E5F2' : '#E2EAF2');
      grad.addColorStop(1, '#F1F5F9');
      ctx.fillStyle = grad;
      roundRectPath(ctx, x, baseY - h, tw.w, h + 50, 3);
      ctx.fill();
      if (i % 3 === 1) {
        ctx.fillStyle = 'rgba(255,255,255,0.52)';
        for (let wy = baseY - h + 14; wy < baseY - 22; wy += 14) {
          for (let wx = x + 8; wx < x + tw.w - 10; wx += 11) {
            ctx.fillRect(wx, wy, 5, 6);
          }
        }
      }
      x += tw.w - 6;
      i++;
    }
    ctx.restore();
  }

  function drawFrostedCard(ctx, x, y, w, h, radius, borderCol, alpha = 1) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.shadowColor = 'rgba(15, 23, 42, 0.11)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = borderCol || 'rgba(15, 23, 42, 0.10)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  // ---------- 5. OFFSCREEN LAYER: SCALE 1 FULL-BLEED 1440×600 PANORAMA ----------
  function buildMacroStaticLayer(dpr) {
    const off = document.createElement('canvas');
    off.width = Math.round(SW * dpr);
    off.height = Math.round(SH * dpr);
    const ctx = off.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Full-width sunlit glacial sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 310);
    sky.addColorStop(0, '#DCE9F7');
    sky.addColorStop(0.55, '#EEF4FA');
    sky.addColorStop(1, '#F6F7F5');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, SW, 320);

    // Continuous panoramic skyline silhouette spanning x = 0..1440
    drawSkylineBackdrop(ctx, SW, 272, 0.56);

    // 2. Full-bleed continuous park ground terrace (NO boxed island!)
    const groundGrad = ctx.createLinearGradient(0, 232, SW, SH);
    groundGrad.addColorStop(0, '#EAF0E8');
    groundGrad.addColorStop(0.38, '#EEF2EC');
    groundGrad.addColorStop(0.72, '#F2F2ED');
    groundGrad.addColorStop(1, '#F1EDE5');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, 232, SW, SH - 232);

    // Soft horizon lawn curves across entire 1440px width
    ctx.fillStyle = '#E1ECE0';
    ctx.beginPath(); ctx.ellipse(220, 286, 300, 68, -0.02, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#DDEADF';
    ctx.beginPath(); ctx.ellipse(760, 418, 220, 96, -0.04, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E1EDE0';
    ctx.beginPath(); ctx.ellipse(1010, 284, 160, 68, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#DCE9DE';
    ctx.beginPath(); ctx.ellipse(1235, 360, 170, 82, 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E2ECE2';
    ctx.beginPath(); ctx.ellipse(140, 540, 260, 74, 0.02, 0, Math.PI * 2); ctx.fill();

    // 3. Sunlit winding riverside canal sweeping from far left edge (x=0) into park lagoon (x=880)
    ctx.save();
    ctx.fillStyle = '#C9DCDE';
    ctx.beginPath();
    ctx.moveTo(0, 466);
    ctx.bezierCurveTo(180, 452, 340, 488, 520, 474);
    ctx.bezierCurveTo(680, 462, 760, 496, 940, 558);
    ctx.lineTo(940, 600);
    ctx.lineTo(0, 600);
    ctx.closePath();
    ctx.fill();
    const waterGrad = ctx.createLinearGradient(0, 468, 780, 580);
    waterGrad.addColorStop(0, '#99C7D6');
    waterGrad.addColorStop(0.55, '#B2DCE3');
    waterGrad.addColorStop(1, '#CFE8EC');
    ctx.fillStyle = waterGrad;
    ctx.beginPath();
    ctx.moveTo(0, 472);
    ctx.bezierCurveTo(180, 460, 340, 495, 520, 481);
    ctx.bezierCurveTo(680, 469, 756, 504, 926, 566);
    ctx.lineTo(926, 600);
    ctx.lineTo(0, 600);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(42, 504); ctx.quadraticCurveTo(128, 496, 208, 514);
    ctx.moveTo(268, 518); ctx.quadraticCurveTo(348, 510, 424, 528);
    ctx.moveTo(520, 512); ctx.quadraticCurveTo(604, 504, 684, 522);
    ctx.moveTo(724, 540); ctx.quadraticCurveTo(790, 536, 850, 556);
    ctx.stroke();
    ctx.restore();

    // 4. Full-bleed continuous pale-stone avenues & tramway spanning x = 0..1440
    const roadPaths = [
      [[0, 408], [320, 408], [620, 408], [895, 408], [1026, 422], [1160, 396], [1440, 386]], // continuous panoramic tram avenue!
      [[560, 232], [560, 346], [620, 408], [620, 600]],   // promenade bridge avenue
      [[904, 232], [904, 330], [928, 392], [928, 600]],   // west-mid focal avenue
      [[1144, 232], [1144, 342], [1168, 412], [1168, 600]], // east CBD avenue
      [[904, 314], [1026, 314], [1144, 314]],             // civic cross street
      [[140, 318], [560, 318], [760, 368]],               // west riverside promenade path
      [[810, 466], [940, 456], [1026, 422], [1192, 486], [1440, 496]], // southern market walk
    ];
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    roadPaths.forEach((pts, ri) => {
      const rw = ri === 0 ? 30 : (ri >= 5 ? 18 : 22);
      ctx.strokeStyle = '#DDD9CE';
      ctx.lineWidth = rw + 5;
      ctx.beginPath();
      pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.stroke();
      ctx.strokeStyle = '#F7F6F2';
      ctx.lineWidth = rw;
      ctx.stroke();
      ctx.strokeStyle = ri === 0 ? 'rgba(29, 78, 216, 0.20)' : 'rgba(148, 163, 184, 0.36)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([8, 9]);
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // Arched stone footbridge over left canal (promenade) & central bridge near Starlight Apts
    const drawBridge = (bx, by, bw, bh) => {
      ctx.fillStyle = '#E8E3D9';
      roundRectPath(ctx, bx, by, bw, bh, 7); ctx.fill();
      ctx.strokeStyle = '#B8B1A2'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.fillRect(bx + 5, by + 4, bw - 10, 4);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(bx + 4, by + bh - 6, bw - 8, 3);
    };
    drawBridge(396, 466, 60, 38);
    drawBridge(602, 468, 52, 36);

    // Zebra crosswalk accents
    ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(598 + i * 5.2, 396, 2.8, 20);
      ctx.fillRect(916 + i * 5.2, 396, 2.8, 20);
      ctx.fillRect(1148 + i * 5.2, 386, 2.8, 20);
    }

    // Central Circular Civic Square (x: 1026, y: 422)
    ctx.fillStyle = '#E4E0D5';
    ctx.beginPath(); ctx.ellipse(1026, 424, 90, 54, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F5F2EB';
    ctx.beginPath(); ctx.ellipse(1026, 421, 84, 49, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(1026, 421, 64, 37, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([4, 5]);
    ctx.beginPath(); ctx.ellipse(1026, 421, 46, 26, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);

    // ---------- LEFT BACKDROP NEIGHBORHOOD (x = 30..620 — breathing behind hero headline!) ----------
    drawMacroWestTerrace(ctx, 186, 366);
    drawMacroWestBookshop(ctx, 378, 350);
    drawMacroTramStop(ctx, 514, 390);

    // Leafy riverside promenade trees along left zone
    drawSunTree(ctx, 42, 384, 18, 'round');
    drawSunTree(ctx, 74, 428, 13, 'blossom');
    drawSunTree(ctx, 278, 376, 16, 'cypress');
    drawSunTree(ctx, 314, 392, 13, 'blossom');
    drawSunTree(ctx, 444, 364, 14, 'round');
    drawSunTree(ctx, 474, 372, 12, 'blossom');
    drawSunTree(ctx, 586, 332, 14, 'cypress');
    drawSunTree(ctx, 126, 540, 15, 'round');
    drawSunTree(ctx, 264, 548, 13, 'blossom');
    drawSunTree(ctx, 496, 546, 16, 'round');

    // Promenade benches & lampposts (left)
    ctx.fillStyle = '#A67B46';
    roundRectPath(ctx, 338, 434, 22, 5, 2); ctx.fill();
    roundRectPath(ctx, 476, 438, 22, 5, 2); ctx.fill();
    [[118, 394], [250, 394], [430, 394], [556, 394], [892, 392], [1162, 382], [1348, 372]].forEach(([lx, ly]) => {
      ctx.fillStyle = '#475569'; ctx.fillRect(lx, ly - 18, 2, 18);
      ctx.fillStyle = '#FEF3C7'; ctx.beginPath(); ctx.arc(lx + 1, ly - 19, 3.2, 0, Math.PI * 2); ctx.fill();
    });

    // ---------- CENTER-RIGHT FOCAL DISTRICTS (x = 640..1410 — crystal clear!) ----------
    drawSunTree(ctx, 916, 250, 13, 'round');
    drawSunTree(ctx, 1098, 248, 14, 'cypress');
    drawSunTree(ctx, 1138, 258, 12, 'blossom');
    drawSunTree(ctx, 680, 304, 15, 'round');

    drawMacroCivic(ctx, 1004, 268);
    drawMacroCBD(ctx, 1258, 302);
    drawMacroResidential(ctx, 786, 386);
    drawMacroMediaSpire(ctx, 1090, 368);

    // Plaza benches & blossom trees
    ctx.fillStyle = '#A67B46';
    roundRectPath(ctx, 952, 412, 18, 5, 2); ctx.fill();
    roundRectPath(ctx, 1076, 426, 18, 5, 2); ctx.fill();
    drawSunTree(ctx, 944, 392, 11, 'blossom');
    drawSunTree(ctx, 1110, 404, 12, 'round');

    drawMacroMarket(ctx, 1268, 460);

    // Foreground framing trees & bushes
    drawSunTree(ctx, 668, 434, 16, 'round');
    drawSunTree(ctx, 712, 462, 13, 'blossom');
    drawSunTree(ctx, 882, 444, 13, 'round');
    drawSunTree(ctx, 1190, 520, 12, 'round');
    drawSunTree(ctx, 1356, 432, 14, 'cypress');
    drawSunTree(ctx, 1384, 512, 16, 'round');
    drawSunTree(ctx, 982, 522, 12, 'cypress');
    drawSunTree(ctx, 1412, 344, 14, 'round');

    return off;
  }

  // Left-backdrop West Terrace pastel apartments (soft architectural warmth behind hero copy!)
  function drawMacroWestTerrace(ctx, cx, baseY) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
    roundRectPath(ctx, cx - 104, baseY - 2, 210, 26, 12); ctx.fill();

    // Tall pastel sage-cream residential block
    const drawBlock = (x, y, w, h, wall, shade, accent, rows, cols) => {
      ctx.fillStyle = wall;
      roundRectPath(ctx, x, y, w, h, 4); ctx.fill();
      ctx.fillStyle = shade;
      ctx.fillRect(x + w - 12, y, 12, h);
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.09)'; ctx.lineWidth = 0.8;
      roundRectPath(ctx, x, y, w, h, 4); ctx.stroke();
      ctx.fillStyle = accent;
      ctx.fillRect(x - 2, y - 4, w + 4, 6);
      // Rooftop greenery
      ctx.fillStyle = '#78A682';
      ctx.beginPath(); ctx.arc(x + 14, y - 6, 5.5, 0, Math.PI * 2); ctx.arc(x + 26, y - 7, 4.5, 0, Math.PI * 2); ctx.fill();
      const padX = 8, gapX = (w - 16 - padX * 2) / Math.max(1, cols);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.fillStyle = (r + c) % 3 === 0 ? '#FEF3C7' : '#C6DEEE';
          roundRectPath(ctx, x + padX + c * gapX, y + 14 + r * 22, Math.max(8, gapX - 5), 13, 1.5); ctx.fill();
        }
      }
      // Subtle lobby awning
      ctx.fillStyle = '#0F766E';
      ctx.fillRect(x + 8, y + h - 18, w - 26, 18);
      ctx.fillStyle = '#CCFBF1';
      ctx.fillRect(x + 11, y + h - 15, w - 32, 14);
    };

    drawBlock(cx - 98, baseY - 148, 66, 148, '#F6EFE3', '#E4DACA', '#C87A62', 5, 3);
    drawBlock(cx - 24, baseY - 182, 74, 182, '#ECF2EE', '#D8E3DC', '#5E7C6D', 6, 3);
    drawBlock(cx + 56, baseY - 122, 54, 122, '#EEF2F7', '#D9E2EC', '#3B6491', 4, 2);
  }

  function drawMacroWestBookshop(ctx, cx, baseY) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
    roundRectPath(ctx, cx - 44, baseY - 4, 92, 16, 8); ctx.fill();
    ctx.fillStyle = '#FAF5EC';
    roundRectPath(ctx, cx - 40, baseY - 64, 80, 64, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(15,23,42,0.10)'; ctx.lineWidth = 0.9; ctx.stroke();
    // Pitched slate-blue roof
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(cx - 46, baseY - 64); ctx.lineTo(cx, baseY - 88); ctx.lineTo(cx + 46, baseY - 64);
    ctx.closePath(); ctx.fill();
    // Striped terracotta awning
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#C87A62' : '#FFFFFF';
      ctx.fillRect(cx - 38 + i * 12.6, baseY - 38, 12.6, 8);
    }
    ctx.fillStyle = '#FEF3C7';
    roundRectPath(ctx, cx - 30, baseY - 28, 60, 22, 2); ctx.fill();
    ctx.fillStyle = '#BFDBFE';
    roundRectPath(ctx, cx - 22, baseY - 56, 18, 13, 2); ctx.fill();
    roundRectPath(ctx, cx + 4, baseY - 56, 18, 13, 2); ctx.fill();
  }

  function drawMacroTramStop(ctx, x, baseY) {
    ctx.fillStyle = 'rgba(15,23,42,0.08)';
    roundRectPath(ctx, x - 34, baseY + 2, 68, 10, 4); ctx.fill();
    ctx.fillStyle = 'rgba(219, 234, 254, 0.55)';
    ctx.fillRect(x - 28, baseY - 22, 56, 24);
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 1;
    ctx.strokeRect(x - 28, baseY - 22, 56, 24);
    ctx.fillStyle = '#1D4ED8';
    roundRectPath(ctx, x - 34, baseY - 28, 68, 6, 3); ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.fillRect(x - 26, baseY - 22, 2.5, 24);
    ctx.fillRect(x + 23.5, baseY - 22, 2.5, 24);
  }

  function drawMacroResidential(ctx, cx, baseY) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
    roundRectPath(ctx, cx - 72, baseY - 2, 162, 32, 14); ctx.fill();

    // Tower B
    const bx = cx - 68, by = baseY - 156, bw = 56, bh = 158;
    ctx.fillStyle = '#EDE6D8';
    roundRectPath(ctx, bx, by, bw, bh, 4); ctx.fill();
    ctx.fillStyle = '#DFD5C2'; ctx.fillRect(bx + bw - 14, by, 14, bh);
    ctx.strokeStyle = 'rgba(15,23,42,0.10)'; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.fillStyle = '#C6BFA9'; ctx.fillRect(bx - 2, by - 4, bw + 4, 6);
    ctx.fillStyle = '#6A9776';
    ctx.beginPath(); ctx.arc(bx + 14, by - 6, 6, 0, Math.PI * 2); ctx.arc(bx + 26, by - 7, 5, 0, Math.PI * 2); ctx.fill();
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = (r + c) % 3 === 0 ? '#FEF3C7' : '#C6DEEE';
        roundRectPath(ctx, bx + 7 + c * 14, by + 16 + r * 21, 9, 12, 1.5); ctx.fill();
      }
    }

    // Tower A (Hero focal star)
    const ax = cx - 18, ay = baseY - 224, aw = 94, ah = 224;
    const face = ctx.createLinearGradient(ax, ay, ax + aw, ay + ah);
    face.addColorStop(0, '#FFFDF8');
    face.addColorStop(0.65, '#F6EFE2');
    face.addColorStop(1, '#EBE1CE');
    ctx.fillStyle = face;
    roundRectPath(ctx, ax, ay, aw, ah, 5); ctx.fill();
    ctx.fillStyle = '#DCD1BC'; ctx.fillRect(ax + aw - 19, ay + 2, 19, ah - 4);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)'; ctx.lineWidth = 1;
    roundRectPath(ctx, ax, ay, aw, ah, 5); ctx.stroke();

    // Rooftop pergola & garden
    ctx.fillStyle = '#B8AFA0'; roundRectPath(ctx, ax - 3, ay - 6, aw + 6, 8, 2); ctx.fill();
    ctx.strokeStyle = '#7C5E49'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax + 12, ay - 6); ctx.lineTo(ax + 12, ay - 22);
    ctx.moveTo(ax + 50, ay - 6); ctx.lineTo(ax + 50, ay - 22);
    ctx.moveTo(ax + 8, ay - 22); ctx.lineTo(ax + 56, ay - 22);
    ctx.stroke();
    ctx.fillStyle = '#537E63';
    ctx.beginPath(); ctx.arc(ax + 66, ay - 10, 7, 0, Math.PI * 2); ctx.arc(ax + 78, ay - 11, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#78A682';
    ctx.beginPath(); ctx.arc(ax + 24, ay - 9, 6, 0, Math.PI * 2); ctx.arc(ax + 34, ay - 10, 5, 0, Math.PI * 2); ctx.fill();

    for (let fl = 0; fl < 6; fl++) {
      const fy = ay + 16 + fl * 29;
      ctx.fillStyle = 'rgba(15,23,42,0.06)'; ctx.fillRect(ax + 2, fy + 21, aw - 4, 2);
      for (let col = 0; col < 3; col++) {
        const wx = ax + 9 + col * 21;
        const isFocus3F = (fl === 3 && col === 0);
        ctx.fillStyle = isFocus3F ? '#FDE68A' : ((fl + col) % 2 === 0 ? '#FFF2C6' : '#BAD7EC');
        roundRectPath(ctx, wx, fy, 15, 16, 2); ctx.fill();
        ctx.strokeStyle = 'rgba(15,23,42,0.12)'; ctx.lineWidth = 0.7; ctx.stroke();
        if (col === 0 || col === 2) {
          ctx.fillStyle = '#F8FAFC'; ctx.fillRect(wx - 2, fy + 13, 19, 4);
          ctx.fillStyle = '#6A9776'; ctx.beginPath(); ctx.arc(wx + 2, fy + 12, 2.3, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.fillStyle = fl % 2 === 0 ? '#A6C4DB' : '#CBD5E1';
      ctx.fillRect(ax + aw - 14, fy + 2, 7.5, 13);
    }

    // Highlight frame on 3F-A dive target window
    ctx.strokeStyle = '#D97706'; ctx.lineWidth = 1.9;
    roundRectPath(ctx, ax + 6, ay + 16 + 3 * 29 - 2, 22, 21, 3); ctx.stroke();

    // Lobby & striped café awning
    ctx.fillStyle = '#0F766E'; roundRectPath(ctx, ax + 6, baseY - 28, aw - 26, 28, 3); ctx.fill();
    ctx.fillStyle = '#CCFBF1'; roundRectPath(ctx, ax + 10, baseY - 24, aw - 34, 22, 2); ctx.fill();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#C87A62' : '#FAF8F5';
      ctx.fillRect(ax + 5 + i * 11, baseY - 30, 11, 5);
    }
  }

  function drawMacroCivic(ctx, cx, baseY) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.10)';
    roundRectPath(ctx, cx - 66, baseY - 6, 140, 22, 10); ctx.fill();

    // Hospital wing
    ctx.fillStyle = '#F8FAFC'; roundRectPath(ctx, cx - 64, baseY - 72, 50, 72, 3); ctx.fill();
    ctx.fillStyle = '#0F766E'; ctx.fillRect(cx - 65, baseY - 76, 52, 6);
    ctx.fillStyle = '#ECFDF5'; roundRectPath(ctx, cx - 48, baseY - 64, 18, 18, 4); ctx.fill();
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(cx - 41, baseY - 61, 4, 12); ctx.fillRect(cx - 45, baseY - 57, 12, 4);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      ctx.fillStyle = '#BFDBFE'; ctx.fillRect(cx - 56 + c * 13, baseY - 38 + r * 14, 8, 9);
    }

    // Neoclassical Civic Hall
    ctx.fillStyle = '#FFFFFF'; roundRectPath(ctx, cx - 18, baseY - 86, 86, 86, 3); ctx.fill();
    ctx.fillStyle = '#E5ECEB'; ctx.fillRect(cx + 54, baseY - 86, 14, 86);
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.moveTo(cx - 24, baseY - 86); ctx.lineTo(cx + 25, baseY - 112); ctx.lineTo(cx + 74, baseY - 86); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath(); ctx.moveTo(cx - 16, baseY - 88); ctx.lineTo(cx + 25, baseY - 106); ctx.lineTo(cx + 66, baseY - 88); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#CBD5E1'; ctx.fillRect(cx - 8 + i * 15, baseY - 76, 6, 60);
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(cx - 8 + i * 15, baseY - 76, 3, 60);
    }
    ctx.fillStyle = '#CBD5E1'; ctx.fillRect(cx - 22, baseY - 14, 94, 7);
    ctx.fillStyle = '#E2E8F0'; ctx.fillRect(cx - 26, baseY - 7, 102, 7);
    ctx.fillStyle = '#0F766E'; ctx.fillRect(cx + 14, baseY - 38, 22, 24);
  }

  function drawMacroCBD(ctx, cx, baseY) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.13)';
    roundRectPath(ctx, cx - 56, baseY - 4, 134, 28, 12); ctx.fill();

    const tx = cx - 46, ty = baseY - 178, tw = 62, th = 178;
    const glass = ctx.createLinearGradient(tx, ty, tx + tw, ty + th);
    glass.addColorStop(0, '#DBEAFE');
    glass.addColorStop(0.5, '#93C5FD');
    glass.addColorStop(1, '#3B82F6');
    ctx.fillStyle = glass; roundRectPath(ctx, tx, ty, tw, th, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath(); ctx.moveTo(tx + 8, ty); ctx.lineTo(tx + 30, ty); ctx.lineTo(tx + 6, ty + 118); ctx.lineTo(tx, ty + 90); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1E3A8A'; ctx.globalAlpha = 0.25; ctx.fillRect(tx + tw - 15, ty, 15, th); ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 0.8;
    for (let r = 1; r < 10; r++) { ctx.beginPath(); ctx.moveTo(tx + 2, ty + r * 17); ctx.lineTo(tx + tw - 2, ty + r * 17); ctx.stroke(); }
    for (let c = 1; c < 4; c++) { ctx.beginPath(); ctx.moveTo(tx + c * 15, ty + 2); ctx.lineTo(tx + c * 15, ty + th - 2); ctx.stroke(); }
    ctx.fillStyle = '#1E3A8A'; ctx.fillRect(tx + 8, ty - 14, tw - 16, 14);
    ctx.fillStyle = '#334155'; ctx.fillRect(tx + tw / 2 - 1.5, ty - 42, 3, 28);

    // Adjacent angular tower
    const sx = cx + 10, sy = baseY - 126, sw = 48, sh = 126;
    const g2 = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
    g2.addColorStop(0, '#F1F5F9'); g2.addColorStop(1, '#BFDBFE');
    ctx.fillStyle = g2;
    ctx.beginPath(); ctx.moveTo(sx, sy + 14); ctx.lineTo(sx + sw, sy); ctx.lineTo(sx + sw, sy + sh); ctx.lineTo(sx, sy + sh); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(30,58,138,0.18)'; ctx.lineWidth = 0.9; ctx.stroke();
    for (let r = 0; r < 6; r++) {
      ctx.fillStyle = r % 2 === 0 ? '#1D4ED8' : '#60A5FA';
      ctx.globalAlpha = 0.35; ctx.fillRect(sx + 6, sy + 20 + r * 17, sw - 12, 7.5);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0F172A'; ctx.fillRect(tx + 14, baseY - 22, 34, 22);
    ctx.fillStyle = '#DBEAFE'; ctx.fillRect(tx + 17, baseY - 19, 28, 18);
  }

  function drawMacroMediaSpire(ctx, x, baseY) {
    ctx.fillStyle = 'rgba(15,23,42,0.10)';
    ctx.beginPath(); ctx.ellipse(x, baseY + 2, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath(); ctx.moveTo(x - 6, baseY); ctx.lineTo(x - 2, baseY - 64); ctx.lineTo(x + 2, baseY - 64); ctx.lineTo(x + 6, baseY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0F766E'; ctx.beginPath(); ctx.ellipse(x, baseY - 48, 10, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#CCFBF1'; ctx.beginPath(); ctx.ellipse(x, baseY - 50, 8, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#334155'; ctx.fillRect(x - 1, baseY - 78, 2, 15);
  }

  function drawMacroMarket(ctx, cx, baseY) {
    ctx.fillStyle = '#EAE2D2'; roundRectPath(ctx, cx - 80, baseY - 38, 160, 78, 16); ctx.fill();
    ctx.strokeStyle = 'rgba(180, 83, 9, 0.14)'; ctx.lineWidth = 1; ctx.stroke();
    const drawShop = (x, y, w, h, roofA, roofB, wall) => {
      ctx.fillStyle = 'rgba(15,23,42,0.10)'; ctx.fillRect(x + 3, y + h - 4, w + 4, 8);
      ctx.fillStyle = wall; roundRectPath(ctx, x, y, w, h, 3); ctx.fill();
      ctx.strokeStyle = 'rgba(15,23,42,0.10)'; ctx.lineWidth = 0.8; ctx.stroke();
      ctx.fillStyle = '#7C624A'; roundRectPath(ctx, x - 2, y - 5, w + 4, 8, 2); ctx.fill();
      ctx.fillStyle = '#FEF3C7'; roundRectPath(ctx, x + 7, y + 18, w - 14, h - 22, 2); ctx.fill();
      const cnt = 6, sw = (w + 6) / cnt;
      for (let i = 0; i < cnt; i++) {
        ctx.fillStyle = i % 2 === 0 ? roofA : roofB;
        ctx.fillRect(x - 3 + i * sw, y + 10, sw, 9);
      }
      ctx.fillStyle = 'rgba(15,23,42,0.12)'; ctx.fillRect(x - 3, y + 19, w + 6, 2);
    };
    drawShop(cx - 68, baseY - 48, 58, 44, '#C87A62', '#FAF8F5', '#F9F4EA');
    drawShop(cx + 8, baseY - 54, 62, 50, '#1D4ED8', '#F8FAFC', '#F2F6FA');
    [[cx - 34, baseY + 18, '#D97706'], [cx + 6, baseY + 22, '#0F766E'], [cx + 46, baseY + 16, '#C87A62']].forEach(([ux, uy, col]) => {
      ctx.fillStyle = 'rgba(15,23,42,0.10)';
      ctx.beginPath(); ctx.ellipse(ux + 2, uy + 5, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#78553A'; ctx.fillRect(ux - 1, uy - 10, 2, 14);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(ux, uy - 10, 12, 6, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(ux, uy - 10, 12, 2.5, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.arc(ux - 3, uy - 13, 3.5, 0, Math.PI * 2); ctx.fill();
    });
  }

  // ---------- 6. OFFSCREEN LAYER: SCALE 2 FULL-BLEED 1440×600 CUTAWAY ----------
  function buildMesoStaticLayer(dpr) {
    const off = document.createElement('canvas');
    off.width = Math.round(SW * dpr);
    off.height = Math.round(SH * dpr);
    const ctx = off.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Wide glacial sky + panoramic distant skyline
    const sky = ctx.createLinearGradient(0, 0, 0, SH);
    sky.addColorStop(0, '#E2ECF7');
    sky.addColorStop(0.58, '#F2F6FA');
    sky.addColorStop(1, '#EFF2ED');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, SW, SH);

    drawSkylineBackdrop(ctx, SW, 504, 0.56);

    // Continuous full-width lawn & sidewalk strip
    ctx.fillStyle = '#DCE8DC'; ctx.fillRect(0, 506, SW, 94);
    ctx.fillStyle = '#E8E4DA'; ctx.fillRect(0, 508, SW, 24);
    ctx.fillStyle = '#D5D0C4'; ctx.fillRect(0, 532, SW, 4);
    ctx.fillStyle = '#F2F1EC'; ctx.fillRect(0, 536, SW, 64);

    // ---------- LEFT PANORAMIC STREETSCAPE (Adjacent Tower B & Brick Pavilion) ----------
    // Adjacent sunlit Tower B facade (x = 84..304)
    const tbX = 84, tbY = 132, tbW = 220, tbH = 376;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.10)';
    roundRectPath(ctx, tbX + 8, tbY + 10, tbW, tbH, 6); ctx.fill();
    ctx.fillStyle = '#F0EAE0';
    roundRectPath(ctx, tbX, tbY, tbW, tbH, 5); ctx.fill();
    ctx.fillStyle = '#E2D8C7'; ctx.fillRect(tbX + tbW - 22, tbY, 22, tbH);
    ctx.strokeStyle = 'rgba(15,23,42,0.11)'; ctx.lineWidth = 1;
    roundRectPath(ctx, tbX, tbY, tbW, tbH, 5); ctx.stroke();
    // Tower B roofline & planters
    ctx.fillStyle = '#CBD5E1'; ctx.fillRect(tbX - 6, tbY - 8, tbW + 12, 8);
    drawSunTree(ctx, tbX + 42, tbY - 8, 12, 'round');
    drawSunTree(ctx, tbX + 168, tbY - 8, 10, 'blossom');
    // Balconies & warm lit windows
    for (let fl = 0; fl < 4; fl++) {
      const fy = tbY + 26 + fl * 82;
      ctx.fillStyle = 'rgba(15,23,42,0.06)'; ctx.fillRect(tbX + 4, fy + 64, tbW - 8, 2);
      for (let col = 0; col < 3; col++) {
        const wx = tbX + 18 + col * 58;
        ctx.fillStyle = (fl + col) % 2 === 0 ? '#FEF3C7' : '#C9E1F3';
        roundRectPath(ctx, wx, fy, 42, 42, 3); ctx.fill();
        ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(wx + 21, fy); ctx.lineTo(wx + 21, fy + 42); ctx.stroke();
        // Balcony rail
        ctx.fillStyle = '#E2E8F0'; ctx.fillRect(wx - 4, fy + 40, 50, 5);
        ctx.fillStyle = '#6A9776'; ctx.beginPath(); ctx.arc(wx + 4, fy + 38, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Tower B ground awning
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#0F766E' : '#FAF8F5';
      ctx.fillRect(tbX + 14 + i * 21, tbY + tbH - 48, 21, 9);
    }
    ctx.fillStyle = '#CCFBF1'; ctx.fillRect(tbX + 18, tbY + tbH - 39, 160, 39);

    // Neighboring brick/cream community bookshop pavilion (x = 378..572)
    const pvX = 378, pvY = 296, pvW = 194, pvH = 212;
    ctx.fillStyle = 'rgba(15,23,42,0.09)'; roundRectPath(ctx, pvX + 6, pvY + 8, pvW, pvH, 6); ctx.fill();
    ctx.fillStyle = '#FAF5EC'; roundRectPath(ctx, pvX, pvY, pvW, pvH, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(15,23,42,0.10)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#5E7C6D'; ctx.fillRect(pvX - 6, pvY - 12, pvW + 12, 12);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      ctx.fillStyle = r === 1 ? '#FEF3C7' : '#C9E1F3';
      roundRectPath(ctx, pvX + 18 + c * 56, pvY + 24 + r * 66, 40, 44, 3); ctx.fill();
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1; ctx.stroke();
    }
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#C87A62' : '#FAF8F5';
      ctx.fillRect(pvX + 12 + i * 24, pvY + pvH - 52, 24, 9);
    }
    ctx.fillStyle = '#FEF3C7'; ctx.fillRect(pvX + 18, pvY + pvH - 43, 158, 43);

    // Street trees & café umbrellas between buildings
    drawSunTree(ctx, 40, 506, 22, 'round');
    drawSunTree(ctx, 342, 506, 20, 'blossom');
    drawSunTree(ctx, 622, 506, 22, 'cypress');
    drawSunTree(ctx, 1368, 506, 24, 'cypress');
    drawSunTree(ctx, 1408, 506, 18, 'blossom');

    // ---------- RIGHT HALF: GRAND TOWER A 4-STORY CUTAWAY (x = 696..1316) ----------
    const { x, y, w, h, shaftX, shaftW } = BLD;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
    roundRectPath(ctx, x + 8, y + 10, w, h, 8); ctx.fill();

    // Rooftop Garden Terrace (above 4F, y = 62..112)
    ctx.fillStyle = '#CBD5E1'; ctx.fillRect(x - 10, y - 6, w + 20, 8);
    ctx.fillStyle = 'rgba(186, 230, 253, 0.45)'; ctx.fillRect(x - 6, y - 20, w + 12, 14);
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.35)'; ctx.lineWidth = 1; ctx.strokeRect(x - 6, y - 20, w + 12, 14);
    // Wooden pergola
    ctx.fillStyle = '#8A674D';
    ctx.fillRect(x + 32, y - 48, 5, 42); ctx.fillRect(x + 190, y - 48, 5, 42);
    ctx.fillRect(x + 22, y - 50, 180, 6);
    for (let px = x + 44; px < x + 186; px += 20) {
      ctx.fillStyle = '#A67E5D'; ctx.fillRect(px, y - 46, 8, 3);
    }
    drawSunTree(ctx, x + 266, y - 6, 14, 'round');
    drawSunTree(ctx, x + 306, y - 6, 11, 'blossom');
    // Solar panels right rooftop
    for (let s = 0; s < 3; s++) {
      const sx = x + 392 + s * 62;
      ctx.fillStyle = '#1E3A5F';
      ctx.beginPath(); ctx.moveTo(sx, y - 6); ctx.lineTo(sx + 12, y - 24); ctx.lineTo(sx + 56, y - 24); ctx.lineTo(sx + 44, y - 6); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#93C5FD'; ctx.lineWidth = 0.8; ctx.stroke();
    }

    // Thick architectural shell
    ctx.fillStyle = '#334155'; roundRectPath(ctx, x - 3, y - 1, w + 6, h + 4, 6); ctx.fill();
    ctx.fillStyle = '#F7F3EA'; roundRectPath(ctx, x, y, w, h, 4); ctx.fill();

    // Projecting outer balconies (4F, 3F, 2F)
    [112, 212, 312].forEach((fy) => {
      ctx.fillStyle = '#E2E8F0'; ctx.fillRect(x - 30, fy + 88, 30, 8);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.42)'; ctx.fillRect(x - 28, fy + 62, 26, 26);
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1; ctx.strokeRect(x - 28, fy + 62, 26, 26);
      ctx.fillStyle = '#6A9776'; ctx.beginPath(); ctx.arc(x - 15, fy + 80, 6, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#E2E8F0'; ctx.fillRect(x + w, fy + 88, 30, 8);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.42)'; ctx.fillRect(x + w + 2, fy + 62, 26, 26);
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1; ctx.strokeRect(x + w + 2, fy + 62, 26, 26);
      ctx.fillStyle = '#6A9776'; ctx.beginPath(); ctx.arc(x + w + 15, fy + 80, 6, 0, Math.PI * 2); ctx.fill();
    });

    // Central elevator shaft
    ctx.fillStyle = '#DCE6F0'; ctx.fillRect(shaftX, y + 4, shaftW, h - 8);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)'; ctx.lineWidth = 1; ctx.strokeRect(shaftX, y + 4, shaftW, h - 8);
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.25)';
    ctx.beginPath();
    ctx.moveTo(shaftX + 20, y + 4); ctx.lineTo(shaftX + 20, y + h - 4);
    ctx.moveTo(shaftX + 40, y + 4); ctx.lineTo(shaftX + 40, y + h - 4);
    ctx.stroke();

    // Room shell painter
    const paintRoomShell = (u, wallCol, floorCol, rugCol) => {
      ctx.fillStyle = wallCol; ctx.fillRect(u.x, u.y, u.w, u.h);
      ctx.fillStyle = 'rgba(255, 247, 214, 0.28)';
      ctx.beginPath(); ctx.moveTo(u.x + 14, u.y + 18); ctx.lineTo(u.x + 74, u.y + 18); ctx.lineTo(u.x + 124, u.y + u.h - 10); ctx.lineTo(u.x + 42, u.y + u.h - 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = floorCol; ctx.fillRect(u.x, u.y + u.h - 14, u.w, 14);
      ctx.fillStyle = 'rgba(15,23,42,0.08)'; ctx.fillRect(u.x, u.y + u.h - 15, u.w, 1.5);
      ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fillRect(u.x, u.y, u.w, 3);
      if (rugCol) { ctx.fillStyle = rugCol; ctx.fillRect(u.x + 42, u.y + u.h - 12, u.w - 84, 5); }
      const lx = u.x + u.w * 0.5;
      ctx.strokeStyle = '#64748B'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(lx, u.y); ctx.lineTo(lx, u.y + 13); ctx.stroke();
      const cone = ctx.createRadialGradient(lx, u.y + 18, 2, lx, u.y + 36, 56);
      cone.addColorStop(0, 'rgba(254, 243, 199, 0.55)'); cone.addColorStop(1, 'rgba(254, 243, 199, 0)');
      ctx.fillStyle = cone; ctx.fillRect(lx - 56, u.y + 10, 112, 54);
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.moveTo(lx - 7, u.y + 17); ctx.lineTo(lx - 3, u.y + 12); ctx.lineTo(lx + 3, u.y + 12); ctx.lineTo(lx + 7, u.y + 17); ctx.closePath(); ctx.fill();
      const winLeft = u.x < 960;
      const wx = winLeft ? u.x + 14 : u.x + u.w - 58;
      ctx.fillStyle = '#DCEFFE'; roundRectPath(ctx, wx, u.y + 20, 44, 34, 2); ctx.fill();
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(wx + 22, u.y + 20); ctx.lineTo(wx + 22, u.y + 54); ctx.stroke();
    };

    // 4F-A
    const u4a = MESO_UNITS[0];
    paintRoomShell(u4a, '#EFF4F8', '#C6B094', '#D7E2EC');
    ctx.fillStyle = '#7C624A'; ctx.fillRect(u4a.x + 84, u4a.y + 56, 86, 4); ctx.fillRect(u4a.x + 92, u4a.y + 60, 4, 18); ctx.fillRect(u4a.x + 158, u4a.y + 60, 4, 18);
    ctx.fillStyle = '#1E293B'; ctx.fillRect(u4a.x + 98, u4a.y + 39, 26, 14); ctx.fillRect(u4a.x + 130, u4a.y + 39, 26, 14);
    ctx.fillStyle = '#93C5FD'; ctx.fillRect(u4a.x + 100, u4a.y + 41, 22, 10); ctx.fillRect(u4a.x + 132, u4a.y + 41, 22, 10);
    ctx.fillStyle = '#8F7358'; ctx.fillRect(u4a.x + 204, u4a.y + 24, 44, 54);
    for (let r = 0; r < 3; r++) {
      ctx.fillStyle = '#EFE9DD'; ctx.fillRect(u4a.x + 208, u4a.y + 28 + r * 15, 36, 11);
      ctx.fillStyle = r % 2 === 0 ? '#3B82F6' : '#0F766E'; ctx.fillRect(u4a.x + 210, u4a.y + 30 + r * 15, 7, 9);
      ctx.fillStyle = '#D97706'; ctx.fillRect(u4a.x + 220, u4a.y + 31 + r * 15, 6, 8);
    }

    // 4F-B
    const u4b = MESO_UNITS[1];
    paintRoomShell(u4b, '#F4F7F4', '#D6C2A3', '#E8DDD2');
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 1.5; ctx.strokeRect(u4b.x + 22, u4b.y + 34, 44, 42);
    ctx.fillStyle = '#E8B8BC'; ctx.fillRect(u4b.x + 28, u4b.y + 38, 12, 22);
    ctx.fillStyle = '#93C5FD'; ctx.fillRect(u4b.x + 46, u4b.y + 38, 12, 20);
    ctx.fillStyle = '#E6D8C5'; ctx.fillRect(u4b.x + 108, u4b.y + 56, 72, 4); ctx.fillRect(u4b.x + 116, u4b.y + 60, 4, 18);
    ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(u4b.x + 92, u4b.y + 42, 7.5, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(u4b.x + 92, u4b.y + 49); ctx.lineTo(u4b.x + 92, u4b.y + 76); ctx.stroke();

    // 3F-A [Focus]
    const u3a = MESO_UNITS[2];
    paintRoomShell(u3a, '#FFF9EE', '#C8A57B', '#EAE1D2');
    ctx.fillStyle = '#5E7C6D'; roundRectPath(ctx, u3a.x + 74, u3a.y + 54, 60, 22, 4); ctx.fill();
    ctx.fillStyle = '#4E6B5D'; roundRectPath(ctx, u3a.x + 76, u3a.y + 46, 56, 12, 3); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(u3a.x + 90, u3a.y + 22, 30, 18);
    ctx.fillStyle = '#93C5FD'; ctx.fillRect(u3a.x + 93, u3a.y + 25, 24, 12);
    ctx.fillStyle = '#9F744A'; ctx.fillRect(u3a.x + 162, u3a.y + 58, 56, 4); ctx.fillRect(u3a.x + 188, u3a.y + 62, 4, 16);
    ctx.fillStyle = '#C87A62'; ctx.fillRect(u3a.x + 240, u3a.y + 62, 13, 14);
    ctx.fillStyle = '#537E63'; ctx.beginPath(); ctx.arc(u3a.x + 246, u3a.y + 52, 9.5, 0, Math.PI * 2); ctx.fill();

    // 3F-B
    const u3b = MESO_UNITS[3];
    paintRoomShell(u3b, '#F7F3EC', '#B69977', '#E2D8C8');
    ctx.fillStyle = '#6D4C35'; ctx.fillRect(u3b.x + 22, u3b.y + 22, 62, 56);
    for (let r = 0; r < 4; r++) {
      ctx.fillStyle = '#EFE9DD'; ctx.fillRect(u3b.x + 26, u3b.y + 26 + r * 12, 54, 9);
      ['#B45309', '#1E3A8A', '#0F766E', '#64748B', '#C87A62', '#334155'].forEach((bc, bi) => {
        ctx.fillStyle = bc; ctx.fillRect(u3b.x + 28 + bi * 8.4, u3b.y + 27 + r * 12, 5.8, 8);
      });
    }
    ctx.fillStyle = '#8A674D'; ctx.fillRect(u3b.x + 122, u3b.y + 60, 44, 4); ctx.fillRect(u3b.x + 142, u3b.y + 64, 4, 14);
    ctx.fillStyle = '#FAF8F5'; ctx.fillRect(u3b.x + 134, u3b.y + 55, 6, 5); ctx.fillRect(u3b.x + 148, u3b.y + 55, 6, 5);

    // 2F-A
    const u2a = MESO_UNITS[4];
    paintRoomShell(u2a, '#FAF2EA', '#C2A07B', null);
    ctx.fillStyle = '#7C5E49'; ctx.fillRect(u2a.x + 80, u2a.y + 52, 96, 26);
    ctx.fillStyle = '#D6C4A8'; ctx.fillRect(u2a.x + 76, u2a.y + 50, 104, 5);
    ctx.fillStyle = '#334155'; ctx.fillRect(u2a.x + 98, u2a.y + 38, 22, 12);
    ctx.fillStyle = '#1E293B'; ctx.fillRect(u2a.x + 136, u2a.y + 20, 44, 22);
    ctx.fillStyle = '#FDE68A'; ctx.fillRect(u2a.x + 142, u2a.y + 26, 30, 2); ctx.fillRect(u2a.x + 142, u2a.y + 32, 22, 2);
    ctx.fillStyle = '#A67B46'; ctx.fillRect(u2a.x + 208, u2a.y + 58, 32, 3); ctx.fillRect(u2a.x + 223, u2a.y + 61, 3, 17);

    // 2F-B
    const u2b = MESO_UNITS[5];
    paintRoomShell(u2b, '#F2F6F8', '#CFC0A8', '#DDE7EE');
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(u2b.x + 28, u2b.y + 22, 56, 28);
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1; ctx.strokeRect(u2b.x + 28, u2b.y + 22, 56, 28);
    ctx.fillStyle = '#BFDBFE'; ctx.fillRect(u2b.x + 36, u2b.y + 27, 20, 12);
    ctx.fillStyle = '#FDE68A'; ctx.fillRect(u2b.x + 62, u2b.y + 29, 14, 10);
    ctx.fillStyle = '#7C624A'; ctx.fillRect(u2b.x + 114, u2b.y + 54, 72, 4); ctx.fillRect(u2b.x + 122, u2b.y + 58, 4, 20); ctx.fillRect(u2b.x + 174, u2b.y + 58, 4, 20);

    // 1F Market & Glass Lobby
    const u1 = MESO_UNITS[6];
    ctx.fillStyle = '#F5F7F5'; ctx.fillRect(u1.x, u1.y, u1.w, u1.h);
    ctx.fillStyle = '#E6E2D8'; ctx.fillRect(u1.x, u1.y + u1.h - 14, u1.w, 14);
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#0F766E' : '#FAF8F5';
      ctx.fillRect(u1.x + 18 + i * 24, u1.y + 10, 24, 8);
    }
    ctx.fillStyle = '#E2ECE9'; ctx.fillRect(u1.x + 28, u1.y + 28, 108, 44);
    ['#E07A5F', '#6A994E', '#F2CC8F', '#60A5FA'].forEach((gc, gi) => {
      ctx.fillStyle = gc;
      ctx.fillRect(u1.x + 36 + gi * 23, u1.y + 34, 15, 8);
      ctx.fillRect(u1.x + 36 + gi * 23, u1.y + 47, 15, 8);
      ctx.fillRect(u1.x + 36 + gi * 23, u1.y + 60, 15, 8);
    });
    ctx.fillStyle = '#A67B46'; ctx.fillRect(u1.x + 162, u1.y + 50, 56, 24);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(u1.x + 178, u1.y + 40, 16, 10);
    ctx.fillStyle = '#DBEAFE'; ctx.fillRect(shaftX - 30, u1.y + 18, shaftW + 60, 56);
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 1.5; ctx.strokeRect(shaftX - 30, u1.y + 18, shaftW + 60, 56);
    ctx.beginPath(); ctx.moveTo(shaftX + shaftW / 2, u1.y + 18); ctx.lineTo(shaftX + shaftW / 2, u1.y + 74); ctx.stroke();
    [[shaftX - 46, u1.y + 68], [shaftX + shaftW + 46, u1.y + 68]].forEach(([px, py]) => {
      ctx.fillStyle = '#CBD5E1'; ctx.fillRect(px - 6, py - 8, 12, 12);
      ctx.fillStyle = '#537E63'; ctx.beginPath(); ctx.arc(px, py - 14, 9, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#E2E8F0'; roundRectPath(ctx, u1.x + 412, u1.y + 24, 118, 48, 3); ctx.fill();
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1; ctx.stroke();
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
      ctx.fillStyle = (r === 1 && c === 2) ? '#FEF3C7' : '#F8FAFC';
      ctx.fillRect(u1.x + 420 + c * 21, u1.y + 30 + r * 13, 17, 9);
    }
    ctx.fillStyle = '#8A674D'; ctx.fillRect(u1.x + 548, u1.y + 58, 42, 6); ctx.fillRect(u1.x + 554, u1.y + 64, 3, 10); ctx.fillRect(u1.x + 580, u1.y + 64, 3, 10);

    // Structural slabs
    BLD.floors.forEach(fl => {
      ctx.fillStyle = '#334155'; ctx.fillRect(x - 2, fl.y + fl.h - 2, w + 4, 4);
    });
    ctx.restore();
    return off;
  }

  // ---------- 7. OFFSCREEN LAYER: SCALE 3 FULL-BLEED 1440×600 INTERIOR ----------
  function buildMicroStaticLayer(dpr) {
    const off = document.createElement('canvas');
    off.width = Math.round(SW * dpr);
    off.height = Math.round(SH * dpr);
    const ctx = off.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Continuous panoramic apartment interior spanning all 1440×600
    const wall = ctx.createLinearGradient(0, 0, 0, 396);
    wall.addColorStop(0, '#FCF8F0');
    wall.addColorStop(1, '#F1E8D8');
    ctx.fillStyle = wall; ctx.fillRect(0, 0, SW, 404);

    // Subtle cornice band along top
    ctx.fillStyle = '#EAE0CE'; ctx.fillRect(0, 0, SW, 18);
    ctx.fillStyle = 'rgba(124, 98, 74, 0.14)'; ctx.fillRect(0, 18, SW, 2);

    // Continuous wainscot paneling across entire 1440px room
    ctx.fillStyle = '#EAE0CE'; ctx.fillRect(0, 316, SW, 88);
    ctx.fillStyle = 'rgba(124, 98, 74, 0.14)'; ctx.fillRect(0, 316, SW, 2); ctx.fillRect(0, 398, SW, 6);

    // Continuous honey-oak wood floorboards spanning x = 0..1440
    const floorY = 404;
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, SH);
    floorGrad.addColorStop(0, '#C9A276');
    floorGrad.addColorStop(1, '#B3885C');
    ctx.fillStyle = floorGrad; ctx.fillRect(0, floorY, SW, SH - floorY);
    ctx.strokeStyle = 'rgba(89, 60, 35, 0.16)'; ctx.lineWidth = 1;
    for (let py = floorY + 18; py < SH; py += 22) {
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(SW, py); ctx.stroke();
    }
    for (let px = 40; px < SW; px += 92) {
      ctx.beginPath(); ctx.moveTo(px, floorY); ctx.lineTo(px - 28, SH); ctx.stroke();
    }

    // Subtle architectural right-side glacial backdrop wash for System 1→2 timeline readability
    const tGrad = ctx.createLinearGradient(1046, 0, 1084, 0);
    tGrad.addColorStop(0, 'rgba(244, 247, 250, 0)');
    tGrad.addColorStop(1, 'rgba(244, 247, 250, 0.88)');
    ctx.fillStyle = tGrad; ctx.fillRect(1046, 0, 38, SH);
    ctx.fillStyle = 'rgba(244, 247, 250, 0.88)'; ctx.fillRect(1084, 0, SW - 1084, SH);

    // ---------- LEFT LIVING ROOM CORNER (x = 0..590 — softly framed behind hero copy!) ----------
    // Wide panoramic balcony window looking out onto the living city skyline!
    const bw = MICRO_BALCONY;
    ctx.save();
    roundRectPath(ctx, bw.x, bw.y, bw.w, bw.h, 8); ctx.clip();
    const bSky = ctx.createLinearGradient(bw.x, bw.y, bw.x, bw.y + bw.h);
    bSky.addColorStop(0, '#C8E0F6'); bSky.addColorStop(0.65, '#E8F2FA'); bSky.addColorStop(1, '#FDF8EC');
    ctx.fillStyle = bSky; ctx.fillRect(bw.x, bw.y, bw.w, bw.h);
    const bldgs = [
      { dx: 12, w: 36, h: 98, c: '#C7D6E6' }, { dx: 52, w: 42, h: 132, c: '#B8CBE0' },
      { dx: 100, w: 38, h: 104, c: '#CFDCEB' }, { dx: 146, w: 48, h: 148, c: '#AEC3DC' },
      { dx: 202, w: 36, h: 112, c: '#C3D3E5' }, { dx: 244, w: 40, h: 86, c: '#CFDCEB' },
    ];
    bldgs.forEach(b => {
      ctx.fillStyle = b.c; ctx.fillRect(bw.x + b.dx, bw.y + bw.h - b.h, b.w, b.h);
      ctx.fillStyle = 'rgba(255,255,255,0.48)';
      for (let wy = bw.y + bw.h - b.h + 12; wy < bw.y + bw.h - 14; wy += 14) {
        ctx.fillRect(bw.x + b.dx + 6, wy, 6, 6); ctx.fillRect(bw.x + b.dx + 18, wy, 6, 6);
      }
    });
    ctx.restore();
    ctx.strokeStyle = '#6D5442'; ctx.lineWidth = 4.5;
    roundRectPath(ctx, bw.x, bw.y, bw.w, bw.h, 8); ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(bw.x + bw.w * 0.5, bw.y); ctx.lineTo(bw.x + bw.w * 0.5, bw.y + bw.h);
    ctx.moveTo(bw.x, bw.y + bw.h * 0.62); ctx.lineTo(bw.x + bw.w, bw.y + bw.h * 0.62);
    ctx.stroke();
    ctx.fillStyle = '#EFE9DC'; roundRectPath(ctx, bw.x - 8, bw.y + bw.h, bw.w + 16, 9, 2); ctx.fill();

    // Soft sunlight shaft from balcony window onto oak floor
    const bBeam = ctx.createLinearGradient(bw.x + 80, bw.y + 40, 260, 560);
    bBeam.addColorStop(0, 'rgba(255, 248, 214, 0.30)'); bBeam.addColorStop(1, 'rgba(255, 248, 214, 0)');
    ctx.fillStyle = bBeam;
    ctx.beginPath(); ctx.moveTo(bw.x, bw.y + 18); ctx.lineTo(bw.x + bw.w, bw.y + bw.h); ctx.lineTo(480, SH); ctx.lineTo(140, SH); ctx.closePath(); ctx.fill();

    // Tall walnut bookshelf on far-left living room wall
    const lbx = 56, lby = 128, lbw = 138, lbh = 272;
    ctx.fillStyle = 'rgba(15,23,42,0.09)'; ctx.fillRect(lbx + 6, lby + 6, lbw, lbh);
    ctx.fillStyle = '#8F6A47'; roundRectPath(ctx, lbx, lby, lbw, lbh, 4); ctx.fill();
    const bookCols = ['#1E3A8A', '#0F766E', '#C87A62', '#64748B', '#D97706', '#537E63', '#334155', '#B45309'];
    for (let s = 0; s < 5; s++) {
      const sy = lby + 14 + s * 49;
      ctx.fillStyle = '#E8DFCF'; ctx.fillRect(lbx + 9, sy, lbw - 18, 38);
      let cursor = lbx + 14;
      for (let k = 0; k < 8; k++) {
        const kw = 10 + ((s * 3 + k) % 5), kh = 22 + ((s + k * 2) % 10);
        if (cursor + kw > lbx + lbw - 14) break;
        ctx.fillStyle = bookCols[(s * 5 + k) % bookCols.length];
        ctx.fillRect(cursor, sy + 38 - kh, kw, kh);
        cursor += kw + 3.5;
      }
    }
    // Potted trailing plant atop bookshelf
    ctx.fillStyle = '#C87A62'; ctx.fillRect(lbx + 32, lby - 16, 28, 17);
    ctx.fillStyle = '#537E63';
    [[lbx + 38, lby - 20, 10], [lbx + 52, lby - 22, 9], [lbx + 28, lby - 8, 7], [lbx + 62, lby - 12, 6]].forEach(([px, py, pr]) => {
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    });

    // Warm floor lamp beside armchair
    const flx = 228;
    ctx.fillStyle = 'rgba(254, 243, 199, 0.34)';
    ctx.beginPath(); ctx.moveTo(flx - 16, 224); ctx.lineTo(flx + 16, 224); ctx.lineTo(flx + 76, 460); ctx.lineTo(flx - 76, 460); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#475569'; ctx.fillRect(flx - 2, 224, 4, 198);
    ctx.beginPath(); ctx.ellipse(flx, 422, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFF5D6';
    ctx.beginPath(); ctx.moveTo(flx - 18, 224); ctx.lineTo(flx - 10, 196); ctx.lineTo(flx + 10, 196); ctx.lineTo(flx + 18, 224); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#C8A87A'; ctx.lineWidth = 1.4; ctx.stroke();

    // Cozy living room sage armchair + round rug
    ctx.fillStyle = '#E5DFD3';
    ctx.beginPath(); ctx.ellipse(320, 488, 128, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5E7C6D'; roundRectPath(ctx, 250, 386, 86, 62, 12); ctx.fill();
    ctx.fillStyle = '#4E6B5D'; roundRectPath(ctx, 244, 412, 98, 42, 10); ctx.fill();
    ctx.fillStyle = '#F5E7DB'; roundRectPath(ctx, 268, 404, 34, 22, 6); ctx.fill(); // throw pillow
    ctx.fillStyle = '#7C5A3D'; ctx.fillRect(256, 452, 7, 16); ctx.fillRect(322, 452, 7, 16);
    // Low coffee table + mug
    ctx.fillStyle = '#A67B46'; roundRectPath(ctx, 368, 434, 72, 14, 4); ctx.fill();
    ctx.fillStyle = '#7C5A3D'; ctx.fillRect(378, 448, 5, 20); ctx.fillRect(425, 448, 5, 20);
    ctx.fillStyle = '#FFFFFF'; roundRectPath(ctx, 396, 425, 10, 9, 2); ctx.fill();

    // Warm architectural vertical wooden pillar divider between living corner & Unit 3F-A dining bay
    ctx.fillStyle = '#D8CCB8'; ctx.fillRect(590, 0, 12, 404);
    ctx.fillStyle = 'rgba(15,23,42,0.08)'; ctx.fillRect(602, 0, 2, 404);

    // ---------- UNIT 3F-A DINING ROOM FOCAL ZONE (x = 604..1052) ----------
    const { x, y, w, h, winX, winY, winW, winH } = MICRO_ROOM;

    // Woven oatmeal-slate rug under dining zone
    ctx.fillStyle = '#E5DFD3';
    ctx.beginPath(); ctx.ellipse(824, 456, 152, 46, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(15, 118, 110, 0.22)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(824, 456, 138, 38, 0, 0, Math.PI * 2); ctx.stroke();

    // Large Apartment Window looking out onto sunlit distant skyline
    ctx.save();
    roundRectPath(ctx, winX, winY, winW, winH, 6); ctx.clip();
    const outSky = ctx.createLinearGradient(winX, winY, winX, winY + winH);
    outSky.addColorStop(0, '#CFE3F6'); outSky.addColorStop(0.65, '#E9F2FA'); outSky.addColorStop(1, '#FDF8EC');
    ctx.fillStyle = outSky; ctx.fillRect(winX, winY, winW, winH);
    [
      { dx: 8, dw: 24, dh: 64, c: '#C7D6E6' }, { dx: 36, dw: 30, dh: 88, c: '#BFD1E4' },
      { dx: 70, dw: 28, dh: 72, c: '#CFDCEB' }, { dx: 102, dw: 34, dh: 98, c: '#B8CBE0' },
      { dx: 138, dw: 24, dh: 56, c: '#CBD9E8' },
    ].forEach(b => {
      ctx.fillStyle = b.c; ctx.fillRect(winX + b.dx, winY + winH - b.dh, b.dw, b.dh);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let wy = winY + winH - b.dh + 10; wy < winY + winH - 12; wy += 12) {
        ctx.fillRect(winX + b.dx + 5, wy, 5, 5); ctx.fillRect(winX + b.dx + 14, wy, 5, 5);
      }
    });
    ctx.restore();
    ctx.strokeStyle = '#6D5442'; ctx.lineWidth = 4;
    roundRectPath(ctx, winX, winY, winW, winH, 6); ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(winX + winW / 2, winY); ctx.lineTo(winX + winW / 2, winY + winH);
    ctx.moveTo(winX, winY + winH * 0.56); ctx.lineTo(winX + winW, winY + winH * 0.56);
    ctx.stroke();
    ctx.fillStyle = '#EFE9DC'; roundRectPath(ctx, winX - 6, winY + winH, winW + 12, 8, 2); ctx.fill();

    // Sunlight shaft
    const sunBeam = ctx.createLinearGradient(winX + 40, winY + 20, 740, 480);
    sunBeam.addColorStop(0, 'rgba(255, 248, 214, 0.34)'); sunBeam.addColorStop(1, 'rgba(255, 248, 214, 0)');
    ctx.fillStyle = sunBeam;
    ctx.beginPath(); ctx.moveTo(winX, winY + 12); ctx.lineTo(winX + winW, winY + winH); ctx.lineTo(900, SH); ctx.lineTo(720, SH); ctx.closePath(); ctx.fill();

    // Cozy wall bookshelf & framed mountain print in Unit 3F-A
    const sx = 636, sy = 152, sw = 94, sh = 166;
    ctx.fillStyle = 'rgba(15,23,42,0.09)'; ctx.fillRect(sx + 5, sy + 5, sw, sh);
    ctx.fillStyle = '#8F6A47'; roundRectPath(ctx, sx, sy, sw, sh, 3); ctx.fill();
    for (let r = 0; r < 4; r++) {
      const ry = sy + 10 + r * 37;
      ctx.fillStyle = '#E8DFCF'; ctx.fillRect(sx + 7, ry, sw - 14, 29);
      let cur = sx + 11;
      for (let k = 0; k < 6; k++) {
        const kw = 8 + ((r * 3 + k) % 4), kh = 18 + ((r + k * 2) % 7);
        if (cur + kw > sx + sw - 12) break;
        ctx.fillStyle = bookCols[(r * 5 + k) % bookCols.length];
        ctx.fillRect(cur, ry + 29 - kh, kw, kh);
        cur += kw + 3;
      }
    }
    ctx.fillStyle = 'rgba(15,23,42,0.08)'; ctx.fillRect(758, 166, 68, 80);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(754, 162, 68, 80);
    ctx.strokeStyle = '#7C5E49'; ctx.lineWidth = 2.5; ctx.strokeRect(754, 162, 68, 80);
    ctx.fillStyle = '#E6EEF5'; ctx.fillRect(762, 170, 52, 64);
    ctx.fillStyle = '#F59E0B'; ctx.beginPath(); ctx.arc(796, 188, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6D8C9E';
    ctx.beginPath(); ctx.moveTo(762, 234); ctx.lineTo(780, 198); ctx.lineTo(798, 234); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4B6B7C';
    ctx.beginPath(); ctx.moveTo(780, 234); ctx.lineTo(800, 204); ctx.lineTo(814, 234); ctx.closePath(); ctx.fill();

    // Terracotta Fiddle-Leaf Fig pot
    ctx.fillStyle = 'rgba(15,23,42,0.12)'; ctx.beginPath(); ctx.ellipse(1008, 412, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#C87A62'; ctx.beginPath(); ctx.moveTo(994, 382); ctx.lineTo(1022, 382); ctx.lineTo(1017, 410); ctx.lineTo(999, 410); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#D98C73'; ctx.fillRect(992, 378, 32, 6);
    ctx.strokeStyle = '#6D5442'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(1008, 380); ctx.lineTo(1008, 326); ctx.stroke();

    // Pendant lamp fixture centered over dining table
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(824, 18); ctx.lineTo(824, 146); ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.moveTo(800, 166); ctx.lineTo(813, 146); ctx.lineTo(835, 146); ctx.lineTo(848, 166); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FEF3C7'; ctx.beginPath(); ctx.ellipse(824, 166, 22, 5.5, 0, 0, Math.PI * 2); ctx.fill();

    // Keep subtle crisp frame marker around Dining focal bay (y=92..498)
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)'; ctx.lineWidth = 1;
    roundRectPath(ctx, x, y, w, h, 8); ctx.stroke();

    return off;
  }

  // ---------- 8. MAIN MULTI-SCALE HERO CONTROLLER ----------
  const HERO = {
    canvas: null, ctx: null, stage: null,
    tipEl: null, barEl: null, btnEls: [], playBtn: null,
    macroLayer: null, mesoLayer: null, microLayer: null,
    w: 0, h: 0, dpr: 1, mobile: false,
    stageX: 0, stageY: 0, stageScale: 1,
    copyRect: null, // localized soft radial veil coords in screen px
    citizens: [], trams: [], ripples: [],
    hovered: null,
    mouse: { x: -9999, y: -9999, sx: -9999, sy: -9999, active: false },
    timelineT: 0,
    paused: false,
    manualTrans: null,
    consensusWaveStart: -99,
    microManualPulseStart: -99,
    rafId: null, inView: true, ready: false, lastNow: 0,
    resizeObs: null, interObs: null,
  };

  function buildTrams() {
    return [
      {
        // Full-width horizontal express tram sweeping across ALL 1440px (under copy & through focal plaza!)
        pts: [[-20, 408], [320, 408], [620, 408], [895, 408], [1026, 422], [1160, 396], [1460, 386]],
        u: 0.22, dir: 1, speed: 0.036, color: '#1D4ED8', body: '#FFFFFF',
      },
      {
        // Civic north-south shuttle
        pts: [[1144, 236], [1144, 342], [1168, 412], [1168, 590]],
        u: 0.56, dir: -1, speed: 0.064, color: '#0F766E', body: '#F8FAFC',
      },
      {
        // Market & promenade tram
        pts: [[812, 466], [940, 456], [1026, 422], [1192, 486], [1440, 496]],
        u: 0.42, dir: 1, speed: 0.048, color: '#C87A62', body: '#FFFDF8',
      },
    ];
  }

  function samplePolyline(pts, u) {
    let total = 0;
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      segs.push(len); total += len;
    }
    let d = clamp(u, 0, 1) * total;
    for (let i = 0; i < segs.length; i++) {
      if (d <= segs[i] || i === segs.length - 1) {
        const f = segs[i] > 0 ? d / segs[i] : 0;
        return {
          x: lerp(pts[i][0], pts[i + 1][0], f),
          y: lerp(pts[i][1], pts[i + 1][1], f),
          ang: Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]),
        };
      }
      d -= segs[i];
    }
    return { x: pts[0][0], y: pts[0][1], ang: 0 };
  }

  // 96 animated pixel citizens roaming the FULL 1440×600 panorama!
  function buildMacroCitizens() {
    const rng = makeRng(202624);
    const hubs = [
      // Left backdrop promenade & west terrace (28 citizens softly living behind/around copy!)
      { id: 'west_terrace', x: 186, y: 404, rx: 105, ry: 22 },
      { id: 'bookshop', x: 376, y: 386, rx: 68, ry: 20 },
      { id: 'tram_stop', x: 526, y: 416, rx: 68, ry: 22 },
      { id: 'canal_walk', x: 320, y: 446, rx: 160, ry: 16 },
      // Right focal 5 districts (68 citizens!)
      { id: 'residential', x: 786, y: 406, rx: 72, ry: 24 },
      { id: 'civic', x: 1004, y: 282, rx: 64, ry: 18 },
      { id: 'cbd', x: 1256, y: 324, rx: 58, ry: 22 },
      { id: 'plaza', x: 1026, y: 422, rx: 70, ry: 38 },
      { id: 'market', x: 1268, y: 468, rx: 64, ry: 28 },
      { id: 'bridge', x: 628, y: 486, rx: 32, ry: 14 },
    ];
    const list = [];
    for (let i = 0; i < 96; i++) {
      const p = CITIZEN_PALETTES[i % CITIZEN_PALETTES.length];
      const skin = SKINS[i % SKINS.length];
      const frames = bakeCitizenFrames(p, skin);
      // ~29% west backdrop, ~71% center-right focal districts
      const isWest = i < 28;
      const h0 = isWest ? hubs[i % 4] : hubs[4 + ((i - 28) % 6)];
      const ang = rng() * Math.PI * 2;
      const rad = 0.22 + rng() * 0.74;
      const x = clamp(h0.x + Math.cos(ang) * h0.rx * rad, 36, 1404);
      const y = clamp(h0.y + Math.sin(ang) * h0.ry * rad, 258, 534);
      const h1 = hubs[(i + 1 + Math.floor(rng() * (hubs.length - 1))) % hubs.length];
      list.push({
        id: i, frames,
        roleZh: p.roleZh, roleEn: p.roleEn, sys: p.sys,
        age: 20 + (i * 7) % 48,
        x, y,
        tx: clamp(h1.x + (rng() - 0.5) * h1.rx * 1.4, 36, 1404),
        ty: clamp(h1.y + (rng() - 0.5) * h1.ry * 1.4, 258, 534),
        curHub: h0.id, tgtHub: h1.id,
        speed: 18 + rng() * 20,
        facing: rng() < 0.5 ? 1 : -1,
        state: rng() < 0.38 ? 'chat' : 'walk',
        wait: 1.2 + rng() * 4.5,
        phase: rng() * 4,
        glow: 0,
        seed: rng(),
        hubs,
      });
    }
    return list;
  }

  function measureCopyRect(stage, W, H) {
    const fallback = {
      x: Math.round(W * (HERO.mobile ? 0.05 : 0.075)),
      y: Math.round(H * (HERO.mobile ? 0.06 : 0.16)),
      w: Math.round(Math.min(540, W * (HERO.mobile ? 0.90 : 0.39))),
      h: Math.round(H * (HERO.mobile ? 0.40 : 0.68)),
    };
    try {
      const copy = stage.querySelector('.hero-copy');
      if (!copy) return fallback;
      const sr = stage.getBoundingClientRect();
      const cr = copy.getBoundingClientRect();
      if (cr.width > 120 && cr.height > 80) {
        return {
          x: cr.left - sr.left,
          y: cr.top - sr.top,
          w: cr.width,
          h: cr.height,
        };
      }
    } catch (_) {}
    return fallback;
  }

  function computeLayout() {
    const stage = HERO.stage;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const W = Math.max(320, Math.floor(rect.width || window.innerWidth || 1440));
    const H = Math.max(460, Math.floor(rect.height || 580));
    const mobile = W < 900;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    HERO.w = W; HERO.h = H; HERO.dpr = dpr; HERO.mobile = mobile;
    HERO.canvas.width = Math.floor(W * dpr);
    HERO.canvas.height = Math.floor(H * dpr);
    HERO.ctx = HERO.canvas.getContext('2d');
    HERO.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Full-bleed edge-to-edge panoramic cover transform (ZERO dead white left gap!)
    if (mobile) {
      const sc = Math.max(H / SH, W / 800);
      HERO.stageScale = sc;
      // Anchor right-side focal landmarks on mobile viewports
      HERO.stageX = W * 0.5 - 1010 * sc;
      HERO.stageY = (H - SH * sc) * 0.5;
    } else {
      const scaleCover = Math.max(W / SW, H / SH);
      // Cap zoom softly on extreme ultrawides so rooftops/timeline never clip vertically;
      // canvas backdrop fills seamlessly past 0..SW anyway!
      const sc = Math.min(scaleCover, (H / SH) * 1.18);
      HERO.stageScale = sc;
      HERO.stageX = (W - SW * sc) * 0.5;
      HERO.stageY = (H - SH * sc) * 0.5;
    }

    HERO.copyRect = measureCopyRect(stage, W, H);
    HERO.macroLayer = buildMacroStaticLayer(dpr);
    HERO.mesoLayer = buildMesoStaticLayer(dpr);
    HERO.microLayer = buildMicroStaticLayer(dpr);
  }

  // ---------- 9. UI CONTROLS (BOTTOM-RIGHT SCALE BAR & TOOLTIP) ----------
  function ensureUI(stage) {
    let tip = document.getElementById('v23HeroTip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'v23HeroTip';
      tip.setAttribute('role', 'status');
      tip.setAttribute('aria-hidden', 'true');
      stage.appendChild(tip);
    }
    HERO.tipEl = tip;

    let bar = document.getElementById('v23ScaleBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'v23ScaleBar';
      bar.setAttribute('role', 'tablist');
      bar.innerHTML = [0, 1, 2].map(idx =>
        `<button type="button" class="v23-sc-btn" data-scale="${idx}" role="tab">` +
        `<span class="v23-sc-num">0${idx + 1}</span>` +
        `<span class="v23-sc-lbl"></span>` +
        `<span class="v23-sc-prog"><i></i></span>` +
        `</button>`
      ).join('') +
        `<span class="v23-sc-sep" aria-hidden="true"></span>` +
        `<button type="button" class="v23-sc-play" id="v23PlayToggle" aria-label="Pause or play"></button>`;
      stage.appendChild(bar);

      bar.querySelectorAll('.v23-sc-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          setScale(parseInt(btn.getAttribute('data-scale'), 10));
        });
      });
      const play = bar.querySelector('#v23PlayToggle');
      if (play) {
        play.addEventListener('click', (e) => {
          e.stopPropagation();
          HERO.paused = !HERO.paused;
          syncPlayIcon();
          if (!HERO.paused) startLoop();
          else drawFrame(performance.now(), 0.001);
        });
      }
    }
    HERO.barEl = bar;
    HERO.btnEls = Array.from(bar.querySelectorAll('.v23-sc-btn'));
    HERO.playBtn = bar.querySelector('#v23PlayToggle');
    updateControllerLabels();
    syncPlayIcon();
  }

  function syncPlayIcon() {
    if (!HERO.playBtn) return;
    HERO.playBtn.innerHTML = HERO.paused
      ? `<svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor"><path d="M2.5 1.8l7.5 4.2-7.5 4.2V1.8z"/></svg>`
      : `<svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor"><rect x="2.2" y="1.8" width="2.7" height="8.4" rx="0.8"/><rect x="7.1" y="1.8" width="2.7" height="8.4" rx="0.8"/></svg>`;
    HERO.playBtn.setAttribute('aria-label', HERO.paused ? (isZh() ? '播放动画' : 'Play') : (isZh() ? '暂停动画' : 'Pause'));
  }

  function updateControllerLabels() {
    const zh = isZh();
    const names = zh ? ['宏观城市', '楼宇剖面', '家庭思维'] : ['Macro City', 'Building', 'Household'];
    HERO.btnEls.forEach((btn, i) => {
      const lbl = btn.querySelector('.v23-sc-lbl');
      if (lbl) lbl.textContent = names[i];
    });
    const leg = document.querySelector('#introHeroSec .cluster-legend');
    if (leg) leg.style.display = 'none';
    const hint = document.getElementById('v15HeroHint');
    if (hint) hint.style.display = 'none';
  }

  function updateControllerProgress(activeScale, prog01) {
    HERO.btnEls.forEach((btn, i) => {
      const isAct = i === activeScale;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
      const fill = btn.querySelector('.v23-sc-prog > i');
      if (fill) fill.style.width = isAct ? `${(clamp(prog01, 0, 1) * 100).toFixed(1)}%` : '0%';
    });
  }

  // ---------- 10. TIMELINE STATE RESOLVER ----------
  function resolveSceneState(tMod) {
    if (HERO.manualTrans) {
      const mt = HERO.manualTrans;
      return { mode: 'manual', from: mt.fromScale, to: mt.toScale, u: clamp(mt.elapsed / mt.dur, 0, 1), kind: mt.kind };
    }
    if (tMod < PHASE_T12) return { mode: 'macro', scale: 0, localT: tMod, prog: tMod / D_MACRO };
    if (tMod < PHASE_MESO) return { mode: 't12', scale: 0, u: (tMod - PHASE_T12) / D_T12, prog: 1 };
    if (tMod < PHASE_T23) return { mode: 'meso', scale: 1, localT: tMod - PHASE_MESO, prog: (tMod - PHASE_MESO) / D_MESO };
    if (tMod < PHASE_MICRO) return { mode: 't23', scale: 1, u: (tMod - PHASE_T23) / D_T23, prog: 1 };
    if (tMod < PHASE_T31) return { mode: 'micro', scale: 2, localT: tMod - PHASE_MICRO, prog: (tMod - PHASE_MICRO) / D_MICRO };
    return { mode: 't31', scale: 2, u: (tMod - PHASE_T31) / D_T31, prog: 1 };
  }

  function currentLogicalScale() {
    const st = resolveSceneState(HERO.timelineT);
    return st.mode === 'manual' ? st.to : st.scale;
  }

  function setScale(targetIdx) {
    const idx = clamp(parseInt(targetIdx, 10) || 0, 0, 2);
    const cur = currentLogicalScale();
    if (idx === cur && !HERO.manualTrans) return;
    HERO.hovered = null;
    updateTooltip();

    if (REDUCED_MOTION) {
      HERO.manualTrans = null;
      HERO.timelineT = idx === 0 ? 0.8 : (idx === 1 ? PHASE_MESO + 3.2 : PHASE_MICRO + 5.2);
      if (idx === 0) HERO.consensusWaveStart = performance.now();
      drawFrame(performance.now(), 0.001);
      return;
    }

    const kind = (cur === 0 && idx === 1) ? 't12'
      : (cur === 1 && idx === 2) ? 't23'
        : (cur === 2 && idx === 0) ? 't31' : 'fade';
    const dur = kind === 'fade' ? 0.82 : (kind === 't31' ? D_T31 : 1.25);
    HERO.manualTrans = { fromScale: cur, toScale: idx, elapsed: 0, dur, kind };
    if (HERO.paused) { HERO.paused = false; syncPlayIcon(); }
    startLoop();
  }

  // ---------- 11. LIVE RENDERERS FOR ALL 3 FULL-BLEED SCALES ----------
  function renderMacro(ctx, tSec, localT, nowMs, alpha) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    const zh = isZh();

    if (HERO.macroLayer) ctx.drawImage(HERO.macroLayer, 0, 0, SW, SH);

    // Drifting sunlit clouds across entire 1440px sky
    drawCloud(ctx, ((tSec * 7 + 80) % 1560) - 60, 62, 0.90, 0.74);
    drawCloud(ctx, ((tSec * 5 + 420) % 1560) - 60, 96, 0.72, 0.60);
    drawCloud(ctx, ((tSec * 6.5 + 880) % 1560) - 60, 52, 0.82, 0.68);
    drawCloud(ctx, ((tSec * 5.4 + 1240) % 1560) - 60, 112, 0.60, 0.52);

    // Pulsing cobalt/amber dive-in beacon on 星河雅苑 Tower A 3F
    const pulse = (tSec * 0.9) % 1;
    const beaconX = 786, beaconY = 280;
    ctx.save();
    ctx.strokeStyle = `rgba(217, 119, 6, ${(0.72 * (1 - pulse)).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(beaconX, beaconY, 10 + pulse * 26, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath(); ctx.arc(beaconX, beaconY, 4.0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();

    // CBD crown signal dot
    const cbdP = (tSec * 1.1 + 0.4) % 1;
    ctx.save();
    ctx.strokeStyle = `rgba(29, 78, 216, ${(0.55 * (1 - cbdP)).toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(1243, 82, 4 + cbdP * 16, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#1D4ED8';
    ctx.beginPath(); ctx.arc(1243, 82, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Central Public Square fountain + concentric discourse ripples
    const sqX = 1026, sqY = 421;
    ctx.fillStyle = '#CBD5E1'; ctx.beginPath(); ctx.ellipse(sqX, sqY + 1, 24, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#93C5FD'; ctx.beginPath(); ctx.ellipse(sqX, sqY, 20, 11, 0, 0, Math.PI * 2); ctx.fill();
    for (let r = 0; r < 2; r++) {
      const rp = (tSec * 0.52 + r * 0.5) % 1;
      ctx.strokeStyle = `rgba(15, 118, 110, ${(0.34 * (1 - rp)).toFixed(3)})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(sqX, sqY, 22 + rp * 58, 12 + rp * 32, 0, 0, Math.PI * 2); ctx.stroke();
    }
    const jetH = 12 + Math.sin(tSec * 8) * 2.2;
    ctx.fillStyle = '#E2E8F0'; ctx.fillRect(sqX - 2, sqY - 10, 4, 11);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(sqX, sqY - jetH, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(sqX - 4, sqY - jetH * 0.65, 1.7, 0, Math.PI * 2); ctx.arc(sqX + 4, sqY - jetH * 0.62, 1.7, 0, Math.PI * 2); ctx.fill();

    // Gliding pastel city trams across the FULL width
    HERO.trams.forEach(tr => {
      const pos = samplePolyline(tr.pts, tr.u);
      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(pos.ang);
      ctx.fillStyle = 'rgba(15,23,42,0.14)'; roundRectPath(ctx, -14, -3, 28, 9.5, 4); ctx.fill();
      ctx.fillStyle = tr.body; roundRectPath(ctx, -14, -6, 28, 10, 4); ctx.fill();
      ctx.strokeStyle = tr.color; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = tr.color; ctx.fillRect(-10, -4, 20, 3);
      ctx.fillStyle = '#BFDBFE';
      ctx.fillRect(-9, 0, 4.5, 2.5); ctx.fillRect(-2, 0, 4.5, 2.5); ctx.fillRect(5, 0, 4.5, 2.5);
      ctx.restore();
    });

    // Silk-thin social arcs spanning left West Terrace straight into right focal 5 districts!
    const macroLinks = [
      { a: [212, 260], b: [766, 268], col: '29,78,216', off: -76, spd: 0.28, ph: 0.12 },
      { a: [380, 300], b: [770, 336], col: '15,118,110', off: -54, spd: 0.34, ph: 0.56 },
      { a: [516, 366], b: [1026, 408], col: '180,83,9', off: -68, spd: 0.24, ph: 0.80 },
      { a: [1242, 232], b: [1026, 406], col: '29,78,216', off: -66, spd: 0.44, ph: 0.0 },
      { a: [1004, 252], b: [1026, 406], col: '15,118,110', off: -32, spd: 0.36, ph: 0.25 },
      { a: [1026, 408], b: [792, 312], col: '180,83,9', off: -58, spd: 0.42, ph: 0.50 },
      { a: [1026, 412], b: [1252, 444], col: '15,118,110', off: -36, spd: 0.46, ph: 0.72 },
      { a: [1234, 206], b: [806, 238], col: '29,78,216', off: -86, spd: 0.28, ph: 0.38 },
      { a: [1004, 236], b: [1244, 224], col: '5,150,105', off: -42, spd: 0.34, ph: 0.85 },
    ];
    macroLinks.forEach(lk => {
      const mx = (lk.a[0] + lk.b[0]) * 0.5;
      const my = (lk.a[1] + lk.b[1]) * 0.5 + lk.off;
      const u = (tSec * lk.spd + lk.ph) % 1;
      const fade = Math.sin(u * Math.PI);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(lk.a[0], lk.a[1]);
      ctx.quadraticCurveTo(mx, my, lk.b[0], lk.b[1]);
      ctx.strokeStyle = `rgba(${lk.col}, ${(0.16 + 0.28 * fade).toFixed(3)})`;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
      const mu = 1 - u;
      const bx = mu * mu * lk.a[0] + 2 * mu * u * mx + u * u * lk.b[0];
      const by = mu * mu * lk.a[1] + 2 * mu * u * my + u * u * lk.b[1];
      ctx.fillStyle = `rgba(${lk.col}, ${(0.90 * fade).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(bx, by, 3.0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Fresh Emerald-Cobalt Consensus Wave after returning from Scale 3
    const cwAge = (nowMs - HERO.consensusWaveStart) / 1000;
    if (cwAge >= 0 && cwAge < 4.6) {
      const u = cwAge / 4.6;
      ctx.save();
      ctx.strokeStyle = `rgba(5, 150, 105, ${(0.56 * (1 - u)).toFixed(3)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(786, 306, easeOutCubic(u) * 680, 0, Math.PI * 2); ctx.stroke();
      if (u > 0.12) {
        const u2 = (u - 0.12) / 0.88;
        ctx.strokeStyle = `rgba(29, 78, 216, ${(0.40 * (1 - u2)).toFixed(3)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(786, 306, easeOutCubic(u2) * 520, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
      const pAlpha = u < 0.12 ? u / 0.12 : (u > 0.78 ? (1 - u) / 0.22 : 1);
      drawFrostedCard(ctx, 738, 526, 344, 26, 13, 'rgba(5, 150, 105, 0.35)', pAlpha);
      ctx.save();
      ctx.globalAlpha *= pAlpha;
      ctx.fillStyle = '#059669'; ctx.beginPath(); ctx.arc(752, 539, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.font = `600 11px ${FONT_SANS}`; ctx.fillStyle = '#0F172A'; ctx.textBaseline = 'middle';
      ctx.fillText(zh ? '共识回流：理性核查信号已扩散至全城 5 大圈层' : 'Consensus wave: verified signal reached all 5 districts', 762, 539.5);
      ctx.restore();
    }

    // Click ripples
    HERO.ripples.forEach(rp => {
      const u = clamp((nowMs - rp.start) / rp.dur, 0, 1);
      if (u >= 1) return;
      ctx.save();
      ctx.strokeStyle = `rgba(29, 78, 216, ${(0.45 * (1 - u)).toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(rp.x, rp.y, easeOutCubic(u) * 140, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    });

    // Y-sorted 96 animated pixel citizens across the full 1440px panorama
    const sorted = HERO.citizens.slice().sort((p, q) => p.y - q.y);
    ctx.imageSmoothingEnabled = false;
    const sc = 1.38;
    const dw = Math.round(SPRITE_W * sc), dh = Math.round(SPRITE_H * sc);
    for (let i = 0; i < sorted.length; i++) {
      const c = sorted[i];
      const cx = Math.round(c.x), cy = Math.round(c.y);
      const isHov = HERO.hovered && HERO.hovered.type === 'citizen' && HERO.hovered.data === c;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.beginPath(); ctx.ellipse(cx, cy, 5.2, 2.3, 0, 0, Math.PI * 2); ctx.fill();
      if (isHov || c.glow > 0.08) {
        ctx.strokeStyle = isHov ? '#1D4ED8' : `rgba(5,150,105,${clamp(c.glow, 0, 0.85).toFixed(2)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(cx, cy, 9, 4.2, 0, 0, Math.PI * 2); ctx.stroke();
      }
      const fIdx = c.state === 'walk' ? (Math.floor(c.phase) % 4) : 0;
      const bob = c.state === 'chat' ? Math.round(Math.sin(tSec * 2.5 + c.seed * 6) * 0.6) : 0;
      ctx.save();
      if (c.facing < 0) {
        ctx.translate(cx + dw / 2, cy - dh + bob); ctx.scale(-1, 1);
        ctx.drawImage(c.frames[fIdx], 0, 0, dw, dh);
      } else {
        ctx.drawImage(c.frames[fIdx], Math.round(cx - dw / 2), Math.round(cy - dh + bob), dw, dh);
      }
      ctx.restore();
    }
    ctx.imageSmoothingEnabled = true;

    // Landmark hover outline highlight
    if (HERO.hovered && HERO.hovered.type === 'landmark') {
      const lm = HERO.hovered.data;
      ctx.save();
      ctx.strokeStyle = 'rgba(29, 78, 216, 0.60)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([5, 4]);
      roundRectPath(ctx, lm.hx - 4, lm.hy - 4, lm.hw + 8, lm.hh + 8, 12);
      ctx.stroke();
      ctx.restore();
    }

    // Minimalist architectural district plaques
    ctx.font = `600 10px ${FONT_SANS}`;
    ctx.textBaseline = 'middle';
    const namesZh = { residential: '星河雅苑', civic: '医院与政务', cbd: 'CBD 职场', plaza: '议事广场', market: '烟火商圈' };
    const namesEn = { residential: 'Starlight Apts', civic: 'Civic & Clinic', cbd: 'CBD Tower', plaza: 'Public Square', market: 'Market Café' };
    LANDMARKS.forEach(lm => {
      const px = lm.plaqueX, py = lm.plaqueY;
      const label = zh ? namesZh[lm.id] : namesEn[lm.id];
      const tw = ctx.measureText(label).width;
      const pw = tw + 18, ph = 19;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)';
      ctx.lineWidth = 0.9;
      roundRectPath(ctx, px - pw / 2, py - ph / 2, pw, ph, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = lm.dot; ctx.beginPath(); ctx.arc(px - pw / 2 + 8, py, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0F172A'; ctx.fillText(label, px - pw / 2 + 14, py + 0.5);
    });

    // 3 Crisp Staggered Macro Thought Wisps
    MACRO_WISPS.forEach(wsp => {
      if (localT < wsp.start || localT > wsp.end) return;
      const wa = smoothstep(wsp.start, wsp.start + 0.45, localT) * (1 - smoothstep(wsp.end - 0.55, wsp.end, localT));
      if (wa <= 0.02) return;
      const wx = wsp.anchorX, wy = wsp.anchorY + Math.sin(tSec * 1.4 + wsp.start * 2) * 2.5;
      ctx.save(); ctx.globalAlpha *= wa * 0.5;
      ctx.strokeStyle = wsp.dot; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(wx + wsp.w * 0.5, wy + 34); ctx.lineTo(wsp.targetX, wsp.targetY); ctx.stroke();
      ctx.restore();
      drawFrostedCard(ctx, wx, wy, wsp.w, 40, 10, `${wsp.dot}44`, wa);
      ctx.save(); ctx.globalAlpha *= wa;
      ctx.fillStyle = wsp.dot; ctx.beginPath(); ctx.arc(wx + 12, wy + 13, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.font = `700 9.8px ${FONT_SANS}`; ctx.fillStyle = wsp.dot; ctx.textBaseline = 'middle';
      ctx.fillText(zh ? wsp.tagZh : wsp.tagEn, wx + 19, wy + 13.5);
      ctx.font = `560 10.6px ${FONT_SANS}`; ctx.fillStyle = '#0F172A';
      ctx.fillText(zh ? wsp.textZh : wsp.textEn, wx + 10, wy + 28.5);
      ctx.restore();
    });

    ctx.restore();
  }

  function drawCutawayPerson(ctx, x, y, coat, hair, skin, tSec, seed, speaking) {
    const bob = Math.sin(tSec * 2.3 + seed) * 0.9;
    const headBob = speaking ? Math.sin(tSec * 7 + seed) * 1.1 : 0;
    ctx.save();
    ctx.fillStyle = 'rgba(15,23,42,0.12)'; ctx.beginPath(); ctx.ellipse(x, y, 7, 2.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#334155'; ctx.fillRect(x - 4, y - 10, 3, 10); ctx.fillRect(x + 1, y - 10, 3, 10);
    ctx.fillStyle = coat; roundRectPath(ctx, x - 6, y - 24 + bob, 12, 16, 4); ctx.fill();
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(x, y - 30 + bob + headBob, 6.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(x, y - 32 + bob + headBob, 6.3, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0F172A'; ctx.fillRect(x - 2.6, y - 30 + bob + headBob, 1.4, 1.6); ctx.fillRect(x + 1.2, y - 30 + bob + headBob, 1.4, 1.6);
    if (speaking) {
      const p = (tSec * 2.2 + seed) % 1;
      ctx.strokeStyle = `rgba(29, 78, 216, ${(0.55 * (1 - p)).toFixed(2)})`;
      ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y - 30, 8 + p * 7, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function renderMeso(ctx, tSec, localT, nowMs, alpha, peelProgress) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    const zh = isZh();

    if (HERO.mesoLayer) ctx.drawImage(HERO.mesoLayer, 0, 0, SW, SH);

    drawCloud(ctx, ((tSec * 6 + 90) % 1560) - 60, 58, 0.80, 0.72);
    drawCloud(ctx, ((tSec * 4.8 + 640) % 1560) - 60, 82, 0.88, 0.65);
    drawCloud(ctx, ((tSec * 5.2 + 1140) % 1560) - 60, 52, 0.72, 0.60);

    // Cross-building social-tie cables bridging Left Tower B & Pavilion straight into Tower A!
    const bridgeLinks = [
      { a: [292, 238], b: [702, 256], col: '#1D4ED8', off: -42, ph: 0.10, zh: '物业通告', en: 'HOA Notice' },
      { a: [562, 344], b: [702, 356], col: '#0F766E', off: -28, ph: 0.45, zh: '街坊热议', en: 'Local Chat' },
      { a: [292, 336], b: [702, 162], col: '#B45309', off: -66, ph: 0.72, zh: '邻居互助', en: 'Neighbor Aid' },
    ];
    bridgeLinks.forEach(lk => {
      const mx = (lk.a[0] + lk.b[0]) * 0.5;
      const my = (lk.a[1] + lk.b[1]) * 0.5 + lk.off;
      const u = (tSec * 0.28 + lk.ph) % 1;
      const mu = 1 - u;
      ctx.save();
      ctx.strokeStyle = lk.col;
      ctx.globalAlpha *= 0.44;
      ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(lk.a[0], lk.a[1]); ctx.quadraticCurveTo(mx, my, lk.b[0], lk.b[1]); ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = alpha * 0.90;
      const bx = mu * mu * lk.a[0] + 2 * mu * u * mx + u * u * lk.b[0];
      const by = mu * mu * lk.a[1] + 2 * mu * u * my + u * u * lk.b[1];
      ctx.fillStyle = lk.col; ctx.beginPath(); ctx.arc(bx, by, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Sidewalk pedestrians strolling across the full 1440px streetscape
    drawCutawayPerson(ctx, 180 + Math.sin(tSec * 0.35) * 90, 526, '#3B6491', '#1E293B', '#F5D2B8', tSec, 0.3, false);
    drawCutawayPerson(ctx, 470 + Math.cos(tSec * 0.28) * 70, 528, '#C87A62', '#292524', '#EDC19E', tSec, 1.8, false);
    drawCutawayPerson(ctx, 810 + Math.sin(tSec * 0.32 + 1) * 85, 526, '#0F766E', '#1E293B', '#F2C9AC', tSec, 2.7, false);

    // Animated glass elevator car inside Tower A
    const elPhase = Math.sin(tSec * 0.52) * 0.5 + 0.5;
    const elY = lerp(BLD.y + 324, BLD.y + 24, easeInOutCubic(elPhase));
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.strokeStyle = '#1D4ED8'; ctx.lineWidth = 1.3;
    roundRectPath(ctx, BLD.shaftX + 9, elY, BLD.shaftW - 18, 42, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#DBEAFE'; ctx.fillRect(BLD.shaftX + 13, elY + 8, BLD.shaftW - 26, 22);
    ctx.fillStyle = '#FDE68A'; ctx.fillRect(BLD.shaftX + 17, elY + 3, BLD.shaftW - 34, 3);
    ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(BLD.shaftX + 30, elY + 19, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(BLD.shaftX + 26.5, elY + 23, 7, 9);
    ctx.restore();

    // Rooftop resident watering
    drawCutawayPerson(ctx, BLD.x + 228, BLD.y - 6, '#5E7C6D', '#292524', '#F5D2B8', tSec, 1.2, false);

    // Expressive residents inside all 7 Tower A units
    const unitPeople = [
      { id: '4F-A', ppl: [[792, 200, '#334155', '#0F172A', '#F5D2B8', 0.2], [860, 200, '#3B6491', '#27272A', '#EDC19E', 1.4]] },
      { id: '4F-B', ppl: [[1162, 200, '#E8B8BC', '#3B2F2F', '#F5D2B8', 2.1], [1232, 200, '#0F766E', '#1E293B', '#E0AE87', 0.8]] },
      { id: '3F-A', ppl: [[760, 300, '#8B6F5C', '#CBD5E1', '#F5D2B8', 0.5], [820, 300, '#1E3A5F', '#0F172A', '#F2C9AC', 1.7], [886, 300, '#C87A62', '#292524', '#F5D2B8', 2.8]] },
      { id: '3F-B', ppl: [[1156, 300, '#7C6F64', '#CBD5E1', '#EDC19E', 1.9], [1226, 300, '#64748B', '#E2E8F0', '#F5D2B8', 3.1]] },
      { id: '2F-A', ppl: [[828, 400, '#B45309', '#1E293B', '#F5D2B8', 0.9], [902, 400, '#334155', '#292524', '#E0AE87', 2.4]] },
      { id: '2F-B', ppl: [[1162, 400, '#1D4ED8', '#27272A', '#F5D2B8', 1.5], [1228, 400, '#5E7C6D', '#3F2D21', '#EDC19E', 2.9]] },
      { id: '1F', ppl: [[888, 496, '#0F766E', '#292524', '#F5D2B8', 0.4], [948, 496, '#C87A62', '#3B2F2F', '#EDC19E', 1.8], [1054, 496, '#1D4ED8', '#1C1917', '#E0AE87', 3.0], [1174, 496, '#475569', '#0F172A', '#F2C9AC', 2.2]] },
    ];
    unitPeople.forEach(group => {
      const unit = MESO_UNITS.find(u => u.id === group.id);
      const isActive = unit && localT >= unit.thoughtStart && localT <= (unit.thoughtStart + unit.thoughtDur);
      group.ppl.forEach((p, idx) => drawCutawayPerson(ctx, p[0], p[1], p[2], p[3], p[4], tSec, p[5], isActive && idx === 0));
    });

    // Unit badges & focus reticle
    MESO_UNITS.forEach(u => {
      const isFocus = !!u.focus;
      const isHov = HERO.hovered && HERO.hovered.type === 'unit' && HERO.hovered.data.id === u.id;
      if (isFocus) {
        const pulse = 0.55 + Math.sin(tSec * 3.2) * 0.25;
        ctx.save();
        ctx.strokeStyle = `rgba(217, 119, 6, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 2.4; roundRectPath(ctx, u.x + 1, u.y + 1, u.w - 2, u.h - 2, 3); ctx.stroke();
        ctx.strokeStyle = '#B45309'; ctx.lineWidth = 2.6;
        const m = 11;
        ctx.beginPath();
        ctx.moveTo(u.x + 5, u.y + 5 + m); ctx.lineTo(u.x + 5, u.y + 5); ctx.lineTo(u.x + 5 + m, u.y + 5);
        ctx.moveTo(u.x + u.w - 5 - m, u.y + 5); ctx.lineTo(u.x + u.w - 5, u.y + 5); ctx.lineTo(u.x + u.w - 5, u.y + 5 + m);
        ctx.moveTo(u.x + 5, u.y + u.h - 5 - m); ctx.lineTo(u.x + 5, u.y + u.h - 5); ctx.lineTo(u.x + 5 + m, u.y + u.h - 5);
        ctx.moveTo(u.x + u.w - 5 - m, u.y + u.h - 5); ctx.lineTo(u.x + u.w - 5, u.y + u.h - 5); ctx.lineTo(u.x + u.w - 5, u.y + u.h - 5 - m);
        ctx.stroke(); ctx.restore();
      }
      if (isHov) {
        ctx.save(); ctx.strokeStyle = '#1D4ED8'; ctx.lineWidth = 2.2;
        roundRectPath(ctx, u.x + 1, u.y + 1, u.w - 2, u.h - 2, 3); ctx.stroke(); ctx.restore();
      }
      const lbl = u.id === '1F' ? (zh ? '1F · 便利店与门厅' : '1F · Market & Lobby') : u.id + (isFocus ? (zh ? ' [聚焦户]' : ' [Focus]') : '');
      ctx.font = `700 9px ${FONT_MONO}`;
      const tw = ctx.measureText(lbl).width;
      ctx.fillStyle = isFocus ? 'rgba(254, 243, 199, 0.94)' : 'rgba(255, 255, 255, 0.90)';
      ctx.strokeStyle = isFocus ? 'rgba(180, 83, 9, 0.40)' : 'rgba(15, 23, 42, 0.10)';
      ctx.lineWidth = 0.8;
      roundRectPath(ctx, u.x + 7, u.y + 6, tw + 10, 15, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isFocus ? '#B45309' : '#334155'; ctx.textBaseline = 'middle';
      ctx.fillText(lbl, u.x + 12, u.y + 14);
    });

    // Cross-floor arcs inside Tower A
    MESO_TIES.forEach(tie => {
      const a = MESO_UNITS.find(u => u.id === tie.from);
      const b = MESO_UNITS.find(u => u.id === tie.to);
      if (!a || !b) return;
      const ax = a.x + a.w * 0.5, ay = a.y + a.h * 0.45;
      const bx = b.x + b.w * 0.5, by = b.y + b.h * 0.45;
      const mx = (ax + bx) * 0.5 + tie.arch, my = (ay + by) * 0.5 - 16;
      const u = (tSec * 0.36 + tie.phase) % 1;
      const fade = Math.sin(u * Math.PI);
      const baseA = ctx.globalAlpha;
      ctx.save();
      ctx.strokeStyle = tie.color; ctx.globalAlpha = baseA * (0.16 + 0.48 * fade);
      ctx.lineWidth = 1.6; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke();
      ctx.setLineDash([]);
      const mu = 1 - u;
      ctx.globalAlpha = baseA * (0.35 + 0.65 * fade);
      ctx.fillStyle = tie.color;
      ctx.beginPath(); ctx.arc(mu * mu * ax + 2 * mu * u * mx + u * u * bx, mu * mu * ay + 2 * mu * u * my + u * u * by, 3.2, 0, Math.PI * 2); ctx.fill();
      if (fade > 0.72) {
        const lbl = zh ? tie.labelZh : tie.labelEn;
        ctx.font = `600 9px ${FONT_SANS}`;
        const tw = ctx.measureText(lbl).width;
        ctx.fillStyle = 'rgba(255,255,255,0.92)'; roundRectPath(ctx, mx - tw / 2 - 5, my - 7, tw + 10, 14, 7); ctx.fill();
        ctx.fillStyle = tie.color; ctx.textBaseline = 'middle'; ctx.fillText(lbl, mx - tw / 2, my + 0.5);
      }
      ctx.restore();
    });

    // Building sheet caption positioned well LEFT of bottom-right #v23ScaleBar
    ctx.save();
    ctx.font = `700 10.5px ${FONT_SANS}`;
    const title = zh ? '星河雅苑 Tower A · 建筑剖面与跨楼层社会网络' : 'Starlight Tower A · Architectural Cutaway & Floor Ties';
    const tw0 = ctx.measureText(title).width;
    const capX = 702;
    drawFrostedCard(ctx, capX, 524, tw0 + 30, 24, 12, 'rgba(15,23,42,0.10)', 0.94);
    ctx.fillStyle = '#B45309'; ctx.beginPath(); ctx.arc(capX + 12, 536, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0F172A'; ctx.textBaseline = 'middle'; ctx.fillText(title, capX + 20, 536.5);
    ctx.restore();

    // Staggered Thought Bubbles (4F-A & 4F-B strictly BELOW rooftop pergola!)
    MESO_UNITS.forEach(u => {
      if (localT < u.thoughtStart || localT > u.thoughtStart + u.thoughtDur) return;
      const ba = smoothstep(u.thoughtStart, u.thoughtStart + 0.35, localT) * (1 - smoothstep(u.thoughtStart + u.thoughtDur - 0.45, u.thoughtStart + u.thoughtDur, localT));
      if (ba <= 0.02) return;
      const bw = u.focus ? 236 : 216, bh = 42;
      const bx = clamp(u.x + (u.id === '1F' ? 190 : (u.x < 960 ? 22 : u.w - bw - 14)), 680, SW - bw - 20);
      const by = (u.id === '4F-A' || u.id === '4F-B')
        ? u.y + 24 // cleanly below rooftop pergola!
        : (u.id === '1F' ? u.y - 46 : Math.max(BLD.y + 12, u.y - 36));
      drawFrostedCard(ctx, bx, by, bw, bh, 10, `${u.dot}55`, ba);
      ctx.save(); ctx.globalAlpha *= ba;
      ctx.fillStyle = u.dot; ctx.beginPath(); ctx.arc(bx + 11, by + 13, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.font = `700 9.5px ${FONT_SANS}`; ctx.fillStyle = u.dot; ctx.textBaseline = 'middle';
      ctx.fillText(`${zh ? u.roleZh : u.roleEn} · ${zh ? u.chipZh : u.chipEn}`, bx + 18, by + 13.5);
      ctx.font = `560 10.2px ${FONT_SANS}`; ctx.fillStyle = '#0F172A';
      ctx.fillText(zh ? u.quoteZh : u.quoteEn, bx + 10, by + 29);
      ctx.restore();
    });

    if (peelProgress !== undefined && peelProgress > 0 && peelProgress < 1) {
      const sy = BLD.y + peelProgress * BLD.h;
      ctx.save();
      ctx.strokeStyle = `rgba(29, 78, 216, ${(Math.sin(peelProgress * Math.PI) * 0.65).toFixed(3)})`;
      ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(BLD.x - 16, sy); ctx.lineTo(BLD.x + BLD.w + 16, sy); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawFamilyMember(ctx, m, tSec, activeStepIdx, isHovered) {
    const breath = Math.sin(tSec * 2.1 + m.x * 0.05) * 1.4;
    const nod = (activeStepIdx === 3 || (activeStepIdx === 1 && m.id !== 'siqi') || (activeStepIdx === 2 && m.id !== 'mother'))
      ? Math.sin(tSec * 5.2 + m.x) * 1.6 : 0;
    const blink = Math.sin(tSec * 0.9 + m.x * 0.07) > 0.96;
    const isSpeaking =
      (activeStepIdx === 0 && m.id === 'mingyuan') ||
      (activeStepIdx === 1 && (m.id === 'mother' || m.id === 'mingyuan')) ||
      (activeStepIdx === 2 && (m.id === 'mingyuan' || m.id === 'siqi')) ||
      (activeStepIdx === 3);

    const skin = m.id === 'mother' ? '#F3D2BA' : (m.id === 'siqi' ? '#F6D6C2' : '#EDC7AB');
    const sweater = m.id === 'mother' ? '#8C6B5E' : (m.id === 'siqi' ? '#C47760' : '#2C4D72');
    const collar = m.id === 'mother' ? '#FAF3E7' : (m.id === 'siqi' ? '#F5E7DB' : '#E8F0F8');
    const hair = m.id === 'mother' ? '#B6BCC6' : '#232833';

    ctx.save();
    if (isHovered || (activeStepIdx === 3 && !isHovered)) {
      ctx.strokeStyle = isHovered ? '#1D4ED8' : 'rgba(5, 150, 105, 0.45)';
      ctx.lineWidth = isHovered ? 2.2 : 1.6;
      ctx.beginPath(); ctx.ellipse(m.x, m.y + 42, 30, 10, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#7C5A3D'; roundRectPath(ctx, m.x - 21, m.y - 2, 42, 46, 6); ctx.fill();
    ctx.fillStyle = '#9A724E'; roundRectPath(ctx, m.x - 18, m.y + 2, 36, 38, 4); ctx.fill();
    ctx.fillStyle = sweater; roundRectPath(ctx, m.x - 20, m.y + 10 + breath * 0.5, 40, 36, 14); ctx.fill();
    ctx.fillStyle = collar;
    ctx.beginPath(); ctx.moveTo(m.x - 7, m.y + 10 + breath * 0.5); ctx.lineTo(m.x, m.y + 21 + breath * 0.5); ctx.lineTo(m.x + 7, m.y + 10 + breath * 0.5); ctx.closePath(); ctx.fill();

    const hy = m.y - 12 + breath * 0.4 + nod;
    ctx.fillStyle = skin; ctx.fillRect(m.x - 5, hy + 12, 10, 10);
    ctx.beginPath(); ctx.arc(m.x, hy, 18.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(226, 138, 122, 0.34)';
    ctx.beginPath(); ctx.ellipse(m.x - 10, hy + 4, 4, 2.2, 0, 0, Math.PI * 2); ctx.ellipse(m.x + 10, hy + 4, 4, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hair;
    if (m.id === 'mother') {
      ctx.beginPath(); ctx.arc(m.x, hy - 20, 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(m.x, hy - 4, 19, Math.PI * 0.96, Math.PI * 2.04); ctx.fill();
    } else if (m.id === 'siqi') {
      ctx.beginPath(); ctx.arc(m.x + 12, hy + 4, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(m.x, hy - 4, 19.5, Math.PI * 0.94, Math.PI * 2.06); ctx.fill();
      ctx.beginPath(); ctx.moveTo(m.x - 18, hy - 2); ctx.quadraticCurveTo(m.x - 6, hy - 14, m.x + 6, hy - 8); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(m.x, hy - 5, 19, Math.PI * 0.94, Math.PI * 2.06); ctx.fill();
      ctx.fillRect(m.x - 18, hy - 6, 6, 10); ctx.fillRect(m.x + 12, hy - 6, 6, 10);
    }
    if (blink) {
      ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(m.x - 9, hy + 1); ctx.lineTo(m.x - 4, hy + 1); ctx.moveTo(m.x + 4, hy + 1); ctx.lineTo(m.x + 9, hy + 1); ctx.stroke();
    } else {
      ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(m.x - 6.5, hy + 1, 2.0, 0, Math.PI * 2); ctx.arc(m.x + 6.5, hy + 1, 2.0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(m.x - 7.1, hy + 0.3, 0.7, 0, Math.PI * 2); ctx.arc(m.x + 5.9, hy + 0.3, 0.7, 0, Math.PI * 2); ctx.fill();
    }
    if (m.id === 'mingyuan' || m.id === 'mother') {
      ctx.strokeStyle = m.id === 'mother' ? '#7C624A' : '#1E293B'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(m.x - 6.5, hy + 1, 5.1, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(m.x + 6.5, hy + 1, 5.1, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(m.x - 1.4, hy + 1); ctx.lineTo(m.x + 1.4, hy + 1); ctx.stroke();
    }
    ctx.strokeStyle = '#8C5A4C'; ctx.lineWidth = 1.3; ctx.beginPath();
    if (activeStepIdx === 1 && m.id === 'mother') ctx.arc(m.x, hy + 9, 3, Math.PI * 1.15, Math.PI * 1.85);
    else ctx.arc(m.x, hy + 6, 4.2, Math.PI * 0.18, Math.PI * 0.82);
    ctx.stroke();

    if (isSpeaking) {
      const p = (tSec * 2.1 + m.x * 0.02) % 1;
      ctx.strokeStyle = activeStepIdx === 3 ? '#059669' : (activeStepIdx === 1 ? '#B45309' : '#1D4ED8');
      ctx.globalAlpha *= (0.75 * (1 - p)); ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(m.x, hy, 22 + p * 12, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function renderMicro(ctx, tSec, localT, nowMs, alpha) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    const zh = isZh();

    if (HERO.microLayer) ctx.drawImage(HERO.microLayer, 0, 0, SW, SH);

    const { winX, winY, winW, winH } = MICRO_ROOM;
    const bw = MICRO_BALCONY;

    let activeStep = 0;
    for (let i = 0; i < MICRO_STEPS.length; i++) if (localT >= MICRO_STEPS[i].start) activeStep = i;

    // Gentle clouds visible through BOTH wide left balcony window & right apartment window!
    ctx.save(); roundRectPath(ctx, bw.x + 2, bw.y + 2, bw.w - 4, bw.h - 4, 6); ctx.clip();
    drawCloud(ctx, bw.x + ((tSec * 8 + 40) % (bw.w + 80)) - 40, bw.y + 42, 0.72, 0.78);
    drawCloud(ctx, bw.x + ((tSec * 5 + 160) % (bw.w + 80)) - 40, bw.y + 68, 0.56, 0.62);
    ctx.restore();

    ctx.save(); roundRectPath(ctx, winX + 2, winY + 2, winW - 4, winH - 4, 5); ctx.clip();
    drawCloud(ctx, winX + ((tSec * 7 + 20) % (winW + 60)) - 30, winY + 28, 0.48, 0.75);
    ctx.restore();

    // Animated wall clock in Unit 3F-A
    const clkX = 788, clkY = 128;
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(clkX, clkY, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(clkX, clkY); ctx.lineTo(clkX + 5, clkY - 3); ctx.stroke();
    ctx.strokeStyle = '#1D4ED8'; ctx.lineWidth = 1.1;
    const secAng = tSec * 0.85 - Math.PI / 2;
    ctx.beginPath(); ctx.moveTo(clkX, clkY); ctx.lineTo(clkX + Math.cos(secAng) * 8.5, clkY + Math.sin(secAng) * 8.5); ctx.stroke();

    // Swaying sheer linen curtains on both windows
    const sway = Math.sin(tSec * 1.4) * 3.5;
    ctx.fillStyle = 'rgba(255, 253, 248, 0.70)';
    [[bw.x, bw.y, bw.w, bw.h, 28], [winX, winY, winW, winH, 22]].forEach(([wx, wy, ww, wh, cw]) => {
      ctx.beginPath(); ctx.moveTo(wx - 4, wy - 4); ctx.lineTo(wx + cw, wy - 4);
      ctx.quadraticCurveTo(wx + cw - 8 + sway, wy + wh * 0.55, wx + cw - 2 + sway * 1.3, wy + wh + 12);
      ctx.lineTo(wx - 4, wy + wh + 12); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(wx + ww + 4, wy - 4); ctx.lineTo(wx + ww - cw, wy - 4);
      ctx.quadraticCurveTo(wx + ww - cw + 8 + sway, wy + wh * 0.55, wx + ww - cw + 2 + sway * 1.3, wy + wh + 12);
      ctx.lineTo(wx + ww + 4, wy + wh + 12); ctx.closePath(); ctx.fill();
    });

    // Fiddle-leaf fig swaying leaves
    const leafSway = Math.sin(tSec * 1.7) * 2.2;
    [[-16, -24, 14, 9, -0.5], [14, -22, 13, 8, 0.55], [-10, -44, 13, 9, -0.3], [12, -46, 12, 8, 0.35], [0, -58, 12, 10, 0]].forEach(([dx, dy, rx, ry, rot]) => {
      ctx.save(); ctx.translate(1008 + dx + leafSway, 380 + dy); ctx.rotate(rot);
      ctx.fillStyle = dx < 0 ? '#537E63' : '#6A9776'; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Pendant warm light cone
    const coneA = 0.25 + Math.sin(tSec * 1.2) * 0.03;
    const cone = ctx.createRadialGradient(824, 170, 8, 824, 330, 195);
    cone.addColorStop(0, `rgba(254, 243, 199, ${coneA.toFixed(3)})`);
    cone.addColorStop(1, 'rgba(254, 243, 199, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath(); ctx.moveTo(800, 166); ctx.lineTo(848, 166); ctx.lineTo(1020, 490); ctx.lineTo(630, 490); ctx.closePath(); ctx.fill();

    // 3 Family members behind/around dining table
    drawFamilyMember(ctx, MICRO_MEMBERS[1], tSec, activeStep, HERO.hovered?.data?.id === 'mingyuan');
    drawFamilyMember(ctx, MICRO_MEMBERS[0], tSec, activeStep, HERO.hovered?.data?.id === 'mother');
    drawFamilyMember(ctx, MICRO_MEMBERS[2], tSec, activeStep, HERO.hovered?.data?.id === 'siqi');

    // Round Oak Dining Table
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)'; ctx.beginPath(); ctx.ellipse(824, 426, 98, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7C5A3D'; ctx.fillRect(752, 390, 8, 44); ctx.fillRect(888, 390, 8, 44); ctx.fillRect(820, 396, 8, 48);
    ctx.fillStyle = '#8F6A47'; ctx.beginPath(); ctx.ellipse(824, 390, 118, 36, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#B88D60'; ctx.beginPath(); ctx.ellipse(824, 384, 116, 33, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 248, 224, 0.25)'; ctx.beginPath(); ctx.ellipse(808, 377, 68, 16, -0.1, 0, Math.PI * 2); ctx.fill();

    // 3 Teacups with gentle rising steam
    [[762, 383], [882, 383], [842, 367]].forEach(([cx, cy], idx) => {
      ctx.fillStyle = '#FFFFFF'; roundRectPath(ctx, cx - 5, cy - 6, 10, 8, 2); ctx.fill();
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 0.7; ctx.stroke();
      const stP = (tSec * 0.7 + idx * 0.33) % 1;
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.72 * (1 - stP)).toFixed(2)})`; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.sin(stP * 6 + idx) * 2.5, cy - 9 - stP * 14);
      ctx.quadraticCurveTo(cx - Math.cos(stP * 5) * 3, cy - 15 - stP * 14, cx + 1, cy - 22 - stP * 14);
      ctx.stroke();
    });

    // Open household ledger & glowing smartphone
    ctx.fillStyle = '#FAF8F5'; roundRectPath(ctx, 800, 383, 40, 20, 2); ctx.fill();
    ctx.strokeStyle = activeStep === 2 ? '#0F766E' : '#94A3B8'; ctx.lineWidth = activeStep === 2 ? 1.5 : 0.8; ctx.stroke();
    ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(820, 383); ctx.lineTo(820, 403); ctx.stroke();
    ctx.fillStyle = activeStep === 2 ? '#0F766E' : '#64748B';
    ctx.fillRect(804, 388, 12, 2); ctx.fillRect(804, 394, 10, 2);
    ctx.fillRect(824, 388, 12, 2); ctx.fillRect(824, 394, 13, 2);

    ctx.fillStyle = '#0F172A'; roundRectPath(ctx, 784, 369, 17, 10.5, 2); ctx.fill();
    ctx.fillStyle = activeStep === 3 ? '#6EE7B7' : (activeStep === 0 ? '#93C5FD' : '#FEF3C7');
    ctx.fillRect(786, 371, 13, 6.5);

    // Step 01..03 micro speech chips
    if (activeStep === 0) {
      for (let i = 0; i < 2; i++) {
        const p = (tSec * 1.4 + i * 0.5) % 1;
        ctx.strokeStyle = `rgba(29, 78, 216, ${(0.62 * (1 - p)).toFixed(2)})`; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(792, 374, 8 + p * 36, 0, Math.PI * 2); ctx.stroke();
      }
      drawFrostedCard(ctx, 744, 224, 152, 24, 12, 'rgba(29,78,216,0.35)', 0.96);
      ctx.font = `600 9.8px ${FONT_SANS}`; ctx.fillStyle = '#1D4ED8'; ctx.textBaseline = 'middle';
      ctx.fillText(zh ? '业主群 · 物价波动推送' : 'Group Chat · Price Alert', 759, 236.5);
    } else if (activeStep === 1) {
      drawFrostedCard(ctx, 646, 238, 120, 26, 10, 'rgba(180,83,9,0.40)', 0.96);
      ctx.font = `600 9.6px ${FONT_SANS}`; ctx.fillStyle = '#B45309'; ctx.textBaseline = 'middle';
      ctx.fillText(zh ? '林母：先囤粮油？' : 'Mom: Stock up?', 658, 251.5);
      drawFrostedCard(ctx, 790, 222, 122, 26, 10, 'rgba(29,78,216,0.35)', 0.96);
      ctx.fillStyle = '#1D4ED8';
      ctx.fillText(zh ? '明远：先别信传言' : 'Lin: Verify first', 802, 235.5);
    } else if (activeStep === 2) {
      drawFrostedCard(ctx, 712, 212, 224, 28, 10, 'rgba(15,118,110,0.42)', 0.97);
      ctx.fillStyle = '#0F766E'; ctx.beginPath(); ctx.arc(725, 226, 3, 0, Math.PI * 2); ctx.fill();
      ctx.font = `650 9.8px ${FONT_SANS}`; ctx.fillStyle = '#0F172A'; ctx.textBaseline = 'middle';
      ctx.fillText(zh ? '月入 ¥24,500 · 应急 11 月 · 达成共识' : '¥24.5k/mo · 11-mo buffer · Consensus', 734, 226.5);
    }

    // Step 04 OR click: Dual Emerald Rational Feedback Arcs (right window + across left balcony sky!)
    const clickAge = (nowMs - HERO.microManualPulseStart) / 1000;
    const beamActive = (activeStep === 3) || (clickAge >= 0 && clickAge < 2.2);
    if (beamActive) {
      const bu = (activeStep === 3) ? clamp((localT - 6.9) / 1.9, 0, 1) : clamp(clickAge / 1.9, 0, 1);
      const drawArcBeam = (sx, sy, mx, my, ex, ey) => {
        ctx.save();
        ctx.strokeStyle = `rgba(5, 150, 105, ${(0.82 * Math.sin(clamp(bu, 0.05, 0.98) * Math.PI)).toFixed(3)})`;
        ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        ctx.beginPath();
        const steps = 30, maxS = Math.floor(steps * easeOutCubic(bu));
        for (let i = 0; i <= maxS; i++) {
          const f = i / steps, mf = 1 - f;
          const px = mf * mf * sx + 2 * mf * f * mx + f * f * ex;
          const py = mf * mf * sy + 2 * mf * f * my + f * f * ey;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        const hf = easeOutCubic(bu), mh = 1 - hf;
        const hx = mh * mh * sx + 2 * mh * hf * mx + hf * hf * ex;
        const hy = mh * mh * sy + 2 * mh * hf * my + hf * hf * ey;
        const hg = ctx.createRadialGradient(hx, hy, 1, hx, hy, 16);
        hg.addColorStop(0, 'rgba(16, 185, 129, 0.95)'); hg.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(hx, hy, 16, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(hx, hy, 3.2, 0, Math.PI * 2); ctx.fill();
        if (bu > 0.65) {
          const rp = (bu - 0.65) / 0.35;
          ctx.strokeStyle = `rgba(5, 150, 105, ${(0.72 * (1 - rp)).toFixed(2)})`; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(ex, ey, 6 + rp * 58, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
      };
      // Beam 1 → Right Unit 3F-A window skyline
      drawArcBeam(792, 372, 858, 224, winX + winW * 0.62, winY + winH * 0.42);
      // Beam 2 → Sweeps gracefully across entire panoramic room out the left balcony city window!
      drawArcBeam(792, 372, 620, 148, bw.x + bw.w * 0.52, bw.y + bw.h * 0.44);
    }

    // Family name pills
    ctx.font = `600 9.5px ${FONT_SANS}`; ctx.textBaseline = 'middle';
    MICRO_MEMBERS.forEach(m => {
      const nm = zh ? m.nameZh : m.nameEn;
      const tw = ctx.measureText(nm).width;
      const py = m.y + 114;
      ctx.fillStyle = 'rgba(255,255,255,0.90)'; ctx.strokeStyle = 'rgba(15,23,42,0.12)'; ctx.lineWidth = 0.8;
      roundRectPath(ctx, m.x - tw / 2 - 8, py - 9, tw + 16, 18, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = m.dot; ctx.beginPath(); ctx.arc(m.x - tw / 2 - 1, py, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0F172A'; ctx.fillText(nm, m.x - tw / 2 + 5, py + 0.5);
    });

    // Room caption pill cleanly positioned beneath dining bay (clear of #v23ScaleBar)
    const roomCap = zh ? '星河雅苑 3F-A · 家庭微观测验室 (悬停成员 / 点击发散共识光弧)' : 'Unit 3F-A · Household Micro Lab (Hover members · Click to ripple)';
    ctx.font = `600 10px ${FONT_SANS}`;
    const rcw = ctx.measureText(roomCap).width;
    drawFrostedCard(ctx, 604 + (448 - rcw - 22) * 0.5, 524, rcw + 22, 23, 11.5, 'rgba(15,23,42,0.10)', 0.94);
    ctx.fillStyle = '#0F172A'; ctx.textBaseline = 'middle';
    ctx.fillText(roomCap, 604 + (448 - rcw) * 0.5, 536);

    // RIGHT PANEL: 4-Stage Sequential SYSTEM 1 → 2 Cognitive Timeline (x = 1086..1406, y = 78..500)
    const panelX = 1088, panelW = 316;
    const spineX = panelX + 12, cardX = panelX + 30, cardW = panelW - 30;
    ctx.font = `700 10.5px ${FONT_MONO}`; ctx.fillStyle = '#475569'; ctx.textBaseline = 'middle';
    ctx.fillText(zh ? 'SYSTEM 1 → 2 · 时序思维流' : 'SYSTEM 1 → 2 · THOUGHT STREAM', panelX, 72);

    ctx.strokeStyle = 'rgba(15, 23, 42, 0.11)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(spineX, 112); ctx.lineTo(spineX, 466); ctx.stroke();
    const spineFill = clamp(localT / 7.3, 0, 1);
    const sg = ctx.createLinearGradient(0, 112, 0, 466);
    sg.addColorStop(0, '#1D4ED8'); sg.addColorStop(0.5, '#B45309'); sg.addColorStop(1, '#059669');
    ctx.strokeStyle = sg; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(spineX, 112); ctx.lineTo(spineX, 112 + (466 - 112) * spineFill); ctx.stroke();

    let curY = 92;
    const heights = [82, 82, 116, 92];
    const gap = 12;
    MICRO_STEPS.forEach((step, idx) => {
      const ch = heights[idx];
      const revealed = localT >= step.start - 0.15;
      const isAct = idx === activeStep;
      const revealA = revealed ? smoothstep(step.start - 0.15, step.start + 0.35, localT) : 0.32;
      const lift = isAct ? -2 : 0;

      ctx.save();
      ctx.fillStyle = revealed ? (isAct ? step.accent : '#FFFFFF') : '#F1F5F9';
      ctx.strokeStyle = revealed ? step.accent : 'rgba(15,23,42,0.18)';
      ctx.lineWidth = isAct ? 2.4 : 1.6;
      ctx.beginPath(); ctx.arc(spineX, curY + 24, isAct ? 7.5 : 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (isAct) {
        const np = (tSec * 1.6) % 1;
        ctx.strokeStyle = step.accent; ctx.globalAlpha *= (0.55 * (1 - np)); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(spineX, curY + 24, 8 + np * 9, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();

      drawFrostedCard(ctx, cardX, curY + lift, cardW, ch, 11,
        isAct ? `${step.accent}88` : 'rgba(15, 23, 42, 0.08)',
        isAct ? 0.99 : Math.max(0.45, revealA * 0.94)
      );
      ctx.save(); ctx.globalAlpha *= (isAct ? 1 : Math.max(0.48, revealA * 0.95));
      ctx.font = `700 10px ${FONT_MONO}`; ctx.fillStyle = step.accent; ctx.textBaseline = 'middle';
      ctx.fillText(step.num, cardX + 12, curY + lift + 18);
      ctx.font = `700 12px ${FONT_SANS}`; ctx.fillStyle = '#0F172A';
      ctx.fillText(zh ? step.titleZh : step.titleEn, cardX + 34, curY + lift + 18);

      const tag = zh ? step.tagZh : step.tagEn;
      ctx.font = `600 9px ${FONT_SANS}`;
      const tgW = ctx.measureText(tag).width;
      ctx.fillStyle = `${step.accent}16`; roundRectPath(ctx, cardX + cardW - tgW - 20, curY + lift + 10, tgW + 10, 15, 7.5); ctx.fill();
      ctx.fillStyle = step.accent; ctx.fillText(tag, cardX + cardW - tgW - 15, curY + lift + 17.5);

      ctx.font = `500 10.5px ${FONT_SANS}`; ctx.fillStyle = '#334155';
      const lines = wrapText(ctx, zh ? step.bodyZh : step.bodyEn, cardW - 24, !zh);
      lines.slice(0, idx === 2 ? 4 : 3).forEach((ln, li) => {
        ctx.fillText(ln, cardX + 12, curY + lift + 38 + li * 17);
      });
      ctx.restore();
      curY += ch + gap;
    });

    ctx.restore();
  }

  // ---------- 12. TRANSITION COMPOSITOR ----------
  function drawZoomTransition(ctx, kind, u, tSec, nowMs) {
    const e = easeInOutQuart(u);
    if (kind === 't12') {
      const sc1 = lerp(1, 2.35, e);
      const a1 = 1 - smoothstep(0.28, 0.84, u);
      if (a1 > 0.01) {
        ctx.save();
        ctx.translate(960, 300); ctx.scale(sc1, sc1); ctx.translate(-788, -278);
        renderMacro(ctx, tSec, D_MACRO, nowMs, a1);
        ctx.restore();
      }
      const sc2 = lerp(0.68, 1.0, e);
      const a2 = smoothstep(0.26, 0.88, u);
      if (a2 > 0.01) {
        ctx.save();
        ctx.translate(SW * 0.5, SH * 0.5); ctx.scale(sc2, sc2); ctx.translate(-SW * 0.5, -SH * 0.5);
        renderMeso(ctx, tSec, 0.15, nowMs, a2, smoothstep(0.28, 0.94, u));
        ctx.restore();
      }
      ctx.fillStyle = `rgba(247, 248, 250, ${(Math.sin(u * Math.PI) * 0.22).toFixed(3)})`;
      ctx.fillRect(0, 0, SW, SH);
    } else if (kind === 't23') {
      const sc1 = lerp(1, 2.15, e);
      const a1 = 1 - smoothstep(0.28, 0.82, u);
      if (a1 > 0.01) {
        ctx.save();
        ctx.translate(830, 300); ctx.scale(sc1, sc1); ctx.translate(-836, -261);
        renderMeso(ctx, tSec, D_MESO, nowMs, a1);
        ctx.restore();
      }
      const sc2 = lerp(0.76, 1.0, e);
      const a2 = smoothstep(0.28, 0.88, u);
      if (a2 > 0.01) {
        ctx.save();
        ctx.translate(SW * 0.5, SH * 0.5); ctx.scale(sc2, sc2); ctx.translate(-SW * 0.5, -SH * 0.5);
        renderMicro(ctx, tSec, 0.0, nowMs, a2);
        ctx.restore();
      }
      ctx.fillStyle = `rgba(255, 252, 245, ${(Math.sin(u * Math.PI) * 0.20).toFixed(3)})`;
      ctx.fillRect(0, 0, SW, SH);
    } else if (kind === 't31') {
      const aMicro = 1 - smoothstep(0.0, 0.42, u);
      if (aMicro > 0.01) {
        const sM = lerp(1.0, 0.66, easeInOutCubic(clamp(u / 0.48, 0, 1)));
        ctx.save();
        ctx.translate(SW * 0.5, SH * 0.5); ctx.scale(sM, sM); ctx.translate(-SW * 0.5, -SH * 0.5);
        renderMicro(ctx, tSec, D_MICRO, nowMs, aMicro);
        ctx.restore();
      }
      const aMeso = Math.sin(clamp((u - 0.14) / 0.60, 0, 1) * Math.PI) * 0.58;
      if (aMeso > 0.01) {
        const sB = lerp(1.36, 0.72, clamp((u - 0.14) / 0.60, 0, 1));
        ctx.save();
        ctx.translate(SW * 0.5, SH * 0.5); ctx.scale(sB, sB); ctx.translate(-SW * 0.5, -SH * 0.5);
        renderMeso(ctx, tSec, 3.0, nowMs, aMeso);
        ctx.restore();
      }
      const aMacro = smoothstep(0.45, 0.96, u);
      if (aMacro > 0.01) {
        const p = clamp((u - 0.42) / 0.58, 0, 1);
        const sC = lerp(1.52, 1.0, easeOutCubic(p));
        ctx.save();
        ctx.translate(SW * 0.5, SH * 0.5); ctx.scale(sC, sC); ctx.translate(-SW * 0.5, -SH * 0.5);
        renderMacro(ctx, tSec, 0.2, nowMs, aMacro);
        ctx.restore();
      }
      if (u > 0.64 && (nowMs - HERO.consensusWaveStart) > 4000) HERO.consensusWaveStart = nowMs;
    }
  }

  // ---------- 13. LOCALIZED AIRY RADIAL MIST BEHIND .hero-copy ----------
  function drawLocalizedCopyMist(ctx, W, H, scaleMode) {
    const cr = HERO.copyRect || measureCopyRect(HERO.stage, W, H);
    const cx = cr.x + cr.w * 0.46;
    const cy = cr.y + cr.h * 0.50;
    const rx = Math.max(240, cr.w * 0.78);
    const ry = Math.max(160, cr.h * 0.80);
    // Slightly softer mist on architectural & living-room backdrops so scenery peeks right through!
    const peakA = scaleMode === 'micro' ? 0.74 : (scaleMode === 'meso' ? 0.75 : 0.79);
    const midA = peakA * 0.68;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, rx * 0.16, 0, 0, rx);
    g.addColorStop(0.0, `rgba(247, 248, 250, ${peakA.toFixed(3)})`);
    g.addColorStop(0.56, `rgba(247, 248, 250, ${midA.toFixed(3)})`);
    g.addColorStop(0.84, `rgba(247, 248, 250, ${(peakA * 0.24).toFixed(3)})`);
    g.addColorStop(1.0, 'rgba(247, 248, 250, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ---------- 14. HIT TESTING & RICH ATTRIBUTE TOOLTIP ----------
  function toStageCoords(cx, cy) {
    return {
      x: (cx - HERO.stageX) / HERO.stageScale,
      y: (cy - HERO.stageY) / HERO.stageScale,
    };
  }

  function hitTestAtStage(px, py, modeOverride) {
    const mode = modeOverride || resolveSceneState(HERO.timelineT).mode;
    if (mode === 't12' || mode === 't23' || mode === 't31' || mode === 'manual') return null;

    if (mode === 'macro') {
      // Crisp tight citizen hit radius (12px) so citizens near landmarks never steal building hover!
      let bestC = null, bestD = 12;
      for (let i = HERO.citizens.length - 1; i >= 0; i--) {
        const c = HERO.citizens[i];
        const d = Math.hypot(c.x - px, (c.y - 10) - py);
        if (d < bestD) { bestD = d; bestC = c; }
      }
      if (bestC) return { type: 'citizen', data: bestC, sx: bestC.x, sy: bestC.y - 18 };
      for (let i = LANDMARKS.length - 1; i >= 0; i--) {
        const lm = LANDMARKS[i];
        if (px >= lm.hx && px <= lm.hx + lm.hw && py >= lm.hy && py <= lm.hy + lm.hh) {
          return { type: 'landmark', data: lm, sx: px, sy: py };
        }
      }
    } else if (mode === 'meso') {
      for (let i = 0; i < MESO_UNITS.length; i++) {
        const u = MESO_UNITS[i];
        if (px >= u.x && px <= u.x + u.w && py >= u.y && py <= u.y + u.h) {
          return { type: 'unit', data: u, sx: u.x + u.w * 0.5, sy: u.y + 18 };
        }
      }
    } else if (mode === 'micro') {
      for (let i = 0; i < MICRO_MEMBERS.length; i++) {
        const m = MICRO_MEMBERS[i];
        if (Math.hypot(px - m.x, py - m.y) < m.r) {
          return { type: 'member', data: m, sx: m.x, sy: m.y - 16 };
        }
      }
    }
    return null;
  }

  function updateHover() {
    if (!HERO.mouse.active) { HERO.hovered = null; updateTooltip(); return; }
    const p = toStageCoords(HERO.mouse.x, HERO.mouse.y);
    HERO.mouse.sx = p.x; HERO.mouse.sy = p.y;
    const hit = hitTestAtStage(p.x, p.y);
    HERO.hovered = hit;
    if (HERO.canvas) HERO.canvas.style.cursor = hit ? 'pointer' : 'default';
    updateTooltip();
  }

  function makeBarRow(label, val, col) {
    const pct = Math.round(clamp(val, 0, 1) * 100);
    return `<div class="v23-tip-brow"><span>${label}</span><span class="v23-tip-track"><i class="v23-tip-fill" style="width:${pct}%;background:${col};"></i></span><span class="v23-tip-val">${pct}%</span></div>`;
  }

  function updateTooltip() {
    const el = HERO.tipEl;
    if (!el) return;
    const h = HERO.hovered;
    if (!h || !HERO.mouse.active) {
      el.classList.remove('is-open');
      return;
    }
    const zh = isZh();
    let title = '', badge = '', tone = '', sub = '', bars = '', thought = '', cta = '';
    if (h.type === 'landmark') {
      const lm = h.data;
      title = zh ? lm.zh : lm.en; badge = zh ? lm.badgeZh : lm.badgeEn; tone = lm.tone;
      sub = zh ? `${lm.roleZh} · ${lm.scaleZh}` : `${lm.roleEn} · ${lm.scaleEn}`;
      bars = makeBarRow(zh ? '风险厌恶' : 'Risk Aversion', lm.risk, '#B45309') +
        makeBarRow(zh ? '机构信任' : 'Inst. Trust', lm.trust, '#0F766E') +
        makeBarRow(zh ? '慢思考 S2' : 'System 2', lm.s2, '#1D4ED8');
      thought = zh ? lm.thoughtZh : lm.thoughtEn;
      cta = zh ? lm.ctaZh : lm.ctaEn;
    } else if (h.type === 'citizen') {
      const c = h.data;
      const hubZh = { west_terrace: '西岸公寓', bookshop: '社区书屋', tram_stop: '电车站', canal_walk: '滨水步道', residential: '星河雅苑', civic: '医院政务', cbd: 'CBD 职场', plaza: '议事广场', market: '烟火商圈', bridge: '景观水桥' };
      const hubEn = { west_terrace: 'West Terrace', bookshop: 'Bookshop', tram_stop: 'Tram Stop', canal_walk: 'Canal Walk', residential: 'Starlight Apts', civic: 'Civic & Clinic', cbd: 'CBD Tower', plaza: 'Public Square', market: 'Market Café', bridge: 'Canal Bridge' };
      title = zh ? `${c.roleZh} · ${c.age}岁` : `${c.roleEn} · Age ${c.age}`;
      badge = c.sys; tone = c.sys === 'System 2' ? 'cobalt' : 'teal';
      sub = zh ? `全城漫步市民 · 当前位于${hubZh[c.curHub] || '城市主干道'}` : `Roaming citizen · Near ${hubEn[c.curHub] || 'Main Avenue'}`;
      bars = makeBarRow(zh ? '慢思考比例' : 'S2 Ratio', c.sys === 'System 2' ? 0.78 : 0.36, '#1D4ED8');
      thought = zh ? '点击任意地标下钻至楼宇剖面' : 'Click any landmark to dive inside Tower A';
    } else if (h.type === 'unit') {
      const u = h.data;
      title = `${u.id} · ${zh ? u.roleZh : u.roleEn}`;
      badge = zh ? u.badgeZh : u.badgeEn; tone = u.tone;
      sub = zh ? `${u.floorZh} · ${u.scaleZh}` : `${u.floorEn} · ${u.scaleEn}`;
      bars = makeBarRow(zh ? '风险厌恶' : 'Risk Aversion', u.risk, '#B45309') +
        makeBarRow(zh ? '机构信任' : 'Inst. Trust', u.trust, '#0F766E') +
        makeBarRow(zh ? '慢思考 S2' : 'System 2', u.s2, '#1D4ED8');
      thought = `“${zh ? u.quoteZh : u.quoteEn}”`;
      cta = zh ? '点击进入 3F-A 家庭微观测验室 →' : 'Click to enter Unit 3F-A micro view →';
    } else if (h.type === 'member') {
      const m = h.data;
      const st = resolveSceneState(HERO.timelineT);
      let sIdx = 0;
      const lt = st.mode === 'micro' ? st.localT : 4.5;
      for (let i = 0; i < MICRO_STEPS.length; i++) if (lt >= MICRO_STEPS[i].start) sIdx = i;
      title = zh ? m.nameZh : m.nameEn; badge = zh ? m.badgeZh : m.badgeEn; tone = m.tone;
      sub = zh ? `${m.roleZh} · ${m.unitZh}` : `${m.roleEn} · ${m.unitEn}`;
      bars = makeBarRow(zh ? '风险厌恶' : 'Risk Aversion', m.risk, '#B45309') +
        makeBarRow(zh ? '机构信任' : 'Inst. Trust', m.trust, '#0F766E') +
        makeBarRow(zh ? '慢思考 S2' : 'System 2', m.s2, '#1D4ED8');
      thought = zh ? m.statesZh[sIdx] : m.statesEn[sIdx];
      cta = zh ? '点击房间或窗外，释放翡翠绿共识光弧' : 'Click anywhere to emit rational ripple out window';
    }

    el.innerHTML =
      `<div class="v23-tip-hd"><div class="v23-tip-title">${title}</div><span class="v23-tip-badge is-${tone}">${badge}</span></div>` +
      `<div class="v23-tip-sub">${sub}</div>` +
      `<div class="v23-tip-bars">${bars}</div>` +
      `<div class="v23-tip-thought">${thought}</div>` +
      (cta ? `<div class="v23-tip-cta">${cta}</div>` : '');

    const tipW = 262, tipH = cta ? 174 : 148;
    let lx = HERO.mouse.x + 18;
    let ly = HERO.mouse.y - tipH - 12;
    if (lx + tipW > HERO.w - 14) lx = HERO.mouse.x - tipW - 18;
    if (ly < 14) ly = Math.min(HERO.h - tipH - 58, HERO.mouse.y + 18);
    el.style.transform = `translate3d(${Math.round(lx)}px, ${Math.round(ly)}px, 0)`;
    el.classList.add('is-open');
  }

  // ---------- 15. MAIN FRAME LOOP ----------
  function stepSim(dt) {
    HERO.trams.forEach(tr => {
      tr.u += tr.speed * tr.dir * dt;
      if (tr.u >= 0.99) { tr.u = 0.99; tr.dir = -1; }
      if (tr.u <= 0.01) { tr.u = 0.01; tr.dir = 1; }
    });
    for (let i = 0; i < HERO.citizens.length; i++) {
      const c = HERO.citizens[i];
      if (c.glow > 0) c.glow = Math.max(0, c.glow - dt * 0.65);
      if (c.state === 'chat') {
        c.wait -= dt;
        if (c.wait <= 0) {
          const h = c.hubs[Math.floor(Math.random() * c.hubs.length)];
          c.tgtHub = h.id;
          c.tx = clamp(h.x + (Math.random() - 0.5) * h.rx * 1.45, 36, 1404);
          c.ty = clamp(h.y + (Math.random() - 0.5) * h.ry * 1.45, 258, 534);
          c.state = 'walk';
        }
      } else {
        const dx = c.tx - c.x, dy = c.ty - c.y;
        const d = Math.hypot(dx, dy);
        if (d < 4) {
          c.curHub = c.tgtHub; c.state = 'chat'; c.wait = 1.8 + Math.random() * 4.2;
        } else {
          const step = Math.min(d, c.speed * dt);
          c.x += (dx / d) * step; c.y += (dy / d) * step;
          if (Math.abs(dx) > 0.15) c.facing = dx >= 0 ? 1 : -1;
          c.phase = (c.phase + dt * c.speed * 0.24) % 4;
        }
      }
    }
    HERO.ripples = HERO.ripples.filter(rp => (performance.now() - rp.start) < rp.dur);
  }

  function drawFullBleedEdgeFill(ctx, W, H, scaleMode) {
    // Exact transformed horizon/floor alignment so ultrawide monitors (1920px–3440px)
    // have ZERO horizontal seam at the 1440×600 stage boundaries.
    const ty = (y) => HERO.stageY + y * HERO.stageScale;
    const leftEdge = Math.max(0, HERO.stageX + 2);
    const rightEdge = Math.min(W, HERO.stageX + SW * HERO.stageScale - 2);

    if (scaleMode === 'micro') {
      const yCornice = ty(18), yWain = ty(316), yFloor = ty(404);
      const wG = ctx.createLinearGradient(0, 0, 0, Math.max(10, yFloor));
      wG.addColorStop(0, '#FCF8F0'); wG.addColorStop(1, '#F1E8D8');
      ctx.fillStyle = wG; ctx.fillRect(0, 0, W, Math.max(0, yFloor));
      ctx.fillStyle = '#EAE0CE';
      if (yCornice > 0) ctx.fillRect(0, 0, W, yCornice);
      ctx.fillRect(0, yWain, W, Math.max(0, yFloor - yWain));
      const fG = ctx.createLinearGradient(0, yFloor, 0, H);
      fG.addColorStop(0, '#C9A276'); fG.addColorStop(1, '#B3885C');
      ctx.fillStyle = fG; ctx.fillRect(0, yFloor, W, Math.max(0, H - yFloor));
      // Right-side glacial timeline wash extending cleanly to screen right edge
      if (rightEdge < W) {
        ctx.fillStyle = 'rgba(244, 247, 250, 0.88)';
        ctx.fillRect(rightEdge, 0, W - rightEdge, H);
      }
    } else if (scaleMode === 'meso') {
      const yLawn = ty(506), yWalk = ty(508), yCurb = ty(532), yRoad = ty(536);
      const sG = ctx.createLinearGradient(0, 0, 0, H);
      sG.addColorStop(0, '#E2ECF7'); sG.addColorStop(0.58, '#F2F6FA'); sG.addColorStop(1, '#EFF2ED');
      ctx.fillStyle = sG; ctx.fillRect(0, 0, W, Math.max(0, yLawn + 2));
      ctx.fillStyle = '#DCE8DC'; ctx.fillRect(0, yLawn, W, Math.max(0, H - yLawn));
      ctx.fillStyle = '#E8E4DA'; ctx.fillRect(0, yWalk, W, Math.max(0, yCurb - yWalk));
      ctx.fillStyle = '#D5D0C4'; ctx.fillRect(0, yCurb, W, Math.max(0, yRoad - yCurb));
      ctx.fillStyle = '#F2F1EC'; ctx.fillRect(0, yRoad, W, Math.max(0, H - yRoad));
    } else {
      const ySkyEnd = ty(232);
      const sG = ctx.createLinearGradient(0, 0, 0, Math.max(10, ty(310)));
      sG.addColorStop(0, '#DCE9F7'); sG.addColorStop(0.55, '#EEF4FA'); sG.addColorStop(1, '#F6F7F5');
      ctx.fillStyle = sG; ctx.fillRect(0, 0, W, Math.max(0, ty(320)));
      const gG = ctx.createLinearGradient(0, ySkyEnd, W, H);
      gG.addColorStop(0, '#EAF0E8'); gG.addColorStop(0.38, '#EEF2EC');
      gG.addColorStop(0.72, '#F2F2ED'); gG.addColorStop(1, '#F1EDE5');
      ctx.fillStyle = gG; ctx.fillRect(0, ySkyEnd, W, Math.max(0, H - ySkyEnd));
      // Extend left-edge canal & continuous tram avenue seamlessly on ultrawide screens
      if (leftEdge > 0) {
        ctx.fillStyle = '#C9DCDE'; ctx.fillRect(0, ty(466), leftEdge, Math.max(0, H - ty(466)));
        ctx.fillStyle = '#99C7D6'; ctx.fillRect(0, ty(472), leftEdge, Math.max(0, H - ty(472)));
        ctx.fillStyle = '#DDD9CE'; ctx.fillRect(0, ty(390.5), leftEdge, 35 * HERO.stageScale);
        ctx.fillStyle = '#F7F6F2'; ctx.fillRect(0, ty(393), leftEdge, 30 * HERO.stageScale);
      }
      if (rightEdge < W) {
        ctx.fillStyle = '#DDD9CE'; ctx.fillRect(rightEdge, ty(368.5), W - rightEdge, 35 * HERO.stageScale);
        ctx.fillStyle = '#F7F6F2'; ctx.fillRect(rightEdge, ty(371), W - rightEdge, 30 * HERO.stageScale);
        ctx.fillStyle = '#DDD9CE'; ctx.fillRect(rightEdge, ty(484.5), W - rightEdge, 23 * HERO.stageScale);
        ctx.fillStyle = '#F7F6F2'; ctx.fillRect(rightEdge, ty(487), W - rightEdge, 18 * HERO.stageScale);
      }
    }
  }

  function drawFrame(nowMs, forcedDt) {
    if (!HERO.ready || !HERO.ctx) return;
    const rawDt = forcedDt != null ? forcedDt : Math.min(0.05, Math.max(0.001, (nowMs - (HERO.lastNow || nowMs)) / 1000));
    HERO.lastNow = nowMs;
    const dt = (!HERO.paused && !REDUCED_MOTION) ? rawDt : 0;
    const tSec = nowMs * 0.001;

    if (dt > 0) {
      stepSim(dt);
      if (HERO.manualTrans) {
        HERO.manualTrans.elapsed += dt;
        if (HERO.manualTrans.elapsed >= HERO.manualTrans.dur) {
          const dest = HERO.manualTrans.toScale;
          HERO.manualTrans = null;
          HERO.timelineT = dest === 0 ? 0.0 : (dest === 1 ? PHASE_MESO : PHASE_MICRO);
          if (dest === 0) HERO.consensusWaveStart = nowMs;
        }
      } else {
        HERO.timelineT = (HERO.timelineT + dt) % TOTAL_DUR;
      }
    }

    const ctx = HERO.ctx, W = HERO.w, H = HERO.h;
    ctx.clearRect(0, 0, W, H);

    const st = resolveSceneState(HERO.timelineT);
    const activeMode = st.mode === 'manual' ? (st.to === 2 ? 'micro' : (st.to === 1 ? 'meso' : 'macro')) : st.mode;
    drawFullBleedEdgeFill(ctx, W, H, activeMode);

    // Transform into edge-to-edge 1440×600 panoramic backdrop stage
    ctx.save();
    ctx.translate(HERO.stageX, HERO.stageY);
    ctx.scale(HERO.stageScale, HERO.stageScale);

    if (st.mode === 'macro') {
      renderMacro(ctx, tSec, st.localT, nowMs, 1);
      updateControllerProgress(0, st.prog);
    } else if (st.mode === 't12') {
      drawZoomTransition(ctx, 't12', st.u, tSec, nowMs);
      updateControllerProgress(0, 1);
    } else if (st.mode === 'meso') {
      renderMeso(ctx, tSec, st.localT, nowMs, 1);
      updateControllerProgress(1, st.prog);
    } else if (st.mode === 't23') {
      drawZoomTransition(ctx, 't23', st.u, tSec, nowMs);
      updateControllerProgress(1, 1);
    } else if (st.mode === 'micro') {
      renderMicro(ctx, tSec, st.localT, nowMs, 1);
      updateControllerProgress(2, st.prog);
    } else if (st.mode === 't31') {
      drawZoomTransition(ctx, 't31', st.u, tSec, nowMs);
      updateControllerProgress(2, 1);
    } else if (st.mode === 'manual') {
      if (st.kind === 't12' || st.kind === 't23' || st.kind === 't31') {
        drawZoomTransition(ctx, st.kind, st.u, tSec, nowMs);
      } else {
        const aOut = 1 - easeInOutCubic(st.u), aIn = easeInOutCubic(st.u);
        const drawByIdx = (idx, a) => {
          if (idx === 0) renderMacro(ctx, tSec, 1.2, nowMs, a);
          else if (idx === 1) renderMeso(ctx, tSec, 3.0, nowMs, a);
          else renderMicro(ctx, tSec, 4.6, nowMs, a);
        };
        drawByIdx(st.from, aOut); drawByIdx(st.to, aIn);
      }
      updateControllerProgress(st.to, 0);
    }
    ctx.restore();

    // Localized airy radial glacial mist ONLY behind .hero-copy (zero opaque slab!)
    drawLocalizedCopyMist(ctx, W, H, activeMode);

    if (HERO.hovered) updateTooltip();
  }

  function isLandingActive() {
    if (document.hidden) return false;
    if (window.STATE && window.STATE.introVisible === false) return false;
    const splash = document.getElementById('introSplash');
    if (splash && (splash.hidden || splash.style.display === 'none' || getComputedStyle(splash).display === 'none')) {
      return false;
    }
    return HERO.inView;
  }

  function tick(now) {
    if (!isLandingActive() || HERO.paused) {
      HERO.rafId = null;
      return;
    }
    drawFrame(now);
    HERO.rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!HERO.ready) buildWorld();
    if (REDUCED_MOTION || HERO.paused) {
      drawFrame(performance.now(), 0.001);
      return;
    }
    if (!HERO.rafId && isLandingActive()) {
      HERO.lastNow = performance.now();
      HERO.rafId = requestAnimationFrame(tick);
    }
  }

  function stopLoop() {
    if (HERO.rafId) {
      cancelAnimationFrame(HERO.rafId);
      HERO.rafId = null;
    }
    if (HERO.tipEl) HERO.tipEl.classList.remove('is-open');
  }

  function handleCanvasClick(clientX, clientY) {
    const r = HERO.canvas.getBoundingClientRect();
    const cx = clientX - r.left, cy = clientY - r.top;
    const p = toStageCoords(cx, cy);
    const st = resolveSceneState(HERO.timelineT);
    const now = performance.now();

    if (st.mode === 'macro') {
      const hitLm = LANDMARKS.find(lm => p.x >= lm.hx && p.x <= lm.hx + lm.hw && p.y >= lm.hy && p.y <= lm.hy + lm.hh);
      if (hitLm) { setScale(1); return; }
      HERO.ripples.push({ x: p.x, y: p.y, start: now, dur: 1400 });
      HERO.citizens.forEach(c => { if (Math.hypot(c.x - p.x, c.y - p.y) < 140) c.glow = 1.0; });
      if (REDUCED_MOTION || HERO.paused) drawFrame(now, 0.001);
    } else if (st.mode === 'meso') {
      const hitU = MESO_UNITS.find(u => p.x >= u.x && p.x <= u.x + u.w && p.y >= u.y && p.y <= u.y + u.h);
      if (hitU) { setScale(2); return; }
    } else if (st.mode === 'micro') {
      HERO.microManualPulseStart = now;
      if (REDUCED_MOTION || HERO.paused) drawFrame(now, 0.001);
      else startLoop();
    }
  }

  function buildWorld() {
    const canvas = document.getElementById('introCanvas');
    const stage = document.getElementById('introHeroSec');
    if (!canvas || !stage) return;
    HERO.canvas = canvas;
    HERO.stage = stage;
    computeLayout();
    if (!HERO.citizens.length) HERO.citizens = buildMacroCitizens();
    if (!HERO.trams.length) HERO.trams = buildTrams();
    ensureUI(stage);
    HERO.ready = true;
  }

  function init() {
    const stage = document.getElementById('introHeroSec');
    const oldCanvas = document.getElementById('introCanvas');
    if (!stage || !oldCanvas) return;

    injectStyles();

    const leg = stage.querySelector('.cluster-legend');
    if (leg) leg.style.display = 'none';
    const hint = document.getElementById('v15HeroHint');
    if (hint) hint.style.display = 'none';

    if (typeof window.stopIntroCanvasLoop === 'function') {
      try { window.stopIntroCanvasLoop(); } catch (_) {}
    }
    const freshCanvas = oldCanvas.cloneNode(false);
    freshCanvas.id = 'introCanvas';
    oldCanvas.parentNode.replaceChild(freshCanvas, oldCanvas);

    // Public global lifecycle hooks (100% compatible with index.html + inspection helpers)
    window.buildDenseSocietyCanvas = buildWorld;
    window.drawSocietyFrame = () => drawFrame(performance.now(), 0.001);
    window.startIntroCanvasLoop = startLoop;
    window.stopIntroCanvasLoop = stopLoop;
    window.HERO_PIXEL_SOCIETY = {
      version: '24.0',
      pause: () => { HERO.paused = true; syncPlayIcon(); stopLoop(); },
      resume: () => { HERO.paused = false; syncPlayIcon(); startLoop(); },
      rebuild: () => { buildWorld(); drawFrame(performance.now(), 0.001); },
      setScale,
      getScale: () => currentLogicalScale(),
      isRunning: () => HERO.rafId !== null,
      updateLegendAndHint: updateControllerLabels,
      getCitizenCount: () => HERO.citizens.length,
      getStageMetrics: () => ({
        sw: SW, sh: SH, w: HERO.w, h: HERO.h,
        stageX: HERO.stageX, stageY: HERO.stageY, stageScale: HERO.stageScale,
      }),
      getLandmarks: () => LANDMARKS.map(l => ({ id: l.id, cx: l.cx, cy: l.cy, hx: l.hx, hy: l.hy, hw: l.hw, hh: l.hh })),
      hitTestAtStage: (sx, sy, mode) => hitTestAtStage(sx, sy, mode),
    };

    buildWorld();

    freshCanvas.addEventListener('pointermove', (e) => {
      const r = freshCanvas.getBoundingClientRect();
      HERO.mouse.x = e.clientX - r.left;
      HERO.mouse.y = e.clientY - r.top;
      HERO.mouse.active = true;
      updateHover();
      if (REDUCED_MOTION || HERO.paused) drawFrame(performance.now(), 0.001);
    });
    freshCanvas.addEventListener('pointerleave', () => {
      HERO.mouse.active = false;
      HERO.mouse.x = -9999; HERO.mouse.y = -9999;
      HERO.hovered = null;
      updateTooltip();
      if (REDUCED_MOTION || HERO.paused) drawFrame(performance.now(), 0.001);
    });
    freshCanvas.addEventListener('click', (e) => {
      handleCanvasClick(e.clientX, e.clientY);
    });

    if ('ResizeObserver' in window) {
      let rTimer = null;
      HERO.resizeObs = new ResizeObserver(() => {
        clearTimeout(rTimer);
        rTimer = setTimeout(() => {
          if (window.STATE && window.STATE.introVisible === false) return;
          computeLayout();
          drawFrame(performance.now(), 0.001);
        }, 120);
      });
      HERO.resizeObs.observe(stage);
    }

    if ('IntersectionObserver' in window) {
      HERO.interObs = new IntersectionObserver((entries) => {
        HERO.inView = !!(entries[0] && entries[0].isIntersecting);
        if (HERO.inView && isLandingActive() && !HERO.paused) startLoop();
        else stopLoop();
      }, { threshold: 0.04 });
      HERO.interObs.observe(stage);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopLoop();
      else if (isLandingActive() && !HERO.paused) startLoop();
    });

    ['introLangZh', 'introLangEn', 'langBtnZh', 'langBtnEn'].forEach(id => {
      const b = document.getElementById(id);
      if (b) b.addEventListener('click', () => setTimeout(() => {
        updateControllerLabels();
        syncPlayIcon();
        drawFrame(performance.now(), 0.001);
      }, 24));
    });

    drawFrame(performance.now(), 0.001);
    if (isLandingActive()) startLoop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
