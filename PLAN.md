# ThinkBoard：基于 BlockSuite 的 AI 友好思考白板 —— 项目规划

> 版本：v0.2（P0 核实后更新）
> 执行环境：当前工作区
> **全部 P0 核实事实见 [docs/upstream-facts.md](docs/upstream-facts.md)、耦合清单见 [docs/coupling.md](docs/coupling.md)、依赖图见 [docs/dep-graph.md](docs/dep-graph.md)。**

---

## 0. 目标与原则

### 0.1 产品目标

一块用来“理顺思路”的无限白板：

- **想到什么写什么**：文本、文档、脑图、图形、连线、手绘随手可加。
- **素材汇集**：图片、文件、网页链接、文本可以直接拖进白板。
- **从点到面发散**：节点之间的关系在白板上可见（连线 + 关系标签）。
- **想法 → 原型**：随时建一个 frame，说出想法 → 生成文本节点 → 连线到 frame → frame 内生成 HTML/图片形式的原型或 PRD。
- **白板即知识库**：一块白板是一组知识，同时也是一种知识的组织方式；多块白板可以互相引用、检索。
- **AI 友好**：内置 AI 和外部 Agent 都能对白板提问、生成节点、修改节点。

### 0.2 优先级原则

1. **人先能用**（P1 体验）：所有能力先保证手动操作顺畅，AI 只是在同一份数据上叠加的能力。
2. **AI 操作语义，不操作像素**：AI 面向“节点、关系、内容”，布局由程序负责。
3. **AI 改动可见、可审、可撤**。
4. **本地优先**：数据默认在本地，可选同步。
5. **可持续维护**：从上游抽取代码时保留同步上游的能力，不做一次性“魔改后失联”。

---

## 1. 为什么是 BlockSuite，以及要注意什么

### 1.1 和需求的匹配度

| 需求 | BlockSuite 现成能力（已核实，基线 `v0.27.4`） |
|---|---|
| 无限白板 | Edgeless 模式（`affine:page` + `affine:surface`） |
| 文档节点 | `affine:note` 块：白板上的一块完整富文本文档，同一份文档还能切到页面模式全屏编辑 |
| 脑图 | Surface 上的 `mindmap` 元素，自带布局与样式 |
| 图形 / 手绘 / 文本 | `shape`、`brush`、`text`、`edgeless-text` |
| 关系连线 | `connector` 元素：可绑定块或元素，可带文字标签 |
| Frame | `affine:frame` 块 |
| 图片 / 文件 | `affine:image`、`affine:attachment` |
| 网页 | `affine:bookmark`（链接卡片）、`affine:embed-iframe`、YouTube / Figma 等嵌入 |
| HTML 原型 | `affine:embed-html`（AFFiNE 的 "Make it real" 就是靠它） |
| 文档互引 | `affine:embed-linked-doc`、`affine:embed-synced-doc` |
| AI 读写内容 | Transformer / Snapshot + `MarkdownAdapter`、`HtmlAdapter`、`PlainTextAdapter` |
| 协作 / 持久化 | 数据模型基于 Yjs；`@blocksuite/sync` 提供 IndexedDB、BroadcastChannel 等数据源 |

### 1.2 必须正视的风险

| 风险 | 说明 | 应对 |
|---|---|---|
| 仓库已并入 AFFiNE | **已核实**：2024-12-20 并入 `toeverything/AFFiNE` 的 `blocksuite/`，原仓与 npm 包停在 `0.22.4`（2025-07） | 已锁定稳定基线 `v0.27.4`（`b4c8548c0`）；P1 用 `git filter-repo` 只抽 `blocksuite/` 并保留历史 |
| 许可证 | **已核实（修正）**：`blocksuite/framework/**` 与 `blocksuite/affine/**` 共 72 个代码包全部为 **MIT**（仅 `docs`/`docs-site` 为 MPL-2.0）；`packages/backend` 与 `packages/common/native` 为 AFFiNE EE 商业许可 | 见 1.3 |
| API 变化频繁 | **已核实**：当前扩展机制为 `StoreExtensionProvider` / `ViewExtensionProvider` + `StoreExtensionManager` / `ViewExtensionManager`（`@blocksuite/affine-ext-loader`） | 锁定基线 `v0.27.4`；在我们和上游之间加一层适配（`board-core`） |
| 技术栈 | Lit Web Components + `@preact/signals-core` + RxJS，不是 React | 编辑器内部用 Lit 写扩展；外壳和侧边面板可以用 React |
| 和 AFFiNE 的耦合 | **已核实**：97 个 DI Service 注入点；外部端点见 [docs/coupling.md](docs/coupling.md)（无 `@affine/*` 包依赖） | P1 逐项替换外链端点并注入自有/空实现 |
| 体积与复杂度 | 73 个工作区包；白名单闭包 56 个，零侵入可删 17 个，微创剪 4 处导入可再删 5 个（含 `data-view`、`katex`、`shiki`） | 白名单 + 依赖闭包裁剪；重依赖改成按需加载 |
| 无头运行 | **已核实**：`@blocksuite/store` 核心不依赖 DOM，但 `@blocksuite/std/gfx` 与 shape 绘制面向浏览器 | Agent 操作先走“浏览器 RPC 桥”，无头化放到后期（见 P6） |

### 1.3 许可证合规清单（MIT + 上游边界）

- [x] 核实上游许可证：`blocksuite/` 代码包全部为 **MIT**（仅 `docs`/`docs-site` 标 `MPL-2.0`，P1 直接删除）。
- [ ] 保留上游 `LICENSE-MIT` 及内嵌第三方库的 `LICENSE` 文件（`perfect-freehand`、`rough` 等 5 处，均为 MIT）。
- [ ] 将 vendored 代码（`vendor/blocksuite/`）与自有代码（`packages/`、`apps/`）分目录存放，方便维护与上游同步。
- [x] 在仓库根目录建立 [NOTICE](NOTICE)，写明来源仓库、基线 tag/commit 与许可边界。
- [ ] **严格禁止**复制 `packages/backend/**` 与 `packages/common/native/**`（AFFiNE EE 商业许可）；`packages/frontend/**` 虽为 MIT，仅作参考、不直接复制，AI 实现自己重写。
- [ ] P1 抽取后对第三方依赖做一次许可证扫描（`license-checker` 或 `pnpm licenses list`）。

---

## 2. 总体架构

```mermaid
flowchart TD
  subgraph Web["apps/web（浏览器）"]
    Shell["应用外壳（React 或 Lit）：白板列表、侧栏、AI 面板"]
    Editor["BlockSuite Edgeless 编辑器（vendor）"]
    Core["board-core：自定义块、元素、工具栏、拖放"]
    Sem["board-semantic：语义图导出、意图级操作 API"]
    AIc["board-ai（客户端）：对话、工具执行、改动审阅"]
    Bridge["agent-bridge：WebSocket RPC 客户端"]
    Shell --> Editor
    Editor --> Core
    Core --> Sem
    AIc --> Sem
    Bridge --> Sem
  end

  subgraph Server["apps/server（Node）"]
    Sync["同步服务：Yjs 更新存储与广播"]
    Blob["Blob 存储：图片、附件"]
    Unfurl["链接预览 + 正文抽取"]
    LLM["LLM 代理（密钥不进浏览器）"]
    RPC["Agent RPC 路由"]
    Index["索引：全文 + 向量"]
  end

  MCP["packages/mcp-server"] --> RPC
  ExtAgent["外部 Agent（Claude Code 等）"] --> MCP
  Editor <--> Sync
  Editor --> Blob
  Core --> Unfurl
  AIc --> LLM
  Bridge <--> RPC
  Sync --> Index
```

### 2.1 仓库结构（目标形态）

```
thinkboard/
├─ vendor/
│  └─ blocksuite/            # 从 AFFiNE 抽出来并裁剪的 BlockSuite（MIT）
│     ├─ framework/          # global, store, std (含 inline), sync
│     └─ affine/             # model, shared, components, ext-loader, foundation, blocks/*, gfx/*, widgets/* …
├─ packages/
│  ├─ board-core/            # 自定义块、元素、扩展注册，上游 API 的适配层
│  ├─ board-semantic/        # 语义图模型、导出导入、意图级操作、自动布局
│  ├─ board-ai/              # 工具定义、提示词、改动审阅（客户端和服务端共用）
│  ├─ agent-bridge/          # 浏览器 ↔ 服务端的 RPC 协议
│  └─ mcp-server/            # 给外部 Agent 用的 MCP Server
├─ apps/
│  ├─ web/                   # Vite 前端
│  ├─ server/                # Node 服务端（Hono / Fastify）
│  └─ desktop/               # （可选）Tauri 外壳
├─ tools/
│  ├─ vendor-sync/           # 和上游对比、cherry-pick 的脚本
│  └─ dep-graph/             # 包依赖闭包分析脚本
├─ docs/
├─ NOTICE
└─ PLAN.md
```

### 2.2 技术选型

| 层 | 选型 | 说明 |
|---|---|---|
| 包管理 | pnpm workspace（或沿用上游 Yarn 4.18 `nodeLinker: node-modules`） | 上游使用 Yarn 4 + `node-modules`（非 PnP），P1 初期沿用或切 pnpm 均平滑 |
| 构建 | Vite + TypeScript project references | **已核实**：BlockSuite 包本身不依赖 AFFiNE 自研 CLI，直接以 `exports -> ./src/*.ts` + `tsc` + Vite 消费 |
| 编辑器 | BlockSuite（Lit） | 自定义块用 Lit 写 |
| 外壳 UI | React 19 + Tailwind（或者全部用 Lit） | 编辑器作为 Web Component 挂到 React 里 |
| 状态 | Yjs（数据）+ signals（视图） | 沿用上游 |
| 自动布局 | elkjs | 用于非脑图的结构；脑图用 BlockSuite 自带布局 |
| AI 调用 | Vercel AI SDK | 工具调用、流式输出、多模型切换 |
| 语音 | Web Speech API → 之后换 Whisper 或其他语音识别服务 | |
| 服务端 | Node + Hono；SQLite（better-sqlite3）存 Yjs 更新；本地磁盘或 S3 存 Blob | |
| 索引 | SQLite FTS5 + sqlite-vec | 跨白板检索、问答 |
| Agent 协议 | MCP（TypeScript SDK） | |
| 测试 | Vitest（单元）+ Playwright（端到端） | |

---

## 3. 数据模型

### 3.1 BlockSuite 原生模型（已核实，基线 `v0.27.4`）

```
Doc（一块白板 = 一个 Doc）
└─ affine:page（根）
   ├─ affine:surface              # 画布容器（Canvas 元素 + Edgeless 子块）
   │   ├─ [Canvas 元素] shape / text / brush
   │   ├─ [Canvas 元素] connector  {source, target, text: Y.Text, mode}
   │   ├─ [Canvas 元素] mindmap    {children: Y.Map<NodeDetail> → 引用 shape, tree, layoutType, style}
   │   ├─ [Canvas 元素] group
   │   ├─ affine:frame   {title: Text, xywh, childElementIds}
   │   ├─ affine:image / attachment / bookmark
   │   ├─ affine:embed-html / embed-iframe / embed-linked-doc / embed-synced-doc
   │   └─ affine:edgeless-text
   └─ affine:note                 # DOM 渲染的富文本文档块（parent: '@root'）
       └─ paragraph / list / code / image …
```

### 3.2 我们新增的块（放在 board-core）

| 块 / 扩展 | 作用 | 实现思路 |
|---|---|---|
| `tb:thought` | “一个想法”：短文本 + 标签 + 来源 | 可以先直接用 `affine:note` 加自定义属性，不够用再独立成块 |
| `tb:source` | 拖进来的素材：网页、文件、文本片段，**同时保存抽取出的正文给 AI 用** | 继承或包一层 bookmark / attachment，加 `extractedText`、`summary` 字段 |
| `tb:prototype-frame` | 原型 frame：带 prompt、生成历史、当前 HTML | frame 里放一个 `embed-html`，frame 上存 `prompt`、`versions[]` |
| connector 关系扩展 | 关系类型：`supports / contradicts / causes / part-of / relates` | 用 connector 的文字标签加自定义属性 `relation` |
| 通用元数据 | 所有节点都可以有 | `tb.meta = { origin: 'human' \| 'ai', aiRunId?, tags[], createdAt }` |

> 原则：**尽量用属性扩展原生块，少新建块类型**。这样 BlockSuite 的工具栏、复制粘贴、导出功能都能继续用。

### 3.3 语义层：BoardGraph（AI 看到的白板）

由 Doc 实时推导出来，不单独存一份：

```ts
type BoardGraph = {
  boardId: string
  title: string
  nodes: Array<{
    id: string                    // 直接用 block id / element id，保持稳定
    kind: 'thought' | 'doc' | 'mindmap-node' | 'shape' | 'text'
        | 'image' | 'file' | 'web' | 'frame' | 'prototype' | 'linked-board'
    title?: string
    content?: string              // Markdown（经 MarkdownAdapter 转换）
    summary?: string              // 内容长时给出摘要
    parent?: string               // 脑图父节点 / frame / group
    tags?: string[]
    origin: 'human' | 'ai'
    bbox?: [x, y, w, h]           // 默认不给 AI，需要时才带上
  }>
  edges: Array<{
    id: string
    from: string
    to: string
    kind: 'connector' | 'mindmap' | 'contains' | 'references'
    relation?: string
    label?: string
  }>
}
```

- 提供三种视图：**完整 JSON**、**Markdown 大纲**（最省 token，适合提问）、**局部子图**（选中节点及其 N 跳邻居）。
- 格式上参考 JSON Canvas，方便以后导入导出 Obsidian Canvas。

### 3.4 意图级操作 API（人用的快捷操作、内置 AI、MCP 共用）

```ts
interface BoardOps {
  // 读
  getGraph(opts?: { view: 'json' | 'outline'; scope?: string[]; hops?: number }): BoardGraph | string
  getNode(id: string): NodeDetail
  search(query: string): NodeRef[]

  // 写（全部在一次事务里执行，并带上 origin='ai' 和 runId）
  addThought(input: { text: string; near?: string; tags?: string[] }): NodeRef
  addDoc(input: { title: string; markdown: string; near?: string }): NodeRef
  addMindmap(input: { root: string; children: Tree; near?: string }): NodeRef
  addChildren(parentId: string, items: string[] | Tree): NodeRef[]
  addSource(input: { url?: string; text?: string; fileId?: string; near?: string }): NodeRef
  link(from: string, to: string, relation?: string, label?: string): EdgeRef
  updateNode(id: string, patch: { text?: string; markdown?: string; tags?: string[] }): void
  removeNodes(ids: string[]): void
  group(ids: string[], title?: string): NodeRef
  createPrototypeFrame(input: { prompt: string; linkFrom?: string }): NodeRef
  regeneratePrototype(frameId: string, instruction?: string): void
  relayout(scope?: string[], algorithm?: 'tree' | 'layered' | 'radial'): void
}
```

关键实现点：
- **位置由程序决定**：`near` 表示“放在某个节点附近”，具体坐标由放置算法计算（找空位；脑图用自带布局；其余用 elkjs）。
- **事务与撤销**：所有写操作在一次 Yjs 事务里完成，transaction origin 设为 `ai:<runId>`。UndoManager 按 origin 分组，“撤销这次 AI 操作”就是一步。
- **审阅**：带 `origin='ai'` 的节点显示高亮描边和“接受 / 拒绝”按钮；接受后把 origin 改成 `human`（或者只清掉高亮标记）。

---

## 4. 分阶段计划

> 时间估算按 1 名熟练前端全职计算；用 AI 编码助手可以压缩，但 P0 和 P1 不建议压缩。

```mermaid
flowchart LR
  P0["P0 调研与验证（1 周）"] --> P1["P1 抽取与裁剪（1.5~2 周）"]
  P1 --> P2["P2 基础白板（2 周）"]
  P2 --> P3["P3 自定义节点与素材（2 周）"]
  P3 --> P4["P4 语义层与操作 API（1.5 周）"]
  P4 --> P5["P5 内置 AI（2 周）"]
  P5 --> P6["P6 MCP 与外部 Agent（1 周）"]
  P6 --> P7["P7 知识层：多白板、检索（2 周）"]
```

---

### P0 调研与验证（已完成 ✅，见 `docs/progress.md`）

**目标**：把所有待核实项变成确定的事实，并用最小成本证明这条路可行。

任务：

1. **确认源码位置和基线**

   ```bash
   git clone --filter=blob:none https://github.com/toeverything/AFFiNE.git affine-upstream
   cd affine-upstream
   ls blocksuite/                        # 确认目录结构
   cat blocksuite/LICENSE* LICENSE*      # 确认许可证
   git log -1 --format='%H %cd' -- blocksuite/
   ```
   同时看一下 `toeverything/blocksuite` 原仓库的 README，确认是否写明已迁移。
   选定一个**基线 commit**（建议用最近一个稳定 release tag 对应的 commit），记到 `NOTICE` 里。

2. **跑通上游 playground**：按 `blocksuite/` 下的 README 或 `package.json` 脚本启动 playground，确认 edgeless 模式下脑图、frame、connector、embed-html、bookmark 都能用。

3. **生成包依赖图**：写 `tools/dep-graph/analyze.ts`，遍历 `blocksuite/**/package.json`，输出：
   - 所有工作区包，以及它们之间的依赖关系（`dependencies` 里的 `workspace:*`）
   - 每个包的第三方依赖和大小
   - 从“必需包白名单”出发计算**依赖闭包**
   - 输出成 Mermaid 或 DOT 图和 CSV

4. **列出和 AFFiNE 的耦合点**：在 `blocksuite/` 里 grep 以下内容，整理成清单：
   - `@affine/`、`@toeverything/` 开头的依赖（主题、图标、pdf 等）
   - `affine.pro`、`/api/worker`、`link-preview`、`image-proxy` 这类网络端点
   - AI 相关的扩展点和占位实现（`ai`、`copilot`）
   - i18n、遥测（`telemetry`、`track`）、特性开关（`FeatureFlag`）

5. **最小可行验证（Spike）**：新建一个空 Vite 项目，**先直接用 npm 上发布的 `@blocksuite/*` 包**（版本和基线对齐），只渲染一个 edgeless 编辑器，并且：
   - 用代码创建一个 note、一个脑图、一条 connector、一个 frame 和一个 embed-html
   - 用 `MarkdownAdapter` 把 note 导出成 Markdown
   - 监听 Doc 变化，打印出简化后的节点和连线
   - 刷新后从 IndexedDB 恢复

**产出**：
- `docs/upstream-facts.md`：源码位置、基线 commit、许可证、包列表、构建方式、扩展机制的真实 API 名称
- `docs/dep-graph.(svg|md)` 和 `docs/coupling.md`
- `spike/` 最小示例

**验收**：Spike 里 5 项都跑通。任意一项跑不通，先在这里解决或者调整方案，不进入 P1。

---

### P1 抽取与裁剪（约 1.5~2 周）

**策略：先整体抽出，再逐步裁剪**（不要一上来就挑包复制）。

1. **抽取（保留 git 历史）**：`git filter-repo --subdirectory-filter blocksuite`，再 `git subtree add --prefix=vendor/blocksuite`。
2. **原样构建通过**：只修构建，不改业务代码。
3. **按白名单裁剪**（以 P0 的依赖图为准）。原则：尽量删整个包，少改文件内部。
4. **替换耦合点**（按 `docs/coupling.md` 逐项处理）：链接预览 → `/api/unfurl`；图片代理 → `/api/image-proxy` 或直连；AI → 空实现；遥测 → 空实现；i18n → 英文 + 中文覆盖；特性开关 → 自有配置。
5. **换成自己的构建方式**：开发阶段用 Vite 源码别名；对外只暴露 `@thinkboard/blocksuite` 入口，业务代码禁止直接引用 vendor 内部路径。
6. **上游同步流程**（`tools/vendor-sync/`）：`sync-check.sh` 只列出保留包的变化；每月评估；vendor 改动用 `// [thinkboard]` 标记并记入 `vendor/blocksuite/PATCHES.md`。

**验收**：vendor 能独立构建且体积/包数明显减少；精简 playground 核心功能可用；搜不到 `affine.pro` 等外部端点；`NOTICE`、`PATCHES.md` 已建立。

---

### P2 基础白板应用（约 2 周）

1. `apps/web` 外壳：白板列表（新建、重命名、删除），点进去就是 edgeless 编辑器。
2. 只开 edgeless 模式；note 块支持“展开为全屏文档”。
3. 持久化：IndexedDB（Doc 数据 + Blob）。
4. 拖放与粘贴：图片 → image；文件 → attachment；URL → bookmark；文本/Markdown → note；HTML → `HtmlAdapter` → note。
5. `apps/server` 最小版：`/api/unfurl`（open-graph-scraper + @mozilla/readability）、`/api/blob`。
6. 导出：PNG、Snapshot JSON、Markdown。

**验收**：连续一周用它整理一个真实主题。

---

### P3 自定义节点与素材增强（约 2 周）

1. 元数据扩展 `tb.meta`。
2. `tb:source` 素材卡片（保存正文和摘要）。
3. 关系连线（关系类型下拉、颜色/线型）。
4. `tb:prototype-frame`（frame + embed-html，`prompt`、`versions[]`；iframe `sandbox="allow-scripts"`，不加 `allow-same-origin`）。
5. 快捷输入（双击输入、脑图 Tab/Enter）。
6. 白板互引（`embed-linked-doc`）。

**验收**：素材、关系、原型 frame 三条核心流程可手动完成。

---

### P4 语义层与操作 API（约 1.5 周）

1. `board-semantic/graph.ts`：Doc → BoardGraph（增量）。
2. `board-semantic/outline.ts`：BoardGraph → Markdown 大纲。
3. `board-semantic/ops.ts`：实现 `BoardOps`。
4. `board-semantic/placement.ts`：`near` 放置 + `relayout`。
5. 撤销分组与审阅 UI。
6. `window.board = ops`。

**验收**：ops 单测全覆盖；BoardGraph 往返测试语义一致。

---

### P5 内置 AI（约 2 周）

服务端 LLM 代理；BoardOps → zod 工具（浏览器端执行）；AI 面板（提问 / 编辑模式）；右键 AI 动作（发散、总结、找关系、整理）；想法 → 原型流程；提示词评测集。

**验收**：“想法 → 原型”不超过 3 次点击；AI 改动一步撤销。

---

### P6 MCP 与外部 Agent（约 1 周）

v1 浏览器 RPC 桥（MCP Server → apps/server → WebSocket → 浏览器 BoardOps）；v2 无头 Store（后期）。

**验收**：Claude Code 通过 MCP 完成“读大纲 → 回答 → 给节点加 3 个子节点”。

---

### P7 知识层：多白板与检索（约 2 周）

服务端 Yjs 同步（SQLite + WS）；索引管道（FTS5 + sqlite-vec）；全局搜索、反向链接、跨白板问答；白板模板。

---

## 5. 横切关注点

- **安全**：HTML 一律沙箱 iframe + CSP；unfurl 防 SSRF；密钥只在服务端；外部 Agent 本地 token 鉴权。
- **性能**：2000 节点 ≥ 50fps；turbo-renderer、视口外 DOM 延迟渲染；重依赖按需加载。
- **中文**：Canvas 文本换行与字体回退；IME 组合输入专项测试。
- **测试**：上游用例子集 + 我们的单测 + Playwright 核心流程；每次同步上游全部跑一遍。

---

## 6. 里程碑与交付物

| 里程碑 | 时间（累计） | 交付物 |
|---|---|---|
| M0 可行性确认 | 第 1 周 | upstream-facts、依赖图、耦合清单、Spike |
| M1 vendor 就绪 | 第 3 周 | 裁剪后能构建的 `vendor/blocksuite` + 同步脚本 |
| M2 自己能用 | 第 5 周 | 基础白板 + 本地存储 + 拖放 |
| M3 思考板 | 第 7 周 | 素材卡片、关系连线、原型 frame（手动） |
| M4 AI 可操作 | 第 8.5 周 | BoardGraph + BoardOps + 审阅 / 撤销 |
| M5 AI 助手 | 第 10.5 周 | AI 面板、右键 AI 动作、想法 → 原型 |
| M6 外部 Agent | 第 11.5 周 | MCP Server + 浏览器桥 |
| M7 知识库 | 第 13.5 周 | 同步、跨白板检索与问答 |

---

## 7. 给执行环境的说明

1. **按顺序执行，P0 必须先完成**。`docs/upstream-facts.md` 和本文冲突时，**以实际情况为准**，并回头更新本文。
2. P0 所有待核实项已全部关闭（见 [docs/upstream-facts.md](docs/upstream-facts.md)）。
3. 对 vendor 代码的任何修改都必须：带 `// [thinkboard]` 注释、记入 `PATCHES.md`、尽量小。
4. 业务代码只能通过 `@thinkboard/blocksuite` 入口引用编辑器能力。
5. 每个阶段结束时更新 `docs/progress.md`。
6. 遇到需要深改上游的情况：默认选在 board-core 里绕开。

---

## 8. 待决策事项

| 事项 | 选项 | 建议 |
|---|---|---|
| 外壳 UI 框架 | React / 纯 Lit | React，编辑器部分保持 Lit |
| 包管理 | 沿用上游 Yarn 4 / 换成 pnpm | P1 先沿用，稳定后再评估 |
| 是否做桌面端 | Web / Tauri | 先做 Web |
| 默认模型 | 按成本和质量 | 可配置 |
| 是否支持多人协作 | 只给自己用 / 多人 | 先单人多设备 |
