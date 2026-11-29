import { NextResponse } from "next/server";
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

  // Hook point: forward `data` to CRM / e-mail (e.g. the Istanbul export desk inbox) here.
  return NextResponse.json(confirmation, { status: 201 });
}
