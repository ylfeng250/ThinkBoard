import { ExportManager } from '@blocksuite/affine-block-surface';
import {
  type Color,
  ConnectorMode,
  LayoutType,
  MindmapStyle,
} from '@blocksuite/affine-model';
import { MarkdownAdapterFactoryIdentifier } from '@blocksuite/affine-shared/adapters';
import { Bound } from '@blocksuite/global/gfx';
import type { BlockStdScope } from '@blocksuite/std';
import { GfxControllerIdentifier } from '@blocksuite/std/gfx';
import { Text } from '@blocksuite/store';
import { getLocale, t } from '@thinkboard/i18n';

import { buildBoardGraph, graphToMarkdownOutline } from './graph.js';

export type AdaptiveColor = { light: string; dark: string };
export type BoardTintName = keyof typeof BOARD_TINTS;

export type PlacementSpec =
  | 'auto'
  | [number, number, number, number]
  | {
      near: string;
      side?: 'right' | 'below' | 'left' | 'above';
      gap?: number;
    };

/** Studio-tuned adaptive light/dark tints for paradigm frames and emphasis cards. */
export const BOARD_TINTS = {
  slate: { light: '#F8FAFC', dark: '#1B202A' },
  indigo: { light: '#EEF2FF', dark: '#1D203B' },
  blue: { light: '#EFF6FF', dark: '#17253B' },
  emerald: { light: '#ECFDF5', dark: '#142922' },
  amber: { light: '#FFFBEB', dark: '#2D2415' },
  rose: { light: '#FFF1F2', dark: '#2E1A22' },
  violet: { light: '#F5F3FF', dark: '#251D38' },
  charcoal: { light: '#F1F5F9', dark: '#1F2430' },
  cardWhite: { light: '#FFFFFF', dark: '#1A1E28' },
} as const satisfies Record<string, AdaptiveColor>;

export type MindmapInput = {
  text: string;
  children?: MindmapInput[];
};

function buildDefaultPrototypeHtml(): string {
  const lang = getLocale();
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Inter", sans-serif;
      background: linear-gradient(135deg, #f6f7fb 0%, #eef0ff 100%);
      color: #1c2024;
      padding: 20px;
      height: 100vh;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .badge {
      display: inline-flex; align-items: center; gap: 6px;
      font-size: 11px; font-weight: 600; color: #4f46e5;
      background: rgba(79,70,229,0.1); padding: 4px 10px;
      border-radius: 999px; width: fit-content;
    }
    h2 { font-size: 18px; font-weight: 700; letter-spacing: -0.02em; }
    p { font-size: 13px; color: #5b616e; line-height: 1.5; }
    .card {
      background: #fff; border-radius: 12px; padding: 14px;
      border: 1px solid rgba(15,23,42,0.08);
      box-shadow: 0 4px 14px rgba(15,23,42,0.05);
      display: flex; flex-direction: column; gap: 10px;
    }
    .row { display: flex; gap: 8px; }
    input {
      flex: 1; padding: 8px 10px; border-radius: 8px;
      border: 1px solid #d8dce3; font-size: 13px; outline: none;
    }
    input:focus { border-color: #4f46e5; }
    button {
      padding: 8px 14px; border-radius: 8px; border: none;
      background: #4f46e5; color: #fff; font-size: 13px; font-weight: 600;
      cursor: pointer; transition: transform 0.1s, opacity 0.15s;
    }
    button:hover { opacity: 0.92; }
    button:active { transform: scale(0.98); }
    ul { list-style: none; display: flex; flex-direction: column; gap: 6px; }
    li {
      font-size: 12.5px; padding: 7px 10px; border-radius: 8px;
      background: #f8f9fc; border: 1px solid #eceef4;
      display: flex; justify-content: space-between; align-items: center;
    }
    .tag { font-size: 10.5px; color: #4f46e5; background: #eef2ff; padding: 2px 7px; border-radius: 6px; }
  </style>
</head>
<body>
  <div class="badge">${t('board.protoHtmlBadge')}</div>
  <div>
    <h2>${t('board.protoHtmlHeading')}</h2>
    <p>${t('board.protoHtmlSub')}</p>
  </div>
  <div class="card">
    <div class="row">
      <input id="inp" placeholder="${t('board.protoHtmlPlaceholder')}" />
      <button id="add">${t('board.protoHtmlAddBtn')}</button>
    </div>
    <ul id="list">
      <li><span>${t('board.protoHtmlItem1')}</span><span class="tag">P5 AI</span></li>
      <li><span>${t('board.protoHtmlItem2')}</span><span class="tag">P6 MCP</span></li>
    </ul>
  </div>
  <script>
    const inp = document.getElementById('inp');
    const list = document.getElementById('list');
    const tagText = ${JSON.stringify(t('board.protoHtmlNewTag'))};
    const add = () => {
      const v = inp.value.trim();
      if (!v) return;
      const li = document.createElement('li');
      const s1 = document.createElement('span');
      s1.textContent = v;
      const s2 = document.createElement('span');
      s2.className = 'tag';
      s2.textContent = tagText;
      li.append(s1, s2);
      list.prepend(li);
      inp.value = '';
    };
    document.getElementById('add').onclick = add;
    inp.onkeydown = e => e.key === 'Enter' && add();
  </script>
</body>
</html>`;
}

export class BoardOps {
  constructor(private readonly std: BlockStdScope) {}

  private get store() {
    return this.std.store;
  }

  private get gfx() {
    return this.std.get(GfxControllerIdentifier);
  }

  private get surface() {
    const s = this.gfx.surface;
    if (!s) throw new Error('Surface not ready');
    return s;
  }

  /**
   * Compute a non-overlapping placement position near the viewport center or to the right of existing elements.
   */
  private findOpenSlot(width: number, height: number): [number, number] {
    const vp = this.gfx.viewport;
    let cx = Math.round(vp.centerX - width / 2);
    let cy = Math.round(vp.centerY - height / 2);
    if (!Number.isFinite(cx) || !Number.isFinite(cy)) {
      cx = 80;
      cy = 80;
    }

    const existing: [number, number, number, number][] = [];
    for (const flavour of [
      'affine:note',
      'affine:frame',
      'affine:bookmark',
      'affine:embed-html',
    ]) {
      for (const b of this.store.getBlocksByFlavour(flavour)) {
        try {
          const arr = JSON.parse((b.model as any).props?.xywh ?? '');
          if (Array.isArray(arr) && arr.length === 4) {
            existing.push(arr as [number, number, number, number]);
          }
        } catch {
          // ignore
        }
      }
    }

    const overlaps = (x: number, y: number) =>
      existing.some(
        ([ex, ey, ew, eh]) =>
          x < ex + ew + 32 &&
          x + width + 32 > ex &&
          y < ey + eh + 32 &&
          y + height + 32 > ey
      );

    if (!overlaps(cx, cy)) return [cx, cy];
    for (let step = 1; step <= 16; step++) {
      const candidates: [number, number][] = [
        [cx + step * (width + 64), cy],
        [cx, cy + step * (height + 64)],
        [cx - step * (width + 64), cy],
        [cx, cy - step * (height + 64)],
      ];
      for (const [tx, ty] of candidates) {
        if (!overlaps(tx, ty)) return [tx, ty];
      }
    }
    return [cx + 80, cy + 80];
  }

  addThought(input: {
    title?: string;
    headingLevel?: 'h1' | 'h2' | 'h3';
    bullets?: string[];
    body?: string;
    xywh?: [number, number, number, number];
    background?: Color;
  }) {
    const [x, y] = input.xywh ? [input.xywh[0], input.xywh[1]] : this.findOpenSlot(380, 210);
    const w = input.xywh?.[2] ?? 380;
    const h = input.xywh?.[3] ?? 210;
    const rootId = this.store.root!.id;
    let noteId = '';
    this.store.transact(() => {
      noteId = this.store.addBlock(
        'affine:note',
        {
          xywh: JSON.stringify([x, y, w, h]),
          ...(input.background ? { background: input.background } : {}),
        } as any,
        rootId
      );
      if (input.title) {
        this.store.addBlock(
          'affine:paragraph',
          { type: input.headingLevel ?? 'h2', text: new Text(input.title) },
          noteId
        );
      }
      if (input.body) {
        this.store.addBlock(
          'affine:paragraph',
          { text: new Text(input.body) },
          noteId
        );
      }
      for (const item of input.bullets ?? []) {
        this.store.addBlock(
          'affine:list',
          { type: 'bulleted', text: new Text(item) },
          noteId
        );
      }
      if (!input.title && !input.body && !(input.bullets?.length)) {
        this.store.addBlock(
          'affine:paragraph',
          { text: new Text(t('board.defaultThoughtPlaceholder')) },
          noteId
        );
      }
    });
    return noteId;
  }

  addFrame(input: {
    title: string;
    xywh: [number, number, number, number];
    background?: Color;
    childIds?: string[];
  }) {
    const [x, y, w, h] = input.xywh;
    const surfaceId = this.surface.id;
    let frameId = '';
    this.store.transact(() => {
      frameId = this.store.addBlock(
        'affine:frame',
        {
          xywh: JSON.stringify([x, y, w, h]),
          title: new Text(input.title),
          background: input.background ?? BOARD_TINTS.slate,
        } as any,
        surfaceId
      );
    });
    if (input.childIds?.length) {
      const frameModel = this.store.getBlock(frameId)?.model as any;
      if (frameModel) {
        const childElementIds: Record<string, boolean> = {};
        for (const id of input.childIds) childElementIds[id] = true;
        this.store.updateBlock(frameModel, { childElementIds });
      }
    }
    return frameId;
  }

  addMindmap(input: {
    tree: MindmapInput;
    xywh?: [number, number, number, number];
    layoutType?: LayoutType;
    style?: MindmapStyle;
  }) {
    const [x, y] = input.xywh
      ? [input.xywh[0], input.xywh[1]]
      : this.findOpenSlot(480, 260);
    return this.surface.addElement({
      type: 'mindmap',
      ...(input.layoutType !== undefined ? { layoutType: input.layoutType } : {}),
      ...(input.style !== undefined ? { style: input.style } : {}),
      children: {
        ...input.tree,
        xywh: JSON.stringify([x, y, 120, 44]),
      },
    } as any);
  }

  addPrototypeFrame(input?: {
    title?: string;
    html?: string;
    xywh?: [number, number, number, number];
  }) {
    const w = input?.xywh?.[2] ?? 520;
    const h = input?.xywh?.[3] ?? 440;
    const [x, y] = input?.xywh ? [input.xywh[0], input.xywh[1]] : this.findOpenSlot(w, h);
    const surfaceId = this.surface.id;
    let frameId = '';
    let embedId = '';
    this.store.transact(() => {
      frameId = this.store.addBlock(
        'affine:frame',
        {
          xywh: JSON.stringify([x, y, w, h]),
          title: new Text(input?.title || t('board.defaultPrototypeFrameTitle')),
        } as any,
        surfaceId
      );
      embedId = this.store.addBlock(
        'affine:embed-html',
        {
          xywh: JSON.stringify([x + 24, y + 36, w - 48, h - 60]),
          style: 'html',
          caption: input?.title || t('board.defaultPrototypeTitle'),
          design: input?.title || t('board.defaultPrototypeTitle'),
          html: input?.html ?? buildDefaultPrototypeHtml(),
        } as any,
        surfaceId
      );
    });
    const frameModel = this.store.getBlock(frameId)?.model as any;
    if (frameModel) {
      this.store.updateBlock(frameModel, {
        childElementIds: { [embedId]: true },
      });
    }
    return { frameId, embedId };
  }

  updatePrototypeHtml(embedId: string, html: string) {
    const block = this.store.getBlock(embedId);
    if (!block) return;
    this.store.updateBlock(block.model, { html } as any);
  }

  addBookmark(input: {
    url: string;
    title?: string;
    description?: string;
    xywh?: [number, number, number, number];
  }) {
    const [x, y] = input.xywh ? [input.xywh[0], input.xywh[1]] : this.findOpenSlot(420, 114);
    const w = input.xywh?.[2] ?? 420;
    const h = input.xywh?.[3] ?? 114;
    return this.store.addBlock(
      'affine:bookmark',
      {
        xywh: JSON.stringify([x, y, w, h]),
        url: input.url,
        title: input.title,
        description: input.description,
        style: 'horizontal',
      } as any,
      this.surface.id
    );
  }

  getElementBounds(id: string): [number, number, number, number] | null {
    const parse = (raw: unknown): [number, number, number, number] | null => {
      if (typeof raw !== 'string') return null;
      try {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length === 4) {
          return [Number(arr[0]), Number(arr[1]), Number(arr[2]), Number(arr[3])];
        }
      } catch {
        // ignore
      }
      return null;
    };

    const block = this.store.getBlock(id);
    if (block) {
      const parsed = parse((block.model as any).props?.xywh);
      if (parsed) return parsed;
    }

    const el = this.surface.getElementById(id) as any;
    if (el) {
      if (el.elementBound) {
        const b = el.elementBound;
        return [b.x, b.y, b.w, b.h];
      }
      const parsed = parse(el.xywh);
      if (parsed) return parsed;
    }
    return null;
  }

  resolvePlacement(
    width: number,
    height: number,
    placement?: PlacementSpec
  ): [number, number, number, number] {
    if (Array.isArray(placement) && placement.length === 4) {
      return [
        Number(placement[0]),
        Number(placement[1]),
        Number(placement[2]) || width,
        Number(placement[3]) || height,
      ];
    }
    if (placement && typeof placement === 'object' && 'near' in placement) {
      const ref = this.getElementBounds(placement.near);
      if (ref) {
        const [rx, ry, rw, rh] = ref;
        const gap = placement.gap ?? 72;
        const side = placement.side ?? 'right';
        if (side === 'right') return [Math.round(rx + rw + gap), Math.round(ry), width, height];
        if (side === 'left') return [Math.round(rx - width - gap), Math.round(ry), width, height];
        if (side === 'above') return [Math.round(rx), Math.round(ry - height - gap), width, height];
        return [Math.round(rx), Math.round(ry + rh + gap), width, height];
      }
    }
    const [x, y] = this.findOpenSlot(width, height);
    return [x, y, width, height];
  }

  updateThought(
    noteId: string,
    patch: {
      title?: string;
      body?: string;
      bullets?: string[];
      appendBullets?: string[];
    }
  ): boolean {
    const block = this.store.getBlock(noteId);
    if (!block || block.flavour !== 'affine:note') return false;

    this.store.transact(() => {
      const replaceFull =
        patch.title !== undefined ||
        patch.body !== undefined ||
        patch.bullets !== undefined;
      if (replaceFull) {
        for (const child of [...block.model.children]) {
          this.store.deleteBlock(child);
        }
        if (patch.title) {
          this.store.addBlock(
            'affine:paragraph',
            { type: 'h2', text: new Text(patch.title) },
            noteId
          );
        }
        if (patch.body) {
          this.store.addBlock(
            'affine:paragraph',
            { text: new Text(patch.body) },
            noteId
          );
        }
        for (const item of patch.bullets ?? []) {
          this.store.addBlock(
            'affine:list',
            { type: 'bulleted', text: new Text(item) },
            noteId
          );
        }
      }
      for (const item of patch.appendBullets ?? []) {
        this.store.addBlock(
          'affine:list',
          { type: 'bulleted', text: new Text(item) },
          noteId
        );
      }
    });
    return true;
  }

  deleteElements(ids: string[]): string[] {
    const deleted: string[] = [];
    this.store.transact(() => {
      for (const id of ids) {
        const block = this.store.getBlock(id);
        if (block) {
          this.store.deleteBlock(block.model);
          deleted.push(id);
          continue;
        }
        const el = this.surface.getElementById(id);
        if (el) {
          this.surface.deleteElement(id);
          deleted.push(id);
        }
      }
    });
    return deleted;
  }

  getSelectionAndViewport() {
    const vp = this.gfx.viewport;
    const vb = vp.viewportBounds;
    const selectedIds = [...(this.gfx.selection.selectedIds ?? [])];
    return {
      selectedIds,
      viewport: {
        x: Math.round(vb.x),
        y: Math.round(vb.y),
        w: Math.round(vb.w),
        h: Math.round(vb.h),
        zoom: Number(vp.zoom.toFixed(3)),
      },
    };
  }

  focusElements(ids: string[]): boolean {
    const bounds = ids
      .map(id => this.getElementBounds(id))
      .filter((b): b is [number, number, number, number] => b !== null);
    if (!bounds.length) return false;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const [x, y, w, h] of bounds) {
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x + w);
      maxY = Math.max(maxY, y + h);
    }
    const pad = 80;
    const bound = new Bound(
      minX - pad,
      minY - pad,
      Math.max(200, maxX - minX + pad * 2),
      Math.max(160, maxY - minY + pad * 2)
    );
    this.gfx.viewport.setViewportByBound(bound, [92, 64, 116, 64], false);
    return true;
  }

  getMindmapRootId(mindmapId: string): string | null {
    const el = this.surface.getElementById(mindmapId) as any;
    return el?.tree?.element?.id ?? null;
  }

  isEmptyBoard(): boolean {
    const hasContentBlocks =
      this.store.getBlocksByFlavour('affine:note').length > 0 ||
      this.store.getBlocksByFlavour('affine:frame').length > 0 ||
      this.store.getBlocksByFlavour('affine:bookmark').length > 0 ||
      this.store.getBlocksByFlavour('affine:embed-html').length > 0 ||
      this.store.getBlocksByFlavour('affine:image').length > 0 ||
      this.store.getBlocksByFlavour('affine:edgeless-text').length > 0;
    if (hasContentBlocks) return false;
    const elements = (this.surface as any)?.elementModels;
    return !Array.isArray(elements) || elements.length === 0;
  }

  linkNodes(fromId: string, toId: string, label?: string, mode?: ConnectorMode) {
    return this.surface.addElement({
      type: 'connector',
      source: { id: fromId },
      target: { id: toId },
      ...(mode !== undefined ? { mode } : {}),
      ...(label ? { text: label } : {}),
    } as any);
  }

  async exportMarkdown(): Promise<string> {
    try {
      const job = this.store.getTransformer();
      const factory = this.std.provider.get(MarkdownAdapterFactoryIdentifier);
      const adapter = factory.get(job);
      const res = await adapter.fromDoc(this.store);
      if (res?.file?.trim()) return res.file;
    } catch {
      // fall back to semantic outline
    }
    return graphToMarkdownOutline(buildBoardGraph(this.std));
  }

  async exportPng() {
    const manager = this.std.get(ExportManager);
    await manager.exportPng();
  }

  /**
   * Populate a clean, non-overlapping welcome board on first launch.
   */
  seedWelcomeBoard() {
    const noteId = this.addThought({
      title: t('board.welcomeNoteTitle'),
      body: t('board.welcomeNoteBody'),
      bullets: [
        t('board.welcomeBullet1'),
        t('board.welcomeBullet2'),
        t('board.welcomeBullet3'),
        t('board.welcomeBullet4'),
      ],
      xywh: [0, 0, 430, 310],
    });

    const mindmapId = this.addMindmap({
      xywh: [0, 520, 0, 0],
      tree: {
        text: t('board.welcomeMindmapRoot'),
        children: [
          {
            text: t('board.welcomeMindmapB1'),
            children: [
              { text: t('board.welcomeMindmapB1C1') },
              { text: t('board.welcomeMindmapB1C2') },
            ],
          },
          {
            text: t('board.welcomeMindmapB2'),
            children: [
              { text: t('board.welcomeMindmapB2C1') },
              { text: t('board.welcomeMindmapB2C2') },
            ],
          },
          {
            text: t('board.welcomeMindmapB3'),
            children: [{ text: t('board.welcomeMindmapB3C1') }],
          },
        ],
      },
    });

    const { frameId } = this.addPrototypeFrame({
      title: t('board.welcomeProtoFrameTitle'),
      xywh: [780, 0, 520, 460],
    });

    this.addBookmark({
      url: 'https://github.com/ylfeng250/ThinkBoard',
      title: t('board.welcomeBookmarkTitle'),
      description: t('board.welcomeBookmarkDesc'),
      xywh: [780, 504, 520, 114],
    });

    this.linkNodes(noteId, frameId, t('board.welcomeConnectorLabel'));
    return { noteId, mindmapId, frameId };
  }
}
