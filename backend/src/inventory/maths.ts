/**
 * Oil volume maths. Everything is computed in whole tenths of a millilitre so
 * that results match the numeric(…, 1) columns exactly, with no float drift.
 */

export const toTenths = (ml: number) => Math.round(ml * 10);
export const fromTenths = (tenths: number) => tenths / 10;

/** Oil drawn from the pool for one bottle: nominal volume plus the fill-loss allowance. */
export function mlPerUnit(volumeMl: number, fillLossPct: number): number {
  return fromTenths(Math.round(toTenths(volumeMl) * (1 + fillLossPct / 100)));
}

/** Oil drawn for a whole order line. */
export function mlForLine(volumeMl: number, quantity: number, fillLossPct: number): number {
  return fromTenths(toTenths(mlPerUnit(volumeMl, fillLossPct)) * quantity);
}

export function availableMl(onHandMl: number, reservedMl: number): number {
  return fromTenths(toTenths(onHandMl) - toTenths(reservedMl));
}

/** How many bottles of this size can still be sold from the pool. Never negative. */
export function sellableUnits(onHandMl: number, reservedMl: number, volumeMl: number, fillLossPct: number): number {
  const available = toTenths(onHandMl) - toTenths(reservedMl);
  const perUnit = toTenths(mlPerUnit(volumeMl, fillLossPct));
  if (available <= 0 || perUnit <= 0) return 0;
  return Math.floor(available / perUnit);
}

/* ---------- Reorder point ---------- */

/** Days of sales history the reorder maths looks at. */
export const SALES_WINDOW_DAYS = 30;

export interface ReorderInput {
  /** Oil sold in the last SALES_WINDOW_DAYS. */
  soldMl: number;
  availableMl: number;
  /** Oil held for subscribers' next shipments. */
  heldForSubscriptionsMl: number;
  leadTimeDays: number;
  safetyDays: number;
}

/**
 * Reorder point = daily mL sold × (lead time + safety days) + mL held for subscriptions.
 * The suggested order covers the lead time, the safety buffer and one more month of sales,
 * rounded up to a whole 100 mL, less what is already available.
 */
export function reorderPlan(i: ReorderInput) {
  const soldTenths = Math.max(toTenths(i.soldMl), 0);
  const available = toTenths(i.availableMl);
  const held = Math.max(toTenths(i.heldForSubscriptionsMl), 0);
  const perDayTenths = soldTenths / SALES_WINDOW_DAYS;
  const reorderPoint = Math.ceil(perDayTenths * (i.leadTimeDays + i.safetyDays)) + held;
  const target = Math.ceil(perDayTenths * (i.leadTimeDays + i.safetyDays + SALES_WINDOW_DAYS)) + held;
  const shortfall = target - available;
  const suggested = shortfall > 0 ? Math.ceil(shortfall / 1000) * 1000 : 0;
  return {
    dailyMlSold: fromTenths(Math.round(perDayTenths)),
    reorderPointMl: fromTenths(reorderPoint),
    /** Whole days the available oil lasts at the current rate; null with no recent sales. */
    daysOfCover: perDayTenths > 0 ? Math.max(Math.floor(available / perDayTenths), 0) : null,
    belowReorderPoint: reorderPoint > 0 && available <= reorderPoint,
    suggestedOrderMl: fromTenths(suggested),
  };
}
