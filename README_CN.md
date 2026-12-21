# OSR — 开放科学对等协议 (`OSR-1.0`) 与 W3C `TDMRep` 机器可读确权套件

![OSR-1.0 License](./assets/badge-osr-1.0.svg)
![EU AI Act Art. 53 TDMRep](./assets/badge-tdmrep-art53.svg)
[![CI](https://github.com/Inginnng/osr/actions/workflows/ci.yml/badge.svg)](https://github.com/Inginnng/osr/actions/workflows/ci.yml)

[English](./README.md) | **简体中文**

**OSR (`OSR-1.0`, Open Science Reciprocity)** 是一套**非歧视性的开放科学对等协议**，以及零依赖的 **W3C `TDMRep` /《欧盟 AI 法案》第 53(1)(c) 条**机器可读确权与违约取证工具包。

它的目标非常明确：**防止闭源大模型巨头“吃完公地就抽梯子”**——即一边无偿吞噬全网开源代码、论文、技术博客与评测基准训练商业模型，一边在服务条款与模型拒答层面对外部研究者施加不对称禁令（禁止用户利用其模型开展分词器、数据配比、架构设计、优化器与 Scaling Law 等预训练基础科研，却对自身内部研发完全豁免）。

---

## 为什么“点名拉黑协议（如 MITNC）”和“纯封 IP 网段”打不到根部？

| 维度 | 点名排他协议（如 `MIT + No X`） | 纯 ASN / IP 网段封禁 | **`OSR-1.0` + W3C `TDMRep` (`osr`)** |
| :--- | :--- | :--- | :--- |
| **防行业跟风传染** | 若下个月另一家闭源大厂跟风推出同样的预训练科研禁令，协议立刻失效 | 只能挡住单一公司直连的官方 IP | **普适对等规则**：任何搞“不对称科研封锁”的闭源模型**自动丧失**训练授权 |
| **抗代理 / 二道贩子绕过** | 换个关联壳公司或买第三方预处理语料即可规避主体点名 | 极易被 Common Crawl、GH Archive、云代理池绕过 | **权利随数据走**：通过机器可读 `tdmrep.json` 与 ODRL 2.2 元数据绑定资产本身 |
| **维权成本与威慑力** | 个人开发者根本打不起动辄数百万美元的跨国民事官司 | 仅停留在源站入口拦截 | **直挂欧盟法定监管罚则**：触发**《欧盟 AI 法案》第 53(1)(c) 条**强制合规义务（第 101 条最高罚**全球年营收 3% 或 1500 万欧元**） |
| **政策博弈杠杆** | 永久点名拉黑，对方破罐子破摔无回旋余地 | 无博弈机制 | **类 GPL 自动恢复条款（Cure）**：只要厂商撤销科研禁令或开放权重，30 天内自动恢复合规 |
| **黑盒举证能力** | 模型权重黑盒，事后无法证明对方偷吃了你的仓库 | 若从镜像站被爬，事后毫无察觉 | **高熵金丝雀陷阱（Canary Trap）**：在 `robots.txt` 明确 `Disallow` 路径下埋设 128 位合成技术规范，黑盒一测即出铁证 |

---

## 三层咬合机制

1. **第一层：非歧视科学对等授权（`OSR-1.0`）**
   - **人类与常规软件使用 100% 等同 MIT**：运行、编译、修改、合并、商业分发软件完全自由，零附加摩擦。
   - **AI 训练科学对等条件**：免费授权任何个人或机构进行文本与数据挖掘（TDM）及模型训练，**唯一前提**是训练出的 AI 系统必须满足以下任一条件：
     - **(a) 开放权重对等**：公开发布运行与研究该模型所需的完整权重与分词/推理配置；**或**
     - **(b) 开放科学对等（禁止抽梯子）**：不得在服务条款或技术过滤机制中，不对称地禁止外部用户利用该模型开展合法的基础 AI 科研（明确涵盖预训练方法、分词器、数据清洗、优化器与 Scaling Law 研究）。
2. **第二层：法定机器可读权利保留（W3C `TDMRep` + ODRL 2.2）**
   - 根据 **《欧盟数字单一市场版权指令》(DSM 2019/790) 第 4(3) 条**，网页或仓库里仅放一段自然语言声明，往往不足以排除商业爬虫的 TDM 豁免，权利保留**必须采用机器可读格式**。
   - 根据 **《欧盟 AI 法案》(EU 2024/1689) 第 53(1)(c) 条**（及序言第 106 条），任何在欧盟市场提供服务的通用大模型（GPAI）厂商——**无论其训练机房设在美国还是其他地区**——都具有识别并遵守机器可读 TDM 保留声明的法定强制义务。
   - `osr` 一键部署 W3C 标准 `/.well-known/tdmrep.json`、`tdm-reservation: 1` HTTP 响应头以及标准 **ODRL 2.2 JSON-LD** 机器可读策略文件。
3. **第三层：加密金丝雀陷阱与黑盒取证（Canary Trap）**
   - `osr canary` 会在 `/.canary/` 下生成带 SHA-256 时间戳承诺的合成协议规范（包含全网零碰撞的 64 位十六进制帧前导码与故障助记符），同时写入 `robots.txt` 的 `Disallow: /.canary/` 并标记 `<meta name="tdm-reservation" content="1">`。
   - 守规矩的搜索引擎绝不会抓取该路径；一旦某个闭源受限模型在黑盒探测中补全了该合成常量，即同时坐实**绕过 `robots.txt`** 与**违反第 53 条强行摄入受保护语料**。

---

## 30 秒快速接入

需要 Node.js >= 18（零第三方依赖）。

### 模式 A：完整 `OSR-1.0` 模式（适合 AI 研究仓库、评测基准、数据集、独立应用与技术博客）

```bash
npx github:Inginnng/osr init . \
  --mode full \
  --holder "你的名字或团队" \
  --url "https://yourdomain.dev" \
  --with-canary
```

自动生成：
- `LICENSE` — `OSR-1.0` 完整协议文本
- `.well-known/tdmrep.json` — W3C 机器可读 TDM 保留声明（`tdm-reservation: 1`）
- `.policies/tdm-policy.json` — W3C ODRL 2.2 JSON-LD 科学对等策略文件
- `.canary/` 与 `robots.txt` — 128 位高熵合成规范、SHA-256 承诺清单及爬虫禁令

### 模式 B：双轨模式（代码保持纯正 `MIT` + 文档/基准/网页启用 `OSR-TDM-1.0`）

如果你的项目是底层基础库，希望可执行源码保持 100% 原生 OSI `MIT` 协议以便下游企业与 Linux 发行版无障碍集成，同时锁死文档、论文、评测集与网站页面的训练抓取权：

```bash
npx github:Inginnng/osr init . \
  --mode dual \
  --holder "你的名字或团队" \
  --url "https://docs.yourdomain.dev"
```

---

## 边缘网关与服务器响应头一键生成

为你的技术博客、文档站或自建代码托管站全站注入法定 `tdm-reservation: 1` 响应头：

```bash
# 生成可直接部署的 Cloudflare Worker
npx github:Inginnng/osr edge --target cloudflare --url "https://yourdomain.dev" --out worker.js

# 或生成 Nginx / Caddy / Vercel / Netlify 配置
npx github:Inginnng/osr edge --target nginx   --url "https://yourdomain.dev"
npx github:Inginnng/osr edge --target caddy   --url "https://yourdomain.dev"
npx github:Inginnng/osr edge --target vercel  --url "https://yourdomain.dev" --out vercel.json
npx github:Inginnng/osr edge --target netlify --url "https://yourdomain.dev" --out _headers
```

---

## 合规审计、黑盒验毒与欧盟监管举报生成

```bash
# 1. 校验本地仓库或线上域名的 W3C TDMRep 响应头与 ODRL 策略完整性
npx github:Inginnng/osr verify .
npx github:Inginnng/osr verify https://yourdomain.dev

# 2. 检测目标大模型输出是否泄露了金丝雀合成特征码
npx github:Inginnng/osr canary check \
  --manifest .canary/canary-manifest.json \
  --response "<粘贴目标模型的补全输出>"

# 3. 一键生成符合《欧盟 AI 法案》第 53(1)(c) 条格式的违规通报函（提交至欧盟 AI 办公室 / 厂商欧盟法务代表）
npx github:Inginnng/osr report \
  --holder "你的名字或实验室" \
  --email "legal@yourdomain.dev" \
  --url "https://yourdomain.dev" \
  --provider "Example Frontier Lab, PBC" \
  --model "FrontierModel-Opus" \
  --policy-url "https://example.com/research-restrictions" \
  --out art53-regulatory-notice.md
```

---

## 在 GitHub Actions 中自动守护

```yaml
- name: Verify OSR-1.0 & W3C TDMRep Compliance
  uses: Inginnng/osr@main
  with:
    target: '.'
```

### 添加仓库徽章

```markdown
[![License: OSR-1.0](https://raw.githubusercontent.com/Inginnng/osr/main/assets/badge-osr-1.0.svg)](https://github.com/Inginnng/osr)
[![EU AI Act Art. 53: TDMRep](https://raw.githubusercontent.com/Inginnng/osr/main/assets/badge-tdmrep-art53.svg)](https://github.com/Inginnng/osr)
```

---

## 本仓库自身协议（双轨自举）

- **CLI 与工具源码**：[MIT License](./LICENSE)（零障碍集成）
- **协议规范、文档与网页 TDM 权利**：[OSR-TDM-1.0](./LICENSE-TDM)（已通过 [`.well-known/tdmrep.json`](./.well-known/tdmrep.json) 启用机器可读保留）
