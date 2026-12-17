import type { BlockStdScope } from '@blocksuite/std';
import { GfxControllerIdentifier } from '@blocksuite/std/gfx';
import { t } from '@thinkboard/i18n';

export type BoardNode = {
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
};

export type BoardEdge = {
  id: string;
  from: string;
  to: string;
  kind: 'connector' | 'mindmap' | 'contains';
  label?: string;
};

export type BoardGraph = {
  boardId: string;
  title: string;
  nodes: BoardNode[];
  edges: BoardEdge[];
};

function plain(val: unknown): string | undefined {
  if (!val) return undefined;
  if (typeof val === 'string') return val.trim() || undefined;
  const s = (val as { toString?: () => string }).toString?.();
  return s?.trim() || undefined;
}

function parseXYWH(xywh: unknown): [number, number, number, number] | undefined {
  if (typeof xywh !== 'string') return undefined;
  try {
    const arr = JSON.parse(xywh);
    if (Array.isArray(arr) && arr.length === 4) {
      return [Number(arr[0]), Number(arr[1]), Number(arr[2]), Number(arr[3])];
    }
  } catch {
    // ignore
  }
  return undefined;
}

export function buildBoardGraph(std: BlockStdScope, boardTitle?: string): BoardGraph {
  const store = std.store;
  const nodes: BoardNode[] = [];
  const edges: BoardEdge[] = [];

  let surface: any = null;
  try {
    surface = std.get(GfxControllerIdentifier).surface;
  } catch {
    surface = store.getBlocksByFlavour('affine:surface')[0]?.model ?? null;
  }

  for (const block of store.getBlocksByFlavour('affine:note')) {
    const m = block.model as any;
    const lines: string[] = [];
    for (const child of m.children ?? []) {
      const t = plain(child.props?.text ?? child.text);
      if (t) lines.push(t);
    }
    nodes.push({
      id: m.id,
      kind: 'note',
      title: lines[0]?.slice(0, 48) || t('board.defaultNoteTitle'),
      content: lines.join('\n'),
      bbox: parseXYWH(m.props?.xywh),
    });
  }

  for (const block of store.getBlocksByFlavour('affine:frame')) {
    const m = block.model as any;
    const title = plain(m.props?.title) || 'Frame';
    nodes.push({
      id: m.id,
      kind: 'frame',
      title,
      bbox: parseXYWH(m.props?.xywh),
    });
    for (const childId of Object.keys(m.props?.childElementIds ?? {})) {
      if (m.props.childElementIds[childId]) {
        edges.push({
          id: `${m.id}>${childId}`,
          from: m.id,
          to: childId,
          kind: 'contains',
        });
      }
    }
  }

  for (const block of store.getBlocksByFlavour('affine:embed-html')) {
    const m = block.model as any;
    const htmlStr = String(m.props?.html ?? '');
    nodes.push({
      id: m.id,
      kind: 'prototype',
      title: m.props?.caption || t('modal.protoFallbackTitle'),
      content: htmlStr,
      bbox: parseXYWH(m.props?.xywh),
    });
  }

  for (const block of store.getBlocksByFlavour('affine:bookmark')) {
    const m = block.model as any;
    nodes.push({
      id: m.id,
      kind: 'bookmark',
      title: m.props?.title || m.props?.url || t('board.defaultBookmarkTitle'),
      content: m.props?.url,
      bbox: parseXYWH(m.props?.xywh),
    });
  }

  for (const block of store.getBlocksByFlavour('affine:image')) {
    const m = block.model as any;
    nodes.push({
      id: m.id,
      kind: 'image',
      title: m.props?.caption || t('board.defaultImageTitle'),
      bbox: parseXYWH(m.props?.xywh),
    });
  }

  for (const block of store.getBlocksByFlavour('affine:edgeless-text')) {
    const m = block.model as any;
    const text = (m.children ?? [])
      .map((c: any) => plain(c.props?.text ?? c.text))
      .filter(Boolean)
      .join(' ');
    nodes.push({
      id: m.id,
      kind: 'edgeless-text',
      title: text?.slice(0, 48) || t('board.defaultFreeTextTitle'),
      content: text,
      bbox: parseXYWH(m.props?.xywh),
    });
  }

  if (surface?.elementModels) {
    const mindmapChildren = new Set<string>();
    for (const el of surface.elementModels as any[]) {
      if (el.type === 'mindmap') {
        const rootText = plain(el.tree?.element?.text) || t('board.defaultMindmapTitle');
        nodes.push({ id: el.id, kind: 'mindmap', title: rootText });
        const walk = (node: any, parentId?: string) => {
          if (!node?.element) return;
          mindmapChildren.add(node.element.id);
          const text = plain(node.element.text) || '';
          nodes.push({
            id: node.element.id,
            kind: 'mindmap-node',
            title: text,
            content: text,
            parent: parentId ?? el.id,
          });
          if (parentId) {
            edges.push({
              id: `${parentId}>${node.element.id}`,
              from: parentId,
              to: node.element.id,
              kind: 'mindmap',
            });
          }
          for (const c of node.children ?? []) walk(c, node.element.id);
        };
        walk(el.tree);
      }
    }

    for (const el of surface.elementModels as any[]) {
      if (el.type === 'connector') {
        if (el.source?.id && el.target?.id) {
          edges.push({
            id: el.id,
            from: el.source.id,
            to: el.target.id,
            kind: 'connector',
            label: plain(el.text),
          });
        }
      } else if (el.type !== 'mindmap' && !mindmapChildren.has(el.id)) {
        const kind =
          el.type === 'shape'
            ? 'shape'
            : el.type === 'text'
              ? 'text'
              : 'other';
        nodes.push({
          id: el.id,
          kind,
          title: plain(el.text) || el.type,
          content: plain(el.text),
          bbox: parseXYWH(el.xywh),
        });
      }
    }
  }

  const rootTitle = plain((store.root as any)?.props?.title) || boardTitle || 'ThinkBoard';
  return {
    boardId: store.id,
    title: rootTitle,
    nodes,
    edges,
  };
}

export function graphToMarkdownOutline(graph: BoardGraph): string {
  const lines: string[] = [`# ${graph.title}`, ''];
  const nodeById = new Map(graph.nodes.map(n => [n.id, n]));

  const notes = graph.nodes.filter(n => n.kind === 'note');
  if (notes.length) {
    lines.push(`## ${t('outline.sectionNotes')}`);
    for (const n of notes) {
      lines.push(`### ${n.title}`);
      if (n.content) lines.push(n.content);
      lines.push('');
    }
  }

  const mindmaps = graph.nodes.filter(n => n.kind === 'mindmap');
  if (mindmaps.length) {
    lines.push(`## ${t('outline.sectionMindmaps')}`);
    const childMap = new Map<string, BoardNode[]>();
    for (const n of graph.nodes) {
      if (n.kind === 'mindmap-node' && n.parent) {
        const list = childMap.get(n.parent) ?? [];
        list.push(n);
        childMap.set(n.parent, list);
      }
    }
    const renderTree = (parentId: string, depth: number) => {
      for (const child of childMap.get(parentId) ?? []) {
        lines.push(`${'  '.repeat(depth)}- ${child.title || t('outline.emptyNode')}`);
        renderTree(child.id, depth + 1);
      }
    };
    for (const mm of mindmaps) {
      renderTree(mm.id, 0);
      lines.push('');
    }
  }

  const frames = graph.nodes.filter(n => n.kind === 'frame');
  if (frames.length) {
    lines.push(`## ${t('outline.sectionFrames')}`);
    for (const f of frames) {
      const contained = graph.edges
        .filter(e => e.kind === 'contains' && e.from === f.id)
        .map(e => nodeById.get(e.to))
        .filter(Boolean);
      const suffix = contained.length
        ? t('outline.containsList', {
            items: contained.map(c => c!.title).join(', '),
          })
        : '';
      lines.push(`- **${f.title}**${suffix}`);
    }
    lines.push('');
  }

  const bookmarks = graph.nodes.filter(n => n.kind === 'bookmark');
  if (bookmarks.length) {
    lines.push(`## ${t('outline.sectionBookmarks')}`);
    for (const b of bookmarks) {
      lines.push(`- [${b.title}](${b.content || '#'})`);
    }
    lines.push('');
  }

  const connectors = graph.edges.filter(e => e.kind === 'connector');
  if (connectors.length) {
    lines.push(`## ${t('outline.sectionRelations')}`);
    for (const c of connectors) {
      const a = nodeById.get(c.from)?.title || c.from;
      const b = nodeById.get(c.to)?.title || c.to;
      lines.push(`- ${a} --[${c.label || 'relates'}]--> ${b}`);
    }
    lines.push('');
  }

  return lines.join('\n').trim() + '\n';
}
