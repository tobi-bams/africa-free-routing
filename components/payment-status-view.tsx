"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { Header } from "@/components/header";
import { useDemoStore } from "@/hooks/use-demo-store";
import { formatBtc, formatMoney, formatSats } from "@/libs/money";
import { PaymentRecord, Product } from "@/libs/types";

type PaymentStatusViewProps = {
  products: Product[];
  paymentId: string;
};

export function PaymentStatusView({ products, paymentId }: PaymentStatusViewProps) {
  const searchParams = useSearchParams();
  const { cart, paymentHistory, upsertPaymentHistory } = useDemoStore(products);
  const [payment, setPayment] = useState<PaymentRecord | null>(
    paymentHistory.find((entry) => entry.id === paymentId) ?? null,
  );
  const [statusMessage, setStatusMessage] = useState("Loading payment record...");
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  useEffect(() => {
    let active = true;

    async function poll() {
      const response = await fetch(`/api/payments/status/${paymentId}`, { cache: "no-store" });
      const payload = (await response.json()) as { payment?: PaymentRecord; error?: string };

      if (!active) {
        return;
      }

      if (payload.payment) {
        setPayment(payload.payment);
        upsertPaymentHistory(payload.payment);
        setStatusMessage("Payment record synced.");
      } else {
        setStatusMessage(payload.error ?? "Payment not found.");
      }
    }

    async function verifyIfNeeded() {
      const flow = searchParams.get("flow");
      const transactionId = searchParams.get("transactionId") ?? searchParams.get("id");
      const hash = searchParams.get("hash");

      if (flow !== "payment_link" && !transactionId && !hash) {
        return;
      }

      const response = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentId,
          transactionId: transactionId ?? undefined,
          hash: hash ?? undefined,
        }),
      });

      const payload = (await response.json()) as { payment?: PaymentRecord };

      if (active && payload.payment) {
        setPayment(payload.payment);
        upsertPaymentHistory(payload.payment);
        setStatusMessage("Payment verified after redirect.");
      }
    }

    void verifyIfNeeded();
    void poll();
    const timer = window.setInterval(() => void poll(), 5000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [paymentId, searchParams, upsertPaymentHistory]);

  return (
    <main className="page-wrap">
      <Header cartCount={cartCount} />

      <section className="site-shell page-header">
        <div>
          <p className="eyebrow">Payment status</p>
          <h1>Track the payment lifecycle in real time</h1>
        </div>
        <Link href="/demo" className="ghost-button">
          Open debug console
        </Link>
      </section>

      <section className="site-shell content-grid">
        <div className="panel stack">
          {!payment ? (
            <div className="empty-state compact">
              <h2>Payment not loaded yet</h2>
              <p>{statusMessage}</p>
            </div>
          ) : (
            <>
              <div className="section-split">
                <div>
                  <h2>{payment.flow === "quote" ? "Quote flow" : "Payment link flow"}</h2>
                  <p className="muted-copy">Payment ID: {payment.id}</p>
                </div>
                <span className={`status-pill status-${payment.status}`}>{payment.status}</span>
              </div>

              <div className="summary-grid">
                <div className="stat-card">
                  <span>Order total</span>
                  <strong>{formatMoney(payment.amountFiat, payment.fiatCurrency)}</strong>
                </div>
                <div className="stat-card">
                  <span>BTC amount</span>
                  <strong>{formatBtc(payment.quote?.amountInBtc)}</strong>
                </div>
                <div className="stat-card">
                  <span>Satoshis</span>
                  <strong>{formatSats(payment.quote?.amountInSats)}</strong>
                </div>
              </div>

              {payment.quote?.invoice ? (
                <div className="info-card">
                  <span>Lightning invoice</span>
                  <code>{payment.quote.invoice}</code>
                </div>
              ) : null}

              {payment.paymentLink?.checkoutUrl ? (
                <div className="info-card">
                  <span>Hosted checkout</span>
                  <a href={payment.paymentLink.checkoutUrl} target="_blank" rel="noreferrer">
                    {payment.paymentLink.checkoutUrl}
                  </a>
                </div>
              ) : null}

              <div className="stack">
                <h3>Items in this order</h3>
                {payment.items.map((item) => (
                  <div key={item.productId} className="summary-row">
                    <span>
                      {item.name} x {item.quantity}
                    </span>
                    <strong>{formatMoney(item.subtotal, payment.fiatCurrency)}</strong>
                  </div>
                ))}
              </div>

              {payment.verification ? (
                <div className="info-card">
                  <span>Verification</span>
                  <p>
                    Last checked {new Date(payment.verification.checkedAt).toLocaleString()} with result{" "}
                    <strong>{payment.verification.result}</strong>.
                  </p>
                </div>
              ) : null}
            </>
          )}
        </div>

        <aside className="panel stack">
          <h2>Demo notes</h2>
          <ul className="detail-list">
            <li>Quote status updates can be driven by webhook callbacks or the verify/status route.</li>
            <li>Payment link verification runs when Mavapay redirects back with an identifier.</li>
            <li>The debug page shows orders, payment records, and raw webhook payloads for live sessions.</li>
          </ul>
          <p className="muted-copy">{statusMessage}</p>
        </aside>
      </section>
    </main>
  );
}
