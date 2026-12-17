import 'thinkboard-core/style.css';
import './styles/thinkboard.css';

export { CanvasDock } from './components/CanvasDock.js';
export { CanvasMinimap } from './components/CanvasMinimap.js';
export { BookmarkModal, PrototypeEditorModal } from './components/Modals.js';
export { OutlineDrawer } from './components/OutlineDrawer.js';
export { TemplateGalleryModal } from './components/TemplateGalleryModal.js';
export { WebMcpModal } from './components/WebMcpModal.js';
export {
  ThinkBoard,
  type ThinkBoardApi,
  type ThinkBoardProps,
} from './ThinkBoard.js';
export {
  type UseThinkBoardI18nResult,
  useThinkBoardI18n,
} from './useThinkBoardI18n.js';

export * from 'thinkboard-core';
