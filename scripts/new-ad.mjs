#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const slug = process.argv[2];
if (!slug) {
  console.error("Usage: npm run new-ad -- <ad-slug>");
  process.exit(1);
}

const root = process.cwd();
const templatePath = path.join(root, "ads", "_template", "ad-brief.template.json");
const targetDir = path.join(root, "ads", slug);
const targetBrief = path.join(targetDir, "ad-brief.json");

if (fs.existsSync(targetDir)) {
  console.error(`Directory already exists: ${targetDir}`);
  process.exit(1);
}

fs.mkdirSync(targetDir, { recursive: true });
fs.copyFileSync(templatePath, targetBrief);
console.log(`Created new ad brief at: ${targetBrief}`);
console.log("Edit ad-brief.json, then import it in src/config/adConfig.ts or pass it via props.");
