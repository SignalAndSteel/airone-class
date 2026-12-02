import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  /** API_PORT in the shared root .env; PORT when a host such as Coolify sets it. */
  API_PORT: z.coerce.number().int().optional(),
  PORT: z.coerce.number().int().optional(),
  DATABASE_URL: z.string().min(1),
  API_URL: z.string().url().default("http://localhost:4000"),
  STOREFRONT_URL: z.string().url().default("http://localhost:3100"),
  ADMIN_URL: z.string().url().default("http://localhost:3101"),
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
  STRIPE_SECRET_KEY: z.string().optional().transform((v) => v || undefined),
  STRIPE_WEBHOOK_SECRET: z.string().optional().transform((v) => v || undefined),
  OWNER_EMAIL: z.string().email().optional(),
  OWNER_PASSWORD: z.string().min(8).optional(),
});

export type Env = Omit<z.infer<typeof schema>, "API_PORT" | "PORT"> & { PORT: number };

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = schema.safeParse(source);
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `  ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Invalid environment:\n${problems}`);
  }
  const { API_PORT, PORT, ...rest } = parsed.data;
  return { ...rest, PORT: PORT ?? API_PORT ?? 4000 };
}
