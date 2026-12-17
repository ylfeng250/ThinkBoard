# ThinkBoard `v0.2.0` TODO & Roadmap

> 当前基线：`thinkboard-core@0.1.0` & `thinkboard-react@0.1.0` 已发布至 npm，在线应用部署于 `https://thinkboard-e2p.pages.dev`。
> 本清单聚焦 **NPM SDK 可定制性、宿主集成能力、存储同步、包体积瘦身与 WebMCP 深化**。

---

## P0 · SDK 定制与宿主集成（`thinkboard-react` & `thinkboard-core`）

- [ ] **品牌白标（White-label）定制**
  - 支持 `brand?: { name?: string; subtitle?: string; logo?: ReactNode; version?: string }`，替换左侧栏默认 Logo、应用名、副标题与版本号。
- [ ] **只读预览模式（`readOnly`）**
  - 支持 `<ThinkBoard readOnly />`：禁止新增/拖拽/编辑/删除节点，保留缩放、平移、缩略图导航、大纲查看与导出能力（适用于分享页、文档嵌入与审批预览）。
- [ ] **工具栏与界面插槽（UI Slots）**
  - 顶栏插槽：`topBarLeftExtra`、`topBarRightExtra`（允许宿主注入「分享」「AI 生成」「保存到云端」等业务按钮）。
  - 底部 Dock 插槽：`dockExtra`（允许追加自定义工具或隐藏特定工具按钮，如 `hiddenTools?: CanvasToolId[]`）。
  - 侧边栏底部插槽：`sidebarFooterExtra`。
- [ ] **自定义思考范式模板注册**
  - 支持 `templates?: CustomParadigmTemplate[]` 与 `templateMode?: 'append' | 'replace'`，允许宿主追加自己的行业模板或完全替换内置 10 套范式。
  - 在 `thinkboard-core` 暴露 `registerParadigmTemplate()` 与 `addFramedCard()` 等高级排版原语，方便外部开发者编排无重叠画布模板。
- [ ] **自定义文案与多语言扩展**
  - 支持 `localeMessages?: Partial<Record<Locale, Record<string, string>>>` 覆盖部分内置文案，以及 `registerLocale(code, dict)` 注册第三种语言（如 `ja-JP`、`ko-KR`）。

---

## P1 · 存储适配器与数据同步（`thinkboard-core`）

- [ ] **可插拔持久化适配器（Storage Adapter）**
  - 抽象 `DocStorageAdapter` / `BlobStorageAdapter` 接口，支持：
    - 默认 `IndexedDB`（本地优先）
    - 纯内存模式（`memory`，不落盘，适合临时演示与单元测试）
    - 宿主自定义远程/同步适配器（对接自有后端 API、S3/R2、Git 或 WebDAV）。
- [ ] **受控增量变更回调（`onChange` / `onDirtyChange`）**
  - 提供防抖后的画布变更通知（含 `boardId`、`updatedAt` 与按需导出增量/全量快照），方便宿主实现自动云端保存与“未保存提示”。
- [ ] **可选多人/多端实时同步适配器**
  - 基于底层 Yjs `doc.spaceDoc` 预留标准 `SyncProvider` 接入点（支持接 `y-websocket` / `y-partykit` / 自建 Sync Server）。
- [ ] **单白板大历史体积压缩（GC Snapshot）**
  - 针对长期高频编辑的白板，提供 `compactBoard(boardId)` API（导出最新 Yjs state snapshot 并重建紧凑更新日志），防止 IndexedDB 体积无限膨胀。

---

## P2 · 包体积瘦身与开发体验

- [ ] **裁剪未使用的 PDF / 重量级导出依赖**
  - 评估移除或彻底懒加载 `pdf-lib`、`pdfmake`、`mammoth` 等未在默认路径使用的块适配器，进一步压低 `thinkboard-core` gzip 体积（目标 `< 900 KB gzip`）。
- [ ] **自动从源码生成 `.d.ts` 并做类型一致性校验**
  - 在 CI / `pack:check` 中增加 `public-types.d.ts` 与源码导出签名的自动一致性校验，避免手动维护声明文件漂移。
- [ ] **支持 `ref` 命令式句柄（`forwardRef` / React 19 `ref`）**
  - 除 `onReady(api)` 外，允许直接 `<ThinkBoard ref={boardRef} />` 调用 `boardRef.current?.getOutline()` 等方法。
- [ ] **一键发版工作流（Release Automation）**
  - 新增统一版本升级与发布脚本（同步 `thinkboard-core`、`thinkboard-react` 版本号，自动运行 `check:i18n` → `build:packages` → `pack:check` → 发布 npm → 打 Git tag）。

---

## P3 · WebMCP & AI 协同增强

- [ ] **WebMCP 自定义工具注册扩展**
  - 允许宿主通过 `extraWebMcpTools?: WebMcpToolDefinition[]` 向同一个 `window.thinkboardWebMCP` / `document.modelContext` 注入宿主业务工具。
- [ ] **画布空间智能重排工具（`organize_layout`）**
  - 在 `thinkboard-core` 和 WebMCP 中新增确定性布局重排工具（`flow_lr` / `columns` / `grid` / `matrix_2x2`），让 AI 整理凌乱画布时只需给出分组与顺序，由引擎计算无重叠坐标。
- [ ] **单事务 `⌘Z` 原子撤销增强**
  - 将 `batch_apply` 的多步写操作合并为单次 Yjs 历史记录边界，确保用户按一次 `⌘Z` 即可完整撤回 AI 整轮改动。
- [ ] **WebMCP 视觉反馈**
  - 当外部 Agent 通过 CDP/WebMCP 新增或修改节点时，在画布上短暂高亮变更卡片并弹出轻量提示（如 `AI 已更新 5 个节点`）。
