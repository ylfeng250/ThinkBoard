# ThinkBoard Patches on `vendor/blocksuite`

> Extracted cleanly from `toeverything/AFFiNE` tag `v0.27.4` (`b4c8548c09da21b2898443559a5b846f0ccf5dd8`, MIT License).
> Kept 51 standalone packages (pruned 22 unused packages including `database`, `data-view`, `table`, `code`, `latex`, `inline-latex`, `inline-comment`, `keyboard-toolbar`, `docs`, `playground`, `integration-test`).
> All source modifications are marked with `// [thinkboard]`.

| File | Change | Reason |
|---|---|---|
| `affine/blocks/root/src/configs/toolbar.ts` + `package.json` | Removed `turnIntoDatabase` and `inline-latex` toolbar actions | Prune `database`, `data-view`, `inline-latex` (`katex`/`shiki`) |
| `affine/widgets/toolbar/src/toolbar.ts` + `package.json` | Removed `DatabaseSelection` / `TableSelection` checks | Prune `database`, `table` |
| `affine/foundation/src/effects.ts` + `package.json` | Removed `dataViewEffects()` | Prune `data-view` (1 MB source) |
| `affine/inlines/preset/src/default-inline-manager.ts`, `markdown.ts` + `package.json` | Removed `CommentInlineSpecExtension`, `LatexInlineSpecExtension`, `LatexExtension` | Prune `inline-comment`, `inline-latex` (`katex`/`shiki`) |
| `affine/shared/src/consts/index.ts` | Cleared `DEFAULT_IMAGE_PROXY_ENDPOINT` and `DEFAULT_LINK_PREVIEW_ENDPOINT` | Remove external `affine-worker` endpoints |
| `affine/shared/src/adapters/middlewares/proxy.ts` | Passthrough `imageUrl` when `imageProxyURL` is empty | Avoid broken `?url=...` relative URLs without a proxy |
| `affine/shared/src/services/link-preview-service/link-preview-service.ts` | Local hostname/path fallback when `endpoint` is empty | Prevent failed network fetches on static deployments |
| `affine/shared/src/services/font-loader/config.ts` | Cleared remote font CDN arrays | Remove external font CDN requests (`cdn.affine.pro` / `fonts.cdnfonts.com`) |
| `affine/shared/src/adapters/pdf/pdf.ts` | Cleared `pdfMake.fonts` remote URLs | Remove external `cdn.affine.pro` URLs |
| `affine/blocks/embed/src/embed-iframe-block/configs/providers/generic.ts` | Cleared `AFFINE_DOMAINS` | Remove AFFiNE cloud domain references |
| `affine/widgets/linked-doc/src/import-doc/import-doc.ts` | Removed Discord redirect link | Remove external `affine.pro` link |
| `framework/std/src/utils/layer.ts` | Tail O(1) fast-path + O(log N) binary search in `insertToOrderedArray` | Eliminate O(N²) bulk add & temporary array allocations |
| `framework/std/src/gfx/layer.ts` | Cached `Map<GfxModel, number>` in `getZIndex()` invalidated on layer mutations | Eliminate O(N³) zIndex scans during bulk DOM block mount |
| `framework/std/src/view/element/gfx-block-component.ts` | Microtask-coalesced `updateZIndex`, cached `xywh` bounds, static `transformOrigin`/`contain: layout style`, off-screen `content-visibility: hidden` culling | Cut 500-note mount from 17.65s → 0.90s and reduce pan/zoom style thrashing |
| `affine/blocks/note/src/note-edgeless-block.ts` | Only measure `_noteFullHeight` when collapsed/resizing, batched in shared rAF queue | Eliminate O(N²) `MutationObserver` forced synchronous reflows |
| `affine/blocks/surface/src/renderer/canvas-renderer.ts` | Cached `ElementRenderer` & resolved colors per scheme; microtask-coalesced `updateStackingCanvas` | Remove per-element DI/theme lookups and redundant stacking updates |
| `affine/gfx/shape/src/element-renderer/shape/index.ts` | Low-zoom LOD fast path (`screenW < 46 && screenH < 34`) + sub-4.5px text skip | Push 5,000-node Canvas overview from 22.4 FPS → 59.5 FPS (0.7% jank) |
| `affine/gfx/connector/src/renderer/element-renderer.ts` | Low-zoom (`zoom < 0.22`) crisp single-stroke connector fast path | Skip rough jitter, arrowheads & unreadable labels at bird's-eye zoom |
| `affine/shared/src/utils/i18n.ts` + `index.ts` | Added pluggable `registerEditorTranslator`, `translateEditorText`, and `editorLocaleVersion$` signal | Decoupled i18n bridge for internal BlockSuite UI without vendor-to-app circular deps |
| `affine/widgets/toolbar/src/utils.ts` + `toolbar.ts` | Translate floating toolbar labels/tooltips & reactively re-render on `editorLocaleVersion$` | Live ZH/EN translation for all element floating toolbars and More menus |
| `affine/components/src/toolbar/icon-button.ts`, `context-menu/button.ts`, `widgets/slash-menu/src/slash-menu-popover.ts` | Route string tooltips, context menu items, and slash menu labels through `translateEditorText` | Unified ZH/EN translation across tooltips, context menus, and slash menus |
| `affine/blocks/frame/src/frame-block.ts`, `affine/widgets/frame-title/src/frame-title.ts` | Read `ThemeProvider.theme$.value` during render instead of non-reactive `.peek()` | Ensure `{ light, dark }` adaptive frame fills and frame title contrast update immediately on live theme toggles |
| `affine/gfx/shape/src/shape-tool.ts` | Suppress giant floating ghost overlay in favor of clean crosshair, center click-placed shapes, lower tiny-drag discard threshold to 8px | Excalidraw-grade crisp precision when drawing shapes |
| `affine/gfx/connector/src/connector-tool.ts` | Support explicit `frontEndpointStyle`/`rearEndpointStyle` (Arrow vs Line), live hover anchor preview before drag, Shift 15° straight-line snapping, zero-length click cleanup | Direct Arrow (`A`) vs Line (`L`) tools with immediate magnetic snap feedback |
| `affine/blocks/root/src/edgeless/edgeless-keyboard.ts` | Add `R`/`D`/`O`/`G`/`A`/`L` direct shortcuts, `Enter` to edit selected shape text, `Escape` to exit drawing tool | Match Excalidraw keyboard muscle memory |
| `affine/gfx/text/src/effects.ts`, `affine/widgets/edgeless-toolbar/src/index.ts`, `panel/font-weight-and-style-panel.ts`, `affine/gfx/text/src/element-renderer/utils.ts`, `affine/blocks/surface/src/utils/font.ts` | Register `edgeless-font-family-panel`, `edgeless-font-weight-and-style-panel` & `edgeless-tool-icon-button` without legacy bottom toolbar; add offline weight/style & local CSS font-stack fallbacks | Fix empty `Aa` / `Regular` font dropdowns and make all font families visually distinct offline |
