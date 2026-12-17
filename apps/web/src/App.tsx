import {
  type BoardGraph,
  type BoardMeta,
  type BoardNode,
  buildParadigmBoard,
  type CanvasToolId,
  type CanvasToolOptions,
  getParadigmByBoardId,
  getParadigmById,
  isParadigmBoardId,
  mountThinkBoardEditor,
  PARADIGM_CATALOG,
  type ParadigmId,
  type ParadigmMeta,
  type ParadigmMode,
  registerThinkBoardWebMcp,
  type ThinkBoardEditorHandle,
  type ThinkBoardTheme,
  type ThinkBoardWebMcpRuntime,
  ThinkBoardWorkspace,
} from '@thinkboard/board-core';
import { getLocale, t as globalT } from '@thinkboard/i18n';
import { useI18n } from '@thinkboard/i18n/react';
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
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { CanvasDock } from './components/CanvasDock.js';
import { CanvasMinimap } from './components/CanvasMinimap.js';
import { BookmarkModal, PrototypeEditorModal } from './components/Modals.js';
import { OutlineDrawer } from './components/OutlineDrawer.js';
import { TemplateGalleryModal } from './components/TemplateGalleryModal.js';
import { WebMcpModal } from './components/WebMcpModal.js';

const THEME_KEY = 'thinkboard-theme';
const ACTIVE_BOARD_KEY = 'thinkboard-active-board';
const PARADIGMS_PROVISIONED_KEY = 'thinkboard-paradigms-provisioned-v1';
const SEEDED_BOARDS_KEY = 'thinkboard-seeded-boards-v1';

type SeedPlan =
  | { kind: 'welcome' }
  | { kind: 'paradigm'; paradigmId: ParadigmId; mode: ParadigmMode };

function readSeededBoards(): Set<string> {
  try {
    const raw = localStorage.getItem(SEEDED_BOARDS_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr.filter(x => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

function markBoardSeeded(boardId: string) {
  try {
    const set = readSeededBoards();
    set.add(boardId);
    localStorage.setItem(SEEDED_BOARDS_KEY, JSON.stringify([...set]));
  } catch {
    // ignore storage quota errors
  }
}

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

export function App() {
  const { locale, toggleLocale, t } = useI18n();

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
  const [mode, setMode] = useState<'edgeless' | 'page'>('edgeless');
  const [activeTool, setActiveTool] = useState<string>('default');
  const [zoom, setZoom] = useState<number>(1);
  const [theme, setTheme] = useState<ThinkBoardTheme>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [sidebarOpen, setSidebarOpen] = useState(
    () => typeof window !== 'undefined' && window.innerWidth >= 960
  );
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [templateGalleryOpen, setTemplateGalleryOpen] = useState(false);
  const [webMcpOpen, setWebMcpOpen] = useState(false);
  const [webMcpRuntime, setWebMcpRuntime] =
    useState<ThinkBoardWebMcpRuntime | null>(null);
  const [bookmarkModal, setBookmarkModal] = useState(false);
  const activeIdRef = useRef<string>('');
  const themeRef = useRef<ThinkBoardTheme>(theme);
  activeIdRef.current = activeId;
  themeRef.current = theme;
  const [editingProto, setEditingProto] = useState<BoardNode | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [graph, setGraph] = useState<BoardGraph>({
    boardId: '',
    title: 'ThinkBoard',
    nodes: [],
    edges: [],
  });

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
      localStorage.setItem(ACTIVE_BOARD_KEY, boardId);

      const handle = mountThinkBoardEditor(mount, {
        workspace: ws.collection,
        store,
        mode: 'edgeless',
        theme,
        onModeChange: m => setMode(m),
        onBoardLinkClick: targetId => {
          void openBoardById(targetId);
        },
        onGraphChange: g => setGraph(g),
        onToolChange: tool => setActiveTool(tool),
        onZoomChange: z => setZoom(z),
      });
      editorRef.current = handle;
      setEditorHandle(handle);
      setMode('edgeless');

      (window as any).thinkboard = {
        workspace: ws,
        editor: handle,
        ops: handle.ops,
        getGraph: handle.getGraph,
        buildParadigmBoard,
      };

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
              setGraph(handle.getGraph());
            }, 280);
          } catch (err) {
            console.error('Failed to seed board', err);
          }
        }, 120);
      } else {
        window.setTimeout(() => {
          if (editorRef.current !== handle) return;
          handle.fitToScreen();
          setGraph(handle.getGraph());
        }, 220);
      }
    },
    [refreshBoards, theme]
  );

  // Boot workspace once
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const ws = new ThinkBoardWorkspace();
      await ws.init();
      if (cancelled) {
        ws.dispose();
        return;
      }
      workspaceRef.current = ws;

      let list = ws.listBoards();
      let initialId = '';
      let initialSeedPlan: SeedPlan | undefined;

      if (list.length === 0) {
        const created = await ws.createBoard(
          globalT('board.welcomeBoardTitle'),
          'board:welcome'
        );
        initialId = created.meta.id;
        initialSeedPlan = { kind: 'welcome' };
        list = ws.listBoards();
      } else {
        const saved = localStorage.getItem(ACTIVE_BOARD_KEY);
        initialId = list.some(b => b.id === saved) ? saved! : list[0].id;
      }

      // Provision all 10 independent thinking paradigm reference boards once
      if (localStorage.getItem(PARADIGMS_PROVISIONED_KEY) !== '1') {
        const existingIds = new Set(ws.listBoards().map(b => b.id));
        for (const p of PARADIGM_CATALOG) {
          if (!existingIds.has(p.boardId)) {
            await ws.createBoard(globalT(p.titleKey), p.boardId);
          }
        }
        localStorage.setItem(PARADIGMS_PROVISIONED_KEY, '1');
        list = ws.listBoards();
      }

      setBoards(list);
      setReady(true);
      await openBoardById(initialId, initialSeedPlan);
    })().catch(console.error);

    return () => {
      cancelled = true;
      editorRef.current?.dispose();
      workspaceRef.current?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync theme to DOM & BlockSuite editor
  useEffect(() => {
    document.documentElement.dataset.tbTheme = theme;
    localStorage.setItem(THEME_KEY, theme);
    editorRef.current?.setTheme(theme);
  }, [theme]);

  // Mount ThinkBoard WebMCP tool registry (native document.modelContext + CDP facade)
  const openBoardRef = useRef(openBoardById);
  openBoardRef.current = openBoardById;

  useEffect(() => {
    const { runtime, dispose } = registerThinkBoardWebMcp({
      getWorkspace: () => workspaceRef.current,
      getEditor: () => editorRef.current,
      getActiveBoardId: () => activeIdRef.current,
      getTheme: () => themeRef.current,
      switchBoard: async boardId => {
        await openBoardRef.current(boardId);
      },
      createBoard: async opts => {
        const ws = workspaceRef.current;
        if (!ws) throw new Error('Workspace not ready');
        const pMeta = opts.paradigmId ? getParadigmById(opts.paradigmId) : undefined;
        const mode = opts.mode ?? 'example';
        const fallbackTitle = pMeta
          ? mode === 'blank'
            ? `${globalT(pMeta.titleKey)} · ${globalT('templates.blankSuffix')}`
            : globalT(pMeta.titleKey)
          : globalT('board.newBoardPrefix', {
              index: ws.listBoards().filter(b => !isParadigmBoardId(b.id)).length + 1,
            });
        const title = opts.title?.trim() || fallbackTitle;
        const created = await ws.createBoard(title);
        refreshBoards();
        await openBoardRef.current(
          created.meta.id,
          pMeta
            ? { kind: 'paradigm', paradigmId: pMeta.id, mode }
            : undefined
        );
        return { id: created.meta.id, title: created.meta.title };
      },
      renameBoard: (boardId, title) => {
        const ws = workspaceRef.current;
        if (!ws) return;
        ws.renameBoard(boardId, title);
        if (boardId === activeIdRef.current) {
          setTitleDraft(title);
        }
        refreshBoards();
        if (editorRef.current) setGraph(editorRef.current.getGraph());
      },
      notifyGraphChanged: () => {
        if (editorRef.current) {
          setGraph(editorRef.current.getGraph());
        }
      },
    });
    setWebMcpRuntime(runtime);
    return () => {
      dispose();
      setWebMcpRuntime(null);
    };
  }, [refreshBoards]);

  // Close export dropdown on outside click
  useEffect(() => {
    if (!exportOpen) return;
    const onDown = () => setExportOpen(false);
    window.addEventListener('click', onDown);
    return () => window.removeEventListener('click', onDown);
  }, [exportOpen]);

  const handleCreateBoard = async () => {
    const ws = workspaceRef.current;
    if (!ws) return;
    const customCount = boards.filter(b => !isParadigmBoardId(b.id)).length;
    const nextIdx = customCount + 1;
    const created = await ws.createBoard(
      t('board.newBoardPrefix', { index: nextIdx })
    );
    refreshBoards();
    await openBoardById(created.meta.id);
    showToast(t('toast.createdBoard', { title: created.meta.title }));
  };

  const handleCreateFromParadigm = async (
    meta: ParadigmMeta,
    templateMode: ParadigmMode
  ) => {
    setTemplateGalleryOpen(false);
    const ws = workspaceRef.current;
    if (!ws) return;
    const baseTitle = t(meta.titleKey);
    const title =
      templateMode === 'blank'
        ? `${baseTitle} · ${t('templates.blankSuffix')}`
        : baseTitle;
    const created = await ws.createBoard(title);
    refreshBoards();
    await openBoardById(created.meta.id, {
      kind: 'paradigm',
      paradigmId: meta.id,
      mode: templateMode,
    });
    showToast(t('templates.createdFromTemplate', { title }));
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
      if (editorRef.current) setGraph(editorRef.current.getGraph());
    }
  };

  const handleModeChange = (nextMode: 'edgeless' | 'page') => {
    editorRef.current?.setMode(nextMode);
    setMode(nextMode);
  };

  const handleSelectTool = (tool: CanvasToolId, opts?: CanvasToolOptions) => {
    editorRef.current?.setTool(tool, opts);
    setActiveTool(tool);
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
    window.setTimeout(() => setGraph(ed.getGraph()), 120);
    showToast(t('toast.addedMindmap'));
  };

  const handleAddPrototype = () => {
    const ed = editorRef.current;
    if (!ed) return;
    if (mode !== 'edgeless') handleModeChange('edgeless');
    ed.ops.addPrototypeFrame({ title: t('board.defaultPrototypeFrameTitle') });
    setGraph(ed.getGraph());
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
      `${titleDraft || 'thinkboard'}.md`,
      'text/markdown;charset=utf-8'
    );
    showToast(t('toast.exportedMarkdown'));
  };

  const handleExportJson = () => {
    if (!editorRef.current) return;
    const g = editorRef.current.getGraph();
    downloadText(
      JSON.stringify(g, null, 2),
      `${titleDraft || 'thinkboard'}.graph.json`,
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
    <div className="tb-shell" data-tb-theme={theme}>
      {/* Left Sidebar */}
      <aside className={`tb-sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
        <div className="tb-brand">
          <div className="tb-brand-left">
            <div className="tb-logo-mark" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="4" width="7" height="7" rx="2" fill="#fff" />
                <rect x="14" y="13" width="7" height="7" rx="2" fill="#C7D2FE" />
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
          <button className="tb-new-btn" onClick={handleCreateBoard}>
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
                      style={{ background: pMeta?.accent ?? 'var(--tb-accent)' }}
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

      {/* Main Canvas Stage */}
      <main className="tb-canvas-stage">
        {/* Floating Top Bar */}
        <header className="tb-topbar">
          {/* Left: Sidebar toggle + Title + Mode */}
          <div className="tb-pill">
            {!sidebarOpen && (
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

          {/* Right: WebMCP + Outline + Export + Language + Theme */}
          <div className="tb-pill">
            <button
              className={`tb-btn ${webMcpOpen ? 'active' : ''}`}
              onClick={() => setWebMcpOpen(true)}
              title={t('topbar.webmcpTitle')}
              data-webmcp-trigger="true"
            >
              <span className="tb-live-dot" aria-hidden="true" />
              <span>{t('topbar.webmcp')}</span>
            </button>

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
              onClick={() => toggleLocale()}
              title={t('topbar.switchLanguage')}
              aria-label={t('topbar.switchLanguage')}
              data-locale={locale}
            >
              <Languages size={14} />
              <span>{locale === 'zh-CN' ? 'EN' : '中'}</span>
            </button>

            <button
              className="tb-icon-btn"
              onClick={() => setTheme(tMode => (tMode === 'light' ? 'dark' : 'light'))}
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

        {/* BlockSuite Mount Root */}
        <div
          ref={mountRef}
          className="tb-editor-mount"
          data-ready={ready ? 'true' : 'false'}
        />

        {/* Original ThinkBoard Studio Bottom Dock & Minimap (Edgeless Mode) */}
        {mode === 'edgeless' && (
          <>
            <CanvasDock
              activeTool={activeTool}
              zoom={zoom}
              onSelectTool={handleSelectTool}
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
            <CanvasMinimap
              editor={editorHandle}
              theme={theme}
              boardKey={activeId}
            />
          </>
        )}
      </main>

      {/* Right Semantic Outline Drawer */}
      {outlineOpen && (
        <OutlineDrawer
          graph={graph}
          onClose={() => setOutlineOpen(false)}
          onEditPrototype={node => setEditingProto(node)}
        />
      )}

      {/* Modals */}
      {webMcpOpen && (
        <WebMcpModal
          runtime={webMcpRuntime}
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
            setGraph(ed.getGraph());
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
            if (editorRef.current) setGraph(editorRef.current.getGraph());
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
