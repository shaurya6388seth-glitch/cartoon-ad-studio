#!/usr/bin/env python3
"""
Universal Humanized Narrator Voiceover Generator for Ad Studio.
Supports:
  - Gemini TTS (`gemini-2.5-flash-preview-tts` via GEMINI_API_KEY in .env)
    with natural pauses, breaths, and conversational pacing
  - Kokoro (local CPU neural TTS fallback)
  - Piper TTS (fast offline CPU fallback)
Outputs per-scene WAVs + `vo-timing.json` under `public/audio/<slug>/`.
"""
import argparse
import base64
import json
import os
import wave
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()


def save_pcm_wav(path: Path, pcm_bytes: bytes, sample_rate: int = 24000, channels: int = 1) -> float:
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(channels)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(pcm_bytes)
    return len(pcm_bytes) / (2 * channels * sample_rate)


def synth_gemini_tts(text: str, out_path: Path, voice_name: str = "Puck") -> float:
    from google import genai
    from google.genai import types

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY not found in environment or .env")

    client = genai.Client(api_key=api_key)
    prompt = (
        "Perform this voiceover like a real, warm human friend genuinely explaining something exciting—never robotic or announcer-like.\n"
        "- Use natural micro-pauses, subtle breaths, slight conversational hesitations ('uh', 'well', 'you know' feel where ellipses appear), and genuine curiosity/delight.\n"
        "- Vary your pitch and pacing naturally as if reacting in real time.\n\n"
        f"{text}"
    )
    resp = client.models.generate_content(
        model="gemini-2.5-flash-preview-tts",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_modalities=["AUDIO"],
            speech_config=types.SpeechConfig(
                voice_config=types.VoiceConfig(
                    prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=voice_name)
                )
            ),
        ),
    )
    part = resp.candidates[0].content.parts[0]
    raw = part.inline_data.data
    pcm = base64.b64decode(raw) if isinstance(raw, str) else raw
    return save_pcm_wav(out_path, pcm, sample_rate=24000, channels=1)


def synth_kokoro_tts(text: str, out_path: Path, voice: str = "af_heart") -> float:
    import re
    import numpy as np
    from kokoro import KPipeline

    pipeline = KPipeline(lang_code="a")
    # Split on natural hesitation/pause markers ('...' or '—') to insert realistic human breaths
    segments = [s.strip() for s in re.split(r"\.\.\.|—", text) if s.strip()]
    parts: list[np.ndarray] = []
    for idx, seg in enumerate(segments):
        speed = 0.96 if idx == 0 else 1.0
        for _, _, audio in pipeline(seg, voice=voice, speed=speed):
            parts.append(audio)
        if idx < len(segments) - 1:
            # 220ms natural conversational pause between phrases
            parts.append(np.zeros(int(24000 * 0.22), dtype=np.float32))

    merged = np.concatenate(parts) if parts else np.zeros(2400, dtype=np.float32)
    pcm = (np.clip(merged, -1.0, 1.0) * 32767.0).astype(np.int16).tobytes()
    return save_pcm_wav(out_path, pcm, sample_rate=24000, channels=1)


def align_words_for_clip(wav_path: Path, text: str, duration_s: float) -> list[dict]:
    """Extract word-level timestamps via faster-whisper or deterministic proportional fallback."""
    try:
        from faster_whisper import WhisperModel
        model = WhisperModel("tiny.en", device="cpu", compute_type="int8")
        segments, _ = model.transcribe(str(wav_path), word_timestamps=True)
        words = []
        for seg in segments:
            for w in getattr(seg, "words", []) or []:
                token = (w.word or "").strip()
                if token:
                    words.append({
                        "word": token,
                        "startMs": round(float(w.start) * 1000.0, 1),
                        "endMs": round(float(w.end) * 1000.0, 1),
                    })
        if words:
            return words
    except Exception:
        pass

    tokens = [t for t in text.strip().split() if t]
    if not tokens:
        return []
    total_chars = sum(max(2, len(t)) for t in tokens)
    usable_ms = max(300.0, duration_s * 1000.0 * 0.92)
    cursor = duration_s * 1000.0 * 0.04
    out = []
    for t in tokens:
        share = (max(2, len(t)) / total_chars) * usable_ms
        out.append({"word": t, "startMs": round(cursor, 1), "endMs": round(cursor + share, 1)})
        cursor += share
    return out


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate humanized narrator VO for an Ad Studio brief.")
    parser.add_argument("--brief", required=True, help="Path to ads/<slug>/ad-brief.json")
    parser.add_argument("--engine", default="auto", choices=["auto", "gemini", "kokoro"],
                        help="TTS engine (auto prefers Gemini if GEMINI_API_KEY is set, else Kokoro)")
    parser.add_argument("--voice", default=None, help="Override voice name (e.g. Puck, Kore, af_heart)")
    parser.add_argument("--align-words", action="store_true", help="Align word-level timestamps into vo-timing.json and brief")
    args = parser.parse_args()

    brief_path = Path(args.brief)
    slug = brief_path.parent.name
    with open(brief_path, "r", encoding="utf-8") as f:
        brief = json.load(f)

    engine = args.engine
    if engine == "auto":
        engine = "gemini" if os.getenv("GEMINI_API_KEY") else "kokoro"

    out_dir = Path("public/audio") / slug
    out_dir.mkdir(parents=True, exist_ok=True)
    timing = []

    for scene in brief.get("scenes", []):
        line = scene.get("narration") or scene.get("caption")
        if not line:
            continue
        wav_path = out_dir / f"vo-{scene['id']}.wav"
        if engine == "gemini":
            dur = synth_gemini_tts(line, wav_path, voice_name=args.voice or "Puck")
        else:
            dur = synth_kokoro_tts(line, wav_path, voice=args.voice or "af_heart")

        entry = {
            "sceneId": scene["id"],
            "startFrame": scene["startFrame"],
            "file": f"audio/{slug}/vo-{scene['id']}.wav",
            "durationSeconds": round(dur, 3),
        }
        if args.align_words:
            words = align_words_for_clip(wav_path, line, dur)
            entry["words"] = words
            scene["words"] = words
        timing.append(entry)
        print(f"[{engine}] {scene['id']}: {dur:.2f}s -> {wav_path}")

    manifest_path = out_dir / "vo-timing.json"
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(timing, f, indent=2)
    if args.align_words:
        with open(brief_path, "w", encoding="utf-8") as f:
            json.dump(brief, f, indent=2)
            f.write("\n")
    print(f"Saved timing manifest -> {manifest_path}")


if __name__ == "__main__":
    main()
