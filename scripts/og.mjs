#!/usr/bin/env node
// Renders public/og.png (1200x630 share image) from the four final posters in public/media/<repo>/.
// Needs Playwright (resolved from ../_tools). Run through the heavy lock:
//   "$ROOT/_shared/heavy.sh" p5-og node scripts/og.mjs
// Refuses to run while any game still lacks a final poster, so temporary milestone art never ships.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(SITE, "..");
const GAMES = [
  ["crowd-nav-doors", "Shutter Siege", "#3cd3f5"],
  ["godot-platformer-feel", "Coyote Time", "#7be38f"],
  ["webxr-interaction-lab", "Knockdown Alley", "#ff4fb0"],
  ["procgen-balance-sim", "Depths", "#f2b544"],
];

// --preview <file.png>: also accept temporary milestone posters and write somewhere other than public/.
const previewAt = process.argv.indexOf("--preview");
const OUT = previewAt > 0 ? path.resolve(process.argv[previewAt + 1]) : path.join(SITE, "public", "og.png");
const dirs = previewAt > 0 ? ["media", "media-temp"] : ["media"];

const posters = GAMES.map(([slug]) => {
  for (const d of dirs)
    for (const f of ["poster.jpg", "poster.png"]) {
      const p = path.join(SITE, "public", d, slug, f);
      if (fs.existsSync(p)) return p;
    }
  return null;
});
const missing = GAMES.filter((_, i) => !posters[i]).map(([slug]) => slug);
if (missing.length) {
  console.error(`[og] no final poster for: ${missing.join(", ")}; run npm run sync once media exists. Nothing written.`);
  process.exit(1);
}

const tiles = GAMES.map(
  ([, name, accent], i) => `<div class="t" style="--a:${accent}"><img src="${pathToFileURL(posters[i]).href}"><span>${name}</span></div>`,
).join("");
const html = `<!doctype html><html><head><style>
  *{box-sizing:border-box;margin:0}
  body{width:1200px;height:630px;background:#05080d;font-family:-apple-system,"Helvetica Neue",Arial,sans-serif;overflow:hidden;position:relative}
  .g{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:3px}
  .t{position:relative;overflow:hidden}
  .t img{width:100%;height:100%;object-fit:cover;filter:brightness(.85)}
  .t span{position:absolute;right:12px;bottom:10px;padding:4px 10px;border-radius:4px;background:rgba(5,8,13,.75);color:#e6edf3;font:600 15px/1.2 Menlo,monospace}
  .t span::before{content:"";display:inline-block;width:9px;height:9px;border-radius:2px;background:var(--a);margin-right:8px}
  .s{position:absolute;inset:0;background:linear-gradient(90deg,rgba(7,11,19,.96) 0%,rgba(7,11,19,.9) 40%,rgba(7,11,19,.2) 70%,rgba(7,11,19,0) 85%)}
  .c{position:absolute;left:64px;top:0;bottom:0;width:560px;display:flex;flex-direction:column;justify-content:center;color:#e6edf3}
  h1{font-size:64px;line-height:.98;font-weight:800;letter-spacing:-.02em}
  p{margin-top:22px;font-size:24px;line-height:1.35;color:#b4c0cf}
</style></head><body><div class="g">${tiles}</div><div class="s"></div>
<div class="c"><h1>Play the games. Then look under the hood.</h1><p>Browser games built on systems chosen by seeded benchmarks.</p></div></body></html>`;

const require = createRequire(path.join(ROOT, "_tools", "package.json"));
const { chromium } = require("@playwright/test");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  // Load from a file:// page so the file:// poster images are allowed.
  const tmp = path.join(os.tmpdir(), `og-${process.pid}.html`);
  fs.writeFileSync(tmp, html);
  await page.goto(pathToFileURL(tmp).href, { waitUntil: "load" });
  await page.screenshot({ path: OUT });
  fs.rmSync(tmp);
  console.log(`[og] wrote ${path.relative(SITE, OUT)}`);
} finally {
  await browser.close();
}
