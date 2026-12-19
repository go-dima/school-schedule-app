// Screenshot Storybook stories for a PR's visual review.
//
//   node .claude/skills/pr-body/shoot.mjs <shots.json> <outDir> <before|after|fixed> \
//        [--url http://127.0.0.1:6006] [--only 01]
//
// Serve a Storybook first, one per ref:
//   npm run build-storybook                    (in a worktree of that ref)
//   python3 -m http.server 6006 -d storybook-static
// Needs `npm ci` (for @playwright/test) and `npx playwright install chromium`.
//
// shots.json is a list of:
//   { "name": "01-schedule-header-actions",          // file prefix, NN-<screen>-<component>
//     "story": "pages-schedule-desktop--default",     // Storybook story id
//     "sel": ".schedule-header",                      // element to frame
//     "click": "button:has-text(\"אשר\")",            // optional: open a modal/drawer first
//     "css": ".ant-space{direction:ltr}",             // optional: inject CSS (reproduce the old state)
//     "pad": 24,                                      // optional: px of context around sel (default 16)
//     "mobile": true }                                // optional: 375x812 touch viewport
//
// Prints, per shot, the element's direct children left to right, so you can
// state the order in reading order (RTL: first = rightmost).
import { chromium } from "@playwright/test";
import fs from "node:fs";

const [shotsFile, outDir, suffix, ...rest] = process.argv.slice(2);
if (!shotsFile || !outDir || !["before", "after", "fixed"].includes(suffix)) {
  console.error("usage: shoot.mjs <shots.json> <outDir> <before|after|fixed> [--url U] [--only NN]");
  process.exit(2);
}
const opt = (flag, def) => {
  const i = rest.indexOf(flag);
  return i >= 0 ? rest[i + 1] : def;
};
const url = opt("--url", "http://127.0.0.1:6006").replace(/\/$/, "");
const only = opt("--only", "");
const shots = JSON.parse(fs.readFileSync(shotsFile, "utf8"));
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
let failed = 0;
for (const s of shots) {
  if (only && !s.name.startsWith(only)) continue;
  const ctx = await browser.newContext({
    locale: "he-IL",
    timezoneId: "Asia/Jerusalem",
    deviceScaleFactor: 2,
    ...(s.mobile
      ? { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true }
      : { viewport: { width: 1280, height: 900 } }),
  });
  const page = await ctx.newPage();
  try {
    await page.goto(`${url}/iframe.html?viewMode=story&id=${s.story}`, { waitUntil: "networkidle" });
    if (s.css) await page.addStyleTag({ content: s.css });
    await page.waitForTimeout(1000);
    if (s.click) {
      await page.locator(s.click).first().click();
      await page.waitForTimeout(800);
    }
    const loc = page.locator(s.sel).first();
    await loc.waitFor({ state: "visible", timeout: 8000 });
    // boundingBox is viewport-relative; the fullPage clip is page-relative.
    const bb = await loc.boundingBox();
    const scroll = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
    const box = { ...bb, x: bb.x + scroll.x, y: bb.y + scroll.y };
    const pad = s.pad ?? 16;
    const vp = page.viewportSize();
    const x = Math.max(0, box.x - pad);
    const y = Math.max(0, box.y - pad);
    const clip = {
      x,
      y,
      width: Math.min(vp.width - x, box.width + 2 * pad),
      height: box.height + 2 * pad,
    };
    const file = `${outDir}/${s.name}-${suffix}.png`;
    await page.screenshot({ path: file, clip, fullPage: true, animations: "disabled" });
    const order = await loc.evaluate((el) =>
      [...el.children]
        .map((c) => ({ r: c.getBoundingClientRect(), t: c.innerText.trim().replace(/\s+/g, " ").slice(0, 25) }))
        .filter((c) => c.r.width > 0)
        .sort((a, b) => a.r.left - b.r.left)
        .map((c) => c.t || "[icon]"),
    );
    console.log(`ok   ${file}  ${Math.round(clip.width)}px wide  left->right: ${JSON.stringify(order)}`);
  } catch (e) {
    failed++;
    console.log(`FAIL ${s.name}: ${String(e).split("\n")[0]}`);
  }
  await ctx.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
