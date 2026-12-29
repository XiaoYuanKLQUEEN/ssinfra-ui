/* ============================================================================
 * ssinfra v22.0 — Living Pixel-Society Panorama (Landing Hero)
 * ----------------------------------------------------------------------------
 * Editorial Glacial Ink architectural light-world diorama on #introCanvas:
 *   - 5 raised pastel social life spheres (社区家庭 · 职场办公 · 医院政务 · 商圈市集 · 线上广场)
 *   - Crisp offscreen-cached pixel architecture, stone paths, fountain, trees
 *   - 42 diverse animated 14×18 pixel-art citizens (10 archetypes, 4-frame walk)
 *   - Delicate cobalt/emerald social-tie arcs + max 3–4 frosted micro status chips
 *   - Effortless hover inspection tooltip + click-to-propagate social signal wave
 *   - Strictly 0% CPU when hidden, scrolled out of view, or inside Console
 * ============================================================================ */
(function () {
  'use strict';

  const SPRITE_W = 14;
  const SPRITE_H = 18;

  const REDUCED_MOTION = (typeof window.matchMedia === 'function')
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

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
  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- 1. FIVE SOCIAL LIFE SPHERES ----------
  const SPHERES = [
    {
      id: 'home',
      zh: '社区家庭', en: 'Neighborhood',
      nx: 0.51, ny: 0.25, rx: 0.095, ry: 0.135,
      top: '#E7F0E7', bevel: '#C6D7C6', stroke: '#9BB59E', labelBg: 'rgba(255,255,255,0.88)',
      dot: '#0F766E',
      mobNx: 0.23, mobNy: 0.56,
    },
    {
      id: 'work',
      zh: '职场办公', en: 'Workplace',
      nx: 0.83, ny: 0.23, rx: 0.095, ry: 0.135,
      top: '#E7EEF6', bevel: '#C4D2E2', stroke: '#96ACC6', labelBg: 'rgba(255,255,255,0.88)',
      dot: '#1D4ED8',
      mobNx: 0.77, mobNy: 0.55,
    },
    {
      id: 'square',
      zh: '线上广场', en: 'Public Square',
      nx: 0.67, ny: 0.48, rx: 0.105, ry: 0.145,
      top: '#F1F0EC', bevel: '#D8D4C9', stroke: '#B6B0A2', labelBg: 'rgba(255,255,255,0.92)',
      dot: '#0F172A',
      mobNx: 0.50, mobNy: 0.70,
    },
    {
      id: 'civic',
      zh: '医院政务', en: 'Clinic & Civic',
      nx: 0.51, ny: 0.71, rx: 0.095, ry: 0.135,
      top: '#E3F0EE', bevel: '#BED6D2', stroke: '#8BB2AC', labelBg: 'rgba(255,255,255,0.88)',
      dot: '#0F766E',
      mobNx: 0.24, mobNy: 0.84,
    },
    {
      id: 'market',
      zh: '商圈市集', en: 'Market District',
      nx: 0.83, ny: 0.69, rx: 0.095, ry: 0.135,
      top: '#F5EFE5', bevel: '#D9CDBA', stroke: '#BBA88F', labelBg: 'rgba(255,255,255,0.88)',
      dot: '#B45309',
      mobNx: 0.77, mobNy: 0.83,
    },
  ];

  // Connected road graph between the 5 spheres (index pairs)
  const PATH_PAIRS = [
    [0, 2], [1, 2], [3, 2], [4, 2], // spokes through town square
    [0, 1], [3, 4], [0, 3], [1, 4], // subtle perimeter loop
  ];

  // ---------- 2. 10 ARCHETYPES × 42 DIVERSE CITIZENS ----------
  const ARCHETYPES = [
    {
      key: 'doctor', count: 5, zh: '医生', en: 'Doctor', ages: [31, 38, 44, 29, 52],
      home: ['civic', 'home'], work: ['civic', 'square'],
      coats: ['#F8FAFC', '#F1F5F9'], trim: '#0F766E', pants: '#334155', hair: ['#1E293B', '#3B2F2F', '#292524'],
      hat: 'none', prop: 'stethoscope', speed: 24, sys: 'System 2',
      actsZh: ['正在评估分级诊疗政策', '正在核查社区健康消息', '正在模拟门诊高峰分流'],
      actsEn: ['Evaluating tiered-care policy', 'Fact-checking health guidance', 'Reviewing clinic triage load'],
      chipsZh: ['预约分诊', '核查传闻'], chipsEn: ['Triage', 'Fact-check'],
    },
    {
      key: 'student', count: 5, zh: '大学生', en: 'Student', ages: [20, 22, 19, 24, 21],
      home: ['home', 'square'], work: ['square', 'market'],
      coats: ['#3B6491', '#5D7A68', '#475569'], trim: '#D97706', pants: '#1E293B', hair: ['#1C1917', '#3F2D21', '#27272A'],
      hat: 'cap', prop: 'backpack', speed: 30, sys: 'System 1',
      actsZh: ['正在讨论校园补贴议题', '正在转发科普辟谣贴', '正在比价周末消费清单'],
      actsEn: ['Discussing campus policy', 'Sharing verified explainers', 'Comparing weekend prices'],
      chipsZh: ['讨论政策', '比价消费'], chipsEn: ['Policy', 'Compare'],
    },
    {
      key: 'engineer', count: 5, zh: '软件工程师', en: 'Engineer', ages: [27, 32, 29, 36, 25],
      home: ['work', 'home'], work: ['work', 'square'],
      coats: ['#334155', '#475569', '#2E4C6E'], trim: '#1D4ED8', pants: '#0F172A', hair: ['#0F172A', '#292524', '#3F3F46'],
      hat: 'glasses', prop: 'laptop_bag', speed: 27, sys: 'System 2',
      actsZh: ['正在比对开源算力基准', '正在核查技术谣言来源', '正在权衡通勤与远程政策'],
      actsEn: ['Comparing compute benchmarks', 'Tracing rumor provenance', 'Weighing commute policy'],
      chipsZh: ['核查传闻', '讨论政策'], chipsEn: ['Fact-check', 'Policy'],
    },
    {
      key: 'retiree', count: 4, zh: '退休教师', en: 'Retired Teacher', ages: [67, 71, 64, 69],
      home: ['home', 'square'], work: ['civic', 'home'],
      coats: ['#7C6F64', '#64748B', '#8C6255'], trim: '#CBD5E1', pants: '#334155', hair: ['#CBD5E1', '#94A3B8', '#E2E8F0'],
      hat: 'beret', prop: 'cane', speed: 17, sys: 'System 2',
      actsZh: ['正在核查健康养生消息', '正在参与社区议事表决', '正在预约社区卫生随访'],
      actsEn: ['Verifying health advice', 'Voting on neighborhood issue', 'Booking clinic follow-up'],
      chipsZh: ['核查传闻', '投票表决', '预约分诊'], chipsEn: ['Fact-check', 'Vote', 'Triage'],
    },
    {
      key: 'rider', count: 4, zh: '外卖骑手', en: 'Delivery Rider', ages: [26, 33, 28, 39],
      home: ['market', 'work'], work: ['home', 'market'],
      coats: ['#1D4ED8', '#0284C7'], trim: '#F59E0B', pants: '#1E293B', hair: ['#1C1917', '#27272A'],
      hat: 'helmet', prop: 'parcel', speed: 39, sys: 'System 1',
      actsZh: ['正在响应商圈午高峰订单', '正在交流配送路线新规', '正在比较换电套餐成本'],
      actsEn: ['Routing peak lunch deliveries', 'Sharing new dispatch rules', 'Comparing battery-swap plans'],
      chipsZh: ['比价消费', '讨论政策'], chipsEn: ['Compare', 'Policy'],
    },
    {
      key: 'founder', count: 4, zh: '创业者', en: 'Entrepreneur', ages: [35, 41, 30, 46],
      home: ['work', 'square'], work: ['market', 'work'],
      coats: ['#0F172A', '#1E293B'], trim: '#E2E8F0', pants: '#0F172A', hair: ['#1C1917', '#3B2F2F'],
      hat: 'none', prop: 'briefcase', speed: 28, sys: 'System 2',
      actsZh: ['正在评估租金波动影响', '正在与商户讨论合作提案', '正在关注信贷政策动向'],
      actsEn: ['Assessing rent volatility', 'Negotiating merchant tie-up', 'Tracking credit policy news'],
      chipsZh: ['讨论政策', '投票表决'], chipsEn: ['Policy', 'Vote'],
    },
    {
      key: 'parent', count: 4, zh: '年轻父母', en: 'Parent', ages: [34, 37, 32, 40],
      home: ['home', 'market'], work: ['civic', 'home'],
      coats: ['#B46957', '#5E7C6D', '#C08552'], trim: '#F8FAFC', pants: '#334155', hair: ['#292524', '#44322A'],
      hat: 'bun', prop: 'tote', speed: 22, sys: 'System 1',
      actsZh: ['正在比价社区生鲜菜篮', '正在预约儿科门诊号源', '正在关注学区治理公示'],
      actsEn: ['Comparing grocery prices', 'Booking pediatric clinic slot', 'Reviewing school notice'],
      chipsZh: ['比价消费', '预约分诊'], chipsEn: ['Compare', 'Triage'],
    },
    {
      key: 'kol', count: 4, zh: '内容创作者', en: 'KOL Creator', ages: [24, 28, 31, 26],
      home: ['square', 'market'], work: ['square', 'work'],
      coats: ['#E7E2D8', '#CBD5E1'], trim: '#1D4ED8', pants: '#334155', hair: ['#27272A', '#5C3A21', '#1E293B'],
      hat: 'beret_dark', prop: 'phone', speed: 26, sys: 'System 1',
      actsZh: ['正在直播核查热点传闻', '正在收集市民投票意见', '正在观察跨圈舆情扩散'],
      actsEn: ['Live-checking viral rumors', 'Polling citizen opinions', 'Tracking cross-circle buzz'],
      chipsZh: ['核查传闻', '投票表决'], chipsEn: ['Fact-check', 'Vote'],
    },
    {
      key: 'farmer', count: 3, zh: '农户摊主', en: 'Market Grower', ages: [49, 55, 43],
      home: ['market', 'home'], work: ['market', 'square'],
      coats: ['#5D6F4B', '#6E7F5A'], trim: '#C8A878', pants: '#44403C', hair: ['#292524', '#52525B'],
      hat: 'straw', prop: 'basket', speed: 20, sys: 'System 1',
      actsZh: ['正在调整今日果蔬定价', '正在与邻摊商议进货渠道', '正在核实农产品补贴细则'],
      actsEn: ['Adjusting fresh produce price', 'Coordinating wholesale drop', 'Checking subsidy details'],
      chipsZh: ['比价消费', '讨论政策'], chipsEn: ['Compare', 'Policy'],
    },
    {
      key: 'banker', count: 4, zh: '金融分析师', en: 'Financial Analyst', ages: [33, 39, 44, 29],
      home: ['work', 'square'], work: ['work', 'civic'],
      coats: ['#1E3A5F', '#274463'], trim: '#1D4ED8', pants: '#0F172A', hair: ['#0F172A', '#3B2F2F'],
      hat: 'glasses', prop: 'briefcase', speed: 26, sys: 'System 2',
      actsZh: ['正在研判流动性冲击信号', '正在参与风险准备金投票', '正在核查行业公告摘要'],
      actsEn: ['Monitoring liquidity signals', 'Voting on reserve guidance', 'Verifying filing summaries'],
      chipsZh: ['投票表决', '讨论政策'], chipsEn: ['Vote', 'Policy'],
    },
  ];

  const SKIN_TONES = ['#F5D2B8', '#EDC19E', '#E0AE87', '#C98E67', '#F2C9AC'];

  // ---------- 3. CRISP 14×18 PIXEL SPRITE BAKER (4-FRAME WALK CYCLE) ----------
  function shadeHex(hex, amt) {
    const clean = hex.replace('#', '');
    const n = parseInt(clean, 16);
    const r = clamp(((n >> 16) & 255) + amt, 0, 255);
    const g = clamp(((n >> 8) & 255) + amt, 0, 255);
    const b = clamp((n & 255) + amt, 0, 255);
    return `rgb(${r},${g},${b})`;
  }

  function bakeCitizenFrames(cfg) {
    const frames = [];
    const outline = '#1E293B';
    const skin = cfg.skin;
    const coat = cfg.coat;
    const coatDark = shadeHex(coat, -24);
    const trim = cfg.trim;
    const pants = cfg.pants;
    const hair = cfg.hair;
    const shoe = '#0F172A';

    // 4-frame stride offsets: 0=neutral, 1=left fwd, 2=pass, 3=right fwd
    const stride = [
      { ly: 0, ry: 0, la: 0, ra: 0, bob: 0 },
      { ly: -1, ry: 1, la: 1, ra: -1, bob: -1 },
      { ly: 0, ry: 0, la: 0, ra: 0, bob: 0 },
      { ly: 1, ry: -1, la: -1, ra: 1, bob: -1 },
    ];

    for (let f = 0; f < 4; f++) {
      const c = document.createElement('canvas');
      c.width = SPRITE_W;
      c.height = SPRITE_H;
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      const s = stride[f];
      const by = s.bob;

      const px = (x, y, col, w = 1, h = 1) => {
        g.fillStyle = col;
        g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      };

      // Subtle outline-framed head (x:4..9, y:2..6)
      px(4, 1 + by, outline, 6, 1);
      px(3, 2 + by, outline, 1, 5);
      px(10, 2 + by, outline, 1, 5);

      // Hair / hat
      if (cfg.hat === 'straw') {
        px(4, 1 + by, '#D6B97A', 6, 2);
        px(2, 3 + by, '#C4A05C', 10, 1);
        px(4, 2 + by, '#8F5F3D', 6, 1);
      } else if (cfg.hat === 'helmet') {
        px(3, 1 + by, '#1D4ED8', 8, 3);
        px(4, 1 + by, '#3B82F6', 4, 1);
        px(3, 3 + by, '#F59E0B', 8, 1);
      } else if (cfg.hat === 'beret' || cfg.hat === 'beret_dark') {
        px(3, 1 + by, cfg.hat === 'beret' ? '#9B4D44' : '#0F172A', 7, 2);
        px(4, 2 + by, hair, 6, 1);
        px(4, 3 + by, hair, 1, 2);
        px(9, 3 + by, hair, 1, 2);
      } else if (cfg.hat === 'cap') {
        px(4, 1 + by, '#1E3A8A', 6, 2);
        px(4, 2 + by, '#1E3A8A', 8, 1);
        px(4, 3 + by, hair, 1, 2);
      } else if (cfg.hat === 'bun') {
        px(5, 0 + by, hair, 4, 2);
        px(4, 2 + by, hair, 6, 2);
        px(4, 3 + by, hair, 1, 3);
        px(9, 3 + by, hair, 1, 3);
      } else {
        px(4, 2 + by, hair, 6, 2);
        px(4, 3 + by, hair, 1, 2);
        px(9, 3 + by, hair, 1, 2);
      }

      // Face & subtle eyes
      px(4, 4 + by, skin, 6, 3);
      if (cfg.hat === 'glasses') {
        px(5, 4 + by, '#0F172A', 2, 1);
        px(8, 4 + by, '#0F172A', 2, 1);
        px(7, 4 + by, '#64748B', 1, 1);
        px(5, 5 + by, '#CBD5E1', 2, 1);
        px(8, 5 + by, '#CBD5E1', 2, 1);
      } else {
        px(5, 5 + by, '#0F172A', 1, 1);
        px(8, 5 + by, '#0F172A', 1, 1);
      }
      // Subtle cheek warmth
      px(4, 6 + by, '#E2A28D', 1, 1);
      px(9, 6 + by, '#E2A28D', 1, 1);

      // Backpack / parcel behind torso
      if (cfg.prop === 'backpack') {
        px(2, 7 + by, trim, 2, 5);
        px(2, 7 + by, outline, 1, 5);
      } else if (cfg.prop === 'parcel') {
        px(0, 8 + by, '#F59E0B', 3, 4);
        px(0, 8 + by, '#B45309', 3, 1);
        px(1, 9 + by, '#FEF3C7', 1, 1);
      }

      // Torso (y:7..12)
      px(4, 7 + by, outline, 6, 1);
      px(3, 8 + by, coatDark, 2, 4 + s.la);
      px(9, 8 + by, coatDark, 2, 4 + s.ra);
      px(4, 8 + by, coat, 6, 5);

      // Hands
      px(3, 11 + by + s.la, skin, 1, 1);
      px(10, 11 + by + s.ra, skin, 1, 1);

      // Signature outfit accents
      if (cfg.prop === 'stethoscope') {
        px(5, 7 + by, trim, 1, 3);
        px(8, 7 + by, trim, 1, 3);
        px(6, 10 + by, trim, 2, 1);
        px(4, 12 + by, coat, 6, 2); // longer lab coat
      } else if (cfg.prop === 'briefcase') {
        px(6, 8 + by, trim, 2, 2); // tie / shirt
        px(7, 9 + by, '#1D4ED8', 1, 3);
        px(10, 11 + by + s.ra, '#44322A', 3, 3);
        px(11, 10 + by + s.ra, '#44322A', 1, 1);
      } else if (cfg.prop === 'laptop_bag') {
        px(5, 8 + by, '#1D4ED8', 1, 1);
        px(6, 9 + by, '#1D4ED8', 1, 1);
        px(7, 10 + by, '#1D4ED8', 1, 1);
        px(9, 11 + by + s.ra, '#1E293B', 3, 2);
      } else if (cfg.prop === 'tote') {
        px(10, 10 + by + s.ra, '#E7E2D8', 3, 3);
        px(11, 9 + by + s.ra, '#C8A878', 1, 1);
      } else if (cfg.prop === 'cane') {
        px(5, 7 + by, '#E2E8F0', 4, 1); // scarf
        px(11, 10 + by, '#78553A', 1, 7);
        px(10, 10 + by, '#78553A', 1, 1);
      } else if (cfg.prop === 'phone') {
        px(11, 9 + by + s.ra, '#0F172A', 2, 2);
        px(11, 9 + by + s.ra, '#60A5FA', 1, 1);
      } else if (cfg.prop === 'basket') {
        px(4, 10 + by, '#C8A878', 6, 2);
        px(10, 11 + by + s.ra, '#A67B46', 3, 3);
        px(10, 10 + by + s.ra, '#4D7C0F', 3, 1);
      } else if (cfg.prop === 'parcel') {
        px(5, 9 + by, '#F59E0B', 4, 1); // reflective stripe
      }

      // Legs & stride (y:13..16)
      px(4, 13, pants, 2, Math.max(1, 3 + s.ly));
      px(8, 13, pants, 2, Math.max(1, 3 + s.ry));
      // Shoes
      px(4, clamp(16 + s.ly, 15, 17), shoe, 2, 1);
      px(8, clamp(16 + s.ry, 15, 17), shoe, 2, 1);

      frames.push(c);
    }
    return frames;
  }

  // ---------- 4. STATIC WORLD LAYER (CRISP ARCHITECTURAL PIXEL DIORAMA) ----------
  function drawPixelRect(ctx, x, y, w, h, col) {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function drawRoundedPlinth(ctx, cx, cy, rx, ry, sp) {
    const r = 14;
    const x = Math.round(cx - rx);
    const y = Math.round(cy - ry);
    const w = Math.round(rx * 2);
    const h = Math.round(ry * 2);
    const drop = 9;

    // Soft ambient contact shadow
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.055)';
    ctx.beginPath();
    ctx.roundRect(x + 4, y + drop + 5, w, h, r);
    ctx.fill();

    // Extruded beveled architectural side
    ctx.fillStyle = sp.bevel;
    ctx.beginPath();
    ctx.roundRect(x, y + drop, w, h, r);
    ctx.fill();

    // Top pastel slab
    ctx.fillStyle = sp.top;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();

    // Crisp hairline border + top specular edge
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.09)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.moveTo(x + r, y + 1);
    ctx.lineTo(x + w - r, y + 1);
    ctx.stroke();

    // Subtle internal tile grain
    ctx.fillStyle = 'rgba(15, 23, 42, 0.024)';
    for (let tx = x + 16; tx < x + w - 12; tx += 18) {
      for (let ty = y + 16; ty < y + h - 12; ty += 18) {
        ctx.fillRect(tx, ty, 2, 2);
      }
    }
    ctx.restore();
  }

  function drawPixelTree(ctx, x, y, style, u) {
    // Contact shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.09)';
    ctx.beginPath();
    ctx.ellipse(x + 1, y + u * 0.8, u * 3.4, u * 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
    if (style === 'cypress') {
      drawPixelRect(ctx, x - u * 0.6, y - u * 2.5, u * 1.2, u * 3, '#7C624A');
      drawPixelRect(ctx, x - u * 1.8, y - u * 8.5, u * 3.6, u * 6.5, '#547B6A');
      drawPixelRect(ctx, x - u * 1.1, y - u * 10.5, u * 2.2, u * 2.5, '#6B9382');
      drawPixelRect(ctx, x - u * 1.3, y - u * 8, u * 1.2, u * 4.2, '#7AA391');
    } else {
      drawPixelRect(ctx, x - u * 0.7, y - u * 3.0, u * 1.4, u * 3.4, '#8A6F56');
      drawPixelRect(ctx, x - u * 3.0, y - u * 7.2, u * 6.0, u * 4.4, '#6A8F73');
      drawPixelRect(ctx, x - u * 2.2, y - u * 8.8, u * 4.4, u * 2.0, '#7DA386');
      drawPixelRect(ctx, x - u * 2.2, y - u * 6.8, u * 2.2, u * 2.0, '#90B598');
      drawPixelRect(ctx, x + u * 1.0, y - u * 4.4, u * 1.8, u * 1.4, '#567860');
    }
  }

  function drawCottage(ctx, x, y, roofMain, roofDark, u) {
    // Shadow
    drawPixelRect(ctx, x - u * 9, y + u * 1, u * 21, u * 3, 'rgba(15,23,42,0.08)');
    // Walls
    drawPixelRect(ctx, x - u * 8, y - u * 7, u * 16, u * 9, '#F9F7F1');
    drawPixelRect(ctx, x + u * 4, y - u * 7, u * 4, u * 9, '#EBE5D9');
    drawPixelRect(ctx, x - u * 8, y + u * 1, u * 16, u * 1.2, '#CBD5E1');
    // Pitched roof
    for (let r = 0; r < 6; r++) {
      const rw = u * (19 - r * 2.4);
      drawPixelRect(ctx, x - rw / 2, y - u * (8.2 + r * 1.2), rw, u * 1.4, r % 2 === 0 ? roofMain : roofDark);
    }
    // Chimney
    drawPixelRect(ctx, x + u * 3.5, y - u * 15, u * 2.6, u * 4.2, '#94A3B8');
    drawPixelRect(ctx, x + u * 3.1, y - u * 15.6, u * 3.4, u * 1, '#64748B');
    // Door + warm windows
    drawPixelRect(ctx, x - u * 1.8, y - u * 3.6, u * 3.6, u * 5.2, '#7C5E49');
    drawPixelRect(ctx, x + u * 0.7, y - u * 1.2, u * 0.7, u * 0.7, '#FDE68A');
    drawPixelRect(ctx, x - u * 6.2, y - u * 4.2, u * 2.8, u * 2.8, '#BAE6FD');
    drawPixelRect(ctx, x - u * 6.2, y - u * 4.2, u * 2.8, u * 0.5, '#64748B');
    drawPixelRect(ctx, x + u * 3.4, y - u * 4.2, u * 2.8, u * 2.8, '#FEF3C7');
    drawPixelRect(ctx, x + u * 3.4, y - u * 4.2, u * 2.8, u * 0.5, '#64748B');
  }

  function drawOfficeTower(ctx, x, y, u) {
    drawPixelRect(ctx, x - u * 11, y + u * 1.2, u * 25, u * 3.2, 'rgba(15,23,42,0.09)');
    // Main glass tower
    drawPixelRect(ctx, x - u * 8, y - u * 21, u * 14, u * 23, '#F8FAFC');
    drawPixelRect(ctx, x + u * 3, y - u * 21, u * 3, u * 23, '#DCE6F2');
    // Roof rim & mechanical box
    drawPixelRect(ctx, x - u * 8.5, y - u * 22, u * 15, u * 1.5, '#334155');
    drawPixelRect(ctx, x - u * 5.5, y - u * 24.5, u * 6, u * 2.8, '#CBD5E1');
    drawPixelRect(ctx, x - u * 4.5, y - u * 24, u * 1.5, u * 1.5, '#94A3B8');
    // Crisp architectural cobalt windows grid
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 3; col++) {
        const wy = y - u * (19 - row * 3.6);
        const wx = x - u * (6.2 - col * 3.8);
        const lit = (row + col) % 3 === 0 ? '#1D4ED8' : ((row + col) % 2 === 0 ? '#93C5FD' : '#CBD5E1');
        drawPixelRect(ctx, wx, wy, u * 2.4, u * 2.1, lit);
      }
    }
    // Annex studio wing
    drawPixelRect(ctx, x + u * 5, y - u * 12, u * 8, u * 14, '#EFF6FF');
    drawPixelRect(ctx, x + u * 5, y - u * 12.8, u * 8.5, u * 1.1, '#475569');
    drawPixelRect(ctx, x + u * 6.5, y - u * 9.5, u * 5, u * 3, '#BFDBFE');
    drawPixelRect(ctx, x + u * 6.5, y - u * 5.0, u * 5, u * 3, '#60A5FA');
    // Lobby glass door
    drawPixelRect(ctx, x - u * 3.2, y - u * 2.4, u * 4.4, u * 4.0, '#1E3A8A');
  }

  function drawClinicHall(ctx, x, y, u) {
    drawPixelRect(ctx, x - u * 11, y + u * 1.2, u * 25, u * 3.2, 'rgba(15,23,42,0.08)');
    // Main white civic body
    drawPixelRect(ctx, x - u * 10, y - u * 12, u * 20, u * 14, '#FFFFFF');
    drawPixelRect(ctx, x + u * 6, y - u * 12, u * 4, u * 14, '#E2ECEA');
    // Pediment roof
    drawPixelRect(ctx, x - u * 11, y - u * 13.5, u * 22, u * 1.8, '#0F766E');
    drawPixelRect(ctx, x - u * 8, y - u * 15.2, u * 16, u * 1.9, '#115E59');
    // Crisp teal medical cross emblem
    drawPixelRect(ctx, x - u * 2.6, y - u * 11.4, u * 5.2, u * 5.2, '#ECFDF5');
    drawPixelRect(ctx, x - u * 0.7, y - u * 10.6, u * 1.4, u * 3.6, '#0F766E');
    drawPixelRect(ctx, x - u * 1.8, y - u * 9.5, u * 3.6, u * 1.4, '#0F766E');
    // Portico columns
    [-7, -3.5, 2.5, 6].forEach(cxOff => {
      drawPixelRect(ctx, x + u * cxOff, y - u * 6, u * 1.1, u * 7.6, '#CBD5E1');
    });
    // Entrance doors & flanking windows
    drawPixelRect(ctx, x - u * 1.8, y - u * 4.5, u * 3.6, u * 6.1, '#0F766E');
    drawPixelRect(ctx, x - u * 1.2, y - u * 3.9, u * 2.4, u * 4.9, '#CCFBF1');
    drawPixelRect(ctx, x - u * 8.6, y - u * 9.5, u * 2.4, u * 2.2, '#BAE6FD');
    drawPixelRect(ctx, x + u * 6.2, y - u * 9.5, u * 2.4, u * 2.2, '#BAE6FD');
    // Base steps
    drawPixelRect(ctx, x - u * 11, y + u * 1.2, u * 22, u * 1.0, '#94A3B8');
  }

  function drawMarketStall(ctx, x, y, stripeA, stripeB, u) {
    drawPixelRect(ctx, x - u * 5.2, y + u * 0.8, u * 11, u * 2.0, 'rgba(15,23,42,0.08)');
    // Counter & wooden base
    drawPixelRect(ctx, x - u * 5, y - u * 2.5, u * 10, u * 3.8, '#D6C4A8');
    drawPixelRect(ctx, x - u * 5, y - u * 3.2, u * 10, u * 0.9, '#A67B46');
    // Poles
    drawPixelRect(ctx, x - u * 4.5, y - u * 7.2, u * 0.8, u * 4.4, '#7C5E49');
    drawPixelRect(ctx, x + u * 3.7, y - u * 7.2, u * 0.8, u * 4.4, '#7C5E49');
    // Striped awning
    for (let i = 0; i < 6; i++) {
      drawPixelRect(ctx, x - u * 5.4 + i * u * 1.8, y - u * 8.8, u * 1.8, u * 2.6, i % 2 === 0 ? stripeA : stripeB);
    }
    drawPixelRect(ctx, x - u * 5.4, y - u * 6.4, u * 10.8, u * 0.6, 'rgba(15,23,42,0.14)');
    // Tiny goods dots
    drawPixelRect(ctx, x - u * 3.4, y - u * 4.2, u * 1.4, u * 1.1, '#E07A5F');
    drawPixelRect(ctx, x - u * 1.2, y - u * 4.2, u * 1.4, u * 1.1, '#6A994E');
    drawPixelRect(ctx, x + u * 1.1, y - u * 4.2, u * 1.4, u * 1.1, '#F2CC8F');
  }

  function buildWorldStaticLayer(W, H, dpr, mobile, spherePx) {
    const off = document.createElement('canvas');
    off.width = Math.max(1, Math.floor(W * dpr));
    off.height = Math.max(1, Math.floor(H * dpr));
    const ctx = off.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;

    const u = mobile ? 1.85 : clamp(W / 540, 2.0, 2.75);

    // 1. Subtle editorial drafting grid + micro crosshairs (right diorama side)
    ctx.save();
    const grid = 36;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.032)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= W; x += grid) {
      ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H);
    }
    for (let y = 0; y <= H; y += grid) {
      ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(29, 78, 216, 0.08)';
    for (let x = grid * 2; x < W; x += grid * 3) {
      for (let y = grid; y < H; y += grid * 3) {
        const alpha = mobile ? 0.5 : smoothstep(0.32, 0.52, x / W);
        if (alpha <= 0.05) continue;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(x - 3, y + 0.5); ctx.lineTo(x + 4, y + 0.5);
        ctx.moveTo(x + 0.5, y - 3); ctx.lineTo(x + 0.5, y + 4);
        ctx.stroke();
      }
    }
    ctx.restore();

    // 2. Crisp paved stone paths linking all 5 spheres
    const drawPath = (a, b, width) => {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.09)';
      ctx.lineWidth = width + 4;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      ctx.strokeStyle = '#EAE6DC';
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.restore();
    };
    PATH_PAIRS.forEach(([ia, ib], idx) => {
      drawPath(spherePx[ia], spherePx[ib], idx < 4 ? (mobile ? 11 : 15) : (mobile ? 8 : 11));
    });

    // 3. Draw 5 raised editorial pastel plinths
    spherePx.forEach(sp => drawRoundedPlinth(ctx, sp.x, sp.y, sp.rx, sp.ry, sp));

    // Central Town Square concentric cobblestone ring + benches
    const sq = spherePx[2];
    ctx.save();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.09)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.ellipse(sq.x, sq.y + 2, sq.rx * 0.56, sq.ry * 0.56, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 4. Pixel architecture landmarks on each plinth
    // Home: 2 cottages + picket fence accents + trees
    const hm = spherePx[0];
    drawCottage(ctx, hm.x - u * 8.5, hm.y - u * 6.5, '#C87A62', '#B0654E', u * 0.92);
    drawCottage(ctx, hm.x + u * 8.5, hm.y - u * 2.0, '#6B8BA4', '#55728A', u * 0.85);
    drawPixelTree(ctx, hm.x - u * 19, hm.y + u * 8, 'round', u * 0.88);
    drawPixelTree(ctx, hm.x + u * 18, hm.y - u * 10, 'round', u * 0.8);
    drawPixelTree(ctx, hm.x - u * 1, hm.y + u * 13, 'round', u * 0.72);
    // Tiny white picket fence
    for (let i = 0; i < 6; i++) {
      drawPixelRect(ctx, hm.x - u * 15 + i * u * 2.2, hm.y + u * 0.5, u * 0.9, u * 3.0, '#FFFFFF');
    }
    drawPixelRect(ctx, hm.x - u * 15.3, hm.y + u * 1.4, u * 12.2, u * 0.6, '#E2E8F0');

    // Workplace: modern glass tower + annex + neat planters
    const wk = spherePx[1];
    drawOfficeTower(ctx, wk.x - u * 1, wk.y - u * 0.5, u * 0.86);
    drawPixelTree(ctx, wk.x - u * 19, wk.y + u * 6, 'cypress', u * 0.86);
    drawPixelTree(ctx, wk.x + u * 17, wk.y + u * 7, 'cypress', u * 0.86);

    // Town Square: minimalist benches + kiosk + birch trees (fountain animated live!)
    drawPixelRect(ctx, sq.x - u * 16, sq.y - u * 9, u * 6.5, u * 2.2, '#A67B46');
    drawPixelRect(ctx, sq.x + u * 10, sq.y - u * 9, u * 6.5, u * 2.2, '#A67B46');
    drawPixelRect(ctx, sq.x - u * 15.5, sq.y + u * 10, u * 6.5, u * 2.2, '#A67B46');
    // Small news/bulletin kiosk
    drawPixelRect(ctx, sq.x + u * 12, sq.y + u * 4, u * 7, u * 5, '#FFFFFF');
    drawPixelRect(ctx, sq.x + u * 11.4, sq.y + u * 2.5, u * 8.2, u * 1.7, '#1D4ED8');
    drawPixelRect(ctx, sq.x + u * 13, sq.y + u * 5.2, u * 5, u * 2.6, '#DBEAFE');
    drawPixelTree(ctx, sq.x - u * 21, sq.y - u * 2, 'round', u * 0.78);
    drawPixelTree(ctx, sq.x + u * 21, sq.y - u * 10, 'round', u * 0.72);

    // Civic / Hospital
    const cv = spherePx[3];
    drawClinicHall(ctx, cv.x - u * 1, cv.y + u * 1, u * 0.9);
    drawPixelTree(ctx, cv.x - u * 18, cv.y + u * 9, 'cypress', u * 0.82);
    drawPixelTree(ctx, cv.x + u * 17, cv.y + u * 8, 'cypress', u * 0.82);
    drawPixelTree(ctx, cv.x + u * 16, cv.y - u * 9, 'round', u * 0.74);

    // Market District: 3 striped stalls + patio umbrella + crates
    const mk = spherePx[4];
    drawMarketStall(ctx, mk.x - u * 10, mk.y - u * 3.5, '#C87A62', '#FAF8F5', u * 0.88);
    drawMarketStall(ctx, mk.x + u * 9, mk.y - u * 4.5, '#1D4ED8', '#F8FAFC', u * 0.86);
    drawMarketStall(ctx, mk.x + u * 0, mk.y + u * 8.5, '#5E7C6D', '#FAF8F5', u * 0.88);
    drawPixelTree(ctx, mk.x - u * 19, mk.y + u * 9, 'round', u * 0.75);
    drawPixelTree(ctx, mk.x + u * 19, mk.y + u * 9, 'round', u * 0.75);

    // Soft ambient trees tucked neatly between plinths (far from headline text!)
    if (!mobile) {
      drawPixelTree(ctx, W * 0.42, H * 0.52, 'round', u * 0.78);
      drawPixelTree(ctx, W * 0.94, H * 0.50, 'round', u * 0.82);
      drawPixelTree(ctx, W * 0.67, H * 0.14, 'cypress', u * 0.78);
      drawPixelTree(ctx, W * 0.67, H * 0.90, 'round', u * 0.74);
    }

    // 5. Left-side serene fade wash so hero copy stays razor legible
    const fadeW = mobile ? W : W * 0.48;
    const grad = mobile
      ? ctx.createLinearGradient(0, 0, 0, H * 0.42)
      : ctx.createLinearGradient(0, 0, fadeW, 0);
    grad.addColorStop(0, '#F7F8FA');
    grad.addColorStop(0.68, 'rgba(247,248,250,0.88)');
    grad.addColorStop(1, 'rgba(247,248,250,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, fadeW, mobile ? H * 0.42 : H);

    return off;
  }

  // ---------- 5. MAIN HERO PANORAMA CONTROLLER ----------
  const HERO = {
    canvas: null,
    ctx: null,
    stage: null,
    staticLayer: null,
    tooltipEl: null,
    w: 0, h: 0, dpr: 1, mobile: false, spriteScale: 2,
    spherePx: [],
    citizens: [],
    ties: [],
    chips: [],
    ripples: [],
    hovered: null,
    mouse: { x: -9999, y: -9999, active: false },
    rafId: null,
    inView: true,
    ready: false,
    lastTime: 0,
    nextChipAt: 0,
    nextTieAt: 0,
    hasClicked: false,
    cascadeTimer: null,
    resizeObs: null,
    interObs: null,
  };

  function ensureTooltipEl(stage) {
    let el = document.getElementById('v22HeroCitizenTip');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v22HeroCitizenTip';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-hidden', 'true');
      stage.appendChild(el);
    }
    return el;
  }

  function updateLegendAndHint() {
    const zh = isZh();
    const hintTxt = document.getElementById('v15HeroHintTxt');
    if (hintTxt) {
      hintTxt.textContent = zh
        ? '悬停市民查看身份 · 点击画布触发社会信息波'
        : 'Hover any citizen · Click to send a social signal wave';
    }
    const leg = document.querySelector('#introHeroSec .cluster-legend');
    if (leg) {
      leg.innerHTML = zh
        ? `<span class="prop-leg-item"><i class="prop-dot" style="background:#1D4ED8;"></i><span>社交互动</span></span>` +
          `<span class="prop-leg-item"><i class="prop-dot" style="background:#0F766E;"></i><span>跨圈传播</span></span>` +
          `<span class="prop-leg-item" style="color:#64748B;"><span>5 生活圈 · 42 位像素市民</span></span>`
        : `<span class="prop-leg-item"><i class="prop-dot" style="background:#1D4ED8;"></i><span>Social ties</span></span>` +
          `<span class="prop-leg-item"><i class="prop-dot" style="background:#0F766E;"></i><span>Cross-sphere wave</span></span>` +
          `<span class="prop-leg-item" style="color:#64748B;"><span>5 Spheres · 42 Citizens</span></span>`;
    }
  }

  function getSpherePos(id) {
    return HERO.spherePx.find(s => s.id === id) || HERO.spherePx[2];
  }

  function pickWalkTarget(c, rng) {
    const targetId = (rng() < 0.34)
      ? 'square'
      : (rng() < 0.55 ? c.workSphere : c.homeSphere);
    const sp = getSpherePos(targetId);
    const ang = rng() * Math.PI * 2;
    const rad = 0.25 + rng() * 0.48;
    // Stay gently in the lower/front courtyard so citizens don't cover roofs constantly
    const ox = Math.cos(ang) * sp.rx * rad * 0.92;
    const oy = Math.max(-sp.ry * 0.12, Math.sin(ang) * sp.ry * rad * 0.85) + sp.ry * 0.22;
    return {
      sphereId: targetId,
      x: clamp(sp.x + ox, 24, HERO.w - 24),
      y: clamp(sp.y + oy, 38, HERO.h - 24),
    };
  }

  function buildWorld() {
    const canvas = document.getElementById('introCanvas');
    const stage = document.getElementById('introHeroSec');
    if (!canvas || !stage) return;

    const rect = stage.getBoundingClientRect();
    const W = Math.max(320, Math.floor(rect.width || window.innerWidth));
    const H = Math.max(460, Math.floor(rect.height || 580));
    const mobile = W < 900;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    HERO.canvas = canvas;
    HERO.stage = stage;
    HERO.w = W; HERO.h = H; HERO.dpr = dpr; HERO.mobile = mobile;
    HERO.spriteScale = mobile ? 1.65 : (W >= 1360 ? 2.0 : 1.85);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    HERO.ctx = canvas.getContext('2d');
    HERO.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    HERO.tooltipEl = ensureTooltipEl(stage);

    HERO.spherePx = SPHERES.map(sp => ({
      ...sp,
      x: (mobile ? sp.mobNx : sp.nx) * W,
      y: (mobile ? sp.mobNy : sp.ny) * H,
      rx: (mobile ? 0.175 : sp.rx) * W,
      ry: (mobile ? 0.088 : sp.ry) * H,
    }));

    HERO.staticLayer = buildWorldStaticLayer(W, H, dpr, mobile, HERO.spherePx);

    // Build all 42 distinct animated pixel-art citizens
    const rng = makeRng(202622);
    const list = [];
    let cid = 0;
    ARCHETYPES.forEach(arch => {
      for (let i = 0; i < arch.count; i++) {
        const homeSphere = arch.home[i % arch.home.length];
        const workSphere = arch.work[i % arch.work.length];
        const coat = arch.coats[i % arch.coats.length];
        const hair = arch.hair[i % arch.hair.length];
        const skin = SKIN_TONES[(cid + i) % SKIN_TONES.length];
        const frames = bakeCitizenFrames({
          hat: arch.hat, prop: arch.prop, coat, trim: arch.trim, pants: arch.pants, hair, skin,
        });
        const spHome = getSpherePos(cid % 3 === 0 ? 'square' : homeSphere);
        const ang = rng() * Math.PI * 2;
        const x = spHome.x + Math.cos(ang) * spHome.rx * (0.28 + rng() * 0.45);
        const y = spHome.y + Math.max(-spHome.ry * 0.08, Math.sin(ang) * spHome.ry * 0.65) + spHome.ry * 0.24;
        const citizen = {
          id: cid++,
          archKey: arch.key,
          roleZh: arch.zh,
          roleEn: arch.en,
          age: arch.ages[i % arch.ages.length],
          sys: arch.sys,
          homeSphere,
          workSphere,
          curSphere: spHome.id,
          actZh: arch.actsZh[i % arch.actsZh.length],
          actEn: arch.actsEn[i % arch.actsEn.length],
          chipsZh: arch.chipsZh,
          chipsEn: arch.chipsEn,
          frames,
          x, y,
          targetX: x, targetY: y, targetSphere: spHome.id,
          speed: arch.speed * (0.86 + rng() * 0.28),
          facing: rng() < 0.5 ? 1 : -1,
          state: rng() < 0.48 ? 'chat' : 'walk',
          waitTimer: 1.5 + rng() * 5.0,
          animPhase: rng() * 4,
          waveGlow: 0,
          wavePause: 0,
          rngSeed: rng(),
        };
        if (citizen.state === 'walk') {
          const tgt = pickWalkTarget(citizen, rng);
          citizen.targetX = tgt.x;
          citizen.targetY = tgt.y;
          citizen.targetSphere = tgt.sphereId;
        }
        list.push(citizen);
      }
    });

    HERO.citizens = list;
    HERO.ties = [];
    HERO.chips = [];
    HERO.ripples = [];
    HERO.hovered = null;
    HERO.ready = true;

    const now = performance.now();
    for (let k = 0; k < 4; k++) spawnAmbientTie(now - k * 450);
    for (let k = 0; k < 2; k++) spawnMicroChip(now - k * 900, false);
    HERO.nextTieAt = now + 700;
    HERO.nextChipAt = now + 1300;
    updateLegendAndHint();
  }

  function spawnAmbientTie(now, fromCitizen, toCitizen, isWave = false) {
    if (!HERO.citizens.length) return;
    if (!isWave && HERO.ties.length >= 9) return;
    let a = fromCitizen, b = toCitizen;
    if (!a || !b) {
      const chatters = HERO.citizens.filter(c => c.state === 'chat');
      const pool = chatters.length >= 4 ? chatters : HERO.citizens;
      a = pool[Math.floor(Math.random() * pool.length)];
      let best = null, bestScore = 1e9;
      for (let i = 0; i < HERO.citizens.length; i++) {
        const o = HERO.citizens[i];
        if (o === a) continue;
        const d = Math.hypot(o.x - a.x, o.y - a.y);
        if (d > 26 && d < (isWave ? 260 : 185) && d < bestScore) {
          if (Math.random() < 0.45) { best = o; bestScore = d; }
        }
      }
      b = best;
    }
    if (!a || !b || a === b) return;
    const crossSphere = a.curSphere !== b.curSphere;
    HERO.ties.push({
      a, b, start: now, dur: isWave ? 1350 : (2400 + Math.random() * 1400),
      cross: crossSphere || isWave, isWave,
    });
  }

  function spawnMicroChip(now, isWave = false, forceCitizen = null) {
    const cap = isWave ? 4 : 3;
    if (HERO.chips.length >= cap) return;
    const minDist = 118;
    const cands = forceCitizen ? [forceCitizen] : HERO.citizens.filter(c => {
      if (c.state !== 'chat' && !isWave) return false;
      if (!HERO.mobile && c.x < HERO.w * 0.42) return false;
      if (c.y < 68 || c.y > HERO.h - 46) return false;
      return !HERO.chips.some(ch => Math.hypot(ch.citizen.x - c.x, ch.citizen.y - c.y) < minDist);
    });
    if (!cands.length) return;
    const c = cands[Math.floor(Math.random() * cands.length)];
    const zh = isZh();
    const pool = zh ? c.chipsZh : c.chipsEn;
    HERO.chips.push({
      citizen: c,
      text: pool[Math.floor(Math.random() * pool.length)],
      color: c.sys === 'System 2' ? '#1D4ED8' : '#0F766E',
      start: now,
      dur: 3400 + Math.random() * 900,
    });
  }

  function triggerWave(px, py) {
    if (!HERO.ready) return;
    const now = performance.now();
    if (!HERO.hasClicked) {
      HERO.hasClicked = true;
      const hint = document.getElementById('v15HeroHint');
      if (hint) hint.classList.add('is-dismissed');
    }

    HERO.ripples.push({ x: px, y: py, start: now, dur: 1500, maxR: HERO.mobile ? 130 : 210 });
    if (HERO.ripples.length > 4) HERO.ripples.shift();

    const reached = [];
    const sphereSet = new Set();
    for (let i = 0; i < HERO.citizens.length; i++) {
      const c = HERO.citizens[i];
      const d = Math.hypot(c.x - px, c.y - py);
      if (d < (HERO.mobile ? 140 : 195)) {
        c.waveGlow = 1.0;
        c.wavePause = 1.2;
        c.facing = (px >= c.x) ? 1 : -1;
        reached.push(c);
        sphereSet.add(c.curSphere);
      }
    }
    // Emit up to 5 crisp cross-sphere propagation arcs
    for (let i = 0; i < Math.min(reached.length - 1, 5); i++) {
      spawnAmbientTie(now + i * 90, reached[i], reached[(i + 1) % reached.length], true);
    }
    if (reached.length > 0) {
      spawnMicroChip(now, true, reached[0]);
      // Relay 1 hop to a neighbor in another sphere
      const other = HERO.citizens.find(c => !reached.includes(c) && Math.hypot(c.x - px, c.y - py) < 340);
      if (other) {
        other.waveGlow = 0.85;
        sphereSet.add(other.curSphere);
        spawnAmbientTie(now + 240, reached[0], other, true);
        reached.push(other);
      }
    }

    const pill = document.getElementById('v15HeroCascadePill');
    if (pill) {
      const zh = isZh();
      const sNames = Array.from(sphereSet).slice(0, 3).map(id => {
        const sp = SPHERES.find(s => s.id === id);
        return sp ? (zh ? sp.zh : sp.en) : id;
      }).join(' · ');
      pill.innerHTML = `<span class="v15-pg-dot" style="background:#0F766E;"></span>` + (zh
        ? `社会信息波扩散：${sNames || '线上广场'}（触达 ${Math.max(1, reached.length)} 位市民）`
        : `Signal wave reached ${Math.max(1, reached.length)} citizens across ${sNames || 'Public Square'}`);
      pill.classList.add('is-visible');
      if (HERO.cascadeTimer) clearTimeout(HERO.cascadeTimer);
      HERO.cascadeTimer = setTimeout(() => pill.classList.remove('is-visible'), 2800);
    }
    if (REDUCED_MOTION) drawFrame(now, 0.016);
    else startLoop();
  }

  function updateTooltip() {
    const el = HERO.tooltipEl;
    if (!el) return;
    const c = HERO.hovered;
    if (!c || !HERO.mouse.active) {
      el.classList.remove('is-open');
      return;
    }
    const zh = isZh();
    const sp = SPHERES.find(s => s.id === c.curSphere) || SPHERES[2];
    const roleLine = zh ? `${c.roleZh} · ${c.age}岁` : `${c.roleEn} · Age ${c.age}`;
    const spLabel = zh ? sp.zh : sp.en;
    const actLine = zh ? c.actZh : c.actEn;
    const sysTag = zh
      ? (c.sys === 'System 2' ? 'System 2 · 审慎推演' : 'System 1 · 直觉回应')
      : (c.sys === 'System 2' ? 'System 2 · Deliberative' : 'System 1 · Intuitive');

    el.innerHTML =
      `<div class="v22-tip-top"><strong>${roleLine}</strong><span class="v22-tip-sp">${spLabel}</span></div>` +
      `<div class="v22-tip-act">${actLine}</div>` +
      `<div class="v22-tip-foot"><span class="v22-tip-dot" style="background:${c.sys === 'System 2' ? '#1D4ED8' : '#0F766E'};"></span><span>${sysTag}</span></div>`;

    const tipW = 228;
    const tipH = 82;
    let lx = c.x + 20;
    let ly = c.y - tipH - 18;
    if (lx + tipW > HERO.w - 14) lx = c.x - tipW - 18;
    if (ly < 16) ly = c.y + 18;
    el.style.transform = `translate3d(${Math.round(lx)}px, ${Math.round(ly)}px, 0)`;
    el.classList.add('is-open');
  }

  function updateHoveredCitizen() {
    if (!HERO.mouse.active) { HERO.hovered = null; updateTooltip(); return; }
    let best = null, bestD = 26;
    for (let i = HERO.citizens.length - 1; i >= 0; i--) {
      const c = HERO.citizens[i];
      const d = Math.hypot(c.x - HERO.mouse.x, (c.y - 16) - HERO.mouse.y);
      if (d < bestD) { bestD = d; best = c; }
    }
    HERO.hovered = best;
    if (HERO.canvas) HERO.canvas.style.cursor = best ? 'pointer' : 'crosshair';
    updateTooltip();
  }

  function drawFrame(now, forcedDt) {
    if (!HERO.ready || !HERO.ctx) return;
    const dt = forcedDt != null ? forcedDt : Math.min(0.05, Math.max(0.001, (now - (HERO.lastTime || now)) / 1000));
    HERO.lastTime = now;
    const ctx = HERO.ctx, W = HERO.w, H = HERO.h;
    const tSec = now * 0.001;

    ctx.clearRect(0, 0, W, H);

    // 1. Static cached diorama layer
    if (HERO.staticLayer) {
      ctx.drawImage(HERO.staticLayer, 0, 0, W, H);
    }

    // 2. Animated central plaza fountain (shimmering glacial cobalt water pixels)
    const sq = HERO.spherePx[2];
    if (sq) {
      const fu = HERO.mobile ? 1.8 : 2.3;
      ctx.fillStyle = '#CBD5E1';
      ctx.beginPath();
      ctx.ellipse(sq.x, sq.y + 2, fu * 7.2, fu * 4.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#93C5FD';
      ctx.beginPath();
      ctx.ellipse(sq.x, sq.y + 1, fu * 5.8, fu * 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
      // Shimmer ring
      const phase = (tSec * 0.7) % 1;
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.72 * (1 - phase)).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(sq.x, sq.y + 1, fu * (1.2 + phase * 4.2), fu * (0.7 + phase * 2.4), 0, 0, Math.PI * 2);
      ctx.stroke();
      // Minimalist stone spout + sparkling water jet
      drawPixelRect(ctx, sq.x - fu * 0.8, sq.y - fu * 4.5, fu * 1.6, fu * 5.0, '#E2E8F0');
      const jetY = sq.y - fu * (5.8 + Math.sin(tSec * 7.5) * 0.6);
      drawPixelRect(ctx, sq.x - fu * 0.5, jetY, fu * 1.0, fu * 1.6, '#FFFFFF');
      drawPixelRect(ctx, sq.x - fu * 1.8, sq.y - fu * (3.2 + Math.cos(tSec * 6.5) * 0.5), fu * 0.9, fu * 0.9, '#DBEAFE');
      drawPixelRect(ctx, sq.x + fu * 0.9, sq.y - fu * (3.5 + Math.sin(tSec * 6.0) * 0.5), fu * 0.9, fu * 0.9, '#DBEAFE');
    }

    // 3. Expanding click social-info ripples
    HERO.ripples = HERO.ripples.filter(rp => (now - rp.start) < rp.dur);
    HERO.ripples.forEach(rp => {
      const u = clamp((now - rp.start) / rp.dur, 0, 1);
      const ease = 1 - Math.pow(1 - u, 3);
      ctx.save();
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.maxR * ease, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(29, 78, 216, ${(0.34 * (1 - u)).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      if (u > 0.14) {
        const u2 = (u - 0.14) / 0.86;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.maxR * 0.72 * (1 - Math.pow(1 - u2, 3)), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(15, 118, 110, ${(0.28 * (1 - u2)).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.restore();
    });

    // 4. Advance citizen movement & organic pauses
    const rng = Math.random;
    for (let i = 0; i < HERO.citizens.length; i++) {
      const c = HERO.citizens[i];
      c.waveGlow = Math.max(0, c.waveGlow - dt * 0.55);
      if (c.wavePause > 0) {
        c.wavePause = Math.max(0, c.wavePause - dt);
        continue;
      }
      if (REDUCED_MOTION) continue;

      if (c.state === 'chat') {
        c.waitTimer -= dt;
        if (c.waitTimer <= 0) {
          const tgt = pickWalkTarget(c, rng);
          c.targetX = tgt.x; c.targetY = tgt.y; c.targetSphere = tgt.sphereId;
          c.state = 'walk';
        }
      } else {
        const dx = c.targetX - c.x;
        const dy = c.targetY - c.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 4) {
          c.curSphere = c.targetSphere;
          c.state = 'chat';
          c.waitTimer = 2.8 + rng() * 5.2;
        } else {
          const step = Math.min(dist, c.speed * dt);
          c.x += (dx / dist) * step;
          c.y += (dy / dist) * step;
          if (Math.abs(dx) > 0.2) c.facing = dx >= 0 ? 1 : -1;
          c.animPhase = (c.animPhase + dt * (c.speed * 0.23)) % 4;
        }
      }
    }

    // 5. Delicate quadratic social-tie arcs + travelling bead
    if (!REDUCED_MOTION && now >= HERO.nextTieAt) {
      spawnAmbientTie(now);
      HERO.nextTieAt = now + 780 + Math.random() * 680;
    }
    HERO.ties = HERO.ties.filter(ti => (now - ti.start) < ti.dur);
    HERO.ties.forEach(ti => {
      const u = clamp((now - ti.start) / ti.dur, 0, 1);
      const fade = Math.sin(u * Math.PI);
      const isHot = ti.isWave || ti.a === HERO.hovered || ti.b === HERO.hovered;
      const ax = ti.a.x, ay = ti.a.y - 22;
      const bx = ti.b.x, by = ti.b.y - 22;
      const mx = (ax + bx) * 0.5;
      const my = (ay + by) * 0.5 - Math.min(46, Math.max(18, Math.hypot(bx - ax, by - ay) * 0.24));
      const rgb = ti.cross ? '15, 118, 110' : '29, 78, 216';

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(mx, my, bx, by);
      ctx.strokeStyle = `rgba(${rgb}, ${((isHot ? 0.58 : 0.26) * fade).toFixed(3)})`;
      ctx.lineWidth = isHot ? 1.5 : 1.0;
      ctx.setLineDash(ti.cross ? [3, 3] : []);
      ctx.stroke();

      // Tiny gliding signal dot
      const mu = 1 - u;
      const px = mu * mu * ax + 2 * mu * u * mx + u * u * bx;
      const py = mu * mu * ay + 2 * mu * u * my + u * u * by;
      ctx.setLineDash([]);
      ctx.fillStyle = `rgba(${rgb}, ${(0.88 * fade).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, isHot ? 2.8 : 2.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 6. Y-sorted crisp pixel citizens with ground shadows & hover/wave rings
    const sorted = HERO.citizens.slice().sort((p, q) => p.y - q.y);
    const sc = HERO.spriteScale;
    const drawW = Math.round(SPRITE_W * sc);
    const drawH = Math.round(SPRITE_H * sc);

    ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < sorted.length; i++) {
      const c = sorted[i];
      const isHov = (c === HERO.hovered);
      const cx = Math.round(c.x);
      const cy = Math.round(c.y);

      // Ground contact shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 1, drawW * 0.30, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Hover or wave ground selection ring
      if (isHov || c.waveGlow > 0.08) {
        ctx.save();
        const op = isHov ? 0.92 : clamp(c.waveGlow * 0.72, 0, 0.72);
        const col = isHov ? '29, 78, 216' : '15, 118, 110';
        ctx.strokeStyle = `rgba(${col}, ${op.toFixed(3)})`;
        ctx.lineWidth = isHov ? 2.0 : 1.5;
        ctx.beginPath();
        ctx.ellipse(cx, cy - 1, drawW * (isHov ? 0.56 : 0.48), isHov ? 7.2 : 6.0, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw pixel sprite (crisp integer coords, horizontal flip when facing left)
      const frameIdx = c.state === 'walk' ? (Math.floor(c.animPhase) % 4) : 0;
      const idleBob = c.state === 'chat' ? Math.round(Math.sin(tSec * 2.4 + c.rngSeed * 6) * 0.8) : 0;
      const sprite = c.frames[frameIdx];

      ctx.save();
      if (c.facing < 0) {
        ctx.translate(cx + drawW / 2, cy - drawH + idleBob);
        ctx.scale(-1, 1);
        ctx.drawImage(sprite, 0, 0, drawW, drawH);
      } else {
        ctx.drawImage(sprite, Math.round(cx - drawW / 2), Math.round(cy - drawH + idleBob), drawW, drawH);
      }
      ctx.restore();
    }

    // 7. Minimalist sphere architectural plaques
    ctx.save();
    const zh = isZh();
    ctx.font = '600 10.5px -apple-system, BlinkMacSystemFont, "Inter", "PingFang SC", sans-serif';
    ctx.textBaseline = 'middle';
    HERO.spherePx.forEach(sp => {
      const label = zh ? sp.zh : sp.en;
      const tw = ctx.measureText(label).width;
      const pw = tw + 18;
      const ph = 20;
      const px = Math.round(sp.x - pw / 2);
      const py = Math.round(sp.y + sp.ry - ph / 2 + 2);

      ctx.fillStyle = sp.labelBg;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.10)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = sp.dot;
      ctx.beginPath();
      ctx.arc(px + 8, py + ph / 2, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0F172A';
      ctx.fillText(label, px + 14, py + ph / 2 + 0.5);
    });
    ctx.restore();

    // 8. Restrained frosted-glass micro status chips (strictly max 3–4 visible!)
    if (!REDUCED_MOTION && now >= HERO.nextChipAt) {
      spawnMicroChip(now, false);
      HERO.nextChipAt = now + 1800 + Math.random() * 1100;
    }
    HERO.chips = HERO.chips.filter(ch => (now - ch.start) < ch.dur);
    ctx.save();
    ctx.font = '600 10.5px -apple-system, BlinkMacSystemFont, "Inter", "PingFang SC", sans-serif';
    ctx.textBaseline = 'middle';
    HERO.chips.forEach(ch => {
      const u = clamp((now - ch.start) / ch.dur, 0, 1);
      const alpha = u < 0.14 ? u / 0.14 : (u > 0.80 ? (1 - u) / 0.20 : 1);
      const rise = (1 - Math.pow(1 - Math.min(1, u * 3), 2)) * 5;
      const tw = ctx.measureText(ch.text).width;
      const pw = tw + 18;
      const ph = 19;
      const bx = Math.round(clamp(ch.citizen.x - pw / 2, HERO.mobile ? 10 : HERO.w * 0.41, W - pw - 10));
      const by = Math.round(ch.citizen.y - drawH - 22 - rise);

      ctx.globalAlpha = clamp(alpha, 0, 0.96);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.10)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, pw, ph, 9.5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = ch.color;
      ctx.beginPath();
      ctx.arc(bx + 7.5, by + ph / 2, 2.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0F172A';
      ctx.fillText(ch.text, bx + 13.5, by + ph / 2 + 0.5);
    });
    ctx.restore();

    if (HERO.hovered) updateTooltip();
  }

  function isLandingActive() {
    if (document.hidden) return false;
    if (window.STATE && window.STATE.introVisible === false) return false;
    const splash = document.getElementById('introSplash');
    if (splash && (splash.hidden || splash.style.display === 'none' || getComputedStyle(splash).display === 'none')) {
      return false;
    }
    if (!HERO.inView) return false;
    return true;
  }

  function tick(now) {
    if (!isLandingActive()) {
      HERO.rafId = null;
      return;
    }
    drawFrame(now);
    HERO.rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!HERO.ready) buildWorld();
    if (REDUCED_MOTION) {
      drawFrame(performance.now(), 0.016);
      return;
    }
    if (!HERO.rafId && isLandingActive()) {
      HERO.lastTime = performance.now();
      HERO.rafId = requestAnimationFrame(tick);
    }
  }

  function stopLoop() {
    if (HERO.rafId) {
      cancelAnimationFrame(HERO.rafId);
      HERO.rafId = null;
    }
    if (HERO.tooltipEl) HERO.tooltipEl.classList.remove('is-open');
  }

  function init() {
    const stage = document.getElementById('introHeroSec');
    const oldCanvas = document.getElementById('introCanvas');
    if (!stage || !oldCanvas) return;

    // 1. Cleanly stop any prior motion_v15.js or inline hero animation loop
    if (typeof window.stopIntroCanvasLoop === 'function') {
      try { window.stopIntroCanvasLoop(); } catch (_) {}
    }

    // 2. Replace #introCanvas to detach all legacy motion_v15/v14 listeners
    const freshCanvas = oldCanvas.cloneNode(false);
    freshCanvas.id = 'introCanvas';
    oldCanvas.parentNode.replaceChild(freshCanvas, oldCanvas);

    // 3. Supersede global lifecycle hooks so index.html switches pause us at 0% CPU
    window.buildDenseSocietyCanvas = buildWorld;
    window.drawSocietyFrame = () => drawFrame(performance.now(), 0.016);
    window.startIntroCanvasLoop = startLoop;
    window.stopIntroCanvasLoop = stopLoop;
    window.HERO_PIXEL_SOCIETY = {
      pause: stopLoop,
      resume: startLoop,
      rebuild: () => { buildWorld(); drawFrame(performance.now(), 0.016); },
      triggerWave,
      updateLegendAndHint,
      isRunning: () => HERO.rafId !== null,
      getCitizenCount: () => HERO.citizens.length,
    };

    // Also update v15 motion helper hook if called
    if (window.V15_MOTION && typeof window.V15_MOTION.triggerHeroDemoCascade === 'function') {
      window.V15_MOTION.triggerHeroDemoCascade = () => triggerWave(HERO.w * 0.67, HERO.h * 0.52);
    }

    // 4. Build world & attach clean pointer/click interactions
    buildWorld();
    freshCanvas.addEventListener('pointermove', (e) => {
      const r = freshCanvas.getBoundingClientRect();
      HERO.mouse.x = e.clientX - r.left;
      HERO.mouse.y = e.clientY - r.top;
      HERO.mouse.active = true;
      updateHoveredCitizen();
      if (REDUCED_MOTION) drawFrame(performance.now(), 0.016);
    });
    freshCanvas.addEventListener('pointerleave', () => {
      HERO.mouse.active = false;
      HERO.mouse.x = -9999;
      HERO.mouse.y = -9999;
      HERO.hovered = null;
      updateTooltip();
      if (REDUCED_MOTION) drawFrame(performance.now(), 0.016);
    });
    freshCanvas.addEventListener('click', (e) => {
      const r = freshCanvas.getBoundingClientRect();
      triggerWave(e.clientX - r.left, e.clientY - r.top);
    });

    // 5. Observe viewport intersection & window resize (0% CPU offscreen!)
    if ('ResizeObserver' in window) {
      let resizeTimer = null;
      HERO.resizeObs = new ResizeObserver(() => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          if (window.STATE && window.STATE.introVisible === false) return;
          buildWorld();
          drawFrame(performance.now(), 0.016);
        }, 120);
      });
      HERO.resizeObs.observe(stage);
    }

    if ('IntersectionObserver' in window) {
      HERO.interObs = new IntersectionObserver((entries) => {
        HERO.inView = !!(entries[0] && entries[0].isIntersecting);
        if (HERO.inView && isLandingActive()) startLoop();
        else stopLoop();
      }, { threshold: 0.04 });
      HERO.interObs.observe(stage);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopLoop();
      else if (isLandingActive()) startLoop();
    });

    // Watch language toggle so legend/hint update instantly
    ['introLangZh', 'introLangEn', 'langBtnZh', 'langBtnEn'].forEach(id => {
      const b = document.getElementById(id);
      if (b) b.addEventListener('click', () => setTimeout(updateLegendAndHint, 20));
    });

    // Initial render & loop start
    drawFrame(performance.now(), 0.016);
    if (isLandingActive()) startLoop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
