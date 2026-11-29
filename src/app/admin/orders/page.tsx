"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  CreditCard,
  Edit3,
  Eye,
  Factory,
  FileSpreadsheet,
  FileText,
  Plus,
  Ship,
  Tag,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import type { HsCode, Order, OrderStatus } from "@/lib/erp-types";

const STATUS_FILTERS: Array<{ key: "ALL" | OrderStatus; en: string; tr: string }> = [
  { key: "ALL", en: "All", tr: "Tümü" },
  { key: "PENDING_RFQ", en: "Pending RFQ", tr: "Bekleyen Teklif" },
  { key: "IN_NEGOTIATION", en: "In Negotiation", tr: "Müzakerede" },
  { key: "APPROVED", en: "Approved", tr: "Onaylandı" },
  { key: "IN_PRODUCTION", en: "In Production", tr: "Üretimde" },
  { key: "SHIPPED", en: "Shipped", tr: "Sevk Edildi" },
  { key: "COMPLETED", en: "Completed", tr: "Tamamlandı" },
];

const STATUS_BADGE: Record<OrderStatus, string> = {
  PENDING_RFQ: "bg-amber-50 text-amber-800 border-amber-200",
  IN_NEGOTIATION: "bg-cyan-50 text-cyan-800 border-cyan-200",
  APPROVED: "bg-indigo-50 text-indigo-800 border-indigo-200",
  IN_PRODUCTION: "bg-[#0F1E33] text-[#C8A45D] border-[#C8A45D]/40",
  SHIPPED: "bg-blue-50 text-blue-800 border-blue-200",
  COMPLETED: "bg-emerald-50 text-emerald-800 border-emerald-200",
};

export default function AdminOrdersPage() {
  const { formatMoney, searchQuery, t } = useAdmin();
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [creating, setCreating] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // New Order form state
  const [newClient, setNewClient] = useState("");
  const [newCountry, setNewCountry] = useState("Kenya");
  const [newHs, setNewHs] = useState<HsCode>("6203.12");
  const [newQty, setNewQty] = useState(200);
  const [newIncoterm, setNewIncoterm] = useState<"FOB" | "CIF">("CIF");
  const [newModel, setNewModel] = useState<"KAZAN_BRANDED" | "PRIVATE_LABEL_OEM">("KAZAN_BRANDED");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const data = (await res.json()) as { orders?: Order[] };
      if (Array.isArray(data.orders)) setOrders(data.orders);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.clientName.toLowerCase().includes(q) ||
        o.country.toLowerCase().includes(q) ||
        o.hsCode.toLowerCase().includes(q) ||
        o.collection.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, searchQuery]);

  const runOrderAction = async (
    order: Order,
    action: "APPROVE_PRODUCTION" | "GENERATE_PROFORMA" | "GENERATE_PACKING_LIST",
  ) => {
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: order.id, action }),
    });
    if (res.ok) {
      const data = (await res.json()) as { order: Order };
      setOrders((prev) => prev.map((o) => (o.id === order.id ? data.order : o)));
      if (selectedOrder?.id === order.id) setSelectedOrder(data.order);
      if (action === "APPROVE_PRODUCTION") {
        showToast(
          t(
            `Production run approved for ${order.orderNumber} — added to Cutting (Kesimhane).`,
            `${order.orderNumber} üretim onayı verildi — Kesimhane kuyruğuna eklendi.`,
          ),
        );
      } else if (action === "GENERATE_PROFORMA") {
        showToast(
          t(
            `Proforma Invoice generated for ${order.orderNumber} & archived in Export Docs.`,
            `${order.orderNumber} için Proforma Fatura oluşturuldu ve Belge Kasasına eklendi.`,
          ),
        );
      } else {
        showToast(
          t(
            `Packing List (Çeki Listesi) exported for ${order.orderNumber}.`,
            `${order.orderNumber} için Çeki Listesi oluşturuldu.`,
          ),
        );
      }
    }
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingOrder.id,
        status: editingOrder.status,
        quantity: editingOrder.quantity,
        totalUsd: editingOrder.totalUsd,
        incoterm: editingOrder.incoterm,
        paymentTerms: editingOrder.paymentTerms,
        oemSpecs: editingOrder.oemSpecs,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { order: Order };
      setOrders((prev) => prev.map((o) => (o.id === data.order.id ? data.order : o)));
      if (selectedOrder?.id === data.order.id) setSelectedOrder(data.order);
      setEditingOrder(null);
      showToast(t(`Updated quote ${data.order.orderNumber}`, `${data.order.orderNumber} güncellendi`));
    }
  };

  const handleCreateOrder = async (e: FormEvent) => {
    e.preventDefault();
    const collectionMap: Record<HsCode, { name: string; price: number }> = {
      "6203.11": { name: "Classic Wool Series", price: 168 },
      "6203.12": { name: "Tropical Business Series", price: 124 },
      "6203.19": { name: "Ceremony & Blend Series", price: 152 },
    };
    const meta = collectionMap[newHs];
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientName: newClient,
        country: newCountry,
        collection: meta.name,
        hsCode: newHs,
        quantity: newQty,
        totalUsd: newQty * meta.price,
        incoterm: newIncoterm,
        salesModel: newModel,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { order: Order };
      setOrders((prev) => [data.order, ...prev]);
      setCreating(false);
      setNewClient("");
      showToast(t(`Created B2B order ${data.order.orderNumber}`, `${data.order.orderNumber} oluşturuldu`));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6B2C]">
            {t("Sales & Export Fulfillment", "Satış & İhracat Operasyonları")}
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#0F1E33] sm:text-3xl">
            {t("B2B Purchase Orders & Quotes", "B2B Siparişler ve Teklif Yönetimi")}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0F1E33] px-4 text-xs font-semibold text-[#C8A45D] shadow-sm hover:bg-[#1A365D]"
        >
          <Plus className="h-4 w-4" />
          {t("New B2B Order / Quote", "Yeni B2B Sipariş / Teklif")}
        </button>
      </div>

      {/* Toast */}
      {toast ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      ) : null}

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((f) => {
          const active = statusFilter === f.key;
          const count =
            f.key === "ALL" ? orders.length : orders.filter((o) => o.status === f.key).length;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setStatusFilter(f.key)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                active
                  ? "border-[#0F1E33] bg-[#0F1E33] text-[#C8A45D]"
                  : "border-slate-200 bg-white text-slate-600 hover:border-[#C8A45D] hover:text-[#0F1E33]"
              }`}
            >
              <span>{t(f.en, f.tr)}</span>
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                  active ? "bg-white/10 text-white" : "bg-slate-100 text-slate-500"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">{t("Order ID", "Sipariş No")}</th>
                <th className="px-4 py-3.5">{t("Client & Country", "Alıcı & Ülke")}</th>
                <th className="px-4 py-3.5">{t("Collection / HS", "Koleksiyon / GTİP")}</th>
                <th className="px-4 py-3.5">{t("Qty", "Adet")}</th>
                <th className="px-4 py-3.5">{t("Order Value", "Tutar")}</th>
                <th className="px-4 py-3.5">Incoterm</th>
                <th className="px-4 py-3.5">{t("Status", "Durum")}</th>
                <th className="px-4 py-3.5">{t("Date", "Tarih")}</th>
                <th className="px-4 py-3.5 text-right">{t("Actions", "İşlemler")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5 font-mono font-bold text-[#0F1E33]">
                    {order.orderNumber}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900">{order.clientName}</p>
                    <p className="text-[11px] text-slate-500">{order.country}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-800">{order.collection}</p>
                    <span className="font-mono text-[10px] font-semibold text-[#8A6B2C]">
                      HS {order.hsCode}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-slate-800">
                    {order.quantity.toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-[#0F1E33]">
                    {formatMoney(order.totalUsd)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                      {order.incoterm}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${STATUS_BADGE[order.status]}`}
                    >
                      {order.status.replaceAll("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[11px] text-slate-500">
                    {order.orderDate}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-[#0F1E33] hover:border-[#C8A45D]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {t("Details", "Detay")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingOrder(order)}
                        className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#C8A45D] hover:text-[#0F1E33]"
                        title={t("Edit Quote", "Teklifi Düzenle")}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-out Detail Drawer for Selected Order */}
      <AnimatePresence>
        {selectedOrder ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedOrder(null)}
            className="fixed inset-0 z-50 flex justify-end bg-[#0F1E33]/60 backdrop-blur-xs"
          >
            <motion.div
              initial={{ x: 480 }}
              animate={{ x: 0 }}
              exit={{ x: 480 }}
              transition={{ type: "spring", stiffness: 300, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-200 bg-[#0F1E33] px-6 py-5 text-white">
                <div>
                  <p className="font-mono text-xs text-[#C8A45D]">{selectedOrder.orderNumber}</p>
                  <h2 className="mt-1 font-display text-xl font-semibold">
                    {selectedOrder.clientName}
                  </h2>
                  <p className="text-xs text-white/70">
                    {selectedOrder.country} • {selectedOrder.collection} (HS {selectedOrder.hsCode})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="grid h-9 w-9 place-items-center rounded-xl border border-white/15 text-white hover:border-[#C8A45D]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-6 p-6 text-xs">
                {/* Workflow Quick Actions */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => void runOrderAction(selectedOrder, "GENERATE_PROFORMA")}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 font-semibold text-slate-800 hover:border-[#C8A45D] hover:bg-white"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#8A6B2C]" />
                    {t("Proforma Invoice", "Proforma Fatura")}
                  </button>
                  <button
                    type="button"
                    onClick={() => void runOrderAction(selectedOrder, "APPROVE_PRODUCTION")}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#0F1E33] px-3 font-semibold text-[#C8A45D] hover:bg-[#1A365D]"
                  >
                    <Factory className="h-3.5 w-3.5" />
                    {t("Approve Production", "Üretime Onayla")}
                  </button>
                  <button
                    type="button"
                    onClick={() => void runOrderAction(selectedOrder, "GENERATE_PACKING_LIST")}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 font-semibold text-slate-800 hover:border-[#C8A45D] hover:bg-white"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-[#8A6B2C]" />
                    {t("Packing List", "Çeki Listesi")}
                  </button>
                </div>

                {/* EU 46-60 Size Matrix Breakdown */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-[#0F1E33]">
                      {t("EU 46–60 Size Matrix Run", "EU 46–60 Beden Dağılım Matrisi")}
                    </h3>
                    <span className="font-mono font-bold text-[#8A6B2C]">
                      {selectedOrder.quantity} {t("suits", "takım")} ({Math.ceil(selectedOrder.quantity / 10)} {t("cartons", "koli")})
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-8">
                    {(Object.entries(selectedOrder.sizeMatrix) as Array<[string, number]>).map(
                      ([size, qty]) => (
                        <div
                          key={size}
                          className="rounded-xl border border-slate-200 bg-white p-2 text-center"
                        >
                          <p className="text-[10px] font-semibold text-slate-400">EU {size}</p>
                          <p className="mt-0.5 font-mono text-sm font-bold text-[#0F1E33]">{qty}</p>
                        </div>
                      ),
                    )}
                  </div>
                </div>

                {/* Commercial & Trade Specs */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 p-4">
                    <p className="flex items-center gap-1.5 font-semibold text-slate-500">
                      <Ship className="h-3.5 w-3.5 text-[#C8A45D]" />
                      {t("Incoterms & Routing", "Teslim Şekli & Rota")}
                    </p>
                    <p className="mt-1.5 text-sm font-bold text-[#0F1E33]">
                      {selectedOrder.incoterm} • {selectedOrder.originPort} →{" "}
                      {selectedOrder.destinationPort}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 p-4">
                    <p className="flex items-center gap-1.5 font-semibold text-slate-500">
                      <CreditCard className="h-3.5 w-3.5 text-[#C8A45D]" />
                      {t("Payment Terms", "Ödeme Koşulları")}
                    </p>
                    <p className="mt-1.5 text-sm font-bold text-[#0F1E33]">
                      {selectedOrder.paymentTerms}
                    </p>
                  </div>
                </div>

                {/* Private Label / OEM Requirements */}
                <div className="rounded-2xl border border-[#C8A45D]/40 bg-amber-50/40 p-4">
                  <div className="flex items-center justify-between">
                    <p className="flex items-center gap-1.5 font-semibold text-[#0F1E33]">
                      <Tag className="h-3.5 w-3.5 text-[#8A6B2C]" />
                      {t("Sales Model & OEM / Private Label", "Satış Modeli & OEM / Fason")}
                    </p>
                    <span className="rounded-full bg-[#0F1E33] px-2.5 py-0.5 text-[10px] font-semibold text-[#C8A45D]">
                      {selectedOrder.salesModel === "PRIVATE_LABEL_OEM"
                        ? "Private Label / OEM"
                        : "KAZAN Branded"}
                    </span>
                  </div>
                  <p className="mt-2 leading-relaxed text-slate-700">
                    {selectedOrder.oemSpecs || "Standard KAZAN export specification."}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                  <div>
                    <p className="text-slate-500">{t("Total Order Value", "Toplam Sipariş Tutarı")}</p>
                    <p className="font-display text-2xl font-bold text-[#0F1E33]">
                      {formatMoney(selectedOrder.totalUsd)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingOrder(selectedOrder)}
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-4 font-semibold text-[#0F1E33] hover:border-[#C8A45D]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    {t("Edit Quote", "Teklifi Düzenle")}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Edit Quote Modal */}
      {editingOrder ? (
        <div
          onClick={() => setEditingOrder(null)}
          className="fixed inset-0 z-50 grid place-items-center bg-[#0F1E33]/60 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#0F1E33]">
                {t("Edit Quote", "Teklifi Düzenle")} • {editingOrder.orderNumber}
              </h3>
              <button type="button" onClick={() => setEditingOrder(null)}>
                <X className="h-4 w-4 text-slate-500" />
              </button>
            </div>

            <div className="grid gap-3 text-xs sm:grid-cols-2">
              <label className="block font-semibold text-slate-600">
                {t("Status", "Durum")}
                <select
                  value={editingOrder.status}
                  onChange={(e) =>
                    setEditingOrder({ ...editingOrder, status: e.target.value as OrderStatus })
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-slate-900"
                >
                  {STATUS_FILTERS.filter((s) => s.key !== "ALL").map((s) => (
                    <option key={s.key} value={s.key}>
                      {t(s.en, s.tr)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block font-semibold text-slate-600">
                Incoterm
                <select
                  value={editingOrder.incoterm}
                  onChange={(e) =>
                    setEditingOrder({
                      ...editingOrder,
                      incoterm: e.target.value as "FOB" | "CIF",
                    })
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-slate-900"
                >
                  <option value="FOB">FOB</option>
                  <option value="CIF">CIF</option>
                </select>
              </label>
              <label className="block font-semibold text-slate-600">
                {t("Quantity (Suits)", "Adet")}
                <input
                  type="number"
                  min={50}
                  value={editingOrder.quantity}
                  onChange={(e) =>
                    setEditingOrder({ ...editingOrder, quantity: Number(e.target.value) })
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-slate-900"
                />
              </label>
              <label className="block font-semibold text-slate-600">
                {t("Total Value (USD)", "Toplam (USD)")}
                <input
                  type="number"
                  min={1000}
                  value={editingOrder.totalUsd}
                  onChange={(e) =>
                    setEditingOrder({ ...editingOrder, totalUsd: Number(e.target.value) })
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-slate-900"
                />
              </label>
              <label className="block font-semibold text-slate-600 sm:col-span-2">
                {t("Payment Terms", "Ödeme Koşulu")}
                <input
                  type="text"
                  value={editingOrder.paymentTerms}
                  onChange={(e) =>
                    setEditingOrder({ ...editingOrder, paymentTerms: e.target.value })
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-slate-900"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="h-9 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-600"
              >
                {t("Cancel", "İptal")}
              </button>
              <button
                type="submit"
                className="h-9 rounded-xl bg-[#0F1E33] px-5 text-xs font-semibold text-[#C8A45D]"
              >
                {t("Save Changes", "Kaydet")}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* New Order Modal */}
      {creating ? (
        <div
          onClick={() => setCreating(false)}
          className="fixed inset-0 z-50 grid place-items-center bg-[#0F1E33]/60 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleCreateOrder}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#0F1E33]">
                {t("Create B2B Purchase Order", "Yeni B2B Sipariş Oluştur")}
              </h3>
              <button type="button" onClick={() => setCreating(false)}>
                <X className="h-4 w-4 text-slate-500" />
              </button>
            </div>
            <div className="grid gap-3 text-xs sm:grid-cols-2">
              <label className="block font-semibold text-slate-600 sm:col-span-2">
                {t("Client Company", "Alıcı Firma")} *
                <input
                  required
                  value={newClient}
                  onChange={(e) => setNewClient(e.target.value)}
                  placeholder="e.g. Mombasa Executive Apparel Ltd."
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </label>
              <label className="block font-semibold text-slate-600">
                {t("Country", "Ülke")}
                <input
                  required
                  value={newCountry}
                  onChange={(e) => setNewCountry(e.target.value)}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </label>
              <label className="block font-semibold text-slate-600">
                HS 2022
                <select
                  value={newHs}
                  onChange={(e) => setNewHs(e.target.value as HsCode)}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-slate-900"
                >
                  <option value="6203.11">6203.11 — Classic Wool</option>
                  <option value="6203.12">6203.12 — Tropical Business</option>
                  <option value="6203.19">6203.19 — Ceremony & Blend</option>
                </select>
              </label>
              <label className="block font-semibold text-slate-600">
                {t("Suits (MOQ 50+)", "Adet (MOQ 50+)")}
                <input
                  type="number"
                  min={50}
                  step={10}
                  value={newQty}
                  onChange={(e) => setNewQty(Number(e.target.value))}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </label>
              <label className="block font-semibold text-slate-600">
                Incoterm
                <select
                  value={newIncoterm}
                  onChange={(e) => setNewIncoterm(e.target.value as "FOB" | "CIF")}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-slate-900"
                >
                  <option value="CIF">CIF</option>
                  <option value="FOB">FOB</option>
                </select>
              </label>
              <label className="block font-semibold text-slate-600 sm:col-span-2">
                {t("Sales Model", "Satış Modeli")}
                <select
                  value={newModel}
                  onChange={(e) =>
                    setNewModel(e.target.value as "KAZAN_BRANDED" | "PRIVATE_LABEL_OEM")
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-slate-900"
                >
                  <option value="KAZAN_BRANDED">KAZAN Branded Export</option>
                  <option value="PRIVATE_LABEL_OEM">Private Label / OEM</option>
                </select>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="h-9 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-600"
              >
                {t("Cancel", "İptal")}
              </button>
              <button
                type="submit"
                className="h-9 rounded-xl bg-[#0F1E33] px-5 text-xs font-semibold text-[#C8A45D]"
              >
                {t("Create Order", "Sipariş Oluştur")}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
