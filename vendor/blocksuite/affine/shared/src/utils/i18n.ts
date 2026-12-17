// [thinkboard] pluggable editor UI translator registry (zero external package coupling)
import { signal } from '@preact/signals-core';

type EditorTranslator = (text: string) => string;

let translator: EditorTranslator = text => text;

export const editorLocaleVersion$ = signal(0);

export function registerEditorTranslator(fn: EditorTranslator) {
  translator = fn;
  editorLocaleVersion$.value += 1;
}

export function notifyEditorLocaleChange() {
  editorLocaleVersion$.value += 1;
}

export function translateEditorText(text: string): string;
export function translateEditorText(text?: string): string | undefined;
export function translateEditorText(text?: string): string | undefined {
  if (!text) return text;
  return translator(text);
}
