import { NextResponse } from "next/server";

import { getPayment } from "@/libs/demo-store";

export async function GET(_: Request, { params }: { params: { paymentId: string } }) {
  const payment = getPayment(params.paymentId);

  if (!payment) {
    return NextResponse.json({ error: "Payment record not found." }, { status: 404 });
  }

  return NextResponse.json({ payment });
}
