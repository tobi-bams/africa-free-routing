import { NextResponse } from "next/server";

import { createId, saveOrder, savePayment } from "@/libs/demo-store";
import { FIAT_CURRENCY } from "@/libs/money";
import { postToMavapay } from "@/libs/mavapay";
import { LineItemSnapshot, PaymentRecord } from "@/libs/types";

type QuoteRequestBody = {
  guestId: string;
  items: LineItemSnapshot[];
  amountFiat: number;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as QuoteRequestBody;

    if (!body.guestId || !body.items?.length) {
      return NextResponse.json(
        { error: "Missing guest ID or line items." },
        { status: 400 },
      );
    }

    const paymentId = createId("pay");
    const createdAt = new Date().toISOString();

    const quotePayload = {
      amount: Math.round(body.amountFiat * 100),
      sourceCurrency: "NGNKOBO",
      targetCurrency: `KESCENT`,
      paymentMethod: "BANKTRANSFER",
      paymentCurrency: `NGNKOBO`,
      autopayout: false,
    };

    const response = await postToMavapay<Record<string, unknown>>(
      "/quote",
      quotePayload,
    );

    const data = response.data ?? {};
    const orderId = typeof data.orderId === "string" ? data.orderId : "";
    const amountInSats =
      typeof data.amountInSourceCurrency === "number"
        ? data.amountInSourceCurrency
        : typeof data.amountInBtcSats === "number"
          ? data.amountInBtcSats
          : undefined;

    const payment: PaymentRecord = {
      id: paymentId,
      guestId: body.guestId,
      orderId: orderId,
      flow: "quote",
      status: "awaiting_payment",
      amountFiat: body.amountFiat,
      fiatCurrency: FIAT_CURRENCY,
      items: body.items,
      createdAt,
      updatedAt: createdAt,
      metadata: {
        source: "quote",
      },
      quote: {
        quoteId: typeof data.id === "string" ? data.id : undefined,
        exchangeRate:
          typeof data.exchangeRate === "number" ? data.exchangeRate : undefined,
        amountInSats,
        amountInBtc:
          typeof amountInSats === "number"
            ? amountInSats / 100_000_000
            : undefined,
        invoice:
          typeof data.invoice === "string"
            ? data.invoice
            : typeof data.lightningInvoice === "string"
              ? data.lightningInvoice
              : undefined,
        expiresAt: typeof data.expiry === "string" ? data.expiry : undefined,
        sourceCurrency:
          typeof data.sourceCurrency === "string"
            ? data.sourceCurrency
            : "BTCSAT",
        targetCurrency: "NGNKOBO",
        raw: response,
      },
      webhookEvents: [],
    };

    saveOrder({
      id: orderId,
      guestId: body.guestId,
      createdAt,
      items: body.items,
      total: body.amountFiat,
      fiatCurrency: FIAT_CURRENCY,
      paymentIds: [paymentId],
    });
    savePayment(payment);

    return NextResponse.json({ payment });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to create a Mavapay quote for this order.",
      },
      { status: 500 },
    );
  }
}
