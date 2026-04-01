import { NextResponse } from "next/server";

import {
  createId,
  getOrder,
  getPayment,
  savePayment,
  saveWebhookEvent,
} from "@/libs/demo-store";
import { verifyWebhookSignature } from "@/libs/mavapay";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-mavapay-signature");

  let payload: Record<string, unknown> = {};

  try {
    payload = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON webhook payload." },
      { status: 400 },
    );
  }

  const event = typeof payload.event === "string" ? payload.event : "unknown";
  const data =
    typeof payload.data === "object" && payload.data
      ? (payload.data as Record<string, unknown>)
      : {};
  const metadata =
    typeof data.transactionMetadata === "object" && data.transactionMetadata
      ? (data.transactionMetadata as Record<string, unknown>)
      : typeof data.metadata === "object" && data.metadata
        ? (data.metadata as Record<string, unknown>)
        : {};
  let status = "";
  let orderId = "";

  if (event === "payment.received") {
    orderId = typeof metadata.orderId === "string" ? metadata.orderId : "";
    status = typeof data.status === "string" ? data.status : "";
  }

  if (event === "payment_link.settled") {
    orderId = typeof data.paymentRef === "string" ? data.paymentRef : "";
    status =
      typeof data.transaction === "object" && data.transaction
        ? typeof (data.transaction as Record<string, unknown>).status ===
          "string"
          ? ((data.transaction as Record<string, unknown>).status as string)
          : ""
        : "";
  }

  const verified = verifyWebhookSignature(rawBody, signature);

  if (orderId) {
    const order = getOrder(orderId);

    if (!order) {
      return NextResponse.json(
        { error: "Order not found for webhook event." },
        { status: 200 },
      );
    }

    const paymentId = order.paymentIds[0];

    if (paymentId) {
      saveWebhookEvent({
        id: createId("wh"),
        receivedAt: new Date().toISOString(),
        event,
        paymentId,
        orderId,
        payload: {
          verified,
          body: payload,
        },
      });

      const payment = getPayment(paymentId);

      if (payment) {
        const nextStatus =
          status === "SUCCESS"
            ? "paid"
            : status === "FAILED"
              ? "failed"
              : payment.status;

        savePayment({
          ...payment,
          status: nextStatus,
          updatedAt: new Date().toISOString(),
          webhookEvents: [event, ...payment.webhookEvents],
        });
      }
    }
  }

  return NextResponse.json({
    ok: true,
    event,
    verified,
  });
}
