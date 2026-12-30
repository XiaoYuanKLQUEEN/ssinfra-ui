# ssinfra-ui — Living Multi-Scale Social Simulator, RPG Micro-World & Observables Studio (`v27.0`)

<p align="center">
  <a href="https://ssinfra.pages.dev"><img src="https://img.shields.io/badge/Live%20Demo-ssinfra.pages.dev-1D4ED8" alt="Live Demo"/></a>
  <a href="#whats-new-in-v220--v270"><img src="https://img.shields.io/badge/UI%20Build-v27.0%20Editorial%20Glacial-0F172A" alt="UI v27.0"/></a>
  <a href="#quickstart--backend-linkage"><img src="https://img.shields.io/badge/Dependencies-Zero%20NPM%20%2F%20Zero%20CDN-0F766E" alt="Zero Dependencies"/></a>
  <a href="https://github.com/XiaoYuanKLQUEEN/ssinfra/blob/main/societyir/personas/DATASET_CARD.md"><img src="https://img.shields.io/badge/CN--Personas-v5.0%20Nemotron%20Aligned%20(31%20Provinces)-0369A1" alt="CN-Personas v5.0"/></a>
  <a href="https://github.com/XiaoYuanKLQUEEN/ssinfra"><img src="https://img.shields.io/badge/Backend%20Repo-ssinfra-0D9488" alt="Backend Repo"/></a>
</p>

**Live Public Demo (Cloudflare Pages)**: **[https://ssinfra.pages.dev](https://ssinfra.pages.dev)**
- **Zero-Setup Exploration**: Ships with real pre-computed `SocietyIR v1.3` traces (`public/data/demo_traces.json` — including real Google Colab Tesla T4 `Qwen/Qwen2.5-3B-Instruct` WonderEcon 156-agent macroeconomy + 3 AGIL worlds), the 5-step Standard Schema Catalog (`public/data/schema_catalog.json`), **`SSInfra-CN-Personas-2026 v5.0`** preview slice (`public/data/persona_pool.json` — Nemotron-Personas aligned across all **31 GB/T 2260 provinces**, **GB/T 4754 industries**, **6 multi-angle narrative slices**, **135 columns**, `35/35 [OK]` NBS 2025 & NHSA 2025 calibration), and an interactive in-UI + printable **SocietyIR Visual Handbook** (`public/data/SocietyIR_Primitive_Design_Guide_2026.html` & `.md`).
- **One-Command Local Live Execution**: Run `python serve_ui.py` alongside the sibling [`ssinfra`](https://github.com/XiaoYuanKLQUEEN/ssinfra) repo to unlock live `HTTP 200` `POST /api/societyir/run`, `POST /api/societyir/nl_compile`, `POST /api/societyir/broadcast`, and paginated `N=10,000` `GET /api/personas` & `GET /api/personas/<pid>`.

**`ssinfra-ui`** is the standalone, zero-dependency **Editorial Glacial Ink** web console for [**`ssinfra`**](https://github.com/XiaoYuanKLQUEEN/ssinfra) — full **中文 / EN** bilingual reactivity, zero build step, zero external CDN/NPM packages.

---

## Live Interface Gallery (`v27.0`)

### 1. Standard Schema · 16-bit Pixel Mentor Guide & Inline Good vs Bad Examples
*Entering Standard Schema greets researchers with a live 16-bit pixel mentor animation, 30-second red/green Good vs Bad comparison cards, and 1-click fill.*

![ssinfra v27.0 Standard Schema Pixel Mentor & Good vs Bad Guide](preview/v27_01_pixel_guide_schema.png)

### 2. Interactive Visual Handbook (`《SocietyIR 社会原语图文使用手册》`)
*4-tab zero-JSON beginner handbook with step-by-step Red vs Green examples, 3 interdisciplinary recipes, and 1-click load directly into the configurator.*

![ssinfra v27.0 Interactive Visual Handbook](preview/v27_02_handbook_good_bad.png)

### 3. `SSInfra-CN-Personas-2026 v5.0` (Nemotron-Personas Aligned · 31 Provinces · 135 Columns)
*Authoritative Chinese synthetic population benchmark: 31 GB/T 2260 provinces, GB/T 4754 industries, 6 multi-angle narrative persona slices, structured skills/hobbies/career goals + 35/35 NBS 2025/NHSA 2025 calibration, 6,088 households & OCEAN/Prospect-Theory priors.*

![ssinfra v27.0 SSInfra-CN-Personas-2026 v5.0 Nemotron Aligned](preview/v27_04_persondb_nemotron_v5.png)

### 4. Interactive Social-Science Observables & Parallel World A/B Studio
*Click any run's `观测指标` button or any of the 6 KPI cards to jump smoothly with focus pulse directly to the corresponding causal ATE/DiD, S1/S2 cognition, or Gini/Emotion SVG chart.*

![ssinfra v27.0 Interactive Observables & Parallel A/B Studio](preview/v27_03_observables_interactive.png)

### 5. Full-Bleed Multi-Scale Panorama Hero, Pixar Pixel Hop & RPG Building Interior Zoom

| Full-Bleed 3-Scale Panorama Hero & Moving Optical Lens Entry | Simulation World · RPG Building Interior Zoom & Custom Circle Houses |
| :---: | :---: |
| ![v26.0 Hero Panorama](preview/v26_01_hero_pixar_panorama.png) | ![v26.0 Sim World Interior Zoom](preview/v26_03_simworld_interior_zoom.png) |

---

## What's New in `v22.0 → v27.0`

1. **Moving Optical Lens Entry + 16-bit Pixel Mentor Guide & 4-Tab Visual Handbook (`v27_lens_and_guide.js/.css`)**
   - Clicking **「进入科研工作台」** launches a ~520ms GPU-accelerated **moving optical lens & spring iris pop-through** from the exact pointer click coordinate into the live console.
   - Entering **「标准原语配置」** launches a Retina **16-bit pixel mentor animation** guiding beginners to the **4-tab Interactive Visual Handbook** featuring **✅ 好例子 vs ❌ 坏例子** for all 5 steps and 1-click auto-fill recipes.
2. **`SSInfra-CN-Personas-2026 v5.0` — Nemotron-Personas Aligned Chinese Authoritative PersonDB (`135` Columns, `31` Provinces)**
   - Absorbs NVIDIA `Nemotron-Personas`' multi-angle narrative organization (**6 life-sphere narrative slices** + `skills_and_expertise`, `hobbies_and_interests`, `career_goals_and_ambitions`, `cultural_background`) + official **GB/T 2260 (31 provinces)** & **GB/T 4754-2017 industries**, while keeping `35/35 [OK]` NBS 2025/NHSA 2025 calibration, 6,088 households, and quantitative OCEAN/Prospect-Theory priors.
3. **Interactive Observables Studio (`v23_observables_panel.js`)**
   - Clicking `观测指标` / `正在观测 ↓` or any of the 6 KPI cards smoothly scrolls to, switches, and focus-pulses the target chart (`Macro KPI`, `A/B ATE/DiD`, `S1/S2 Cognition`, `Gini / Emotion`), with step-by-step CSV & full Trace JSON export.
4. **Full-Bleed 3-Scale Hero Backdrop + Pixar 16-bit Pixel Title Hop + RPG Interior Zoom (`v22–v26`)**
   - `1440×600` edge-to-edge panoramic diorama (`01 宏观城市 → 02 楼宇剖面 → 03 家庭思维`), Pixar stomp-reveal pixel hero following scroll across headings, 12-citizen workstation promenade, and clickable RPG building interior zoom with live custom social-circle houses.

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
