import {
  Archive,
  Download,
  FileText,
  Image as ImageIcon,
  Languages,
  LayoutGrid,
  Moon,
  Network,
  PanelLeft,
  Plus,
  Save,
  Sparkles,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import type React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  type ActiveToolState,
  type BoardGraph,
  type BoardMeta,
  type BoardNode,
  buildParadigmBoard,
  type CanvasToolId,
  type CanvasToolOptions,
  getLocale,
  getParadigmByBoardId,
  getParadigmById,
  graphToMarkdownOutline,
  isParadigmBoardId,
  type Locale,
  mountThinkBoardEditor,
  PARADIGM_CATALOG,
  type ParadigmId,
  type ParadigmMeta,
  type ParadigmMode,
  registerThinkBoardWebMcp,
  setLocale as setGlobalLocale,
  t as globalT,
  type ThinkBoardBackupFile,
  type ThinkBoardEditorHandle,
  type ThinkBoardMode,
  type ThinkBoardTheme,
  type ThinkBoardWebMcpRuntime,
  ThinkBoardWorkspace,
} from 'thinkboard-core';

import { CanvasDock } from './components/CanvasDock.js';
import { CanvasMinimap } from './components/CanvasMinimap.js';
import { BookmarkModal, PrototypeEditorModal } from './components/Modals.js';
import { OutlineDrawer } from './components/OutlineDrawer.js';
import { TemplateGalleryModal } from './components/TemplateGalleryModal.js';
import { WebMcpModal } from './components/WebMcpModal.js';
import { useThinkBoardI18n } from './useThinkBoardI18n.js';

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
  /** IndexedDB database name (defaults to 'thinkboard-workspace-v1') */
  dbName?: string;
  /** Controlled theme */
  theme?: ThinkBoardTheme;
  /** Initial uncontrolled theme */
  defaultTheme?: ThinkBoardTheme;
  onThemeChange?: (theme: ThinkBoardTheme) => void;
  /** Controlled locale */
  locale?: Locale;
  /** Initial uncontrolled locale */
  defaultLocale?: Locale;
  onLocaleChange?: (locale: Locale) => void;
  /** Initial editor mode ('edgeless' | 'page') */
  defaultMode?: ThinkBoardMode;
  /** Show left boards sidebar (default true) */
  showSidebar?: boolean;
  /** Initial sidebar open state */
  defaultSidebarOpen?: boolean;
  /** Show top floating bar (default true) */
  showTopBar?: boolean;
  /** Register & expose WebMCP tools + Skill button (default true) */
  showWebMcp?: boolean;
  /** Show bottom-right interactive minimap (default true) */
  showMinimap?: boolean;
  /** Provision the 10 built-in thinking paradigm boards on fresh workspace (default true) */
  seedParadigms?: boolean;
  /** Seed welcome board when workspace is empty (default true) */
  seedWelcome?: boolean;
  /** Optional initial `.thinkboard.json` backup string loaded when workspace is empty */
  initialBackup?: string;
  /** Override base URL for WebMCP Skill links (defaults to current origin) */
  skillBaseUrl?: string;
  /** Expose debug handle on window.thinkboard (default false in embedded mode, true in standalone app) */
  exposeWindowHandle?: boolean;
  onReady?: (api: ThinkBoardApi) => void;
  onGraphChange?: (graph: BoardGraph) => void;
}

type SeedPlan =
  | { kind: 'welcome' }
  | { kind: 'paradigm'; paradigmId: ParadigmId; mode: ParadigmMode };

function sanitizeFilename(name: string, fallback = 'thinkboard'): string {
  const cleaned = name
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, ' ');
  return cleaned || fallback;
}

function downloadText(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ThinkBoard({
  className,
  style,
  dbName = 'thinkboard-workspace-v1',
  theme: controlledTheme,
  defaultTheme,
  onThemeChange,
  locale: controlledLocale,
  defaultLocale,
  onLocaleChange,
  defaultMode = 'edgeless',
  showSidebar = true,
  defaultSidebarOpen,
  showTopBar = true,
  showWebMcp = true,
  showMinimap = true,
  seedParadigms = true,
  seedWelcome = true,
  initialBackup,
  skillBaseUrl,
  exposeWindowHandle = false,
  onReady,
  onGraphChange,
}: ThinkBoardProps) {
  const storagePrefix =
    dbName === 'thinkboard-workspace-v1' ? 'thinkboard' : `thinkboard:${dbName}`;
  const themeKey = `${storagePrefix}-theme`;
  const activeBoardKey = `${storagePrefix}-active-board`;
  const paradigmsProvisionedKey = `${storagePrefix}-paradigms-provisioned-v1`;
  const seededBoardsKey = `${storagePrefix}-seeded-boards-v1`;

  const readSeededBoards = useCallback((): Set<string> => {
    try {
      const raw = localStorage.getItem(seededBoardsKey);
      if (!raw) return new Set();
      const arr = JSON.parse(raw);
      return new Set(
        Array.isArray(arr) ? arr.filter(x => typeof x === 'string') : []
      );
    } catch {
      return new Set();
    }
  }, [seededBoardsKey]);

  const markBoardSeeded = useCallback(
    (boardId: string) => {
      try {
        const set = readSeededBoards();
        set.add(boardId);
        localStorage.setItem(seededBoardsKey, JSON.stringify([...set]));
      } catch {
        // ignore storage quota errors
      }
    },
    [readSeededBoards, seededBoardsKey]
  );

  // Sync controlled / default locale
  useEffect(() => {
    if (controlledLocale) {
      setGlobalLocale(controlledLocale);
    }
  }, [controlledLocale]);

  useEffect(() => {
    if (!controlledLocale && defaultLocale) {
      setGlobalLocale(defaultLocale);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { locale, toggleLocale: rawToggleLocale, t } = useThinkBoardI18n();

  const handleToggleLocale = () => {
    const next = rawToggleLocale();
    onLocaleChange?.(next);
  };

  const mountRef = useRef<HTMLDivElement | null>(null);
  const restoreInputRef = useRef<HTMLInputElement | null>(null);
  const workspaceRef = useRef<ThinkBoardWorkspace | null>(null);
  const editorRef = useRef<ThinkBoardEditorHandle | null>(null);
  const [editorHandle, setEditorHandle] =
    useState<ThinkBoardEditorHandle | null>(null);

  const [ready, setReady] = useState(false);
  const [boards, setBoards] = useState<BoardMeta[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [titleDraft, setTitleDraft] = useState('');
  const [mode, setMode] = useState<ThinkBoardMode>(defaultMode);
  const [activeTool, setActiveTool] = useState<string>('default');
  const [toolState, setToolState] = useState<ActiveToolState>({
    tool: 'default',
    locked: false,
  });
  const [zoom, setZoom] = useState<number>(1);
  const [internalTheme, setInternalTheme] = useState<ThinkBoardTheme>(() => {
    if (defaultTheme) return defaultTheme;
    try {
      const saved = localStorage.getItem(themeKey);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const theme: ThinkBoardTheme = controlledTheme ?? internalTheme;

  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (!showSidebar) return false;
    if (defaultSidebarOpen !== undefined) return defaultSidebarOpen;
    return typeof window !== 'undefined' && window.innerWidth >= 960;
  });
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [templateGalleryOpen, setTemplateGalleryOpen] = useState(false);
  const [webMcpOpen, setWebMcpOpen] = useState(false);
  const [webMcpRuntime, setWebMcpRuntime] =
    useState<ThinkBoardWebMcpRuntime | null>(null);
  const webMcpRef = useRef<ThinkBoardWebMcpRuntime | null>(null);
  webMcpRef.current = webMcpRuntime;

  const [bookmarkModal, setBookmarkModal] = useState(false);
  const activeIdRef = useRef<string>('');
  const themeRef = useRef<ThinkBoardTheme>(theme);
  const onGraphChangeRef = useRef(onGraphChange);
  const onReadyRef = useRef(onReady);
  activeIdRef.current = activeId;
  themeRef.current = theme;
  onGraphChangeRef.current = onGraphChange;
  onReadyRef.current = onReady;

  const [editingProto, setEditingProto] = useState<BoardNode | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [graph, setGraph] = useState<BoardGraph>({
    boardId: '',
    title: 'ThinkBoard',
    nodes: [],
    edges: [],
  });

  const emitGraph = useCallback((g: BoardGraph) => {
    setGraph(g);
    onGraphChangeRef.current?.(g);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast(cur => (cur === msg ? null : cur));
    }, 2200);
  }, []);

  const refreshBoards = useCallback(() => {
    if (!workspaceRef.current) return [];
    const list = workspaceRef.current.listBoards();
    setBoards(list);
    return list;
  }, []);

  const openBoardById = useCallback(
    async (boardId: string, seedPlan?: SeedPlan) => {
      const ws = workspaceRef.current;
      const mount = mountRef.current;
      if (!ws || !mount) return;

      editorRef.current?.dispose();
      editorRef.current = null;

      const store = await ws.openBoard(boardId);
      if (!store) return;

      const meta = ws.listBoards().find(b => b.id === boardId);
      setActiveId(boardId);
      setTitleDraft(meta?.title ?? globalT('common.untitledBoard'));
      try {
        localStorage.setItem(activeBoardKey, boardId);
      } catch {
        // ignore
      }

      const handle = mountThinkBoardEditor(mount, {
        workspace: ws.collection,
        store,
        mode: defaultMode,
        theme: themeRef.current,
        onModeChange: m => setMode(m),
        onBoardLinkClick: targetId => {
          void openBoardById(targetId);
        },
        onGraphChange: g => emitGraph(g),
        onToolChange: tool => setActiveTool(tool),
        onToolStateChange: next => setToolState(next),
        onZoomChange: z => setZoom(z),
      });
      editorRef.current = handle;
      setEditorHandle(handle);
      setMode(defaultMode);

      if (exposeWindowHandle && typeof window !== 'undefined') {
        (window as any).thinkboard = {
          workspace: ws,
          editor: handle,
          ops: handle.ops,
          getGraph: handle.getGraph,
          buildParadigmBoard,
        };
      }

      const paradigmMeta = getParadigmByBoardId(boardId);
      const effectivePlan: SeedPlan | null =
        seedPlan ??
        (paradigmMeta && !readSeededBoards().has(boardId)
          ? { kind: 'paradigm', paradigmId: paradigmMeta.id, mode: 'example' }
          : null);

      if (effectivePlan) {
        window.setTimeout(() => {
          if (editorRef.current !== handle) return;
          try {
            if (effectivePlan.kind === 'welcome') {
              if (handle.ops.isEmptyBoard()) {
                handle.ops.seedWelcomeBoard();
              }
              markBoardSeeded(boardId);
            } else {
              if (handle.ops.isEmptyBoard()) {
                buildParadigmBoard(
                  handle.ops,
                  effectivePlan.paradigmId,
                  effectivePlan.mode,
                  getLocale()
                );
                if (paradigmMeta) {
                  const localizedTitle = globalT(paradigmMeta.titleKey);
                  ws.renameBoard(boardId, localizedTitle);
                  setTitleDraft(localizedTitle);
                  refreshBoards();
                }
              }
              markBoardSeeded(boardId);
            }
            window.setTimeout(() => {
              if (editorRef.current !== handle) return;
              handle.fitToScreen();
              emitGraph(handle.getGraph());
            }, 280);
          } catch (err) {
            console.error('Failed to seed board', err);
          }
        }, 120);
      } else {
        window.setTimeout(() => {
          if (editorRef.current !== handle) return;
          handle.fitToScreen();
          emitGraph(handle.getGraph());
        }, 220);
      }
    },
    [
      activeBoardKey,
      defaultMode,
      emitGraph,
      exposeWindowHandle,
      markBoardSeeded,
      readSeededBoards,
      refreshBoards,
    ]
  );

  const openBoardRef = useRef(openBoardById);
  openBoardRef.current = openBoardById;

  const createBoardInternal = useCallback(
    async (opts?: {
      title?: string;
      paradigmId?: ParadigmId;
      mode?: ParadigmMode;
    }) => {
      const ws = workspaceRef.current;
      if (!ws) throw new Error('Workspace not ready');
      const pMeta = opts?.paradigmId
        ? getParadigmById(opts.paradigmId)
        : undefined;
      const tmplMode = opts?.mode ?? 'example';
      const fallbackTitle = pMeta
        ? tmplMode === 'blank'
          ? `${globalT(pMeta.titleKey)} · ${globalT('templates.blankSuffix')}`
          : globalT(pMeta.titleKey)
        : globalT('board.newBoardPrefix', {
            index:
              ws.listBoards().filter(b => !isParadigmBoardId(b.id)).length + 1,
          });
      const title = opts?.title?.trim() || fallbackTitle;
      const created = await ws.createBoard(title);
      refreshBoards();
      await openBoardRef.current(
        created.meta.id,
        pMeta
          ? { kind: 'paradigm', paradigmId: pMeta.id, mode: tmplMode }
          : undefined
      );
      return { id: created.meta.id, title: created.meta.title };
    },
    [refreshBoards]
  );

  // Boot workspace once per dbName
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const ws = new ThinkBoardWorkspace(dbName);
      await ws.init();
      if (cancelled) {
        ws.dispose();
        return;
      }
      workspaceRef.current = ws;

      let list = ws.listBoards();
      let initialId = '';
      let initialSeedPlan: SeedPlan | undefined;

      if (list.length === 0 && initialBackup) {
        try {
          const { restored } = await ws.importBackup(initialBackup);
          list = ws.listBoards();
          if (restored[0]) initialId = restored[0].id;
        } catch (err) {
          console.error('Failed to load initialBackup', err);
        }
      }

      if (list.length === 0) {
        const created = await ws.createBoard(
          globalT('board.welcomeBoardTitle'),
          'board:welcome'
        );
        initialId = created.meta.id;
        if (seedWelcome) initialSeedPlan = { kind: 'welcome' };
        list = ws.listBoards();
      } else if (!initialId) {
        let saved: string | null = null;
        try {
          saved = localStorage.getItem(activeBoardKey);
        } catch {
          // ignore
        }
        initialId = list.some(b => b.id === saved) ? saved! : list[0].id;
      }

      if (
        seedParadigms &&
        localStorage.getItem(paradigmsProvisionedKey) !== '1'
      ) {
        const existingIds = new Set(ws.listBoards().map(b => b.id));
        for (const p of PARADIGM_CATALOG) {
          if (!existingIds.has(p.boardId)) {
            await ws.createBoard(globalT(p.titleKey), p.boardId);
          }
        }
        try {
          localStorage.setItem(paradigmsProvisionedKey, '1');
        } catch {
          // ignore
        }
        list = ws.listBoards();
      }

      setBoards(list);
      setReady(true);
      await openBoardRef.current(initialId, initialSeedPlan);

      onReadyRef.current?.({
        workspace: ws,
        getEditor: () => editorRef.current,
        getGraph: () =>
          editorRef.current?.getGraph() ?? {
            boardId: activeIdRef.current,
            title: 'ThinkBoard',
            nodes: [],
            edges: [],
          },
        getOutline: () =>
          graphToMarkdownOutline(
            editorRef.current?.getGraph() ?? {
              boardId: activeIdRef.current,
              title: 'ThinkBoard',
              nodes: [],
              edges: [],
            }
          ),
        getWebMcp: () => webMcpRef.current,
        openBoard: id => openBoardRef.current(id),
        createBoard: createBoardInternal,
        exportBoardBackup: id => ws.exportBoardBackup(id ?? activeIdRef.current),
        exportWorkspaceBackup: () => ws.exportWorkspaceBackup(),
        importBackup: async raw => {
          const res = await ws.importBackup(raw);
          refreshBoards();
          if (res.restored[0]) {
            await openBoardRef.current(res.restored[0].id);
          }
          return res;
        },
      });
    })().catch(console.error);

    return () => {
      cancelled = true;
      editorRef.current?.dispose();
      workspaceRef.current?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dbName]);

  // Sync theme to editor & optional persistence
  useEffect(() => {
    try {
      localStorage.setItem(themeKey, theme);
    } catch {
      // ignore
    }
    editorRef.current?.setTheme(theme);
  }, [theme, themeKey]);

  // Mount ThinkBoard WebMCP tool registry (optional)
  useEffect(() => {
    if (!showWebMcp) return;
    const { runtime, dispose } = registerThinkBoardWebMcp({
      getWorkspace: () => workspaceRef.current,
      getEditor: () => editorRef.current,
      getActiveBoardId: () => activeIdRef.current,
      getTheme: () => themeRef.current,
      switchBoard: async boardId => {
        await openBoardRef.current(boardId);
      },
      createBoard: createBoardInternal,
      renameBoard: (boardId, title) => {
        const ws = workspaceRef.current;
        if (!ws) return;
        ws.renameBoard(boardId, title);
        if (boardId === activeIdRef.current) {
          setTitleDraft(title);
        }
        refreshBoards();
        if (editorRef.current) emitGraph(editorRef.current.getGraph());
      },
      notifyGraphChanged: () => {
        if (editorRef.current) {
          emitGraph(editorRef.current.getGraph());
        }
      },
    });
    setWebMcpRuntime(runtime);
    return () => {
      dispose();
      setWebMcpRuntime(null);
    };
  }, [createBoardInternal, emitGraph, refreshBoards, showWebMcp]);

  // Close export dropdown on outside click
  useEffect(() => {
    if (!exportOpen) return;
    const onDown = () => setExportOpen(false);
    window.addEventListener('click', onDown);
    return () => window.removeEventListener('click', onDown);
  }, [exportOpen]);

  const handleToggleTheme = () => {
    const next: ThinkBoardTheme = theme === 'light' ? 'dark' : 'light';
    if (!controlledTheme) setInternalTheme(next);
    onThemeChange?.(next);
  };

  const handleCreateBoard = async () => {
    const created = await createBoardInternal();
    showToast(t('toast.createdBoard', { title: created.title }));
  };

  const handleCreateFromParadigm = async (
    meta: ParadigmMeta,
    templateMode: ParadigmMode
  ) => {
    setTemplateGalleryOpen(false);
    const created = await createBoardInternal({
      paradigmId: meta.id,
      mode: templateMode,
    });
    showToast(t('templates.createdFromTemplate', { title: created.title }));
  };

  const handleDeleteBoard = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const ws = workspaceRef.current;
    if (!ws || boards.length <= 1) {
      showToast(t('toast.keepAtLeastOne'));
      return;
    }
    ws.deleteBoard(id);
    const next = refreshBoards();
    if (id === activeId && next[0]) {
      await openBoardById(next[0].id);
    }
    showToast(t('toast.deletedBoard'));
  };

  const { userBoards, paradigmBoards } = useMemo(() => {
    const catalogOrder = new Map(
      PARADIGM_CATALOG.map((item, idx) => [item.boardId, idx])
    );
    const userList: BoardMeta[] = [];
    const paradigmList: BoardMeta[] = [];
    for (const b of boards) {
      if (isParadigmBoardId(b.id)) paradigmList.push(b);
      else userList.push(b);
    }
    paradigmList.sort(
      (a, b) =>
        (catalogOrder.get(a.id) ?? 999) - (catalogOrder.get(b.id) ?? 999)
    );
    return { userBoards: userList, paradigmBoards: paradigmList };
  }, [boards]);

  const commitTitle = () => {
    const cleaned = titleDraft.trim() || t('common.untitledBoard');
    setTitleDraft(cleaned);
    if (workspaceRef.current && activeId) {
      workspaceRef.current.renameBoard(activeId, cleaned);
      refreshBoards();
      if (editorRef.current) emitGraph(editorRef.current.getGraph());
    }
  };

  const handleModeChange = (nextMode: ThinkBoardMode) => {
    editorRef.current?.setMode(nextMode);
    setMode(nextMode);
  };

  const handleSelectTool = (tool: CanvasToolId, opts?: CanvasToolOptions) => {
    editorRef.current?.setTool(tool, opts);
    setActiveTool(tool);
    setToolState(prev => ({
      tool,
      shapeName:
        tool === 'shape'
          ? ((opts?.shapeName as ActiveToolState['shapeName']) ?? 'roundedRect')
          : undefined,
      connectorStyle:
        tool === 'connector'
          ? (opts?.connectorStyle ?? prev.connectorStyle ?? 'curve')
          : undefined,
      connectorVariant:
        tool === 'connector'
          ? (opts?.connectorVariant ?? 'arrow')
          : undefined,
      locked: prev.locked,
    }));
  };

  const handleToggleToolLock = () => {
    const ed = editorRef.current;
    if (!ed) return;
    ed.setToolLocked(!ed.isToolLocked());
  };

  const handleAddMindmap = () => {
    const ed = editorRef.current;
    if (!ed) return;
    if (mode !== 'edgeless') handleModeChange('edgeless');
    ed.ops.addMindmap({
      tree: {
        text: t('board.mindmapNewRoot'),
        children: [
          { text: t('board.mindmapBranch1') },
          { text: t('board.mindmapBranch2') },
          { text: t('board.mindmapBranch3') },
        ],
      },
    });
    window.setTimeout(() => emitGraph(ed.getGraph()), 120);
    showToast(t('toast.addedMindmap'));
  };

  const handleAddPrototype = () => {
    const ed = editorRef.current;
    if (!ed) return;
    if (mode !== 'edgeless') handleModeChange('edgeless');
    ed.ops.addPrototypeFrame({ title: t('board.defaultPrototypeFrameTitle') });
    emitGraph(ed.getGraph());
    showToast(t('toast.addedPrototype'));
  };

  const handleSaveBoardLocal = async () => {
    const ws = workspaceRef.current;
    if (!ws || !activeId) return;
    const backup = await ws.exportBoardBackup(activeId);
    const title = backup.boards[0]?.title || titleDraft || 'thinkboard';
    downloadText(
      JSON.stringify(backup, null, 2),
      `${sanitizeFilename(title)}.thinkboard.json`,
      'application/json;charset=utf-8'
    );
    showToast(t('toast.savedBoardLocal', { title }));
  };

  const handleBackupAllLocal = async () => {
    const ws = workspaceRef.current;
    if (!ws) return;
    const backup = await ws.exportWorkspaceBackup();
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadText(
      JSON.stringify(backup, null, 2),
      `thinkboard-workspace-${dateStamp}.thinkboard.json`,
      'application/json;charset=utf-8'
    );
    showToast(t('toast.savedWorkspaceLocal', { count: backup.boards.length }));
  };

  const handleTriggerRestore = () => {
    restoreInputRef.current?.click();
  };

  const handleRestoreFileSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const ws = workspaceRef.current;
    if (!ws) return;
    try {
      const raw = await file.text();
      const { restored } = await ws.importBackup(raw);
      refreshBoards();
      if (restored[0]) {
        await openBoardById(restored[0].id);
      }
      if (restored.length === 1) {
        showToast(t('toast.restoredSingleBoard', { title: restored[0].title }));
      } else {
        showToast(t('toast.restoredMultiBoards', { count: restored.length }));
      }
    } catch (err) {
      console.error('Failed to restore backup', err);
      showToast(t('toast.restoreFailed'));
    }
  };

  const handleExportMd = async () => {
    if (!editorRef.current) return;
    const md = await editorRef.current.ops.exportMarkdown();
    downloadText(
      md,
      `${sanitizeFilename(titleDraft || 'thinkboard')}.md`,
      'text/markdown;charset=utf-8'
    );
    showToast(t('toast.exportedMarkdown'));
  };

  const handleExportJson = () => {
    if (!editorRef.current) return;
    const g = editorRef.current.getGraph();
    downloadText(
      JSON.stringify(g, null, 2),
      `${sanitizeFilename(titleDraft || 'thinkboard')}.graph.json`,
      'application/json;charset=utf-8'
    );
    showToast(t('toast.exportedJson'));
  };

  const handleExportPng = async () => {
    if (!editorRef.current) return;
    if (mode !== 'edgeless') {
      showToast(t('toast.pngRequiresBoardMode'));
      return;
    }
    try {
      await editorRef.current.ops.exportPng();
      showToast(t('toast.exportedPng'));
    } catch {
      showToast(t('toast.pngFailed'));
    }
  };

  return (
    <div
      className={className ? `tb-shell ${className}` : 'tb-shell'}
      style={style}
      data-tb-theme={theme}
    >
      {/* Left Sidebar */}
      {showSidebar && (
        <aside className={`tb-sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
          <div className="tb-brand">
            <div className="tb-brand-left">
              <div className="tb-logo-mark" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="4" width="7" height="7" rx="2" fill="#fff" />
                  <rect
                    x="14"
                    y="13"
                    width="7"
                    height="7"
                    rx="2"
                    fill="#C7D2FE"
                  />
                  <path
                    d="M10 7.5h5a2.5 2.5 0 0 1 2.5 2.5v3"
                    stroke="#fff"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div>
                <div className="tb-brand-name">{t('meta.appName')}</div>
                <div className="tb-brand-sub">{t('meta.tagline')}</div>
              </div>
            </div>
            <button
              className="tb-icon-btn sm"
              onClick={() => setSidebarOpen(false)}
              title={t('sidebar.collapse')}
            >
              <PanelLeft size={15} />
            </button>
          </div>

          <div className="tb-sidebar-actions">
            <button className="tb-new-btn" onClick={() => void handleCreateBoard()}>
              <Plus size={15} />
              <span>{t('sidebar.newBoard')}</span>
            </button>
            <div className="tb-sidebar-sub-actions">
              <button
                className="tb-templates-btn"
                onClick={() => setTemplateGalleryOpen(true)}
              >
                <Sparkles size={13} />
                <span>{t('sidebar.templatesBtn')}</span>
              </button>
              <button
                className="tb-templates-btn"
                onClick={handleTriggerRestore}
                title={t('sidebar.restoreTitle')}
                data-restore-trigger="true"
              >
                <Upload size={13} />
                <span>{t('sidebar.restoreBtn')}</span>
              </button>
            </div>
          </div>

          <div className="tb-board-list">
            <div className="tb-sidebar-section-label">
              {t('sidebar.myBoards', { count: userBoards.length })}
            </div>
            {userBoards.map(b => (
              <div
                key={b.id}
                className={`tb-board-item ${b.id === activeId ? 'active' : ''}`}
                onClick={() => void openBoardById(b.id)}
              >
                <LayoutGrid size={14} style={{ flexShrink: 0 }} />
                <span className="tb-board-item-title">{b.title}</span>
                {boards.length > 1 && (
                  <span className="tb-board-item-actions">
                    <button
                      className="tb-icon-btn sm danger"
                      onClick={e => void handleDeleteBoard(b.id, e)}
                      title={t('sidebar.deleteBoard')}
                    >
                      <Trash2 size={13} />
                    </button>
                  </span>
                )}
              </div>
            ))}

            {paradigmBoards.length > 0 && (
              <>
                <div className="tb-sidebar-divider" />
                <div className="tb-sidebar-section-label">
                  {t('sidebar.paradigmBoards', { count: paradigmBoards.length })}
                </div>
                {paradigmBoards.map(b => {
                  const pMeta = getParadigmByBoardId(b.id);
                  return (
                    <div
                      key={b.id}
                      className={`tb-board-item ${b.id === activeId ? 'active' : ''}`}
                      onClick={() => void openBoardById(b.id)}
                      data-paradigm-id={pMeta?.id}
                    >
                      <span
                        className="tb-paradigm-dot"
                        style={{
                          background: pMeta?.accent ?? 'var(--tb-accent)',
                        }}
                      />
                      <span className="tb-board-item-title">{b.title}</span>
                      {boards.length > 1 && (
                        <span className="tb-board-item-actions">
                          <button
                            className="tb-icon-btn sm danger"
                            onClick={e => void handleDeleteBoard(b.id, e)}
                            title={t('sidebar.deleteBoard')}
                          >
                            <Trash2 size={13} />
                          </button>
                        </span>
                      )}
                    </div>
                  );
                })}
              </>
            )}
          </div>

          <div className="tb-sidebar-footer">
            <span className="tb-status-dot">{t('sidebar.localReady')}</span>
            <span>v0.1</span>
          </div>
        </aside>
      )}

      {/* Main Canvas Stage */}
      <main className="tb-canvas-stage">
        {showTopBar && (
          <header className="tb-topbar">
            <div className="tb-pill">
              {showSidebar && !sidebarOpen && (
                <button
                  className="tb-icon-btn"
                  onClick={() => setSidebarOpen(true)}
                  title={t('sidebar.expand')}
                >
                  <PanelLeft size={16} />
                </button>
              )}
              <input
                className="tb-title-input"
                value={titleDraft}
                onChange={e => setTitleDraft(e.target.value)}
                onBlur={commitTitle}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    (e.target as HTMLInputElement).blur();
                  }
                }}
                aria-label={t('topbar.boardNameAria')}
              />
              <span className="tb-divider" />
              <div className="tb-segmented" role="tablist">
                <button
                  className={`tb-seg-btn ${mode === 'edgeless' ? 'active' : ''}`}
                  onClick={() => handleModeChange('edgeless')}
                >
                  <LayoutGrid size={13} />
                  <span>{t('topbar.modeBoard')}</span>
                </button>
                <button
                  className={`tb-seg-btn ${mode === 'page' ? 'active' : ''}`}
                  onClick={() => handleModeChange('page')}
                >
                  <FileText size={13} />
                  <span>{t('topbar.modeDoc')}</span>
                </button>
              </div>
            </div>

            <div className="tb-pill">
              {showWebMcp && (
                <button
                  className={`tb-btn ${webMcpOpen ? 'active' : ''}`}
                  onClick={() => setWebMcpOpen(true)}
                  title={t('topbar.webmcpTitle')}
                  data-webmcp-trigger="true"
                >
                  <span className="tb-live-dot" aria-hidden="true" />
                  <span>{t('topbar.webmcp')}</span>
                </button>
              )}

              <button
                className={`tb-btn ${outlineOpen ? 'active' : ''}`}
                onClick={() => setOutlineOpen(v => !v)}
                title={t('topbar.outlineTitle')}
              >
                <Network size={14} />
                <span className="tb-hide-sm">{t('topbar.outline')}</span>
              </button>

              <div className="tb-dropdown-wrap">
                <button
                  className="tb-icon-btn"
                  onClick={e => {
                    e.stopPropagation();
                    setExportOpen(v => !v);
                  }}
                  title={t('topbar.exportTitle')}
                >
                  <Download size={15} />
                </button>
                {exportOpen && (
                  <div className="tb-dropdown" onClick={e => e.stopPropagation()}>
                    <button
                      className="tb-dropdown-item"
                      onClick={() => {
                        setExportOpen(false);
                        void handleSaveBoardLocal();
                      }}
                      data-save-board-btn="true"
                    >
                      <Save size={14} />
                      <span>{t('topbar.saveBoardLocal')}</span>
                    </button>
                    <button
                      className="tb-dropdown-item"
                      onClick={() => {
                        setExportOpen(false);
                        void handleBackupAllLocal();
                      }}
                      data-backup-all-btn="true"
                    >
                      <Archive size={14} />
                      <span>{t('topbar.backupAllLocal')}</span>
                    </button>
                    <button
                      className="tb-dropdown-item"
                      onClick={() => {
                        setExportOpen(false);
                        handleTriggerRestore();
                      }}
                    >
                      <Upload size={14} />
                      <span>{t('topbar.restoreFromFile')}</span>
                    </button>
                    <div className="tb-dropdown-sep" />
                    <button
                      className="tb-dropdown-item"
                      onClick={() => {
                        setExportOpen(false);
                        void handleExportMd();
                      }}
                    >
                      <FileText size={14} />
                      <span>{t('topbar.exportMarkdown')}</span>
                    </button>
                    <button
                      className="tb-dropdown-item"
                      onClick={() => {
                        setExportOpen(false);
                        handleExportJson();
                      }}
                    >
                      <Network size={14} />
                      <span>{t('topbar.exportJson')}</span>
                    </button>
                    <button
                      className="tb-dropdown-item"
                      onClick={() => {
                        setExportOpen(false);
                        void handleExportPng();
                      }}
                    >
                      <ImageIcon size={14} />
                      <span>{t('topbar.exportPng')}</span>
                    </button>
                  </div>
                )}
              </div>

              <button
                className="tb-lang-btn"
                onClick={handleToggleLocale}
                title={t('topbar.switchLanguage')}
                aria-label={t('topbar.switchLanguage')}
                data-locale={locale}
              >
                <Languages size={14} />
                <span>{locale === 'zh-CN' ? 'EN' : '中'}</span>
              </button>

              <button
                className="tb-icon-btn"
                onClick={handleToggleTheme}
                title={
                  theme === 'light'
                    ? t('topbar.switchToDark')
                    : t('topbar.switchToLight')
                }
              >
                {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
              </button>
            </div>
          </header>
        )}

        <div
          ref={mountRef}
          className="tb-editor-mount"
          data-ready={ready ? 'true' : 'false'}
        />

        {mode === 'edgeless' && (
          <>
            <CanvasDock
              activeTool={activeTool}
              toolState={toolState}
              zoom={zoom}
              onSelectTool={handleSelectTool}
              onToggleToolLock={handleToggleToolLock}
              onZoomIn={() => editorRef.current?.zoomIn()}
              onZoomOut={() => editorRef.current?.zoomOut()}
              onResetZoom={() => editorRef.current?.setZoom(1)}
              onFitToScreen={() => editorRef.current?.fitToScreen()}
              onUndo={() => editorRef.current?.undo()}
              onRedo={() => editorRef.current?.redo()}
              onAddMindmap={handleAddMindmap}
              onAddPrototype={handleAddPrototype}
              onOpenBookmark={() => setBookmarkModal(true)}
            />
            {showMinimap && (
              <CanvasMinimap
                editor={editorHandle}
                theme={theme}
                boardKey={activeId}
              />
            )}
          </>
        )}
      </main>

      {outlineOpen && (
        <OutlineDrawer
          graph={graph}
          onClose={() => setOutlineOpen(false)}
          onEditPrototype={node => setEditingProto(node)}
        />
      )}

      {webMcpOpen && showWebMcp && (
        <WebMcpModal
          runtime={webMcpRuntime}
          skillBaseUrl={skillBaseUrl}
          onClose={() => setWebMcpOpen(false)}
          onCopied={msg => showToast(msg)}
        />
      )}

      {templateGalleryOpen && (
        <TemplateGalleryModal
          onClose={() => setTemplateGalleryOpen(false)}
          onSelect={(meta, templateMode) =>
            void handleCreateFromParadigm(meta, templateMode)
          }
        />
      )}

      {bookmarkModal && (
        <BookmarkModal
          onCancel={() => setBookmarkModal(false)}
          onConfirm={data => {
            setBookmarkModal(false);
            const ed = editorRef.current;
            if (!ed) return;
            if (mode !== 'edgeless') handleModeChange('edgeless');
            ed.ops.addBookmark(data);
            emitGraph(ed.getGraph());
            showToast(t('toast.addedBookmark'));
          }}
        />
      )}

      {editingProto && (
        <PrototypeEditorModal
          title={editingProto.title || t('modal.protoFallbackTitle')}
          initialHtml={editingProto.content || ''}
          onCancel={() => setEditingProto(null)}
          onSave={html => {
            editorRef.current?.ops.updatePrototypeHtml(editingProto.id, html);
            if (editorRef.current) emitGraph(editorRef.current.getGraph());
            setEditingProto(null);
            showToast(t('toast.updatedPrototype'));
          }}
        />
      )}

      <input
        ref={restoreInputRef}
        type="file"
        accept=".thinkboard.json,.json,application/json"
        style={{ display: 'none' }}
        onChange={e => void handleRestoreFileSelected(e)}
        data-restore-file-input="true"
      />

      {toast && <div className="tb-toast">{toast}</div>}
    </div>
  );
}
