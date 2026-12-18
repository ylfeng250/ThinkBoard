# ThinkBoard

<p>
  <strong>简体中文</strong> · <a href="./README.en.md">English</a>
</p>

> 本地优先、面向 AI 语义与 Coding Agent 协同设计的无限思考白板 —— 同时提供开箱即用的 Web 应用与可嵌入的 NPM 组件包。

[![Live Demo](https://img.shields.io/badge/Live%20Demo-thinkboard--e2p.pages.dev-4F46E5?style=for-the-badge&logo=cloudflarepages&logoColor=white)](https://thinkboard-e2p.pages.dev)
[![thinkboard-react](https://img.shields.io/npm/v/thinkboard-react?style=for-the-badge&label=thinkboard-react&color=0EA5E9)](https://www.npmjs.com/package/thinkboard-react)
[![thinkboard-core](https://img.shields.io/npm/v/thinkboard-core?style=for-the-badge&label=thinkboard-core&color=10B981)](https://www.npmjs.com/package/thinkboard-core)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-22C55E?style=for-the-badge)](LICENSE)

- **在线体验**：[**https://thinkboard-e2p.pages.dev**](https://thinkboard-e2p.pages.dev) （纯前端本地优先，数据自动保存在浏览器 IndexedDB，打开即用）
- **WebMCP Skill 地址**：[**https://thinkboard-e2p.pages.dev/skill/SKILL.md**](https://thinkboard-e2p.pages.dev/skill/SKILL.md) （让 Claude Code / Codex / Cursor 等 Coding Agent 通过 CDP 直接操作画布）
- **NPM 组件包**：[`thinkboard-react`](https://www.npmjs.com/package/thinkboard-react)（React 组件） / [`thinkboard-core`](https://www.npmjs.com/package/thinkboard-core)（框架无关引擎）

---

## 界面预览

### 浅色工作室画布 · 双钻设计（想法 → 脑图 → 沙箱交互原型）

![ThinkBoard 浅色工作室主界面](docs/assets/preview-main-zh.png)

### 深色模式 · 六顶思考帽（主题自适应分区画框 + 缩略图导航）

![ThinkBoard 深色模式主界面](docs/assets/preview-dark-zh.png)

### 核心交互面板

| 10 大思考范式模板库（参考案例 / 空白框架） | WebMCP · Coding Agent Skill 一键接入 |
|---|---|
| ![思考范式模板库](docs/assets/preview-templates-zh.png) | ![WebMCP Coding Agent Skill](docs/assets/preview-webmcp-zh.png) |

### 实时 AI 语义大纲（结构 / Markdown / JSON）

![实时 AI 语义大纲](docs/assets/preview-outline-zh.png)

---

## 核心特性

- **双态无限白板 + 线性文档**：同一份内容可在无限画布（Edgeless）与线性文档（Doc）之间无缝切换，发散思考与沉淀文档一套完成。
- **10 大独立思考范式参考白板**：内置第一性原理拆解、根因分析（5 Whys / 鱼骨）、金字塔原理 / SCQA、四象限 SWOT、多方案权衡决策、六顶思考帽、双钻设计 → 交互原型、精益画布（Lean Canvas）、项目复盘（GRAI）、主题调研合成板，全部为可独立编辑的白板，并支持通过模板库一键新建「参考案例板」或「空白框架板」。
- **WebMCP + Coding Agent Skill（零后端直连）**：
  - 遵循 W3C WebMCP 规范（`document.modelContext.registerTool`），同时暴露 `window.thinkboardWebMCP`（19 个语义工具，支持 `$tempId` 批处理 `batch_apply` 与防重叠自动排版）。
  - 配套零依赖 CDP CLI（[thinkboard-cdp.mjs](skills/thinkboard-webmcp/scripts/thinkboard-cdp.mjs)），内置轻量本地持久守护进程，支持直接连接日常 Chrome（`chrome://inspect/#remote-debugging`），只需授权一次即可连续调用不重复弹窗。
- **想法 → 沙箱 HTML 交互原型**：一键在画布中创建 `sandbox="allow-scripts"` 隔离交互原型框，支持在右侧大纲实时编辑 HTML 或由 AI Agent 通过 WebMCP 热更新。
- **本地无损保存与恢复**：支持单白板保存与全工作区一键备份为 `.thinkboard.json`（含完整 Yjs CRDT 状态与关联图片/附件二进制资源），跨浏览器/跨设备非破坏性一键恢复。
- **原创工作室视觉 & 中英文工程化双语**：
  - 底部极简工具坞（支持快捷键双向同步）+ 右下角可折叠交互式缩略图导航。
  - 浅色 / 深色双主题实时联动（含自适应画框与标题对比度）。
  - 中 / 英文一键切换，涵盖外壳 UI、编辑器内部浮层菜单与 10 套范式模板（`pnpm check:i18n` 259 项 Key 自动校验）。
- **深度渲染性能优化**：针对大规模节点修复 O(N²)/O(N³) 挂载与回流瓶颈，纯 Canvas 全览满帧上限达 **5,000 节点（59.5 FPS）**，500 张富文本 DOM 笔记首次挂载 **0.90s**（详见 [压测对比报告](docs/stress-test.md) 与 [性能优化手册](docs/perf-playbook.md)）。

---

## 作为 NPM 包嵌入你的项目

### React / Next.js 项目

```bash
npm install thinkboard-react
```

```tsx
import 'thinkboard-react/style.css';
import { ThinkBoard } from 'thinkboard-react';

export function App() {
  return (
    <div style={{ width: '100%', height: '100vh' }}>
      <ThinkBoard
        dbName="my-app-boards"
        defaultTheme="light"
        defaultLocale="zh-CN"
        onReady={api => {
          console.log('AI Outline:', api.getOutline());
        }}
      />
    </div>
  );
}
```

> 嵌入局部容器时只需设置 `showSidebar={false}`，样式全部隔离在 `.tb-shell` 作用域内，不会影响宿主页面滚动与主题。完整 API 见 [packages/thinkboard-react/README.md](packages/thinkboard-react/README.md)。

### Vue / Svelte / 原生 JS 项目

```bash
npm install thinkboard-core
```

```ts
import 'thinkboard-core/style.css';
import { ThinkBoardWorkspace, mountThinkBoardEditor } from 'thinkboard-core';
```

详见 [packages/thinkboard-core/README.md](packages/thinkboard-core/README.md)。

---

## 本地开发与部署

```bash
pnpm install
pnpm dev            # 构建核心包并启动本地开发 http://localhost:5180
pnpm build:packages # 仅构建 thinkboard-core 与 thinkboard-react
pnpm build          # 构建全部包与静态 Web 应用到 dist/
pnpm preview        # 本地预览生产包 http://localhost:4173
pnpm check:i18n     # 校验中英文词典完整性与零硬编码中文
pnpm pack:check     # 校验两个 NPM 包的 tarball 结构与依赖卫生
pnpm deploy         # 校验、构建并使用 cf CLI 部署到 Cloudflare Pages
```

运行本地压力测试：

```bash
pnpm preview
node scripts/stress-test.mjs
```

---

## 仓库结构

- `packages/thinkboard-core/` — 已发布的框架无关核心 NPM 包（`thinkboard-core`）
- `packages/thinkboard-react/` — 已发布的 React 组件 NPM 包（`thinkboard-react`）
- `packages/i18n/` — 工程化中英文双语词典与 10 套思考范式双语内容
- `apps/web/` — ThinkBoard 独立 Web 应用（薄消费 `thinkboard-react`，托管静态 WebMCP Skill 文件）
- `skills/thinkboard-webmcp/` — Coding Agent WebMCP Skill（[SKILL.md](skills/thinkboard-webmcp/SKILL.md) 与 [thinkboard-cdp.mjs](skills/thinkboard-webmcp/scripts/thinkboard-cdp.mjs)）
- `vendor/blocksuite/` — 裁剪并性能优化后的独立核心包（MIT，补丁记录见 [PATCHES.md](vendor/blocksuite/PATCHES.md)）
- `scripts/` — 部署脚本（`deploy-pages.mjs`）、压测脚本（`stress-test.mjs`）、i18n 与 NPM 包校验脚本
- `docs/` & [TODO.md](TODO.md) — [项目规划](PLAN.md)、[压测对比报告](docs/stress-test.md)、[性能优化手册](docs/perf-playbook.md)、[v0.2.0 路线图](TODO.md)

## License

[Apache-2.0](LICENSE) — 第三方开源归属声明详见 [NOTICE](NOTICE)。
