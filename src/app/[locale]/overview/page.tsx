"use client";

import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Factory,
  FileCode2,
  Globe2,
  Layers,
  Printer,
  ShieldCheck,
  Ship,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { Logo } from "@/components/ui/Logo";
import { site } from "@/lib/site";

export default function PlatformOverviewPage() {
  const { locale } = useLocale();
  const [lang, setLang] = useState<"en" | "tr">(locale === "tr" ? "tr" : "en");
  const t = (en: string, tr: string) => (lang === "tr" ? tr : en);

  const comparisons = [
    {
      traditional: t("Static digital brochure with photos & phone number", "Sadece fotoğraf ve telefon gösteren statik broşür"),
      kazan: t("Active B2B export showroom + live operations hub", "Aktif B2B ihracat vitrini + canlı operasyon merkezi"),
    },
    {
      traditional: t("Single language (only English or Turkish)", "Tek dil (yalnızca Türkçe veya İngilizce)"),
      kazan: t("8 regional languages (EN, TR, FR, RTL AR, SW, AM, SO, LN)", "8 bölgesel dil (EN, TR, FR, sağdan sola AR, SW, AM, SO, LN)"),
    },
    {
      traditional: t("Manual WhatsApp / PDF back-and-forth for specs & pricing", "Özellik ve fiyat için yavaş WhatsApp / PDF yazışmaları"),
      kazan: t("Interactive HS 6203 catalog, GSM climate guide, EU 46–60 specs & live carton estimator", "İnteraktif GTİP 6203 katalog, iklim/GSM rehberi, EU 46–60 şartname & canlı koli hesaplayıcı"),
    },
    {
      traditional: t("Website inquiries get lost in email inboxes", "Web sitesinden gelen talepler e-postalarda kaybolur"),
      kazan: t("Every RFQ automatically enters our internal CRM, production & logistics workflow", "Her teklif talebi otomatik olarak CRM, üretim ve lojistik akışına düşer"),
    },
  ];

  const workflowSteps = [
    {
      step: "01",
      icon: Globe2,
      title: t("Multilingual Buyer Discovery", "Çok Dilli Alıcı Keşfi"),
      text: t(
        "Wholesale buyers in Kenya, Tanzania, Gabon, Cameroon, and neighbouring AfCFTA markets browse collections in their own business language.",
        "Kenya, Tanzanya, Gabon, Kamerun ve komşu AfCFTA pazarlarındaki toptan alıcılar koleksiyonları kendi iş dillerinde inceler.",
      ),
    },
    {
      step: "02",
      icon: Layers,
      title: t("Climate & Spec Selection", "İklim & Teknik Özellik Seçimi"),
      text: t(
        "Buyers compare 190–260 gsm warm-climate fabrics against heavy winter wool, pick colorways, and inspect exact EU 46–60 sizing and HS 6203 codes.",
        "Alıcılar 190–260 gsm sıcak iklim kumaşlarını kışlık yünle kıyaslar, renk seçer, EU 46–60 beden tablosunu ve GTİP 6203 kodlarını doğrular.",
      ),
    },
    {
      step: "03",
      icon: ClipboardCheck,
      title: t("Instant Quote & Carton Estimate", "Anında Teklif & Koli Hesabı"),
      text: t(
        "The buyer selects quantities (MOQ 50–100+), Incoterms® 2020 (FOB/CIF/CIP/DAP), and payment terms, receiving an instant carton count, timeline, and reference ID.",
        "Alıcı adet (MOQ 50–100+), Incoterms® 2020 (FOB/CIF/CIP/DAP) ve ödeme koşulunu seçerek anında koli sayısı, üretim takvimi ve referans kodu alır.",
      ),
    },
    {
      step: "04",
      icon: Factory,
      title: t("Istanbul Production & Quality Control", "İstanbul Üretim & Kalite Kontrol"),
      text: t(
        "Approved quotes move into our Istanbul tailoring workflow across 5 tracked stages—Cutting, Sewing, Pressing, QC (99.4%+ pass), and Export Packaging.",
        "Onaylanan teklifler İstanbul atölyesinde 5 aşamalı takibe girer: Kesimhane, Dikimhane, Ütü/Paket, Kalite Kontrol (%99.4+) ve İhracat Paketleme.",
      ),
    },
    {
      step: "05",
      icon: Ship,
      title: t("Export Shipping & Customs Readiness", "İhracat Sevkiyatı & Gümrük Hazırlığı"),
      text: t(
        "Containers ship from Istanbul Ambarlı or Mersin (or THY Air Cargo to Nairobi) with complete Commercial Invoices, Packing Lists, and Certificates of Origin.",
        "Konteynerler İstanbul Ambarlı veya Mersin'den (veya THY Kargo ile Nairobi'ye) Ticari Fatura, Çeki Listesi ve Menşe Şahadetnamesi ile sevk edilir.",
      ),
    },
  ];

  const pillars = [
    {
      icon: TrendingUp,
      title: t("Data-Driven Market Focus", "Veriye Dayalı Pazar Odağı"),
      text: t(
        "Ranked using independent trade data: #1 Kenya (68/100 · $2.95M TR exports), #2 Tanzania (63/100 · EAC hub), #3 Gabon (47/100 · CEMAC upper segment), with 10 verified real prospective buyers.",
        "Bağımsız ticaret verileriyle puanlandı: #1 Kenya (68/100 · 2,95 M $ TR ihracatı), #2 Tanzanya (63/100 · EAC), #3 Gabon (47/100 · CEMAC üst segment) ve 10 doğrulanmış gerçek potansiyel alıcı.",
      ),
    },
    {
      icon: ShieldCheck,
      title: t("Trade Compliance & Risk Control", "Dış Ticaret Uyumu & Risk Yönetimi"),
      text: t(
        "Built around real export rules: exact HS 6203.11/.12/.19 classification, EAC CET & Kenya levy awareness, no-FTA reality (Certificate of Origin instead of EUR.1), and ICC-standard L/C & T/T payment protection.",
        "Gerçek ihracat kurallarıyla tasarlandı: doğru GTİP 6203.11/.12/.19 sınıflandırması, EAC CET & Kenya vergi farkındalığı, ikili STA olmaması (EUR.1 yerine Menşe Şahadetnamesi) ve ICC uyumlu L/C & T/T güvencesi.",
      ),
    },
    {
      icon: Building2,
      title: t("Unified Company Operations", "Tek Merkezden Şirket Yönetimi"),
      text: t(
        "Management, Export, Warehouse, and Tailoring leads each work inside one shared system with live USD/EUR/TRY pricing, stock alerts, and order traceability.",
        "Yönetim, İhracat, Depo ve Üretim sorumluları canlı USD/EUR/TRY fiyatlandırma, stok uyarıları ve sipariş takibiyle tek sistemde çalışır.",
      ),
    },
  ];

  return (
    <div className="min-h-dvh bg-[#F7F8FA] text-[#1A1D24]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur-md print:hidden">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-5 sm:px-8">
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
              href={`/${locale}/technical-docs`}
              className="hidden h-9 items-center gap-1.5 rounded-full border border-line bg-canvas px-3.5 text-xs font-semibold text-navy hover:border-gold-deep sm:inline-flex"
            >
              <FileCode2 className="h-3.5 w-3.5 text-gold-deep" />
              <span>{t("Technical Docs", "Teknik Doküman")}</span>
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

      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14 space-y-10 text-start">
        {/* Executive Hero */}
        <section className="rounded-3xl border border-line bg-navy p-7 text-white shadow-lift sm:p-10">
          <p className="eyebrow inline-flex items-center gap-2 text-gold">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t("Executive Platform Overview", "Yönetici Platform Özeti")}</span>
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-white sm:text-4xl">
            {t(
              "Why KAZAN Menswear's Platform Is Not an Ordinary Company Website",
              "KAZAN Menswear Platformu Neden Sıradan Bir Şirket Web Sitesi Değildir?",
            )}
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-white/80 sm:text-base">
            {t(
              "Unlike standard company websites that only act as static brochures, the KAZAN Menswear platform is a complete digital export and operations hub built for Turkish menswear trade with East and Central Africa. It serves wholesale buyers in 8 regional languages, lets them explore climate-matched suits, sizing, shipping routes, and instant order estimates, and sends every inquiry straight into our internal management system to track orders, stock, production, clients, and export documents in one place.",
              "Yalnızca statik bir broşür gibi çalışan sıradan şirket web sitelerinin aksine, KAZAN Menswear platformu Türkiye'den Doğu ve Orta Afrika'ya erkek takım elbise ihracatı için geliştirilmiş eksiksiz bir dijital ihracat ve operasyon merkezidir. Toptan alıcılara 8 bölgesel dilde hizmet verir; iklime uygun kumaşları, bedenleri, sevkiyat rotalarını ve anlık sipariş tahminlerini incelemelerini sağlar; gelen her talebi doğrudan sipariş, stok, üretim, müşteri ve ihracat belgelerini tek yerde yöneten iç sistemimize aktarır.",
            )}
          </p>
          <p className="mt-4 text-xs text-gold/90">
            {site.legalName} · {t("11th Young Trade Ambassadors Program", "11. Genç Ticaret Elçileri Programı")}
          </p>
        </section>

        {/* Ordinary Website vs KAZAN Platform */}
        <section className="rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-navy">
            {t("Ordinary Brochure Site vs. KAZAN Export Platform", "Klasik Tanıtım Sitesi vs. KAZAN İhracat Platformu")}
          </h2>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[600px] text-start text-sm">
              <thead className="bg-canvas text-xs uppercase text-slate">
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-start">
                    {t("Typical Company Website", "Sıradan Şirket Web Sitesi")}
                  </th>
                  <th className="bg-navy px-5 py-3.5 font-semibold text-start text-gold">
                    {t("KAZAN Menswear Export Platform", "KAZAN Menswear İhracat Platformu")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {comparisons.map((row, i) => (
                  <tr key={i}>
                    <td className="px-5 py-4 text-slate">{row.traditional}</td>
                    <td className="bg-navy/[0.03] px-5 py-4 font-semibold text-navy">
                      <span className="inline-flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{row.kazan}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* End-to-End Business Workflow */}
        <section className="rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-navy">
            {t("How the Platform Works — End-to-End Export Journey", "Platform Nasıl Çalışır? — Uçtan Uca İhracat Yolculuğu")}
          </h2>
          <p className="mt-2 text-sm text-slate">
            {t(
              "From the moment an African buyer opens the website to container delivery at Mombasa, Dar es Salaam, Libreville, or Douala.",
              "Afrikalı bir alıcının siteyi açtığı andan konteynerin Mombasa, Darüsselam, Libreville veya Douala limanına teslimine kadar.",
            )}
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-5">
            {workflowSteps.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="flex flex-col rounded-2xl border border-line bg-canvas p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-gold-deep">{item.step}</span>
                    <div className="grid h-8 w-8 place-items-center rounded-xl bg-navy text-gold">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-navy">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate">{item.text}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Strategic Pillars */}
        <section className="grid gap-5 md:grid-cols-3">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="rounded-3xl border border-line bg-white p-6 shadow-soft">
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-navy text-gold">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-navy">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate">{p.text}</p>
              </div>
            );
          })}
        </section>

        {/* Bottom CTA Navigation */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-gold/40 bg-white p-6 shadow-soft print:hidden">
          <div>
            <p className="text-sm font-bold text-navy">
              {t("Want to inspect the engineering & database architecture?", "Mühendislik ve veritabanı mimarisini incelemek ister misiniz?")}
            </p>
            <p className="text-xs text-slate">
              {t("View the full technical documentation or launch the live ERP admin panel.", "Teknik dokümantasyonu inceleyin veya canlı ERP yönetim paneline geçin.")}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href={`/${locale}/technical-docs`}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-navy px-5 text-xs font-semibold text-gold hover:bg-navy-soft"
            >
              <span>{t("Open Technical Documentation", "Teknik Dokümantasyonu Aç")}</span>
              <ArrowRight className="rtl-flip h-3.5 w-3.5" />
            </Link>
            <Link
              href="/admin/login"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-canvas px-5 text-xs font-semibold text-navy hover:border-gold-deep"
            >
              <span>{t("Launch Admin ERP", "ERP Paneline Git")}</span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
