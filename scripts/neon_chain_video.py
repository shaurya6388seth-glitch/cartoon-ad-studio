#!/usr/bin/env python3
"""
Sequential AI Video Clip Continuation Pipeline via Gemini Neon (`cli.py --video`).

Preserves seamless frame-to-frame & character/face continuity across 10s clips:
  1. Uses `--model hydrogen` by default to minimize token usage.
  2. Generates Clip 1 via `cli.py --video` (optionally anchored to `--char-ref`).
  3. Extracts the exact final frame (`last_XX.png`) via FFmpeg.
  4. Feeds `last_XX.png` into Clip N+1's `--video` prompt so it continues
     directly from the exact ending frame & character/face.
  5. Incrementally combines each newly created clip with the running video right
     away (trimming the 1-frame boundary overlap on clips 2..N), so `--final`
     is always combined automatically.
"""
import argparse, json, os, shutil, subprocess, sys

NEON_PY = "/home/shaurya/Documents/Neon pipeline/venv/bin/python3"
NEON_CLI = "/home/shaurya/Documents/Neon pipeline/cli.py"


def run(cmd):
    print("+", " ".join(cmd), flush=True)
    subprocess.run(cmd, check=True)


def extract_last_frame(video_path, out_png):
    run([
        "ffmpeg", "-y", "-sseof", "-0.08", "-i", video_path,
        "-update", "1", "-q:v", "1", out_png,
    ])


def append_clip(combined_so_far, new_clip, out_path, is_first):
    if is_first:
        shutil.copyfile(new_clip, out_path)
        return
    list_file = out_path + ".concat.txt"
    with open(list_file, "w", encoding="utf-8") as f:
        f.write(f"file '{os.path.abspath(combined_so_far)}'\n")
        f.write(f"file '{os.path.abspath(new_clip)}'\n")
    tmp_out = out_path + ".tmp.mp4"
    run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", list_file,
        "-c:v", "libx264", "-preset", "medium", "-crf", "16",
        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", tmp_out,
    ])
    os.replace(tmp_out, out_path)
    os.remove(list_file)


def main():
    ap = argparse.ArgumentParser(description="Continue sequential 10s Gemini video clips from exact ending frames.")
    ap.add_argument("--storyboard", required=True, help="JSON file with list of {prompt, durationSeconds} objects")
    ap.add_argument("--model", default="hydrogen", choices=["hydrogen", "neon", "carbon", "auto"], help="Neon CLI model (default: hydrogen)")
    ap.add_argument("--char-ref", default=None, help="Optional character/face reference image")
    ap.add_argument("--out-dir", default="output/neon-chain", help="Working directory")
    ap.add_argument("--final", default="output/final/pagefort-neon-ad.mp4", help="Final combined MP4")
    ap.add_argument("--deflicker", action="store_true", help="Run scripts/finish.py --deflicker on final video")
    args = ap.parse_args()

    with open(args.storyboard, "r", encoding="utf-8") as f:
        clips = json.load(f)

    os.makedirs(args.out_dir, exist_ok=True)
    os.makedirs(os.path.dirname(os.path.abspath(args.final)), exist_ok=True)

    running_combined = os.path.join(args.out_dir, "combined_running.mp4")
    prev_last_frame = None

    for i, item in enumerate(clips, start=1):
        prompt = item["prompt"] if isinstance(item, dict) else str(item)
        dur = item.get("durationSeconds", 10) if isinstance(item, dict) else 10
        clip_path = os.path.join(args.out_dir, f"clip_{i:02d}.mp4")
        last_png = os.path.join(args.out_dir, f"last_{i:02d}.png")

        cmd = [NEON_PY, NEON_CLI, "--model", args.model]

        if prev_last_frame:
            full_prompt = (
                f"Generate a {dur}-second video clip continuing seamlessly from the exact final frame attached. "
                "Do NOT cut or reset the scene. Keep the exact same character, face, glasses, proportions, "
                "lighting, and camera position from the attached frame, and continue the action: "
                f"{prompt}"
            )
            cmd.extend(["--video", full_prompt, "--file", prev_last_frame])
        else:
            full_prompt = (
                f"Generate a {dur}-second video clip with consistent character and face design throughout: "
                f"{prompt}"
            )
            cmd.extend(["--video", full_prompt])
            if args.char_ref:
                cmd.extend(["--file", args.char_ref])

        cmd.extend(["--output", clip_path])
        run(cmd)

        if not os.path.exists(clip_path):
            print(f"ERROR: Expected clip not created: {clip_path}", file=sys.stderr)
            sys.exit(1)

        extract_last_frame(clip_path, last_png)
        prev_last_frame = last_png

        clip_to_append = clip_path
        if i > 1:
            trimmed = os.path.join(args.out_dir, f"clip_{i:02d}_trim.mp4")
            run([
                "ffmpeg", "-y", "-i", clip_path,
                "-vf", "select='gte(n\\,1)',setpts=PTS-STARTPTS",
                "-af", "asetpts=PTS-STARTPTS",
                "-c:v", "libx264", "-preset", "fast", "-crf", "16",
                "-c:a", "aac", trimmed,
            ])
            clip_to_append = trimmed

        append_clip(running_combined, clip_to_append, running_combined, is_first=(i == 1))
        print(f"Combined clip {i}/{len(clips)} -> {running_combined}", flush=True)

    if args.deflicker:
        finish_py = os.path.join(os.path.dirname(os.path.abspath(__file__)), "finish.py")
        run([sys.executable, finish_py, running_combined, args.final, "--deflicker", "--bloom", "0.04", "--grain", "0.003"])
    else:
        shutil.copyfile(running_combined, args.final)

    print(f"Complete continuous video ready: {args.final}")


if __name__ == "__main__":
    main()
