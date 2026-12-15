---
name: 2p5d-cartoon-ad-production
description: Plans, builds, animates, validates, and renders 2.5D cartoon advertisements with layered SVG artwork, parallax, Remotion, captions, and audio. Use for ad briefs, storyboards, scenes, character animation, product reveals, or final exports.
---

# Universal Advertisement Production (Ad Studio)

1. Identify ad type (`cartoon-2.5d`, `product-promo`, `story-narrative`, `saas-explainer`, `kinetic-short`, or `ai-video`), product, audience, verified product facts, message, call to action, language, duration, aspect ratio, and style.
2. Never invent factual product claims, prices, ingredients, certifications, endorsements, or health benefits.
3. Create a timed script and storyboard before implementation.
4. Keep characters, products, palettes, and proportions consistent across scenes.
5. Build 2.5D scenes from separate background, midground, character, product, and foreground layers.
6. Use Remotion frame-driven animation and deterministic rendering. Essential motion must not depend on browser-clock timers.
7. Create depth through scale differences, layered movement, perspective, parallax, and camera pans/zooms.
8. Keep scenes modular and reusable. Keep text and timing configurable.
9. Use original SVG artwork or user-provided/licensed assets. Do not copy copyrighted characters, logos, or music.
10. Render a low-resolution preview, inspect it, fix issues, and only then render the final video.
11. Keep audio optional. Never call paid APIs or enable billing without explicit approval.
12. Validate duration, dimensions, frame rate, audio, codec, and output file integrity.
13. Follow the folder roles in `docs/PROJECT_STRUCTURE.md` and the audio role/ad-type matrix in `docs/AUDIO_TOOLKIT.md` (use `.venv/` for Python audio/TTS/QC tools).
14. Update the README and handover report after each completed project.
