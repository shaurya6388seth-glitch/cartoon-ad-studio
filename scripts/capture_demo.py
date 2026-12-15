#!/usr/bin/env python3
"""
Universal Live Browser Trial & UI Screenshot Cropper for Ad Studio.
Opens any target URL in Chromium, runs optional interactive trial steps
(click, upload, select, wait), captures full screenshots, and crops clean
UI regions into `public/screenshots/<slug>/` for Remotion compositions.
"""
import argparse
import json
import os
from pathlib import Path
from PIL import Image


def crop_image(src_path: str, dst_path: str, box: tuple[float, float, float, float]) -> None:
    """Crop an image using normalized (left, top, right, bottom) ratios in [0, 1]."""
    img = Image.open(src_path)
    w, h = img.size
    left = int(round(box[0] * w))
    top = int(round(box[1] * h))
    right = int(round(box[2] * w))
    bottom = int(round(box[3] * h))
    cropped = img.crop((left, top, right, bottom))
    os.makedirs(os.path.dirname(dst_path), exist_ok=True)
    cropped.save(dst_path, optimize=True)
    print(f"Cropped {src_path} -> {dst_path} ({cropped.size[0]}x{cropped.size[1]})")


def run_capture(config_path: str) -> None:
    from playwright.sync_api import sync_playwright

    with open(config_path, "r", encoding="utf-8") as f:
        cfg = json.load(f)

    slug = cfg["slug"]
    out_dir = Path("public/screenshots") / slug
    out_dir.mkdir(parents=True, exist_ok=True)
    viewport = cfg.get("viewport", {"width": 1440, "height": 900})

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport=viewport)

        for step in cfg.get("steps", []):
            action = step["action"]
            if action == "goto":
                page.goto(step["url"], wait_until="networkidle")
            elif action == "wait":
                page.wait_for_timeout(int(step.get("ms", 1000)))
            elif action == "click":
                page.locator(step["selector"]).first.click()
            elif action == "upload":
                with page.expect_file_chooser() as fc:
                    page.locator(step["selector"]).first.click()
                fc.value.set_files(step["files"])
            elif action == "screenshot":
                raw_path = str(out_dir / step["filename"])
                page.screenshot(path=raw_path, full_page=bool(step.get("fullPage", False)))
                print(f"Captured {raw_path}")
                if "crop" in step:
                    crop_name = step.get("cropFilename", f"crop-{step['filename']}")
                    crop_image(raw_path, str(out_dir / crop_name), tuple(step["crop"]))

        browser.close()


def main() -> None:
    parser = argparse.ArgumentParser(description="Capture & crop live browser trials for Ad Studio.")
    parser.add_argument("--config", help="Path to capture config JSON")
    parser.add_argument("--crop", nargs=6, metavar=("SRC", "DST", "L", "T", "R", "B"),
                        help="Crop an existing screenshot using normalized ratios 0..1")
    args = parser.parse_args()

    if args.crop:
        src, dst, l, t, r, b = args.crop
        crop_image(src, dst, (float(l), float(t), float(r), float(b)))
    elif args.config:
        run_capture(args.config)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
