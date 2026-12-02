"use client";

import { Suspense } from "react";
import { Search, useUrlState } from "@/components/list-controls";
import { Badge, Empty, ErrorNote, LinkRow, Loading, PageHeader, Panel } from "@/components/ui";
import type { Customer } from "@/lib/api";
import { date, money } from "@/lib/format";
import { useApi } from "@/lib/use-api";

function CustomerList() {
  const url = useUrlState({ q: "" });
  const q = url.get("q");
  const { data, error, loading } = useApi<{ customers: Customer[]; total: number }>(`/admin/customers${q ? `?q=${encodeURIComponent(q)}` : ""}`);
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-smoke">{data ? `${data.total} customer${data.total === 1 ? "" : "s"}` : ""}</p>
        <Search value={q} onChange={(v) => url.set({ q: v })} placeholder="Email or name" />
      </div>
      <ErrorNote>{error?.message}</ErrorNote>
      <Panel padded={false}>
        {loading && !data ? (
          <Loading />
        ) : data && data.customers.length === 0 ? (
          <Empty>No customers found.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Type</th>
                  <th className="right">Orders</th>
                  <th className="right">Spent</th>
                  <th>Subscriptions</th>
                  <th>Last order</th>
                </tr>
              </thead>
              <tbody>
                {data?.customers.map((c) => (
                  <LinkRow key={c.key} href={`/customers/${encodeURIComponent(c.key)}`}>
                    <td className="max-w-[260px]">
                      <div className="truncate">{c.name || c.email}</div>
                      {c.name && <div className="truncate text-[12px] text-smoke">{c.email}</div>}
                    </td>
                    <td>{c.hasAccount ? <Badge tone="info">Account</Badge> : <Badge>Guest</Badge>}</td>
                    <td className="right num">{c.orderCount}</td>
                    <td className="right num">{money(c.spentCents)}</td>
                    <td>{c.activeSubscriptions ? <Badge tone="ok">{c.activeSubscriptions} active</Badge> : <span className="text-smoke">—</span>}</td>
                    <td className="whitespace-nowrap text-smoke">{date(c.lastOrderAt)}</td>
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

export default function CustomersPage() {
  return (
    <>
      <PageHeader title="Customers" />
      <Suspense fallback={<Loading />}>
        <CustomerList />
      </Suspense>
    </>
  );
}
