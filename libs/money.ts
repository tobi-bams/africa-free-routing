import { CartItem, LineItemSnapshot, Product } from "@/libs/types";

export const FIAT_CURRENCY = process.env.NEXT_PUBLIC_FIAT_CURRENCY ?? "NGN";

export function formatMoney(amount: number, currency = FIAT_CURRENCY) {
  const locale = currency === "NGN" ? "en-NG" : "en-US";

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatBtc(amount?: number) {
  if (typeof amount !== "number") {
    return "Pending";
  }

  return `${amount.toFixed(8)} BTC`;
}

export function formatSats(amount?: number) {
  if (typeof amount !== "number") {
    return "Pending";
  }

  return `${Math.round(amount).toLocaleString("en-US")} sats`;
}

export function buildLineItems(cart: CartItem[], products: Product[]): LineItemSnapshot[] {
  return cart.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId);

    if (!product) {
      return [];
    }

    return [
      {
        productId: item.productId,
        name: product.name,
        quantity: item.quantity,
        unitPrice: product.price,
        subtotal: product.price * item.quantity,
      },
    ];
  });
}

export function getCartTotal(items: LineItemSnapshot[]) {
  return items.reduce((total, item) => total + item.subtotal, 0);
}
