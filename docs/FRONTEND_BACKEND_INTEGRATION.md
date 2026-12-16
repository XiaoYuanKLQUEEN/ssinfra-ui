# ssinfra 前后端分离联动详细说明（`ssinfra-ui` ↔ `ssinfra-infra`）

本文档说明独立前端仓库 [**`ssinfra-ui`**](https://github.com/XiaoYuanKLQUEEN/ssinfra-ui) 与独立后端仓库 [**`ssinfra-infra`**](https://github.com/XiaoYuanKLQUEEN/ssinfra-infra) 的架构分工、3 种联动部署方式、完整 REST API 契约、鉴权与隐私机制，以及联调排错清单。

---

## 1. 整体联动架构

```mermaid
flowchart LR
    U["用户 / 协作者浏览器"] -->|"HTTP(S)"| UI["ssinfra-ui<br/>(public/index.html + serve_ui.py / Nginx)"]
    UI -->|"同源反代 / 跨域 CORS<br/>/v1/* · /v2/* · /v3/* · /results/*"| API["ssinfra-infra<br/>(CoordinatorHTTPServer :18080)"]
    API --> SCH["CoordinatorEngine<br/>调度 / Canary 准入 / SCC"]
    API --> LED["MerkleStateLedger<br/>不可变快照 / 反事实分叉 / 导出"]
    API --> MPX["Multiplex & HubRouter<br/>多图切分 / 拓扑预检"]
    W["异构 Worker 节点<br/>(H100 / 5090 / 910C / A800 / API)"] -->|"出站 HTTP 拉取<br/>POST /v1/workers/register<br/>POST /v1/tasks/pull & submit"| API
```

- **`ssinfra-ui`（纯前端）**：零外部 JS/CSS/CDN 依赖，单页应用 `public/index.html`（`v13.1 Silk Glacial`）+ 轻量零依赖反向代理 `serve_ui.py` + Nginx 模板。
- **`ssinfra-infra`（纯后端）**：零外部核心依赖 Python HTTP REST 调度大脑，提供状态轮询、拓扑预检、实验创建、反事实分叉、节点运维、基准数据与图表静态服务，并原生支持 `CORS` + `OPTIONS` 预检。

---

## 2. 三种联动启动模式

### 模式一：同源反向代理联动（推荐 · 本地开发 / 局域网演示）

前端服务器把所有 API 与图表请求同源转发给后端，**完全免除跨域配置**，支持 CSV/JSON 导出与所有自定义响应头。

```bash
# 终端 1：启动后端 ssinfra-infra（端口 18080）
cd ssinfra-infra
python scripts/start_live_demo.py --host 0.0.0.0 --port 18080 --demo-steps 50

# 终端 2：启动前端 ssinfra-ui 并指向后端（端口 3000）
cd ssinfra-ui
python serve_ui.py --host 0.0.0.0 --port 3000 --backend http://127.0.0.1:18080
```

- 本机打开：`http://127.0.0.1:3000`
- 协作者打开：`http://<前端机器IP>:3000`
- 若后端部署在远端云主机，只需将 `--backend` 改为 `http://<远端后端IP>:18080`。

---

### 模式二：前端静态托管 + 后端 CORS 直连（GitHub Pages / Netlify / OSS）

1. 后端正常启动（已默认开启 `Access-Control-Allow-Origin: *`；生产可设 `SSINFRA_CORS_ORIGIN=https://your-ui.example.com`）：
   ```bash
   SSINFRA_CORS_ORIGIN="*" python scripts/start_live_demo.py --host 0.0.0.0 --port 18080
   ```
2. 前端 `ssinfra-ui/public/index.html` 可直接部署到任意静态托管服务，或本地静态启动：
   ```bash
   cd ssinfra-ui/public
   python -m http.server 3000
   ```
3. 浏览器访问时通过查询参数 `?api=` 绑定后端地址（前端会自动持久化到 `localStorage['ssinfra_api_base']`）：
   ```text
   http://127.0.0.1:3000/?api=http://127.0.0.1:18080
   ```
   > 清除已保存的自定义后端地址只需访问 `?api=`（空值）即可恢复同源模式。

---

### 模式三：生产 Nginx 反向代理 / 后端单端口挂载

- **Nginx 反代**：参考 `ssinfra-ui/nginx.conf.example`，将 `/` 指向 `public/index.html`，将 `/health`、`/v1/`、`/v2/`、`/v3/`、`/results/` `proxy_pass` 到 `http://127.0.0.1:18080`。
- **单端口直接挂载**：若不想额外启动前端进程，可在启动后端时通过 `--ui-html` 或环境变量挂载前端单页：
  ```bash
  python scripts/start_live_demo.py --host 0.0.0.0 --port 18080 --ui-html ../ssinfra-ui/public/index.html
  # 访问 http://127.0.0.1:18080/console
  ```

---

## 3. 鉴权请求头与隐私脱敏契约

前端所有业务请求统一通过 `apiJson(path, opts)` 自动附带以下请求头：

| HTTP Header | 用途 | 默认值 / 来源 |
|---|---|---|
| `X-Join-Key` | 控制平面接入密钥，用于创建实验、分叉、节点运维与并发演示 | 侧边栏「密钥」输入框（演示默认 `ssinfra_demo_2026`，存 `localStorage['ssinfra_join_key']`） |
| `X-Owner-Tokens` | 逗号分隔的匿名实验所有者凭证列表 | 创建匿名实验时由后端返回 `owner_token`，前端存 `localStorage['ssinfra.owner.v1:<sim_id>']` |
| `Content-Type` | JSON 请求体声明 | `application/json` |

**服务端强制匿名隐私闭环**：
- 创建实验时若选择 `visibility: "anonymous"`，后端生成 `public_alias` 与 `owner_token`。
- 其他访客（请求头未携带对应 `owner_token`）拉取 `/v1/status` 与 `/v1/sims/{id}/metrics` 时，后端自动返回 `is_masked: true`，脱敏标题、行动曲线并拒绝导出接口（HTTP `403`）。

---

## 4. 完整 REST API 接口契约表

### 4.1 健康检查与实时状态（2 秒轮询）

| Method | Path | 说明 |
|---|---|---|
| `GET` | `/health` | 服务健康探针，返回 `{ ok, protocol_version }` |
| `GET` | `/v1/status` | **核心全量快照**（前端每 2s 轮询，并缓存 30 帧用于 Dispatch Replay 时间胶囊回放）：返回 `brain_info`、`workers`、`simulations`、`active_leases`、`recent_protocol_events` |
| `GET` | `/v1/scenarios` | 返回内置社会模拟场景清单 |

### 4.2 社会模拟工坊（多图拓扑预检与实验创建）

| Method | Path | 说明 |
|---|---|---|
| `GET` | `/v3/presets` | 获取内置经典场景预设（舆情扩散、金融挤兑、分级诊疗、十万级混合等） |
| `POST` | `/v3/multiplex/preview` | 实时预检 `circles / layers / bridges` 合法性、估算切边比、枢纽数 $\phi$、复杂度 $\Omega^*$ |
| `POST` | `/v1/sims/create` | 创建并调度运行新实验（支持 `public` / `anonymous` 可见性与外部模型 URI） |
| `GET` | `/v3/docs/circle-guide` | 返回社会圈层划定参考 Markdown（`?download=1` 触发 `.md` 文件下载） |

### 4.3 实验详情、反事实分叉与数据导出

| Method | Path | 说明 |
|---|---|---|
| `GET` | `/v1/sims/{sim_id}/metrics` | 获取单实验步级延迟、吞吐率、宏观行为占比、Merkle 区块摘要与 System 1.5 慢思考占比 |
| `POST` | `/v1/sims/{sim_id}/control` | 暂停/恢复实验：`{ "command": "pause" | "resume" }` |
| `POST` | `/v1/sims/fork` | 基于指定不可变 Merkle 区块高度注入反事实政策干预并毫秒级派生对照实验 |
| `GET` | `/v1/sims/{sim_id}/export?format={fmt}` | 真实账本导出：`csv`（宏观演化）、`decisions_csv`（个体决策明细）、`json`（完整包）、`spec`（配置规范） |

### 4.4 算力池与管理员控制平面

| Method | Path | 权限角色 | 说明 |
|---|---|---|---|
| `POST` | `/v1/workers/register` | Worker CLI | 外部算力节点注册并运行 6 探针 Canary 校准（生产默认 `A ≤ 0.020` / `B ≤ 0.050`） |
| `POST` | `/v1/workers/{worker_id}/control` | 管理员视图 | 节点运维：`{ "action": "pause" | "resume" | "stop" | "kill" | "rejoin" }` |
| `POST` | `/v1/demo/spawn_worker` | 管理员视图 | 拉起沙盒硬件画像节点（含漂移异常节点拦截演练） |
| `POST` | `/v2/demo/launch_concurrent` | 管理员视图 | 一键启动 3 并发彩色对照实验（A/B/C） |

### 4.5 实测基准与社区反馈

| Method | Path | 说明 |
|---|---|---|
| `GET` | `/v3/benchmarks` | 返回 `results/v3_infra_benchmark/*.json` 与 `v9_unified_yn9b_shootout_final.json` |
| `GET` | `/results/{subpath}` | 静态返回论文实验高清 PNG 图表（如 `/results/v9_figures/*.png`） |
| `GET` / `POST` | `/v3/feedback` | 读取 / 提交平台改进建议（持久化至 `results/community_feedback.json`） |

---

## 5. 双角色视图映射（RBAC）

前端通过 `用户视图` / `管理员视图` 切换界面能力边界（生产环境仍由后端 `X-Join-Key` 与服务端鉴权兜底）：

| 模块 | 用户视图（`data-role="user"`） | 管理员视图（`data-role="admin"`） |
|---|---|---|
| 首页 | 科研工作台（Launchpad + 磁吸 KPI + 首次会话算力互助弹框） | 直接进入神经调度中枢 |
| Overview | **算力调度实况（只读）**：隐藏并发演示/掉线演练，IP 脱敏 | **神经调度中枢（读写）**：完整演示、掉线演练、回放时间胶囊 |
| Pool | **公共算力池（只读）**：展示 SCC 互助横幅，仅 CLI 接入、节点只读 | **异构算力池（读写）**：隐藏推广横幅，开放 Canary 准入实验室与节点启停 |
| Studio / Experiments / Benchmarks | 完整可用 | 完整可用 |

---

## 6. 联调常见排错清单

1. **顶部状态条显示 `STALE`（红色）**：
   - 检查后端是否已启动且 `curl http://<后端>:18080/health` 返回 `{"ok": true}`。
   - 若使用模式二跨域访问，确认浏览器 URL 带有 `?api=http://<后端>:18080` 且后端未被防火墙拦截。
2. **创建实验或节点操作提示 `401 / Invalid join key`**：
   - 检查左侧栏底部「密钥」输入框是否与后端 `--join-key` 一致（演示模式默认 `ssinfra_demo_2026`）。
3. **「实测基准」页面图表未显示**：
   - 确认后端启动目录包含 `results/v9_figures/` 和 `results/v3_infra_benchmark/`（或通过 `--results-dir` 显式指定）。
4. **反代模式下下载 CSV 导出文件名丢失**：
   - `ssinfra-ui/serve_ui.py` 与后端 CORS 均已透传 `Content-Disposition` 响应头；若使用自定义 Nginx，请勿过滤该响应头。
