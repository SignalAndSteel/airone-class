/* eslint-disable @typescript-eslint/no-require-imports */
// Screenshots the storefront to design/drafts/*.png.
// Playwright is not a project dependency; run with it on NODE_PATH, e.g.
//   NODE_PATH=<dir>/node_modules BASE_URL=http://localhost:3100 node scripts/shoot-drafts.cjs
// Set CHROME to a Chromium binary if Playwright's bundled browser is not installed.
const path = require("node:path");
const { chromium } = require("playwright-core");

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const OUT = path.resolve(__dirname, "../../design/drafts");
const PAGES = [
  { slug: "", name: "home" },
  { slug: "/fragrances", name: "fragrances" },
  { slug: "/fragrances/airone-no-3", name: "scent" },
  { slug: "/sign-in", name: "sign-in" },
  { slug: "/sign-up", name: "sign-up" },
];
const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

(async () => {
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  for (const vp of VIEWPORTS) {
    const page = await browser.newPage({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: vp.name === "mobile" ? 2 : 1,
    });
    for (const p of PAGES) {
      await page.goto(`${BASE}${p.slug || "/"}`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      // Hide the Next dev indicator.
      await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
      await page.waitForTimeout(800);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      const file = path.join(OUT, `airone-store-${p.name}-${vp.name}.png`);
      await page.screenshot({ path: file, fullPage: true });
      console.log(`${file}  overflow=${overflow}px`);
    }
    await page.close();
  }
  await browser.close();
})();
