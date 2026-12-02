"use client";

import Link from "next/link";
import { Badge, Empty, ErrorNote, LinkRow, Loading, PageHeader, Panel, Stat } from "@/components/ui";
import type { Dashboard } from "@/lib/api";
import { ago, date, ml, money } from "@/lib/format";
import { useApi } from "@/lib/use-api";

export default function DashboardPage() {
  const { data: d, error, loading } = useApi<Dashboard>("/admin/dashboard");
  const month = new Date().toLocaleDateString("en-US", { month: "long" });

  return (
    <>
      <PageHeader eyebrow={new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} title="Dashboard" />
      {loading && !d && <Loading />}
      <ErrorNote>{error?.message}</ErrorNote>
      {d && (
        <div className="flex flex-col gap-6">
          <div className="stat-grid grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label={`Revenue · ${month}`} value={money(d.revenueCents)} hint={`${d.orderCount} order${d.orderCount === 1 ? "" : "s"}, net of refunds`} />
            <Stat
              label="To ship"
              value={d.shipping.toShip}
              tone={d.shipping.toShip > 0 ? "warn" : undefined}
              hint={d.shipping.oldestPaidAt ? `Oldest paid ${ago(d.shipping.oldestPaidAt)}` : "Nothing waiting"}
            />
            <Stat label="Recurring revenue" value={money(d.subscriptions.mrrCents)} hint="Per month, paused excluded" />
            <Stat
              label="Subscribers"
              value={d.subscriptions.activeSubscribers}
              hint={d.subscriptions.pausedSubscribers ? `${d.subscriptions.pausedSubscribers} paused` : "Active"}
            />
          </div>

          {d.subscriptions.overCommittedPools.length > 0 && (
            <div className="rounded-md border border-[var(--tone-bad-line)] bg-[var(--tone-bad-bg)] px-5 py-4 text-[13px] text-[var(--tone-bad)]">
              <strong className="font-medium">More oil is promised than is on hand: </strong>
              {d.subscriptions.overCommittedPools.map((p) => `${p.label} (${ml(p.availableMl)})`).join(", ")}. Reorder these first.
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel
              title="Reorder now"
              actions={<Link href="/inventory" className="text-xs text-smoke hover:text-ink">Inventory →</Link>}
              padded={false}
            >
              {d.belowReorderPoint.length === 0 ? (
                <Empty>Every fragrance is above its reorder point.</Empty>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Fragrance</th>
                      <th className="right">Available</th>
                      <th className="right">Cover</th>
                      <th className="right">Suggested order</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.belowReorderPoint.map((p) => (
                      <LinkRow key={p.poolId} href={`/inventory/${p.poolId}`}>
                        <td>{p.label}</td>
                        <td className="right num">{ml(p.availableMl)}</td>
                        <td className="right num">{p.daysOfCover === null ? "—" : `${p.daysOfCover} days`}</td>
                        <td className="right num font-medium">{ml(p.suggestedOrderMl)}</td>
                      </LinkRow>
                    ))}
                  </tbody>
                </table>
              )}
            </Panel>

            <Panel
              title="Renewals in the next 30 days"
              actions={<Link href="/subscriptions?status=active" className="text-xs text-smoke hover:text-ink">Subscriptions →</Link>}
              padded={false}
            >
              {d.subscriptions.renewalsNext30Days.length === 0 ? (
                <Empty>No renewals due.</Empty>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Refill</th>
                      <th className="right">Oil</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.subscriptions.renewalsNext30Days.slice(0, 8).map((r) => (
                      <LinkRow key={r.subscriptionId} href={`/subscriptions/${r.subscriptionId}`}>
                        <td className="num whitespace-nowrap">{date(r.nextShipmentAt)}</td>
                        <td>
                          {r.description}
                          {r.quantity > 1 && <span className="text-smoke"> × {r.quantity}</span>}
                        </td>
                        <td className="right num">{ml(r.mlPerShipment)}</td>
                      </LinkRow>
                    ))}
                  </tbody>
                </table>
              )}
            </Panel>
          </div>

          <Panel title="Lowest stock" padded={false}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Fragrance</th>
                  <th className="right">Available</th>
                  {d.lowestPools[0]?.sizes.map((s) => (
                    <th key={s.size} className="right">
                      {s.size} left
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {d.lowestPools.map((p) => (
                  <LinkRow key={p.poolId} href={`/inventory/${p.poolId}`}>
                    <td>{p.label}</td>
                    <td className="right num">{p.availableMl < 0 ? <Badge tone="bad">{ml(p.availableMl)}</Badge> : ml(p.availableMl)}</td>
                    {p.sizes.map((s) => (
                      <td key={s.size} className="right num">
                        {s.sellable}
                      </td>
                    ))}
                  </LinkRow>
                ))}
              </tbody>
            </table>
          </Panel>
        </div>
      )}
    </>
  );
}
