/**
 * Public TypeScript definitions for `thinkboard-core`.
 * Self-contained with zero internal BlockSuite type dependencies.
 */

export type Locale = 'zh-CN' | 'en-US';
export type TranslationKey = string;
export type TranslationParams = Record<string, string | number> | undefined;
export type TranslateFn = (key: TranslationKey, params?: Record<string, string | number>) => string;

export declare const SUPPORTED_LOCALES: readonly ['zh-CN', 'en-US'];
export declare const DEFAULT_LOCALE: Locale;
export declare function normalizeLocale(input: string | null | undefined): Locale | null;
export declare function detectInitialLocale(): Locale;
export declare function createTranslator(locale: Locale): TranslateFn;
export declare function getLocale(): Locale;
export declare function setLocale(locale: Locale): void;
export declare function toggleLocale(): Locale;
export declare function subscribeLocale(listener: (locale: Locale) => void): () => void;
export declare const t: TranslateFn;

export type ThinkBoardTheme = 'light' | 'dark';
export type ThinkBoardMode = 'edgeless' | 'page';

export type CanvasToolId =
  | 'default'
  | 'pan'
  | 'affine:note'
  | 'text'
  | 'shape'
  | 'connector'
  | 'brush'
  | 'highlighter'
  | 'eraser'
  | 'frame';

export type ShapeStyleName = 'rect' | 'roundedRect' | 'ellipse' | 'diamond' | 'triangle';
export type ConnectorStyleName = 'curve' | 'orthogonal' | 'straight';
export type ConnectorVariant = 'arrow' | 'line';

export interface CanvasToolOptions {
  shapeName?: ShapeStyleName | string;
  connectorStyle?: ConnectorStyleName;
  connectorVariant?: ConnectorVariant;
}

export interface ActiveToolState {
  tool: CanvasToolId;
  shapeName?: ShapeStyleName;
  connectorStyle?: ConnectorStyleName;
  connectorVariant?: ConnectorVariant;
  locked: boolean;
}

export type MinimapItemKind =
  | 'note'
  | 'frame'
  | 'prototype'
  | 'bookmark'
  | 'shape'
  | 'mindmap'
  | 'other';

export interface MinimapItem {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: MinimapItemKind;
}

export interface MinimapSnapshot {
  viewport: { x: number; y: number; w: number; h: number };
  items: MinimapItem[];
}

export interface BoardNode {
  id: string;
  kind:
    | 'note'
    | 'frame'
    | 'prototype'
    | 'bookmark'
    | 'image'
    | 'attachment'
    | 'mindmap'
    | 'mindmap-node'
    | 'shape'
    | 'text'
    | 'edgeless-text'
    | 'other';
  title?: string;
  content?: string;
  parent?: string;
  bbox?: [number, number, number, number];
}

export interface BoardEdge {
  id: string;
  from: string;
  to: string;
  kind: 'connector' | 'mindmap' | 'contains';
  label?: string;
}

export interface BoardGraph {
  boardId: string;
  title: string;
  nodes: BoardNode[];
  edges: BoardEdge[];
}

export declare function buildBoardGraph(std: unknown, boardTitle?: string): BoardGraph;
export declare function graphToMarkdownOutline(graph: BoardGraph): string;

export type AdaptiveColor = { light: string; dark: string };
export type BoardTintName =
  | 'slate'
  | 'indigo'
  | 'blue'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'violet'
  | 'charcoal'
  | 'cardWhite';

export declare const BOARD_TINTS: Record<BoardTintName, AdaptiveColor>;

export type PlacementSpec =
  | 'auto'
  | [number, number, number, number]
  | {
      near: string;
      side?: 'right' | 'below' | 'left' | 'above';
      gap?: number;
    };

export interface MindmapInput {
  text: string;
  children?: MindmapInput[];
}

export declare class BoardOps {
  constructor(std: unknown);
  addThought(input: {
    title?: string;
    headingLevel?: 'h1' | 'h2' | 'h3';
    bullets?: string[];
    body?: string;
    xywh?: [number, number, number, number];
    background?: AdaptiveColor | string;
  }): string;
  updateThought(
    noteId: string,
    patch: {
      title?: string;
      body?: string;
      bullets?: string[];
      appendBullets?: string[];
    }
  ): boolean;
  addFrame(input: {
    title: string;
    xywh: [number, number, number, number];
    background?: AdaptiveColor | string;
    childIds?: string[];
  }): string;
  addMindmap(input: {
    tree: MindmapInput;
    xywh?: [number, number, number, number];
    layoutType?: number;
    style?: number;
  }): string;
  addPrototypeFrame(input?: {
    title?: string;
    html?: string;
    xywh?: [number, number, number, number];
  }): { frameId: string; embedId: string };
  updatePrototypeHtml(embedId: string, html: string): void;
  addBookmark(input: {
    url: string;
    title?: string;
    description?: string;
    xywh?: [number, number, number, number];
  }): string;
  linkNodes(fromId: string, toId: string, label?: string, mode?: number): string;
  deleteElements(ids: string[]): string[];
  getElementBounds(id: string): [number, number, number, number] | null;
  resolvePlacement(
    width: number,
    height: number,
    placement?: PlacementSpec
  ): [number, number, number, number];
  getSelectionAndViewport(): {
    selectedIds: string[];
    viewport: { x: number; y: number; w: number; h: number; zoom: number };
  };
  focusElements(ids: string[]): boolean;
  getMindmapRootId(mindmapId: string): string | null;
  isEmptyBoard(): boolean;
  exportMarkdown(): Promise<string>;
  exportPng(): Promise<void>;
  seedWelcomeBoard(): { noteId: string; mindmapId: string; frameId: string };
}

export interface MountEditorOptions {
  workspace: unknown;
  store: unknown;
  mode?: ThinkBoardMode;
  theme?: ThinkBoardTheme;
  onModeChange?: (mode: ThinkBoardMode) => void;
  onBoardLinkClick?: (boardId: string) => void;
  onGraphChange?: (graph: BoardGraph) => void;
  onToolChange?: (tool: string) => void;
  onToolStateChange?: (state: ActiveToolState) => void;
  onZoomChange?: (zoom: number) => void;
}

export interface ThinkBoardEditorHandle {
  readonly std: unknown;
  readonly ops: BoardOps;
  getMode: () => ThinkBoardMode;
  setMode: (mode: ThinkBoardMode) => void;
  setTheme: (theme: ThinkBoardTheme) => void;
  setTool: (tool: CanvasToolId, opts?: CanvasToolOptions) => void;
  setToolLocked: (locked: boolean) => void;
  isToolLocked: () => boolean;
  getZoom: () => number;
  setZoom: (zoom: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  fitToScreen: () => void;
  panToWorld: (x: number, y: number) => void;
  getMinimapSnapshot: () => MinimapSnapshot | null;
  subscribeMinimap: (listener: () => void) => () => void;
  getGraph: () => BoardGraph;
  dispose: () => void;
}

export declare function mountThinkBoardEditor(
  container: HTMLElement,
  options: MountEditorOptions
): ThinkBoardEditorHandle;

export interface BoardMeta {
  id: string;
  title: string;
  createDate: number;
}

export declare const THINKBOARD_BACKUP_FORMAT: 'thinkboard-backup';
export declare const THINKBOARD_BACKUP_VERSION: 1;

export interface ThinkBoardBlobEntry {
  type: string;
  dataBase64: string;
}

export interface ThinkBoardBoardBackupEntry {
  originalId: string;
  title: string;
  createDate: number;
  yjsUpdateBase64: string;
}

export interface ThinkBoardBackupFile {
  format: 'thinkboard-backup';
  version: 1;
  kind: 'board' | 'workspace';
  exportedAt: string;
  app: 'ThinkBoard';
  boards: ThinkBoardBoardBackupEntry[];
  blobs: Record<string, ThinkBoardBlobEntry>;
}

export declare function parseThinkBoardBackup(raw: string): ThinkBoardBackupFile;

export declare class ThinkBoardWorkspace {
  readonly collection: unknown;
  constructor(dbName?: string);
  init(): Promise<void>;
  listBoards(): BoardMeta[];
  createBoard(title: string, id?: string): Promise<{ meta: BoardMeta; store: unknown }>;
  openBoard(id: string): Promise<unknown | null>;
  renameBoard(id: string, title: string): void;
  deleteBoard(id: string): void;
  exportBoardBackup(id: string): Promise<ThinkBoardBackupFile>;
  exportWorkspaceBackup(): Promise<ThinkBoardBackupFile>;
  importBackup(rawJson: string): Promise<{
    kind: 'board' | 'workspace';
    restored: BoardMeta[];
    blobCount: number;
  }>;
  dispose(): void;
}

export type ParadigmId =
  | 'first-principles'
  | 'root-cause'
  | 'pyramid-scqa'
  | 'four-quadrant'
  | 'decision-matrix'
  | 'six-hats'
  | 'double-diamond'
  | 'lean-canvas'
  | 'retrospective'
  | 'research-synthesis';

export type ParadigmMode = 'example' | 'blank';
export type ParadigmCategory = 'analysis' | 'decision' | 'product' | 'review';
export type ParadigmPrimitive =
  | 'frame'
  | 'note'
  | 'mindmap'
  | 'connector'
  | 'prototype'
  | 'bookmark';

export interface ParadigmMeta {
  id: ParadigmId;
  boardId: string;
  category: ParadigmCategory;
  accent: string;
  titleKey: TranslationKey;
  descKey: TranslationKey;
  useCaseKey: TranslationKey;
  primitives: ParadigmPrimitive[];
}

export declare const PARADIGM_BOARD_PREFIX: 'board:paradigm-';
export declare const PARADIGM_CATALOG: readonly ParadigmMeta[];
export declare function getParadigmById(id: ParadigmId): ParadigmMeta | undefined;
export declare function getParadigmByBoardId(boardId: string): ParadigmMeta | undefined;
export declare function isParadigmBoardId(boardId: string): boolean;
export declare function buildParadigmBoard(
  ops: BoardOps,
  id: ParadigmId,
  mode?: ParadigmMode,
  locale?: Locale
): void;

export interface WebMcpToolAnnotations {
  readOnlyHint?: boolean;
  destructiveHint?: boolean;
  idempotentHint?: boolean;
}

export interface WebMcpToolDescriptor {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: WebMcpToolAnnotations;
}

export interface WebMcpCallResponse {
  ok: boolean;
  tool: string;
  result?: unknown;
  content: Array<{ type: 'text'; text: string }>;
  error?: string;
}

export interface WebMcpStatus {
  version: string;
  protocol: string;
  nativeModelContext: boolean;
  toolCount: number;
  activeBoardId: string;
  activeBoardTitle: string;
  locale: string;
  theme: ThinkBoardTheme;
}

export interface ThinkBoardWebMcpRuntime {
  readonly version: string;
  readonly protocol: string;
  status: () => WebMcpStatus;
  listTools: () => WebMcpToolDescriptor[];
  callTool: (
    name: string,
    args?: Record<string, unknown>
  ) => Promise<WebMcpCallResponse>;
}

export interface WebMcpHostBindings {
  getWorkspace: () => ThinkBoardWorkspace | null;
  getEditor: () => ThinkBoardEditorHandle | null;
  getActiveBoardId: () => string;
  getTheme: () => ThinkBoardTheme;
  switchBoard: (boardId: string) => Promise<void>;
  createBoard: (opts: {
    title?: string;
    paradigmId?: ParadigmId;
    mode?: ParadigmMode;
  }) => Promise<{ id: string; title: string }>;
  renameBoard: (boardId: string, title: string) => void;
  notifyGraphChanged: () => void;
}

export declare function registerThinkBoardWebMcp(bindings: WebMcpHostBindings): {
  runtime: ThinkBoardWebMcpRuntime;
  dispose: () => void;
};
