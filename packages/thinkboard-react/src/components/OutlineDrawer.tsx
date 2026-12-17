import {
  type BoardGraph,
  type BoardNode,
  graphToMarkdownOutline,
} from 'thinkboard-core';

import { useThinkBoardI18n as useI18n } from '../useThinkBoardI18n.js';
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
  const { t, locale } = useI18n();
  const [tab, setTab] = useState<'structure' | 'markdown' | 'json'>('structure');
  const [copied, setCopied] = useState(false);

  const markdown = useMemo(
    () => graphToMarkdownOutline(graph),
    // Re-compute localized headings whenever locale changes
    [graph, locale]
  );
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
    <aside className="tb-drawer" aria-label={t('outline.aria')}>
      <div className="tb-drawer-head">
        <div className="tb-drawer-title-row">
          <div className="tb-drawer-title">
            <Network size={15} />
            <span>{t('outline.title')}</span>
          </div>
          <button
            className="tb-icon-btn sm"
            onClick={onClose}
            title={t('outline.close')}
          >
            <X size={15} />
          </button>
        </div>

        <div className="tb-stats-row">
          <span className="tb-chip accent">
            {t('outline.nodesCount', { count: graph.nodes.length })}
          </span>
          <span className="tb-chip">
            {t('outline.edgesCount', { count: graph.edges.length })}
          </span>
          <span className="tb-chip">
            {t('outline.prototypesCount', { count: prototypes.length })}
          </span>
        </div>

        <div className="tb-segmented" style={{ width: '100%' }}>
          <button
            className={`tb-seg-btn ${tab === 'structure' ? 'active' : ''}`}
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={() => setTab('structure')}
          >
            {t('outline.tabStructure')}
          </button>
          <button
            className={`tb-seg-btn ${tab === 'markdown' ? 'active' : ''}`}
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={() => setTab('markdown')}
          >
            {t('outline.tabMarkdown')}
          </button>
          <button
            className={`tb-seg-btn ${tab === 'json' ? 'active' : ''}`}
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={() => setTab('json')}
          >
            {t('outline.tabJson')}
          </button>
        </div>
      </div>

      <div className="tb-drawer-body">
        {tab === 'structure' && (
          <>
            {notes.length > 0 && (
              <section>
                <div className="tb-group-title">
                  {t('outline.groupNotes', { count: notes.length })}
                </div>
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
                <div className="tb-group-title">
                  {t('outline.groupMindmaps', { count: mindmaps.length })}
                </div>
                <div className="tb-node-list">
                  {mindmaps.map(mm => {
                    const count = graph.nodes.filter(
                      x => x.kind === 'mindmap-node'
                    ).length;
                    return (
                      <div key={mm.id} className="tb-node-card">
                        <div className="tb-node-card-top">
                          <span className="tb-node-card-title">{mm.title}</span>
                          <span className="tb-chip">
                            {t('outline.branchesCount', { count })}
                          </span>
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
                  {t('outline.groupPrototypes', { count: prototypes.length })}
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
                          {t('outline.editHtml')}
                        </button>
                      </div>
                      <div className="tb-node-card-sub">
                        {t('outline.sandboxChars', {
                          count: p.content?.length ?? 0,
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {bookmarks.length > 0 && (
              <section>
                <div className="tb-group-title">
                  {t('outline.groupBookmarks', { count: bookmarks.length })}
                </div>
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
                <div className="tb-group-title">
                  {t('outline.groupEdges', { count: connectors.length })}
                </div>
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
                <div className="tb-node-card-title">{t('outline.emptyTitle')}</div>
                <div className="tb-node-card-sub">{t('outline.emptyDesc')}</div>
              </div>
            )}
          </>
        )}

        {tab === 'markdown' && (
          <div>
            <div className="tb-copy-bar">
              <button className="tb-btn-secondary" onClick={handleCopy}>
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? t('common.copied') : t('outline.copyMarkdown')}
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
                {copied ? t('common.copied') : t('outline.copyJson')}
              </button>
            </div>
            <pre className="tb-code-box">{jsonText}</pre>
          </div>
        )}
      </div>
    </aside>
  );
}
