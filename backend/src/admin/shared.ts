import type { FastifyReply } from "fastify";
import { z } from "zod";
import { OrderError } from "../orders/service.js";
import { SubscriptionError } from "../subscriptions/service.js";

export const uuid = z.string().uuid();
export const isUuid = (v: string) => uuid.safeParse(v).success;

/** Turn a zod failure into the API's standard 400. */
export function badRequest(reply: FastifyReply, error: z.ZodError) {
  return reply.code(400).send({ error: "Invalid request", issues: error.issues });
}

/** Map the services' typed errors onto HTTP answers; anything else is a real 500. */
export function fail(reply: FastifyReply, err: unknown) {
  if (err instanceof OrderError || err instanceof SubscriptionError) {
    return reply.code(err.status).send({ error: err.message, code: err.code });
  }
  throw err;
}
