# ssinfra-ui — Living Multi-Scale Social Simulator, RPG Micro-World & Observables Studio (`v26.0`)

<p align="center">
  <a href="https://ssinfra.pages.dev"><img src="https://img.shields.io/badge/Live%20Demo-ssinfra.pages.dev-1D4ED8" alt="Live Demo"/></a>
  <a href="#whats-new-in-v260"><img src="https://img.shields.io/badge/UI%20Build-v26.0%20Editorial%20Glacial-0F172A" alt="UI v26.0"/></a>
  <a href="#quickstart--backend-linkage"><img src="https://img.shields.io/badge/Dependencies-Zero%20NPM%20%2F%20Zero%20CDN-0F766E" alt="Zero Dependencies"/></a>
  <a href="https://github.com/XiaoYuanKLQUEEN/ssinfra"><img src="https://img.shields.io/badge/PersonDB-2026%20N%3D10%2C000%20(9%20Facets)-0369A1" alt="2026 PersonDB"/></a>
  <a href="https://github.com/XiaoYuanKLQUEEN/ssinfra"><img src="https://img.shields.io/badge/Backend%20Repo-ssinfra-0D9488" alt="Backend Repo"/></a>
</p>

**Live Public Demo (Cloudflare Pages)**: **[https://ssinfra.pages.dev](https://ssinfra.pages.dev)**
- **Zero-Setup Exploration**: Ships with real pre-computed `SocietyIR v1.3` traces (`public/data/demo_traces.json` — including real Google Colab Tesla T4 `Qwen/Qwen2.5-3B-Instruct` WonderEcon 156-agent macroeconomy + 3 AGIL worlds), the 5-step Standard Schema Catalog (`public/data/schema_catalog.json`), the **2026 Edition Chinese Full-Facet Synthetic PersonDB** preview slice (`public/data/persona_pool.json` — calibrated to NBS 2025 & NHSA 2025, full `N=10,000` served at `<15 ms` via `serve_ui.py`), and one-click shareable **SocietyIR Primitive Design Handbook** (`public/data/SocietyIR_Primitive_Design_Guide_2026.html` & `.md`).
- **One-Command Local Live Execution**: Run `python serve_ui.py` alongside the sibling [`ssinfra`](https://github.com/XiaoYuanKLQUEEN/ssinfra) repo to unlock live `HTTP 200` `POST /api/societyir/run`, `POST /api/societyir/nl_compile`, `POST /api/societyir/broadcast`, and paginated `N=10,000` `GET /api/personas`.

**`ssinfra-ui`** is the standalone, zero-dependency **Editorial Glacial Ink** web console for [**`ssinfra`**](https://github.com/XiaoYuanKLQUEEN/ssinfra) — full **中文 / EN** bilingual reactivity, zero build step, zero external CDN/NPM packages.

---

## Live Interface Gallery (`v26.0`)

### 1. Full-Bleed Multi-Scale Panorama Hero & Pixar 16-bit Pixel Title Hop
*Edge-to-edge 3-scale zoom diorama (`Macro City → High-Rise Cutaway → Household S1/S2 Mind Stream`) + 16-bit pixel hero stomp-revealing the headline & jumping across sections on scroll.*

![ssinfra v26.0 Full-Bleed Panorama Hero & Pixar Pixel Hop](preview/v26_01_hero_pixar_panorama.png)

### 2. Simulation World: Building Interior Zoom-In & Custom Social-Circle Houses
*Click any crowded building to enter a full-canvas RPG architectural interior (`16` enlarged citizens per page with live thought cards & `1–16 / 88` pagination), rename or add custom social-circle houses live.*

![ssinfra v26.0 Simulation World Interior Zoom & Custom Circle Houses](preview/v26_03_simworld_interior_zoom.png)

### 3. Social-Science Observables & Parallel World A/B Studio
*Publication-grade interactive SVG charts: multi-KPI trajectories with shock markers, Parallel World A vs B causal net effect (`Δ ATE / DiD`), System 1/2 cognitive activation ratio, cross-circle comparison, Lorenz/Gini or Emotion/Stress, Stylized Facts verification & CSV export.*

![ssinfra v26.0 Social-Science Observables & Parallel A/B Studio](preview/v26_04_observables_ab_studio.png)

### 4. 2026 Edition `N=10,000` Full-Facet PersonDB & Honest `?` Provenance Drawer
*Self-curated Chinese synthetic benchmark calibrated `33/33 [OK]` to NBS 2025 (67.89% urbanization, ¥10,150–¥103,778 quintiles), NHSA 2025 (95.0% medical insurance) & 7th Census — 9 sociological facets, 109 columns, instant pagination & external `pid + context` CSV plug-in.*

![ssinfra v26.0 2026 Edition 10,000-Person PersonDB & Provenance Drawer](preview/v26_05_persondb_2026_10k.png)

### 5. Standard Schema Configurator (`K`-Mechanism Hover Cards, 14-Chart Library & Handbook Export) & Pixel Research Workstation

| Standard Schema · Step 4 `K`-Mechanism Hover Cards | Research Workstation · Pixel Citizens Promenade |
| :---: | :---: |
| ![Standard Schema K-Mechanism Hover Cards](preview/v26_06_schema_k_mechanisms.png) | ![Pixel Research Workstation Promenade](preview/v26_02_workstation_pixels.png) |

---

## What's New in `v22.0 → v26.0`

1. **Full-Bleed 3-Scale Hero Backdrop + Pixar 16-bit Pixel Title Hop (`v22_hero_pixel_society.js` + `v25_pixar_title_hop.js`)**
   - `1440×600` edge-to-edge panoramic diorama transitioning seamlessly between `01 宏观城市`, `02 楼宇剖面`, and `03 家庭思维` with interactive hover attribute tooltips and clean top-right breathing room.
   - Hand-crafted 16-bit pixel character runs in from the left, **stomp-reveals** each character of the headline with independent per-letter spring squash/rebound & neighbor chain wobble, hangs off the final glyph, and **follows the user down the page** leaping onto each below-the-fold section heading across a continuous Editorial Glacial atmospheric backdrop.
2. **Simulation World RPG Interior Zoom-In & Custom Social-Circle Houses (`v17_microworld_studio.js`)**
   - Click any house on the map to zoom into an unobstructed full-canvas architectural interior showing enlarged chibi citizens and live readable thought cards (with pagination for crowded circles like 88-agent trading floors).
   - Step 3 custom social circles automatically project onto the map as houses, and users can rename, restyle, or add up to 8 custom social-circle houses live inside the Simulation World.
3. **Social-Science Observables & Parallel A/B Studio (`v23_observables_panel.js`)**
   - Replaces infra-only telemetry in `实验记录与平行对照` with 6 Observable KPI cards + 6 interactive publication-grade SVG charts, live run switching, step-by-step UTF-8 BOM CSV export, and collapsible infra logs.
4. **2026 Edition `N=10,000` PersonDB + Standard Schema Upgrades (`v17_microworld_studio.js` + `serve_ui.py`)**
   - Instant `<15 ms` server-side pagination across 10,000 citizens (9 facets × 109 columns), circular `?` Provenance & 33-row NBS 2025/NHSA 2025 Calibration Drawer, Step 1 world-goal curve guidance, Step 4 instant `K`-mechanism plain-Chinese hover cards + `+ 添加自定义核心机制`, Step 5 4-group 14-chart library + custom NL charts, fixed `v1.1 规律与策略库` Ground-Truth loader, and one-click **`导出原语设计说明`** (`.html` print-to-PDF & `.md`).
5. **Pixel Citizens Research Promenade (`v24_workstation_pixels.js`)**
   - Lively 12-citizen interactive pixel promenade inside `科研工作台` displaying live cluster & simulation status bubbles.

---

## Companion Repositories

| Repository | Role | URL |
| :--- | :--- | :--- |
| **`ssinfra-ui`** *(this repo)* | Standalone **v26.0** console (`public/`), reverse-proxy & local SocietyIR server (`serve_ui.py`), Cloudflare Pages live demo | https://github.com/XiaoYuanKLQUEEN/ssinfra-ui |
| **`ssinfra`** | Heterogeneous compute coordinator, dual-process pods, `SocietyIR v1.3`, 2026 `N=10,000` PersonDB, global benchmark audit & shareable `.docx`/`.md` handbook | https://github.com/XiaoYuanKLQUEEN/ssinfra |

---

## Quickstart & Backend Linkage

```bash
git clone https://github.com/XiaoYuanKLQUEEN/ssinfra.git
git clone https://github.com/XiaoYuanKLQUEEN/ssinfra-ui.git
cd ssinfra-ui

# Launches v26.0 UI + live SocietyIR v1.3 engine + paginated N=10,000 PersonDB
python serve_ui.py --host 127.0.0.1 --port 8770
```

Open `http://127.0.0.1:8770/` (or visit the live zero-setup public demo at **[https://ssinfra.pages.dev](https://ssinfra.pages.dev)**).
