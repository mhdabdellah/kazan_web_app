"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AdminCurrency, AdminLang, DbConnectionStatus } from "@/lib/erp-types";

const RATES: Record<AdminCurrency, { rate: number; symbol: string; locale: string }> = {
  USD: { rate: 1, symbol: "$", locale: "en-US" },
  EUR: { rate: 0.92, symbol: "€", locale: "de-DE" },
  TRY: { rate: 34.8, symbol: "₺", locale: "tr-TR" },
};

interface AdminContextValue {
  lang: AdminLang;
  setLang: (lang: AdminLang) => void;
  currency: AdminCurrency;
  setCurrency: (currency: AdminCurrency) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  dbHealth: DbConnectionStatus | null;
  testingDb: boolean;
  testDbConnection: () => Promise<DbConnectionStatus | null>;
  seedDatabase: () => Promise<{ message: string; health: DbConnectionStatus | null }>;
  formatMoney: (usdAmount: number, compact?: boolean) => string;
  t: (en: string, tr: string) => string;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<AdminLang>("en");
  const [currency, setCurrency] = useState<AdminCurrency>("USD");
  const [searchQuery, setSearchQuery] = useState("");
  const [dbHealth, setDbHealth] = useState<DbConnectionStatus | null>(null);
  const [testingDb, setTestingDb] = useState(false);

  const testDbConnection = useCallback(async () => {
    setTestingDb(true);
    try {
      const res = await fetch("/api/health/db", { cache: "no-store" });
      if (!res.ok) return null;
      const data = (await res.json()) as DbConnectionStatus;
      setDbHealth(data);
      return data;
    } catch {
      return null;
    } finally {
      setTestingDb(false);
    }
  }, []);

  const seedDatabase = useCallback(async () => {
    setTestingDb(true);
    try {
      const res = await fetch("/api/health/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seed" }),
      });
      const data = (await res.json()) as { message?: string; health?: DbConnectionStatus };
      if (data.health) setDbHealth(data.health);
      return {
        message: data.message ?? "Database synced.",
        health: data.health ?? null,
      };
    } catch {
      return { message: "Unable to reach health endpoint.", health: null };
    } finally {
      setTestingDb(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/health/db", { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<DbConnectionStatus>) : null))
      .then((data) => {
        if (active && data) setDbHealth(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const formatMoney = useCallback(
    (usdAmount: number, compact = false) => {
      const { rate, locale } = RATES[currency];
      const converted = usdAmount * rate;
      try {
        return new Intl.NumberFormat(locale, {
          style: "currency",
          currency,
          notation: compact ? "compact" : "standard",
          maximumFractionDigits: compact ? 1 : 0,
        }).format(converted);
      } catch {
        return `${RATES[currency].symbol}${Math.round(converted).toLocaleString()}`;
      }
    },
    [currency],
  );

  const t = useCallback((en: string, tr: string) => (lang === "tr" ? tr : en), [lang]);

  const value = useMemo<AdminContextValue>(
    () => ({
      lang,
      setLang,
      currency,
      setCurrency,
      searchQuery,
      setSearchQuery,
      dbHealth,
      testingDb,
      testDbConnection,
      seedDatabase,
      formatMoney,
      t,
    }),
    [
      lang,
      currency,
      searchQuery,
      dbHealth,
      testingDb,
      testDbConnection,
      seedDatabase,
      formatMoney,
      t,
    ],
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside <AdminProvider>");
  return ctx;
}
