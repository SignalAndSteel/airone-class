import { eq } from "drizzle-orm";
import type { Auth } from "../auth/auth.js";
import { adjustPool } from "../inventory/service.js";
import type { Db } from "./client.js";
import { collections, fragrances, oilMovements, oilPools, settings, user, variants } from "./schema.js";

const COLLECTIONS = [
  { slug: "boutique", name: "Boutique", count: 6, sortOrder: 1 },
  { slug: "essentials", name: "Essentials", count: 4, sortOrder: 2 },
];

/**
 * Customer-facing copy, plus the supplier name in internalRef only.
 * Notes are preliminary. marketedName stays empty so the public label is "Boutique No. 01".
 */
const FRAGRANCE_COPY: Record<
  string,
  { mood: string; notesTop: string[]; notesMiddle: string[]; notesBase: string[]; scentColor: string; internalRef: string }
> = {
  "boutique-no-01": {
    mood: "Warm, inviting and sophisticated.",
    notesTop: ["Bergamot"],
    notesMiddle: ["Mahogany"],
    notesBase: ["Soft musk"],
    scentColor: "#8a8f72",
    internalRef: "Mesa Verde",
  },
  "boutique-no-02": {
    mood: "Refreshing yet sophisticated.",
    notesTop: ["Pink grapefruit"],
    notesMiddle: ["Cyclamen", "Jasmine"],
    notesBase: ["Patchouli", "Warm spices", "Woods"],
    scentColor: "#c4a882",
    internalRef: "Big Sur",
  },
  "boutique-no-03": {
    mood: "Grounding.",
    notesTop: ["Cedarwood"],
    notesMiddle: ["Sandalwood", "Vetiver"],
    notesBase: ["Amberwood"],
    scentColor: "#a89878",
    internalRef: "Yucca Palm",
  },
  "boutique-no-04": {
    mood: "Rich leather and warm amber.",
    notesTop: ["Cardamom", "Lemon", "Leather"],
    notesMiddle: ["Sandalwood", "Cedarwood", "Cinnamon"],
    notesBase: ["Amber", "Vetiver", "Musk"],
    scentColor: "#7a5340",
    internalRef: "My Way",
  },
  "boutique-no-05": {
    mood: "Distinctive and timeless.",
    notesTop: ["Cardamom", "Violet"],
    notesMiddle: ["Iris", "Sandalwood", "Cedarwood"],
    notesBase: ["Leather", "Musk", "Smoky woods"],
    scentColor: "#b08968",
    internalRef: "Santal 33",
  },
  "boutique-no-06": {
    mood: "Calming.",
    notesTop: ["White tea", "Aloe vera"],
    notesMiddle: ["Cedarwood", "Vanilla"],
    notesBase: ["Sandalwood", "Amber", "Musk"],
    scentColor: "#d9d3c5",
    internalRef: "Dream On",
  },
  "essentials-no-01": {
    mood: "Clean and welcoming.",
    notesTop: ["Cucumber", "Coriander", "Green leaves"],
    notesMiddle: ["White tea", "Jasmine", "Violet"],
    notesBase: ["Thyme", "Soft musk"],
    scentColor: "#9aaa96",
    internalRef: "Hilton",
  },
  "essentials-no-02": {
    mood: "Fruity freshness, a smooth woody finish.",
    notesTop: ["Pink grapefruit", "Bright citrus"],
    notesMiddle: ["Sandalwood", "Soft fruity accords"],
    notesBase: ["Cedarwood", "Musk"],
    scentColor: "#e0c2a8",
    internalRef: "Sanders",
  },
  "essentials-no-03": {
    mood: "Rich and elegantly sweet.",
    notesTop: ["Saffron", "Jasmine"],
    notesMiddle: ["Amberwood", "Ambergris accord"],
    notesBase: ["Cedarwood", "Fir resin"],
    scentColor: "#8c5a52",
    internalRef: "Baccarat Rouge",
  },
  "essentials-no-04": {
    mood: "Crisp, breezy and inviting.",
    notesTop: ["Bergamot", "Marine accords"],
    notesMiddle: ["Jasmine", "Soft florals"],
    notesBase: ["Light woods", "Clean musk"],
    scentColor: "#8aa0a6",
    internalRef: "Cabana",
  },
};

/** Draft pricing from the proposal. 8 oz = 236.6 mL, 16 oz = 473.2 mL. */
const SIZES = [
  { sizeLabel: "8 oz", volumeMl: 236.6, priceCents: 7900 },
  { sizeLabel: "16 oz", volumeMl: 473.2, priceCents: 12000 },
];

export const OPENING_BALANCE_ML = 5000;

/**
 * Safe to run repeatedly. Missing collections, fragrances, variants and pools are inserted.
 * Fragrance copy is refreshed. Prices, variants and oil pools already on file are left alone.
 */
export async function seedCatalog(db: Db) {
  await db.insert(settings).values({ key: "fill_loss_pct", value: 2 }).onConflictDoNothing();

  for (const c of COLLECTIONS) {
    await db.insert(collections).values({ slug: c.slug, name: c.name, sortOrder: c.sortOrder }).onConflictDoNothing();
    const [collection] = await db.select().from(collections).where(eq(collections.slug, c.slug));

    for (let number = 1; number <= c.count; number++) {
      const slug = `${c.slug}-no-${String(number).padStart(2, "0")}`;
      await db
        .insert(fragrances)
        .values({ collectionId: collection!.id, number, slug, status: "active" })
        .onConflictDoNothing();
      const [fragrance] = await db.select().from(fragrances).where(eq(fragrances.slug, slug));

      const copy = FRAGRANCE_COPY[slug];
      if (copy) {
        await db
          .update(fragrances)
          .set({
            mood: copy.mood,
            notesTop: copy.notesTop,
            notesMiddle: copy.notesMiddle,
            notesBase: copy.notesBase,
            scentColor: copy.scentColor,
            internalRef: copy.internalRef,
          })
          .where(eq(fragrances.slug, slug));
      }

      for (const size of SIZES) {
        await db.insert(variants).values({ fragranceId: fragrance!.id, ...size }).onConflictDoNothing();
      }
      await db.insert(oilPools).values({ fragranceId: fragrance!.id }).onConflictDoNothing();
    }
  }
}

/** Give every pool that has no history an opening balance, recorded in the ledger. */
export async function seedOpeningBalances(db: Db, actorId: string, ml = OPENING_BALANCE_ML) {
  const pools = await db.select().from(oilPools);
  for (const pool of pools) {
    const [existing] = await db.select({ id: oilMovements.id }).from(oilMovements).where(eq(oilMovements.poolId, pool.id)).limit(1);
    if (existing) continue;
    await adjustPool(db, { poolId: pool.id, deltaMl: ml, reason: "receive", note: "Opening balance (seed data)", actorId });
  }
}

export async function ensureStaffUser(db: Db, auth: Auth, input: { email: string; password: string; name: string; role: "owner" | "staff" }) {
  const [existing] = await db.select().from(user).where(eq(user.email, input.email));
  if (!existing) {
    await auth.api.signUpEmail({ body: { email: input.email, password: input.password, name: input.name } });
  }
  const [updated] = await db.update(user).set({ role: input.role }).where(eq(user.email, input.email)).returning();
  return updated!;
}
