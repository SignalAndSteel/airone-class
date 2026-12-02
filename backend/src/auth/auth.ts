import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { fromNodeHeaders } from "better-auth/node";
import type { FastifyReply, FastifyRequest } from "fastify";
import type { Db } from "../db/client.js";
import * as schema from "../db/schema.js";
import type { Env } from "../env.js";

export function createAuth(db: Db, env: Env) {
  return betterAuth({
    baseURL: env.API_URL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [env.STOREFRONT_URL, env.ADMIN_URL],
    database: drizzleAdapter(db, { provider: "pg", schema }),
    emailAndPassword: { enabled: true, minPasswordLength: 8 },
    user: {
      additionalFields: {
        // input: false means a sign-up request cannot set its own role.
        role: { type: "string", required: false, defaultValue: "customer", input: false },
        stripeCustomerId: { type: "string", required: false, input: false },
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;

const STAFF_ROLES = new Set(["staff", "owner"]);

declare module "fastify" {
  interface FastifyRequest {
    staff?: { id: string; email: string; role: string };
    account?: { id: string; email: string; name: string; stripeCustomerId: string | null };
  }
}

/** Fastify preHandler: 401 without a session, 403 for a signed-in customer. */
export function requireStaff(auth: Auth) {
  return async (req: FastifyRequest, reply: FastifyReply) => {
    const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
    if (!session) return reply.code(401).send({ error: "Not signed in" });
    const role = (session.user as { role?: string }).role ?? "customer";
    if (!STAFF_ROLES.has(role)) return reply.code(403).send({ error: "Staff access required" });
    req.staff = { id: session.user.id, email: session.user.email, role };
  };
}

/**
 * Route-level preHandler for owner-only actions (refunds, stock settings). Runs after
 * requireStaff, so req.staff is already set: a staff member gets 403, not 401.
 */
export async function requireOwner(req: FastifyRequest, reply: FastifyReply) {
  if (req.staff?.role !== "owner") return reply.code(403).send({ error: "Only the owner can do this" });
}

/** Fastify preHandler for customer routes: any signed-in user. */
export function requireUser(auth: Auth) {
  return async (req: FastifyRequest, reply: FastifyReply) => {
    const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
    if (!session) return reply.code(401).send({ error: "Not signed in" });
    const u = session.user as { id: string; email: string; name: string; stripeCustomerId?: string | null };
    req.account = { id: u.id, email: u.email, name: u.name, stripeCustomerId: u.stripeCustomerId ?? null };
  };
}
