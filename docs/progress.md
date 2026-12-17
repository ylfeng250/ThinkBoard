# ThinkBoard 项目进度

## 当前状态

- **已完成阶段**：P0 调研与验证 + P1 独立抽取裁剪 + P2 基础白板应用、性能优化与 Cloudflare Pages 上线
- **下一阶段**：P3 自定义节点与素材增强 / P4 语义层与操作 API

---

## 性能压测与核心优化（已完成，2026-12-17）

- 完成三场景（纯 Canvas / 纯 DOM 笔记 / 混合白板）全览压测与 7 项核心优化，已重新部署上线：
  - 纯 Canvas 满帧上限 **1,000 → 5,000 节点**（59.5 FPS / 0.7% 卡顿）；
  - 500 张 DOM 笔记首次挂载 **17.65s → 0.90s（19.6×）**，帧率 41.4 → 56.1 FPS；
  - 1,500 混合节点帧率 **31.1 → 51.7 FPS**，卡顿率 40.3% → 7.6%。
- 详见 [压测对比报告](stress-test.md) 与 [性能优化经验沉淀](perf-playbook.md)。

---

## P1 & P2 独立抽取、风格定制与上线（已完成，2026-12-17）

### 完成了什么
1. **彻底解耦独立抽取**（[vendor/blocksuite/](../vendor/blocksuite/)、[PATCHES.md](../vendor/blocksuite/PATCHES.md)）：
   - 脱离上游 git 关联与 `.cache/`，将裁剪后的 51 个 MIT 核心包纳入自有 `pnpm-workspace.yaml`（总源码约 11 MB）。
   - 剪除 4 处粘连导入，移除 `database`、`data-view`、`table`、`inline-latex`（`katex`/`shiki`）、`inline-comment` 等 22 个无用包。
   - 清空全部 `affine.pro`、`affine.fail`、`affine-worker.toeverything.workers.dev`、`fonts.cdnfonts.com` 外链，实测生产产物 `dist/` 外链扫描 0 命中、运行时外部网络请求为 0。
2. **核心适配层**（[packages/board-core/](../packages/board-core/)）：
   - 封装 `ThinkBoardWorkspace`（IndexedDB 持久化 + 多白板管理）、`mountThinkBoardEditor`（Edgeless / Page 切换 + Light / Dark 响应式主题）、`BoardOps`（防重叠放置的笔记/脑图/沙箱原型/网页卡片/连线操作 + Markdown/PNG 导出）、`buildBoardGraph` / `graphToMarkdownOutline`。
3. **风格定制与 Web 应用**（[apps/web/](../apps/web/)）：
   - 全新 Studio 工作室视觉风格（暖纸白 `#F6F5F1` / 深岩灰 `#111318` + 靛蓝主色 `#4F46E5` 同步覆写 `--affine-*` 变量，毛玻璃悬浮顶栏、可折叠多白板侧栏、右侧实时 AI 语义大纲与原型 HTML 在线编辑器）。
   - 生产构建 `pnpm build` 5.3s 完成，Playwright 端到端验收（多白板新建、刷新恢复、浅/深色切换、大纲面板、0 报错、0 外链请求）全部通过。
4. **GitHub 关联与 Cloudflare Pages 部署**（[scripts/deploy-pages.mjs](../scripts/deploy-pages.mjs)）：
   - 推送至 GitHub 仓库 `ylfeng250/ThinkBoard`，并按本机 `cf` CLI 规范部署到 Cloudflare Pages（`pages.dev`）。

---

## P0 调研与验证（已完成，2026-12-17）

### 完成了什么
1. **源码位置、基线与许可证核实**（[docs/upstream-facts.md](upstream-facts.md)、[NOTICE](../NOTICE)）：
   - 确认 BlockSuite 主开发已于 2024-12-20 并入 `toeverything/AFFiNE` 的 `blocksuite/`；原 `toeverything/blocksuite` 与 npm `@blocksuite/*` 停留在 `0.22.4`（2025-07）。
   - 锁定基线为最新稳定版 tag `v0.27.4`（`b4c8548c09da21b2898443559a5b846f0ccf5dd8`）。
   - **重要修正**：`blocksuite/framework/**` 与 `blocksuite/affine/**` 共 72 个代码包全部为 **MIT** 许可（源码中 0 个 MPL-2.0 文件头），仅 `docs`/`docs-site` 的 `package.json` 仍标 `MPL-2.0`；`packages/backend` 与 `packages/common/native` 为 AFFiNE EE 商业许可，严禁复制。
2. **上游 Playground 跑通**：
   - 使用 `corepack yarn workspaces focus` 安装依赖并启动 `blocksuite/playground`（Vite 7）。
   - 通过 [spike/test/playground-smoke.mjs](../spike/test/playground-smoke.mjs) 自动化验证 edgeless 模式下 note、mindmap、frame、embed-html、bookmark、connector、toolbar 均可正常渲染，无 `pageerror`。
3. **包依赖图与闭包分析**（[tools/dep-graph/analyze.ts](../tools/dep-graph/analyze.ts)、[docs/dep-graph.md](dep-graph.md)、[docs/dep-graph.dot](dep-graph.dot)、[docs/packages.csv](packages.csv)、[docs/third-party.csv](third-party.csv)）：
   - 扫描 73 个工作区包；白名单 46 个 → 闭包 56 个，**零侵入可删 17 个包（619 KB）**。
   - 精确定位了拉入 `database`/`data-view`/`table`/`inline-latex`/`inline-comment` 的 4 处导入点（合计 1,343 KB，解耦后还能彻底去掉 `katex` 与 `shiki`）。
4. **AFFiNE 耦合点清单**（[docs/coupling.md](coupling.md)）：
   - 列出全部外部网络端点（`affine-worker.toeverything.workers.dev`、`cdn.affine.pro`、`fonts.cdnfonts.com`、`api.fxtwitter.com`、`affine.fail` 等）、4 个同组织 npm 包、97 个 DI Service Identifier 注入点、i18n 与 AI 现状。
5. **最小可行验证（Spike）**（[spike/](../spike/)）：
   - 用 `BlockStdScope` + `StoreExtensionManager` / `ViewExtensionManager` + `IndexedDBDocSource` 搭建最小 edgeless 应用。
   - 运行 [spike/test/spike.e2e.mjs](../spike/test/spike.e2e.mjs) **8/8 全部通过**：渲染 edgeless、代码建 note/mindmap/connector/frame/embed-html/bookmark、确认 iframe `sandbox="allow-scripts"`、`MarkdownAdapter` 导出中文 note、实时变更监听生成简化图、刷新页面从 IndexedDB 恢复。
6. **关闭所有 🔍 标记**：已将 [PLAN.md](../PLAN.md) 中全部 🔍 标记根据 `docs/upstream-facts.md` 更新关闭。

### 与原计划的偏差
- **Spike 依赖来源**：原计划 Spike 先用 npm 发布的 `@blocksuite/*`，但实测 npm 停在 `0.22.4`（2025-07），与基线 `v0.27.4` 差 5 个小版本。改为直接通过 `.cache/affine-upstream` 的 `v0.27.4` 工作区源码运行 Spike，验证结果更可靠。
- **许可证**：原假设 BlockSuite 为 MPL-2.0，实测上游已整体采用 MIT（仅 `docs`/`docs-site` 为 MPL-2.0，且 P1 会直接删除），合规成本大幅降低。
- **环境工具**：本机已装 Node `v24.20.0`、`pnpm 12.21.0`、`corepack 0.35.0`（可用 `corepack yarn` 4.18.0），但尚未安装 `git-filter-repo`；P1 开始前需安装 `git-filter-repo`（如 `brew install git-filter-repo`）。

### 遗留问题 / P1 关注点
- P1 启动前安装 `git-filter-repo`。
- P1 决定是否直接剪切 `affine-inline-preset`（移除 `inline-latex`/`inline-comment`，从而摆脱 `katex`/`shiki`）及 `database`/`data-view`/`table` 的 4 处粘连导入（建议先零侵入跑通，再作为独立 patch 裁剪并记入 `vendor/blocksuite/PATCHES.md`）。
- 实测发现脑图节点 `"Frame"` 在默认宽度下断行成 `"Fram\ne"`，且未设坐标的脑图默认落在 `(0,0)` 与 note 重叠；记入 P3/P4 处理。
- 实测 `TestWorkspace` 标为 `@internal / Test only`，P2 需自行实现轻量 `Workspace`。
- `PLAN.md` 第 8 节的 5 项待决策事项（外壳 UI 框架、包管理、桌面端、默认模型、多人协作）可在进入 P1/P2 前确认。
