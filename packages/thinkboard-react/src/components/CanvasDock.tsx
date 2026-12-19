import type {
  ActiveToolState,
  CanvasToolId,
  CanvasToolOptions,
  ConnectorStyleName,
  TranslationKey,
} from 'thinkboard-core';

import { useThinkBoardI18n as useI18n } from '../useThinkBoardI18n.js';
import {
  ArrowRight,
  Circle,
  Diamond,
  Eraser,
  Frame,
  GitFork,
  Globe,
  Hand,
  Highlighter,
  LayoutTemplate,
  Lock,
  LockOpen,
  Maximize2,
  Minus,
  MoreVertical,
  MousePointer2,
  Pencil,
  Plus,
  Redo2,
  Square,
  StickyNote,
  Triangle,
  Type,
  Undo2,
} from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';

type RectStyle = 'roundedRect' | 'rect';

interface CanvasDockProps {
  activeTool: string;
  toolState?: ActiveToolState;
  zoom: number;
  onSelectTool: (tool: CanvasToolId, opts?: CanvasToolOptions) => void;
  onToggleToolLock?: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onFitToScreen: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onAddMindmap: () => void;
  onAddPrototype: () => void;
  onOpenBookmark: () => void;
}

const CONNECTOR_OPTIONS: Array<{
  id: ConnectorStyleName;
  labelKey: TranslationKey;
}> = [
  { id: 'curve', labelKey: 'dock.connectorCurve' },
  { id: 'orthogonal', labelKey: 'dock.connectorOrthogonal' },
  { id: 'straight', labelKey: 'dock.connectorStraight' },
];

function ConnectorStyleIcon({ style }: { style: ConnectorStyleName }) {
  if (style === 'curve') {
    return (
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M2.5 12.5C6.5 12.5 6.5 3.5 13 3.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M10.5 1.75L13.25 3.5L10.5 5.25"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (style === 'orthogonal') {
    return (
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M2.5 12.5H8V3.5H13"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M10.5 1.75L13.25 3.5L10.5 5.25"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3 13L13 3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M8.75 3H13V7.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RectStyleIcon({ rounded }: { rounded: boolean }) {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect
        x="2.25"
        y="3.25"
        width="11.5"
        height="9.5"
        rx={rounded ? '3' : '0.5'}
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function renderHintWithKbd(text: string) {
  const parts = text.split(/(\[\[[^\]]+\]\])/g);
  return parts.map((part, idx) => {
    if (part.startsWith('[[') && part.endsWith(']]')) {
      return (
        <kbd key={idx} className="tb-hint-kbd">
          {part.slice(2, -2)}
        </kbd>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export function CanvasDock({
  activeTool,
  toolState,
  zoom,
  onSelectTool,
  onToggleToolLock,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onFitToScreen,
  onUndo,
  onRedo,
  onAddMindmap,
  onAddPrototype,
  onOpenBookmark,
}: CanvasDockProps) {
  const { t } = useI18n();
  const [moreOpen, setMoreOpen] = useState(false);
  const [rectStyle, setRectStyle] = useState<RectStyle>('roundedRect');
  const [connectorStyle, setConnectorStyle] =
    useState<ConnectorStyleName>('curve');
  const [penMode, setPenMode] = useState<'brush' | 'highlighter'>('brush');

  const effectiveTool = toolState?.tool ?? (activeTool as CanvasToolId);
  const activeShape = toolState?.shapeName;
  const activeConnectorVariant = toolState?.connectorVariant ?? 'arrow';
  const toolLocked = Boolean(toolState?.locked);

  useEffect(() => {
    if (
      toolState?.tool === 'shape' &&
      (toolState.shapeName === 'roundedRect' || toolState.shapeName === 'rect')
    ) {
      setRectStyle(toolState.shapeName);
    }
  }, [toolState?.tool, toolState?.shapeName]);

  useEffect(() => {
    if (
      toolState?.tool === 'connector' &&
      toolState.connectorVariant !== 'line' &&
      toolState.connectorStyle
    ) {
      setConnectorStyle(toolState.connectorStyle);
    }
  }, [
    toolState?.tool,
    toolState?.connectorVariant,
    toolState?.connectorStyle,
  ]);

  useEffect(() => {
    if (toolState?.tool === 'brush' || toolState?.tool === 'highlighter') {
      setPenMode(toolState.tool);
    }
  }, [toolState?.tool]);

  useEffect(() => {
    if (!moreOpen) return;
    const close = () => setMoreOpen(false);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [moreOpen]);

  const isRectActive =
    effectiveTool === 'shape' &&
    (activeShape === 'roundedRect' || activeShape === 'rect' || !activeShape);
  const isDiamondActive =
    effectiveTool === 'shape' && activeShape === 'diamond';
  const isEllipseActive =
    effectiveTool === 'shape' && activeShape === 'ellipse';
  const isTriangleActive =
    effectiveTool === 'shape' && activeShape === 'triangle';
  const isArrowActive =
    effectiveTool === 'connector' && activeConnectorVariant !== 'line';
  const isLineActive =
    effectiveTool === 'connector' && activeConnectorVariant === 'line';
  const isPenActive =
    effectiveTool === 'brush' || effectiveTool === 'highlighter';
  const isMoreToolActive = effectiveTool === 'frame';

  const hintKey: TranslationKey = (() => {
    if (effectiveTool === 'shape') return 'dock.hintShape';
    if (isArrowActive) return 'dock.hintArrow';
    if (isLineActive) return 'dock.hintLine';
    if (isPenActive) return 'dock.hintPen';
    if (effectiveTool === 'text') return 'dock.hintText';
    if (effectiveTool === 'affine:note') return 'dock.hintNote';
    if (effectiveTool === 'eraser') return 'dock.hintEraser';
    if (effectiveTool === 'frame') return 'dock.hintFrame';
    return 'dock.hintPan';
  })();

  const selectDirect = (tool: CanvasToolId, opts?: CanvasToolOptions) => {
    setMoreOpen(false);
    onSelectTool(tool, opts);
  };

  return (
    <>
      {/* Bottom-left: History + Zoom capsule */}
      <div
        className="tb-zoom-dock"
        aria-label={t('dock.historyZoomAria')}
        onMouseDown={e => e.preventDefault()}
      >
        <button
          className="tb-dock-mini"
          onClick={onUndo}
          title={t('dock.undo')}
          aria-label={t('dock.undoAria')}
        >
          <Undo2 size={14} />
        </button>
        <button
          className="tb-dock-mini"
          onClick={onRedo}
          title={t('dock.redo')}
          aria-label={t('dock.redoAria')}
        >
          <Redo2 size={14} />
        </button>
        <span className="tb-dock-sep" />
        <button
          className="tb-dock-mini"
          onClick={onZoomOut}
          title={t('dock.zoomOut')}
          aria-label={t('dock.zoomOut')}
        >
          <Minus size={14} />
        </button>
        <button
          className="tb-zoom-readout"
          onClick={onResetZoom}
          title={t('dock.resetZoom')}
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          className="tb-dock-mini"
          onClick={onZoomIn}
          title={t('dock.zoomIn')}
          aria-label={t('dock.zoomIn')}
        >
          <Plus size={14} />
        </button>
        <button
          className="tb-dock-mini"
          onClick={onFitToScreen}
          title={t('dock.fitToScreen')}
          aria-label={t('dock.fitToScreen')}
        >
          <Maximize2 size={13} />
        </button>
      </div>

      {/* Bottom-center: Excalidraw-inspired Tool Dock + Contextual Sub-bar + Hint */}
      <div className="tb-dock-stack" onMouseDown={e => e.preventDefault()}>
        {/* Lightweight floating sub-bar when active tool has 1-click variants */}
        {isRectActive && (
          <div className="tb-dock-subbar" role="group" aria-label={t('dock.shapeMenuTitle')}>
            <button
              className={`tb-subbar-pill ${rectStyle === 'roundedRect' ? 'active' : ''}`}
              onClick={() => {
                setRectStyle('roundedRect');
                selectDirect('shape', { shapeName: 'roundedRect' });
              }}
              data-shape-variant="roundedRect"
            >
              <RectStyleIcon rounded />
              <span>{t('dock.shapeRoundedRect')}</span>
            </button>
            <button
              className={`tb-subbar-pill ${rectStyle === 'rect' ? 'active' : ''}`}
              onClick={() => {
                setRectStyle('rect');
                selectDirect('shape', { shapeName: 'rect' });
              }}
              data-shape-variant="rect"
            >
              <RectStyleIcon rounded={false} />
              <span>{t('dock.shapeRect')}</span>
            </button>
          </div>
        )}

        {isArrowActive && (
          <div
            className="tb-dock-subbar"
            role="group"
            aria-label={t('dock.connectorMenuTitle')}
          >
            {CONNECTOR_OPTIONS.map(opt => (
              <button
                key={opt.id}
                className={`tb-subbar-pill ${connectorStyle === opt.id ? 'active' : ''}`}
                onClick={() => {
                  setConnectorStyle(opt.id);
                  selectDirect('connector', {
                    connectorStyle: opt.id,
                    connectorVariant: 'arrow',
                  });
                }}
                data-connector-style={opt.id}
              >
                <ConnectorStyleIcon style={opt.id} />
                <span>{t(opt.labelKey as 'dock.connectorCurve')}</span>
              </button>
            ))}
          </div>
        )}

        {isPenActive && (
          <div className="tb-dock-subbar" role="group" aria-label={t('dock.penMenuTitle')}>
            <button
              className={`tb-subbar-pill ${effectiveTool === 'brush' ? 'active' : ''}`}
              onClick={() => {
                setPenMode('brush');
                selectDirect('brush');
              }}
            >
              <Pencil size={13} strokeWidth={1.85} />
              <span>{t('dock.penBrush')}</span>
            </button>
            <button
              className={`tb-subbar-pill ${effectiveTool === 'highlighter' ? 'active' : ''}`}
              onClick={() => {
                setPenMode('highlighter');
                selectDirect('highlighter');
              }}
            >
              <Highlighter size={13} strokeWidth={1.85} />
              <span>{t('dock.penHighlighter')}</span>
            </button>
          </div>
        )}

        {/* Primary Floating Toolbar */}
        <nav className="tb-canvas-dock" aria-label={t('dock.toolbarAria')}>
          {/* Tool Lock */}
          <button
            className={`tb-tool-btn tb-lock-btn ${toolLocked ? 'active' : ''}`}
            onClick={() => {
              setMoreOpen(false);
              onToggleToolLock?.();
            }}
            title={toolLocked ? t('dock.unlockTool') : t('dock.lockTool')}
            aria-label={t('dock.lockToolAria')}
            aria-pressed={toolLocked}
            data-tool-lock={toolLocked ? 'true' : 'false'}
          >
            {toolLocked ? (
              <Lock size={16} strokeWidth={1.8} />
            ) : (
              <LockOpen size={16} strokeWidth={1.75} />
            )}
          </button>

          <span className="tb-dock-sep" />

          {/* Hand & Select */}
          <button
            className={`tb-tool-btn ${effectiveTool === 'pan' ? 'active' : ''}`}
            onClick={() => selectDirect('pan')}
            title={t('dock.pan')}
            aria-label={t('dock.panAria')}
            data-tool-btn="pan"
          >
            <Hand size={17} strokeWidth={1.75} />
          </button>
          <button
            className={`tb-tool-btn ${effectiveTool === 'default' ? 'active' : ''}`}
            onClick={() => selectDirect('default')}
            title={t('dock.select')}
            aria-label={t('dock.selectAria')}
            data-tool-btn="default"
          >
            <MousePointer2
              size={17}
              strokeWidth={1.85}
              fill={effectiveTool === 'default' ? 'currentColor' : 'none'}
            />
            <span className="tb-kbd">V</span>
          </button>

          {/* Directly Exposed Common Shapes */}
          <button
            className={`tb-tool-btn ${isRectActive ? 'active' : ''}`}
            onClick={() => selectDirect('shape', { shapeName: rectStyle })}
            title={t('dock.shapeRectTitle')}
            aria-label={t('dock.shapeRect')}
            data-tool-btn="shape-rect"
          >
            <Square size={16} strokeWidth={1.75} />
            <span className="tb-kbd">R</span>
          </button>
          <button
            className={`tb-tool-btn ${isDiamondActive ? 'active' : ''}`}
            onClick={() => selectDirect('shape', { shapeName: 'diamond' })}
            title={t('dock.shapeDiamondTitle')}
            aria-label={t('dock.shapeDiamond')}
            data-tool-btn="shape-diamond"
          >
            <Diamond size={16} strokeWidth={1.75} />
            <span className="tb-kbd">D</span>
          </button>
          <button
            className={`tb-tool-btn ${isEllipseActive ? 'active' : ''}`}
            onClick={() => selectDirect('shape', { shapeName: 'ellipse' })}
            title={t('dock.shapeEllipseTitle')}
            aria-label={t('dock.shapeEllipse')}
            data-tool-btn="shape-ellipse"
          >
            <Circle size={16} strokeWidth={1.75} />
            <span className="tb-kbd">O</span>
          </button>
          <button
            className={`tb-tool-btn ${isTriangleActive ? 'active' : ''}`}
            onClick={() => selectDirect('shape', { shapeName: 'triangle' })}
            title={t('dock.shapeTriangleTitle')}
            aria-label={t('dock.shapeTriangle')}
            data-tool-btn="shape-triangle"
          >
            <Triangle size={16} strokeWidth={1.75} />
            <span className="tb-kbd">G</span>
          </button>

          {/* Arrow Connector & Plain Straight Line */}
          <button
            className={`tb-tool-btn ${isArrowActive ? 'active' : ''}`}
            onClick={() =>
              selectDirect('connector', {
                connectorStyle,
                connectorVariant: 'arrow',
              })
            }
            title={t('dock.connector')}
            aria-label={t('dock.connectorAria')}
            data-tool-btn="arrow"
          >
            <ArrowRight size={17} strokeWidth={1.75} />
            <span className="tb-kbd">A</span>
          </button>
          <button
            className={`tb-tool-btn ${isLineActive ? 'active' : ''}`}
            onClick={() =>
              selectDirect('connector', {
                connectorStyle: 'straight',
                connectorVariant: 'line',
              })
            }
            title={t('dock.line')}
            aria-label={t('dock.lineAria')}
            data-tool-btn="line"
          >
            <Minus size={17} strokeWidth={1.85} />
            <span className="tb-kbd">L</span>
          </button>

          {/* Freehand Pen, Text, Note, Eraser */}
          <button
            className={`tb-tool-btn ${isPenActive ? 'active' : ''}`}
            onClick={() => selectDirect(penMode)}
            title={t('dock.pen')}
            aria-label={t('dock.penAria')}
            data-tool-btn="pen"
          >
            {penMode === 'highlighter' ? (
              <Highlighter size={16} strokeWidth={1.75} />
            ) : (
              <Pencil size={16} strokeWidth={1.75} />
            )}
            <span className="tb-kbd">P</span>
          </button>
          <button
            className={`tb-tool-btn ${effectiveTool === 'text' ? 'active' : ''}`}
            onClick={() => selectDirect('text')}
            title={t('dock.text')}
            aria-label={t('dock.textAria')}
            data-tool-btn="text"
          >
            <Type size={16} strokeWidth={1.8} />
            <span className="tb-kbd">T</span>
          </button>
          <button
            className={`tb-tool-btn ${effectiveTool === 'affine:note' ? 'active' : ''}`}
            onClick={() => selectDirect('affine:note')}
            title={t('dock.note')}
            aria-label={t('dock.noteAria')}
            data-tool-btn="note"
          >
            <StickyNote size={16} strokeWidth={1.75} />
            <span className="tb-kbd">N</span>
          </button>
          <button
            className={`tb-tool-btn ${effectiveTool === 'eraser' ? 'active' : ''}`}
            onClick={() => selectDirect('eraser')}
            title={t('dock.eraser')}
            aria-label={t('dock.eraserAria')}
            data-tool-btn="eraser"
          >
            <Eraser size={16} strokeWidth={1.75} />
            <span className="tb-kbd">E</span>
          </button>

          <span className="tb-dock-sep" />

          {/* More Tools Menu (Frame, Mindmap, Prototype, Bookmark, Highlighter) */}
          <div className="tb-tool-group" onClick={e => e.stopPropagation()}>
            <button
              className={`tb-tool-btn ${moreOpen || isMoreToolActive ? 'active' : ''}`}
              onClick={() => setMoreOpen(v => !v)}
              title={t('dock.moreTools')}
              aria-label={t('dock.moreToolsAria')}
              aria-expanded={moreOpen}
              data-tool-btn="more"
            >
              <MoreVertical size={16} strokeWidth={1.85} />
            </button>

            {moreOpen && (
              <div className="tb-dock-popover tb-more-popover">
                <div className="tb-popover-title">
                  {t('dock.moreSectionInsert')}
                </div>
                <div className="tb-popover-list">
                  <button
                    className={`tb-popover-item ${effectiveTool === 'frame' ? 'selected' : ''}`}
                    onClick={() => selectDirect('frame')}
                    data-more-item="frame"
                  >
                    <Frame size={14} strokeWidth={1.85} />
                    <span className="tb-popover-label">{t('dock.frameAria')}</span>
                    <span className="tb-popover-kbd">F</span>
                  </button>
                  <button
                    className="tb-popover-item"
                    onClick={() => {
                      setMoreOpen(false);
                      onAddMindmap();
                    }}
                    data-more-item="mindmap"
                  >
                    <GitFork size={14} strokeWidth={1.85} />
                    <span className="tb-popover-label">{t('dock.mindmap')}</span>
                  </button>
                  <button
                    className="tb-popover-item"
                    onClick={() => {
                      setMoreOpen(false);
                      onAddPrototype();
                    }}
                    data-more-item="prototype"
                  >
                    <LayoutTemplate size={14} strokeWidth={1.85} />
                    <span className="tb-popover-label">{t('dock.prototype')}</span>
                  </button>
                  <button
                    className="tb-popover-item"
                    onClick={() => {
                      setMoreOpen(false);
                      onOpenBookmark();
                    }}
                    data-more-item="bookmark"
                  >
                    <Globe size={14} strokeWidth={1.85} />
                    <span className="tb-popover-label">{t('dock.bookmark')}</span>
                  </button>
                </div>

                <div className="tb-popover-sep" />
                <div className="tb-popover-title">
                  {t('dock.moreSectionDraw')}
                </div>
                <div className="tb-popover-list">
                  <button
                    className={`tb-popover-item ${effectiveTool === 'highlighter' ? 'selected' : ''}`}
                    onClick={() => {
                      setPenMode('highlighter');
                      selectDirect('highlighter');
                    }}
                    data-more-item="highlighter"
                  >
                    <Highlighter size={14} strokeWidth={1.85} />
                    <span className="tb-popover-label">
                      {t('dock.penHighlighter')}
                    </span>
                    <span className="tb-popover-kbd">⇧P</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Contextual bottom hint line (matching Excalidraw's subtle guidance) */}
        <div className="tb-dock-hint" aria-live="polite">
          {renderHintWithKbd(t(hintKey as 'dock.hintPan'))}
        </div>
      </div>
    </>
  );
}
