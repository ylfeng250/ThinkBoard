# ThinkBoard 本地压力测试与性能优化对比报告

- **测试时间**：2026-12-17
- **测试环境**：Apple M4（10 核 / 16 GB 内存，macOS arm64），Chromium 145.0.7632.6，视口 `1440×900`
- **测试口径**：全景全览（全部节点同时进入视口）+ 连续平移缩放 2.4 秒，每档独立上下文运行
- **脚本与原始数据**：[scripts/stress-test.mjs](../scripts/stress-test.mjs)、[stress-test-baseline.json](stress-test-baseline.json)（优化前）、[stress-test.json](stress-test.json)（优化后）

---

## 核心优化前后对比总览

| 场景 & 节点量级 | 优化前 FPS | 优化后 FPS | 优化前卡顿率 | 优化后卡顿率 | 优化前挂载耗时 | 优化后挂载耗时 | 提升摘要 |
|---|---:|---:|---:|---:|---:|---:|---|
| **纯 Canvas 2,000** | 37.8 | **60.0** | 26.4% | **0.0%** | 896 ms | **334 ms** | 满帧 0 卡顿，挂载 2.7× |
| **纯 Canvas 5,000** | 22.4 | **59.5** | 84.6% | **0.7%** | 4.41 s | **1.03 s** | **满帧上限 5× 扩容（1k→5k）** |
| **纯 Canvas 12,000** | 16.3 | **38.4** | 100.0% | **19.1%** | 27.99 s | **4.48 s** | 挂载 **6.2×**，严重卡顿 71%→0% |
| **纯 DOM 笔记 350** | 55.2 | **59.6** | 1.6% | **0.0%** | 2.06 s | **0.45 s** | 满帧 0 卡顿，挂载 **4.6×** |
| **纯 DOM 笔记 500** | 41.4 | **56.1** | 18.8% | **3.1%** | 17.65 s | **0.90 s** | 挂载 **19.6×**，卡顿率 -84% |
| **混合白板 1,000** | 51.7 | **59.6** | 6.7% | **0.7%** | 613 ms | **305 ms** | 近满帧 60 FPS |
| **混合白板 1,500** | 31.1 | **51.7** | 40.3% | **7.6%** | 1.42 s | **0.52 s** | 突破 50 FPS，卡顿率 -81% |
| **混合白板 2,500** | 19.7 | **30.6** | 80.4% | **34.7%** | 19.25 s | **1.38 s** | 挂载 **13.9×**，帧率 +55% |

---

## 实施的 7 项核心优化

1. **`insertToOrderedArray` O(1)/O(log N) 重写**（`vendor/blocksuite/framework/std/src/utils/layer.ts`）：尾部追加走 O(1) 快路径，其余走二分查找，消除 O(N²) 线性扫描与千万级临时数组分配。
2. **`LayerManager.getZIndex` O(1) 缓存**（`vendor/blocksuite/framework/std/src/gfx/layer.ts`）：懒构建 `Map<GfxModel, number>` 并在图层变更时失效，将批量挂载 DOM 块的 zIndex 查询从 O(N³) 降至 O(N)。
3. **批量事件微任务合并**（`canvas-renderer.ts`、`gfx-block-component.ts`）：将单次 `store.transact` 内的数千次 `layerUpdated` 合并为单次 `queueMicrotask` 刷新。
4. **`note-edgeless-block` 消除 O(N²) 强制回流**（`vendor/blocksuite/affine/blocks/note/src/note-edgeless-block.ts`）：仅在折叠/缩放调整时触发高度测量，并通过共享 rAF 队列分离“批量读 + 批量写”。
5. **DOM 块零抖动变换 + 视口裁剪 + 低缩放 LOD**（`gfx-block-component.ts`、`packages/board-core/src/editor.ts`、`apps/web/src/styles/app.css`）：静态一次性设置 `transformOrigin` 与 `contain: layout style`、缓存解析后的 `xywh` 避免每帧 `JSON.parse`、视口外 `content-visibility: hidden` 裁剪、鸟瞰缩放（`< 0.20x`）单类切换隐藏 `<2px` 富文本绘制。
6. **`CanvasRenderer` 渲染器与颜色缓存**（`canvas-renderer.ts`）：按 `element.type` 缓存 `ElementRenderer`、按配色方案缓存已解析色值，消除每帧数万次 DI 容器与主题变量查找。
7. **Canvas 图形与连线低缩放 LOD**（`shape/index.ts`、`connector/element-renderer.ts`）：屏幕尺寸极小（`< 46×34 px`）时走原生快速绘制并跳过 `< 4.5px` 不可读文字的 `wrapTextDeltas` / `measureText`；连线在 `< 0.22x` 下走简洁单路径直绘。
