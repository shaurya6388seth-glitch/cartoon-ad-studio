# Ad Studio — Audio Toolkit & Role Matrix

All audio libraries are installed locally inside `.venv/` (Python 3.11) and `node_modules/` (Node.js) so every advertisement style has the right tool assigned to its exact role.

## 1. Library Roles (What Goes Where)

| Library | Environment | Role | When to Use |
| :--- | :--- | :--- | :--- |
| **`numpy` + `scipy`** | `.venv` (Python) | **Synthesis & DSP Engine** | Procedural music beds, risers, impacts, and filtered SFX in `scripts/generate_audio.py`. |
| **`pydub`** | `.venv` (Python) | **Mixing, Slicing & Auto-Ducking** | Combining music + SFX + voiceover, trimming/crossfading clips, and ducking music under speech. |
| **`pedalboard`** | `.venv` (Python) | **Mastering & Studio FX** | Applying EQ, compression, limiting, and subtle reverb to voiceovers and final mixes. |
| **`piper-tts`** | `.venv` (Python) | **Fast Offline Narrator TTS** | Ultra-fast CPU voiceover drafts, multilingual/explainer narration, and low-RAM batch runs. |
| **`kokoro`** | `.venv` (Python) | **Natural Commercial Voiceover** | Warm, expressive 82M-param neural TTS (CPU PyTorch) for polished story and brand commercials. |
| **`@remotion/media-utils`** | `package.json` (Node) | **Remotion Beat & Waveform Sync** | Reading audio metadata/duration and driving beat-reactive animations in `src/` React scenes. |

---

## 2. Differentiation by Advertisement Type

Use the matching stack automatically based on the ad brief:

### A. Product Promo / High-Energy Commercial (15–30s, e.g., *SunnySip*)
- **Music & SFX:** `numpy` + `scipy` (upbeat groove, pops, whooshes, chimes)
- **Visual Sync:** `@remotion/media-utils` (beat-reactive product scale/bounce)
- **Polish:** `pedalboard` (master bus compressor + `-1 dBTP` limiter)

### B. Story / Two-Person Brand Narrative (45–60s, e.g., *Pagefort*)
- **Voiceover:** `kokoro` (warm narrator VO over character action)
- **Mixing:** `pydub` (auto-duck music bed when narrator speaks; align SFX to story beats)
- **Polish:** `pedalboard` (voiceover warmth EQ + gentle compression)

### C. SaaS / App Explainer & Tutorial (30–90s)
- **Voiceover:** `piper-tts` (crisp, fast-iterating step-by-step narration)
- **Mixing:** `pydub` (low-level ambient bed + subtle UI click/chime SFX)
- **Polish:** `pedalboard` (high-pass filter + vocal clarity EQ)

### D. Punchy Social / Vertical Short / Meme Ad (6–15s, 9:16)
- **SFX & Cuts:** `pydub` (frame-tight SFX drops, stingers, and fast crossfades)
- **Synthesis:** `numpy` + `scipy` (sub-bass impacts and risers)
- **Visual Sync:** `@remotion/media-utils` (caption/waveform pop synced to audio peaks)

---

## 3. Standard Commands

```bash
# Activate Python audio environment
source .venv/bin/activate

# Synthesize beat-synced music & SFX
python3 scripts/generate_audio.py --brief ads/<slug>/ad-brief.json
```
