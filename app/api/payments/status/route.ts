import { NextRequest, NextResponse } from "next/server";

import { getSnapshot } from "@/libs/demo-store";

export async function GET(request: NextRequest) {
  const guestId = request.nextUrl.searchParams.get("guestId") ?? undefined;
  return NextResponse.json(getSnapshot(guestId));
}
