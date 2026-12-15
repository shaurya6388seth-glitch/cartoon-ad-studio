# Ad Studio — Project Structure & Folder Roles

Every folder in **Ad Studio** has a dedicated role, supporting all advertisement types (`cartoon-2.5d`, `product-promo`, `story-narrative`, `saas-explainer`, `kinetic-short`, `ai-video`). Follow this map whenever adding a new advertisement, audio track, scene, or script.

```text
cartoon-ad-studio/
├── ads/                      # Ad briefs, scripts, storyboards, captions (per-brand)
│   ├── _template/            # Starter ad-brief.template.json used by `npm run new-ad`
│   └── <brand-slug>/         # One folder per ad (ad-brief.json, script.md, storyboard, captions)
├── docs/                     # Pipeline guides, environment specs, audio & folder maps
│   ├── AUDIO_TOOLKIT.md      # Audio library roles & ad-type differentiation matrix
│   ├── ENVIRONMENT.md        # Hardware & runtime defaults (RAM, concurrency, FFmpeg)
│   ├── PIPELINE.md           # Step-by-step production workflow
│   ├── PROJECT_STRUCTURE.md  # This folder-role reference
│   └── TROUBLESHOOTING.md    # Common render/environment fixes
├── public/                   # Static media assets served to Remotion (`staticFile()`)
│   └── audio/                # Rendered WAV/MP3 soundtracks, voiceovers, and SFX mixes
├── scripts/                  # CLI automation: brief generator, audio synth, finishing, QC
│   ├── generate_audio.py     # Beat-synced soundtrack & SFX generator
│   ├── finish.py             # Post-production deflicker, bloom, film grain, bt709 export
│   ├── qc.py                 # Automated frame/brightness/highlight quality check
│   ├── check-media.sh        # ffprobe validation for final MP4s
│   ├── neon_chain_video.py   # Gemini Neon multi-clip storyboard generator
│   └── new-ad.mjs            # Scaffolds ads/<slug>/ad-brief.json from _template
├── src/                      # Remotion + React + TypeScript video engine
│   ├── components/           # Reusable 2.5D visual building blocks (by layer/role)
│   │   ├── audio/            # Audio track & beat-sync React wrappers
│   │   ├── backgrounds/      # Far sky, gradients, and horizon layers
│   │   ├── camera/           # 2.5D camera pan, zoom, and shake rigs
│   │   ├── characters/       # Animated SVG characters
│   │   ├── parallax/         # 5-plane depth parallax containers
│   │   ├── products/         # Product SVG rigs and hero reveals
│   │   ├── transitions/      # Scene-to-scene wipes and morphs
│   │   ├── typography/       # Animated titles, callouts, and safe-area captions
│   │   └── vfx/              # Particles, sparkles, speed lines, and glows
│   ├── compositions/         # Top-level Remotion timelines (16:9 & 9:16 per ad)
│   ├── config/               # Brief loaders (`adConfig.ts`) and theme/palette tokens (`theme.ts`)
│   ├── scenes/               # Modular scene beats (`SceneFrame.tsx`, `<Brand>Scenes.tsx`)
│   ├── utils/                # Deterministic math/motion helpers (`crSplineClamped`, `springFollow`)
│   ├── Root.tsx              # Registers all Remotion `<Composition>` entries
│   └── index.ts              # Remotion entry point
├── output/                   # Git-ignored render outputs
│   ├── previews/             # Fast low-res 960×540 previews & still-frame PNGs
│   ├── final/                # Final 1920×1080 (16:9) & 1080×1920 (9:16) MP4s
│   └── neon-chain/           # Intermediate clips from `neon_chain_video.py`
├── .venv/                    # Git-ignored Python 3.11 environment (audio, TTS, finishing, QC)
├── requirements-audio.txt    # Pinned Python audio & TTS dependencies with role notes
└── .agents/skills/           # Agent skills (2.5D ad production, Remotion, Neon continuity)
```

## Rules for Keeping Things Organized

1. **New Adverts:** Always scaffold under `ads/<slug>/` via `npm run new-ad -- <slug>`. Never put ad briefs or storyboards in the root or `src/`.
2. **Audio Assets:** Save generated soundtracks, voiceovers, and mixed SFX under `public/audio/<slug>-*.wav` (or `<slug>/`) so Remotion loads them cleanly with `staticFile()`.
3. **Reusable vs. Brand-Specific Code:**
   - Put reusable 2.5D rigs, parallax layers, and typography in `src/components/<role>/`.
   - Put brand-specific scene sequences in `src/scenes/<Brand>Scenes.tsx` and wire them in `src/compositions/<Brand>Ad.tsx` + `src/Root.tsx`.
4. **Renders:** Put test stills and half-res previews in `output/previews/` and QC-verified deliverables in `output/final/`.
