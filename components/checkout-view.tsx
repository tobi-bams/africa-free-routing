"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Header } from "@/components/header";
import { useDemoStore } from "@/hooks/use-demo-store";
import { formatMoney } from "@/libs/money";
import { PaymentRecord, Product } from "@/libs/types";

type CheckoutViewProps = {
  products: Product[];
};

type RequestState = {
  loading: boolean;
  error?: string;
};

export function CheckoutView({ products }: CheckoutViewProps) {
  const router = useRouter();
  const { cart, lineItems, cartTotal, guest, clearCart, upsertPaymentHistory } = useDemoStore(products);
  const [quoteState, setQuoteState] = useState<RequestState>({ loading: false });
  const [linkState, setLinkState] = useState<RequestState>({ loading: false });
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  async function createPayment(flow: "quote" | "payment_link") {
    if (!guest || lineItems.length === 0) {
      return;
    }

    const setState = flow === "quote" ? setQuoteState : setLinkState;
    setState({ loading: true });

    try {
      const response = await fetch(`/api/payments/${flow === "quote" ? "quote" : "link"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestId: guest.guestId,
          items: lineItems,
          amountFiat: cartTotal,
        }),
      });

      const payload = (await response.json()) as { payment?: PaymentRecord; error?: string };

      if (!response.ok || !payload.payment) {
        throw new Error(payload.error ?? "Unable to start payment.");
      }

      upsertPaymentHistory(payload.payment);
      clearCart();

      if (flow === "payment_link" && payload.payment.paymentLink?.checkoutUrl) {
        window.location.href = payload.payment.paymentLink.checkoutUrl;
        return;
      }

      router.push(`/payments/${payload.payment.id}`);
    } catch (error) {
      setState({
        loading: false,
        error: error instanceof Error ? error.message : "Unexpected error",
      });
      return;
    }

    setState({ loading: false });
  }

  return (
    <main className="page-wrap">
      <Header cartCount={cartCount} />

      <section className="site-shell page-header">
        <div>
          <p className="eyebrow">Checkout</p>
          <h1>Guest checkout with two Mavapay Bitcoin flows</h1>
        </div>
        <Link href="/cart" className="ghost-button">
          Back to cart
        </Link>
      </section>

      <section className="site-shell content-grid">
        <div className="panel stack">
          <div className="section-split">
            <div>
              <h2>Order summary</h2>
              <p className="muted-copy">Every visitor gets a persisted guest ID instead of a full account.</p>
            </div>
            <div className="chip">{guest?.guestId ?? "Initializing guest..."}</div>
          </div>

          {lineItems.length === 0 ? (
            <div className="empty-state compact">
              <h2>No items ready for checkout</h2>
              <p>Add products to the cart, then come back to generate a Mavapay quote or payment link.</p>
              <Link href="/" className="primary-button">
                Browse products
              </Link>
            </div>
          ) : (
            <div className="stack">
              {lineItems.map((item) => (
                <div key={item.productId} className="summary-row">
                  <span>
                    {item.name} x {item.quantity}
                  </span>
                  <strong>{formatMoney(item.subtotal)}</strong>
                </div>
              ))}
              <div className="divider" />
              <div className="summary-row total-row">
                <span>Total due</span>
                <strong>{formatMoney(cartTotal)}</strong>
              </div>
            </div>
          )}
        </div>

        <aside className="stack">
          <div className="panel stack">
            <p className="eyebrow">Flow 1</p>
            <h2>Quote-based Bitcoin payment</h2>
            <p className="muted-copy">
              Create a quote on the backend, show the BTC amount required for the fiat basket, and track
              payment state locally as webhooks arrive.
            </p>
            <button
              className="primary-button"
              disabled={quoteState.loading || lineItems.length === 0}
              onClick={() => createPayment("quote")}
            >
              {quoteState.loading ? "Creating quote..." : "Pay with Bitcoin via Quote"}
            </button>
            {quoteState.error ? <p className="error-callout">{quoteState.error}</p> : null}
          </div>

          <div className="panel stack">
            <p className="eyebrow">Flow 2</p>
            <h2>Mavapay hosted payment link</h2>
            <p className="muted-copy">
              Generate a payment link from the backend, send the shopper to Mavapay, and verify on return.
            </p>
            <button
              className="secondary-button"
              disabled={linkState.loading || lineItems.length === 0}
              onClick={() => createPayment("payment_link")}
            >
              {linkState.loading ? "Creating payment link..." : "Pay with Bitcoin via Payment Link"}
            </button>
            {linkState.error ? <p className="error-callout">{linkState.error}</p> : null}
          </div>
        </aside>
      </section>
    </main>
  );
}
