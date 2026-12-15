#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const getFlag = (name, def = null) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.split("=").slice(1).join("=") : def;
};
const hasFlag = (name) => args.includes(`--${name}`);

const briefPath = getFlag("brief");
if (!briefPath) {
  console.error(
    "Usage: node scripts/render-ad.mjs --brief=ads/<slug>/ad-brief.json [--formats=9:16,1:1,4:5,16:9] [--validate-only] [--stills] [--lufs=-14]"
  );
  process.exit(2);
}

// 1. Validate brief via tsx + Zod before launching Chromium
const validatorCode = `
  import fs from "node:fs";
  import { validateBrief } from "./src/config/briefSchema.ts";
  const raw = JSON.parse(fs.readFileSync(${JSON.stringify(briefPath)}, "utf8"));
  const res = validateBrief(raw);
  for (const w of res.warnings) console.warn("WARN:", w);
  if (!res.ok) {
    console.error("INVALID BRIEF:\\n - " + res.errors.join("\\n - "));
    process.exit(1);
  }
  console.log("Brief valid:", res.data.brandName, "| scenes:", res.data.scenes.length);
`;
execFileSync("npx", ["--yes", "tsx", "-e", validatorCode], { stdio: "inherit" });
if (hasFlag("validate-only")) process.exit(0);

const brief = JSON.parse(fs.readFileSync(briefPath, "utf8"));
const slug = path.basename(path.dirname(path.resolve(briefPath)));
const FORMAT_TO_COMP = {
  "16:9": "UniversalAd-Landscape",
  "9:16": "UniversalAd-Vertical",
  "1:1": "UniversalAd-Square",
  "4:5": "UniversalAd-Feed",
};
const formats = (getFlag("formats") || brief.aspectRatio || "9:16").split(",");

if (hasFlag("stills")) {
  const stillDir = path.join("output", "previews", `${slug}-stills`);
  fs.mkdirSync(stillDir, { recursive: true });
  const compId = FORMAT_TO_COMP[formats[0]] || "UniversalAd-Vertical";
  const propsJson = JSON.stringify({ brief });
  for (const [i, sc] of brief.scenes.entries()) {
    const mid = sc.startFrame + Math.floor(sc.durationFrames / 2);
    const outPng = path.join(stillDir, `scene-${String(i + 1).padStart(2, "0")}-${sc.id}.png`);
    execFileSync(
      "npx",
      ["remotion", "still", "src/index.ts", compId, outPng, `--frame=${mid}`, `--props=${propsJson}`],
      { stdio: "inherit" }
    );
  }
  console.log(`Rendered scene midpoint stills to ${stillDir}`);
  process.exit(0);
}

const lufs = getFlag("lufs", "-14");
fs.mkdirSync(path.join("output", "final"), { recursive: true });
for (const fmt of formats) {
  const compId = FORMAT_TO_COMP[fmt];
  if (!compId) {
    console.error(`Unsupported format: ${fmt}`);
    process.exit(2);
  }
  const safeFmt = fmt.replace(":", "x");
  const rawOut = path.join("output", "final", `${slug}-${safeFmt}-raw.mp4`);
  const finalOut = path.join("output", "final", `${slug}-${safeFmt}.mp4`);
  const propsJson = JSON.stringify({ brief: { ...brief, aspectRatio: fmt } });
  execFileSync(
    "npx",
    [
      "remotion", "render", "src/index.ts", compId, rawOut,
      "--concurrency=1", "--crf=18", `--props=${propsJson}`,
    ],
    { stdio: "inherit" }
  );
  // Normalize audio loudness to -14 LUFS (social standard) if audio stream exists
  try {
    execFileSync(
      "ffmpeg",
      [
        "-y", "-i", rawOut,
        "-c:v", "copy",
        "-af", `loudnorm=I=${lufs}:TP=-1.5:LRA=11`,
        "-c:a", "aac", "-b:a", "192k",
        finalOut,
      ],
      { stdio: "inherit" }
    );
    fs.unlinkSync(rawOut);
  } catch {
    fs.renameSync(rawOut, finalOut);
  }
  console.log(`Delivered: ${finalOut}`);
}
