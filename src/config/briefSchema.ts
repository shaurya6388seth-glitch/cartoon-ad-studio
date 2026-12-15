import { z } from "zod";

export const WordTimestampSchema = z.object({
  word: z.string().min(1),
  startMs: z.number().nonnegative(),
  endMs: z.number().nonnegative(),
});

export const ShotRecipeIdSchema = z.enum([
  "hook-bold",
  "problem-split",
  "ui-cursor-demo",
  "bento-grid",
  "social-proof",
  "cta-hero",
]);

export const CameraMovePresetSchema = z.enum([
  "none",
  "push-in",
  "pull-back",
  "whip-left",
  "whip-right",
  "dolly-pan",
  "beat-punch",
]);

export const SceneConfigSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  durationFrames: z.number().int().positive(),
  caption: z.string().default(""),
  callout: z.string().nullable().default(null),
  narration: z.string().optional(),
  screenshot: z.string().optional(),
  shotRecipe: ShotRecipeIdSchema.optional(),
  cameraMove: CameraMovePresetSchema.optional(),
  transition: z
    .enum(["slide", "zoom", "zoom-in", "zoom-out", "wipe", "fade"])
    .optional(),
  cursorTarget: z
    .object({
      x: z.number().min(0).max(1),
      y: z.number().min(0).max(1),
    })
    .optional(),
  metric: z
    .object({
      value: z.number(),
      prefix: z.string().optional(),
      suffix: z.string().optional(),
      label: z.string(),
    })
    .optional(),
  bullets: z.array(z.string()).max(4).optional(),
  quote: z
    .object({
      text: z.string(),
      author: z.string(),
      role: z.string().optional(),
      rating: z.number().int().min(1).max(5).default(5),
    })
    .optional(),
  words: z.array(WordTimestampSchema).optional(),
});

export const HexColorSchema = z
  .string()
  .regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, "Expected hex color like #2546F0");

export const AdPaletteSchema = z.object({
  skyTop: HexColorSchema,
  skyBottom: HexColorSchema,
  sun: HexColorSchema,
  farHill: HexColorSchema,
  midHill: HexColorSchema,
  nearGround: HexColorSchema,
  primary: HexColorSchema,
  secondary: HexColorSchema,
  accent: HexColorSchema,
  ink: HexColorSchema,
  surface: HexColorSchema,
  textLight: HexColorSchema,
});

export const BeatGridSchema = z.object({
  bpm: z.number().positive(),
  verdict: z.enum(["reliable", "moderate", "unreliable"]),
  beatFrames: z.array(z.number().int().nonnegative()),
  downbeatFrames: z.array(z.number().int().nonnegative()),
  backbeatFrames: z.array(z.number().int().nonnegative()),
});

export const AdBriefSchema = z.object({
  brandName: z.string().min(1),
  sampleNotice: z.string().default(""),
  productName: z.string().min(1),
  productDescription: z.string().default(""),
  verifiedFeatures: z.array(z.string()).default([]),
  targetAudience: z.string().default(""),
  mainMessage: z.string().min(1),
  callToAction: z.string().min(1),
  language: z.string().default("en"),
  durationSeconds: z.number().positive(),
  fps: z.number().int().min(24).max(60).default(30),
  bpm: z.number().positive().optional(),
  aspectRatio: z.enum(["16:9", "9:16", "1:1", "4:5"]).default("9:16"),
  adType: z
    .enum([
      "cartoon-2.5d",
      "product-promo",
      "story-narrative",
      "saas-explainer",
      "kinetic-short",
      "ai-video",
    ])
    .optional(),
  visualStyle: z.string().default(""),
  showCaptions: z.boolean().default(true),
  captionStyle: z.enum(["pill", "hormozi"]).default("hormozi"),
  palette: AdPaletteSchema,
  beatGrid: BeatGridSchema.optional(),
  voiceover: z.object({
    enabled: z.boolean(),
    file: z.string().nullable(),
  }),
  music: z.object({
    enabled: z.boolean(),
    file: z.string().nullable(),
  }),
  scenes: z.array(SceneConfigSchema).min(1),
});

export type WordTimestamp = z.infer<typeof WordTimestampSchema>;
export type ShotRecipeId = z.infer<typeof ShotRecipeIdSchema>;
export type CameraMovePreset = z.infer<typeof CameraMovePresetSchema>;
export type SceneConfig = z.infer<typeof SceneConfigSchema>;
export type AdPalette = z.infer<typeof AdPaletteSchema>;
export type BeatGrid = z.infer<typeof BeatGridSchema>;
export type AdBrief = z.infer<typeof AdBriefSchema>;

export interface BriefValidationResult {
  ok: boolean;
  data?: AdBrief;
  errors: string[];
  warnings: string[];
}

export function validateBrief(input: unknown): BriefValidationResult {
  const warnings: string[] = [];
  if (input && typeof input === "object" && !Array.isArray(input)) {
    const knownKeys = new Set(Object.keys(AdBriefSchema.shape));
    for (const k of Object.keys(input as Record<string, unknown>)) {
      if (!knownKeys.has(k)) {
        const lower = k.toLowerCase();
        const hint = [...knownKeys].find((kk) => kk.toLowerCase() === lower);
        warnings.push(
          hint
            ? `Unknown top-level key "${k}" (did you mean "${hint}"?)`
            : `Unknown top-level key "${k}" will be ignored`
        );
      }
    }
  }
  const parsed = AdBriefSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map(
        (i) => `${i.path.join(".") || "<root>"}: ${i.message}`
      ),
      warnings,
    };
  }
  return { ok: true, data: parsed.data, errors: [], warnings };
}
