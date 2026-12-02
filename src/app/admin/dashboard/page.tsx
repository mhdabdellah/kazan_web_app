"use client";

import {
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  DollarSign,
  Factory,
  FileText,
  Ship,
  TrendingUp,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAdmin } from "@/components/admin/AdminProvider";
import {
  MONTHLY_VOLUME_VS_DELIVERIES,
  PROFORMA_TIERS,
  REVENUE_BY_COUNTRY,
  ROADMAP_PHASES,
  SALES_BY_HS_CODE,
  TARGET_MARKET_PROFILES,
} from "@/lib/erp-seed-data";
import type { Order, ProductionBatch } from "@/lib/erp-types";

const SPARK_REVENUE = [
  { v: 180 }, { v: 210 }, { v: 195 }, { v: 240 }, { v: 275 }, { v: 320 },
];
const SPARK_BATCHES = [
  { v: 12 }, { v: 14 }, { v: 13 }, { v: 16 }, { v: 17 }, { v: 18 },
];
const SPARK_CLIENTS = [
  { v: 46 }, { v: 51 }, { v: 54 }, { v: 58 }, { v: 61 }, { v: 64 },
];
const SPARK_RFQS = [
  { v: 7 }, { v: 9 }, { v: 8 }, { v: 11 }, { v: 10 }, { v: 12 },
];

export default function AdminDashboardPage() {
  const { formatMoney, t, dbHealth } = useAdmin();
  const [orders, setOrders] = useState<Order[]>([]);
  const [batches, setBatches] = useState<ProductionBatch[]>([]);

  useEffect(() => {
    void Promise.all([
      fetch("/api/orders").then((r) => r.json()),
      fetch("/api/manufacturing").then((r) => r.json()),
    ])
      .then(([ordRes, batRes]) => {
        if (Array.isArray(ordRes.orders)) setOrders(ordRes.orders);
        if (Array.isArray(batRes.batches)) setBatches(batRes.batches);
      })
      .catch(() => {});
  }, []);

  const totalRevenueUsd = 1420500;
  const pendingRfqsCount = Math.max(
    12,
    orders.filter((o) => o.status === "PENDING_RFQ" || o.status === "IN_NEGOTIATION").length + 10,
  );
  const activeBatchesCount = Math.max(18, batches.length + 13);

  const kpiCards = [
    {
      label: t("Total Export Revenue", "Toplam İhracat Geliri"),
      value: formatMoney(totalRevenueUsd),
      sub: t("+14.2% MoM • Central & East Africa", "+%14.2 Aylık • Orta & Doğu Afrika"),
      trend: "+14.2%",
      icon: DollarSign,
      spark: SPARK_REVENUE,
      stroke: "#C8A45D",
    },
    {
      label: t("Active Production Batches", "Aktif Üretim Partileri"),
      value: `${activeBatchesCount} ${t("runs", "parti")}`,
      sub: t("8,200 suits in Istanbul tailoring", "8.200 takım İstanbul dikiminde"),
      trend: "99.4% QC",
      icon: Factory,
      spark: SPARK_BATCHES,
      stroke: "#10B981",
    },
    {
      label: t("Active B2B Customers", "Aktif B2B Alıcılar"),
      value: "64",
      sub: t("4 core hubs (TZ, KE, GA, CM) + AfCFTA", "4 ana pazar (TZ, KE, GA, CM) + AfCFTA"),
      trend: "+6 new",
      icon: Users,
      spark: SPARK_CLIENTS,
      stroke: "#06B6D4",
    },
    {
      label: t("Pending RFQs / B2B Quotes", "Bekleyen B2B Teklifler"),
      value: `${pendingRfqsCount} ${t("Leads", "Talep")}`,
      sub: `${formatMoney(340000)} ${t("estimated pipeline value", "tahmini değer")}`,
      trend: "Hot",
      icon: ClipboardList,
      spark: SPARK_RFQS,
      stroke: "#F59E0B",
    },
  ];

  const activityFeed = [
    {
      icon: ClipboardList,
      color: "bg-amber-50 text-amber-700 border-amber-200",
      title: t(
        "RFQ Submitted — Nairobi Suit Hub (Kenya): 250 units HS 6203.12",
        "B2B Teklif Alındı — Nairobi Suit Hub (Kenya): 250 adet GTİP 6203.12",
      ),
      meta: "CIF Mombasa • Tropical Business Series • 12m ago",
      href: "/admin/orders",
    },
    {
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-700 border-emerald-200",
      title: t(
        "Batch #84 Completed QC — 150 Tropical Suits for Douala / Yaoundé (Cameroon)",
        "Parti #84 QC Tamamlandı — Kamerun (Douala/Yaoundé) 150 Tropikal Takım",
      ),
      meta: "99.4% Pass Rate • Easy-Care 190–210 gsm • 1h ago",
      href: "/admin/manufacturing",
    },
    {
      icon: Ship,
      color: "bg-cyan-50 text-cyan-700 border-cyan-200",
      title: t(
        "CIF Shipment Loaded — Port of Mersin to Dar es Salaam (Tanzania · EAC)",
        "CIF Sevkiyat Yüklendi — Mersin Limanı → Darüsselam (Tanzanya · EAC)",
      ),
      meta: "Maersk Line • Batch #83 • 300 Suits HS 6203.12 • 3h ago",
      href: "/admin/logistics",
    },
    {
      icon: FileText,
      color: "bg-indigo-50 text-indigo-700 border-indigo-200",
      title: t(
        "Commercial Invoice & COO Pending — Libreville Maison Royale (Gabon · Air CIP)",
        "Ticari Fatura & Menşe Şahadetnamesi Onayda — Libreville Maison Royale (Gabon)",
      ),
      meta: "Order KZN-2026-0894 • 350 Slim Fit Wool Suits (HS 6203.11) • 5h ago",
      href: "/admin/logistics#docs",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Executive Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6B2C]">
            {t("KAZAN Menswear • Istanbul Export Command", "KAZAN Menswear • İstanbul İhracat Komuta Merkezi")}
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#0F1E33] sm:text-3xl">
            {t("Executive Export Dashboard", "Yönetici İhracat Paneli")}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/orders"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0F1E33] px-4 text-xs font-semibold text-[#C8A45D] shadow-sm transition-colors hover:bg-[#1A365D]"
          >
            <ClipboardList className="h-4 w-4" />
            {t("Manage B2B Orders", "B2B Siparişleri Yönet")}
          </Link>
          <Link
            href="/admin/manufacturing"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:border-[#C8A45D] hover:text-[#0F1E33]"
          >
            <Factory className="h-4 w-4 text-[#C8A45D]" />
            {t("Tailoring Kanban", "Üretim Kanban")}
          </Link>
        </div>
      </div>

      {/* KPI Stat Cards with Sparklines */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#0F1E33] text-[#C8A45D]">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <TrendingUp className="h-3 w-3" />
                  {card.trend}
                </span>
              </div>

              <p className="mt-4 text-xs font-medium text-slate-500">{card.label}</p>
              <div className="mt-1 flex items-end justify-between gap-2">
                <p className="font-display text-2xl font-bold text-[#0F1E33]">{card.value}</p>
                <div className="h-10 w-24">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={card.spark}>
                      <Line
                        type="monotone"
                        dataKey="v"
                        stroke={card.stroke}
                        strokeWidth={2.2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <p className="mt-2 text-[11px] text-slate-500">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Interactive Recharts Analytics */}
      <div id="analytics" className="grid gap-6 lg:grid-cols-12">
        {/* Chart 1: Export Revenue by Target Country */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#0F1E33]">
                {t("Export Revenue by Target Country", "Hedef Ülkelere Göre İhracat Geliri")}
              </h2>
              <p className="text-xs text-slate-500">
                {t(
                  "Central & East African wholesale volume (YTD)",
                  "Orta ve Doğu Afrika toptan ihracat hacmi (Yıllık)",
                )}
              </p>
            </div>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-600">
              6 {t("Markets", "Pazar")}
            </span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={REVENUE_BY_COUNTRY} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="country" tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatMoney(Number(v), true)}
                />
                <Tooltip
                  formatter={(value) => [formatMoney(Number(value)), t("Revenue", "Gelir")]}
                  contentStyle={{
                    backgroundColor: "#0F1E33",
                    border: "1px solid #C8A45D",
                    borderRadius: "12px",
                    color: "#FFFFFF",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="revenue" fill="#1A365D" radius={[8, 8, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Production & Sales by HS Code */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#0F1E33]">
                {t("Production & Sales by HS Code", "GTİP Koduna Göre Üretim & Satış")}
              </h2>
              <p className="text-xs text-slate-500">
                {t("HS 6203.11 Wool vs .12 Tropical vs .19 Ceremony", "6203.11 Yün • 6203.12 Tropikal • 6203.19 Tören")}
              </p>
            </div>
            <span className="rounded-lg bg-amber-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#8A6B2C]">
              HS 2022
            </span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SALES_BY_HS_CODE} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="hs" tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0F1E33",
                    border: "1px solid #C8A45D",
                    borderRadius: "12px",
                    color: "#FFFFFF",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey="production"
                  name={t("Produced (Suits)", "Üretilen")}
                  fill="#0F1E33"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="sales"
                  name={t("Sold (Suits)", "Satılan")}
                  fill="#C8A45D"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Monthly Volume vs Deliveries + Live Activity Feed */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4">
            <h2 className="font-display text-lg font-semibold text-[#0F1E33]">
              {t(
                "Monthly Order Volume vs. Shipment Deliveries",
                "Aylık Sipariş Hacmi ve Sevkiyat Teslimatları",
              )}
            </h2>
            <p className="text-xs text-slate-500">
              {t(
                "Suits ordered vs. containers cleared from Istanbul & Mersin ports",
                "Sipariş edilen takımlar ve İstanbul / Mersin limanlarından çıkan sevkiyatlar",
              )}
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_VOLUME_VS_DELIVERIES} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="ordFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1A365D" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#1A365D" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="delFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C8A45D" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#C8A45D" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0F1E33",
                    border: "1px solid #C8A45D",
                    borderRadius: "12px",
                    color: "#FFFFFF",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Area
                  type="monotone"
                  dataKey="orders"
                  name={t("Orders (Suits)", "Siparişler")}
                  stroke="#1A365D"
                  strokeWidth={2.2}
                  fill="url(#ordFill)"
                />
                <Area
                  type="monotone"
                  dataKey="deliveries"
                  name={t("Shipments Delivered", "Teslim Edilen")}
                  stroke="#C8A45D"
                  strokeWidth={2.2}
                  fill="url(#delFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Operations Activity Feed */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#0F1E33]">
              {t("Live Export Activity Feed", "Canlı İhracat Akışı")}
            </h2>
            <span className="text-[11px] font-medium text-slate-400">
              {dbHealth?.connected ? "PostgreSQL" : "Seed Mode"}
            </span>
          </div>
          <div className="space-y-3">
            {activityFeed.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Link
                  key={idx}
                  href={item.href}
                  className="group flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition-all hover:border-[#C8A45D]/50 hover:bg-white"
                >
                  <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg border ${item.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-800 group-hover:text-[#0F1E33]">
                      {item.title}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">{item.meta}</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#C8A45D]" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Data-Backed Target Countries Matrix (v2 Independent Scoring: Kenya 68 · Tanzania 63 · Gabon 47) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#0F1E33]">
              {t(
                "Target Market Scoring Matrix (v2 Report — Kenya #1 · Tanzania #2 · Gabon #3)",
                "Hedef Pazar Puanlama Matrisi (v2 Rapor — Kenya #1 · Tanzanya #2 · Gabon #3)",
              )}
            </h2>
            <p className="text-xs text-slate-500">
              {t(
                "Independent OEC / UN Comtrade / Trading Economics data • 10 verified prospective buyers (6 Kenya, 4 Tanzania) • EAC, CEMAC & AfCFTA",
                "Bağımsız OEC / BM Comtrade / Trading Economics verileri • 10 doğrulanmış potansiyel alıcı (6 Kenya, 4 Tanzanya) • EAC, CEMAC & AfCFTA",
              )}
            </p>
          </div>
          <span className="rounded-lg bg-[#0F1E33] px-3 py-1 font-mono text-[11px] font-semibold text-[#C8A45D]">
            Kenya 68 · TZ 63 · GA 47
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-3.5 py-3">{t("Rank & Country", "Sıra & Ülke")}</th>
                <th className="px-3.5 py-3">{t("Trade Volume & Footprint", "Ticaret Hacmi & Türkiye Konumu")}</th>
                <th className="px-3.5 py-3">{t("Gateway & Product Spec", "Giriş Kapısı & Ürün Uyumu")}</th>
                <th className="px-3.5 py-3">{t("Target Segment", "Hedef Segment")}</th>
                <th className="px-3.5 py-3">{t("Tariff / Conformity", "Tarife / Uygunluk")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {TARGET_MARKET_PROFILES.map((m) => (
                <tr key={m.country} className="hover:bg-slate-50/70">
                  <td className="px-3.5 py-3">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-[#0F1E33] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#C8A45D]">
                        {m.rank}
                      </span>
                      <span className="font-bold text-[#0F1E33]">{m.country}</span>
                    </div>
                    <p className="mt-1 font-mono text-[10px] text-slate-500">{m.bloc}</p>
                  </td>
                  <td className="px-3.5 py-3">
                    <p className="font-mono font-bold text-[#0F1E33]">{m.hs6203Imports}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{m.turkiyePosition}</p>
                  </td>
                  <td className="px-3.5 py-3 text-slate-700">{m.climateAndFabric}</td>
                  <td className="px-3.5 py-3 font-medium text-[#0F1E33]">{m.fitAndSegment}</td>
                  <td className="px-3.5 py-3">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700">
                      {m.languages}
                    </span>
                    <p className="mt-1 text-[11px] text-slate-500">{m.peaks}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Volume-Tiered Proforma Pricing & 5-Phase Strategic Roadmap */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#0F1E33]">
                {t("Official FOB İstanbul Proforma Tiers (Zimax / Kenya)", "Resmî FOB İstanbul Proforma Kademeleri")}
              </h2>
              <p className="text-xs text-slate-500">
                {t("30% Advance T/T · 70% T/T vs B/L Copy or Confirmed L/C at Sight", "%30 Peşin T/T · %70 B/L Kopyasına Karşı veya Onaylı Akreditif")}
              </p>
            </div>
            <span className="rounded-lg bg-amber-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#8A6B2C]">
              FOB İstanbul
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[10px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2.5">Proforma / Tier</th>
                  <th className="px-3 py-2.5">6203.12</th>
                  <th className="px-3 py-2.5">6203.19</th>
                  <th className="px-3 py-2.5">6203.11 OEM</th>
                  <th className="px-3 py-2.5">Avg / Total FOB</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PROFORMA_TIERS.map((p) => (
                  <tr key={p.invoiceNo} className="hover:bg-slate-50/70">
                    <td className="px-3 py-3">
                      <p className="font-mono font-bold text-[#0F1E33]">{p.invoiceNo}</p>
                      <p className="text-[11px] text-slate-500">{p.tier} • {p.leadDays}</p>
                    </td>
                    <td className="px-3 py-3 font-mono font-semibold text-slate-700">${p.tropicalUsd}</td>
                    <td className="px-3 py-3 font-mono font-semibold text-slate-700">${p.ceremonyUsd}</td>
                    <td className="px-3 py-3 font-mono font-semibold text-slate-700">${p.classicWoolUsd}</td>
                    <td className="px-3 py-3">
                      <p className="font-mono font-bold text-[#0F1E33]">{formatMoney(p.totalUsd)}</p>
                      <p className="text-[10px] text-[#8A6B2C]">avg ${p.avgUsd.toFixed(2)} • {p.cartons} ctns</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-[#0F1E33] p-5 text-white shadow-xs lg:col-span-5">
          <h2 className="font-display text-lg font-semibold text-[#C8A45D]">
            {t("5-Phase Roadmap: Kenya to Regional Leader", "5 Fazlı Yol Haritası: Kenya'dan Bölge Liderliğine")}
          </h2>
          <p className="mt-0.5 text-xs text-white/65">
            {t("Target: #1 imported mid-to-upper men's suit brand (0–60 months)", "Hedef: Orta-üst segmentte 1 numaralı ithal takım elbise markası")}
          </p>
          <div className="mt-4 space-y-2.5">
            {ROADMAP_PHASES.map((r) => (
              <div key={r.phase} className="rounded-xl border border-white/10 bg-[#14243B] px-3.5 py-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#C8A45D]">{r.phase} · {r.focus}</span>
                  <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white/80">{r.period}</span>
                </div>
                <p className="mt-1 text-[11px] text-white/70">{r.kpi}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
