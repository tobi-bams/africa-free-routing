export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  color: string;
  accent: string;
  badge: string;
  category: string;
};

export type CartItem = {
  productId: string;
  quantity: number;
};

export type GuestSession = {
  guestId: string;
  createdAt: string;
};

export type PaymentFlow = "quote" | "payment_link";

export type PaymentStatus =
  | "idle"
  | "pending"
  | "awaiting_payment"
  | "paid"
  | "failed"
  | "expired";

export type LineItemSnapshot = {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
};

export type QuoteDetails = {
  quoteId?: string;
  exchangeRate?: number;
  amountInBtc?: number;
  amountInSats?: number;
  invoice?: string;
  expiresAt?: string;
  sourceCurrency?: string;
  targetCurrency?: string;
  raw?: unknown;
};

export type PaymentLinkDetails = {
  linkId?: string;
  checkoutUrl?: string;
  hostedReference?: string;
  raw?: unknown;
};

export type PaymentRecord = {
  id: string;
  guestId: string;
  orderId: string;
  flow: PaymentFlow;
  status: PaymentStatus;
  amountFiat: number;
  fiatCurrency: string;
  items: LineItemSnapshot[];
  createdAt: string;
  updatedAt: string;
  metadata: Record<string, string>;
  quote?: QuoteDetails;
  paymentLink?: PaymentLinkDetails;
  webhookEvents: string[];
  verification?: {
    checkedAt: string;
    result: string;
    raw?: unknown;
  };
  errorMessage?: string;
};

export type OrderRecord = {
  id: string;
  guestId: string;
  createdAt: string;
  items: LineItemSnapshot[];
  total: number;
  fiatCurrency: string;
  paymentIds: string[];
};

export type WebhookEventRecord = {
  id: string;
  receivedAt: string;
  event: string;
  paymentId?: string;
  orderId?: string;
  payload: unknown;
};

export type DemoStoreSnapshot = {
  payments: PaymentRecord[];
  orders: OrderRecord[];
  webhookEvents: WebhookEventRecord[];
};
