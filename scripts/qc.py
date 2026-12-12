#!/usr/bin/env python3
"""
Automated video QC adapted from keep-warm (src/qc.py).
Checks any MP4 for:
  - Total frame count & duration
  - Isolated hot pixels / artifact spikes
  - Pure-white clipped pixels
  - Near-duplicate / frozen frames
  - Unexpected brightness/structure pops
"""
import sys, numpy as np

try:
    import cv2
except ImportError:
    print("Missing opencv-python-headless / cv2.", file=sys.stderr)
    sys.exit(1)


def main():
    if len(sys.argv) < 2:
        print("Usage: python3 scripts/qc.py <video.mp4>", file=sys.stderr)
        sys.exit(1)

    path = sys.argv[1]
    cap = cv2.VideoCapture(path)
    if not cap.isOpened():
        print(f"Cannot open {path}", file=sys.stderr)
        sys.exit(1)

    means, hots, clips, thumbs = [], [], [], []
    while True:
        ok, bgr = cap.read()
        if not ok:
            break
        x = bgr.astype(np.float32) / 255.0
        g = x.mean(-1)
        med = cv2.medianBlur((g * 255).astype(np.uint8), 5).astype(np.float32) / 255.0
        hots.append(int(((g - med) > 0.45).sum()))
        clips.append(int((x >= 0.998).all(-1).sum()))
        means.append(float(g.mean()))
        thumbs.append(cv2.resize(g, (240, 135), interpolation=cv2.INTER_AREA))
    cap.release()

    if not means:
        print("No frames read!", file=sys.stderr)
        sys.exit(1)

    m = np.array(means)
    hot = np.array(hots)
    clip = np.array(clips)
    diff = np.array([0.0] + [np.abs(thumbs[i] - thumbs[i - 1]).mean() * 255 for i in range(1, len(thumbs))])
    dups = [i + 1 for i in range(1, len(thumbs)) if diff[i] < 0.02 and m[i] > 0.01]
    pops = []
    for i in range(2, len(thumbs) - 1):
        nb = (diff[i - 1] + diff[i + 1]) / 2
        if diff[i] > 3.5 * nb + 2.5:
            pops.append((i + 1, round(float(diff[i]), 2), round(float(nb), 2)))

    print(f"QC Report: {path}")
    print(f"  frames: {len(means)} | mean brightness min/max: {m.min():.3f} / {m.max():.3f}")
    print(f"  isolated hot pixels/frame: median {int(np.median(hot))} max {int(hot.max())}")
    print(f"  pure-white clipped pixels: max {int(clip.max())}")
    print(f"  near-duplicate frames ({len(dups)}): {dups[:10]}")
    print(f"  brightness pops ({len(pops)}): {pops[:10]}")


if __name__ == "__main__":
    main()
