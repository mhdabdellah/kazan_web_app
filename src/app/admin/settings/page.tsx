"use client";

import {
  CheckCircle2,
  Database,
  History,
  Plug,
  RefreshCw,
  Save,
  Server,
  Shield,
  Terminal,
} from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import type { AdminSettingsState, AuditLog, IntegrationConfig } from "@/lib/erp-types";

export default function AdminSettingsPage() {
  const { dbHealth, testingDb, testDbConnection, seedDatabase, t } = useAdmin();
  const [settings, setSettings] = useState<AdminSettingsState | null>(null);
  const [integrations, setIntegrations] = useState<IntegrationConfig[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const loadSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/settings", { cache: "no-store" });
      const data = (await res.json()) as {
        settings?: AdminSettingsState;
        integrations?: IntegrationConfig[];
        auditLogs?: AuditLog[];
      };
      if (data.settings) setSettings(data.settings);
      if (Array.isArray(data.integrations)) setIntegrations(data.integrations);
      if (Array.isArray(data.auditLogs)) setAuditLogs(data.auditLogs);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/settings", { cache: "no-store" })
      .then(
        (res) =>
          res.json() as Promise<{
            settings?: AdminSettingsState;
            integrations?: IntegrationConfig[];
            auditLogs?: AuditLog[];
          }>,
      )
      .then((data) => {
        if (!active) return;
        if (data.settings) setSettings(data.settings);
        if (Array.isArray(data.integrations)) setIntegrations(data.integrations);
        if (Array.isArray(data.auditLogs)) setAuditLogs(data.auditLogs);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      showToast(t("ERP commercial & tariff settings saved.", "ERP ticari & gümrük ayarları kaydedildi."));
    }
  };

  const handleSeed = async () => {
    const res = await seedDatabase();
    showToast(res.message);
    void loadSettings();
  };

  const isConnected = dbHealth?.connected === true;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6B2C]">
          {t("Enterprise Configuration & Pluggable Database", "Kurumsal Yapılandırma & Veritabanı")}
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-[#0F1E33] sm:text-3xl">
          {t("Settings, Permissions & PostgreSQL Health", "Ayarlar, Yetkiler & PostgreSQL Bağlantısı")}
        </h1>
      </div>

      {toast ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      ) : null}

      {/* Database & Integrations Panel */}
      <div id="database" className="scroll-mt-20 rounded-2xl border border-slate-200 bg-[#0F1E33] p-6 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3.5">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#14243B] text-[#C8A45D] ring-1 ring-[#C8A45D]/40">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-xl font-semibold">
                  {t("PostgreSQL Database Connection (Prisma ORM)", "PostgreSQL Veritabanı Bağlantısı (Prisma ORM)")}
                </h2>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    isConnected
                      ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40"
                      : "bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${isConnected ? "bg-emerald-400" : "bg-amber-400"}`}
                  />
                  {isConnected
                    ? t("PostgreSQL Connected", "PostgreSQL Bağlı")
                    : t("Demo / Seed Mode", "Demo / Tohum Modu")}
                </span>
              </div>
              <p className="mt-1 text-xs text-white/75">{dbHealth?.message}</p>
              <p className="mt-1 font-mono text-[11px] text-[#C8A45D]">
                Host: {dbHealth?.hostLabel ?? "—"}
                {dbHealth?.latencyMs !== null && dbHealth?.latencyMs !== undefined
                  ? ` • ${dbHealth.latencyMs}ms`
                  : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={testingDb}
              onClick={async () => {
                const h = await testDbConnection();
                if (h) showToast(h.message);
              }}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 text-xs font-semibold text-white hover:border-[#C8A45D] hover:text-[#C8A45D]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${testingDb ? "animate-spin" : ""}`} />
              {t("Test DB Connection", "Bağlantıyı Test Et")}
            </button>
            <button
              type="button"
              disabled={testingDb}
              onClick={() => void handleSeed()}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#C8A45D] px-4 text-xs font-semibold text-[#0F1E33] hover:bg-[#d6b572]"
            >
              <Server className="h-3.5 w-3.5" />
              {t("Sync / Reseed Store", "Verileri Senkronize Et")}
            </button>
          </div>
        </div>

        {/* Table Row Counts */}
        {dbHealth?.counts ? (
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
            {Object.entries(dbHealth.counts).map(([table, count]) => (
              <div
                key={table}
                className="rounded-xl border border-white/10 bg-[#14243B] px-3 py-2.5 text-center"
              >
                <p className="text-[10px] uppercase tracking-wider text-white/55">{table}</p>
                <p className="mt-1 font-mono text-lg font-bold text-[#C8A45D]">{count}</p>
              </div>
            ))}
          </div>
        ) : null}

        {/* Server-side ENV instructions */}
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-white/10 bg-[#14243B]/80 p-3.5 text-[11px] text-white/75">
          <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A45D]" />
          <div className="space-y-1">
            <p className="font-semibold text-white">
              {t(
                "Zero-Secret Server Configuration (.env.local / Render / Supabase / Neon)",
                "Güvenli Sunucu Yapılandırması (.env.local / Render / Supabase / Neon)",
              )}
            </p>
            <p>
              Set <code className="rounded bg-white/10 px-1.5 py-0.5 text-[#C8A45D]">DATABASE_URL</code>{" "}
              in your server environment, then run{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-emerald-300">
                npx prisma db push &amp;&amp; npx prisma db seed
              </code>
              . Credentials are never exposed to client bundles.
            </p>
          </div>
        </div>
      </div>

      {/* Commercial Settings + Integrations */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Commercial & Tariff Defaults */}
        {settings ? (
          <form
            onSubmit={handleSaveSettings}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-6 space-y-4 text-xs"
          >
            <h2 className="font-display text-lg font-semibold text-[#0F1E33]">
              {t("B2B Commercial & Tariff Defaults", "B2B Ticari & Gümrük Varsayılanları")}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block font-semibold text-slate-600">
                {t("Minimum MOQ (Suits)", "Minimum MOQ (Adet)")}
                <input
                  type="number"
                  value={settings.moqMin}
                  onChange={(e) => setSettings({ ...settings, moqMin: Number(e.target.value) })}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </label>
              <label className="block font-semibold text-slate-600">
                {t("Standard Style MOQ", "Standart Model MOQ")}
                <input
                  type="number"
                  value={settings.moqMax}
                  onChange={(e) => setSettings({ ...settings, moqMax: Number(e.target.value) })}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </label>
              <label className="block font-semibold text-slate-600">
                {t("Default Incoterm", "Varsayılan Teslim Şekli")}
                <select
                  value={settings.defaultIncoterm}
                  onChange={(e) =>
                    setSettings({ ...settings, defaultIncoterm: e.target.value as "FOB" | "CIF" })
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-slate-900"
                >
                  <option value="FOB">FOB (Istanbul / Mersin)</option>
                  <option value="CIF">CIF (Mombasa / Dar es Salaam / Libreville / Douala)</option>
                </select>
              </label>
              <label className="block font-semibold text-slate-600">
                {t("Primary Loading Port", "Ana Yükleme Limanı")}
                <select
                  value={settings.defaultOriginPort}
                  onChange={(e) => setSettings({ ...settings, defaultOriginPort: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-slate-900"
                >
                  <option value="Istanbul Ambarlı">Istanbul Ambarlı</option>
                  <option value="Mersin Port">Mersin Port</option>
                </select>
              </label>
              <label className="block font-semibold text-slate-600 sm:col-span-2">
                {t("Active GTİP / HS 2022 Tariff Schedule", "Aktif GTİP / HS 2022 Tarife Grubu")}
                <input
                  value={settings.gtipPrefix}
                  onChange={(e) => setSettings({ ...settings, gtipPrefix: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 font-mono text-slate-900"
                />
              </label>
            </div>
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0F1E33] px-5 text-xs font-semibold text-[#C8A45D] hover:bg-[#1A365D]"
            >
              <Save className="h-4 w-4" />
              {t("Save Configuration", "Yapılandırmayı Kaydet")}
            </button>
          </form>
        ) : null}

        {/* External Integrations */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-6">
          <div className="flex items-center gap-2">
            <Plug className="h-4 w-4 text-[#C8A45D]" />
            <h2 className="font-display text-lg font-semibold text-[#0F1E33]">
              {t("Trade Compliance & Webhook Integrations", "Dış Ticaret & Webhook Entegrasyonları")}
            </h2>
          </div>
          <div className="mt-4 space-y-3">
            {integrations.map((intg) => (
              <div
                key={intg.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#0F1E33]">{intg.name}</p>
                  <p className="truncate font-mono text-[10px] text-slate-500">{intg.endpoint}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                    intg.status === "ACTIVE"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-amber-200 bg-amber-50 text-amber-700"
                  }`}
                >
                  {intg.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Role Permissions & Audit Log */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#C8A45D]" />
            <h2 className="font-display text-lg font-semibold text-[#0F1E33]">
              {t("Team Roles & Access Permissions", "Ekip Rolleri & Erişim Yetkileri")}
            </h2>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {settings?.roles.map((role) => (
              <div
                key={role.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-xs"
              >
                <p className="font-bold text-[#0F1E33]">{role.title}</p>
                <p className="text-[11px] font-medium text-[#8A6B2C]">{role.holder}</p>
                <ul className="mt-2.5 space-y-1 text-[11px] text-slate-600">
                  {role.permissions.map((perm) => (
                    <li key={perm} className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-600" />
                      <span>{perm}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#C8A45D]" />
            <h2 className="font-display text-lg font-semibold text-[#0F1E33]">
              {t("Recent ERP Audit Trail", "Son ERP İşlem Kayıtları")}
            </h2>
          </div>
          <div className="mt-4 space-y-3">
            {auditLogs.slice(0, 6).map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs"
              >
                <p className="font-semibold text-slate-800">{log.action}</p>
                <p className="mt-1 text-[10px] text-slate-500">
                  {log.actor} • <span className="font-mono">{log.entity}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
