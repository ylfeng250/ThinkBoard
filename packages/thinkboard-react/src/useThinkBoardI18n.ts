import { useCallback, useSyncExternalStore } from 'react';
import {
  getLocale,
  type Locale,
  setLocale,
  subscribeLocale,
  t,
  toggleLocale,
  type TranslateFn,
} from 'thinkboard-core';

export interface UseThinkBoardI18nResult {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => Locale;
  t: TranslateFn;
}

export function useThinkBoardI18n(): UseThinkBoardI18nResult {
  const locale = useSyncExternalStore(subscribeLocale, getLocale, getLocale);
  const translate = useCallback(
    ((key: any, params?: any) => t(key, params)) as TranslateFn,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locale]
  );

  return {
    locale,
    setLocale,
    toggleLocale,
    t: translate,
  };
}
