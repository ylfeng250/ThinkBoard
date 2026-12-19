import type { FontFamily } from '@blocksuite/affine-model';
import { IS_FIREFOX } from '@blocksuite/global/env';

function normalizeFontFamily(fontFamily: FontFamily | string): string {
  let s = fontFamily.trim();
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    s = s.slice(1, -1);
  }
  return s.toLowerCase();
}

// [thinkboard] Offline local/system font fallback stacks so every font family renders distinctly without remote CDN fonts
const FONT_FALLBACK_STACKS: Record<string, string> = {
  'blocksuite:surface:Inter':
    "'blocksuite:surface:Inter', 'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', sans-serif",
  'blocksuite:surface:Poppins':
    "'blocksuite:surface:Poppins', 'Poppins', 'Avenir Next', 'Nunito', 'Hiragino Sans GB', 'PingFang SC', sans-serif",
  'blocksuite:surface:Satoshi':
    "'blocksuite:surface:Satoshi', 'Satoshi', 'SF Pro Display', 'Segoe UI', 'PingFang SC', sans-serif",
  'blocksuite:surface:Lora':
    "'blocksuite:surface:Lora', 'Lora', Georgia, 'Songti SC', 'Noto Serif SC', 'Times New Roman', serif",
  'blocksuite:surface:Kalam':
    "'blocksuite:surface:Kalam', 'Kalam', 'Bradley Hand', 'Marker Felt', 'Comic Sans MS', 'Kaiti SC', 'STKaiti', cursive",
  'blocksuite:surface:BebasNeue':
    "'blocksuite:surface:BebasNeue', 'Bebas Neue', 'DIN Condensed', Impact, 'Arial Narrow', 'PingFang SC', sans-serif",
  'blocksuite:surface:OrelegaOne':
    "'blocksuite:surface:OrelegaOne', 'Orelega One', Baskerville, Palatino, 'Songti SC', Georgia, serif",
};

export function wrapFontFamily(fontFamily: FontFamily | string): string {
  return FONT_FALLBACK_STACKS[fontFamily] ?? `"${fontFamily}"`;
}

export const getFontFaces = IS_FIREFOX
  ? () => {
      const keys = document.fonts.keys();
      const fonts = [];
      let done = false;
      while (!done) {
        const item = keys.next();
        done = !!item.done;
        if (item.value) {
          fonts.push(item.value);
        }
      }
      return fonts;
    }
  : () => [...document.fonts.keys()];

export const isSameFontFamily =
  (fontFamily: FontFamily | string) => (fontFace: FontFace) =>
    normalizeFontFamily(fontFace.family) === normalizeFontFamily(fontFamily);

export function getFontFacesByFontFamily(
  fontFamily: FontFamily | string
): FontFace[] {
  return (
    getFontFaces()
      .filter(isSameFontFamily(fontFamily))
      // remove duplicate font faces
      .filter(
        (item, index, arr) =>
          arr.findIndex(
            fontFace =>
              fontFace.family === item.family &&
              fontFace.weight === item.weight &&
              fontFace.style === item.style
          ) === index
      )
  );
}
