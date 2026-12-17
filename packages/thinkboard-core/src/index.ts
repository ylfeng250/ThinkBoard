import '@toeverything/theme/style.css';

export * from './backup.js';
export * from './editor.js';
export * from './extensions.js';
export * from './graph.js';
export * from './ops.js';
export * from './templates/index.js';
export * from './webmcp.js';
export * from './workspace.js';

export {
  createTranslator,
  DEFAULT_LOCALE,
  detectInitialLocale,
  getLocale,
  type Locale,
  normalizeLocale,
  setLocale,
  subscribeLocale,
  SUPPORTED_LOCALES,
  t,
  toggleLocale,
  type TranslateFn,
  type TranslationKey,
  type TranslationParams,
} from '@thinkboard/i18n';
