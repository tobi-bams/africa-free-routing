"use client";

import { useEffect, useState } from "react";

import { Header } from "@/components/header";
import { useDemoStore } from "@/hooks/use-demo-store";
import { formatMoney } from "@/libs/money";
import { DemoStoreSnapshot, Product } from "@/libs/types";

type DemoViewProps = {
  products: Product[];
};

export function DemoView({ products }: DemoViewProps) {
  const { cart, guest, paymentHistory } = useDemoStore(products);
  const [snapshot, setSnapshot] = useState<DemoStoreSnapshot | null>(null);
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  useEffect(() => {
    if (!guest) {
      return;
    }

    let active = true;
    const guestId = guest.guestId;

    async function loadSnapshot() {
      const response = await fetch(`/api/payments/status?guestId=${guestId}`, { cache: "no-store" });
      const payload = (await response.json()) as DemoStoreSnapshot;

      if (active) {
        setSnapshot(payload);
      }
    }

    void loadSnapshot();
    const timer = window.setInterval(() => void loadSnapshot(), 4000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [guest]);

  return (
    <main className="page-wrap">
      <Header cartCount={cartCount} />

      <section className="site-shell page-header">
        <div>
          <p className="eyebrow">Debug console</p>
          <h1>Live demo visibility for guest sessions, orders, and webhooks</h1>
        </div>
      </section>

      <section className="site-shell debug-grid">
        <div className="panel stack">
          <h2>Guest session</h2>
          <div className="summary-row">
            <span>Guest ID</span>
            <strong>{guest?.guestId ?? "Initializing..."}</strong>
          </div>
          <div className="summary-row">
            <span>Cart items</span>
            <strong>{cartCount}</strong>
          </div>
          <div className="summary-row">
            <span>Local payment history</span>
            <strong>{paymentHistory.length}</strong>
          </div>
        </div>

        <div className="panel stack">
          <h2>Orders + payments</h2>
          {snapshot?.payments.length ? (
            snapshot.payments.map((payment) => (
              <div key={payment.id} className="info-card">
                <span>
                  {payment.flow} • {payment.status}
                </span>
                <p>
                  {payment.orderId} for {formatMoney(payment.amountFiat, payment.fiatCurrency)}
                </p>
              </div>
            ))
          ) : (
            <p className="muted-copy">No backend payment records yet for this guest.</p>
          )}
        </div>

        <div className="panel stack">
          <h2>Webhook events</h2>
          {snapshot?.webhookEvents.length ? (
            snapshot.webhookEvents.map((event) => (
              <div key={event.id} className="info-card">
                <span>{event.event}</span>
                <p>
                  {new Date(event.receivedAt).toLocaleString()} • {event.paymentId ?? "No mapped payment"}
                </p>
                <pre>{JSON.stringify(event.payload, null, 2)}</pre>
              </div>
            ))
          ) : (
            <p className="muted-copy">Webhook callbacks will appear here after Mavapay posts to the endpoint.</p>
          )}
        </div>
      </section>
    </main>
  );
}
