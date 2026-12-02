import { and, desc, eq, inArray, or, sql } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { Db } from "../db/client.js";
import { orders, subscriptions, user } from "../db/schema.js";
import { badRequest } from "./shared.js";

const listQuery = z.object({ q: z.string().trim().toLowerCase().max(200).optional() });

/** Orders that count towards a customer's spend: paid, including partly or fully refunded. */
const COUNTED = ["paid", "refunded"] as const;

/**
 * A customer is an email address. It may have an account, guest orders, or both;
 * guest orders made with the same email as an account are shown together.
 */
export function adminCustomerRoutes(db: Db) {
  return async (app: FastifyInstance) => {
    app.get("/admin/customers", async (req, reply) => {
      const q = listQuery.safeParse(req.query);
      if (!q.success) return badRequest(reply, q.error);
      const [orderRows, accounts, subRows] = await Promise.all([
        // An order placed while signed in belongs to the account's email, whatever email
        // the payment form captured; guest orders go by the email they were placed with.
        db
          .select({
            key: sql<string>`lower(coalesce(${user.email}, ${orders.email}))`,
            name: sql<string | null>`max(${orders.customerName})`,
            orderCount: sql<number>`count(*)::int`,
            spentCents: sql<number>`coalesce(sum(${orders.totalCents} - ${orders.refundedCents}), 0)::int`,
            lastOrderAt: sql<string | null>`max(${orders.paidAt})`,
          })
          .from(orders)
          .leftJoin(user, eq(user.id, orders.userId))
          .where(and(inArray(orders.status, [...COUNTED]), sql`coalesce(${user.email}, ${orders.email}) is not null`))
          .groupBy(sql`lower(coalesce(${user.email}, ${orders.email}))`),
        db.select({ id: user.id, email: user.email, name: user.name, createdAt: user.createdAt }).from(user).where(eq(user.role, "customer")),
        db
          .select({ userId: subscriptions.userId, n: sql<number>`count(*)::int` })
          .from(subscriptions)
          .where(eq(subscriptions.status, "active"))
          .groupBy(subscriptions.userId),
      ]);
      const activeSubs = new Map(subRows.map((r) => [r.userId, r.n]));
      const byKey = new Map<
        string,
        { key: string; email: string; name: string | null; hasAccount: boolean; orderCount: number; spentCents: number; lastOrderAt: Date | null; activeSubscriptions: number; createdAt: Date | null }
      >();
      for (const r of orderRows) {
        byKey.set(r.key, {
          key: r.key,
          email: r.key,
          name: r.name,
          hasAccount: false,
          orderCount: r.orderCount,
          spentCents: r.spentCents,
          lastOrderAt: r.lastOrderAt ? new Date(r.lastOrderAt) : null,
          activeSubscriptions: 0,
          createdAt: null,
        });
      }
      for (const a of accounts) {
        const key = a.email.toLowerCase();
        const row = byKey.get(key) ?? { key, email: key, name: null, hasAccount: false, orderCount: 0, spentCents: 0, lastOrderAt: null, activeSubscriptions: 0, createdAt: null };
        byKey.set(key, { ...row, name: a.name || row.name, hasAccount: true, activeSubscriptions: activeSubs.get(a.id) ?? 0, createdAt: a.createdAt });
      }
      let customers = [...byKey.values()];
      const text = q.data.q;
      if (text) customers = customers.filter((c) => c.email.includes(text) || (c.name ?? "").toLowerCase().includes(text));
      customers.sort((a, b) => (b.lastOrderAt?.getTime() ?? 0) - (a.lastOrderAt?.getTime() ?? 0) || b.spentCents - a.spentCents);
      return { customers: customers.slice(0, 500), total: customers.length };
    });

    app.get<{ Params: { key: string } }>("/admin/customers/:key", async (req, reply) => {
      const key = req.params.key.trim().toLowerCase();
      if (!key.includes("@") || key.length > 320) return reply.code(404).send({ error: "Customer not found" });
      const [account] = await db
        .select({ id: user.id, email: user.email, name: user.name, createdAt: user.createdAt, role: user.role })
        .from(user)
        .where(sql`lower(${user.email}) = ${key}`);
      const [customerOrders, customerSubs] = await Promise.all([
        db.query.orders.findMany({
          where: account ? or(sql`lower(${orders.email}) = ${key}`, eq(orders.userId, account.id)) : sql`lower(${orders.email}) = ${key}`,
          orderBy: [desc(orders.createdAt)],
          with: { items: true },
          limit: 200,
        }),
        account ? db.select().from(subscriptions).where(eq(subscriptions.userId, account.id)).orderBy(desc(subscriptions.createdAt)) : [],
      ]);
      if (!account && customerOrders.length === 0) return reply.code(404).send({ error: "Customer not found" });
      const counted = customerOrders.filter((o) => (COUNTED as readonly string[]).includes(o.status));
      return {
        key,
        account: account ?? null,
        name: account?.name || customerOrders.find((o) => o.customerName)?.customerName || null,
        summary: {
          orderCount: counted.length,
          spentCents: counted.reduce((sum, o) => sum + (o.totalCents ?? 0) - o.refundedCents, 0),
          refundedCents: counted.reduce((sum, o) => sum + o.refundedCents, 0),
          firstOrderAt: counted.length ? counted[counted.length - 1]!.paidAt : null,
          lastOrderAt: counted[0]?.paidAt ?? null,
        },
        orders: customerOrders,
        subscriptions: customerSubs,
      };
    });
  };
}
