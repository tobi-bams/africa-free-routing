"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { CartItem, GuestSession, PaymentRecord, Product } from "@/libs/types";
import { buildLineItems, getCartTotal } from "@/libs/money";

const GUEST_KEY = "mavapay-demo-guest";
const CART_KEY = "mavapay-demo-cart";
const HISTORY_KEY = "mavapay-demo-history";

function createGuestSession(): GuestSession {
  return {
    guestId: `guest_${crypto.randomUUID()}`,
    createdAt: new Date().toISOString(),
  };
}

export function useDemoStore(products: Product[]) {
  const [isReady, setIsReady] = useState(false);
  const [guest, setGuest] = useState<GuestSession | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<PaymentRecord[]>([]);

  useEffect(() => {
    const storedGuest = window.localStorage.getItem(GUEST_KEY);
    const storedCart = window.localStorage.getItem(CART_KEY);
    const storedHistory = window.localStorage.getItem(HISTORY_KEY);

    const nextGuest = storedGuest ? (JSON.parse(storedGuest) as GuestSession) : createGuestSession();

    setGuest(nextGuest);
    setCart(storedCart ? (JSON.parse(storedCart) as CartItem[]) : []);
    setPaymentHistory(storedHistory ? (JSON.parse(storedHistory) as PaymentRecord[]) : []);
    setIsReady(true);

    if (!storedGuest) {
      window.localStorage.setItem(GUEST_KEY, JSON.stringify(nextGuest));
    }
  }, []);

  useEffect(() => {
    if (isReady) {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    }
  }, [cart, isReady]);

  useEffect(() => {
    if (isReady) {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(paymentHistory));
    }
  }, [paymentHistory, isReady]);

  const lineItems = useMemo(() => buildLineItems(cart, products), [cart, products]);
  const cartTotal = useMemo(() => getCartTotal(lineItems), [lineItems]);

  const addToCart = useCallback((productId: string) => {
    setCart((current) => {
      const existing = current.find((item) => item.productId === productId);

      if (!existing) {
        return [...current, { productId, quantity: 1 }];
      }

      return current.map((item) =>
        item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item,
      );
    });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((current) => current.filter((item) => item.productId !== productId));
      return;
    }

    setCart((current) =>
      current.map((item) => (item.productId === productId ? { ...item, quantity } : item)),
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setCart((current) => current.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const upsertPaymentHistory = useCallback((record: PaymentRecord) => {
    setPaymentHistory((current) => {
      const existing = current.find((item) => item.id === record.id);

      if (!existing) {
        return [record, ...current];
      }

      return current.map((item) => (item.id === record.id ? record : item));
    });
  }, []);

  return {
    isReady,
    guest,
    cart,
    lineItems,
    cartTotal,
    paymentHistory,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    upsertPaymentHistory,
  };
}
