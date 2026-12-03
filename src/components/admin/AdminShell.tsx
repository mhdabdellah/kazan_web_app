"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  BarChart3,
  Bell,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Database,
  ExternalLink,
  Factory,
  FileSpreadsheet,
  FileText,
  Globe,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Ship,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { AdminCurrency } from "@/lib/erp-types";
import { useAdmin } from "./AdminProvider";

interface NavItem {
  href: string;
  en: string;
  tr: string;
  icon: typeof LayoutDashboard;
  matchPath: string;
}

interface NavGroup {
  en: string;
  tr: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    en: "OVERVIEW",
    tr: "GENEL BAKIŞ",
    items: [
      {
        href: "/admin/dashboard",
        matchPath: "/admin/dashboard",
        en: "Dashboard Overview",
        tr: "Yönetim Paneli",
        icon: LayoutDashboard,
      },
      {
        href: "/admin/dashboard#analytics",
        matchPath: "/admin/dashboard#analytics",
        en: "Analytics & Export Reports",
        tr: "Analitik & İhracat Raporları",
        icon: BarChart3,
      },
    ],
  },
  {
    en: "SALES & ORDERS",
    tr: "SATIŞ & SİPARİŞLER",
    items: [
      {
        href: "/admin/orders",
        matchPath: "/admin/orders",
        en: "Purchase Orders / B2B Quotes",
        tr: "Siparişler / B2B Teklifler",
        icon: ClipboardList,
      },
      {
        href: "/admin/logistics#docs",
        matchPath: "/admin/logistics#docs",
        en: "Invoices & Export Docs",
        tr: "Faturalar & İhracat Belgeleri",
        icon: FileText,
      },
    ],
  },
  {
    en: "INVENTORY & CATALOG",
    tr: "STOK & KATALOG",
    items: [
      {
        href: "/admin/inventory",
        matchPath: "/admin/inventory",
        en: "Product Catalog (6203.11/.12/.19)",
        tr: "Ürün Kataloğu (6203.11/.12/.19)",
        icon: Package,
      },
      {
        href: "/admin/inventory#materials",
        matchPath: "/admin/inventory#materials",
        en: "Fabric & Trims Inventory",
        tr: "Kumaş & Aksesuar Stoğu",
        icon: Layers,
      },
    ],
  },
  {
    en: "MANUFACTURING (ERP)",
    tr: "ÜRETİM (ERP)",
    items: [
      {
        href: "/admin/manufacturing",
        matchPath: "/admin/manufacturing",
        en: "Production Runs & Kanban",
        tr: "Üretim Partileri & Kanban",
        icon: Factory,
      },
      {
        href: "/admin/manufacturing#qc",
        matchPath: "/admin/manufacturing#qc",
        en: "Quality Control (QC)",
        tr: "Kalite Kontrol (QC)",
        icon: ShieldCheck,
      },
    ],
  },
  {
    en: "CLIENTS & CRM",
    tr: "MÜŞTERİLER & CRM",
    items: [
      {
        href: "/admin/crm",
        matchPath: "/admin/crm",
        en: "B2B Buyers & Lead Pipeline",
        tr: "B2B Alıcılar & Fırsat Hattı",
        icon: Users,
      },
      {
        href: "/admin/crm#notes",
        matchPath: "/admin/crm#notes",
        en: "Interaction Log",
        tr: "Görüşme Kayıtları",
        icon: MessageSquare,
      },
    ],
  },
  {
    en: "LOGISTICS & SHIPPING",
    tr: "LOJİSTİK & SEVKİYAT",
    items: [
      {
        href: "/admin/logistics",
        matchPath: "/admin/logistics",
        en: "Export Shipments (TR → Africa)",
        tr: "İhracat Sevkiyatları",
        icon: Ship,
      },
      {
        href: "/admin/logistics#customs",
        matchPath: "/admin/logistics#customs",
        en: "Customs & Tariffs (HS 6203)",
        tr: "Gümrük & GTİP (6203)",
        icon: FileSpreadsheet,
      },
    ],
  },
  {
    en: "CONFIG",
    tr: "YAPILANDIRMA",
    items: [
      {
        href: "/admin/settings",
        matchPath: "/admin/settings",
        en: "Settings & Permissions",
        tr: "Ayarlar & Yetkiler",
        icon: Settings,
      },
      {
        href: "/admin/settings#database",
        matchPath: "/admin/settings#database",
        en: "Database & Integrations",
        tr: "Veritabanı & Entegrasyonlar",
        icon: Database,
      },
    ],
  },
];

const INITIAL_NOTIFICATIONS = [
  {
    id: "n1",
    en: "New RFQ from Nairobi Suit Hub (Kenya): 250 units HS 6203.12",
    tr: "Yeni B2B Teklif — Nairobi Suit Hub (Kenya): 250 adet GTİP 6203.12",
    time: "12m ago",
    unread: true,
  },
  {
    id: "n2",
    en: "QC Batch #84 Completed — 150 Classic Wool Suits (99.4% pass)",
    tr: "Parti #84 QC Tamamlandı — 150 Klasik Yün Takım (%99.4 onay)",
    time: "1h ago",
    unread: true,
  },
  {
    id: "n3",
    en: "FOB Shipment Cleared Mersin Port → Mombasa (Batch #79)",
    tr: "FOB Sevkiyat Mersin Limanı'ndan Çıktı → Mombasa (Parti #79)",
    time: "3h ago",
    unread: true,
  },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const {
    lang,
    setLang,
    currency,
    setCurrency,
    searchQuery,
    setSearchQuery,
    dbHealth,
    testingDb,
    currentUser,
    logout,
    testDbConnection,
    t,
  } = useAdmin();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  // Render login page without ERP sidebar/topbar chrome
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const unreadCount = notifications.filter((n) => n.unread).length;
  const isConnected = dbHealth?.connected === true;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0F1E33] text-white">
      {/* Brand Header */}
      <div className="border-b border-white/10 px-5 py-5">
        <div className="flex items-center justify-between gap-3">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#C8A45D]/60 bg-[#122338] p-1 shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/kazan-shield-logo.svg"
                alt=""
                aria-hidden
                className="h-full w-full object-contain"
              />
            </span>
            <div className="leading-none">
              <p className="font-display text-sm font-semibold tracking-[0.18em] text-white">
                KAZAN <span className="text-[#C8A45D]">| ERP</span>
              </p>
              <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-white/60">
                Made in Türkiye • Export Hub
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="grid h-8 w-8 place-items-center rounded-lg text-white/70 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Compact DB Status Pill */}
        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#14243B] px-3 py-2 text-[11px]">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                isConnected
                  ? "bg-emerald-400 shadow-[0_0_8px_#10B981]"
                  : "bg-amber-400 shadow-[0_0_8px_#F59E0B]"
              }`}
            />
            <span className="font-medium text-white/85">
              {isConnected
                ? t("PostgreSQL Connected", "PostgreSQL Bağlı")
                : t("Demo / Seed Mode", "Demo / Tohum Modu")}
            </span>
          </div>
          {dbHealth?.latencyMs !== null && dbHealth?.latencyMs !== undefined ? (
            <span className="font-mono text-[10px] text-emerald-300">{dbHealth.latencyMs}ms</span>
          ) : (
            <span className="font-mono text-[10px] text-amber-300">LOCAL</span>
          )}
        </div>
      </div>

      {/* Navigation Groups */}
      <nav aria-label="Admin navigation" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.en}>
            <p className="px-3 text-[10px] font-semibold tracking-[0.18em] text-[#C8A45D]/80">
              {t(group.en, group.tr)}
            </p>
            <ul className="mt-1.5 space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors ${
                        active
                          ? "bg-[#1A365D] text-[#C8A45D] shadow-sm ring-1 ring-[#C8A45D]/30"
                          : "text-white/75 hover:bg-white/[0.06] hover:text-white"
                      }`}
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[#C8A45D]" : "text-white/55"}`} />
                      <span className="truncate">{t(item.en, item.tr)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer Link to Public Storefront */}
      <div className="border-t border-white/10 p-4">
        <Link
          href="/en"
          className="flex items-center justify-between rounded-xl border border-white/10 bg-[#14243B] px-3.5 py-2.5 text-xs font-medium text-white/80 transition-colors hover:border-[#C8A45D]/60 hover:text-[#C8A45D]"
        >
          <span className="flex items-center gap-2">
            <Boxes className="h-3.5 w-3.5 text-[#C8A45D]" />
            {t("Public Export Storefront", "İhracat Vitrin Sitesi")}
          </span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh bg-[#F8FAFC] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-68 shrink-0 border-r border-[#14243B] lg:block lg:sticky lg:top-0 lg:h-dvh">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-50 bg-[#0F1E33]/70 backdrop-blur-xs lg:hidden"
          >
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-72 shadow-2xl"
            >
              {sidebarContent}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Executive Topbar */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4" />
              </button>

              {/* Global Search */}
              <div className="relative hidden max-w-md flex-1 sm:block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t(
                    "Search orders, buyers, SKU, HS 6203.11 / .12 / .19...",
                    "Sipariş, alıcı, SKU, GTİP 6203.11 / .12 / .19 ara...",
                  )}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#C8A45D] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Language EN / TR */}
              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={`rounded-lg px-2 py-1 transition-colors ${
                    lang === "en" ? "bg-[#0F1E33] text-[#C8A45D]" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang("tr")}
                  className={`rounded-lg px-2 py-1 transition-colors ${
                    lang === "tr" ? "bg-[#0F1E33] text-[#C8A45D]" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  TR
                </button>
              </div>

              {/* Currency Switcher */}
              <div className="hidden items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold md:inline-flex">
                {(["USD", "EUR", "TRY"] as AdminCurrency[]).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`rounded-lg px-2 py-1 transition-colors ${
                      currency === cur
                        ? "bg-[#1A365D] text-white"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {cur === "USD" ? "$ USD" : cur === "EUR" ? "€ EUR" : "₺ TRY"}
                  </button>
                ))}
              </div>

              {/* Quick Test DB Button */}
              <button
                type="button"
                onClick={() => void testDbConnection()}
                disabled={testingDb}
                title={dbHealth?.message ?? "Test PostgreSQL Connection"}
                className={`hidden h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors xl:inline-flex ${
                  isConnected
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                    : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                }`}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${testingDb ? "animate-spin" : ""}`} />
                <span>
                  {isConnected
                    ? t("DB Live", "DB Aktif")
                    : t("Test DB", "DB Test")}
                </span>
              </button>

              {/* Notifications Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  className="relative grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-[#C8A45D]"
                  aria-label="Export notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 ? (
                    <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  ) : null}
                </button>

                <AnimatePresence>
                  {notifOpen ? (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className="absolute right-0 top-11 z-40 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
                    >
                      <div className="flex items-center justify-between border-b border-slate-100 bg-[#0F1E33] px-4 py-3 text-white">
                        <span className="flex items-center gap-2 text-xs font-semibold">
                          <Activity className="h-3.5 w-3.5 text-[#C8A45D]" />
                          {t("Export Alerts", "İhracat Bildirimleri")}
                        </span>
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="text-[11px] font-medium text-[#C8A45D] hover:underline"
                        >
                          {t("Mark all read", "Tümünü okundu yap")}
                        </button>
                      </div>
                      <ul className="divide-y divide-slate-100">
                        {notifications.map((n) => (
                          <li
                            key={n.id}
                            className={`px-4 py-3 text-xs ${n.unread ? "bg-amber-50/40" : "bg-white"}`}
                          >
                            <p className="font-medium text-slate-800">{t(n.en, n.tr)}</p>
                            <p className="mt-1 text-[10px] text-slate-400">{n.time}</p>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>

              {/* Executive User Profile + Logout */}
              <div className="hidden items-center gap-2.5 border-l border-slate-200 pl-3 sm:flex">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#0F1E33] text-xs font-bold text-[#C8A45D] ring-1 ring-[#C8A45D]/40">
                  {currentUser?.initials ?? "MB"}
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-semibold text-slate-900">
                    {currentUser?.name ?? "Mohamed Abdellahi Blal"}
                  </p>
                  <p className="flex items-center gap-1 text-[10px] font-medium text-slate-500">
                    <CheckCircle2 className="h-3 w-3 text-[#C8A45D]" />
                    {currentUser?.roleLabel ??
                      t("Director of Export Operations", "İhracat Operasyonları Direktörü")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void logout()}
                  title={t("Sign Out", "Çıkış Yap")}
                  className="ml-1 grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>

        {/* Subtle ERP Footer */}
        <footer className="border-t border-slate-200 bg-white px-6 py-3 text-[11px] text-slate-500">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-[#C8A45D]" />
              KAZAN Menswear B2B Enterprise ERP/CRM • Made in Türkiye • ITC Trade Map HS 2022
            </span>
            <span className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-slate-400">
              <Link href="/en/overview" className="font-sans font-semibold text-slate-600 hover:text-[#0F1E33] hover:underline">
                Platform Overview
              </Link>
              <span>•</span>
              <Link href="/en/technical-docs" className="font-sans font-semibold text-slate-600 hover:text-[#0F1E33] hover:underline">
                Technical Docs
              </Link>
              <span>•</span>
              <Link href="/en/cv" className="font-sans font-semibold text-[#8A6B2C] hover:underline">
                Engineer CV (M. A. Blal)
              </Link>
              <span>•</span>
              <span>{dbHealth?.hostLabel ?? "Initializing DB health..."}</span>
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
