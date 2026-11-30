"use client";

import {
  ArrowRight,
  Award,
  CheckCircle2,
  Mail,
  MessageCircle,
  MessageSquarePlus,
  Plus,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import type { Client, HsCode, InteractionNote, Lead, LeadStage } from "@/lib/erp-types";

const LEAD_STAGES: Array<{ key: LeadStage; en: string; tr: string }> = [
  { key: "NEW_RFQ", en: "New RFQ", tr: "Yeni Teklif" },
  { key: "DISCOVERY", en: "Discovery", tr: "Keşif" },
  { key: "SAMPLE_DISPATCHED", en: "Sample Dispatched", tr: "Numune Gönderildi" },
  { key: "PRICE_QUOTED", en: "Price Quoted", tr: "Fiyat Verildi" },
  { key: "LC_VERIFICATION", en: "L/C Verification", tr: "Akreditif (L/C)" },
  { key: "CONTRACT_SIGNED", en: "Contract Signed", tr: "Sözleşme İmzalandı" },
];

const SEGMENTS = [
  "ALL",
  "East Africa Distributors",
  "Central Africa Department Stores",
  "Corporate/Protocol Uniform Clients",
] as const;

const TIER_BADGE: Record<Client["tier"], string> = {
  PLATINUM: "bg-[#0F1E33] text-[#C8A45D] border-[#C8A45D]/50",
  GOLD: "bg-amber-50 text-amber-800 border-amber-200",
  SILVER: "bg-slate-100 text-slate-700 border-slate-200",
};

export default function AdminCrmPage() {
  const { formatMoney, searchQuery, t } = useAdmin();
  const [clients, setClients] = useState<Client[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [notes, setNotes] = useState<InteractionNote[]>([]);
  const [segment, setSegment] = useState<(typeof SEGMENTS)[number]>("ALL");
  const [leadModal, setLeadModal] = useState(false);
  const [noteClient, setNoteClient] = useState("");
  const [noteCountry, setNoteCountry] = useState("Kenya");
  const [noteChannel, setNoteChannel] = useState<InteractionNote["channel"]>("WhatsApp");
  const [noteSummary, setNoteSummary] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  // New lead form
  const [lCompany, setLCompany] = useState("");
  const [lContact, setLContact] = useState("");
  const [lEmail, setLEmail] = useState("");
  const [lCountry, setLCountry] = useState("Kenya");
  const [lHs, setLHs] = useState<HsCode>("6203.12");
  const [lUnits, setLUnits] = useState(200);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/crm", { cache: "no-store" })
      .then(
        (res) =>
          res.json() as Promise<{
            clients?: Client[];
            leads?: Lead[];
            interactions?: InteractionNote[];
          }>,
      )
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.clients)) setClients(data.clients);
        if (Array.isArray(data.leads)) setLeads(data.leads);
        if (Array.isArray(data.interactions)) setNotes(data.interactions);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clients.filter((c) => {
      if (segment !== "ALL" && c.segment !== segment) return false;
      if (!q) return true;
      return (
        c.companyName.toLowerCase().includes(q) ||
        c.contactPerson.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.tier.toLowerCase().includes(q)
      );
    });
  }, [clients, segment, searchQuery]);

  const advanceLead = async (lead: Lead) => {
    const idx = LEAD_STAGES.findIndex((s) => s.key === lead.stage);
    if (idx === -1 || idx >= LEAD_STAGES.length - 1) return;
    const nextStage = LEAD_STAGES[idx + 1].key;
    const res = await fetch("/api/crm", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: lead.id, stage: nextStage }),
    });
    if (res.ok) {
      const data = (await res.json()) as { lead: Lead };
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? data.lead : l)));
      showToast(`${lead.companyName} → ${LEAD_STAGES[idx + 1].en}`);
    }
  };

  const handleCreateLead = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/crm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "lead",
        companyName: lCompany,
        contactPerson: lContact,
        email: lEmail,
        country: lCountry,
        hsCode: lHs,
        estimatedUnits: lUnits,
        estimatedValueUsd: lUnits * 138,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { lead: Lead };
      setLeads((prev) => [data.lead, ...prev]);
      setLeadModal(false);
      setLCompany("");
      setLContact("");
      setLEmail("");
      showToast(t(`Added B2B lead: ${data.lead.companyName}`, `Yeni B2B fırsat eklendi: ${data.lead.companyName}`));
    }
  };

  const handleLogNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!noteClient.trim() || !noteSummary.trim()) return;
    const res = await fetch("/api/crm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "note",
        clientName: noteClient,
        country: noteCountry,
        channel: noteChannel,
        summary: noteSummary,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { note: InteractionNote };
      setNotes((prev) => [data.note, ...prev]);
      setNoteClient("");
      setNoteSummary("");
      showToast(t("Interaction logged to client history.", "Görüşme kaydı eklendi."));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6B2C]">
            {t("Central & East Africa Wholesale Network", "Orta & Doğu Afrika Toptan Alıcı Ağı")}
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#0F1E33] sm:text-3xl">
            {t("B2B Buyers, Distributors & CRM Pipeline", "B2B Müşteriler & Fırsat Hattı (CRM)")}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setLeadModal(true)}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0F1E33] px-4 text-xs font-semibold text-[#C8A45D] shadow-sm hover:bg-[#1A365D]"
        >
          <Plus className="h-4 w-4" />
          {t("Add B2B Lead / RFQ", "Yeni B2B Fırsat Ekle")}
        </button>
      </div>

      {toast ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      ) : null}

      {/* 6-Stage CRM Lead Pipeline */}
      <div id="pipeline" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-[#0F1E33]">
            {t("B2B Lead & RFQ Pipeline", "B2B Fırsat & Teklif Hattı")}
          </h2>
          <span className="font-mono text-xs font-semibold text-[#8A6B2C]">
            {leads.length} {t("Active Leads", "Aktif Fırsat")} •{" "}
            {formatMoney(leads.reduce((s, l) => s + l.estimatedValueUsd, 0))}
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          {LEAD_STAGES.map((stage, idx) => {
            const stageLeads = leads.filter((l) => l.stage === stage.key);
            return (
              <div
                key={stage.key}
                className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/80 p-3"
              >
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#0F1E33]">
                    {t(stage.en, stage.tr)}
                  </span>
                  <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                    {stageLeads.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {stageLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs"
                    >
                      <p className="text-xs font-bold text-[#0F1E33]">{lead.companyName}</p>
                      <p className="text-[10px] text-slate-500">
                        {lead.country} • HS {lead.hsCode}
                      </p>
                      <p className="mt-1.5 font-mono text-xs font-bold text-[#8A6B2C]">
                        {formatMoney(lead.estimatedValueUsd)}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {lead.estimatedUnits} {t("suits", "takım")}
                      </p>
                      {idx < LEAD_STAGES.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => void advanceLead(lead)}
                          className="mt-2.5 inline-flex h-7 w-full items-center justify-center gap-1 rounded-lg bg-[#0F1E33] text-[10px] font-semibold text-[#C8A45D] hover:bg-[#1A365D]"
                        >
                          {t("Next Stage", "Sonraki Aşama")}
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      ) : (
                        <div className="mt-2.5 flex items-center justify-center gap-1 rounded-lg bg-emerald-50 py-1 text-[10px] font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" />
                          {t("Signed", "İmzalandı")}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Client Directory & Segmentation */}
      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#C8A45D]" />
            <h2 className="font-display text-xl font-semibold text-[#0F1E33]">
              {t("B2B Client Profile Directory", "B2B Müşteri Rehberi")}
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SEGMENTS.map((seg) => (
              <button
                key={seg}
                type="button"
                onClick={() => setSegment(seg)}
                className={`rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                  segment === seg
                    ? "border-[#0F1E33] bg-[#0F1E33] text-[#C8A45D]"
                    : "border-slate-200 bg-white text-slate-600 hover:border-[#C8A45D]"
                }`}
              >
                {seg === "ALL" ? t("All Segments", "Tüm Segmentler") : seg}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">{t("Company & Segment", "Firma & Segment")}</th>
                  <th className="px-4 py-3.5">{t("Country", "Ülke")}</th>
                  <th className="px-4 py-3.5">{t("Tier", "Seviye")}</th>
                  <th className="px-4 py-3.5">{t("Lifetime Value", "Toplam Hacim")}</th>
                  <th className="px-4 py-3.5">{t("Active Orders", "Aktif Sipariş")}</th>
                  <th className="px-4 py-3.5">{t("Contact", "Yetkili")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredClients.map((client) => (
                  <tr key={client.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#0F1E33]">{client.companyName}</p>
                      <p className="text-[11px] text-slate-500">{client.segment}</p>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-700">{client.country}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${TIER_BADGE[client.tier]}`}
                      >
                        <Award className="h-3 w-3" />
                        {client.tier}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold text-[#0F1E33]">
                      {formatMoney(client.lifetimeValueUsd)}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-700">
                      {client.activeOrders}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-800">{client.contactPerson}</p>
                      <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-500">
                        <a
                          href={`mailto:${client.email}`}
                          className="inline-flex items-center gap-1 hover:text-[#0F1E33]"
                        >
                          <Mail className="h-3 w-3 text-[#C8A45D]" />
                          {client.email}
                        </a>
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <MessageCircle className="h-3 w-3" />
                          {client.whatsapp}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Interaction History & Quick Note Logger */}
      <div id="notes" className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <h2 className="font-display text-lg font-semibold text-[#0F1E33]">
            {t("Interaction History & Swatch Logs", "Görüşme Geçmişi & Numune Kayıtları")}
          </h2>
          <div className="mt-4 space-y-3">
            {notes.map((n) => (
              <div
                key={n.id}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[#0F1E33]">
                    {n.clientName}{" "}
                    <span className="font-normal text-slate-500">({n.country})</span>
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold text-[#8A6B2C] ring-1 ring-slate-200">
                    {n.channel}
                  </span>
                </div>
                <p className="mt-1.5 leading-relaxed text-slate-700">{n.summary}</p>
                <p className="mt-1.5 text-[10px] text-slate-400">
                  {n.author} • {n.date}
                </p>
              </div>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleLogNote}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 space-y-3 text-xs"
        >
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="h-4 w-4 text-[#C8A45D]" />
            <h2 className="font-display text-lg font-semibold text-[#0F1E33]">
              {t("Log Buyer Interaction", "Görüşme Notu Ekle")}
            </h2>
          </div>
          <label className="block font-semibold text-slate-600">
            {t("Client / Company", "Firma Adı")} *
            <input
              required
              value={noteClient}
              onChange={(e) => setNoteClient(e.target.value)}
              placeholder="e.g. Addis Ababa Retail Group"
              className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-slate-900"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block font-semibold text-slate-600">
              {t("Country", "Ülke")}
              <input
                value={noteCountry}
                onChange={(e) => setNoteCountry(e.target.value)}
                className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-slate-900"
              />
            </label>
            <label className="block font-semibold text-slate-600">
              {t("Channel", "Kanal")}
              <select
                value={noteChannel}
                onChange={(e) => setNoteChannel(e.target.value as InteractionNote["channel"])}
                className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-slate-900"
              >
                <option value="WhatsApp">WhatsApp</option>
                <option value="Email">Email</option>
                <option value="Call">Call</option>
                <option value="Sample Dispatch">Sample Dispatch</option>
              </select>
            </label>
          </div>
          <label className="block font-semibold text-slate-600">
            {t("Notes & Next Action", "Notlar & Sonraki Adım")} *
            <textarea
              required
              rows={3}
              value={noteSummary}
              onChange={(e) => setNoteSummary(e.target.value)}
              placeholder="Requested swatch book, FOB Mersin pricing..."
              className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-slate-900"
            />
          </label>
          <button
            type="submit"
            className="h-10 w-full rounded-xl bg-[#0F1E33] text-xs font-semibold text-[#C8A45D] hover:bg-[#1A365D]"
          >
            {t("Save Interaction Note", "Notu Kaydet")}
          </button>
        </form>
      </div>

      {/* Add Lead Modal */}
      {leadModal ? (
        <div
          onClick={() => setLeadModal(false)}
          className="fixed inset-0 z-50 grid place-items-center bg-[#0F1E33]/60 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleCreateLead}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#0F1E33]">
                {t("New B2B Export Lead", "Yeni B2B İhracat Fırsatı")}
              </h3>
              <button type="button" onClick={() => setLeadModal(false)}>
                <X className="h-4 w-4 text-slate-500" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block font-semibold text-slate-600 sm:col-span-2">
                {t("Company Name", "Firma Adı")} *
                <input
                  required
                  value={lCompany}
                  onChange={(e) => setLCompany(e.target.value)}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </label>
              <label className="block font-semibold text-slate-600">
                {t("Contact Person", "Yetkili Kişi")}
                <input
                  value={lContact}
                  onChange={(e) => setLContact(e.target.value)}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </label>
              <label className="block font-semibold text-slate-600">
                {t("Email", "E-posta")} *
                <input
                  required
                  type="email"
                  value={lEmail}
                  onChange={(e) => setLEmail(e.target.value)}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </label>
              <label className="block font-semibold text-slate-600">
                {t("Country", "Ülke")}
                <input
                  value={lCountry}
                  onChange={(e) => setLCountry(e.target.value)}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </label>
              <label className="block font-semibold text-slate-600">
                HS 2022
                <select
                  value={lHs}
                  onChange={(e) => setLHs(e.target.value as HsCode)}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-slate-900"
                >
                  <option value="6203.11">6203.11 — Classic Wool</option>
                  <option value="6203.12">6203.12 — Tropical Business</option>
                  <option value="6203.19">6203.19 — Ceremony & Blend</option>
                </select>
              </label>
              <label className="block font-semibold text-slate-600 sm:col-span-2">
                {t("Estimated Quantity (Suits)", "Tahmini Adet")}
                <input
                  type="number"
                  min={50}
                  value={lUnits}
                  onChange={(e) => setLUnits(Number(e.target.value))}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setLeadModal(false)}
                className="h-9 rounded-xl border border-slate-200 px-4 font-semibold text-slate-600"
              >
                {t("Cancel", "İptal")}
              </button>
              <button
                type="submit"
                className="h-9 rounded-xl bg-[#0F1E33] px-5 font-semibold text-[#C8A45D]"
              >
                {t("Add to Pipeline", "Hatta Ekle")}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
