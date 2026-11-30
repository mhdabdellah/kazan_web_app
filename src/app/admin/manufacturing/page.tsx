"use client";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Factory,
  Gauge,
  Plus,
  ShieldCheck,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import type { HsCode, ProductionBatch, ProductionStage } from "@/lib/erp-types";

const STAGES: Array<{
  key: ProductionStage;
  en: string;
  tr: string;
  accent: string;
}> = [
  { key: "CUTTING", en: "1. Fabric Cutting", tr: "1. Kesimhane", accent: "border-t-cyan-500" },
  { key: "SEWING", en: "2. Sewing / Tailoring", tr: "2. Dikimhane", accent: "border-t-indigo-600" },
  { key: "PRESSING", en: "3. Pressing / Finishing", tr: "3. Ütü & Paket", accent: "border-t-amber-500" },
  { key: "QC", en: "4. Quality Control (QC)", tr: "4. Kalite Kontrol", accent: "border-t-emerald-500" },
  { key: "PACKAGING", en: "5. Export Packaging", tr: "5. İhracat Paketleme", accent: "border-t-[#C8A45D]" },
];

export default function AdminManufacturingPage() {
  const { searchQuery, t } = useAdmin();
  const [batches, setBatches] = useState<ProductionBatch[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // New batch form
  const [hsCode, setHsCode] = useState<HsCode>("6203.12");
  const [country, setCountry] = useState("Kenya");
  const [quantity, setQuantity] = useState(250);
  const [supervisor, setSupervisor] = useState("Mustafa Kaya");
  const [notes, setNotes] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/manufacturing", { cache: "no-store" })
      .then((res) => res.json() as Promise<{ batches?: ProductionBatch[] }>)
      .then((data) => {
        if (active && Array.isArray(data.batches)) setBatches(data.batches);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return batches;
    return batches.filter(
      (b) =>
        b.batchCode.toLowerCase().includes(q) ||
        b.hsCode.toLowerCase().includes(q) ||
        b.destinationCountry.toLowerCase().includes(q) ||
        b.collection.toLowerCase().includes(q),
    );
  }, [batches, searchQuery]);

  const moveStage = async (batch: ProductionBatch, direction: -1 | 1) => {
    const idx = STAGES.findIndex((s) => s.key === batch.stage);
    const nextIdx = idx + direction;
    if (nextIdx < 0 || nextIdx >= STAGES.length) return;
    const nextStage = STAGES[nextIdx].key;

    const res = await fetch("/api/manufacturing", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: batch.id, stage: nextStage }),
    });
    if (res.ok) {
      const data = (await res.json()) as { batch: ProductionBatch };
      setBatches((prev) => prev.map((b) => (b.id === batch.id ? data.batch : b)));
      showToast(`${batch.batchCode} → ${STAGES[nextIdx].en}`);
    }
  };

  const handleCreateBatch = async (e: FormEvent) => {
    e.preventDefault();
    const names: Record<HsCode, string> = {
      "6203.11": "Classic Wool Series",
      "6203.12": "Tropical Business Series",
      "6203.19": "Ceremony & Blend Series",
    };
    const res = await fetch("/api/manufacturing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        hsCode,
        collection: names[hsCode],
        destinationCountry: country,
        quantity,
        supervisor,
        notes,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { batch: ProductionBatch };
      setBatches((prev) => [data.batch, ...prev]);
      setModalOpen(false);
      setNotes("");
      showToast(t(`Started ${data.batch.batchCode} in Cutting`, `${data.batch.batchCode} Kesimhanede başlatıldı`));
    }
  };

  const avgQc =
    batches.length > 0
      ? (batches.reduce((sum, b) => sum + b.qcPassRate, 0) / batches.length).toFixed(2)
      : "99.58";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6B2C]">
            {t("Istanbul Tailoring Floor • ERP Production Control", "İstanbul Dikim Atölyesi • ERP Üretim Takibi")}
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#0F1E33] sm:text-3xl">
            {t("Manufacturing & Tailoring Workflow", "Üretim & Dikim İş Akışı")}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0F1E33] px-4 text-xs font-semibold text-[#C8A45D] shadow-sm hover:bg-[#1A365D]"
        >
          <Plus className="h-4 w-4" />
          {t("Schedule Production Batch", "Yeni Üretim Partisi Başlat")}
        </button>
      </div>

      {toast ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      ) : null}

      {/* Workstation Efficiency Metrics */}
      <div id="qc" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">{t("Daily Tailoring Output", "Günlük Dikim Çıktısı")}</span>
            <Factory className="h-4 w-4 text-[#C8A45D]" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#0F1E33]">310 {t("suits/day", "takım/gün")}</p>
          <p className="mt-1 text-[11px] text-emerald-700 font-medium">+8.4% vs. last month</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">{t("QC Pass Rate", "Kalite Kontrol Onay")}</span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-emerald-700">{avgQc}%</p>
          <p className="mt-1 text-[11px] text-slate-500">{t("Defect Rate: 0.42%", "Hata Oranı: %0.42")}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">{t("Lead Time Estimator", "Üretim Süresi Tahmini")}</span>
            <Clock className="h-4 w-4 text-cyan-600" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#0F1E33]">24 {t("days", "gün")}</p>
          <p className="mt-1 text-[11px] text-emerald-700 font-medium">
            {t("4 days ahead of 28-day target", "28 gün hedefin 4 gün önünde")}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-[#0F1E33] p-5 text-white shadow-xs">
          <div className="flex items-center justify-between text-white/70">
            <span className="text-xs font-semibold">{t("Active Suits on Floor", "Banttaki Toplam Takım")}</span>
            <Gauge className="h-4 w-4 text-[#C8A45D]" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#C8A45D]">
            {batches.reduce((s, b) => s + b.quantity, 0).toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-white/65">
            {batches.length} {t("tracked batches", "aktif parti")}
          </p>
        </div>
      </div>

      {/* 5-Stage Tailoring Kanban Board */}
      <div id="kanban" className="grid gap-4 lg:grid-cols-5">
        {STAGES.map((stage, stageIdx) => {
          const items = filtered.filter((b) => b.stage === stage.key);
          return (
            <div
              key={stage.key}
              className={`flex flex-col rounded-2xl border border-slate-200 border-t-4 bg-slate-50/80 p-3 ${stage.accent}`}
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <h2 className="text-xs font-bold text-[#0F1E33]">{t(stage.en, stage.tr)}</h2>
                <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600 shadow-2xs">
                  {items.length}
                </span>
              </div>

              <div className="space-y-3">
                {items.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-white/60 p-4 text-center text-[11px] text-slate-400">
                    {t("No batches in stage", "Bu aşamada parti yok")}
                  </div>
                ) : (
                  items.map((batch) => (
                    <div
                      key={batch.id}
                      className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs transition-shadow hover:shadow-md"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#0F1E33]">
                          {batch.batchCode}
                        </span>
                        <span className="rounded-md bg-[#0F1E33] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#C8A45D]">
                          {batch.hsCode}
                        </span>
                      </div>

                      <p className="mt-2 text-xs font-semibold text-slate-800">
                        {batch.quantity} {t("suits", "takım")} • {batch.destinationCountry}
                      </p>
                      <p className="text-[11px] text-slate-500">{batch.collection}</p>

                      {batch.notes ? (
                        <p className="mt-2 rounded-lg bg-slate-50 p-2 text-[10px] leading-relaxed text-slate-600">
                          {batch.notes}
                        </p>
                      ) : null}

                      <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-500">
                        <span>QC: {batch.qcPassRate}%</span>
                        <span>{batch.supervisor}</span>
                      </div>

                      {/* Stage Move Controls */}
                      <div className="mt-3 flex items-center justify-between gap-1.5 border-t border-slate-100 pt-2.5">
                        <button
                          type="button"
                          disabled={stageIdx === 0}
                          onClick={() => void moveStage(batch, -1)}
                          className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 px-2 text-[10px] font-semibold text-slate-600 hover:border-[#C8A45D] disabled:opacity-35"
                        >
                          <ArrowLeft className="h-3 w-3" />
                          {t("Back", "Geri")}
                        </button>
                        <button
                          type="button"
                          disabled={stageIdx === STAGES.length - 1}
                          onClick={() => void moveStage(batch, 1)}
                          className="inline-flex h-7 items-center gap-1 rounded-lg bg-[#0F1E33] px-2.5 text-[10px] font-semibold text-[#C8A45D] hover:bg-[#1A365D] disabled:opacity-35"
                        >
                          {t("Advance", "İlerlet")}
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Batch Modal */}
      {modalOpen ? (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 grid place-items-center bg-[#0F1E33]/60 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleCreateBatch}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#0F1E33]">
                {t("Schedule New Production Batch", "Yeni Üretim Partisi Planla")}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-slate-500" />
              </button>
            </div>
            <div className="grid gap-3 text-xs sm:grid-cols-2">
              <label className="block font-semibold text-slate-600">
                HS 2022
                <select
                  value={hsCode}
                  onChange={(e) => setHsCode(e.target.value as HsCode)}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-slate-900"
                >
                  <option value="6203.11">6203.11 — Classic Wool</option>
                  <option value="6203.12">6203.12 — Tropical Business</option>
                  <option value="6203.19">6203.19 — Ceremony & Blend</option>
                </select>
              </label>
              <label className="block font-semibold text-slate-600">
                {t("Destination Country", "Hedef Ülke")}
                <input
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </label>
              <label className="block font-semibold text-slate-600">
                {t("Batch Quantity (Suits)", "Parti Adedi")}
                <input
                  type="number"
                  min={50}
                  step={10}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </label>
              <label className="block font-semibold text-slate-600">
                {t("Line Foreman", "Atölye Şefi")}
                <input
                  required
                  value={supervisor}
                  onChange={(e) => setSupervisor(e.target.value)}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </label>
              <label className="block font-semibold text-slate-600 sm:col-span-2">
                {t("Tailoring / Fabric Notes", "Kesim & Kumaş Notları")}
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="EU 46–60 slim fit, half-lined..."
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-slate-900"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-600"
              >
                {t("Cancel", "İptal")}
              </button>
              <button
                type="submit"
                className="h-9 rounded-xl bg-[#0F1E33] px-5 text-xs font-semibold text-[#C8A45D]"
              >
                {t("Start in Cutting", "Kesimhanede Başlat")}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
