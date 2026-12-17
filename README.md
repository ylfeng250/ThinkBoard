# ThinkBoard

独立部署、本地优先、AI 友好的无限思考白板。

基于从 BlockSuite（MIT）抽取并裁剪后的独立内核（`vendor/blocksuite`，零外部 AFFiNE 依赖），提供：

- **多白板本地工作区**：基于 Yjs + IndexedDB 持久化，刷新不丢
- **双模式编辑**：无限白板（Edgeless）与全屏文档（Page）一键切换
- **一键语义插入**：笔记卡片、思维导图、沙箱 HTML 原型 Frame（`sandbox="allow-scripts"`）、网页素材卡片
- **实时 AI 语义大纲**：右侧面板实时生成结构视图、Markdown 大纲与 `BoardGraph` JSON，支持一键复制与在线编辑原型 HTML
- **浅色 / 深色工作室主题**与 PNG / Markdown / JSON 导出

## 本地开发与构建

```bash
pnpm install
pnpm dev       # 本地开发 http://localhost:5180
pnpm build     # 生产构建到 dist/
pnpm deploy    # 使用 cf CLI 部署到 Cloudflare Pages
```

## 仓库结构

- `vendor/blocksuite/` — 裁剪后的 51 个独立 BlockSuite 包（MIT，改动记录见 [PATCHES.md](vendor/blocksuite/PATCHES.md)）
- `packages/board-core/` — ThinkBoard 核心适配层（扩展注册、IndexedDB 工作区、`BoardOps`、`BoardGraph`）
- `apps/web/` — React 19 + Vite 前端应用
- `scripts/deploy-pages.mjs` — 基于 `cf` CLI 的 Cloudflare Pages 部署脚本
- `docs/` — P0 核实报告、依赖图、耦合清单、压测报告与 [性能优化经验沉淀](docs/perf-playbook.md)
