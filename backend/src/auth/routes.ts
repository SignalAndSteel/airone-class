import type { FastifyInstance } from "fastify";
import type { Auth } from "./auth.js";

/** Mounts Better Auth (sign-up, sign-in, sign-out, session) under /api/auth/*. */
export function authRoutes(auth: Auth, apiUrl: string) {
  return async (app: FastifyInstance) => {
    app.route({
      method: ["GET", "POST"],
      url: "/api/auth/*",
      handler: async (req, reply) => {
        const headers = new Headers();
        for (const [key, value] of Object.entries(req.headers)) {
          if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(", ") : value);
        }
        const hasBody = req.method !== "GET" && req.body !== undefined && req.body !== null;
        if (hasBody) headers.delete("content-length");
        const response = await auth.handler(
          new Request(new URL(req.url, apiUrl), {
            method: req.method,
            headers,
            body: hasBody ? JSON.stringify(req.body) : undefined,
          }),
        );
        reply.code(response.status);
        response.headers.forEach((value, key) => {
          if (key.toLowerCase() !== "set-cookie") reply.header(key, value);
        });
        const cookies = response.headers.getSetCookie();
        if (cookies.length) reply.header("set-cookie", cookies);
        return reply.send(response.body ? await response.text() : null);
      },
    });
  };
}
