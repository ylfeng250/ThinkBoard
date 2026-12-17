# BlockSuite 上游事实核实报告（P0）

> 核实日期：2026-12-17
> 本文档用于关闭 [PLAN.md](../PLAN.md) 中所有 🔍 标记。凡与规划稿原假设冲突之处，**以本文档为准**。

---

## 1. 仓库位置与基线（关闭 🔍）

| 项 | 规划稿原假设 | 实测事实 |
|---|---|---|
| 主开发仓库 | 已并入 `toeverything/AFFiNE` 的 `blocksuite/` 目录 | **确认**。BlockSuite 于 2024-12-20（PR #9213，commit `30200ff86`）并入 `toeverything/AFFiNE` 的 `blocksuite/` 目录。 |
| 原 `toeverything/blocksuite` 仓库 | 不再是主开发仓 | **确认**。该仓库未 archive，但最后一次有效同步停在 `2025-07-07`（PR #9149，`0.22.4`），npm 上的 `@blocksuite/*` 包也停留在 `0.22.4`（2025-07-01 发布），已落后主仓 1 年多。 |
| 选定基线 | 最近稳定 release tag | **`v0.27.4`**（commit `b4c8548c09da21b2898443559a5b846f0ccf5dd8`，2026-08-17）。（注：上游主干最新提交为 `7ef47a509`，对应 `v0.27.5-beta.6` / canary，未出正式版。） |
| P0 Spike 依赖来源 | 先用 npm 发布的 `@blocksuite/*` | **调整**：由于 npm 停在 `0.22.4` 与基线 `v0.27.4` API 差异过大，Spike 直接消费 `.cache/affine-upstream`（checkout `v0.27.4`）中的源码工作区包，确保验证结果与 P1 抽取的真实基线 100% 一致。 |

---

## 2. 许可证核实（重大修正，关闭 🔍）

| 位置 | 实测许可证 | 说明 |
|---|---|---|
| `toeverything/AFFiNE` 根 `LICENSE` | **MIT**（见 `LICENSE-MIT`），除例外目录外 | 根 `LICENSE` 明确写明：仅 `packages/backend` 和 `packages/common/native` 适用 `packages/backend/server/LICENSE`（AFFiNE Enterprise Edition 商业许可），**其余全部目录（含 `blocksuite/` 与 `packages/frontend/`）均为 MIT 许可**。 |
| `blocksuite/**/package.json`（共 74 个） | **72 个为 `MIT`**；仅 `docs`、`docs-site` 2 个为 `MPL-2.0` | `blocksuite/framework/**` 与 `blocksuite/affine/**` 全部源码包均为 **MIT**。全量扫描 `blocksuite/affine` 与 `blocksuite/framework` 源码，**0 个文件含 MPL-2.0 版权头**。 |
| `blocksuite/` 内嵌第三方小库 | 均自带 `LICENSE` 文件（MIT） | `perfect-freehand`、`rough`、`path-data-parser`、`points-on-curve`、`points-on-path` 共 5 处，均为 MIT。 |
| 外部同组织 npm 包 | `@blocksuite/icons`（MIT）、`@toeverything/theme`（MIT）；`@toeverything/pdf-viewer` / `pdfium`（MPL-2.0，仅 playground 用，不在闭包内） | 合规负担显著低于规划稿预期的 MPL-2.0。 |
| `packages/backend` / `packages/common/native` | **AFFiNE EE 商业许可** | **严格禁止复制**。`packages/frontend` 虽为 MIT，仍按规划原则仅作参考、不直接复制。 |

> **对合规清单的影响**：`vendor/blocksuite`（排除 `docs`/`docs-site` 后）为纯 **MIT**，不再有 MPL-2.0 文件级 copyleft 约束；但我们仍保留 `LICENSE-MIT`、内嵌第三方 `LICENSE` 与根目录 [NOTICE](../NOTICE)，且继续将 vendor 与自有代码分目录存放以便维护和上游同步。

---

## 3. 包结构、包管理与构建方式（关闭 🔍）

- **包总数**：`blocksuite/` 下共 **74 个** `package.json`（`analyze.ts` 排除 `docs-site` 后扫描 **73 个**工作区包），目录分层为：
  - `blocksuite/framework/`：`global`、`store`、`std`、`sync`（共 4 个核心包；注意 `inline` 已并入 `std/inline`）
  - `blocksuite/affine/`：`all`（聚合入口 `@blocksuite/affine`）、`model`、`shared`、`components`、`ext-loader`、`foundation`、`rich-text`、`data-view`、`blocks/*`（20 个）、`gfx/*`（11 个）、`inlines/*`（7 个）、`widgets/*`（16 个）、`fragments/*`（4 个）
  - 辅助：`playground`、`integration-test`、`docs`、`docs-site`
- **包管理**：上游使用 **Yarn 4.18.0**（`.yarnrc.yml` 配 `nodeLinker: node-modules`，非 PnP！），`engines.node` 写 `>=22.12.0 <23.0.0`，实测 Node `v24.20.0` 下 `corepack yarn workspaces focus` 与 Vite 运行正常。由于 `nodeLinker: node-modules`，P1 初期沿用 Yarn 4 或直接迁到 pnpm workspace 都很平滑。
- **构建方式**：
  - 根仓的 `yarn affine build`（`tools/cli/src/*.ts`）只服务 AFFiNE 前端/桌面/后端，**BlockSuite 自身不依赖它**。
  - 每个 BlockSuite 包的 `package.json` 直接将 `exports` 指向 `./src/*.ts`（源码级消费），构建脚本仅为 `yarn run -T tsc`（TypeScript project references，见 `blocksuite/tsconfig.json`）。
  - Playground 使用标准 **Vite 7** + `@vanilla-extract/vite-plugin` + `vite-plugin-wasm` 直接编译 TS 源码。P1 可直接用 Vite 源码别名 + `tsc -b` 接管，无需自研构建脚本。

---

## 4. 真实 API 与扩展机制（关闭 🔍）

### 4.1 扩展机制（已演进至 `ext-loader`）
上游当前采用 `StoreExtensionProvider` / `ViewExtensionProvider` + `StoreExtensionManager` / `ViewExtensionManager`（包 `@blocksuite/affine-ext-loader`，聚合导出于 `@blocksuite/affine/ext-loader`）：
- **Store 层**：`new StoreExtensionManager(getInternalStoreExtensions()).get('store')` → 挂到 `workspace.storeExtensions`
- **View 层**：`new ViewExtensionManager(getInternalViewExtensions()).get('edgeless' | 'page')` → 传入 `new BlockStdScope({ store, extensions })`
- **自定义元素注册**：副作用导入 `import '@blocksuite/affine/effects'`
- **渲染编辑器**：无需依赖 `@blocksuite/integration-test` 的 `TestAffineEditorContainer`，直接用 `std.render()` 返回 `<editor-host>` DOM 元素挂入容器即可（已在 Spike 中验证）。

### 4.2 数据模型与块 Flavour 核实（修正规划稿 1.1 / 3.1）
- **根与容器**：`affine:page`（根）→ 子块包含 `affine:surface`、`affine:note`。
- **关键修正**：`affine:frame`、`affine:edgeless-text`、`affine:bookmark`、`affine:embed-html` 等在 Edgeless 下作为 **`affine:surface` 的子块**添加（`parent: ['affine:surface']`），而不是 `affine:page` 的直接子块；`affine:note` 的 `parent` 为 `['@root']`（即 `affine:page`）。
- **全部原生 Block Flavour（24 种）**：
  - 核心与文本：`affine:page`、`affine:surface`、`affine:note`、`affine:paragraph`、`affine:list`、`affine:divider`、`affine:code`、`affine:callout`、`affine:latex`、`affine:edgeless-text`
  - 容器与媒体：`affine:frame`、`affine:image`、`affine:attachment`、`affine:bookmark`、`affine:surface-ref`
  - 表格与数据库：`affine:database`、`affine:table`、`affine:data-view`
  - 嵌入（`createEmbedBlockSchema` 生成）：`affine:embed-html`、`affine:embed-iframe`、`affine:embed-linked-doc`、`affine:embed-synced-doc`、`affine:embed-youtube`、`affine:embed-figma`、`affine:embed-github`、`affine:embed-loom`
- **Surface Canvas 元素（`surface.addElement({ type, ... })`）**：`shape`、`text`、`brush`、`connector`、`mindmap`、`group`。
  - `mindmap`：`children` 为 `Y.Map<NodeDetail>`，通过 `mindmap.tree` 读取树形结构（节点引用底层 `shape` 元素）；且自带 `affine/gfx/mindmap/src/adapter/markdown` 适配器。
  - `connector`：`source` / `target` 绑定块或元素 ID，`text` 为 `Y.Text`（可直接传 string 创建标签）。
  - `affine:frame`：`title`（`Text`）、`xywh`、`childElementIds: Record<string, boolean>`。
  - **通用元数据**：BlockSuite 已内置 `BlockMetaService`（`enable_block_meta: true`），块自带 `meta:createdAt`、`meta:updatedAt`、`meta:createdBy`、`meta:updatedBy`。
  - **Embed HTML 安全**：`affine:embed-html` 源码已默认使用 `<iframe sandbox="allow-scripts" .srcdoc=${htmlSrc}>`，**不含 `allow-same-origin`**（已在 Spike E2E 中断言验证）。

### 4.3 适配器、监听、持久化、导出与性能 API
- **Markdown 导出**：`store.getTransformer()` + `std.provider.get(MarkdownAdapterFactoryIdentifier).get(job)`，调用 `adapter.fromBlockSnapshot({ snapshot: job.blockToSnapshot(model) })` 或 `adapter.fromDoc(store)`。
- **变更订阅**：
  - 块层：`store.slots.blockUpdated`（RxJS `Subject`）
  - 画布元素层：`surface.elementAdded`、`surface.elementUpdated`、`surface.elementRemoved`（RxJS `Subject`）
- **持久化**：`@blocksuite/sync`（导出于 `@blocksuite/affine/sync`）提供 `IndexedDBDocSource`、`IndexedDBBlobSource`、`BroadcastChannelDocSource`、`BroadcastChannelAwarenessSource`、`MemoryBlobSource`、`NoopDocSource`。注意：`TestWorkspace` 标为 `@internal / Test only`，P2 需实现我们自己的轻量 `Workspace`（实现 `Workspace` 接口即可，代码约 200 行，可参考 `test-workspace.ts`）。
- **整板导出 PNG / PDF**：`ExportManager`（位于 `affine-block-surface`）已提供 `exportPng()` 与 `exportPdf()`。
- **空间索引与视口裁剪**：
  - `GfxController` 内置 `GridManager`（`framework/std/src/gfx/grid.ts`），支持 `grid.search(bound)` 空间查询，P4 的 `near` 放置算法可直接复用。
  - Canvas 渲染器内置基于 `grid.search(cullBound)` 的视口裁剪，另提供 `enable_turbo_renderer`（Worker 渲染）与 `enable_dom_renderer` 两个特性开关。
- **脑图快捷键**：`affine/blocks/root/src/edgeless/edgeless-keyboard.ts` 已内置 `Tab`（新增子节点 `mindmap.addNode(node.id)`）与 `Enter`（新增兄弟节点 `mindmap.addNode(parent.id, currentNode.id, 'after')`）。

### 4.4 无头运行（Node 环境，关闭 🔍）
- `@blocksuite/store` 核心数据层不强依赖 DOM（仅 `index.ts` 有 `typeof window !== 'undefined'` 保护）。
- 但 `@blocksuite/std/gfx`（如 `gfx/keyboard.ts` 调用 `document.addEventListener`）及 `affine-model` 中的 shape 绘制 API（引用 `CanvasRenderingContext2D` 类型/方法）面向浏览器环境。
- **结论确认**：P6 外部 Agent 优先采用**方案 v1（浏览器 RPC 桥）**完全合理；后期 v2 无头化时，仅加载 `store` + Yjs 层或配 `happy-dom` 即可。

---

## 5. 依赖闭包与裁剪潜力

由 [tools/dep-graph/analyze.ts](../tools/dep-graph/analyze.ts) 跑出的结果（详见 [dep-graph.md](dep-graph.md)）：

- 全部工作区包：**73 个**（2,545 个源码文件，7,385 KB）
- 白名单：**46 个**；依赖闭包：**56 个**（2,152 个源码文件，6,766 KB）
- **零改动可直接删除**：**17 个包**（393 个源码文件，619 KB）
- **微创解耦（4 处导入）后可再删**：`affine-block-database`（159 KB）、`data-view`（1,028 KB）、`affine-block-table`（115 KB）、`affine-inline-latex`（27 KB）、`affine-inline-comment`（14 KB），合计再减 **5 个包 / 413 个文件 / 1,343 KB**（总计删减约 26.5% 源码，并彻底移除 `katex` 与 `shiki` 重依赖）。

---

## 6. 上游 Playground 与 P0 Spike 验证结果

1. **上游 Playground**：在 `v0.27.4` 上启动 `vite --port 5173`，运行 [spike/test/playground-smoke.mjs](../spike/test/playground-smoke.mjs)，edgeless 模式下 note、mindmap、frame、embed-html、bookmark、connector、toolbar 全部正常渲染，无 `pageerror`（截图：[playground-edgeless.png](assets/playground-edgeless.png)）。
2. **P0 Spike（[spike/](../spike/)）**：脱离 `TestAffineEditorContainer`，仅用 `BlockStdScope` + `IndexedDBDocSource` 搭建最小 edgeless 白板，运行 [spike/test/spike.e2e.mjs](../spike/test/spike.e2e.mjs) **8/8 全部通过**：
   - 渲染 edgeless 编辑器
   - 代码创建 note / mindmap / connector / frame / embed-html / bookmark 且全部在 DOM 渲染
   - 验证 `embed-html` iframe `sandbox="allow-scripts"`（无 `allow-same-origin`）
   - `MarkdownAdapter` 将中文 note 正确导出为 Markdown
   - 订阅 Doc/Surface 变更生成简化节点与边图，且实时新增 shape 触发监听
   - 刷新页面后从 IndexedDB 完整恢复（含刷新前新增的 `live shape`）
   - 截图：[spike-fresh.png](assets/spike-fresh.png)、[spike-restored.png](assets/spike-restored.png)
   - **顺带捕获到 1 个真实中文/布局小瑕疵**：脑图节点 `"Frame"` 在默认宽度下断行成了 `"Fram\ne"`，且未设位置的脑图默认叠在 `(0,0)` 与 note 重叠——印证了 P4 放置算法与第 5.3 节文本换行检查的必要性。
