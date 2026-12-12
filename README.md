# Cartoon Ad Studio

A reusable, local-first **2.5D cartoon advertisement studio** built with **Remotion + React + TypeScript + SVG + FFmpeg**, enhanced with post-production finishing and QC tools adapted from [`keep-warm`](https://github.com/awesomeguy2323/keep-warm).

## Features

- **5-Plane 2.5D Parallax Engine:** Far sky, back hills, midground scenery/character/product, foreground foliage, and safe-area overlay.
- **Deterministic Frame-Driven Motion:** Non-overshooting Catmull-Rom splines (`crSplineClamped`) and damped spring follow-through (`springFollow`) ported from `keep-warm/src/anim.py`.
- **Configurable JSON Ad Briefs:** Edit brand name, colors, copy, CTA, captions, and scene durations in `ads/sunnysip-demo/ad-brief.json`.
- **Responsive Landscape (16:9) & Vertical (9:16):**
  - `CartoonAd-Landscape` (`1920 × 1080`, 30 fps, 1,800 frames / 60s)
  - `CartoonAd-Vertical` (`1080 × 1920`, 30 fps, 1,800 frames / 60s)
- **Finishing & QC Scripts (`scripts/`):**
  - `scripts/finish.py`: Optical-flow temporal anti-flicker, multi-scale bloom, subtle film grain, and `bt709` H.264 export (useful for both Remotion renders and AI-generated 2D/3D clips).
  - `scripts/qc.py`: Automated scan for duplicate frames, clipped highlights, hot pixels, and brightness pops.

## Quick Commands

```bash
npm run dev              # Open Remotion Studio
npm run typecheck        # TypeScript check
npm run lint             # ESLint check
npm run render:preview   # 960x540 preview MP4 (concurrency=1)
npm run render           # 1920x1080 final landscape MP4
npm run render:vertical  # 1080x1920 final vertical MP4
npm run check:media      # Inspect output/final/sunnysip-landscape.mp4 with ffprobe
npm run new-ad -- brand  # Create a new ad brief from template
```

## Licensing Note

Remotion uses its own license (Free License available for eligible individuals and teams up to 3). See `https://www.remotion.dev/docs/license/pricing`.
