# Troubleshooting

- **High memory / slow render on 7 GiB RAM:** Keep `--concurrency=1` (already configured in `package.json`). Use `npm run render:preview` (`--scale=0.5`) before rendering 1080p.
- **Python finishing/QC scripts (`scripts/finish.py`, `scripts/qc.py`):** Require `numpy` and `opencv-python-headless`. Install in a `.venv` if missing: `python3 -m venv .venv && .venv/bin/pip install numpy opencv-python-headless`.
- **Audio:** If `voiceover.enabled` or `music.enabled` is `false` (default), the video renders cleanly with no audio stream. Place WAV/MP3 files under `public/audio/` and reference them relative to `public/` (e.g. `audio/vo.wav`).
