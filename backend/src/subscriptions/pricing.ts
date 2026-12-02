/** From the proposal: subscriptions are 20% off, delivered every 30, 45 or 60 days. */
export const SUBSCRIPTION_DISCOUNT_PCT = 20;
export const CADENCE_DAYS = [30, 45, 60] as const;
export type CadenceDays = (typeof CADENCE_DAYS)[number];

export const isCadence = (n: number): n is CadenceDays => (CADENCE_DAYS as readonly number[]).includes(n);

export const subscriptionPriceCents = (priceCents: number) => Math.round(priceCents * (1 - SUBSCRIPTION_DISCOUNT_PCT / 100));

const sizeKey = (sizeLabel: string) => sizeLabel.toLowerCase().replace(/[^a-z0-9]/g, "");
export const productIdFor = (slug: string, sizeLabel: string) => `airone_${slug}_${sizeKey(sizeLabel)}`;
/** Stripe price lookup key, e.g. "boutique-no-01_8oz_once" or "boutique-no-01_8oz_sub30". */
export const lookupKeyFor = (slug: string, sizeLabel: string, cadenceDays?: number) =>
  `${slug}_${sizeKey(sizeLabel)}_${cadenceDays ? `sub${cadenceDays}` : "once"}`;
