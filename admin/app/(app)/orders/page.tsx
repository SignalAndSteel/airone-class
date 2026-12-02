"use client";

import { Button } from "@heroui/react";
import { Suspense } from "react";
import { FilterTabs, Search, useUrlState } from "@/components/list-controls";
import { Badge, Empty, ErrorNote, FulfillmentBadge, LinkRow, Loading, PageHeader, Panel, PaymentBadge } from "@/components/ui";
import type { Order } from "@/lib/api";
import { ago, date, money } from "@/lib/format";
import { useApi } from "@/lib/use-api";

const TABS = [
  { id: "to-ship", label: "To ship", query: "fulfillment=open" },
  { id: "shipped", label: "Shipped", query: "fulfillment=shipped" },
  { id: "delivered", label: "Delivered", query: "fulfillment=delivered" },
  { id: "refunded", label: "Refunded", query: "status=refunded" },
  { id: "all", label: "All", query: "" },
];
const PAGE = 50;

function OrdersList() {
  const url = useUrlState({ tab: "to-ship", q: "", page: "0" });
  const tab = TABS.find((t) => t.id === url.get("tab")) ?? TABS[0]!;
  const q = url.get("q");
  const page = Number(url.get("page")) || 0;
  // A search looks across every order, whatever tab is open.
  const filter = q ? `q=${encodeURIComponent(q)}` : tab.query;
  const { data, error, loading } = useApi<{ orders: Order[]; total: number }>(`/admin/orders?${filter}&limit=${PAGE}&offset=${page * PAGE}`);
  const toShip = tab.id === "to-ship" && !q;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <FilterTabs label="Order filter" tabs={TABS} selected={q ? "" : tab.id} onChange={(id) => url.set({ tab: id, q: "", page: "0" })} />
        <Search value={q} onChange={(v) => url.set({ q: v, page: "0" })} placeholder="Order #, email or name" />
      </div>
      <ErrorNote>{error?.message}</ErrorNote>
      <Panel padded={false}>
        {loading && !data ? (
          <Loading />
        ) : data && data.orders.length === 0 ? (
          <Empty>{q ? `No orders match “${q}”.` : toShip ? "Nothing to ship. Every paid order is on its way." : "No orders here yet."}</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>{toShip ? "Waiting" : "Date"}</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Payment</th>
                  <th>Fulfilment</th>
                  <th className="right">Total</th>
                </tr>
              </thead>
              <tbody>
                {data?.orders.map((o) => (
                  <LinkRow key={o.id} href={`/orders/${o.id}`}>
                    <td className="num font-medium whitespace-nowrap">
                      #{o.orderNumber}
                      {o.subscriptionId && (
                        <span className="ml-2">
                          <Badge tone="gold">Refill</Badge>
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap text-smoke">{toShip ? ago(o.paidAt) : date(o.createdAt)}</td>
                    <td className="max-w-[220px] truncate">{o.customerName ?? o.email ?? "—"}</td>
                    <td className="max-w-[260px] truncate text-smoke">
                      {o.items.map((i) => `${i.description}${i.quantity > 1 ? ` × ${i.quantity}` : ""}`).join(", ")}
                    </td>
                    <td>
                      <PaymentBadge status={o.status} refundedCents={o.refundedCents} />
                    </td>
                    <td>{o.status === "paid" ? <FulfillmentBadge status={o.fulfillmentStatus} /> : <span className="text-smoke">—</span>}</td>
                    <td className="right num">{money(o.totalCents ?? o.subtotalCents)}</td>
                  </LinkRow>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      {data && data.total > PAGE && (
        <div className="mt-4 flex items-center justify-between text-[13px] text-smoke">
          <span>
            {page * PAGE + 1}–{Math.min((page + 1) * PAGE, data.total)} of {data.total}
          </span>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" isDisabled={page === 0} onPress={() => url.set({ page: String(page - 1) })}>
              Previous
            </Button>
            <Button size="sm" variant="secondary" isDisabled={(page + 1) * PAGE >= data.total} onPress={() => url.set({ page: String(page + 1) })}>
              Next
            </Button>
          </div>
        </div>
      )}
    </>
  );
}

export default function OrdersPage() {
  return (
    <>
      <PageHeader title="Orders" />
      <Suspense fallback={<Loading />}>
        <OrdersList />
      </Suspense>
    </>
  );
}
