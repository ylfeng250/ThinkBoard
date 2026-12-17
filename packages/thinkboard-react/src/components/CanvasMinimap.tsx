import type {
  MinimapItemKind,
  ThinkBoardEditorHandle,
  ThinkBoardTheme,
} from 'thinkboard-core';

import { useThinkBoardI18n as useI18n } from '../useThinkBoardI18n.js';
import { LocateFixed, Map as MapIcon, Minimize2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

const MINIMAP_W = 196;
const MINIMAP_H = 124;
const PADDING = 12;
const STORAGE_KEY = 'thinkboard-minimap-open';

interface TransformBox {
  minX: number;
  minY: number;
  scale: number;
  offsetX: number;
  offsetY: number;
}

const PALETTE: Record<
  ThinkBoardTheme,
  {
    items: Record<MinimapItemKind, string>;
    frameStroke: string;
    noteStroke: string;
    vpFill: string;
    vpStroke: string;
  }
> = {
  light: {
    items: {
      frame: 'rgba(100, 116, 139, 0.12)',
      note: 'rgba(255, 255, 255, 0.96)',
      prototype: 'rgba(79, 70, 229, 0.28)',
      bookmark: 'rgba(14, 165, 233, 0.28)',
      mindmap: 'rgba(139, 92, 246, 0.22)',
      shape: 'rgba(245, 158, 11, 0.55)',
      other: 'rgba(148, 163, 184, 0.45)',
    },
    frameStroke: 'rgba(100, 116, 139, 0.45)',
    noteStroke: 'rgba(15, 23, 42, 0.24)',
    vpFill: 'rgba(79, 70, 229, 0.12)',
    vpStroke: '#4f46e5',
  },
  dark: {
    items: {
      frame: 'rgba(148, 163, 184, 0.12)',
      note: 'rgba(51, 58, 74, 0.95)',
      prototype: 'rgba(129, 140, 248, 0.34)',
      bookmark: 'rgba(56, 189, 248, 0.3)',
      mindmap: 'rgba(167, 139, 250, 0.24)',
      shape: 'rgba(251, 191, 36, 0.55)',
      other: 'rgba(148, 163, 184, 0.42)',
    },
    frameStroke: 'rgba(148, 163, 184, 0.4)',
    noteStroke: 'rgba(255, 255, 255, 0.22)',
    vpFill: 'rgba(129, 140, 248, 0.16)',
    vpStroke: '#818cf8',
  },
};

interface CanvasMinimapProps {
  editor: ThinkBoardEditorHandle | null;
  theme: ThinkBoardTheme;
  boardKey: string;
}

export function CanvasMinimap({ editor, theme, boardKey }: CanvasMinimapProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === '0') return false;
    if (saved === '1') return true;
    return typeof window !== 'undefined' && window.innerWidth >= 1080;
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const transformRef = useRef<TransformBox | null>(null);
  const draggingRef = useRef(false);

  const toggleOpen = (next: boolean) => {
    setOpen(next);
    localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !editor) return;
    const snap = editor.getMinimapSnapshot();
    if (!snap) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(MINIMAP_W * dpr);
    const targetH = Math.round(MINIMAP_H * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, MINIMAP_W, MINIMAP_H);

    // Union world bounds of all items + current viewport
    let minX = snap.viewport.x;
    let minY = snap.viewport.y;
    let maxX = snap.viewport.x + snap.viewport.w;
    let maxY = snap.viewport.y + snap.viewport.h;

    for (const item of snap.items) {
      if (item.x < minX) minX = item.x;
      if (item.y < minY) minY = item.y;
      if (item.x + item.w > maxX) maxX = item.x + item.w;
      if (item.y + item.h > maxY) maxY = item.y + item.h;
    }

    const worldW = Math.max(maxX - minX, 400);
    const worldH = Math.max(maxY - minY, 260);
    const drawW = MINIMAP_W - PADDING * 2;
    const drawH = MINIMAP_H - PADDING * 2;
    const scale = Math.min(drawW / worldW, drawH / worldH);
    const offsetX = PADDING + (drawW - worldW * scale) / 2;
    const offsetY = PADDING + (drawH - worldH * scale) / 2;

    transformRef.current = { minX, minY, scale, offsetX, offsetY };

    const toX = (wx: number) => offsetX + (wx - minX) * scale;
    const toY = (wy: number) => offsetY + (wy - minY) * scale;
    const pal = PALETTE[theme];

    // Draw items (frames first as background containers, then nodes)
    for (const item of snap.items) {
      const rx = toX(item.x);
      const ry = toY(item.y);
      const rw = Math.max(item.w * scale, 2.5);
      const rh = Math.max(item.h * scale, 2);

      ctx.fillStyle = pal.items[item.kind];
      ctx.fillRect(rx, ry, rw, rh);

      if (item.kind === 'frame') {
        ctx.strokeStyle = pal.frameStroke;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 2]);
        ctx.strokeRect(rx, ry, rw, rh);
        ctx.setLineDash([]);
      } else if (item.kind === 'note' && rw >= 5 && rh >= 4) {
        ctx.strokeStyle = pal.noteStroke;
        ctx.lineWidth = 0.75;
        ctx.strokeRect(rx, ry, rw, rh);
      }
    }

    // Draw current viewport indicator
    const vx = toX(snap.viewport.x);
    const vy = toY(snap.viewport.y);
    const vw = Math.max(snap.viewport.w * scale, 10);
    const vh = Math.max(snap.viewport.h * scale, 8);

    ctx.fillStyle = pal.vpFill;
    ctx.fillRect(vx, vy, vw, vh);
    ctx.strokeStyle = pal.vpStroke;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(vx, vy, vw, vh);
  }, [editor, theme]);

  useEffect(() => {
    if (!open || !editor) return;
    draw();
    const unsub = editor.subscribeMinimap(draw);
    // Catch delayed initial fitToScreen / seed layout
    const t = window.setTimeout(draw, 350);
    return () => {
      window.clearTimeout(t);
      unsub();
    };
  }, [open, editor, draw, boardKey]);

  const navigateFromClientPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const tf = transformRef.current;
    if (!canvas || !tf || !editor) return;
    const rect = canvas.getBoundingClientRect();
    const cx = clientX - rect.left;
    const cy = clientY - rect.top;
    const worldX = tf.minX + (cx - tf.offsetX) / tf.scale;
    const worldY = tf.minY + (cy - tf.offsetY) / tf.scale;
    editor.panToWorld(worldX, worldY);
  };

  if (!open) {
    return (
      <button
        className="tb-minimap-toggle"
        onClick={() => toggleOpen(true)}
        title={t('minimap.expand')}
        aria-label={t('minimap.expand')}
      >
        <MapIcon size={16} />
      </button>
    );
  }

  return (
    <div className="tb-minimap" aria-label={t('minimap.aria')}>
      <div className="tb-minimap-bar">
        <span className="tb-minimap-label">{t('minimap.title')}</span>
        <div className="tb-minimap-actions">
          <button
            className="tb-minimap-btn"
            onClick={() => editor?.fitToScreen()}
            title={t('minimap.locateAll')}
            aria-label={t('minimap.locateAll')}
          >
            <LocateFixed size={12} />
          </button>
          <button
            className="tb-minimap-btn"
            onClick={() => toggleOpen(false)}
            title={t('minimap.collapse')}
            aria-label={t('minimap.collapse')}
          >
            <Minimize2 size={12} />
          </button>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        className="tb-minimap-canvas"
        style={{ width: MINIMAP_W, height: MINIMAP_H }}
        onPointerDown={e => {
          e.currentTarget.setPointerCapture(e.pointerId);
          draggingRef.current = true;
          navigateFromClientPoint(e.clientX, e.clientY);
        }}
        onPointerMove={e => {
          if (!draggingRef.current) return;
          navigateFromClientPoint(e.clientX, e.clientY);
        }}
        onPointerUp={e => {
          draggingRef.current = false;
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
      />
    </div>
  );
}
