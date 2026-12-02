"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import {
  bagTotals,
  scentId,
  scentName,
  unitCents,
  type Cadence,
  type DraftScent,
  type DraftSystem,
  type BagTotals,
  type Size,
} from "./catalog";

export type BagLine = {
  id: string;
  kind: "scent" | "system";
  name: string;
  detail: string;
  /** Integer cents for one unit. */
  unitCents: number;
  /** Days between refills, or null for a one-time purchase. */
  cadence: Cadence | null;
  qty: number;
  /** A scent shows its bottle photo (looked up by this id), or a tinted drawing without one. */
  scentId?: string;
  tone?: string;
  image?: string;
  note?: string;
};

type Shop = {
  lines: BagLine[];
  count: number;
  /** Subtotal, discounts, shipping and total, by the earlier site's rules. */
  totals: BagTotals;
  addScent: (scent: DraftScent, size: Size, cadence: Cadence | null) => void;
  addSystem: (system: DraftSystem) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  bagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  quickView: DraftScent | null;
  openQuickView: (scent: DraftScent | null) => void;
};

const ShopContext = createContext<Shop | null>(null);

/** Draft shop state: the bag lives in memory and is lost on reload. Nothing calls the API. */
export function ShopProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<BagLine[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [quickView, openQuickView] = useState<DraftScent | null>(null);

  const add = useCallback((line: Omit<BagLine, "qty">) => {
    setLines((prev) =>
      prev.some((l) => l.id === line.id)
        ? prev.map((l) => (l.id === line.id ? { ...l, qty: l.qty + 1 } : l))
        : [...prev, { ...line, qty: 1 }],
    );
  }, []);

  const addScent = useCallback<Shop["addScent"]>(
    (scent, size, cadence) =>
      add({
        id: `${scentId(scent)}_${size}_${cadence ?? "once"}`,
        kind: "scent",
        name: scentName(scent),
        detail: `${size === "8oz" ? "8 oz" : "16 oz"} · ${scent.tagline ?? scent.notes}`,
        unitCents: unitCents(size, cadence !== null),
        cadence,
        scentId: scentId(scent),
        tone: scent.tone,
      }),
    [add],
  );

  const addSystem = useCallback<Shop["addSystem"]>(
    (system) =>
      add({
        id: `system_${system.id}`,
        kind: "system",
        name: system.name,
        detail: system.type,
        unitCents: system.priceCents,
        cadence: null,
        image: system.image,
        note: system.preOrder ? "Pre-order" : undefined,
      }),
    [add],
  );

  const setQty = useCallback<Shop["setQty"]>((id, qty) => {
    setLines((prev) => (qty < 1 ? prev.filter((l) => l.id !== id) : prev.map((l) => (l.id === id ? { ...l, qty } : l))));
  }, []);

  const remove = useCallback<Shop["remove"]>((id) => setLines((prev) => prev.filter((l) => l.id !== id)), []);

  const value = useMemo<Shop>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      totals: bagTotals(lines),
      addScent,
      addSystem,
      setQty,
      remove,
      bagOpen,
      setBagOpen,
      quickView,
      openQuickView,
    }),
    [lines, addScent, addSystem, setQty, remove, bagOpen, quickView],
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop(): Shop {
  const shop = useContext(ShopContext);
  if (!shop) throw new Error("useShop must be used inside ShopProvider");
  return shop;
}
