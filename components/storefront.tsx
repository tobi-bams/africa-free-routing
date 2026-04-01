"use client";

import Link from "next/link";

import { Header } from "@/components/header";
import { ProductCard } from "@/components/product-card";
import { useDemoStore } from "@/hooks/use-demo-store";
import { formatMoney } from "@/libs/money";
import { Product } from "@/libs/types";

type StorefrontProps = {
  products: Product[];
};

export function Storefront({ products }: StorefrontProps) {
  const { addToCart, cart, cartTotal, guest, isReady } = useDemoStore(products);
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <main className="page-wrap">
      <Header cartCount={cartCount} />

      <section className="site-shell hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">Developer session demo</p>
          <h1>A polished clothing store with Mavapay Bitcoin checkout flows.</h1>
          <p className="hero-body">
            Showcase quote-based Bitcoin pricing, hosted payment links, webhook-driven status
            updates, and a guest checkout experience that feels production-ready.
          </p>
          <div className="hero-actions">
            <Link href="/checkout" className="primary-button">
              Start checkout
            </Link>
            <Link href="/demo" className="ghost-button">
              Open debug console
            </Link>
          </div>
          <div className="hero-metrics">
            <div>
              <span>Guest session</span>
              <strong>{isReady ? guest?.guestId.slice(0, 16) : "Initializing..."}</strong>
            </div>
            <div>
              <span>Cart total</span>
              <strong>{formatMoney(cartTotal)}</strong>
            </div>
            <div>
              <span>Flows demoed</span>
              <strong>Quote + Link</strong>
            </div>
          </div>
        </div>

        <div className="hero-panel">
          <div className="hero-receipt">
            <span>Merchant experience</span>
            <h2>Fiat pricing, Bitcoin settlement.</h2>
            <ul>
              <li>Backend-only Mavapay API calls</li>
              <li>Guest cart persistence in local storage</li>
              <li>Webhook event capture for live demos</li>
              <li>Verification and status polling screens</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="site-shell section-heading">
        <div>
          <p className="eyebrow">Curated drop</p>
          <h2>Products built to feel like a real storefront</h2>
        </div>
        <Link href="/cart" className="text-link">
          Review cart
        </Link>
      </section>

      <section className="site-shell product-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
        ))}
      </section>
    </main>
  );
}
