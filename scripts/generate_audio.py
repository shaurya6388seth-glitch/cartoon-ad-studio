#!/usr/bin/env python3
"""
Universal Beat-Synced Commercial Soundtrack & SFX Generator.
Reads any ad-brief.json (durationSeconds, fps, bpm, scenes) and generates
a 48kHz stereo WAV soundtrack with:
  - 120 BPM (configurable) upbeat commercial groove (kick, hat, bass, chords, arpeggio)
  - Frame-accurate SFX synced to scene transitions (whooshes, chimes, pops, impact)
Uses only Python standard library (zero external dependencies).
"""
import argparse, json, math, os, struct, wave

SR = 48000


def clamp(v, lo=-1.0, hi=1.0):
    return lo if v < lo else (hi if v > hi else v)


def add_mono_to_stereo(buf_l, buf_r, start_s, samples, gain=1.0, pan=0.0):
    i0 = int(round(start_s * SR))
    lg = gain * math.cos((pan + 1.0) * math.pi / 4.0) * 1.414
    rg = gain * math.sin((pan + 1.0) * math.pi / 4.0) * 1.414
    n = len(buf_l)
    for k, s in enumerate(samples):
        idx = i0 + k
        if 0 <= idx < n:
            buf_l[idx] += s * lg
            buf_r[idx] += s * rg


def synth_kick(dur=0.22):
    n = int(dur * SR)
    out = [0.0] * n
    phase = 0.0
    for i in range(n):
        t = i / SR
        freq = 48.0 + 110.0 * math.exp(-t * 34.0)
        phase += 2.0 * math.pi * freq / SR
        env = math.exp(-t * 14.0) * (1.0 - math.exp(-t * 400.0))
        out[i] = math.sin(phase) * env
    return out


def synth_hat(dur=0.06, open_hat=False):
    n = int((0.18 if open_hat else dur) * SR)
    out = [0.0] * n
    seed = 1337
    prev = 0.0
    decay = 18.0 if open_hat else 65.0
    for i in range(n):
        seed = (1103515245 * seed + 12345) & 0x7FFFFFFF
        noise = (seed / 0x3FFFFFFF) - 1.0
        hp = noise - prev * 0.85
        prev = noise
        t = i / SR
        out[i] = hp * math.exp(-t * decay)
    return out


def synth_clap(dur=0.14):
    n = int(dur * SR)
    out = [0.0] * n
    seed = 4242
    for i in range(n):
        seed = (1103515245 * seed + 12345) & 0x7FFFFFFF
        noise = (seed / 0x3FFFFFFF) - 1.0
        t = i / SR
        env = math.exp(-t * 24.0) * (1.0 + 0.5 * math.sin(t * 180.0))
        out[i] = noise * env
    return out


def synth_tone(freq, dur, wave_type="sine", att=0.01, rel=0.12):
    n = int(dur * SR)
    out = [0.0] * n
    for i in range(n):
        t = i / SR
        env = min(1.0, t / max(1e-4, att)) * min(1.0, max(0.0, (dur - t) / max(1e-4, rel)))
        ph = 2.0 * math.pi * freq * t
        if wave_type == "sine":
            val = math.sin(ph)
        elif wave_type == "warm":
            val = 0.7 * math.sin(ph) + 0.25 * math.sin(2 * ph) + 0.08 * math.sin(3 * ph)
        elif wave_type == "bell":
            val = math.sin(ph) * math.exp(-t * 5.0) + 0.35 * math.sin(2.0 * ph) * math.exp(-t * 9.0)
        else:
            val = math.sin(ph) + 0.3 * math.sin(3 * ph)
        out[i] = val * env
    return out


def synth_whoosh(dur=0.32):
    n = int(dur * SR)
    out = [0.0] * n
    seed = 9876
    lp = 0.0
    for i in range(n):
        seed = (1103515245 * seed + 12345) & 0x7FFFFFFF
        noise = (seed / 0x3FFFFFFF) - 1.0
        t = i / SR
        u = t / dur
        env = math.sin(math.pi * u) ** 1.6
        alpha = 0.03 + 0.22 * math.sin(math.pi * u)
        lp = lp + alpha * (noise - lp)
        out[i] = lp * env
    return out


def synth_pop():
    n = int(0.11 * SR)
    out = [0.0] * n
    phase = 0.0
    for i in range(n):
        t = i / SR
        freq = 320.0 + 520.0 * math.exp(-t * 45.0)
        phase += 2.0 * math.pi * freq / SR
        out[i] = math.sin(phase) * math.exp(-t * 32.0)
    return out


def synth_chime(base_freq=880.0):
    out = [0.0] * int(0.65 * SR)
    for mult, g in ((1.0, 0.5), (1.25, 0.35), (1.5, 0.4), (2.0, 0.25)):
        t_seg = synth_tone(base_freq * mult, 0.65, "bell", att=0.005, rel=0.45)
        for i, v in enumerate(t_seg):
            out[i] += v * g
    return out


def midi_to_hz(m):
    return 440.0 * (2.0 ** ((m - 69) / 12.0))


def generate_audio(brief_path, out_path):
    with open(brief_path, "r", encoding="utf-8") as f:
        brief = json.load(f)

    dur = float(brief.get("durationSeconds", 60))
    fps = float(brief.get("fps", 30))
    bpm = float(brief.get("bpm", 120))
    scenes = brief.get("scenes", [])

    n_samples = int(dur * SR)
    buf_l = [0.0] * n_samples
    buf_r = [0.0] * n_samples

    beat_s = 60.0 / bpm
    total_beats = int(dur / beat_s)

    kick = synth_kick()
    hat_c = synth_hat(open_hat=False)
    hat_o = synth_hat(open_hat=True)
    clap = synth_clap()
    whoosh = synth_whoosh()
    pop = synth_pop()
    chime_hi = synth_chime(880.0)
    chime_mid = synth_chime(659.25)

    # Upbeat C-major commercial progression: C -> G -> Am -> F (MIDI roots)
    chords = [
        (48, [60, 64, 67, 72]),
        (43, [59, 62, 67, 71]),
        (45, [57, 60, 64, 69]),
        (41, [57, 60, 65, 69]),
    ]

    for b in range(total_beats):
        t = b * beat_s
        bar = (b // 4) % 4
        beat_in_bar = b % 4
        bass_midi, chord_notes = chords[bar]

        # Drums (kick on 1 & 3, clap on 2 & 4, off-beat hats)
        if beat_in_bar in (0, 2):
            add_mono_to_stereo(buf_l, buf_r, t, kick, gain=0.42, pan=0.0)
        if beat_in_bar in (1, 3):
            add_mono_to_stereo(buf_l, buf_r, t, clap, gain=0.18, pan=0.05)

        add_mono_to_stereo(buf_l, buf_r, t, hat_c, gain=0.08, pan=-0.2)
        add_mono_to_stereo(buf_l, buf_r, t + beat_s * 0.5, hat_o if beat_in_bar == 3 else hat_c, gain=0.10, pan=0.2)

        # Bouncy bass
        bass = synth_tone(midi_to_hz(bass_midi), beat_s * 0.85, "warm", att=0.01, rel=0.12)
        add_mono_to_stereo(buf_l, buf_r, t, bass, gain=0.22, pan=0.0)
        if beat_in_bar in (1, 3):
            bass_oct = synth_tone(midi_to_hz(bass_midi + 12), beat_s * 0.4, "warm", att=0.008, rel=0.08)
            add_mono_to_stereo(buf_l, buf_r, t + beat_s * 0.5, bass_oct, gain=0.15, pan=0.0)

        # Bright chord stabs on beat 0 & 2.5
        if beat_in_bar == 0:
            for idx, m in enumerate(chord_notes):
                pad = synth_tone(midi_to_hz(m), beat_s * 2.2, "warm", att=0.03, rel=0.4)
                add_mono_to_stereo(buf_l, buf_r, t, pad, gain=0.075, pan=(idx - 1.5) * 0.25)

        # Cheerful marimba/bell arpeggio on 8th notes
        arp1 = synth_tone(midi_to_hz(chord_notes[beat_in_bar % len(chord_notes)] + 12), beat_s * 0.45, "bell", att=0.004, rel=0.2)
        arp2 = synth_tone(midi_to_hz(chord_notes[(beat_in_bar + 1) % len(chord_notes)] + 12), beat_s * 0.45, "bell", att=0.004, rel=0.2)
        add_mono_to_stereo(buf_l, buf_r, t, arp1, gain=0.11, pan=-0.3)
        add_mono_to_stereo(buf_l, buf_r, t + beat_s * 0.5, arp2, gain=0.10, pan=0.3)

    # Frame-accurate SFX synced to scene transitions
    for sc in scenes:
        sf = float(sc.get("startFrame", 0))
        t_sc = sf / fps
        sid = sc.get("id", "")
        if sf > 0:
            add_mono_to_stereo(buf_l, buf_r, max(0.0, t_sc - 0.12), whoosh, gain=0.28, pan=-0.15)
        if sid in ("product-reveal", "brand-lockup"):
            add_mono_to_stereo(buf_l, buf_r, t_sc + 0.15, chime_hi, gain=0.26, pan=0.1)
        elif sid in ("product-closeup", "visual-feature"):
            add_mono_to_stereo(buf_l, buf_r, t_sc + 0.20, pop, gain=0.32, pan=0.0)
        elif sid == "end-card":
            add_mono_to_stereo(buf_l, buf_r, t_sc + 0.05, chime_mid, gain=0.30, pan=0.0)

    # Smooth fade-in (0.15s) and fade-out (0.8s) + soft limiter
    fade_in = int(0.15 * SR)
    fade_out = int(0.8 * SR)
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)

    raw = bytearray()
    for i in range(n_samples):
        g = 1.0
        if i < fade_in:
            g *= i / max(1, fade_in)
        if i >= n_samples - fade_out:
            g *= (n_samples - 1 - i) / max(1, fade_out)
        l = math.tanh(buf_l[i] * g * 0.95)
        r = math.tanh(buf_r[i] * g * 0.95)
        raw += struct.pack("<hh", int(clamp(l) * 32767), int(clamp(r) * 32767))

    with wave.open(out_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(raw)

    print(f"Generated beat-synced soundtrack & SFX: {out_path} ({dur:.1f}s @ {bpm:.0f} BPM)")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--brief", default="ads/sunnysip-demo/ad-brief.json")
    ap.add_argument("--out", default="public/audio/soundtrack.wav")
    args = ap.parse_args()
    generate_audio(args.brief, args.out)
