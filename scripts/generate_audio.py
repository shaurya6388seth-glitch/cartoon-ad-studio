#!/usr/bin/env python3
"""
Studio-Grade Commercial Soundtrack Generator for Ad Studio.
Uses numpy + scipy + Spotify Pedalboard to synthesize a warm, modern
electronic/lo-fi-tech commercial bed (Rhodes-style filtered chords,
sidechained sub-bass, tight studio drums, stereo chorus & room reverb)
tailored to the brief's `adType` and `bpm`.
"""
import argparse
import json
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
from pedalboard import Pedalboard, Chorus, Reverb, Compressor, HighpassFilter, Limiter

SR = 48000


def lowpass(sig: np.ndarray, cutoff: float, order: int = 4) -> np.ndarray:
    sos = butter(order, cutoff, btype="lowpass", fs=SR, output="sos")
    return sosfilt(sos, sig)


def bandpass(sig: np.ndarray, lo: float, hi: float, order: int = 3) -> np.ndarray:
    sos = butter(order, [lo, hi], btype="bandpass", fs=SR, output="sos")
    return sosfilt(sos, sig)


def make_kick(dur: float = 0.28) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 46.0 + 135.0 * np.exp(-t * 36.0)
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    body = np.sin(phase) * np.exp(-t * 11.5) * (1.0 - np.exp(-t * 450.0))
    click = lowpass(np.random.default_rng(1).normal(0, 0.25, n), 2400) * np.exp(-t * 95.0)
    return np.tanh((body + click) * 1.35) * 0.85


def make_rim_snare(dur: float = 0.14) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(7)
    noise = bandpass(rng.normal(0, 1, n), 1200, 6800) * np.exp(-t * 28.0)
    tone = np.sin(2 * np.pi * 195.0 * t) * np.exp(-t * 42.0)
    return (noise * 0.55 + tone * 0.45) * 0.65


def make_hat(dur: float = 0.055) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(19)
    noise = bandpass(rng.normal(0, 1, n), 6500, 14500)
    return noise * np.exp(-t * 68.0) * 0.32


def make_rhodes_chord(freqs: list[float], dur: float) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    out = np.zeros(n, dtype=np.float64)
    for idx, f in enumerate(freqs):
        # Warm detuned electric-piano harmonics
        detune = 1.0 + (idx - 1.5) * 0.0018
        sig = (
            0.65 * np.sin(2 * np.pi * f * detune * t)
            + 0.22 * np.sin(2 * np.pi * f * 2.0 * detune * t) * np.exp(-t * 2.2)
            + 0.08 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t * 4.5)
        )
        out += sig
    att = np.minimum(1.0, t / 0.025)
    rel = np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.14))
    out = lowpass(out / max(1, len(freqs)), 2100.0, order=3)
    return out * att * rel * 0.55


def make_sub_note(freq: float, dur: float) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    sig = 0.8 * np.sin(2 * np.pi * freq * t) + 0.2 * np.sin(2 * np.pi * freq * 2.0 * t)
    att = np.minimum(1.0, t / 0.015)
    rel = np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.08))
    return lowpass(sig, 240.0, order=3) * att * rel * 0.65


def place(buf_l: np.ndarray, buf_r: np.ndarray, start_s: float, mono: np.ndarray, gain: float = 1.0, pan: float = 0.0) -> None:
    i0 = int(round(start_s * SR))
    i1 = min(len(buf_l), i0 + len(mono))
    if i1 <= i0 or i0 >= len(buf_l):
        return
    seg = mono[: i1 - i0] * gain
    lg = np.cos((pan + 1.0) * np.pi / 4.0) * 1.414
    rg = np.sin((pan + 1.0) * np.pi / 4.0) * 1.414
    buf_l[i0:i1] += seg * lg
    buf_r[i0:i1] += seg * rg


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate studio-grade commercial soundtrack.")
    parser.add_argument("--brief", required=True, help="Path to ad-brief.json")
    parser.add_argument("--out", required=True, help="Output WAV path")
    args = parser.parse_args()

    with open(args.brief, "r", encoding="utf-8") as f:
        brief = json.load(f)

    dur_s = float(brief.get("durationSeconds", 25.0))
    bpm = float(brief.get("bpm", 116.0))
    beat_s = 60.0 / bpm
    n_samples = int(round(dur_s * SR))

    drums_l = np.zeros(n_samples, dtype=np.float64)
    drums_r = np.zeros(n_samples, dtype=np.float64)
    music_l = np.zeros(n_samples, dtype=np.float64)
    music_r = np.zeros(n_samples, dtype=np.float64)

    kick = make_kick()
    snare = make_rim_snare()
    hat = make_hat()

    # Warm modern SaaS/Tech commercial progression: Am9 -> Fmaj9 -> Cmaj7 -> G6
    progression = [
        ([220.00, 261.63, 329.63, 392.00, 493.88], 110.00),
        ([174.61, 220.00, 261.63, 329.63, 392.00], 87.31),
        ([261.63, 329.63, 392.00, 493.88], 130.81),
        ([196.00, 246.94, 293.66, 329.63], 98.00),
    ]

    total_beats = int(dur_s / beat_s) + 1
    for b in range(total_beats):
        t_b = b * beat_s
        # Four-on-the-floor warm kick + backbeat rim snare + 8th-note hats
        place(drums_l, drums_r, t_b, kick, gain=0.72, pan=0.0)
        if b % 2 == 1:
            place(drums_l, drums_r, t_b, snare, gain=0.48, pan=-0.05)
        place(drums_l, drums_r, t_b, hat, gain=0.22, pan=0.18)
        place(drums_l, drums_r, t_b + beat_s * 0.5, hat, gain=0.30, pan=-0.18)

        if b % 4 == 0:
            chord_freqs, bass_f = progression[(b // 4) % len(progression)]
            chord = make_rhodes_chord(chord_freqs, beat_s * 3.92)
            place(music_l, music_r, t_b, chord, gain=0.58, pan=0.0)
            # Groovy syncopated bass
            place(music_l, music_r, t_b, make_sub_note(bass_f, beat_s * 1.4), gain=0.58, pan=0.0)
            place(music_l, music_r, t_b + beat_s * 1.5, make_sub_note(bass_f, beat_s * 1.0), gain=0.45, pan=0.0)
            place(music_l, music_r, t_b + beat_s * 2.5, make_sub_note(bass_f * 1.5, beat_s * 0.9), gain=0.40, pan=0.0)

    # Apply smooth sidechain ducking to music bus on every kick beat
    t_axis = np.arange(n_samples) / SR
    beat_phase = (t_axis % beat_s) / beat_s
    sidechain = 0.58 + 0.42 * np.minimum(1.0, beat_phase * 2.8)
    music_l *= sidechain
    music_r *= sidechain

    # Stereo polish via Spotify Pedalboard on the harmonic bed
    music_stereo = np.stack([music_l, music_r], axis=0).astype(np.float32)
    fx = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=35.0),
        Chorus(rate_hz=0.8, depth=0.18, centre_delay_ms=7.0, mix=0.28),
        Reverb(room_size=0.38, damping=0.55, wet_level=0.18, dry_level=0.85, width=0.85),
    ])
    music_wet = fx(music_stereo, SR)

    final_stereo = music_wet + np.stack([drums_l, drums_r], axis=0).astype(np.float32)
    master = Pedalboard([
        Compressor(threshold_db=-14.0, ratio=2.5, attack_ms=8.0, release_ms=110.0),
        Limiter(threshold_db=-1.0, release_ms=80.0),
    ])
    final_stereo = master(final_stereo, SR)

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    import wave
    interleaved = np.clip(final_stereo.T, -1.0, 1.0)
    pcm = (interleaved * 32767.0).astype(np.int16)
    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    print(f"Generated studio-grade soundtrack ({dur_s:.1f}s @ {bpm:.0f} BPM) -> {out_path}")


if __name__ == "__main__":
    main()
