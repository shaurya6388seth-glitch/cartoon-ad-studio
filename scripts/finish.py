#!/usr/bin/env python3
"""
Post-production finishing CLI adapted from keep-warm (src/final.py & src/comp.py).
Works on any MP4 (Remotion, AI-generated 2D/3D video, etc.) without Blender or GPU:
  - Optional optical-flow temporal anti-flicker (kills AI/render shimmer)
  - Optional multi-scale veiling bloom
  - Optional filmic vignette + luma-aware film grain
  - Broadcast bt709 H.264 FFmpeg export
"""
import argparse, os, subprocess, sys
import numpy as np

try:
    import cv2
except ImportError:
    print("Missing opencv-python-headless / cv2. Install with: pip install opencv-python-headless numpy", file=sys.stderr)
    sys.exit(1)


def enc(x): return np.log2(np.maximum(x, 0) * 64 + 1) / 8.0
def dec(y): return (np.exp2(y * 8.0) - 1) / 64


def gray8(e):
    g = (e * np.array([0.2126, 0.7152, 0.0722], np.float32)).sum(-1)
    return np.clip(g * 330, 0, 255).astype(np.uint8)


def stabilise(prev, cur, nxt, sigma=0.016, w_n=0.55):
    e0 = enc(cur)
    g0 = gray8(e0)
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
    acc = e0.copy()
    ws = np.ones(e0.shape[:2] + (1,), np.float32)
    h, w = g0.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    for nb in (prev, nxt):
        if nb is None:
            continue
        e = enc(nb)
        fl = dis.calc(g0, gray8(e), None)
        wv = cv2.remap(e, xx + fl[..., 0], yy + fl[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        mag = np.linalg.norm(fl, axis=2)
        d = cv2.GaussianBlur(np.abs(wv - e0).max(-1), (0, 0), 1.3)
        wt = (w_n * np.exp(-(d / sigma) ** 2) * np.clip(1.4 - mag / 22.0, 0, 1))[..., None].astype(np.float32)
        acc += wv * wt
        ws += wt
    return np.clip(dec(acc / ws), 0, 1)


def bloom(x, amt=0.06):
    if amt <= 0:
        return x
    h, w = x.shape[:2]
    acc = np.zeros_like(x)
    tw = 0.0
    base = cv2.resize(x, (max(1, w // 2), max(1, h // 2)), interpolation=cv2.INTER_AREA)
    for sig, wt in ((2.0, 0.34), (6.0, 0.26), (16.0, 0.20), (42.0, 0.13)):
        k = max(1, int(sig / 8))
        small = cv2.resize(base, (max(1, base.shape[1] // k), max(1, base.shape[0] // k)), interpolation=cv2.INTER_AREA) if k > 1 else base
        b = cv2.GaussianBlur(small, (0, 0), sig / k, borderType=cv2.BORDER_REFLECT)
        acc += wt * cv2.resize(b, (w, h), interpolation=cv2.INTER_CUBIC)
        tw += wt
    return np.clip(x * (1 - amt) + (acc / tw) * amt, 0, 1)


def grain(y, idx, amt=0.0045):
    if amt <= 0:
        return y
    h, w = y.shape[:2]
    r = np.random.default_rng(1000 + idx)
    n = r.normal(size=(h, w, 1)).astype(np.float32) * 0.75 + r.normal(size=(h, w, 3)).astype(np.float32) * 0.25
    n = cv2.GaussianBlur(n, (0, 0), 0.55) * 1.4
    l = y.mean(-1, keepdims=True)
    return np.clip(y + n * amt * (0.35 + 1.3 * np.sqrt(np.clip(l * (1 - l), 0, 1))), 0, 1)


def main():
    ap = argparse.ArgumentParser(description="Finish an MP4 with anti-flicker, bloom, and grain.")
    ap.add_argument("input", help="Input MP4 path")
    ap.add_argument("output", help="Output MP4 path")
    ap.add_argument("--deflicker", action="store_true", help="Apply optical-flow temporal de-flicker")
    ap.add_argument("--bloom", type=float, default=0.04, help="Multi-scale bloom amount (default 0.04)")
    ap.add_argument("--grain", type=float, default=0.003, help="Film grain amount (default 0.003)")
    args = ap.parse_args()

    cap = cv2.VideoCapture(args.input)
    if not cap.isOpened():
        print(f"Cannot open {args.input}", file=sys.stderr)
        sys.exit(1)

    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

    cmd = [
        "ffmpeg", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24",
        "-s", f"{w}x{h}", "-r", str(fps), "-i", "-",
        "-i", args.input, "-map", "0:v:0", "-map", "1:a?",
        "-c:v", "libx264", "-preset", "medium", "-crf", "16",
        "-pix_fmt", "yuv420p", "-colorspace", "bt709",
        "-color_primaries", "bt709", "-color_trc", "bt709",
        "-c:a", "copy", "-movflags", "+faststart", args.output,
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)

    frames = []
    idx = 0
    while True:
        ok, bgr = cap.read()
        if not ok:
            break
        rgb = bgr[..., ::-1].astype(np.float32) / 255.0
        if args.deflicker:
            frames.append(rgb)
            if len(frames) == 3:
                out = stabilise(frames[0], frames[1], frames[2])
                out = grain(bloom(out, args.bloom), idx, args.grain)
                proc.stdin.write((np.clip(out[..., ::-1] * 255 + 0.5, 0, 255).astype(np.uint8)).tobytes())
                idx += 1
                frames.pop(0)
        else:
            out = grain(bloom(rgb, args.bloom), idx, args.grain)
            proc.stdin.write((np.clip(out[..., ::-1] * 255 + 0.5, 0, 255).astype(np.uint8)).tobytes())
            idx += 1

    if args.deflicker and frames:
        for i, cur in enumerate(frames):
            prv = frames[i - 1] if i > 0 else None
            nxt = frames[i + 1] if i + 1 < len(frames) else None
            out = stabilise(prv, cur, nxt)
            out = grain(bloom(out, args.bloom), idx, args.grain)
            proc.stdin.write((np.clip(out[..., ::-1] * 255 + 0.5, 0, 255).astype(np.uint8)).tobytes())
            idx += 1

    cap.release()
    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        sys.exit(rc)
    print(f"Finished {idx} frames -> {args.output}")


if __name__ == "__main__":
    main()
