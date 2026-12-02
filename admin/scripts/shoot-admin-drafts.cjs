/* eslint-disable @typescript-eslint/no-require-imports */
// Screenshots the admin in each draft look (a, b, c) to design/drafts/, read-only:
// it opens pages and dialogs but never saves anything, so the looks are comparable.
//   NODE_PATH=<dir>/node_modules ADMIN_URL=http://localhost:3101 EMAIL=… PASSWORD=… node scripts/shoot-admin-drafts.cjs
const path = require("node:path");
const fs = require("node:fs");
const { chromium } = require("playwright-core");

const BASE = process.env.ADMIN_URL ?? "http://localhost:3101";
const OUT = path.resolve(__dirname, "../../design/drafts");
const LOOKS = ["a", "b", "c"];
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const problems = [];
  page.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text()}`));
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));

  const settle = async () => {
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
    await page.waitForTimeout(300);
  };
  let look = "b";
  const shot = async (name, device, fullPage = true) => {
    await settle();
    const file = `airone-admin-draft-${look}-${name}-${device}.png`;
    await page.screenshot({ path: path.join(OUT, file), fullPage });
    console.log(file);
  };

  // Find stable targets once: the oldest unshipped one-time order, a paused subscription, a low pool.
  await page.goto(`${BASE}/sign-in?look=b`);
  await page.getByLabel("Email").fill(process.env.EMAIL);
  await page.getByLabel("Password").fill(process.env.PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(`${BASE}/`);
  await page.goto(`${BASE}/orders`);
  const orderHref = await page.locator("tr[data-href]").first().getAttribute("data-href");
  await page.goto(`${BASE}/subscriptions?status=paused`);
  const subHref = await page.locator("tr[data-href]").first().getAttribute("data-href");
  await page.goto(`${BASE}/inventory`);
  const poolHref = await page.locator("tr[data-href]").filter({ hasText: "Boutique No. 05" }).getAttribute("data-href");

  for (look of LOOKS) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE}/?look=${look}`);
    await page.getByText("Reorder now").waitFor();
    await shot("dashboard", "desktop");

    await page.goto(`${BASE}/orders`);
    await page.locator("tr[data-href]").first().waitFor();
    await shot("orders", "desktop");

    await page.goto(`${BASE}${orderHref}`);
    await page.getByText("Fulfilment").first().waitFor();
    await shot("order", "desktop");
    await page.getByRole("button", { name: "Refund…" }).click();
    await page.getByRole("dialog").getByLabel("Reason").fill("Bottle arrived broken");
    await shot("order-refund", "desktop", false);
    await page.keyboard.press("Escape");

    await page.goto(`${BASE}${subHref}`);
    await page.getByText("Shipments").waitFor();
    await shot("subscription", "desktop");

    await page.goto(`${BASE}/inventory`);
    await page.locator("tr[data-href]").first().waitFor();
    await shot("inventory", "desktop");

    await page.goto(`${BASE}${poolHref}`);
    await page.getByText("History").waitFor();
    await shot("inventory-pool", "desktop");

    await page.goto(`${BASE}/customers`);
    await page.locator("tr[data-href]").first().waitFor();
    await shot("customers", "desktop");

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE}/`);
    await page.getByText("Reorder now").waitFor();
    await shot("dashboard", "mobile");
    await page.goto(`${BASE}${orderHref}`);
    await page.getByText("Fulfilment").first().waitFor();
    await shot("order", "mobile");
  }

  // The sign-in page in each look, signed out in a fresh context.
  const guest = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const gp = await guest.newPage();
  for (look of LOOKS) {
    await gp.goto(`${BASE}/sign-in?look=${look}`);
    await gp.waitForLoadState("networkidle");
    await gp.evaluate(() => document.fonts.ready);
    await gp.addStyleTag({ content: "nextjs-portal{display:none!important}" });
    const file = `airone-admin-draft-${look}-sign-in-desktop.png`;
    await gp.screenshot({ path: path.join(OUT, file) });
    console.log(file);
  }

  // Leave the browser on the default look.
  await page.goto(`${BASE}/?look=b`);
  console.log(problems.length ? `PROBLEMS:\n${[...new Set(problems)].join("\n")}` : "no browser errors");
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
