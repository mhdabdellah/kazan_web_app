import { NextResponse } from "next/server";
import { getDbHealth, resetOrSeedData } from "@/lib/erp-store";

export async function GET() {
  const health = await getDbHealth();
  return NextResponse.json(health);
}

export async function POST(request: Request) {
  let action = "test";
  try {
    const body = (await request.json()) as { action?: string };
    if (body.action) action = body.action;
  } catch {
    /* default action */
  }

  if (action === "seed") {
    const result = await resetOrSeedData();
    const health = await getDbHealth();
    return NextResponse.json({ ...result, health });
  }

  const health = await getDbHealth();
  return NextResponse.json({ ok: true, health });
}
