# ssinfra-ui — 社会模拟众包算力平台前端（v13.1 · Silk Glacial）

[![Live Demo](https://img.shields.io/badge/Live%20Demo-ssinfra.pages.dev-2563EB)](https://ssinfra.pages.dev)
[![UI Build](https://img.shields.io/badge/UI%20Build-v13.1%20Silk%20Glacial-2563EB)](#视觉与交互亮点)
[![Zero Dependencies](https://img.shields.io/badge/Frontend%20Build-Zero%20NPM%20%2F%20Zero%20CDN-10B981)](#快速启动与后端联动)
[![Backend Repo](https://img.shields.io/badge/Backend%20Infra-ssinfra--infra-0F766E)](https://github.com/XiaoYuanKLQUEEN/ssinfra-infra)

**在线公开演示（Cloudflare Pages 永久免费托管）**：**[https://ssinfra.pages.dev](https://ssinfra.pages.dev)**
- **开箱即用**：内置无服务器交互式演示调度引擎（`public/cloud_demo_engine.js`）与真实 `v9` 论文基准图/数据快照，零冷启动、无需后端即可体验 8 节点异构调度、3 并发推演、社会工坊、反事实分叉、匿名脱敏、金丝雀拦截与 CSV/JSON 导出。
- **随时直连真实后端**：访问 `https://ssinfra.pages.dev/?api=https://<你的ssinfra-infra公网后端>` 即可无缝切换为真实 Python 集群后端。

**`ssinfra-ui`** 是 `ssinfra` 社会模拟众包异构算力平台的**独立前端仓库**，与后端仓库 [**`ssinfra-infra`**](https://github.com/XiaoYuanKLQUEEN/ssinfra-infra) 完全前后端分离，零外部 JS/CSS/CDN 依赖，开箱即用。

![ssinfra v13.1 Silk Glacial 用户工作台预览](preview/ssinfra_v13_1_user_workspace.png)

---

## 前后端仓库对应关系

| 仓库 | 职责 | GitHub 地址 |
|---|---|---|
| **`ssinfra-ui`**（本仓库） | 独立前端控制台（`public/index.html`）、反向代理服务（`serve_ui.py`）、Nginx 模板 | https://github.com/XiaoYuanKLQUEEN/ssinfra-ui |
| **`ssinfra-infra`** | 后端调度大脑、Canary 准入、SCC 积分结算、Merkle 账本与多图切分 API | https://github.com/XiaoYuanKLQUEEN/ssinfra-infra |

> 详细的前后端接口契约、三种联动模式、鉴权/隐私头与排错手册见：[docs/FRONTEND_BACKEND_INTEGRATION.md](docs/FRONTEND_BACKEND_INTEGRATION.md)。

---

## 视觉与交互亮点（`v13.1 · Silk Glacial`）

- **4 层丝绸玻璃动态背景**：5 点柔润冰川丝绸网格 + 建筑感微晶格点阵 + 非对称玻璃折射光弧与 2.4% 光学细噪点 + 光标氛围流光（自动遵循 `prefers-reduced-motion`）。
- **用户视图 / 管理员视图双工作空间（RBAC）**：
  - **用户视图**：聚焦科研主线，开放「算力调度实况」与「公共算力池」透明只读观测（含 SCC 非营利互助激励横幅与首次会话闲置算力互助轻弹框），屏蔽所有停卡/演练/运维入口；动态卡片具备 Hooke 弹簧磁吸微交互。
  - **管理员视图**：`1440×900` & `1280×800` 首屏完整呈现 68/32 等高 **神经调度中枢** + **3 列对齐实时协议事件流**，内置 **Dispatch Replay 时间胶囊回放（支持自动播放）**、**Wire → Synapse 芯片抵达涟漪**，以及对齐后端真实阈值（`A ≤ 0.020 / B ≤ 0.050`）的 **Canary 准入治理实验室**。
- **社会模拟工坊 + 底部图文灵感画廊**：4 标签极简配置器 + 实时社会关系网络预览 + 底部 4 张带定制矢量插画的社会实验灵感卡（一键载入并回顶编辑）+ 一键跳顶唤起 **AI 辅助生成**。
- **实验与反事实分叉 + 实测基准**：3 图同步十字准星、反事实对比条、服务端匿名脱敏隐私模式、全量 CSV/JSON 导出与高清论文图表全屏 Lightbox。
- **完整中英文双语 & 全局 `⌘K` 命令面板**。

---

## 快速启动与后端联动

> **前提**：请先启动后端 [**`ssinfra-infra`**](https://github.com/XiaoYuanKLQUEEN/ssinfra-infra)（例如在 `18080` 端口运行 `python scripts/start_live_demo.py --host 0.0.0.0 --port 18080`）。

### 方式 A：推荐 · 内置同源反向代理启动（零跨域，支持 CSV 导出与图表加载）

```bash
git clone https://github.com/XiaoYuanKLQUEEN/ssinfra-ui.git
cd ssinfra-ui

# 指向本地或远端 ssinfra-infra 后端地址
python serve_ui.py --host 0.0.0.0 --port 3000 --backend http://127.0.0.1:18080
```

- 本机打开：`http://127.0.0.1:3000`
- 局域网 / 云端协作者打开：`http://<前端IP>:3000`
- 健康检查：`http://127.0.0.1:3000/healthz`

### 方式 B：纯静态托管 + `?api=` 跨域直连（GitHub Pages / Netlify / 静态服务器）

`public/index.html` 内置 `API_BASE` 动态绑定机制，配合 `ssinfra-infra` 后端默认开启的 CORS：

```bash
cd ssinfra-ui/public
python -m http.server 3000
```

打开浏览器并传入后端地址（会自动记忆在 `localStorage['ssinfra_api_base']`）：

```text
http://127.0.0.1:3000/?api=http://<后端IP>:18080
```

### 方式 C：生产 Nginx 反向代理

直接使用仓库根目录的 [`nginx.conf.example`](nginx.conf.example)，将 `/` 指向 `public/index.html`，将 `/health`、`/v1/`、`/v2/`、`/v3/`、`/results/` 转发至后端 `18080` 端口。

---

## 仓库目录结构

```text
ssinfra-ui/
├── public/
│   └── index.html                           # 完整 v13.1 Silk Glacial 前端单页（零外部依赖）
├── serve_ui.py                              # 零依赖 Python 静态托管 + 后端反向代理服务
├── nginx.conf.example                       # 生产环境 Nginx 前后端分离反代配置模板
├── docs/
│   └── FRONTEND_BACKEND_INTEGRATION.md      # 前后端联动详细说明与完整 REST API 契约
├── preview/
│   └── ssinfra_v13_1_user_workspace.png     # v13.1 控制台实机预览图
└── README.md
```
