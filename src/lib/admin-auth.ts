import crypto from "node:crypto";
import { getPrisma } from "./prisma";

export type AdminRole =
  | "DIRECTOR"
  | "EXPORT_MANAGER"
  | "WAREHOUSE_LEAD"
  | "TAILORING_FOREMAN";

export interface AdminUserPublic {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  roleLabel: string;
  initials: string;
  permissions: string[];
  active: boolean;
}

export interface DefaultUserSeed extends AdminUserPublic {
  defaultPassword: string;
}

export const SESSION_COOKIE_NAME = "kazan_admin_session";

export const DEFAULT_USERS: readonly DefaultUserSeed[] = [
  {
    id: "usr-director",
    name: "Mohamed Abdellahi Blal",
    email: "director@kazanmenswear.com",
    defaultPassword: "Kazan@2026!Dir",
    role: "DIRECTOR",
    roleLabel: "Director of Export Operations",
    initials: "MB",
    permissions: [
      "Full ERP Access",
      "Approve L/C & Proformas",
      "Manage DB & API Keys",
      "Customs Sign-off",
    ],
    active: true,
  },
  {
    id: "usr-export",
    name: "Zeeshan Haider",
    email: "export@kazanmenswear.com",
    defaultPassword: "Kazan@2026!Exp",
    role: "EXPORT_MANAGER",
    roleLabel: "Export Manager",
    initials: "ZH",
    permissions: [
      "Manage B2B Quotes",
      "Generate Proforma & Packing Lists",
      "CRM & Lead Pipeline",
    ],
    active: true,
  },
  {
    id: "usr-warehouse",
    name: "Abdul Kudus",
    email: "warehouse@kazanmenswear.com",
    defaultPassword: "Kazan@2026!Whs",
    role: "WAREHOUSE_LEAD",
    roleLabel: "Warehouse & Logistics Lead",
    initials: "AK",
    permissions: [
      "Receive Stock Batches",
      "Manage Fabric & Trims",
      "Container Loading & B/L",
    ],
    active: true,
  },
  {
    id: "usr-production",
    name: "Abdul Nafi",
    email: "production@kazanmenswear.com",
    defaultPassword: "Kazan@2026!Prd",
    role: "TAILORING_FOREMAN",
    roleLabel: "Tailoring Foreman & QC Lead",
    initials: "AN",
    permissions: [
      "Update Production Stages",
      "Record QC Pass Rates",
      "Allocate Cutting Tables",
    ],
    active: true,
  },
] as const;

export function hashPassword(password: string, salt?: string): string {
  const s = salt ?? crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, s, 64).toString("hex");
  return `${s}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function getSecret(): string {
  return process.env.ADMIN_AUTH_SECRET?.trim() || "kazan-menswear-istanbul-erp-session-v1";
}

interface SessionPayload {
  uid: string;
  email: string;
  role: AdminRole;
  exp: number;
}

export function signSessionToken(user: AdminUserPublic): string {
  const payload: SessionPayload = {
    uid: user.id,
    email: user.email,
    role: user.role,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = crypto.createHmac("sha256", getSecret()).update(body).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    if (!parsed.uid || !parsed.email || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function authenticateAdmin(
  email: string,
  password: string,
): Promise<AdminUserPublic | null> {
  const normalized = email.trim().toLowerCase();
  const prisma = getPrisma();

  if (prisma) {
    try {
      const dbUser = await prisma.user.findUnique({ where: { email: normalized } });
      if (dbUser && dbUser.active && verifyPassword(password, dbUser.passwordHash)) {
        return {
          id: dbUser.id,
          name: dbUser.name,
          email: dbUser.email,
          role: dbUser.role as AdminRole,
          roleLabel: dbUser.roleLabel,
          initials: dbUser.initials,
          permissions: dbUser.permissions,
          active: dbUser.active,
        };
      }
      // If DB has users and credentials didn't match, reject
      const count = await prisma.user.count();
      if (count > 0) return null;
    } catch {
      /* fall back to default accounts in Demo / Seed Mode */
    }
  }

  const found = DEFAULT_USERS.find((u) => u.email.toLowerCase() === normalized);
  if (!found || !found.active) return null;
  if (password !== found.defaultPassword) return null;

  return {
    id: found.id,
    name: found.name,
    email: found.email,
    role: found.role,
    roleLabel: found.roleLabel,
    initials: found.initials,
    permissions: [...found.permissions],
    active: found.active,
  };
}

export async function getUserBySessionToken(token: string | undefined): Promise<AdminUserPublic | null> {
  const payload = verifySessionToken(token);
  if (!payload) return null;

  const prisma = getPrisma();
  if (prisma) {
    try {
      const dbUser = await prisma.user.findUnique({ where: { email: payload.email } });
      if (dbUser && dbUser.active) {
        return {
          id: dbUser.id,
          name: dbUser.name,
          email: dbUser.email,
          role: dbUser.role as AdminRole,
          roleLabel: dbUser.roleLabel,
          initials: dbUser.initials,
          permissions: dbUser.permissions,
          active: dbUser.active,
        };
      }
    } catch {
      /* fallback */
    }
  }

  const found = DEFAULT_USERS.find((u) => u.email === payload.email);
  if (!found) return null;
  return {
    id: found.id,
    name: found.name,
    email: found.email,
    role: found.role,
    roleLabel: found.roleLabel,
    initials: found.initials,
    permissions: [...found.permissions],
    active: found.active,
  };
}
