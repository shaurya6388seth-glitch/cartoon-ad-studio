import rawBrief from "../../ads/sunnysip-demo/ad-brief.json";
import { AdBrief, AdBriefSchema } from "./briefSchema";

export type {
  AdBrief,
  AdPalette,
  BeatGrid,
  CameraMovePreset,
  SceneConfig,
  ShotRecipeId,
  WordTimestamp,
} from "./briefSchema";

export const defaultAdBrief: AdBrief = AdBriefSchema.parse(rawBrief);
