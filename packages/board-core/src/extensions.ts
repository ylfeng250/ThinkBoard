import { AttachmentStoreExtension } from '@blocksuite/affine-block-attachment/store';
import { AttachmentViewExtension } from '@blocksuite/affine-block-attachment/view';
import { BookmarkStoreExtension } from '@blocksuite/affine-block-bookmark/store';
import { BookmarkViewExtension } from '@blocksuite/affine-block-bookmark/view';
import { CalloutStoreExtension } from '@blocksuite/affine-block-callout/store';
import { CalloutViewExtension } from '@blocksuite/affine-block-callout/view';
import { DividerStoreExtension } from '@blocksuite/affine-block-divider/store';
import { DividerViewExtension } from '@blocksuite/affine-block-divider/view';
import { EdgelessTextStoreExtension } from '@blocksuite/affine-block-edgeless-text/store';
import { EdgelessTextViewExtension } from '@blocksuite/affine-block-edgeless-text/view';
import { EmbedStoreExtension } from '@blocksuite/affine-block-embed/store';
import { EmbedViewExtension } from '@blocksuite/affine-block-embed/view';
import { EmbedDocStoreExtension } from '@blocksuite/affine-block-embed-doc/store';
import { EmbedDocViewExtension } from '@blocksuite/affine-block-embed-doc/view';
import { FrameStoreExtension } from '@blocksuite/affine-block-frame/store';
import { FrameViewExtension } from '@blocksuite/affine-block-frame/view';
import { ImageStoreExtension } from '@blocksuite/affine-block-image/store';
import { ImageViewExtension } from '@blocksuite/affine-block-image/view';
import { ListStoreExtension } from '@blocksuite/affine-block-list/store';
import { ListViewExtension } from '@blocksuite/affine-block-list/view';
import { NoteStoreExtension } from '@blocksuite/affine-block-note/store';
import { NoteViewExtension } from '@blocksuite/affine-block-note/view';
import { ParagraphStoreExtension } from '@blocksuite/affine-block-paragraph/store';
import { ParagraphViewExtension } from '@blocksuite/affine-block-paragraph/view';
import { RootStoreExtension } from '@blocksuite/affine-block-root/store';
import { RootViewExtension } from '@blocksuite/affine-block-root/view';
import { SurfaceStoreExtension } from '@blocksuite/affine-block-surface/store';
import { SurfaceViewExtension } from '@blocksuite/affine-block-surface/view';
import {
  StoreExtensionManager,
  ViewExtensionManager,
} from '@blocksuite/affine-ext-loader';
import { FoundationStoreExtension } from '@blocksuite/affine-foundation/store';
import { FoundationViewExtension } from '@blocksuite/affine-foundation/view';
import { DocTitleViewExtension } from '@blocksuite/affine-fragment-doc-title/view';
import { BrushStoreExtension } from '@blocksuite/affine-gfx-brush/store';
import { BrushViewExtension } from '@blocksuite/affine-gfx-brush/view';
import { ConnectorStoreExtension } from '@blocksuite/affine-gfx-connector/store';
import { ConnectorViewExtension } from '@blocksuite/affine-gfx-connector/view';
import { GroupStoreExtension } from '@blocksuite/affine-gfx-group/store';
import { GroupViewExtension } from '@blocksuite/affine-gfx-group/view';
import { MindmapStoreExtension } from '@blocksuite/affine-gfx-mindmap/store';
import { MindmapViewExtension } from '@blocksuite/affine-gfx-mindmap/view';
import { NoteViewExtension as GfxNoteViewExtension } from '@blocksuite/affine-gfx-note/view';
import { PointerViewExtension } from '@blocksuite/affine-gfx-pointer/view';
import { ShapeStoreExtension } from '@blocksuite/affine-gfx-shape/store';
import { ShapeViewExtension } from '@blocksuite/affine-gfx-shape/view';
import { TextStoreExtension } from '@blocksuite/affine-gfx-text/store';
import { TextViewExtension } from '@blocksuite/affine-gfx-text/view';
import { FootnoteStoreExtension } from '@blocksuite/affine-inline-footnote/store';
import { FootnoteViewExtension } from '@blocksuite/affine-inline-footnote/view';
import { LinkStoreExtension } from '@blocksuite/affine-inline-link/store';
import { LinkViewExtension } from '@blocksuite/affine-inline-link/view';
import { MentionViewExtension } from '@blocksuite/affine-inline-mention/view';
import { InlinePresetStoreExtension } from '@blocksuite/affine-inline-preset/store';
import { InlinePresetViewExtension } from '@blocksuite/affine-inline-preset/view';
import { ReferenceStoreExtension } from '@blocksuite/affine-inline-reference/store';
import { ReferenceViewExtension } from '@blocksuite/affine-inline-reference/view';
import { DragHandleViewExtension } from '@blocksuite/affine-widget-drag-handle/view';
import { EdgelessAutoConnectViewExtension } from '@blocksuite/affine-widget-edgeless-auto-connect/view';
import { EdgelessDraggingAreaViewExtension } from '@blocksuite/affine-widget-edgeless-dragging-area/view';
import { EdgelessSelectedRectViewExtension } from '@blocksuite/affine-widget-edgeless-selected-rect/view';
import { EdgelessToolbarViewExtension } from '@blocksuite/affine-widget-edgeless-toolbar/view';
import { EdgelessZoomToolbarViewExtension } from '@blocksuite/affine-widget-edgeless-zoom-toolbar/view';
import { FrameTitleViewExtension } from '@blocksuite/affine-widget-frame-title/view';
import { LinkedDocViewExtension } from '@blocksuite/affine-widget-linked-doc/view';
import { RemoteSelectionViewExtension } from '@blocksuite/affine-widget-remote-selection/view';
import { SlashMenuViewExtension } from '@blocksuite/affine-widget-slash-menu/view';
import { ToolbarViewExtension } from '@blocksuite/affine-widget-toolbar/view';
import { ViewportOverlayViewExtension } from '@blocksuite/affine-widget-viewport-overlay/view';

export function getThinkBoardStoreExtensions() {
  return [
    FoundationStoreExtension,

    AttachmentStoreExtension,
    BookmarkStoreExtension,
    CalloutStoreExtension,
    DividerStoreExtension,
    EdgelessTextStoreExtension,
    EmbedStoreExtension,
    EmbedDocStoreExtension,
    FrameStoreExtension,
    ImageStoreExtension,
    ListStoreExtension,
    NoteStoreExtension,
    ParagraphStoreExtension,
    SurfaceStoreExtension,
    RootStoreExtension,

    FootnoteStoreExtension,
    LinkStoreExtension,
    ReferenceStoreExtension,
    InlinePresetStoreExtension,

    BrushStoreExtension,
    ShapeStoreExtension,
    MindmapStoreExtension,
    ConnectorStoreExtension,
    GroupStoreExtension,
    TextStoreExtension,
  ];
}

export function getThinkBoardViewExtensions() {
  return [
    FoundationViewExtension,

    // Gfx
    PointerViewExtension,
    GfxNoteViewExtension,
    BrushViewExtension,
    ShapeViewExtension,
    MindmapViewExtension,
    ConnectorViewExtension,
    GroupViewExtension,
    TextViewExtension,

    // Blocks
    AttachmentViewExtension,
    BookmarkViewExtension,
    CalloutViewExtension,
    DividerViewExtension,
    EdgelessTextViewExtension,
    EmbedViewExtension,
    EmbedDocViewExtension,
    FrameViewExtension,
    ImageViewExtension,
    ListViewExtension,
    NoteViewExtension,
    ParagraphViewExtension,
    SurfaceViewExtension,
    RootViewExtension,

    // Inline
    FootnoteViewExtension,
    LinkViewExtension,
    ReferenceViewExtension,
    MentionViewExtension,
    InlinePresetViewExtension,

    // Widgets (order affects z-index)
    DragHandleViewExtension,
    EdgelessAutoConnectViewExtension,
    FrameTitleViewExtension,
    LinkedDocViewExtension,
    RemoteSelectionViewExtension,
    SlashMenuViewExtension,
    ToolbarViewExtension,
    ViewportOverlayViewExtension,
    EdgelessZoomToolbarViewExtension,
    EdgelessSelectedRectViewExtension,
    EdgelessDraggingAreaViewExtension,
    EdgelessToolbarViewExtension,

    // Fragments
    DocTitleViewExtension,
  ];
}

let _storeManager: StoreExtensionManager | null = null;
let _viewManager: ViewExtensionManager | null = null;

export function getThinkBoardStoreManager() {
  if (!_storeManager) {
    _storeManager = new StoreExtensionManager(getThinkBoardStoreExtensions());
  }
  return _storeManager;
}

export function getThinkBoardViewManager() {
  if (!_viewManager) {
    _viewManager = new ViewExtensionManager(getThinkBoardViewExtensions());
  }
  return _viewManager;
}
