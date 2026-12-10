#!/usr/bin/env node
// Renders public/og.png (1200x630 share image) from the built home page: the site title over the
// requirement sheet, so the preview shows real measurements rather than artwork.
// Needs Playwright (resolved from ../_tools) and the built site served somewhere:
//   node ../_tools/serve.mjs out 4310 &
//   "$ROOT/_shared/heavy.sh" site-og node scripts/og.mjs http://localhost:4310/
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(SITE, "..");
const url = process.argv[2];
if (!url) {
  console.error("[og] usage: node scripts/og.mjs <url of the built home page>");
  process.exit(1);
}
const OUT = path.join(SITE, "public", "og.png");

const CSS = `
  *, *::before, *::after { animation: none !important; transition: none !important; }
  .topbar, .hero__top { display: none !important; }
  .hero { padding: 30px 0 0 !important; border: 0 !important; }
  .hero .wrap { max-width: 1200px !important; padding-inline: 36px !important; }
  .sheet { margin: 18px 0 0 !important; }
  .sheet__head, .spec__src { display: none !important; }
  .spec__row { padding-block: 14px 10px !important; }
  .og-title { font-size: 46px; font-weight: 850; letter-spacing: -0.03em; line-height: 1; color: #e6ecf1; }
  .og-title span { display: block; margin-top: 10px; font-size: 19px; font-weight: 500; letter-spacing: 0; color: #b3c0cc; }
`;

const require = createRequire(path.join(ROOT, "_tools", "package.json"));
const { chromium } = require("@playwright/test");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: CSS });
  await page.evaluate(() => {
    const t = document.createElement("div");
    t.className = "og-title";
    t.innerHTML = "Game systems, measured.<span>Each study\u2019s main requirement against what the shipped option measured, with 95% bootstrap intervals over seeds.</span>";
    document.querySelector(".hero .wrap")?.prepend(t);
  });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: OUT, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  console.log(`[og] wrote ${path.relative(SITE, OUT)}`);
} finally {
  await browser.close();
}
