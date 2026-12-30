/* ============================================================================
 * ssinfra v23.0 — Cinematic Multi-Scale Social Zoom Hero Director
 * ----------------------------------------------------------------------------
 * Choreographed 3-scale editorial architectural animation on #introCanvas:
 *   Scale 1 (macro, 8.5s)  — 宏观城市全景与多圈层社会 (2.5D Metropolis Diorama)
 *     5 richly illustrated landmarks · 72 animated citizens · 3 gliding trams
 *     canal & footbridges · silk social-tie arcs · 3 staggered thought wisps
 *   Transition 1→2 (1.35s) — Cubic-Bezier 2.9× Dive into 星河雅苑 Tower A
 *   Scale 2 (meso, 8.5s)   — 中观摩天楼宇剖面与跨楼层思维网络 (4-Story Cutaway)
 *     Rooftop garden + 4F/3F/2F (6 unique units) + 1F convenience café & lobby
 *     animated glass elevator · cross-floor social arcs · staggered thought bubbles
 *   Transition 2→3 (1.35s) — Cubic-Bezier 2.55× Dive into Unit 3F-A
 *   Scale 3 (micro, 9.0s)  — 微观家庭内景与快慢思考时序流 (Household S1 → S2)
 *     Studio-illustrated Unit 3F-A living/dining room · 3 animated family members
 *     4-stage sequential cognitive stream · emerald rational beam out the window
 *   Transition 3→1 (1.40s) — Cinematic Pull-Back + 5-District Consensus Ripple
 *
 * Clean top-right breathing room (.cluster-legend & #v15HeroHint hidden).
 * Minimal bottom-right scale controller + rich hover attribute card.
 * Strict 0% CPU when hidden, scrolled offscreen, paused, or inside Console.
 * ============================================================================ */
(function () {
  'use strict';

  const SW = 760; // Virtual stage logical width
  const SH = 540; // Virtual stage logical height

  const D_MACRO = 8.5;
  const D_T12 = 1.35;
  const D_MESO = 8.5;
  const D_T23 = 1.35;
  const D_MICRO = 9.0;
  const D_T31 = 1.4;
  const TOTAL_DUR = D_MACRO + D_T12 + D_MESO + D_T23 + D_MICRO + D_T31; // 30.10s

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

      #introCanvas {
        cursor: pointer;
      }

      /* Minimal Bottom-Right Scale Controller */
      #v23ScaleBar {
        position: absolute;
        bottom: 18px;
        right: 24px;
        z-index: 6;
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 4px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.80);
        backdrop-filter: blur(18px) saturate(160%);
        -webkit-backdrop-filter: blur(18px) saturate(160%);
        border: 1px solid rgba(15, 23, 42, 0.10);
        box-shadow: 0 10px 28px -12px rgba(15, 23, 42, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.9);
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
      .v23-sc-btn.is-active .v23-sc-num {
        color: #1D4ED8;
      }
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
      .v23-sc-btn.is-active .v23-sc-prog {
        opacity: 1;
      }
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
        .v23-sc-btn {
          font-size: 10.5px;
          padding: 6px 8px 7px;
        }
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
        background: rgba(255, 255, 255, 0.94);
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
      .v23-tip-hd {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 3px;
      }
      .v23-tip-title {
        font-size: 12.5px;
        font-weight: 700;
        color: #0F172A;
        line-height: 1.25;
      }
      .v23-tip-badge {
        flex-shrink: 0;
        font-size: 10px;
        font-weight: 650;
        padding: 2px 6.5px;
        border-radius: 999px;
        background: rgba(29, 78, 216, 0.08);
        color: #1D4ED8;
        font-family: ${FONT_MONO};
        white-space: nowrap;
      }
      .v23-tip-badge.is-teal { background: rgba(15, 118, 110, 0.09); color: #0F766E; }
      .v23-tip-badge.is-amber { background: rgba(180, 83, 9, 0.10); color: #B45309; }
      .v23-tip-sub {
        font-size: 10.8px;
        color: #64748B;
        margin-bottom: 8px;
        line-height: 1.35;
      }
      .v23-tip-bars {
        display: flex;
        flex-direction: column;
        gap: 4.5px;
        margin-bottom: 8px;
        padding: 7px 0;
        border-top: 1px solid rgba(15, 23, 42, 0.07);
        border-bottom: 1px solid rgba(15, 23, 42, 0.07);
      }
      .v23-tip-brow {
        display: grid;
        grid-template-columns: 74px 1fr 34px;
        align-items: center;
        gap: 6px;
        font-size: 10.2px;
        color: #475569;
      }
      .v23-tip-track {
        height: 4px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.08);
        overflow: hidden;
      }
      .v23-tip-fill {
        display: block;
        height: 100%;
        border-radius: 999px;
      }
      .v23-tip-val {
        font-family: ${FONT_MONO};
        font-size: 9.8px;
        font-weight: 600;
        color: #334155;
        text-align: right;
      }
      .v23-tip-thought {
        font-size: 11px;
        line-height: 1.45;
        color: #1E293B;
        font-weight: 500;
      }
      .v23-tip-cta {
        margin-top: 6px;
        font-size: 10px;
        font-weight: 600;
        color: #1D4ED8;
        display: flex;
        align-items: center;
        gap: 4px;
      }
    `;
    document.head.appendChild(style);
  }

  // ---------- 2. STRUCTURED MULTI-SCALE SOCIAL DATA ----------
  // Scale 1: 5 Macro Metropolis Landmarks (virtual stage 760×540)
  const LANDMARKS = [
    {
      id: 'residential',
      cx: 184, cy: 318, hx: 112, hy: 86, hw: 146, hh: 248,
      diveX: 194, diveY: 205, // Tower A 3F focal point for Zoom 1→2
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
      cx: 382, cy: 196, hx: 312, hy: 110, hw: 142, hh: 106,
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
      cx: 604, cy: 236, hx: 534, hy: 70, hw: 140, hh: 186,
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
      cx: 416, cy: 356, hx: 330, hy: 256, hw: 174, hh: 136,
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
      cx: 616, cy: 404, hx: 534, hy: 330, hw: 162, hh: 112,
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

  // Macro Floating Thought Wisps (3 serene staggered frosted capsules in open sky)
  const MACRO_WISPS = [
    {
      anchorX: 356, anchorY: 34, targetX: 582, targetY: 112, w: 210,
      dot: '#1D4ED8', start: 0.35, end: 8.4,
      tagZh: '职场圈', tagEn: 'CBD Circle',
      textZh: '加息预期升温，重估现金流',
      textEn: 'Rate hike odds up · cash flow',
    },
    {
      anchorX: 256, anchorY: 252, targetX: 392, targetY: 334, w: 210,
      dot: '#0F766E', start: 1.5, end: 8.4,
      tagZh: '舆论广场', tagEn: 'Public Square',
      textZh: '政策热议扩散 · 跨圈触达 68%',
      textEn: 'Policy debate · 68% reach',
    },
    {
      anchorX: 28, anchorY: 34, targetX: 162, targetY: 118, w: 226,
      dot: '#B45309', start: 2.6, end: 8.5,
      tagZh: '住宅社区', tagEn: 'Residential',
      textZh: '320 户家庭重估月度预算 →',
      textEn: '320 homes rethinking budgets →',
    },
  ];

  // Scale 2: Building Geometry & 6 Cutaway Units + Ground Floor Lobby/Café
  const BLD = {
    x: 124, y: 74, w: 492, h: 400,
    shaftX: 343, shaftW: 54,
    bayLW: 219, bayRX: 397, bayRW: 219,
    floors: [
      { id: '4F', y: 74, h: 96 },
      { id: '3F', y: 174, h: 96 },
      { id: '2F', y: 274, h: 96 },
      { id: '1F', y: 374, h: 98 },
    ],
  };

  const MESO_UNITS = [
    {
      id: '4F-A', x: 128, y: 78, w: 211, h: 90,
      roleZh: '青年程序员', roleEn: 'Young Software Dev',
      floorZh: '4F-A · 业主群信息哨', floorEn: '4F-A · Group Fact-Checker',
      scaleZh: '单身公寓 · 28岁', scaleEn: 'Studio · Age 28',
      badgeZh: 'System 2', badgeEn: 'System 2', tone: 'cobalt', dot: '#1D4ED8',
      risk: 0.42, trust: 0.81, s2: 0.84,
      chipZh: '核查公告', chipEn: 'Fact-check',
      quoteZh: '先查央行公告原文，不盲目调仓',
      quoteEn: 'Reading primary central bank filing first.',
      thoughtStart: 0.25, thoughtDur: 4.1,
    },
    {
      id: '4F-B', x: 401, y: 78, w: 211, h: 90,
      roleZh: '新消费博主', roleEn: 'Lifestyle Creator',
      floorZh: '4F-B · 舆论桥接节点', floorEn: '4F-B · Discourse Bridge',
      scaleZh: '工作室 · 26岁', scaleEn: 'Loft · Age 26',
      badgeZh: '舆论桥接', badgeEn: 'Bridge', tone: 'teal', dot: '#0F766E',
      risk: 0.38, trust: 0.62, s2: 0.54,
      chipZh: '舆论桥接', chipEn: 'Bridge',
      quoteZh: '整理物价对比发条避坑笔记',
      quoteEn: 'Drafting a calm price-check guide post.',
      thoughtStart: 1.45, thoughtDur: 4.1,
    },
    {
      id: '3F-A', x: 128, y: 178, w: 211, h: 90, focus: true,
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
      id: '3F-B', x: 401, y: 178, w: 211, h: 90,
      roleZh: '退休教师夫妇', roleEn: 'Retired Teachers',
      floorZh: '3F-B · 稳健保守群', floorEn: '3F-B · Risk-Averse Pair',
      scaleZh: '两室一厅 · 66/68岁', scaleEn: '2BR Apt · Ages 66/68',
      badgeZh: '高风险厌恶', badgeEn: 'Cautious', tone: 'amber', dot: '#B45309',
      risk: 0.89, trust: 0.76, s2: 0.61,
      chipZh: '高风险厌恶', chipEn: 'Risk-Averse',
      quoteZh: '稳健定存最安心，绝不跟风抢购',
      quoteEn: 'Sticking with deposits; no panic buying.',
      thoughtStart: 2.65, thoughtDur: 3.9,
    },
    {
      id: '2F-A', x: 128, y: 278, w: 211, h: 90,
      roleZh: '独立咖啡店主', roleEn: 'Indie Café Owner',
      floorZh: '2F-A · 动态定价者', floorEn: '2F-A · Adaptive Pricing',
      scaleZh: '商住loft · 31岁', scaleEn: 'Live-Work · Age 31',
      badgeZh: '动态定价', badgeEn: 'Pricing', tone: 'cobalt', dot: '#1D4ED8',
      risk: 0.51, trust: 0.59, s2: 0.71,
      chipZh: '动态定价', chipEn: 'Pricing',
      quoteZh: '通勤族变省了，推 19 元早鸟套餐',
      quoteEn: 'Commuters economize — launching ¥19 set.',
      thoughtStart: 3.65, thoughtDur: 3.9,
    },
    {
      id: '2F-B', x: 401, y: 278, w: 211, h: 90,
      roleZh: '建筑设计师夫妇', roleEn: 'Architect Couple',
      floorZh: '2F-B · 邻里理性派', floorEn: '2F-B · Civic Moderates',
      scaleZh: '工作室 · 33/34岁', scaleEn: 'Studio · Ages 33/34',
      badgeZh: '慢思考', badgeEn: 'S2', tone: 'cobalt', dot: '#1D4ED8',
      risk: 0.54, trust: 0.79, s2: 0.78,
      chipZh: '比价储蓄', chipEn: 'Compare',
      quoteZh: '对比近三年 CPI，波动还在常态内',
      quoteEn: '3-year CPI still inside normal corridor.',
      thoughtStart: 0.9, thoughtDur: 2.6,
    },
    {
      id: '1F', x: 128, y: 378, w: 484, h: 92,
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

  // Cross-floor social tie links in Meso
  const MESO_TIES = [
    { from: '4F-A', to: '3F-A', labelZh: '业主微信群', labelEn: 'Owner WeChat', color: '#1D4ED8', phase: 0.0, arch: -24 },
    { from: '4F-B', to: '2F-A', labelZh: '同事私聊', labelEn: 'DM Chat', color: '#0F766E', phase: 0.34, arch: 28 },
    { from: '1F', to: '3F-B', labelZh: '楼下口碑', labelEn: 'Lobby Talk', color: '#B45309', phase: 0.67, arch: 24 },
    { from: '2F-B', to: '4F-A', labelZh: '数据互证', labelEn: 'Fact-Check', color: '#059669', phase: 0.18, arch: 20 },
  ];

  // Scale 3: Micro Household Members (Unit 3F-A Living & Dining Room)
  const MICRO_ROOM = { x: 34, y: 76, w: 404, h: 386, winX: 256, winY: 120, winW: 152, winH: 132 };
  const MICRO_MEMBERS = [
    {
      id: 'mother', x: 118, y: 312, r: 44,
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
      id: 'mingyuan', x: 222, y: 278, r: 44,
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
      id: 'siqi', x: 326, y: 312, r: 44,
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
      num: '04', start: 6.8, accent: '#059669',
      titleZh: '反馈社会', titleEn: 'Social Feedback',
      bodyZh: '在业主群发出核查结论 → 翡翠绿理性光弧飞出窗外，汇入城市网络！',
      bodyEn: 'Posts verified conclusion → emerald rational beam exits window into the city!',
      tagZh: '正向扩散', tagEn: 'Ripple Out',
    },
  ];

  // ---------- 3. CRISP 14×18 PIXEL SPRITE BAKER (MACRO & ROAMING CITIZENS) ----------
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
    ctx.globalAlpha = alpha;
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
    // Contact shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.11)';
    ctx.beginPath();
    ctx.ellipse(x + 4, y + 2, r * 0.95, r * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    // Trunk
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

  function drawSkylineBackdrop(ctx, w, h, baseY, opacity) {
    ctx.save();
    ctx.globalAlpha = opacity;
    const towers = [
      { x: 0, w: 62, h: 120 }, { x: 54, w: 48, h: 175 }, { x: 108, w: 72, h: 145 },
      { x: 175, w: 44, h: 205 }, { x: 224, w: 66, h: 132 }, { x: 295, w: 58, h: 162 },
      { x: 358, w: 80, h: 190 }, { x: 442, w: 52, h: 140 }, { x: 498, w: 74, h: 215 },
      { x: 576, w: 48, h: 158 }, { x: 628, w: 68, h: 182 }, { x: 700, w: 64, h: 135 },
    ];
    towers.forEach((tw, i) => {
      const grad = ctx.createLinearGradient(0, baseY - tw.h, 0, baseY);
      grad.addColorStop(0, i % 2 === 0 ? '#DCE7F3' : '#E3EAF1');
      grad.addColorStop(1, '#F1F5F9');
      ctx.fillStyle = grad;
      roundRectPath(ctx, tw.x, baseY - tw.h, tw.w, tw.h + 40, 3);
      ctx.fill();
      if (i % 3 === 1) {
        ctx.fillStyle = 'rgba(255,255,255,0.52)';
        for (let wy = baseY - tw.h + 14; wy < baseY - 22; wy += 14) {
          for (let wx = tw.x + 8; wx < tw.x + tw.w - 10; wx += 11) {
            ctx.fillRect(wx, wy, 5, 6);
          }
        }
      }
    });
    ctx.restore();
  }

  function drawFrostedCard(ctx, x, y, w, h, radius, borderCol, alpha = 1) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.shadowColor = 'rgba(15, 23, 42, 0.11)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.91)';
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = borderCol || 'rgba(15, 23, 42, 0.10)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  // ---------- 5. OFFSCREEN LAYER: SCALE 1 MACRO METROPOLIS ----------
  function buildMacroStaticLayer(dpr) {
    const off = document.createElement('canvas');
    off.width = Math.round(SW * dpr);
    off.height = Math.round(SH * dpr);
    const ctx = off.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Distant sky haze & soft skyline
    const sky = ctx.createLinearGradient(0, 0, 0, 260);
    sky.addColorStop(0, 'rgba(226, 238, 250, 0.42)');
    sky.addColorStop(0.6, 'rgba(247, 248, 250, 0.25)');
    sky.addColorStop(1, 'rgba(247, 248, 250, 0)');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, SW, 260);

    drawSkylineBackdrop(ctx, SW, SH, 224, 0.50);

    // 2. Lush architectural city island plinth (cohesive 2.5D terrace)
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.065)';
    roundRectPath(ctx, 28, 174, 706, 326, 42);
    ctx.fill();
    // Extruded limestone bevel
    ctx.fillStyle = '#D5D8DC';
    roundRectPath(ctx, 24, 168, 708, 324, 40);
    ctx.fill();
    // Lush sunlit park & warm stone top surface
    const groundGrad = ctx.createLinearGradient(24, 156, 732, 480);
    groundGrad.addColorStop(0, '#EDF2EC');
    groundGrad.addColorStop(0.45, '#F2F3EF');
    groundGrad.addColorStop(1, '#F1EEE7');
    ctx.fillStyle = groundGrad;
    roundRectPath(ctx, 24, 156, 708, 322, 40);
    ctx.fill();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Clip inside island for lawns, canal, avenues
    ctx.save();
    roundRectPath(ctx, 24, 156, 708, 322, 40);
    ctx.clip();

    // Soft sage park lawns
    ctx.fillStyle = '#DDEADF';
    ctx.beginPath(); ctx.ellipse(158, 368, 148, 86, -0.06, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E1EDE0';
    ctx.beginPath(); ctx.ellipse(390, 210, 128, 62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#DCE9DE';
    ctx.beginPath(); ctx.ellipse(575, 288, 120, 68, 0.1, 0, Math.PI * 2); ctx.fill();

    // Sunlit winding canal/pond lower-left (Studio-Ghibli lushness!)
    ctx.save();
    ctx.fillStyle = '#C9DCDE';
    ctx.beginPath();
    ctx.moveTo(10, 412);
    ctx.bezierCurveTo(96, 396, 145, 434, 242, 426);
    ctx.bezierCurveTo(318, 420, 355, 456, 446, 488);
    ctx.lineTo(10, 492);
    ctx.closePath();
    ctx.fill();
    const waterGrad = ctx.createLinearGradient(0, 412, 340, 480);
    waterGrad.addColorStop(0, '#9ECAD8');
    waterGrad.addColorStop(0.55, '#B2DCE3');
    waterGrad.addColorStop(1, '#CFE8EC');
    ctx.fillStyle = waterGrad;
    ctx.beginPath();
    ctx.moveTo(10, 418);
    ctx.bezierCurveTo(98, 404, 148, 440, 244, 433);
    ctx.bezierCurveTo(314, 428, 350, 462, 434, 490);
    ctx.lineTo(10, 492);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(78, 438); ctx.quadraticCurveTo(135, 432, 186, 448);
    ctx.moveTo(212, 454); ctx.quadraticCurveTo(260, 449, 304, 466);
    ctx.stroke();
    ctx.restore();

    // Cohesive pale-stone city avenues + dashed lane markings
    const roadPaths = [
      [[40, 326], [308, 326], [416, 350], [520, 326], [718, 316]], // main horizontal avenue
      [[278, 154], [278, 258], [326, 294], [326, 484]],            // west-mid avenue
      [[504, 152], [504, 270], [524, 340], [524, 480]],            // east avenue
      [[278, 248], [390, 248], [504, 248]],                        // civic cross-street
      [[170, 384], [305, 384], [416, 350], [556, 418], [710, 426]],// southern market promenade
    ];
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    roadPaths.forEach((pts, ri) => {
      const rw = ri === 0 ? 28 : (ri === 4 ? 18 : 22);
      ctx.strokeStyle = '#DDD9CE';
      ctx.lineWidth = rw + 5;
      ctx.beginPath();
      pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.stroke();
      ctx.strokeStyle = '#F7F6F2';
      ctx.lineWidth = rw;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.36)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([7, 8]);
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // Subtle arched stone footbridge across the canal
    ctx.fillStyle = '#E8E3D9';
    roundRectPath(ctx, 224, 416, 44, 30, 6);
    ctx.fill();
    ctx.strokeStyle = '#B8B1A2';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillRect(228, 420, 36, 4);

    // Zebra crosswalk accents near central plaza
    ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(318 + i * 5.2, 315, 2.8, 18);
      ctx.fillRect(508 + i * 5.2, 315, 2.8, 18);
    }

    // 3. Central Circular Civic Square (plaza floor + amphitheater steps)
    ctx.fillStyle = '#E4E0D5';
    ctx.beginPath(); ctx.ellipse(416, 356, 86, 52, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F5F2EB';
    ctx.beginPath(); ctx.ellipse(416, 353, 80, 47, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(416, 353, 62, 35, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([4, 5]);
    ctx.beginPath(); ctx.ellipse(416, 353, 44, 24, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore(); // end island clip
    ctx.restore();

    // 4. Draw Lush Background Trees & Landmarks (back-to-front painter's order)
    drawSunTree(ctx, 294, 178, 13, 'round');
    drawSunTree(ctx, 472, 178, 14, 'cypress');
    drawSunTree(ctx, 514, 184, 12, 'blossom');
    drawSunTree(ctx, 78, 224, 14, 'round');

    // Landmark 2: 三甲医院与政务中心 (x: 382, y: 196)
    drawMacroCivic(ctx, 382, 200);

    // Landmark 3: CBD 金融职场摩天楼 (x: 604, y: 236)
    drawMacroCBD(ctx, 604, 242);

    // Landmark 1: 星河雅苑住宅高楼群 (Towers A & B) (x: 184, y: 318)
    drawMacroResidential(ctx, 184, 318);

    // Media Spire sitting on the northern edge of Public Square
    drawMacroMediaSpire(ctx, 476, 304);

    // Plaza benches & blossom trees
    ctx.fillStyle = '#A67B46';
    roundRectPath(ctx, 344, 346, 18, 5, 2); ctx.fill();
    roundRectPath(ctx, 466, 360, 18, 5, 2); ctx.fill();
    drawSunTree(ctx, 336, 324, 11, 'blossom');
    drawSunTree(ctx, 498, 336, 12, 'round');

    // Landmark 5: 烟火商圈与步行街 (x: 616, y: 404)
    drawMacroMarket(ctx, 616, 404);

    // Foreground framing trees & garden bushes (Studio-Ghibli warmth!)
    drawSunTree(ctx, 84, 362, 17, 'round');
    drawSunTree(ctx, 118, 390, 13, 'blossom');
    drawSunTree(ctx, 272, 376, 13, 'round');
    drawSunTree(ctx, 558, 456, 12, 'round');
    drawSunTree(ctx, 694, 374, 14, 'cypress');
    drawSunTree(ctx, 686, 444, 15, 'round');
    drawSunTree(ctx, 384, 444, 12, 'cypress');

    // Tiny street lampposts along main avenue
    [[296, 310], [362, 316], [538, 312], [652, 304]].forEach(([lx, ly]) => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(lx, ly - 18, 2, 18);
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath(); ctx.arc(lx + 1, ly - 19, 3.2, 0, Math.PI * 2); ctx.fill();
    });

    return off;
  }

  function drawMacroResidential(ctx, cx, baseY) {
    // Contact shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
    roundRectPath(ctx, cx - 70, baseY - 2, 156, 32, 14);
    ctx.fill();

    // Tower B (companion residential tower behind-left)
    const bx = cx - 64, by = baseY - 148, bw = 54, bh = 152;
    ctx.fillStyle = '#EDE6D8';
    roundRectPath(ctx, bx, by, bw, bh, 4); ctx.fill();
    ctx.fillStyle = '#DFD5C2';
    ctx.fillRect(bx + bw - 14, by, 14, bh);
    ctx.strokeStyle = 'rgba(15,23,42,0.10)'; ctx.lineWidth = 0.8; ctx.stroke();
    // Tower B roof terrace
    ctx.fillStyle = '#C6BFA9';
    ctx.fillRect(bx - 2, by - 4, bw + 4, 6);
    ctx.fillStyle = '#6A9776';
    ctx.beginPath(); ctx.arc(bx + 14, by - 6, 6, 0, Math.PI * 2); ctx.arc(bx + 26, by - 7, 5, 0, Math.PI * 2); ctx.fill();
    // Tower B windows
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 3; c++) {
        const wx = bx + 7 + c * 14, wy = by + 16 + r * 20;
        ctx.fillStyle = (r + c) % 3 === 0 ? '#FEF3C7' : '#C6DEEE';
        roundRectPath(ctx, wx, wy, 9, 12, 1.5); ctx.fill();
      }
    }

    // Tower A (Hero focal star — tall sunlit cream & warm-glass high-rise!)
    const ax = cx - 18, ay = baseY - 216, aw = 88, ah = 216;
    // Soft sun face
    const face = ctx.createLinearGradient(ax, ay, ax + aw, ay + ah);
    face.addColorStop(0, '#FFFDF8');
    face.addColorStop(0.65, '#F6EFE2');
    face.addColorStop(1, '#EBE1CE');
    ctx.fillStyle = face;
    roundRectPath(ctx, ax, ay, aw, ah, 5); ctx.fill();
    // Shaded right architectural side
    ctx.fillStyle = '#DCD1BC';
    ctx.fillRect(ax + aw - 18, ay + 2, 18, ah - 4);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)';
    ctx.lineWidth = 1;
    roundRectPath(ctx, ax, ay, aw, ah, 5); ctx.stroke();

    // Rooftop garden pergola & greenery on Tower A
    ctx.fillStyle = '#B8AFA0';
    roundRectPath(ctx, ax - 3, ay - 6, aw + 6, 8, 2); ctx.fill();
    // Pergola beams
    ctx.strokeStyle = '#7C5E49'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax + 12, ay - 6); ctx.lineTo(ax + 12, ay - 22);
    ctx.moveTo(ax + 48, ay - 6); ctx.lineTo(ax + 48, ay - 22);
    ctx.moveTo(ax + 8, ay - 22); ctx.lineTo(ax + 54, ay - 22);
    ctx.stroke();
    ctx.fillStyle = '#537E63';
    ctx.beginPath(); ctx.arc(ax + 62, ay - 10, 7, 0, Math.PI * 2); ctx.arc(ax + 72, ay - 11, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#78A682';
    ctx.beginPath(); ctx.arc(ax + 24, ay - 9, 6, 0, Math.PI * 2); ctx.arc(ax + 34, ay - 10, 5, 0, Math.PI * 2); ctx.fill();

    // Floor cornices & sunlit windows + balconies (6 residential floors + lobby)
    for (let fl = 0; fl < 6; fl++) {
      const fy = ay + 16 + fl * 28;
      // Floor slab hairline
      ctx.fillStyle = 'rgba(15,23,42,0.06)';
      ctx.fillRect(ax + 2, fy + 21, aw - 4, 2);
      // Warm glass window bay
      for (let col = 0; col < 3; col++) {
        const wx = ax + 8 + col * 20;
        const isFocus3F = (fl === 3 && col === 0);
        const lit = isFocus3F ? '#FDE68A' : ((fl + col) % 2 === 0 ? '#FFF2C6' : '#BAD7EC');
        ctx.fillStyle = lit;
        roundRectPath(ctx, wx, fy, 14, 15, 2); ctx.fill();
        ctx.strokeStyle = 'rgba(15,23,42,0.12)'; ctx.lineWidth = 0.7; ctx.stroke();
        // Balcony ledge + tiny plant
        if (col === 0 || col === 2) {
          ctx.fillStyle = '#F8FAFC';
          ctx.fillRect(wx - 2, fy + 13, 18, 4);
          ctx.fillStyle = '#6A9776';
          ctx.beginPath(); ctx.arc(wx + 2, fy + 12, 2.3, 0, Math.PI * 2); ctx.fill();
        }
      }
      // Side windows
      ctx.fillStyle = fl % 2 === 0 ? '#A6C4DB' : '#CBD5E1';
      ctx.fillRect(ax + aw - 13, fy + 2, 7, 13);
    }

    // Highlight subtle architectural frame on 3F-A window (dive target!)
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 1.8;
    roundRectPath(ctx, ax + 5, ay + 16 + 3 * 28 - 2, 21, 20, 3);
    ctx.stroke();

    // Ground floor warm glass lobby & convenience awning
    ctx.fillStyle = '#0F766E';
    roundRectPath(ctx, ax + 6, baseY - 26, aw - 26, 26, 3); ctx.fill();
    ctx.fillStyle = '#CCFBF1';
    roundRectPath(ctx, ax + 10, baseY - 22, aw - 34, 20, 2); ctx.fill();
    // Striped café awning out front
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#C87A62' : '#FAF8F5';
      ctx.fillRect(ax + 5 + i * 10, baseY - 28, 10, 5);
    }
  }

  function drawMacroCivic(ctx, cx, baseY) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.10)';
    roundRectPath(ctx, cx - 64, baseY - 6, 136, 22, 10);
    ctx.fill();

    // Left hospital wing (crisp teal-accented modern wing)
    ctx.fillStyle = '#F8FAFC';
    roundRectPath(ctx, cx - 62, baseY - 68, 48, 68, 3); ctx.fill();
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(cx - 63, baseY - 72, 50, 6);
    // Red/Teal medical cross badge
    ctx.fillStyle = '#ECFDF5';
    roundRectPath(ctx, cx - 47, baseY - 61, 18, 18, 4); ctx.fill();
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(cx - 40, baseY - 58, 4, 12);
    ctx.fillRect(cx - 44, baseY - 54, 12, 4);
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = '#BFDBFE';
        ctx.fillRect(cx - 55 + c * 13, baseY - 36 + r * 14, 8, 9);
      }
    }

    // Main neoclassical Civic Hall
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, cx - 18, baseY - 82, 82, 82, 3); ctx.fill();
    ctx.fillStyle = '#E5ECEB';
    ctx.fillRect(cx + 50, baseY - 82, 14, 82);
    // Triangular pediment roof
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(cx - 24, baseY - 82);
    ctx.lineTo(cx + 22, baseY - 106);
    ctx.lineTo(cx + 68, baseY - 82);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.moveTo(cx - 16, baseY - 84);
    ctx.lineTo(cx + 22, baseY - 100);
    ctx.lineTo(cx + 60, baseY - 84);
    ctx.closePath();
    ctx.fill();
    // Portico columns
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(cx - 8 + i * 14, baseY - 72, 6, 56);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx - 8 + i * 14, baseY - 72, 3, 56);
    }
    // Wide stone steps
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(cx - 22, baseY - 14, 88, 7);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(cx - 26, baseY - 7, 96, 7);
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(cx + 12, baseY - 36, 20, 22);
  }

  function drawMacroCBD(ctx, cx, baseY) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.13)';
    roundRectPath(ctx, cx - 54, baseY - 4, 128, 28, 12);
    ctx.fill();

    // Tall spire glass skyscraper
    const tx = cx - 44, ty = baseY - 172, tw = 58, th = 172;
    const glass = ctx.createLinearGradient(tx, ty, tx + tw, ty + th);
    glass.addColorStop(0, '#DBEAFE');
    glass.addColorStop(0.5, '#93C5FD');
    glass.addColorStop(1, '#3B82F6');
    ctx.fillStyle = glass;
    roundRectPath(ctx, tx, ty, tw, th, 4); ctx.fill();
    // Sun reflection diagonal ribbon
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.moveTo(tx + 8, ty); ctx.lineTo(tx + 28, ty);
    ctx.lineTo(tx + 6, ty + 115); ctx.lineTo(tx, ty + 90);
    ctx.closePath(); ctx.fill();
    // Side dark-cobalt depth face
    ctx.fillStyle = '#1E3A8A';
    ctx.globalAlpha = 0.25;
    ctx.fillRect(tx + tw - 14, ty, 14, th);
    ctx.globalAlpha = 1;
    // Curtain-wall grid
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 0.8;
    for (let r = 1; r < 10; r++) {
      ctx.beginPath(); ctx.moveTo(tx + 2, ty + r * 16); ctx.lineTo(tx + tw - 2, ty + r * 16); ctx.stroke();
    }
    for (let c = 1; c < 4; c++) {
      ctx.beginPath(); ctx.moveTo(tx + c * 14, ty + 2); ctx.lineTo(tx + c * 14, ty + th - 2); ctx.stroke();
    }
    // Crown & spire
    ctx.fillStyle = '#1E3A8A';
    ctx.fillRect(tx + 8, ty - 14, tw - 16, 14);
    ctx.fillStyle = '#334155';
    ctx.fillRect(tx + tw / 2 - 1.5, ty - 42, 3, 28);

    // Adjacent lower angular glass tower
    const sx = cx + 10, sy = baseY - 120, sw = 44, sh = 120;
    const g2 = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
    g2.addColorStop(0, '#F1F5F9');
    g2.addColorStop(1, '#BFDBFE');
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.moveTo(sx, sy + 14); ctx.lineTo(sx + sw, sy); ctx.lineTo(sx + sw, sy + sh); ctx.lineTo(sx, sy + sh); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,58,138,0.18)'; ctx.lineWidth = 0.9; ctx.stroke();
    for (let r = 0; r < 6; r++) {
      ctx.fillStyle = r % 2 === 0 ? '#1D4ED8' : '#60A5FA';
      ctx.globalAlpha = 0.35;
      ctx.fillRect(sx + 6, sy + 20 + r * 16, sw - 12, 7);
    }
    ctx.globalAlpha = 1;
    // Sleek lobby podium
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(tx + 12, baseY - 22, 32, 22);
    ctx.fillStyle = '#DBEAFE';
    ctx.fillRect(tx + 15, baseY - 19, 26, 18);
  }

  function drawMacroMediaSpire(ctx, x, baseY) {
    // Minimal glass civic broadcast tower on edge of Public Square
    ctx.fillStyle = 'rgba(15,23,42,0.10)';
    ctx.beginPath(); ctx.ellipse(x, baseY + 2, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.moveTo(x - 6, baseY); ctx.lineTo(x - 2, baseY - 62); ctx.lineTo(x + 2, baseY - 62); ctx.lineTo(x + 6, baseY);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0F766E';
    ctx.beginPath(); ctx.ellipse(x, baseY - 46, 10, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#CCFBF1';
    ctx.beginPath(); ctx.ellipse(x, baseY - 48, 8, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.fillRect(x - 1, baseY - 76, 2, 15);
  }

  function drawMacroMarket(ctx, cx, baseY) {
    // Cobblestone pedestrian apron
    ctx.fillStyle = '#EAE2D2';
    roundRectPath(ctx, cx - 76, baseY - 36, 152, 74, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(180, 83, 9, 0.14)'; ctx.lineWidth = 1; ctx.stroke();

    // Two cozy corner café / bakery shops
    const drawShop = (x, y, w, h, roofA, roofB, wall) => {
      ctx.fillStyle = 'rgba(15,23,42,0.10)';
      ctx.fillRect(x + 3, y + h - 4, w + 4, 8);
      ctx.fillStyle = wall;
      roundRectPath(ctx, x, y, w, h, 3); ctx.fill();
      ctx.strokeStyle = 'rgba(15,23,42,0.10)'; ctx.lineWidth = 0.8; ctx.stroke();
      // Roof
      ctx.fillStyle = '#7C624A';
      roundRectPath(ctx, x - 2, y - 5, w + 4, 8, 2); ctx.fill();
      // Warm glass window
      ctx.fillStyle = '#FEF3C7';
      roundRectPath(ctx, x + 7, y + 18, w - 14, h - 22, 2); ctx.fill();
      // Striped awning
      const cnt = 6, sw = (w + 6) / cnt;
      for (let i = 0; i < cnt; i++) {
        ctx.fillStyle = i % 2 === 0 ? roofA : roofB;
        ctx.fillRect(x - 3 + i * sw, y + 10, sw, 9);
      }
      ctx.fillStyle = 'rgba(15,23,42,0.12)';
      ctx.fillRect(x - 3, y + 19, w + 6, 2);
    };
    drawShop(cx - 66, baseY - 46, 56, 42, '#C87A62', '#FAF8F5', '#F9F4EA');
    drawShop(cx + 8, baseY - 52, 60, 48, '#1D4ED8', '#F8FAFC', '#F2F6FA');

    // Outdoor patio umbrellas
    [[cx - 32, baseY + 18, '#D97706'], [cx + 6, baseY + 22, '#0F766E'], [cx + 44, baseY + 16, '#C87A62']].forEach(([ux, uy, col]) => {
      ctx.fillStyle = 'rgba(15,23,42,0.10)';
      ctx.beginPath(); ctx.ellipse(ux + 2, uy + 5, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#78553A';
      ctx.fillRect(ux - 1, uy - 10, 2, 14);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(ux, uy - 10, 12, 6, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(ux, uy - 10, 12, 2.5, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.arc(ux - 3, uy - 13, 3.5, 0, Math.PI * 2); ctx.fill();
    });
  }

  // ---------- 6. OFFSCREEN LAYER: SCALE 2 MESO HIGH-RISE CUTAWAY ----------
  function buildMesoStaticLayer(dpr) {
    const off = document.createElement('canvas');
    off.width = Math.round(SW * dpr);
    off.height = Math.round(SH * dpr);
    const ctx = off.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Airy glacial sky + distant sunlit city silhouette
    const sky = ctx.createLinearGradient(0, 0, 0, SH);
    sky.addColorStop(0, '#E6EFF8');
    sky.addColorStop(0.55, '#F4F7FA');
    sky.addColorStop(1, '#EFF2ED');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, SW, SH);

    drawSkylineBackdrop(ctx, SW, SH, 466, 0.56);

    // Subtle ground lawn band beneath tower
    ctx.fillStyle = '#DCE8DC';
    ctx.fillRect(0, 468, SW, 72);
    ctx.fillStyle = '#E8E4DA';
    ctx.fillRect(0, 470, SW, 18);

    // Surrounding street trees framing Tower A
    drawSunTree(ctx, 74, 468, 22, 'round');
    drawSunTree(ctx, 666, 468, 20, 'cypress');
    drawSunTree(ctx, 704, 468, 17, 'blossom');

    // 2. Tower A Cutaway Outer Shell & Architectural Drop Shadow
    const { x, y, w, h, shaftX, shaftW } = BLD;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.13)';
    roundRectPath(ctx, x + 8, y + 10, w, h, 8);
    ctx.fill();

    // Rooftop Garden Terrace (above 4F)
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(x - 10, y - 6, w + 20, 8);
    // Glass parapet railing
    ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
    ctx.fillRect(x - 6, y - 20, w + 12, 14);
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 6, y - 20, w + 12, 14);
    // Slatted wooden pergola left rooftop
    ctx.fillStyle = '#8A674D';
    ctx.fillRect(x + 26, y - 48, 5, 42);
    ctx.fillRect(x + 152, y - 48, 5, 42);
    ctx.fillRect(x + 18, y - 50, 146, 6);
    for (let px = x + 36; px < x + 150; px += 18) {
      ctx.fillStyle = '#A67E5D';
      ctx.fillRect(px, y - 46, 7, 3);
    }
    // Hanging vines & rooftop planters
    drawSunTree(ctx, x + 224, y - 6, 13, 'round');
    drawSunTree(ctx, x + 258, y - 6, 10, 'blossom');
    // Tilted solar panels right rooftop
    for (let s = 0; s < 3; s++) {
      const sx = x + 324 + s * 46;
      ctx.fillStyle = '#1E3A5F';
      ctx.beginPath();
      ctx.moveTo(sx, y - 6); ctx.lineTo(sx + 10, y - 24);
      ctx.lineTo(sx + 44, y - 24); ctx.lineTo(sx + 34, y - 6);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#93C5FD'; ctx.lineWidth = 0.8; ctx.stroke();
    }

    // Exterior thick cream architectural wall shell
    ctx.fillStyle = '#334155';
    roundRectPath(ctx, x - 3, y - 1, w + 6, h + 4, 6);
    ctx.fill();
    ctx.fillStyle = '#F7F3EA';
    roundRectPath(ctx, x, y, w, h, 4);
    ctx.fill();

    // Projecting outer balconies on 4F, 3F, 2F
    [74, 174, 274].forEach((fy) => {
      // Left balcony
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(x - 28, fy + 88, 28, 8);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.42)';
      ctx.fillRect(x - 26, fy + 62, 24, 26);
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1;
      ctx.strokeRect(x - 26, fy + 62, 24, 26);
      ctx.fillStyle = '#6A9776';
      ctx.beginPath(); ctx.arc(x - 14, fy + 80, 6, 0, Math.PI * 2); ctx.fill();
      // Right balcony
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(x + w, fy + 88, 28, 8);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.42)';
      ctx.fillRect(x + w + 2, fy + 62, 24, 26);
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1;
      ctx.strokeRect(x + w + 2, fy + 62, 24, 26);
      ctx.fillStyle = '#6A9776';
      ctx.beginPath(); ctx.arc(x + w + 14, fy + 80, 6, 0, Math.PI * 2); ctx.fill();
    });

    // Central elevator shaft dark-glass well
    ctx.fillStyle = '#DCE6F0';
    ctx.fillRect(shaftX, y + 4, shaftW, h - 8);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)'; ctx.lineWidth = 1;
    ctx.strokeRect(shaftX, y + 4, shaftW, h - 8);
    // Steel elevator guide cables
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.25)';
    ctx.beginPath();
    ctx.moveTo(shaftX + 18, y + 4); ctx.lineTo(shaftX + 18, y + h - 4);
    ctx.moveTo(shaftX + 36, y + 4); ctx.lineTo(shaftX + 36, y + h - 4);
    ctx.stroke();

    // 3. Loving Interior Cutaway Illustrations for All 7 Units
    // Helper: floor room base
    const paintRoomShell = (u, wallCol, floorCol, rugCol) => {
      ctx.fillStyle = wallCol;
      ctx.fillRect(u.x, u.y, u.w, u.h);
      // Warm diagonal window sunlight beam
      ctx.fillStyle = 'rgba(255, 247, 214, 0.28)';
      ctx.beginPath();
      ctx.moveTo(u.x + 12, u.y + 18); ctx.lineTo(u.x + 62, u.y + 18);
      ctx.lineTo(u.x + 106, u.y + u.h - 10); ctx.lineTo(u.x + 36, u.y + u.h - 10);
      ctx.closePath(); ctx.fill();
      // Floorboards
      ctx.fillStyle = floorCol;
      ctx.fillRect(u.x, u.y + u.h - 14, u.w, 14);
      ctx.fillStyle = 'rgba(15,23,42,0.08)';
      ctx.fillRect(u.x, u.y + u.h - 15, u.w, 1.5);
      // Baseboard & ceiling slab line
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fillRect(u.x, u.y, u.w, 3);
      if (rugCol) {
        ctx.fillStyle = rugCol;
        ctx.fillRect(u.x + 34, u.y + u.h - 12, u.w - 68, 5);
      }
      // Subtle pendant lamp glow
      const lx = u.x + u.w * 0.5;
      ctx.strokeStyle = '#64748B'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(lx, u.y); ctx.lineTo(lx, u.y + 13); ctx.stroke();
      const cone = ctx.createRadialGradient(lx, u.y + 18, 2, lx, u.y + 36, 48);
      cone.addColorStop(0, 'rgba(254, 243, 199, 0.55)');
      cone.addColorStop(1, 'rgba(254, 243, 199, 0)');
      ctx.fillStyle = cone;
      ctx.fillRect(lx - 48, u.y + 10, 96, 54);
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.moveTo(lx - 7, u.y + 17); ctx.lineTo(lx - 3, u.y + 12); ctx.lineTo(lx + 3, u.y + 12); ctx.lineTo(lx + 7, u.y + 17); ctx.closePath(); ctx.fill();
      // Window pane on outer wall
      const winLeft = u.x < 300;
      const wx = winLeft ? u.x + 12 : u.x + u.w - 50;
      ctx.fillStyle = '#DCEFFE';
      roundRectPath(ctx, wx, u.y + 20, 38, 34, 2); ctx.fill();
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(wx + 19, u.y + 20); ctx.lineTo(wx + 19, u.y + 54); ctx.stroke();
    };

    // 4F-A: 青年程序员
    const u4a = MESO_UNITS[0];
    paintRoomShell(u4a, '#EFF4F8', '#C6B094', '#D7E2EC');
    // Dual monitor glowing desk
    ctx.fillStyle = '#7C624A'; ctx.fillRect(u4a.x + 68, u4a.y + 56, 68, 4); ctx.fillRect(u4a.x + 74, u4a.y + 60, 4, 18); ctx.fillRect(u4a.x + 126, u4a.y + 60, 4, 18);
    ctx.fillStyle = '#1E293B'; ctx.fillRect(u4a.x + 76, u4a.y + 39, 22, 14); ctx.fillRect(u4a.x + 102, u4a.y + 39, 22, 14);
    ctx.fillStyle = '#93C5FD'; ctx.fillRect(u4a.x + 78, u4a.y + 41, 18, 10); ctx.fillRect(u4a.x + 104, u4a.y + 41, 18, 10);
    // Bookshelf
    ctx.fillStyle = '#8F7358'; ctx.fillRect(u4a.x + 158, u4a.y + 26, 36, 52);
    for (let r = 0; r < 3; r++) {
      ctx.fillStyle = '#EFE9DD'; ctx.fillRect(u4a.x + 161, u4a.y + 30 + r * 15, 30, 11);
      ctx.fillStyle = r % 2 === 0 ? '#3B82F6' : '#0F766E'; ctx.fillRect(u4a.x + 163, u4a.y + 32 + r * 15, 6, 9);
      ctx.fillStyle = '#D97706'; ctx.fillRect(u4a.x + 171, u4a.y + 33 + r * 15, 5, 8);
    }

    // 4F-B: 新消费博主
    const u4b = MESO_UNITS[1];
    paintRoomShell(u4b, '#F4F7F4', '#D6C2A3', '#E8DDD2');
    // Garment rack + pastel jackets
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 1.5;
    ctx.strokeRect(u4b.x + 18, u4b.y + 34, 34, 42);
    ctx.fillStyle = '#E8B8BC'; ctx.fillRect(u4b.x + 22, u4b.y + 38, 10, 22);
    ctx.fillStyle = '#93C5FD'; ctx.fillRect(u4b.x + 36, u4b.y + 38, 10, 20);
    // Creator desk + ring light
    ctx.fillStyle = '#E6D8C5'; ctx.fillRect(u4b.x + 84, u4b.y + 56, 54, 4); ctx.fillRect(u4b.x + 90, u4b.y + 60, 4, 18);
    ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(u4b.x + 70, u4b.y + 42, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(u4b.x + 70, u4b.y + 49); ctx.lineTo(u4b.x + 70, u4b.y + 76); ctx.stroke();

    // 3F-A: 三口之家 [聚焦户 — warmer honey glow!]
    const u3a = MESO_UNITS[2];
    paintRoomShell(u3a, '#FFF9EE', '#C8A57B', '#EAE1D2');
    // Sofa & framed art
    ctx.fillStyle = '#5E7C6D'; roundRectPath(ctx, u3a.x + 56, u3a.y + 54, 48, 22, 4); ctx.fill();
    ctx.fillStyle = '#4E6B5D'; roundRectPath(ctx, u3a.x + 58, u3a.y + 46, 44, 12, 3); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(u3a.x + 70, u3a.y + 22, 24, 18);
    ctx.fillStyle = '#93C5FD'; ctx.fillRect(u3a.x + 73, u3a.y + 25, 18, 12);
    // Round dining table
    ctx.fillStyle = '#9F744A'; ctx.fillRect(u3a.x + 124, u3a.y + 58, 46, 4); ctx.fillRect(u3a.x + 145, u3a.y + 62, 4, 16);
    // Tall fig plant
    ctx.fillStyle = '#C87A62'; ctx.fillRect(u3a.x + 186, u3a.y + 62, 12, 14);
    ctx.fillStyle = '#537E63'; ctx.beginPath(); ctx.arc(u3a.x + 192, u3a.y + 52, 9, 0, Math.PI * 2); ctx.fill();

    // 3F-B: 退休教师夫妇
    const u3b = MESO_UNITS[3];
    paintRoomShell(u3b, '#F7F3EC', '#B69977', '#E2D8C8');
    // Classic overflowing walnut bookcase
    ctx.fillStyle = '#6D4C35'; ctx.fillRect(u3b.x + 16, u3b.y + 22, 52, 56);
    for (let r = 0; r < 4; r++) {
      ctx.fillStyle = '#EFE9DD'; ctx.fillRect(u3b.x + 20, u3b.y + 26 + r * 12, 44, 9);
      ['#B45309', '#1E3A8A', '#0F766E', '#64748B', '#C87A62'].forEach((bc, bi) => {
        ctx.fillStyle = bc; ctx.fillRect(u3b.x + 22 + bi * 8, u3b.y + 27 + r * 12, 5.5, 8);
      });
    }
    // Tea table & rocking chair
    ctx.fillStyle = '#8A674D'; ctx.fillRect(u3b.x + 96, u3b.y + 60, 34, 4); ctx.fillRect(u3b.x + 111, u3b.y + 64, 4, 14);
    ctx.fillStyle = '#FAF8F5'; ctx.fillRect(u3b.x + 106, u3b.y + 55, 6, 5); ctx.fillRect(u3b.x + 116, u3b.y + 55, 6, 5);

    // 2F-A: 独立咖啡店主
    const u2a = MESO_UNITS[4];
    paintRoomShell(u2a, '#FAF2EA', '#C2A07B', null);
    // Espresso counter & menu board
    ctx.fillStyle = '#7C5E49'; ctx.fillRect(u2a.x + 62, u2a.y + 52, 76, 26);
    ctx.fillStyle = '#D6C4A8'; ctx.fillRect(u2a.x + 60, u2a.y + 50, 80, 5);
    ctx.fillStyle = '#334155'; ctx.fillRect(u2a.x + 76, u2a.y + 38, 20, 12); // espresso machine
    ctx.fillStyle = '#1E293B'; ctx.fillRect(u2a.x + 108, u2a.y + 20, 36, 22); // chalkboard
    ctx.fillStyle = '#FDE68A'; ctx.fillRect(u2a.x + 114, u2a.y + 26, 24, 2); ctx.fillRect(u2a.x + 114, u2a.y + 32, 18, 2);
    // Small round café table
    ctx.fillStyle = '#A67B46'; ctx.fillRect(u2a.x + 162, u2a.y + 58, 26, 3); ctx.fillRect(u2a.x + 174, u2a.y + 61, 3, 17);

    // 2F-B: 建筑设计师夫妇
    const u2b = MESO_UNITS[5];
    paintRoomShell(u2b, '#F2F6F8', '#CFC0A8', '#DDE7EE');
    // Drafting table + blueprint pinboard
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(u2b.x + 24, u2b.y + 22, 46, 28);
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1; ctx.strokeRect(u2b.x + 24, u2b.y + 22, 46, 28);
    ctx.fillStyle = '#BFDBFE'; ctx.fillRect(u2b.x + 30, u2b.y + 27, 16, 12);
    ctx.fillStyle = '#FDE68A'; ctx.fillRect(u2b.x + 52, u2b.y + 29, 12, 10);
    ctx.fillStyle = '#7C624A'; ctx.fillRect(u2b.x + 92, u2b.y + 54, 54, 4); ctx.fillRect(u2b.x + 98, u2b.y + 58, 4, 20); ctx.fillRect(u2b.x + 136, u2b.y + 58, 4, 20);

    // 1F: Full-width Ground Floor Convenience Store + Glass Lobby + Parcel Wall
    const u1 = MESO_UNITS[6];
    ctx.fillStyle = '#F5F7F5';
    ctx.fillRect(u1.x, u1.y, u1.w, u1.h);
    // Warm marble lobby floor
    ctx.fillStyle = '#E6E2D8';
    ctx.fillRect(u1.x, u1.y + u1.h - 14, u1.w, 14);
    // Left convenience store shelves + green striped awning
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#0F766E' : '#FAF8F5';
      ctx.fillRect(u1.x + 14 + i * 22, u1.y + 10, 22, 8);
    }
    ctx.fillStyle = '#E2ECE9'; ctx.fillRect(u1.x + 22, u1.y + 30, 88, 46);
    ['#E07A5F', '#6A994E', '#F2CC8F', '#60A5FA'].forEach((gc, gi) => {
      ctx.fillStyle = gc;
      ctx.fillRect(u1.x + 28 + gi * 19, u1.y + 36, 13, 8);
      ctx.fillRect(u1.x + 28 + gi * 19, u1.y + 50, 13, 8);
      ctx.fillRect(u1.x + 28 + gi * 19, u1.y + 64, 13, 8);
    });
    // Checkout counter
    ctx.fillStyle = '#A67B46'; ctx.fillRect(u1.x + 132, u1.y + 54, 48, 24);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(u1.x + 144, u1.y + 44, 14, 10);
    // Center gleaming glass lobby doors
    ctx.fillStyle = '#DBEAFE';
    ctx.fillRect(shaftX - 24, u1.y + 20, shaftW + 48, 58);
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 1.5;
    ctx.strokeRect(shaftX - 24, u1.y + 20, shaftW + 48, 58);
    ctx.beginPath(); ctx.moveTo(shaftX + shaftW / 2, u1.y + 20); ctx.lineTo(shaftX + shaftW / 2, u1.y + 78); ctx.stroke();
    // Potted lobby palms
    [[shaftX - 38, u1.y + 72], [shaftX + shaftW + 38, u1.y + 72]].forEach(([px, py]) => {
      ctx.fillStyle = '#CBD5E1'; ctx.fillRect(px - 6, py - 8, 12, 12);
      ctx.fillStyle = '#537E63'; ctx.beginPath(); ctx.arc(px, py - 14, 9, 0, Math.PI * 2); ctx.fill();
    });
    // Right side parcel locker wall + waiting bench
    ctx.fillStyle = '#E2E8F0';
    roundRectPath(ctx, u1.x + 332, u1.y + 26, 92, 50, 3); ctx.fill();
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1; ctx.stroke();
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r === 1 && c === 2) ? '#FEF3C7' : '#F8FAFC';
        ctx.fillRect(u1.x + 338 + c * 21, u1.y + 32 + r * 14, 17, 10);
      }
    }
    ctx.fillStyle = '#8A674D'; ctx.fillRect(u1.x + 436, u1.y + 62, 34, 6); ctx.fillRect(u1.x + 440, u1.y + 68, 3, 10); ctx.fillRect(u1.x + 462, u1.y + 68, 3, 10);

    // Crisp structural floor slab dividers between stories
    BLD.floors.forEach(fl => {
      ctx.fillStyle = '#334155';
      ctx.fillRect(x - 2, fl.y + fl.h - 2, w + 4, 4);
    });
    ctx.restore();

    return off;
  }

  // ---------- 7. OFFSCREEN LAYER: SCALE 3 MICRO UNIT 3F-A INTERIOR ----------
  function buildMicroStaticLayer(dpr) {
    const off = document.createElement('canvas');
    off.width = Math.round(SW * dpr);
    off.height = Math.round(SH * dpr);
    const ctx = off.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Airy glacial background
    const bg = ctx.createLinearGradient(0, 0, SW, SH);
    bg.addColorStop(0, '#F5F7FA');
    bg.addColorStop(0.55, '#F0F4F8');
    bg.addColorStop(1, '#F7F8FA');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, SW, SH);

    const { x, y, w, h, winX, winY, winW, winH } = MICRO_ROOM;

    // Outer cutaway shadow
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
    roundRectPath(ctx, x + 8, y + 12, w, h, 14);
    ctx.fill();

    // Thick architectural cross-section shell
    ctx.fillStyle = '#334155';
    roundRectPath(ctx, x - 5, y - 5, w + 10, h + 10, 14);
    ctx.fill();

    // Interior warm cream plaster walls
    ctx.save();
    roundRectPath(ctx, x, y, w, h, 10);
    ctx.clip();

    const wall = ctx.createLinearGradient(x, y, x, y + h * 0.68);
    wall.addColorStop(0, '#FCF8F0');
    wall.addColorStop(1, '#F3EBDC');
    ctx.fillStyle = wall;
    ctx.fillRect(x, y, w, h * 0.72);

    // Subtle wainscot paneling along lower wall
    ctx.fillStyle = '#EAE0CE';
    ctx.fillRect(x, y + 218, w, 62);
    ctx.fillStyle = 'rgba(124, 98, 74, 0.14)';
    ctx.fillRect(x, y + 218, w, 2);
    ctx.fillRect(x, y + 276, w, 4);

    // Warm honey-oak wooden floor planks
    const floorY = y + 278;
    const floorGrad = ctx.createLinearGradient(x, floorY, x, y + h);
    floorGrad.addColorStop(0, '#C9A276');
    floorGrad.addColorStop(1, '#B3885C');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(x, floorY, w, h - 278);
    ctx.strokeStyle = 'rgba(89, 60, 35, 0.18)';
    ctx.lineWidth = 1;
    for (let py = floorY + 14; py < y + h; py += 16) {
      ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x + w, py); ctx.stroke();
    }
    for (let px = x + 32; px < x + w; px += 72) {
      ctx.beginPath(); ctx.moveTo(px, floorY); ctx.lineTo(px - 20, y + h); ctx.stroke();
    }

    // Woven oatmeal-slate area rug under dining zone
    ctx.fillStyle = '#E5DFD3';
    ctx.beginPath(); ctx.ellipse(222, 372, 134, 42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(15, 118, 110, 0.22)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(222, 372, 122, 36, 0, 0, Math.PI * 2); ctx.stroke();

    // Large Apartment Window looking out onto sunlit distant skyline!
    ctx.save();
    roundRectPath(ctx, winX, winY, winW, winH, 6);
    ctx.clip();
    const outSky = ctx.createLinearGradient(winX, winY, winX, winY + winH);
    outSky.addColorStop(0, '#CFE3F6');
    outSky.addColorStop(0.65, '#E9F2FA');
    outSky.addColorStop(1, '#FDF8EC');
    ctx.fillStyle = outSky;
    ctx.fillRect(winX, winY, winW, winH);
    // Distant pastel skyline silhouettes
    [
      { dx: 8, dw: 24, dh: 62, c: '#C7D6E6' },
      { dx: 34, dw: 30, dh: 86, c: '#BFD1E4' },
      { dx: 68, dw: 26, dh: 70, c: '#CFDCEB' },
      { dx: 98, dw: 32, dh: 94, c: '#B8CBE0' },
      { dx: 132, dw: 24, dh: 54, c: '#CBD9E8' },
    ].forEach(b => {
      ctx.fillStyle = b.c;
      ctx.fillRect(winX + b.dx, winY + winH - b.dh, b.dw, b.dh);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let wy = winY + winH - b.dh + 10; wy < winY + winH - 12; wy += 12) {
        ctx.fillRect(winX + b.dx + 5, wy, 5, 5);
        ctx.fillRect(winX + b.dx + 14, wy, 5, 5);
      }
    });
    ctx.restore();
    // Window frame & mullions
    ctx.strokeStyle = '#6D5442'; ctx.lineWidth = 4;
    roundRectPath(ctx, winX, winY, winW, winH, 6); ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(winX + winW / 2, winY); ctx.lineTo(winX + winW / 2, winY + winH);
    ctx.moveTo(winX, winY + winH * 0.56); ctx.lineTo(winX + winW, winY + winH * 0.56);
    ctx.stroke();
    // Window sill
    ctx.fillStyle = '#EFE9DC';
    roundRectPath(ctx, winX - 6, winY + winH, winW + 12, 8, 2); ctx.fill();

    // Diagonal warm sunlight shaft through window onto wooden floor
    const sunBeam = ctx.createLinearGradient(winX + 40, winY + 20, 140, 390);
    sunBeam.addColorStop(0, 'rgba(255, 248, 214, 0.34)');
    sunBeam.addColorStop(1, 'rgba(255, 248, 214, 0)');
    ctx.fillStyle = sunBeam;
    ctx.beginPath();
    ctx.moveTo(winX, winY + 12); ctx.lineTo(winX + winW, winY + winH);
    ctx.lineTo(298, y + h); ctx.lineTo(132, y + h);
    ctx.closePath(); ctx.fill();

    // Tall Oak Bookshelf (left wall)
    const bx = 56, by = 122, bw = 92, bh = 162;
    ctx.fillStyle = 'rgba(15,23,42,0.10)';
    ctx.fillRect(bx + 6, by + 6, bw, bh);
    ctx.fillStyle = '#8F6A47';
    roundRectPath(ctx, bx, by, bw, bh, 3); ctx.fill();
    const bookCols = ['#1E3A8A', '#0F766E', '#C87A62', '#64748B', '#D97706', '#537E63', '#334155', '#B45309'];
    for (let s = 0; s < 4; s++) {
      const sy = by + 10 + s * 36;
      ctx.fillStyle = '#E8DFCF';
      ctx.fillRect(bx + 7, sy, bw - 14, 28);
      let cursor = bx + 11;
      for (let k = 0; k < 6; k++) {
        const kw = 8 + ((s * 3 + k) % 4);
        const kh = 18 + ((s + k * 2) % 7);
        if (cursor + kw > bx + bw - 12) break;
        ctx.fillStyle = bookCols[(s * 5 + k) % bookCols.length];
        ctx.fillRect(cursor, sy + 28 - kh, kw, kh);
        cursor += kw + 3;
      }
      if (s === 0) {
        // Little ceramic vase
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.ellipse(bx + 70, sy + 22, 6, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#6A9776';
        ctx.beginPath(); ctx.arc(bx + 68, sy + 12, 4, 0, Math.PI * 2); ctx.arc(bx + 73, sy + 13, 3.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Trailing pothos plant atop bookshelf
    ctx.fillStyle = '#C87A62'; ctx.fillRect(bx + 18, by - 12, 22, 13);
    ctx.fillStyle = '#537E63';
    [[bx + 22, by - 16, 8], [bx + 32, by - 18, 7], [bx + 16, by - 6, 6], [bx + 14, by + 6, 5], [bx + 38, by - 10, 5]].forEach(([px, py, pr]) => {
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    });

    // Minimalist Framed Mountain Print
    ctx.fillStyle = 'rgba(15,23,42,0.08)'; ctx.fillRect(169, 138, 62, 74);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(165, 134, 62, 74);
    ctx.strokeStyle = '#7C5E49'; ctx.lineWidth = 2.5; ctx.strokeRect(165, 134, 62, 74);
    ctx.fillStyle = '#E6EEF5'; ctx.fillRect(172, 141, 48, 60);
    ctx.fillStyle = '#F59E0B'; ctx.beginPath(); ctx.arc(204, 158, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6D8C9E';
    ctx.beginPath(); ctx.moveTo(172, 201); ctx.lineTo(189, 168); ctx.lineTo(206, 201); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4B6B7C';
    ctx.beginPath(); ctx.moveTo(188, 201); ctx.lineTo(206, 174); ctx.lineTo(220, 201); ctx.closePath(); ctx.fill();

    // Terracotta Fiddle-Leaf Fig (right window corner)
    ctx.fillStyle = 'rgba(15,23,42,0.12)';
    ctx.beginPath(); ctx.ellipse(396, 362, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#C87A62';
    ctx.beginPath(); ctx.moveTo(382, 332); ctx.lineTo(410, 332); ctx.lineTo(405, 360); ctx.lineTo(387, 360); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#D98C73'; ctx.fillRect(380, 328, 32, 6);
    ctx.strokeStyle = '#6D5442'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(396, 330); ctx.lineTo(396, 278); ctx.stroke();

    // Warm Golden Pendant Lamp fixture (beam rendered live!)
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(222, y); ctx.lineTo(222, y + 66); ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.moveTo(200, y + 84); ctx.lineTo(212, y + 66); ctx.lineTo(232, y + 66); ctx.lineTo(244, y + 84); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath(); ctx.ellipse(222, y + 84, 21, 5, 0, 0, Math.PI * 2); ctx.fill();

    ctx.restore(); // end interior clip
    ctx.restore();

    return off;
  }

  // ---------- 8. MAIN MULTI-SCALE HERO CONTROLLER ----------
  const HERO = {
    canvas: null, ctx: null, stage: null,
    tipEl: null, barEl: null, btnEls: [], playBtn: null,
    macroLayer: null, mesoLayer: null, microLayer: null,
    w: 0, h: 0, dpr: 1, mobile: false,
    stageX: 0, stageY: 0, stageScale: 1,
    citizens: [], trams: [], macroArcs: [], ripples: [],
    hovered: null,
    mouse: { x: -9999, y: -9999, sx: -9999, sy: -9999, active: false },
    timelineT: 0,
    paused: false,
    manualTrans: null, // { fromScale, toScale, elapsed, dur, kind }
    consensusWaveStart: -99,
    microManualPulseStart: -99,
    rafId: null, inView: true, ready: false, lastNow: 0,
    resizeObs: null, interObs: null,
    nextArcT: 0,
  };

  // Trams gliding along Macro avenues
  function buildTrams() {
    return [
      {
        pts: [[38, 326], [308, 326], [416, 350], [520, 326], [716, 316]],
        u: 0.14, dir: 1, speed: 0.052, color: '#1D4ED8', body: '#FFFFFF',
      },
      {
        pts: [[504, 156], [504, 270], [524, 340], [524, 476]],
        u: 0.62, dir: -1, speed: 0.068, color: '#0F766E', body: '#F8FAFC',
      },
      {
        pts: [[172, 384], [305, 384], [416, 350], [556, 418], [708, 426]],
        u: 0.44, dir: 1, speed: 0.048, color: '#C87A62', body: '#FFFDF8',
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

  // 72 animated pixel-expressive citizens roaming avenues & plazas in Macro
  function buildMacroCitizens() {
    const rng = makeRng(202623);
    const hubs = [
      { id: 'residential', x: 186, y: 332, rx: 64, ry: 22 },
      { id: 'civic', x: 382, y: 214, rx: 58, ry: 18 },
      { id: 'cbd', x: 598, y: 266, rx: 52, ry: 20 },
      { id: 'plaza', x: 416, y: 356, rx: 66, ry: 36 },
      { id: 'market', x: 616, y: 408, rx: 60, ry: 28 },
      { id: 'bridge', x: 246, y: 432, rx: 32, ry: 14 },
    ];
    const list = [];
    for (let i = 0; i < 72; i++) {
      const p = CITIZEN_PALETTES[i % CITIZEN_PALETTES.length];
      const skin = SKINS[i % SKINS.length];
      const frames = bakeCitizenFrames(p, skin);
      const h0 = hubs[i % hubs.length];
      const ang = rng() * Math.PI * 2;
      const rad = 0.25 + rng() * 0.72;
      const x = clamp(h0.x + Math.cos(ang) * h0.rx * rad, 54, 706);
      const y = clamp(h0.y + Math.sin(ang) * h0.ry * rad, 186, 462);
      const h1 = hubs[(i + 1 + Math.floor(rng() * 4)) % hubs.length];
      list.push({
        id: i,
        frames,
        roleZh: p.roleZh, roleEn: p.roleEn,
        sys: p.sys,
        age: 20 + (i * 7) % 48,
        x, y,
        tx: clamp(h1.x + (rng() - 0.5) * h1.rx * 1.4, 54, 706),
        ty: clamp(h1.y + (rng() - 0.5) * h1.ry * 1.4, 186, 462),
        curHub: h0.id,
        tgtHub: h1.id,
        speed: 18 + rng() * 18,
        facing: rng() < 0.5 ? 1 : -1,
        state: rng() < 0.42 ? 'chat' : 'walk',
        wait: 1.2 + rng() * 4.5,
        phase: rng() * 4,
        glow: 0,
        seed: rng(),
        hubs,
      });
    }
    return list;
  }

  function computeLayout() {
    const stage = HERO.stage;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const W = Math.max(320, Math.floor(rect.width || window.innerWidth));
    const H = Math.max(460, Math.floor(rect.height || 580));
    const mobile = W < 900;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    HERO.w = W; HERO.h = H; HERO.dpr = dpr; HERO.mobile = mobile;
    HERO.canvas.width = Math.floor(W * dpr);
    HERO.canvas.height = Math.floor(H * dpr);
    HERO.ctx = HERO.canvas.getContext('2d');
    HERO.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Compute clean focal viewport rectangle on the right ~57% (desktop) keeping left copy spotless
    if (mobile) {
      const availW = W - 16;
      const availH = H * 0.58;
      const sc = Math.min(availW / SW, availH / SH);
      HERO.stageScale = sc;
      HERO.stageX = (W - SW * sc) * 0.5;
      HERO.stageY = H - SH * sc - 44;
    } else {
      let leftClear = W * 0.43;
      const copy = stage.querySelector('.hero-copy');
      if (copy) {
        const cr = copy.getBoundingClientRect();
        if (cr.width > 120 && cr.right < W * 0.62) {
          leftClear = Math.max(W * 0.40, cr.right - rect.left + 12);
        }
      }
      const availW = Math.max(340, W - leftClear - 18);
      const availH = H - 36;
      const sc = Math.min(availW / SW, availH / SH);
      HERO.stageScale = sc;
      HERO.stageX = leftClear + (availW - SW * sc) * 0.52;
      HERO.stageY = Math.max(4, (H - 22 - SH * sc) * 0.5);
    }

    HERO.macroLayer = buildMacroStaticLayer(dpr);
    HERO.mesoLayer = buildMesoStaticLayer(dpr);
    HERO.microLayer = buildMicroStaticLayer(dpr);
  }

  // ---------- 9. UI CONTROLS (BOTTOM-RIGHT SCALE BAR & TOOLTIP) ----------
  function ensureUI(stage) {
    // Rich hover attribute tooltip
    let tip = document.getElementById('v23HeroTip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'v23HeroTip';
      tip.setAttribute('role', 'status');
      tip.setAttribute('aria-hidden', 'true');
      stage.appendChild(tip);
    }
    HERO.tipEl = tip;

    // Minimal Bottom-Right Scale Controller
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
        `<button type="button" class="v23-sc-play" id="v23PlayToggle" aria-label="Pause or play">` +
        `</button>`;
      stage.appendChild(bar);

      bar.querySelectorAll('.v23-sc-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = parseInt(btn.getAttribute('data-scale'), 10);
          setScale(idx);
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
    const names = zh
      ? ['宏观城市', '楼宇剖面', '家庭思维']
      : ['Macro City', 'Building', 'Household'];
    HERO.btnEls.forEach((btn, i) => {
      const lbl = btn.querySelector('.v23-sc-lbl');
      if (lbl) lbl.textContent = names[i];
    });
    // Explicitly enforce clean top-right corner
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
    // Handle direct user jump transitions cleanly
    if (HERO.manualTrans) {
      const mt = HERO.manualTrans;
      const u = clamp(mt.elapsed / mt.dur, 0, 1);
      return { mode: 'manual', from: mt.fromScale, to: mt.toScale, u, kind: mt.kind };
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
    if (st.mode === 'manual') return st.to;
    return st.scale;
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

    // Play cinematic choreographed transitions for adjacent leaps, smooth dissolve otherwise
    const kind = (cur === 0 && idx === 1) ? 't12'
      : (cur === 1 && idx === 2) ? 't23'
        : (cur === 2 && idx === 0) ? 't31' : 'fade';
    const dur = kind === 'fade' ? 0.82 : (kind === 't31' ? D_T31 : 1.25);
    HERO.manualTrans = { fromScale: cur, toScale: idx, elapsed: 0, dur, kind };
    if (HERO.paused) { HERO.paused = false; syncPlayIcon(); }
    startLoop();
  }

  // ---------- 11. LIVE RENDERERS FOR ALL 3 SCALES ----------
  function renderMacro(ctx, tSec, localT, nowMs, alpha) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    const zh = isZh();

    // Base cached 2.5D city diorama
    if (HERO.macroLayer) ctx.drawImage(HERO.macroLayer, 0, 0, SW, SH);

    // Subtle drifting sunlit clouds behind skyline
    drawCloud(ctx, ((tSec * 7 + 80) % 860) - 60, 56, 0.85, 0.72);
    drawCloud(ctx, ((tSec * 5 + 390) % 860) - 60, 42, 0.65, 0.58);
    drawCloud(ctx, ((tSec * 6 + 620) % 860) - 60, 90, 0.52, 0.48);

    // Pulsing cobalt/amber dive-in beacon on 星河雅苑 Tower A 3F
    const pulse = (tSec * 0.9) % 1;
    const beaconX = 186, beaconY = 212;
    ctx.save();
    ctx.strokeStyle = `rgba(217, 119, 6, ${(0.72 * (1 - pulse)).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(beaconX, beaconY, 10 + pulse * 24, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath(); ctx.arc(beaconX, beaconY, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();

    // CBD crown signal dot
    const cbdP = (tSec * 1.1 + 0.4) % 1;
    ctx.save();
    ctx.strokeStyle = `rgba(29, 78, 216, ${(0.55 * (1 - cbdP)).toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(589, 28, 4 + cbdP * 14, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#1D4ED8';
    ctx.beginPath(); ctx.arc(589, 28, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Central Public Square fountain + concentric discourse ripples
    const sqX = 416, sqY = 353;
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath(); ctx.ellipse(sqX, sqY + 1, 23, 13.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#93C5FD';
    ctx.beginPath(); ctx.ellipse(sqX, sqY, 19, 10.5, 0, 0, Math.PI * 2); ctx.fill();
    // Jet & delicate ripples
    for (let r = 0; r < 2; r++) {
      const rp = (tSec * 0.52 + r * 0.5) % 1;
      ctx.strokeStyle = `rgba(15, 118, 110, ${(0.32 * (1 - rp)).toFixed(3)})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(sqX, sqY, 20 + rp * 54, 11 + rp * 30, 0, 0, Math.PI * 2); ctx.stroke();
    }
    const jetH = 12 + Math.sin(tSec * 8) * 2.2;
    ctx.fillStyle = '#E2E8F0'; ctx.fillRect(sqX - 2, sqY - 10, 4, 11);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(sqX, sqY - jetH, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(sqX - 4, sqY - jetH * 0.65, 1.7, 0, Math.PI * 2); ctx.arc(sqX + 4, sqY - jetH * 0.62, 1.7, 0, Math.PI * 2); ctx.fill();

    // Subtle gliding pastel city trams
    HERO.trams.forEach(tr => {
      const pos = samplePolyline(tr.pts, tr.u);
      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(pos.ang);
      ctx.fillStyle = 'rgba(15,23,42,0.14)';
      roundRectPath(ctx, -12, -3, 24, 9, 4); ctx.fill();
      ctx.fillStyle = tr.body;
      roundRectPath(ctx, -12, -5.5, 24, 9.5, 4); ctx.fill();
      ctx.strokeStyle = tr.color; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = tr.color;
      ctx.fillRect(-8, -3.5, 16, 2.8);
      ctx.fillStyle = '#BFDBFE';
      ctx.fillRect(-7, 0, 4, 2.4); ctx.fillRect(-1, 0, 4, 2.4); ctx.fillRect(5, 0, 4, 2.4);
      ctx.restore();
    });

    // Silk-thin curved social transmission arcs connecting the 5 districts
    const macroLinks = [
      { a: [588, 174], b: [416, 336], col: '29,78,216', off: -64, spd: 0.44, ph: 0.0 },
      { a: [382, 186], b: [416, 336], col: '15,118,110', off: -32, spd: 0.36, ph: 0.25 },
      { a: [416, 340], b: [194, 246], col: '180,83,9', off: -58, spd: 0.42, ph: 0.50 },
      { a: [416, 346], b: [604, 388], col: '15,118,110', off: -36, spd: 0.46, ph: 0.72 },
      { a: [580, 150], b: [204, 176], col: '29,78,216', off: -76, spd: 0.28, ph: 0.38 },
      { a: [382, 178], b: [592, 178], col: '5,150,105', off: -42, spd: 0.34, ph: 0.85 },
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
      ctx.strokeStyle = `rgba(${lk.col}, ${(0.18 + 0.30 * fade).toFixed(3)})`;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      const mu = 1 - u;
      const bx = mu * mu * lk.a[0] + 2 * mu * u * mx + u * u * lk.b[0];
      const by = mu * mu * lk.a[1] + 2 * mu * u * my + u * u * lk.b[1];
      ctx.fillStyle = `rgba(${lk.col}, ${(0.92 * fade).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(bx, by, 3.0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Fresh Emerald-Cobalt Consensus Wave radiating from 星河雅苑 after returning from Scale 3!
    const cwAge = (nowMs - HERO.consensusWaveStart) / 1000;
    if (cwAge >= 0 && cwAge < 4.6) {
      const u = cwAge / 4.6;
      const r1 = easeOutCubic(u) * 560;
      ctx.save();
      ctx.strokeStyle = `rgba(5, 150, 105, ${(0.56 * (1 - u)).toFixed(3)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(194, 240, r1, 0, Math.PI * 2); ctx.stroke();
      if (u > 0.12) {
        const u2 = (u - 0.12) / 0.88;
        ctx.strokeStyle = `rgba(29, 78, 216, ${(0.40 * (1 - u2)).toFixed(3)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(194, 240, easeOutCubic(u2) * 440, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
      // Small consensus pill near bottom-center
      const pAlpha = u < 0.12 ? u / 0.12 : (u > 0.78 ? (1 - u) / 0.22 : 1);
      drawFrostedCard(ctx, 214, 466, 332, 26, 13, 'rgba(5, 150, 105, 0.35)', pAlpha);
      ctx.save();
      ctx.globalAlpha *= pAlpha;
      ctx.fillStyle = '#059669';
      ctx.beginPath(); ctx.arc(228, 479, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.font = `600 11px ${FONT_SANS}`;
      ctx.fillStyle = '#0F172A'; ctx.textBaseline = 'middle';
      ctx.fillText(zh ? '共识回流：理性核查信号已扩散至 5 大圈层' : 'Consensus wave: verified signal reached all 5 districts', 238, 479.5);
      ctx.restore();
    }

    // Click interactive ripples
    HERO.ripples.forEach(rp => {
      const u = clamp((nowMs - rp.start) / rp.dur, 0, 1);
      if (u >= 1) return;
      ctx.save();
      ctx.strokeStyle = `rgba(29, 78, 216, ${(0.45 * (1 - u)).toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(rp.x, rp.y, easeOutCubic(u) * 140, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    });

    // Y-sorted 72 animated pixel-expressive citizens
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
      ctx.strokeStyle = 'rgba(29, 78, 216, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      roundRectPath(ctx, lm.hx - 4, lm.hy - 4, lm.hw + 8, lm.hh + 8, 12);
      ctx.stroke();
      ctx.restore();
    }

    // Minimalist architectural district plaques
    ctx.font = `600 10px ${FONT_SANS}`;
    ctx.textBaseline = 'middle';
    const plaqueCoords = [
      { lm: LANDMARKS[0], px: 194, py: 356 },
      { lm: LANDMARKS[1], px: 382, py: 222 },
      { lm: LANDMARKS[2], px: 604, py: 274 },
      { lm: LANDMARKS[3], px: 416, py: 404 },
      { lm: LANDMARKS[4], px: 616, py: 454 },
    ];
    plaqueCoords.forEach(({ lm, px, py }) => {
      const label = zh ? (lm.id === 'residential' ? '星河雅苑' : (lm.id === 'civic' ? '医院与政务' : (lm.id === 'cbd' ? 'CBD 职场' : (lm.id === 'plaza' ? '议事广场' : '烟火商圈'))))
        : (lm.id === 'residential' ? 'Starlight Apts' : (lm.id === 'civic' ? 'Civic & Clinic' : (lm.id === 'cbd' ? 'CBD Tower' : (lm.id === 'plaza' ? 'Public Square' : 'Market Café'))));
      const tw = ctx.measureText(label).width;
      const pw = tw + 18, ph = 19;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)';
      ctx.lineWidth = 0.9;
      roundRectPath(ctx, px - pw / 2, py - ph / 2, pw, ph, 10);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = lm.dot;
      ctx.beginPath(); ctx.arc(px - pw / 2 + 8, py, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.fillText(label, px - pw / 2 + 14, py + 0.5);
    });

    // 3 Crisp Staggered Macro Thought Wisps
    MACRO_WISPS.forEach(wsp => {
      if (localT < wsp.start || localT > wsp.end) return;
      const aIn = smoothstep(wsp.start, wsp.start + 0.45, localT);
      const aOut = 1 - smoothstep(wsp.end - 0.55, wsp.end, localT);
      const wa = aIn * aOut;
      if (wa <= 0.02) return;
      const floatY = Math.sin(tSec * 1.4 + wsp.start * 2) * 2.5;
      const wx = wsp.anchorX, wy = wsp.anchorY + floatY;
      // Subtle leader line
      ctx.save();
      ctx.globalAlpha *= wa * 0.5;
      ctx.strokeStyle = wsp.dot; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(wx + wsp.w * 0.5, wy + 34); ctx.lineTo(wsp.targetX, wsp.targetY); ctx.stroke();
      ctx.restore();
      drawFrostedCard(ctx, wx, wy, wsp.w, 40, 10, `${wsp.dot}44`, wa);
      ctx.save();
      ctx.globalAlpha *= wa;
      ctx.fillStyle = wsp.dot;
      ctx.beginPath(); ctx.arc(wx + 12, wy + 13, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.font = `700 9.8px ${FONT_SANS}`;
      ctx.fillStyle = wsp.dot; ctx.textBaseline = 'middle';
      ctx.fillText(zh ? wsp.tagZh : wsp.tagEn, wx + 19, wy + 13.5);
      ctx.font = `560 10.6px ${FONT_SANS}`;
      ctx.fillStyle = '#0F172A';
      ctx.fillText(zh ? wsp.textZh : wsp.textEn, wx + 10, wy + 28.5);
      ctx.restore();
    });

    ctx.restore();
  }

  // Helper: Draw expressive mini architectural resident inside a Meso cutaway room
  function drawCutawayPerson(ctx, x, y, coat, hair, skin, tSec, seed, speaking) {
    const bob = Math.sin(tSec * 2.3 + seed) * 0.9;
    const headBob = speaking ? Math.sin(tSec * 7 + seed) * 1.1 : 0;
    ctx.save();
    // Contact shadow
    ctx.fillStyle = 'rgba(15,23,42,0.12)';
    ctx.beginPath(); ctx.ellipse(x, y, 7, 2.4, 0, 0, Math.PI * 2); ctx.fill();
    // Legs
    ctx.fillStyle = '#334155';
    ctx.fillRect(x - 4, y - 10, 3, 10);
    ctx.fillRect(x + 1, y - 10, 3, 10);
    // Torso
    ctx.fillStyle = coat;
    roundRectPath(ctx, x - 6, y - 24 + bob, 12, 16, 4); ctx.fill();
    // Head
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(x, y - 30 + bob + headBob, 6.2, 0, Math.PI * 2); ctx.fill();
    // Hair cap
    ctx.fillStyle = hair;
    ctx.beginPath(); ctx.arc(x, y - 32 + bob + headBob, 6.3, Math.PI, Math.PI * 2); ctx.fill();
    // Eyes
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(x - 2.6, y - 30 + bob + headBob, 1.4, 1.6);
    ctx.fillRect(x + 1.2, y - 30 + bob + headBob, 1.4, 1.6);
    if (speaking) {
      const p = (tSec * 2.2 + seed) % 1;
      ctx.strokeStyle = `rgba(29, 78, 216, ${(0.55 * (1 - p)).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(x, y - 30, 8 + p * 7, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function renderMeso(ctx, tSec, localT, nowMs, alpha, peelProgress) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    const zh = isZh();

    if (HERO.mesoLayer) ctx.drawImage(HERO.mesoLayer, 0, 0, SW, SH);

    // Gentle drifting sky clouds behind tower
    drawCloud(ctx, ((tSec * 6 + 60) % 860) - 60, 56, 0.72, 0.72);
    drawCloud(ctx, ((tSec * 4.5 + 560) % 860) - 60, 82, 0.85, 0.65);

    // Animated Glass Elevator Car gliding smoothly between 1F–4F
    const elPhase = (Math.sin(tSec * 0.52) * 0.5 + 0.5);
    const elY = lerp(BLD.y + 324, BLD.y + 24, easeInOutCubic(elPhase));
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
    ctx.strokeStyle = '#1D4ED8'; ctx.lineWidth = 1.3;
    roundRectPath(ctx, BLD.shaftX + 8, elY, BLD.shaftW - 16, 42, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#DBEAFE';
    ctx.fillRect(BLD.shaftX + 12, elY + 8, BLD.shaftW - 24, 22);
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(BLD.shaftX + 16, elY + 3, BLD.shaftW - 32, 3);
    // Tiny silhouette riding elevator
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.arc(BLD.shaftX + 27, elY + 19, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(BLD.shaftX + 23.5, elY + 23, 7, 9);
    ctx.restore();

    // Subtle resident watering on rooftop garden
    drawCutawayPerson(ctx, BLD.x + 190, BLD.y - 6, '#5E7C6D', '#292524', '#F5D2B8', tSec, 1.2, false);

    // Expressive residents inside all 6 cutaway units + ground floor lobby/café
    const unitPeople = [
      { id: '4F-A', ppl: [[198, 162, '#334155', '#0F172A', '#F5D2B8', 0.2], [250, 162, '#3B6491', '#27272A', '#EDC19E', 1.4]] },
      { id: '4F-B', ppl: [[494, 162, '#E8B8BC', '#3B2F2F', '#F5D2B8', 2.1], [548, 162, '#0F766E', '#1E293B', '#E0AE87', 0.8]] },
      { id: '3F-A', ppl: [[172, 262, '#8B6F5C', '#CBD5E1', '#F5D2B8', 0.5], [218, 262, '#1E3A5F', '#0F172A', '#F2C9AC', 1.7], [268, 262, '#C87A62', '#292524', '#F5D2B8', 2.8]] },
      { id: '3F-B', ppl: [[488, 262, '#7C6F64', '#CBD5E1', '#EDC19E', 1.9], [542, 262, '#64748B', '#E2E8F0', '#F5D2B8', 3.1]] },
      { id: '2F-A', ppl: [[224, 362, '#B45309', '#1E293B', '#F5D2B8', 0.9], [284, 362, '#334155', '#292524', '#E0AE87', 2.4]] },
      { id: '2F-B', ppl: [[498, 362, '#1D4ED8', '#27272A', '#F5D2B8', 1.5], [548, 362, '#5E7C6D', '#3F2D21', '#EDC19E', 2.9]] },
      { id: '1F', ppl: [[274, 460, '#0F766E', '#292524', '#F5D2B8', 0.4], [322, 460, '#C87A62', '#3B2F2F', '#EDC19E', 1.8], [412, 460, '#1D4ED8', '#1C1917', '#E0AE87', 3.0], [506, 460, '#475569', '#0F172A', '#F2C9AC', 2.2]] },
    ];
    unitPeople.forEach(group => {
      const unit = MESO_UNITS.find(u => u.id === group.id);
      const isActive = unit && localT >= unit.thoughtStart && localT <= (unit.thoughtStart + unit.thoughtDur);
      group.ppl.forEach((p, idx) => {
        drawCutawayPerson(ctx, p[0], p[1], p[2], p[3], p[4], tSec, p[5], isActive && idx === 0);
      });
    });

    // Subtle unit badges (top-left of every room) + hover/focus architectural highlight
    MESO_UNITS.forEach(u => {
      const isFocus = !!u.focus;
      const isHov = HERO.hovered && HERO.hovered.type === 'unit' && HERO.hovered.data.id === u.id;
      if (isFocus) {
        const pulse = 0.55 + Math.sin(tSec * 3.2) * 0.25;
        ctx.save();
        ctx.strokeStyle = `rgba(217, 119, 6, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 2.4;
        roundRectPath(ctx, u.x + 1, u.y + 1, u.w - 2, u.h - 2, 3);
        ctx.stroke();
        // Corner camera reticle brackets preparing for Zoom 2→3!
        ctx.strokeStyle = '#B45309'; ctx.lineWidth = 2.6;
        const m = 11;
        ctx.beginPath();
        ctx.moveTo(u.x + 5, u.y + 5 + m); ctx.lineTo(u.x + 5, u.y + 5); ctx.lineTo(u.x + 5 + m, u.y + 5);
        ctx.moveTo(u.x + u.w - 5 - m, u.y + 5); ctx.lineTo(u.x + u.w - 5, u.y + 5); ctx.lineTo(u.x + u.w - 5, u.y + 5 + m);
        ctx.moveTo(u.x + 5, u.y + u.h - 5 - m); ctx.lineTo(u.x + 5, u.y + u.h - 5); ctx.lineTo(u.x + 5 + m, u.y + u.h - 5);
        ctx.moveTo(u.x + u.w - 5 - m, u.y + u.h - 5); ctx.lineTo(u.x + u.w - 5, u.y + u.h - 5); ctx.lineTo(u.x + u.w - 5, u.y + u.h - 5 - m);
        ctx.stroke();
        ctx.restore();
      }
      if (isHov) {
        ctx.save();
        ctx.strokeStyle = '#1D4ED8';
        ctx.lineWidth = 2.2;
        roundRectPath(ctx, u.x + 1, u.y + 1, u.w - 2, u.h - 2, 3);
        ctx.stroke();
        ctx.restore();
      }
      // Small translucent unit plaque
      const lbl = u.id === '1F' ? (zh ? '1F · 便利店与门厅' : '1F · Market & Lobby') : u.id + (isFocus ? (zh ? ' [聚焦户]' : ' [Focus]') : '');
      ctx.font = `700 9px ${FONT_MONO}`;
      const tw = ctx.measureText(lbl).width;
      ctx.fillStyle = isFocus ? 'rgba(254, 243, 199, 0.94)' : 'rgba(255, 255, 255, 0.88)';
      ctx.strokeStyle = isFocus ? 'rgba(180, 83, 9, 0.40)' : 'rgba(15, 23, 42, 0.10)';
      ctx.lineWidth = 0.8;
      roundRectPath(ctx, u.x + 7, u.y + 6, tw + 10, 15, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isFocus ? '#B45309' : '#334155';
      ctx.textBaseline = 'middle';
      ctx.fillText(lbl, u.x + 12, u.y + 14);
    });

    // Cross-floor glowing social-tie arcs with travelling beads & relation pills
    MESO_TIES.forEach(tie => {
      const a = MESO_UNITS.find(u => u.id === tie.from);
      const b = MESO_UNITS.find(u => u.id === tie.to);
      if (!a || !b) return;
      const ax = a.x + a.w * 0.5, ay = a.y + a.h * 0.45;
      const bx = b.x + b.w * 0.5, by = b.y + b.h * 0.45;
      const mx = (ax + bx) * 0.5 + tie.arch;
      const my = (ay + by) * 0.5 - 16;
      const u = (tSec * 0.36 + tie.phase) % 1;
      const fade = Math.sin(u * Math.PI);
      const baseA = ctx.globalAlpha;
      ctx.save();
      ctx.strokeStyle = tie.color;
      ctx.globalAlpha = baseA * (0.16 + 0.48 * fade);
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke();
      ctx.setLineDash([]);
      const mu = 1 - u;
      const px = mu * mu * ax + 2 * mu * u * mx + u * u * bx;
      const py = mu * mu * ay + 2 * mu * u * my + u * u * by;
      ctx.globalAlpha = baseA * (0.35 + 0.65 * fade);
      ctx.fillStyle = tie.color;
      ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill();
      // Subtle relation label when arc peaks
      if (fade > 0.72) {
        const lbl = zh ? tie.labelZh : tie.labelEn;
        ctx.font = `600 9px ${FONT_SANS}`;
        const tw = ctx.measureText(lbl).width;
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        roundRectPath(ctx, mx - tw / 2 - 5, my - 7, tw + 10, 14, 7); ctx.fill();
        ctx.fillStyle = tie.color; ctx.textBaseline = 'middle';
        ctx.fillText(lbl, mx - tw / 2, my + 0.5);
      }
      ctx.restore();
    });

    // Building Title Eyebrow (minimal architectural sheet caption)
    ctx.save();
    ctx.font = `700 10.5px ${FONT_SANS}`;
    ctx.fillStyle = '#0F172A'; ctx.textBaseline = 'middle';
    const title = zh ? '星河雅苑 Tower A · 建筑剖面与跨楼层社会网络' : 'Starlight Tower A · Architectural Cutaway & Floor Ties';
    const tw0 = ctx.measureText(title).width;
    drawFrostedCard(ctx, (SW - tw0 - 30) * 0.5, 488, tw0 + 30, 24, 12, 'rgba(15,23,42,0.10)', 0.94);
    ctx.fillStyle = '#B45309'; ctx.beginPath(); ctx.arc((SW - tw0 - 30) * 0.5 + 12, 500, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0F172A'; ctx.fillText(title, (SW - tw0 - 30) * 0.5 + 20, 500.5);
    ctx.restore();

    // Time-Sequenced Staggered Thought Bubbles across the 6 cutaway units + 1F
    MESO_UNITS.forEach(u => {
      if (localT < u.thoughtStart || localT > u.thoughtStart + u.thoughtDur) return;
      const aIn = smoothstep(u.thoughtStart, u.thoughtStart + 0.35, localT);
      const aOut = 1 - smoothstep(u.thoughtStart + u.thoughtDur - 0.45, u.thoughtStart + u.thoughtDur, localT);
      const ba = aIn * aOut;
      if (ba <= 0.02) return;
      const bw = u.focus ? 228 : 206;
      const bh = 42;
      const bx = clamp(u.x + (u.id === '1F' ? 140 : (u.x < 300 ? 10 : u.w - bw - 8)), 16, SW - bw - 16);
      const by = u.id === '1F'
        ? u.y - 46
        : ((u.id === '4F-A' || u.id === '4F-B') ? u.y + 24 : Math.max(24, u.y - 38));
      drawFrostedCard(ctx, bx, by, bw, bh, 10, `${u.dot}55`, ba);
      ctx.save();
      ctx.globalAlpha *= ba;
      ctx.fillStyle = u.dot;
      ctx.beginPath(); ctx.arc(bx + 11, by + 13, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.font = `700 9.5px ${FONT_SANS}`;
      ctx.fillStyle = u.dot; ctx.textBaseline = 'middle';
      ctx.fillText(`${zh ? u.roleZh : u.roleEn} · ${zh ? u.chipZh : u.chipEn}`, bx + 18, by + 13.5);
      ctx.font = `560 10.2px ${FONT_SANS}`;
      ctx.fillStyle = '#0F172A';
      ctx.fillText(zh ? u.quoteZh : u.quoteEn, bx + 10, by + 29);
      ctx.restore();
    });

    // Subtle peel-open blueprint sweep line during Transition 1→2
    if (peelProgress !== undefined && peelProgress > 0 && peelProgress < 1) {
      const sy = BLD.y + peelProgress * BLD.h;
      ctx.save();
      ctx.strokeStyle = `rgba(29, 78, 216, ${(Math.sin(peelProgress * Math.PI) * 0.65).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(BLD.x - 16, sy); ctx.lineTo(BLD.x + BLD.w + 16, sy); ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  // Helper: Draw warm Studio-Ghibli inspired family character in Unit 3F-A
  function drawFamilyMember(ctx, m, tSec, activeStepIdx, isHovered) {
    const breath = Math.sin(tSec * 2.1 + m.x * 0.05) * 1.4;
    const nod = (activeStepIdx === 3 || (activeStepIdx === 1 && m.id !== 'siqi') || (activeStepIdx === 2 && m.id !== 'mother'))
      ? Math.sin(tSec * 5.2 + m.x) * 1.6 : 0;
    const blink = (Math.sin(tSec * 0.9 + m.x * 0.07) > 0.96);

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
    // Subtle hover or active-stage luminous floor aura
    if (isHovered || (activeStepIdx === 3 && !isHovered)) {
      ctx.strokeStyle = isHovered ? '#1D4ED8' : 'rgba(5, 150, 105, 0.45)';
      ctx.lineWidth = isHovered ? 2.2 : 1.6;
      ctx.beginPath(); ctx.ellipse(m.x, m.y + 42, 30, 10, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // Wooden chair back
    ctx.fillStyle = '#7C5A3D';
    roundRectPath(ctx, m.x - 21, m.y - 2, 42, 46, 6); ctx.fill();
    ctx.fillStyle = '#9A724E';
    roundRectPath(ctx, m.x - 18, m.y + 2, 36, 38, 4); ctx.fill();

    // Torso & shoulders
    ctx.fillStyle = sweater;
    roundRectPath(ctx, m.x - 20, m.y + 10 + breath * 0.5, 40, 36, 14); ctx.fill();
    ctx.fillStyle = collar;
    ctx.beginPath(); ctx.moveTo(m.x - 7, m.y + 10 + breath * 0.5); ctx.lineTo(m.x, m.y + 21 + breath * 0.5); ctx.lineTo(m.x + 7, m.y + 10 + breath * 0.5); ctx.closePath(); ctx.fill();

    // Neck & head
    const hy = m.y - 12 + breath * 0.4 + nod;
    ctx.fillStyle = skin;
    ctx.fillRect(m.x - 5, hy + 12, 10, 10);
    ctx.beginPath(); ctx.arc(m.x, hy, 18.5, 0, Math.PI * 2); ctx.fill();

    // Soft blush cheeks
    ctx.fillStyle = 'rgba(226, 138, 122, 0.34)';
    ctx.beginPath(); ctx.ellipse(m.x - 10, hy + 4, 4, 2.2, 0, 0, Math.PI * 2); ctx.ellipse(m.x + 10, hy + 4, 4, 2.2, 0, 0, Math.PI * 2); ctx.fill();

    // Expressive hair silhouettes
    ctx.fillStyle = hair;
    if (m.id === 'mother') {
      ctx.beginPath(); ctx.arc(m.x, hy - 20, 8.5, 0, Math.PI * 2); ctx.fill(); // cozy bun
      ctx.beginPath(); ctx.arc(m.x, hy - 4, 19, Math.PI * 0.96, Math.PI * 2.04); ctx.fill();
    } else if (m.id === 'siqi') {
      ctx.beginPath(); ctx.arc(m.x + 12, hy + 4, 9, 0, Math.PI * 2); ctx.fill(); // soft side ponytail
      ctx.beginPath(); ctx.arc(m.x, hy - 4, 19.5, Math.PI * 0.94, Math.PI * 2.06); ctx.fill();
      ctx.fillStyle = hair; ctx.beginPath(); ctx.moveTo(m.x - 18, hy - 2); ctx.quadraticCurveTo(m.x - 6, hy - 14, m.x + 6, hy - 8); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(m.x, hy - 5, 19, Math.PI * 0.94, Math.PI * 2.06); ctx.fill();
      ctx.fillRect(m.x - 18, hy - 6, 6, 10); ctx.fillRect(m.x + 12, hy - 6, 6, 10);
    }

    // Eyes & glasses
    if (blink) {
      ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(m.x - 9, hy + 1); ctx.lineTo(m.x - 4, hy + 1); ctx.moveTo(m.x + 4, hy + 1); ctx.lineTo(m.x + 9, hy + 1); ctx.stroke();
    } else {
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.arc(m.x - 6.5, hy + 1, 2.0, 0, Math.PI * 2); ctx.arc(m.x + 6.5, hy + 1, 2.0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(m.x - 7.1, hy + 0.3, 0.7, 0, Math.PI * 2); ctx.arc(m.x + 5.9, hy + 0.3, 0.7, 0, Math.PI * 2); ctx.fill();
    }
    if (m.id === 'mingyuan' || m.id === 'mother') {
      ctx.strokeStyle = m.id === 'mother' ? '#7C624A' : '#1E293B';
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(m.x - 6.5, hy + 1, 5.1, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(m.x + 6.5, hy + 1, 5.1, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(m.x - 1.4, hy + 1); ctx.lineTo(m.x + 1.4, hy + 1); ctx.stroke();
    }
    // Gentle mouth
    ctx.strokeStyle = '#8C5A4C'; ctx.lineWidth = 1.3;
    ctx.beginPath();
    if (activeStepIdx === 1 && m.id === 'mother') {
      ctx.arc(m.x, hy + 9, 3, Math.PI * 1.15, Math.PI * 1.85);
    } else {
      ctx.arc(m.x, hy + 6, 4.2, Math.PI * 0.18, Math.PI * 0.82);
    }
    ctx.stroke();

    // Active speaking glow dot beside head
    if (isSpeaking) {
      const p = (tSec * 2.1 + m.x * 0.02) % 1;
      const dotCol = activeStepIdx === 3 ? '#059669' : (activeStepIdx === 1 ? '#B45309' : '#1D4ED8');
      ctx.strokeStyle = dotCol; ctx.globalAlpha *= (0.75 * (1 - p));
      ctx.lineWidth = 1.8;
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

    const { x, y, w, h, winX, winY, winW, winH } = MICRO_ROOM;

    // Determine active cognitive step (0..3)
    let activeStep = 0;
    for (let i = 0; i < MICRO_STEPS.length; i++) {
      if (localT >= MICRO_STEPS[i].start) activeStep = i;
    }

    // Swaying sheer linen curtains & leaves inside clipped room interior
    ctx.save();
    roundRectPath(ctx, x, y, w, h, 10); ctx.clip();

    // Tiny animated clock hands on wall
    const clkX = 196, clkY = 104;
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(clkX, clkY, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(clkX, clkY); ctx.lineTo(clkX + 5, clkY - 3); ctx.stroke();
    ctx.strokeStyle = '#1D4ED8'; ctx.lineWidth = 1.1;
    const secAng = tSec * 0.85 - Math.PI / 2;
    ctx.beginPath(); ctx.moveTo(clkX, clkY); ctx.lineTo(clkX + Math.cos(secAng) * 8.5, clkY + Math.sin(secAng) * 8.5); ctx.stroke();

    // Gentle breeze curtains flanking window
    const sway = Math.sin(tSec * 1.4) * 3.5;
    ctx.fillStyle = 'rgba(255, 253, 248, 0.72)';
    ctx.beginPath(); ctx.moveTo(winX - 4, winY - 4); ctx.lineTo(winX + 24, winY - 4);
    ctx.quadraticCurveTo(winX + 16 + sway, winY + winH * 0.55, winX + 22 + sway * 1.4, winY + winH + 12);
    ctx.lineTo(winX - 4, winY + winH + 12); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(winX + winW + 4, winY - 4); ctx.lineTo(winX + winW - 22, winY - 4);
    ctx.quadraticCurveTo(winX + winW - 14 + sway, winY + winH * 0.55, winX + winW - 20 + sway * 1.4, winY + winH + 12);
    ctx.lineTo(winX + winW + 4, winY + winH + 12); ctx.closePath(); ctx.fill();

    // Fiddle-leaf fig swaying leaves
    const leafSway = Math.sin(tSec * 1.7) * 2.2;
    [[-16, -24, 14, 9, -0.5], [14, -22, 13, 8, 0.55], [-10, -44, 13, 9, -0.3], [12, -46, 12, 8, 0.35], [0, -58, 12, 10, 0]].forEach(([dx, dy, rx, ry, rot]) => {
      ctx.save();
      ctx.translate(396 + dx + leafSway, 330 + dy); ctx.rotate(rot);
      ctx.fillStyle = dx < 0 ? '#537E63' : '#6A9776';
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Warm golden pendant lamp light cone breathing subtly
    const coneA = 0.25 + Math.sin(tSec * 1.2) * 0.03;
    const cone = ctx.createRadialGradient(222, 165, 8, 222, 290, 175);
    cone.addColorStop(0, `rgba(254, 243, 199, ${coneA.toFixed(3)})`);
    cone.addColorStop(1, 'rgba(254, 243, 199, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath(); ctx.moveTo(202, 160); ctx.lineTo(242, 160); ctx.lineTo(395, 420); ctx.lineTo(50, 420); ctx.closePath(); ctx.fill();

    // 3 Expressive Family Members behind/around the dining table
    drawFamilyMember(ctx, MICRO_MEMBERS[1], tSec, activeStep, HERO.hovered?.data?.id === 'mingyuan'); // center-back
    drawFamilyMember(ctx, MICRO_MEMBERS[0], tSec, activeStep, HERO.hovered?.data?.id === 'mother');   // left
    drawFamilyMember(ctx, MICRO_MEMBERS[2], tSec, activeStep, HERO.hovered?.data?.id === 'siqi');     // right

    // Round Oak Dining Table (in front of Mingyuan's torso)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.beginPath(); ctx.ellipse(222, 384, 92, 16, 0, 0, Math.PI * 2); ctx.fill();
    // Table legs
    ctx.fillStyle = '#7C5A3D';
    ctx.fillRect(156, 352, 8, 42); ctx.fillRect(280, 352, 8, 42); ctx.fillRect(218, 358, 8, 46);
    // Tabletop rim + wood surface
    ctx.fillStyle = '#8F6A47';
    ctx.beginPath(); ctx.ellipse(222, 352, 108, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#B88D60';
    ctx.beginPath(); ctx.ellipse(222, 346, 106, 31, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 248, 224, 0.25)';
    ctx.beginPath(); ctx.ellipse(208, 340, 62, 15, -0.1, 0, Math.PI * 2); ctx.fill();

    // 3 Porcelain Teacups + gentle animated steam curls
    [[166, 345], [272, 345], [238, 330]].forEach(([cx, cy], idx) => {
      ctx.fillStyle = '#FFFFFF';
      roundRectPath(ctx, cx - 5, cy - 6, 10, 8, 2); ctx.fill();
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 0.7; ctx.stroke();
      // Rising steam wisp
      const stP = (tSec * 0.7 + idx * 0.33) % 1;
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.72 * (1 - stP)).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.sin(stP * 6 + idx) * 2.5, cy - 9 - stP * 14);
      ctx.quadraticCurveTo(cx - Math.cos(stP * 5) * 3, cy - 15 - stP * 14, cx + 1, cy - 22 - stP * 14);
      ctx.stroke();
    });

    // Open household ledger notebook (illuminated in Step 03!)
    ctx.fillStyle = '#FAF8F5';
    roundRectPath(ctx, 196, 346, 38, 19, 2); ctx.fill();
    ctx.strokeStyle = activeStep === 2 ? '#0F766E' : '#94A3B8'; ctx.lineWidth = activeStep === 2 ? 1.5 : 0.8; ctx.stroke();
    ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(215, 346); ctx.lineTo(215, 365); ctx.stroke();
    ctx.fillStyle = activeStep === 2 ? '#0F766E' : '#64748B';
    ctx.fillRect(200, 351, 11, 2); ctx.fillRect(200, 356, 9, 2);
    ctx.fillRect(219, 351, 11, 2); ctx.fillRect(219, 356, 12, 2);

    // Glowing smartphone on table
    ctx.fillStyle = '#0F172A';
    roundRectPath(ctx, 184, 332, 16, 10, 2); ctx.fill();
    ctx.fillStyle = activeStep === 3 ? '#6EE7B7' : (activeStep === 0 ? '#93C5FD' : '#FEF3C7');
    ctx.fillRect(186, 334, 12, 6);

    // Step 01: Incoming notification rings from smartphone
    if (activeStep === 0) {
      for (let i = 0; i < 2; i++) {
        const p = (tSec * 1.4 + i * 0.5) % 1;
        ctx.strokeStyle = `rgba(29, 78, 216, ${(0.62 * (1 - p)).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(192, 337, 8 + p * 34, 0, Math.PI * 2); ctx.stroke();
      }
      drawFrostedCard(ctx, 146, 200, 148, 24, 12, 'rgba(29,78,216,0.35)', 0.96);
      ctx.font = `600 9.8px ${FONT_SANS}`; ctx.fillStyle = '#1D4ED8'; ctx.textBaseline = 'middle';
      ctx.fillText(zh ? '业主群 · 物价波动推送' : 'Group Chat · Price Alert', 160, 212.5);
    }

    // Step 02: Fast-thinking divergence mini speech bubbles
    if (activeStep === 1) {
      drawFrostedCard(ctx, 56, 214, 118, 26, 10, 'rgba(180,83,9,0.40)', 0.96);
      ctx.font = `600 9.6px ${FONT_SANS}`; ctx.fillStyle = '#B45309'; ctx.textBaseline = 'middle';
      ctx.fillText(zh ? '林母：先囤粮油？' : 'Mom: Stock up?', 67, 227.5);
      drawFrostedCard(ctx, 188, 198, 120, 26, 10, 'rgba(29,78,216,0.35)', 0.96);
      ctx.fillStyle = '#1D4ED8';
      ctx.fillText(zh ? '明远：先别信传言' : 'Lin: Verify first', 199, 211.5);
    }

    // Step 03: Rational S2 ledger badge floating warmly above table
    if (activeStep === 2) {
      drawFrostedCard(ctx, 114, 188, 216, 28, 10, 'rgba(15,118,110,0.42)', 0.97);
      ctx.fillStyle = '#0F766E'; ctx.beginPath(); ctx.arc(127, 202, 3, 0, Math.PI * 2); ctx.fill();
      ctx.font = `650 9.8px ${FONT_SANS}`; ctx.fillStyle = '#0F172A'; ctx.textBaseline = 'middle';
      ctx.fillText(zh ? '月入 ¥24,500 · 应急 11 月 · 达成共识' : '¥24.5k/mo · 11-mo buffer · Consensus', 135, 202.5);
    }

    // Step 04 OR manual click: Emerald-teal rational light arc shoots out the window!
    const clickAge = (nowMs - HERO.microManualPulseStart) / 1000;
    const beamActive = (activeStep === 3) || (clickAge >= 0 && clickAge < 2.1);
    if (beamActive) {
      const bu = (activeStep === 3)
        ? clamp((localT - 6.8) / 1.9, 0, 1)
        : clamp(clickAge / 1.9, 0, 1);
      const sx = 192, sy = 335;
      const ex = winX + winW * 0.62, ey = winY + winH * 0.42;
      const mx = 248, my = 188;
      ctx.save();
      ctx.strokeStyle = `rgba(5, 150, 105, ${(0.82 * Math.sin(clamp(bu, 0.05, 0.98) * Math.PI)).toFixed(3)})`;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const steps = 28;
      const maxS = Math.floor(steps * easeOutCubic(bu));
      for (let i = 0; i <= maxS; i++) {
        const f = i / steps;
        const mf = 1 - f;
        const px = mf * mf * sx + 2 * mf * f * mx + f * f * ex;
        const py = mf * mf * sy + 2 * mf * f * my + f * f * ey;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      // Glowing emerald head bead
      const hf = easeOutCubic(bu), mh = 1 - hf;
      const hx = mh * mh * sx + 2 * mh * hf * mx + hf * hf * ex;
      const hy = mh * mh * sy + 2 * mh * hf * my + hf * hf * ey;
      const hg = ctx.createRadialGradient(hx, hy, 1, hx, hy, 16);
      hg.addColorStop(0, 'rgba(16, 185, 129, 0.95)');
      hg.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.arc(hx, hy, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(hx, hy, 3.2, 0, Math.PI * 2); ctx.fill();
      // Out-the-window skyline ripple!
      if (bu > 0.65) {
        const rp = (bu - 0.65) / 0.35;
        ctx.strokeStyle = `rgba(5, 150, 105, ${(0.75 * (1 - rp)).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ex, ey, 6 + rp * 54, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }

    // Minimalist family member name pills on floor front
    ctx.font = `600 9.5px ${FONT_SANS}`; ctx.textBaseline = 'middle';
    MICRO_MEMBERS.forEach(m => {
      const nm = zh ? m.nameZh : m.nameEn;
      const tw = ctx.measureText(nm).width;
      const py = m.y + 104;
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.strokeStyle = 'rgba(15,23,42,0.12)'; ctx.lineWidth = 0.8;
      roundRectPath(ctx, m.x - tw / 2 - 8, py - 9, tw + 16, 18, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = m.dot; ctx.beginPath(); ctx.arc(m.x - tw / 2 - 1, py, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0F172A'; ctx.fillText(nm, m.x - tw / 2 + 5, py + 0.5);
    });

    ctx.restore(); // end room clip

    // Room caption pill
    const roomCap = zh ? '星河雅苑 3F-A · 家庭微观测验室 (悬停成员 / 点击窗外发散共识)' : 'Unit 3F-A · Household Micro Lab (Hover members · Click to ripple)';
    ctx.font = `600 10px ${FONT_SANS}`;
    const rcw = ctx.measureText(roomCap).width;
    drawFrostedCard(ctx, x + (w - rcw - 22) * 0.5, y + h + 14, rcw + 22, 23, 11.5, 'rgba(15,23,42,0.10)', 0.94);
    ctx.fillStyle = '#0F172A'; ctx.textBaseline = 'middle';
    ctx.fillText(roomCap, x + (w - rcw) * 0.5, y + h + 26);

    // RIGHT PANEL: Live 4-Stage Sequential Cognitive Thought Stream
    const panelX = 462, panelW = 266;
    const spineX = panelX + 12;
    const cardX = panelX + 30;
    const cardW = panelW - 30;

    // Header label
    ctx.font = `700 10.5px ${FONT_MONO}`;
    ctx.fillStyle = '#475569'; ctx.textBaseline = 'middle';
    ctx.fillText(zh ? 'SYSTEM 1 → 2 · 时序思维流' : 'SYSTEM 1 → 2 · THOUGHT STREAM', panelX, 60);

    // Spine base track
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.11)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(spineX, 98); ctx.lineTo(spineX, 426); ctx.stroke();

    // Animated active spine glow
    const spineFill = clamp(localT / 7.2, 0, 1);
    const sg = ctx.createLinearGradient(0, 98, 0, 426);
    sg.addColorStop(0, '#1D4ED8');
    sg.addColorStop(0.5, '#B45309');
    sg.addColorStop(1, '#059669');
    ctx.strokeStyle = sg; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(spineX, 98); ctx.lineTo(spineX, 98 + (426 - 98) * spineFill); ctx.stroke();

    let curY = 78;
    const heights = [76, 76, 108, 86];
    const gap = 12;

    MICRO_STEPS.forEach((step, idx) => {
      const ch = heights[idx];
      const revealed = localT >= step.start - 0.15;
      const isAct = idx === activeStep;
      const revealA = revealed ? smoothstep(step.start - 0.15, step.start + 0.35, localT) : 0.30;
      const lift = isAct ? -2 : 0;

      // Timeline node circle
      ctx.save();
      ctx.fillStyle = revealed ? (isAct ? step.accent : '#FFFFFF') : '#F1F5F9';
      ctx.strokeStyle = revealed ? step.accent : 'rgba(15,23,42,0.18)';
      ctx.lineWidth = isAct ? 2.4 : 1.6;
      ctx.beginPath(); ctx.arc(spineX, curY + 22, isAct ? 7.5 : 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (isAct) {
        const np = (tSec * 1.6) % 1;
        ctx.strokeStyle = step.accent; ctx.globalAlpha *= (0.55 * (1 - np));
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(spineX, curY + 22, 8 + np * 9, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();

    // 3. Soft glacial-white editorial card
      drawFrostedCard(
        ctx, cardX, curY + lift, cardW, ch, 11,
        isAct ? `${step.accent}88` : 'rgba(15, 23, 42, 0.08)',
        isAct ? 0.99 : Math.max(0.42, revealA * 0.92)
      );

      ctx.save();
      ctx.globalAlpha *= (isAct ? 1 : Math.max(0.45, revealA * 0.95));
      // Step num + Title + Tag pill
      ctx.font = `700 10px ${FONT_MONO}`;
      ctx.fillStyle = step.accent; ctx.textBaseline = 'middle';
      ctx.fillText(step.num, cardX + 12, curY + lift + 17);
      ctx.font = `700 11.8px ${FONT_SANS}`;
      ctx.fillStyle = '#0F172A';
      ctx.fillText(zh ? step.titleZh : step.titleEn, cardX + 32, curY + lift + 17);

      const tag = zh ? step.tagZh : step.tagEn;
      ctx.font = `600 9px ${FONT_SANS}`;
      const tgW = ctx.measureText(tag).width;
      ctx.fillStyle = `${step.accent}16`;
      roundRectPath(ctx, cardX + cardW - tgW - 20, curY + lift + 9, tgW + 10, 15, 7.5); ctx.fill();
      ctx.fillStyle = step.accent;
      ctx.fillText(tag, cardX + cardW - tgW - 15, curY + lift + 16.5);

      // Wrapped body copy
      ctx.font = `500 10.2px ${FONT_SANS}`;
      ctx.fillStyle = '#334155';
      const lines = wrapText(ctx, zh ? step.bodyZh : step.bodyEn, cardW - 24, !zh);
      lines.slice(0, idx === 2 ? 4 : 3).forEach((ln, li) => {
        ctx.fillText(ln, cardX + 12, curY + lift + 36 + li * 16.5);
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
      // Zoom 2.95× right into 星河雅苑 Tower A 3F (anchor: 194, 205)
      const sc1 = lerp(1, 2.95, e);
      const a1 = 1 - smoothstep(0.28, 0.84, u);
      if (a1 > 0.01) {
        ctx.save();
        ctx.translate(SW * 0.5, SH * 0.5); ctx.scale(sc1, sc1); ctx.translate(-194, -205);
        renderMacro(ctx, tSec, D_MACRO, nowMs, a1);
        ctx.restore();
      }
      const sc2 = lerp(0.58, 1.0, e);
      const a2 = smoothstep(0.26, 0.88, u);
      if (a2 > 0.01) {
        ctx.save();
        ctx.translate(SW * 0.5, SH * 0.5); ctx.scale(sc2, sc2); ctx.translate(-SW * 0.5, -SH * 0.5);
        renderMeso(ctx, tSec, 0.15, nowMs, a2, smoothstep(0.28, 0.94, u));
        ctx.restore();
      }
      // Subtle airy glacial veil at cross-dissolve midpoint
      const veil = Math.sin(u * Math.PI) * 0.24;
      ctx.fillStyle = `rgba(247, 248, 250, ${veil.toFixed(3)})`;
      ctx.fillRect(0, 0, SW, SH);
    } else if (kind === 't23') {
      // Zoom 2.55× straight into Unit 3F-A (center: 233, 223)
      const sc1 = lerp(1, 2.55, e);
      const a1 = 1 - smoothstep(0.28, 0.82, u);
      if (a1 > 0.01) {
        ctx.save();
        ctx.translate(SW * 0.5, SH * 0.5); ctx.scale(sc1, sc1); ctx.translate(-233, -223);
        renderMeso(ctx, tSec, D_MESO, nowMs, a1);
        ctx.restore();
      }
      const sc2 = lerp(0.68, 1.0, e);
      const a2 = smoothstep(0.28, 0.88, u);
      if (a2 > 0.01) {
        ctx.save();
        ctx.translate(SW * 0.5, SH * 0.5); ctx.scale(sc2, sc2); ctx.translate(-SW * 0.5, -SH * 0.5);
        renderMicro(ctx, tSec, 0.0, nowMs, a2);
        ctx.restore();
      }
      ctx.fillStyle = `rgba(255, 252, 245, ${(Math.sin(u * Math.PI) * 0.22).toFixed(3)})`;
      ctx.fillRect(0, 0, SW, SH);
    } else if (kind === 't31') {
      // Cinematic pull-back: Unit 3F-A → Tower A Cutaway ghost → Macro Metropolis + consensus ripple!
      const aMicro = 1 - smoothstep(0.0, 0.42, u);
      if (aMicro > 0.01) {
        const sM = lerp(1.0, 0.54, easeInOutCubic(clamp(u / 0.48, 0, 1)));
        ctx.save();
        ctx.translate(SW * 0.5, SH * 0.5); ctx.scale(sM, sM); ctx.translate(-SW * 0.5, -SH * 0.5);
        renderMicro(ctx, tSec, D_MICRO, nowMs, aMicro);
        ctx.restore();
      }
      const aMeso = Math.sin(clamp((u - 0.14) / 0.60, 0, 1) * Math.PI) * 0.62;
      if (aMeso > 0.01) {
        const sB = lerp(1.48, 0.58, clamp((u - 0.14) / 0.60, 0, 1));
        ctx.save();
        ctx.translate(SW * 0.5, SH * 0.5); ctx.scale(sB, sB); ctx.translate(-SW * 0.5, -SH * 0.5);
        renderMeso(ctx, tSec, 3.0, nowMs, aMeso);
        ctx.restore();
      }
      const aMacro = smoothstep(0.45, 0.96, u);
      if (aMacro > 0.01) {
        const sC = lerp(1.75, 1.0, easeOutCubic(clamp((u - 0.42) / 0.58, 0, 1)));
        ctx.save();
        ctx.translate(SW * 0.5, SH * 0.5); ctx.scale(sC, sC); ctx.translate(-194 + lerp(0, 194 - SW * 0.5, clamp((u - 0.42) / 0.58, 0, 1)), -205 + lerp(0, 205 - SH * 0.5, clamp((u - 0.42) / 0.58, 0, 1)));
        renderMacro(ctx, tSec, 0.2, nowMs, aMacro);
        ctx.restore();
      }
      if (u > 0.64 && (nowMs - HERO.consensusWaveStart) > 4000) {
        HERO.consensusWaveStart = nowMs;
      }
    }
  }

  // ---------- 13. HIT TESTING & RICH ATTRIBUTE TOOLTIP ----------
  function toStageCoords(cx, cy) {
    return {
      x: (cx - HERO.stageX) / HERO.stageScale,
      y: (cy - HERO.stageY) / HERO.stageScale,
    };
  }

  function updateHover() {
    if (!HERO.mouse.active) { HERO.hovered = null; updateTooltip(); return; }
    const st = resolveSceneState(HERO.timelineT);
    if (st.mode === 't12' || st.mode === 't23' || st.mode === 't31' || st.mode === 'manual') {
      HERO.hovered = null; updateTooltip(); return;
    }
    const p = toStageCoords(HERO.mouse.x, HERO.mouse.y);
    HERO.mouse.sx = p.x; HERO.mouse.sy = p.y;
    let hit = null;

    if (st.mode === 'macro') {
      // Check citizen hover first (tiny crisp inspectable agents!)
      let bestC = null, bestD = 18;
      for (let i = HERO.citizens.length - 1; i >= 0; i--) {
        const c = HERO.citizens[i];
        const d = Math.hypot(c.x - p.x, (c.y - 11) - p.y);
        if (d < bestD) { bestD = d; bestC = c; }
      }
      if (bestC) {
        hit = { type: 'citizen', data: bestC, sx: bestC.x, sy: bestC.y - 18 };
      } else {
        // Check 5 major landmarks
        for (let i = LANDMARKS.length - 1; i >= 0; i--) {
          const lm = LANDMARKS[i];
          if (p.x >= lm.hx && p.x <= lm.hx + lm.hw && p.y >= lm.hy && p.y <= lm.hy + lm.hh) {
            hit = { type: 'landmark', data: lm, sx: p.x, sy: p.y };
            break;
          }
        }
      }
    } else if (st.mode === 'meso') {
      for (let i = 0; i < MESO_UNITS.length; i++) {
        const u = MESO_UNITS[i];
        if (p.x >= u.x && p.x <= u.x + u.w && p.y >= u.y && p.y <= u.y + u.h) {
          hit = { type: 'unit', data: u, sx: u.x + u.w * 0.5, sy: u.y + 18 };
          break;
        }
      }
    } else if (st.mode === 'micro') {
      for (let i = 0; i < MICRO_MEMBERS.length; i++) {
        const m = MICRO_MEMBERS[i];
        if (Math.hypot(p.x - m.x, p.y - m.y) < m.r) {
          hit = { type: 'member', data: m, sx: m.x, sy: m.y - 16 };
          break;
        }
      }
    }

    HERO.hovered = hit;
    if (HERO.canvas) HERO.canvas.style.cursor = hit ? 'pointer' : 'pointer';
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
      title = zh ? lm.zh : lm.en;
      badge = zh ? lm.badgeZh : lm.badgeEn;
      tone = lm.tone;
      sub = zh ? `${lm.roleZh} · ${lm.scaleZh}` : `${lm.roleEn} · ${lm.scaleEn}`;
      bars = makeBarRow(zh ? '风险厌恶' : 'Risk Aversion', lm.risk, '#B45309') +
        makeBarRow(zh ? '机构信任' : 'Inst. Trust', lm.trust, '#0F766E') +
        makeBarRow(zh ? '慢思考 S2' : 'System 2', lm.s2, '#1D4ED8');
      thought = zh ? lm.thoughtZh : lm.thoughtEn;
      cta = zh ? lm.ctaZh : lm.ctaEn;
    } else if (h.type === 'citizen') {
      const c = h.data;
      const hubNamesZh = { residential: '星河雅苑', civic: '医院政务', cbd: 'CBD 职场', plaza: '议事广场', market: '烟火商圈', bridge: '景观水桥' };
      const hubNamesEn = { residential: 'Starlight Apts', civic: 'Civic & Clinic', cbd: 'CBD Tower', plaza: 'Public Square', market: 'Market Café', bridge: 'Canal Bridge' };
      title = zh ? `${c.roleZh} · ${c.age}岁` : `${c.roleEn} · Age ${c.age}`;
      badge = c.sys;
      tone = c.sys === 'System 2' ? 'cobalt' : 'teal';
      sub = zh
        ? `宏观漫步市民 · 当前位于${hubNamesZh[c.curHub] || '城市主干道'}`
        : `Roaming citizen · Near ${hubNamesEn[c.curHub] || 'Main Avenue'}`;
      bars = makeBarRow(zh ? '慢思考比例' : 'S2 Ratio', c.sys === 'System 2' ? 0.78 : 0.36, '#1D4ED8');
      thought = zh ? '点击任意地标下钻至楼宇剖面' : 'Click any landmark to dive inside Tower A';
    } else if (h.type === 'unit') {
      const u = h.data;
      title = `${u.id} · ${zh ? u.roleZh : u.roleEn}`;
      badge = zh ? u.badgeZh : u.badgeEn;
      tone = u.tone;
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
      title = zh ? m.nameZh : m.nameEn;
      badge = zh ? m.badgeZh : m.badgeEn;
      tone = m.tone;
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

  // ---------- 14. MAIN FRAME LOOP ----------
  function stepSim(dt) {
    // Advance gliding Macro trams
    HERO.trams.forEach(tr => {
      tr.u += tr.speed * tr.dir * dt;
      if (tr.u >= 0.98) { tr.u = 0.98; tr.dir = -1; }
      if (tr.u <= 0.02) { tr.u = 0.02; tr.dir = 1; }
    });
    // Advance 72 Macro citizens
    for (let i = 0; i < HERO.citizens.length; i++) {
      const c = HERO.citizens[i];
      if (c.glow > 0) c.glow = Math.max(0, c.glow - dt * 0.65);
      if (c.state === 'chat') {
        c.wait -= dt;
        if (c.wait <= 0) {
          const h = c.hubs[Math.floor(Math.random() * c.hubs.length)];
          c.tgtHub = h.id;
          c.tx = clamp(h.x + (Math.random() - 0.5) * h.rx * 1.45, 54, 706);
          c.ty = clamp(h.y + (Math.random() - 0.5) * h.ry * 1.45, 186, 462);
          c.state = 'walk';
        }
      } else {
        const dx = c.tx - c.x, dy = c.ty - c.y;
        const d = Math.hypot(dx, dy);
        if (d < 4) {
          c.curHub = c.tgtHub;
          c.state = 'chat';
          c.wait = 1.8 + Math.random() * 4.2;
        } else {
          const step = Math.min(d, c.speed * dt);
          c.x += (dx / d) * step;
          c.y += (dy / d) * step;
          if (Math.abs(dx) > 0.15) c.facing = dx >= 0 ? 1 : -1;
          c.phase = (c.phase + dt * c.speed * 0.24) % 4;
        }
      }
    }
    HERO.ripples = HERO.ripples.filter(rp => (performance.now() - rp.start) < rp.dur);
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

    // 1. Subtle edge-to-edge Glacial Canvas background wash
    const bgGrad = ctx.createRadialGradient(W * 0.72, H * 0.48, 30, W * 0.65, H * 0.50, W * 0.68);
    bgGrad.addColorStop(0, '#EEF4FB');
    bgGrad.addColorStop(0.58, '#F5F7FA');
    bgGrad.addColorStop(1, '#F7F8FA');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Delicate architectural dot drafting grid across canvas
    ctx.fillStyle = 'rgba(15, 23, 42, 0.035)';
    const gStep = 28;
    for (let gx = HERO.mobile ? gStep : Math.floor(W * 0.36 / gStep) * gStep; gx < W; gx += gStep) {
      for (let gy = gStep; gy < H; gy += gStep) {
        ctx.fillRect(gx, gy, 1.3, 1.3);
      }
    }

    // 2. Transform into right-side focal virtual stage (760×540)
    const st = resolveSceneState(HERO.timelineT);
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
        const aOut = 1 - easeInOutCubic(st.u);
        const aIn = easeInOutCubic(st.u);
        const drawByIdx = (idx, a) => {
          if (idx === 0) renderMacro(ctx, tSec, 1.2, nowMs, a);
          else if (idx === 1) renderMeso(ctx, tSec, 3.0, nowMs, a);
          else renderMicro(ctx, tSec, 4.6, nowMs, a);
        };
        drawByIdx(st.from, aOut);
        drawByIdx(st.to, aIn);
      }
      updateControllerProgress(st.to, 0);
    }
    ctx.restore();

    // 3. Soft glacial-white left gradient veil so left editorial headline stays 100% razor legible
    if (HERO.mobile) {
      const mGrad = ctx.createLinearGradient(0, 0, 0, H * 0.44);
      mGrad.addColorStop(0, '#F7F8FA');
      mGrad.addColorStop(0.76, 'rgba(247, 248, 250, 0.90)');
      mGrad.addColorStop(1, 'rgba(247, 248, 250, 0)');
      ctx.fillStyle = mGrad;
      ctx.fillRect(0, 0, W, H * 0.44);
    } else {
      const veilEnd = Math.min(W * 0.50, HERO.stageX + 36);
      const lGrad = ctx.createLinearGradient(0, 0, veilEnd, 0);
      lGrad.addColorStop(0, '#F7F8FA');
      lGrad.addColorStop(0.72, 'rgba(247, 248, 250, 0.93)');
      lGrad.addColorStop(1, 'rgba(247, 248, 250, 0)');
      ctx.fillStyle = lGrad;
      ctx.fillRect(0, 0, veilEnd, H);
    }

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
      // Clicking any landmark dives straight into Meso cutaway!
      const hitLm = LANDMARKS.find(lm => p.x >= lm.hx && p.x <= lm.hx + lm.hw && p.y >= lm.hy && p.y <= lm.hy + lm.hh);
      if (hitLm) {
        setScale(1);
        return;
      }
      HERO.ripples.push({ x: p.x, y: p.y, start: now, dur: 1400 });
      HERO.citizens.forEach(c => {
        if (Math.hypot(c.x - p.x, c.y - p.y) < 120) c.glow = 1.0;
      });
      if (REDUCED_MOTION || HERO.paused) drawFrame(now, 0.001);
    } else if (st.mode === 'meso') {
      // Clicking any cutaway unit dives straight into Unit 3F-A Micro!
      const hitU = MESO_UNITS.find(u => p.x >= u.x && p.x <= u.x + u.w && p.y >= u.y && p.y <= u.y + u.h);
      if (hitU) {
        setScale(2);
        return;
      }
    } else if (st.mode === 'micro') {
      // Clicking anywhere triggers emerald cognitive ripple out the window!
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

    // Hide top-right legend pill & hint cleanly
    const leg = stage.querySelector('.cluster-legend');
    if (leg) leg.style.display = 'none';
    const hint = document.getElementById('v15HeroHint');
    if (hint) hint.style.display = 'none';

    // Cleanly stop any prior loop & clone canvas to drop legacy listeners
    if (typeof window.stopIntroCanvasLoop === 'function') {
      try { window.stopIntroCanvasLoop(); } catch (_) {}
    }
    const freshCanvas = oldCanvas.cloneNode(false);
    freshCanvas.id = 'introCanvas';
    oldCanvas.parentNode.replaceChild(freshCanvas, oldCanvas);

    // Public global lifecycle hooks (100% compatible with index.html)
    window.buildDenseSocietyCanvas = buildWorld;
    window.drawSocietyFrame = () => drawFrame(performance.now(), 0.001);
    window.startIntroCanvasLoop = startLoop;
    window.stopIntroCanvasLoop = stopLoop;
    window.HERO_PIXEL_SOCIETY = {
      pause: () => { HERO.paused = true; syncPlayIcon(); stopLoop(); },
      resume: () => { HERO.paused = false; syncPlayIcon(); startLoop(); },
      rebuild: () => { buildWorld(); drawFrame(performance.now(), 0.001); },
      setScale,
      getScale: () => currentLogicalScale(),
      isRunning: () => HERO.rafId !== null,
      updateLegendAndHint: updateControllerLabels,
      getCitizenCount: () => HERO.citizens.length,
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

    // Initial crisp frame + start silky 60fps loop
    drawFrame(performance.now(), 0.001);
    if (isLandingActive()) startLoop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
