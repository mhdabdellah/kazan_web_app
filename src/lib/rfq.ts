import {
  COLOUR_IDS,
  PRODUCT_IDS,
  getColour,
  type ColourId,
  type ProductId,
} from "./products";
import { LEAD_TIME_WEEKS, MIN_SUITS_PER_LINE, SUITS_PER_CARTON } from "./site";

export const INCOTERMS = ["FOB", "CIF", "CIP", "DAP"] as const;
export const LOADING_PORTS = ["istanbul", "mersin"] as const;
export const DESTINATIONS = ["mombasa", "daressalaam", "libreville", "douala", "transit"] as const;
export const PAYMENTS = ["lc", "tt", "cad"] as const;
export const SALES_MODELS = ["branded", "privateLabel"] as const;

export type Incoterm = (typeof INCOTERMS)[number];
export type LoadingPort = (typeof LOADING_PORTS)[number];
export type Destination = (typeof DESTINATIONS)[number];
export type Payment = (typeof PAYMENTS)[number];
export type SalesModel = (typeof SALES_MODELS)[number];

export interface RfqLine {
  productId: ProductId;
  colourId: ColourId;
  quantity: number;
}

export interface RfqPayload {
  company: string;
  contactName: string;
  email: string;
  phone: string;
  country: string;
  incoterm: Incoterm;
  loadingPort: LoadingPort;
  destination: Destination;
  payment: Payment;
  salesModel: SalesModel;
  notes: string;
  lines: RfqLine[];
}

export type RfqErrorKey = "required" | "email" | "minQty" | "noLines";
/** Keys are field names, `lines`, or `lines.<index>.quantity`. */
export type RfqFieldErrors = Record<string, RfqErrorKey>;

export interface RfqEstimate {
  totalSuits: number;
  cartons: number;
}

export interface RfqConfirmation {
  ok: true;
  referenceId: string;
  receivedAt: string;
  totalSuits: number;
  estimatedCartons: number;
  suitsPerCarton: number;
  production: {
    minWeeks: number;
    maxWeeks: number;
    readyFrom: string;
    readyTo: string;
  };
  terms: {
    incoterm: Incoterm;
    loadingPort: LoadingPort;
    destination: Destination;
    payment: Payment;
    salesModel: SalesModel;
  };
}

export interface RfqFailure {
  ok: false;
  errors: RfqFieldErrors;
}

/** Cartons are packed per style/colour so mixed lines never share a carton. */
export function estimateOrder(lines: ReadonlyArray<Pick<RfqLine, "quantity">>): RfqEstimate {
  let totalSuits = 0;
  let cartons = 0;
  for (const line of lines) {
    const qty = Number.isFinite(line.quantity) ? Math.max(0, Math.floor(line.quantity)) : 0;
    totalSuits += qty;
    cartons += Math.ceil(qty / SUITS_PER_CARTON);
  }
  return { totalSuits, cartons };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

/** Shared by the browser form and the API route so both enforce identical rules. */
export function validateRfq(
  input: unknown,
): { ok: true; data: RfqPayload } | { ok: false; errors: RfqFieldErrors } {
  const errors: RfqFieldErrors = {};
  const raw = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;

  const company = str(raw.company, 120);
  const contactName = str(raw.contactName, 120);
  const email = str(raw.email, 160);
  const phone = str(raw.phone, 40);
  const country = str(raw.country, 80);
  const notes = str(raw.notes, 1500);

  if (!company) errors.company = "required";
  if (!contactName) errors.contactName = "required";
  if (!country) errors.country = "required";
  if (!email) errors.email = "required";
  else if (!EMAIL_RE.test(email)) errors.email = "email";

  const lines: RfqLine[] = [];
  const rawLines = Array.isArray(raw.lines) ? raw.lines.slice(0, 40) : [];
  rawLines.forEach((item, index) => {
    const line = (typeof item === "object" && item !== null ? item : {}) as Record<string, unknown>;
    const productId = typeof line.productId === "string" ? line.productId : "";
    const colourId = typeof line.colourId === "string" ? line.colourId : "";
    const quantity = typeof line.quantity === "number" ? Math.floor(line.quantity) : Number.NaN;
    const validProduct = (PRODUCT_IDS as readonly string[]).includes(productId);
    const validColour =
      validProduct &&
      (COLOUR_IDS as readonly string[]).includes(colourId) &&
      Boolean(getColour(productId, colourId));
    if (!validProduct || !validColour) {
      errors[`lines.${index}.quantity`] = "required";
      return;
    }
    if (!Number.isFinite(quantity) || quantity < MIN_SUITS_PER_LINE) {
      errors[`lines.${index}.quantity`] = "minQty";
    }
    lines.push({
      productId: productId as ProductId,
      colourId: colourId as ColourId,
      quantity: Number.isFinite(quantity) ? Math.min(quantity, 100000) : 0,
    });
  });
  if (rawLines.length === 0) errors.lines = "noLines";

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: {
      company,
      contactName,
      email,
      phone,
      country,
      notes,
      incoterm: oneOf(raw.incoterm, INCOTERMS, "FOB"),
      loadingPort: oneOf(raw.loadingPort, LOADING_PORTS, "istanbul"),
      destination: oneOf(raw.destination, DESTINATIONS, "mombasa"),
      payment: oneOf(raw.payment, PAYMENTS, "lc"),
      salesModel: oneOf(raw.salesModel, SALES_MODELS, "branded"),
      lines,
    },
  };
}

export function productionWeeks() {
  return { minWeeks: LEAD_TIME_WEEKS.min, maxWeeks: LEAD_TIME_WEEKS.max };
}
