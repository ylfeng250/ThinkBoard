# BlockSuite 包依赖图

> 由 `node tools/dep-graph/analyze.ts .cache/affine-upstream/blocksuite` 自动生成，请勿手改。
> 白名单：[tools/dep-graph/keep.json](../tools/dep-graph/keep.json)

## 汇总

| 项 | 包数 | 源码文件 | 源码体积 (KB) |
|---|---|---|---|
| 全部工作区包 | 73 | 2545 | 7385 |
| 白名单 | 46 | | |
| 依赖闭包（白名单 + 被拉进来的） | 56 | 2152 | 6766 |
| 可删除 | 17 | 393 | 619 |

## 被白名单间接拉进来的包

| 包 | 引入链 |
|---|---|
| @blocksuite/affine-block-callout | @blocksuite/affine-widget-drag-handle → @blocksuite/affine-block-callout |
| @blocksuite/affine-block-database | @blocksuite/affine-block-root → @blocksuite/affine-block-database |
| @blocksuite/affine-block-table | @blocksuite/affine-widget-toolbar → @blocksuite/affine-block-table |
| @blocksuite/affine-fragment-doc-title | @blocksuite/affine-block-note → @blocksuite/affine-fragment-doc-title |
| @blocksuite/affine-gfx-turbo-renderer | @blocksuite/affine-block-note → @blocksuite/affine-gfx-turbo-renderer |
| @blocksuite/affine-inline-comment | @blocksuite/affine-inline-preset → @blocksuite/affine-inline-comment |
| @blocksuite/affine-inline-footnote | @blocksuite/affine-inline-preset → @blocksuite/affine-inline-footnote |
| @blocksuite/affine-inline-latex | @blocksuite/affine-inline-preset → @blocksuite/affine-inline-latex |
| @blocksuite/affine-inline-mention | @blocksuite/affine-inline-preset → @blocksuite/affine-inline-mention |
| @blocksuite/data-view | @blocksuite/affine-foundation → @blocksuite/data-view |

## 计划删除候选的检查

| 候选 | 是否在闭包中 | 引入链 / 被谁依赖 |
|---|---|---|
| @blocksuite/affine-block-database | **是** | @blocksuite/affine-block-root → @blocksuite/affine-block-database |
| @blocksuite/affine-block-data-view | 否 | affine |
| @blocksuite/data-view | **是** | @blocksuite/affine-foundation → @blocksuite/data-view |
| @blocksuite/affine-block-table | **是** | @blocksuite/affine-widget-toolbar → @blocksuite/affine-block-table |
| @blocksuite/affine-inline-comment | **是** | @blocksuite/affine-inline-preset → @blocksuite/affine-inline-comment |
| @blocksuite/affine-widget-keyboard-toolbar | 否 | affine |
| @blocksuite/affine-block-code | 否 | affine |
| @blocksuite/affine-block-latex | 否 | affine, widget-keyboard-toolbar |
| @blocksuite/affine-inline-latex | **是** | @blocksuite/affine-inline-preset → @blocksuite/affine-inline-latex |

## 可直接删除的包（不在闭包中）

- @blocksuite/affine（affine/all）
- @blocksuite/affine-block-code（affine/blocks/code）
- @blocksuite/affine-block-data-view（affine/blocks/data-view）
- @blocksuite/affine-block-latex（affine/blocks/latex）
- @blocksuite/affine-block-surface-ref（affine/blocks/surface-ref）
- @blocksuite/affine-fragment-adapter-panel（affine/fragments/adapter-panel）
- @blocksuite/affine-fragment-frame-panel（affine/fragments/frame-panel）
- @blocksuite/affine-fragment-outline（affine/fragments/outline）
- @blocksuite/affine-gfx-link（affine/gfx/link）
- @blocksuite/affine-gfx-template（affine/gfx/template）
- @blocksuite/affine-widget-keyboard-toolbar（affine/widgets/keyboard-toolbar）
- @blocksuite/affine-widget-note-slicer（affine/widgets/note-slicer）
- @blocksuite/affine-widget-page-dragging-area（affine/widgets/page-dragging-area）
- @blocksuite/affine-widget-scroll-anchoring（affine/widgets/scroll-anchoring）
- @blocksuite/bs-docs（docs）
- @blocksuite/integration-test（integration-test）
- @blocksuite/playground（playground）

## 闭包中第三方依赖（按使用次数）

| 依赖 | 版本范围 | 闭包内使用次数 | 全部使用次数 |
|---|---|---|---|
| lit | ^3.2.0 | 50 | 65 |
| @preact/signals-core | ^1.8.0 | 41 | 51 |
| @blocksuite/icons | ^2.2.17 | 35 | 45 |
| @toeverything/theme | ^1.1.23 | 21 | 28 |
| yjs | ^13.6.27 | 21 | 24 |
| @types/lodash-es | ^4.17.12 | 21 | 22 |
| lodash-es | ^4.17.23 | 21 | 22 |
| zod | ^3.25.76 | 20 | 22 |
| rxjs | ^7.8.2 | 15 | 19 |
| @floating-ui/dom | ^1.6.13 | 14 | 18 |
| @lit/context | ^1.1.2 | 12 | 14 |
| @types/mdast | ^4.0.4 | 6 | 7 |
| fractional-indexing | ^3.2.0 | 5 | 5 |
| lit-html | ^3.2.1 | 5 | 5 |
| @emotion/css | ^11.13.5 | 4 | 4 |
| file-type | ^21.0.0 | 3 | 3 |
| date-fns | ^4.4.0 | 3 | 3 |
| dompurify | ^3.4.11 | 3 | 3 |
| @types/hast | ^3.0.4 | 3 | 3 |
| lib0 | ^0.2.114 | 3 | 3 |
| remark-math | ^6.0.0 | 2 | 3 |
| html2canvas | ^1.4.1 | 2 | 2 |
| nanoid | ^5.1.6 | 2 | 2 |
| rehype-parse | ^9.0.0 | 2 | 2 |
| unified | ^11.0.5 | 2 | 2 |
| y-protocols | ^1.0.6 | 2 | 3 |
| shiki | ^3.19.0 | 1 | 2 |
| katex | ^0.16.27 | 1 | 3 |
| @vanilla-extract/css | ^1.17.0 | 1 | 2 |
| pdf-lib | ^1.17.1 | 1 | 1 |
| @lottiefiles/dotlottie-wc | ^0.9.4 | 1 | 1 |
| @emotion/hash | ^0.9.2 | 1 | 1 |
| clsx | ^2.1.1 | 1 | 1 |
| simple-xml-to-json | ^1.2.2 | 1 | 1 |
| collapse-white-space | ^2.1.0 | 1 | 1 |
| @types/bytes | ^3.1.5 | 1 | 1 |
| bytes | ^3.1.2 | 1 | 1 |
| mdast-util-gfm-autolink-literal | ^2.0.1 | 1 | 1 |
| mdast-util-gfm-footnote | ^2.1.0 | 1 | 1 |
| mdast-util-gfm-strikethrough | ^2.0.0 | 1 | 1 |
| mdast-util-gfm-table | ^2.0.0 | 1 | 1 |
| mdast-util-gfm-task-list-item | ^2.0.0 | 1 | 1 |
| micromark-extension-gfm-autolink-literal | ^2.1.0 | 1 | 1 |
| micromark-extension-gfm-footnote | ^2.1.0 | 1 | 1 |
| micromark-extension-gfm-strikethrough | ^2.1.0 | 1 | 1 |
| micromark-extension-gfm-table | ^2.1.0 | 1 | 1 |
| micromark-extension-gfm-task-list-item | ^2.1.0 | 1 | 1 |
| micromark-util-combine-extensions | ^2.0.0 | 1 | 1 |
| pdfmake | ^0.2.20 | 1 | 1 |
| quick-lru | ^7.3.0 | 1 | 1 |
| rehype-stringify | ^10.0.0 | 1 | 1 |
| remark-parse | ^11.0.0 | 1 | 1 |
| remark-stringify | ^11.0.0 | 1 | 1 |
| tldts | ^7.0.19 | 1 | 1 |
| ts-pattern | ^5.1.0 | 1 | 1 |
| unist-util-visit | ^5.0.0 | 1 | 1 |
| fflate | ^0.8.2 | 1 | 1 |
| js-yaml | ^5.0.0 | 1 | 1 |
| jszip | ^3.10.1 | 1 | 1 |
| mammoth | ^1.11.0 | 1 | 1 |
| @atlaskit/pragmatic-drag-and-drop | ^2.0.0 | 1 | 1 |
| @atlaskit/pragmatic-drag-and-drop-auto-scroll | ^3.0.0 | 1 | 1 |
| @atlaskit/pragmatic-drag-and-drop-hitbox | ^2.0.0 | 1 | 1 |
| lz-string | ^1.5.0 | 1 | 2 |
| w3c-keyname | ^2.2.8 | 1 | 1 |
| @types/lodash.ismatch | ^4.4.9 | 1 | 1 |
| lodash.ismatch | ^4.4.0 | 1 | 1 |
| minimatch | ^10.2.5 | 1 | 1 |
| idb | ^8.0.0 | 1 | 1 |
| idb-keyval | ^6.2.2 | 1 | 1 |

## 全部包

| 包 | 目录 | 许可证 | 状态 | 工作区依赖数 | 被依赖数 | 源码 KB |
|---|---|---|---|---|---|---|
| @blocksuite/affine | affine/all | MIT | drop | 69 | 2 | 25 |
| @blocksuite/affine-block-attachment | affine/blocks/attachment | MIT | keep | 9 | 5 | 71 |
| @blocksuite/affine-block-bookmark | affine/blocks/bookmark | MIT | keep | 11 | 4 | 63 |
| @blocksuite/affine-block-callout | affine/blocks/callout | MIT | pulled-in | 9 | 2 | 35 |
| @blocksuite/affine-block-code | affine/blocks/code | MIT | drop | 14 | 1 | 86 |
| @blocksuite/affine-block-data-view | affine/blocks/data-view | MIT | drop | 10 | 1 | 28 |
| @blocksuite/affine-block-database | affine/blocks/database | MIT | pulled-in | 13 | 5 | 159 |
| @blocksuite/affine-block-divider | affine/blocks/divider | MIT | keep | 7 | 1 | 10 |
| @blocksuite/affine-block-edgeless-text | affine/blocks/edgeless-text | MIT | keep | 10 | 2 | 18 |
| @blocksuite/affine-block-embed | affine/blocks/embed | MIT | keep | 9 | 8 | 432 |
| @blocksuite/affine-block-embed-doc | affine/blocks/embed-doc | MIT | keep | 12 | 2 | 228 |
| @blocksuite/affine-block-frame | affine/blocks/frame | MIT | keep | 11 | 5 | 80 |
| @blocksuite/affine-block-image | affine/blocks/image | MIT | keep | 11 | 5 | 87 |
| @blocksuite/affine-block-latex | affine/blocks/latex | MIT | drop | 9 | 2 | 19 |
| @blocksuite/affine-block-list | affine/blocks/list | MIT | keep | 10 | 3 | 62 |
| @blocksuite/affine-block-note | affine/blocks/note | MIT | keep | 14 | 8 | 156 |
| @blocksuite/affine-block-paragraph | affine/blocks/paragraph | MIT | keep | 10 | 4 | 86 |
| @blocksuite/affine-block-root | affine/blocks/root | MIT | keep | 30 | 1 | 184 |
| @blocksuite/affine-block-surface | affine/blocks/surface | MIT | keep | 6 | 33 | 249 |
| @blocksuite/affine-block-surface-ref | affine/blocks/surface-ref | MIT | drop | 11 | 2 | 64 |
| @blocksuite/affine-block-table | affine/blocks/table | MIT | pulled-in | 10 | 3 | 115 |
| @blocksuite/affine-components | affine/components | MIT | keep | 6 | 47 | 391 |
| @blocksuite/data-view | affine/data-view | MIT | pulled-in | 5 | 7 | 1028 |
| @blocksuite/affine-ext-loader | affine/ext-loader | MIT | keep | 2 | 59 | 14 |
| @blocksuite/affine-foundation | affine/foundation | MIT | keep | 7 | 1 | 10 |
| @blocksuite/affine-fragment-adapter-panel | affine/fragments/adapter-panel | MIT | drop | 5 | 1 | 18 |
| @blocksuite/affine-fragment-doc-title | affine/fragments/doc-title | MIT | pulled-in | 7 | 4 | 8 |
| @blocksuite/affine-fragment-frame-panel | affine/fragments/frame-panel | MIT | drop | 9 | 1 | 52 |
| @blocksuite/affine-fragment-outline | affine/fragments/outline | MIT | drop | 8 | 1 | 77 |
| @blocksuite/affine-gfx-brush | affine/gfx/brush | MIT | keep | 8 | 2 | 75 |
| @blocksuite/affine-gfx-connector | affine/gfx/connector | MIT | keep | 11 | 4 | 125 |
| @blocksuite/affine-gfx-group | affine/gfx/group | MIT | keep | 10 | 2 | 28 |
| @blocksuite/affine-gfx-link | affine/gfx/link | MIT | drop | 8 | 1 | 5 |
| @blocksuite/affine-gfx-mindmap | affine/gfx/mindmap | MIT | keep | 15 | 2 | 217 |
| @blocksuite/affine-gfx-note | affine/gfx/note | MIT | keep | 12 | 2 | 62 |
| @blocksuite/affine-gfx-pointer | affine/gfx/pointer | MIT | keep | 7 | 4 | 39 |
| @blocksuite/affine-gfx-shape | affine/gfx/shape | MIT | keep | 11 | 4 | 159 |
| @blocksuite/affine-gfx-template | affine/gfx/template | MIT | drop | 9 | 1 | 144 |
| @blocksuite/affine-gfx-text | affine/gfx/text | MIT | keep | 9 | 8 | 57 |
| @blocksuite/affine-gfx-turbo-renderer | affine/gfx/turbo-renderer | MIT | pulled-in | 4 | 6 | 33 |
| @blocksuite/affine-inline-comment | affine/inlines/comment | MIT | pulled-in | 6 | 3 | 14 |
| @blocksuite/affine-inline-footnote | affine/inlines/footnote | MIT | pulled-in | 7 | 2 | 27 |
| @blocksuite/affine-inline-latex | affine/inlines/latex | MIT | pulled-in | 8 | 6 | 27 |
| @blocksuite/affine-inline-link | affine/inlines/link | MIT | keep | 8 | 4 | 42 |
| @blocksuite/affine-inline-mention | affine/inlines/mention | MIT | pulled-in | 5 | 2 | 6 |
| @blocksuite/affine-inline-preset | affine/inlines/preset | MIT | keep | 13 | 11 | 75 |
| @blocksuite/affine-inline-reference | affine/inlines/reference | MIT | keep | 7 | 7 | 34 |
| @blocksuite/affine-model | affine/model | MIT | keep | 3 | 57 | 158 |
| @blocksuite/affine-rich-text | affine/rich-text | MIT | keep | 6 | 28 | 28 |
| @blocksuite/affine-shared | affine/shared | MIT | keep | 4 | 62 | 519 |
| @blocksuite/affine-widget-drag-handle | affine/widgets/drag-handle | MIT | keep | 14 | 2 | 122 |
| @blocksuite/affine-widget-edgeless-auto-connect | affine/widgets/edgeless-auto-connect | MIT | keep | 7 | 1 | 18 |
| @blocksuite/affine-widget-edgeless-dragging-area | affine/widgets/edgeless-dragging-area | MIT | keep | 4 | 1 | 3 |
| @blocksuite/affine-widget-edgeless-selected-rect | affine/widgets/edgeless-selected-rect | MIT | keep | 11 | 2 | 78 |
| @blocksuite/affine-widget-edgeless-toolbar | affine/widgets/edgeless-toolbar | MIT | keep | 7 | 13 | 74 |
| @blocksuite/affine-widget-edgeless-zoom-toolbar | affine/widgets/edgeless-zoom-toolbar | MIT | keep | 7 | 1 | 16 |
| @blocksuite/affine-widget-frame-title | affine/widgets/frame-title | MIT | keep | 8 | 2 | 17 |
| @blocksuite/affine-widget-keyboard-toolbar | affine/widgets/keyboard-toolbar | MIT | drop | 23 | 1 | 62 |
| @blocksuite/affine-widget-linked-doc | affine/widgets/linked-doc | MIT | keep | 9 | 1 | 158 |
| @blocksuite/affine-widget-note-slicer | affine/widgets/note-slicer | MIT | drop | 8 | 1 | 13 |
| @blocksuite/affine-widget-page-dragging-area | affine/widgets/page-dragging-area | MIT | drop | 4 | 1 | 12 |
| @blocksuite/affine-widget-remote-selection | affine/widgets/remote-selection | MIT | keep | 5 | 1 | 24 |
| @blocksuite/affine-widget-scroll-anchoring | affine/widgets/scroll-anchoring | MIT | drop | 5 | 1 | 9 |
| @blocksuite/affine-widget-slash-menu | affine/widgets/slash-menu | MIT | keep | 7 | 14 | 53 |
| @blocksuite/affine-widget-toolbar | affine/widgets/toolbar | MIT | keep | 9 | 1 | 36 |
| @blocksuite/affine-widget-viewport-overlay | affine/widgets/viewport-overlay | MIT | keep | 3 | 1 | 3 |
| @blocksuite/bs-docs | docs | MPL-2.0 | drop | 0 | 0 | 0 |
| @blocksuite/global | framework/global | MIT | keep | 0 | 59 | 127 |
| @blocksuite/std | framework/std | MIT | keep | 2 | 64 | 574 |
| @blocksuite/store | framework/store | MIT | keep | 2 | 48 | 211 |
| @blocksuite/sync | framework/sync | MIT | keep | 1 | 3 | 40 |
| @blocksuite/integration-test | integration-test | MIT | drop | 1 | 1 | 6 |
| @blocksuite/playground | playground | MIT | drop | 5 | 0 | 0 |

## 依赖图

绿色 = 白名单，黄色 = 被间接拉入，灰色 = 可删除。

```mermaid
flowchart LR
  subgraph affine_all["affine/all"]
    affine["affine"]
  end
  subgraph affine_blocks["affine/blocks"]
    block_attachment["block-attachment"]
    block_bookmark["block-bookmark"]
    block_callout["block-callout"]
    block_code["block-code"]
    block_data_view["block-data-view"]
    block_database["block-database"]
    block_divider["block-divider"]
    block_edgeless_text["block-edgeless-text"]
    block_embed["block-embed"]
    block_embed_doc["block-embed-doc"]
    block_frame["block-frame"]
    block_image["block-image"]
    block_latex["block-latex"]
    block_list["block-list"]
    block_note["block-note"]
    block_paragraph["block-paragraph"]
    block_root["block-root"]
    block_surface["block-surface"]
    block_surface_ref["block-surface-ref"]
    block_table["block-table"]
  end
  subgraph affine_components["affine/components"]
    components["components"]
  end
  subgraph affine_data_view["affine/data-view"]
    data_view["data-view"]
  end
  subgraph affine_ext_loader["affine/ext-loader"]
    ext_loader["ext-loader"]
  end
  subgraph affine_foundation["affine/foundation"]
    foundation["foundation"]
  end
  subgraph affine_fragments["affine/fragments"]
    fragment_adapter_panel["fragment-adapter-panel"]
    fragment_doc_title["fragment-doc-title"]
    fragment_frame_panel["fragment-frame-panel"]
    fragment_outline["fragment-outline"]
  end
  subgraph affine_gfx["affine/gfx"]
    gfx_brush["gfx-brush"]
    gfx_connector["gfx-connector"]
    gfx_group["gfx-group"]
    gfx_link["gfx-link"]
    gfx_mindmap["gfx-mindmap"]
    gfx_note["gfx-note"]
    gfx_pointer["gfx-pointer"]
    gfx_shape["gfx-shape"]
    gfx_template["gfx-template"]
    gfx_text["gfx-text"]
    gfx_turbo_renderer["gfx-turbo-renderer"]
  end
  subgraph affine_inlines["affine/inlines"]
    inline_comment["inline-comment"]
    inline_footnote["inline-footnote"]
    inline_latex["inline-latex"]
    inline_link["inline-link"]
    inline_mention["inline-mention"]
    inline_preset["inline-preset"]
    inline_reference["inline-reference"]
  end
  subgraph affine_model["affine/model"]
    model["model"]
  end
  subgraph affine_rich_text["affine/rich-text"]
    rich_text["rich-text"]
  end
  subgraph affine_shared["affine/shared"]
    shared["shared"]
  end
  subgraph affine_widgets["affine/widgets"]
    widget_drag_handle["widget-drag-handle"]
    widget_edgeless_auto_connect["widget-edgeless-auto-connect"]
    widget_edgeless_dragging_area["widget-edgeless-dragging-area"]
    widget_edgeless_selected_rect["widget-edgeless-selected-rect"]
    widget_edgeless_toolbar["widget-edgeless-toolbar"]
    widget_edgeless_zoom_toolbar["widget-edgeless-zoom-toolbar"]
    widget_frame_title["widget-frame-title"]
    widget_keyboard_toolbar["widget-keyboard-toolbar"]
    widget_linked_doc["widget-linked-doc"]
    widget_note_slicer["widget-note-slicer"]
    widget_page_dragging_area["widget-page-dragging-area"]
    widget_remote_selection["widget-remote-selection"]
    widget_scroll_anchoring["widget-scroll-anchoring"]
    widget_slash_menu["widget-slash-menu"]
    widget_toolbar["widget-toolbar"]
    widget_viewport_overlay["widget-viewport-overlay"]
  end
  subgraph docs["docs"]
    bs_docs["bs-docs"]
  end
  subgraph framework_global["framework/global"]
    global["global"]
  end
  subgraph framework_std["framework/std"]
    std["std"]
  end
  subgraph framework_store["framework/store"]
    store["store"]
  end
  subgraph framework_sync["framework/sync"]
    sync["sync"]
  end
  subgraph integration_test["integration-test"]
    integration_test["integration-test"]
  end
  subgraph playground["playground"]
    playground["playground"]
  end
  affine --> block_attachment
  affine --> block_bookmark
  affine --> block_callout
  affine --> block_code
  affine --> block_data_view
  affine --> block_database
  affine --> block_divider
  affine --> block_edgeless_text
  affine --> block_embed
  affine --> block_embed_doc
  affine --> block_frame
  affine --> block_image
  affine --> block_latex
  affine --> block_list
  affine --> block_note
  affine --> block_paragraph
  affine --> block_root
  affine --> block_surface
  affine --> block_surface_ref
  affine --> block_table
  affine --> components
  affine --> ext_loader
  affine --> foundation
  affine --> fragment_adapter_panel
  affine --> fragment_doc_title
  affine --> fragment_frame_panel
  affine --> fragment_outline
  affine --> gfx_brush
  affine --> gfx_connector
  affine --> gfx_group
  affine --> gfx_link
  affine --> gfx_mindmap
  affine --> gfx_note
  affine --> gfx_pointer
  affine --> gfx_shape
  affine --> gfx_template
  affine --> gfx_text
  affine --> gfx_turbo_renderer
  affine --> inline_comment
  affine --> inline_footnote
  affine --> inline_latex
  affine --> inline_link
  affine --> inline_mention
  affine --> inline_preset
  affine --> inline_reference
  affine --> model
  affine --> rich_text
  affine --> shared
  affine --> widget_drag_handle
  affine --> widget_edgeless_auto_connect
  affine --> widget_edgeless_dragging_area
  affine --> widget_edgeless_selected_rect
  affine --> widget_edgeless_toolbar
  affine --> widget_edgeless_zoom_toolbar
  affine --> widget_frame_title
  affine --> widget_keyboard_toolbar
  affine --> widget_linked_doc
  affine --> widget_note_slicer
  affine --> widget_page_dragging_area
  affine --> widget_remote_selection
  affine --> widget_scroll_anchoring
  affine --> widget_slash_menu
  affine --> widget_toolbar
  affine --> widget_viewport_overlay
  affine --> data_view
  affine --> global
  affine --> std
  affine --> store
  affine --> sync
  block_attachment --> block_surface
  block_attachment --> components
  block_attachment --> ext_loader
  block_attachment --> model
  block_attachment --> shared
  block_attachment --> widget_slash_menu
  block_attachment --> global
  block_attachment --> std
  block_attachment --> store
  block_bookmark --> block_embed
  block_bookmark --> block_embed_doc
  block_bookmark --> block_surface
  block_bookmark --> components
  block_bookmark --> ext_loader
  block_bookmark --> model
  block_bookmark --> shared
  block_bookmark --> widget_slash_menu
  block_bookmark --> global
  block_bookmark --> std
  block_bookmark --> store
  block_callout --> components
  block_callout --> ext_loader
  block_callout --> inline_preset
  block_callout --> model
  block_callout --> rich_text
  block_callout --> shared
  block_callout --> widget_slash_menu
  block_callout --> std
  block_callout --> store
  block_code --> components
  block_code --> ext_loader
  block_code --> gfx_turbo_renderer
  block_code --> inline_comment
  block_code --> inline_latex
  block_code --> inline_link
  block_code --> inline_preset
  block_code --> model
  block_code --> rich_text
  block_code --> shared
  block_code --> widget_slash_menu
  block_code --> global
  block_code --> std
  block_code --> store
  block_data_view --> block_database
  block_data_view --> components
  block_data_view --> ext_loader
  block_data_view --> model
  block_data_view --> shared
  block_data_view --> widget_slash_menu
  block_data_view --> data_view
  block_data_view --> global
  block_data_view --> std
  block_data_view --> store
  block_database --> components
  block_database --> ext_loader
  block_database --> inline_preset
  block_database --> inline_reference
  block_database --> model
  block_database --> rich_text
  block_database --> shared
  block_database --> widget_drag_handle
  block_database --> widget_slash_menu
  block_database --> data_view
  block_database --> global
  block_database --> std
  block_database --> store
  block_divider --> components
  block_divider --> ext_loader
  block_divider --> model
  block_divider --> rich_text
  block_divider --> shared
  block_divider --> std
  block_divider --> store
  block_edgeless_text --> block_surface
  block_edgeless_text --> ext_loader
  block_edgeless_text --> gfx_text
  block_edgeless_text --> inline_preset
  block_edgeless_text --> model
  block_edgeless_text --> rich_text
  block_edgeless_text --> shared
  block_edgeless_text --> global
  block_edgeless_text --> std
  block_edgeless_text --> store
  block_embed --> block_surface
  block_embed --> components
  block_embed --> ext_loader
  block_embed --> model
  block_embed --> shared
  block_embed --> widget_slash_menu
  block_embed --> global
  block_embed --> std
  block_embed --> store
  block_embed_doc --> block_embed
  block_embed_doc --> block_surface
  block_embed_doc --> components
  block_embed_doc --> ext_loader
  block_embed_doc --> inline_reference
  block_embed_doc --> model
  block_embed_doc --> rich_text
  block_embed_doc --> shared
  block_embed_doc --> widget_slash_menu
  block_embed_doc --> global
  block_embed_doc --> std
  block_embed_doc --> store
  block_frame --> block_surface
  block_frame --> components
  block_frame --> ext_loader
  block_frame --> gfx_pointer
  block_frame --> model
  block_frame --> shared
  block_frame --> widget_edgeless_toolbar
  block_frame --> widget_frame_title
  block_frame --> global
  block_frame --> std
  block_frame --> store
  block_image --> block_note
  block_image --> block_surface
  block_image --> components
  block_image --> ext_loader
  block_image --> gfx_turbo_renderer
  block_image --> model
  block_image --> shared
  block_image --> widget_slash_menu
  block_image --> global
  block_image --> std
  block_image --> store
  block_latex --> block_note
  block_latex --> components
  block_latex --> ext_loader
  block_latex --> inline_latex
  block_latex --> model
  block_latex --> shared
  block_latex --> widget_slash_menu
  block_latex --> std
  block_latex --> store
  block_list --> components
  block_list --> ext_loader
  block_list --> gfx_turbo_renderer
  block_list --> inline_preset
  block_list --> model
  block_list --> rich_text
  block_list --> shared
  block_list --> global
  block_list --> std
  block_list --> store
  block_note --> block_embed
  block_note --> block_surface
  block_note --> components
  block_note --> ext_loader
  block_note --> fragment_doc_title
  block_note --> gfx_turbo_renderer
  block_note --> inline_preset
  block_note --> model
  block_note --> rich_text
  block_note --> shared
  block_note --> widget_slash_menu
  block_note --> global
  block_note --> std
  block_note --> store
  block_paragraph --> components
  block_paragraph --> ext_loader
  block_paragraph --> gfx_turbo_renderer
  block_paragraph --> inline_preset
  block_paragraph --> model
  block_paragraph --> rich_text
  block_paragraph --> shared
  block_paragraph --> global
  block_paragraph --> std
  block_paragraph --> store
  block_root --> block_attachment
  block_root --> block_bookmark
  block_root --> block_database
  block_root --> block_edgeless_text
  block_root --> block_embed
  block_root --> block_frame
  block_root --> block_image
  block_root --> block_note
  block_root --> block_paragraph
  block_root --> block_surface
  block_root --> components
  block_root --> ext_loader
  block_root --> gfx_brush
  block_root --> gfx_connector
  block_root --> gfx_group
  block_root --> gfx_mindmap
  block_root --> gfx_note
  block_root --> gfx_pointer
  block_root --> gfx_shape
  block_root --> gfx_text
  block_root --> inline_latex
  block_root --> inline_preset
  block_root --> model
  block_root --> rich_text
  block_root --> shared
  block_root --> widget_edgeless_toolbar
  block_root --> data_view
  block_root --> global
  block_root --> std
  block_root --> store
  block_surface --> ext_loader
  block_surface --> model
  block_surface --> shared
  block_surface --> global
  block_surface --> std
  block_surface --> store
  block_surface_ref --> block_frame
  block_surface_ref --> block_surface
  block_surface_ref --> components
  block_surface_ref --> ext_loader
  block_surface_ref --> inline_reference
  block_surface_ref --> model
  block_surface_ref --> shared
  block_surface_ref --> widget_slash_menu
  block_surface_ref --> global
  block_surface_ref --> std
  block_surface_ref --> store
  block_table --> components
  block_table --> ext_loader
  block_table --> inline_preset
  block_table --> model
  block_table --> rich_text
  block_table --> shared
  block_table --> widget_slash_menu
  block_table --> global
  block_table --> std
  block_table --> store
  components --> model
  components --> shared
  components --> global
  components --> std
  components --> store
  components --> sync
  data_view --> components
  data_view --> shared
  data_view --> global
  data_view --> std
  data_view --> store
  ext_loader --> global
  ext_loader --> store
  foundation --> components
  foundation --> ext_loader
  foundation --> rich_text
  foundation --> shared
  foundation --> data_view
  foundation --> std
  foundation --> store
  fragment_adapter_panel --> components
  fragment_adapter_panel --> ext_loader
  fragment_adapter_panel --> shared
  fragment_adapter_panel --> global
  fragment_adapter_panel --> store
  fragment_doc_title --> ext_loader
  fragment_doc_title --> model
  fragment_doc_title --> rich_text
  fragment_doc_title --> shared
  fragment_doc_title --> global
  fragment_doc_title --> std
  fragment_doc_title --> store
  fragment_frame_panel --> block_frame
  fragment_frame_panel --> block_surface
  fragment_frame_panel --> ext_loader
  fragment_frame_panel --> model
  fragment_frame_panel --> rich_text
  fragment_frame_panel --> shared
  fragment_frame_panel --> global
  fragment_frame_panel --> std
  fragment_frame_panel --> store
  fragment_outline --> block_note
  fragment_outline --> ext_loader
  fragment_outline --> fragment_doc_title
  fragment_outline --> model
  fragment_outline --> shared
  fragment_outline --> global
  fragment_outline --> std
  fragment_outline --> store
  gfx_brush --> block_surface
  gfx_brush --> components
  gfx_brush --> ext_loader
  gfx_brush --> model
  gfx_brush --> shared
  gfx_brush --> widget_edgeless_toolbar
  gfx_brush --> global
  gfx_brush --> std
  gfx_connector --> block_surface
  gfx_connector --> components
  gfx_connector --> ext_loader
  gfx_connector --> gfx_text
  gfx_connector --> model
  gfx_connector --> rich_text
  gfx_connector --> shared
  gfx_connector --> widget_edgeless_toolbar
  gfx_connector --> global
  gfx_connector --> std
  gfx_connector --> store
  gfx_group --> block_surface
  gfx_group --> components
  gfx_group --> ext_loader
  gfx_group --> gfx_text
  gfx_group --> model
  gfx_group --> rich_text
  gfx_group --> shared
  gfx_group --> widget_edgeless_toolbar
  gfx_group --> global
  gfx_group --> std
  gfx_link --> block_bookmark
  gfx_link --> block_embed
  gfx_link --> block_surface
  gfx_link --> components
  gfx_link --> ext_loader
  gfx_link --> shared
  gfx_link --> widget_edgeless_toolbar
  gfx_link --> std
  gfx_mindmap --> block_attachment
  gfx_mindmap --> block_image
  gfx_mindmap --> block_surface
  gfx_mindmap --> components
  gfx_mindmap --> ext_loader
  gfx_mindmap --> gfx_connector
  gfx_mindmap --> gfx_pointer
  gfx_mindmap --> gfx_shape
  gfx_mindmap --> gfx_text
  gfx_mindmap --> model
  gfx_mindmap --> shared
  gfx_mindmap --> widget_edgeless_toolbar
  gfx_mindmap --> global
  gfx_mindmap --> std
  gfx_mindmap --> store
  gfx_note --> block_attachment
  gfx_note --> block_bookmark
  gfx_note --> block_image
  gfx_note --> block_surface
  gfx_note --> components
  gfx_note --> ext_loader
  gfx_note --> model
  gfx_note --> rich_text
  gfx_note --> shared
  gfx_note --> widget_edgeless_toolbar
  gfx_note --> global
  gfx_note --> std
  gfx_pointer --> block_surface
  gfx_pointer --> ext_loader
  gfx_pointer --> model
  gfx_pointer --> shared
  gfx_pointer --> widget_edgeless_toolbar
  gfx_pointer --> global
  gfx_pointer --> std
  gfx_shape --> block_surface
  gfx_shape --> components
  gfx_shape --> ext_loader
  gfx_shape --> gfx_text
  gfx_shape --> model
  gfx_shape --> rich_text
  gfx_shape --> shared
  gfx_shape --> widget_edgeless_toolbar
  gfx_shape --> global
  gfx_shape --> std
  gfx_shape --> store
  gfx_template --> block_surface
  gfx_template --> components
  gfx_template --> ext_loader
  gfx_template --> model
  gfx_template --> shared
  gfx_template --> widget_edgeless_toolbar
  gfx_template --> global
  gfx_template --> std
  gfx_template --> store
  gfx_text --> block_surface
  gfx_text --> components
  gfx_text --> ext_loader
  gfx_text --> model
  gfx_text --> rich_text
  gfx_text --> shared
  gfx_text --> widget_edgeless_toolbar
  gfx_text --> global
  gfx_text --> std
  gfx_turbo_renderer --> shared
  gfx_turbo_renderer --> global
  gfx_turbo_renderer --> std
  gfx_turbo_renderer --> store
  inline_comment --> ext_loader
  inline_comment --> rich_text
  inline_comment --> shared
  inline_comment --> global
  inline_comment --> std
  inline_comment --> store
  inline_footnote --> components
  inline_footnote --> ext_loader
  inline_footnote --> model
  inline_footnote --> shared
  inline_footnote --> global
  inline_footnote --> std
  inline_footnote --> store
  inline_latex --> components
  inline_latex --> ext_loader
  inline_latex --> model
  inline_latex --> rich_text
  inline_latex --> shared
  inline_latex --> global
  inline_latex --> std
  inline_latex --> store
  inline_link --> components
  inline_link --> ext_loader
  inline_link --> inline_reference
  inline_link --> model
  inline_link --> shared
  inline_link --> global
  inline_link --> std
  inline_link --> store
  inline_mention --> ext_loader
  inline_mention --> shared
  inline_mention --> global
  inline_mention --> std
  inline_mention --> store
  inline_preset --> components
  inline_preset --> ext_loader
  inline_preset --> inline_comment
  inline_preset --> inline_footnote
  inline_preset --> inline_latex
  inline_preset --> inline_link
  inline_preset --> inline_mention
  inline_preset --> inline_reference
  inline_preset --> model
  inline_preset --> rich_text
  inline_preset --> shared
  inline_preset --> std
  inline_preset --> store
  inline_reference --> components
  inline_reference --> ext_loader
  inline_reference --> model
  inline_reference --> shared
  inline_reference --> global
  inline_reference --> std
  inline_reference --> store
  model --> global
  model --> std
  model --> store
  rich_text --> components
  rich_text --> model
  rich_text --> shared
  rich_text --> global
  rich_text --> std
  rich_text --> store
  shared --> model
  shared --> global
  shared --> std
  shared --> store
  widget_drag_handle --> block_callout
  widget_drag_handle --> block_embed
  widget_drag_handle --> block_list
  widget_drag_handle --> block_note
  widget_drag_handle --> block_paragraph
  widget_drag_handle --> block_surface
  widget_drag_handle --> components
  widget_drag_handle --> ext_loader
  widget_drag_handle --> model
  widget_drag_handle --> rich_text
  widget_drag_handle --> shared
  widget_drag_handle --> global
  widget_drag_handle --> std
  widget_drag_handle --> store
  widget_edgeless_auto_connect --> block_surface
  widget_edgeless_auto_connect --> components
  widget_edgeless_auto_connect --> ext_loader
  widget_edgeless_auto_connect --> model
  widget_edgeless_auto_connect --> shared
  widget_edgeless_auto_connect --> global
  widget_edgeless_auto_connect --> std
  widget_edgeless_dragging_area --> block_surface
  widget_edgeless_dragging_area --> ext_loader
  widget_edgeless_dragging_area --> model
  widget_edgeless_dragging_area --> std
  widget_edgeless_selected_rect --> block_frame
  widget_edgeless_selected_rect --> block_surface
  widget_edgeless_selected_rect --> components
  widget_edgeless_selected_rect --> ext_loader
  widget_edgeless_selected_rect --> gfx_connector
  widget_edgeless_selected_rect --> gfx_shape
  widget_edgeless_selected_rect --> gfx_text
  widget_edgeless_selected_rect --> model
  widget_edgeless_selected_rect --> shared
  widget_edgeless_selected_rect --> global
  widget_edgeless_selected_rect --> std
  widget_edgeless_toolbar --> block_surface
  widget_edgeless_toolbar --> components
  widget_edgeless_toolbar --> ext_loader
  widget_edgeless_toolbar --> model
  widget_edgeless_toolbar --> shared
  widget_edgeless_toolbar --> global
  widget_edgeless_toolbar --> std
  widget_edgeless_zoom_toolbar --> block_surface
  widget_edgeless_zoom_toolbar --> components
  widget_edgeless_zoom_toolbar --> ext_loader
  widget_edgeless_zoom_toolbar --> model
  widget_edgeless_zoom_toolbar --> shared
  widget_edgeless_zoom_toolbar --> global
  widget_edgeless_zoom_toolbar --> std
  widget_frame_title --> block_surface
  widget_frame_title --> components
  widget_frame_title --> ext_loader
  widget_frame_title --> model
  widget_frame_title --> rich_text
  widget_frame_title --> shared
  widget_frame_title --> global
  widget_frame_title --> std
  widget_keyboard_toolbar --> block_attachment
  widget_keyboard_toolbar --> block_database
  widget_keyboard_toolbar --> block_embed
  widget_keyboard_toolbar --> block_image
  widget_keyboard_toolbar --> block_latex
  widget_keyboard_toolbar --> block_list
  widget_keyboard_toolbar --> block_note
  widget_keyboard_toolbar --> block_paragraph
  widget_keyboard_toolbar --> block_surface
  widget_keyboard_toolbar --> block_surface_ref
  widget_keyboard_toolbar --> block_table
  widget_keyboard_toolbar --> components
  widget_keyboard_toolbar --> ext_loader
  widget_keyboard_toolbar --> fragment_doc_title
  widget_keyboard_toolbar --> inline_latex
  widget_keyboard_toolbar --> inline_link
  widget_keyboard_toolbar --> inline_preset
  widget_keyboard_toolbar --> model
  widget_keyboard_toolbar --> rich_text
  widget_keyboard_toolbar --> shared
  widget_keyboard_toolbar --> data_view
  widget_keyboard_toolbar --> global
  widget_keyboard_toolbar --> std
  widget_linked_doc --> components
  widget_linked_doc --> ext_loader
  widget_linked_doc --> inline_reference
  widget_linked_doc --> model
  widget_linked_doc --> rich_text
  widget_linked_doc --> shared
  widget_linked_doc --> global
  widget_linked_doc --> std
  widget_linked_doc --> store
  widget_note_slicer --> block_note
  widget_note_slicer --> block_surface
  widget_note_slicer --> ext_loader
  widget_note_slicer --> model
  widget_note_slicer --> shared
  widget_note_slicer --> widget_edgeless_selected_rect
  widget_note_slicer --> global
  widget_note_slicer --> std
  widget_page_dragging_area --> ext_loader
  widget_page_dragging_area --> model
  widget_page_dragging_area --> shared
  widget_page_dragging_area --> std
  widget_remote_selection --> block_surface
  widget_remote_selection --> ext_loader
  widget_remote_selection --> model
  widget_remote_selection --> shared
  widget_remote_selection --> std
  widget_scroll_anchoring --> ext_loader
  widget_scroll_anchoring --> model
  widget_scroll_anchoring --> shared
  widget_scroll_anchoring --> global
  widget_scroll_anchoring --> std
  widget_slash_menu --> components
  widget_slash_menu --> ext_loader
  widget_slash_menu --> rich_text
  widget_slash_menu --> shared
  widget_slash_menu --> global
  widget_slash_menu --> std
  widget_slash_menu --> store
  widget_toolbar --> block_database
  widget_toolbar --> block_surface
  widget_toolbar --> block_table
  widget_toolbar --> components
  widget_toolbar --> ext_loader
  widget_toolbar --> model
  widget_toolbar --> shared
  widget_toolbar --> global
  widget_toolbar --> std
  widget_viewport_overlay --> ext_loader
  widget_viewport_overlay --> model
  widget_viewport_overlay --> std
  std --> global
  std --> store
  store --> global
  store --> sync
  sync --> global
  integration_test --> affine
  playground --> affine
  playground --> model
  playground --> shared
  playground --> data_view
  playground --> integration_test
  classDef keep fill:#c8f7c5
  classDef pulled fill:#fff3b0
  classDef drop fill:#e5e5e5
  class global,store,std,sync,model,shared,components,foundation,ext_loader,rich_text,inline_preset,inline_link,inline_reference,block_root,block_surface,block_note,block_paragraph,block_list,block_divider,block_image,block_attachment,block_bookmark,block_frame,block_edgeless_text,block_embed,block_embed_doc,gfx_shape,gfx_connector,gfx_brush,gfx_text,gfx_mindmap,gfx_group,gfx_note,gfx_pointer,widget_edgeless_toolbar,widget_toolbar,widget_drag_handle,widget_slash_menu,widget_linked_doc,widget_frame_title,widget_edgeless_zoom_toolbar,widget_remote_selection,widget_edgeless_auto_connect,widget_edgeless_selected_rect,widget_edgeless_dragging_area,widget_viewport_overlay keep
  class block_callout,block_database,block_table,fragment_doc_title,gfx_turbo_renderer,inline_comment,inline_footnote,inline_latex,inline_mention,data_view pulled
  class affine,block_code,block_data_view,block_latex,block_surface_ref,fragment_adapter_panel,fragment_frame_panel,fragment_outline,gfx_link,gfx_template,widget_keyboard_toolbar,widget_note_slicer,widget_page_dragging_area,widget_scroll_anchoring,bs_docs,integration_test,playground drop
```
