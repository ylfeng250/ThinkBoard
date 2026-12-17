# ThinkBoard

> 独立部署、本地优先、AI 友好的无限思考白板。

[![Live Demo](https://img.shields.io/badge/Live%20Demo-thinkboard--e2p.pages.dev-4F46E5?style=for-the-badge&logo=cloudflarepages&logoColor=white)](https://thinkboard-e2p.pages.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge)](vendor/blocksuite/LICENSE)

👉 **在线体验地址**：[**https://thinkboard-e2p.pages.dev**](https://thinkboard-e2p.pages.dev) （纯前端本地优先，数据自动保存在浏览器 IndexedDB，打开即用）

---

## 界面预览

### 浅色工作室画布（全新底部工具坞 + 右下角缩略图导航）

![ThinkBoard 浅色模式主界面](docs/assets/minimap-light.png)

### 深色模式

![ThinkBoard 深色模式主界面](docs/assets/minimap-dark.png)

### 底部工具浮层 & 右侧实时 AI 语义大纲

| 极简工具坞（图形 / 连线 / 画笔浮层） | 实时 AI 语义大纲（结构 / Markdown / JSON） |
|---|---|
| ![工具浮层](docs/assets/dock-popover.png) | ![AI 语义大纲](docs/assets/app-outline.png) |

---

## 核心特性

- **独立轻量化内核**：裁剪并优化后的 51 个独立核心包（[vendor/blocksuite](vendor/blocksuite/PATCHES.md)），纯静态即可独立部署。
- **原创工作室风格界面**：
  - 底部极简悬浮工具坞（选择、抓手、文本、笔记、图形、连线、画笔/荧光笔、橡皮、Frame、脑图、原型、链接），支持键盘快捷键双向同步。
  - 右下角可收起**画布缩略图导航**，点击跳转、拖拽平移、一键定位全局，大图不再迷路。
  - 浅色 / 深色双主题无缝联动画布与外壳。
- **想法 → 原型**：一键创建 Frame + 沙箱 HTML 原型（`sandbox="allow-scripts"`，无同源权限），支持在侧栏在线修改 HTML 实时预览。
- **AI 友好语义层**：右侧大纲面板实时将白板结构转为结构视图、Markdown 大纲与 `BoardGraph` JSON，一键复制给外部 AI。
- **多白板本地持久化**：基于 Yjs + IndexedDB，支持新建、重命名、删除、白板/文档双模式切换，以及导出 Markdown / JSON / PNG。
- **深度性能优化**：针对大规模节点修复了 O(N²)/O(N³) 挂载与渲染瓶颈，纯 Canvas 全览满帧上限达 **5,000 节点（59.5 FPS）**，500 张富文本 DOM 笔记首次挂载 **0.90s**（详见 [压测对比报告](docs/stress-test.md) 与 [性能优化经验沉淀](docs/perf-playbook.md)）。

---

## 本地开发与部署

```bash
pnpm install
pnpm dev       # 本地开发 http://localhost:5180
pnpm build     # 生产构建到 dist/
pnpm preview   # 本地预览生产包 http://localhost:4173
pnpm deploy    # 使用 cf CLI 部署到 Cloudflare Pages
```

运行本地压力测试：

```bash
pnpm preview
node scripts/stress-test.mjs
```

---

## 仓库结构

- `vendor/blocksuite/` — 裁剪并优化后的 51 个独立 BlockSuite 核心包（MIT，补丁清单见 [PATCHES.md](vendor/blocksuite/PATCHES.md)）
- `packages/board-core/` — ThinkBoard 核心适配层（扩展注册、IndexedDB 工作区、`BoardOps`、`BoardGraph`、工具与缩略图控制器）
- `apps/web/` — React 19 + Vite 前端应用（工作室顶栏、侧栏、底部 Dock、缩略图导航、AI 语义大纲）
- `scripts/` — Cloudflare Pages 部署脚本（`deploy-pages.mjs`）与本地压测脚本（`stress-test.mjs`）
- `docs/` — [项目规划](PLAN.md)、[上游核实报告](docs/upstream-facts.md)、[依赖图](docs/dep-graph.md)、[耦合清单](docs/coupling.md)、[压测对比报告](docs/stress-test.md)、[性能优化经验沉淀](docs/perf-playbook.md)
