"use client";

import Link from "next/link";

import { Header } from "@/components/header";
import { useDemoStore } from "@/hooks/use-demo-store";
import { formatMoney } from "@/libs/money";
import { Product } from "@/libs/types";

type CartViewProps = {
  products: Product[];
};

export function CartView({ products }: CartViewProps) {
  const { cart, lineItems, cartTotal, updateQuantity, removeItem } = useDemoStore(products);
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <main className="page-wrap">
      <Header cartCount={cartCount} />

      <section className="site-shell page-header">
        <div>
          <p className="eyebrow">Cart</p>
          <h1>Review your guest order</h1>
        </div>
        <Link href="/" className="ghost-button">
          Continue shopping
        </Link>
      </section>

      <section className="site-shell content-grid">
        <div className="panel">
          {lineItems.length === 0 ? (
            <div className="empty-state">
              <h2>Your cart is empty</h2>
              <p>Add a few pieces from the collection to try the Mavapay checkout flows.</p>
              <Link href="/" className="primary-button">
                Explore products
              </Link>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Unit price</th>
                    <th>Quantity</th>
                    <th>Subtotal</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {lineItems.map((item) => (
                    <tr key={item.productId}>
                      <td>
                        <strong>{item.name}</strong>
                      </td>
                      <td>{formatMoney(item.unitPrice)}</td>
                      <td>
                        <div className="qty-stepper">
                          <button onClick={() => updateQuantity(item.productId, item.quantity - 1)}>
                            -
                          </button>
                          <span>{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.productId, item.quantity + 1)}>
                            +
                          </button>
                        </div>
                      </td>
                      <td>{formatMoney(item.subtotal)}</td>
                      <td>
                        <button className="text-button" onClick={() => removeItem(item.productId)}>
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <aside className="panel stack">
          <h2>Order summary</h2>
          <div className="summary-row">
            <span>Items</span>
            <strong>{cartCount}</strong>
          </div>
          <div className="summary-row">
            <span>Total</span>
            <strong>{formatMoney(cartTotal)}</strong>
          </div>
          <p className="muted-copy">
            Guest checkout persists locally so you can demo repeat visits without creating accounts.
          </p>
          <Link href="/checkout" className="primary-button" aria-disabled={lineItems.length === 0}>
            Proceed to checkout
          </Link>
        </aside>
      </section>
    </main>
  );
}
