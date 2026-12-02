/**
 * Mirrors the sellable catalogue into Stripe: one product per fragrance and size,
 * with a one-time price and subscribe-and-save prices for each refill cadence.
 * Safe to re-run: products are keyed by id and prices by lookup key, and a price
 * whose amount changed is replaced (Stripe prices are immutable) with the key moved over.
 */
import { asc } from "drizzle-orm";
import Stripe from "stripe";
import { fragranceLabel } from "../catalog/routes.js";
import { createDb } from "../db/client.js";
import { variants } from "../db/schema.js";
import { loadEnv } from "../env.js";
import { CADENCE_DAYS, lookupKeyFor, productIdFor, subscriptionPriceCents } from "../subscriptions/pricing.js";


const env = loadEnv();
if (!env.STRIPE_SECRET_KEY) throw new Error("Set STRIPE_SECRET_KEY before syncing the catalogue.");
if (env.NODE_ENV !== "production" && !env.STRIPE_SECRET_KEY.startsWith("sk_test_")) {
  throw new Error("Refusing to sync with a live key outside production.");
}
const stripe = new Stripe(env.STRIPE_SECRET_KEY);
const { db, pool } = createDb(env.DATABASE_URL);

const rows = await db.query.variants.findMany({
  orderBy: [asc(variants.volumeMl)],
  with: { fragrance: { with: { collection: true } } },
});
const sellable = rows
  .filter((v) => v.active && v.fragrance.status === "active")
  .sort((a, b) => a.fragrance.slug.localeCompare(b.fragrance.slug) || a.volumeMl - b.volumeMl);

let created = 0;
let replaced = 0;
for (const v of sellable) {
  const { slug } = v.fragrance;
  const id = productIdFor(slug, v.sizeLabel);
  const name = `${fragranceLabel(v.fragrance.collection.name, v.fragrance.number)} · ${v.sizeLabel}`;
  const metadata = { variant_id: v.id, fragrance_slug: slug, collection: v.fragrance.collection.slug, size: v.sizeLabel, volume_ml: String(v.volumeMl) };

  const existing = await stripe.products.retrieve(id).catch((err: { code?: string }) => {
    if (err.code === "resource_missing") return null;
    throw err;
  });
  if (existing) await stripe.products.update(id, { name, metadata, active: true });
  else await stripe.products.create({ id, name, metadata, shippable: true });

  const wanted = [
    { key: lookupKeyFor(slug, v.sizeLabel), amount: v.priceCents, cadence: undefined as number | undefined },
    ...CADENCE_DAYS.map((d) => ({ key: lookupKeyFor(slug, v.sizeLabel, d), amount: subscriptionPriceCents(v.priceCents), cadence: d as number | undefined })),
  ];
  const current = await stripe.prices.list({ lookup_keys: wanted.map((w) => w.key), limit: 100 });
  for (const w of wanted) {
    const match = current.data.find((p) => p.lookup_key === w.key);
    if (match && match.unit_amount === w.amount && match.active) continue;
    await stripe.prices.create({
      product: id,
      currency: "usd",
      unit_amount: w.amount,
      lookup_key: w.key,
      transfer_lookup_key: true,
      nickname: w.cadence ? `Subscribe & save, every ${w.cadence} days` : "One-time",
      recurring: w.cadence ? { interval: "day", interval_count: w.cadence } : undefined,
      metadata: { variant_id: v.id },
    });
    if (match) {
      await stripe.prices.update(match.id, { active: false });
      replaced++;
    } else created++;
  }
  console.log(`✓ ${name}`);
}
await pool.end();
console.log(`Synced ${sellable.length} products: ${created} prices created, ${replaced} replaced.`);
