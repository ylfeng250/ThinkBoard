// [thinkboard] replaced remote cdn.affine.pro / fonts.cdnfonts.com font configs with local/system fallback
import { z } from 'zod';

export const fontConfigSchema = z.object({
  font: z.string(),
  weight: z.string(),
  url: z.string(),
  style: z.string(),
});

export type FontConfig = z.infer<typeof fontConfigSchema>;

export const AffineCanvasTextFonts: FontConfig[] = [];

export const CommunityCanvasTextFonts: FontConfig[] = [];
