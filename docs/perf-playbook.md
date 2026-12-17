# ThinkBoard 无限白板性能优化经验沉淀（实战复盘）

> 沉淀自 ThinkBoard（基于裁剪版 BlockSuite 内核）本地压测与性能攻坚实录。
> 实测环境：Apple M4 / 16GB / Chromium 145 / 1440×900；完整量化数据见 [stress-test.md](stress-test.md)。

---

## 0. 一句话总结：从哪来，到哪去

| 维度 | 优化前 | 优化后 | 关键突破 |
|---|---|---|---|
| 纯 Canvas 满帧上限（全景全览） | 1,000 节点 | **5,000 节点（59.5 FPS / 0.7% 卡顿）** | 5× 扩容，12k 节点严重卡顿 71% → 0% |
| 500 张富文本 DOM 笔记首次挂载 | **17.65 s** | **0.90 s** | **19.6× 提速**，500 张缩放帧率 41.4 → 56.1 FPS |
| 混合白板（80% Canvas + 20% Note） | 1,500 节点 31.1 FPS / 40.3% 卡顿 | **1,500 节点 51.7 FPS / 7.6% 卡顿** | 2.5k 混合节点挂载 19.25s → 1.38s（13.9×） |

> 这一轮优化没有引入复杂架构重构，也没有牺牲正常编辑缩放下的任何视觉与交互细节——核心全部来自**识别算法退化（O(N²)/O(N³)）、消除浏览器同步回流、避免热循环重复查找、以及按屏幕像素做分级渲染（LOD）**。

---

## 1. 压测方法论上的两个真实踩坑（避免“假 60 FPS”）

### 踩坑 1：没有强校验实际挂载数，测出“幽灵 60 FPS”
- **现象**：第一轮压测里，300 张 `affine:note` 挂载只花了 `31ms`、帧率 `60 FPS`，看起来好得离谱。
- **真相**：查看统计输出中的 `domNodes` 发现一直是 `245` 没涨——原来压测代码误写了 `new store.Text(...)`（`store` 实例上并没有 `Text` 构造器），事务里静默失败，**一张笔记都没创建**。
- **沉淀规则**：
  1. 压测脚本必须强断言 `actualBlocks === expected`、`renderedDomBlocks === expected`，并把 `domNodes`、`heapMB` 打印到每一行结果里交叉核验。
  2. 只要“数量翻 5 倍但耗时和内存纹丝不动”，99% 是测试脚本没生效。

### 踩坑 2：只测局部缩放，被视口裁剪掩盖了全览崩盘
- **现象**：在 `0.42x ~ 0.87x` 局部编辑缩放下，因为 BlockSuite 的 `GridManager` 空间索引会自动裁掉视口外元素，5,000 个 Canvas 节点也能跑满 60 FPS。
- **真相**：真实用户整理大图时会频繁**缩小到全景（Fit to Screen）**看全局结构；一旦缩到 `0.10x`，全部 5,000 个元素同时命中视口，帧率瞬间跌到 22 FPS、卡顿率 84.6%。
- **沉淀规则**：白板压测必须覆盖**“全景全览（最坏情况）”**与**“局部编辑（常见情况）”**两种视口口径，且按渲染技术栈拆分 **纯 Canvas / 纯 DOM / 混合** 三条曲线，否则无法分辨瓶颈在 Canvas 还是 DOM。

---

## 2. 七大典型性能病灶与通用修复范式

### 病灶 1：批量写入时的 O(N²) 有序数组插入 + 千万级临时数组分配
- **症状**：纯 Canvas 节点写入耗时随数量平方增长（1k: 0.29s → 2k: 0.90s → 5k: 4.41s → 12k: 28.0s）。
- **定位**：[layer.ts:49](../vendor/blocksuite/framework/std/src/utils/layer.ts) 的 `insertToOrderedArray` 从下标 `0` 线性扫描，且每步循环都新建 `[SortOrder.BEFORE, SortOrder.SAME].includes(...)` 临时数组。12,000 个节点触发约 7,200 万次比较与临时数组分配。
- **修复范式**：
  - 99% 新增元素按 fractional-indexing 追加在尾部 → 先做 **O(1) 尾部快路径**（`compare(last, el) <= 0` 直接 `push`）。
  - 乱序插入退化为 **O(log N) 二分查找**，零临时数组分配。
- **经验**：白板/编辑器内核里维护按 `zIndex` / `fractional-index` 排序的数组时，永远先判断尾部追加，再用二分，绝不从 0 线性扫。

### 病灶 2：广播事件 × 线性查询 = O(N³) 级联风暴
- **症状**：500 张 DOM 笔记批量创建耗时高达 **17.65 秒**，且 100→200→350→500 耗时呈立方级爆炸（0.11s → 0.40s → 2.06s → 17.65s）。
- **定位**：
  1. `LayerManager.add()` 每加 1 个元素就同步 `layerUpdated.next()`；
  2. 每个已挂载的 `GfxBlockComponent` 都订阅了 `layerUpdated` 并立即执行 `updateZIndex()`；
  3. `LayerManager.getZIndex(el)` 内部是 `layers.find(...) + layer.elements.indexOf(el)`（O(N)）。
  4. 三者叠加：N 次新增 × N 个监听者 × O(N) 查询 = **O(N³)**！同时 `CanvasRenderer` 也同步重跑了 N 次 `updateStackingCanvas()`。
- **修复范式**：
  1. **读侧建索引**：在 `LayerManager` 中用懒构建 `Map<GfxModel, number>` 缓存 zIndex，图层变更时置空失效，查询从 O(N) 变 **O(1)**（[layer.ts](../vendor/blocksuite/framework/std/src/gfx/layer.ts)）。
  2. **写侧微任务合批**：把 `updateZIndex` 与 `updateStackingCanvas` 收口到共享 `Set + queueMicrotask`（[gfx-block-component.ts](../vendor/blocksuite/framework/std/src/view/element/gfx-block-component.ts)、[canvas-renderer.ts](../vendor/blocksuite/affine/blocks/surface/src/renderer/canvas-renderer.ts)）。单次事务内追加 500 个节点，最终只刷新 1 次。
- **经验**：任何“每个组件实例都订阅全局集合变更”的设计，遇到批量导入/AI 批量生成节点时都会发生 O(N²) 甚至 O(N³) 爆炸——**全局广播下游必须合批（microtask/rAF），高频反查必须建 Map 缓存**。

### 病灶 3：`MutationObserver` 内的强制同步回流（Layout Thrashing）
- **症状**：即便是普通非折叠态笔记，挂载时也会反复触发全文档重排。
- **定位**：[note-edgeless-block.ts:201](../vendor/blocksuite/affine/blocks/note/src/note-edgeless-block.ts) 中，每张笔记都在 `MutationObserver` 回调里同步执行 `this._noteContent.getBoundingClientRect()`，紧接着写入 Lit `@state() _noteFullHeight`——500 张笔记并发挂载时形成典型的 **读布局 → 改 DOM → 读布局 → 改 DOM** 交替死循环。
- **修复范式**：
  1. **按需触发**：`_noteFullHeight` 只在 `collapse` 或 `_isResizing` 时用到，常态直接跳过。
  2. **读写分离批处理**：用模块级共享 `Set + requestAnimationFrame`，先在 Phase 1 统一读完所有 `getBoundingClientRect()`，再在 Phase 2 统一写状态。
- **效果**：配合病灶 2 修复，500 张笔记首次挂载从 **17.65s → 0.90s（19.6× 提速）**。

### 病灶 4：Canvas 渲染热循环里的 DI 查找与主题色重复解析
- **症状**：可见元素达到数千个时，纯 JS 调度开销就占满 16.6ms 帧预算。
- **定位**：[canvas-renderer.ts:1185](../vendor/blocksuite/affine/blocks/surface/src/renderer/canvas-renderer.ts) 在逐元素 `for` 循环内每次都调用 `this.std.getOptional(ElementRendererIdentifier(element.type))`（每帧 12,000 次 DI 容器查找），且每个图形内部再调 3 次 `renderer.getColorValue(...)`（每帧 36,000 次 CSS 变量解析）。
- **修复范式**：
  - 按 `element.type` 缓存 `ElementRenderer` 到 `Map`。
  - 按当前 `colorScheme`（light/dark）缓存 `getColorValue` 结果字符串，切换主题时一键清空。
- **经验**：**渲染循环（每帧执行 N 次的函数）里禁止出现 DI 解析、`getComputedStyle`、`JSON.parse`、正则匹配和临时对象风暴**。

### 病灶 5：低缩放下的 Canvas 过度绘制与“不可读文字排版”
- **症状**：全景缩放（`zoom = 0.08 ~ 0.14`）时，屏幕上一个图形只有 `15px × 7px`，但 `shape` 渲染器依然完整执行 RoughJS 手绘路径生成、`ctx.getTransform()` 矩阵回读、以及 `measureTextInDOM` + `wrapTextDeltas` + `ctx.measureText` 逐字折行排版，去画高度只有 **1.2 像素**、肉眼完全看不见的文字。
- **修复范式（屏幕像素阈值 LOD）**：
  - 图形（[shape/index.ts](../vendor/blocksuite/affine/gfx/shape/src/element-renderer/shape/index.ts)）：当屏幕尺寸 `w * zoom < 46 && h * zoom < 34` 时，跳过 RoughJS 抖动、`ctx.getTransform()` 回读与文本渲染，直接用原生 `fillRect` / `ellipse` / 简单路径按真实填充色和边框色绘制；正常尺寸但字号 `fontSize * zoom < 4.5px` 时同样跳过文本折行。
  - 连线（[connector/element-renderer.ts](../vendor/blocksuite/affine/gfx/connector/src/renderer/element-renderer.ts)）：当 `zoom < 0.22` 时跳过 RoughJS、箭头与标签裁切，走单路径直绘。
- **效果**：视觉上鸟瞰图反而更清晰锐利，5,000 Canvas 节点全景帧率从 **22.4 FPS → 59.5 FPS**，卡顿率从 **84.6% → 0.7%**。

### 病灶 6：DOM 块的 `translate3d` 反向优化陷阱与高频属性抖动
- **真实踩坑记录**：我们在第一轮优化时顺手把 `gfx-block-component.ts` 里的 `translate(x, y)` 改成了 `translate3d(x, y, 0)`，以为开启硬件加速会更快——结果 **2,500 混合节点（含 500 张 DOM 笔记）P95 飙到 83.3ms，反而不如 2D `translate`**！
- **原因**：`translate3d` 强迫 Chromium 为 500 个独立 DOM 笔记各自分配一张独立 GPU 合成纹理（Compositor Layer），500 层纹理上传与合成直接打爆了 GPU 合成器预算。
- **正确做法**（[gfx-block-component.ts](../vendor/blocksuite/framework/std/src/view/element/gfx-block-component.ts)）：
  - 坚持用 2D `translate(x, y)`，避免强行提升数百个独立 GPU 图层；
  - `transformOrigin = '0 0'` 和 `contain: layout style` 只在 `connectedCallback` 设置一次；
  - 去掉每帧无意义的 `dataset.viewportState` DOM 属性写入；
  - 用 `WeakMap` 缓存解析后的 `xywh`（避免每帧 500 次 `JSON.parse`）；
  - 对完全位于 `overscanViewportBounds` 之外且未选中的 DOM 块设置 `content-visibility: hidden`。

### 病灶 7：鸟瞰缩放的 O(1) 容器级 CSS LOD（零卸载成本）
- **问题**：全景缩放看 500 张笔记时，所有 500 张笔记都在视口内，视口外裁剪帮不上忙，26,734 个富文本子 DOM 依然要随每帧缩放重绘。
- **修复范式**：不在 500 个子元素上循环操作 DOM，而是在根视口容器 `.tb-viewport` 上**仅切换 1 个 CSS 类** `tb-low-zoom`（`zoom < 0.20`，见 [editor.ts](../packages/board-core/src/editor.ts)）：
  ```css
  .tb-viewport.tb-low-zoom affine-edgeless-note .edgeless-note-page-content {
    content-visibility: hidden;
    contain-intrinsic-size: 280px 110px;
  }
  ```
- **优势**：
  - 缩放切换开销 **O(1)**（只改 1 个 class）；
  - 笔记卡片的外框、背景、选中与拖拽命中完全保留；
  - 放大回 `≥ 0.20x` 时文字瞬时恢复，**零 DOM 销毁与重新挂载成本**；
  - 500 张笔记全景帧率从 46.0 FPS 进一步提到 **56.1 FPS**（卡顿率 10.5% → **3.1%**），1,500 混合节点从 46.1 FPS 提到 **51.7 FPS**（卡顿率 16.0% → **7.6%**）。

---

## 3. 快速诊断 Checklist（下次白板变卡时按此顺序排查）

1. **挂载/打开变慢（且随数量超线性增长）**：
   - 查是否有有序数组线性插入、每元素触发一次的全局事件广播、或组件 `connectedCallback`/`MutationObserver` 里的同步 `getBoundingClientRect()`。
2. **局部缩放 60 FPS，缩小看全景掉帧**：
   - Canvas 元素多 → 查热循环里的 DI 查找、主题变量解析、RoughJS 路径重算、子像素文字 `measureText`/`wrapText`。
   - DOM 卡片多 → 查是否误用了 `translate3d` / `will-change: transform` 导致合成层爆炸；给容器加低缩放 CSS `content-visibility: hidden` LOD。
3. **无论放大缩小都掉帧，DOM 数 > 15,000**：
   - 检查单张卡片的 DOM 膨胀率（`affine:note` 约 53 DOM/张）；优先给卡片加 `contain: layout style` + 视口外 `content-visibility: hidden`。

---

## 4. 后续进阶优化路线（如需冲击 5,000+ 混合节点 / 1,000+ DOM 笔记）

当前优化后，单板舒适上限已提升至 **~1,500 混合节点（含 300 笔记）** 或 **~5,000 纯 Canvas 节点**。若未来业务需要单板承载更大规模，按性价比排序的下一步是：

1. **开启并适配 `enable_turbo_renderer`**：利用 BlockSuite 内置的 OffscreenCanvas / Worker 分块位图缓存，将静态画布的缩放平移彻底降为位图贴图。
2. **DOM 块真正虚拟化挂载**：当单板 `affine:note` > 300 张时，对视口外且远离焦点的笔记不挂载内部 `rich-text` 子树，只保留轻量坐标壳，进入视口再水合。
3. **容器级手势变换**：平移/缩放手势进行中只改父容器 1 个 `transform`（类似 BlockSuite 的 `SKIP_REFRESH_DURING_GESTURE`），手势结束后再同步各 DOM 块坐标，彻底消灭每帧 N 次 `style.transform` 写入。
4. **大文档分帧水合**：超过 3,000 节点打开或 AI 批量生成时，将非首屏节点拆分到多个 `requestAnimationFrame` / `requestIdleCallback` 批次写入，保证首屏秒开不阻塞主线程。
