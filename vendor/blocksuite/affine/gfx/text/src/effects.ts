import {
  EdgelessFontFamilyPanel,
  EdgelessFontWeightAndStylePanel,
  EdgelessToolIconButton,
} from '@blocksuite/affine-widget-edgeless-toolbar';

import { EdgelessTextEditor } from './edgeless-text-editor';
import { EdgelessTextMenu } from './toolbar/text-menu';

export function effects() {
  customElements.define('edgeless-text-editor', EdgelessTextEditor);
  customElements.define('edgeless-text-menu', EdgelessTextMenu);
  // [thinkboard] Ensure font picker panels & buttons are defined even without legacy edgeless-toolbar-widget
  if (!customElements.get('edgeless-tool-icon-button')) {
    customElements.define('edgeless-tool-icon-button', EdgelessToolIconButton);
  }
  if (!customElements.get('edgeless-font-family-panel')) {
    customElements.define(
      'edgeless-font-family-panel',
      EdgelessFontFamilyPanel
    );
  }
  if (!customElements.get('edgeless-font-weight-and-style-panel')) {
    customElements.define(
      'edgeless-font-weight-and-style-panel',
      EdgelessFontWeightAndStylePanel
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'edgeless-text-editor': EdgelessTextEditor;
    'edgeless-text-menu': EdgelessTextMenu;
  }
}
