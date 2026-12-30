/* ============================================================================
 * ssinfra-ui v23.0 — Social-Science Observables & Parallel A/B Runs Studio
 * Editorial Glacial Ink edition · Zero external dependencies · Pure crisp SVG
 * Mounts into #view-experiments while folding legacy cluster telemetry below.
 * ============================================================================ */
(function (root) {
  'use strict';

  const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
  const isZh = () => {
    if (!isBrowser) return true;
    return window.STATE ? window.STATE.lang === 'zh' : document.documentElement.lang !== 'en';
  };
  const bi = (zh, en) => (isZh() ? zh : en);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[m]));
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const safeNum = (v, fb = null) => {
    if (v === null || v === undefined || v === '') return fb;
    const n = Number(v);
    return Number.isFinite(n) ? n : fb;
  };

  /* Editorial Glacial Ink chart series palette (strictly zero purple-blue gradients) */
  const SERIES_COLORS = ['#1D4ED8', '#0F766E', '#B45309', '#B91C1C', '#334155', '#0284C7'];
  const CHART_META = [
    {
      id: 'macro_kpi_lines',
      aliases: ['opinion_curve', 'tipping_phase_transition'],
      zh: '宏观指标演化',
      en: 'Macro KPI Lines',
    },
    {
      id: 'ab_ate_did_diff',
      aliases: ['ab_counterfactual_diff'],
      zh: '平行世界 A/B 净效应',
      en: 'A/B Counterfactual',
    },
    {
      id: 's1_s2_cognitive_ratio',
      aliases: ['fast_slow_activation'],
      zh: '快慢思考 S1/S2',
      en: 'S1/S2 Activation',
    },
    {
      id: 'circle_comparison_bar',
      aliases: ['network_cascade'],
      zh: '跨圈层与行为分布',
      en: 'Zone & Actions',
    },
    {
      id: 'distribution_gini',
      aliases: ['wealth_lorenz_gini', 'emotion_stress_timeline', 'emotion_stress_dist'],
      zh: '基尼 / 情绪压力',
      en: 'Gini & Emotion',
    },
    {
      id: 'event_timeline',
      aliases: ['individual_cot_replay'],
      zh: '规律验证与因果时间线',
      en: 'Laws & Timeline',
    },
  ];
  const CHART_IDS = CHART_META.map((c) => c.id);

  const EXTRA_KPI_META = {
    deposit_rate_pct: { label_zh: '银行存款利率', label_en: 'Deposit Rate', unit: '%', format: '0.00' },
    inflation_pct:    { label_zh: 'CPI 通胀率',   label_en: 'Inflation (CPI)', unit: '%', format: '0.00' },
    loan_volume:      { label_zh: '信贷投放规模', label_en: 'Loan Volume', unit: '¥', format: '0' },
    deposit_flow:     { label_zh: '月度新增储蓄', label_en: 'Deposit Flow', unit: '¥', format: '0' },
  };

  const ACTION_LABEL_MAP = {
    deposit_order: ['存贷挂牌报价', 'Deposit Order'],
    post_deposit_rate: ['调整存款利率', 'Post Deposit Rate'],
    cb_policy: ['央行货币政策', 'Monetary Policy'],
    cb_set_liquidity: ['调节利率流动性', 'Set Policy Rate'],
    prod_plan: ['企业排产雇佣', 'Production Plan'],
    run_production: ['组织生产发薪', 'Run Production'],
    gov_fiscal: ['财政税收调控', 'Fiscal Policy'],
    gov_transfer_rule: ['民生转移支付', 'Fiscal Transfer'],
    goods_order: ['商品消费下单', 'Goods Order'],
    buy_necessity: ['购买必需消费品', 'Buy Necessities'],
    buy_luxury: ['购买高端消费品', 'Buy Luxury Goods'],
    stock_order: ['证券竞价调仓', 'Stock Order'],
    sell_stock_nec: ['卖出必需品股票', 'Sell Staple Stock'],
    buy_stock_nec: ['买入必需品股票', 'Buy Staple Stock'],
    buy_stock_lux: ['买入消费龙头股', 'Buy Luxury Stock'],
    deposit_residual_cash: ['余款转存银行', 'Deposit Cash'],
    labor_order: ['劳动力应聘', 'Labor Order'],
    apply_job: ['投递求职岗位', 'Apply for Job'],
    operate_hospital: ['医院接诊运营', 'Operate Hospital'],
    self_care: ['居家观察自理', 'Home Self-Care'],
    seek_care: ['门诊就医就诊', 'Seek Hospital Care'],
    request_feed: ['浏览推荐信息流', 'Browse Algo Feed'],
    publish: ['发布社区笔记', 'Publish Note'],
    harvest_cpr: ['公共算力采集', 'Harvest Compute'],
    cast_vote: ['参与治理投票', 'Cast Vote'],
    idle: ['观望待命', 'Holding'],
  };

  function actionLabel(raw) {
    const k = String(raw || 'idle').trim();
    const hit = ACTION_LABEL_MAP[k] || ACTION_LABEL_MAP[k.toLowerCase()];
    if (hit) return bi(hit[0], hit[1]);
    if (/[\u4e00-\u9fff]/.test(k)) return k;
    return k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  /* ==================== ICONS (crisp monochrome inline SVG) ==================== */
  const ico = (paths, size = 14) =>
    `<svg class="v20-ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const I = {
    play:    () => ico('<polygon points="6 4 20 12 6 20 6 4"/>', 12),
    eye:     () => ico('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', 12),
    dl:      () => ico('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>', 12),
    plus:    () => ico('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>', 13),
    check:   () => ico('<polyline points="20 6 9 17 4 12"/>', 12),
    bolt:    () => ico('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', 11),
    cpu:     () => ico('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>', 13),
    table:   () => ico('<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/>', 13),
    chev:    () => ico('<polyline points="9 18 15 12 9 6"/>', 13),
    spark:   () => ico('<path d="M12 2l2.4 7.2H22l-6 4.4 2.3 7.2L12 16.4 5.7 20.8 8 13.6 2 9.2h7.6z"/>', 12),
    close:   () => ico('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', 13),
  };

  /* ==================== FORMATTING HELPERS ==================== */
  function decimalsFromFormat(fmt) {
    if (!fmt) return 1;
    const s = String(fmt);
    const dot = s.indexOf('.');
    if (dot < 0) return 0;
    return clamp(s.length - dot - 1, 0, 3);
  }

  function fmtVal(val, def = {}, compact = false) {
    const n = safeNum(val, null);
    if (n === null) return '—';
    const unit = def.unit || '';
    const dec = def.format !== undefined ? decimalsFromFormat(def.format) : (Math.abs(n) >= 100 ? 0 : 2);
    if (compact && Math.abs(n) >= 100000) {
      const w = (n / 10000).toFixed(1);
      return unit === '¥' ? `¥${w}万` : `${w}万${unit ? ' ' + unit : ''}`;
    }
    if (compact && Math.abs(n) >= 10000 && unit === '¥') {
      return `¥${(n / 10000).toFixed(1)}万`;
    }
    const numStr = n.toLocaleString('en-US', {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
    });
    if (unit === '¥') return `¥${numStr}`;
    if (unit === '%') return `${numStr}%`;
    if (unit === 'v') return `v${Math.round(n)}`;
    if (!unit) return numStr;
    return `${numStr} ${unit}`;
  }

  function fmtNumShort(n) {
    const v = safeNum(n, 0);
    if (Math.abs(v) >= 1e6) return `${(v / 1e6).toFixed(1)}M`;
    if (Math.abs(v) >= 1e4) return `${(v / 1e3).toFixed(0)}k`;
    if (Math.abs(v) >= 1e3) return `${(v / 1e3).toFixed(1)}k`;
    if (Math.abs(v) >= 100) return `${Math.round(v)}`;
    if (Math.abs(v) >= 10) return `${Number(v.toFixed(1))}`;
    return `${Number(v.toFixed(2))}`;
  }

  function fmtDelta(v0, v1, unit) {
    const a = safeNum(v0, null);
    const b = safeNum(v1, null);
    if (a === null || b === null) return { text: '—', dir: 'flat', pct: 0 };
    const diff = b - a;
    if (Math.abs(diff) < 1e-9) return { text: '0.0%', dir: 'flat', pct: 0 };
    const sign = diff > 0 ? '+' : '';
    if (unit === '%') {
      return { text: `${sign}${diff.toFixed(1)}pp`, dir: diff > 0 ? 'up' : 'down', pct: diff };
    }
    if (Math.abs(a) < 1e-9) {
      return { text: `${sign}${fmtNumShort(diff)}`, dir: diff > 0 ? 'up' : 'down', pct: diff > 0 ? 100 : -100 };
    }
    const pct = (diff / Math.abs(a)) * 100;
    return { text: `${sign}${pct.toFixed(1)}%`, dir: diff > 0 ? 'up' : 'down', pct };
  }

  /* ==================== PURE ANALYTICAL ENGINE (TESTABLE IN NODE) ==================== */
  function getTickPool(tk) {
    if (!tk) return [];
    if (Array.isArray(tk.roster_states) && tk.roster_states.length > 0) return tk.roster_states;
    if (Array.isArray(tk.agent_states) && tk.agent_states.length > 0) return tk.agent_states;
    return [];
  }

  function computeGini(values) {
    const arr = (values || []).map((v) => safeNum(v, null)).filter((v) => v !== null && v >= 0).sort((a, b) => a - b);
    const n = arr.length;
    if (n === 0) return { gini: 0, points: [[0, 0], [1, 1]], hasData: false, hasVariance: false, min: 0, max: 0 };
    const sum = arr.reduce((a, b) => a + b, 0);
    const min = arr[0];
    const max = arr[n - 1];
    if (sum <= 0) return { gini: 0, points: [[0, 0], [1, 1]], hasData: false, hasVariance: false, min, max };
    let weighted = 0;
    for (let i = 0; i < n; i++) weighted += (2 * (i + 1) - n - 1) * arr[i];
    const gini = clamp(weighted / (n * sum), 0, 1);
    const bins = Math.min(28, n);
    const points = [[0, 0]];
    let cum = 0;
    let idx = 0;
    for (let b = 1; b <= bins; b++) {
      const target = Math.ceil((b * n) / bins);
      while (idx < target && idx < n) {
        cum += arr[idx];
        idx++;
      }
      points.push([idx / n, cum / sum]);
    }
    return { gini, points, hasData: true, hasVariance: max - min > 1e-6, min, max, count: n, mean: sum / n };
  }

  function getTraceKpiDefs(trace) {
    const base = Array.isArray(trace && trace.kpi_defs) && trace.kpi_defs.length
      ? trace.kpi_defs.map((d, idx) => Object.assign({}, d, {
          color: SERIES_COLORS[idx % SERIES_COLORS.length],
          isPrimary: true,
        }))
      : [];
    const seen = new Set(base.map((d) => d.key));
    const t0 = trace && trace.ticks && trace.ticks[0];
    const extras = [];
    if (t0 && t0.kpis && typeof t0.kpis === 'object') {
      Object.keys(t0.kpis).forEach((k) => {
        if (seen.has(k)) return;
        const val = safeNum(t0.kpis[k], null);
        if (val === null) return;
        seen.add(k);
        const meta = EXTRA_KPI_META[k] || {};
        extras.push({
          key: k,
          label_zh: meta.label_zh || k,
          label_en: meta.label_en || k.replace(/_/g, ' '),
          unit: meta.unit || (k.endsWith('_pct') ? '%' : ''),
          format: meta.format || (k.endsWith('_pct') ? '0.00' : '0'),
          color: SERIES_COLORS[(base.length + extras.length) % SERIES_COLORS.length],
          isPrimary: false,
        });
      });
    }
    return { primary: base, extras, all: base.concat(extras) };
  }

  function extractKpiSeries(trace, key) {
    const ticks = (trace && Array.isArray(trace.ticks)) ? trace.ticks : [];
    return ticks.map((tk, idx) => ({
      tick: safeNum(tk.tick, idx),
      value: tk && tk.kpis ? safeNum(tk.kpis[key], null) : null,
      shock: tk && tk.shock ? tk.shock : null,
    }));
  }

  function computeCognitiveSeries(trace) {
    const ticks = (trace && Array.isArray(trace.ticks)) ? trace.ticks : [];
    let totalS1 = 0;
    let totalS2 = 0;
    let peakS2Pct = 0;
    let peakTick = 0;
    const rows = ticks.map((tk, idx) => {
      const pool = getTickPool(tk);
      let s1 = 0;
      let s2 = 0;
      pool.forEach((a) => {
        if (a && String(a.cog || '').toUpperCase() === 'S2') s2++;
        else s1++;
      });
      const total = s1 + s2;
      const s2Pct = total > 0 ? (s2 / total) * 100 : 0;
      totalS1 += s1;
      totalS2 += s2;
      if (s2Pct >= peakS2Pct) { peakS2Pct = s2Pct; peakTick = safeNum(tk.tick, idx); }
      return {
        tick: safeNum(tk.tick, idx),
        s1, s2, total, s2Pct, s1Pct: total > 0 ? (s1 / total) * 100 : 0,
        shock: tk && tk.shock ? tk.shock : null,
      };
    });
    const grand = totalS1 + totalS2;
    return {
      rows,
      totalS1, totalS2,
      meanS2Pct: grand > 0 ? (totalS2 / grand) * 100 : 0,
      meanS1Pct: grand > 0 ? (totalS1 / grand) * 100 : 0,
      peakS2Pct, peakTick,
    };
  }

  function computeEmotionSeries(trace) {
    const ticks = (trace && Array.isArray(trace.ticks)) ? trace.ticks : [];
    const emoCounts = new Map();
    let globalStressSum = 0;
    let globalIntSum = 0;
    let globalObs = 0;
    let peakStress = 0;
    let peakTick = 0;
    const rows = ticks.map((tk, idx) => {
      const pool = (Array.isArray(tk.agent_states) && tk.agent_states.length) ? tk.agent_states : getTickPool(tk);
      let sSum = 0, sCnt = 0, iSum = 0, iCnt = 0;
      pool.forEach((a) => {
        if (!a) return;
        const emo = a.emotion;
        const isObj = emo && typeof emo === 'object';
        const lblZh = isObj ? (emo.label_zh || emo.label_en) : (typeof emo === 'string' ? emo : (a.emotion_zh || a.emotion_en));
        const lblEn = isObj ? (emo.label_en || emo.label_zh) : (typeof emo === 'string' ? emo : (a.emotion_en || a.emotion_zh));
        if (lblZh || lblEn) {
          const key = `${lblZh || lblEn}||${lblEn || lblZh}`;
          emoCounts.set(key, (emoCounts.get(key) || 0) + 1);
        }
        const rawStress = isObj ? (emo.stress_level ?? emo.stress) : (a.stress_level ?? a.stress);
        const rawInt = isObj ? (emo.intensity ?? emo.score) : (a.emotion_intensity ?? a.intensity);
        const stVal = safeNum(rawStress, null);
        const inVal = safeNum(rawInt, null);
        if (stVal !== null) {
          const normS = stVal > 1 ? stVal / 100 : stVal;
          sSum += clamp(normS, 0, 1); sCnt++;
          globalStressSum += clamp(normS, 0, 1); globalObs++;
        }
        if (inVal !== null) {
          const normI = inVal > 1 ? inVal / 100 : inVal;
          iSum += clamp(normI, 0, 1); iCnt++;
          globalIntSum += clamp(normI, 0, 1);
        }
      });
      const meanStress = sCnt > 0 ? sSum / sCnt : null;
      const meanIntensity = iCnt > 0 ? iSum / iCnt : null;
      if (meanStress !== null && meanStress >= peakStress) {
        peakStress = meanStress; peakTick = safeNum(tk.tick, idx);
      }
      return {
        tick: safeNum(tk.tick, idx),
        meanStress,
        meanIntensity,
        obs: Math.max(sCnt, iCnt),
        shock: tk && tk.shock ? tk.shock : null,
      };
    });
    const topEmotions = Array.from(emoCounts.entries())
      .map(([k, count]) => {
        const [zh, en] = k.split('||');
        return { zh, en, count };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    const totalEmo = Array.from(emoCounts.values()).reduce((a, b) => a + b, 0);
    return {
      rows,
      hasData: globalObs > 0,
      meanStress: globalObs > 0 ? globalStressSum / globalObs : 0,
      meanIntensity: rows.some((r) => r.meanIntensity !== null)
        ? rows.reduce((a, r) => a + (r.meanIntensity || 0), 0) / rows.filter((r) => r.meanIntensity !== null).length
        : 0,
      peakStress,
      peakTick,
      topEmotions,
      totalEmo,
    };
  }

  function findPrimaryShockIdx(trace) {
    const ticks = (trace && Array.isArray(trace.ticks)) ? trace.ticks : [];
    const nonZero = ticks.findIndex((tk, idx) => idx > 0 && tk && tk.shock);
    if (nonZero >= 0) return nonZero;
    const any = ticks.findIndex((tk) => tk && tk.shock);
    if (any >= 0) return any;
    return -1;
  }

  function pickDefaultAbKpi(trace, kpiDefs) {
    if (!kpiDefs || !kpiDefs.length) return null;
    const nonPolicy = kpiDefs.find((d) => !/policy_rate|rule_version|reimbursement/i.test(d.key));
    return (nonPolicy || kpiDefs[0]).key;
  }

  function computeAbComparison(trace, kpiKey, counterfactualTrace) {
    const ticks = (trace && Array.isArray(trace.ticks)) ? trace.ticks : [];
    const seriesB = ticks.map((tk, idx) => (tk && tk.kpis ? safeNum(tk.kpis[kpiKey], null) : null));
    const shockIdx = findPrimaryShockIdx(trace);
    const splitIdx = shockIdx > 0 ? shockIdx : Math.max(1, Math.floor(ticks.length / 2));

    let seriesA = [];
    let isRealCf = false;
    if (counterfactualTrace && Array.isArray(counterfactualTrace.ticks) && counterfactualTrace.ticks.length >= ticks.length) {
      seriesA = ticks.map((_, idx) => {
        const ct = counterfactualTrace.ticks[idx];
        return ct && ct.kpis ? safeNum(ct.kpis[kpiKey], null) : null;
      });
      if (seriesA.some((v) => v !== null)) isRealCf = true;
    }

    if (!isRealCf) {
      const preVals = seriesB.slice(0, Math.max(1, splitIdx)).filter((v) => v !== null);
      const n = preVals.length;
      if (n === 0) {
        seriesA = seriesB.slice();
      } else if (n === 1) {
        seriesA = seriesB.map(() => preVals[0]);
      } else {
        let sx = 0, sy = 0, sxx = 0, sxy = 0;
        for (let i = 0; i < n; i++) {
          sx += i; sy += preVals[i]; sxx += i * i; sxy += i * preVals[i];
        }
        const denom = n * sxx - sx * sx;
        const slope = Math.abs(denom) > 1e-9 ? (n * sxy - sx * sy) / denom : 0;
        const intercept = (sy - slope * sx) / n;
        const preMean = sy / n;
        // Mildly damped linear baseline so long-horizon projections stay realistic
        seriesA = seriesB.map((v, i) => {
          if (i < splitIdx) return v !== null ? v : preMean;
          const step = i - (splitIdx - 1);
          const damping = Math.pow(0.78, step);
          const anchor = intercept + slope * (splitIdx - 1);
          return Math.max(0, anchor + slope * step * damping);
        });
      }
    }

    const preDiffs = [];
    const postDiffs = [];
    for (let i = 0; i < seriesB.length; i++) {
      if (seriesB[i] === null || seriesA[i] === null) continue;
      const d = seriesB[i] - seriesA[i];
      if (i < splitIdx) preDiffs.push(d);
      else postDiffs.push(d);
    }
    const mean = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
    const ate = mean(postDiffs);
    const preGap = mean(preDiffs);
    const did = ate - preGap;
    const basePostMean = mean(seriesA.slice(splitIdx).filter((v) => v !== null));
    const atePct = Math.abs(basePostMean) > 1e-9 ? (ate / Math.abs(basePostMean)) * 100 : 0;

    return {
      isRealCf,
      splitIdx,
      shockTick: shockIdx >= 0 ? safeNum(ticks[shockIdx]?.tick, shockIdx) : null,
      tickNums: ticks.map((tk, i) => safeNum(tk.tick, i)),
      shocks: ticks.map((tk) => (tk && tk.shock) || null),
      seriesA,
      seriesB,
      ate,
      atePct,
      did,
    };
  }

  function computeZoneAndActions(trace, windowMode) {
    const ticks = (trace && Array.isArray(trace.ticks)) ? trace.ticks : [];
    const shockIdx = findPrimaryShockIdx(trace);
    const splitIdx = shockIdx > 0 ? shockIdx : Math.max(1, Math.floor(ticks.length / 2));
    let slice = ticks;
    if (windowMode === 'pre') slice = ticks.slice(0, Math.max(1, splitIdx));
    else if (windowMode === 'post') slice = ticks.slice(splitIdx);
    if (!slice.length) slice = ticks;

    const zoneMap = new Map();
    const zoneMeta = {};
    (trace && Array.isArray(trace.zones) ? trace.zones : []).forEach((z) => {
      zoneMeta[z.id] = { label_zh: z.label_zh || z.id, label_en: z.label_en || z.id, color: z.color || '#1D4ED8' };
      zoneMap.set(z.id, 0);
    });

    let sumZoneStats = 0;
    slice.forEach((tk) => {
      if (tk && tk.zone_stats && typeof tk.zone_stats === 'object') {
        Object.entries(tk.zone_stats).forEach(([zid, zs]) => {
          const c = safeNum(zs && zs.count_total, 0);
          sumZoneStats += c;
          zoneMap.set(zid, (zoneMap.get(zid) || 0) + c);
        });
      }
    });

    // Fallback to counting agent/roster states by zone if zone_stats counts are all zero
    if (sumZoneStats === 0) {
      slice.forEach((tk) => {
        getTickPool(tk).forEach((a) => {
          if (a && a.zone) zoneMap.set(a.zone, (zoneMap.get(a.zone) || 0) + 1);
        });
      });
    }

    const denom = Math.max(1, slice.length);
    const zones = Array.from(zoneMap.entries())
      .map(([id, total]) => ({
        id,
        label_zh: (zoneMeta[id] && zoneMeta[id].label_zh) || id,
        label_en: (zoneMeta[id] && zoneMeta[id].label_en) || id,
        total,
        avg: total / denom,
      }))
      .sort((a, b) => b.avg - a.avg);

    const actMap = new Map();
    let actTotal = 0;
    slice.forEach((tk) => {
      getTickPool(tk).forEach((a) => {
        const act = (a && a.action) || 'idle';
        actMap.set(act, (actMap.get(act) || 0) + 1);
        actTotal++;
      });
    });
    const actions = Array.from(actMap.entries())
      .map(([action, count]) => ({ action, count, share: actTotal > 0 ? (count / actTotal) * 100 : 0 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    return { zones, actions, hasShockSplit: shockIdx > 0, windowTicks: slice.length, usedFallback: sumZoneStats === 0 };
  }

  function computeRunSummary(trace) {
    const kpiInfo = getTraceKpiDefs(trace);
    const ticks = (trace && Array.isArray(trace.ticks)) ? trace.ticks : [];
    const t0 = ticks[0] || {};
    const tL = ticks[ticks.length - 1] || {};
    const cog = computeCognitiveSeries(trace);
    const emo = computeEmotionSeries(trace);
    const c0 = getTickPool(t0).map((a) => a && a.cash).filter((v) => v !== null && v !== undefined && Number.isFinite(Number(v)));
    const cL = getTickPool(tL).map((a) => a && a.cash).filter((v) => v !== null && v !== undefined && Number.isFinite(Number(v)));
    const g0 = computeGini(c0);
    const gL = computeGini(cL);
    const facts = Array.isArray(trace && trace.stylized_facts) ? trace.stylized_facts : [];
    const passedFacts = facts.filter((f) => f && f.passed !== false).length;
    const hasPositiveCash = g0.hasData && gL.hasData && (g0.hasVariance || gL.hasVariance);
    const giniShift = Math.abs(gL.gini - g0.gini);
    return {
      kpiInfo,
      ticksCount: ticks.length,
      nAgents: safeNum(trace && (trace.population_total || trace.n_agents), 0),
      cog,
      emo,
      gini0: g0,
      giniL: gL,
      hasPositiveCash,
      giniShift,
      factsCount: facts.length,
      passedFacts,
      conservationOk: !!(trace && trace.conservation_ok),
    };
  }

  function niceScale(minVal, maxVal, ticksCount = 4) {
    let lo = safeNum(minVal, 0);
    let hi = safeNum(maxVal, 1);
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) { lo = 0; hi = 1; }
    if (Math.abs(hi - lo) < 1e-9) {
      const pad = Math.abs(hi) > 1 ? Math.abs(hi) * 0.1 : 1;
      lo -= pad;
      hi += pad;
    }
    const rawStep = (hi - lo) / Math.max(1, ticksCount);
    const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const norm = rawStep / mag;
    let niceNorm = 1;
    if (norm > 5) niceNorm = 10;
    else if (norm > 2.5) niceNorm = 5;
    else if (norm > 2) niceNorm = 2.5;
    else if (norm > 1) niceNorm = 2;
    const step = niceNorm * mag;
    const niceMin = Math.floor(lo / step) * step;
    const niceMax = Math.ceil(hi / step) * step;
    const marks = [];
    for (let v = niceMin; v <= niceMax + step * 0.001; v += step) {
      marks.push(Math.abs(v) < step * 1e-6 ? 0 : Number(v.toFixed(6)));
    }
    return { min: niceMin, max: niceMax, step, marks };
  }

  /* ==================== PANEL STATE ==================== */
  const S = {
    initialized: false,
    demoLoaded: false,
    demoLoading: false,
    runs: [], // { id, presetId, source: 'gpu'|'benchmark'|'custom'|'branch', titleZh, titleEn, trace, counterfactualTrace, outputCharts, customChartsNl, counterfactualBranch, createdAt }
    selectedRunId: null,
    selectedKpiKey: '__primary__', // '__normalized__' or exact KPI key
    selectedAbKpiKey: null,
    abOverlayEnabled: true,
    activeChartFilter: new Set(CHART_IDS),
    zoneWindow: 'all', // 'all' | 'pre' | 'post'
    distMode: 'auto', // 'auto' | 'gini' | 'emotion'
    focusedKpiCard: null, // 'macro:<key>' | 's2' | 'gini' | 'emotion' | null
    langObserver: null,
    tableOpen: false,
    lastHoverFn: new Map(),
  };

  function classifySource(trace, explicitSource) {
    if (explicitSource) return explicitSource;
    const prov = trace && trace.llm_provenance;
    if (prov && prov.mode === 'real_gpu_llm') return 'gpu';
    return 'benchmark';
  }

  function makeRunId(trace, presetId, source) {
    if (presetId && source !== 'custom' && source !== 'branch') return `demo:${presetId}`;
    if (trace && trace.trace_id) return `${source}:${trace.trace_id}`;
    return `${source}:${(trace && trace.world_id) || 'run'}:${Date.now()}`;
  }

  function registerRun(traceOrPayload, opts = {}) {
    if (!traceOrPayload || typeof traceOrPayload !== 'object') return null;
    const trace = traceOrPayload.trace ? traceOrPayload.trace : traceOrPayload;
    if (!trace || !Array.isArray(trace.ticks) || !trace.ticks.length) return null;

    const presetId = opts.preset_id || opts.presetId || traceOrPayload.preset_id || trace.preset_id || '';
    const source = classifySource(trace, opts.source || traceOrPayload.source);
    const id = opts.id || makeRunId(trace, presetId, source);
    const titleZh = opts.title_zh || opts.titleZh || trace.title_zh || trace.title_en || trace.world_id || 'Custom Experiment';
    const titleEn = opts.title_en || opts.titleEn || trace.title_en || trace.title_zh || trace.world_id || 'Custom Experiment';
    const outputCharts = opts.output_charts || opts.outputCharts || traceOrPayload.output_charts || trace.output_charts || null;
    const customChartsNl = opts.custom_charts_nl || opts.customChartsNl || traceOrPayload.custom_charts_nl || trace.custom_charts_nl || [];
    const cfBranch = opts.counterfactual_branch || opts.counterfactualBranch || traceOrPayload.counterfactual_branch || trace.counterfactual_branch || null;
    const cfTrace = opts.counterfactual_trace || opts.counterfactualTrace || traceOrPayload.counterfactual_trace || null;

    const entry = {
      id,
      presetId: presetId || (source === 'custom' ? 'custom' : ''),
      source,
      titleZh,
      titleEn,
      trace,
      counterfactualTrace: cfTrace,
      outputCharts: Array.isArray(outputCharts) && outputCharts.length ? outputCharts.slice() : null,
      customChartsNl: Array.isArray(customChartsNl) ? customChartsNl.filter((x) => String(x || '').trim()) : [],
      counterfactualBranch: cfBranch,
      createdAt: opts.createdAt || Date.now(),
    };

    const existingIdx = S.runs.findIndex((r) => r.id === id);
    if (existingIdx >= 0) {
      S.runs[existingIdx] = Object.assign({}, S.runs[existingIdx], entry);
    } else if (source === 'custom' || source === 'branch') {
      S.runs.unshift(entry);
    } else {
      // Keep real_gpu_llm runs at top of benchmark group
      if (source === 'gpu') {
        const firstBench = S.runs.findIndex((r) => r.source === 'benchmark');
        if (firstBench >= 0) S.runs.splice(firstBench, 0, entry);
        else S.runs.push(entry);
      } else {
        S.runs.push(entry);
      }
    }

    if (!S.selectedRunId || opts.select === true) {
      selectRunInternal(entry.id);
    }
    if (isBrowser && isPanelVisible()) render();
    return entry;
  }

  function selectRunInternal(runId) {
    const run = S.runs.find((r) => r.id === runId) || S.runs[0];
    if (!run) return;
    S.selectedRunId = run.id;
    const kpiInfo = getTraceKpiDefs(run.trace);
    S.selectedKpiKey = kpiInfo.primary[0] ? kpiInfo.primary[0].key : (kpiInfo.all[0] ? kpiInfo.all[0].key : '__normalized__');
    S.selectedAbKpiKey = pickDefaultAbKpi(run.trace, kpiInfo.primary.length ? kpiInfo.primary : kpiInfo.all);
    S.zoneWindow = 'all';
    S.distMode = 'auto';
    S.focusedKpiCard = null;
    if (run.counterfactualTrace || (run.counterfactualBranch && run.counterfactualBranch.enabled)) {
      S.abOverlayEnabled = true;
    }
  }

  function focusElementWithPulse(primarySelector, extraSelectors = []) {
    if (!isBrowser) return;
    const rootEl = document.getElementById('v23ObservablesRoot') || document;
    const primary = typeof primarySelector === 'string' ? rootEl.querySelector(primarySelector) : primarySelector;
    if (primary && typeof primary.scrollIntoView === 'function') {
      try {
        primary.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (_) {
        primary.scrollIntoView(true);
      }
    }
    const targets = [];
    if (primary) targets.push(primary);
    (extraSelectors || []).forEach((sel) => {
      const el = typeof sel === 'string' ? rootEl.querySelector(sel) : sel;
      if (el && !targets.includes(el)) targets.push(el);
    });
    targets.forEach((el) => {
      el.classList.remove('v23-focus-pulse');
      void el.offsetWidth;
      el.classList.add('v23-focus-pulse');
      if (el._v23PulseTimer) clearTimeout(el._v23PulseTimer);
      el._v23PulseTimer = setTimeout(() => {
        el.classList.remove('v23-focus-pulse');
        el._v23PulseTimer = null;
      }, 1150);
    });
  }

  function selectRun(runId, opts = {}) {
    selectRunInternal(runId);
    render();
    if (opts && opts.focusObservables && isBrowser) {
      const run = getSelectedRun();
      const rootEl = document.getElementById('v23ObservablesRoot');
      const kpiCount = (rootEl && rootEl.querySelectorAll('.v23-kpi-card').length) || (run ? getTraceKpiDefs(run.trace).primary.length : 6);
      requestAnimationFrame(() => {
        focusElementWithPulse('#v23ActiveBanner', ['.v23-kpi-strip']);
      });
      if (run && typeof window.showToast === 'function') {
        window.showToast(bi(
          `正在观测「${run.titleZh}」的 ${kpiCount} 项核心社会指标 · 已定位至图表区`,
          `Observing ${kpiCount} core social metrics for "${run.titleEn}" · Scrolled to charts`
        ));
      }
    }
  }

  function getSelectedRun() {
    return S.runs.find((r) => r.id === S.selectedRunId) || S.runs[0] || null;
  }

  function getRuns() {
    return S.runs.slice();
  }

  /* ==================== CSV / JSON EXPORT ==================== */
  function csvCell(v) {
    const s = String(v ?? '');
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  }

  function buildRunCsv(run) {
    const tr = run.trace;
    const kpiInfo = getTraceKpiDefs(tr);
    const cog = computeCognitiveSeries(tr);
    const emo = computeEmotionSeries(tr);
    const cols = [
      bi('期次_Tick', 'tick'),
      bi('外生冲击', 'shock'),
      ...kpiInfo.all.map((d) => `${bi(d.label_zh, d.label_en)}${d.unit ? ` (${d.unit})` : ''}`),
      bi('S2慢思考占比_%', 's2_ratio_pct'),
      bi('S1人数', 's1_count'),
      bi('S2人数', 's2_count'),
      bi('平均压力指数', 'mean_stress'),
      bi('关键事件', 'key_events'),
    ];
    const lines = [cols.map(csvCell).join(',')];
    (tr.ticks || []).forEach((tk, i) => {
      const shockTxt = tk.shock ? bi(tk.shock.title_zh || tk.shock.kind || '', tk.shock.title_en || tk.shock.kind || '') : '';
      const evs = (tk.micro_events || []).slice(0, 2).map((e) => bi(e.title_zh || '', e.title_en || '')).filter(Boolean).join(' | ');
      const row = [
        tk.tick ?? i,
        shockTxt,
        ...kpiInfo.all.map((d) => (tk.kpis && tk.kpis[d.key] !== undefined ? tk.kpis[d.key] : '')),
        cog.rows[i] ? cog.rows[i].s2Pct.toFixed(1) : '',
        cog.rows[i] ? cog.rows[i].s1 : '',
        cog.rows[i] ? cog.rows[i].s2 : '',
        emo.rows[i] && emo.rows[i].meanStress !== null ? emo.rows[i].meanStress.toFixed(3) : '',
        evs,
      ];
      lines.push(row.map(csvCell).join(','));
    });
    return '\uFEFF' + lines.join('\r\n');
  }

  function downloadBlob(content, filename, mime) {
    if (!isBrowser) return;
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 600);
  }

  function exportCsv(runId) {
    const run = runId ? S.runs.find((r) => r.id === runId) : getSelectedRun();
    if (!run) return;
    const slug = (run.presetId || run.trace.world_id || 'ssinfra_run').replace(/[^a-zA-Z0-9_-]+/g, '_');
    downloadBlob(buildRunCsv(run), `${slug}_observables.csv`, 'text/csv;charset=utf-8;');
    if (typeof window.showToast === 'function') {
      window.showToast(bi(`已导出「${run.titleZh}」观测指标 CSV`, `Exported observables CSV for "${run.titleEn}"`));
    }
  }

  function exportJson(runId) {
    const run = runId ? S.runs.find((r) => r.id === runId) : getSelectedRun();
    if (!run) return;
    const slug = (run.presetId || run.trace.world_id || 'ssinfra_run').replace(/[^a-zA-Z0-9_-]+/g, '_');
    downloadBlob(JSON.stringify(run.trace, null, 2), `${slug}_trace.json`, 'application/json;charset=utf-8;');
    if (typeof window.showToast === 'function') {
      window.showToast(bi(`已导出「${run.titleZh}」完整 Trace JSON`, `Exported full Trace JSON for "${run.titleEn}"`));
    }
  }

  /* ==================== REPLAY IN SIMULATION WORLD ==================== */
  function replayInWorld(runId) {
    const run = S.runs.find((r) => r.id === runId);
    if (!run) return;
    if (window.SSINFRA_V17 && typeof window.SSINFRA_V17.openTrace === 'function') {
      window.SSINFRA_V17.openTrace(run.trace, {
        scenarioId: run.presetId || 'custom',
        isCustom: run.source === 'custom' || run.source === 'branch',
        branchLabel: run.source === 'branch' ? bi(run.titleZh, run.titleEn) : null,
        baselineTrace: run.counterfactualTrace || null,
      });
      return;
    }
    if (typeof window.switchResultsSubTab === 'function') {
      window.switchResultsSubTab('microworld');
    } else if (typeof window.switchTab === 'function') {
      window.switchTab('microworld');
    }
  }

  /* ==================== SVG CHART BUILDERS ==================== */
  function buildSparkline(vals, color, shockIdxs = [], height = 28) {
    const valid = vals.map((v, i) => ({ v: safeNum(v, null), i })).filter((p) => p.v !== null);
    if (valid.length < 2) return `<svg class="v23-obs-spark" viewBox="0 0 110 ${height}" aria-hidden="true"></svg>`;
    const w = 110;
    const padX = 3;
    const padY = 4;
    const min = Math.min(...valid.map((p) => p.v));
    const max = Math.max(...valid.map((p) => p.v));
    const span = Math.max(1e-9, max - min);
    const maxI = Math.max(1, vals.length - 1);
    const pts = valid.map((p) => {
      const x = padX + (p.i / maxI) * (w - padX * 2);
      const y = height - padY - ((p.v - min) / span) * (height - padY * 2);
      return [x, y, p.i];
    });
    const lineD = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    const areaD = `${lineD} L${pts[pts.length - 1][0].toFixed(1)},${height - 1} L${pts[0][0].toFixed(1)},${height - 1} Z`;
    const shockDots = pts.filter((p) => shockIdxs.includes(p[2])).map((p) =>
      `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.2" fill="#B45309" stroke="#FFFFFF" stroke-width="0.9"/>`
    ).join('');
    const last = pts[pts.length - 1];
    return `<svg class="v23-obs-spark" viewBox="0 0 ${w} ${height}" preserveAspectRatio="none" aria-hidden="true">
      <path d="${areaD}" fill="${color}" fill-opacity="0.09"/>
      <path d="${lineD}" fill="none" stroke="${color}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
      ${shockDots}
      <circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="2.4" fill="${color}"/>
    </svg>`;
  }

  function renderMacroKpiSvg(run, summary) {
    const tr = run.trace;
    const ticks = tr.ticks || [];
    const kpiAll = summary.kpiInfo.all;
    const W = 560, H = 248, padL = 54, padR = 20, padT = 32, padB = 34;
    const pw = W - padL - padR;
    const ph = H - padT - padB;
    const n = ticks.length;
    const xOf = (i) => padL + (n <= 1 ? pw / 2 : (i / (n - 1)) * pw);

    const isNorm = S.selectedKpiKey === '__normalized__';
    let seriesList = [];
    if (isNorm) {
      seriesList = summary.kpiInfo.primary.slice(0, 4).map((d, idx) => {
        const raw = ticks.map((tk) => (tk.kpis ? safeNum(tk.kpis[d.key], null) : null));
        const base = raw.find((v) => v !== null && Math.abs(v) > 1e-9);
        const vals = raw.map((v) => {
          if (v === null) return null;
          if (base === undefined || base === null) return 100;
          return 100 + ((v - base) / Math.abs(base)) * 100;
        });
        return { def: d, vals, color: SERIES_COLORS[idx % SERIES_COLORS.length], raw };
      });
    } else {
      const def = kpiAll.find((d) => d.key === S.selectedKpiKey) || summary.kpiInfo.primary[0] || kpiAll[0];
      if (!def) return `<div class="v23-obs-empty-chart">${bi('暂无可绘制指标', 'No KPI series available')}</div>`;
      const raw = ticks.map((tk) => (tk.kpis ? safeNum(tk.kpis[def.key], null) : null));
      seriesList = [{ def, vals: raw, color: def.color || '#1D4ED8', raw }];
    }

    const allVals = seriesList.flatMap((s) => s.vals.filter((v) => v !== null));
    if (!allVals.length) return `<div class="v23-obs-empty-chart">${bi('数据为空', 'No numeric points')}</div>`;
    const yScale = niceScale(Math.min(...allVals), Math.max(...allVals), 4);
    const yOf = (v) => padT + ph - ((v - yScale.min) / Math.max(1e-9, yScale.max - yScale.min)) * ph;

    const gridSvg = yScale.marks.map((m) => {
      const y = yOf(m);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(15,23,42,0.07)" stroke-dasharray="3 3"/>
        <text x="${padL - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" class="v23-svg-tick">${isNorm ? `${Math.round(m)}` : esc(fmtNumShort(m))}</text>`;
    }).join('');

    const stepX = Math.max(1, Math.ceil(n / 7));
    const xTicksSvg = ticks.map((tk, i) => {
      if (i !== 0 && i !== n - 1 && i % stepX !== 0) return '';
      return `<text x="${xOf(i).toFixed(1)}" y="${H - 12}" text-anchor="middle" class="v23-svg-tick">T${tk.tick ?? i}</text>`;
    }).join('');

    let lastLabelX = -999;
    const shockSvg = ticks.map((tk, i) => {
      if (!tk || !tk.shock) return '';
      const x = xOf(i);
      const rawTitle = bi(tk.shock.title_zh || tk.shock.kind || '冲击', tk.shock.title_en || tk.shock.kind || 'Shock');
      const shortLbl = rawTitle.length > 9 ? rawTitle.slice(0, 9) + '…' : rawTitle;
      const showLbl = x - lastLabelX >= 68;
      if (showLbl) lastLabelX = x;
      return `<line x1="${x.toFixed(1)}" y1="${padT}" x2="${x.toFixed(1)}" y2="${padT + ph}" stroke="#B45309" stroke-width="1" stroke-dasharray="3 3" opacity="0.72"/>
        ${showLbl ? `<text x="${clamp(x, padL + 22, W - padR - 26).toFixed(1)}" y="${padT - 10}" text-anchor="middle" class="v23-svg-shock">⚡ ${esc(shortLbl)}</text>` : ''}`;
    }).join('');

    const pathsSvg = seriesList.map((s) => {
      const pts = s.vals.map((v, i) => (v === null ? null : { x: xOf(i), y: yOf(v), i, v })).filter(Boolean);
      if (!pts.length) return '';
      const d = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      const area = !isNorm
        ? `<path d="${d} L${pts[pts.length - 1].x.toFixed(1)},${(padT + ph).toFixed(1)} L${pts[0].x.toFixed(1)},${(padT + ph).toFixed(1)} Z" fill="${s.color}" fill-opacity="0.08"/>`
        : '';
      const dots = pts.map((p) => {
        const isShock = !!(ticks[p.i] && ticks[p.i].shock);
        return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isShock ? 3.8 : 2.6}" fill="${isShock ? '#B45309' : '#FFFFFF'}" stroke="${isShock ? '#B45309' : s.color}" stroke-width="1.8"/>`;
      }).join('');
      return `${area}<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${isNorm ? 2.0 : 2.3}" stroke-linejoin="round" stroke-linecap="round"/>${dots}`;
    }).join('');

    const baselineNorm = isNorm && yScale.min < 100 && yScale.max > 100
      ? `<line x1="${padL}" y1="${yOf(100).toFixed(1)}" x2="${W - padR}" y2="${yOf(100).toFixed(1)}" stroke="#334155" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>`
      : '';

    const hitW = n <= 1 ? pw : pw / Math.max(1, n - 1);
    const hitsSvg = ticks.map((tk, i) => {
      const x = xOf(i) - hitW / 2;
      return `<rect class="v23-hit" data-v23-chart="macro" data-idx="${i}" x="${Math.max(padL, x).toFixed(1)}" y="${padT}" width="${hitW.toFixed(1)}" height="${ph}" fill="transparent"/>`;
    }).join('');

    const legendNorm = isNorm
      ? `<div class="v23-obs-inline-legend">${seriesList.map((s) => `<span><i style="background:${s.color}"></i>${esc(bi(s.def.label_zh, s.def.label_en))}</span>`).join('')}</div>`
      : '';

    return `${legendNorm}<svg class="v23-obs-svg" viewBox="0 0 ${W} ${H}" data-v23-svg="macro">
      ${gridSvg}${baselineNorm}${shockSvg}
      <line x1="${padL}" y1="${padT + ph}" x2="${W - padR}" y2="${padT + ph}" stroke="rgba(15,23,42,0.18)"/>
      ${xTicksSvg}${pathsSvg}
      <line class="v23-ch-line" x1="0" y1="${padT}" x2="0" y2="${padT + ph}" stroke="#0F172A" stroke-width="1" stroke-dasharray="2 2" opacity="0"/>
      ${hitsSvg}
    </svg>`;
  }

  function renderAbSvg(run, summary, ab) {
    const kpiDef = summary.kpiInfo.all.find((d) => d.key === S.selectedAbKpiKey) || summary.kpiInfo.primary[0] || {};
    const W = 560, H = 248, padL = 54, padR = 20, padT = 32, padB = 34;
    const pw = W - padL - padR;
    const ph = H - padT - padB;
    const n = ab.seriesB.length;
    const xOf = (i) => padL + (n <= 1 ? pw / 2 : (i / (n - 1)) * pw);

    const valsForScale = S.abOverlayEnabled
      ? ab.seriesA.concat(ab.seriesB).filter((v) => v !== null)
      : ab.seriesB.filter((v) => v !== null);
    if (!valsForScale.length) return `<div class="v23-obs-empty-chart">${bi('暂无对照数据', 'No comparison points')}</div>`;
    const yScale = niceScale(Math.min(...valsForScale), Math.max(...valsForScale), 4);
    const yOf = (v) => padT + ph - ((v - yScale.min) / Math.max(1e-9, yScale.max - yScale.min)) * ph;

    const gridSvg = yScale.marks.map((m) => {
      const y = yOf(m);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(15,23,42,0.07)" stroke-dasharray="3 3"/>
        <text x="${padL - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" class="v23-svg-tick">${esc(fmtNumShort(m))}</text>`;
    }).join('');

    const stepX = Math.max(1, Math.ceil(n / 7));
    const xTicksSvg = ab.tickNums.map((tn, i) => {
      if (i !== 0 && i !== n - 1 && i % stepX !== 0) return '';
      return `<text x="${xOf(i).toFixed(1)}" y="${H - 12}" text-anchor="middle" class="v23-svg-tick">T${tn}</text>`;
    }).join('');

    // Shaded causal gap polygon between A and B after splitIdx
    let gapSvg = '';
    if (S.abOverlayEnabled && n > 1) {
      const topPts = [];
      const botPts = [];
      for (let i = ab.splitIdx; i < n; i++) {
        if (ab.seriesA[i] !== null && ab.seriesB[i] !== null) {
          topPts.push(`${xOf(i).toFixed(1)},${yOf(ab.seriesB[i]).toFixed(1)}`);
          botPts.unshift(`${xOf(i).toFixed(1)},${yOf(ab.seriesA[i]).toFixed(1)}`);
        }
      }
      if (topPts.length >= 1) {
        const anchorIdx = Math.max(0, ab.splitIdx - 1);
        const startA = ab.seriesA[anchorIdx];
        const startB = ab.seriesB[anchorIdx];
        const prefix = (startA !== null && startB !== null) ? `${xOf(anchorIdx).toFixed(1)},${yOf(startB).toFixed(1)} ` : '';
        const suffix = (startA !== null && startB !== null) ? ` ${xOf(anchorIdx).toFixed(1)},${yOf(startA).toFixed(1)}` : '';
        const gapFill = ab.ate >= 0 ? 'rgba(15,118,110,0.13)' : 'rgba(185,28,28,0.11)';
        gapSvg = `<polygon points="${prefix}${topPts.join(' ')} ${botPts.join(' ')}${suffix}" fill="${gapFill}"/>`;
      }
    }

    const splitX = xOf(clamp(ab.splitIdx, 0, Math.max(0, n - 1)));
    const splitLineSvg = S.abOverlayEnabled
      ? `<line x1="${splitX.toFixed(1)}" y1="${padT}" x2="${splitX.toFixed(1)}" y2="${padT + ph}" stroke="#B45309" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.8"/>
         <text x="${clamp(splitX, padL + 28, W - padR - 36).toFixed(1)}" y="${padT - 10}" text-anchor="middle" class="v23-svg-shock">⚡ ${bi(ab.shockTick !== null ? `干预起点 T${ab.shockTick}` : `对照切分 T${ab.tickNums[ab.splitIdx] || 0}`, `Intervention T${ab.shockTick !== null ? ab.shockTick : (ab.tickNums[ab.splitIdx] || 0)}`)}</text>`
      : '';

    const lineD = (arr) => arr.map((v, i) => (v === null ? null : { x: xOf(i), y: yOf(v) })).filter(Boolean)
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

    const lineASvg = S.abOverlayEnabled
      ? `<path d="${lineD(ab.seriesA)}" fill="none" stroke="#64748B" stroke-width="1.9" stroke-dasharray="5 4" stroke-linecap="round"/>`
      : '';
    const lineBSvg = `<path d="${lineD(ab.seriesB)}" fill="none" stroke="#1D4ED8" stroke-width="2.35" stroke-linejoin="round" stroke-linecap="round"/>`;
    const dotsB = ab.seriesB.map((v, i) => {
      if (v === null) return '';
      return `<circle cx="${xOf(i).toFixed(1)}" cy="${yOf(v).toFixed(1)}" r="2.7" fill="${i >= ab.splitIdx && S.abOverlayEnabled ? '#1D4ED8' : '#FFFFFF'}" stroke="#1D4ED8" stroke-width="1.7"/>`;
    }).join('');

    const hitW = n <= 1 ? pw : pw / Math.max(1, n - 1);
    const hitsSvg = ab.tickNums.map((_, i) =>
      `<rect class="v23-hit" data-v23-chart="ab" data-idx="${i}" x="${Math.max(padL, xOf(i) - hitW / 2).toFixed(1)}" y="${padT}" width="${hitW.toFixed(1)}" height="${ph}" fill="transparent"/>`
    ).join('');

    const ateSign = ab.ate > 0 ? '+' : '';
    const didSign = ab.did > 0 ? '+' : '';
    const ateUnit = kpiDef.unit === '%' ? 'pp' : '';
    const badgeCls = ab.ate >= 0 ? 'is-pos' : 'is-neg';
    const cfTag = ab.isRealCf
      ? bi('实测平行分支 A vs B', 'Empirical World A vs B')
      : bi('基线对照估计 A vs 实测 B', 'Counterfactual Est. A vs Real B');

    return `<div class="v23-obs-ab-strip">
      <div class="v23-obs-inline-legend">
        ${S.abOverlayEnabled ? `<span><i class="is-dash" style="border-color:#64748B"></i>${bi('World A 基线', 'World A Base')}</span>` : ''}
        <span><i style="background:#1D4ED8"></i>${bi('World B 干预实验', 'World B Exp')}</span>
        <span class="v23-obs-cf-tag">${cfTag}</span>
      </div>
      ${S.abOverlayEnabled ? `<div class="v23-obs-ate-badges">
        <span class="v23-obs-ate-pill ${badgeCls}">Δ ATE ${ateSign}${esc(fmtNumShort(ab.ate))}${ateUnit} (${ateSign}${ab.atePct.toFixed(1)}%)</span>
        <span class="v23-obs-ate-pill is-slate">DiD ${didSign}${esc(fmtNumShort(ab.did))}${ateUnit}</span>
      </div>` : `<span class="v23-obs-cf-tag">${bi('已隐藏 A 基线对照 · 可在上方重新开启', 'Baseline hidden · toggle above')}</span>`}
    </div>
    <svg class="v23-obs-svg" viewBox="0 0 ${W} ${H}" data-v23-svg="ab">
      ${gridSvg}${gapSvg}${splitLineSvg}
      <line x1="${padL}" y1="${padT + ph}" x2="${W - padR}" y2="${padT + ph}" stroke="rgba(15,23,42,0.18)"/>
      ${xTicksSvg}${lineASvg}${lineBSvg}${dotsB}
      <line class="v23-ch-line" x1="0" y1="${padT}" x2="0" y2="${padT + ph}" stroke="#0F172A" stroke-width="1" stroke-dasharray="2 2" opacity="0"/>
      ${hitsSvg}
    </svg>`;
  }

  function renderCogSvg(cog) {
    const rows = cog.rows || [];
    const W = 560, H = 228, padL = 44, padR = 16, padT = 26, padB = 34;
    const pw = W - padL - padR;
    const ph = H - padT - padB;
    const n = rows.length;
    if (!n) return `<div class="v23-obs-empty-chart">${bi('暂无认知激活记录', 'No cognitive records')}</div>`;
    const slotW = pw / n;
    const barW = Math.min(28, Math.max(8, slotW * 0.64));

    const gridSvg = [0, 25, 50, 75, 100].map((pct) => {
      const y = padT + ph - (pct / 100) * ph;
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(15,23,42,0.07)" stroke-dasharray="3 3"/>
        <text x="${padL - 7}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" class="v23-svg-tick">${pct}%</text>`;
    }).join('');

    const barsSvg = rows.map((r, i) => {
      const cx = padL + i * slotW + slotW / 2;
      const x = cx - barW / 2;
      const hS2 = (r.s2Pct / 100) * ph;
      const hS1 = (r.s1Pct / 100) * ph;
      const yS2 = padT + ph - hS2 - hS1;
      const yS1 = padT + ph - hS1;
      const shockMark = r.shock
        ? `<polygon points="${cx.toFixed(1)},${padT - 3} ${(cx - 4).toFixed(1)},${padT - 10} ${(cx + 4).toFixed(1)},${padT - 10}" fill="#B45309"/>`
        : '';
      const stepX = Math.max(1, Math.ceil(n / 10));
      const xLbl = (i === 0 || i === n - 1 || i % stepX === 0)
        ? `<text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" class="v23-svg-tick">T${r.tick}</text>`
        : '';
      return `<g>
        <rect x="${x.toFixed(1)}" y="${yS1.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(0, hS1).toFixed(1)}" fill="#CBD5E1" rx="1"/>
        <rect x="${x.toFixed(1)}" y="${yS2.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(0, hS2).toFixed(1)}" fill="${r.shock ? '#0F172A' : '#1D4ED8'}" rx="1.5"/>
        ${shockMark}${xLbl}
        <rect class="v23-hit" data-v23-chart="cog" data-idx="${i}" x="${(padL + i * slotW).toFixed(1)}" y="${padT}" width="${slotW.toFixed(1)}" height="${ph}" fill="transparent"/>
      </g>`;
    }).join('');

    return `<div class="v23-obs-inline-legend">
      <span><i style="background:#1D4ED8"></i>${bi(`System 2 慢思考 (${cog.meanS2Pct.toFixed(1)}%)`, `System 2 (${cog.meanS2Pct.toFixed(1)}%)`)}</span>
      <span><i style="background:#CBD5E1"></i>${bi(`System 1 快思考 (${cog.meanS1Pct.toFixed(1)}%)`, `System 1 (${cog.meanS1Pct.toFixed(1)}%)`)}</span>
      <span class="v23-obs-cf-tag">${bi(`峰值 T${cog.peakTick}: ${cog.peakS2Pct.toFixed(1)}%`, `Peak T${cog.peakTick}: ${cog.peakS2Pct.toFixed(1)}%`)}</span>
    </div>
    <svg class="v23-obs-svg" viewBox="0 0 ${W} ${H}" data-v23-svg="cog">
      ${gridSvg}
      <line x1="${padL}" y1="${padT + ph}" x2="${W - padR}" y2="${padT + ph}" stroke="rgba(15,23,42,0.18)"/>
      ${barsSvg}
    </svg>`;
  }

  function renderZoneAndActionsHtml(run) {
    const za = computeZoneAndActions(run.trace, S.zoneWindow);
    const maxZoneAvg = Math.max(0.01, ...za.zones.map((z) => z.avg));
    const maxActCount = Math.max(1, ...za.actions.map((a) => a.count));
    const winLabel = za.hasShockSplit
      ? [
          ['all', bi('全程均值', 'All Ticks')],
          ['pre', bi('冲击前', 'Pre-Shock')],
          ['post', bi('冲击后', 'Post-Shock')],
        ]
      : [
          ['all', bi('全程均值', 'All Ticks')],
          ['pre', bi('前半程', 'First Half')],
          ['post', bi('后半程', 'Second Half')],
        ];
    const zoneRows = za.zones.map((z, idx) => {
      const pct = clamp((z.avg / maxZoneAvg) * 100, 0, 100);
      const col = idx === 0 ? '#1D4ED8' : (idx === 1 ? '#0F766E' : '#334155');
      return `<div class="v23-hbar-row">
        <span class="v23-hbar-lbl" title="${esc(bi(z.label_zh, z.label_en))}">${esc(bi(z.label_zh, z.label_en))}</span>
        <div class="v23-hbar-track"><div class="v23-hbar-fill" style="width:${pct.toFixed(1)}%;background:${col}"></div></div>
        <span class="v23-hbar-val">${z.avg.toFixed(1)}${bi('人', '')}</span>
      </div>`;
    }).join('');

    const actRows = za.actions.map((a) => {
      const pct = clamp((a.count / maxActCount) * 100, 0, 100);
      return `<div class="v23-hbar-row is-compact">
        <span class="v23-hbar-lbl">${esc(actionLabel(a.action))}</span>
        <div class="v23-hbar-track"><div class="v23-hbar-fill" style="width:${pct.toFixed(1)}%;background:#64748B"></div></div>
        <span class="v23-hbar-val">${a.share.toFixed(0)}%</span>
      </div>`;
    }).join('');

    return `<div class="v23-obs-subctrl">
      <div class="v23-obs-seg">
        ${winLabel.map(([id, lbl]) => `<button type="button" class="${S.zoneWindow === id ? 'active' : ''}" data-v23-zwin="${id}">${lbl}</button>`).join('')}
      </div>
      <span class="v23-obs-cf-tag">${bi(`${za.windowTicks} 期统计`, `${za.windowTicks} ticks`)}${za.usedFallback ? ` · ${bi('基于主体位置汇总', 'From agent zones')}` : ''}</span>
    </div>
    <div class="v23-hbar-list">${zoneRows || `<div class="v23-obs-empty-chart">${bi('无圈层活跃数据', 'No zone activity')}</div>`}</div>
    <div class="v23-obs-mini-divider">${bi('高频微观行为分布 (Top Actions)', 'Top Micro Actions')}</div>
    <div class="v23-hbar-list">${actRows || ''}</div>`;
  }

  function renderLorenzSvg(summary) {
    const W = 560, H = 228, padL = 48, padR = 24, padT = 20, padB = 34;
    const pw = W - padL - padR;
    const ph = H - padT - padB;
    const xOf = (u) => padL + u * pw;
    const yOf = (v) => padT + ph - v * ph;
    const toPath = (pts) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p[0]).toFixed(1)},${yOf(p[1]).toFixed(1)}`).join(' ');
    const g0 = summary.gini0;
    const gL = summary.giniL;
    const areaD = `${toPath(gL.points)} L${xOf(1).toFixed(1)},${yOf(0).toFixed(1)} L${xOf(0).toFixed(1)},${yOf(0).toFixed(1)} Z`;
    const grid = [0, 0.25, 0.5, 0.75, 1].map((v) => {
      const y = yOf(v);
      const x = xOf(v);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(15,23,42,0.07)" stroke-dasharray="3 3"/>
        <text x="${padL - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" class="v23-svg-tick">${Math.round(v * 100)}%</text>
        <text x="${x.toFixed(1)}" y="${H - 12}" text-anchor="middle" class="v23-svg-tick">${Math.round(v * 100)}%</text>`;
    }).join('');
    const dGini = gL.gini - g0.gini;
    const sign = dGini >= 0 ? '+' : '';
    return `<div class="v23-obs-ab-strip">
      <div class="v23-obs-inline-legend">
        <span><i class="is-dash" style="border-color:#94A3B8"></i>${bi('45° 绝对平等线', '45° Equality')}</span>
        <span><i class="is-dash" style="border-color:#0F766E"></i>T0 Gini ${g0.gini.toFixed(3)}</span>
        <span><i style="background:#1D4ED8"></i>T${summary.ticksCount - 1} Gini ${gL.gini.toFixed(3)}</span>
      </div>
      <span class="v23-obs-ate-pill ${dGini > 0.01 ? 'is-neg' : 'is-slate'}">Δ Gini ${sign}${dGini.toFixed(3)}</span>
    </div>
    <svg class="v23-obs-svg" viewBox="0 0 ${W} ${H}" data-v23-svg="gini">
      ${grid}
      <line x1="${padL}" y1="${padT + ph}" x2="${W - padR}" y2="${padT + ph}" stroke="rgba(15,23,42,0.18)"/>
      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + ph}" stroke="rgba(15,23,42,0.18)"/>
      <path d="M${xOf(0).toFixed(1)},${yOf(0).toFixed(1)} L${xOf(1).toFixed(1)},${yOf(1).toFixed(1)} L${xOf(1).toFixed(1)},${yOf(0).toFixed(1)} Z" fill="rgba(15,23,42,0.02)"/>
      <line x1="${xOf(0).toFixed(1)}" y1="${yOf(0).toFixed(1)}" x2="${xOf(1).toFixed(1)}" y2="${yOf(1).toFixed(1)}" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="5 4"/>
      <path d="${areaD}" fill="rgba(29,78,216,0.09)"/>
      <path d="${toPath(g0.points)}" fill="none" stroke="#0F766E" stroke-width="1.9" stroke-dasharray="4 3" stroke-linejoin="round"/>
      <path d="${toPath(gL.points)}" fill="none" stroke="#1D4ED8" stroke-width="2.4" stroke-linejoin="round"/>
      <text x="${(padL + pw / 2).toFixed(1)}" y="${H - 1}" text-anchor="middle" class="v23-svg-tick">${bi('累计人口占比 (%)', 'Cumulative Population (%)')}</text>
    </svg>`;
  }

  function renderEmotionSvg(emo) {
    const rows = emo.rows || [];
    const W = 560, H = 178, padL = 44, padR = 16, padT = 22, padB = 30;
    const pw = W - padL - padR;
    const ph = H - padT - padB;
    const n = rows.length;
    if (!n || !emo.hasData) return `<div class="v23-obs-empty-chart">${bi('当前轨迹无情绪与压力观测字段', 'No emotion/stress fields in trace')}</div>`;
    const xOf = (i) => padL + (n <= 1 ? pw / 2 : (i / (n - 1)) * pw);
    const yOf = (v) => padT + ph - clamp(v, 0, 1) * ph;

    const grid = [0, 0.25, 0.5, 0.75, 1].map((v) => {
      const y = yOf(v);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(15,23,42,0.07)" stroke-dasharray="3 3"/>
        <text x="${padL - 7}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" class="v23-svg-tick">${v.toFixed(2)}</text>`;
    }).join('');
    const stepX = Math.max(1, Math.ceil(n / 8));
    const xTicks = rows.map((r, i) => (i === 0 || i === n - 1 || i % stepX === 0)
      ? `<text x="${xOf(i).toFixed(1)}" y="${H - 10}" text-anchor="middle" class="v23-svg-tick">T${r.tick}</text>` : '').join('');

    const stressD = rows.map((r, i) => (r.meanStress === null ? null : { x: xOf(i), y: yOf(r.meanStress) })).filter(Boolean)
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const intD = rows.map((r, i) => (r.meanIntensity === null ? null : { x: xOf(i), y: yOf(r.meanIntensity) })).filter(Boolean)
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const shockLines = rows.map((r, i) => r.shock
      ? `<line x1="${xOf(i).toFixed(1)}" y1="${padT}" x2="${xOf(i).toFixed(1)}" y2="${padT + ph}" stroke="#B45309" stroke-width="1" stroke-dasharray="3 3" opacity="0.7"/>` : '').join('');
    const hitW = n <= 1 ? pw : pw / Math.max(1, n - 1);
    const hits = rows.map((_, i) => `<rect class="v23-hit" data-v23-chart="emo" data-idx="${i}" x="${Math.max(padL, xOf(i) - hitW / 2).toFixed(1)}" y="${padT}" width="${hitW.toFixed(1)}" height="${ph}" fill="transparent"/>`).join('');

    const topPills = emo.topEmotions.map((e) => {
      const pct = emo.totalEmo > 0 ? (e.count / emo.totalEmo) * 100 : 0;
      return `<span class="v23-emo-pill">${esc(bi(e.zh, e.en))} <strong>${pct.toFixed(0)}%</strong></span>`;
    }).join('');

    return `<div class="v23-obs-inline-legend">
      <span><i style="background:#B91C1C"></i>${bi(`平均压力 (${emo.meanStress.toFixed(2)})`, `Mean Stress (${emo.meanStress.toFixed(2)})`)}</span>
      <span><i class="is-dash" style="border-color:#334155"></i>${bi(`情绪强度 (${emo.meanIntensity.toFixed(2)})`, `Intensity (${emo.meanIntensity.toFixed(2)})`)}</span>
      <span class="v23-obs-cf-tag">${bi(`峰值 T${emo.peakTick}: ${emo.peakStress.toFixed(2)}`, `Peak T${emo.peakTick}: ${emo.peakStress.toFixed(2)}`)}</span>
    </div>
    <svg class="v23-obs-svg" viewBox="0 0 ${W} ${H}" data-v23-svg="emo">
      ${grid}${shockLines}
      <line x1="${padL}" y1="${padT + ph}" x2="${W - padR}" y2="${padT + ph}" stroke="rgba(15,23,42,0.18)"/>
      ${xTicks}
      <path d="${intD}" fill="none" stroke="#334155" stroke-width="1.8" stroke-dasharray="4 3" stroke-linecap="round"/>
      <path d="${stressD}" fill="none" stroke="#B91C1C" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
      <line class="v23-ch-line" x1="0" y1="${padT}" x2="0" y2="${padT + ph}" stroke="#0F172A" stroke-width="1" stroke-dasharray="2 2" opacity="0"/>
      ${hits}
    </svg>
    <div class="v23-emo-row">${topPills}</div>`;
  }

  function renderLawsAndTimelineHtml(run) {
    const tr = run.trace;
    const facts = Array.isArray(tr.stylized_facts) ? tr.stylized_facts : [];
    const factsHtml = facts.length
      ? `<div class="v23-facts-list">${facts.map((f) => {
          const ok = f.passed !== false;
          const dPct = safeNum(f.delta_pct, null);
          const dTxt = dPct === null ? '' : `${dPct > 0 ? '+' : ''}${dPct.toFixed(1)}%`;
          return `<div class="v23-fact-row">
            <div class="v23-fact-main">
              <div class="v23-fact-name">${esc(bi(f.name_zh || f.id, f.name_en || f.id))}</div>
              <div class="v23-fact-sub">${esc(bi(f.summary_zh || '', f.summary_en || ''))}</div>
            </div>
            <div class="v23-fact-metrics">
              <span class="v23-fact-num">${esc(fmtNumShort(f.pre_mean))} → ${esc(fmtNumShort(f.post_mean))}</span>
              ${dTxt ? `<span class="v23-fact-delta">${dTxt}</span>` : ''}
              <span class="v23-fact-badge ${ok ? 'is-pass' : 'is-fail'}">${ok ? 'PASS' : 'FAIL'}</span>
            </div>
          </div>`;
        }).join('')}</div>`
      : `<div class="v23-obs-empty-note">${bi('当前自定义实验未附带经典规律断言，已自动完成守恒与完整性校验。', 'No stylized-fact assertions attached; conservation check recorded.')}</div>`;

    const timelineItems = [];
    (tr.ticks || []).forEach((tk, i) => {
      const tNum = tk.tick ?? i;
      if (tk.shock) {
        timelineItems.push({
          tick: tNum,
          kind: 'shock',
          tag: bi('外生冲击', 'Shock'),
          title: bi(tk.shock.title_zh || tk.shock.kind || '', tk.shock.title_en || tk.shock.kind || ''),
          desc: bi(tk.shock.detail_zh || '', tk.shock.detail_en || ''),
        });
      }
      const evs = Array.isArray(tk.micro_events) && tk.micro_events.length ? tk.micro_events : (tk.events || []);
      evs.slice(0, tk.shock ? 2 : 1).forEach((ev) => {
        timelineItems.push({
          tick: tNum,
          kind: ev.kind || 'event',
          tag: ev.time_str || ev.kernel || bi('事件', 'Event'),
          title: bi(ev.title_zh || ev.text_zh || '', ev.title_en || ev.text_en || ''),
          desc: bi(ev.story_zh || ev.text_zh || '', ev.story_en || ev.text_en || ''),
        });
      });
    });

    const tlHtml = timelineItems.slice(0, 14).map((it) => `
      <div class="v23-tl-item ${it.kind === 'shock' ? 'is-shock' : ''}">
        <span class="v23-tl-tick">T${it.tick}</span>
        <div class="v23-tl-body">
          <div class="v23-tl-title">${it.kind === 'shock' ? `${I.bolt()} ` : ''}${esc(it.title)}<span class="v23-tl-tag">${esc(it.tag)}</span></div>
          ${it.desc && it.desc !== it.title ? `<div class="v23-tl-desc">${esc(it.desc)}</div>` : ''}
        </div>
      </div>`).join('');

    const customHtml = run.customChartsNl && run.customChartsNl.length
      ? `<div class="v23-obs-mini-divider">${I.spark()} ${bi('Step 5 自定义观测图需求', 'Custom Observation Requests')}</div>
         <div class="v23-custom-nl-grid">${run.customChartsNl.map((txt, idx) => `
           <div class="v23-custom-nl-card">
             <span class="v23-custom-nl-idx">#${idx + 1}</span>
             <div>
               <div class="v23-custom-nl-txt">${esc(txt)}</div>
               <div class="v23-custom-nl-meta">${bi('已绑定当前 Trace · 可在 CSV/JSON 导出中做二级统计', 'Bound to trace · export CSV/JSON for secondary analysis')}</div>
             </div>
           </div>`).join('')}</div>`
      : '';

    return `${factsHtml}
      <div class="v23-obs-mini-divider">${bi('关键事件与因果时间线', 'Key Events & Causal Timeline')}</div>
      <div class="v23-tl-scroll">${tlHtml || `<div class="v23-obs-empty-note">${bi('暂无事件记录', 'No events recorded')}</div>`}</div>
      ${customHtml}`;
  }

  /* ==================== RUN SUMMARY & KPI CARDS ==================== */
  function buildOutcomeSnippet(run, summary) {
    const t0 = run.trace.ticks[0] || {};
    const tL = run.trace.ticks[run.trace.ticks.length - 1] || {};
    const defs = summary.kpiInfo.primary.filter((d) => !/policy_rate|rule_version/i.test(d.key));
    const picks = (defs.length ? defs : summary.kpiInfo.primary).slice(0, 2);
    if (!picks.length) return bi('已记录微观行为轨迹', 'Micro-trace recorded');
    return picks.map((d) => {
      const v0 = t0.kpis ? t0.kpis[d.key] : null;
      const v1 = tL.kpis ? tL.kpis[d.key] : null;
      const dl = fmtDelta(v0, v1, d.unit);
      const shortLbl = bi(d.label_zh, d.label_en).replace(/股票市场指数/, '股指').replace(/社会就业率/, '就业').replace(/名义 GDP 代理/, 'GDP');
      return `${shortLbl} ${fmtVal(v0, d, true)} → ${fmtVal(v1, d, true)} (${dl.text})`;
    }).join(' · ');
  }

  function provenancePill(run) {
    const prov = run.trace.llm_provenance;
    if (run.source === 'gpu') {
      const sub = prov ? `${prov.gpu_name || 'GPU'} · ${prov.total_llm_calls || 0} calls` : '';
      return `<span class="v23-prov-pill is-gpu" title="${esc(prov ? `${prov.gpu_name} · ${prov.model_id} · ${prov.total_llm_calls} LLM calls` : '')}">${bi('真机 GPU LLM', 'Real GPU LLM')}</span>${sub ? `<span class="v23-prov-sub">${esc(sub)}</span>` : ''}`;
    }
    if (run.source === 'custom') {
      return `<span class="v23-prov-pill is-custom">${bi('自定义实验', 'Custom Run')}</span>`;
    }
    if (run.source === 'branch') {
      return `<span class="v23-prov-pill is-branch">${bi('平行分支 B', 'Branch B')}</span>`;
    }
    return `<span class="v23-prov-pill is-bench">${bi('基准实验', 'Benchmark')}</span>`;
  }

  function renderKpiStrip(run, summary) {
    const ticks = run.trace.ticks || [];
    const t0 = ticks[0] || {};
    const tL = ticks[ticks.length - 1] || {};
    const shockIdxs = ticks.map((tk, i) => (tk && tk.shock ? i : -1)).filter((i) => i >= 0);
    const focusHint = bi('点击聚焦曲线 →', 'Click to focus chart →');

    const cards = summary.kpiInfo.primary.slice(0, 4).map((d, idx) => {
      const vals = ticks.map((tk) => (tk.kpis ? safeNum(tk.kpis[d.key], null) : null));
      const v0 = t0.kpis ? t0.kpis[d.key] : null;
      const v1 = tL.kpis ? tL.kpis[d.key] : null;
      const dl = fmtDelta(v0, v1, d.unit);
      const col = SERIES_COLORS[idx % SERIES_COLORS.length];
      const isFocused = S.focusedKpiCard ? S.focusedKpiCard === `macro:${d.key}` : (S.selectedKpiKey === d.key);
      return `<div class="v23-kpi-card is-clickable ${isFocused ? 'is-focused' : ''}" role="button" tabindex="0" data-v23-kpi-card="macro" data-v23-kpi-key="${esc(d.key)}" title="${esc(bi(`点击聚焦「${d.label_zh}」演化曲线`, `Focus "${d.label_en}" trajectory chart`))}">
        <div class="v23-kpi-head">
          <span class="v23-kpi-label">${esc(bi(d.label_zh, d.label_en))}</span>
          <span class="v23-kpi-delta is-${dl.dir}">${esc(dl.text)}</span>
        </div>
        <div class="v23-kpi-val" style="color:${col}">${esc(fmtVal(v1, d, true))}</div>
        <div class="v23-kpi-foot">
          <span>${esc(fmtVal(v0, d, true))} → ${esc(fmtVal(v1, d, true))}</span>
          ${buildSparkline(vals, col, shockIdxs)}
          <span class="v23-kpi-hint">${focusHint}</span>
        </div>
      </div>`;
    });

    // System 2 activation card
    const s2Vals = summary.cog.rows.map((r) => r.s2Pct);
    const isS2Focused = S.focusedKpiCard === 's2';
    cards.push(`<div class="v23-kpi-card is-clickable ${isS2Focused ? 'is-focused' : ''}" role="button" tabindex="0" data-v23-kpi-card="s2" title="${esc(bi('点击聚焦快慢思考（S1 / S2）认知演化图', 'Focus Dual-System (S1/S2) cognition chart'))}">
      <div class="v23-kpi-head">
        <span class="v23-kpi-label">${bi('System 2 慢思考唤醒率', 'S2 Deliberation Rate')}</span>
        <span class="v23-kpi-delta is-neutral">${bi(`峰值 T${summary.cog.peakTick}`, `Pk T${summary.cog.peakTick}`)}</span>
      </div>
      <div class="v23-kpi-val">${summary.cog.meanS2Pct.toFixed(1)}%</div>
      <div class="v23-kpi-foot">
        <span>${bi(`最高 ${summary.cog.peakS2Pct.toFixed(1)}%`, `Max ${summary.cog.peakS2Pct.toFixed(1)}%`)}</span>
        ${buildSparkline(s2Vals, '#0F172A', shockIdxs)}
        <span class="v23-kpi-hint">${focusHint}</span>
      </div>
    </div>`);

    // Gini card OR Stress/Emotion card
    if (summary.hasPositiveCash && summary.giniShift >= 0.002) {
      const gVals = ticks.map((tk) => {
        const cash = getTickPool(tk).map((a) => a && a.cash).filter((v) => v !== null && v !== undefined);
        return computeGini(cash).gini;
      });
      const gd = summary.giniL.gini - summary.gini0.gini;
      const gs = gd >= 0 ? '+' : '';
      const isGiniFocused = S.focusedKpiCard === 'gini';
      cards.push(`<div class="v23-kpi-card is-clickable ${isGiniFocused ? 'is-focused' : ''}" role="button" tabindex="0" data-v23-kpi-card="gini" title="${esc(bi('点击聚焦财富洛伦兹曲线与基尼系数图', 'Focus Lorenz curve & Gini inequality chart'))}">
        <div class="v23-kpi-head">
          <span class="v23-kpi-label">${bi('基尼系数 (Gini)', 'Gini Inequality')}</span>
          <span class="v23-kpi-delta ${gd > 0.01 ? 'is-down' : 'is-flat'}">${gs}${gd.toFixed(3)}</span>
        </div>
        <div class="v23-kpi-val">${summary.giniL.gini.toFixed(3)}</div>
        <div class="v23-kpi-foot">
          <span>${summary.gini0.gini.toFixed(3)} → ${summary.giniL.gini.toFixed(3)}</span>
          ${buildSparkline(gVals, '#0F766E', shockIdxs)}
          <span class="v23-kpi-hint">${focusHint}</span>
        </div>
      </div>`);
    } else if (summary.emo.hasData) {
      const sVals = summary.emo.rows.map((r) => r.meanStress);
      const topE = summary.emo.topEmotions[0];
      const isEmoFocused = S.focusedKpiCard === 'emotion';
      cards.push(`<div class="v23-kpi-card is-clickable ${isEmoFocused ? 'is-focused' : ''}" role="button" tabindex="0" data-v23-kpi-card="emotion" title="${esc(bi('点击聚焦群体情绪与认知压力演化图', 'Focus collective emotion & stress chart'))}">
        <div class="v23-kpi-head">
          <span class="v23-kpi-label">${bi('群体平均压力指数', 'Mean Stress Level')}</span>
          <span class="v23-kpi-delta is-neutral">${bi(`峰值 T${summary.emo.peakTick}`, `Pk T${summary.emo.peakTick}`)}</span>
        </div>
        <div class="v23-kpi-val">${summary.emo.meanStress.toFixed(2)}</div>
        <div class="v23-kpi-foot">
          <span>${topE ? esc(bi(topE.zh, topE.en)) : bi('情绪强度', 'Intensity')}</span>
          ${buildSparkline(sVals, '#B91C1C', shockIdxs)}
          <span class="v23-kpi-hint">${focusHint}</span>
        </div>
      </div>`);
    }

    return `<div class="v23-kpi-strip">${cards.join('')}</div>`;
  }

  function renderStepTableHtml(run, summary) {
    const tr = run.trace;
    const allKpis = summary.kpiInfo.all;
    const headers = [
      `<th>${bi('期次', 'Tick')}</th>`,
      `<th>${bi('外生冲击', 'Shock')}</th>`,
      ...allKpis.map((d) => `<th style="text-align:right">${esc(bi(d.label_zh, d.label_en))}${d.unit ? ` <span class="v23-th-unit">(${esc(d.unit)})</span>` : ''}</th>`),
      `<th style="text-align:right">${bi('S2 占比', 'S2 %')}</th>`,
      `<th style="text-align:right">${bi('平均压力', 'Stress')}</th>`,
      `<th>${bi('关键事件', 'Key Events')}</th>`,
    ].join('');

    const rows = (tr.ticks || []).map((tk, i) => {
      const shockTxt = tk.shock
        ? `<span class="v23-tbl-shock">${I.bolt()} ${esc(bi(tk.shock.title_zh || tk.shock.kind || '', tk.shock.title_en || tk.shock.kind || ''))}</span>`
        : '<span class="v23-tbl-muted">—</span>';
      const kCells = allKpis.map((d) => `<td class="v23-tbl-num">${esc(fmtVal(tk.kpis ? tk.kpis[d.key] : null, d, false))}</td>`).join('');
      const s2 = summary.cog.rows[i] ? `${summary.cog.rows[i].s2Pct.toFixed(1)}%` : '—';
      const st = summary.emo.rows[i] && summary.emo.rows[i].meanStress !== null ? summary.emo.rows[i].meanStress.toFixed(2) : '—';
      const ev = ((tk.micro_events && tk.micro_events[0]) || (tk.events && tk.events[0]));
      const evTxt = ev ? esc(bi(ev.title_zh || ev.text_zh || '', ev.title_en || ev.text_en || '')) : '—';
      return `<tr class="${tk.shock ? 'is-shock-row' : ''}">
        <td class="v23-tbl-tick">T${tk.tick ?? i}</td>
        <td>${shockTxt}</td>
        ${kCells}
        <td class="v23-tbl-num">${s2}</td>
        <td class="v23-tbl-num">${st}</td>
        <td class="v23-tbl-ev">${evTxt}</td>
      </tr>`;
    }).join('');

    return `<details class="v23-obs-table-fold" id="v23ObsTableFold" ${S.tableOpen ? 'open' : ''}>
      <summary>
        <span class="v23-fold-left">${I.chev()} ${I.table()} <span>${bi(`展开全部 ${summary.ticksCount} 期观测指标明细表`, `Expand Step-by-Step Observables Table (${summary.ticksCount} ticks)`)}</span></span>
        <span class="v23-fold-actions" onclick="event.stopPropagation()">
          <button type="button" class="v20-btn sm" data-v23-export-csv="${esc(run.id)}">${I.dl()}<span>${bi('导出观测数据 CSV', 'Export CSV')}</span></button>
          <button type="button" class="v20-btn sm" data-v23-export-json="${esc(run.id)}">${I.dl()}<span>${bi('导出完整 Trace JSON', 'Export JSON')}</span></button>
        </span>
      </summary>
      <div class="v23-obs-table-wrap">
        <table class="v23-obs-table">
          <thead><tr>${headers}</tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </details>`;
  }

  /* ==================== FULL RENDER ==================== */
  function wrapLegacyInfraFold() {
    if (!isBrowser) return;
    const view = document.getElementById('view-experiments');
    if (!view) return;
    if (document.getElementById('v23InfraFold')) return;
    const children = Array.from(view.children).filter((el) => el.id !== 'v23ObservablesRoot');
    if (!children.length) return;
    const fold = document.createElement('details');
    fold.className = 'v23-obs-infra-fold';
    fold.id = 'v23InfraFold';
    const summary = document.createElement('summary');
    summary.innerHTML = `<span class="v23-fold-left">${I.chev()} ${I.cpu()} <span id="v23InfraFoldTitle">${bi('底层异构算力遥测与集群分叉日志', 'Infrastructure Telemetry & Cluster Fork Logs')}</span></span><span class="v23-infra-hint" id="v23InfraFoldHint">${bi('展开查看节点延迟 / 吞吐率 / 分叉作业', 'Show node latency, throughput & fork jobs')}</span>`;
    const body = document.createElement('div');
    body.className = 'v23-obs-infra-body';
    children.forEach((el) => body.appendChild(el));
    fold.appendChild(summary);
    fold.appendChild(body);
    view.appendChild(fold);
  }

  function ensureRoot() {
    if (!isBrowser) return null;
    const view = document.getElementById('view-experiments');
    if (!view) return null;
    wrapLegacyInfraFold();
    let rootEl = document.getElementById('v23ObservablesRoot');
    if (!rootEl) {
      rootEl = document.createElement('div');
      rootEl.id = 'v23ObservablesRoot';
      rootEl.className = 'v23-obs-root';
      view.insertBefore(rootEl, view.firstChild);
    }
    // Keep fold title synced with language
    const ft = document.getElementById('v23InfraFoldTitle');
    if (ft) ft.textContent = bi('底层异构算力遥测与集群分叉日志', 'Infrastructure Telemetry & Cluster Fork Logs');
    const fh = document.getElementById('v23InfraFoldHint');
    if (fh) fh.textContent = bi('展开查看节点延迟 / 吞吐率 / 分叉作业', 'Show node latency, throughput & fork jobs');
    return rootEl;
  }

  function ensureTooltip() {
    if (!isBrowser) return null;
    let tip = document.getElementById('v23ObsTooltip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'v23ObsTooltip';
      tip.className = 'v23-obs-tooltip';
      tip.hidden = true;
      document.body.appendChild(tip);
    }
    return tip;
  }

  function hideTooltip() {
    const tip = document.getElementById('v23ObsTooltip');
    if (tip) tip.hidden = true;
    document.querySelectorAll('.v23-ch-line').forEach((ln) => ln.setAttribute('opacity', '0'));
  }

  function isPanelVisible() {
    if (!isBrowser) return false;
    const view = document.getElementById('view-experiments');
    return !!(view && view.classList.contains('active'));
  }

  function render() {
    if (!isBrowser) return;
    const rootEl = ensureRoot();
    if (!rootEl) return;

    if (!S.runs.length) {
      rootEl.innerHTML = `<div class="v23-obs-loading">${bi('正在加载实测与基准社会模拟观测轨迹…', 'Loading empirical and benchmark simulation traces…')}</div>`;
      if (!S.demoLoading) fetchDemoTraces();
      return;
    }

    const run = getSelectedRun();
    const summary = computeRunSummary(run.trace);
    const kpiInfo = summary.kpiInfo;
    const ab = computeAbComparison(run.trace, S.selectedAbKpiKey || pickDefaultAbKpi(run.trace, kpiInfo.all), run.counterfactualTrace);
    const useGini = S.distMode === 'gini'
      ? summary.hasPositiveCash
      : (S.distMode === 'emotion' ? false : (summary.hasPositiveCash && summary.giniShift >= 0.005));

    const runsRowsHtml = S.runs.map((r) => {
      const rs = computeRunSummary(r.trace);
      const isAct = r.id === run.id;
      const verifHtml = rs.factsCount > 0
        ? `<span class="v23-verif-pill ${rs.passedFacts === rs.factsCount ? 'is-ok' : 'is-warn'}">${I.check()} ${rs.passedFacts}/${rs.factsCount} ${bi('规律验证通过', 'laws passed')}</span>`
        : (rs.conservationOk
          ? `<span class="v23-verif-pill is-ok">${I.check()} ${bi('守恒校验通过', 'Conserved')}</span>`
          : `<span class="v23-verif-pill is-muted">${bi('轨迹已记录', 'Recorded')}</span>`);
      return `<tr class="v23-run-row ${isAct ? 'is-active' : ''}" data-v23-select-run="${esc(r.id)}">
        <td>
          <div class="v23-run-title">${isAct ? '<span class="v23-active-dot"></span>' : ''}${esc(bi(r.titleZh, r.titleEn))}</div>
          <div class="v23-run-meta">${provenancePill(r)}</div>
        </td>
        <td class="v23-run-scale">${rs.nAgents} ${bi('人', '')} · ${rs.ticksCount} ${bi('期', 't')}</td>
        <td class="v23-run-outcome">${esc(buildOutcomeSnippet(r, rs))}</td>
        <td>${verifHtml}</td>
        <td class="v23-run-actions" onclick="event.stopPropagation()">
          <button type="button" class="v20-btn sm ${isAct ? 'active' : ''}" data-v23-select-run="${esc(r.id)}">${I.eye()}<span>${isAct ? bi('正在观测 ↓', 'Observing ↓') : bi('观测指标', 'Observe')}</span></button>
          <button type="button" class="v20-btn sm" data-v23-replay="${esc(r.id)}">${I.play()}<span>${bi('在模拟世界回放', 'Replay')}</span></button>
          <button type="button" class="v20-btn sm icon" title="${bi('导出指标 CSV', 'Export CSV')}" data-v23-export-csv="${esc(r.id)}">${I.dl()}</button>
          <button type="button" class="v20-btn sm ghost" title="${bi('导出完整 JSON', 'Export JSON')}" data-v23-export-json="${esc(r.id)}">JSON</button>
        </td>
      </tr>`;
    }).join('');

    const showChart = (id) => S.activeChartFilter.has(id);
    const activeCount = S.activeChartFilter.size;
    const requestedChips = Array.isArray(run.outputCharts) && run.outputCharts.length
      ? `<span class="v23-req-note">${bi(`Step 5 请求 ${run.outputCharts.length} 项`, `${run.outputCharts.length} requested in Step 5`)}</span>`
      : '';

    const kpiPillsHtml = [
      ...kpiInfo.primary.map((d, i) => `<button type="button" class="v23-chip ${S.selectedKpiKey === d.key ? 'active' : ''}" data-v23-kpi="${esc(d.key)}"><i style="background:${SERIES_COLORS[i % SERIES_COLORS.length]}"></i>${esc(bi(d.label_zh, d.label_en))}</button>`),
      `<button type="button" class="v23-chip ${S.selectedKpiKey === '__normalized__' ? 'active' : ''}" data-v23-kpi="__normalized__">${bi('多指标归一化叠加', 'Normalized Overlay')}</button>`,
      ...kpiInfo.extras.map((d) => `<button type="button" class="v23-chip is-extra ${S.selectedKpiKey === d.key ? 'active' : ''}" data-v23-kpi="${esc(d.key)}">${esc(bi(d.label_zh, d.label_en))}</button>`),
    ].join('');

    const abPillsHtml = kpiInfo.primary.map((d) =>
      `<button type="button" class="v23-chip ${S.selectedAbKpiKey === d.key ? 'active' : ''}" data-v23-ab-kpi="${esc(d.key)}">${esc(bi(d.label_zh, d.label_en))}</button>`
    ).join('');

    const prov = run.trace.llm_provenance;
    const provBanner = run.source === 'gpu' && prov
      ? `<span class="v23-prov-banner">${esc(prov.gpu_name || 'GPU')} · ${esc(prov.model_id || 'LLM')} · ${prov.total_llm_calls || 0} ${bi('次真实推理', 'LLM calls')}</span>`
      : '';

    const cardsHtml = [];
    if (showChart('macro_kpi_lines')) {
      cardsHtml.push(`<article class="v23-chart-card" data-v23-chart-card="macro_kpi_lines">
        <div class="v23-chart-head">
          <div>
            <h3>${bi('宏观核心观测指标演化曲线', 'Core Observable Metric Trajectory')}</h3>
            <p>${bi('含外生冲击竖线标注 · 悬停查看逐期精确数值', 'Exogenous shock markers · hover ticks for exact readouts')}</p>
          </div>
          <span class="v23-chart-idx">01</span>
        </div>
        <div class="v23-chip-row">${kpiPillsHtml}</div>
        <div class="v23-chart-stage">${renderMacroKpiSvg(run, summary)}</div>
      </article>`);
    }
    if (showChart('ab_ate_did_diff')) {
      cardsHtml.push(`<article class="v23-chart-card" data-v23-chart-card="ab_ate_did_diff">
        <div class="v23-chart-head">
          <div>
            <h3>${bi('平行世界 A / B 干预净效应对照', 'Parallel World A vs B Net Effect')}</h3>
            <p>${bi(ab.isRealCf ? '同种子实测分支 A（基线）与 B（干预）对比' : '冲击前趋势反事实估计 A vs 实测轨迹 B（DiD）', ab.isRealCf ? 'Paired empirical World A vs World B' : 'Pre-shock counterfactual baseline A vs real World B')}</p>
          </div>
          <span class="v23-chart-idx">02</span>
        </div>
        <div class="v23-chip-row">${abPillsHtml}</div>
        <div class="v23-chart-stage">${renderAbSvg(run, summary, ab)}</div>
      </article>`);
    }
    if (showChart('s1_s2_cognitive_ratio')) {
      cardsHtml.push(`<article class="v23-chart-card" data-v23-chart-card="s1_s2_cognitive_ratio">
        <div class="v23-chart-head">
          <div>
            <h3>${bi('快慢思考（S1 / S2）认知激活演化', 'Dual-System (S1 vs S2) Activation')}</h3>
            <p>${bi('统计每期全员直觉响应与审慎慢思考占比，橙标为冲击期', 'Per-tick share of heuristic S1 vs deliberative S2 agents')}</p>
          </div>
          <span class="v23-chart-idx">03</span>
        </div>
        <div class="v23-chart-stage">${renderCogSvg(summary.cog)}</div>
      </article>`);
    }
    if (showChart('circle_comparison_bar')) {
      cardsHtml.push(`<article class="v23-chart-card" data-v23-chart-card="circle_comparison_bar">
        <div class="v23-chart-head">
          <div>
            <h3>${bi('跨圈层活跃度与微观行为分布', 'Zone Activity & Micro Action Distribution')}</h3>
            <p>${bi('按物理空间/社会圈层统计平均参与人数与高频行为', 'Mean active population by zone plus top actions')}</p>
          </div>
          <span class="v23-chart-idx">04</span>
        </div>
        <div class="v23-chart-stage">${renderZoneAndActionsHtml(run)}</div>
      </article>`);
    }
    if (showChart('distribution_gini')) {
      const canToggle = summary.hasPositiveCash && summary.emo.hasData;
      const modeSwitch = canToggle
        ? `<div class="v23-obs-seg">
            <button type="button" class="${useGini ? 'active' : ''}" data-v23-dist="gini">${bi('洛伦兹 / 基尼', 'Lorenz / Gini')}</button>
            <button type="button" class="${!useGini ? 'active' : ''}" data-v23-dist="emotion">${bi('情绪与压力', 'Emotion / Stress')}</button>
          </div>`
        : '';
      cardsHtml.push(`<article class="v23-chart-card" data-v23-chart-card="distribution_gini">
        <div class="v23-chart-head">
          <div>
            <h3>${useGini ? bi('财富 / 资源洛伦兹曲线与基尼系数', 'Lorenz Curve & Gini Inequality') : bi('群体情绪与认知压力演化分布', 'Collective Emotion & Stress Timeline')}</h3>
            <p>${useGini ? bi('对比初期 T0 与末期 T 财富分配偏离 45° 平等线的程度', 'Initial vs final wealth distribution against 45° equality') : bi('追踪每期群体平均认知压力、情绪强度与主导情绪占比', 'Per-tick mean stress, emotion intensity & top moods')}</p>
          </div>
          ${modeSwitch || '<span class="v23-chart-idx">05</span>'}
        </div>
        <div class="v23-chart-stage">${useGini ? renderLorenzSvg(summary) : renderEmotionSvg(summary.emo)}</div>
      </article>`);
    }
    if (showChart('event_timeline')) {
      cardsHtml.push(`<article class="v23-chart-card" data-v23-chart-card="event_timeline">
        <div class="v23-chart-head">
          <div>
            <h3>${bi('经典规律验证与因果事件时间线', 'Stylized Facts & Causal Timeline')}</h3>
            <p>${bi('实证规律自动校验（pre → post）、关键事件与自定义指标', 'Automated stylized-fact checks, events & custom requests')}</p>
          </div>
          <span class="v23-chart-idx">06</span>
        </div>
        <div class="v23-chart-stage">${renderLawsAndTimelineHtml(run)}</div>
      </article>`);
    }

    rootEl.innerHTML = `
      <header class="v23-obs-hero">
        <div>
          <div class="v23-obs-eyebrow">OBSERVABLES &amp; PARALLEL A/B STUDIO</div>
          <h2 class="v23-obs-title">${bi('社会科学观测指标与平行对照实验', 'Social-Science Observables & Parallel A/B')}</h2>
          <p class="v23-obs-sub">${bi('直接查看核心宏观演化、因果净效应（ATE / DiD）、快慢思考认知切换、洛伦兹/基尼分布与经典规律校验。', 'Inspect headline trajectories, causal A/B net effects (ATE/DiD), dual-system cognition, inequality curves & stylized facts.')}</p>
        </div>
        <div class="v23-obs-hero-btns">
          <button type="button" class="v20-btn" data-v23-replay="${esc(run.id)}">${I.play()}<span>${bi('在模拟世界回放', 'Replay in World')}</span></button>
          <button type="button" class="v20-btn" data-v23-export-csv="${esc(run.id)}">${I.dl()}<span>${bi('导出 CSV', 'Export CSV')}</span></button>
          <button type="button" class="v20-btn v20-btn-ink" onclick="if(window.switchTab)switchTab('studio')">${I.plus()}<span>${bi('新建实验', 'New Experiment')}</span></button>
        </div>
      </header>

      <section class="v23-runs-panel" aria-label="${bi('实验运行记录', 'Experiment Runs')}">
        <div class="v23-runs-head">
          <span>${bi(`全部实验记录 (${S.runs.length})`, `Experiment Runs (${S.runs.length})`)}</span>
          <span class="v23-runs-hint">${bi('点击任意行切换观测面板 · 新建实验将自动置顶', 'Click any run to inspect · custom runs prepend automatically')}</span>
        </div>
        <div class="v23-runs-scroll">
          <table class="v23-runs-table">
            <thead>
              <tr>
                <th>${bi('实验名称与来源', 'Run & Provenance')}</th>
                <th style="width:116px">${bi('规模 / 周期', 'Scale')}</th>
                <th>${bi('核心观测摘要', 'Key Observed Outcome')}</th>
                <th style="width:152px">${bi('实证校验', 'Verification')}</th>
                <th style="width:278px;text-align:right">${bi('操作', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>${runsRowsHtml}</tbody>
          </table>
        </div>
      </section>

      <section class="v23-active-banner" id="v23ActiveBanner">
        <div class="v23-active-left">
          <span class="v23-active-lbl">${bi('当前观测', 'Inspecting')}</span>
          <strong>${esc(bi(run.titleZh, run.titleEn))}</strong>
          ${provBanner}
        </div>
        <div class="v23-active-right">
          <button type="button" class="v20-btn sm" data-v23-export-json="${esc(run.id)}">${I.dl()}<span>${bi('导出 JSON', 'JSON')}</span></button>
        </div>
      </section>

      ${renderKpiStrip(run, summary)}

      <div class="v23-obs-toolbar">
        <div class="v23-filter-group">
          <span class="v23-filter-label">${bi(`已观测 ${activeCount} 类核心图 · 可自由勾选切换`, `${activeCount} core charts active · toggle freely`)}</span>
          ${requestedChips}
          <div class="v23-filter-chips">
            ${CHART_META.map((c) => {
              const on = S.activeChartFilter.has(c.id);
              return `<button type="button" class="v23-filter-chip ${on ? 'is-on' : ''}" data-v23-toggle-chart="${c.id}">${on ? '✓ ' : ''}${bi(c.zh, c.en)}</button>`;
            }).join('')}
          </div>
        </div>
        <label class="v20-switch-row v23-ab-switch">
          <span class="v20-switch-copy">
            <span class="v20-switch-label">${bi('平行世界 A/B 干预对照', 'Parallel World A/B Overlay')}</span>
          </span>
          <span class="v20-switch">
            <input type="checkbox" id="v23AbToggle" ${S.abOverlayEnabled ? 'checked' : ''}/>
            <span class="v20-switch-track"><span class="v20-switch-thumb"></span></span>
          </span>
        </label>
      </div>

      <section class="v23-charts-grid">
        ${cardsHtml.join('') || `<div class="v23-obs-empty-chart">${bi('请在上方至少勾选 1 类观测图表。', 'Select at least one chart above.')}</div>`}
      </section>

      ${renderStepTableHtml(run, summary)}
    `;

    bindEvents(rootEl, run, summary, ab);
  }

  function bindEvents(rootEl, run, summary, ab) {
    rootEl.querySelectorAll('[data-v23-select-run]').forEach((el) => {
      el.addEventListener('click', () => selectRun(el.dataset.v23SelectRun, { focusObservables: true }));
    });
    const handleKpiCardActivate = (el) => {
      const kind = el.dataset.v23KpiCard;
      if (kind === 'macro') {
        const key = el.dataset.v23KpiKey;
        if (key) {
          S.selectedKpiKey = key;
          S.selectedAbKpiKey = key;
          S.focusedKpiCard = `macro:${key}`;
        }
        S.activeChartFilter.add('macro_kpi_lines');
        render();
        requestAnimationFrame(() => focusElementWithPulse('[data-v23-chart-card="macro_kpi_lines"]'));
      } else if (kind === 's2') {
        S.focusedKpiCard = 's2';
        S.activeChartFilter.add('s1_s2_cognitive_ratio');
        render();
        requestAnimationFrame(() => focusElementWithPulse('[data-v23-chart-card="s1_s2_cognitive_ratio"]'));
      } else if (kind === 'gini' || kind === 'emotion') {
        S.distMode = kind;
        S.focusedKpiCard = kind;
        S.activeChartFilter.add('distribution_gini');
        render();
        requestAnimationFrame(() => focusElementWithPulse('[data-v23-chart-card="distribution_gini"]'));
      }
    };
    rootEl.querySelectorAll('[data-v23-kpi-card]').forEach((el) => {
      el.addEventListener('click', () => handleKpiCardActivate(el));
      el.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          handleKpiCardActivate(el);
        }
      });
    });
    rootEl.querySelectorAll('[data-v23-replay]').forEach((el) => {
      el.addEventListener('click', () => replayInWorld(el.dataset.v23Replay));
    });
    rootEl.querySelectorAll('[data-v23-export-csv]').forEach((el) => {
      el.addEventListener('click', () => exportCsv(el.dataset.v23ExportCsv));
    });
    rootEl.querySelectorAll('[data-v23-export-json]').forEach((el) => {
      el.addEventListener('click', () => exportJson(el.dataset.v23ExportJson));
    });
    rootEl.querySelectorAll('[data-v23-kpi]').forEach((el) => {
      el.addEventListener('click', () => {
        S.selectedKpiKey = el.dataset.v23Kpi;
        S.focusedKpiCard = el.dataset.v23Kpi === '__normalized__' ? null : `macro:${el.dataset.v23Kpi}`;
        render();
      });
    });
    rootEl.querySelectorAll('[data-v23-ab-kpi]').forEach((el) => {
      el.addEventListener('click', () => {
        S.selectedAbKpiKey = el.dataset.v23AbKpi;
        render();
      });
    });
    rootEl.querySelectorAll('[data-v23-toggle-chart]').forEach((el) => {
      el.addEventListener('click', () => {
        const cid = el.dataset.v23ToggleChart;
        if (S.activeChartFilter.has(cid)) {
          if (S.activeChartFilter.size > 1) S.activeChartFilter.delete(cid);
        } else {
          S.activeChartFilter.add(cid);
        }
        render();
      });
    });
    rootEl.querySelectorAll('[data-v23-zwin]').forEach((el) => {
      el.addEventListener('click', () => {
        S.zoneWindow = el.dataset.v23Zwin;
        render();
      });
    });
    rootEl.querySelectorAll('[data-v23-dist]').forEach((el) => {
      el.addEventListener('click', () => {
        S.distMode = el.dataset.v23Dist;
        render();
      });
    });
    const abChk = rootEl.querySelector('#v23AbToggle');
    if (abChk) {
      abChk.addEventListener('change', () => {
        S.abOverlayEnabled = abChk.checked;
        render();
      });
    }
    const tblFold = rootEl.querySelector('#v23ObsTableFold');
    if (tblFold) {
      tblFold.addEventListener('toggle', () => { S.tableOpen = tblFold.open; });
    }

    // Interactive SVG Hover Tooltips & Crosshairs
    const tip = ensureTooltip();
    const ticks = run.trace.ticks || [];
    const showTip = (ev, chartType, idx, svgEl) => {
      if (!tip || !ticks[idx]) return;
      const tk = ticks[idx];
      const shockHtml = tk.shock
        ? `<div class="v23-tip-shock">⚡ ${esc(bi(tk.shock.title_zh || tk.shock.kind || '', tk.shock.title_en || tk.shock.kind || ''))}</div>`
        : '';
      let body = '';
      if (chartType === 'macro') {
        body = summary.kpiInfo.all.map((d) => {
          const val = tk.kpis ? tk.kpis[d.key] : null;
          return `<div class="v23-tip-row"><span>${esc(bi(d.label_zh, d.label_en))}</span><strong>${esc(fmtVal(val, d, false))}</strong></div>`;
        }).join('');
      } else if (chartType === 'ab') {
        const kd = summary.kpiInfo.all.find((d) => d.key === S.selectedAbKpiKey) || {};
        const aVal = ab.seriesA[idx];
        const bVal = ab.seriesB[idx];
        const diff = (aVal !== null && bVal !== null) ? (bVal - aVal) : null;
        body = `${S.abOverlayEnabled ? `<div class="v23-tip-row"><span>${bi('World A 基线', 'World A Base')}</span><strong>${esc(fmtVal(aVal, kd, false))}</strong></div>` : ''}
          <div class="v23-tip-row"><span>${bi('World B 实验', 'World B Exp')}</span><strong>${esc(fmtVal(bVal, kd, false))}</strong></div>
          ${diff !== null && S.abOverlayEnabled ? `<div class="v23-tip-row"><span>${bi('净差异 B − A', 'Gap B − A')}</span><strong>${diff >= 0 ? '+' : ''}${esc(fmtNumShort(diff))}</strong></div>` : ''}`;
      } else if (chartType === 'cog') {
        const cr = summary.cog.rows[idx];
        if (cr) {
          body = `<div class="v23-tip-row"><span>System 2</span><strong>${cr.s2} ${bi('人', '')} (${cr.s2Pct.toFixed(1)}%)</strong></div>
            <div class="v23-tip-row"><span>System 1</span><strong>${cr.s1} ${bi('人', '')} (${cr.s1Pct.toFixed(1)}%)</strong></div>`;
        }
      } else if (chartType === 'emo') {
        const er = summary.emo.rows[idx];
        if (er) {
          body = `<div class="v23-tip-row"><span>${bi('平均压力', 'Mean Stress')}</span><strong>${er.meanStress !== null ? er.meanStress.toFixed(3) : '—'}</strong></div>
            <div class="v23-tip-row"><span>${bi('情绪强度', 'Intensity')}</span><strong>${er.meanIntensity !== null ? er.meanIntensity.toFixed(3) : '—'}</strong></div>`;
        }
      }
      tip.innerHTML = `<div class="v23-tip-head">Tick ${tk.tick ?? idx}</div>${shockHtml}${body}`;
      tip.hidden = false;

      // Crosshair snap
      const ch = svgEl && svgEl.querySelector('.v23-ch-line');
      if (ch && svgEl) {
        const hitRect = ev.currentTarget;
        const cx = Number(hitRect.getAttribute('x')) + Number(hitRect.getAttribute('width')) / 2;
        ch.setAttribute('x1', cx.toFixed(1));
        ch.setAttribute('x2', cx.toFixed(1));
        ch.setAttribute('opacity', '0.55');
      }

      // Position safely inside viewport
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const tw = 240;
      const th = tip.offsetHeight || 120;
      let left = ev.clientX + 14;
      if (left + tw > vw - 12) left = ev.clientX - tw - 14;
      let top = ev.clientY - th / 2;
      if (top < 12) top = 12;
      if (top + th > vh - 12) top = vh - th - 12;
      tip.style.left = `${Math.max(10, left)}px`;
      tip.style.top = `${top}px`;
    };

    rootEl.querySelectorAll('.v23-hit').forEach((rect) => {
      const svgEl = rect.closest('svg');
      const chartType = rect.dataset.v23Chart;
      const idx = Number(rect.dataset.idx);
      rect.addEventListener('pointermove', (ev) => showTip(ev, chartType, idx, svgEl));
      rect.addEventListener('pointerenter', (ev) => showTip(ev, chartType, idx, svgEl));
      rect.addEventListener('pointerleave', () => hideTooltip());
    });
    rootEl.querySelectorAll('.v23-obs-svg').forEach((svg) => {
      svg.addEventListener('pointerleave', () => hideTooltip());
    });
  }

  /* ==================== DATA LOADING & LIFECYCLE ==================== */
  async function fetchDemoTraces() {
    if (!isBrowser || S.demoLoaded || S.demoLoading) return;
    S.demoLoading = true;
    try {
      const res = await fetch('/data/demo_traces.json');
      if (res.ok) {
        const dt = await res.json();
        const traces = dt && dt.traces ? dt.traces : {};
        Object.keys(traces).forEach((presetId) => {
          registerRun(traces[presetId], { presetId, source: classifySource(traces[presetId]) });
        });
        S.demoLoaded = true;
      }
    } catch (_) {
      // Quiet retry allowed on next visit
    } finally {
      S.demoLoading = false;
      if (isPanelVisible()) render();
    }
  }

  function wrapGlobalHooks() {
    if (!isBrowser) return;
    if (typeof window.switchResultsSubTab === 'function' && !window.switchResultsSubTab._v23Wrapped) {
      const orig = window.switchResultsSubTab;
      const w = function (subTab) {
        const r = orig.apply(this, arguments);
        if (subTab === 'experiments') {
          if (!S.demoLoaded && !S.demoLoading) fetchDemoTraces();
          requestAnimationFrame(() => render());
        } else {
          hideTooltip();
        }
        return r;
      };
      w._v23Wrapped = true;
      window.switchResultsSubTab = w;
    }
    if (typeof window.switchTab === 'function' && !window.switchTab._v23Wrapped) {
      const orig = window.switchTab;
      const w = function (tab) {
        const r = orig.apply(this, arguments);
        if (tab === 'experiments' || (tab === 'results' && window.STATE && window.STATE.activeResultsSubTab === 'experiments')) {
          if (!S.demoLoaded && !S.demoLoading) fetchDemoTraces();
          requestAnimationFrame(() => render());
        } else {
          hideTooltip();
        }
        return r;
      };
      w._v23Wrapped = true;
      window.switchTab = w;
    }
    if (typeof window.setLang === 'function' && !window.setLang._v23Wrapped) {
      const orig = window.setLang;
      const w = function () {
        const r = orig.apply(this, arguments);
        render();
        return r;
      };
      w._v23Wrapped = true;
      window.setLang = w;
    }
    if (!S.langObserver && typeof MutationObserver !== 'undefined') {
      S.langObserver = new MutationObserver(() => {
        if (isPanelVisible()) render();
      });
      S.langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
  }

  function init() {
    if (!isBrowser) return;
    if (!S.initialized) {
      S.initialized = true;
      wrapLegacyInfraFold();
      wrapGlobalHooks();
      // Always eagerly prepare demo traces so Experiments tab opens with zero empty state
      fetchDemoTraces();
    }
    render();
  }

  const API = {
    init,
    render,
    registerRun,
    selectRun,
    exportCsv,
    exportJson,
    getRuns,
    _calc: {
      computeGini,
      computeCognitiveSeries,
      computeEmotionSeries,
      computeAbComparison,
      computeZoneAndActions,
      computeRunSummary,
      extractKpiSeries,
      buildRunCsv,
      niceScale,
    },
  };

  if (isBrowser) {
    window.V23_OBSERVABLES = API;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
})(typeof window !== 'undefined' ? window : globalThis);
