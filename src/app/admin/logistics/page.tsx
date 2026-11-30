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
                <option value="EUR.1 / Commercial Invoice">EUR.1 / Commercial Invoice</option>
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
