import { NextResponse } from "next/server";
import { createLead } from "@/lib/erp-store";
import { getProduct } from "@/lib/products";
import {
  estimateOrder,
  productionWeeks,
  validateRfq,
  type RfqConfirmation,
  type RfqFailure,
} from "@/lib/rfq";
import { SUITS_PER_CARTON } from "@/lib/site";

const DAY_MS = 24 * 60 * 60 * 1000;

function referenceId(now: Date): string {
  const stamp = now.toISOString().slice(0, 10).replaceAll("-", "");
  const suffix = crypto.randomUUID().replaceAll("-", "").slice(0, 5).toUpperCase();
  return `KZN-RFQ-${stamp}-${suffix}`;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    const failure: RfqFailure = { ok: false, errors: { lines: "noLines" } };
    return NextResponse.json(failure, { status: 400 });
  }

  const result = validateRfq(body);
  if (!result.ok) {
    const failure: RfqFailure = { ok: false, errors: result.errors };
    return NextResponse.json(failure, { status: 422 });
  }

  const { data } = result;
  const { totalSuits, cartons } = estimateOrder(data.lines);
  const { minWeeks, maxWeeks } = productionWeeks();
  const now = new Date();

  const confirmation: RfqConfirmation = {
    ok: true,
    referenceId: referenceId(now),
    receivedAt: now.toISOString(),
    totalSuits,
    estimatedCartons: cartons,
    suitsPerCarton: SUITS_PER_CARTON,
    production: {
      minWeeks,
      maxWeeks,
      readyFrom: new Date(now.getTime() + minWeeks * 7 * DAY_MS).toISOString(),
      readyTo: new Date(now.getTime() + maxWeeks * 7 * DAY_MS).toISOString(),
    },
    terms: {
      incoterm: data.incoterm,
      loadingPort: data.loadingPort,
      destination: data.destination,
      payment: data.payment,
      salesModel: data.salesModel,
    },
  };

  // Persist incoming B2B RFQ into the ERP CRM Lead pipeline (PostgreSQL or Demo store)
  const firstProduct = getProduct(data.lines[0]?.productId ?? "tropical");
  try {
    await createLead({
      companyName: data.company,
      contactPerson: data.contactName,
      email: data.email,
      whatsapp: data.phone || undefined,
      country: data.country,
      hsCode: firstProduct?.hs ?? "6203.12",
      estimatedUnits: totalSuits,
      estimatedValueUsd: totalSuits * 135,
      notes: `${confirmation.referenceId} · ${data.incoterm} ${data.loadingPort} -> ${data.destination} (${data.payment.toUpperCase()}). ${data.notes}`.trim(),
    });
  } catch {
    /* never block RFQ confirmation if ERP logging fails */
  }

  return NextResponse.json(confirmation, { status: 201 });
}
