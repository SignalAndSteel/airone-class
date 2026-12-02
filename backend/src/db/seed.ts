import { createAuth } from "../auth/auth.js";
import { loadEnv } from "../env.js";
import { createDb } from "./client.js";
import { ensureStaffUser, seedCatalog, seedOpeningBalances } from "./seed-data.js";

const env = loadEnv();
if (!env.OWNER_EMAIL || !env.OWNER_PASSWORD) {
  throw new Error("Set OWNER_EMAIL and OWNER_PASSWORD before seeding.");
}
const { db, pool } = createDb(env.DATABASE_URL);
const auth = createAuth(db, env);

await seedCatalog(db);
const owner = await ensureStaffUser(db, auth, {
  email: env.OWNER_EMAIL,
  password: env.OWNER_PASSWORD,
  name: "Owner",
  role: "owner",
});
await seedOpeningBalances(db, owner.id);
await pool.end();
console.log(`Seeded catalog, opening balances and owner ${owner.email}.`);
