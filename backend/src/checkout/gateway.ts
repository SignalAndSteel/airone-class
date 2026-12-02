import Stripe from "stripe";

export interface CheckoutSessionInput {
  orderId: string;
  lines: { name: string; unitAmountCents: number; quantity: number }[];
  currency: string;
  email?: string;
  successUrl: string;
  cancelUrl: string;
  expiresAt: Date;
}

/** The one seam between us and the payment provider, so tests can swap in a fake. */
export interface SubscriptionCheckoutInput {
  subscriptionId: string;
  customerId: string;
  priceLookupKey: string;
  quantity: number;
  successUrl: string;
  cancelUrl: string;
  expiresAt: Date;
}

export interface PaymentGateway {
  createCheckoutSession(input: CheckoutSessionInput): Promise<{ id: string; url: string }>;
  /** Find or create the provider's customer record for one of our users. */
  ensureCustomer(input: { userId: string; email: string; name: string }): Promise<string>;
  createSubscriptionCheckout(input: SubscriptionCheckoutInput): Promise<{ id: string; url: string }>;
  /** Move the next charge to `until` without charging anything now. */
  deferNextCharge(providerSubscriptionId: string, until: Date): Promise<void>;
  cancelAtPeriodEnd(providerSubscriptionId: string): Promise<void>;
  /**
   * Refund part or all of a payment. Pass the payment intent for one-time orders, or the
   * invoice for a subscription shipment. `idempotencyKey` makes a retried call return the same refund.
   */
  refund(input: {
    paymentIntentId: string | null;
    invoiceId: string | null;
    amountCents: number;
    orderId: string;
    idempotencyKey: string;
  }): Promise<{ id: string }>;
  /** Stop charging until resumed. Invoices raised meanwhile are voided. */
  pauseBilling(providerSubscriptionId: string): Promise<void>;
  /** Start charging again; returns when the next charge falls, if the provider says. */
  resumeBilling(providerSubscriptionId: string): Promise<{ nextChargeAt: Date | null }>;
}

export function createStripeGateway(stripe: Stripe): PaymentGateway {
  return {
    async createCheckoutSession(input) {
      const session = await stripe.checkout.sessions.create(
        {
        mode: "payment",
        // Every buyer gets a Stripe customer, so a later subscription or invoice can attach to it.
        customer_creation: "always",
        client_reference_id: input.orderId,
        metadata: { order_id: input.orderId },
        customer_email: input.email,
        line_items: input.lines.map((l) => ({
          quantity: l.quantity,
          price_data: { currency: input.currency, unit_amount: l.unitAmountCents, product_data: { name: l.name } },
        })),
        shipping_address_collection: { allowed_countries: ["US"] },
        success_url: input.successUrl,
        cancel_url: input.cancelUrl,
        expires_at: Math.floor(input.expiresAt.getTime() / 1000),
        },
        // A retried request for the same order returns the same session instead of a second one.
        { idempotencyKey: `checkout-${input.orderId}` },
      );
      if (!session.url) throw new Error("Stripe returned a checkout session without a URL");
      return { id: session.id, url: session.url };
    },

    async ensureCustomer({ userId, email, name }) {
      const customer = await stripe.customers.create(
        { email, name, metadata: { user_id: userId } },
        { idempotencyKey: `customer-${userId}` },
      );
      return customer.id;
    },

    async createSubscriptionCheckout(input) {
      const prices = await stripe.prices.list({ lookup_keys: [input.priceLookupKey], active: true, limit: 1 });
      const price = prices.data[0];
      if (!price) throw new Error(`No Stripe price with lookup key ${input.priceLookupKey}; run npm run stripe:sync`);
      const session = await stripe.checkout.sessions.create(
        {
          mode: "subscription",
          customer: input.customerId,
          client_reference_id: input.subscriptionId,
          metadata: { subscription_id: input.subscriptionId },
          // Copied onto the Stripe subscription, and from there onto every invoice it raises.
          subscription_data: { metadata: { subscription_id: input.subscriptionId } },
          line_items: [{ price: price.id, quantity: input.quantity }],
          shipping_address_collection: { allowed_countries: ["US"] },
          success_url: input.successUrl,
          cancel_url: input.cancelUrl,
          expires_at: Math.floor(input.expiresAt.getTime() / 1000),
        },
        { idempotencyKey: `sub-checkout-${input.subscriptionId}` },
      );
      if (!session.url) throw new Error("Stripe returned a checkout session without a URL");
      return { id: session.id, url: session.url };
    },

    async deferNextCharge(providerSubscriptionId, until) {
      await stripe.subscriptions.update(providerSubscriptionId, {
        trial_end: Math.floor(until.getTime() / 1000),
        proration_behavior: "none",
      });
    },

    async cancelAtPeriodEnd(providerSubscriptionId) {
      await stripe.subscriptions.update(providerSubscriptionId, { cancel_at_period_end: true });
    },

    async refund({ paymentIntentId, invoiceId, amountCents, orderId, idempotencyKey }) {
      let paymentIntent = paymentIntentId;
      if (!paymentIntent && invoiceId) {
        // Subscription invoices carry their payment in the invoice's payments list.
        const payments = await stripe.invoicePayments.list({ invoice: invoiceId, limit: 10 });
        const paid = payments.data.find((p) => p.status === "paid" && p.payment.type === "payment_intent");
        const pi = paid?.payment.payment_intent;
        paymentIntent = typeof pi === "string" ? pi : (pi?.id ?? null);
      }
      if (!paymentIntent) throw new Error("No payment found to refund for this order");
      const refund = await stripe.refunds.create(
        { payment_intent: paymentIntent, amount: amountCents, metadata: { order_id: orderId } },
        { idempotencyKey },
      );
      return { id: refund.id };
    },

    async pauseBilling(providerSubscriptionId) {
      await stripe.subscriptions.update(providerSubscriptionId, { pause_collection: { behavior: "void" } });
    },

    async resumeBilling(providerSubscriptionId) {
      const sub = await stripe.subscriptions.update(providerSubscriptionId, { pause_collection: null });
      const end = sub.items.data[0]?.current_period_end;
      return { nextChargeAt: end ? new Date(end * 1000) : null };
    },
  };
}
