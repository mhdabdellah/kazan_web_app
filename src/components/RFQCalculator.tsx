"use client";

import {
  CheckCircle2,
  Package,
  Plus,
  Send,
  Timer,
  Trash2,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  PRODUCTS,
  getProduct,
  type ColourId,
  type ProductId,
} from "@/lib/products";
import {
  DESTINATIONS,
  INCOTERMS,
  LOADING_PORTS,
  PAYMENTS,
  SALES_MODELS,
  estimateOrder,
  validateRfq,
  type Destination,
  type Incoterm,
  type LoadingPort,
  type Payment,
  type RfqConfirmation,
  type RfqFailure,
  type RfqFieldErrors,
  type SalesModel,
} from "@/lib/rfq";
import { MIN_SUITS_PER_LINE } from "@/lib/site";
import { useLocale } from "./LocaleProvider";
import { SectionHeading } from "./ui/SectionHeading";
import { useQuote } from "./useQuote";

export function RFQCalculator() {
  const { locale, dict } = useLocale();
  const quote = useQuote();

  const [company, setCompany] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [notes, setNotes] = useState("");
  const [incoterm, setIncoterm] = useState<Incoterm>("CIF");
  const [loadingPort, setLoadingPort] = useState<LoadingPort>("istanbul");
  const [destination, setDestination] = useState<Destination>("mombasa");
  const [payment, setPayment] = useState<Payment>("lc");
  const [salesModel, setSalesModel] = useState<SalesModel>("branded");

  const [errors, setErrors] = useState<RfqFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<RfqConfirmation | null>(null);

  const estimate = estimateOrder(quote.items);

  const addDefaultLine = () => {
    // Pick the first product/colour combo not already in the quote, or fallback to Tropical Sand Beige
    for (const p of PRODUCTS) {
      for (const c of p.colours) {
        if (!quote.has(p.id, c.id)) {
          quote.add(p.id, c.id);
          return;
        }
      }
    }
    quote.add("tropical", "sandBeige");
  };

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 10);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    const payload = {
      company,
      contactName,
      email,
      phone,
      country,
      notes,
      incoterm,
      loadingPort,
      destination,
      payment,
      salesModel,
      lines: quote.items.map((item) => ({
        productId: item.productId,
        colourId: item.colourId,
        quantity: item.quantity,
      })),
    };

    const check = validateRfq(payload);
    if (!check.ok) {
      setErrors(check.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const res = await fetch("/api/rfq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(check.data),
      });
      const data = (await res.json()) as RfqConfirmation | RfqFailure;
      if (!res.ok || !data.ok) {
        if (!data.ok && data.errors) setErrors(data.errors);
        setServerError(dict.rfq.errors.server);
        return;
      }
      setConfirmation(data);
    } catch {
      setServerError(dict.rfq.errors.network);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setConfirmation(null);
    setErrors({});
    setServerError(null);
  };

  const errText = (key: string) => {
    const code = errors[key];
    return code ? dict.rfq.errors[code] : null;
  };

  return (
    <section id="rfq" className="scroll-mt-20 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow={dict.rfq.eyebrow}
          title={dict.rfq.title}
          subtitle={dict.rfq.subtitle}
        />

        {confirmation ? (
          <div className="mt-12 rounded-3xl border border-emerald-200 bg-white p-8 shadow-lift sm:p-10 text-start">
            <div className="flex items-start gap-4">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
                <CheckCircle2 aria-hidden className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-3xl font-semibold text-navy">
                  {dict.rfq.successTitle}
                </h3>
                <p className="mt-2 max-w-2xl text-base text-slate">{dict.rfq.successText}</p>
              </div>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-line bg-canvas p-5">
                <p className="text-xs font-semibold text-slate">{dict.rfq.referenceLabel}</p>
                <p className="mt-1.5 font-mono text-lg font-bold text-navy" dir="ltr">
                  {confirmation.referenceId}
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-canvas p-5">
                <p className="text-xs font-semibold text-slate">{dict.rfq.cartonsLabel}</p>
                <p className="mt-1.5 font-display text-2xl font-semibold text-navy">
                  {confirmation.estimatedCartons} {dict.common.cartons}
                </p>
                <p className="mt-1 text-xs text-slate">
                  {confirmation.totalSuits} {dict.common.suits}
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-canvas p-5">
                <p className="text-xs font-semibold text-slate">{dict.rfq.scheduleLabel}</p>
                <p className="mt-1.5 font-display text-2xl font-semibold text-navy">
                  {confirmation.production.minWeeks}–{confirmation.production.maxWeeks}{" "}
                  {dict.common.weeks}
                </p>
                <p className="mt-1 text-xs text-slate">
                  {dict.rfq.readyBetween
                    .replace("{from}", formatDate(confirmation.production.readyFrom))
                    .replace("{to}", formatDate(confirmation.production.readyTo))}
                </p>
              </div>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex h-11 items-center rounded-full bg-navy px-6 text-sm font-semibold text-white hover:bg-navy-soft"
              >
                {dict.rfq.newRequest}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-12 grid gap-8 lg:grid-cols-12">
            {/* Left column: order lines + commercial terms + contact */}
            <div className="space-y-8 lg:col-span-8 text-start">
              {/* Order Lines */}
              <div className="rounded-3xl border border-line bg-surface p-6 shadow-soft sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-navy">
                      {dict.rfq.linesTitle}
                    </h3>
                    <p className="mt-1 text-xs text-slate">{dict.rfq.quantityHint}</p>
                  </div>
                  <button
                    type="button"
                    onClick={addDefaultLine}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-navy/20 bg-canvas px-4 text-xs font-semibold text-navy hover:border-gold-deep hover:bg-white"
                  >
                    <Plus aria-hidden className="h-4 w-4" />
                    <span>{dict.rfq.addLine}</span>
                  </button>
                </div>

                {quote.items.length === 0 ? (
                  <div className="mt-5 rounded-2xl border border-dashed border-line bg-canvas p-6 text-center">
                    <p className="text-sm text-slate">{dict.rfq.emptyLines}</p>
                    <button
                      type="button"
                      onClick={addDefaultLine}
                      className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-navy px-5 text-xs font-semibold text-white hover:bg-navy-soft"
                    >
                      <Plus aria-hidden className="h-4 w-4" />
                      <span>{dict.rfq.addLine}</span>
                    </button>
                  </div>
                ) : (
                  <div className="mt-5 space-y-3.5">
                    {quote.items.map((item, idx) => {
                      const prod = getProduct(item.productId) ?? PRODUCTS[0];
                      const qtyError = errText(`lines.${idx}.quantity`);
                      return (
                        <div
                          key={item.id}
                          className="grid items-end gap-3 rounded-2xl border border-line bg-canvas p-4 sm:grid-cols-12"
                        >
                          <div className="sm:col-span-5">
                            <label className="block text-xs font-semibold text-slate">
                              {dict.rfq.collection}
                              <select
                                value={item.productId}
                                onChange={(e) => {
                                  const nextProd = e.target.value as ProductId;
                                  const firstColour =
                                    getProduct(nextProd)?.colours[0]?.id ?? item.colourId;
                                  quote.update(item.id, {
                                    productId: nextProd,
                                    colourId: firstColour,
                                  });
                                }}
                                className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-sm text-navy"
                              >
                                {PRODUCTS.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {dict.products[p.id].name} (HS {p.hs})
                                  </option>
                                ))}
                              </select>
                            </label>
                          </div>

                          <div className="sm:col-span-3">
                            <label className="block text-xs font-semibold text-slate">
                              {dict.rfq.colour}
                              <select
                                value={item.colourId}
                                onChange={(e) =>
                                  quote.update(item.id, { colourId: e.target.value as ColourId })
                                }
                                className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-sm text-navy"
                              >
                                {prod.colours.map((c) => (
                                  <option key={c.id} value={c.id}>
                                    {dict.catalog.colours[c.id]}
                                  </option>
                                ))}
                              </select>
                            </label>
                          </div>

                          <div className="sm:col-span-3">
                            <label className="block text-xs font-semibold text-slate">
                              {dict.rfq.quantity}
                              <input
                                type="number"
                                min={MIN_SUITS_PER_LINE}
                                step={10}
                                value={item.quantity}
                                onChange={(e) =>
                                  quote.update(item.id, {
                                    quantity: Number.parseInt(e.target.value || "0", 10),
                                  })
                                }
                                className={`mt-1.5 h-10 w-full rounded-xl border bg-white px-3 text-sm font-semibold text-navy ${
                                  qtyError ? "border-red-500" : "border-line"
                                }`}
                              />
                            </label>
                          </div>

                          <div className="flex justify-end sm:col-span-1">
                            <button
                              type="button"
                              aria-label={dict.rfq.removeLine}
                              onClick={() => quote.remove(item.id)}
                              className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-white text-slate hover:border-red-300 hover:text-red-600"
                            >
                              <Trash2 aria-hidden className="h-4 w-4" />
                            </button>
                          </div>

                          {qtyError ? (
                            <p className="text-xs font-medium text-red-600 sm:col-span-12">
                              {qtyError}
                            </p>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                )}

                {errText("lines") ? (
                  <p className="mt-3 text-xs font-semibold text-red-600">{errText("lines")}</p>
                ) : null}
              </div>

              {/* Commercial Terms */}
              <div className="rounded-3xl border border-line bg-surface p-6 shadow-soft sm:p-8">
                <h3 className="font-display text-2xl font-semibold text-navy">
                  {dict.rfq.termsTitle}
                </h3>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-semibold text-slate">
                    {dict.rfq.incoterm}
                    <select
                      value={incoterm}
                      onChange={(e) => setIncoterm(e.target.value as Incoterm)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-navy"
                    >
                      {INCOTERMS.map((term) => (
                        <option key={term} value={term}>
                          {term === "FOB"
                            ? dict.rfq.incotermFob
                            : term === "CIF"
                              ? dict.rfq.incotermCif
                              : term === "CIP"
                                ? "CIP / CPT — Air Cargo (Samples & Peak Season)"
                                : "DAP — Inland Corridor (e.g. Mombasa–Nairobi)"}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-semibold text-slate">
                    {dict.rfq.loadingPort}
                    <select
                      value={loadingPort}
                      onChange={(e) => setLoadingPort(e.target.value as LoadingPort)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-navy"
                    >
                      {LOADING_PORTS.map((port) => (
                        <option key={port} value={port}>
                          {dict.rfq.ports[port]}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-semibold text-slate">
                    {dict.rfq.destination}
                    <select
                      value={destination}
                      onChange={(e) => setDestination(e.target.value as Destination)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-navy"
                    >
                      {DESTINATIONS.map((dest) => (
                        <option key={dest} value={dest}>
                          {dict.rfq.destinations[dest]}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-semibold text-slate">
                    {dict.rfq.payment}
                    <select
                      value={payment}
                      onChange={(e) => setPayment(e.target.value as Payment)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-navy"
                    >
                      {PAYMENTS.map((p) => (
                        <option key={p} value={p}>
                          {p === "cad"
                            ? "Cash Against Documents (CAD · ICC URC 522)"
                            : dict.rfq.paymentOptions[p]}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-semibold text-slate sm:col-span-2">
                    {dict.rfq.salesModel}
                    <select
                      value={salesModel}
                      onChange={(e) => setSalesModel(e.target.value as SalesModel)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-navy"
                    >
                      {SALES_MODELS.map((m) => (
                        <option key={m} value={m}>
                          {dict.rfq.salesModels[m]}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>

              {/* Company & Contact */}
              <div className="rounded-3xl border border-line bg-surface p-6 shadow-soft sm:p-8">
                <h3 className="font-display text-2xl font-semibold text-navy">
                  {dict.rfq.contactTitle}
                </h3>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate">
                      {dict.rfq.company} *
                      <input
                        type="text"
                        required
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        className={`mt-1.5 h-11 w-full rounded-xl border bg-canvas px-3.5 text-sm text-navy ${
                          errText("company") ? "border-red-500" : "border-line"
                        }`}
                      />
                    </label>
                    {errText("company") ? (
                      <p className="mt-1 text-xs text-red-600">{errText("company")}</p>
                    ) : null}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate">
                      {dict.rfq.contactName} *
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        className={`mt-1.5 h-11 w-full rounded-xl border bg-canvas px-3.5 text-sm text-navy ${
                          errText("contactName") ? "border-red-500" : "border-line"
                        }`}
                      />
                    </label>
                    {errText("contactName") ? (
                      <p className="mt-1 text-xs text-red-600">{errText("contactName")}</p>
                    ) : null}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate">
                      {dict.rfq.email} *
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={`mt-1.5 h-11 w-full rounded-xl border bg-canvas px-3.5 text-sm text-navy ${
                          errText("email") ? "border-red-500" : "border-line"
                        }`}
                      />
                    </label>
                    {errText("email") ? (
                      <p className="mt-1 text-xs text-red-600">{errText("email")}</p>
                    ) : null}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate">
                      {dict.rfq.phone}
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-navy"
                      />
                    </label>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate">
                      {dict.rfq.country} *
                      <input
                        type="text"
                        required
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className={`mt-1.5 h-11 w-full rounded-xl border bg-canvas px-3.5 text-sm text-navy ${
                          errText("country") ? "border-red-500" : "border-line"
                        }`}
                      />
                    </label>
                    {errText("country") ? (
                      <p className="mt-1 text-xs text-red-600">{errText("country")}</p>
                    ) : null}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate">
                      {dict.rfq.notes}
                      <textarea
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-line bg-canvas p-3.5 text-sm text-navy"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Sticky Estimate Summary */}
            <div className="lg:col-span-4">
              <div className="sticky top-24 rounded-3xl border border-navy/10 bg-navy p-6 text-white shadow-lift sm:p-8 text-start">
                <p className="eyebrow text-gold">{dict.rfq.summaryTitle}</p>

                <dl className="mt-6 space-y-5">
                  <div className="flex items-baseline justify-between border-b border-white/10 pb-4">
                    <dt className="text-sm text-white/70">{dict.rfq.totalSuits}</dt>
                    <dd className="font-display text-3xl font-semibold text-white">
                      {estimate.totalSuits}
                    </dd>
                  </div>

                  <div className="border-b border-white/10 pb-4">
                    <div className="flex items-baseline justify-between">
                      <dt className="flex items-center gap-2 text-sm text-white/70">
                        <Package aria-hidden className="h-4 w-4 text-gold" />
                        <span>{dict.rfq.cartons}</span>
                      </dt>
                      <dd className="font-display text-3xl font-semibold text-gold">
                        {estimate.cartons}
                      </dd>
                    </div>
                    <p className="mt-1 text-xs text-white/55">{dict.rfq.perCarton}</p>
                  </div>

                  <div className="border-b border-white/10 pb-4">
                    <div className="flex items-baseline justify-between">
                      <dt className="flex items-center gap-2 text-sm text-white/70">
                        <Timer aria-hidden className="h-4 w-4 text-gold" />
                        <span>{dict.rfq.production}</span>
                      </dt>
                      <dd className="text-lg font-semibold text-white">
                        {dict.rfq.productionValue}
                      </dd>
                    </div>
                    <p className="mt-1 text-xs text-white/55">{dict.rfq.readyWindowNote}</p>
                  </div>
                </dl>

                {serverError ? (
                  <p className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/15 p-3 text-xs text-rose-200">
                    {serverError}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-navy shadow-[0_10px_28px_-10px_rgb(200_164_93/0.8)] transition-all hover:bg-[#d4b36f] disabled:opacity-60"
                >
                  <Send aria-hidden className="h-4 w-4" />
                  <span>{submitting ? dict.rfq.submitting : dict.rfq.submit}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
