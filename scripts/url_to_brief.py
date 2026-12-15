#!/usr/bin/env python3
"""URL -> Ad Brief Auto-Scraper & Generator for Ad Studio.
Uses Playwright to inspect a live product/SaaS URL, capture a hero screenshot,
extract brand colors/copy, and synthesize a conversion-ready ads/<slug>/ad-brief.json."""
import argparse
import json
import os
import re
from pathlib import Path
from urllib.parse import urlparse
from dotenv import load_dotenv

load_dotenv()


def slugify(url: str) -> str:
    host = urlparse(url).netloc.replace("www.", "")
    return re.sub(r"[^a-z0-9]+", "-", host.lower()).strip("-") or "brand-ad"


def scrape_site(url: str, slug: str) -> dict:
    from playwright.sync_api import sync_playwright

    shot_dir = Path("public/screenshots") / slug
    shot_dir.mkdir(parents=True, exist_ok=True)
    hero_path = shot_dir / "hero.png"

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.goto(url, wait_until="networkidle", timeout=30000)
        page.wait_for_timeout(1200)
        page.screenshot(path=str(hero_path), full_page=False)
        data = page.evaluate("""() => {
            const metaDesc = document.querySelector('meta[name="description"]')?.content || '';
            const h1 = document.querySelector('h1')?.innerText?.trim() || '';
            const h2s = Array.from(document.querySelectorAll('h2, h3')).slice(0, 6).map(e => e.innerText.trim()).filter(Boolean);
            const ctaBtn = document.querySelector('a[href], button');
            const bg = ctaBtn ? getComputedStyle(ctaBtn).backgroundColor : '';
            return { title: document.title, metaDesc, h1, h2s, ctaBg: bg, text: document.body.innerText.slice(0, 2800) };
        }""")
        browser.close()

    data["heroScreenshot"] = f"screenshots/{slug}/hero.png"
    data["url"] = url
    return data


def generate_brief_with_gemini(scraped: dict, duration_s: int, aspect: str) -> dict:
    from google import genai
    from google.genai import types

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY missing in .env")

    client = genai.Client(api_key=api_key)
    prompt = f"""You are a direct-response performance ad director.
Given this scraped product website data, output ONLY valid JSON matching our AdBrief schema (no markdown fences).
Requirements:
- durationSeconds: {duration_s}, fps: 30, aspectRatio: "{aspect}", adType: "product-promo", showCaptions: true, captionStyle: "hormozi"
- 5 scenes totaling exactly {duration_s * 30} frames using shotRecipe in order:
  1. "hook-bold" (pattern-interrupt pain hook + metric if supported by page)
  2. "problem-split" (3 short pain/solution bullets)
  3. "ui-cursor-demo" (use screenshot: "{scraped['heroScreenshot']}", cursorTarget: {{"x": 0.5, "y": 0.45}})
  4. "bento-grid" (4 verified features from the page)
  5. "cta-hero" (clear CTA using domain)
- Never invent statistics or features not present in the scraped text.
- Palette must contain valid 6-digit hex codes for: skyTop, skyBottom, sun, farHill, midHill, nearGround, primary, secondary, accent, ink, surface, textLight.
- voiceover: {{"enabled": false, "file": null}}, music: {{"enabled": false, "file": null}}.

Scraped site data:
{json.dumps(scraped, indent=2)}"""

    resp = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json"),
    )
    return json.loads(resp.text)


def main() -> None:
    parser = argparse.ArgumentParser(description="Scrape product URL into ads/<slug>/ad-brief.json.")
    parser.add_argument("--url", required=True)
    parser.add_argument("--slug", help="Override brand slug")
    parser.add_argument("--duration", type=int, default=20)
    parser.add_argument("--aspect", default="9:16", choices=["16:9", "9:16", "1:1", "4:5"])
    args = parser.parse_args()

    slug = args.slug or slugify(args.url)
    scraped = scrape_site(args.url, slug)
    brief = generate_brief_with_gemini(scraped, args.duration, args.aspect)

    out_dir = Path("ads") / slug
    out_dir.mkdir(parents=True, exist_ok=True)
    brief_path = out_dir / "ad-brief.json"
    brief_path.write_text(json.dumps(brief, indent=2) + "\n", encoding="utf-8")
    print(f"Generated brief: {brief_path}")


if __name__ == "__main__":
    main()
