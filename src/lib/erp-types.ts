export type AdminLang = "en" | "tr";
export type AdminCurrency = "USD" | "EUR" | "TRY";

export type HsCode = "6203.11" | "6203.12" | "6203.19";

export type OrderStatus =
  | "PENDING_RFQ"
  | "IN_NEGOTIATION"
  | "APPROVED"
  | "IN_PRODUCTION"
  | "SHIPPED"
  | "COMPLETED";

export type ProductionStage =
  | "CUTTING"
  | "SEWING"
  | "PRESSING"
  | "QC"
  | "PACKAGING";

export type LeadStage =
  | "NEW_RFQ"
  | "DISCOVERY"
  | "SAMPLE_DISPATCHED"
  | "PRICE_QUOTED"
  | "LC_VERIFICATION"
  | "CONTRACT_SIGNED";

export type ClientTier = "PLATINUM" | "GOLD" | "SILVER";

export type TransitStatus =
  | "LOADING"
  | "IN_TRANSIT"
  | "CUSTOMS_CLEARANCE"
  | "DELIVERED";

export type SizeMatrix = Record<"46" | "48" | "50" | "52" | "54" | "56" | "58" | "60", number>;

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  hsCode: HsCode;
  fabric: string;
  gsmRange: string;
  fit: string;
  colors: string[];
  inStock: number;
  allocated: number;
  available: number;
  fabricMeters: number;
  reorderThreshold: number;
  unitPriceUsd: number;
  updatedAt: string;
}

export interface MaterialItem {
  id: string;
  code: string;
  name: string;
  category: "Fabric" | "Thread" | "Trims" | "Lining" | "Packaging";
  hsLinked?: string | null;
  unit: string;
  stockLevel: number;
  minThreshold: number;
  supplier: string;
  updatedAt: string;
}

export interface Client {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  whatsapp: string;
  country: string;
  region: string;
  segment: string;
  tier: ClientTier;
  lifetimeValueUsd: number;
  activeOrders: number;
  notes?: string | null;
}

export interface Lead {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  whatsapp?: string | null;
  country: string;
  hsCode: HsCode;
  estimatedUnits: number;
  estimatedValueUsd: number;
  stage: LeadStage;
  notes?: string | null;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  clientId?: string | null;
  clientName: string;
  country: string;
  collection: string;
  hsCode: HsCode;
  sizeMatrix: SizeMatrix;
  quantity: number;
  totalUsd: number;
  incoterm: "FOB" | "CIF";
  originPort: string;
  destinationPort: string;
  salesModel: "KAZAN_BRANDED" | "PRIVATE_LABEL_OEM";
  oemSpecs?: string | null;
  paymentTerms: string;
  status: OrderStatus;
  orderDate: string;
}

export interface ProductionBatch {
  id: string;
  batchCode: string;
  orderNumber?: string | null;
  hsCode: HsCode;
  collection: string;
  destinationCountry: string;
  quantity: number;
  stage: ProductionStage;
  qcPassRate: number;
  targetLeadDays: number;
  actualLeadDays: number;
  supervisor: string;
  notes?: string | null;
  updatedAt: string;
}

export interface Shipment {
  id: string;
  shipmentCode: string;
  batchCode: string;
  originPort: string;
  destinationPort: string;
  carrier: string;
  incoterm: "FOB" | "CIF";
  containerNo: string;
  transitStatus: TransitStatus;
  eta: string;
}

export interface ExportDoc {
  id: string;
  docCode: string;
  orderRef: string;
  docType: string;
  hsCode: string;
  status: "DRAFT" | "PENDING_APPROVAL" | "VERIFIED" | "ISSUED";
  issuedDate: string;
}

export interface IntegrationConfig {
  id: string;
  key: string;
  name: string;
  category: string;
  status: "ACTIVE" | "STANDBY" | "DISCONNECTED";
  endpoint?: string | null;
}

export interface AuditLog {
  id: string;
  actor: string;
  role: string;
  action: string;
  entity: string;
  timestamp: string;
}

export interface InteractionNote {
  id: string;
  clientName: string;
  country: string;
  channel: "WhatsApp" | "Email" | "Call" | "Sample Dispatch";
  summary: string;
  author: string;
  date: string;
}

export interface AdminSettingsState {
  moqMin: number;
  moqMax: number;
  defaultIncoterm: "FOB" | "CIF";
  defaultOriginPort: string;
  vatExportZeroRated: boolean;
  gtipPrefix: string;
  roles: Array<{
    id: string;
    title: string;
    holder: string;
    permissions: string[];
    active: boolean;
  }>;
}

export interface DbConnectionStatus {
  mode: "postgresql" | "demo";
  connected: boolean;
  configured: boolean;
  provider: string;
  hostLabel: string;
  latencyMs: number | null;
  checkedAt: string;
  message: string;
  counts: {
    products: number;
    materials: number;
    clients: number;
    leads: number;
    orders: number;
    batches: number;
    shipments: number;
    exportDocs: number;
  };
}
