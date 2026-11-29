import { NextResponse } from "next/server";
import { addInteractionNote, createLead, listCrm, updateLeadStage } from "@/lib/erp-store";
import type { HsCode, InteractionNote, LeadStage } from "@/lib/erp-types";

export async function GET() {
  const data = await listCrm();
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as
      | {
          type: "lead";
          companyName: string;
          contactPerson: string;
          email: string;
          whatsapp?: string;
          country: string;
          hsCode: HsCode;
          estimatedUnits: number;
          estimatedValueUsd: number;
          notes?: string;
        }
      | {
          type: "note";
          clientName: string;
          country: string;
          channel: InteractionNote["channel"];
          summary: string;
          author?: string;
        };

    if (body.type === "note") {
      if (!body.clientName || !body.summary) {
        return NextResponse.json({ error: "Client name and summary are required" }, { status: 400 });
      }
      const note = await addInteractionNote({
        clientName: body.clientName,
        country: body.country || "Kenya",
        channel: body.channel || "WhatsApp",
        summary: body.summary,
        author: body.author || "Mohamed Abdellahi Blal",
      });
      return NextResponse.json({ note }, { status: 201 });
    }

    if (!body.companyName || !body.email) {
      return NextResponse.json({ error: "Company name and email are required" }, { status: 400 });
    }
    const res = await createLead({
      companyName: body.companyName,
      contactPerson: body.contactPerson || "Procurement Desk",
      email: body.email,
      whatsapp: body.whatsapp,
      country: body.country || "Kenya",
      hsCode: body.hsCode || "6203.12",
      estimatedUnits: Math.max(50, Math.floor(body.estimatedUnits || 100)),
      estimatedValueUsd: body.estimatedValueUsd || 13500,
      notes: body.notes,
    });
    return NextResponse.json(res, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid CRM payload" }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as { id: string; stage: LeadStage };
    if (!body.id || !body.stage) {
      return NextResponse.json({ error: "Lead id and stage required" }, { status: 400 });
    }
    const res = await updateLeadStage(body.id, body.stage);
    if (!res.lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    return NextResponse.json(res);
  } catch {
    return NextResponse.json({ error: "Unable to update lead" }, { status: 400 });
  }
}
