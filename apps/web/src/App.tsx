import {
  type BoardGraph,
  type BoardMeta,
  type BoardNode,
  mountThinkBoardEditor,
  type ThinkBoardEditorHandle,
  type ThinkBoardTheme,
  ThinkBoardWorkspace,
} from '@thinkboard/board-core';
import {
  Download,
  FileText,
  Frame,
  GitFork,
  Globe,
  Image as ImageIcon,
  LayoutGrid,
  Maximize2,
  Moon,
  Network,
  PanelLeft,
  Plus,
  StickyNote,
  Sun,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { BookmarkModal, PrototypeEditorModal } from './components/Modals.js';
import { OutlineDrawer } from './components/OutlineDrawer.js';

const THEME_KEY = 'thinkboard-theme';
const ACTIVE_BOARD_KEY = 'thinkboard-active-board';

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
  const mountRef = useRef<HTMLDivElement | null>(null);
  const workspaceRef = useRef<ThinkBoardWorkspace | null>(null);
  const editorRef = useRef<ThinkBoardEditorHandle | null>(null);

  const [ready, setReady] = useState(false);
  const [boards, setBoards] = useState<BoardMeta[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [titleDraft, setTitleDraft] = useState('');
  const [mode, setMode] = useState<'edgeless' | 'page'>('edgeless');
  const [theme, setTheme] = useState<ThinkBoardTheme>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [sidebarOpen, setSidebarOpen] = useState(
    () => typeof window !== 'undefined' && window.innerWidth >= 960
  );
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [bookmarkModal, setBookmarkModal] = useState(false);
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
    async (boardId: string, seedIfWelcome = false) => {
      const ws = workspaceRef.current;
      const mount = mountRef.current;
      if (!ws || !mount) return;

      editorRef.current?.dispose();
      editorRef.current = null;

      const store = await ws.openBoard(boardId);
      if (!store) return;

      const meta = ws.listBoards().find(b => b.id === boardId);
      setActiveId(boardId);
      setTitleDraft(meta?.title ?? '未命名白板');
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
      });
      editorRef.current = handle;
      setMode('edgeless');

      (window as any).thinkboard = {
        workspace: ws,
        editor: handle,
        ops: handle.ops,
        getGraph: handle.getGraph,
      };

      if (seedIfWelcome) {
        window.setTimeout(() => {
          try {
            handle.ops.seedWelcomeBoard();
            window.setTimeout(() => {
              handle.fitToScreen();
              setGraph(handle.getGraph());
            }, 260);
          } catch (err) {
            console.error('Failed to seed welcome board', err);
          }
        }, 120);
      } else {
        window.setTimeout(() => {
          handle.fitToScreen();
          setGraph(handle.getGraph());
        }, 220);
      }
    },
    [theme]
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
      let isFresh = false;

      if (list.length === 0) {
        const created = await ws.createBoard('欢迎使用 ThinkBoard', 'board:welcome');
        initialId = created.meta.id;
        isFresh = true;
        list = ws.listBoards();
      } else {
        const saved = localStorage.getItem(ACTIVE_BOARD_KEY);
        initialId = list.some(b => b.id === saved) ? saved! : list[0].id;
      }

      setBoards(list);
      setReady(true);
      await openBoardById(initialId, isFresh);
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
    const nextIdx = boards.length + 1;
    const created = await ws.createBoard(`思考白板 ${nextIdx}`);
    refreshBoards();
    await openBoardById(created.meta.id, false);
    showToast(`已新建「${created.meta.title}」`);
  };

  const handleDeleteBoard = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const ws = workspaceRef.current;
    if (!ws || boards.length <= 1) {
      showToast('至少保留一块白板');
      return;
    }
    ws.deleteBoard(id);
    const next = refreshBoards();
    if (id === activeId && next[0]) {
      await openBoardById(next[0].id, false);
    }
    showToast('已删除白板');
  };

  const commitTitle = () => {
    const cleaned = titleDraft.trim() || '未命名白板';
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

  const handleAddThought = () => {
    const ed = editorRef.current;
    if (!ed) return;
    if (mode !== 'edgeless') handleModeChange('edgeless');
    ed.ops.addThought({
      title: '新想法',
      body: '记录灵感、问题或下一步行动...',
    });
    setGraph(ed.getGraph());
    showToast('已添加笔记卡片');
  };

  const handleAddMindmap = () => {
    const ed = editorRef.current;
    if (!ed) return;
    if (mode !== 'edgeless') handleModeChange('edgeless');
    ed.ops.addMindmap({
      tree: {
        text: '核心主题',
        children: [
          { text: '维度一' },
          { text: '维度二' },
          { text: '维度三' },
        ],
      },
    });
    window.setTimeout(() => setGraph(ed.getGraph()), 120);
    showToast('已添加思维导图（Tab 子节点 / Enter 兄弟节点）');
  };

  const handleAddPrototype = () => {
    const ed = editorRef.current;
    if (!ed) return;
    if (mode !== 'edgeless') handleModeChange('edgeless');
    ed.ops.addPrototypeFrame({ title: '原型 Frame' });
    setGraph(ed.getGraph());
    showToast('已创建沙箱原型 Frame');
  };

  const handleExportMd = async () => {
    if (!editorRef.current) return;
    const md = await editorRef.current.ops.exportMarkdown();
    downloadText(md, `${titleDraft || 'thinkboard'}.md`, 'text/markdown;charset=utf-8');
    showToast('已导出 Markdown');
  };

  const handleExportJson = () => {
    if (!editorRef.current) return;
    const g = editorRef.current.getGraph();
    downloadText(
      JSON.stringify(g, null, 2),
      `${titleDraft || 'thinkboard'}.graph.json`,
      'application/json;charset=utf-8'
    );
    showToast('已导出语义图 JSON');
  };

  const handleExportPng = async () => {
    if (!editorRef.current) return;
    if (mode !== 'edgeless') {
      showToast('请先切换到白板模式再导出 PNG');
      return;
    }
    try {
      await editorRef.current.ops.exportPng();
      showToast('已导出画布 PNG');
    } catch {
      showToast('PNG 导出失败，请重试');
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
              <div className="tb-brand-name">ThinkBoard</div>
              <div className="tb-brand-sub">AI 友好思考白板</div>
            </div>
          </div>
          <button
            className="tb-icon-btn sm"
            onClick={() => setSidebarOpen(false)}
            title="收起侧边栏"
          >
            <PanelLeft size={15} />
          </button>
        </div>

        <button className="tb-new-btn" onClick={handleCreateBoard}>
          <Plus size={15} />
          <span>新建白板</span>
        </button>

        <div className="tb-sidebar-section-label">我的白板 ({boards.length})</div>

        <div className="tb-board-list">
          {boards.map(b => (
            <div
              key={b.id}
              className={`tb-board-item ${b.id === activeId ? 'active' : ''}`}
              onClick={() => void openBoardById(b.id, false)}
            >
              <LayoutGrid size={14} style={{ flexShrink: 0 }} />
              <span className="tb-board-item-title">{b.title}</span>
              {boards.length > 1 && (
                <span className="tb-board-item-actions">
                  <button
                    className="tb-icon-btn sm danger"
                    onClick={e => void handleDeleteBoard(b.id, e)}
                    title="删除白板"
                  >
                    <Trash2 size={13} />
                  </button>
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="tb-sidebar-footer">
          <span className="tb-status-dot">本地存储就绪</span>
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
                title="展开白板列表"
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
              aria-label="白板名称"
            />
            <span className="tb-divider" />
            <div className="tb-segmented" role="tablist">
              <button
                className={`tb-seg-btn ${mode === 'edgeless' ? 'active' : ''}`}
                onClick={() => handleModeChange('edgeless')}
              >
                <LayoutGrid size={13} />
                <span>白板</span>
              </button>
              <button
                className={`tb-seg-btn ${mode === 'page' ? 'active' : ''}`}
                onClick={() => handleModeChange('page')}
              >
                <FileText size={13} />
                <span>文档</span>
              </button>
            </div>
          </div>

          {/* Center: Quick Semantic Insert */}
          <div className="tb-pill tb-hide-sm">
            <button className="tb-btn" onClick={handleAddThought} title="插入笔记卡片">
              <StickyNote size={14} />
              <span>笔记</span>
            </button>
            <button className="tb-btn" onClick={handleAddMindmap} title="插入思维导图">
              <GitFork size={14} />
              <span>脑图</span>
            </button>
            <button className="tb-btn" onClick={handleAddPrototype} title="插入交互原型 Frame">
              <Frame size={14} />
              <span>原型</span>
            </button>
            <button
              className="tb-btn"
              onClick={() => setBookmarkModal(true)}
              title="插入网页素材卡片"
            >
              <Globe size={14} />
              <span>链接</span>
            </button>
          </div>

          {/* Right: Fit + Outline + Export + Theme */}
          <div className="tb-pill">
            {mode === 'edgeless' && (
              <button
                className="tb-icon-btn"
                onClick={() => editorRef.current?.fitToScreen()}
                title="居中适配画布"
              >
                <Maximize2 size={15} />
              </button>
            )}

            <button
              className={`tb-btn ${outlineOpen ? 'active' : ''}`}
              onClick={() => setOutlineOpen(v => !v)}
              title="查看实时 AI 语义大纲"
            >
              <Network size={14} />
              <span className="tb-hide-sm">大纲</span>
            </button>

            <div className="tb-dropdown-wrap">
              <button
                className="tb-icon-btn"
                onClick={e => {
                  e.stopPropagation();
                  setExportOpen(v => !v);
                }}
                title="导出"
              >
                <Download size={15} />
              </button>
              {exportOpen && (
                <div className="tb-dropdown" onClick={e => e.stopPropagation()}>
                  <button
                    className="tb-dropdown-item"
                    onClick={() => {
                      setExportOpen(false);
                      void handleExportMd();
                    }}
                  >
                    <FileText size={14} />
                    <span>导出 Markdown (.md)</span>
                  </button>
                  <button
                    className="tb-dropdown-item"
                    onClick={() => {
                      setExportOpen(false);
                      handleExportJson();
                    }}
                  >
                    <Network size={14} />
                    <span>导出语义图 (.json)</span>
                  </button>
                  <button
                    className="tb-dropdown-item"
                    onClick={() => {
                      setExportOpen(false);
                      void handleExportPng();
                    }}
                  >
                    <ImageIcon size={14} />
                    <span>导出画布图片 (.png)</span>
                  </button>
                </div>
              )}
            </div>

            <button
              className="tb-icon-btn"
              onClick={() => setTheme(t => (t === 'light' ? 'dark' : 'light'))}
              title={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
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
            showToast('已添加网页卡片');
          }}
        />
      )}

      {editingProto && (
        <PrototypeEditorModal
          title={editingProto.title || 'HTML 原型'}
          initialHtml={editingProto.content || ''}
          onCancel={() => setEditingProto(null)}
          onSave={html => {
            editorRef.current?.ops.updatePrototypeHtml(editingProto.id, html);
            if (editorRef.current) setGraph(editorRef.current.getGraph());
            setEditingProto(null);
            showToast('已更新原型 HTML');
          }}
        />
      )}

      {toast && <div className="tb-toast">{toast}</div>}
    </div>
  );
}
