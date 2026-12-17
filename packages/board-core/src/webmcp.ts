import { ConnectorMode, LayoutType, MindmapStyle } from '@blocksuite/affine-model';
import { getLocale, type ParadigmId, type ParadigmMode } from '@thinkboard/i18n';

import type { ThinkBoardEditorHandle, ThinkBoardTheme } from './editor.js';
import { graphToMarkdownOutline } from './graph.js';
import {
  BOARD_TINTS,
  type BoardTintName,
  type MindmapInput,
  type PlacementSpec,
} from './ops.js';
import { isParadigmBoardId, PARADIGM_CATALOG } from './templates/index.js';
import type { ThinkBoardWorkspace } from './workspace.js';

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

export interface WebMcpToolDefinition extends WebMcpToolDescriptor {
  execute: (
    args: Record<string, unknown>,
    signal?: AbortSignal
  ) => Promise<unknown> | unknown;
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

const VALID_TINTS = Object.keys(BOARD_TINTS) as BoardTintName[];
const VALID_PARADIGMS = PARADIGM_CATALOG.map(p => p.id);

function resolveTint(tint: unknown) {
  if (typeof tint === 'string' && tint in BOARD_TINTS) {
    return BOARD_TINTS[tint as BoardTintName];
  }
  return undefined;
}

function parseConnectorStyle(style: unknown): ConnectorMode {
  if (style === 'orthogonal') return ConnectorMode.Orthogonal;
  if (style === 'straight') return ConnectorMode.Straight;
  return ConnectorMode.Curve;
}

function parseMindmapLayout(layout: unknown): LayoutType {
  if (layout === 'left') return LayoutType.LEFT;
  if (layout === 'balance') return LayoutType.BALANCE;
  return LayoutType.RIGHT;
}

const PLACEMENT_SCHEMA = {
  description:
    'Positioning strategy: "auto" (non-overlapping), [x,y,w,h], or { near: nodeId, side?: "right"|"below"|"left"|"above", gap?: number }.',
  oneOf: [
    { type: 'string', enum: ['auto'] },
    {
      type: 'array',
      items: { type: 'number' },
      minItems: 4,
      maxItems: 4,
    },
    {
      type: 'object',
      properties: {
        near: { type: 'string' },
        side: { type: 'string', enum: ['right', 'below', 'left', 'above'] },
        gap: { type: 'number' },
      },
      required: ['near'],
    },
  ],
};

function requireEditor(bindings: WebMcpHostBindings): ThinkBoardEditorHandle {
  const editor = bindings.getEditor();
  if (!editor) throw new Error('ThinkBoard editor is not mounted yet.');
  return editor;
}

function requireWorkspace(bindings: WebMcpHostBindings): ThinkBoardWorkspace {
  const ws = bindings.getWorkspace();
  if (!ws) throw new Error('ThinkBoard workspace is not initialized yet.');
  return ws;
}

function ensureEdgelessMode(editor: ThinkBoardEditorHandle) {
  if (editor.getMode() !== 'edgeless') {
    editor.setMode('edgeless');
  }
}

function resolveRefId(val: unknown, refs: Map<string, string>): string {
  if (typeof val !== 'string') return '';
  if (val.startsWith('$')) {
    const mapped = refs.get(val.slice(1));
    if (mapped) return mapped;
  }
  return val;
}

function resolvePlacementRefs(
  placement: unknown,
  refs: Map<string, string>
): PlacementSpec | undefined {
  if (!placement) return undefined;
  if (placement === 'auto') return 'auto';
  if (Array.isArray(placement) && placement.length === 4) {
    return placement.map(Number) as [number, number, number, number];
  }
  if (typeof placement === 'object' && 'near' in placement) {
    const obj = placement as {
      near: string;
      side?: 'right' | 'below' | 'left' | 'above';
      gap?: number;
    };
    return {
      near: resolveRefId(obj.near, refs),
      side: obj.side,
      gap: obj.gap,
    };
  }
  return undefined;
}

export function createThinkBoardWebMcpTools(
  bindings: WebMcpHostBindings
): WebMcpToolDefinition[] {
  const execAddThought = (
    args: Record<string, unknown>,
    refs = new Map<string, string>()
  ) => {
    const editor = requireEditor(bindings);
    ensureEdgelessMode(editor);
    const title = typeof args.title === 'string' ? args.title : undefined;
    const body = typeof args.body === 'string' ? args.body : undefined;
    const bullets = Array.isArray(args.bullets)
      ? args.bullets.map(String)
      : undefined;
    const width = typeof args.width === 'number' ? args.width : 380;
    const estHeight = Math.max(
      220,
      92 +
        (title ? 40 : 0) +
        (body ? Math.ceil(body.length / 24) * 24 + 14 : 0) +
        (bullets ? bullets.reduce((acc, b) => acc + Math.max(30, Math.ceil(b.length / 22) * 24), 0) : 0)
    );
    const height = typeof args.height === 'number' ? args.height : estHeight;
    const placement = resolvePlacementRefs(args.placement, refs);
    const xywh = editor.ops.resolvePlacement(width, height, placement);
    const id = editor.ops.addThought({
      title,
      body,
      bullets,
      background: resolveTint(args.tint) ?? BOARD_TINTS.cardWhite,
      xywh,
    });
    bindings.notifyGraphChanged();
    return { id, kind: 'note', xywh };
  };

  const execUpdateThought = (
    args: Record<string, unknown>,
    refs = new Map<string, string>()
  ) => {
    const editor = requireEditor(bindings);
    const nodeId = resolveRefId(args.nodeId, refs);
    if (!nodeId) throw new Error('nodeId is required');
    const updated = editor.ops.updateThought(nodeId, {
      title: typeof args.title === 'string' ? args.title : undefined,
      body: typeof args.body === 'string' ? args.body : undefined,
      bullets: Array.isArray(args.bullets)
        ? args.bullets.map(String)
        : undefined,
      appendBullets: Array.isArray(args.appendBullets)
        ? args.appendBullets.map(String)
        : undefined,
    });
    if (!updated) throw new Error(`Note block not found: ${nodeId}`);
    bindings.notifyGraphChanged();
    return { id: nodeId, updated: true };
  };

  const execAddFrame = (
    args: Record<string, unknown>,
    refs = new Map<string, string>()
  ) => {
    const editor = requireEditor(bindings);
    ensureEdgelessMode(editor);
    const title = typeof args.title === 'string' && args.title.trim()
      ? args.title.trim()
      : 'Frame';
    const childIds = Array.isArray(args.childIds)
      ? args.childIds.map(id => resolveRefId(id, refs)).filter(Boolean)
      : [];

    let xywh: [number, number, number, number];
    if (Array.isArray(args.xywh) && args.xywh.length === 4) {
      xywh = args.xywh.map(Number) as [number, number, number, number];
    } else if (childIds.length > 0) {
      const boxes = childIds
        .map(id => editor.ops.getElementBounds(id))
        .filter((b): b is [number, number, number, number] => b !== null);
      if (boxes.length > 0) {
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        for (const [x, y, w, h] of boxes) {
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x + w);
          maxY = Math.max(maxY, y + h);
        }
        const padX = 28;
        const padTop = 52;
        const padBottom = 40;
        xywh = [
          Math.round(minX - padX),
          Math.round(minY - padTop),
          Math.round(maxX - minX + padX * 2),
          Math.round(maxY - minY + padTop + padBottom),
        ];
      } else {
        xywh = editor.ops.resolvePlacement(
          440,
          360,
          resolvePlacementRefs(args.placement, refs)
        );
      }
    } else {
      xywh = editor.ops.resolvePlacement(
        typeof args.width === 'number' ? args.width : 440,
        typeof args.height === 'number' ? args.height : 360,
        resolvePlacementRefs(args.placement, refs)
      );
    }

    const id = editor.ops.addFrame({
      title,
      xywh,
      background: resolveTint(args.tint) ?? BOARD_TINTS.slate,
      childIds,
    });
    bindings.notifyGraphChanged();
    return { id, kind: 'frame', xywh, childIds };
  };

  const execAddMindmap = (
    args: Record<string, unknown>,
    refs = new Map<string, string>()
  ) => {
    const editor = requireEditor(bindings);
    ensureEdgelessMode(editor);
    const tree = args.tree as MindmapInput | undefined;
    if (!tree || typeof tree.text !== 'string') {
      throw new Error('tree with string "text" is required');
    }
    const xywh = editor.ops.resolvePlacement(
      520,
      300,
      resolvePlacementRefs(args.placement, refs)
    );
    const id = editor.ops.addMindmap({
      tree,
      xywh,
      layoutType: parseMindmapLayout(args.layoutType),
      style: MindmapStyle.ONE,
    });
    const rootNodeId = editor.ops.getMindmapRootId(id);
    bindings.notifyGraphChanged();
    return { id, rootNodeId, kind: 'mindmap' };
  };

  const execAddPrototype = (
    args: Record<string, unknown>,
    refs = new Map<string, string>()
  ) => {
    const editor = requireEditor(bindings);
    ensureEdgelessMode(editor);
    const width = typeof args.width === 'number' ? args.width : 520;
    const height = typeof args.height === 'number' ? args.height : 460;
    const xywh = editor.ops.resolvePlacement(
      width,
      height,
      resolvePlacementRefs(args.placement, refs)
    );
    const { frameId, embedId } = editor.ops.addPrototypeFrame({
      title: typeof args.title === 'string' ? args.title : undefined,
      html: typeof args.html === 'string' ? args.html : undefined,
      xywh,
    });
    bindings.notifyGraphChanged();
    return { id: frameId, frameId, embedId, kind: 'prototype', xywh };
  };

  const execUpdatePrototype = (
    args: Record<string, unknown>,
    refs = new Map<string, string>()
  ) => {
    const editor = requireEditor(bindings);
    const embedId = resolveRefId(args.embedId ?? args.nodeId, refs);
    const html = args.html;
    if (!embedId || typeof html !== 'string') {
      throw new Error('embedId (or nodeId) and string html are required');
    }
    editor.ops.updatePrototypeHtml(embedId, html);
    bindings.notifyGraphChanged();
    return { embedId, updated: true, chars: html.length };
  };

  const execAddBookmark = (
    args: Record<string, unknown>,
    refs = new Map<string, string>()
  ) => {
    const editor = requireEditor(bindings);
    ensureEdgelessMode(editor);
    const url = args.url;
    if (typeof url !== 'string' || !url.trim()) {
      throw new Error('url is required');
    }
    const xywh = editor.ops.resolvePlacement(
      420,
      114,
      resolvePlacementRefs(args.placement, refs)
    );
    const id = editor.ops.addBookmark({
      url: url.trim(),
      title: typeof args.title === 'string' ? args.title : undefined,
      description:
        typeof args.description === 'string' ? args.description : undefined,
      xywh,
    });
    bindings.notifyGraphChanged();
    return { id, kind: 'bookmark', url: url.trim(), xywh };
  };

  const execLinkNodes = (
    args: Record<string, unknown>,
    refs = new Map<string, string>()
  ) => {
    const editor = requireEditor(bindings);
    ensureEdgelessMode(editor);
    const fromId = resolveRefId(args.fromId, refs);
    const toId = resolveRefId(args.toId, refs);
    if (!fromId || !toId) {
      throw new Error('fromId and toId are required');
    }
    const id = editor.ops.linkNodes(
      fromId,
      toId,
      typeof args.label === 'string' ? args.label : undefined,
      parseConnectorStyle(args.style)
    );
    bindings.notifyGraphChanged();
    return { id, kind: 'connector', fromId, toId };
  };

  const execDeleteElements = (
    args: Record<string, unknown>,
    refs = new Map<string, string>()
  ) => {
    const editor = requireEditor(bindings);
    const rawIds = Array.isArray(args.ids) ? args.ids : [];
    const ids = rawIds.map(id => resolveRefId(id, refs)).filter(Boolean);
    const deleted = editor.ops.deleteElements(ids);
    bindings.notifyGraphChanged();
    return { deleted, count: deleted.length };
  };

  return [
    {
      name: 'list_boards',
      description:
        'List all boards in ThinkBoard (including user boards and the 10 built-in thinking paradigm reference boards).',
      inputSchema: { type: 'object', properties: {} },
      annotations: { readOnlyHint: true },
      execute: () => {
        const ws = requireWorkspace(bindings);
        const activeId = bindings.getActiveBoardId();
        return ws.listBoards().map(b => ({
          id: b.id,
          title: b.title,
          isParadigm: isParadigmBoardId(b.id),
          active: b.id === activeId,
        }));
      },
    },
    {
      name: 'create_board',
      description:
        'Create a new independent board (blank or seeded from one of the 10 thinking paradigms) and switch to it.',
      inputSchema: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Optional custom board title.' },
          paradigmId: {
            type: 'string',
            enum: VALID_PARADIGMS,
            description: 'Optional thinking paradigm template ID.',
          },
          mode: {
            type: 'string',
            enum: ['example', 'blank'],
            description: 'Use "example" for a worked case or "blank" for empty guided frames.',
          },
        },
      },
      annotations: { readOnlyHint: false },
      execute: async args => {
        const paradigmId =
          typeof args.paradigmId === 'string' &&
          VALID_PARADIGMS.includes(args.paradigmId as ParadigmId)
            ? (args.paradigmId as ParadigmId)
            : undefined;
        const mode: ParadigmMode = args.mode === 'blank' ? 'blank' : 'example';
        return bindings.createBoard({
          title: typeof args.title === 'string' ? args.title : undefined,
          paradigmId,
          mode,
        });
      },
    },
    {
      name: 'switch_board',
      description: 'Switch the active ThinkBoard canvas to another board by ID.',
      inputSchema: {
        type: 'object',
        properties: {
          boardId: { type: 'string', description: 'Target board ID from list_boards.' },
        },
        required: ['boardId'],
      },
      annotations: { readOnlyHint: false },
      execute: async args => {
        const boardId = String(args.boardId ?? '');
        if (!boardId) throw new Error('boardId is required');
        await bindings.switchBoard(boardId);
        return { activeBoardId: boardId };
      },
    },
    {
      name: 'rename_board',
      description: 'Rename the active board or a specified board by ID.',
      inputSchema: {
        type: 'object',
        properties: {
          boardId: { type: 'string', description: 'Optional board ID; defaults to active board.' },
          title: { type: 'string', description: 'New board title.' },
        },
        required: ['title'],
      },
      annotations: { readOnlyHint: false },
      execute: args => {
        const boardId =
          typeof args.boardId === 'string' && args.boardId
            ? args.boardId
            : bindings.getActiveBoardId();
        const title = String(args.title ?? '').trim();
        if (!title) throw new Error('title must be non-empty');
        bindings.renameBoard(boardId, title);
        return { boardId, title };
      },
    },
    {
      name: 'get_board_graph',
      description:
        'Read the live semantic graph (nodes, frames, mindmaps, prototypes, bookmarks, edges) of the active board.',
      inputSchema: {
        type: 'object',
        properties: {
          detail: {
            type: 'string',
            enum: ['summary', 'full'],
            description: '"summary" trims long content/HTML to save tokens; "full" returns complete content.',
          },
          kinds: {
            type: 'array',
            items: { type: 'string' },
            description: 'Optional node kind filter (e.g. ["note", "frame", "mindmap"]).',
          },
        },
      },
      annotations: { readOnlyHint: true },
      execute: args => {
        const editor = requireEditor(bindings);
        const graph = editor.getGraph();
        const full = args.detail === 'full';
        const kindSet = Array.isArray(args.kinds)
          ? new Set(args.kinds.map(String))
          : null;
        const nodes = graph.nodes
          .filter(n => !kindSet || kindSet.has(n.kind))
          .map(n =>
            full
              ? n
              : {
                  ...n,
                  content:
                    n.kind === 'prototype'
                      ? `[HTML prototype: ${(n.content ?? '').length} chars]`
                      : n.content && n.content.length > 260
                        ? `${n.content.slice(0, 260)}…`
                        : n.content,
                }
          );
        return {
          boardId: graph.boardId,
          title: graph.title,
          nodeCount: nodes.length,
          edgeCount: graph.edges.length,
          nodes,
          edges: graph.edges,
        };
      },
    },
    {
      name: 'get_board_outline',
      description: 'Export the active board as a clean, AI-readable Markdown semantic outline.',
      inputSchema: { type: 'object', properties: {} },
      annotations: { readOnlyHint: true },
      execute: () => {
        const editor = requireEditor(bindings);
        const graph = editor.getGraph();
        return {
          boardId: graph.boardId,
          title: graph.title,
          markdown: graphToMarkdownOutline(graph),
        };
      },
    },
    {
      name: 'get_selection_and_viewport',
      description:
        'Inspect which elements the user currently selected on the canvas plus the active viewport bounds and zoom level.',
      inputSchema: { type: 'object', properties: {} },
      annotations: { readOnlyHint: true },
      execute: () => {
        const editor = requireEditor(bindings);
        return editor.ops.getSelectionAndViewport();
      },
    },
    {
      name: 'search_nodes',
      description: 'Search nodes on the active board by keyword (matches title or body text).',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Case-insensitive search keyword.' },
          kind: { type: 'string', description: 'Optional node kind filter.' },
        },
        required: ['query'],
      },
      annotations: { readOnlyHint: true },
      execute: args => {
        const editor = requireEditor(bindings);
        const q = String(args.query ?? '').trim().toLowerCase();
        const kind = typeof args.kind === 'string' ? args.kind : null;
        const graph = editor.getGraph();
        const matches = graph.nodes.filter(n => {
          if (kind && n.kind !== kind) return false;
          const hay = `${n.title ?? ''}\n${n.content ?? ''}`.toLowerCase();
          return hay.includes(q);
        });
        return { query: q, count: matches.length, matches };
      },
    },
    {
      name: 'add_thought',
      description:
        'Add a rich note card with title, body paragraph, and bullet list. Supports automatic non-overlapping placement.',
      inputSchema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          body: { type: 'string' },
          bullets: { type: 'array', items: { type: 'string' } },
          tint: { type: 'string', enum: VALID_TINTS },
          width: { type: 'number' },
          height: { type: 'number' },
          placement: PLACEMENT_SCHEMA,
        },
      },
      annotations: { readOnlyHint: false },
      execute: args => execAddThought(args),
    },
    {
      name: 'update_thought',
      description: 'Update an existing note card by ID (replace fields or append new bullets).',
      inputSchema: {
        type: 'object',
        properties: {
          nodeId: { type: 'string', description: 'Note block ID.' },
          title: { type: 'string' },
          body: { type: 'string' },
          bullets: { type: 'array', items: { type: 'string' } },
          appendBullets: { type: 'array', items: { type: 'string' } },
        },
        required: ['nodeId'],
      },
      annotations: { readOnlyHint: false },
      execute: args => execUpdateThought(args),
    },
    {
      name: 'add_frame',
      description:
        'Add a themed section Frame. Pass childIds without xywh to auto-wrap existing nodes cleanly with padding.',
      inputSchema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          tint: { type: 'string', enum: VALID_TINTS },
          childIds: {
            type: 'array',
            items: { type: 'string' },
            description: 'Optional element IDs to group and auto-wrap inside the frame.',
          },
          xywh: {
            type: 'array',
            items: { type: 'number' },
            minItems: 4,
            maxItems: 4,
          },
          placement: PLACEMENT_SCHEMA,
        },
        required: ['title'],
      },
      annotations: { readOnlyHint: false },
      execute: args => execAddFrame(args),
    },
    {
      name: 'add_mindmap',
      description: 'Add a hierarchical mindmap tree onto the canvas.',
      inputSchema: {
        type: 'object',
        properties: {
          tree: {
            type: 'object',
            description: 'Recursive { text: string, children?: [...] } tree.',
            properties: {
              text: { type: 'string' },
              children: { type: 'array', items: { type: 'object' } },
            },
            required: ['text'],
          },
          layoutType: { type: 'string', enum: ['right', 'left', 'balance'] },
          placement: PLACEMENT_SCHEMA,
        },
        required: ['tree'],
      },
      annotations: { readOnlyHint: false },
      execute: args => execAddMindmap(args),
    },
    {
      name: 'add_prototype',
      description:
        'Add a sandboxed interactive HTML prototype frame (runs inside sandbox="allow-scripts" iframe).',
      inputSchema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          html: { type: 'string', description: 'Self-contained single-file HTML/CSS/JS.' },
          width: { type: 'number' },
          height: { type: 'number' },
          placement: PLACEMENT_SCHEMA,
        },
      },
      annotations: { readOnlyHint: false },
      execute: args => execAddPrototype(args),
    },
    {
      name: 'update_prototype',
      description: 'Live-update the HTML source of an existing sandboxed prototype node.',
      inputSchema: {
        type: 'object',
        properties: {
          embedId: { type: 'string', description: 'Prototype embed block ID.' },
          html: { type: 'string', description: 'Updated single-file HTML.' },
        },
        required: ['embedId', 'html'],
      },
      annotations: { readOnlyHint: false },
      execute: args => execUpdatePrototype(args),
    },
    {
      name: 'add_bookmark',
      description: 'Add a web source bookmark card onto the canvas.',
      inputSchema: {
        type: 'object',
        properties: {
          url: { type: 'string' },
          title: { type: 'string' },
          description: { type: 'string' },
          placement: PLACEMENT_SCHEMA,
        },
        required: ['url'],
      },
      annotations: { readOnlyHint: false },
      execute: args => execAddBookmark(args),
    },
    {
      name: 'link_nodes',
      description: 'Draw a semantic connector arrow between any two nodes or frames.',
      inputSchema: {
        type: 'object',
        properties: {
          fromId: { type: 'string' },
          toId: { type: 'string' },
          label: { type: 'string' },
          style: { type: 'string', enum: ['curve', 'orthogonal', 'straight'] },
        },
        required: ['fromId', 'toId'],
      },
      annotations: { readOnlyHint: false },
      execute: args => execLinkNodes(args),
    },
    {
      name: 'delete_elements',
      description: 'Delete one or more blocks or canvas elements by ID.',
      inputSchema: {
        type: 'object',
        properties: {
          ids: { type: 'array', items: { type: 'string' } },
        },
        required: ['ids'],
      },
      annotations: { readOnlyHint: false, destructiveHint: true },
      execute: args => execDeleteElements(args),
    },
    {
      name: 'batch_apply',
      description:
        'Execute multiple canvas operations in one call. Assign "tempId" on created items and reference them later via "$tempId" in placement.near, childIds, fromId, or toId.',
      inputSchema: {
        type: 'object',
        properties: {
          operations: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                op: {
                  type: 'string',
                  enum: [
                    'add_thought',
                    'update_thought',
                    'add_frame',
                    'add_mindmap',
                    'add_prototype',
                    'update_prototype',
                    'add_bookmark',
                    'link_nodes',
                    'delete_elements',
                  ],
                },
                tempId: { type: 'string' },
                args: { type: 'object' },
              },
              required: ['op', 'args'],
            },
          },
          fitViewport: {
            type: 'boolean',
            description: 'If true, smoothly fit the canvas to show everything after applying.',
          },
        },
        required: ['operations'],
      },
      annotations: { readOnlyHint: false },
      execute: args => {
        const opsList = Array.isArray(args.operations) ? args.operations : [];
        const refs = new Map<string, string>();
        const results: Array<{ op: string; tempId?: string; result: unknown }> = [];

        for (const item of opsList) {
          const step = item as {
            op: string;
            tempId?: string;
            args?: Record<string, unknown>;
          };
          const stepArgs = step.args ?? {};
          let res: any;
          switch (step.op) {
            case 'add_thought':
              res = execAddThought(stepArgs, refs);
              break;
            case 'update_thought':
              res = execUpdateThought(stepArgs, refs);
              break;
            case 'add_frame':
              res = execAddFrame(stepArgs, refs);
              break;
            case 'add_mindmap':
              res = execAddMindmap(stepArgs, refs);
              break;
            case 'add_prototype':
              res = execAddPrototype(stepArgs, refs);
              break;
            case 'update_prototype':
              res = execUpdatePrototype(stepArgs, refs);
              break;
            case 'add_bookmark':
              res = execAddBookmark(stepArgs, refs);
              break;
            case 'link_nodes':
              res = execLinkNodes(stepArgs, refs);
              break;
            case 'delete_elements':
              res = execDeleteElements(stepArgs, refs);
              break;
            default:
              throw new Error(`Unsupported batch op: ${step.op}`);
          }
          if (step.tempId && res?.id) {
            refs.set(step.tempId, String(res.id));
          }
          if (step.tempId && res?.rootNodeId) {
            refs.set(`${step.tempId}.root`, String(res.rootNodeId));
          }
          if (step.tempId && res?.embedId) {
            refs.set(`${step.tempId}.embed`, String(res.embedId));
          }
          results.push({ op: step.op, tempId: step.tempId, result: res });
        }

        if (args.fitViewport) {
          const editor = bindings.getEditor();
          window.setTimeout(() => editor?.fitToScreen(), 180);
        }
        return {
          applied: results.length,
          refs: Object.fromEntries(refs),
          results,
        };
      },
    },
    {
      name: 'focus_viewport',
      description: 'Focus the canvas camera on all elements ("fit_all") or specific element IDs.',
      inputSchema: {
        type: 'object',
        properties: {
          target: {
            description: '"fit_all", a single nodeId string, or an array of nodeIds.',
            oneOf: [
              { type: 'string' },
              { type: 'array', items: { type: 'string' } },
            ],
          },
        },
        required: ['target'],
      },
      annotations: { readOnlyHint: false },
      execute: args => {
        const editor = requireEditor(bindings);
        ensureEdgelessMode(editor);
        const target = args.target;
        if (target === 'fit_all') {
          editor.fitToScreen();
          return { focused: 'fit_all' };
        }
        const ids = Array.isArray(target)
          ? target.map(String)
          : typeof target === 'string'
            ? [target]
            : [];
        const ok = editor.ops.focusElements(ids);
        if (!ok) editor.fitToScreen();
        return { focused: ok ? ids : 'fit_all' };
      },
    },
  ];
}

/**
 * Mount ThinkBoard's WebMCP bridge:
 *  1. Registers all tools with native W3C `document.modelContext.registerTool` when available.
 *  2. Exposes `window.thinkboardWebMCP` (and `window.__THINKBOARD_WEBMCP__`) for zero-setup CDP agents.
 */
export function registerThinkBoardWebMcp(bindings: WebMcpHostBindings): {
  runtime: ThinkBoardWebMcpRuntime;
  dispose: () => void;
} {
  const tools = createThinkBoardWebMcpTools(bindings);
  const toolMap = new Map(tools.map(t => [t.name, t]));
  const abortController = new AbortController();

  const nativeCtx =
    typeof document !== 'undefined'
      ? ((document as any).modelContext ?? (navigator as any)?.modelContext)
      : null;
  const hasNative = Boolean(
    nativeCtx && typeof nativeCtx.registerTool === 'function'
  );

  if (hasNative) {
    for (const tool of tools) {
      try {
        void Promise.resolve(
          nativeCtx.registerTool(
            {
              name: tool.name,
              description: tool.description,
              inputSchema: tool.inputSchema,
              annotations: tool.annotations,
              execute: async (
                args: Record<string, unknown>,
                signal?: AbortSignal
              ) => {
                const res = await tool.execute(args ?? {}, signal);
                return {
                  content: [{ type: 'text', text: JSON.stringify(res, null, 2) }],
                };
              },
            },
            { signal: abortController.signal }
          )
        ).catch(() => {
          // Ignore browser-specific WebMCP registration rejection
        });
      } catch {
        // Ignore non-standard browser implementation differences
      }
    }
  }

  const runtime: ThinkBoardWebMcpRuntime = {
    version: '1.0.0',
    protocol: 'webmcp-cdp-v1',
    status: () => {
      const ws = bindings.getWorkspace();
      const activeId = bindings.getActiveBoardId();
      const activeMeta = ws?.listBoards().find(b => b.id === activeId);
      return {
        version: '1.0.0',
        protocol: 'webmcp-cdp-v1',
        nativeModelContext: hasNative,
        toolCount: tools.length,
        activeBoardId: activeId,
        activeBoardTitle: activeMeta?.title ?? '',
        locale: getLocale(),
        theme: bindings.getTheme(),
      };
    },
    listTools: () =>
      tools.map(({ name, description, inputSchema, annotations }) => ({
        name,
        description,
        inputSchema,
        ...(annotations ? { annotations } : {}),
      })),
    callTool: async (name: string, args: Record<string, unknown> = {}) => {
      const tool = toolMap.get(name);
      if (!tool) {
        const error = `Unknown WebMCP tool "${name}". Call listTools() to inspect available tools.`;
        return {
          ok: false,
          tool: name,
          error,
          content: [{ type: 'text', text: error }],
        };
      }
      try {
        const result = await tool.execute(args ?? {}, abortController.signal);
        return {
          ok: true,
          tool: name,
          result,
          content: [
            { type: 'text', text: JSON.stringify(result, null, 2) },
          ],
        };
      } catch (err) {
        const error = err instanceof Error ? err.message : String(err);
        return {
          ok: false,
          tool: name,
          error,
          content: [{ type: 'text', text: `Error: ${error}` }],
        };
      }
    },
  };

  if (typeof window !== 'undefined') {
    (window as any).thinkboardWebMCP = runtime;
    (window as any).__THINKBOARD_WEBMCP__ = runtime;
  }

  return {
    runtime,
    dispose: () => {
      abortController.abort();
      if (
        typeof window !== 'undefined' &&
        (window as any).thinkboardWebMCP === runtime
      ) {
        delete (window as any).thinkboardWebMCP;
        delete (window as any).__THINKBOARD_WEBMCP__;
      }
    },
  };
}
