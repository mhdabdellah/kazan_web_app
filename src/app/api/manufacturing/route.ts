import { NextResponse } from "next/server";
import { createBatch, listBatches, updateBatchStage } from "@/lib/erp-store";
import type { HsCode, ProductionStage } from "@/lib/erp-types";

export async function GET() {
  const data = await listBatches();
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      hsCode: HsCode;
      collection: string;
      destinationCountry: string;
      quantity: number;
      supervisor?: string;
      orderNumber?: string;
      notes?: string;
    };
    if (!body.hsCode || !body.destinationCountry || !body.quantity) {
      return NextResponse.json({ error: "Missing batch fields" }, { status: 400 });
    }
    const res = await createBatch({
      hsCode: body.hsCode,
      collection: body.collection || "Tropical Business Series",
      destinationCountry: body.destinationCountry,
      quantity: Math.max(50, Math.floor(body.quantity)),
      supervisor: body.supervisor || "Mustafa Kaya",
      orderNumber: body.orderNumber,
      notes: body.notes,
    });
    return NextResponse.json(res, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid batch payload" }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      id: string;
      stage: ProductionStage;
      qcPassRate?: number;
    };
    if (!body.id || !body.stage) {
      return NextResponse.json({ error: "Batch id and stage are required" }, { status: 400 });
    }
    const res = await updateBatchStage(body.id, body.stage, body.qcPassRate);
    if (!res.batch) return NextResponse.json({ error: "Batch not found" }, { status: 404 });
    return NextResponse.json(res);
  } catch {
    return NextResponse.json({ error: "Unable to update batch" }, { status: 400 });
  }
}
