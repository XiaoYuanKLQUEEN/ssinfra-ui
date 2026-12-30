/* ============================================================================
 * ssinfra v24.0 — Interactive Pixel Citizens Promenade (#v24WorkstationTown)
 * ----------------------------------------------------------------------------
 * Self-contained playful sunlit mini-campus strip mounted inside #view-user-home
 * right beneath .uh-hero and above .kpi-grid.
 *
 * - Editorial Glacial Ink palette (ZERO purple gradients!)
 * - 5 miniature architectural landmarks (Micro-Lab Pavilion, Café Cart,
 *   Notice Board, Tree Bench, Compute Node Rack with live pulsing LEDs)
 * - 12 animated pixel citizens & researchers with unique accessories
 *   (coffee, laptop, clipboard, umbrella, bag, parcel, brief, tote, cane, steth)
 * - Dynamic workspace speech bubbles (bilingual zh/en) reading live KPIs
 * - Playful hover (stops, waves & jumps happily + crisp profile tag)
 * - Playful click (heart/sparkle social ripple + sociological tip & quick-jump)
 * - Strict 0% CPU pause when #view-user-home lacks .active or document.hidden
 * ============================================================================ */
(function () {
  'use strict';

  const STRIP_H = 104;
  const SPRITE_W = 14;
  const SPRITE_H = 18;
  const FONT_SANS = '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
  const FONT_MONO = '"JetBrains Mono", "SFMono-Regular", Consolas, Menlo, monospace';

  function isZh() {
    if (window.STATE && window.STATE.lang) return window.STATE.lang !== 'en';
    return (document.documentElement.lang || 'zh').toLowerCase().startsWith('zh');
  }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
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
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, rad);
    else {
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    }
  }

  // ---------- 1. SCOPED EDITORIAL STYLES ----------
  function injectStyles() {
    if (document.getElementById('v24WsPixelStyles')) return;
    const style = document.createElement('style');
    style.id = 'v24WsPixelStyles';
    style.textContent = `
      #v24WorkstationTown {
        position: relative;
        width: 100%;
        height: ${STRIP_H}px;
        margin: 0 0 20px 0;
        border-radius: 14px;
        border: 1px solid rgba(15, 23, 42, 0.08);
        background: #FFFFFF;
        box-shadow: 0 2px 10px -6px rgba(15, 23, 42, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.92);
        overflow: hidden;
        user-select: none;
        font-family: ${FONT_SANS};
      }
      #v24WsCanvas {
        display: block;
        width: 100%;
        height: 100%;
        cursor: default;
      }
      .v24-ws-eyebrow {
        position: absolute;
        top: 8px;
        left: 12px;
        z-index: 3;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 3px 9px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.88);
        border: 1px solid rgba(15, 23, 42, 0.08);
        font-size: 10.5px;
        font-weight: 600;
        color: #334155;
        pointer-events: none;
        backdrop-filter: blur(8px);
      }
      .v24-ws-dot {
        width: 6px;
        height: 6px;
        border-radius: 999px;
        background: #059669;
        box-shadow: 0 0 0 2px rgba(5, 150, 105, 0.18);
      }
      .v24-ws-hint {
        position: absolute;
        bottom: 6px;
        right: 12px;
        z-index: 3;
        font-size: 10px;
        font-weight: 500;
        color: #64748B;
        background: rgba(255, 255, 255, 0.82);
        padding: 2px 8px;
        border-radius: 999px;
        border: 1px solid rgba(15, 23, 42, 0.06);
        pointer-events: none;
        transition: opacity 200ms ease;
      }
      #v24WorkstationTown.is-hovering .v24-ws-hint,
      #v24WorkstationTown.is-tip-open .v24-ws-hint {
        opacity: 0;
      }
      .v24-ws-tag {
        position: absolute;
        left: 0;
        top: 0;
        z-index: 5;
        padding: 4px 9px;
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.96);
        border: 1px solid rgba(15, 23, 42, 0.12);
        box-shadow: 0 8px 20px -8px rgba(15, 23, 42, 0.22);
        font-size: 10.8px;
        font-weight: 620;
        color: #0F172A;
        white-space: nowrap;
        pointer-events: none;
        opacity: 0;
        transform: translate3d(-9999px, -9999px, 0);
        transition: opacity 130ms ease;
      }
      .v24-ws-tag.is-open { opacity: 1; }
      .v24-ws-popover {
        position: absolute;
        top: 8px;
        right: 10px;
        z-index: 6;
        max-width: 340px;
        display: none;
        align-items: center;
        gap: 10px;
        padding: 6px 10px 6px 12px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.96);
        border: 1px solid rgba(15, 23, 42, 0.12);
        box-shadow: 0 12px 28px -12px rgba(15, 23, 42, 0.22);
        font-size: 11px;
        line-height: 1.38;
        color: #1E293B;
        backdrop-filter: blur(12px);
      }
      .v24-ws-popover.is-open { display: inline-flex; }
      .v24-ws-pop-txt { flex: 1 1 auto; min-width: 0; }
      .v24-ws-pop-btn {
        flex-shrink: 0;
        appearance: none;
        border: 1px solid rgba(29, 78, 216, 0.24);
        background: rgba(29, 78, 216, 0.08);
        color: #1D4ED8;
        font-size: 10.5px;
        font-weight: 650;
        padding: 4px 8px;
        border-radius: 7px;
        cursor: pointer;
        white-space: nowrap;
        transition: background-color 140ms ease, color 140ms ease;
      }
      .v24-ws-pop-btn:hover {
        background: #1D4ED8;
        color: #FFFFFF;
      }
      .v24-ws-pop-close {
        flex-shrink: 0;
        appearance: none;
        border: none;
        background: transparent;
        color: #94A3B8;
        font-size: 14px;
        line-height: 1;
        padding: 2px 3px;
        cursor: pointer;
      }
      .v24-ws-pop-close:hover { color: #0F172A; }
      @media (max-width: 720px) {
        .v24-ws-hint { display: none; }
        .v24-ws-popover { max-width: calc(100% - 20px); }
      }
    `;
    document.head.appendChild(style);
  }

  // ---------- 2. 12 EXPRESSIVE CITIZENS & SOCIOLOGICAL TIPS ----------
  const ROSTER = [
    { nameZh: '周子昂', nameEn: 'Ziang Zhou', age: 29, roleZh: '数据科学家', roleEn: 'Data Scientist', styleZh: 'S2 实证派', styleEn: 'S2 Empirical', coat: '#1D4ED8', trim: '#93C5FD', pants: '#0F172A', hair: '#0F172A', hat: 'glasses', prop: 'laptop', skin: '#F5D2B8' },
    { nameZh: '许清禾', nameEn: 'Qinghe Xu', age: 34, roleZh: '社会学家', roleEn: 'Sociologist', styleZh: 'S2 网络派', styleEn: 'S2 Networks', coat: '#0F766E', trim: '#CCFBF1', pants: '#334155', hair: '#292524', hat: 'beret', prop: 'clipboard', skin: '#F6D6C2' },
    { nameZh: '陈启明', nameEn: 'Qiming Chen', age: 41, roleZh: '临床医生', roleEn: 'Doctor', styleZh: 'S2 审慎派', styleEn: 'S2 Careful', coat: '#F8FAFC', trim: '#0F766E', pants: '#334155', hair: '#1E293B', hat: 'none', prop: 'steth', skin: '#EDC19E' },
    { nameZh: '陆安宁', nameEn: 'Anning Lu', age: 28, roleZh: '咖啡店主', roleEn: 'Café Owner', styleZh: 'S1 敏锐派', styleEn: 'S1 Streetwise', coat: '#C87A62', trim: '#FAF8F5', pants: '#44403C', hair: '#3B2F2F', hat: 'bun', prop: 'coffee', skin: '#F5D2B8' },
    { nameZh: '林明远', nameEn: 'Mingyuan Lin', age: 38, roleZh: '工程师', roleEn: 'Engineer', styleZh: 'S2 理性派', styleEn: 'S2 Rational', coat: '#334155', trim: '#1D4ED8', pants: '#0F172A', hair: '#0F172A', hat: 'glasses', prop: 'brief', skin: '#F2C9AC' },
    { nameZh: '沈嘉树', nameEn: 'Jiashu Shen', age: 21, roleZh: '在校大学生', roleEn: 'Student', styleZh: 'S1 探索派', styleEn: 'S1 Explorer', coat: '#3B6491', trim: '#F59E0B', pants: '#1E293B', hair: '#27272A', hat: 'cap', prop: 'bag', skin: '#E0AE87' },
    { nameZh: '王桂英', nameEn: 'Mrs. Wang', age: 66, roleZh: '退休教师', roleEn: 'Retiree', styleZh: 'S2 稳健派', styleEn: 'S2 Steady', coat: '#7C6F64', trim: '#E2E8F0', pants: '#334155', hair: '#CBD5E1', hat: 'bun', prop: 'cane', skin: '#F3D2BA' },
    { nameZh: '顾泽宇', nameEn: 'Zeyu Gu', age: 36, roleZh: '理性投资者', roleEn: 'Investor', styleZh: 'S2 博弈派', styleEn: 'S2 Strategic', coat: '#1E3A5F', trim: '#CBD5E1', pants: '#0F172A', hair: '#1C1917', hat: 'none', prop: 'brief', skin: '#EDC19E' },
    { nameZh: '宋小满', nameEn: 'Xiaoman Song', age: 25, roleZh: '社区志愿者', roleEn: 'Volunteer', styleZh: 'S1 热心派', styleEn: 'S1 Warm', coat: '#5E7C6D', trim: '#FDE68A', pants: '#334155', hair: '#3F2D21', hat: 'none', prop: 'tote', skin: '#F5D2B8' },
    { nameZh: '赵大伟', nameEn: 'Dawei Zhao', age: 30, roleZh: '外卖骑手', roleEn: 'Courier', styleZh: 'S1 行动派', styleEn: 'S1 Swift', coat: '#1D4ED8', trim: '#F59E0B', pants: '#1E293B', hair: '#1C1917', hat: 'helmet', prop: 'parcel', skin: '#D7A37C' },
    { nameZh: '唐语桐', nameEn: 'Yutong Tang', age: 33, roleZh: '中学教师', roleEn: 'Teacher', styleZh: 'S2 耐心派', styleEn: 'S2 Patient', coat: '#B46957', trim: '#FEF3C7', pants: '#334155', hair: '#292524', hat: 'bun', prop: 'clipboard', skin: '#F6D6C2' },
    { nameZh: '叶慎行', nameEn: 'Shenxing Ye', age: 44, roleZh: '政策分析师', roleEn: 'Analyst', styleZh: 'S2 系统派', styleEn: 'S2 Systemic', coat: '#274463', trim: '#60A5FA', pants: '#0F172A', hair: '#1E293B', hat: 'glasses', prop: 'umbrella', skin: '#EDC19E' },
  ];

  const TIPS = [
    { zh: '小世界效应：仅需 5–10% 跨圈桥接者，就能让信息触达速度提升 3 倍。', en: 'Small-world effect: just 5–10% cross-circle bridges triple reach.', tab: 'microworld', btnZh: '进入模拟世界', btnEn: 'Enter World' },
    { zh: '快慢思考切换：适度提高 S2 核查比例，能显著压低恐慌抢购峰值。', en: 'Dual-process shift: more S2 checks dampen panic-buying spikes.', tab: 'studio', btnZh: '去工坊建实验', btnEn: 'Open Studio' },
    { zh: '反事实分叉：在同一随机种子下改变单一政策时机，即可严格评估因果效应。', en: 'Counterfactual fork: shift policy timing on one seed for clean causality.', tab: 'studio', btnZh: '去工坊建实验', btnEn: 'Open Studio' },
    { zh: '强关系与弱关系互补：邻居群稳住信任底盘，职场弱关系带来外部新信号。', en: 'Strong ties anchor trust; weak ties carry fresh external signals.', tab: 'microworld', btnZh: '进入模拟世界', btnEn: 'Enter World' },
    { zh: '双轮抽检隔离：节点波动时自动重派微任务，宏观曲线依然平滑可信。', en: 'Dual-ring audits isolate drift so macro curves stay trustworthy.', tab: 'studio', btnZh: '去工坊建实验', btnEn: 'Open Studio' },
  ];

  // ---------- 3. CRISP PIXEL SPRITE BAKER (WITH ACCESSORIES & WAVE FRAME) ----------
  function bakeFrames(cfg) {
    const out = '#1E293B';
    const coatDark = shadeHex(cfg.coat, -22);
    // frame 0: stand, 1: walkA, 2: stand, 3: walkB, 4: happy wave!
    const poses = [
      { ly: 0, ry: 0, la: 0, ra: 0, bob: 0, wave: false },
      { ly: -1, ry: 1, la: 1, ra: -1, bob: -1, wave: false },
      { ly: 0, ry: 0, la: 0, ra: 0, bob: 0, wave: false },
      { ly: 1, ry: -1, la: -1, ra: 1, bob: -1, wave: false },
      { ly: 0, ry: 0, la: -3, ra: 0, bob: -1, wave: true },
    ];
    return poses.map((s) => {
      const c = document.createElement('canvas');
      c.width = SPRITE_W; c.height = SPRITE_H;
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      const by = s.bob;
      const px = (x, y, col, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };

      // Umbrella tucked overhead for policy analyst
      if (cfg.prop === 'umbrella') {
        px(11, 2 + by, '#1E3A5F', 1, 9);
        px(8, 1 + by, '#0F766E', 6, 2);
      }

      // Head outline & hats
      px(4, 1 + by, out, 6, 1); px(3, 2 + by, out, 1, 5); px(10, 2 + by, out, 1, 5);
      if (cfg.hat === 'helmet') { px(3, 1 + by, '#1D4ED8', 8, 3); px(3, 3 + by, '#F59E0B', 8, 1); }
      else if (cfg.hat === 'cap') { px(4, 1 + by, '#1E3A8A', 7, 2); px(4, 2 + by, '#1E3A8A', 8, 1); }
      else if (cfg.hat === 'beret') { px(3, 1 + by, '#0F766E', 7, 2); px(4, 2 + by, cfg.hair, 6, 2); }
      else if (cfg.hat === 'bun') { px(5, 0 + by, cfg.hair, 4, 2); px(4, 2 + by, cfg.hair, 6, 2); }
      else { px(4, 2 + by, cfg.hair, 6, 2); px(4, 3 + by, cfg.hair, 1, 2); px(9, 3 + by, cfg.hair, 1, 2); }

      // Face
      px(4, 4 + by, cfg.skin, 6, 3);
      if (cfg.hat === 'glasses') {
        px(5, 4 + by, '#0F172A', 2, 1); px(8, 4 + by, '#0F172A', 2, 1);
        px(5, 5 + by, '#CBD5E1', 2, 1); px(8, 5 + by, '#CBD5E1', 2, 1);
      } else {
        px(5, 5 + by, '#0F172A', 1, 1); px(8, 5 + by, '#0F172A', 1, 1);
      }
      px(4, 6 + by, '#E2A28D', 1, 1); px(9, 6 + by, '#E2A28D', 1, 1);

      // Back accessories
      if (cfg.prop === 'bag') px(2, 7 + by, cfg.trim, 2, 5);
      if (cfg.prop === 'parcel') px(0, 8 + by, '#F59E0B', 3, 4);

      // Torso & arms
      px(4, 7 + by, out, 6, 1);
      if (s.wave) {
        px(2, 4 + by, coatDark, 2, 4); // raised waving arm!
        px(1, 3 + by, cfg.skin, 2, 2);
      } else {
        px(3, 8 + by, coatDark, 2, 4 + s.la);
        px(3, 11 + by + s.la, cfg.skin, 1, 1);
      }
      px(9, 8 + by, coatDark, 2, 4 + s.ra);
      px(4, 8 + by, cfg.coat, 6, 5);
      px(10, 11 + by + s.ra, cfg.skin, 1, 1);

      // Handheld accessories
      if (cfg.prop === 'coffee') { px(10, 9 + by + s.ra, '#FFFFFF', 2, 3); px(10, 9 + by + s.ra, '#B45309', 2, 1); }
      else if (cfg.prop === 'laptop') { px(10, 9 + by + s.ra, '#334155', 3, 3); px(11, 10 + by + s.ra, '#93C5FD', 2, 1); }
      else if (cfg.prop === 'clipboard') { px(10, 9 + by + s.ra, '#B45309', 3, 4); px(11, 10 + by + s.ra, '#FFFFFF', 1, 2); }
      else if (cfg.prop === 'brief') { px(10, 11 + by + s.ra, '#44322A', 3, 3); }
      else if (cfg.prop === 'tote') { px(10, 10 + by + s.ra, '#E7E2D8', 3, 3); }
      else if (cfg.prop === 'cane') { px(11, 10 + by, '#78553A', 1, 7); }
      else if (cfg.prop === 'steth') { px(5, 7 + by, '#0F766E', 1, 3); px(8, 7 + by, '#0F766E', 1, 3); }

      // Legs & shoes
      px(4, 13, cfg.pants, 2, Math.max(1, 3 + s.ly));
      px(8, 13, cfg.pants, 2, Math.max(1, 3 + s.ry));
      px(4, clamp(16 + s.ly, 15, 17), '#0F172A', 2, 1);
      px(8, clamp(16 + s.ry, 15, 17), '#0F172A', 2, 1);
      return c;
    });
  }

  // ---------- 4. MINIATURE CAMPUS LANDMARKS ----------
  function drawLandmarks(ctx, W, tSec) {
    const groundY = 78;

    // 1) Micro-Lab Pavilion (u = 0.10)
    const lx = Math.round(W * 0.10);
    ctx.fillStyle = 'rgba(15,23,42,0.08)'; roundRectPath(ctx, lx - 26, groundY - 3, 52, 6, 3); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; roundRectPath(ctx, lx - 22, groundY - 34, 44, 34, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(15,23,42,0.14)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#1D4ED8';
    ctx.beginPath(); ctx.moveTo(lx - 26, groundY - 34); ctx.lineTo(lx, groundY - 46); ctx.lineTo(lx + 26, groundY - 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#DBEAFE'; roundRectPath(ctx, lx - 14, groundY - 24, 28, 14, 2); ctx.fill();
    // Little blinking teal lab indicator
    ctx.fillStyle = Math.sin(tSec * 3.6) > 0 ? '#059669' : '#94A3B8';
    ctx.beginPath(); ctx.arc(lx + 10, groundY - 17, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0F766E'; ctx.fillRect(lx - 8, groundY - 20, 4, 7); ctx.fillRect(lx - 2, groundY - 18, 4, 5);

    // 2) Café Cart (u = 0.30)
    const cx = Math.round(W * 0.30);
    ctx.fillStyle = 'rgba(15,23,42,0.08)'; roundRectPath(ctx, cx - 22, groundY - 2, 44, 5, 2.5); ctx.fill();
    ctx.fillStyle = '#8F6A47'; roundRectPath(ctx, cx - 18, groundY - 20, 36, 18, 2); ctx.fill();
    ctx.fillStyle = '#D6C4A8'; ctx.fillRect(cx - 20, groundY - 22, 40, 3);
    ctx.fillStyle = '#475569'; ctx.fillRect(cx - 17, groundY - 38, 2, 18); ctx.fillRect(cx + 15, groundY - 38, 2, 18);
    // Striped terracotta awning
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#C87A62' : '#FAF8F5';
      ctx.fillRect(cx - 21 + i * 7, groundY - 42, 7, 7);
    }
    // tiny steaming cup
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(cx - 4, groundY - 28, 6, 6);
    const st = (tSec * 0.9) % 1;
    ctx.strokeStyle = `rgba(100,116,139,${(0.55 * (1 - st)).toFixed(2)})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx - 1, groundY - 29 - st * 6); ctx.lineTo(cx, groundY - 33 - st * 6); ctx.stroke();

    // 3) Notice Board (u = 0.50)
    const nx = Math.round(W * 0.50);
    ctx.fillStyle = '#7C5A3D'; ctx.fillRect(nx - 14, groundY - 24, 3, 24); ctx.fillRect(nx + 11, groundY - 24, 3, 24);
    ctx.fillStyle = '#FAF5EC'; roundRectPath(ctx, nx - 18, groundY - 42, 36, 22, 2.5); ctx.fill();
    ctx.strokeStyle = '#7C5A3D'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#FDE68A'; ctx.fillRect(nx - 13, groundY - 37, 8, 9);
    ctx.fillStyle = '#BFDBFE'; ctx.fillRect(nx - 3, groundY - 38, 9, 7);
    ctx.fillStyle = '#BBF7D0'; ctx.fillRect(nx + 8, groundY - 34, 6, 8);
    ctx.fillStyle = '#C87A62'; ctx.beginPath(); ctx.arc(nx - 9, groundY - 37, 1.3, 0, Math.PI * 2); ctx.fill();

    // 4) Tree Bench (u = 0.70)
    const tx = Math.round(W * 0.70);
    ctx.fillStyle = 'rgba(15,23,42,0.08)'; ctx.beginPath(); ctx.ellipse(tx, groundY, 24, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7F624C'; ctx.fillRect(tx - 16, groundY - 24, 4, 24);
    ctx.fillStyle = '#537E63'; ctx.beginPath(); ctx.arc(tx - 12, groundY - 34, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#699776'; ctx.beginPath(); ctx.arc(tx - 18, groundY - 38, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E8B8BC'; ctx.beginPath(); ctx.arc(tx - 4, groundY - 30, 6, 0, Math.PI * 2); ctx.fill();
    // Wooden park bench
    ctx.fillStyle = '#8F6A47'; ctx.fillRect(tx + 2, groundY - 12, 24, 3); ctx.fillRect(tx + 2, groundY - 7, 24, 3);
    ctx.fillStyle = '#475569'; ctx.fillRect(tx + 4, groundY - 12, 2, 12); ctx.fillRect(tx + 22, groundY - 12, 2, 12);

    // 5) Compute Node Rack (u = 0.90)
    const rx = Math.round(W * 0.90);
    ctx.fillStyle = 'rgba(15,23,42,0.09)'; roundRectPath(ctx, rx - 18, groundY - 2, 36, 5, 2.5); ctx.fill();
    ctx.fillStyle = '#0F172A'; roundRectPath(ctx, rx - 14, groundY - 40, 28, 40, 3); ctx.fill();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 1; ctx.stroke();
    for (let r = 0; r < 4; r++) {
      const ry = groundY - 35 + r * 8;
      ctx.fillStyle = '#1E293B'; ctx.fillRect(rx - 10, ry, 20, 5.5);
      const blink = Math.sin(tSec * (2.6 + r * 0.7) + r * 1.3) > -0.15;
      ctx.fillStyle = blink ? (r % 2 === 0 ? '#10B981' : '#60A5FA') : '#475569';
      ctx.fillRect(rx - 8, ry + 1.8, 3, 2);
      ctx.fillStyle = '#10B981'; ctx.fillRect(rx - 3, ry + 1.8, 2, 2);
    }
  }

  // ---------- 5. LIVE WORKSPACE SPEECH BUBBLES ----------
  function readLiveNum(id, fallback) {
    const el = document.getElementById(id);
    if (!el) return fallback;
    const m = String(el.textContent || '').replace(/,/g, '').match(/\d+/);
    return m ? parseInt(m[0], 10) : fallback;
  }

  function buildBubbleMessages() {
    const zh = isZh();
    const runN = readLiveNum('uhKpiRunning', 0);
    const doneN = readLiveNum('uhKpiDone', 0);
    const poolTxt = (document.getElementById('uhPoolReadyTxt')?.textContent || '');
    const mNodes = poolTxt.match(/\d+/);
    const nodeN = mNodes ? parseInt(mNodes[0], 10) : 8;

    if (zh) {
      const msgs = [
        '2026 版 10,000 位市民已就位！',
        `${nodeN} 台异构算力节点在线候命`,
        '刚验证完 6/6 条宏观规律 ✓',
        '去工坊写条新规则试试？',
        'System 2 深度推理唤醒中...',
      ];
      if (runN > 0) msgs.unshift(`当前 ${runN} 项模拟正在实时演化中！`);
      if (doneN > 0) msgs.push(`已归档 ${doneN} 份实验，支持反事实分叉！`);
      return msgs;
    }
    const msgs = [
      '2026 Cohort: 10,000 citizens ready!',
      `${nodeN} compute nodes standing by`,
      'Validated 6/6 macro facts ✓',
      'Try writing a rule in Studio?',
      'Waking System 2 deliberate thinking...',
    ];
    if (runN > 0) msgs.unshift(`${runN} live simulation(s) running now!`);
    if (doneN > 0) msgs.push(`${doneN} archived runs ready to fork!`);
    return msgs;
  }

  // ---------- 6. CONTROLLER STATE ----------
  const WS = {
    root: null, canvas: null, ctx: null,
    tagEl: null, popEl: null, eyebrowEl: null, hintEl: null,
    w: 960, h: STRIP_H, dpr: 1,
    citizens: [], particles: [], ripples: [],
    bubble: null, // { idx, text, start, dur }
    nextBubbleAt: 1.2,
    bubbleCursor: 0,
    tipCursor: 0,
    hoveredIdx: -1,
    mouse: { x: -9999, y: -9999, active: false },
    rafId: null, paused: false, lastNow: 0, elapsed: 0,
    mutObs: null, resizeObs: null,
    ready: false,
  };

  function isWorkspaceActive() {
    if (document.hidden || WS.paused) return false;
    const view = document.getElementById('view-user-home');
    if (!view) return false;
    return view.classList.contains('active');
  }

  function resize() {
    if (!WS.root || !WS.canvas) return;
    const rect = WS.root.getBoundingClientRect();
    const W = Math.max(300, Math.floor(rect.width || 960));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const prevW = WS.w || W;
    WS.w = W; WS.h = STRIP_H; WS.dpr = dpr;
    WS.canvas.width = Math.floor(W * dpr);
    WS.canvas.height = Math.floor(STRIP_H * dpr);
    WS.ctx = WS.canvas.getContext('2d');
    WS.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Keep citizens proportionally distributed when width resizes
    if (WS.citizens.length && prevW > 0 && prevW !== W) {
      const ratio = W / prevW;
      WS.citizens.forEach(c => {
        c.x = clamp(c.x * ratio, 26, W - 26);
        c.tx = clamp(c.tx * ratio, 26, W - 26);
      });
    }
  }

  function initCitizens() {
    WS.citizens = ROSTER.map((cfg, i) => {
      const x = clamp(((i + 0.5) / ROSTER.length) * WS.w, 28, WS.w - 28);
      return {
        ...cfg,
        id: i,
        frames: bakeFrames(cfg),
        x, y: 80 + (i % 3) * 3.5,
        tx: x,
        speed: 18 + (i * 7) % 18,
        facing: i % 2 === 0 ? 1 : -1,
        state: i % 3 === 0 ? 'chat' : 'walk',
        wait: 0.8 + (i * 0.43) % 3.2,
        phase: (i * 0.7) % 4,
        jumpT: 0,
        jumpVel: 0,
        jumpY: 0,
        glow: 0,
      };
    });
  }

  function spawnSparkles(x, y) {
    const colors = ['#059669', '#1D4ED8', '#C87A62', '#D97706'];
    for (let i = 0; i < 8; i++) {
      const ang = -Math.PI + (Math.PI * i) / 7 + (Math.random() - 0.5) * 0.35;
      const spd = 28 + Math.random() * 34;
      WS.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 14,
        life: 0, maxLife: 0.78 + Math.random() * 0.25,
        color: colors[i % colors.length],
        heart: i % 3 === 0,
      });
    }
    WS.ripples.push({ x, y: y + 10, life: 0, maxLife: 0.75 });
  }

  function step(dt) {
    WS.elapsed += dt;
    const W = WS.w;

    for (let i = 0; i < WS.citizens.length; i++) {
      const c = WS.citizens[i];
      if (c.glow > 0) c.glow = Math.max(0, c.glow - dt * 1.1);
      if (c.jumpY < 0 || c.jumpVel !== 0) {
        c.jumpY += c.jumpVel * dt;
        c.jumpVel += 220 * dt;
        if (c.jumpY >= 0) { c.jumpY = 0; c.jumpVel = 0; }
      }

      if (i === WS.hoveredIdx) {
        c.jumpT += dt;
        if (c.jumpY === 0 && c.jumpT > 0.55) { c.jumpVel = -78; c.jumpT = 0; }
        continue;
      }

      if (c.state === 'chat') {
        c.wait -= dt;
        if (c.wait <= 0) {
          c.tx = clamp(28 + Math.random() * Math.max(100, W - 56), 28, W - 28);
          c.state = 'walk';
        }
      } else {
        const dx = c.tx - c.x;
        if (Math.abs(dx) < 3) {
          c.state = 'chat';
          c.wait = 1.6 + Math.random() * 3.0;
        } else {
          const mv = Math.sign(dx) * Math.min(Math.abs(dx), c.speed * dt);
          c.x += mv;
          c.facing = dx >= 0 ? 1 : -1;
          c.phase = (c.phase + dt * c.speed * 0.24) % 4;
        }
      }
    }

    // Sparkles & ripples
    WS.particles = WS.particles.filter(p => {
      p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 45 * dt;
      return p.life < p.maxLife;
    });
    WS.ripples = WS.ripples.filter(r => { r.life += dt; return r.life < r.maxLife; });

    // Rotating dynamic workspace speech bubbles every 2.6–3.4s
    if (!WS.bubble && WS.elapsed >= WS.nextBubbleAt) {
      const msgs = buildBubbleMessages();
      const text = msgs[WS.bubbleCursor % msgs.length];
      WS.bubbleCursor++;
      const idx = (WS.bubbleCursor * 5 + 1) % WS.citizens.length;
      WS.bubble = { idx, text, start: WS.elapsed, dur: 2.8 };
    } else if (WS.bubble && (WS.elapsed - WS.bubble.start) >= WS.bubble.dur) {
      WS.bubble = null;
      WS.nextBubbleAt = WS.elapsed + 0.45 + Math.random() * 0.65;
    }
  }

  function updateStaticChromeLabels() {
    if (!WS.eyebrowEl || !WS.hintEl) return;
    const zh = isZh();
    WS.eyebrowEl.innerHTML = `<span class="v24-ws-dot"></span><span>${zh ? `校园漫步 · ${WS.citizens.length} 位活跃角色` : `Campus Promenade · ${WS.citizens.length} Live Agents`}</span>`;
    WS.hintEl.textContent = zh ? '悬停打招呼 · 点击发散涟漪' : 'Hover to wave · Click to ripple';
  }

  function draw() {
    if (!WS.ctx) return;
    const ctx = WS.ctx, W = WS.w, H = WS.h;
    const tSec = WS.elapsed;
    ctx.clearRect(0, 0, W, H);

    // 1. Sunlit pastel morning sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 74);
    sky.addColorStop(0, '#ECF3FA');
    sky.addColorStop(0.65, '#F8FAFC');
    sky.addColorStop(1, '#FDFCF8');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 74);

    // Tiny drifting clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
    [[14, 22, 0.9], [9, 34, 0.7], [11, 18, 0.8]].forEach(([spd, cy, sc], idx) => {
      const cx = ((tSec * spd + idx * W * 0.36) % (W + 100)) - 50;
      ctx.beginPath();
      ctx.arc(cx, cy, 10 * sc, 0, Math.PI * 2);
      ctx.arc(cx + 11 * sc, cy - 3 * sc, 8.5 * sc, 0, Math.PI * 2);
      ctx.arc(cx + 21 * sc, cy + 1 * sc, 7 * sc, 0, Math.PI * 2);
      ctx.fill();
    });

    // Faint glacial skyline silhouette
    ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
    for (let sx = 0, i = 0; sx < W; sx += 44, i++) {
      const bh = 18 + ((i * 13) % 24);
      ctx.fillRect(sx, 72 - bh, 34, bh + 4);
    }

    // 2. Sage lawn edge + warm limestone sidewalk
    ctx.fillStyle = '#E1EDE0'; ctx.fillRect(0, 70, W, 9);
    ctx.fillStyle = '#EAE6DC'; ctx.fillRect(0, 77, W, 27);
    ctx.fillStyle = '#D6D0C4'; ctx.fillRect(0, 77, W, 1.5);
    ctx.strokeStyle = 'rgba(15,23,42,0.05)'; ctx.lineWidth = 1;
    for (let gx = 0; gx < W; gx += 46) {
      ctx.beginPath(); ctx.moveTo(gx, 78); ctx.lineTo(gx - 8, H); ctx.stroke();
    }

    // 3. 5 Charming Miniature Landmarks
    drawLandmarks(ctx, W, tSec);

    // 4. Click ripples
    WS.ripples.forEach(r => {
      const u = r.life / r.maxLife;
      ctx.strokeStyle = `rgba(5, 150, 105, ${(0.55 * (1 - u)).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, 10 + u * 58, 3.5 + u * 16, 0, 0, Math.PI * 2); ctx.stroke();
    });

    // 5. Y-sorted 12 expressive pixel citizens
    const order = WS.citizens.map((c, idx) => ({ c, idx })).sort((a, b) => a.c.y - b.c.y);
    ctx.imageSmoothingEnabled = false;
    const sc = 1.75;
    const dw = Math.round(SPRITE_W * sc), dh = Math.round(SPRITE_H * sc);
    for (let k = 0; k < order.length; k++) {
      const { c, idx } = order[k];
      const cx = Math.round(c.x), cy = Math.round(c.y);
      const isHov = idx === WS.hoveredIdx;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.beginPath(); ctx.ellipse(cx, cy, isHov ? 8.5 : 7, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      if (isHov || c.glow > 0.08) {
        ctx.strokeStyle = isHov ? '#1D4ED8' : `rgba(5,150,105,${clamp(c.glow, 0, 0.85).toFixed(2)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(cx, cy, 11, 4, 0, 0, Math.PI * 2); ctx.stroke();
      }
      const fIdx = isHov ? 4 : (c.state === 'walk' ? (Math.floor(c.phase) % 4) : 0);
      const dy = cy - dh + Math.round(c.jumpY);
      ctx.save();
      if (c.facing < 0 && !isHov) {
        ctx.translate(cx + dw / 2, dy); ctx.scale(-1, 1);
        ctx.drawImage(c.frames[fIdx], 0, 0, dw, dh);
      } else {
        ctx.drawImage(c.frames[fIdx], Math.round(cx - dw / 2), dy, dw, dh);
      }
      ctx.restore();
    }
    ctx.imageSmoothingEnabled = true;

    // 6. Sparkle & tiny pixel-heart particles on click
    WS.particles.forEach(p => {
      const a = 1 - p.life / p.maxLife;
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = p.color;
      if (p.heart) {
        const hx = Math.round(p.x), hy = Math.round(p.y);
        ctx.fillRect(hx - 2, hy - 1, 2, 2); ctx.fillRect(hx + 1, hy - 1, 2, 2);
        ctx.fillRect(hx - 2, hy, 5, 2); ctx.fillRect(hx - 1, hy + 2, 3, 1); ctx.fillRect(hx, hy + 3, 1, 1);
      } else {
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 2.5, 2.5);
      }
      ctx.restore();
    });

    // 7. Live workspace speech bubble floating cleanly above a strolling citizen
    if (WS.bubble && WS.citizens[WS.bubble.idx]) {
      const c = WS.citizens[WS.bubble.idx];
      const age = WS.elapsed - WS.bubble.start;
      const alpha = age < 0.22 ? age / 0.22 : (age > WS.bubble.dur - 0.35 ? Math.max(0, (WS.bubble.dur - age) / 0.35) : 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `600 10.5px ${FONT_SANS}`;
      const txt = WS.bubble.text;
      const tw = ctx.measureText(txt).width;
      const bw = tw + 18, bh = 22;
      const bx = clamp(Math.round(c.x - bw * 0.5), 14, W - bw - 14);
      const by = 16;
      ctx.shadowColor = 'rgba(15, 23, 42, 0.12)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      roundRectPath(ctx, bx, by, bw, bh, 11); ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = 'rgba(29, 78, 216, 0.26)'; ctx.lineWidth = 1; ctx.stroke();
      // Little tail pointer
      const tx = clamp(c.x, bx + 12, bx + bw - 12);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.beginPath(); ctx.moveTo(tx - 4, by + bh - 0.5); ctx.lineTo(tx, by + bh + 4.5); ctx.lineTo(tx + 4, by + bh - 0.5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0F172A'; ctx.textBaseline = 'middle';
      ctx.fillText(txt, bx + 9, by + bh * 0.5 + 0.5);
      ctx.restore();
    }

    // Update hover tag position smoothly
    if (WS.hoveredIdx >= 0 && WS.citizens[WS.hoveredIdx] && WS.tagEl) {
      const c = WS.citizens[WS.hoveredIdx];
      const zh = isZh();
      WS.tagEl.textContent = zh
        ? `${c.nameZh} · ${c.age}岁${c.roleZh} · ${c.styleZh}`
        : `${c.nameEn} · Age ${c.age} ${c.roleEn} · ${c.styleEn}`;
      const tagW = WS.tagEl.offsetWidth || 168;
      const lx = clamp(Math.round(c.x - tagW * 0.5), 8, W - tagW - 8);
      const ly = Math.max(6, Math.round(c.y - 58 + c.jumpY));
      WS.tagEl.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
      WS.tagEl.classList.add('is-open');
    } else if (WS.tagEl) {
      WS.tagEl.classList.remove('is-open');
    }
  }

  function hitTestCitizen(px, py) {
    let best = -1, bestD = 20;
    for (let i = WS.citizens.length - 1; i >= 0; i--) {
      const c = WS.citizens[i];
      const d = Math.hypot(c.x - px, (c.y - 16) - py);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  function showTipPopover(tipIdx) {
    if (!WS.popEl) return;
    const tip = TIPS[tipIdx % TIPS.length];
    const zh = isZh();
    WS.popEl.innerHTML =
      `<span class="v24-ws-pop-txt">${zh ? tip.zh : tip.en}</span>` +
      `<button type="button" class="v24-ws-pop-btn" data-tab="${tip.tab}">${zh ? tip.btnZh : tip.btnEn}</button>` +
      `<button type="button" class="v24-ws-pop-close" aria-label="Close">×</button>`;
    WS.popEl.classList.add('is-open');
    WS.root.classList.add('is-tip-open');
    const jumpBtn = WS.popEl.querySelector('.v24-ws-pop-btn');
    if (jumpBtn) {
      jumpBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof window.switchTab === 'function') window.switchTab(tip.tab);
      });
    }
    const closeBtn = WS.popEl.querySelector('.v24-ws-pop-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        WS.popEl.classList.remove('is-open');
        WS.root.classList.remove('is-tip-open');
      });
    }
  }

  function tick(now) {
    if (!isWorkspaceActive()) {
      WS.rafId = null;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - (WS.lastNow || now)) / 1000));
    WS.lastNow = now;
    step(dt);
    draw();
    WS.rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!WS.ready) return;
    if (!WS.rafId && isWorkspaceActive()) {
      resize();
      WS.lastNow = performance.now();
      WS.rafId = requestAnimationFrame(tick);
    }
  }

  function stopLoop() {
    if (WS.rafId) {
      cancelAnimationFrame(WS.rafId);
      WS.rafId = null;
    }
  }

  function mount() {
    const view = document.getElementById('view-user-home');
    if (!view) return false;
    injectStyles();

    let root = document.getElementById('v24WorkstationTown');
    if (!root) {
      root = document.createElement('div');
      root.id = 'v24WorkstationTown';
      root.setAttribute('aria-label', 'Interactive pixel citizens campus promenade');
      root.innerHTML =
        `<canvas id="v24WsCanvas"></canvas>` +
        `<div class="v24-ws-eyebrow" id="v24WsEyebrow"></div>` +
        `<div class="v24-ws-hint" id="v24WsHint"></div>` +
        `<div class="v24-ws-tag" id="v24WsTag" role="status"></div>` +
        `<div class="v24-ws-popover" id="v24WsPopover" role="dialog" aria-live="polite"></div>`;
      const kpi = view.querySelector('.kpi-grid');
      const hero = view.querySelector('.uh-hero');
      if (kpi && kpi.parentNode === view) view.insertBefore(root, kpi);
      else if (hero && hero.nextSibling) view.insertBefore(root, hero.nextSibling);
      else view.appendChild(root);
    }

    WS.root = root;
    WS.canvas = document.getElementById('v24WsCanvas');
    WS.tagEl = document.getElementById('v24WsTag');
    WS.popEl = document.getElementById('v24WsPopover');
    WS.eyebrowEl = document.getElementById('v24WsEyebrow');
    WS.hintEl = document.getElementById('v24WsHint');

    resize();
    if (!WS.citizens.length) initCitizens();
    updateStaticChromeLabels();

    if (!WS.ready) {
      WS.canvas.addEventListener('pointermove', (e) => {
        const r = WS.canvas.getBoundingClientRect();
        WS.mouse.x = e.clientX - r.left;
        WS.mouse.y = e.clientY - r.top;
        WS.mouse.active = true;
        const hit = hitTestCitizen(WS.mouse.x, WS.mouse.y);
        if (hit !== WS.hoveredIdx) {
          WS.hoveredIdx = hit;
          if (hit >= 0) {
            WS.citizens[hit].jumpVel = -82;
            WS.citizens[hit].jumpT = 0;
          }
          WS.canvas.style.cursor = hit >= 0 ? 'pointer' : 'default';
          WS.root.classList.toggle('is-hovering', hit >= 0);
        }
      });
      WS.canvas.addEventListener('pointerleave', () => {
        WS.mouse.active = false;
        WS.hoveredIdx = -1;
        WS.canvas.style.cursor = 'default';
        WS.root.classList.remove('is-hovering');
        if (WS.tagEl) WS.tagEl.classList.remove('is-open');
      });
      WS.canvas.addEventListener('click', (e) => {
        const r = WS.canvas.getBoundingClientRect();
        const px = e.clientX - r.left, py = e.clientY - r.top;
        const hit = hitTestCitizen(px, py);
        if (hit >= 0) {
          const c = WS.citizens[hit];
          c.jumpVel = -96;
          c.glow = 1.0;
          spawnSparkles(c.x, c.y - 26);
          WS.citizens.forEach((o, oi) => {
            if (oi !== hit && Math.abs(o.x - c.x) < 110) {
              o.glow = 0.85;
              o.facing = o.x < c.x ? 1 : -1;
              o.jumpVel = -48;
            }
          });
          showTipPopover(WS.tipCursor++);
        } else {
          spawnSparkles(px, clamp(py, 30, 82));
        }
      });

      if ('MutationObserver' in window) {
        WS.mutObs = new MutationObserver(() => {
          if (isWorkspaceActive()) {
            updateStaticChromeLabels();
            startLoop();
          } else {
            stopLoop();
          }
        });
        WS.mutObs.observe(view, { attributes: true, attributeFilter: ['class'] });
      }

      if ('ResizeObserver' in window) {
        let rt = null;
        WS.resizeObs = new ResizeObserver(() => {
          clearTimeout(rt);
          rt = setTimeout(() => { resize(); if (isWorkspaceActive()) draw(); }, 100);
        });
        WS.resizeObs.observe(root);
      }

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopLoop();
        else if (isWorkspaceActive()) startLoop();
      });

      ['introLangZh', 'introLangEn', 'langBtnZh', 'langBtnEn'].forEach(id => {
        const b = document.getElementById(id);
        if (b) b.addEventListener('click', () => setTimeout(() => {
          updateStaticChromeLabels();
          if (WS.bubble) WS.bubble = null;
          WS.nextBubbleAt = WS.elapsed + 0.2;
          if (isWorkspaceActive()) draw();
        }, 24));
      });
    }

    WS.ready = true;
    draw();
    if (isWorkspaceActive()) startLoop();
    return true;
  }

  window.WORKSTATION_PIXELS = {
    version: '24.0',
    mount,
    isRunning: () => WS.rafId !== null,
    getCitizenCount: () => WS.citizens.length,
    pause: () => { WS.paused = true; stopLoop(); },
    resume: () => { WS.paused = false; startLoop(); },
    triggerTip: (idx) => showTipPopover(idx || 0),
    getBubbleText: () => (WS.bubble ? WS.bubble.text : ''),
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
