import type {
  CanvasToolId,
  CanvasToolOptions,
  ConnectorStyleName,
} from '@thinkboard/board-core';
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
  label: string;
  icon: typeof Square;
}> = [
  { id: 'roundedRect', label: '圆角矩形', icon: Square },
  { id: 'rect', label: '直角矩形', icon: Square },
  { id: 'ellipse', label: '椭圆 / 圆', icon: Circle },
  { id: 'diamond', label: '菱形判断', icon: Diamond },
  { id: 'triangle', label: '三角形', icon: Triangle },
];

const CONNECTOR_OPTIONS: Array<{ id: ConnectorStyleName; label: string }> = [
  { id: 'curve', label: '平滑曲线' },
  { id: 'orthogonal', label: '直角折线' },
  { id: 'straight', label: '直线箭头' },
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
      <div className="tb-zoom-dock" aria-label="视图与撤销控制">
        <button
          className="tb-dock-mini"
          onClick={onUndo}
          title="撤销 (⌘Z)"
          aria-label="撤销"
        >
          <Undo2 size={14} />
        </button>
        <button
          className="tb-dock-mini"
          onClick={onRedo}
          title="重做 (⇧⌘Z)"
          aria-label="重做"
        >
          <Redo2 size={14} />
        </button>
        <span className="tb-dock-sep" />
        <button
          className="tb-dock-mini"
          onClick={onZoomOut}
          title="缩小画布"
          aria-label="缩小画布"
        >
          <Minus size={14} />
        </button>
        <button
          className="tb-zoom-readout"
          onClick={onResetZoom}
          title="点击重置为 100%"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          className="tb-dock-mini"
          onClick={onZoomIn}
          title="放大画布"
          aria-label="放大画布"
        >
          <Plus size={14} />
        </button>
        <button
          className="tb-dock-mini"
          onClick={onFitToScreen}
          title="居中适配画布"
          aria-label="居中适配画布"
        >
          <Maximize2 size={13} />
        </button>
      </div>

      {/* Bottom-center: ThinkBoard Studio Tool Dock */}
      <nav className="tb-canvas-dock" aria-label="画布工具栏">
        {/* Pointer & Pan */}
        <button
          className={`tb-tool-btn ${activeTool === 'default' ? 'active' : ''}`}
          onClick={() => {
            setOpenMenu(null);
            onSelectTool('default');
          }}
          title="选择 (V)"
          aria-label="选择"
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
          title="抓手拖拽 (H)"
          aria-label="抓手"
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
          title="画布文字 (T)"
          aria-label="画布文字"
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
          title="放置笔记卡片 (N)"
          aria-label="笔记卡片"
        >
          <StickyNote size={16} strokeWidth={1.9} />
          <span className="tb-kbd">N</span>
        </button>

        {/* Shape with popover */}
        <div
          className="tb-tool-group"
          onClick={e => e.stopPropagation()}
        >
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
            title="绘制图形 (S)"
            aria-label="绘制图形"
          >
            <ActiveShapeIcon size={16} strokeWidth={1.9} />
            <ChevronUp size={10} className="tb-sub-caret" />
          </button>
          {openMenu === 'shape' && (
            <div className="tb-dock-popover">
              <div className="tb-popover-title">图形样式</div>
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
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Connector with popover */}
        <div
          className="tb-tool-group"
          onClick={e => e.stopPropagation()}
        >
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
            title="关系连线 (C)"
            aria-label="关系连线"
          >
            <Spline size={16} strokeWidth={1.9} />
            <ChevronUp size={10} className="tb-sub-caret" />
          </button>
          {openMenu === 'connector' && (
            <div className="tb-dock-popover">
              <div className="tb-popover-title">连线类型</div>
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
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Pen / Highlighter with popover */}
        <div
          className="tb-tool-group"
          onClick={e => e.stopPropagation()}
        >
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
            title="自由手绘 (P)"
            aria-label="自由手绘"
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
              <div className="tb-popover-title">画笔模式</div>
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
                  <span>钢笔 / 细线</span>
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
                  <span>荧光标记笔</span>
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
          title="橡皮擦 (E)"
          aria-label="橡皮擦"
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
          title="画板分区 Frame (F)"
          aria-label="分区 Frame"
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
          title="一键插入思维导图"
        >
          <GitFork size={14} strokeWidth={2} />
          <span>脑图</span>
        </button>
        <button
          className="tb-tool-chip accent"
          onClick={() => {
            setOpenMenu(null);
            onAddPrototype();
          }}
          title="一键插入 HTML 沙箱原型 Frame"
        >
          <LayoutTemplate size={14} strokeWidth={2} />
          <span>原型</span>
        </button>
        <button
          className="tb-tool-btn"
          onClick={() => {
            setOpenMenu(null);
            onOpenBookmark();
          }}
          title="插入网页素材卡片"
          aria-label="插入网页素材"
        >
          <Globe size={15} strokeWidth={1.9} />
        </button>
      </nav>
    </>
  );
}
