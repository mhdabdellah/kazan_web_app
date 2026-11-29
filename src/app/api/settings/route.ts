import { NextResponse } from "next/server";
import { getSettingsBundle, updateSettingsState } from "@/lib/erp-store";
import type { AdminSettingsState } from "@/lib/erp-types";

export async function GET() {
  const data = await getSettingsBundle();
  return NextResponse.json(data);
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as Partial<AdminSettingsState>;
    const settings = await updateSettingsState(body);
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json({ error: "Unable to update settings" }, { status: 400 });
  }
}
