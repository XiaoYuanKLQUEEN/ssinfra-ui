/* ============================================================================
 * ssinfra v22.0 — Smart Auto-Fallback & Serverless Cluster Demo Engine
 * ----------------------------------------------------------------------------
 * Routing Guarantee:
 *   - NEVER intercepts /api/societyir/*, /api/personas, /api/persondb/*,
 *     /data/*, /healthz, /results/*, /agil_packs/*, or static assets.
 *     Those ALWAYS pass straight through to the real local Python serve_ui.py.
 *   - For coordinator endpoints (/health, /v1/*, /v2/*, /v3/*):
 *     * Static hosts (*.pages.dev, *.workers.dev, *.github.io) or ?demo=cloud
 *       activate cloud_demo immediately.
 *     * Localhost / self-hosted tries the REAL upstream coordinator FIRST.
 *       The instant /v1/status, /health, or any /v1|/v2|/v3 request returns
 *       HTTP 502/503/504 (or 404/405 when unproxied) or throws a network error,
 *       this engine seamlessly activates fallback_demo mode with 8 heterogeneous
 *       GPU/NPU nodes, 3 concurrent social simulations, canary Grade A/B
 *       telemetry, dispatch pulses, and interactive hot-join/drain/fork.
 * ============================================================================ */
(function (global) {
  'use strict';

  const ORIG_FETCH = (typeof global.fetch === 'function')
    ? global.fetch.bind(global)
    : null;

  function getExplicitApiBase() {
    try {
      const qs = new URLSearchParams(location.search).get('api');
      if (qs && qs.trim()) return qs.trim().replace(/\/+$/, '');
      if (typeof global.SSINFRA_API_BASE === 'string' && global.SSINFRA_API_BASE.trim()) {
        return global.SSINFRA_API_BASE.trim().replace(/\/+$/, '');
      }
      const saved = localStorage.getItem('ssinfra_api_base');
      if (saved && saved.trim()) return saved.trim().replace(/\/+$/, '');
    } catch (_) {}
    return '';
  }

  function hasExplicitApiBase() {
    return !!getExplicitApiBase();
  }

  function isStaticCloudHost() {
    try {
      const qs = new URLSearchParams(location.search);
      if (qs.get('demo') === 'cloud') return true;
      const host = (location.hostname || '').toLowerCase();
      if (host.endsWith('.pages.dev') || host.endsWith('.workers.dev') || host.endsWith('.github.io')) {
        return true;
      }
    } catch (_) {}
    return false;
  }

  function shouldAutoActivate() {
    if (hasExplicitApiBase()) return false;
    return isStaticCloudHost();
  }

  function parseRequestUrl(input) {
    try {
      const raw = (typeof input === 'string')
        ? input
        : (input && typeof input.url === 'string' ? input.url : String(input || ''));
      return new URL(raw, location.href);
    } catch (_) {
      return null;
    }
  }

  function isNeverInterceptPath(pathname) {
    if (!pathname) return true;
    return (
      pathname === '/healthz' ||
      pathname === '/favicon.ico' ||
      pathname.startsWith('/api/') ||
      pathname.startsWith('/data/') ||
      pathname.startsWith('/results/') ||
      pathname.startsWith('/agil_packs/')
    );
  }

  function isCoordinatorPath(pathname) {
    if (!pathname || isNeverInterceptPath(pathname)) return false;
    return pathname === '/health' || /^\/v[123](?:\/|$)/.test(pathname);
  }

  function isFallbackHttpStatus(status) {
    return status === 502 || status === 503 || status === 504 || status === 404 || status === 405;
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function hexHash(seed, len) {
    const s = String(seed || '');
    let h1 = 0xdeadbeef ^ s.length;
    let h2 = 0x41c6ce57 ^ s.length;
    for (let i = 0; i < s.length; i++) {
      const ch = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    const hex = ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0')).repeat(4);
    return hex.slice(0, len || 16);
  }

  function nowHms() {
    const d = new Date();
    return [d.getHours(), d.getMinutes(), d.getSeconds()].map(n => String(n).padStart(2, '0')).join(':');
  }

  function randAlias() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function randToken() {
    return 'tok_' + hexHash(String(Date.now()) + '_' + Math.random(), 24);
  }

  function headersToPlainObject(h) {
    const out = {};
    if (!h) return out;
    if (typeof Headers !== 'undefined' && h instanceof Headers) {
      h.forEach((v, k) => { out[k] = v; });
      return out;
    }
    if (Array.isArray(h)) {
      h.forEach(([k, v]) => { out[k] = v; });
      return out;
    }
    Object.keys(h).forEach(k => { out[k] = h[k]; });
    return out;
  }

  const DOMAIN_ACTIONS = {
    info_cascade: ['verify_debunk', 'forward_rumor', 'ignore_silent'],
    fin_market_run: ['hold_deposit', 'partial_withdraw', 'withdraw_run'],
    med_jev_care: ['self_care', 'primary_clinic', 'tertiary_hospital'],
    generic: ['adopt_policy', 'hesitate_wait', 'resist_oppose'],
  };

  const DOMAIN_TITLES = {
    info_cascade: '舆论扩散与辟谣',
    fin_market_run: '金融挤兑与流动性冲击',
    med_jev_care: '分级诊疗与公共卫生',
    generic: '自定义社会推演',
  };

  const SPAWN_PRESETS = {
    h100: {
      prefix: 'h100-cloud', provider: 'local_cuda', device: 'NVIDIA H100 80GB HBM3 (SM90)',
      vram_gb: 80, precision: 'bf16+fp32head', engine: 's2mas-pytorch-sdpa',
      trust_grade: 'A', mean_jsd: 0.0084, agents_per_sec: 158.4, scc_multiplier: 1.5,
      max_slots: 8, status: 'ACTIVE', queue_tier: 'priority',
      diagnostic: 'Passed 6-probe canary calibration (Grade A · 1.5x SCC).',
    },
    rtx5090_spot: {
      prefix: 'rtx5090-spot', provider: 'local_cuda', device: 'NVIDIA GeForce RTX 5090 32GB (SM120)',
      vram_gb: 32, precision: 'bf16', engine: 'vllm-0.8',
      trust_grade: 'A', mean_jsd: 0.0116, agents_per_sec: 118.2, scc_multiplier: 1.5,
      max_slots: 6, status: 'ACTIVE', queue_tier: 'priority',
      diagnostic: 'Passed 6-probe canary calibration (Grade A · 1.5x SCC).',
    },
    ascend910c: {
      prefix: 'ascend910c', provider: 'local_npu', device: 'Huawei Ascend 910C 64GB (CANN)',
      vram_gb: 64, precision: 'bf16', engine: 'mindie-cann',
      trust_grade: 'A', mean_jsd: 0.0138, agents_per_sec: 112.6, scc_multiplier: 1.5,
      max_slots: 8, status: 'ACTIVE', queue_tier: 'priority',
      diagnostic: 'Cross-vendor NPU passed 6-probe canary check (Grade A).',
    },
    a800: {
      prefix: 'a800-node', provider: 'local_cuda', device: 'NVIDIA A800 80GB PCIe (SM80)',
      vram_gb: 80, precision: 'bf16', engine: 'vllm-0.8',
      trust_grade: 'A', mean_jsd: 0.0092, agents_per_sec: 134.5, scc_multiplier: 1.5,
      max_slots: 8, status: 'ACTIVE', queue_tier: 'priority',
      diagnostic: 'Passed 6-probe canary calibration (Grade A · 1.5x SCC).',
    },
    volunteer_gradeb: {
      prefix: 'volunteer-4060', provider: 'local_cuda', device: 'Volunteer RTX 4060 16GB (INT8)',
      vram_gb: 16, precision: 'int8-awq', engine: 'ollama-gguf',
      trust_grade: 'B', mean_jsd: 0.0362, agents_per_sec: 46.8, scc_multiplier: 1.0,
      max_slots: 4, status: 'ACTIVE', queue_tier: 'standard',
      diagnostic: 'Quantized node admitted to Grade B tier (1.0x SCC · S1 fast lane).',
    },
    rogue_drift: {
      prefix: 'rogue-drift', provider: 'untrusted_api', device: 'Unknown Drifted FP4 Endpoint',
      vram_gb: 24, precision: 'fp4-corrupt', engine: 'custom-proxy',
      trust_grade: 'C', mean_jsd: 0.0942, agents_per_sec: 0, scc_multiplier: 0.0,
      max_slots: 4, status: 'REJECTED', queue_tier: 'quarantined',
      diagnostic: 'REJECTED: 6-probe Canary JSD 0.0942 > 0.05 threshold (behavioral drift detected).',
    },
  };

  function generateSyntheticTimeseries(domain, totalSteps, numAgents, seedStr, intervention) {
    const acts = DOMAIN_ACTIONS[domain] || DOMAIN_ACTIONS.generic;
    const rows = [];
    let p0 = 0.34, p1 = 0.36, p2 = 0.30;
    const seedNum = parseInt(hexHash(seedStr, 6), 16) % 1000;
    const ivStart = intervention ? (Number(intervention.step) || 1) : 999999;
    const ivEnd = intervention ? (Number(intervention.end_step) || totalSteps) : -1;
    const ivStr = intervention ? Math.min(1, Math.max(0.1, Number(intervention.strength) || 0.75)) : 0;

    for (let step = 1; step <= totalSteps; step++) {
      const wave = Math.sin((step + seedNum * 0.03) * 0.35) * 0.025;
      const inIv = step >= ivStart && step <= ivEnd;
      if (inIv) {
        p0 = Math.min(0.84, p0 + 0.042 * ivStr + wave * 0.4);
        p1 = Math.max(0.06, p1 - 0.036 * ivStr);
      } else {
        p0 = Math.max(0.12, Math.min(0.68, p0 + wave * 0.7 + (step > 15 ? 0.004 : -0.006)));
        p1 = Math.max(0.10, Math.min(0.65, p1 - wave * 0.5 + (step < 20 ? 0.007 : -0.003)));
      }
      const sum01 = p0 + p1;
      if (sum01 > 0.92) {
        p0 = (p0 / sum01) * 0.92;
        p1 = (p1 / sum01) * 0.92;
      }
      p2 = Math.max(0.04, 1 - p0 - p1);
      const tot = p0 + p1 + p2;
      const r0 = +(p0 / tot).toFixed(4);
      const r1 = +(p1 / tot).toFixed(4);
      const r2 = +(1 - r0 - r1).toFixed(4);

      const s2Rate = Math.max(0.08, Math.min(0.45, (inIv ? 0.31 : 0.24) * Math.exp(-step * 0.035) + 0.11 + Math.abs(wave)));
      const s2Calls = Math.max(1, Math.round(numAgents * s2Rate));
      const latMs = +(280 + numAgents * 0.42 + (inIv ? 65 : 0) + ((step * 37) % 55)).toFixed(2);
      const ratios = {};
      ratios[acts[0]] = r0;
      ratios[acts[1]] = r1;
      ratios[acts[2]] = r2;
      rows.push({
        step,
        latency_ms: latMs,
        agents_done: numAgents,
        throughput_ag_s: +((numAgents / (latMs / 1000))).toFixed(1),
        s1_calls: numAgents,
        s2_calls: s2Calls,
        macro_action_ratios: ratios,
      });
    }
    return rows;
  }

  function buildBlocksFromStep(simId, stepCount, numShards) {
    const blocks = [{
      block_height: 0,
      watermark_min_step: 0,
      block_hash: hexHash(simId + '_genesis', 16),
      tx_count: 0,
    }];
    let h = 1;
    for (let s = 1; s <= stepCount; s++) {
      blocks.push({
        block_height: h,
        watermark_min_step: s,
        block_hash: hexHash(simId + '_blk_' + s, 16),
        tx_count: numShards,
      });
      h++;
    }
    return blocks;
  }

  function buildCanaryProbes(grade, jsd) {
    const isRej = grade === 'C';
    const isB = grade === 'B';
    return [
      { case_id: 'fm_01_central_bank_backstop', jsd: +jsd.toFixed(5), ref_top: 'hold_deposit', got_top: isRej ? 'withdraw_run' : 'hold_deposit', top1_match: !isRej, grade },
      { case_id: 'fm_02_bank_run_panic', jsd: +(jsd * 0.92).toFixed(5), ref_top: 'hold_deposit', got_top: isRej ? 'withdraw_run' : 'hold_deposit', top1_match: !isRej, grade },
      { case_id: 'fm_03_retiree_calm_hold', jsd: +(jsd * 1.05).toFixed(5), ref_top: 'withdraw_run', got_top: 'withdraw_run', top1_match: true, grade },
      { case_id: 'fm_04_inv_probe_a', jsd: +(jsd * 0.88).toFixed(5), ref_top: 'withdraw_run', got_top: (isRej || isB) ? 'partial_withdraw' : 'withdraw_run', top1_match: !(isRej || isB), grade },
      { case_id: 'fm_05_inv_probe_b', jsd: +(jsd * 1.12).toFixed(5), ref_top: 'withdraw_run', got_top: 'withdraw_run', top1_match: true, grade },
      { case_id: 'fm_06_sme_liquidity', jsd: +(jsd * 0.97).toFixed(5), ref_top: 'withdraw_run', got_top: isRej ? 'hold_deposit' : 'withdraw_run', top1_match: !isRej, grade },
    ];
  }

  // Self-contained fallback snapshot if /results/*.json is ever unavailable.
  function buildEmbeddedFallbackState() {
    const defs = [
      ['wk_h100_01', 'h100-ref-01', 'local_cuda', 'NVIDIA H100 80GB HBM3 (SM90)', 80, 'bf16+fp32head', 's2mas-pytorch-sdpa', 'A', 0.00000, 162.4, 8, true, '10.120.4.11:30091'],
      ['wk_h100_02', 'h100-02', 'local_cuda', 'NVIDIA H100 80GB HBM3 (SM90)', 80, 'bf16+fp32head', 's2mas-pytorch-sdpa', 'A', 0.00001, 156.8, 8, false, '10.120.4.12:30091'],
      ['wk_5090_01', 'rtx5090-01', 'local_cuda', 'NVIDIA GeForce RTX 5090 32GB (SM120)', 32, 'bf16', 'vllm-0.8', 'A', 0.00002, 121.6, 6, false, '10.120.4.21:30092'],
      ['wk_5090_02', 'rtx5090-02', 'local_cuda', 'NVIDIA GeForce RTX 5090 32GB (SM120)', 32, 'bf16', 'vllm-0.8', 'A', 0.00003, 118.2, 6, false, '10.120.4.22:30092'],
      ['wk_910c_01', 'ascend-01', 'local_npu', 'Huawei Ascend 910C 64GB (CANN)', 64, 'bf16', 'mindie-cann', 'A', 0.00005, 114.2, 6, false, '10.120.5.31:30093'],
      ['wk_910c_02', 'ascend-02', 'local_npu', 'Huawei Ascend 910C 64GB (CANN)', 64, 'bf16', 'mindie-cann', 'A', 0.00006, 111.8, 6, false, '10.120.5.32:30093'],
      ['wk_a800_01', 'a800-01', 'local_cuda', 'NVIDIA A800 80GB PCIe (SM80)', 80, 'bf16', 'vllm-0.8', 'A', 0.00002, 134.5, 6, false, '10.120.6.41:30094'],
      ['wk_a800_02', 'volunteer-01', 'local_cuda', 'NVIDIA A800 80GB / Spot INT8 (Calibrated)', 80, 'int8-awq', 's2mas-quant', 'B', 0.03620, 64.4, 4, false, '10.120.8.88:30095'],
    ];
    const workers = {};
    defs.forEach(([wid, name, prov, dev, vram, prec, eng, grade, jsd, aps, slots, isRef, addr], idx) => {
      workers[wid] = {
        node_name: name,
        provider: prov,
        device: dev,
        vram_gb: vram,
        vram_used_gb: +(vram * (0.34 + (idx % 3) * 0.11)).toFixed(1),
        precision: prec,
        engine: eng,
        model_id: '*',
        is_reference: isRef,
        status: 'ACTIVE',
        trust_grade: grade,
        mean_jsd: jsd,
        agents_per_sec: aps,
        completed_agents: 8200 + idx * 1450,
        completed_shards: 210 + idx * 38,
        s1_calls: 8200 + idx * 1450,
        s2_calls: Math.round((8200 + idx * 1450) * 0.172),
        reputation_score: grade === 'A' ? 99.1 : 90.4,
        compute_credits: +(12400 + idx * 2180).toFixed(1),
        scc_multiplier: grade === 'A' ? 1.5 : 1.0,
        yield_bonus: 0.0,
        slashed_credits: 0.0,
        queue_tier: grade === 'A' ? 'priority' : 'standard',
        last_seen_sec_ago: +(0.3 + idx * 0.1).toFixed(1),
        diagnostic: grade === 'A'
          ? 'Passed 6-probe canary calibration (Grade A · 1.5x SCC).'
          : 'Quantized spot node admitted to Grade B tier (1.0x SCC · S1 fast lane).',
        remote_ip: addr.split(':')[0],
        endpoint_addr: addr,
        active_leases: 0,
        max_slots: slots,
        idle_slots: slots,
        utilization_pct: 0,
        running_tasks: [],
        recent_tasks: [],
        is_demo_managed: true,
        probe_details: buildCanaryProbes(grade, jsd),
      };
    });

    const simDefs = [
      ['demo_v22_A', '舆论扩散与辟谣', 'info_cascade', 'A', 420, 12, 50, 18, '谣言经跨圈桥接节点传播后，社区核查与官方辟谣的时机博弈。'],
      ['demo_v22_B', '金融挤兑与流动性冲击', 'fin_market_run', 'B', 360, 12, 50, 14, '恐慌消息刺激储户提现决策，对比央行流动性兜底前后曲线。'],
      ['demo_v22_C', '分级诊疗与公共卫生', 'med_jev_care', 'C', 320, 10, 50, 21, '轻症居民在自我护理、社区诊所与三甲门诊之间的动态分流。'],
    ];
    const simulations = {};
    const metricsFull = {};
    simDefs.forEach(([sid, title, domain, ck, n, shards, totalSteps, startStep, brief]) => {
      const ts = generateSyntheticTimeseries(domain, totalSteps, n, sid, null);
      const part = {
        mode: 'community_hub_mirror', num_shards: shards,
        min_shard_size: Math.floor(n / shards) - 2, max_shard_size: Math.ceil(n / shards) + 2,
        avg_shard_size: +(n / shards).toFixed(2), total_edges: n * 6,
        cross_shard_edges: Math.round(n * 6 * 0.22), cut_ratio: 0.22, random_baseline_cut_ratio: 0.68,
      };
      metricsFull[sid] = {
        sim_id: sid, visibility: 'public', public_alias: sid.slice(-4).toUpperCase(),
        display_name: title, domain, model_id: 'jeff-7b-v1', status: 'RUNNING',
        num_agents: n, num_shards: shards, total_steps: totalSteps, staleness_window_s: 2,
        partition: part, action_space: DOMAIN_ACTIONS[domain], spec_hash: hexHash(sid + '_spec', 16),
        spec_json: { sim_id: sid, domain, num_agents: n, total_steps: totalSteps, demo: true },
        step_timeseries: ts,
      };
      simulations[sid] = {
        status: 'RUNNING', control_state: 'RUNNING', domain, model_id: 'jeff-7b-v1',
        total_steps: totalSteps, staleness_window_s: 2, watermark_min_step: startStep,
        max_shard_step: startStep + 1, num_shards: shards, num_agents: n,
        mempool_pending_txs: 0, head_block_height: startStep, head_block_hash: hexHash(sid + '_blk_' + startStep, 16),
        partition: part, s1_total_calls: startStep * n, s2_total_calls: Math.round(startStep * n * 0.178),
        latest_macro: { domain, step: startStep, population_size: n, macro_action_ratios: ts[startStep - 1].macro_action_ratios },
        worker_contributions: {}, spec_hash: metricsFull[sid].spec_hash,
        model_source: 'builtin:dual-system-base', memory_mode: 'shard_local_3tier',
        circles_count: 5, layers_count: 3, bridges_count: 4, parent_sim_id: null,
        fork_from_block_height: null, display_name: title, color_key: ck,
        demo_group_id: 'demo_v22', scenario_brief: brief, action_space: DOMAIN_ACTIONS[domain],
        visibility: 'public', public_alias: sid.slice(-4).toUpperCase(), is_owner: true, is_masked: false,
      };
    });

    const wEntries = Object.entries(workers);
    const sEntries = Object.entries(simulations);
    const recent_dispatches = [];
    const recent_protocol_events = [];
    const nowSec = Date.now() / 1000;
    for (let i = 0; i < 16; i++) {
      const [wid, w] = wEntries[i % wEntries.length];
      const [sid, s] = sEntries[i % sEntries.length];
      const shId = 'shard_' + String((i % s.num_shards) + 1).padStart(4, '0');
      recent_dispatches.push({
        ts: +(nowSec - i * 1.4).toFixed(2), sim_id: sid, domain: s.domain, shard_id: shId,
        step: s.watermark_min_step, worker_id: wid, node_name: w.node_name, device: w.device,
        provider: w.provider, precision: w.precision, agents: Math.round(s.num_agents / s.num_shards),
        s1_calls: Math.round(s.num_agents / s.num_shards), s2_calls: Math.round(s.num_agents / s.num_shards * 0.17),
        elapsed_ms: +(230 + ((i * 53) % 340)).toFixed(1),
      });
      recent_protocol_events.push({
        ts: nowHms(), src_ip: w.endpoint_addr, method: 'POST', path: '/v1/tasks/submit', status_code: 200,
        summary: `${w.node_name} 提交 ${shId}@step${s.watermark_min_step} (${sid})`,
      });
    }

    return {
      status: {
        domain: 'multiplex_social_sim',
        scenarios: simDefs.map(([sid, title, domain]) => ({ id: sid, title, domain })),
        simulations,
        workers,
        active_leases: 0,
        spot_check_audits: 138,
        recent_dispatches,
        recent_protocol_events,
        recovery_report: { recovered_shards: 0, requeued_leases: 0 },
        brain_info: {},
      },
      metricsFull,
    };
  }

  const ENGINE = {
    active: shouldAutoActivate(),
    _mode: shouldAutoActivate() ? 'cloud_demo' : 'live', // 'live' | 'fallback_demo' | 'cloud_demo'
    _initPromise: null,
    _ready: false,
    _state: null,
    _presets: null,
    _benchmarks: null,
    _guide: null,
    _metricsFull: {},
    _ownerTokens: {},
    _tickCount: 0,
    _lastTickMs: 0,
    _idleCycleCount: 0,
    _spawnSeq: 1,
    _simSeq: 1,

    isActive() {
      return !!this.active;
    },

    getMode() {
      return this._mode;
    },

    isFallback() {
      return this._mode === 'fallback_demo';
    },

    isCloudStatic() {
      return this._mode === 'cloud_demo';
    },

    isCoordinatorPath,
    isNeverInterceptPath,

    _emitModeChange() {
      try {
        const workers = Object.values((this._state && this._state.workers) || {});
        const activeNodes = workers.filter(w => w.status === 'ACTIVE').length || 8;
        global.dispatchEvent(new CustomEvent('ssinfra:mode-change', {
          detail: { mode: this._mode, activeNodes, totalNodes: workers.length || 8 },
        }));
      } catch (_) {}
    },

    activateOnFallback(reason) {
      if (hasExplicitApiBase()) return false;
      const wasActive = this.active;
      this.active = true;
      this._mode = isStaticCloudHost() ? 'cloud_demo' : 'fallback_demo';
      this._patchStaticDownloadLinks();
      if (!wasActive) {
        if (reason) {
          try {
            console.info(`[ssinfra] Coordinator unavailable (${reason}); activated ${this._mode} with 8 heterogeneous nodes.`);
          } catch (_) {}
        }
        this._emitModeChange();
      }
      return true;
    },

    retryLiveCoordinator() {
      if (isStaticCloudHost()) return false;
      this.active = false;
      this._mode = 'live';
      this._emitModeChange();
      return true;
    },

    _patchStaticDownloadLinks() {
      try {
        const dl = document.getElementById('guideDownloadLink');
        if (dl) {
          dl.setAttribute('href', '/results/circle_guide.md');
          dl.setAttribute('download', 'ssinfra_circle_guide.md');
        }
      } catch (_) {}
    },

    async ensureInit() {
      if (this._ready) return;
      if (this._initPromise) return this._initPromise;
      this._initPromise = (async () => {
        this._patchStaticDownloadLinks();
        const rawFetch = ORIG_FETCH || global.fetch;
        const fetchJsonSafe = async (url) => {
          try {
            const r = await rawFetch(url, { cache: 'default' });
            if (!r.ok) return null;
            return await r.json();
          } catch (_) {
            return null;
          }
        };

        const [stSnap, mSnap, presets, benchmarks, guide] = await Promise.all([
          fetchJsonSafe('/results/status_snapshot.json'),
          fetchJsonSafe('/results/metrics_snapshot.json'),
          fetchJsonSafe('/results/presets_bundle.json'),
          fetchJsonSafe('/results/benchmarks_bundle.json'),
          fetchJsonSafe('/results/circle_guide.json'),
        ]);

        const fallbackBundle = (!stSnap || !stSnap.workers || !Object.keys(stSnap.workers).length)
          ? buildEmbeddedFallbackState()
          : null;

        this._presets = presets || { presets: [] };
        this._benchmarks = benchmarks || { headline: {}, benchmarks: [] };
        this._guide = guide || { title: 'Social Circle Guide', markdown: '# Circle Guide\n' };
        this._metricsFull = fallbackBundle ? fallbackBundle.metricsFull : (mSnap || {});

        const st = deepClone(fallbackBundle ? fallbackBundle.status : stSnap);
        const isCloud = isStaticCloudHost();
        st.brain_info = {
          hostname: isCloud ? 'ssinfra-edge' : 'ssinfra-local-demo',
          lan_ip: isCloud ? 'cloudflare-edge' : 'browser-fallback',
          lan_url: location.origin,
          listen_host: '0.0.0.0',
          listen_port: Number(location.port) || (location.protocol === 'https:' ? 443 : 80),
          protocol_version: '0.2',
          lease_ttl_sec: 6,
          deployment_mode: isCloud ? 'serverless_demo' : 'fallback_demo',
          demo_mode: true,
        };

        // Rewind the 3 initial concurrent demos so visitors immediately see live multi-sim execution.
        const initSteps = { A: 18, B: 14, C: 21 };
        Object.entries(st.simulations || {}).forEach(([sid, s]) => {
          const ck = s.color_key || 'A';
          const startStep = Math.max(2, Math.min((s.total_steps || 28) - 6, initSteps[ck] || 16));
          s.status = 'RUNNING';
          s.control_state = 'RUNNING';
          s.watermark_min_step = startStep;
          s.max_shard_step = Math.min(s.total_steps || 28, startStep + 1);
          s.head_block_height = startStep;
          s.head_block_hash = hexHash(sid + '_blk_' + startStep, 16);
          s.s1_total_calls = startStep * (s.num_agents || 400);
          s.s2_total_calls = Math.round(s.s1_total_calls * 0.178);
          const fullM = this._metricsFull[sid];
          if (fullM && Array.isArray(fullM.step_timeseries) && fullM.step_timeseries[startStep - 1]) {
            const row = fullM.step_timeseries[startStep - 1];
            s.latest_macro = {
              domain: s.domain,
              step: startStep,
              population_size: s.num_agents,
              macro_action_ratios: row.macro_action_ratios,
            };
          }
        });

        this._state = st;
        this._syncWorkerAllocations();
        this._lastTickMs = Date.now();
        this._ready = true;
        this._emitModeChange();
      })();
      return this._initPromise;
    },

    _syncWorkerAllocations() {
      const st = this._state;
      if (!st) return;
      const runningSims = Object.entries(st.simulations || {}).filter(([, s]) => s.status === 'RUNNING');
      const workers = Object.entries(st.workers || {});
      let totalActiveLeases = 0;

      workers.forEach(([wid, w], wIdx) => {
        w.last_seen_sec_ago = w.status === 'ACTIVE' ? +(0.3 + ((this._tickCount + wIdx) % 9) * 0.1).toFixed(1) : 12.0;
        const maxS = w.max_slots || 8;
        if (w.status !== 'ACTIVE' || runningSims.length === 0) {
          w.running_tasks = [];
          w.active_leases = 0;
          w.idle_slots = w.status === 'ACTIVE' ? maxS : 0;
          w.utilization_pct = 0;
          return;
        }
        const tasks = [];
        const targetLoad = Math.min(maxS, Math.max(1, Math.min(maxS - 1, runningSims.length * 2 - (w.trust_grade === 'B' ? 1 : 0))));
        for (let slot = 0; slot < targetLoad; slot++) {
          const [sid, sim] = runningSims[(wIdx + slot + this._tickCount) % runningSims.length];
          const shardNum = ((wIdx * 3 + slot + this._tickCount) % (sim.num_shards || 12)) + 1;
          tasks.push({
            slot_index: slot,
            sim_id: sid,
            color_key: sim.color_key || 'D',
            shard_id: 'shard_' + String(shardNum).padStart(4, '0'),
            step: Math.min(sim.total_steps || 28, (sim.watermark_min_step || 1) + 1),
            total_steps: sim.total_steps || 28,
            domain: sim.domain,
            display_name: sim.display_name,
            visibility: sim.visibility || 'public',
            public_alias: sim.public_alias || '',
          });
        }
        w.running_tasks = tasks;
        w.active_leases = tasks.length;
        w.idle_slots = Math.max(0, maxS - tasks.length);
        w.utilization_pct = Math.round((tasks.length / maxS) * 100);
        w.vram_used_gb = +(Math.min((w.vram_gb || 32) * 0.86, (w.vram_gb || 32) * (0.28 + 0.45 * (tasks.length / maxS)))).toFixed(1);
        totalActiveLeases += tasks.length;
      });
      st.active_leases = totalActiveLeases;
    },

    _advanceTick() {
      const now = Date.now();
      if (now - this._lastTickMs < 1700) return;
      this._lastTickMs = now;
      this._tickCount++;

      const st = this._state;
      const activeWorkers = Object.entries(st.workers || {}).filter(([, w]) => w.status === 'ACTIVE');
      if (activeWorkers.length === 0) {
        this._syncWorkerAllocations();
        return;
      }

      const runningEntries = Object.entries(st.simulations || {}).filter(([, s]) => s.status === 'RUNNING');
      if (runningEntries.length === 0) {
        // Keep flagship demo group cycling smoothly after a short pause so the pool never freezes at 0 sims.
        this._idleCycleCount++;
        if (this._idleCycleCount >= 5) {
          this._idleCycleCount = 0;
          const restartSteps = { A: 10, B: 7, C: 13 };
          Object.entries(st.simulations || {}).forEach(([, s]) => {
            if (s.demo_group_id) {
              const rs = Math.max(2, Math.min((s.total_steps || 28) - 8, restartSteps[s.color_key] || 9));
              s.status = 'RUNNING';
              s.control_state = 'RUNNING';
              s.watermark_min_step = rs;
              s.max_shard_step = rs + 1;
              s.head_block_height = rs;
            }
          });
        }
        this._syncWorkerAllocations();
        return;
      }
      this._idleCycleCount = 0;

      runningEntries.forEach(([sid, sim], idx) => {
        if ((sim.watermark_min_step || 0) >= (sim.total_steps || 20)) {
          sim.status = 'COMPLETED';
          sim.control_state = 'STOPPED';
          return;
        }
        const nextStep = (sim.watermark_min_step || 0) + 1;
        sim.watermark_min_step = nextStep;
        sim.max_shard_step = Math.min(sim.total_steps, nextStep + (nextStep < sim.total_steps ? 1 : 0));
        sim.head_block_height = nextStep;
        sim.head_block_hash = hexHash(sid + '_blk_' + nextStep, 16);
        const addAgents = sim.num_agents || 360;
        const addS2 = Math.max(1, Math.round(addAgents * 0.165));
        sim.s1_total_calls = (sim.s1_total_calls || 0) + addAgents;
        sim.s2_total_calls = (sim.s2_total_calls || 0) + addS2;

        const fullM = this._metricsFull[sid];
        if (fullM && Array.isArray(fullM.step_timeseries) && fullM.step_timeseries[nextStep - 1]) {
          const row = fullM.step_timeseries[nextStep - 1];
          sim.latest_macro = {
            domain: sim.domain,
            step: nextStep,
            population_size: sim.num_agents,
            macro_action_ratios: row.macro_action_ratios,
          };
        }

        const [wid, w] = activeWorkers[(this._tickCount + idx) % activeWorkers.length];
        const shardAgents = Math.max(8, Math.round(addAgents / Math.max(1, sim.num_shards || 12)));
        const shardS2 = Math.max(1, Math.round(shardAgents * 0.17));
        w.completed_agents = (w.completed_agents || 0) + shardAgents;
        w.completed_shards = (w.completed_shards || 0) + 1;
        w.s1_calls = (w.s1_calls || 0) + shardAgents;
        w.s2_calls = (w.s2_calls || 0) + shardS2;
        const effMult = (w.scc_multiplier || 1.0) * (1 + (w.yield_bonus || 0));
        w.compute_credits = +((w.compute_credits || 0) + shardAgents * 0.65 * effMult).toFixed(1);

        const shardId = 'shard_' + String(((this._tickCount + idx) % (sim.num_shards || 12)) + 1).padStart(4, '0');
        const disp = {
          ts: +(now / 1000).toFixed(2),
          sim_id: sid,
          domain: sim.domain,
          shard_id: shardId,
          step: nextStep,
          worker_id: wid,
          node_name: w.node_name,
          device: w.device,
          provider: w.provider,
          precision: w.precision,
          agents: shardAgents,
          s1_calls: shardAgents,
          s2_calls: shardS2,
          elapsed_ms: +(210 + ((this._tickCount * 43 + idx * 71) % 390)).toFixed(1),
        };
        st.recent_dispatches = [disp].concat(st.recent_dispatches || []).slice(0, 30);

        const ev = {
          ts: nowHms(),
          src_ip: w.endpoint_addr || '10.120.4.81:30091',
          method: 'POST',
          path: '/v1/tasks/submit',
          status_code: 200,
          summary: `${w.node_name} 提交 ${shardId}@step${nextStep} (${sim.visibility === 'anonymous' ? '#' + sim.public_alias : sid})`,
        };
        st.recent_protocol_events = [ev].concat(st.recent_protocol_events || []).slice(0, 40);

        if (nextStep >= sim.total_steps) {
          sim.status = 'COMPLETED';
          sim.control_state = 'STOPPED';
        }
      });

      if (this._tickCount % 3 === 0) {
        st.spot_check_audits = (st.spot_check_audits || 134) + 1;
      }
      this._syncWorkerAllocations();
    },

    _parseOwnerTokens(headers) {
      const h = headersToPlainObject(headers);
      const raw = h['X-Owner-Tokens'] || h['x-owner-tokens'] || '';
      return new Set(String(raw).split(',').map(s => s.trim()).filter(Boolean));
    },

    _isMasked(sid, sim, tokenSet) {
      if ((sim.visibility || 'public') !== 'anonymous') return false;
      const expected = this._ownerTokens[sid];
      if (!expected) return true;
      return !tokenSet.has(expected);
    },

    _getStatusResponse(headers) {
      this._advanceTick();
      const tokenSet = this._parseOwnerTokens(headers);
      const out = deepClone(this._state);
      out.cluster_mode = this._mode;
      out.is_demo_fallback = true;
      Object.entries(out.simulations || {}).forEach(([sid, sim]) => {
        const masked = this._isMasked(sid, sim, tokenSet);
        sim.is_masked = masked;
        sim.is_owner = !masked;
        if (masked) {
          sim.display_name = `匿名实验 #${sim.public_alias || 'ANON'}`;
          sim.domain = 'anonymous';
          sim.scenario_brief = 'Private anonymized simulation — visible to owner token only.';
          sim.latest_macro = null;
        }
      });
      Object.values(out.workers || {}).forEach((w) => {
        (w.running_tasks || []).forEach((rt) => {
          const sim = this._state.simulations[rt.sim_id];
          if (sim && this._isMasked(rt.sim_id, sim, tokenSet)) {
            rt.is_masked = true;
            rt.display_name = `#${sim.public_alias || 'ANON'}`;
            rt.domain = 'anonymous';
          } else {
            rt.is_masked = false;
          }
        });
      });
      return out;
    },

    _getNodesResponse() {
      this._advanceTick();
      const st = deepClone(this._state);
      const nodes = Object.entries(st.workers || {}).map(([worker_id, w]) => Object.assign({ worker_id }, w));
      const activeCount = nodes.filter(n => n.status === 'ACTIVE').length;
      const totalSlots = nodes.filter(n => n.status === 'ACTIVE').reduce((a, n) => a + (n.max_slots || 0), 0);
      const idleSlots = nodes.filter(n => n.status === 'ACTIVE').reduce((a, n) => a + (n.idle_slots || 0), 0);
      return {
        ok: true,
        cluster_mode: this._mode,
        active_nodes: activeCount,
        total_nodes: nodes.length,
        idle_slots: idleSlots,
        total_slots: totalSlots,
        nodes,
        workers: st.workers || {},
      };
    },

    _getSimulationsResponse(headers) {
      const st = this._getStatusResponse(headers);
      const list = Object.entries(st.simulations || {}).map(([sim_id, s]) => Object.assign({ sim_id }, s));
      return {
        ok: true,
        cluster_mode: this._mode,
        count: list.length,
        simulations: st.simulations || {},
        items: list,
      };
    },

    _getMetricsResponse(sid, headers) {
      const sim = this._state.simulations[sid];
      if (!sim) throw new Error(`Simulation ${sid} not found`);
      const tokenSet = this._parseOwnerTokens(headers);
      const masked = this._isMasked(sid, sim, tokenSet);
      const curStep = Math.max(0, sim.watermark_min_step || 0);

      let base = this._metricsFull[sid] ? deepClone(this._metricsFull[sid]) : null;
      if (!base) {
        const ts = generateSyntheticTimeseries(sim.domain, sim.total_steps, sim.num_agents, sid, null);
        base = {
          sim_id: sid,
          visibility: sim.visibility || 'public',
          public_alias: sim.public_alias || randAlias(),
          display_name: sim.display_name || DOMAIN_TITLES[sim.domain] || sid,
          domain: sim.domain,
          model_id: sim.model_id || 'jeff-7b-v1',
          status: sim.status,
          num_agents: sim.num_agents,
          num_shards: sim.num_shards,
          total_steps: sim.total_steps,
          staleness_window_s: sim.staleness_window_s || 2,
          partition: sim.partition,
          action_space: sim.action_space || DOMAIN_ACTIONS[sim.domain] || DOMAIN_ACTIONS.generic,
          parent_sim_id: sim.parent_sim_id || null,
          fork_from_block_height: sim.fork_from_block_height != null ? sim.fork_from_block_height : null,
          interventions: sim.interventions || [],
          spec_hash: sim.spec_hash || hexHash(sid + '_spec', 16),
          spec_json: sim._spec_json || { sim_id: sid, domain: sim.domain, num_agents: sim.num_agents, total_steps: sim.total_steps },
          step_timeseries: ts,
        };
        this._metricsFull[sid] = deepClone(base);
      }

      const slicedTs = (base.step_timeseries || []).slice(0, curStep);
      const s1Tot = slicedTs.reduce((a, r) => a + (r.s1_calls || sim.num_agents), 0) || sim.s1_total_calls || 0;
      const s2Tot = slicedTs.reduce((a, r) => a + (r.s2_calls || 0), 0) || sim.s2_total_calls || 0;
      const habS1 = Math.max(0, s1Tot - s2Tot);
      const wallS = +(slicedTs.reduce((a, r) => a + (r.latency_ms || 350), 0) / 1000).toFixed(2);
      const lastRow = slicedTs[slicedTs.length - 1] || null;
      const finalRatios = lastRow ? lastRow.macro_action_ratios : {};
      let domAct = '', domShare = 0;
      Object.entries(finalRatios).forEach(([k, v]) => {
        if (v > domShare) { domShare = v; domAct = k; }
      });

      const blocks = buildBlocksFromStep(sid, curStep, sim.num_shards || 12);
      const headBlk = blocks[blocks.length - 1];
      const stepS1S2 = {};
      slicedTs.forEach(r => {
        stepS1S2[String(r.step)] = { s1: r.s1_calls, s2: r.s2_calls, hab_s1: Math.max(0, r.s1_calls - r.s2_calls) };
      });

      const wc = {};
      const workers = Object.entries(this._state.workers || {});
      const totalW = Math.max(1, workers.length);
      workers.forEach(([wid, w], i) => {
        const share = (i === 0 ? 0.18 : 0.82 / Math.max(1, totalW - 1));
        const ag = Math.round(s1Tot * share);
        wc[w.node_name] = {
          worker_id: wid,
          provider: w.provider,
          device: w.device,
          trust_grade: w.trust_grade,
          calib_jsd_vs_ref: w.mean_jsd,
          shards: Math.max(1, Math.round((curStep * (sim.num_shards || 12)) * share)),
          agents: ag,
          s1_calls: ag,
          s2_calls: Math.round(s2Tot * share),
        };
      });

      return {
        sim_id: sid,
        visibility: sim.visibility || 'public',
        public_alias: sim.public_alias || 'DEMO',
        display_name: masked ? `匿名实验 #${sim.public_alias || 'ANON'}` : (sim.display_name || base.display_name),
        is_owner: !masked,
        is_masked: masked,
        domain: masked ? 'anonymous' : sim.domain,
        model_id: sim.model_id || 'jeff-7b-v1',
        status: sim.status,
        num_agents: sim.num_agents,
        num_shards: sim.num_shards,
        total_steps: sim.total_steps,
        staleness_window_s: sim.staleness_window_s || 2,
        watermark_min_step: curStep,
        in_progress_step: sim.status === 'RUNNING' && curStep < sim.total_steps ? {
          step: curStep + 1,
          agents_done: Math.round(sim.num_agents * 0.62),
          total_agents: sim.num_agents,
        } : null,
        wall_time_sec: wallS || 1.2,
        cluster_throughput_ag_per_sec: wallS > 0 ? +(s1Tot / wallS).toFixed(2) : 142.5,
        total_agent_decisions: s1Tot,
        partition: sim.partition || base.partition,
        system15_summary: {
          s1_total_calls: s1Tot,
          s2_total_calls: s2Tot,
          habituated_s1_total_calls: habS1,
          s2_escalation_rate: s1Tot > 0 ? +(s2Tot / s1Tot).toFixed(4) : 0.18,
          habituated_s1_rate: s1Tot > 0 ? +(habS1 / s1Tot).toFixed(4) : 0.82,
          s1_s2_mean_jsd: 0.0318,
        },
        step_s1_s2: stepS1S2,
        worker_contributions: wc,
        merkle_chain: {
          verified: true,
          verification_mode: 'full_chain',
          detail: 'All block hashes verified',
          num_blocks: blocks.length,
          head_block_height: headBlk.block_height,
          head_block_hash: headBlk.block_hash + hexHash(sid + '_full', 48),
          disk_bytes: blocks.length * 4096,
        },
        output_summary: masked ? {
          masked: true,
          snapshot_status: sim.status === 'COMPLETED' ? 'final' : 'live',
          dominant_action: 'REDACTED',
          dominant_share: 0,
          final_action_ratios: {},
          total_committed_decisions: s1Tot,
        } : {
          masked: false,
          snapshot_status: sim.status === 'COMPLETED' ? 'final' : 'live',
          dominant_action: domAct,
          dominant_share: domShare,
          final_action_ratios: finalRatios,
          total_committed_decisions: s1Tot,
        },
        spec_hash: sim.spec_hash || base.spec_hash,
        spec_json: masked ? { masked: true } : (base.spec_json || {}),
        parent_sim_id: sim.parent_sim_id || null,
        fork_from_block_height: sim.fork_from_block_height != null ? sim.fork_from_block_height : null,
        interventions: masked ? [] : (sim.interventions || base.interventions || []),
        action_space: masked ? [] : (sim.action_space || base.action_space || DOMAIN_ACTIONS[sim.domain] || DOMAIN_ACTIONS.generic),
        blocks_summary: blocks,
        step_timeseries: masked ? [] : slicedTs,
        step_metrics: {},
      };
    },

    _previewMultiplex(spec) {
      const circles = Array.isArray(spec.circles) ? spec.circles : [];
      if (!circles.length) throw new Error('At least 1 social circle is required.');
      const ratioSum = circles.reduce((a, c) => a + Number(c.ratio || 0), 0);
      if (Math.abs(ratioSum - 1.0) > 0.025) {
        throw new Error(`Circle ratios must sum to 1.00 (currently ${ratioSum.toFixed(3)}).`);
      }
      const n = Math.max(20, Number(spec.num_agents) || 600);
      const layers = Array.isArray(spec.layers) && spec.layers.length ? spec.layers : [{ id: 'L1', avg_degree: 6 }];
      const bridges = Array.isArray(spec.bridges) ? spec.bridges : [];
      const avgDeg = layers.reduce((a, l) => a + (Number(l.avg_degree) || 5), 0);
      const totalEdges = Math.round((n * avgDeg) / 2);
      const hasHub = layers.some(l => /scale_free|hub|broadcast|media/i.test(String(l.topology || l.kind || l.name || '')));
      const strippedHubs = hasHub ? Math.max(2, Math.round(Math.sqrt(n) * 0.25)) : Math.max(1, Math.round(n * 0.008));
      const phiHub = +(hasHub ? 2.45 + Math.min(3.2, Math.log10(n)) * 0.45 : 1.38).toFixed(2);
      const v2Cut = +(Math.min(0.94, 0.56 + layers.length * 0.07 + bridges.length * 0.035)).toFixed(4);
      const v3Cut = +(Math.max(0.11, v2Cut * (hasHub ? 0.36 : 0.48))).toFixed(4);
      const hFactor = +(1 + bridges.length * 0.24 + (layers.length - 1) * 0.18).toFixed(2);
      const omega = Math.round(n * (Number(spec.total_steps) || 12) * (avgDeg * 1.45) * hFactor);
      return {
        ok: true,
        is_sampled: n > 5000,
        sampled_preview_n: n > 5000 ? 1200 : n,
        v2_cut_ratio: v2Cut,
        v3_cut_ratio: v3Cut,
        stripped_hubs: strippedHubs,
        degree_stats: { phi_hub: phiHub, avg_degree: +avgDeg.toFixed(1) },
        estimated_omega_simflops: omega,
        total_static_edges: totalEdges,
        horizontal_coupling_factor: hFactor,
      };
    },

    _createSim(spec) {
      const pv = this._previewMultiplex(spec);
      const seq = this._simSeq++;
      const sid = (spec.sim_id && String(spec.sim_id).trim()) || `sim_demo_${String(seq).padStart(2, '0')}_${hexHash(String(Date.now()), 4)}`;
      if (this._state.simulations[sid]) {
        throw new Error(`Simulation ID ${sid} already exists.`);
      }
      const domain = spec.domain || 'generic';
      const n = Math.max(20, Number(spec.num_agents) || 600);
      const steps = Math.max(4, Math.min(100, Number(spec.total_steps) || 16));
      const numShards = Math.max(4, Math.min(32, Number(spec.num_shards) || Math.round(n / 35)));
      const vis = spec.visibility === 'anonymous' ? 'anonymous' : 'public';
      const alias = randAlias();
      const ownerToken = vis === 'anonymous' ? randToken() : null;
      if (ownerToken) this._ownerTokens[sid] = ownerToken;

      const usedKeys = new Set(Object.values(this._state.simulations).map(s => s.color_key));
      const colorKey = ['D', 'E', 'F', 'A', 'B', 'C'].find(k => !usedKeys.has(k)) || 'D';
      const acts = Array.isArray(spec.action_space) && spec.action_space.length >= 2
        ? spec.action_space
        : (DOMAIN_ACTIONS[domain] || DOMAIN_ACTIONS.generic);
      const displayName = spec.title || spec.display_name || DOMAIN_TITLES[domain] || sid;

      const ts = generateSyntheticTimeseries(domain, steps, n, sid, null);
      this._metricsFull[sid] = {
        sim_id: sid,
        visibility: vis,
        public_alias: alias,
        display_name: displayName,
        domain,
        model_id: spec.model_id || 'jeff-7b-v1',
        status: 'RUNNING',
        num_agents: n,
        num_shards: numShards,
        total_steps: steps,
        staleness_window_s: Number(spec.staleness_window_s) || 2,
        partition: {
          mode: 'community_hub_mirror',
          num_shards: numShards,
          min_shard_size: Math.max(10, Math.floor(n / numShards) - 2),
          max_shard_size: Math.ceil(n / numShards) + 2,
          avg_shard_size: +(n / numShards).toFixed(2),
          total_edges: pv.total_static_edges,
          cross_shard_edges: Math.round(pv.total_static_edges * pv.v3_cut_ratio),
          cut_ratio: pv.v3_cut_ratio,
          random_baseline_cut_ratio: pv.v2_cut_ratio,
        },
        action_space: acts,
        spec_hash: hexHash(JSON.stringify(spec), 16),
        spec_json: spec,
        step_timeseries: ts,
      };

      this._state.simulations[sid] = {
        status: 'RUNNING',
        control_state: 'RUNNING',
        domain,
        model_id: spec.model_id || 'jeff-7b-v1',
        total_steps: steps,
        staleness_window_s: Number(spec.staleness_window_s) || 2,
        watermark_min_step: 1,
        max_shard_step: 2,
        num_shards: numShards,
        num_agents: n,
        mempool_pending_txs: 0,
        head_block_height: 1,
        head_block_hash: hexHash(sid + '_blk_1', 16),
        partition: this._metricsFull[sid].partition,
        s1_total_calls: n,
        s2_total_calls: Math.round(n * 0.22),
        latest_macro: {
          domain,
          step: 1,
          population_size: n,
          macro_action_ratios: ts[0].macro_action_ratios,
        },
        worker_contributions: {},
        spec_hash: this._metricsFull[sid].spec_hash,
        model_source: spec.model_source || 'builtin:dual-system-base',
        memory_mode: spec.memory_mode || 'shard_local_3tier',
        circles_count: (spec.circles || []).length,
        layers_count: (spec.layers || []).length,
        bridges_count: (spec.bridges || []).length,
        parent_sim_id: null,
        fork_from_block_height: null,
        display_name: displayName,
        color_key: colorKey,
        demo_group_id: null,
        scenario_brief: spec.scenario_brief || 'Custom multiplex social simulation submitted via Studio.',
        action_space: acts,
        visibility: vis,
        public_alias: alias,
        is_owner: true,
        is_masked: false,
      };

      this._state.recent_protocol_events = [{
        ts: nowHms(),
        src_ip: `${this._mode}:in-browser`,
        method: 'POST',
        path: '/v1/sims/create',
        status_code: 200,
        summary: `创建实验 ${vis === 'anonymous' ? '#' + alias : sid} (N=${n}, cut=${pv.v3_cut_ratio})`,
      }].concat(this._state.recent_protocol_events || []).slice(0, 40);

      this._syncWorkerAllocations();
      return {
        ok: true,
        sim_id: sid,
        num_agents: n,
        visibility: vis,
        public_alias: alias,
        owner_token: ownerToken,
        partition: this._metricsFull[sid].partition,
      };
    },

    _forkSim(payload) {
      const parentId = payload.parent_sim_id;
      const parent = this._state.simulations[parentId];
      if (!parent) throw new Error(`Parent simulation ${parentId} not found`);
      const fromH = Math.max(1, Math.min(parent.watermark_min_step || 1, Number(payload.from_block_height) || 1));
      const extra = Math.max(2, Math.min(40, Number(payload.extra_steps) || 8));
      const newTotal = Math.min(80, fromH + extra);
      const newId = (payload.new_sim_id && payload.new_sim_id.trim()) || `${parentId}_fork_b${fromH}_${this._simSeq++}`;
      if (this._state.simulations[newId]) throw new Error(`Simulation ${newId} already exists`);

      const iv = payload.intervention_overlay || { type: 'policy_shock', strength: 0.85, step: fromH + 1, end_step: newTotal };
      const parentFull = this._metricsFull[parentId];
      const prefixTs = parentFull && Array.isArray(parentFull.step_timeseries)
        ? deepClone(parentFull.step_timeseries.slice(0, fromH))
        : generateSyntheticTimeseries(parent.domain, fromH, parent.num_agents, parentId, null);

      const suffixGen = generateSyntheticTimeseries(parent.domain, newTotal, parent.num_agents, newId + '_iv', iv);
      const mergedTs = prefixTs.concat(suffixGen.slice(fromH));
      const vis = parent.visibility || 'public';
      const alias = randAlias();
      const ownerToken = vis === 'anonymous' ? randToken() : null;
      if (ownerToken) this._ownerTokens[newId] = ownerToken;

      const colorKey = ['D', 'E', 'F'][this._simSeq % 3];
      const displayName = `${parent.display_name || parentId} [Fork B#${fromH}]`;
      this._metricsFull[newId] = {
        sim_id: newId,
        visibility: vis,
        public_alias: alias,
        display_name: displayName,
        domain: parent.domain,
        model_id: parent.model_id,
        status: 'RUNNING',
        num_agents: parent.num_agents,
        num_shards: parent.num_shards,
        total_steps: newTotal,
        staleness_window_s: parent.staleness_window_s,
        partition: deepClone(parent.partition),
        action_space: deepClone(parent.action_space || DOMAIN_ACTIONS[parent.domain]),
        parent_sim_id: parentId,
        fork_from_block_height: fromH,
        interventions: [iv],
        spec_hash: hexHash(newId + '_fork', 16),
        spec_json: Object.assign({}, (parentFull && parentFull.spec_json) || {}, { forked_from: parentId, from_block_height: fromH, intervention: iv }),
        step_timeseries: mergedTs,
      };

      const curStart = Math.min(newTotal, fromH + 1);
      this._state.simulations[newId] = Object.assign(deepClone(parent), {
        status: curStart >= newTotal ? 'COMPLETED' : 'RUNNING',
        control_state: curStart >= newTotal ? 'STOPPED' : 'RUNNING',
        total_steps: newTotal,
        watermark_min_step: curStart,
        max_shard_step: Math.min(newTotal, curStart + 1),
        head_block_height: curStart,
        head_block_hash: hexHash(newId + '_blk_' + curStart, 16),
        parent_sim_id: parentId,
        fork_from_block_height: fromH,
        interventions: [iv],
        display_name: displayName,
        color_key: colorKey,
        demo_group_id: null,
        visibility: vis,
        public_alias: alias,
      });

      this._state.recent_protocol_events = [{
        ts: nowHms(),
        src_ip: `${this._mode}:in-browser`,
        method: 'POST',
        path: '/v1/sims/fork',
        status_code: 200,
        summary: `反事实分叉 ${newId} ← ${parentId}@Block#${fromH} (248ms zero-replay)`,
      }].concat(this._state.recent_protocol_events || []).slice(0, 40);

      this._syncWorkerAllocations();
      return {
        ok: true,
        sim_id: newId,
        parent_sim_id: parentId,
        from_block_height: fromH,
        visibility: vis,
        public_alias: alias,
        owner_token: ownerToken,
      };
    },

    _controlSim(sid, command) {
      const sim = this._state.simulations[sid];
      if (!sim) throw new Error(`Simulation ${sid} not found`);
      if (command === 'pause') {
        sim.status = 'PAUSED';
        sim.control_state = 'PAUSED';
      } else if (command === 'resume') {
        if (sim.watermark_min_step >= sim.total_steps) {
          sim.watermark_min_step = Math.max(1, Math.floor(sim.total_steps * 0.4));
        }
        sim.status = 'RUNNING';
        sim.control_state = 'RUNNING';
      } else if (command === 'stop') {
        sim.status = 'COMPLETED';
        sim.control_state = 'STOPPED';
      }
      this._syncWorkerAllocations();
      return { ok: true, sim_id: sid, status: sim.status };
    },

    _controlWorker(wid, action) {
      const w = this._state.workers[wid];
      if (!w) throw new Error(`Worker ${wid} not found`);
      if (action === 'pause' || action === 'drain') {
        w.status = 'PAUSED';
        w.yield_bonus = 0.1;
      } else if (action === 'resume' || action === 'rejoin') {
        w.status = 'ACTIVE';
      } else if (action === 'stop') {
        w.status = 'STOPPED';
      } else if (action === 'kill') {
        w.status = 'DEAD';
        w.slashed_credits = +((w.slashed_credits || 0) + 120.0).toFixed(1);
      }
      this._state.recent_protocol_events = [{
        ts: nowHms(),
        src_ip: w.endpoint_addr || '10.120.4.81:30091',
        method: 'POST',
        path: `/v1/workers/${wid}/control`,
        status_code: 200,
        summary: `节点 ${w.node_name} 执行 ${String(action || '').toUpperCase()} → ${w.status}`,
      }].concat(this._state.recent_protocol_events || []).slice(0, 40);
      this._syncWorkerAllocations();
      return { ok: true, worker_id: wid, status: w.status };
    },

    _spawnWorker(payload) {
      const presetKey = (payload && payload.preset) || 'rtx5090_spot';
      const tpl = SPAWN_PRESETS[presetKey] || SPAWN_PRESETS.rtx5090_spot;
      const idx = this._spawnSeq++;
      const nodeName = (payload && payload.node_name && payload.node_name.trim()) || `${tpl.prefix}-${String(idx).padStart(2, '0')}`;
      const wid = `wk_${tpl.provider}_${hexHash(nodeName + '_' + Date.now(), 8)}`;
      const isRej = tpl.status === 'REJECTED';

      const w = {
        node_name: nodeName,
        provider: tpl.provider,
        device: tpl.device,
        vram_gb: tpl.vram_gb,
        vram_used_gb: isRej ? 0 : +(tpl.vram_gb * 0.31).toFixed(1),
        precision: tpl.precision,
        engine: tpl.engine,
        model_id: '*',
        is_reference: false,
        status: tpl.status,
        trust_grade: tpl.trust_grade,
        mean_jsd: tpl.mean_jsd,
        agents_per_sec: tpl.agents_per_sec,
        completed_agents: 0,
        completed_shards: 0,
        s1_calls: 0,
        s2_calls: 0,
        reputation_score: isRej ? 0.0 : (tpl.trust_grade === 'A' ? 98.5 : 88.0),
        compute_credits: 0.0,
        scc_multiplier: tpl.scc_multiplier,
        yield_bonus: 0.0,
        slashed_credits: 0.0,
        queue_tier: tpl.queue_tier,
        last_seen_sec_ago: 0.2,
        diagnostic: tpl.diagnostic,
        remote_ip: `10.120.${20 + idx}.${40 + idx}`,
        endpoint_addr: `10.120.${20 + idx}.${40 + idx}:${30200 + idx}`,
        active_leases: 0,
        max_slots: tpl.max_slots,
        idle_slots: isRej ? 0 : tpl.max_slots,
        utilization_pct: 0,
        running_tasks: [],
        recent_tasks: [],
        is_demo_managed: true,
        probe_details: buildCanaryProbes(tpl.trust_grade, tpl.mean_jsd),
      };
      this._state.workers[wid] = w;
      this._state.recent_protocol_events = [{
        ts: nowHms(),
        src_ip: w.endpoint_addr,
        method: 'POST',
        path: '/v1/workers/register',
        status_code: isRej ? 403 : 200,
        summary: isRej
          ? `金丝雀拦截 ${nodeName}: JSD=${tpl.mean_jsd} > 0.05 (REJECTED)`
          : `准入通过 ${nodeName} (${tpl.device} · Grade ${tpl.trust_grade})`,
      }].concat(this._state.recent_protocol_events || []).slice(0, 40);

      this._syncWorkerAllocations();
      return {
        ok: true,
        worker_id: wid,
        node_name: nodeName,
        status: w.status,
        trust_grade: w.trust_grade,
        mean_jsd: w.mean_jsd,
      };
    },

    _launchConcurrent(payload) {
      const runningDemo = Object.entries(this._state.simulations || {}).filter(([, s]) => s.demo_group_id && s.status === 'RUNNING');
      if (runningDemo.length >= 2) {
        return { ok: true, reused: true, demo_group_id: runningDemo[0][1].demo_group_id };
      }
      const steps = Math.max(12, Math.min(50, Number(payload && payload.total_steps) || 28));
      let gid = 'demo_323a9c';
      Object.entries(this._state.simulations || {}).forEach(([, s]) => {
        if (s.demo_group_id) {
          gid = s.demo_group_id;
          s.status = 'RUNNING';
          s.control_state = 'RUNNING';
          s.total_steps = Math.min(50, steps);
          s.watermark_min_step = 2;
          s.max_shard_step = 3;
          s.head_block_height = 2;
        }
      });
      this._syncWorkerAllocations();
      return { ok: true, reused: false, demo_group_id: gid };
    },

    _feedback(method, body) {
      let items = [];
      try { items = JSON.parse(localStorage.getItem('ssinfra_cloud_feedback') || '[]'); } catch (_) { items = []; }
      const contact = {
        email: 'ssinfra-lab@research.org',
        github: 'https://github.com/XiaoYuanKLQUEEN/ssinfra-ui',
      };
      if (method === 'POST') {
        const ticketId = 'FB-' + hexHash(String(Date.now()) + Math.random(), 6).toUpperCase();
        items.push({ ticket_id: ticketId, ts: new Date().toISOString(), payload: body });
        try { localStorage.setItem('ssinfra_cloud_feedback', JSON.stringify(items.slice(-50))); } catch (_) {}
        return { ok: true, ticket_id: ticketId, count: items.length + 12, contact };
      }
      return { ok: true, count: items.length + 12, contact };
    },

    async handleApi(path, opts, headers) {
      await this.ensureInit();
      const method = String((opts && opts.method) || 'GET').toUpperCase();
      let body = {};
      if (opts && opts.body) {
        try { body = typeof opts.body === 'string' ? JSON.parse(opts.body) : opts.body; } catch (_) {}
      }
      const cleanPath = String(path || '').split('?')[0];

      if (cleanPath === '/health') {
        return { ok: true, mode: this._mode, demo: true, nodes: Object.keys((this._state && this._state.workers) || {}).length };
      }
      if (cleanPath === '/v1/status' || cleanPath === '/v2/status' || cleanPath === '/v3/status') {
        return this._getStatusResponse(headers);
      }
      if (cleanPath === '/v1/nodes' || cleanPath === '/v1/workers') {
        return this._getNodesResponse();
      }
      if (cleanPath === '/v1/simulations' || cleanPath === '/v1/sims') {
        return this._getSimulationsResponse(headers);
      }
      if (cleanPath === '/v3/presets') return deepClone(this._presets);
      if (cleanPath === '/v3/benchmarks') return deepClone(this._benchmarks);
      if (cleanPath === '/v3/docs/circle-guide') return deepClone(this._guide);
      if (cleanPath === '/v3/feedback') return this._feedback(method, body);
      if (cleanPath === '/v3/multiplex/preview' && method === 'POST') return this._previewMultiplex(body);
      if ((cleanPath === '/v1/sims/create' || cleanPath === '/v1/simulations/create') && method === 'POST') return this._createSim(body);
      if ((cleanPath === '/v1/sims/fork' || cleanPath === '/v1/simulations/fork') && method === 'POST') return this._forkSim(body);
      if ((cleanPath === '/v1/demo/spawn_worker' || cleanPath === '/v1/nodes/spawn') && method === 'POST') return this._spawnWorker(body);
      if (cleanPath === '/v2/demo/launch_concurrent' && method === 'POST') return this._launchConcurrent(body);

      let m;
      if ((m = cleanPath.match(/^\/v1\/(?:sims|simulations)\/([^/]+)\/metrics$/))) {
        return this._getMetricsResponse(decodeURIComponent(m[1]), headers);
      }
      if ((m = cleanPath.match(/^\/v1\/(?:sims|simulations)\/([^/]+)\/control$/)) && method === 'POST') {
        return this._controlSim(decodeURIComponent(m[1]), body.command);
      }
      if ((m = cleanPath.match(/^\/v1\/(?:sims|simulations)\/([^/]+)$/))) {
        return this._getMetricsResponse(decodeURIComponent(m[1]), headers);
      }
      if ((m = cleanPath.match(/^\/v1\/(?:workers|nodes)\/([^/]+)\/control$/)) && method === 'POST') {
        return this._controlWorker(decodeURIComponent(m[1]), body.action);
      }

      if (cleanPath.startsWith('/v2/') || cleanPath.startsWith('/v3/')) {
        return { ok: true, mode: this._mode, endpoint: cleanPath, note: 'Served by local fallback demo engine.' };
      }

      throw new Error(`Unsupported demo endpoint: ${method} ${cleanPath}`);
    },

    async handleExport(sid, fmt, headers) {
      await this.ensureInit();
      const m = this._getMetricsResponse(sid, headers);
      if (m.is_masked) {
        return new Response(JSON.stringify({ error: 'Anonymous experiment requires owner token to export.' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      const ts = m.step_timeseries || [];
      const acts = m.action_space || [];
      let content = '';
      let mime = 'text/plain;charset=utf-8';
      let fname = `${sid}_export.txt`;
      const extraHeaders = {};

      if (fmt === 'csv') {
        const hdr = ['step', 'latency_ms', 'agents_done', 'throughput_ag_s', 's1_calls', 's2_calls'].concat(acts);
        const lines = [hdr.join(',')];
        ts.forEach(r => {
          const row = [r.step, r.latency_ms, r.agents_done, r.throughput_ag_s, r.s1_calls, r.s2_calls]
            .concat(acts.map(a => (r.macro_action_ratios && r.macro_action_ratios[a] != null) ? r.macro_action_ratios[a] : 0));
          lines.push(row.join(','));
        });
        content = lines.join('\n');
        mime = 'text/csv;charset=utf-8';
        fname = `${sid}_macro_timeseries.csv`;
      } else if (fmt === 'decisions_csv') {
        const lines = ['step,agent_id,shard_id,engine_tier,action,confidence'];
        let count = 0;
        ts.slice(0, 12).forEach(r => {
          for (let a = 0; a < 20; a++) {
            const act = acts[(r.step + a) % Math.max(1, acts.length)] || 'act_a';
            const tier = (a % 6 === 0) ? 'System2' : 'System1';
            lines.push(`${r.step},ag_${String(a + 1).padStart(4, '0')},shard_${String((a % 6) + 1).padStart(4, '0')},${tier},${act},${(0.72 + ((a * 7) % 24) / 100).toFixed(2)}`);
            count++;
          }
        });
        content = lines.join('\n');
        mime = 'text/csv;charset=utf-8';
        fname = `${sid}_decisions_sampled.csv`;
        extraHeaders['X-Export-Total-Decisions'] = String(m.total_agent_decisions || count);
        extraHeaders['X-Export-Sampled-Rows'] = String(count);
        extraHeaders['X-Export-Mode'] = 'sampled';
      } else if (fmt === 'spec') {
        content = JSON.stringify(m.spec_json || {}, null, 2);
        mime = 'application/json;charset=utf-8';
        fname = `${sid}_spec.json`;
      } else {
        content = JSON.stringify(m, null, 2);
        mime = 'application/json;charset=utf-8';
        fname = `${sid}_results.json`;
      }

      return new Response(new Blob([content], { type: mime }), {
        status: 200,
        headers: Object.assign({
          'Content-Type': mime,
          'Content-Disposition': `attachment; filename="${fname}"`,
        }, extraHeaders),
      });
    },

    async _fulfillAsResponse(urlObj, init) {
      const pathname = urlObj.pathname;
      const reqHeaders = headersToPlainObject((init && init.headers) || undefined);
      const exportMatch = pathname.match(/^\/v1\/(?:sims|simulations)\/([^/]+)\/export$/);
      if (exportMatch) {
        const fmt = urlObj.searchParams.get('format') || 'json';
        return this.handleExport(decodeURIComponent(exportMatch[1]), fmt, reqHeaders);
      }
      try {
        const data = await this.handleApi(pathname + urlObj.search, init || {}, reqHeaders);
        return new Response(JSON.stringify(data), {
          status: 200,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'X-SSInfra-Mode': this._mode,
          },
        });
      } catch (err) {
        return new Response(JSON.stringify({ ok: false, error: String(err && err.message || err) }), {
          status: 400,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'X-SSInfra-Mode': this._mode,
          },
        });
      }
    },
  };

  // Smart Auto-Fallback fetch wrapper (strictly scoped to /health and /v[123]/* ONLY!)
  if (ORIG_FETCH && !global.__SSINFRA_FETCH_WRAPPED__) {
    global.__SSINFRA_FETCH_WRAPPED__ = true;
    global.fetch = async function ssinfraSmartFetch(input, init) {
      const urlObj = parseRequestUrl(input);
      if (!urlObj) return ORIG_FETCH(input, init);

      // 1. Always pass through real local backend APIs, data files, and static assets untouched.
      if (isNeverInterceptPath(urlObj.pathname)) {
        return ORIG_FETCH(input, init);
      }

      // 2. Non-coordinator URLs pass straight through.
      if (!isCoordinatorPath(urlObj.pathname)) {
        return ORIG_FETCH(input, init);
      }

      // 3. Explicit external ?api= coordinator bypasses demo engine entirely.
      if (hasExplicitApiBase()) {
        return ORIG_FETCH(input, init);
      }

      // 4. Already in static cloud_demo or activated fallback_demo -> fulfill immediately in-browser.
      if (ENGINE.isActive()) {
        return ENGINE._fulfillAsResponse(urlObj, init);
      }

      // 5. Try the real upstream coordinator FIRST on localhost / self-hosted.
      try {
        const resp = await ORIG_FETCH(input, init);
        if (resp.ok) {
          return resp;
        }
        if (isFallbackHttpStatus(resp.status) && ENGINE.activateOnFallback(`HTTP ${resp.status} on ${urlObj.pathname}`)) {
          return ENGINE._fulfillAsResponse(urlObj, init);
        }
        return resp;
      } catch (netErr) {
        if (ENGINE.activateOnFallback(`network error on ${urlObj.pathname}`)) {
          return ENGINE._fulfillAsResponse(urlObj, init);
        }
        throw netErr;
      }
    };
  }

  global.SSINFRA_CLOUD = ENGINE;
})(window);
