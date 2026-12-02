"use client";

import { Button, Input, Label, TextField } from "@heroui/react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Dialog, Empty, ErrorNote, FulfillmentBadge, KeyValue, LinkRow, Loading, PageHeader, Panel, PaymentBadge, SubscriptionBadge } from "@/components/ui";
import { api, type SubscriptionDetail } from "@/lib/api";
import { addressLines, date, dateTime, ml, money, signedMl } from "@/lib/format";
import { useAction, useApi } from "@/lib/use-api";

type ActionName = "skip" | "pause" | "resume" | "cancel";

const CONFIRM: Record<ActionName, { title: string; body: string; label: string; danger?: boolean }> = {
  skip: {
    title: "Skip the next shipment?",
    body: "Nothing is charged or shipped on the next date. The subscription carries on one cycle later.",
    label: "Skip shipment",
  },
  pause: {
    title: "Pause this subscription?",
    body: "Stripe stops charging until you resume it. The next shipment's oil stays held, so resuming always works.",
    label: "Pause",
  },
  resume: {
    title: "Resume this subscription?",
    body: "Charging starts again from Stripe's next billing date.",
    label: "Resume",
  },
  cancel: {
    title: "Cancel this subscription?",
    body: "No further shipments. The subscription ends at the close of the current period, and the held oil goes back into stock now. This can't be undone here.",
    label: "Cancel subscription",
    danger: true,
  },
};

export default function SubscriptionPage() {
  const { id } = useParams<{ id: string }>();
  const { data: sub, error, reload } = useApi<SubscriptionDetail>(`/admin/subscriptions/${id}`);
  const [confirm, setConfirm] = useState<ActionName | null>(null);
  const [editAddress, setEditAddress] = useState(false);
  const action = useAction();

  if (error) return <ErrorNote>{error.message}</ErrorNote>;
  if (!sub) return <Loading />;

  const live = sub.status === "active" && !sub.cancelAtPeriodEnd;
  const canSkip = live && !sub.pausedAt && !sub.skippedShipmentAt && !!sub.nextShipmentAt;
  const run = (name: ActionName) =>
    action.run(async () => {
      await api(`/admin/subscriptions/${sub.id}/${name}`, { method: "POST" });
      setConfirm(null);
      reload();
    });

  return (
    <>
      <PageHeader
        back={{ href: "/subscriptions", label: "Subscriptions" }}
        eyebrow={`Since ${date(sub.createdAt)}`}
        title={
          <span className="flex flex-wrap items-center gap-3">
            {sub.description}
            <span className="font-sans">
              <SubscriptionBadge sub={sub} />
            </span>
          </span>
        }
        actions={
          live && (
            <>
              {canSkip && (
                <Button variant="secondary" onPress={() => setConfirm("skip")}>
                  Skip next
                </Button>
              )}
              {sub.pausedAt ? (
                <Button variant="secondary" onPress={() => setConfirm("resume")}>
                  Resume
                </Button>
              ) : (
                <Button variant="secondary" onPress={() => setConfirm("pause")}>
                  Pause
                </Button>
              )}
              <Button variant="danger-soft" onPress={() => setConfirm("cancel")}>
                Cancel…
              </Button>
            </>
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="stat-grid grid grid-cols-2 gap-3 md:grid-cols-4">
            <Fact label="Next shipment" value={sub.pausedAt ? "Paused" : sub.cancelAtPeriodEnd ? "None" : date(sub.nextShipmentAt)} />
            <Fact label="Every" value={`${sub.cadenceDays} days`} />
            <Fact label="Price" value={money(sub.unitPriceCents * sub.quantity)} />
            <Fact label="Oil held" value={ml(sub.heldMl)} />
          </div>
          {sub.skippedShipmentAt && (
            <p className="rounded border border-line bg-panel px-4 py-3 text-[13px] text-smoke">
              The shipment due {date(sub.skippedShipmentAt)} was skipped.
            </p>
          )}

          <Panel title="Shipments" padded={false}>
            {sub.shipments.length === 0 ? (
              <Empty>No shipments yet.</Empty>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Paid</th>
                    <th>Payment</th>
                    <th>Fulfilment</th>
                    <th className="right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {sub.shipments.map((o) => (
                    <LinkRow key={o.id} href={`/orders/${o.id}`}>
                      <td className="num font-medium">#{o.orderNumber}</td>
                      <td>{date(o.paidAt)}</td>
                      <td>
                        <PaymentBadge status={o.status} refundedCents={o.refundedCents} />
                      </td>
                      <td>{o.status === "paid" ? <FulfillmentBadge status={o.fulfillmentStatus} /> : "—"}</td>
                      <td className="right num">{money(o.totalCents)}</td>
                    </LinkRow>
                  ))}
                </tbody>
              </table>
            )}
          </Panel>

          <Panel title="Oil held and shipped" padded={false}>
            {sub.movements.length === 0 ? (
              <Empty>No oil movements.</Empty>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>When</th>
                    <th>Movement</th>
                    <th className="right">On hand</th>
                    <th className="right">Held</th>
                  </tr>
                </thead>
                <tbody>
                  {sub.movements.map((m) => (
                    <tr key={m.id}>
                      <td className="whitespace-nowrap text-smoke">{dateTime(m.createdAt)}</td>
                      <td>
                        <span className="capitalize">{m.reason}</span>
                        {m.note && <span className="text-smoke"> · {m.note}</span>}
                      </td>
                      <td className="right num">{m.deltaMl ? signedMl(m.deltaMl) : "—"}</td>
                      <td className="right num">{m.reservedDeltaMl ? signedMl(m.reservedDeltaMl) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Panel>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Panel title="Customer">
            <KeyValue
              rows={[
                ["Name", sub.customerName || "—"],
                [
                  "Email",
                  <Link key="e" className="underline decoration-ash underline-offset-2" href={`/customers/${encodeURIComponent(sub.customerEmail.toLowerCase())}`}>
                    {sub.customerEmail}
                  </Link>,
                ],
              ]}
            />
          </Panel>
          <Panel
            title="Ships to"
            actions={
              sub.status !== "cancelled" && (
                <Button size="sm" variant="ghost" onPress={() => setEditAddress(true)}>
                  Edit
                </Button>
              )
            }
          >
            {sub.shippingAddress ? (
              <address className="text-[13px] leading-relaxed not-italic">
                {sub.shippingName && <div className="font-medium">{sub.shippingName}</div>}
                {addressLines(sub.shippingAddress).map((l) => (
                  <div key={l}>{l}</div>
                ))}
              </address>
            ) : (
              <p className="text-[13px] text-smoke">No address yet.</p>
            )}
          </Panel>
          <Panel title="Stripe">
            <p className="font-mono text-[11px] break-all text-smoke">{sub.stripeSubscriptionId ?? "Not created yet"}</p>
          </Panel>
        </div>
      </div>

      {confirm && (
        <Dialog
          open
          onOpenChange={(o) => {
            if (!o) {
              setConfirm(null);
              action.setError(null);
            }
          }}
          title={CONFIRM[confirm].title}
          confirmLabel={CONFIRM[confirm].label}
          danger={CONFIRM[confirm].danger}
          pending={action.pending}
          onConfirm={() => run(confirm)}
        >
          <p className="text-smoke">{CONFIRM[confirm].body}</p>
          <ErrorNote>{action.error}</ErrorNote>
        </Dialog>
      )}
      {editAddress && <AddressDialog sub={sub} onClose={() => setEditAddress(false)} onDone={reload} />}
    </>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat-card rounded-md border border-line bg-panel px-4 py-3">
      <p className="eyebrow !text-[10px]">{label}</p>
      <p className="num mt-1 text-[15px]">{value}</p>
    </div>
  );
}

function AddressDialog({ sub, onClose, onDone }: { sub: SubscriptionDetail; onClose: () => void; onDone: () => void }) {
  const a = sub.shippingAddress ?? {};
  const [form, setForm] = useState({
    name: sub.shippingName ?? "",
    line1: a.line1 ?? "",
    line2: a.line2 ?? "",
    city: a.city ?? "",
    state: a.state ?? "",
    postal_code: a.postal_code ?? "",
  });
  const action = useAction();
  const field = (key: keyof typeof form, label: string, className = "") => (
    <TextField value={form[key]} onChange={(v) => setForm({ ...form, [key]: v })} className={`flex flex-col gap-1.5 ${className}`}>
      <Label className="text-[12px] font-medium">{label}</Label>
      <Input />
    </TextField>
  );
  return (
    <Dialog
      open
      onOpenChange={(o) => !o && onClose()}
      title="Change shipping address"
      confirmLabel="Save address"
      pending={action.pending}
      confirmDisabled={!form.name.trim() || !form.line1.trim() || !form.city.trim() || !form.state.trim() || !form.postal_code.trim()}
      onConfirm={() =>
        action.run(async () => {
          const { name, ...address } = form;
          await api(`/admin/subscriptions/${sub.id}/address`, {
            method: "PATCH",
            body: { name, address: { ...address, line2: address.line2 || null, country: "US" } },
          });
          onClose();
          onDone();
        })
      }
    >
      <p className="text-smoke">Future shipments go here. Orders already created keep their address.</p>
      {field("name", "Name")}
      {field("line1", "Address")}
      {field("line2", "Apartment, suite (optional)")}
      <div className="grid grid-cols-[1fr_72px_100px] gap-3">
        {field("city", "City")}
        {field("state", "State")}
        {field("postal_code", "ZIP")}
      </div>
      <ErrorNote>{action.error}</ErrorNote>
    </Dialog>
  );
}
