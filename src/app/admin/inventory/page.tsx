"use client";

import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  Layers,
  Package,
  Plus,
  Scissors,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import type { HsCode, InventoryItem, MaterialItem } from "@/lib/erp-types";

export default function AdminInventoryPage() {
  const { formatMoney, searchQuery, t } = useAdmin();
  const [products, setProducts] = useState<InventoryItem[]>([]);
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [hsFilter, setHsFilter] = useState<"ALL" | HsCode>("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [receiveKind, setReceiveKind] = useState<"product" | "material">("product");
  const [selectedId, setSelectedId] = useState("");
  const [deltaUnits, setDeltaUnits] = useState(150);
  const [deltaFabric, setDeltaFabric] = useState(500);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/inventory", { cache: "no-store" })
      .then(
        (res) =>
          res.json() as Promise<{
            products?: InventoryItem[];
            materials?: MaterialItem[];
          }>,
      )
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.products)) setProducts(data.products);
        if (Array.isArray(data.materials)) setMaterials(data.materials);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const lowMaterials = useMemo(
    () => materials.filter((m) => m.stockLevel < m.minThreshold),
    [materials],
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (hsFilter !== "ALL" && p.hsCode !== hsFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.hsCode.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q)
      );
    });
  }, [products, hsFilter, searchQuery]);

  const filteredMaterials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return materials.filter((m) => {
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.supplier.toLowerCase().includes(q)
      );
    });
  }, [materials, searchQuery]);

  const totals = useMemo(() => {
    return products.reduce(
      (acc, p) => {
        acc.inStock += p.inStock;
        acc.allocated += p.allocated;
        acc.available += p.available;
        acc.meters += p.fabricMeters;
        return acc;
      },
      { inStock: 0, allocated: 0, available: 0, meters: 0 },
    );
  }, [products]);

  const quickAdjust = async (
    kind: "product" | "material",
    id: string,
    units: number,
    fabricMeters = 0,
  ) => {
    const res = await fetch("/api/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id, deltaUnits: units, deltaFabricMeters: fabricMeters }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        products?: InventoryItem[];
        materials?: MaterialItem[];
      };
      if (Array.isArray(data.products)) setProducts(data.products);
      if (Array.isArray(data.materials)) setMaterials(data.materials);
      showToast(t("Stock levels updated & persisted.", "Stok seviyeleri güncellendi ve kaydedildi."));
    }
  };

  const handleReceiveSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const targetId =
      selectedId ||
      (receiveKind === "product" ? products[0]?.id : materials[0]?.id) ||
      "";
    if (!targetId) return;
    await quickAdjust(
      receiveKind,
      targetId,
      deltaUnits,
      receiveKind === "product" ? deltaFabric : 0,
    );
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6B2C]">
            {t("Istanbul Warehouse & HS 2022 Stock Control", "İstanbul Depo & GTİP 2022 Stok Kontrolü")}
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#0F1E33] sm:text-3xl">
            {t("Inventory & Fabric Reserve ERP", "Stok & Kumaş Rezervi ERP")}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setReceiveKind("product");
            setSelectedId(products[0]?.id ?? "");
            setModalOpen(true);
          }}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0F1E33] px-4 text-xs font-semibold text-[#C8A45D] shadow-sm hover:bg-[#1A365D]"
        >
          <Plus className="h-4 w-4" />
          {t("Receive Stock / Add Batch", "Stok Girişi / Parti Ekle")}
        </button>
      </div>

      {/* Toast */}
      {toast ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      ) : null}

      {/* Low Fabric Threshold Alert Banner */}
      {lowMaterials.map((mat) => (
        <div
          key={mat.id}
          className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-500 text-white">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-amber-950">
                {t("Low Fabric Alert", "Düşük Kumaş Uyarısı")} — {mat.name} ({mat.stockLevel}{" "}
                {mat.unit} &lt; {mat.minThreshold} {mat.unit})
              </p>
              <p className="mt-0.5 text-[11px] text-amber-800">
                {t("Supplier", "Tedarikçi")}: {mat.supplier} • Code: {mat.code}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void quickAdjust("material", mat.id, 1000)}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-[#0F1E33] px-4 text-xs font-semibold text-[#C8A45D] hover:bg-[#1A365D]"
          >
            <Plus className="h-3.5 w-3.5" />
            {t("Receive +1,000m Roll", "+1.000m Top Ekle")}
          </button>
        </div>
      ))}

      {/* Warehouse Summary KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">{t("Finished Suits In Stock", "Hazır Takım Stoğu")}</span>
            <Package className="h-4 w-4 text-[#C8A45D]" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#0F1E33]">
            {totals.inStock.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">HS 6203.11 / .12 / .19</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">{t("Allocated to Orders", "Siparişlere Ayrılan")}</span>
            <Boxes className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#0F1E33]">
            {totals.allocated.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">{t("Reserved for confirmed L/C & T/T", "Onaylı siparişler")}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">{t("Available for Immediate Export", "Hemen İhracata Hazır")}</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-emerald-700">
            {totals.available.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">{t("Unallocated warehouse stock", "Serbest depo stoğu")}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-[#0F1E33] p-5 text-white shadow-xs">
          <div className="flex items-center justify-between text-white/70">
            <span className="text-xs font-semibold">{t("Raw Fabric Reserve", "Ham Kumaş Rezervi")}</span>
            <Scissors className="h-4 w-4 text-[#C8A45D]" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#C8A45D]">
            {totals.meters.toLocaleString()} m
          </p>
          <p className="mt-1 text-[11px] text-white/65">
            ≈ {Math.floor(totals.meters / 3.2).toLocaleString()} {t("suits capacity", "takım kapasitesi")}
          </p>
        </div>
      </div>

      {/* Finished Goods HS Code Matrix */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-[#0F1E33]">
            {t("Finished Goods Catalog (ITC Trade Map HS 2022)", "Mamul Ürün Kataloğu (ITC Trade Map HS 2022)")}
          </h2>
          <div className="flex flex-wrap gap-2">
            {(["ALL", "6203.11", "6203.12", "6203.19"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setHsFilter(code)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  hsFilter === code
                    ? "border-[#0F1E33] bg-[#0F1E33] text-[#C8A45D]"
                    : "border-slate-200 bg-white text-slate-600 hover:border-[#C8A45D]"
                }`}
              >
                {code === "ALL" ? t("All HS Codes", "Tüm GTİP") : `HS ${code}`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {filteredProducts.map((item) => {
            const availPct = item.inStock > 0 ? Math.round((item.available / item.inStock) * 100) : 0;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-[#0F1E33] px-2.5 py-1 font-mono text-xs font-bold text-[#C8A45D]">
                      HS {item.hsCode}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-slate-500">
                      {item.sku} • {item.gsmRange}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold text-[#0F1E33]">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.fabric} • {item.fit}
                  </p>

                  {/* Stock breakdown */}
                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-center">
                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        {t("In Stock", "Stokta")}
                      </p>
                      <p className="mt-0.5 font-mono text-base font-bold text-[#0F1E33]">
                        {item.inStock.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        {t("Allocated", "Ayrılan")}
                      </p>
                      <p className="mt-0.5 font-mono text-base font-bold text-amber-700">
                        {item.allocated.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        {t("Available", "Müsait")}
                      </p>
                      <p className="mt-0.5 font-mono text-base font-bold text-emerald-700">
                        {item.available.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>{t("Fabric Reserve", "Kumaş Rezervi")}</span>
                      <span className="font-mono font-semibold text-[#0F1E33]">
                        {item.fabricMeters.toLocaleString()} m
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        style={{ width: `${Math.min(100, Math.max(12, availPct))}%` }}
                        className="h-full rounded-full bg-[#C8A45D]"
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.colors.map((c) => (
                      <span
                        key={c}
                        className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-[10px] uppercase text-slate-400">FOB Unit Ref</p>
                    <p className="font-semibold text-[#0F1E33]">{formatMoney(item.unitPriceUsd)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void quickAdjust("product", item.id, 100, 350)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-[11px] font-semibold text-[#0F1E33] hover:border-[#C8A45D] hover:bg-white"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#8A6B2C]" />
                    +100 {t("Suits", "Takım")}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Raw Materials & Trims Inventory Table */}
      <div id="materials" className="scroll-mt-20 space-y-3">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-[#C8A45D]" />
          <h2 className="font-display text-xl font-semibold text-[#0F1E33]">
            {t("Raw Materials, Fabric Rolls & Trims", "Ham Kumaş Topları, Astar ve Aksesuar Stoğu")}
          </h2>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Code</th>
                  <th className="px-4 py-3.5">{t("Material / Trim", "Malzeme / Aksesuar")}</th>
                  <th className="px-4 py-3.5">{t("Category", "Kategori")}</th>
                  <th className="px-4 py-3.5">{t("Supplier (Türkiye)", "Tedarikçi")}</th>
                  <th className="px-4 py-3.5">{t("Stock Level", "Stok Miktarı")}</th>
                  <th className="px-4 py-3.5">{t("Status", "Durum")}</th>
                  <th className="px-4 py-3.5 text-right">{t("Restock", "Ekle")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMaterials.map((mat) => {
                  const low = mat.stockLevel < mat.minThreshold;
                  return (
                    <tr key={mat.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono font-bold text-[#0F1E33]">{mat.code}</td>
                      <td className="px-4 py-3 font-medium text-slate-800">{mat.name}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                          {mat.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{mat.supplier}</td>
                      <td className="px-4 py-3 font-mono font-bold text-slate-900">
                        {mat.stockLevel.toLocaleString()} {mat.unit}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                            low
                              ? "border-rose-200 bg-rose-50 text-rose-700"
                              : "border-emerald-200 bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {low ? t("BELOW THRESHOLD", "KRİTİK SEVİYE") : t("OPTIMAL", "YETERLİ")}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => void quickAdjust("material", mat.id, 500)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-[#0F1E33] hover:border-[#C8A45D]"
                        >
                          <Plus className="h-3 w-3" />
                          +500 {mat.unit}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Receive Stock Modal */}
      {modalOpen ? (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 grid place-items-center bg-[#0F1E33]/60 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleReceiveSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#0F1E33]">
                {t("Receive Warehouse Stock", "Depo Stok Girişi")}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-slate-500" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setReceiveKind("product");
                    setSelectedId(products[0]?.id ?? "");
                  }}
                  className={`h-9 rounded-xl border font-semibold ${
                    receiveKind === "product"
                      ? "border-[#0F1E33] bg-[#0F1E33] text-[#C8A45D]"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  {t("Finished Suits", "Mamul Takım")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReceiveKind("material");
                    setSelectedId(materials[0]?.id ?? "");
                  }}
                  className={`h-9 rounded-xl border font-semibold ${
                    receiveKind === "material"
                      ? "border-[#0F1E33] bg-[#0F1E33] text-[#C8A45D]"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  {t("Raw Material / Trim", "Ham Kumaş / Aksesuar")}
                </button>
              </div>

              <label className="block font-semibold text-slate-600">
                {t("Select Item", "Ürün / Malzeme Seçin")}
                <select
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-slate-900"
                >
                  {receiveKind === "product"
                    ? products.map((p) => (
                        <option key={p.id} value={p.id}>
                          HS {p.hsCode} — {p.name}
                        </option>
                      ))
                    : materials.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.code} — {m.name}
                        </option>
                      ))}
                </select>
              </label>

              <label className="block font-semibold text-slate-600">
                {receiveKind === "product"
                  ? t("Suits Received (+)", "Eklenen Takım Sayısı (+)")
                  : t("Quantity Received (+)", "Eklenen Miktar (+)")}
                <input
                  type="number"
                  min={1}
                  value={deltaUnits}
                  onChange={(e) => setDeltaUnits(Number(e.target.value))}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </label>

              {receiveKind === "product" ? (
                <label className="block font-semibold text-slate-600">
                  {t("Fabric Meters Added (Optional)", "Eklenen Kumaş Metresi (Opsiyonel)")}
                  <input
                    type="number"
                    min={0}
                    value={deltaFabric}
                    onChange={(e) => setDeltaFabric(Number(e.target.value))}
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-slate-900"
                  />
                </label>
              ) : null}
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
                {t("Confirm Stock Receipt", "Girişi Onayla")}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
