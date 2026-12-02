"use client";

import { Badge, ErrorNote, LinkRow, Loading, PageHeader, Panel, Stat } from "@/components/ui";
import type { Pool } from "@/lib/api";
import { ml } from "@/lib/format";
import { useApi } from "@/lib/use-api";

export default function InventoryPage() {
  const { data, error } = useApi<{ fillLossPct: number; salesWindowDays: number; pools: Pool[] }>("/admin/inventory");
  const pools = data?.pools ?? [];
  const sizes = pools[0]?.sizes.map((s) => s.size) ?? [];
  const toReorder = pools.filter((p) => p.status === "active" && p.reorder.belowReorderPoint);

  return (
    <>
      <PageHeader title="Inventory" eyebrow="Oil by volume, per fragrance" />
      <ErrorNote>{error?.message}</ErrorNote>
      {!data && !error && <Loading />}
      {data && (
        <div className="flex flex-col gap-6">
          <div className="stat-grid grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Oil on hand" value={ml(Math.round(pools.reduce((s, p) => s + p.onHandMl, 0)))} hint={`${pools.length} fragrances`} />
            <Stat
              label="Held"
              value={ml(Math.round(pools.reduce((s, p) => s + p.reservedMl, 0)))}
              hint={`${ml(Math.round(pools.reduce((s, p) => s + p.reservedForSubscriptionsMl, 0)))} for subscribers`}
            />
            <Stat label="To reorder" value={toReorder.length} tone={toReorder.length ? "warn" : undefined} hint="At or below reorder point" />
            <Stat label="Fill loss" value={`${data.fillLossPct}%`} hint="Added to every bottle" />
          </div>

          <Panel padded={false}>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Fragrance</th>
                    <th className="right">On hand</th>
                    <th className="right">Held</th>
                    <th className="right">Available</th>
                    {sizes.map((s) => (
                      <th key={s} className="right">
                        {s}
                      </th>
                    ))}
                    <th className="right">Sold / day</th>
                    <th className="right">Cover</th>
                    <th>Reorder</th>
                  </tr>
                </thead>
                <tbody>
                  {pools.map((p) => (
                    <LinkRow key={p.poolId} href={`/inventory/${p.poolId}`}>
                      <td className="whitespace-nowrap">
                        {p.label}
                        {p.status !== "active" && (
                          <span className="ml-2">
                            <Badge>{p.status}</Badge>
                          </span>
                        )}
                      </td>
                      <td className="right num">{ml(p.onHandMl)}</td>
                      <td className="right num text-smoke">{ml(p.reservedMl)}</td>
                      <td className={`right num font-medium ${p.overCommitted ? "text-[var(--tone-bad)]" : ""}`}>{ml(p.availableMl)}</td>
                      {p.sizes.map((s) => (
                        <td key={s.size} className="right num">
                          {s.sellable}
                        </td>
                      ))}
                      <td className="right num text-smoke">{p.reorder.dailyMlSold ? ml(p.reorder.dailyMlSold) : "—"}</td>
                      <td className="right num">{p.reorder.daysOfCover === null ? "—" : `${p.reorder.daysOfCover} d`}</td>
                      <td>
                        {p.overCommitted ? (
                          <Badge tone="bad">Over-promised</Badge>
                        ) : p.reorder.belowReorderPoint ? (
                          <Badge tone="warn">Order {ml(p.reorder.suggestedOrderMl)}</Badge>
                        ) : (
                          <span className="text-[12px] text-smoke">OK</span>
                        )}
                      </td>
                    </LinkRow>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
          <p className="text-[12px] text-smoke">
            Bottle columns show how many more of each size can be sold from available oil. Sales rate is the last {data.salesWindowDays} days.
          </p>
        </div>
      )}
    </>
  );
}
