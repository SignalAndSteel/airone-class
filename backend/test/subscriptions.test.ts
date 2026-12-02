import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { oilMovements, oilPools, orders, subscriptions } from "../src/db/schema.js";
import { OWNER, setup, type Ctx } from "./helpers.js";

let ctx: Ctx;
let admin: string;
let alice: string;
let bob: string;
beforeAll(async () => {
  ctx = await setup();
  admin = await ctx.signIn(OWNER.email, OWNER.password);
  alice = await ctx.signUp("alice@test.local");
  bob = await ctx.signUp("bob@test.local");
});
afterAll(() => ctx.close());

const DAY = 86400;
const fragrance = async (slug: string) => (await ctx.app.inject({ url: `/fragrances/${slug}` })).json();
const variantOf = async (slug: string, size: string) => (await fragrance(slug)).variants.find((v: any) => v.size === size);
const poolFor = async (label: string) =>
  (await ctx.app.inject({ url: "/admin/inventory", headers: { cookie: admin } })).json().pools.find((p: any) => p.label === label);
const subscribe = (cookie: string, variantId: string, cadenceDays = 30, quantity = 1) =>
  ctx.app.inject({ method: "POST", url: "/account/subscriptions/checkout", headers: { cookie }, payload: { variantId, cadenceDays, quantity } });
const mine = async (cookie: string) => (await ctx.app.inject({ url: "/account/subscriptions", headers: { cookie } })).json().subscriptions;
const post = (cookie: string, url: string) => ctx.app.inject({ method: "POST", url, headers: { cookie } });
const adjust = (poolId: string, deltaMl: number) =>
  ctx.app.inject({ method: "POST", url: `/admin/inventory/${poolId}/adjust`, headers: { cookie: admin }, payload: { deltaMl, reason: "adjustment", note: "test setup" } });

describe("catalog", () => {
  it("advertises the subscription price, cadences and availability", async () => {
    const v = await variantOf("boutique-no-01", "8 oz");
    expect(v.subscription).toEqual({ priceCents: 6320, cadences: [30, 45, 60], available: true });
    expect((await variantOf("boutique-no-01", "16 oz")).subscription.priceCents).toBe(9600);
  });
});

describe("access", () => {
  it("requires an account", async () => {
    const v = await variantOf("boutique-no-01", "8 oz");
    expect((await ctx.app.inject({ url: "/account/subscriptions" })).statusCode).toBe(401);
    const res = await ctx.app.inject({ method: "POST", url: "/account/subscriptions/checkout", payload: { variantId: v.id, cadenceDays: 30 } });
    expect(res.statusCode).toBe(401);
  });

  it("validates cadence, quantity and variant", async () => {
    const v = await variantOf("boutique-no-01", "8 oz");
    expect((await subscribe(alice, v.id, 31)).statusCode).toBe(400);
    expect((await subscribe(alice, v.id, 30, 0)).statusCode).toBe(400);
    expect((await subscribe(alice, "00000000-0000-4000-8000-000000000000", 30)).statusCode).toBe(404);
    expect((await poolFor("Boutique No. 01")).reservedMl).toBe(0);
  });
});

describe("subscription lifecycle", () => {
  let subId: string;
  const stripeSub = "sub_alice_1";
  const firstPeriodEnd = Math.floor(Date.now() / 1000) + 30 * DAY;

  it("holds two shipments when checkout starts", async () => {
    const v = await variantOf("boutique-no-01", "8 oz");
    const res = await subscribe(alice, v.id, 30);
    expect(res.statusCode).toBe(200);
    subId = res.json().subscriptionId;
    expect(ctx.subscriptionSessions.at(-1)).toMatchObject({ subscriptionId: subId, priceLookupKey: "boutique-no-01_8oz_sub30", quantity: 1 });
    expect(await poolFor("Boutique No. 01")).toMatchObject({ onHandMl: 5000, reservedMl: 482.6, reservedForSubscriptionsMl: 482.6 });
    expect(await mine(alice)).toMatchObject([{ id: subId, status: "incomplete", canSkip: false }]);
  });

  it("ships the first bottle on the first paid invoice, even if it arrives before checkout completes", async () => {
    const res = await ctx.invoiceEvent("invoice.paid", "evt_sub_first", subId, { stripeSubscriptionId: stripeSub, periodEnd: firstPeriodEnd });
    expect(res.json().result).toBe("shipped");
    expect(await poolFor("Boutique No. 01")).toMatchObject({ onHandMl: 4758.7, reservedMl: 241.3, reservedForSubscriptionsMl: 241.3 });

    const [sub] = await mine(alice);
    expect(sub).toMatchObject({ status: "active", canSkip: true, nextShipmentSkipped: false });
    expect(new Date(sub.nextShipmentAt).getTime()).toBe(firstPeriodEnd * 1000);
    expect(JSON.stringify(sub)).not.toMatch(/stripe|heldMl|mlPerShipment/i);

    const done = await ctx.sendEvent({
      id: "evt_sub_cs_done",
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_sub_1",
          object: "checkout.session",
          mode: "subscription",
          payment_status: "paid",
          metadata: { subscription_id: subId },
          customer_details: { name: "Billing Name", address: { country: "US", city: "Billingtown" } },
          collected_information: { shipping_details: { name: "Alice Ship", address: { country: "US", city: "Shipville", line1: "1 Dock Rd" } } },
        },
      },
    });
    expect(done.json().result).toBe("shipping_saved");
    expect((await mine(alice))[0]).toMatchObject({ shippingName: "Alice Ship", shippingAddress: { city: "Shipville" } });
  });

  it("creates a paid order for the shipment", async () => {
    const list = (await ctx.app.inject({ url: "/admin/orders?status=paid", headers: { cookie: admin } })).json().orders;
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ subscriptionId: subId, totalCents: 6320, stripeInvoiceId: "in_evt_sub_first", email: "subscriber@example.com" });
    // The invoice arrived first with its own address; the later checkout event must not overwrite it,
    // but renewals use the address captured at checkout.
    expect(list[0].shippingAddress).toMatchObject({ city: "Galena" });
    expect(list[0].items[0]).toMatchObject({ description: "Boutique No. 01 · 8 oz", mlConsumed: 241.3, unitPriceCents: 6320 });
  });

  it("ignores replays, the same invoice under a new event, $0 invoices and proration invoices", async () => {
    expect((await ctx.invoiceEvent("invoice.paid", "evt_sub_first", subId)).json().result).toBe("duplicate");
    expect((await ctx.invoiceEvent("invoice.paid", "evt_sub_again", subId, { invoiceId: "in_evt_sub_first" })).json().result).toBe("already_recorded");
    expect((await ctx.invoiceEvent("invoice.paid", "evt_sub_zero", subId, { amount: 0, reason: "subscription_cycle" })).json().result).toBe("ignored");
    expect((await ctx.invoiceEvent("invoice.paid", "evt_sub_update", subId, { reason: "subscription_update" })).json().result).toBe("ignored");
    expect(await poolFor("Boutique No. 01")).toMatchObject({ onHandMl: 4758.7, reservedMl: 241.3 });
  });

  it("skips the next shipment: next date moves one cadence, the hold stays", async () => {
    const res = await post(alice, `/account/subscriptions/${subId}/skip`);
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ nextShipmentSkipped: true, canSkip: false });
    expect(new Date(res.json().nextShipmentAt).getTime()).toBe((firstPeriodEnd + 30 * DAY) * 1000);
    expect(ctx.deferred.at(-1)).toEqual({ id: stripeSub, until: new Date((firstPeriodEnd + 30 * DAY) * 1000) });
    expect((await poolFor("Boutique No. 01")).reservedMl).toBe(241.3);
  });

  it("refuses a second skip until that shipment has gone out", async () => {
    const res = await post(alice, `/account/subscriptions/${subId}/skip`);
    expect(res.statusCode).toBe(409);
    expect(res.json().code).toBe("already_skipped");
    expect(ctx.deferred).toHaveLength(1);
  });

  it("ships the renewal, re-holds the next one, and allows skipping again", async () => {
    const periodEnd = firstPeriodEnd + 60 * DAY;
    const res = await ctx.invoiceEvent("invoice.paid", "evt_sub_renew", subId, { reason: "subscription_cycle", stripeSubscriptionId: stripeSub, periodEnd });
    expect(res.json().result).toBe("shipped");
    expect(await poolFor("Boutique No. 01")).toMatchObject({ onHandMl: 4517.4, reservedMl: 241.3 });
    const paid = (await ctx.app.inject({ url: "/admin/orders?status=paid", headers: { cookie: admin } })).json().orders;
    expect(paid.find((o: any) => o.stripeInvoiceId === "in_evt_sub_renew")).toMatchObject({ customerName: "Alice Ship", shippingAddress: { city: "Shipville" } });
    expect(await mine(alice)).toMatchObject([{ status: "active", canSkip: true, nextShipmentSkipped: false }]);
  });

  it("marks a failed renewal past due and keeps the hold", async () => {
    expect((await ctx.invoiceEvent("invoice.payment_failed", "evt_sub_failed", subId)).json().result).toBe("past_due");
    expect(await mine(alice)).toMatchObject([{ status: "past_due", canSkip: false }]);
    expect((await poolFor("Boutique No. 01")).reservedMl).toBe(241.3);
    expect((await post(alice, `/account/subscriptions/${subId}/skip`)).statusCode).toBe(409);
    // Stripe's retry succeeds.
    await ctx.invoiceEvent("invoice.paid", "evt_sub_retry", subId, { reason: "subscription_cycle", stripeSubscriptionId: stripeSub });
    expect(await mine(alice)).toMatchObject([{ status: "active" }]);
    expect(await poolFor("Boutique No. 01")).toMatchObject({ onHandMl: 4276.1, reservedMl: 241.3 });
  });

  it("keeps another customer out", async () => {
    expect(await mine(bob)).toEqual([]);
    expect((await post(bob, `/account/subscriptions/${subId}/skip`)).statusCode).toBe(404);
    expect((await post(bob, `/account/subscriptions/${subId}/cancel`)).statusCode).toBe(404);
  });

  it("reports subscribers, MRR and upcoming renewals to the owner", async () => {
    const dash = (await ctx.app.inject({ url: "/admin/dashboard", headers: { cookie: admin } })).json();
    expect(dash.subscriptions).toMatchObject({ activeSubscribers: 1, mrrCents: 6320, overCommittedPools: [] });
    expect(dash.subscriptions.renewalsNext30Days).toHaveLength(1);
    const list = (await ctx.app.inject({ url: "/admin/subscriptions?status=active", headers: { cookie: admin } })).json().subscriptions;
    expect(list).toMatchObject([{ id: subId, customerEmail: "alice@test.local", heldMl: 241.3 }]);
    expect((await ctx.app.inject({ url: "/admin/subscriptions", headers: { cookie: alice } })).statusCode).toBe(403);
  });

  it("cancels: the hold is released now and the final Stripe event ends it", async () => {
    const res = await post(alice, `/account/subscriptions/${subId}/cancel`);
    expect(res.json()).toMatchObject({ status: "active", cancelAtPeriodEnd: true, canSkip: false });
    expect(ctx.cancelledAtPeriodEnd).toEqual([stripeSub]);
    expect(await poolFor("Boutique No. 01")).toMatchObject({ onHandMl: 4276.1, reservedMl: 0 });

    const gone = await ctx.sendEvent({
      id: "evt_sub_deleted",
      type: "customer.subscription.deleted",
      data: { object: { id: stripeSub, object: "subscription", metadata: { subscription_id: subId } } },
    });
    expect(gone.json().result).toBe("ended");
    expect(await mine(alice)).toMatchObject([{ status: "cancelled" }]);
    const dash = (await ctx.app.inject({ url: "/admin/dashboard", headers: { cookie: admin } })).json();
    expect(dash.subscriptions).toMatchObject({ activeSubscribers: 0, mrrCents: 0 });
  });
});

describe("oversubscription guard", () => {
  it("accepts subscribers only while two shipments each can be held", async () => {
    const pool = await poolFor("Boutique No. 02");
    await adjust(pool.poolId, -3800); // 1,200 mL left: room for two 8 oz subscribers (482.6 mL each), not three
    const v = await variantOf("boutique-no-02", "8 oz");
    expect((await subscribe(alice, v.id)).statusCode).toBe(200);
    expect((await subscribe(bob, v.id)).statusCode).toBe(200);
    const third = await subscribe(alice, v.id);
    expect(third.statusCode).toBe(409);
    expect(third.json().code).toBe("subscription_full");
    expect(await poolFor("Boutique No. 02")).toMatchObject({ onHandMl: 1200, reservedMl: 965.2, availableMl: 234.8 });
  });

  it("shows subscribe as unavailable and keeps subscriber oil away from one-time buyers", async () => {
    const v = await variantOf("boutique-no-02", "8 oz");
    expect(v).toMatchObject({ sellable: 0, inStock: false });
    expect(v.subscription.available).toBe(false);
    const oneTime = await ctx.app.inject({ method: "POST", url: "/checkout", payload: { items: [{ variantId: v.id, quantity: 1 }] } });
    expect(oneTime.statusCode).toBe(409);
  });

  it("still allows a one-time purchase when unreserved oil remains but a subscription would not fit", async () => {
    const pool = await poolFor("Boutique No. 02");
    await adjust(pool.poolId, 100); // 334.8 mL free: one bottle, not two
    const v = await variantOf("boutique-no-02", "8 oz");
    expect(v).toMatchObject({ sellable: 1, inStock: true });
    expect(v.subscription.available).toBe(false);
    expect((await subscribe(alice, v.id)).statusCode).toBe(409);
  });

  it("gives the last slot to exactly one of several simultaneous sign-ups", async () => {
    const pool = await poolFor("Boutique No. 03");
    await adjust(pool.poolId, -4500); // 500 mL: exactly one 8 oz subscriber
    const v = await variantOf("boutique-no-03", "8 oz");
    const results = await Promise.all([alice, bob, alice, bob, alice].map((c) => subscribe(c, v.id)));
    expect(results.map((r) => r.statusCode).sort()).toEqual([200, 409, 409, 409, 409]);
    expect((await poolFor("Boutique No. 03")).reservedMl).toBe(482.6);
  });

  it("scales the hold with quantity and size", async () => {
    const v = await variantOf("boutique-no-04", "16 oz");
    expect((await subscribe(alice, v.id, 45, 2)).statusCode).toBe(200);
    expect(ctx.subscriptionSessions.at(-1)).toMatchObject({ priceLookupKey: "boutique-no-04_16oz_sub45", quantity: 2 });
    expect((await poolFor("Boutique No. 04")).reservedMl).toBe(1930.8); // 2 shipments × 2 bottles × 482.7 mL
  });

  it("forces the next hold on renewal when the pool is short, and flags the pool", async () => {
    const v = await variantOf("boutique-no-05", "8 oz");
    const { subscriptionId } = (await subscribe(alice, v.id)).json();
    await ctx.invoiceEvent("invoice.paid", "evt_short_first", subscriptionId);
    const pool = await poolFor("Boutique No. 05");
    await adjust(pool.poolId, -4600); // a spill leaves 158.7 mL on hand against a 241.3 mL hold
    expect(await poolFor("Boutique No. 05")).toMatchObject({ onHandMl: 158.7, reservedMl: 241.3, availableMl: -82.6, overCommitted: true });
    const dash = (await ctx.app.inject({ url: "/admin/dashboard", headers: { cookie: admin } })).json();
    expect(dash.subscriptions.overCommittedPools).toMatchObject([{ label: "Boutique No. 05", availableMl: -82.6 }]);
    expect((await variantOf("boutique-no-05", "8 oz")).sellable).toBe(0);
  });
});

describe("checkouts that never complete", () => {
  it("returns the hold when the Stripe session expires", async () => {
    const v = await variantOf("essentials-no-01", "8 oz");
    const { subscriptionId } = (await subscribe(bob, v.id)).json();
    expect((await poolFor("Essentials No. 01")).reservedMl).toBe(482.6);
    const res = await ctx.sendEvent({
      id: "evt_sub_expired",
      type: "checkout.session.expired",
      data: { object: { id: "cs_x", object: "checkout.session", mode: "subscription", metadata: { subscription_id: subscriptionId } } },
    });
    expect(res.json().result).toBe("ended");
    expect((await poolFor("Essentials No. 01")).reservedMl).toBe(0);
    expect((await mine(bob)).map((s: any) => s.id)).not.toContain(subscriptionId);
  });

  it("returns the hold when the payment provider fails", async () => {
    const v = await variantOf("essentials-no-02", "8 oz");
    ctx.gateway.fail = true;
    const res = await subscribe(bob, v.id);
    ctx.gateway.fail = false;
    expect(res.statusCode).toBe(502);
    expect((await poolFor("Essentials No. 02")).reservedMl).toBe(0);
  });

  it("lets a customer cancel before paying", async () => {
    const v = await variantOf("essentials-no-03", "8 oz");
    const { subscriptionId } = (await subscribe(bob, v.id)).json();
    const res = await post(bob, `/account/subscriptions/${subscriptionId}/cancel`);
    expect(res.json().status).toBe("cancelled");
    expect((await poolFor("Essentials No. 03")).reservedMl).toBe(0);
  });
});

describe("ledger integrity", () => {
  it("pool totals equal the ledger, and subscription holds equal the reserved oil", async () => {
    for (const pool of await ctx.db.select().from(oilPools)) {
      const [sum] = await ctx.db
        .select({
          onHand: sql<number>`coalesce(sum(${oilMovements.deltaMl}), 0)::float8`,
          reserved: sql<number>`coalesce(sum(${oilMovements.reservedDeltaMl}), 0)::float8`,
        })
        .from(oilMovements)
        .where(eq(oilMovements.poolId, pool.id));
      expect([pool.onHandMl, pool.reservedMl]).toEqual([sum!.onHand, sum!.reserved]);
      const [held] = await ctx.db
        .select({ ml: sql<number>`coalesce(sum(${subscriptions.heldMl}), 0)::float8` })
        .from(subscriptions)
        .where(eq(subscriptions.poolId, pool.id));
      // No one-time checkouts are pending in this file, so every reserved mL belongs to a subscription.
      expect(held!.ml).toBe(pool.reservedMl);
    }
    const pending = await ctx.db.select().from(orders).where(eq(orders.status, "pending"));
    expect(pending).toHaveLength(0);
  });
});
