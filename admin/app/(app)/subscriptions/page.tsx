"use client";

import { Suspense } from "react";
import { FilterTabs, Search, useUrlState } from "@/components/list-controls";
import { Empty, ErrorNote, LinkRow, Loading, PageHeader, Panel, SubscriptionBadge } from "@/components/ui";
import type { Subscription } from "@/lib/api";
import { date, ml, money } from "@/lib/format";
import { useApi } from "@/lib/use-api";

const TABS = [
  { id: "active", label: "Active" },
  { id: "paused", label: "Paused" },
  { id: "past_due", label: "Payment failed" },
  { id: "cancelled", label: "Cancelled" },
  { id: "all", label: "All" },
];

function SubscriptionList() {
  const url = useUrlState({ status: "active", q: "" });
  const status = url.get("status");
  const q = url.get("q");
  const params = new URLSearchParams();
  if (status !== "all") params.set("status", status);
  if (q) params.set("q", q);
  const { data, error, loading } = useApi<{ subscriptions: Subscription[] }>(`/admin/subscriptions?${params}`);
  // Abandoned checkouts never became subscriptions; hide them unless asked for.
  const rows = data?.subscriptions.filter((s) => status !== "all" || s.status !== "incomplete");

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <FilterTabs label="Subscription status" tabs={TABS} selected={status} onChange={(id) => url.set({ status: id })} />
        <Search value={q} onChange={(v) => url.set({ q: v })} placeholder="Customer or fragrance" />
      </div>
      <ErrorNote>{error?.message}</ErrorNote>
      <Panel padded={false}>
        {loading && !data ? (
          <Loading />
        ) : rows && rows.length === 0 ? (
          <Empty>No subscriptions here.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Refill</th>
                  <th>Every</th>
                  <th>Next shipment</th>
                  <th>Status</th>
                  <th className="right">Held</th>
                  <th className="right">Price</th>
                </tr>
              </thead>
              <tbody>
                {rows?.map((s) => (
                  <LinkRow key={s.id} href={`/subscriptions/${s.id}`}>
                    <td className="max-w-[220px]">
                      <div className="truncate">{s.customerName || s.customerEmail}</div>
                      {s.customerName && <div className="truncate text-[12px] text-smoke">{s.customerEmail}</div>}
                    </td>
                    <td>
                      {s.description}
                      {s.quantity > 1 && <span className="text-smoke"> × {s.quantity}</span>}
                    </td>
                    <td className="num whitespace-nowrap">{s.cadenceDays} days</td>
                    <td className="num whitespace-nowrap">{s.pausedAt ? "Paused" : s.cancelAtPeriodEnd ? "None (ending)" : date(s.nextShipmentAt)}</td>
                    <td>
                      <SubscriptionBadge sub={s} />
                    </td>
                    <td className="right num">{ml(s.heldMl)}</td>
                    <td className="right num">{money(s.unitPriceCents * s.quantity)}</td>
                  </LinkRow>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}

export default function SubscriptionsPage() {
  return (
    <>
      <PageHeader title="Subscriptions" />
      <Suspense fallback={<Loading />}>
        <SubscriptionList />
      </Suspense>
    </>
  );
}
