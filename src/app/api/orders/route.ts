import { NextResponse } from "next/server";
import { createBatch, createExportDoc, createOrder, listOrders, updateOrder } from "@/lib/erp-store";
import type { HsCode, OrderStatus, SizeMatrix } from "@/lib/erp-types";

export async function GET() {
  const data = await listOrders();
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      clientName: string;
      country: string;
      collection: string;
      hsCode: HsCode;
      quantity: number;
      totalUsd: number;
      incoterm: "FOB" | "CIF";
      originPort?: string;
      destinationPort?: string;
      salesModel?: "KAZAN_BRANDED" | "PRIVATE_LABEL_OEM";
      oemSpecs?: string;
      paymentTerms?: string;
      sizeMatrix?: SizeMatrix;
    };

    if (!body.clientName || !body.country || !body.quantity) {
      return NextResponse.json({ error: "Missing required order fields" }, { status: 400 });
    }

    const qty = Math.max(50, Math.floor(body.quantity));
    const sizeMatrix: SizeMatrix = body.sizeMatrix ?? {
      "46": Math.round(qty * 0.05),
      "48": Math.round(qty * 0.1),
      "50": Math.round(qty * 0.15),
      "52": Math.round(qty * 0.22),
      "54": Math.round(qty * 0.2),
      "56": Math.round(qty * 0.14),
      "58": Math.round(qty * 0.09),
      "60": Math.max(0, qty - Math.round(qty * 0.95)),
    };

    const result = await createOrder({
      clientName: body.clientName,
      country: body.country,
      collection: body.collection || "Tropical Business Series",
      hsCode: body.hsCode || "6203.12",
      sizeMatrix,
      quantity: qty,
      totalUsd: body.totalUsd || qty * 135,
      incoterm: body.incoterm === "FOB" ? "FOB" : "CIF",
      originPort: body.originPort || "Istanbul Ambarlı",
      destinationPort: body.destinationPort || "Mombasa",
      salesModel: body.salesModel === "PRIVATE_LABEL_OEM" ? "PRIVATE_LABEL_OEM" : "KAZAN_BRANDED",
      oemSpecs: body.oemSpecs ?? "Standard KAZAN export tailoring specification",
      paymentTerms: body.paymentTerms || "L/C 60% Confirmed / T/T 40% Advance",
      status: "PENDING_RFQ",
    });

    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      id: string;
      action?: "APPROVE_PRODUCTION" | "GENERATE_PROFORMA" | "GENERATE_PACKING_LIST";
      status?: OrderStatus;
      totalUsd?: number;
      quantity?: number;
      paymentTerms?: string;
      incoterm?: "FOB" | "CIF";
      oemSpecs?: string;
    };

    if (!body.id) {
      return NextResponse.json({ error: "Order id is required" }, { status: 400 });
    }

    const patchStatus: OrderStatus | undefined =
      body.action === "APPROVE_PRODUCTION" ? "IN_PRODUCTION" : body.status;

    const result = await updateOrder(body.id, {
      ...(patchStatus ? { status: patchStatus } : {}),
      ...(body.totalUsd !== undefined ? { totalUsd: body.totalUsd } : {}),
      ...(body.quantity !== undefined ? { quantity: body.quantity } : {}),
      ...(body.paymentTerms ? { paymentTerms: body.paymentTerms } : {}),
      ...(body.incoterm ? { incoterm: body.incoterm } : {}),
      ...(body.oemSpecs !== undefined ? { oemSpecs: body.oemSpecs } : {}),
    });

    if (!result.order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Side effects for workflow actions
    if (body.action === "APPROVE_PRODUCTION") {
      await createBatch({
        hsCode: result.order.hsCode,
        collection: result.order.collection,
        destinationCountry: result.order.country,
        quantity: result.order.quantity,
        supervisor: "Ahmet Demir",
        orderNumber: result.order.orderNumber,
        notes: `Auto-scheduled from ${result.order.orderNumber} (${result.order.clientName})`,
      });
    } else if (body.action === "GENERATE_PROFORMA") {
      await createExportDoc({
        docCode: `PI-${result.order.orderNumber.slice(-4)}`,
        orderRef: result.order.orderNumber,
        docType: "Proforma / Commercial Invoice",
        hsCode: result.order.hsCode,
        status: "ISSUED",
      });
    } else if (body.action === "GENERATE_PACKING_LIST") {
      await createExportDoc({
        docCode: `PL-${result.order.orderNumber.slice(-4)}`,
        orderRef: result.order.orderNumber,
        docType: "Packing List (Çeki Listesi)",
        hsCode: result.order.hsCode,
        status: "VERIFIED",
      });
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Unable to update order" }, { status: 400 });
  }
}
