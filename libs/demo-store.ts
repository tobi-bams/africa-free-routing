import {
  DemoStoreSnapshot,
  OrderRecord,
  PaymentRecord,
  WebhookEventRecord,
} from "@/libs/types";

type InternalStore = {
  payments: Map<string, PaymentRecord>;
  orders: Map<string, OrderRecord>;
  webhookEvents: WebhookEventRecord[];
};

declare global {
  // eslint-disable-next-line no-var
  var __mavapayDemoStore__: InternalStore | undefined;
}

function getInternalStore(): InternalStore {
  if (!globalThis.__mavapayDemoStore__) {
    globalThis.__mavapayDemoStore__ = {
      payments: new Map(),
      orders: new Map(),
      webhookEvents: [],
    };
  }

  return globalThis.__mavapayDemoStore__;
}

export function savePayment(payment: PaymentRecord) {
  getInternalStore().payments.set(payment.id, payment);
  return payment;
}

export function getPayment(paymentId: string) {
  return getInternalStore().payments.get(paymentId);
}

export function listPayments(guestId?: string) {
  const payments = Array.from(getInternalStore().payments.values()).sort(
    (a, b) => b.createdAt.localeCompare(a.createdAt),
  );

  return guestId
    ? payments.filter((payment) => payment.guestId === guestId)
    : payments;
}

export function saveOrder(order: OrderRecord) {
  getInternalStore().orders.set(order.id, order);
  return order;
}

export function getOrder(orderId: string) {
  return getInternalStore().orders.get(orderId);
}

export function saveWebhookEvent(event: WebhookEventRecord) {
  getInternalStore().webhookEvents.unshift(event);
  getInternalStore().webhookEvents = getInternalStore().webhookEvents.slice(
    0,
    50,
  );
  return event;
}

export function listWebhookEvents() {
  return getInternalStore().webhookEvents;
}

export function getSnapshot(guestId?: string): DemoStoreSnapshot {
  const payments = listPayments(guestId);
  const paymentIds = new Set(payments.map((payment) => payment.id));

  return {
    payments,
    orders: Array.from(getInternalStore().orders.values())
      .filter(
        (order) =>
          !guestId ||
          order.guestId === guestId ||
          order.paymentIds.some((id) => paymentIds.has(id)),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    webhookEvents: listWebhookEvents().filter(
      (event) =>
        !guestId || !event.paymentId || paymentIds.has(event.paymentId),
    ),
  };
}

export function createId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}
