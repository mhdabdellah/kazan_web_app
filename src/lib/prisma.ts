import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

/**
 * Returns a singleton PrismaClient when DATABASE_URL is configured, or null otherwise.
 * Never exposes DATABASE_URL to the client bundle.
 */
export function getPrisma(): PrismaClient | null {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return null;

  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
  }
  return globalForPrisma.prisma;
}

/** Extracts a safe, credential-free host label for UI diagnostics. */
export function getSafeDbHostLabel(): string {
  const raw = process.env.DATABASE_URL?.trim();
  if (!raw) return "Not configured (using Demo / Seed Mode)";
  try {
    const parsed = new URL(raw);
    const dbName = parsed.pathname.replace(/^\//, "") || "postgres";
    return `${parsed.hostname}${parsed.port ? `:${parsed.port}` : ""}/${dbName}`;
  } catch {
    return "Configured via DATABASE_URL";
  }
}
