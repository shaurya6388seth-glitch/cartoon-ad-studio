#!/usr/bin/env python3
"""
Zero-API-Key End-to-End Gemini Neon Ad Pipeline for Ad Studio.

Opens Gemini directly in Chrome via Neon Pipeline (`cli.py`, no API key):
  1. Deep-scrapes the target website (URL, icon/logo, workflow, features, colors, hero screenshot)
     using Playwright into `ads/<slug>/website_dossier.json`.
  2. Sends the full website dossier + icon + hero screenshot to Gemini Neon (`--model neon`)
     to design a visually unified, creative multi-clip storyboard (N x 10s clips) with strict
     continuity across every 10-second segment.
  3. Generates Clip 1..N sequentially via Neon `--video`, extracting the exact final frame
     (`last_XX.png`) of Clip N and feeding it into Clip N+1 so the 10s -> 20s -> 30s ad flows
     as one continuous, unbroken commercial.
  4. Combines clips incrementally, applies optional `--deflicker`, and normalizes audio to -14 LUFS.
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path
from urllib.parse import urljoin, urlparse

NEON_PY = "/home/shaurya/Documents/Neon pipeline/venv/bin/python3"
NEON_CLI = "/home/shaurya/Documents/Neon pipeline/cli.py"


def slugify(url: str) -> str:
    host = urlparse(url).netloc.replace("www.", "")
    return re.sub(r"[^a-z0-9]+", "-", host.lower()).strip("-") or "brand-ad"


def run(cmd: list[str]) -> None:
    print("+", " ".join(cmd), flush=True)
    subprocess.run(cmd, check=True)


def deep_scrape_website(url: str, slug: str, out_dir: Path) -> dict:
    from playwright.sync_api import sync_playwright

    shot_dir = Path("public/screenshots") / slug
    shot_dir.mkdir(parents=True, exist_ok=True)
    hero_path = shot_dir / "hero.png"
    full_path = shot_dir / "fullpage.png"
    icon_path = shot_dir / "brand_icon.png"

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.goto(url, wait_until="networkidle", timeout=35000)
        page.wait_for_timeout(1200)
        page.screenshot(path=str(hero_path), full_page=False)
        page.screenshot(path=str(full_path), full_page=True)

        data = page.evaluate("""() => {
            const metaDesc = document.querySelector('meta[name="description"]')?.content || '';
            const h1 = document.querySelector('h1')?.innerText?.trim() || '';
            const headings = Array.from(document.querySelectorAll('h1, h2, h3'))
                .slice(0, 14).map(e => e.innerText.trim()).filter(Boolean);
            const buttons = Array.from(document.querySelectorAll('a, button'))
                .slice(0, 12).map(e => e.innerText.trim()).filter(Boolean);
            const iconEl = document.querySelector('link[rel*="icon"]') || document.querySelector('link[rel="apple-touch-icon"]');
            const iconHref = iconEl ? iconEl.getAttribute('href') : '';
            const bodyStyle = getComputedStyle(document.body);
            const primaryBtn = document.querySelector('a[href], button');
            const btnStyle = primaryBtn ? getComputedStyle(primaryBtn) : null;
            return {
                title: document.title,
                metaDesc,
                h1,
                headings,
                buttons,
                iconHref,
                bgColor: bodyStyle.backgroundColor,
                textColor: bodyStyle.color,
                accentColor: btnStyle ? btnStyle.backgroundColor : '',
                fullText: document.body.innerText.slice(0, 6000)
            };
        }""")
        browser.close()

    # Best-effort download of website icon
    saved_icon = None
    if data.get("iconHref"):
        icon_url = urljoin(url, data["iconHref"])
        try:
            ext = Path(urlparse(icon_url).path).suffix or ".png"
            target_icon = shot_dir / f"brand_icon{ext}"
            urllib.request.urlretrieve(icon_url, target_icon)
            saved_icon = str(target_icon)
        except Exception:
            saved_icon = None

    dossier = {
        "url": url,
        "slug": slug,
        "title": data["title"],
        "metaDescription": data["metaDesc"],
        "headline": data["h1"],
        "headings": data["headings"],
        "ctaButtons": data["buttons"],
        "colors": {
            "background": data["bgColor"],
            "text": data["textColor"],
            "accent": data["accentColor"],
        },
        "heroScreenshot": str(hero_path),
        "fullPageScreenshot": str(full_path),
        "brandIcon": saved_icon,
        "pageContent": data["fullText"],
    }
    dossier_path = out_dir / "website_dossier.json"
    dossier_path.write_text(json.dumps(dossier, indent=2) + "\n", encoding="utf-8")
    print(f"Saved deep website dossier -> {dossier_path}")
    return dossier


def extract_json_from_markdown(text: str) -> dict:
    match = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.DOTALL)
    raw = match.group(1) if match else text.strip()
    start = raw.find("{")
    end = raw.rfind("}")
    if start != -1 and end != -1:
        raw = raw[start : end + 1]
    return json.loads(raw)


def plan_ad_with_neon(dossier: dict, num_clips: int | None, out_dir: Path, aspect: str) -> dict:
    plan_md = out_dir / "neon_storyboard_raw.md"
    dossier_file = out_dir / "website_dossier.json"
    clip_rule = (
        f"exactly {num_clips} x 10-second clips ({num_clips * 10}s total)"
        if num_clips
        else "the optimal number of 10-second clips (between 2 and 4 clips, i.e. 20s to 40s total—you decide what fits this website best)"
    )
    prompt = f"""You are the Creative Ad Director & Continuity Architect.
Inspect the attached website dossier (`website_dossier.json`) and hero screenshot (`hero.png`) for: {dossier['url']}.
Understand EVERY detail of this website: what it does, its brand icon/style, its exact user workflow, its core features, and why people need it.

Design a clean, beautiful, high-converting {aspect} commercial advertisement using {clip_rule}.
Focus on relatable everyday situations viewers immediately connect with (e.g. sharing Aadhaar/PAN for rent, job onboarding, or bank KYC on WhatsApp/email—never abstract jargon). Keep typography crisp, modern, and legible with rich, harmonious brand-colored studio backgrounds and zero visual clutter.
CRITICAL CONTINUITY RULE:
Because the ad is generated in sequential 10-second clips (where Clip N+1 continues directly from the exact final frame of Clip N), ALL clips MUST share ONE unified visual world, color palette, lighting, camera style, and UI motif—NEVER reset the scene or look like separate unrelated videos after 10 seconds!

Output ONLY a single JSON object inside ```json ... ``` fences with this exact structure:
{{
  "brandName": "...",
  "adGoal": "...",
  "style_lock": "Exact visual style, color palette, lighting, typography, and motion rules to preserve across every 10s clip",
  "clips": [
    {{
      "clip_index": 1,
      "durationSeconds": 10,
      "beat": "Hook / Problem & Brand Reveal",
      "prompt": "Detailed 10s visual prompt with dynamic animations, kinetic callouts, swipes/zooms, and exact ending frame pose/layout so Clip 2 continues seamlessly",
      "transition_to_next": "Exact visual bridge at second 10.0"
    }}
  ]
}}"""

    cmd = [
        NEON_PY, NEON_CLI,
        "--model", "neon",
        "--new-chat",
        "--timeout", "240",
        "--file", str(dossier_file),
        "--output", str(plan_md),
        "--prompt", prompt,
    ]
    run(cmd)
    raw_text = plan_md.read_text(encoding="utf-8")
    storyboard = extract_json_from_markdown(raw_text)
    sb_path = out_dir / "neon_ad_storyboard.json"
    sb_path.write_text(json.dumps(storyboard, indent=2) + "\n", encoding="utf-8")
    print(f"Saved Neon storyboard -> {sb_path}")
    return storyboard


def extract_last_frame(video_path: str, out_png: str) -> None:
    run([
        "ffmpeg", "-y", "-sseof", "-0.08", "-i", video_path,
        "-update", "1", "-q:v", "1", out_png,
    ])


def append_clip(combined_so_far: str, new_clip: str, out_path: str, is_first: bool) -> None:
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


def generate_continuous_ad(
    storyboard: dict,
    dossier: dict,
    slug: str,
    video_model: str,
    deflicker: bool,
) -> Path:
    work_dir = Path("output/neon-chain") / slug
    work_dir.mkdir(parents=True, exist_ok=True)
    final_dir = Path("output/final")
    final_dir.mkdir(parents=True, exist_ok=True)
    final_mp4 = final_dir / f"{slug}-neon-ad.mp4"
    running_combined = str(work_dir / "combined_running.mp4")

    style_lock = storyboard.get("style_lock", "")
    clips = storyboard.get("clips", [])
    prev_clip_path = None

    for idx, clip in enumerate(clips, start=1):
        dur = int(clip.get("durationSeconds", 10))
        clip_path = str(work_dir / f"clip_{idx:02d}.mp4")

        cmd = [NEON_PY, NEON_CLI, "--model", video_model, "--new-chat"]
        if prev_clip_path:
            prompt = (
                f"Watch the attached {dur}-second video clip carefully. Generate the next {dur}-second video clip "
                "continuing DIRECTLY and SEAMLESSLY from the exact ending of the attached video clip. "
                "Do NOT cut, reset the scene, or change the visual style, colors, typography, or subject. "
                f"Style Lock: {style_lock}. Next Script & Action: {clip['prompt']}"
            )
            cmd.extend(["--video", prompt, "--file", prev_clip_path])
        else:
            prompt = (
                f"Generate a {dur}-second creative advertisement clip for {storyboard.get('brandName', slug)}. "
                f"Style Lock: {style_lock}. Script & Action: {clip['prompt']}"
            )
            cmd.extend(["--video", prompt])
            ref_img = dossier.get("heroScreenshot")
            if ref_img and os.path.exists(ref_img):
                cmd.extend(["--file", ref_img])

        cmd.extend(["--output", clip_path])
        run(cmd)

        prev_clip_path = clip_path

        clip_to_append = clip_path
        if idx > 1:
            trimmed = str(work_dir / f"clip_{idx:02d}_trim.mp4")
            run([
                "ffmpeg", "-y", "-i", clip_path,
                "-vf", "select='gte(n\\,1)',setpts=PTS-STARTPTS",
                "-af", "asetpts=PTS-STARTPTS",
                "-c:v", "libx264", "-preset", "fast", "-crf", "16",
                "-c:a", "aac", trimmed,
            ])
            clip_to_append = trimmed

        append_clip(running_combined, clip_to_append, running_combined, is_first=(idx == 1))
        print(f"Combined {idx}/{len(clips)} -> {running_combined}", flush=True)

    pre_norm = str(work_dir / "pre_norm.mp4")
    if deflicker:
        finish_py = Path(__file__).resolve().parent / "finish.py"
        run([sys.executable, str(finish_py), running_combined, pre_norm, "--deflicker", "--bloom", "0.04", "--grain", "0.003"])
    else:
        shutil.copyfile(running_combined, pre_norm)

    # Normalize audio to -14 LUFS social standard
    try:
        run([
            "ffmpeg", "-y", "-i", pre_norm,
            "-c:v", "copy",
            "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
            "-c:a", "aac", "-b:a", "192k",
            str(final_mp4),
        ])
    except subprocess.CalledProcessError:
        shutil.copyfile(pre_norm, final_mp4)

    print(f"Final continuous Neon ad ready -> {final_mp4}")
    return final_mp4


def main() -> None:
    ap = argparse.ArgumentParser(description="Zero-API-key Gemini Neon end-to-end website-to-ad pipeline.")
    ap.add_argument("--url", required=True, help="Target website URL to advertise")
    ap.add_argument("--slug", help="Optional project slug")
    ap.add_argument("--clips", type=int, default=None, help="Optional fixed number of 10s clips (default: Neon auto-decides 2-4 clips)")
    ap.add_argument("--aspect", default="9:16", choices=["9:16", "16:9", "1:1", "4:5"])
    ap.add_argument("--video-model", default="hydrogen", choices=["neon", "hydrogen", "carbon", "auto"],
                    help="Gemini Neon CLI model for --video clip generation (default: hydrogen)")
    ap.add_argument("--deflicker", action="store_true", help="Apply finish.py deflicker + bloom/grain")
    ap.add_argument("--plan-only", action="store_true", help="Stop after scraping & generating Neon storyboard")
    args = ap.parse_args()

    slug = args.slug or slugify(args.url)
    out_dir = Path("ads") / slug
    out_dir.mkdir(parents=True, exist_ok=True)

    dossier = deep_scrape_website(args.url, slug, out_dir)
    storyboard = plan_ad_with_neon(dossier, args.clips, out_dir, args.aspect)
    if args.plan_only:
        print("Plan-only mode complete.")
        return

    generate_continuous_ad(storyboard, dossier, slug, args.video_model, args.deflicker)


if __name__ == "__main__":
    main()
