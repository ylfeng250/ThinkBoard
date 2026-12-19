import { FrameTool } from '@blocksuite/affine-block-frame';
import { DefaultTool } from '@blocksuite/affine-block-surface';
import {
  BrushTool,
  EraserTool,
  HighlighterTool,
} from '@blocksuite/affine-gfx-brush';
import { ConnectorTool } from '@blocksuite/affine-gfx-connector';
import { NoteTool } from '@blocksuite/affine-gfx-note';
import { PanTool } from '@blocksuite/affine-gfx-pointer';
import { ShapeTool } from '@blocksuite/affine-gfx-shape';
import { TextTool } from '@blocksuite/affine-gfx-text';
import { RefNodeSlotsProvider } from '@blocksuite/affine-inline-reference';
import {
  ColorScheme,
  ConnectorMode,
  type DocMode,
  PointStyle,
  type ShapeName,
} from '@blocksuite/affine-model';
import {
  DocModeProvider,
  EditorSettingExtension,
  EditPropsStore,
  FeatureFlagService,
  FontConfigExtension,
  ParseDocUrlExtension,
  ThemeExtensionIdentifier,
} from '@blocksuite/affine-shared/services';
import {
  notifyEditorLocaleChange,
  registerEditorTranslator,
} from '@blocksuite/affine-shared/utils';
import { BlockStdScope } from '@blocksuite/std';
import { GfxControllerIdentifier } from '@blocksuite/std/gfx';
import type { ExtensionType, Store, Workspace } from '@blocksuite/store';
import { Bound } from '@blocksuite/global/gfx';
import { effect, signal } from '@preact/signals-core';
import { subscribeLocale, t, translateEditorLabel } from '@thinkboard/i18n';
import { Subject, type Subscription } from 'rxjs';

// Bridge @thinkboard/i18n into vendored BlockSuite menus & tooltips
registerEditorTranslator(translateEditorLabel);
subscribeLocale(() => notifyEditorLocaleChange());

import { getThinkBoardViewManager } from './extensions.js';
import { type BoardGraph, buildBoardGraph } from './graph.js';
import { BoardOps } from './ops.js';

export type ThinkBoardTheme = 'light' | 'dark';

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

export type ShapeStyleName =
  | 'rect'
  | 'roundedRect'
  | 'ellipse'
  | 'diamond'
  | 'triangle';

export type ConnectorStyleName = 'curve' | 'orthogonal' | 'straight';
export type ConnectorVariant = 'arrow' | 'line';

export interface CanvasToolOptions {
  shapeName?: ShapeName;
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

export interface ThinkBoardEditorOptions {
  workspace: Workspace;
  store: Store;
  mode?: DocMode;
  theme?: ThinkBoardTheme;
  onModeChange?: (mode: DocMode) => void;
  onBoardLinkClick?: (boardId: string) => void;
  onGraphChange?: (graph: BoardGraph) => void;
  onToolChange?: (tool: string) => void;
  onToolStateChange?: (state: ActiveToolState) => void;
  onZoomChange?: (zoom: number) => void;
}

export interface ThinkBoardEditorHandle {
  std: BlockStdScope;
  ops: BoardOps;
  getMode: () => DocMode;
  setMode: (mode: DocMode) => void;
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

export function mountThinkBoardEditor(
  container: HTMLElement,
  options: ThinkBoardEditorOptions
): ThinkBoardEditorHandle {
  const { workspace, store } = options;
  const viewManager = getThinkBoardViewManager();

  // Configure feature flags: disable AFFiNE cloud AI onboarding & pdfmake
  const ff = store.get(FeatureFlagService);
  ff.setFlag('enable_ai_onboarding', false);
  ff.setFlag('enable_ai_chat_block', false);
  ff.setFlag('enable_pdfmake_export', false);
  ff.setFlag('enable_advanced_block_visibility', true);
  ff.setFlag('enable_edgeless_text', true);
  ff.setFlag('enable_color_picker', true);
  ff.setFlag('enable_mind_map_import', true);

  let currentMode: DocMode = options.mode ?? 'edgeless';
  const themeSignal = signal<ColorScheme>(
    options.theme === 'dark' ? ColorScheme.Dark : ColorScheme.Light
  );
  const editorSettingSignal = signal<Record<string, unknown>>({
    edgelessScrollZoom: false,
    docCanvasPreferView: 'affine:embed-linked-doc',
  });

  const primaryModes = new Map<string, DocMode>();
  const modeSubjects = new Map<string, Subject<DocMode>>();

  let std!: BlockStdScope;
  let ops!: BoardOps;
  let viewportEl: HTMLDivElement | null = null;
  let subs: Subscription[] = [];
  let cleanups: Array<() => void> = [];
  let graphTimer: number | undefined;
  let toolLocked = false;
  let explicitDefaultUntil = 0;
  let lastArmedTool: { tool: CanvasToolId; opts?: CanvasToolOptions } | null =
    null;
  let currentToolState: ActiveToolState = { tool: 'default', locked: false };
  const minimapListeners = new Set<() => void>();
  let minimapRaf = 0;

  const LOCKABLE_DRAW_TOOLS = new Set<CanvasToolId>([
    'shape',
    'connector',
    'frame',
  ]);

  const deriveToolState = (
    name: string,
    rawOptions: Record<string, unknown> | undefined
  ): ActiveToolState => {
    const tool = (name || 'default') as CanvasToolId;
    if (tool === 'shape') {
      const shapeName =
        typeof rawOptions?.shapeName === 'string'
          ? (rawOptions.shapeName as ShapeStyleName)
          : 'roundedRect';
      return { tool, shapeName, locked: toolLocked };
    }
    if (tool === 'connector') {
      const mode = rawOptions?.mode as ConnectorMode | undefined;
      const connectorStyle: ConnectorStyleName =
        mode === ConnectorMode.Orthogonal
          ? 'orthogonal'
          : mode === ConnectorMode.Straight
            ? 'straight'
            : 'curve';
      const isLine =
        rawOptions?.rearEndpointStyle === PointStyle.None &&
        (rawOptions?.frontEndpointStyle === undefined ||
          rawOptions?.frontEndpointStyle === PointStyle.None);
      return {
        tool,
        connectorStyle,
        connectorVariant: isLine ? 'line' : 'arrow',
        locked: toolLocked,
      };
    }
    return { tool, locked: toolLocked };
  };

  const emitToolState = (next: ActiveToolState) => {
    currentToolState = next;
    options.onToolChange?.(next.tool);
    options.onToolStateChange?.(next);
  };

  const notifyMinimap = () => {
    if (minimapListeners.size === 0 || minimapRaf) return;
    minimapRaf = window.requestAnimationFrame(() => {
      minimapRaf = 0;
      for (const fn of minimapListeners) {
        try {
          fn();
        } catch {
          // ignore
        }
      }
    });
  };

  const getCommonExtensions = (): ExtensionType[] => [
    FontConfigExtension([]),
    EditorSettingExtension({ setting$: editorSettingSignal }),
    ParseDocUrlExtension({
      parseDocUrl(url: string) {
        try {
          const parsed = new URL(url, window.location.origin);
          const id = parsed.searchParams.get('board');
          if (id && workspace.getDoc(id)) return { docId: id };
        } catch {
          // ignore
        }
        return undefined;
      },
    }),
    {
      setup: di => {
        di.override(ThemeExtensionIdentifier, () => ({
          getAppTheme: () => themeSignal,
          getEdgelessTheme: () => themeSignal,
        }));
        di.override(DocModeProvider, () => ({
          getEditorMode: () => currentMode,
          setEditorMode: (m: DocMode) => setMode(m),
          getPrimaryMode: (id: string) => primaryModes.get(id) ?? 'edgeless',
          setPrimaryMode: (m: DocMode, id: string) => {
            primaryModes.set(id, m);
            modeSubjects.get(id)?.next(m);
          },
          togglePrimaryMode: (id: string) => {
            const next: DocMode =
              (primaryModes.get(id) ?? 'edgeless') === 'edgeless'
                ? 'page'
                : 'edgeless';
            primaryModes.set(id, next);
            modeSubjects.get(id)?.next(next);
            return next;
          },
          onPrimaryModeChange: (handler: (m: DocMode) => void, id: string) => {
            if (!modeSubjects.has(id)) modeSubjects.set(id, new Subject());
            return modeSubjects.get(id)!.subscribe(handler);
          },
        }));
      },
    },
  ];

  const scheduleGraph = () => {
    if (!options.onGraphChange) return;
    window.clearTimeout(graphTimer);
    graphTimer = window.setTimeout(() => {
      try {
        options.onGraphChange?.(buildBoardGraph(std));
      } catch {
        // ignore during teardown
      }
    }, 120);
  };

  const cleanupMount = () => {
    window.clearTimeout(graphTimer);
    if (minimapRaf) {
      window.cancelAnimationFrame(minimapRaf);
      minimapRaf = 0;
    }
    for (const s of subs) s.unsubscribe();
    subs = [];
    for (const fn of cleanups) fn();
    cleanups = [];
    if (viewportEl) {
      viewportEl.remove();
      viewportEl = null;
    }
    try {
      std?.unmount();
    } catch {
      // ignore
    }
  };

  const renderMode = (mode: DocMode) => {
    cleanupMount();
    currentMode = mode;

    const extensions = [
      ...viewManager.get(mode),
      ...getCommonExtensions(),
    ];
    std = new BlockStdScope({ store, extensions });
    ops = new BoardOps(std);

    viewportEl = document.createElement('div');
    viewportEl.dataset.theme = themeSignal.value;
    viewportEl.className =
      mode === 'edgeless'
        ? 'tb-viewport affine-edgeless-viewport'
        : 'tb-viewport tb-page-viewport affine-page-viewport';

    const host = std.render();
    if (mode === 'page') {
      const inner = document.createElement('div');
      inner.className = 'tb-page-inner';
      inner.append(host);
      viewportEl.append(inner);
    } else {
      viewportEl.append(host);
    }
    container.innerHTML = '';
    container.append(viewportEl);

    // Subscribe to board link clicks
    try {
      const refSlots = std.get(RefNodeSlotsProvider);
      subs.push(
        refSlots.docLinkClicked.subscribe(({ pageId }) => {
          options.onBoardLinkClick?.(pageId);
        })
      );
    } catch {
      // optional
    }

    // Subscribe to store & surface changes
    subs.push(
      store.slots.blockUpdated.subscribe(() => {
        scheduleGraph();
        notifyMinimap();
      })
    );
    const bindSurface = () => {
      try {
        const gfx = std.get(GfxControllerIdentifier);
        if (gfx.surface) {
          subs.push(
            gfx.surface.elementAdded.subscribe(() => {
              scheduleGraph();
              notifyMinimap();
            })
          );
          subs.push(
            gfx.surface.elementUpdated.subscribe(() => {
              scheduleGraph();
              notifyMinimap();
            })
          );
          subs.push(
            gfx.surface.elementRemoved.subscribe(() => {
              scheduleGraph();
              notifyMinimap();
            })
          );
          // Toggle low-zoom LOD class on the viewport container (single DOM toggle)
          const syncLowZoom = () => {
            if (!viewportEl) return;
            const low = gfx.viewport.zoom < 0.2;
            viewportEl.classList.toggle('tb-low-zoom', low);
            options.onZoomChange?.(gfx.viewport.zoom);
          };
          syncLowZoom();
          subs.push(gfx.viewport.zoomUpdated.subscribe(syncLowZoom));
          subs.push(gfx.viewport.viewportUpdated.subscribe(notifyMinimap));
          const onExplicitKeyDown = (ev: KeyboardEvent) => {
            if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
            const target = ev.target as HTMLElement | null;
            if (
              target &&
              (target.tagName === 'INPUT' ||
                target.tagName === 'TEXTAREA' ||
                target.isContentEditable)
            ) {
              return;
            }
            const k = ev.key.toLowerCase();
            if (k === 'v' || ev.key === 'Escape') {
              explicitDefaultUntil = performance.now() + 180;
              lastArmedTool = null;
            } else if (k === 'q' && !gfx.selection.editing) {
              ev.preventDefault();
              setToolLocked(!toolLocked);
            }
          };
          window.addEventListener('keydown', onExplicitKeyDown, true);
          cleanups.push(() =>
            window.removeEventListener('keydown', onExplicitKeyDown, true)
          );

          let prevToolName = gfx.tool.currentToolName$.peek() || 'default';
          let rearmPending = false;

          cleanups.push(
            effect(() => {
              const name = gfx.tool.currentToolName$.value;
              const toolOpt = gfx.tool.currentToolOption$.value;
              if (!name) return;

              const rawOpts = toolOpt?.options as
                | Record<string, unknown>
                | undefined;
              const state = deriveToolState(name, rawOpts);

              // Auto-rearm drawing tools when Tool Lock is enabled and the tool
              // reverted to DefaultTool after completing a shape/connector/frame.
              if (
                toolLocked &&
                name === 'default' &&
                LOCKABLE_DRAW_TOOLS.has(prevToolName as CanvasToolId) &&
                lastArmedTool &&
                performance.now() > explicitDefaultUntil &&
                !rearmPending
              ) {
                const toRestore = lastArmedTool;
                rearmPending = true;
                queueMicrotask(() => {
                  rearmPending = false;
                  if (
                    !toolLocked ||
                    currentMode !== 'edgeless' ||
                    performance.now() <= explicitDefaultUntil
                  ) {
                    return;
                  }
                  if (gfx.tool.currentToolName$.peek() === 'default') {
                    setTool(toRestore.tool, toRestore.opts);
                  }
                });
                prevToolName = name;
                return;
              }

              if (LOCKABLE_DRAW_TOOLS.has(state.tool)) {
                lastArmedTool = {
                  tool: state.tool,
                  opts:
                    state.tool === 'shape'
                      ? { shapeName: state.shapeName }
                      : state.tool === 'connector'
                        ? {
                            connectorStyle: state.connectorStyle,
                            connectorVariant: state.connectorVariant,
                          }
                        : undefined,
                };
              } else if (state.tool !== 'pan') {
                lastArmedTool = null;
              }

              prevToolName = name;
              emitToolState(state);
            })
          );
          scheduleGraph();
          notifyMinimap();
          return;
        }
      } catch {
        // page mode has no gfx controller
      }
      scheduleGraph();
    };
    window.setTimeout(bindSurface, 80);
  };

  const setMode = (mode: DocMode) => {
    if (mode === currentMode && viewportEl) return;
    renderMode(mode);
    options.onModeChange?.(mode);
  };

  const setTheme = (theme: ThinkBoardTheme) => {
    const scheme = theme === 'dark' ? ColorScheme.Dark : ColorScheme.Light;
    themeSignal.value = scheme;
    if (viewportEl) {
      viewportEl.dataset.theme = scheme;
    }
  };

  const setToolLocked = (locked: boolean) => {
    toolLocked = locked;
    if (!locked) {
      lastArmedTool = null;
    } else if (LOCKABLE_DRAW_TOOLS.has(currentToolState.tool)) {
      lastArmedTool = {
        tool: currentToolState.tool,
        opts:
          currentToolState.tool === 'shape'
            ? { shapeName: currentToolState.shapeName }
            : currentToolState.tool === 'connector'
              ? {
                  connectorStyle: currentToolState.connectorStyle,
                  connectorVariant: currentToolState.connectorVariant,
                }
              : undefined,
      };
    }
    emitToolState({ ...currentToolState, locked: toolLocked });
  };

  const setTool = (tool: CanvasToolId, opts?: CanvasToolOptions) => {
    if (currentMode !== 'edgeless') return;
    try {
      const gfx = std.get(GfxControllerIdentifier);
      if (tool === 'default') {
        explicitDefaultUntil = performance.now() + 180;
        lastArmedTool = null;
      }
      switch (tool) {
        case 'default':
          gfx.tool.setTool(DefaultTool);
          break;
        case 'pan':
          gfx.tool.setTool(PanTool, { panning: false });
          break;
        case 'affine:note':
          gfx.tool.setTool(NoteTool, {
            childFlavour: 'affine:paragraph',
            childType: 'text',
            tip: t('dock.noteTip'),
          });
          break;
        case 'text':
          gfx.tool.setTool(TextTool);
          break;
        case 'shape':
          gfx.tool.setTool(ShapeTool, {
            shapeName: opts?.shapeName ?? 'roundedRect',
          });
          break;
        case 'connector': {
          const isLine = opts?.connectorVariant === 'line';
          const modeMap: Record<ConnectorStyleName, ConnectorMode> = {
            curve: ConnectorMode.Curve,
            orthogonal: ConnectorMode.Orthogonal,
            straight: ConnectorMode.Straight,
          };
          const mode = isLine
            ? ConnectorMode.Straight
            : modeMap[opts?.connectorStyle ?? 'curve'];
          if (!isLine && opts?.connectorStyle) {
            try {
              std.get(EditPropsStore).recordLastProps('connector', { mode });
            } catch {
              // optional
            }
          }
          gfx.tool.setTool(ConnectorTool, {
            mode,
            frontEndpointStyle: PointStyle.None,
            rearEndpointStyle: isLine ? PointStyle.None : PointStyle.Arrow,
          });
          break;
        }
        case 'brush':
          gfx.tool.setTool(BrushTool);
          break;
        case 'highlighter':
          gfx.tool.setTool(HighlighterTool);
          break;
        case 'eraser':
          gfx.tool.setTool(EraserTool);
          break;
        case 'frame':
          gfx.tool.setTool(FrameTool);
          break;
      }
    } catch (err) {
      console.error('Failed to switch tool', tool, err);
    }
  };

  const getZoom = () => {
    if (currentMode !== 'edgeless') return 1;
    try {
      return std.get(GfxControllerIdentifier).viewport.zoom;
    } catch {
      return 1;
    }
  };

  const setZoom = (zoom: number) => {
    if (currentMode !== 'edgeless') return;
    try {
      const clamped = Math.max(0.1, Math.min(4, zoom));
      std.get(GfxControllerIdentifier).viewport.setZoom(clamped);
    } catch {
      // ignore
    }
  };

  const zoomIn = () => setZoom(getZoom() * 1.2);
  const zoomOut = () => setZoom(getZoom() / 1.2);

  const fitToScreen = () => {
    if (currentMode !== 'edgeless') return;
    try {
      std.get(GfxControllerIdentifier).fitToScreen?.({
        smooth: false,
        padding: [92, 64, 116, 64],
      });
    } catch {
      // ignore
    }
  };

  const panToWorld = (x: number, y: number) => {
    if (currentMode !== 'edgeless') return;
    try {
      std.get(GfxControllerIdentifier).viewport.setCenter(x, y);
    } catch {
      // ignore
    }
  };

  const getMinimapSnapshot = (): MinimapSnapshot | null => {
    if (currentMode !== 'edgeless') return null;
    try {
      const gfx = std.get(GfxControllerIdentifier);
      const vb = gfx.viewport.viewportBounds;
      const items: MinimapItem[] = [];

      const pushBound = (xywh: unknown, kind: MinimapItemKind) => {
        if (typeof xywh !== 'string') return;
        const b = Bound.deserialize(xywh);
        if (!Number.isFinite(b.x) || !Number.isFinite(b.y) || b.w <= 0 || b.h <= 0) {
          return;
        }
        items.push({ x: b.x, y: b.y, w: b.w, h: b.h, kind });
      };

      for (const b of store.getBlocksByFlavour('affine:frame')) {
        pushBound((b.model as any).props?.xywh, 'frame');
      }
      for (const b of store.getBlocksByFlavour('affine:note')) {
        pushBound((b.model as any).props?.xywh, 'note');
      }
      for (const b of store.getBlocksByFlavour('affine:embed-html')) {
        pushBound((b.model as any).props?.xywh, 'prototype');
      }
      for (const b of store.getBlocksByFlavour('affine:bookmark')) {
        pushBound((b.model as any).props?.xywh, 'bookmark');
      }
      for (const b of store.getBlocksByFlavour('affine:image')) {
        pushBound((b.model as any).props?.xywh, 'other');
      }

      const els = gfx.surface?.elementModels ?? [];
      // Cap minimap canvas elements via stride sampling for O(1) draw cost even at 12k+ nodes
      const stride = els.length > 2000 ? Math.ceil(els.length / 2000) : 1;
      for (let i = 0; i < els.length; i += stride) {
        const el = els[i] as any;
        if (el.type === 'connector' || el.type === 'group') continue;
        const kind: MinimapItemKind =
          el.type === 'mindmap'
            ? 'mindmap'
            : el.type === 'shape'
              ? 'shape'
              : 'other';
        pushBound(el.xywh, kind);
      }

      return {
        viewport: { x: vb.x, y: vb.y, w: vb.w, h: vb.h },
        items,
      };
    } catch {
      return null;
    }
  };

  const subscribeMinimap = (listener: () => void) => {
    minimapListeners.add(listener);
    notifyMinimap();
    return () => {
      minimapListeners.delete(listener);
    };
  };

  renderMode(currentMode);

  return {
    get std() {
      return std;
    },
    get ops() {
      return ops;
    },
    getMode: () => currentMode,
    setMode,
    setTheme,
    setTool,
    setToolLocked,
    isToolLocked: () => toolLocked,
    getZoom,
    setZoom,
    zoomIn,
    zoomOut,
    undo: () => store.undo(),
    redo: () => store.redo(),
    canUndo: () => store.canUndo,
    canRedo: () => store.canRedo,
    fitToScreen,
    panToWorld,
    getMinimapSnapshot,
    subscribeMinimap,
    getGraph: () => buildBoardGraph(std),
    dispose: cleanupMount,
  };
}
