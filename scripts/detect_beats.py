#!/usr/bin/env python3
"""Beat-grid & reliability detector for Ad Studio.
Outputs beatFrames, downbeatFrames, backbeatFrames, and a reliability verdict,
and optionally injects `beatGrid` and beat-snapped scene timings into ad-brief.json."""
import argparse
import json
from pathlib import Path
import numpy as np


def detect_with_librosa(audio_path: Path, fps: int) -> dict:
    import librosa

    y, sr = librosa.load(str(audio_path), sr=22050, mono=True)
    tempo, beat_frames_audio = librosa.beat.beat_track(y=y, sr=sr, units="time")
    bpm = float(np.atleast_1d(tempo)[0])
    times = np.asarray(beat_frames_audio, dtype=np.float64)
    if len(times) < 4:
        return {
            "bpm": round(bpm or 120.0, 2),
            "verdict": "unreliable",
            "beatFrames": [],
            "downbeatFrames": [],
            "backbeatFrames": [],
        }
    intervals = np.diff(times)
    cv = float(np.std(intervals) / max(1e-6, np.mean(intervals)))
    verdict = "reliable" if cv < 0.06 else ("moderate" if cv < 0.14 else "unreliable")
    beat_frames = [int(round(t * fps)) for t in times]
    downbeats = [beat_frames[i] for i in range(0, len(beat_frames), 4)]
    backbeats = [beat_frames[i] for i in range(1, len(beat_frames), 2)]
    return {
        "bpm": round(bpm, 2),
        "verdict": verdict,
        "beatFrames": beat_frames,
        "downbeatFrames": downbeats,
        "backbeatFrames": backbeats,
    }


def snap_scenes_to_backbeats(scenes: list[dict], backbeats: list[int], tolerance_frames: int = 12) -> list[dict]:
    if not backbeats or len(scenes) < 2:
        return scenes
    total = sum(s["durationFrames"] for s in scenes)
    starts = [0]
    for s in scenes[1:]:
        target = s["startFrame"]
        nearest = min(backbeats, key=lambda b: abs(b - target))
        snapped = nearest if abs(nearest - target) <= tolerance_frames else target
        starts.append(max(starts[-1] + 30, snapped))
    for i, s in enumerate(scenes):
        s["startFrame"] = starts[i]
        next_start = starts[i + 1] if i + 1 < len(starts) else total
        s["durationFrames"] = max(30, next_start - starts[i])
    return scenes


def main() -> None:
    parser = argparse.ArgumentParser(description="Detect musical beats and sync ad-brief.json.")
    parser.add_argument("--audio", required=True, help="Path to WAV/MP3 audio file")
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--brief", help="Optional path to ad-brief.json to update in place")
    parser.add_argument("--snap-scenes", action="store_true", help="Snap scene boundaries to backbeats")
    parser.add_argument("--out", help="Optional JSON output path")
    args = parser.parse_args()

    grid = detect_with_librosa(Path(args.audio), args.fps)
    print(f"Detected BPM={grid['bpm']} | verdict={grid['verdict']} | beats={len(grid['beatFrames'])}")

    if args.out:
        Path(args.out).write_text(json.dumps(grid, indent=2), encoding="utf-8")

    if args.brief:
        brief_path = Path(args.brief)
        brief = json.loads(brief_path.read_text(encoding="utf-8"))
        brief["bpm"] = round(grid["bpm"])
        brief["beatGrid"] = grid
        if args.snap_scenes and grid["verdict"] != "unreliable":
            brief["scenes"] = snap_scenes_to_backbeats(brief["scenes"], grid["backbeatFrames"])
            print("Snapped scene boundaries to backbeats.")
        brief_path.write_text(json.dumps(brief, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
