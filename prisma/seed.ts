import { PrismaClient } from "@prisma/client";
import { DEFAULT_USERS, hashPassword } from "../src/lib/admin-auth";
import {
  SEED_AUDIT_LOGS,
  SEED_BATCHES,
  SEED_CLIENTS,
  SEED_EXPORT_DOCS,
  SEED_INTEGRATIONS,
  SEED_LEADS,
  SEED_MATERIALS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_SHIPMENTS,
} from "../src/lib/erp-seed-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding KAZAN Menswear B2B Enterprise database...");

  for (const p of SEED_PRODUCTS) {
    await prisma.product.upsert({
      where: { sku: p.sku },
      update: {},
      create: {
        id: p.id,
        sku: p.sku,
        name: p.name,
        hsCode: p.hsCode,
        fabric: p.fabric,
        gsmRange: p.gsmRange,
        fit: p.fit,
        colors: p.colors,
        inStock: p.inStock,
        allocated: p.allocated,
        available: p.available,
        fabricMeters: p.fabricMeters,
        reorderThreshold: p.reorderThreshold,
        unitPriceUsd: p.unitPriceUsd,
      },
    });
  }

  for (const m of SEED_MATERIALS) {
    await prisma.materialItem.upsert({
      where: { code: m.code },
      update: {},
      create: {
        id: m.id,
        code: m.code,
        name: m.name,
        category: m.category,
        hsLinked: m.hsLinked ?? null,
        unit: m.unit,
        stockLevel: m.stockLevel,
        minThreshold: m.minThreshold,
        supplier: m.supplier,
      },
    });
  }

  for (const c of SEED_CLIENTS) {
    await prisma.client.upsert({
      where: { email: c.email },
      update: {},
      create: {
        id: c.id,
        companyName: c.companyName,
        contactPerson: c.contactPerson,
        email: c.email,
        whatsapp: c.whatsapp,
        country: c.country,
        region: c.region,
        segment: c.segment,
        tier: c.tier,
        lifetimeValueUsd: c.lifetimeValueUsd,
        activeOrders: c.activeOrders,
        notes: c.notes ?? null,
      },
    });
  }

  for (const l of SEED_LEADS) {
    await prisma.lead.upsert({
      where: { id: l.id },
      update: {},
      create: {
        id: l.id,
        companyName: l.companyName,
        contactPerson: l.contactPerson,
        email: l.email,
        whatsapp: l.whatsapp ?? null,
        country: l.country,
        hsCode: l.hsCode,
        estimatedUnits: l.estimatedUnits,
        estimatedValueUsd: l.estimatedValueUsd,
        stage: l.stage,
        notes: l.notes ?? null,
      },
    });
  }

  for (const o of SEED_ORDERS) {
    await prisma.order.upsert({
      where: { orderNumber: o.orderNumber },
      update: {},
      create: {
        id: o.id,
        orderNumber: o.orderNumber,
        clientId: o.clientId ?? null,
        clientName: o.clientName,
        country: o.country,
        collection: o.collection,
        hsCode: o.hsCode,
        sizeMatrix: o.sizeMatrix,
        quantity: o.quantity,
        totalUsd: o.totalUsd,
        incoterm: o.incoterm,
        originPort: o.originPort,
        destinationPort: o.destinationPort,
        salesModel: o.salesModel,
        oemSpecs: o.oemSpecs ?? null,
        paymentTerms: o.paymentTerms,
        status: o.status,
        orderDate: new Date(o.orderDate),
      },
    });
  }

  for (const b of SEED_BATCHES) {
    await prisma.productionBatch.upsert({
      where: { batchCode: b.batchCode },
      update: {},
      create: {
        id: b.id,
        batchCode: b.batchCode,
        orderNumber: b.orderNumber ?? null,
        hsCode: b.hsCode,
        collection: b.collection,
        destinationCountry: b.destinationCountry,
        quantity: b.quantity,
        stage: b.stage,
        qcPassRate: b.qcPassRate,
        targetLeadDays: b.targetLeadDays,
        actualLeadDays: b.actualLeadDays,
        supervisor: b.supervisor,
        notes: b.notes ?? null,
      },
    });
  }

  for (const s of SEED_SHIPMENTS) {
    await prisma.shipment.upsert({
      where: { shipmentCode: s.shipmentCode },
      update: {},
      create: {
        id: s.id,
        shipmentCode: s.shipmentCode,
        batchCode: s.batchCode,
        originPort: s.originPort,
        destinationPort: s.destinationPort,
        carrier: s.carrier,
        incoterm: s.incoterm,
        containerNo: s.containerNo,
        transitStatus: s.transitStatus,
        eta: s.eta,
      },
    });
  }

  for (const d of SEED_EXPORT_DOCS) {
    await prisma.exportDoc.upsert({
      where: { docCode: d.docCode },
      update: {},
      create: {
        id: d.id,
        docCode: d.docCode,
        orderRef: d.orderRef,
        docType: d.docType,
        hsCode: d.hsCode,
        status: d.status,
        issuedDate: d.issuedDate,
      },
    });
  }

  for (const i of SEED_INTEGRATIONS) {
    await prisma.integrationConfig.upsert({
      where: { key: i.key },
      update: {},
      create: {
        id: i.id,
        key: i.key,
        name: i.name,
        category: i.category,
        status: i.status,
        endpoint: i.endpoint ?? null,
      },
    });
  }

  for (const a of SEED_AUDIT_LOGS) {
    await prisma.auditLog.upsert({
      where: { id: a.id },
      update: {},
      create: {
        id: a.id,
        actor: a.actor,
        role: a.role,
        action: a.action,
        entity: a.entity,
        timestamp: new Date(a.timestamp),
      },
    });
  }

  for (const u of DEFAULT_USERS) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        id: u.id,
        name: u.name,
        email: u.email,
        passwordHash: hashPassword(u.defaultPassword),
        role: u.role,
        roleLabel: u.roleLabel,
        initials: u.initials,
        permissions: [...u.permissions],
        active: u.active,
      },
    });
  }

  console.log("Seed complete (including 4 default ERP user accounts).");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
