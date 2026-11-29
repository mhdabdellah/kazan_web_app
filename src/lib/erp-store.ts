import {
  SEED_AUDIT_LOGS,
  SEED_BATCHES,
  SEED_CLIENTS,
  SEED_EXPORT_DOCS,
  SEED_INTEGRATIONS,
  SEED_INTERACTIONS,
  SEED_LEADS,
  SEED_MATERIALS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_SETTINGS,
  SEED_SHIPMENTS,
} from "./erp-seed-data";
import type {
  AdminSettingsState,
  AuditLog,
  Client,
  DbConnectionStatus,
  ExportDoc,
  HsCode,
  IntegrationConfig,
  InteractionNote,
  InventoryItem,
  Lead,
  LeadStage,
  MaterialItem,
  Order,
  OrderStatus,
  ProductionBatch,
  ProductionStage,
  Shipment,
  SizeMatrix,
  TransitStatus,
} from "./erp-types";
import { getPrisma, getSafeDbHostLabel } from "./prisma";

interface MemoryStore {
  products: InventoryItem[];
  materials: MaterialItem[];
  clients: Client[];
  leads: Lead[];
  orders: Order[];
  batches: ProductionBatch[];
  shipments: Shipment[];
  exportDocs: ExportDoc[];
  interactions: InteractionNote[];
  integrations: IntegrationConfig[];
  auditLogs: AuditLog[];
  settings: AdminSettingsState;
}

const globalForErp = globalThis as unknown as { __kazanErpMem?: MemoryStore };

function freshMemory(): MemoryStore {
  return {
    products: structuredClone(SEED_PRODUCTS),
    materials: structuredClone(SEED_MATERIALS),
    clients: structuredClone(SEED_CLIENTS),
    leads: structuredClone(SEED_LEADS),
    orders: structuredClone(SEED_ORDERS),
    batches: structuredClone(SEED_BATCHES),
    shipments: structuredClone(SEED_SHIPMENTS),
    exportDocs: structuredClone(SEED_EXPORT_DOCS),
    interactions: structuredClone(SEED_INTERACTIONS),
    integrations: structuredClone(SEED_INTEGRATIONS),
    auditLogs: structuredClone(SEED_AUDIT_LOGS),
    settings: structuredClone(SEED_SETTINGS),
  };
}

function mem(): MemoryStore {
  if (!globalForErp.__kazanErpMem) {
    globalForErp.__kazanErpMem = freshMemory();
  }
  return globalForErp.__kazanErpMem;
}

function pushAudit(action: string, entity: string, actor = "Mohamed Abdellahi Blal", role = "Director of Export Operations") {
  const entry: AuditLog = {
    id: `aud-${Date.now()}`,
    actor,
    role,
    action,
    entity,
    timestamp: new Date().toISOString(),
  };
  mem().auditLogs.unshift(entry);
  if (mem().auditLogs.length > 50) mem().auditLogs.length = 50;
}

export async function getDbHealth(): Promise<DbConnectionStatus> {
  const prisma = getPrisma();
  const checkedAt = new Date().toISOString();
  const hostLabel = getSafeDbHostLabel();

  if (!prisma) {
    const m = mem();
    return {
      mode: "demo",
      connected: false,
      configured: false,
      provider: "PostgreSQL (Prisma ORM)",
      hostLabel,
      latencyMs: null,
      checkedAt,
      message: "DATABASE_URL is not set — operating in interactive Demo / Seed Mode.",
      counts: {
        products: m.products.length,
        materials: m.materials.length,
        clients: m.clients.length,
        leads: m.leads.length,
        orders: m.orders.length,
        batches: m.batches.length,
        shipments: m.shipments.length,
        exportDocs: m.exportDocs.length,
      },
    };
  }

  const start = Date.now();
  try {
    const [products, materials, clients, leads, orders, batches, shipments, exportDocs] =
      await Promise.all([
        prisma.product.count(),
        prisma.materialItem.count(),
        prisma.client.count(),
        prisma.lead.count(),
        prisma.order.count(),
        prisma.productionBatch.count(),
        prisma.shipment.count(),
        prisma.exportDoc.count(),
      ]);

    return {
      mode: "postgresql",
      connected: true,
      configured: true,
      provider: "PostgreSQL (Prisma ORM)",
      hostLabel,
      latencyMs: Date.now() - start,
      checkedAt,
      message: "PostgreSQL Connected — live read/write persistence active.",
      counts: { products, materials, clients, leads, orders, batches, shipments, exportDocs },
    };
  } catch (err) {
    const m = mem();
    const detail = err instanceof Error ? err.message.split("\n")[0] : "Connection unreachable";
    return {
      mode: "demo",
      connected: false,
      configured: true,
      provider: "PostgreSQL (Prisma ORM)",
      hostLabel,
      latencyMs: Date.now() - start,
      checkedAt,
      message: `PostgreSQL unreachable (${detail}) — fell back to Demo / Seed Mode.`,
      counts: {
        products: m.products.length,
        materials: m.materials.length,
        clients: m.clients.length,
        leads: m.leads.length,
        orders: m.orders.length,
        batches: m.batches.length,
        shipments: m.shipments.length,
        exportDocs: m.exportDocs.length,
      },
    };
  }
}

export async function resetOrSeedData(): Promise<{ mode: "postgresql" | "demo"; seeded: boolean; message: string }> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      for (const p of SEED_PRODUCTS) {
        await prisma.product.upsert({
          where: { sku: p.sku },
          update: {},
          create: {
            id: p.id, sku: p.sku, name: p.name, hsCode: p.hsCode, fabric: p.fabric,
            gsmRange: p.gsmRange, fit: p.fit, colors: p.colors, inStock: p.inStock,
            allocated: p.allocated, available: p.available, fabricMeters: p.fabricMeters,
            reorderThreshold: p.reorderThreshold, unitPriceUsd: p.unitPriceUsd,
          },
        });
      }
      for (const m of SEED_MATERIALS) {
        await prisma.materialItem.upsert({
          where: { code: m.code },
          update: {},
          create: {
            id: m.id, code: m.code, name: m.name, category: m.category,
            hsLinked: m.hsLinked ?? null, unit: m.unit, stockLevel: m.stockLevel,
            minThreshold: m.minThreshold, supplier: m.supplier,
          },
        });
      }
      for (const c of SEED_CLIENTS) {
        await prisma.client.upsert({
          where: { email: c.email },
          update: {},
          create: {
            id: c.id, companyName: c.companyName, contactPerson: c.contactPerson,
            email: c.email, whatsapp: c.whatsapp, country: c.country, region: c.region,
            segment: c.segment, tier: c.tier, lifetimeValueUsd: c.lifetimeValueUsd,
            activeOrders: c.activeOrders, notes: c.notes ?? null,
          },
        });
      }
      for (const l of SEED_LEADS) {
        await prisma.lead.upsert({
          where: { id: l.id },
          update: {},
          create: {
            id: l.id, companyName: l.companyName, contactPerson: l.contactPerson,
            email: l.email, whatsapp: l.whatsapp ?? null, country: l.country,
            hsCode: l.hsCode, estimatedUnits: l.estimatedUnits,
            estimatedValueUsd: l.estimatedValueUsd, stage: l.stage, notes: l.notes ?? null,
          },
        });
      }
      for (const o of SEED_ORDERS) {
        await prisma.order.upsert({
          where: { orderNumber: o.orderNumber },
          update: {},
          create: {
            id: o.id, orderNumber: o.orderNumber, clientId: o.clientId ?? null,
            clientName: o.clientName, country: o.country, collection: o.collection,
            hsCode: o.hsCode, sizeMatrix: o.sizeMatrix, quantity: o.quantity,
            totalUsd: o.totalUsd, incoterm: o.incoterm, originPort: o.originPort,
            destinationPort: o.destinationPort, salesModel: o.salesModel,
            oemSpecs: o.oemSpecs ?? null, paymentTerms: o.paymentTerms,
            status: o.status, orderDate: new Date(o.orderDate),
          },
        });
      }
      for (const b of SEED_BATCHES) {
        await prisma.productionBatch.upsert({
          where: { batchCode: b.batchCode },
          update: {},
          create: {
            id: b.id, batchCode: b.batchCode, orderNumber: b.orderNumber ?? null,
            hsCode: b.hsCode, collection: b.collection,
            destinationCountry: b.destinationCountry, quantity: b.quantity,
            stage: b.stage, qcPassRate: b.qcPassRate, targetLeadDays: b.targetLeadDays,
            actualLeadDays: b.actualLeadDays, supervisor: b.supervisor, notes: b.notes ?? null,
          },
        });
      }
      for (const s of SEED_SHIPMENTS) {
        await prisma.shipment.upsert({
          where: { shipmentCode: s.shipmentCode },
          update: {},
          create: {
            id: s.id, shipmentCode: s.shipmentCode, batchCode: s.batchCode,
            originPort: s.originPort, destinationPort: s.destinationPort,
            carrier: s.carrier, incoterm: s.incoterm, containerNo: s.containerNo,
            transitStatus: s.transitStatus, eta: s.eta,
          },
        });
      }
      for (const d of SEED_EXPORT_DOCS) {
        await prisma.exportDoc.upsert({
          where: { docCode: d.docCode },
          update: {},
          create: {
            id: d.id, docCode: d.docCode, orderRef: d.orderRef, docType: d.docType,
            hsCode: d.hsCode, status: d.status, issuedDate: d.issuedDate,
          },
        });
      }
      return { mode: "postgresql", seeded: true, message: "PostgreSQL tables synced with KAZAN seed data." };
    } catch {
      /* fall through to demo reset */
    }
  }
  globalForErp.__kazanErpMem = freshMemory();
  return { mode: "demo", seeded: true, message: "Demo / Seed Mode store refreshed." };
}

// ---------------------------------------------------------------------------
// ORDERS
// ---------------------------------------------------------------------------
export async function listOrders(): Promise<{ mode: "postgresql" | "demo"; orders: Order[] }> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const rows = await prisma.order.findMany({ orderBy: { orderDate: "desc" } });
      return {
        mode: "postgresql",
        orders: rows.map((r) => ({
          id: r.id,
          orderNumber: r.orderNumber,
          clientId: r.clientId,
          clientName: r.clientName,
          country: r.country,
          collection: r.collection,
          hsCode: r.hsCode as HsCode,
          sizeMatrix: (r.sizeMatrix as unknown as SizeMatrix) ?? {
            "46": 0, "48": 0, "50": 0, "52": 0, "54": 0, "56": 0, "58": 0, "60": 0,
          },
          quantity: r.quantity,
          totalUsd: r.totalUsd,
          incoterm: (r.incoterm === "FOB" ? "FOB" : "CIF") as "FOB" | "CIF",
          originPort: r.originPort,
          destinationPort: r.destinationPort,
          salesModel:
            r.salesModel === "PRIVATE_LABEL_OEM" ? "PRIVATE_LABEL_OEM" : "KAZAN_BRANDED",
          oemSpecs: r.oemSpecs,
          paymentTerms: r.paymentTerms,
          status: r.status as OrderStatus,
          orderDate: r.orderDate.toISOString().slice(0, 10),
        })),
      };
    } catch {
      /* fallback */
    }
  }
  return { mode: "demo", orders: mem().orders };
}

export async function createOrder(input: Omit<Order, "id" | "orderNumber" | "orderDate">): Promise<{ mode: "postgresql" | "demo"; order: Order }> {
  const orderNumber = `KZN-2026-${Math.floor(1000 + Math.random() * 8999)}`;
  const today = new Date().toISOString().slice(0, 10);
  const prisma = getPrisma();

  if (prisma) {
    try {
      const created = await prisma.order.create({
        data: {
          orderNumber,
          clientId: input.clientId ?? null,
          clientName: input.clientName,
          country: input.country,
          collection: input.collection,
          hsCode: input.hsCode,
          sizeMatrix: input.sizeMatrix,
          quantity: input.quantity,
          totalUsd: input.totalUsd,
          incoterm: input.incoterm,
          originPort: input.originPort,
          destinationPort: input.destinationPort,
          salesModel: input.salesModel,
          oemSpecs: input.oemSpecs ?? null,
          paymentTerms: input.paymentTerms,
          status: input.status,
          orderDate: new Date(),
        },
      });
      return {
        mode: "postgresql",
        order: { ...input, id: created.id, orderNumber: created.orderNumber, orderDate: today },
      };
    } catch {
      /* fallback */
    }
  }

  const order: Order = {
    ...input,
    id: `ord-${Date.now()}`,
    orderNumber,
    orderDate: today,
  };
  mem().orders.unshift(order);
  pushAudit(`Created order ${orderNumber} (${order.quantity} units ${order.hsCode})`, orderNumber);
  return { mode: "demo", order };
}

export async function updateOrder(
  id: string,
  patch: Partial<Pick<Order, "status" | "totalUsd" | "quantity" | "paymentTerms" | "incoterm" | "oemSpecs">>,
): Promise<{ mode: "postgresql" | "demo"; order: Order | null }> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const updated = await prisma.order.update({
        where: { id },
        data: patch,
      });
      return {
        mode: "postgresql",
        order: {
          id: updated.id,
          orderNumber: updated.orderNumber,
          clientId: updated.clientId,
          clientName: updated.clientName,
          country: updated.country,
          collection: updated.collection,
          hsCode: updated.hsCode as HsCode,
          sizeMatrix: updated.sizeMatrix as unknown as SizeMatrix,
          quantity: updated.quantity,
          totalUsd: updated.totalUsd,
          incoterm: updated.incoterm === "FOB" ? "FOB" : "CIF",
          originPort: updated.originPort,
          destinationPort: updated.destinationPort,
          salesModel:
            updated.salesModel === "PRIVATE_LABEL_OEM" ? "PRIVATE_LABEL_OEM" : "KAZAN_BRANDED",
          oemSpecs: updated.oemSpecs,
          paymentTerms: updated.paymentTerms,
          status: updated.status as OrderStatus,
          orderDate: updated.orderDate.toISOString().slice(0, 10),
        },
      };
    } catch {
      /* fallback */
    }
  }

  const idx = mem().orders.findIndex((o) => o.id === id);
  if (idx === -1) return { mode: "demo", order: null };
  const next = { ...mem().orders[idx], ...patch };
  mem().orders[idx] = next;
  pushAudit(`Updated order ${next.orderNumber} (${patch.status ?? "edited"})`, next.orderNumber);
  return { mode: "demo", order: next };
}

// ---------------------------------------------------------------------------
// INVENTORY
// ---------------------------------------------------------------------------
export async function listInventory(): Promise<{
  mode: "postgresql" | "demo";
  products: InventoryItem[];
  materials: MaterialItem[];
}> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const [products, materials] = await Promise.all([
        prisma.product.findMany({ orderBy: { hsCode: "asc" } }),
        prisma.materialItem.findMany({ orderBy: { code: "asc" } }),
      ]);
      return {
        mode: "postgresql",
        products: products.map((p) => ({
          ...p,
          hsCode: p.hsCode as HsCode,
          updatedAt: p.updatedAt.toISOString(),
        })),
        materials: materials.map((m) => ({
          ...m,
          category: m.category as MaterialItem["category"],
          updatedAt: m.updatedAt.toISOString(),
        })),
      };
    } catch {
      /* fallback */
    }
  }
  return { mode: "demo", products: mem().products, materials: mem().materials };
}

export async function receiveStock(input: {
  kind: "product" | "material";
  id: string;
  deltaUnits: number;
  deltaFabricMeters?: number;
}): Promise<{ mode: "postgresql" | "demo"; ok: boolean }> {
  const prisma = getPrisma();
  const delta = Math.floor(input.deltaUnits);
  const fabricDelta = Math.floor(input.deltaFabricMeters ?? 0);

  if (prisma) {
    try {
      if (input.kind === "product") {
        const current = await prisma.product.findUnique({ where: { id: input.id } });
        if (!current) return { mode: "postgresql", ok: false };
        const nextInStock = Math.max(0, current.inStock + delta);
        const nextAvailable = Math.max(0, nextInStock - current.allocated);
        await prisma.product.update({
          where: { id: input.id },
          data: {
            inStock: nextInStock,
            available: nextAvailable,
            fabricMeters: Math.max(0, current.fabricMeters + fabricDelta),
          },
        });
        return { mode: "postgresql", ok: true };
      } else {
        const current = await prisma.materialItem.findUnique({ where: { id: input.id } });
        if (!current) return { mode: "postgresql", ok: false };
        await prisma.materialItem.update({
          where: { id: input.id },
          data: { stockLevel: Math.max(0, current.stockLevel + delta) },
        });
        return { mode: "postgresql", ok: true };
      }
    } catch {
      /* fallback */
    }
  }

  if (input.kind === "product") {
    const item = mem().products.find((p) => p.id === input.id);
    if (!item) return { mode: "demo", ok: false };
    item.inStock = Math.max(0, item.inStock + delta);
    item.available = Math.max(0, item.inStock - item.allocated);
    item.fabricMeters = Math.max(0, item.fabricMeters + fabricDelta);
    item.updatedAt = new Date().toISOString();
    pushAudit(`Received +${delta} suits into ${item.sku}`, item.sku);
    return { mode: "demo", ok: true };
  }

  const mat = mem().materials.find((m) => m.id === input.id);
  if (!mat) return { mode: "demo", ok: false };
  mat.stockLevel = Math.max(0, mat.stockLevel + delta);
  mat.updatedAt = new Date().toISOString();
  pushAudit(`Adjusted raw material ${mat.code} by ${delta >= 0 ? `+${delta}` : delta} ${mat.unit}`, mat.code);
  return { mode: "demo", ok: true };
}

// ---------------------------------------------------------------------------
// MANUFACTURING
// ---------------------------------------------------------------------------
export async function listBatches(): Promise<{ mode: "postgresql" | "demo"; batches: ProductionBatch[] }> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const rows = await prisma.productionBatch.findMany({ orderBy: { createdAt: "desc" } });
      return {
        mode: "postgresql",
        batches: rows.map((b) => ({
          ...b,
          hsCode: b.hsCode as HsCode,
          stage: b.stage as ProductionStage,
          updatedAt: b.updatedAt.toISOString(),
        })),
      };
    } catch {
      /* fallback */
    }
  }
  return { mode: "demo", batches: mem().batches };
}

export async function createBatch(input: {
  hsCode: HsCode;
  collection: string;
  destinationCountry: string;
  quantity: number;
  supervisor: string;
  orderNumber?: string;
  notes?: string;
}): Promise<{ mode: "postgresql" | "demo"; batch: ProductionBatch }> {
  const nextNum = 89 + mem().batches.length;
  const batchCode = `BATCH-#${nextNum}`;
  const prisma = getPrisma();

  if (prisma) {
    try {
      const created = await prisma.productionBatch.create({
        data: {
          batchCode,
          orderNumber: input.orderNumber ?? null,
          hsCode: input.hsCode,
          collection: input.collection,
          destinationCountry: input.destinationCountry,
          quantity: input.quantity,
          stage: "CUTTING",
          qcPassRate: 99.5,
          targetLeadDays: 28,
          actualLeadDays: 24,
          supervisor: input.supervisor,
          notes: input.notes ?? null,
        },
      });
      return {
        mode: "postgresql",
        batch: {
          ...created,
          hsCode: created.hsCode as HsCode,
          stage: created.stage as ProductionStage,
          updatedAt: created.updatedAt.toISOString(),
        },
      };
    } catch {
      /* fallback */
    }
  }

  const batch: ProductionBatch = {
    id: `bat-${Date.now()}`,
    batchCode,
    orderNumber: input.orderNumber ?? null,
    hsCode: input.hsCode,
    collection: input.collection,
    destinationCountry: input.destinationCountry,
    quantity: input.quantity,
    stage: "CUTTING",
    qcPassRate: 99.5,
    targetLeadDays: 28,
    actualLeadDays: 24,
    supervisor: input.supervisor,
    notes: input.notes ?? null,
    updatedAt: new Date().toISOString(),
  };
  mem().batches.unshift(batch);
  pushAudit(`Started production ${batchCode} (${batch.quantity} suits ${batch.hsCode})`, batchCode);
  return { mode: "demo", batch };
}

export async function updateBatchStage(
  id: string,
  stage: ProductionStage,
  qcPassRate?: number,
): Promise<{ mode: "postgresql" | "demo"; batch: ProductionBatch | null }> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const updated = await prisma.productionBatch.update({
        where: { id },
        data: { stage, ...(qcPassRate !== undefined ? { qcPassRate } : {}) },
      });
      return {
        mode: "postgresql",
        batch: {
          ...updated,
          hsCode: updated.hsCode as HsCode,
          stage: updated.stage as ProductionStage,
          updatedAt: updated.updatedAt.toISOString(),
        },
      };
    } catch {
      /* fallback */
    }
  }

  const item = mem().batches.find((b) => b.id === id);
  if (!item) return { mode: "demo", batch: null };
  item.stage = stage;
  if (qcPassRate !== undefined) item.qcPassRate = qcPassRate;
  item.updatedAt = new Date().toISOString();
  pushAudit(`Moved ${item.batchCode} to ${stage}`, item.batchCode);
  return { mode: "demo", batch: item };
}

// ---------------------------------------------------------------------------
// CRM (CLIENTS, LEADS, INTERACTIONS)
// ---------------------------------------------------------------------------
export async function listCrm(): Promise<{
  mode: "postgresql" | "demo";
  clients: Client[];
  leads: Lead[];
  interactions: InteractionNote[];
}> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const [clients, leads] = await Promise.all([
        prisma.client.findMany({ orderBy: { lifetimeValueUsd: "desc" } }),
        prisma.lead.findMany({ orderBy: { createdAt: "desc" } }),
      ]);
      return {
        mode: "postgresql",
        clients: clients.map((c) => ({ ...c, tier: c.tier as Client["tier"] })),
        leads: leads.map((l) => ({
          ...l,
          hsCode: l.hsCode as HsCode,
          stage: l.stage as LeadStage,
          createdAt: l.createdAt.toISOString(),
        })),
        interactions: mem().interactions,
      };
    } catch {
      /* fallback */
    }
  }
  return {
    mode: "demo",
    clients: mem().clients,
    leads: mem().leads,
    interactions: mem().interactions,
  };
}

export async function createLead(input: {
  companyName: string;
  contactPerson: string;
  email: string;
  whatsapp?: string;
  country: string;
  hsCode: HsCode;
  estimatedUnits: number;
  estimatedValueUsd: number;
  notes?: string;
}): Promise<{ mode: "postgresql" | "demo"; lead: Lead }> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const created = await prisma.lead.create({
        data: {
          companyName: input.companyName,
          contactPerson: input.contactPerson,
          email: input.email,
          whatsapp: input.whatsapp ?? null,
          country: input.country,
          hsCode: input.hsCode,
          estimatedUnits: input.estimatedUnits,
          estimatedValueUsd: input.estimatedValueUsd,
          stage: "NEW_RFQ",
          notes: input.notes ?? null,
        },
      });
      return {
        mode: "postgresql",
        lead: {
          ...created,
          hsCode: created.hsCode as HsCode,
          stage: created.stage as LeadStage,
          createdAt: created.createdAt.toISOString(),
        },
      };
    } catch {
      /* fallback */
    }
  }

  const lead: Lead = {
    id: `lead-${Date.now()}`,
    companyName: input.companyName,
    contactPerson: input.contactPerson,
    email: input.email,
    whatsapp: input.whatsapp ?? null,
    country: input.country,
    hsCode: input.hsCode,
    estimatedUnits: input.estimatedUnits,
    estimatedValueUsd: input.estimatedValueUsd,
    stage: "NEW_RFQ",
    notes: input.notes ?? null,
    createdAt: new Date().toISOString(),
  };
  mem().leads.unshift(lead);
  pushAudit(`New RFQ Lead from ${lead.companyName} (${lead.country})`, lead.companyName);
  return { mode: "demo", lead };
}

export async function updateLeadStage(id: string, stage: LeadStage): Promise<{ mode: "postgresql" | "demo"; lead: Lead | null }> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const updated = await prisma.lead.update({ where: { id }, data: { stage } });
      return {
        mode: "postgresql",
        lead: {
          ...updated,
          hsCode: updated.hsCode as HsCode,
          stage: updated.stage as LeadStage,
          createdAt: updated.createdAt.toISOString(),
        },
      };
    } catch {
      /* fallback */
    }
  }

  const lead = mem().leads.find((l) => l.id === id);
  if (!lead) return { mode: "demo", lead: null };
  lead.stage = stage;
  pushAudit(`Moved lead ${lead.companyName} to ${stage}`, lead.companyName);
  return { mode: "demo", lead };
}

export async function addInteractionNote(input: Omit<InteractionNote, "id" | "date">): Promise<InteractionNote> {
  const note: InteractionNote = {
    ...input,
    id: `int-${Date.now()}`,
    date: new Date().toISOString().slice(0, 16).replace("T", " "),
  };
  mem().interactions.unshift(note);
  pushAudit(`Logged ${note.channel} interaction with ${note.clientName}`, note.clientName);
  return note;
}

// ---------------------------------------------------------------------------
// LOGISTICS & EXPORT DOCS
// ---------------------------------------------------------------------------
export async function listLogistics(): Promise<{
  mode: "postgresql" | "demo";
  shipments: Shipment[];
  exportDocs: ExportDoc[];
}> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const [shipments, exportDocs] = await Promise.all([
        prisma.shipment.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.exportDoc.findMany({ orderBy: { createdAt: "desc" } }),
      ]);
      return {
        mode: "postgresql",
        shipments: shipments.map((s) => ({
          ...s,
          incoterm: s.incoterm === "FOB" ? "FOB" : "CIF",
          transitStatus: s.transitStatus as TransitStatus,
        })),
        exportDocs: exportDocs.map((d) => ({
          ...d,
          status: d.status as ExportDoc["status"],
        })),
      };
    } catch {
      /* fallback */
    }
  }
  return { mode: "demo", shipments: mem().shipments, exportDocs: mem().exportDocs };
}

export async function updateShipmentStatus(id: string, transitStatus: TransitStatus): Promise<{ mode: "postgresql" | "demo"; shipment: Shipment | null }> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const updated = await prisma.shipment.update({ where: { id }, data: { transitStatus } });
      return {
        mode: "postgresql",
        shipment: {
          ...updated,
          incoterm: updated.incoterm === "FOB" ? "FOB" : "CIF",
          transitStatus: updated.transitStatus as TransitStatus,
        },
      };
    } catch {
      /* fallback */
    }
  }

  const shp = mem().shipments.find((s) => s.id === id);
  if (!shp) return { mode: "demo", shipment: null };
  shp.transitStatus = transitStatus;
  pushAudit(`Shipment ${shp.shipmentCode} status -> ${transitStatus}`, shp.shipmentCode);
  return { mode: "demo", shipment: shp };
}

export async function createExportDoc(input: Omit<ExportDoc, "id" | "issuedDate">): Promise<{ mode: "postgresql" | "demo"; doc: ExportDoc }> {
  const issuedDate = new Date().toISOString().slice(0, 10);
  const prisma = getPrisma();
  if (prisma) {
    try {
      const created = await prisma.exportDoc.create({
        data: { ...input, issuedDate },
      });
      return {
        mode: "postgresql",
        doc: { ...created, status: created.status as ExportDoc["status"] },
      };
    } catch {
      /* fallback */
    }
  }
  const doc: ExportDoc = { ...input, id: `doc-${Date.now()}`, issuedDate };
  mem().exportDocs.unshift(doc);
  pushAudit(`Generated ${doc.docType} (${doc.docCode})`, doc.orderRef);
  return { mode: "demo", doc };
}

// ---------------------------------------------------------------------------
// SETTINGS & INTEGRATIONS
// ---------------------------------------------------------------------------
export async function getSettingsBundle(): Promise<{
  settings: AdminSettingsState;
  integrations: IntegrationConfig[];
  auditLogs: AuditLog[];
}> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const [integrations, auditLogs] = await Promise.all([
        prisma.integrationConfig.findMany({ orderBy: { key: "asc" } }),
        prisma.auditLog.findMany({ orderBy: { timestamp: "desc" }, take: 25 }),
      ]);
      return {
        settings: mem().settings,
        integrations:
          integrations.length > 0
            ? integrations.map((i) => ({ ...i, status: i.status as IntegrationConfig["status"] }))
            : mem().integrations,
        auditLogs:
          auditLogs.length > 0
            ? auditLogs.map((a) => ({ ...a, timestamp: a.timestamp.toISOString() }))
            : mem().auditLogs,
      };
    } catch {
      /* fallback */
    }
  }
  return {
    settings: mem().settings,
    integrations: mem().integrations,
    auditLogs: mem().auditLogs,
  };
}

export async function updateSettingsState(patch: Partial<AdminSettingsState>): Promise<AdminSettingsState> {
  mem().settings = { ...mem().settings, ...patch };
  pushAudit("Updated ERP commercial & tariff configuration", "Settings");
  return mem().settings;
}
