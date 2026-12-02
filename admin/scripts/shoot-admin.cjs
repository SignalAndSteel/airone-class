/* eslint-disable @typescript-eslint/no-require-imports */
// Drives the admin app in a headless browser and saves full-page screenshots to design/admin/.
// Playwright is not a project dependency; run with it on NODE_PATH, e.g.
//   NODE_PATH=<dir>/node_modules ADMIN_URL=http://localhost:3101 EMAIL=… PASSWORD=… node scripts/shoot-admin.cjs
const path = require("node:path");
const fs = require("node:fs");
const { chromium } = require("playwright-core");

const BASE = process.env.ADMIN_URL ?? "http://localhost:3101";
const OUT = path.resolve(__dirname, "../../design/admin");
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const problems = [];
  page.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text()}`));
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));

  const settle = async () => {
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
    await page.waitForTimeout(250);
  };
  const shot = async (name, fullPage = true) => {
    await settle();
    await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage });
    console.log(`saved ${name}.png`);
  };

  await page.goto(`${BASE}/sign-in`);
  await shot("01-sign-in");
  await page.getByLabel("Email").fill(process.env.EMAIL);
  await page.getByLabel("Password").fill(process.env.PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(`${BASE}/`);
  await page.getByText("Reorder now").waitFor();
  await shot("02-dashboard");

  await page.goto(`${BASE}/orders`);
  await page.locator("tr[data-href]").first().waitFor();
  await shot("03-orders-to-ship");

  // Open the oldest unshipped one-time order and ship it by UPS.
  const row = page.locator("tr[data-href]").filter({ hasNotText: "Refill" }).first();
  await row.click();
  await page.getByText("UPS tracking number").waitFor();
  await shot("04-order-to-pack");
  await page.getByPlaceholder("1Z…").fill("1Z 999 AA1 01 2345 6784");
  await page.getByRole("button", { name: "Mark shipped" }).click();
  await page.getByText("1Z999AA10123456784 ↗").waitFor();
  await page.getByPlaceholder("Add a note for the team…").fill("Left with the front desk per customer request.");
  await page.getByRole("button", { name: "Add note" }).click();
  await page.getByText("Left with the front desk per customer request.").last().waitFor();
  await shot("05-order-shipped");

  await page.getByRole("button", { name: "Refund…" }).click();
  await page.getByRole("dialog").waitFor();
  await page.getByRole("dialog").getByLabel("Reason").fill("Bottle arrived broken");
  await shot("06-order-refund-dialog", false);
  await page.keyboard.press("Escape");

  await page.goto(`${BASE}/orders?tab=all`);
  await page.locator("tr[data-href]").first().waitFor();
  await shot("07-orders-all");

  await page.goto(`${BASE}/subscriptions`);
  await page.locator("tr[data-href]").first().waitFor();
  await shot("08-subscriptions");
  await page.goto(`${BASE}/subscriptions?status=paused`);
  await page.locator("tr[data-href]").first().click();
  await page.waitForURL(/\/subscriptions\/.+/);
  await page.getByText("Shipments").waitFor();
  await shot("09-subscription-detail");

  await page.goto(`${BASE}/inventory`);
  await page.locator("tr[data-href]").first().waitFor();
  await shot("10-inventory");
  await page.locator("tr[data-href]").filter({ hasText: "Boutique No. 05" }).click();
  await page.getByText("History").waitFor();
  await shot("11-inventory-pool");
  await page.getByRole("button", { name: "Receive or adjust…" }).click();
  await page.getByRole("dialog").waitFor();
  await shot("12-inventory-receive-dialog", false);
  await page.keyboard.press("Escape");

  await page.goto(`${BASE}/customers`);
  await page.locator("tr[data-href]").first().waitFor();
  await shot("13-customers");
  await page.locator("tr[data-href]").filter({ hasText: "Margaret" }).click();
  await page.waitForURL(/\/customers\/.+/);
  await page.getByText("Account since").waitFor();
  await shot("14-customer-detail");

  // Phone width.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE}/`);
  await page.getByText("Reorder now").waitFor();
  await shot("15-mobile-dashboard");
  const overflows = {};
  for (const p of ["/", "/orders", "/subscriptions", "/inventory", "/customers"]) {
    await page.goto(`${BASE}${p}`);
    await settle();
    overflows[p] = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  }
  console.log("mobile overflow by page:", JSON.stringify(overflows));
  await page.goto(`${BASE}/orders`);
  await page.locator("tr[data-href]").first().click();
  await page.getByText("Fulfilment").first().waitFor();
  await shot("16-mobile-order");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  console.log(`mobile horizontal overflow: ${overflow}px`);

  console.log(problems.length ? `PROBLEMS:\n${problems.join("\n")}` : "no browser errors");
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
