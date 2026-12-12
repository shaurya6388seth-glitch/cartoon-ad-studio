import rawBrief from "../../ads/sunnysip-demo/ad-brief.json";

export interface SceneConfig {
  id: string;
  title: string;
  startFrame: number;
  durationFrames: number;
  caption: string;
  callout: string | null;
}

export interface AdPalette {
  skyTop: string;
  skyBottom: string;
  sun: string;
  farHill: string;
  midHill: string;
  nearGround: string;
  primary: string;
  secondary: string;
  accent: string;
  ink: string;
  surface: string;
  textLight: string;
}

export interface AdBrief {
  brandName: string;
  sampleNotice: string;
  productName: string;
  productDescription: string;
  verifiedFeatures: string[];
  targetAudience: string;
  mainMessage: string;
  callToAction: string;
  language: string;
  durationSeconds: number;
  fps: number;
  bpm?: number;
  aspectRatio: "16:9" | "9:16";
  visualStyle: string;
  showCaptions: boolean;
  palette: AdPalette;
  voiceover: {
    enabled: boolean;
    file: string | null;
  };
  music: {
    enabled: boolean;
    file: string | null;
  };
  scenes: SceneConfig[];
}

export const defaultAdBrief: AdBrief = rawBrief as AdBrief;
