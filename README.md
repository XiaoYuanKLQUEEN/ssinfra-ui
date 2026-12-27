# ssinfra-ui — Living Dual-Process Studio & Frontend Console (`v16.0`)

<p align="center">
  <a href="https://ssinfra.pages.dev"><img src="https://img.shields.io/badge/Live%20Demo-ssinfra.pages.dev-2563EB" alt="Live Demo"/></a>
  <a href="#whats-new-in-v160"><img src="https://img.shields.io/badge/UI%20Build-v16.0%20Living%20Dual--Process-7C3AED" alt="UI v16.0"/></a>
  <a href="#quickstart--backend-linkage"><img src="https://img.shields.io/badge/Dependencies-Zero%20NPM%20%2F%20Zero%20CDN-059669" alt="Zero Dependencies"/></a>
  <a href="https://github.com/XiaoYuanKLQUEEN/ssinfra"><img src="https://img.shields.io/badge/Telemetry-H100%20%2B%20RTX%205090%20Real%20Data-D97706" alt="Real Hardware Data"/></a>
  <a href="https://github.com/XiaoYuanKLQUEEN/ssinfra"><img src="https://img.shields.io/badge/Backend%20Repo-ssinfra-0D9488" alt="Backend Repo"/></a>
</p>

**Live Public Demo (Cloudflare Pages)**: **[https://ssinfra.pages.dev](https://ssinfra.pages.dev)**
- **Zero-Setup Exploration**: Ships with a serverless client-side scheduling engine (`public/cloud_demo_engine.js`) plus real verified `v9 → v11` H100/RTX 5090 benchmark snapshots (`public/results/benchmarks_bundle.json`). No backend required to explore!
- **Seamless Live Backend Switching**: Visit `https://ssinfra.pages.dev/?api=https://<YOUR_SSINFRA_COORDINATOR>` to connect straight to a live Python cluster.

**`ssinfra-ui`** is the standalone, zero-dependency frosted-glass web console for [**`ssinfra`**](https://github.com/XiaoYuanKLQUEEN/ssinfra) — full **中文 / EN** bilingual reactivity, zero build step, zero external CDN/NPM packages.

![ssinfra UI Workspace Preview](preview/ssinfra_v13_1_user_workspace.png)

---

## What's New in `v16.0`

Built atop the light-mode frosted-glass **Silk Glacial** aesthetic (`agil_studio_v14.*` & `motion_v15.*`), **`v16.0`** introduces [`public/v16_fastslow_lab.css`](public/v16_fastslow_lab.css) and [`public/v16_fastslow_lab.js`](public/v16_fastslow_lab.js), accessible instantly from the **Benchmarks tab** or the floating **`v11 Fast-Slow Stress Lab →`** quick-jump pill:

1. **Interactive v11 Dual-Process Fluid Particle Engine (`<canvas>` 60fps)**
   - **3-Engine Segmented Switcher**:
     - `v10 Baseline` (`YN-9b K× Prefill`: `17.6 ag/s @ K=3`, `5.6 ag/s @ K=8`, `50.4 GB H100`)
     - `Route ① v11-PrefixCache` (`Exact LCP`: `34.8 ag/s @ K=3`, `21.0 ag/s @ K=8`, `JSD 4.69e-6`, `20.7 GB 5090 / 0 OOM`)
     - `Route ② v11-Asymmetric` (`1.7B+9B`: `383.5 ag/s @ K=3 [31.9×]`, `373.2 ag/s @ K=8 [66.5×]`, `val JSD 0.00423`, `Top-1 96.2%`, `20.36 GB`)
   - **Real-Time Cognitive Highway**: Agent packets leave social circles, cruise through the sapphire Fast-S1 express lane, and dynamically arc into the violet-amber Slow-S2 `Qwen3.5-9B` deliberation chamber when triggered.
   - **Interactive Controls**: `⚡ Trigger Policy Shock` (`S2 → 100%`), `🧠 Habituate (hab=2)` (`S2 → 0%`), and stepped Action Menu **`K = 2 / 3 / 5 / 8`** selector updating throughput, latency, and particle velocity live.

2. **Real-Hardware `v9 → v11` Stress Lab (2×2 Pure-SVG Interactive Charts + Hover Tooltips)**
   - **① 4-Stage Fast S1 Throughput & K-Scaling** (LIN/LOG toggle)
   - **② RTX 5090 32GB OOM Elimination & Long-Memory (5,476 chars)**: `291 → 0 OOM`, `30.8 → 20.7 GB`, `16.15s → 6.77s (2.34×)`
   - **③ Route ② 4-Epoch H100 KL Distillation Curve**: `JSD 0.0639 → 0.00423 (−93.4%)`, `Top-1 66.0% → 96.2%`
   - **④ Coordinator 48-Thread HTTP `/v1/status` P99 Drop**: `1,051.6 ms → 118.2 ms (8.9×)`, `140,639` polls, `0` errors
   - **6-Scenario AGIL Validity Pill Strip**: Hover/click any scenario (`med_jev_care`, `info_cascade`, `fin_market_run`, `workplace_org`, `campus_gov`, `market_ticket`) for exact S1/S1.5/S2 lift bars, JSD drop (`71.0%–83.6%`), and cross-card H100↔5090 `JSD ≤ 7.0e-5`.

3. **`SocietyIR v1.1` 7-Phase Deterministic Pipeline & `K1–K8` Kernel Matrix**
   - Auto-pulsing horizontal stepper (`P0 Activate → P1 Observe → P2 Decide → P3 Admit → P4 Resolve → P5 Settle → P6 Publish`) with click-to-inspect micro-popovers.
   - Interactive **`K1–K8`** canonical kernels (plus dashed **`K9–K11`** registered extensions) & **`Seq / Par / GroupBy / Fix`** combinator chips.
   - Live verification badge: `Theorem 1 Schedule-Invariant Merkle Root · 232/232 Linux & Win PASS`.

4. **Plus All Existing v13–v15 Capabilities**
   - Multi-role User / Admin workspaces (RBAC), Living Hero Social Field with click-to-propagate cascades, 3-Tab Playground, AGIL Universal Social Studio, Dispatch Replay, Canary Admission Lab, Counterfactual Forking, Privacy Preview Mode, `⌘K` Command Palette, and CSV/JSON Export.

---

## Companion Repositories

| Repository | Role | URL |
| :--- | :--- | :--- |
| **`ssinfra-ui`** *(this repo)* | Standalone **v16.0** console (`public/`), reverse-proxy launcher (`serve_ui.py`), Nginx template | https://github.com/XiaoYuanKLQUEEN/ssinfra-ui |
| **`ssinfra`** | Coordinator, heterogeneous workers, Route ①/② serving pods, `SocietyIR v1.1` & benchmarks | https://github.com/XiaoYuanKLQUEEN/ssinfra |

> Full REST API contract, CORS/privacy headers & troubleshooting: [`docs/FRONTEND_BACKEND_INTEGRATION.md`](docs/FRONTEND_BACKEND_INTEGRATION.md).

---

## Quickstart & Backend Linkage

### Option A — Recommended: Built-In Reverse Proxy (`serve_ui.py`)

```bash
git clone https://github.com/XiaoYuanKLQUEEN/ssinfra-ui.git
cd ssinfra-ui

# Point at a local or remote ssinfra coordinator
python serve_ui.py --host 0.0.0.0 --port 3000 --backend http://127.0.0.1:9000
```

- Local UI: `http://127.0.0.1:3000`
- Healthcheck: `http://127.0.0.1:3000/healthz`

### Option B — Static Hosting + `?api=` Direct Connection

```bash
cd ssinfra-ui/public
python -m http.server 3000
```

Open `http://127.0.0.1:3000/?api=http://<COORDINATOR_IP>:9000` (persisted in `localStorage['ssinfra_api_base']`).

### Option C — Production Nginx

Use [`nginx.conf.example`](nginx.conf.example) to serve `public/` and proxy `/health`, `/v1/`, `/v2/`, `/v3/`, and `/results/` to your `ssinfra` backend.

---

## Repository Structure

```text
ssinfra-ui/
├── public/
│   ├── index.html                           # Single-page console shell (zero NPM / CDN)
│   ├── agil_studio_v14.css / .js            # AGIL Universal Social Simulation Studio
│   ├── motion_v15.css / .js                 # Living Hero Field & 3-Tab Playground
│   ├── v16_fastslow_lab.css / .js           # v16.0 Particle Highway, 2×2 Stress Lab & SocietyIR v1.1
│   ├── cloud_demo_engine.js                 # Serverless interactive demo scheduler
│   └── results/benchmarks_bundle.json       # Verified v2–v9 + v11_real_hardware_breakthrough bundle
├── serve_ui.py                              # Zero-dep Python static server + reverse proxy
├── nginx.conf.example                       # Production Nginx config template
├── docs/FRONTEND_BACKEND_INTEGRATION.md     # REST API contract & deployment guide
├── preview/ssinfra_v13_1_user_workspace.png # Workspace screenshot
└── README.md
```
