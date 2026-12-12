---
name: neon-video-continuity
description: Generates multi-clip AI advertisements via Gemini Neon CLI (`--model hydrogen --video`) with frame-accurate last-frame continuation so character, face, and scene continuity stay seamless across clips.
---

# Neon Hydrogen Sequential Video Continuity

1. **Always route via Hydrogen by default** to conserve tokens:
   `"/home/shaurya/Documents/Neon pipeline/venv/bin/python3" "/home/shaurya/Documents/Neon pipeline/cli.py" --model hydrogen`
2. **Use `scripts/neon_chain_video.py`** (`npm run chain:video -- --storyboard <file.json>`) for multi-clip ads:
   - Generates Clip 1 with locked character/face description (and optional `--char-ref` image).
   - Extracts the exact last frame of Clip N (`last_XX.png`) with FFmpeg.
   - Feeds `last_XX.png` (`--file`) into Clip N+1's `--video` prompt with explicit instructions to continue from that exact frame without resetting the character, face, outfit, or lighting.
   - Trims the 1-frame overlap on clips 2..N so there is zero freeze at cut boundaries.
3. **Post-process** with `python3 scripts/finish.py <in.mp4> <out.mp4> --deflicker --bloom 0.04 --grain 0.003` and verify with `npm run check:media`.
