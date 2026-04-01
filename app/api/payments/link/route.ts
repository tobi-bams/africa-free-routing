import { NextResponse } from "next/server";

import { createId, saveOrder, savePayment } from "@/libs/demo-store";
import { FIAT_CURRENCY } from "@/libs/money";
import { postToMavapay, resolvePaymentLink } from "@/libs/mavapay";
import { LineItemSnapshot, PaymentRecord } from "@/libs/types";

type LinkRequestBody = {
  guestId: string;
  items: LineItemSnapshot[];
  amountFiat: number;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as LinkRequestBody;

    if (!body.guestId || !body.items?.length) {
      return NextResponse.json(
        { error: "Missing guest ID or line items." },
        { status: 400 },
      );
    }

    const paymentId = createId("pay");
    const createdAt = new Date().toISOString();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const paymentLinkPath =
      process.env.MAVAPAY_PAYMENT_LINK_PATH ?? "/paymentlink ";

    const linkPayload = {
      name: "Maven Atelier Checkout",
      description: `Guest checkout for ${body.items.length} cart item(s)`,
      type: "One_Time",
      addFeeToTotalCost: false,
      settlementCurrency: "NGN",
      paymentCurrency: "NGN",
      paymentMethods: ["LIGHTNING"],
      amount: Math.round(body.amountFiat * 100),
      callbackUrl: `${appUrl}/payments/${paymentId}?flow=payment_link`,
    };

    // Assumption: Mavapay exposes a payment-link creation endpoint for hosted checkout.
    // Keep the path and response field env-configurable so you can swap in the exact contract quickly.
    const response = await postToMavapay<Record<string, unknown>>(
      paymentLinkPath,
      linkPayload,
    );
    const data = response.data ?? {};
    const orderId =
      typeof data.paymentRef === "string" ? data.paymentRef : createId("order");

    const payment: PaymentRecord = {
      id: paymentId,
      guestId: body.guestId,
      orderId,
      flow: "payment_link",
      status: "pending",
      amountFiat: body.amountFiat,
      fiatCurrency: FIAT_CURRENCY,
      items: body.items,
      createdAt,
      updatedAt: createdAt,
      metadata: {
        source: "payment_link",
      },
      paymentLink: {
        linkId:
          typeof data.paymentRef === "string" ? data.paymentRef : undefined,
        hostedReference:
          typeof data.reference === "string" ? data.reference : orderId,
        checkoutUrl: resolvePaymentLink(data),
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
            : "Unable to create a Mavapay payment link.",
      },
      { status: 500 },
    );
  }
}
