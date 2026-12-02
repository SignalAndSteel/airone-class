import { and, desc, eq, ilike, isNotNull, or } from "drizzle-orm";
import type { FastifyInstance, FastifyReply } from "fastify";
import { z } from "zod";
import type { PaymentGateway } from "../checkout/gateway.js";
import type { Db } from "../db/client.js";
import { oilMovements, orders, subscriptions, user } from "../db/schema.js";
import { trackingUrl } from "../orders/service.js";
import {
  cancelSubscription,
  pauseSubscription,
  resumeSubscription,
  skipNextShipment,
  updateShippingAddress,
} from "../subscriptions/service.js";
import { badRequest, fail, isUuid } from "./shared.js";

const STAFF = { staff: true } as const;

const listQuery = z.object({
  status: z.enum(["incomplete", "active", "past_due", "cancelled", "paused"]).optional(),
  q: z.string().trim().max(200).optional(),
});

const addressBody = z.object({
  name: z.string().trim().min(1).max(200),
  address: z.object({
    line1: z.string().trim().min(1).max(200),
    line2: z.string().trim().max(200).nullish(),
    city: z.string().trim().min(1).max(100),
    state: z.string().trim().regex(/^[A-Za-z]{2}$/, "Use the two-letter state code").transform((s) => s.toUpperCase()),
    postal_code: z.string().trim().regex(/^\d{5}(-\d{4})?$/, "Use a 5-digit ZIP code"),
    country: z.literal("US"),
  }),
});

type Action = typeof skipNextShipment;

export function adminSubscriptionRoutes(db: Db, gateway: PaymentGateway | null) {
  return async (app: FastifyInstance) => {
    app.get("/admin/subscriptions", async (req, reply) => {
      const q = listQuery.safeParse(req.query);
      if (!q.success) return badRequest(reply, q.error);
      const { status, q: text } = q.data;
      const like = text ? `%${text.replace(/[%_\\]/g, (c) => `\\${c}`)}%` : null;
      const rows = await db
        .select({ subscription: subscriptions, email: user.email, name: user.name })
        .from(subscriptions)
        .innerJoin(user, eq(user.id, subscriptions.userId))
        .where(
          and(
            status === "paused" ? isNotNull(subscriptions.pausedAt) : status ? eq(subscriptions.status, status) : undefined,
            like ? or(ilike(user.email, like), ilike(user.name, like), ilike(subscriptions.description, like)) : undefined,
          ),
        )
        .orderBy(desc(subscriptions.createdAt))
        .limit(500);
      return { subscriptions: rows.map((r) => ({ ...r.subscription, customerEmail: r.email, customerName: r.name })) };
    });

    app.get<{ Params: { id: string } }>("/admin/subscriptions/:id", async (req, reply) => {
      if (!isUuid(req.params.id)) return reply.code(404).send({ error: "Subscription not found" });
      const [row] = await db
        .select({ subscription: subscriptions, email: user.email, name: user.name })
        .from(subscriptions)
        .innerJoin(user, eq(user.id, subscriptions.userId))
        .where(eq(subscriptions.id, req.params.id));
      if (!row) return reply.code(404).send({ error: "Subscription not found" });
      const [shipments, movements] = await Promise.all([
        db.select().from(orders).where(eq(orders.subscriptionId, row.subscription.id)).orderBy(desc(orders.createdAt)),
        db
          .select()
          .from(oilMovements)
          .where(eq(oilMovements.subscriptionId, row.subscription.id))
          .orderBy(desc(oilMovements.createdAt))
          .limit(100),
      ]);
      return {
        ...row.subscription,
        customerEmail: row.email,
        customerName: row.name,
        shipments: shipments.map((o) => ({ ...o, trackingUrl: trackingUrl(o) })),
        movements,
      };
    });

    const action = (path: string, run: Action) =>
      app.post<{ Params: { id: string } }>(`/admin/subscriptions/:id/${path}`, async (req, reply: FastifyReply) => {
        if (!gateway) return reply.code(503).send({ error: "Payments are not configured" });
        if (!isUuid(req.params.id)) return reply.code(404).send({ error: "Subscription not found" });
        try {
          return await run(db, gateway, STAFF, req.params.id);
        } catch (err) {
          return fail(reply, err);
        }
      });
    action("skip", skipNextShipment);
    action("cancel", cancelSubscription);
    action("pause", pauseSubscription);
    action("resume", resumeSubscription);

    app.patch<{ Params: { id: string } }>("/admin/subscriptions/:id/address", async (req, reply) => {
      if (!isUuid(req.params.id)) return reply.code(404).send({ error: "Subscription not found" });
      const body = addressBody.safeParse(req.body);
      if (!body.success) return badRequest(reply, body.error);
      try {
        return await updateShippingAddress(db, STAFF, req.params.id, body.data);
      } catch (err) {
        return fail(reply, err);
      }
    });
  };
}
