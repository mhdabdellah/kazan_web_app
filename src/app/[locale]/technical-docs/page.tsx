"use client";

import {
  ArrowLeft,
  BookOpen,
  Code2,
  Cpu,
  Database,
  FileUser,
  Globe,
  Layers,
  Lock,
  Printer,
  Server,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { Logo } from "@/components/ui/Logo";
import { site } from "@/lib/site";

const TECH_STACK = [
  { layer: "Framework & Runtime", tech: "Next.js 16 (App Router) · React 19 · Strict TypeScript 5" },
  { layer: "Styling & RTL Engine", tech: "Tailwind CSS v4 with logical CSS properties (ms/me/ps/pe/text-start/end) for automatic Arabic RTL mirroring" },
  { layer: "Typography", tech: "next/font/google — Playfair Display, Plus Jakarta Sans, Cairo (Arabic), Noto Sans Ethiopic (Amharic)" },
  { layer: "UI & Visualization", tech: "Framer Motion (animations & drawers), Recharts (analytics charts & sparklines), Lucide React" },
  { layer: "Database & ORM", tech: "PostgreSQL + Prisma ORM v6 (11 relational models) with automatic fallback to in-memory Demo/Seed store" },
  { layer: "Security & Auth", tech: "Edge route guard (src/proxy.ts), salted scrypt password hashing, HMAC-SHA256 signed HttpOnly session cookies" },
];

const API_ENDPOINTS = [
  { method: "POST", path: "/api/rfq", desc: "Validates public B2B quotes, computes cartons (10 suits/ctn) & 3–4 wk schedule, and auto-creates a CRM Lead" },
  { method: "GET / POST", path: "/api/health/db", desc: "Checks live PostgreSQL connectivity, latency (ms), table row counts, and triggers idempotent seed/sync" },
  { method: "GET / POST / PATCH", path: "/api/orders", desc: "CRUD for B2B orders, EU 46–60 size matrices, Proforma/Packing List generation, and Production Run approval" },
  { method: "GET / POST", path: "/api/inventory", desc: "Manages HS 6203.11/.12/.19 finished goods stock, fabric meters, raw trims, and stock receipt batches" },
  { method: "GET / POST / PATCH", path: "/api/manufacturing", desc: "Powers the 5-stage Istanbul tailoring Kanban board (Cutting → Sewing → Pressing → QC → Export Packaging)" },
  { method: "GET / POST / PATCH", path: "/api/crm", desc: "Manages the 10 verified African buyers, 6-stage Lead Pipeline, and buyer interaction/swatch logs" },
  { method: "GET / POST / PATCH", path: "/api/logistics", desc: "Tracks sea/air/multimodal shipments (Istanbul/Mersin → Mombasa/Dar/Libreville/Douala) & Export Document Vault" },
  { method: "GET / PATCH", path: "/api/settings", desc: "Persists MOQ defaults, Incoterms, tariff prefix, integrations status, RBAC roles, and ERP audit logs" },
  { method: "POST / GET", path: "/api/auth/login · logout · me", desc: "Authenticates 4 RBAC roles with scrypt verification and manages HMAC-SHA256 HttpOnly session cookies" },
];

const DB_MODELS = [
  "Product (SKU, HS 6203, GSM, stock, allocated, available, fabricMeters)",
  "MaterialItem (Raw fabrics, lining, trims, thread, cartons, minThreshold)",
  "Client (Verified B2B buyers, tier, segment, country, lifetimeValueUsd)",
  "Lead (6-stage RFQ pipeline linked to public /api/rfq submissions)",
  "Order (Order number, EU 46–60 JSON sizeMatrix, Incoterm, OEM specs, L/C)",
  "ProductionBatch (5 tailoring stages, QC pass rate, lead days, supervisor)",
  "Shipment (Origin/destination ports, carrier, container/AWB, transitStatus)",
  "ExportDoc (Proforma, Commercial Invoice, COO, Packing List, B/L, KEBS/TBS)",
  "IntegrationConfig (PostgreSQL, ITC Trade Map, T.C. GTİP, WhatsApp webhook)",
  "User (4 RBAC accounts with salted scrypt passwordHash & permissions)",
  "AuditLog (Actor, role, action, entity, timestamp for governance)",
];

const ERP_MODULES = [
  { route: "/admin/login", title: "Role-Based Auth Portal", detail: "4 default accounts (Director, Export Manager, Warehouse Lead, Tailoring Foreman) with HttpOnly session cookies" },
  { route: "/admin/dashboard", title: "Executive Command Center", detail: "KPI sparklines, 3 Recharts graphs, v2 Country Scoring Matrix (Kenya 68 · TZ 63 · GA 47), FOB Proforma tiers & 5-Phase Roadmap" },
  { route: "/admin/orders", title: "B2B Orders & Quotes", detail: "Status filters, slide-out EU 46–60 size matrix, Proforma/Packing List generation, Approve Production Run & Edit Quote" },
  { route: "/admin/inventory", title: "HS 2022 Stock & Fabric ERP", detail: "Finished goods matrix (6203.11/.12/.19), raw materials/trims, low-fabric threshold alerts & Receive Stock modal" },
  { route: "/admin/manufacturing", title: "5-Stage Tailoring Kanban", detail: "Kesimhane → Dikimhane → Ütü & Paket → Kalite Kontrol → Export Packaging with live stage advancement & QC metrics" },
  { route: "/admin/crm", title: "African Buyers & Lead CRM", detail: "10 verified buyers (Zimax, Giovane Gentile, Little Red, Shujaam W&D, TradeInt importers), 6-stage pipeline & note logger" },
  { route: "/admin/logistics", title: "Logistics & Customs Vault", detail: "Sea/Air/Multimodal tracking, Incoterms® 2020 risk clarity, EAC CET/Kenya levies, no-FTA COO compliance & Export Docs" },
  { route: "/admin/settings", title: "PostgreSQL Health & RBAC", detail: "Live DB connection tester, sanitized host diagnostics, table counts, Sync/Seed trigger, commercial defaults & audit trail" },
];

export default function TechnicalDocsPage() {
  const { locale } = useLocale();
  const [lang, setLang] = useState<"en" | "tr">(locale === "tr" ? "tr" : "en");
  const t = (en: string, tr: string) => (lang === "tr" ? tr : en);

  return (
    <div className="min-h-dvh bg-[#F7F8FA] text-[#1A1D24]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur-md print:hidden">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              href={`/${locale}`}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-canvas px-3.5 py-1.5 text-xs font-semibold text-navy hover:border-gold-deep"
            >
              <ArrowLeft className="rtl-flip h-3.5 w-3.5" />
              <span>{t("Back to Website", "Siteye Dön")}</span>
            </Link>
            <div className="hidden sm:block">
              <Logo tone="dark" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/${locale}/overview`}
              className="hidden h-9 items-center gap-1.5 rounded-full border border-line bg-canvas px-3.5 text-xs font-semibold text-navy hover:border-gold-deep sm:inline-flex"
            >
              <BookOpen className="h-3.5 w-3.5 text-gold-deep" />
              <span>{t("Business Overview", "İş Özeti")}</span>
            </Link>
            <div className="inline-flex rounded-full border border-line bg-canvas p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-full px-3 py-1 transition-colors ${
                  lang === "en" ? "bg-navy text-gold" : "text-slate hover:text-navy"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("tr")}
                className={`rounded-full px-3 py-1 transition-colors ${
                  lang === "tr" ? "bg-navy text-gold" : "text-slate hover:text-navy"
                }`}
              >
                TR
              </button>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-2 rounded-full bg-navy px-4 text-xs font-semibold text-gold hover:bg-navy-soft"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t("Print / PDF", "Yazdır / PDF")}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14 space-y-8 text-start">
        {/* Hero */}
        <section className="rounded-3xl border border-line bg-navy p-7 text-white shadow-lift sm:p-10">
          <p className="eyebrow inline-flex items-center gap-2 text-gold">
            <Cpu className="h-3.5 w-3.5" />
            <span>{t("Technical System Architecture Documentation", "Teknik Sistem Mimarisi Dokümantasyonu")}</span>
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold text-white sm:text-4xl">
            {t(
              "KAZAN Menswear — Full-Stack B2B Storefront & Enterprise ERP/CRM",
              "KAZAN Menswear — Full-Stack B2B Vitrin & Kurumsal ERP/CRM Mimarisi",
            )}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/80">
            {t(
              "Complete architectural specification covering the 8-language Next.js App Router storefront, REST API layer, pluggable PostgreSQL/Prisma persistence with automatic Demo/Seed fallback, 11 relational database tables, and HMAC-SHA256 role-based security.",
              "8 dilli Next.js App Router vitrinini, REST API katmanını, otomatik Demo/Tohum yedeklemeli PostgreSQL/Prisma veritabanını, 11 ilişkisel tabloyu ve HMAC-SHA256 rol bazlı güvenliği kapsayan teknik mimari dokümantasyonu.",
            )}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-white/70">
            <span>
              {t("Lead Architect:", "Yazılım Mimarı:")}{" "}
              <strong className="text-gold">{site.engineer.name}</strong>
            </span>
            <span>•</span>
            <Link href={`/${locale}/cv`} className="inline-flex items-center gap-1 text-gold hover:underline">
              <FileUser className="h-3.5 w-3.5" />
              {t("View Engineer CV", "Mühendis Özgeçmişi")}
            </Link>
          </div>
        </section>

        {/* System Architecture Flow Diagram */}
        <section className="rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8">
          <div className="flex items-center gap-2.5">
            <Layers className="h-5 w-5 text-gold-deep" />
            <h2 className="font-display text-2xl font-semibold text-navy">
              {t("High-Level System Flow", "Üst Düzey Sistem Akışı")}
            </h2>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-4">
            <div className="rounded-2xl border border-line bg-canvas p-4">
              <p className="font-mono text-[11px] font-bold text-gold-deep">1. CLIENT LAYER</p>
              <p className="mt-1 text-sm font-bold text-navy">8-Language Storefront (`/[locale]`)</p>
              <p className="mt-1 text-xs text-slate">
                Static prerendered routes, RTL Arabic + Ethiopic fonts, interactive catalog, GSM gauge, RFQ estimator.
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-canvas p-4">
              <p className="font-mono text-[11px] font-bold text-gold-deep">2. EDGE & API LAYER</p>
              <p className="mt-1 text-sm font-bold text-navy">Next.js Proxy + 10 Route Handlers</p>
              <p className="mt-1 text-xs text-slate">
                `src/proxy.ts` routes locales &amp; guards `/admin/*`; typed JSON APIs validate payloads &amp; enforce auth.
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-canvas p-4">
              <p className="font-mono text-[11px] font-bold text-gold-deep">3. PLUGGABLE DATA LAYER</p>
              <p className="mt-1 text-sm font-bold text-navy">`erp-store.ts` + Prisma ORM</p>
              <p className="mt-1 text-xs text-slate">
                Executes live PostgreSQL queries via `DATABASE_URL`; falls back seamlessly to Demo/Seed store when offline.
              </p>
            </div>
            <div className="rounded-2xl border border-gold/40 bg-navy p-4 text-white">
              <p className="font-mono text-[11px] font-bold text-gold">4. ENTERPRISE ERP/CRM</p>
              <p className="mt-1 text-sm font-bold text-white">Admin Command (`/admin/*`)</p>
              <p className="mt-1 text-xs text-white/75">
                Multi-currency ($/€/₺), EN/TR toggle, Recharts analytics, EU 46–60 orders, Kanban, CRM &amp; Customs vault.
              </p>
            </div>
          </div>
        </section>

        {/* Tech Stack + Security */}
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-3xl border border-line bg-white p-6 shadow-soft lg:col-span-7">
            <div className="flex items-center gap-2">
              <Code2 className="h-5 w-5 text-gold-deep" />
              <h2 className="font-display text-xl font-semibold text-navy">
                {t("Technology Stack", "Teknoloji Yığını")}
              </h2>
            </div>
            <dl className="mt-4 divide-y divide-line text-xs sm:text-sm">
              {TECH_STACK.map((row) => (
                <div key={row.layer} className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
                  <dt className="font-bold text-navy sm:col-span-4">{row.layer}</dt>
                  <dd className="text-slate sm:col-span-8">{row.tech}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-3xl border border-line bg-navy p-6 text-white shadow-soft lg:col-span-5">
            <div className="flex items-center gap-2 text-gold">
              <Lock className="h-5 w-5" />
              <h2 className="font-display text-xl font-semibold text-white">
                {t("Security & Database Architecture", "Güvenlik & Veritabanı Mimarisi")}
              </h2>
            </div>
            <ul className="mt-4 space-y-3 text-xs leading-relaxed text-white/80">
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>
                  <strong className="text-white">Zero-Secret Client Exposure:</strong> `DATABASE_URL` and `ADMIN_AUTH_SECRET` remain strictly server-side; only sanitized host &amp; latency diagnostics reach `/admin/settings`.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>
                  <strong className="text-white">Salted `scrypt` + HMAC-SHA256:</strong> Passwords are hashed with Node `crypto.scryptSync` and verified with `timingSafeEqual`; sessions use signed `HttpOnly` `SameSite=Lax` cookies.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>
                  <strong className="text-white">Zero-Downtime Fallback:</strong> If PostgreSQL is not provisioned or unreachable, `erp-store.ts` serves full interactive state in Demo/Seed Mode and reports live status in the topbar.
                </span>
              </li>
            </ul>
          </section>
        </div>

        {/* REST API Endpoints */}
        <section className="rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8">
          <div className="flex items-center gap-2">
            <Server className="h-5 w-5 text-gold-deep" />
            <h2 className="font-display text-2xl font-semibold text-navy">
              {t("API Route Handlers", "API Uç Noktaları")}
            </h2>
          </div>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[680px] text-start text-xs">
              <thead className="bg-canvas text-[11px] uppercase text-slate">
                <tr>
                  <th className="px-4 py-3 text-start">Method</th>
                  <th className="px-4 py-3 text-start">Endpoint</th>
                  <th className="px-4 py-3 text-start">Responsibility</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {API_ENDPOINTS.map((ep) => (
                  <tr key={ep.path} className="hover:bg-canvas/50">
                    <td className="px-4 py-3 font-mono font-bold text-gold-deep whitespace-nowrap">{ep.method}</td>
                    <td className="px-4 py-3 font-mono font-bold text-navy whitespace-nowrap">{ep.path}</td>
                    <td className="px-4 py-3 text-slate">{ep.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Relational Schema + ERP Modules */}
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-3xl border border-line bg-white p-6 shadow-soft lg:col-span-5">
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-gold-deep" />
              <h2 className="font-display text-xl font-semibold text-navy">
                {t("Prisma PostgreSQL Schema (11 Models)", "Prisma PostgreSQL Şeması (11 Tablo)")}
              </h2>
            </div>
            <ul className="mt-4 space-y-2 text-xs text-slate">
              {DB_MODELS.map((m) => (
                <li key={m} className="rounded-xl border border-line bg-canvas px-3 py-2 font-mono text-[11px] text-navy">
                  {m}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-3xl border border-line bg-white p-6 shadow-soft lg:col-span-7">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-gold-deep" />
              <h2 className="font-display text-xl font-semibold text-navy">
                {t("Enterprise ERP/CRM Modules", "Kurumsal ERP/CRM Modülleri")}
              </h2>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {ERP_MODULES.map((mod) => (
                <div key={mod.route} className="rounded-2xl border border-line bg-canvas p-4">
                  <p className="font-mono text-[11px] font-bold text-gold-deep">{mod.route}</p>
                  <p className="mt-0.5 text-sm font-bold text-navy">{mod.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate">{mod.detail}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
