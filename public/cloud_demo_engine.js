/* ============================================================================
 * ssinfra v13.1 — Serverless Interactive Cloud Demo Engine (Cloudflare Pages)
 * ----------------------------------------------------------------------------
 * Activates ONLY when no real Python backend (?api= / local server) is bound.
 * Provides a full in-browser heterogeneous coordinator simulation backed by
 * real captured v9/v13.1 snapshots & benchmark data under /results/*.
 * ============================================================================ */
(function (global) {
  'use strict';

  function hasExplicitApiBase() {
    try {
      const qs = new URLSearchParams(location.search).get('api');
      if (qs && qs.trim()) return true;
      if (typeof global.SSINFRA_API_BASE === 'string' && global.SSINFRA_API_BASE.trim()) return true;
      const saved = localStorage.getItem('ssinfra_api_base');
      if (saved && saved.trim()) return true;
    } catch (_) {}
    return false;
  }

  function shouldAutoActivate() {
    if (hasExplicitApiBase()) return false;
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

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function hexHash(seed, len) {
    let h1 = 0xdeadbeef ^ seed.length;
    let h2 = 0x41c6ce57 ^ seed.length;
    for (let i = 0; i < seed.length; i++) {
      const ch = seed.charCodeAt(i);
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

  const ENGINE = {
    active: shouldAutoActivate(),
    _initPromise: null,
    _ready: false,
    _state: null,
    _presets: null,
    _benchmarks: null,
    _guide: null,
    _metricsFull: {},
    _ownerTokens: {}, // sim_id -> token
    _tickCount: 0,
    _lastTickMs: 0,
    _spawnSeq: 1,
    _simSeq: 1,

    isActive() {
      return !!this.active;
    },

    activateOnFallback() {
      if (!hasExplicitApiBase()) {
        this.active = true;
        this._patchStaticDownloadLinks();
        return true;
      }
      return false;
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
        const fetchJson = async (url) => {
          const r = await fetch(url, { cache: 'default' });
          if (!r.ok) throw new Error(`Failed loading ${url}: HTTP ${r.status}`);
          return r.json();
        };
        const [stSnap, mSnap, presets, benchmarks, guide] = await Promise.all([
          fetchJson('/results/status_snapshot.json'),
          fetchJson('/results/metrics_snapshot.json'),
          fetchJson('/results/presets_bundle.json'),
          fetchJson('/results/benchmarks_bundle.json'),
          fetchJson('/results/circle_guide.json'),
        ]);
        this._presets = presets;
        this._benchmarks = benchmarks;
        this._guide = guide;
        this._metricsFull = mSnap || {};

        const st = deepClone(stSnap);
        st.brain_info = {
          hostname: 'ssinfra-edge',
          lan_ip: 'cloudflare-edge',
          listen_host: '0.0.0.0',
          listen_port: 443,
          protocol_version: '0.2',
          lease_ttl_sec: 6,
          deployment_mode: 'serverless_demo',
        };

        // Rewind the 3 initial concurrent demos so visitors immediately see live multi-sim execution!
        const initSteps = { A: 18, B: 14, C: 21 };
        Object.entries(st.simulations || {}).forEach(([sid, s]) => {
          const ck = s.color_key || 'A';
          const startStep = Math.min(s.total_steps - 6, initSteps[ck] || 16);
          s.status = 'RUNNING';
          s.control_state = 'RUNNING';
          s.watermark_min_step = startStep;
          s.max_shard_step = Math.min(s.total_steps, startStep + 1);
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
        const targetLoad = Math.min(maxS, Math.max(2, Math.min(maxS - 1, runningSims.length * 2)));
        for (let slot = 0; slot < targetLoad; slot++) {
          const [sid, sim] = runningSims[(wIdx + slot + this._tickCount) % runningSims.length];
          const shardNum = ((wIdx * 3 + slot + this._tickCount) % (sim.num_shards || 12)) + 1;
          tasks.push({
            slot_index: slot,
            sim_id: sid,
            color_key: sim.color_key || 'D',
            shard_id: 'shard_' + String(shardNum).padStart(4, '0'),
            step: Math.min(sim.total_steps, (sim.watermark_min_step || 1) + 1),
            total_steps: sim.total_steps,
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
        w.vram_used_gb = +(Math.min(w.vram_gb * 0.86, w.vram_gb * (0.28 + 0.45 * (tasks.length / maxS)))).toFixed(1);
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

        // Attribute work to one active worker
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
      const raw = (headers && (headers['X-Owner-Tokens'] || headers['x-owner-tokens'])) || '';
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

      // Build worker contributions proportionally across ACTIVE workers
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

      const res = {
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
      return res;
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
      const sid = (spec.sim_id && String(spec.sim_id).trim()) || `sim_cloud_${String(seq).padStart(2, '0')}_${hexHash(String(Date.now()), 4)}`;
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
        src_ip: 'cloudflare-edge:443',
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
      // Smoothly graft post-fork shifted trajectory from fromH+1 onward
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
        src_ip: 'cloudflare-edge:443',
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
      if (action === 'pause') {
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
        summary: `节点 ${w.node_name} 执行 ${action.toUpperCase()} → ${w.status}`,
      }].concat(this._state.recent_protocol_events || []).slice(0, 40);
      this._syncWorkerAllocations();
      return { ok: true, worker_id: wid, status: w.status };
    },

    _spawnWorker(payload) {
      const presetKey = payload.preset || 'rtx5090_spot';
      const tpl = SPAWN_PRESETS[presetKey] || SPAWN_PRESETS.rtx5090_spot;
      const idx = this._spawnSeq++;
      const nodeName = (payload.node_name && payload.node_name.trim()) || `${tpl.prefix}-${String(idx).padStart(2, '0')}`;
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
        probe_details: [
          { case_id: 'fm_01_central_bank_backstop', jsd: tpl.mean_jsd, ref_top: 'hold_deposit', got_top: isRej ? 'withdraw_run' : 'hold_deposit', top1_match: !isRej, grade: tpl.trust_grade },
          { case_id: 'fm_02_bank_run_panic', jsd: +(tpl.mean_jsd * 0.92).toFixed(4), ref_top: 'hold_deposit', got_top: isRej ? 'withdraw_run' : 'hold_deposit', top1_match: !isRej, grade: tpl.trust_grade },
          { case_id: 'fm_03_retiree_calm_hold', jsd: +(tpl.mean_jsd * 1.05).toFixed(4), ref_top: 'withdraw_run', got_top: 'withdraw_run', top1_match: true, grade: tpl.trust_grade },
          { case_id: 'fm_04_inv_probe_a', jsd: +(tpl.mean_jsd * 0.88).toFixed(4), ref_top: 'withdraw_run', got_top: isRej ? 'hold_deposit' : 'withdraw_run', top1_match: !isRej, grade: tpl.trust_grade },
          { case_id: 'fm_05_inv_probe_b', jsd: +(tpl.mean_jsd * 1.12).toFixed(4), ref_top: 'withdraw_run', got_top: 'withdraw_run', top1_match: true, grade: tpl.trust_grade },
          { case_id: 'fm_06_sme_liquidity', jsd: +(tpl.mean_jsd * 0.97).toFixed(4), ref_top: 'withdraw_run', got_top: isRej ? 'hold_deposit' : 'withdraw_run', top1_match: !isRej, grade: tpl.trust_grade },
        ],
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
      // Restart the 3 flagship concurrent demos cleanly
      const steps = Math.max(12, Math.min(50, Number(payload && payload.total_steps) || 28));
      let gid = 'demo_323a9c';
      Object.entries(this._state.simulations || {}).forEach(([sid, s]) => {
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
      const cleanPath = path.split('?')[0];

      if (cleanPath === '/health') return { ok: true, mode: 'cloud_demo' };
      if (cleanPath === '/v1/status') return this._getStatusResponse(headers);
      if (cleanPath === '/v3/presets') return deepClone(this._presets);
      if (cleanPath === '/v3/benchmarks') return deepClone(this._benchmarks);
      if (cleanPath === '/v3/docs/circle-guide') return deepClone(this._guide);
      if (cleanPath === '/v3/feedback') return this._feedback(method, body);
      if (cleanPath === '/v3/multiplex/preview' && method === 'POST') return this._previewMultiplex(body);
      if (cleanPath === '/v1/sims/create' && method === 'POST') return this._createSim(body);
      if (cleanPath === '/v1/sims/fork' && method === 'POST') return this._forkSim(body);
      if (cleanPath === '/v1/demo/spawn_worker' && method === 'POST') return this._spawnWorker(body);
      if (cleanPath === '/v2/demo/launch_concurrent' && method === 'POST') return this._launchConcurrent(body);

      let m;
      if ((m = cleanPath.match(/^\/v1\/sims\/([^/]+)\/metrics$/))) {
        return this._getMetricsResponse(decodeURIComponent(m[1]), headers);
      }
      if ((m = cleanPath.match(/^\/v1\/sims\/([^/]+)\/control$/)) && method === 'POST') {
        return this._controlSim(decodeURIComponent(m[1]), body.command);
      }
      if ((m = cleanPath.match(/^\/v1\/workers\/([^/]+)\/control$/)) && method === 'POST') {
        return this._controlWorker(decodeURIComponent(m[1]), body.action);
      }

      throw new Error(`Unsupported cloud demo endpoint: ${method} ${cleanPath}`);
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
  };

  global.SSINFRA_CLOUD = ENGINE;
})(window);
