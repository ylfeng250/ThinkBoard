# BlockSuite 与 AFFiNE 的耦合点清单

> 基于上游基线 `toeverything/AFFiNE` tag `v0.27.4`（commit `b4c8548c09da21b2898443559a5b846f0ccf5dd8`）扫描 `blocksuite/affine` 与 `blocksuite/framework` 得出。
> 供 P1 逐项替换 / 解耦使用。

---

## 1. 外部网络端点（P1 必须清理）

通过静态 grep 与 P0 Spike 实测网络请求（`spike/test/spike.e2e.mjs`）共同确认：

| 类别 | 硬编码位置 | 默认值 | Spike 实测 | P1 处理方式 |
|---|---|---|---|---|
| Link Preview（链接预览） | `blocksuite/affine/shared/src/consts/index.ts`（`DEFAULT_LINK_PREVIEW_ENDPOINT`） | `https://affine-worker.toeverything.workers.dev/api/worker/link-preview` | 创建 `affine:bookmark` 后触发 6 次请求 | 通过 `LinkPreviewServiceIdentifier` 注入自有实现，或调用 `setEndpoint('/api/unfurl')`；在 `consts/index.ts` 中清掉默认外链 |
| Twitter / X 预览特判 | `blocksuite/affine/shared/src/services/link-preview-service/link-preview-service.ts` | `https://api.fxtwitter.com` | 粘贴 X/Twitter 链接时触发 | P1 替换为自有 `LinkPreviewService` 实现后统一走 `/api/unfurl` |
| Image Proxy（图片代理） | `blocksuite/affine/shared/src/consts/index.ts`（`DEFAULT_IMAGE_PROXY_ENDPOINT`）<br>`blocksuite/affine/shared/src/adapters/middlewares/proxy.ts` | `https://affine-worker.toeverything.workers.dev/api/worker/image-proxy` | bookmark/youtube/loom 卡片渲染图标/封面时经 `ImageProxyService.buildUrl()` 拼接 | 调用 `ImageProxyService.setImageProxyURL()` / `setImageProxyMiddlewareURL()` 指向 `/api/image-proxy` 或透传原图，并清除默认外链 |
| Canvas 字体 CDN（AFFiNE 版） | `blocksuite/affine/shared/src/services/font-loader/config.ts`（`AffineCanvasTextFonts`） | `https://cdn.affine.pro/fonts/*.woff2` | 使用 `CommunityCanvasTextFonts` 时不触发 | 保持只使用 `FontConfigExtension(CommunityCanvasTextFonts)` 或本地字体清单，并清掉 `AffineCanvasTextFonts` 中的外链 |
| Canvas 字体 CDN（社区版） | `blocksuite/affine/shared/src/services/font-loader/config.ts`（`CommunityCanvasTextFonts`） | `https://fonts.cdnfonts.com/...` | Spike 触发 18 次字体请求 | P1/P2 改为本地托管字体或系统字体回退（特别是中文字体） |
| PDF 导出字体 CDN | `blocksuite/affine/shared/src/adapters/pdf/pdf.ts` | `https://cdn.affine.pro/fonts/Inter-*.woff`、`SarasaGothicCL-Regular.ttf` | 默认 `enable_pdfmake_export: false` 不触发 | P1 移除或改为按需本地配置 |
| AFFiNE 云域名白名单 | `blocksuite/affine/blocks/embed/src/embed-iframe-block/configs/providers/generic.ts` | `app.affine.pro`、`insider.affine.pro`、`affine.fail` | iframe 嵌入 URL 匹配 | P1 清理 |
| 第三方 oEmbed / 嵌入端点 | `blocksuite/affine/blocks/embed/src/**` | YouTube / Figma / GitHub (`api.github.com`) / Loom / Miro / Bilibili / Spotify / Google Drive | 仅在插入对应 embed 块时触发 | 保留或按需裁剪对应 provider |
| 移动端键盘工具栏图标注释/链接 | `blocksuite/affine/widgets/keyboard-toolbar/src/icons.ts` | `https://affine.pro` | 该包在可删除列表内 | P1 整包删除 |

> **P1 验收门禁**：裁剪并替换后，在 `vendor/blocksuite` 中 grep `affine.pro`、`affine.fail`、`toeverything.workers.dev` 必须为 0 命中。

---

## 2. `@affine/*` / `@toeverything/*` / `@blocksuite/icons` 依赖

扫描 `blocksuite/**/package.json` 确认：**`blocksuite/` 内部没有任何 `@affine/*` 依赖**，完全独立于 AFFiNE 应用层代码。外部同组织包如下：

| 包名 | 使用包数（闭包内） | npm 公开版本 | 许可证 | P1 策略 |
|---|---|---|---|---|
| `@blocksuite/icons` | 45（35） | `2.2.17` | MIT | 公开 npm 包，直接保留依赖 |
| `@toeverything/theme` | 28（21） | `1.1.23` | MIT（npm 未填 license 字段，源自同仓库 MIT） | 公开 npm 包，直接保留依赖（提供 `--affine-*` CSS 变量与主题样式） |
| `@toeverything/pdf-viewer` | 1（0） | `0.1.1` | MPL-2.0 | 仅 `playground` 使用，不在闭包内，删包后自然移除 |
| `@toeverything/pdfium` | 1（0） | `0.1.1` | MPL-2.0 | 仅 `playground` 使用，不在闭包内，删包后自然移除 |

---

## 3. 服务注入点（DI Tokens）

BlockSuite 已将几乎所有宿主耦合抽象为 `blocksuite/affine/shared/src/services/` 下的 DI Identifier（共定义 97 个 Identifier），通过 `ViewExtension` / `StoreExtension` 注入或覆盖。核心注入点：

| 类别 | Identifier / Service | 默认行为 | P1 / 后续处理 |
|---|---|---|---|
| 链接预览 | `LinkPreviewServiceIdentifier` / `LinkPreviewService` / `LinkPreviewCacheExtension` | 调 `affine-worker` + `fxtwitter` | P1 替换成空实现或本地 mock；P2 接 `/api/unfurl` |
| 图片代理 | `ImageProxyService`（StoreExtension） | 拼接 `affine-worker` | P1 改为透传或 `/api/image-proxy` |
| 字体加载 | `FontConfigExtension` / `FontLoaderService` | 不注入则无自定义 Canvas 字体 | P1 注入精简本地/系统字体配置 |
| 遥测 | `TelemetryProvider` / `TelemetryExtension`（49 处调用点） | **可选注入**（未注册时不报错，静默跳过） | P1 不注册或注入空实现 |
| 特性开关 | `FeatureFlagService`（StoreExtension，19 个开关） | 默认关闭 `turbo_renderer`、`dom_renderer`、`pdfmake_export` 等，开启 `enable_block_meta`、`enable_edgeless_text`、`enable_color_picker`、`enable_mind_map_import` | P1 接管为 ThinkBoard 自己的配置（关闭 `enable_ai_onboarding`、`enable_ai_chat_block`） |
| 文档模式 | `DocModeProvider` / `DocModeService` | 默认 `'page'` | P2 覆盖为默认 `'edgeless'`，并支持 note 展开为 `'page'` |
| 编辑器设置 | `EditorSettingExtension` | 提供默认设置 signal | P2 接入本地偏好设置 |
| 文档链接与跳转 | `ParseDocUrlExtension`、`GenerateDocUrlProvider`、`OpenDocExtension`、`DocDisplayMetaProvider`、`RefNodeSlotsProvider` | playground 里提供 mock | P2/P3 接入 ThinkBoard 多白板路由与双链 |
| 主题 | `ThemeProvider` / `ThemeExtensionIdentifier` | 默认 light | P2 接入外壳主题切换 |
| 通知 / 侧栏 / 快捷搜索 | `NotificationProvider`、`SidebarExtension`、`QuickSearchProvider`、`FileSizeLimitService` | 可选或默认 | 按需注入到 React 外壳 |
| 评论 / 引用 | `CommentProviderExtension`、`CitationService` | 可选，未注册不激活 | 保持未注册 |

---

## 4. AI、i18n 与重依赖耦合

### 4.1 AI 占位
- `blocksuite/` 内**几乎没有 AI 实现**（AFFiNE Copilot 代码位于 `packages/frontend/core`，未进入 `blocksuite/`）。
- 仅在 `feature-flag-service.ts`（`enable_ai_onboarding`、`enable_ai_chat_block`）和个别工具/注释中有少量预留。P1 关闭对应开关即可，P5 自行在 `packages/board-ai` 实现。

### 4.2 i18n
- `blocksuite/` 内**没有接入 AFFiNE 的 `@affine/i18n`**，UI 文案（工具栏 tooltip、slash menu、提示语）为直接硬编码的英文字符串。
- P1 保持英文；P2/P3 在外壳与自定义工具栏/菜单中直接提供中文，或按需对关键菜单做文案覆写。

### 4.3 闭包中的重型第三方依赖与“粘连”导入点

根据 [dep-graph.md](dep-graph.md) 的依赖闭包分析（全部 73 包 → 闭包 56 包，可直接删 17 包），有 **5 个计划删除候选包**被少量文件拉进了闭包：

| 被拉入的包 | 携带的重依赖 | 精确引入点（仅 4 处） | P1 建议 |
|---|---|---|---|
| `@blocksuite/affine-block-database` | — | `affine/blocks/root/src/configs/toolbar.ts`（转成 Database 菜单项）、`affine/widgets/toolbar/src/toolbar.ts`（`DatabaseSelection`） | 初期先保留（零侵入），稳定后若要瘦身，用 `// [thinkboard]` 剪掉这 2 处即可连带移除 `database` + `data-view` |
| `@blocksuite/data-view` | 源码体积很大（314 文件 / 1,028 KB） | `affine/foundation/src/effects.ts`（`dataViewEffects`）、`affine/blocks/root/src/configs/toolbar.ts`（`tableViewMeta`） | 同上（与 `database`/`table`/`inline-latex`/`inline-comment` 合计 413 文件 / 1,343 KB） |
| `@blocksuite/affine-block-table` | — | `affine/widgets/toolbar/src/toolbar.ts`（`TableSelection`） | 同上，仅 1 处引用 |
| `@blocksuite/affine-inline-latex` | **`katex` + `shiki`** | `affine/inlines/preset`（聚合导出所有 inline 扩展） | **强烈建议 P1 剪除**：去掉这一处引用后，闭包内不再依赖 `katex` 和 `shiki` |
| `@blocksuite/affine-inline-comment` | — | `affine/inlines/preset` | 同上，顺手移除 |

其余在闭包内但可延迟/按需处理的重依赖：
- `pdf-lib`：仅 `affine-block-surface` 的 `ExportManager.exportPdf` 使用。
- `pdfmake`：仅 `affine-shared` 的 PDF adapter 使用（且 `enable_pdfmake_export` 默认 `false`）。
- `@lottiefiles/dotlottie-wc`：仅 `affine-components` 使用。
- `html2canvas`：`affine-block-surface` 用于导出 PNG（P2 需使用）。
