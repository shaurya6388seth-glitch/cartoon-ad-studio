import { loadFont as loadPlusJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";

const jakarta = loadPlusJakarta("normal", {
  weights: ["500", "600", "700", "800"],
  subsets: ["latin"],
});

const grotesk = loadSpaceGrotesk("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

export const SAFE_AREA = {
  landscape: {
    horizontal: 96,
    vertical: 64,
  },
  vertical: {
    horizontal: 72,
    top: 140,
    bottom: 200,
  },
} as const;

export const FONT_FAMILY = `${jakarta.fontFamily}, system-ui, -apple-system, sans-serif`;
export const DISPLAY_FONT_FAMILY = `${grotesk.fontFamily}, ${jakarta.fontFamily}, sans-serif`;
