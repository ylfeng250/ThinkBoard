import { RefNodeSlotsProvider } from '@blocksuite/affine-inline-reference';
import { ColorScheme, type DocMode } from '@blocksuite/affine-model';
import {
  DocModeProvider,
  EditorSettingExtension,
  FeatureFlagService,
  FontConfigExtension,
  ParseDocUrlExtension,
  ThemeExtensionIdentifier,
} from '@blocksuite/affine-shared/services';
import { BlockStdScope } from '@blocksuite/std';
import { GfxControllerIdentifier } from '@blocksuite/std/gfx';
import type { ExtensionType, Store, Workspace } from '@blocksuite/store';
import { signal } from '@preact/signals-core';
import { Subject, type Subscription } from 'rxjs';

import { getThinkBoardViewManager } from './extensions.js';
import { type BoardGraph, buildBoardGraph } from './graph.js';
import { BoardOps } from './ops.js';

export type ThinkBoardTheme = 'light' | 'dark';

export interface ThinkBoardEditorOptions {
  workspace: Workspace;
  store: Store;
  mode?: DocMode;
  theme?: ThinkBoardTheme;
  onModeChange?: (mode: DocMode) => void;
  onBoardLinkClick?: (boardId: string) => void;
  onGraphChange?: (graph: BoardGraph) => void;
}

export interface ThinkBoardEditorHandle {
  std: BlockStdScope;
  ops: BoardOps;
  getMode: () => DocMode;
  setMode: (mode: DocMode) => void;
  setTheme: (theme: ThinkBoardTheme) => void;
  fitToScreen: () => void;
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
  let graphTimer: number | undefined;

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
    for (const s of subs) s.unsubscribe();
    subs = [];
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
    subs.push(store.slots.blockUpdated.subscribe(scheduleGraph));
    const bindSurface = () => {
      try {
        const gfx = std.get(GfxControllerIdentifier);
        if (gfx.surface) {
          subs.push(gfx.surface.elementAdded.subscribe(scheduleGraph));
          subs.push(gfx.surface.elementUpdated.subscribe(scheduleGraph));
          subs.push(gfx.surface.elementRemoved.subscribe(scheduleGraph));
          // Toggle low-zoom LOD class on the viewport container (single DOM toggle)
          const syncLowZoom = () => {
            if (!viewportEl) return;
            const low = gfx.viewport.zoom < 0.2;
            viewportEl.classList.toggle('tb-low-zoom', low);
          };
          syncLowZoom();
          subs.push(gfx.viewport.zoomUpdated.subscribe(syncLowZoom));
          scheduleGraph();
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
    fitToScreen,
    getGraph: () => buildBoardGraph(std),
    dispose: cleanupMount,
  };
}
