import {
  type BoardGraph,
  type BoardNode,
  graphToMarkdownOutline,
} from '@thinkboard/board-core';
import { Check, Code2, Copy, GitBranch, Network, X } from 'lucide-react';
import { useMemo, useState } from 'react';

interface OutlineDrawerProps {
  graph: BoardGraph;
  onClose: () => void;
  onEditPrototype: (node: BoardNode) => void;
}

export function OutlineDrawer({
  graph,
  onClose,
  onEditPrototype,
}: OutlineDrawerProps) {
  const [tab, setTab] = useState<'structure' | 'markdown' | 'json'>('structure');
  const [copied, setCopied] = useState(false);

  const markdown = useMemo(() => graphToMarkdownOutline(graph), [graph]);
  const jsonText = useMemo(() => JSON.stringify(graph, null, 2), [graph]);

  const nodeById = useMemo(
    () => new Map(graph.nodes.map(n => [n.id, n])),
    [graph.nodes]
  );

  const notes = graph.nodes.filter(n => n.kind === 'note');
  const mindmaps = graph.nodes.filter(n => n.kind === 'mindmap');
  const prototypes = graph.nodes.filter(n => n.kind === 'prototype');
  const bookmarks = graph.nodes.filter(n => n.kind === 'bookmark');
  const connectors = graph.edges.filter(e => e.kind === 'connector');

  const handleCopy = async () => {
    const payload = tab === 'json' ? jsonText : markdown;
    await navigator.clipboard.writeText(payload);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <aside className="tb-drawer" aria-label="语义大纲">
      <div className="tb-drawer-head">
        <div className="tb-drawer-title-row">
          <div className="tb-drawer-title">
            <Network size={15} />
            <span>AI 语义大纲</span>
          </div>
          <button
            className="tb-icon-btn sm"
            onClick={onClose}
            title="关闭语义大纲"
          >
            <X size={15} />
          </button>
        </div>

        <div className="tb-stats-row">
          <span className="tb-chip accent">{graph.nodes.length} 节点</span>
          <span className="tb-chip">{graph.edges.length} 关系</span>
          <span className="tb-chip">{prototypes.length} 原型</span>
        </div>

        <div className="tb-segmented" style={{ width: '100%' }}>
          <button
            className={`tb-seg-btn ${tab === 'structure' ? 'active' : ''}`}
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={() => setTab('structure')}
          >
            结构
          </button>
          <button
            className={`tb-seg-btn ${tab === 'markdown' ? 'active' : ''}`}
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={() => setTab('markdown')}
          >
            Markdown
          </button>
          <button
            className={`tb-seg-btn ${tab === 'json' ? 'active' : ''}`}
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={() => setTab('json')}
          >
            JSON
          </button>
        </div>
      </div>

      <div className="tb-drawer-body">
        {tab === 'structure' && (
          <>
            {notes.length > 0 && (
              <section>
                <div className="tb-group-title">笔记卡片 ({notes.length})</div>
                <div className="tb-node-list">
                  {notes.map(n => (
                    <div key={n.id} className="tb-node-card">
                      <div className="tb-node-card-title">{n.title}</div>
                      {n.content && (
                        <div className="tb-node-card-sub">{n.content}</div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {mindmaps.length > 0 && (
              <section>
                <div className="tb-group-title">思维导图 ({mindmaps.length})</div>
                <div className="tb-node-list">
                  {mindmaps.map(mm => {
                    const count = graph.nodes.filter(
                      x => x.kind === 'mindmap-node'
                    ).length;
                    return (
                      <div key={mm.id} className="tb-node-card">
                        <div className="tb-node-card-top">
                          <span className="tb-node-card-title">{mm.title}</span>
                          <span className="tb-chip">{count} 分支</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {prototypes.length > 0 && (
              <section>
                <div className="tb-group-title">
                  HTML 沙箱原型 ({prototypes.length})
                </div>
                <div className="tb-node-list">
                  {prototypes.map(p => (
                    <div key={p.id} className="tb-node-card">
                      <div className="tb-node-card-top">
                        <span className="tb-node-card-title">{p.title}</span>
                        <button
                          className="tb-btn"
                          style={{ height: 24, padding: '0 8px', fontSize: 11.5 }}
                          onClick={() => onEditPrototype(p)}
                        >
                          <Code2 size={12} />
                          编辑 HTML
                        </button>
                      </div>
                      <div className="tb-node-card-sub">
                        sandbox=&quot;allow-scripts&quot; · {(p.content?.length ?? 0)} chars
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {bookmarks.length > 0 && (
              <section>
                <div className="tb-group-title">网页素材 ({bookmarks.length})</div>
                <div className="tb-node-list">
                  {bookmarks.map(b => (
                    <div key={b.id} className="tb-node-card">
                      <div className="tb-node-card-title">{b.title}</div>
                      {b.content && (
                        <div className="tb-node-card-sub">{b.content}</div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {connectors.length > 0 && (
              <section>
                <div className="tb-group-title">节点关系 ({connectors.length})</div>
                <div className="tb-node-list">
                  {connectors.map(e => (
                    <div key={e.id} className="tb-node-card">
                      <div
                        className="tb-node-card-title"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          fontWeight: 500,
                        }}
                      >
                        <GitBranch size={12} />
                        <span>
                          {nodeById.get(e.from)?.title || e.from} →{' '}
                          {e.label ? `[${e.label}] ` : ''}
                          {nodeById.get(e.to)?.title || e.to}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {graph.nodes.length === 0 && (
              <div className="tb-node-card">
                <div className="tb-node-card-title">画布为空</div>
                <div className="tb-node-card-sub">
                  点击顶部工具栏快速添加笔记、脑图或交互原型，大纲会自动同步更新。
                </div>
              </div>
            )}
          </>
        )}

        {tab === 'markdown' && (
          <div>
            <div className="tb-copy-bar">
              <button className="tb-btn-secondary" onClick={handleCopy}>
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? '已复制' : '复制 Markdown'}
              </button>
            </div>
            <pre className="tb-code-box">{markdown}</pre>
          </div>
        )}

        {tab === 'json' && (
          <div>
            <div className="tb-copy-bar">
              <button className="tb-btn-secondary" onClick={handleCopy}>
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? '已复制' : '复制 JSON'}
              </button>
            </div>
            <pre className="tb-code-box">{jsonText}</pre>
          </div>
        )}
      </div>
    </aside>
  );
}
