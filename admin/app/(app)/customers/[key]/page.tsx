"use client";

import { useParams } from "next/navigation";
import { Badge, Empty, ErrorNote, FulfillmentBadge, LinkRow, Loading, PageHeader, Panel, PaymentBadge, Stat, SubscriptionBadge } from "@/components/ui";
import type { CustomerDetail } from "@/lib/api";
import { date, money } from "@/lib/format";
import { useApi } from "@/lib/use-api";

export default function CustomerPage() {
  const { key } = useParams<{ key: string }>();
  const email = decodeURIComponent(key);
  const { data: c, error } = useApi<CustomerDetail>(`/admin/customers/${encodeURIComponent(email)}`);

  if (error) return <ErrorNote>{error.message}</ErrorNote>;
  if (!c) return <Loading />;
  const subs = c.subscriptions.filter((s) => s.status !== "incomplete");

  return (
    <>
      <PageHeader
        back={{ href: "/customers", label: "Customers" }}
        eyebrow={c.account ? `Account since ${date(c.account.createdAt)}` : "Guest buyer"}
        title={
          <span className="flex flex-wrap items-center gap-3">
            {c.name || c.key}
            <span className="font-sans">{c.account ? <Badge tone="info">Account</Badge> : <Badge>Guest</Badge>}</span>
          </span>
        }
      />
      <p className="-mt-4 mb-6 text-[13px] text-smoke">
        <a href={`mailto:${c.key}`} className="underline decoration-ash underline-offset-2">
          {c.key}
        </a>
      </p>

      <div className="flex flex-col gap-6">
        <div className="stat-grid grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Spent" value={money(c.summary.spentCents)} hint="Net of refunds" />
          <Stat label="Orders" value={c.summary.orderCount} hint={c.summary.firstOrderAt ? `First ${date(c.summary.firstOrderAt)}` : undefined} />
          <Stat label="Refunded" value={money(c.summary.refundedCents)} />
          <Stat label="Last order" value={date(c.summary.lastOrderAt)} />
        </div>

        <Panel title="Subscriptions" padded={false}>
          {subs.length === 0 ? (
            <Empty>{c.account ? "No subscriptions." : "Guests can't subscribe; subscriptions need an account."}</Empty>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Refill</th>
                  <th>Every</th>
                  <th>Next shipment</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {subs.map((s) => (
                  <LinkRow key={s.id} href={`/subscriptions/${s.id}`}>
                    <td>{s.description}</td>
                    <td>{s.cadenceDays} days</td>
                    <td>{s.pausedAt ? "Paused" : date(s.nextShipmentAt)}</td>
                    <td>
                      <SubscriptionBadge sub={s} />
                    </td>
                  </LinkRow>
                ))}
              </tbody>
            </table>
          )}
        </Panel>

        <Panel title="Orders" padded={false}>
          {c.orders.length === 0 ? (
            <Empty>No orders.</Empty>
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Payment</th>
                    <th>Fulfilment</th>
                    <th className="right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {c.orders.map((o) => (
                    <LinkRow key={o.id} href={`/orders/${o.id}`}>
                      <td className="num font-medium">#{o.orderNumber}</td>
                      <td className="whitespace-nowrap">{date(o.createdAt)}</td>
                      <td className="max-w-[280px] truncate text-smoke">{o.items.map((i) => i.description).join(", ")}</td>
                      <td>
                        <PaymentBadge status={o.status} refundedCents={o.refundedCents} />
                      </td>
                      <td>{o.status === "paid" ? <FulfillmentBadge status={o.fulfillmentStatus} /> : "—"}</td>
                      <td className="right num">{money(o.totalCents ?? o.subtotalCents)}</td>
                    </LinkRow>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
