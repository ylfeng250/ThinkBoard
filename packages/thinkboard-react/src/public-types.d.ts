import type React from 'react';
import type {
  ActiveToolState,
  BoardGraph,
  BoardMeta,
  BoardNode,
  CanvasToolId,
  CanvasToolOptions,
  Locale,
  ParadigmId,
  ParadigmMeta,
  ParadigmMode,
  ThinkBoardBackupFile,
  ThinkBoardEditorHandle,
  ThinkBoardMode,
  ThinkBoardTheme,
  ThinkBoardWebMcpRuntime,
  ThinkBoardWorkspace,
  TranslateFn,
} from 'thinkboard-core';

export * from 'thinkboard-core';

export interface ThinkBoardApi {
  readonly workspace: ThinkBoardWorkspace;
  getEditor: () => ThinkBoardEditorHandle | null;
  getGraph: () => BoardGraph;
  getOutline: () => string;
  getWebMcp: () => ThinkBoardWebMcpRuntime | null;
  openBoard: (boardId: string) => Promise<void>;
  createBoard: (opts?: {
    title?: string;
    paradigmId?: ParadigmId;
    mode?: ParadigmMode;
  }) => Promise<{ id: string; title: string }>;
  exportBoardBackup: (boardId?: string) => Promise<ThinkBoardBackupFile>;
  exportWorkspaceBackup: () => Promise<ThinkBoardBackupFile>;
  importBackup: (rawJson: string) => Promise<{
    kind: 'board' | 'workspace';
    restored: BoardMeta[];
    blobCount: number;
  }>;
}

export interface ThinkBoardProps {
  className?: string;
  style?: React.CSSProperties;
  dbName?: string;
  theme?: ThinkBoardTheme;
  defaultTheme?: ThinkBoardTheme;
  onThemeChange?: (theme: ThinkBoardTheme) => void;
  locale?: Locale;
  defaultLocale?: Locale;
  onLocaleChange?: (locale: Locale) => void;
  defaultMode?: ThinkBoardMode;
  showSidebar?: boolean;
  defaultSidebarOpen?: boolean;
  showTopBar?: boolean;
  showWebMcp?: boolean;
  showMinimap?: boolean;
  seedParadigms?: boolean;
  seedWelcome?: boolean;
  initialBackup?: string;
  skillBaseUrl?: string;
  exposeWindowHandle?: boolean;
  onReady?: (api: ThinkBoardApi) => void;
  onGraphChange?: (graph: BoardGraph) => void;
}

export declare function ThinkBoard(props: ThinkBoardProps): React.JSX.Element;

export interface UseThinkBoardI18nResult {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => Locale;
  t: TranslateFn;
}

export declare function useThinkBoardI18n(): UseThinkBoardI18nResult;

export declare function CanvasDock(props: {
  activeTool: string;
  toolState?: ActiveToolState;
  zoom: number;
  onSelectTool: (tool: CanvasToolId, opts?: CanvasToolOptions) => void;
  onToggleToolLock?: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onFitToScreen: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onAddMindmap: () => void;
  onAddPrototype: () => void;
  onOpenBookmark: () => void;
}): React.JSX.Element;

export declare function CanvasMinimap(props: {
  editor: ThinkBoardEditorHandle | null;
  theme: ThinkBoardTheme;
  boardKey: string;
}): React.JSX.Element | null;

export declare function OutlineDrawer(props: {
  graph: BoardGraph;
  onClose: () => void;
  onEditPrototype: (node: BoardNode) => void;
}): React.JSX.Element;

export declare function TemplateGalleryModal(props: {
  onClose: () => void;
  onSelect: (meta: ParadigmMeta, mode: ParadigmMode) => void;
}): React.JSX.Element;

export declare function WebMcpModal(props: {
  runtime: ThinkBoardWebMcpRuntime | null;
  skillBaseUrl?: string;
  onClose: () => void;
  onCopied?: (msg: string) => void;
}): React.JSX.Element;

export declare function BookmarkModal(props: {
  onCancel: () => void;
  onConfirm: (data: { url: string; title: string; description: string }) => void;
}): React.JSX.Element;

export declare function PrototypeEditorModal(props: {
  title: string;
  initialHtml: string;
  onCancel: () => void;
  onSave: (html: string) => void;
}): React.JSX.Element;
