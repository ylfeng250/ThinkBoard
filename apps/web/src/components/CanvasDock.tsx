import type {
  CanvasToolId,
  CanvasToolOptions,
  ConnectorStyleName,
} from '@thinkboard/board-core';
import type { TranslationKey } from '@thinkboard/i18n';
import { useI18n } from '@thinkboard/i18n/react';
import {
  ChevronUp,
  Circle,
  Diamond,
  Eraser,
  Frame,
  GitFork,
  Globe,
  Hand,
  Highlighter,
  LayoutTemplate,
  Maximize2,
  Minus,
  MousePointer2,
  PenTool,
  Plus,
  Redo2,
  Spline,
  Square,
  StickyNote,
  Triangle,
  Type,
  Undo2,
} from 'lucide-react';
import { useEffect, useState } from 'react';

type ShapeChoice = 'roundedRect' | 'rect' | 'ellipse' | 'diamond' | 'triangle';

interface CanvasDockProps {
  activeTool: string;
  zoom: number;
  onSelectTool: (tool: CanvasToolId, opts?: CanvasToolOptions) => void;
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

const SHAPE_OPTIONS: Array<{
  id: ShapeChoice;
  labelKey: TranslationKey;
  icon: typeof Square;
}> = [
  { id: 'roundedRect', labelKey: 'dock.shapeRoundedRect', icon: Square },
  { id: 'rect', labelKey: 'dock.shapeRect', icon: Square },
  { id: 'ellipse', labelKey: 'dock.shapeEllipse', icon: Circle },
  { id: 'diamond', labelKey: 'dock.shapeDiamond', icon: Diamond },
  { id: 'triangle', labelKey: 'dock.shapeTriangle', icon: Triangle },
];

const CONNECTOR_OPTIONS: Array<{
  id: ConnectorStyleName;
  labelKey: TranslationKey;
}> = [
  { id: 'curve', labelKey: 'dock.connectorCurve' },
  { id: 'orthogonal', labelKey: 'dock.connectorOrthogonal' },
  { id: 'straight', labelKey: 'dock.connectorStraight' },
];

export function CanvasDock({
  activeTool,
  zoom,
  onSelectTool,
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
  const [openMenu, setOpenMenu] = useState<'shape' | 'connector' | 'pen' | null>(
    null
  );
  const [shapeName, setShapeName] = useState<ShapeChoice>('roundedRect');
  const [connectorStyle, setConnectorStyle] =
    useState<ConnectorStyleName>('curve');
  const [penMode, setPenMode] = useState<'brush' | 'highlighter'>('brush');

  useEffect(() => {
    if (!openMenu) return;
    const close = () => setOpenMenu(null);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [openMenu]);

  const ActiveShapeIcon =
    SHAPE_OPTIONS.find(s => s.id === shapeName)?.icon ?? Square;
  const isPenActive = activeTool === 'brush' || activeTool === 'highlighter';

  return (
    <>
      {/* Bottom-left: History + Zoom capsule */}
      <div className="tb-zoom-dock" aria-label={t('dock.historyZoomAria')}>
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

      {/* Bottom-center: ThinkBoard Studio Tool Dock */}
      <nav className="tb-canvas-dock" aria-label={t('dock.toolbarAria')}>
        {/* Pointer & Pan */}
        <button
          className={`tb-tool-btn ${activeTool === 'default' ? 'active' : ''}`}
          onClick={() => {
            setOpenMenu(null);
            onSelectTool('default');
          }}
          title={t('dock.select')}
          aria-label={t('dock.selectAria')}
        >
          <MousePointer2 size={16} strokeWidth={1.9} />
          <span className="tb-kbd">V</span>
        </button>
        <button
          className={`tb-tool-btn ${activeTool === 'pan' ? 'active' : ''}`}
          onClick={() => {
            setOpenMenu(null);
            onSelectTool('pan');
          }}
          title={t('dock.pan')}
          aria-label={t('dock.panAria')}
        >
          <Hand size={16} strokeWidth={1.9} />
          <span className="tb-kbd">H</span>
        </button>

        <span className="tb-dock-sep" />

        {/* Text & Note */}
        <button
          className={`tb-tool-btn ${activeTool === 'text' ? 'active' : ''}`}
          onClick={() => {
            setOpenMenu(null);
            onSelectTool('text');
          }}
          title={t('dock.text')}
          aria-label={t('dock.textAria')}
        >
          <Type size={16} strokeWidth={1.9} />
          <span className="tb-kbd">T</span>
        </button>
        <button
          className={`tb-tool-btn ${activeTool === 'affine:note' ? 'active' : ''}`}
          onClick={() => {
            setOpenMenu(null);
            onSelectTool('affine:note');
          }}
          title={t('dock.note')}
          aria-label={t('dock.noteAria')}
        >
          <StickyNote size={16} strokeWidth={1.9} />
          <span className="tb-kbd">N</span>
        </button>

        {/* Shape with popover */}
        <div className="tb-tool-group" onClick={e => e.stopPropagation()}>
          <button
            className={`tb-tool-btn has-sub ${activeTool === 'shape' ? 'active' : ''}`}
            onClick={() => {
              if (activeTool === 'shape') {
                setOpenMenu(m => (m === 'shape' ? null : 'shape'));
              } else {
                onSelectTool('shape', { shapeName });
                setOpenMenu('shape');
              }
            }}
            title={t('dock.shape')}
            aria-label={t('dock.shapeAria')}
          >
            <ActiveShapeIcon size={16} strokeWidth={1.9} />
            <ChevronUp size={10} className="tb-sub-caret" />
          </button>
          {openMenu === 'shape' && (
            <div className="tb-dock-popover">
              <div className="tb-popover-title">{t('dock.shapeMenuTitle')}</div>
              <div className="tb-popover-grid">
                {SHAPE_OPTIONS.map(opt => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      className={`tb-popover-item ${shapeName === opt.id ? 'selected' : ''}`}
                      onClick={() => {
                        setShapeName(opt.id);
                        onSelectTool('shape', { shapeName: opt.id });
                        setOpenMenu(null);
                      }}
                    >
                      <Icon size={14} strokeWidth={1.9} />
                      <span>{t(opt.labelKey as 'dock.shapeRect')}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Connector with popover */}
        <div className="tb-tool-group" onClick={e => e.stopPropagation()}>
          <button
            className={`tb-tool-btn has-sub ${activeTool === 'connector' ? 'active' : ''}`}
            onClick={() => {
              if (activeTool === 'connector') {
                setOpenMenu(m => (m === 'connector' ? null : 'connector'));
              } else {
                onSelectTool('connector', { connectorStyle });
                setOpenMenu('connector');
              }
            }}
            title={t('dock.connector')}
            aria-label={t('dock.connectorAria')}
          >
            <Spline size={16} strokeWidth={1.9} />
            <ChevronUp size={10} className="tb-sub-caret" />
          </button>
          {openMenu === 'connector' && (
            <div className="tb-dock-popover">
              <div className="tb-popover-title">
                {t('dock.connectorMenuTitle')}
              </div>
              <div className="tb-popover-list">
                {CONNECTOR_OPTIONS.map(opt => (
                  <button
                    key={opt.id}
                    className={`tb-popover-item ${connectorStyle === opt.id ? 'selected' : ''}`}
                    onClick={() => {
                      setConnectorStyle(opt.id);
                      onSelectTool('connector', { connectorStyle: opt.id });
                      setOpenMenu(null);
                    }}
                  >
                    <span>{t(opt.labelKey as 'dock.connectorCurve')}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Pen / Highlighter with popover */}
        <div className="tb-tool-group" onClick={e => e.stopPropagation()}>
          <button
            className={`tb-tool-btn has-sub ${isPenActive ? 'active' : ''}`}
            onClick={() => {
              if (isPenActive) {
                setOpenMenu(m => (m === 'pen' ? null : 'pen'));
              } else {
                onSelectTool(penMode);
                setOpenMenu('pen');
              }
            }}
            title={t('dock.pen')}
            aria-label={t('dock.penAria')}
          >
            {penMode === 'highlighter' ? (
              <Highlighter size={16} strokeWidth={1.9} />
            ) : (
              <PenTool size={16} strokeWidth={1.9} />
            )}
            <ChevronUp size={10} className="tb-sub-caret" />
          </button>
          {openMenu === 'pen' && (
            <div className="tb-dock-popover">
              <div className="tb-popover-title">{t('dock.penMenuTitle')}</div>
              <div className="tb-popover-list">
                <button
                  className={`tb-popover-item ${penMode === 'brush' ? 'selected' : ''}`}
                  onClick={() => {
                    setPenMode('brush');
                    onSelectTool('brush');
                    setOpenMenu(null);
                  }}
                >
                  <PenTool size={14} />
                  <span>{t('dock.penBrush')}</span>
                </button>
                <button
                  className={`tb-popover-item ${penMode === 'highlighter' ? 'selected' : ''}`}
                  onClick={() => {
                    setPenMode('highlighter');
                    onSelectTool('highlighter');
                    setOpenMenu(null);
                  }}
                >
                  <Highlighter size={14} />
                  <span>{t('dock.penHighlighter')}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Eraser & Frame */}
        <button
          className={`tb-tool-btn ${activeTool === 'eraser' ? 'active' : ''}`}
          onClick={() => {
            setOpenMenu(null);
            onSelectTool('eraser');
          }}
          title={t('dock.eraser')}
          aria-label={t('dock.eraserAria')}
        >
          <Eraser size={16} strokeWidth={1.9} />
          <span className="tb-kbd">E</span>
        </button>
        <button
          className={`tb-tool-btn ${activeTool === 'frame' ? 'active' : ''}`}
          onClick={() => {
            setOpenMenu(null);
            onSelectTool('frame');
          }}
          title={t('dock.frame')}
          aria-label={t('dock.frameAria')}
        >
          <Frame size={16} strokeWidth={1.9} />
          <span className="tb-kbd">F</span>
        </button>

        <span className="tb-dock-sep" />

        {/* ThinkBoard Signature Semantic Actions */}
        <button
          className="tb-tool-chip"
          onClick={() => {
            setOpenMenu(null);
            onAddMindmap();
          }}
          title={t('dock.mindmapTitle')}
        >
          <GitFork size={14} strokeWidth={2} />
          <span>{t('dock.mindmap')}</span>
        </button>
        <button
          className="tb-tool-chip accent"
          onClick={() => {
            setOpenMenu(null);
            onAddPrototype();
          }}
          title={t('dock.prototypeTitle')}
        >
          <LayoutTemplate size={14} strokeWidth={2} />
          <span>{t('dock.prototype')}</span>
        </button>
        <button
          className="tb-tool-btn"
          onClick={() => {
            setOpenMenu(null);
            onOpenBookmark();
          }}
          title={t('dock.bookmarkTitle')}
          aria-label={t('dock.bookmarkAria')}
        >
          <Globe size={15} strokeWidth={1.9} />
        </button>
      </nav>
    </>
  );
}
