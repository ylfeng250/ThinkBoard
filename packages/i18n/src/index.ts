import { translateEditorLabel as translateEditorLabelForLocale } from './editor-ui.js';
import { enUS } from './locales/en-US.js';
import { type LocaleSchema, zhCN } from './locales/zh-CN.js';

export const SUPPORTED_LOCALES = ['zh-CN', 'en-US'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'zh-CN';
const STORAGE_KEY = 'thinkboard-locale';

const DICTIONARIES: Record<Locale, LocaleSchema> = {
  'zh-CN': zhCN,
  'en-US': enUS,
};

type MessagesSource = typeof zhCN;

/** Recursive dot-path key union derived from the base locale dictionary. */
export type TranslationKey = {
  [NS in keyof MessagesSource & string]: {
    [K in keyof MessagesSource[NS] & string]: `${NS}.${K}`;
  }[keyof MessagesSource[NS] & string];
}[keyof MessagesSource & string];

/** Lookup raw template literal string for a given TranslationKey. */
type MessageValue<K extends TranslationKey> =
  K extends `${infer NS}.${infer Key}`
    ? NS extends keyof MessagesSource
      ? Key extends keyof MessagesSource[NS]
        ? MessagesSource[NS][Key]
        : never
      : never
    : never;

/** Extract `{{param}}` placeholder names at compile time. */
type ExtractParamNames<S extends string> =
  S extends `${string}{{${infer Param}}}${infer Rest}`
    ? Param | ExtractParamNames<Rest>
    : never;

export type TranslationParams<K extends TranslationKey> =
  ExtractParamNames<MessageValue<K>> extends never
    ? undefined
    : Record<ExtractParamNames<MessageValue<K>>, string | number>;

export type TranslateFn = <K extends TranslationKey>(
  key: K,
  ...args: TranslationParams<K> extends undefined
    ? []
    : [params: TranslationParams<K>]
) => string;

export function normalizeLocale(input: string | null | undefined): Locale | null {
  if (!input) return null;
  const lower = input.trim().toLowerCase();
  if (lower.startsWith('zh')) return 'zh-CN';
  if (lower.startsWith('en')) return 'en-US';
  return null;
}

export function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE;

  // 1. Explicit URL parameter (?lang=en or ?lang=zh)
  try {
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    const fromUrl = normalizeLocale(urlLang);
    if (fromUrl) return fromUrl;
  } catch {
    // ignore
  }

  // 2. Persisted user preference
  try {
    const saved = normalizeLocale(window.localStorage.getItem(STORAGE_KEY));
    if (saved) return saved;
  } catch {
    // ignore
  }

  // 3. Browser language list
  const navLangs =
    typeof navigator !== 'undefined'
      ? [...(navigator.languages ?? []), navigator.language]
      : [];
  for (const lang of navLangs) {
    const matched = normalizeLocale(lang);
    if (matched) return matched;
  }

  return DEFAULT_LOCALE;
}

function lookupMessage(locale: Locale, key: TranslationKey): string {
  const [ns, k] = key.split('.') as [keyof LocaleSchema, string];
  const dict = DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
  const group = dict[ns] as Record<string, string> | undefined;
  const raw = group?.[k];
  if (typeof raw === 'string') return raw;
  // Fallback to default locale
  const fallback = (DICTIONARIES[DEFAULT_LOCALE][ns] as Record<string, string>)?.[k];
  return fallback ?? key;
}

function interpolate(
  template: string,
  params?: Record<string, string | number>
): string {
  if (!params) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_, name: string) => {
    const val = params[name];
    return val === undefined ? `{{${name}}}` : String(val);
  });
}

export function createTranslator(locale: Locale): TranslateFn {
  return ((key: TranslationKey, params?: Record<string, string | number>) => {
    return interpolate(lookupMessage(locale, key), params);
  }) as TranslateFn;
}

// ---------------------------------------------------------------------------
// Reactive global locale store (usable in both React & non-React packages)
// ---------------------------------------------------------------------------
let currentLocale: Locale = detectInitialLocale();
const listeners = new Set<(locale: Locale) => void>();

function syncDocumentMeta(locale: Locale) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = locale;
  document.title = lookupMessage(locale, 'meta.pageTitle');
}

syncDocumentMeta(currentLocale);

export function getLocale(): Locale {
  return currentLocale;
}

export function setLocale(locale: Locale): void {
  if (locale === currentLocale) return;
  currentLocale = locale;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, locale);
    }
  } catch {
    // ignore
  }
  syncDocumentMeta(locale);
  for (const fn of listeners) {
    try {
      fn(locale);
    } catch {
      // ignore
    }
  }
}

export function toggleLocale(): Locale {
  const next: Locale = currentLocale === 'zh-CN' ? 'en-US' : 'zh-CN';
  setLocale(next);
  return next;
}

export function subscribeLocale(listener: (locale: Locale) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const t: TranslateFn = ((
  key: TranslationKey,
  params?: Record<string, string | number>
) => {
  return interpolate(lookupMessage(currentLocale, key), params);
}) as TranslateFn;

export function translateEditorLabel(text: string): string {
  return translateEditorLabelForLocale(text, currentLocale);
}

export { EDITOR_UI_ZH_CN } from './editor-ui.js';
export {
  type BookmarkContent,
  type CardContent,
  getParadigmContent,
  type MindmapContent,
  type ParadigmContentBundle,
  type ParadigmId,
  type ParadigmMode,
} from './paradigm-content.js';
export { enUS, zhCN };
export type { LocaleSchema };
