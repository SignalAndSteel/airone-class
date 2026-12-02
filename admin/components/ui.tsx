"use client";

import { Button, Modal, Spinner } from "@heroui/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import type { FulfillmentStatus, OrderStatus, Subscription } from "@/lib/api";

export function PageHeader({ eyebrow, title, actions, back }: { eyebrow?: ReactNode; title: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-7">
      {back && (
        <Link href={back.href} className="mb-3 inline-block text-[13px] text-smoke hover:text-ink">
          ← {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
          <h1 className="page-title">{title}</h1>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function Panel({ title, actions, children, className = "", padded = true }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string; padded?: boolean }) {
  return (
    <section className={`min-w-0 rounded-md border border-line bg-panel ${className}`}>
      {(title || actions) && (
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          {title && <h2 className="text-[13px] font-medium">{title}</h2>}
          {actions}
        </div>
      )}
      {/* Unpadded panels hold tables: let a wide one scroll inside the panel, not the page. */}
      <div className={padded ? "p-5" : "overflow-x-auto"}>{children}</div>
    </section>
  );
}

export function Stat({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: ReactNode; tone?: "warn" | "bad" }) {
  return (
    <div className="stat-card rounded-md border border-line bg-panel px-5 py-4">
      <p className="eyebrow">{label}</p>
      <p className={`num mt-2 text-[26px] leading-none font-light ${tone === "bad" ? "text-[var(--tone-bad)]" : tone === "warn" ? "text-[var(--tone-warn)]" : ""}`}>{value}</p>
      {hint && <p className="mt-2 text-xs text-smoke">{hint}</p>}
    </div>
  );
}

type Tone = "neutral" | "ok" | "warn" | "bad" | "info" | "gold";
const TONES: Record<Tone, string> = {
  neutral: "bg-[var(--tone-neutral-bg)] text-[var(--tone-neutral)]",
  ok: "bg-[var(--tone-ok-bg)] text-[var(--tone-ok)]",
  warn: "bg-[var(--tone-warn-bg)] text-[var(--tone-warn)]",
  bad: "bg-[var(--tone-bad-bg)] text-[var(--tone-bad)]",
  info: "bg-[var(--tone-info-bg)] text-[var(--tone-info)]",
  gold: "bg-[var(--tone-gold-bg)] text-[var(--tone-gold)]",
};

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${TONES[tone]}`}>{children}</span>;
}

export function PaymentBadge({ status, refundedCents = 0 }: { status: OrderStatus; refundedCents?: number }) {
  if (status === "paid" && refundedCents > 0) return <Badge tone="warn">Partly refunded</Badge>;
  const map: Record<OrderStatus, [Tone, string]> = {
    pending: ["neutral", "Awaiting payment"],
    paid: ["ok", "Paid"],
    cancelled: ["neutral", "Cancelled"],
    refunded: ["bad", "Refunded"],
  };
  const [tone, label] = map[status];
  return <Badge tone={tone}>{label}</Badge>;
}

export function FulfillmentBadge({ status }: { status: FulfillmentStatus }) {
  const map: Record<FulfillmentStatus, [Tone, string]> = {
    unfulfilled: ["warn", "To pack"],
    packed: ["info", "Packed"],
    shipped: ["gold", "Shipped"],
    delivered: ["ok", "Delivered"],
  };
  const [tone, label] = map[status];
  return <Badge tone={tone}>{label}</Badge>;
}

export function SubscriptionBadge({ sub }: { sub: Pick<Subscription, "status" | "pausedAt" | "cancelAtPeriodEnd" | "skippedShipmentAt"> }) {
  if (sub.status === "active" && sub.pausedAt) return <Badge tone="info">Paused</Badge>;
  if (sub.status === "active" && sub.cancelAtPeriodEnd) return <Badge tone="warn">Ending</Badge>;
  if (sub.status === "active" && sub.skippedShipmentAt) return <Badge tone="gold">Next skipped</Badge>;
  const map: Record<Subscription["status"], [Tone, string]> = {
    incomplete: ["neutral", "Checkout open"],
    active: ["ok", "Active"],
    past_due: ["bad", "Payment failed"],
    cancelled: ["neutral", "Cancelled"],
  };
  const [tone, label] = map[sub.status];
  return <Badge tone={tone}>{label}</Badge>;
}

export function Loading() {
  return (
    <div className="flex justify-center py-16">
      <Spinner size="sm" />
    </div>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  if (!children) return null;
  return <p className="rounded border border-[var(--tone-bad-line)] bg-[var(--tone-bad-bg)] px-3 py-2 text-[13px] text-[var(--tone-bad)]">{children}</p>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="px-5 py-10 text-center text-[13px] text-smoke">{children}</p>;
}

/** A table row that opens a page when clicked (and from the keyboard). */
export function LinkRow({ href, children }: { href: string; children: ReactNode }) {
  const router = useRouter();
  return (
    <tr
      data-href={href}
      tabIndex={0}
      onClick={() => router.push(href)}
      onKeyDown={(e) => {
        if (e.key === "Enter") router.push(href);
      }}
    >
      {children}
    </tr>
  );
}

/** Controlled dialog used for every confirm-or-fill-in step. */
export function Dialog({
  open,
  onOpenChange,
  title,
  children,
  confirmLabel,
  onConfirm,
  pending,
  danger,
  confirmDisabled,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  pending?: boolean;
  danger?: boolean;
  confirmDisabled?: boolean;
}) {
  return (
    <Modal.Backdrop isOpen={open} onOpenChange={onOpenChange}>
      <Modal.Container>
        <Modal.Dialog className="sm:max-w-[460px]">
          <Modal.Header>
            <Modal.Heading className="text-[15px] font-medium">{title}</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="flex flex-col gap-4 text-[13px]">{children}</Modal.Body>
          <Modal.Footer>
            <Button variant="ghost" onPress={() => onOpenChange(false)} isDisabled={pending}>
              Cancel
            </Button>
            <Button variant={danger ? "danger" : "primary"} onPress={onConfirm} isPending={pending} isDisabled={confirmDisabled}>
              {confirmLabel}
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

export function KeyValue({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[minmax(72px,auto)_1fr] gap-x-5 gap-y-2.5 text-[13px]">
      {rows.map(([k, v], i) => (
        <div key={i} className="contents">
          <dt className="text-smoke">{k}</dt>
          <dd className="min-w-0 break-words">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
