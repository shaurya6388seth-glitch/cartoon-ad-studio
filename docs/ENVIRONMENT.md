# Environment Inspection (`cartoon-ad-studio`)

Recorded during Phase A inspection:

- **OS:** Ubuntu 26.04.1 LTS (Resolute Raccoon), `x86_64` Linux `7.0.0-44-generic`
- **CPU:** AMD Ryzen 5 7520U with Radeon Graphics (8 threads)
- **GPU:** AMD/ATI Mendocino [Radeon 610M] (integrated)
- **Memory:** 7.0 GiB RAM (~2.8 GiB available at inspection) + 7.5 GiB swap
- **Disk:** 47 GB available on `/`
- **Node.js:** `v22.11.0` (`/home/shaurya/.local/bin/node`)
- **npm:** `10.9.0` (`/home/shaurya/.local/bin/npm`)
- **FFmpeg / FFprobe:** `N-129130-gcd39c36377-20261119` (`/home/shaurya/.local/bin/ffmpeg`, `/home/shaurya/.local/bin/ffprobe`)
- **Python:** `3.11.17` (`/home/shaurya/.local/bin/python3.11`)
- **Antigravity CLI (`agy`):** `1.5.30` (`/home/shaurya/.local/bin/agy`)
- **Inkscape:** Not installed (optional; SVGs are authored in code)

## Hardware-Aware Defaults

- Remotion render concurrency: `1` (conservative for 7 GiB RAM + integrated GPU)
- Preview resolution: `960 × 540` (via `--scale=0.5` on 1920 × 1080)
- Final landscape export: `1920 × 1080` at `30 fps` (H.264 / `yuv420p` / `bt709`)
- Vertical export: `1080 × 1920` at `30 fps` (responsive layout)
- Asset strategy: Lightweight layered SVG components; no heavyweight local generative models or Blender.
