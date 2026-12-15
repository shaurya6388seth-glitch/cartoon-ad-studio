# Ad Studio

A reusable, local-first **Universal Advertisement Studio** built with **Remotion + React + TypeScript + SVG + FFmpeg + Python Audio/TTS**, enhanced with post-production finishing and QC tools adapted from [`keep-warm`](https://github.com/awesomeguy2323/keep-warm).

Supports multiple ad formats via `adType` in `ad-brief.json`:
- `cartoon-2.5d` (5-plane parallax SVG scenes, e.g. SunnySip)
- `product-promo` (high-energy product hero & callouts)
- `story-narrative` (two-person character story + narrator VO, e.g. Pagefort)
- `saas-explainer` (UI walkthroughs & feature cards)
- `kinetic-short` (punchy 9:16 social / vertical hooks)
- `ai-video` (Gemini Neon multi-clip storyboard + `finish.py` deflicker)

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

## Documentation & Organization

- [`docs/PROJECT_STRUCTURE.md`](docs/PROJECT_STRUCTURE.md) — Role map for every folder (`ads/`, `src/`, `public/audio/`, `scripts/`, `output/`, `.venv/`).
- [`docs/AUDIO_TOOLKIT.md`](docs/AUDIO_TOOLKIT.md) — Open-source audio & TTS library roles (`pydub`, `pedalboard`, `piper-tts`, `kokoro`, `numpy`/`scipy`, `@remotion/media-utils`) differentiated by ad type.
- [`docs/PIPELINE.md`](docs/PIPELINE.md) — End-to-end production workflow.
- [`docs/ENVIRONMENT.md`](docs/ENVIRONMENT.md) — Hardware-aware render defaults.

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
