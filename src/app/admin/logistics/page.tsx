"use client";

import {
  Anchor,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FileText,
  Plus,
  Ship,
  X,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import type { ExportDoc, Shipment, TransitStatus } from "@/lib/erp-types";

const TRANSIT_STATUSES: TransitStatus[] = [
  "LOADING",
  "IN_TRANSIT",
  "CUSTOMS_CLEARANCE",
  "DELIVERED",
];

const TRANSIT_BADGE: Record<TransitStatus, string> = {
  LOADING: "bg-amber-50 text-amber-800 border-amber-200",
  IN_TRANSIT: "bg-cyan-50 text-cyan-800 border-cyan-200",
  CUSTOMS_CLEARANCE: "bg-indigo-50 text-indigo-800 border-indigo-200",
  DELIVERED: "bg-emerald-50 text-emerald-800 border-emerald-200",
};

export default function AdminLogisticsPage() {
  const { t } = useAdmin();
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [docs, setDocs] = useState<ExportDoc[]>([]);
  const [docModal, setDocModal] = useState(false);
  const [orderRef, setOrderRef] = useState("KZN-2026-0891");
  const [docType, setDocType] = useState("Certificate of Origin (Menşe Şahadetnamesi)");
  const [hsCode, setHsCode] = useState("6203.12");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/logistics", { cache: "no-store" })
      .then((res) => res.json() as Promise<{ shipments?: Shipment[]; exportDocs?: ExportDoc[] }>)
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.shipments)) setShipments(data.shipments);
        if (Array.isArray(data.exportDocs)) setDocs(data.exportDocs);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const updateTransit = async (id: string, transitStatus: TransitStatus) => {
    const res = await fetch("/api/logistics", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, transitStatus }),
    });
    if (res.ok) {
      const data = (await res.json()) as { shipment: Shipment };
      setShipments((prev) => prev.map((s) => (s.id === id ? data.shipment : s)));
      showToast(`${data.shipment.shipmentCode} → ${transitStatus.replaceAll("_", " ")}`);
    }
  };

  const handleIssueDoc = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/logistics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderRef, docType, hsCode, status: "ISSUED" }),
    });
    if (res.ok) {
      const data = (await res.json()) as { doc: ExportDoc };
      setDocs((prev) => [data.doc, ...prev]);
      setDocModal(false);
      showToast(t(`Issued ${data.doc.docCode} (${data.doc.docType})`, `${data.doc.docCode} oluşturuldu`));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6B2C]">
            {t(
              "Istanbul Ambarlı & Mersin → Mombasa / Dar es Salaam / Libreville / Douala",
              "İstanbul Ambarlı & Mersin → Mombasa / Darüsselam / Libreville / Douala",
            )}
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#0F1E33] sm:text-3xl">
            {t("Export Logistics & Customs Vault", "İhracat Lojistiği & Gümrük Belge Kasası")}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setDocModal(true)}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0F1E33] px-4 text-xs font-semibold text-[#C8A45D] shadow-sm hover:bg-[#1A365D]"
        >
          <Plus className="h-4 w-4" />
          {t("Issue Export Document", "İhracat Belgesi Oluştur")}
        </button>
      </div>

      {toast ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      ) : null}

      {/* Container Shipping Pipeline */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ship className="h-5 w-5 text-[#C8A45D]" />
            <h2 className="font-display text-lg font-semibold text-[#0F1E33]">
              {t("Active Maritime Shipping Pipeline", "Aktif Denizyolu Sevkiyat Hattı")}
            </h2>
          </div>
          <span className="font-mono text-xs text-slate-500">FOB · CIF Containers</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Shipment / Batch</th>
                <th className="px-4 py-3">{t("Port Corridor", "Liman Koridoru")}</th>
                <th className="px-4 py-3">{t("Carrier & Container", "Hat & Konteyner")}</th>
                <th className="px-4 py-3">Incoterm</th>
                <th className="px-4 py-3">ETA</th>
                <th className="px-4 py-3">{t("Transit Status", "Sevkiyat Durumu")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shipments.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5">
                    <p className="font-mono font-bold text-[#0F1E33]">{s.shipmentCode}</p>
                    <p className="text-[11px] text-slate-500">{s.batchCode}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                      <Anchor className="h-3.5 w-3.5 text-[#C8A45D]" />
                      {s.originPort}
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                      {s.destinationPort}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-800">{s.carrier}</p>
                    <p className="font-mono text-[10px] text-slate-500">{s.containerNo}</p>
                  </td>
                  <td className="px-4 py-3.5 font-mono font-semibold text-slate-700">
                    {s.incoterm}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-slate-600">{s.eta}</td>
                  <td className="px-4 py-3.5">
                    <select
                      value={s.transitStatus}
                      onChange={(e) => void updateTransit(s.id, e.target.value as TransitStatus)}
                      className={`h-8 rounded-lg border px-2.5 text-[11px] font-semibold ${TRANSIT_BADGE[s.transitStatus]}`}
                    >
                      {TRANSIT_STATUSES.map((st) => (
                        <option key={st} value={st} className="bg-white text-slate-900">
                          {st.replaceAll("_", " ")}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transport Modes, Incoterms 2020, Tariffs & Payment Risk Governance */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Transport Modes */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs text-xs">
          <h3 className="font-display text-base font-semibold text-[#0F1E33]">
            {t("Transport Modes (HS 6203 Suits)", "Taşıma Modları (GTİP 6203)")}
          </h3>
          <ul className="mt-3 space-y-2.5 text-slate-600">
            <li className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <p className="font-bold text-[#0F1E33]">
                {t("Sea Freight (FCL / LCL)", "Denizyolu (FCL / LCL)")}
              </p>
              <p className="mt-0.5 leading-relaxed">
                {t(
                  "Lowest unit cost for high-volume runs (Tanzania, Kenya, Cameroon, Gabon); uses moisture-barrier cartons against humidity.",
                  "Yüksek hacimde en düşük birim maliyet (Tanzanya, Kenya, Kamerun, Gabon); nem/kırışma korumalı ihracat kolileri.",
                )}
              </p>
            </li>
            <li className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <p className="font-bold text-[#0F1E33]">
                {t("Air Cargo (CIP / CPT)", "Havayolu Kargo (CIP / CPT)")}
              </p>
              <p className="mt-0.5 leading-relaxed">
                {t(
                  "Fast delivery for samples, Aug–Dec Nairobi wedding peaks & Libreville boutique upper-segment orders.",
                  "Numune, Nairobi Ağustos–Aralık düğün zirvesi ve Libreville üst segment butik siparişler için hızlı teslim.",
                )}
              </p>
            </li>
            <li className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <p className="font-bold text-[#0F1E33]">
                {t("Road & Multimodal (DAP)", "Karayolu & Çok Modlu (DAP)")}
              </p>
              <p className="mt-0.5 leading-relaxed">
                {t(
                  "Port/airport to inland hubs (Mombasa→Nairobi DAP, Douala→Yaoundé, EAC/CEMAC cross-border).",
                  "Liman/havalimanından iç merkezlere aktarma (Mombasa→Nairobi DAP, Douala→Yaoundé).",
                )}
              </p>
            </li>
          </ul>
        </div>

        {/* Tariffs, Quotas & FTA Reality */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs text-xs">
          <h3 className="font-display text-base font-semibold text-[#0F1E33]">
            {t("Tariffs, Levies & Trade Blocs", "Gümrük Vergileri & Ticari Anlaşmalar")}
          </h3>
          <div className="mt-3 space-y-2.5 text-slate-600">
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
              <p className="font-bold text-amber-950">
                {t("No Bilateral FTA with Türkiye", "Türkiye ile İkili STA Yoktur")}
              </p>
              <p className="mt-0.5 leading-relaxed text-amber-900">
                {t(
                  "No preferential EUR.1 duty exemption; shipments use Commercial Invoice + Certificate of Origin (Menşe Şahadetnamesi).",
                  "İkili STA muafiyeti (EUR.1) bulunmaz; sevkiyatlar Ticari Fatura + Menşe Şahadetnamesi ile yürütülür.",
                )}
              </p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <p className="font-bold text-[#0F1E33]">
                {t("EAC CET & Kenya Import Levies", "EAC Ortak Dış Tarife & Kenya Ek Yükleri")}
              </p>
              <p className="mt-0.5 leading-relaxed">
                {t(
                  "EAC Common External Tariff: 25%–35% on finished garments (HS 6203). Kenya adds VAT (16%), IDF (2.5%), and RDL (2%). No general quantitative quotas.",
                  "EAC CET mamul giyimde %25–%35 gümrük vergisi; Kenya'da ek KDV (%16), IDF (%2,5) ve RDL (%2). Genel miktar kotası yoktur.",
                )}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
              <p className="font-bold text-emerald-950">AfCFTA · EAC · CEMAC</p>
              <p className="mt-0.5 leading-relaxed text-emerald-900">
                {t(
                  "All target countries are AfCFTA members — clearing into one regional hub eases onward distribution.",
                  "Hedef ülkelerin tamamı AfCFTA üyesidir; bir merkeze giriş sonrası çevre ülkelere dağıtım kolaylaşır.",
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Incoterms 2020 & ICC Payment Governance */}
        <div className="rounded-2xl border border-slate-200 bg-[#0F1E33] p-5 text-white shadow-xs text-xs">
          <h3 className="font-display text-base font-semibold text-[#C8A45D]">
            {t("Incoterms® 2020 & ICC Payment Policy", "Incoterms® 2020 & Ödeme Risk Politikası")}
          </h3>
          <ul className="mt-3 space-y-2.5 text-white/80">
            <li className="rounded-xl border border-white/10 bg-[#14243B] p-3">
              <p className="font-bold text-white">
                C Group (CFR/CIF · CPT/CIP) — {t("Risk Clarification", "Risk Geçişi")}
              </p>
              <p className="mt-0.5 leading-relaxed text-white/70">
                {t(
                  "Seller pays main freight (+ insurance in CIF/CIP), but risk transfers to buyer at loading / first carrier. DDP avoided for new markets.",
                  "Satıcı ana navlunu (+ CIF/CIP'te sigortayı) öder; ancak yol riski yükleme/ilk taşıyıcıda alıcıya geçer. DDP risk nedeniyle önerilmez.",
                )}
              </p>
            </li>
            <li className="rounded-xl border border-white/10 bg-[#14243B] p-3">
              <p className="font-bold text-[#C8A45D]">
                {t("Approved: Advance T/T · L/C (UCP 600) · CAD (URC 522)", "Onaylı: Peşin T/T · L/C (UCP 600) · CAD (URC 522)")}
              </p>
              <p className="mt-0.5 leading-relaxed text-white/70">
                {t(
                  "Open Account (Mal Mukabili) is disabled for new buyers to protect against collection, FX/dollarization, and customs-delay risk.",
                  "Tahsilat, kur/dolarizasyon ve gümrük risklerine karşı yeni alıcılarda Mal Mukabili (Open Account) uygulanmaz.",
                )}
              </p>
            </li>
          </ul>
        </div>
      </div>

      {/* Export Document Vault */}
      <div id="docs" className="scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div id="customs" className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-[#C8A45D]" />
            <h2 className="font-display text-lg font-semibold text-[#0F1E33]">
              {t("Export Document Vault & GTİP 6203 Customs", "İhracat Belge Kasası & GTİP 6203 Gümrük")}
            </h2>
          </div>
          <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
            ITC Trade Map · T.C. Ticaret Bakanlığı Compliant
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {docs.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#0F1E33]">
                    <FileText className="h-3.5 w-3.5 text-[#C8A45D]" />
                    {doc.docCode}
                  </span>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    {doc.status}
                  </span>
                </div>
                <p className="mt-2 text-xs font-semibold text-slate-900">{doc.docType}</p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Order: <span className="font-mono font-semibold text-slate-700">{doc.orderRef}</span>{" "}
                  • HS {doc.hsCode}
                </p>
              </div>
              <p className="mt-3 border-t border-slate-200/70 pt-2 font-mono text-[10px] text-slate-400">
                Issued: {doc.issuedDate}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Issue Export Document Modal */}
      {docModal ? (
        <div
          onClick={() => setDocModal(false)}
          className="fixed inset-0 z-50 grid place-items-center bg-[#0F1E33]/60 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleIssueDoc}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#0F1E33]">
                {t("Issue Export Compliance Document", "İhracat Belgesi Oluştur")}
              </h3>
              <button type="button" onClick={() => setDocModal(false)}>
                <X className="h-4 w-4 text-slate-500" />
              </button>
            </div>
            <label className="block font-semibold text-slate-600">
              {t("Order Reference", "Sipariş Referansı")}
              <input
                required
                value={orderRef}
                onChange={(e) => setOrderRef(e.target.value)}
                className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-slate-900"
              />
            </label>
            <label className="block font-semibold text-slate-600">
              {t("Document Type", "Belge Türü")}
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-slate-900"
              >
                <option value="Packing List (Çeki Listesi)">Packing List (Çeki Listesi)</option>
                <option value="Certificate of Origin (Menşe Şahadetnamesi)">
                  Certificate of Origin (Menşe Şahadetnamesi)
                </option>
                <option value="Bill of Lading (B/L)">Bill of Lading (B/L)</option>
                <option value="Commercial Invoice & Certificate of Origin">
                  Commercial Invoice & Certificate of Origin (Menşe Şahadetnamesi)
                </option>
                <option value="Air Waybill (AWB · Air Cargo CIP/CPT)">
                  Air Waybill (AWB · Air Cargo CIP/CPT)
                </option>
                <option value="Customs Declaration (GTİP 6203)">
                  Customs Declaration (GTİP 6203)
                </option>
              </select>
            </label>
            <label className="block font-semibold text-slate-600">
              HS 2022
              <select
                value={hsCode}
                onChange={(e) => setHsCode(e.target.value)}
                className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-slate-900"
              >
                <option value="6203.11">6203.11</option>
                <option value="6203.12">6203.12</option>
                <option value="6203.19">6203.19</option>
              </select>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDocModal(false)}
                className="h-9 rounded-xl border border-slate-200 px-4 font-semibold text-slate-600"
              >
                {t("Cancel", "İptal")}
              </button>
              <button
                type="submit"
                className="h-9 rounded-xl bg-[#0F1E33] px-5 font-semibold text-[#C8A45D]"
              >
                {t("Issue & Archive", "Oluştur & Arşivle")}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
