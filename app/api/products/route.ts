import { NextResponse } from "next/server";

import { products } from "@/libs/products";

export async function GET() {
  return NextResponse.json({ products });
}
