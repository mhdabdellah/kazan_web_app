import { NextResponse } from "next/server";
import { listInventory, receiveStock } from "@/lib/erp-store";

export async function GET() {
  const data = await listInventory();
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      kind: "product" | "material";
      id: string;
      deltaUnits: number;
      deltaFabricMeters?: number;
    };

    if (!body.id || !body.kind || typeof body.deltaUnits !== "number") {
      return NextResponse.json({ error: "Invalid stock adjustment payload" }, { status: 400 });
    }

    const res = await receiveStock(body);
    if (!res.ok) {
      return NextResponse.json({ error: "Inventory record not found" }, { status: 404 });
    }
    const updated = await listInventory();
    return NextResponse.json({ ...updated, adjusted: true });
  } catch {
    return NextResponse.json({ error: "Failed to process stock adjustment" }, { status: 400 });
  }
}
