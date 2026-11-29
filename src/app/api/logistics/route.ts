import { NextResponse } from "next/server";
import { createExportDoc, listLogistics, updateShipmentStatus } from "@/lib/erp-store";
import type { ExportDoc, TransitStatus } from "@/lib/erp-types";

export async function GET() {
  const data = await listLogistics();
  return NextResponse.json(data);
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as { id: string; transitStatus: TransitStatus };
    if (!body.id || !body.transitStatus) {
      return NextResponse.json({ error: "Shipment id and status required" }, { status: 400 });
    }
    const res = await updateShipmentStatus(body.id, body.transitStatus);
    if (!res.shipment) return NextResponse.json({ error: "Shipment not found" }, { status: 404 });
    return NextResponse.json(res);
  } catch {
    return NextResponse.json({ error: "Unable to update shipment" }, { status: 400 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      orderRef: string;
      docType: string;
      hsCode: string;
      status?: ExportDoc["status"];
    };
    if (!body.orderRef || !body.docType) {
      return NextResponse.json({ error: "Order reference and document type required" }, { status: 400 });
    }
    const docCode = `DOC-${Math.floor(10000 + Math.random() * 89999)}`;
    const res = await createExportDoc({
      docCode,
      orderRef: body.orderRef,
      docType: body.docType,
      hsCode: body.hsCode || "6203.12",
      status: body.status || "ISSUED",
    });
    return NextResponse.json(res, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create export document" }, { status: 400 });
  }
}
