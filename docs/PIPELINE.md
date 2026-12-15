# Ad Studio — Universal Advertisement Pipeline

## Workflow

1. **Create an Ad Brief:** Run `npm run new-ad -- <slug>` to duplicate `ads/_template/ad-brief.template.json` into `ads/<slug>/ad-brief.json`.
2. **Choose Ad Type & Edit Brief:** Set `adType` (`cartoon-2.5d`, `product-promo`, `story-narrative`, `saas-explainer`, `kinetic-short`, or `ai-video`), `brandName`, `productName`, `mainMessage`, `callToAction`, `bpm`, `palette`, and `scenes` in `ad-brief.json`.
3. **Generate Beat-Synced Audio & SFX:** Run `npm run generate:audio` (or `python3 scripts/generate_audio.py --brief ads/<slug>/ad-brief.json`) to synthesize an upbeat soundtrack + scene-synced whooshes, chimes, and pops.
4. **Preview in Remotion Studio:** Run `npm run dev` to scrub frames and inspect 16:9 (`CartoonAd-Landscape`) and 9:16 (`CartoonAd-Vertical`).
5. **Render Low-Res Preview:** Run `npm run render:preview` (`960×540`, concurrency 1).
6. **Render Final MP4:** Run `npm run render` (`1920×1080`, 30 fps) or `npm run render:vertical` (`1080×1920`, 30 fps).
7. **Optional Finishing & QC (from `keep-warm`):**
   - `python3 scripts/finish.py output/final/sunnysip-landscape.mp4 output/final/sunnysip-finished.mp4 --bloom 0.04 --grain 0.003` (add `--deflicker` for AI-generated footage).
   - `python3 scripts/qc.py output/final/sunnysip-landscape.mp4`
   - `npm run check:media`
