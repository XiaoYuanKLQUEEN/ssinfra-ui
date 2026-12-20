# ssinfra 社会圈层划定与多图任务配置参考规范（v3.0）

> 本文档面向提交社会模拟任务的研究者与平台用户，系统说明如何在 `ssinfra` 众包算力平台上划定**社会圈层（Social Circles）**、定义**多图互联拓扑（Multiplex Graph DSL）**、配置**异构模型与数据集**，并提供 4 套可直接导入平台的标准 JSON 模板。

---

## 一、社会圈层划定的四个核心维度

在真实社会模拟中，不同人群的信息获取渠道、理性思考深度与从众敏感度存在本质差异。建议研究者按以下 4 个正交维度划定圈层，以避免 LLM 模拟常见的“方差坍缩（平均人效应）”：

| 圈层编码 (`circle_id`) | 典型现实群体 | 建议人口占比 | 快/慢思考阈值 ($\tau_{\text{ent}}$) | 冲击慢思考权重 ($\gamma$) | 默认社交拓扑特征 | 典型推荐归属图层 |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| `doctor_circle` | 专业医生 / 行业专家 | `5%–10%` | `0.84`（高审慎） | `0.62` | 高同质专业小群 + 跨圈辟谣桥接 | `workplace_network` + `private_circle` |
| `institutional_anchor` | 机构投资者 / 权威官方 | `3%–8%` | `0.84`（高审慎） | `0.60` | 强信息源 / 超级大 V 锚点 | `public_superhub_media` + `workplace_network` |
| `community_kol` | 社区意见领袖 / 头部大 V | `0.2%–2%` | `0.85`（高活跃） | `0.58` | 幂律超级节点（自动走 `LocalHubMirror`） | `public_superhub_media` → 全网广播 |
| `urban_whitecollar` | 城市白领 / 中产职场 | `25%–35%` | `0.88`（中等审慎） | `0.55` | 职场 + 家庭双圈层重叠 | `workplace_network` + `private_circle` |
| `middle_household` | 普通城镇居民家庭 | `25%–35%` | `0.89`（常规均衡） | `0.52` | 强社区邻里小世界 | `private_circle` |
| `elderly_wechat` | 银发社交群 / 高恐慌敏感群 | `12%–20%` | `0.94`（强直觉快思考） | `0.42` | 封闭高密度私域群，易受大 V 情绪传导 | `private_circle` + 接收 `public_superhub_media` |
| `rural_village` | 乡村/县域基层群体 | `10%–20%` | `0.93`（强熟人从众） | `0.44` | 强血缘/地缘小世界，弱公域弱连接 | `private_circle` |
| `leveraged_retail` | 高杠杆散户 / 焦虑储户 | `8%–15%` | `0.92`（情绪波动大） | `0.46` | 高频追热点，易触发羊群挤兑 | `public_superhub_media` + `private_circle` |

### 圈层划定实操原则
1. **保持群体方差**：至少划定 **3–5 个差异化圈层**，不要把所有 Agent 设为相同画像；同一圈层内部通过 `risk_tolerance`、`trust_official`、`media_literacy` 设置合理的高斯/均匀方差。
2. **显式标出跨圈“桥梁角色”**：现实中谣言辟谣或政策落地主要靠少数跨圈桥梁（如同时在专业职场图与家庭微信群里的 `doctor_circle` / `community_kol`），建议在 `bridges` 中将桥梁比例设在 `5%–15%`。
3. **超级大 V 与普通人分层**：当某类公域账号粉丝覆盖率 $> 5\%$ 或度数 $> 64$ 时，在 `layers` 中声明为 `scale_free_hub`，`ssinfra v3` 会自动将其剥离为只读 `LocalHubMirror`（跨公网流量从 $O(d_{\text{hub}})$ 降至 $O(M)$），并为其开启独立 VIP 慢思考推理通道。

---

## 二、多图与跨图桥接声明规范（Multiplex DSL Schema）

平台支持通过极简 JSON 声明任意数量的子图及其跨图连接，底层 `Weighted Multiplex Folding` 切分器会自动按通信权重 $w(u,v) = \sum_g f_g b_g \mathbb{I}[(u,v)\in E_g]$ 将高频强圈层锁在同一算力节点内：

```json
{
  "sim_id": "custom_public_opinion_v3",
  "domain": "info_cascade",
  "num_agents": 3200,
  "total_steps": 60,
  "model_source": {
    "type": "builtin",
    "model_id": "YN-9b-Generalist-Final",
    "slow_backbone": "Qwen/Qwen3.5-9B",
    "external_hf_or_github_url": ""
  },
  "memory_policy": {
    "mode": "v3_shard_local_3tier",
    "l1_window": 4,
    "l2_surprise_threshold": 0.75,
    "l3_consolidate_every": 20,
    "shared_public_event_dedup": true
  },
  "circles": [
    {"circle_id": "community_kol", "ratio": 0.01, "tier": "tier2_slow", "tau_ent": 0.85},
    {"circle_id": "doctor_circle", "ratio": 0.09, "tier": "tier1_sys15", "tau_ent": 0.84},
    {"circle_id": "urban_whitecollar", "ratio": 0.40, "tier": "tier1_sys15", "tau_ent": 0.88},
    {"circle_id": "elderly_wechat", "ratio": 0.30, "tier": "tier1_sys15", "tau_ent": 0.94},
    {"circle_id": "rural_village", "ratio": 0.20, "tier": "tier0_rule", "tau_ent": 0.93}
  ],
  "layers": [
    {
      "name": "private_circle",
      "topology": "community_small_world",
      "num_communities": 32,
      "intra_degree": 8,
      "inter_degree": 1,
      "interaction_freq": 1.0,
      "msg_bytes": 160
    },
    {
      "name": "workplace_network",
      "topology": "community_small_world",
      "num_communities": 16,
      "intra_degree": 5,
      "inter_degree": 1,
      "interaction_freq": 0.6,
      "msg_bytes": 140
    },
    {
      "name": "public_superhub_media",
      "topology": "scale_free_hub",
      "hub_count": 8,
      "hub_follower_ratio": 0.25,
      "intra_degree": 2,
      "interaction_freq": 0.85,
      "msg_bytes": 220
    }
  ],
  "bridges": [
    {
      "name": "work_to_family_spillover",
      "src_layer": "workplace_network",
      "dst_layer": "private_circle",
      "bridge_type": "role_bridge",
      "bridge_ratio": 0.12,
      "edges_per_bridge": 3,
      "interaction_freq": 0.50,
      "msg_bytes": 150
    },
    {
      "name": "kol_media_to_private_groups",
      "src_layer": "public_superhub_media",
      "dst_layer": "private_circle",
      "bridge_type": "broadcast_channel",
      "bridge_ratio": 0.06,
      "edges_per_bridge": 4,
      "interaction_freq": 0.75,
      "msg_bytes": 192
    }
  ]
}
```

---

## 三、外部模型与数据集导入规范

用户不仅可使用平台内置的双系统冠军基座 `YN-9b-Generalist-Final`，还可通过配置字段直接导入外部资产：
- **Hugging Face 模型 / LoRA 权重**：填写 `https://huggingface.co/<org>/<repo>`，外部算力节点在通过 Qualify 校验后自动拉取并挂载；
- **GitHub 场景代码 / 数据集仓库**：填写 `https://github.com/<org>/<repo>`，支持导入自定义人设表（JSONL/CSV）与外部干预脚本；
- **三层混合算力配比（3-Tier Hybrid）**：可在 `circles` 中为不同圈层指定 `tier2_slow`（核心大 V / 机构）、`tier1_sys15`（快慢双系统核心人群）或 `tier0_rule`（向量化十万~千万级背景群体），实现精度与规模的帕累托最优。

---

## 四、外部众包算力接入与准入校验规范

外部机器（NVIDIA GPU / 华为昇腾 910C / AMD ROCm / 商业 API）只需提供公网 IP 与端口转发地址即可发起注册：
1. **注册信息**：节点名称、公网 IP + 端口、卡型/显存、精度（`bf16` / `fp16` / `int8`）、推理引擎（`s2mas-pytorch` / `vllm` / `vllm-ascend` / `mindie` / `openai-api`）；
2. **类区块链准入考卷（Qualify Gate）**：平台下发 6 条确定性金丝雀探针，实时核验与参考节点的分布散度（Base-2 `JSD`）及 Tokenizer 动作锚点对齐：
   - `mean_jsd ≤ 0.02` → **Grade A（高信任主力节点，优先承接核心慢思考与关键圈层）**；
   - `0.02 < mean_jsd ≤ 0.08` → **Grade B（受限节点，仅承接高容错外围分片并提高抽检比例）**；
   - `mean_jsd > 0.08` 或锚点错位 → **REJECT（自动拒收入池，防止劣质/篡改节点污染宏观社会涌现）**。
