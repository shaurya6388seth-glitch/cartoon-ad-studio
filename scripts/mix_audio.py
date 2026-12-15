#!/usr/bin/env python3
"""
Universal Audio Mixer & Masterer for Ad Studio.
Combines:
  1. Background music bed (auto-ducked by -10 dB during speech via pydub)
  2. Dedicated un-ducked transition SFX (whooshes, UI pops, sub-impacts via numpy/scipy)
  3. Timed narrator voiceover clips
Applies broadcast-ready EQ + compression + -1 dBTP limiting via Spotify Pedalboard.
"""
import argparse
import json
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
from pydub import AudioSegment
from pedalboard import Pedalboard, HighpassFilter, Compressor, Limiter, PeakFilter
from pedalboard.io import AudioFile


def _colored_noise(n: int, rng: np.random.Generator, beta: float = 1.35) -> np.ndarray:
    """Generate 1/f^beta noise (beta=1.0 pink, 2.0 brown; 1.35 = warm cinematic air)."""
    white = rng.standard_normal(n)
    freqs = np.fft.rfftfreq(n)
    scale = np.ones_like(freqs)
    scale[1:] = freqs[1:] ** (-beta / 2.0)
    scale[0] = 0.0
    sig = np.fft.irfft(np.fft.rfft(white) * scale, n=n)
    peak = np.max(np.abs(sig)) + 1e-9
    return sig / peak


def _time_varying_svf(
    x: np.ndarray, cutoff_hz: np.ndarray, q: float, sr: int
) -> tuple[np.ndarray, np.ndarray]:
    """Chamberlin State-Variable Filter supporting per-sample cutoff sweep (returns lp, bp)."""
    n = len(x)
    lp = np.zeros(n, dtype=np.float64)
    bp = np.zeros(n, dtype=np.float64)
    damp = 1.0 / max(0.5, q)
    f_arr = np.clip(2.0 * np.sin(np.pi * cutoff_hz / sr), 0.002, 0.78)
    l_prev = 0.0
    b_prev = 0.0
    for i in range(n):
        f = f_arr[i]
        h = x[i] - l_prev - damp * b_prev
        b = b_prev + f * h
        l = l_prev + f * b
        bp[i] = b
        lp[i] = l
        b_prev = b
        l_prev = l
    return lp, bp


def make_cinematic_whoosh(
    direction: str = "zoom_in",
    sr: int = 48000,
    dur: float | None = None,
    seed: int = 42,
) -> tuple[AudioSegment, int]:
    """
    Synthesize a YouTube-grade cinematic whoosh with dynamic filter sweep,
    1/f colored air noise, asymmetric BPT envelope, sub-bass punch, and stereo pan.
    Returns (AudioSegment, peak_ms) so callers can align peak_ms to the visual cut.
    """
    presets = {
        "opener":   {"dur": 0.36, "peak": 0.25, "f_start": 160.0,  "f_peak": 3600.0, "f_end": 700.0, "q": 1.8, "sub": 0.42, "pan": (-0.25, 0.25)},
        "zoom_in":  {"dur": 0.42, "peak": 0.45, "f_start": 180.0,  "f_peak": 4200.0, "f_end": 550.0, "q": 2.1, "sub": 0.48, "pan": (-0.35, 0.35)},
        "zoom_out": {"dur": 0.44, "peak": 0.36, "f_start": 3800.0, "f_peak": 1400.0, "f_end": 180.0, "q": 1.7, "sub": 0.40, "pan": (0.35, -0.35)},
        "closer":   {"dur": 0.42, "peak": 0.35, "f_start": 3200.0, "f_peak": 950.0,  "f_end": 140.0, "q": 1.6, "sub": 0.35, "pan": (0.25, -0.25)},
    }
    p = presets[direction]
    dur_s = dur if dur is not None else p["dur"]
    n = int(sr * dur_s)
    t = np.linspace(0.0, 1.0, n, endpoint=False)
    pk = p["peak"]
    peak_ms = int(dur_s * pk * 1000)

    rng = np.random.default_rng(seed)
    air_l = 0.65 * _colored_noise(n, rng, beta=1.35) + 0.35 * _colored_noise(n, rng, beta=1.9)
    air_r = 0.65 * _colored_noise(n, rng, beta=1.35) + 0.35 * _colored_noise(n, rng, beta=1.9)

    cutoff = np.where(
        t < pk,
        p["f_start"] * (p["f_peak"] / p["f_start"]) ** (np.clip(t / max(pk, 1e-4), 0, 1) ** 1.4),
        p["f_peak"] * (p["f_end"] / p["f_peak"]) ** (np.clip((t - pk) / max(1.0 - pk, 1e-4), 0, 1) ** 0.85),
    )
    lp_l, bp_l = _time_varying_svf(air_l, cutoff, p["q"], sr)
    lp_r, bp_r = _time_varying_svf(air_r, cutoff, p["q"], sr)
    body_l = 0.62 * bp_l + 0.38 * lp_l
    body_r = 0.62 * bp_r + 0.38 * lp_r

    build = np.clip(t / max(pk, 1e-4), 0.0, 1.0) ** 2.2
    tail = np.exp(-4.6 * np.clip((t - pk) / max(1.0 - pk, 1e-4), 0.0, 1.0))
    fade_n = min(n, int(sr * 0.015))
    env = np.where(t < pk, build, tail)
    env[-fade_n:] *= np.linspace(1.0, 0.0, fade_n)

    t_sec = np.linspace(0.0, dur_s, n, endpoint=False)
    t_rel = np.maximum(0.0, t_sec - dur_s * pk)
    sub_mask = (t_sec >= dur_s * pk - 0.008).astype(np.float64)
    sub_freq = 44.0 + 72.0 * np.exp(-t_rel * 34.0)
    sub_phase = 2.0 * np.pi * np.cumsum(sub_freq) / sr
    sub_env = sub_mask * (1.0 - np.exp(-t_rel * 220.0)) * np.exp(-t_rel * 16.0)
    sub = np.sin(sub_phase) * sub_env * p["sub"]

    pan = np.linspace(p["pan"][0], p["pan"][1], n)
    gain_l = np.cos((pan + 1.0) * np.pi / 4.0)
    gain_r = np.sin((pan + 1.0) * np.pi / 4.0)

    out_l = np.tanh((body_l * env * gain_l * 1.45) + sub) * 0.68
    out_r = np.tanh((body_r * env * gain_r * 1.45) + sub) * 0.68
    stereo = np.stack([out_l, out_r], axis=1)
    pcm = (np.clip(stereo, -1.0, 1.0) * 32767.0).astype(np.int16)
    return AudioSegment(pcm.tobytes(), frame_rate=sr, sample_width=2, channels=2), peak_ms


def make_pop(sr: int = 48000, dur: float = 0.11) -> AudioSegment:
    n = int(sr * dur)
    t = np.linspace(0, dur, n)
    freq = 360.0 + 580.0 * np.exp(-t * 48.0)
    phase = 2.0 * np.pi * np.cumsum(freq) / sr
    sig = np.sin(phase) * np.exp(-t * 34.0) * 0.5
    stereo = np.stack([sig, sig], axis=1)
    pcm = (np.clip(stereo, -1.0, 1.0) * 32767.0).astype(np.int16)
    return AudioSegment(pcm.tobytes(), frame_rate=sr, sample_width=2, channels=2)


def make_sub_hit(sr: int = 48000, dur: float = 0.30) -> AudioSegment:
    n = int(sr * dur)
    t = np.linspace(0, dur, n)
    freq = 52.0 + 95.0 * np.exp(-t * 28.0)
    phase = 2.0 * np.pi * np.cumsum(freq) / sr
    sig = np.sin(phase) * np.exp(-t * 11.0) * (1.0 - np.exp(-t * 250.0)) * 0.55
    stereo = np.stack([sig, sig], axis=1)
    pcm = (np.clip(stereo, -1.0, 1.0) * 32767.0).astype(np.int16)
    return AudioSegment(pcm.tobytes(), frame_rate=sr, sample_width=2, channels=2)


def main() -> None:
    parser = argparse.ArgumentParser(description="Mix & master music + SFX + VO for an Ad Studio brief.")
    parser.add_argument("--brief", required=True, help="Path to ads/<slug>/ad-brief.json")
    parser.add_argument("--duck-db", type=float, default=-10.0, help="Music ducking in dB during VO")
    args = parser.parse_args()

    brief_path = Path(args.brief)
    slug = brief_path.parent.name
    with open(brief_path, "r", encoding="utf-8") as f:
        brief = json.load(f)

    fps = brief.get("fps", 30)
    total_ms = int(brief.get("durationSeconds", 30) * 1000)

    bed_candidate = Path("public/audio") / f"{slug}-bed.wav"
    music_rel = (brief.get("music") or {}).get("file")
    bed_path = bed_candidate if bed_candidate.exists() else (Path("public") / music_rel if music_rel else None)
    if bed_path and bed_path.exists():
        bed = AudioSegment.from_file(bed_path).set_channels(2).set_frame_rate(48000)
        if len(bed) < total_ms:
            bed = bed * (total_ms // len(bed) + 1)
        bed = bed[:total_ms] - 5.0
    else:
        bed = AudioSegment.silent(duration=total_ms, frame_rate=48000).set_channels(2)

    # Dedicated un-ducked transition SFX layer synced to start, zoom-in/out cuts, and end
    sfx_track = AudioSegment.silent(duration=total_ms, frame_rate=48000).set_channels(2)
    whoosh_opener, _ = make_cinematic_whoosh("opener", seed=11)
    whoosh_in, peak_in_ms = make_cinematic_whoosh("zoom_in", seed=22)
    whoosh_out, peak_out_ms = make_cinematic_whoosh("zoom_out", seed=33)
    whoosh_closer, _ = make_cinematic_whoosh("closer", seed=44)
    pop = make_pop()
    sub_hit = make_sub_hit()

    # 1) Start-of-ad opener whoosh at 0ms
    sfx_track = sfx_track.overlay(whoosh_opener, position=0)

    # 2) Scene-to-scene directional zoom whooshes (alternating zoom_in / zoom_out)
    scenes = brief.get("scenes", [])
    for idx, scene in enumerate(scenes):
        if idx == 0:
            # Optional shield impact sub-hit on hook twist (~2.8s)
            if scene.get("id") == "hook":
                sfx_track = sfx_track.overlay(sub_hit, position=2800)
            continue
        cut_ms = int((scene["startFrame"] / fps) * 1000)
        transition = scene.get("transition", "")
        is_zoom_in = (transition == "zoom-in") or (transition not in ("zoom-out",) and idx % 2 == 1)
        clip, peak_ms = (whoosh_in, peak_in_ms) if is_zoom_in else (whoosh_out, peak_out_ms)
        sfx_track = sfx_track.overlay(clip, position=max(0, cut_ms - peak_ms))
        sfx_track = sfx_track.overlay(pop - 3.0, position=cut_ms + 35)

    # 3) End-of-ad closer whoosh aligned to finish cleanly at total_ms
    end_pos = max(0, total_ms - len(whoosh_closer))
    sfx_track = sfx_track.overlay(whoosh_closer, position=end_pos)

    vo_enabled = bool((brief.get("voiceover") or {}).get("enabled", True))
    vo_manifest = Path("public/audio") / slug / "vo-timing.json"
    vo_track = AudioSegment.silent(duration=total_ms, frame_rate=48000).set_channels(2)

    if vo_enabled and vo_manifest.exists():
        with open(vo_manifest, "r", encoding="utf-8") as f:
            entries = json.load(f)
        for entry in entries:
            vo_file = Path("public") / entry["file"]
            if not vo_file.exists():
                continue
            start_ms = int((entry["startFrame"] / fps) * 1000) + 160
            clip = AudioSegment.from_file(vo_file).set_channels(2).set_frame_rate(48000) + 2.0
            vo_track = vo_track.overlay(clip, position=start_ms)

            end_ms = min(total_ms, start_ms + len(clip))
            if end_ms > start_ms:
                pre = bed[:start_ms]
                mid = bed[start_ms:end_ms].apply_gain(args.duck_db)
                post = bed[end_ms:]
                bed = pre + mid + post

    mixed = bed.overlay(sfx_track).overlay(vo_track)
    raw_mix = Path("public/audio") / slug / "raw-mix.wav"
    raw_mix.parent.mkdir(parents=True, exist_ok=True)
    mixed.export(raw_mix, format="wav")

    board = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=35.0),
        PeakFilter(cutoff_frequency_hz=3200.0, gain_db=1.8, q=1.2),
        Compressor(threshold_db=-16.0, ratio=2.8, attack_ms=10.0, release_ms=120.0),
        Limiter(threshold_db=-1.0, release_ms=80.0),
    ])

    master_path = Path("public/audio") / f"{slug}-master.wav"
    with AudioFile(str(raw_mix)) as f:
        audio = f.read(f.frames)
        sr = f.samplerate
    processed = board(audio.astype(np.float32), sr)
    with AudioFile(str(master_path), "w", sr, processed.shape[0]) as f:
        f.write(processed)

    print(f"Mastered audio with transition SFX ready -> {master_path}")


if __name__ == "__main__":
    main()
