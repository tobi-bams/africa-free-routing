import { NextRequest, NextResponse } from "next/server";

import { getPayment, savePayment } from "@/libs/demo-store";
import { getFromMavapay } from "@/libs/mavapay";
import { PaymentStatus } from "@/libs/types";

export async function POST(request: NextRequest) {
  try {
    const { paymentId, transactionId, hash, orderId } = (await request.json()) as {
      paymentId?: string;
      transactionId?: string;
      hash?: string;
      orderId?: string;
    };

    if (!paymentId) {
      return NextResponse.json({ error: "Missing paymentId." }, { status: 400 });
    }

    const payment = getPayment(paymentId);

    if (!payment) {
      return NextResponse.json({ error: "Payment not found." }, { status: 404 });
    }

    const response = await getFromMavapay<Record<string, unknown>>("/transaction", {
      id: transactionId ?? payment.paymentLink?.linkId ?? "",
      hash: hash ?? "",
      orderId: orderId ?? payment.orderId,
    });

    const data = response.data ?? {};
    const externalStatus =
      typeof data.status === "string"
        ? data.status.toLowerCase()
        : typeof response.status === "string"
          ? response.status.toLowerCase()
          : "pending";

    const nextStatus: PaymentStatus =
      externalStatus.includes("success") || externalStatus.includes("paid")
        ? "paid"
        : externalStatus.includes("fail")
          ? "failed"
          : "pending";

    const updatedPayment = {
      ...payment,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
      verification: {
        checkedAt: new Date().toISOString(),
        result: externalStatus,
        raw: response,
      },
    };

    savePayment(updatedPayment);

    return NextResponse.json({ payment: updatedPayment });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to verify payment status.",
      },
      { status: 500 },
    );
  }
}
