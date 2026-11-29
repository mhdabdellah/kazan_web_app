"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  FileText,
  Layers,
  Plus,
  Ruler,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  HS_FILTERS,
  PRODUCTS,
  SIZE_CHART,
  formatGsm,
  type ColourId,
  type HsFilter,
  type Product,
  type ProductId,
} from "@/lib/products";
import { useDict } from "./LocaleProvider";
import { SectionHeading } from "./ui/SectionHeading";
import { useQuote } from "./useQuote";

export function CatalogSection() {
  const dict = useDict();
  const quote = useQuote();
  const [filter, setFilter] = useState<HsFilter>("all");
  const [selectedColours, setSelectedColours] = useState<Record<ProductId, ColourId>>({
    classic: PRODUCTS[0].colours[0].id,
    tropical: PRODUCTS[1].colours[0].id,
    ceremony: PRODUCTS[2].colours[0].id,
  });
  const [specProduct, setSpecProduct] = useState<Product | null>(null);

  const visibleProducts =
    filter === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.hs === filter);

  // Close modal on Escape
  useEffect(() => {
    if (!specProduct) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSpecProduct(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [specProduct]);

  return (
    <section id="collections" className="scroll-mt-20 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow={dict.catalog.eyebrow}
            title={dict.catalog.title}
            subtitle={dict.catalog.subtitle}
          />

          {/* HS 2022 Filter Pills */}
          <div
            role="tablist"
            aria-label={dict.catalog.filterLabel}
            className="flex flex-wrap items-center gap-2"
          >
            {HS_FILTERS.map((code) => {
              const active = filter === code;
              return (
                <button
                  key={code}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(code)}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition-all ${
                    active
                      ? "border-navy bg-navy text-white shadow-soft"
                      : "border-line bg-white text-slate hover:border-gold-deep hover:text-navy"
                  }`}
                >
                  {code === "all" ? (
                    dict.catalog.filterAll
                  ) : (
                    <span dir="ltr">
                      {dict.common.hsCode} {code}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="mt-12 grid gap-7 lg:grid-cols-3">
          {visibleProducts.map((product) => {
            const copy = dict.products[product.id];
            const activeColourId = selectedColours[product.id];
            const activeColour =
              product.colours.find((c) => c.id === activeColourId) ?? product.colours[0];
            const activeColourName = dict.catalog.colours[activeColour.id];
            const inQuote = quote.has(product.id, activeColour.id);

            return (
              <motion.article
                layout
                key={product.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45 }}
                className={`group flex flex-col overflow-hidden rounded-3xl border bg-surface shadow-soft transition-shadow hover:shadow-lift ${
                  product.highlight ? "border-gold/70 ring-1 ring-gold/30" : "border-line"
                }`}
              >
                {/* Editorial Lookbook Photo */}
                <div className="relative aspect-[3/4] overflow-hidden bg-[#EFECE6]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.image}
                    alt={`${copy.name} — ${activeColourName}`}
                    className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                  />

                  {/* Subtle top & bottom gradient scrims for crisp badge legibility */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-navy/55 via-navy/20 to-transparent"
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-navy/70 via-navy/25 to-transparent"
                  />

                  {/* Top badges */}
                  <div className="absolute inset-x-4 top-4 z-10 flex flex-wrap items-center justify-between gap-2">
                    <span
                      dir="ltr"
                      className="rounded-full border border-white/25 bg-navy/85 px-3 py-1 font-mono text-xs font-semibold text-white backdrop-blur-md"
                    >
                      {dict.common.hsCode} {product.hs}
                    </span>
                    <span
                      dir="ltr"
                      className="rounded-full border border-gold/50 bg-navy/85 px-3 py-1 text-xs font-semibold text-gold backdrop-blur-md"
                    >
                      {formatGsm(product)} {dict.catalog.gsmBadge}
                    </span>
                  </div>

                  {/* Bottom highlight & active colour indicator */}
                  <div className="absolute inset-x-4 bottom-4 z-10 flex flex-wrap items-end justify-between gap-2">
                    {product.highlight ? (
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-navy shadow-sm">
                        <Sparkles aria-hidden className="h-3.5 w-3.5 shrink-0" />
                        <span>{dict.catalog.badgeHighVolume}</span>
                      </div>
                    ) : (
                      <span />
                    )}

                    <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-navy/85 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
                      <span
                        aria-hidden
                        className="h-3 w-3 rounded-full border border-white/50"
                        style={{ backgroundColor: activeColour.hex }}
                      />
                      <span>{activeColourName}</span>
                    </div>
                  </div>
                </div>

                {/* Card Content */}
                <div className="flex flex-1 flex-col p-6 text-start">
                  <h3 className="font-display text-2xl font-semibold text-navy">{copy.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate">{copy.hsOfficial}</p>

                  <dl className="mt-5 space-y-2.5 border-y border-line py-4 text-sm">
                    <div className="flex items-start justify-between gap-4">
                      <dt className="shrink-0 font-medium text-slate">{dict.catalog.fabric}</dt>
                      <dd className="text-end font-semibold text-charcoal">{copy.fabric}</dd>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <dt className="shrink-0 font-medium text-slate">{dict.catalog.fit}</dt>
                      <dd className="text-end text-charcoal">{copy.fit}</dd>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <dt className="shrink-0 font-medium text-slate">{dict.catalog.use}</dt>
                      <dd className="text-end text-charcoal">{copy.use}</dd>
                    </div>
                  </dl>

                  {/* Interactive Colour Swatches */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate">{dict.catalog.colour}</span>
                      <span className="font-semibold text-navy">{activeColourName}</span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                      {product.colours.map((colour) => {
                        const isSelected = colour.id === activeColour.id;
                        const label = dict.catalog.colours[colour.id];
                        return (
                          <button
                            key={colour.id}
                            type="button"
                            aria-label={`${label}${isSelected ? ` (${dict.catalog.selected})` : ""}`}
                            aria-pressed={isSelected}
                            onClick={() =>
                              setSelectedColours((prev) => ({
                                ...prev,
                                [product.id]: colour.id,
                              }))
                            }
                            className={`relative h-8 w-8 rounded-full border transition-transform ${
                              isSelected
                                ? "scale-110 border-gold-deep ring-2 ring-gold ring-offset-2"
                                : "border-black/15 hover:scale-105"
                            }`}
                            style={{ backgroundColor: colour.hex }}
                            title={label}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-6 flex flex-col gap-2.5 pt-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => quote.add(product.id, activeColour.id)}
                      className={`inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition-all ${
                        inQuote
                          ? "bg-emerald-700 text-white"
                          : "bg-navy text-white hover:bg-navy-soft"
                      }`}
                    >
                      {inQuote ? (
                        <>
                          <Check aria-hidden className="h-4 w-4 shrink-0" />
                          <span>{dict.catalog.addedToQuote}</span>
                        </>
                      ) : (
                        <>
                          <Plus aria-hidden className="h-4 w-4 shrink-0" />
                          <span>
                            {dict.catalog.addToQuote} · {activeColourName}
                          </span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSpecProduct(product)}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-canvas px-4 text-sm font-semibold text-navy transition-colors hover:border-gold-deep hover:bg-white"
                    >
                      <FileText aria-hidden className="h-4 w-4 shrink-0 text-gold-deep" />
                      <span>{dict.catalog.specSheet}</span>
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Live Quote Strip when items are selected */}
        <div className="mt-10 rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-start gap-3.5 text-start">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-navy text-gold">
                <ShoppingBag aria-hidden className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-navy">
                  {dict.catalog.quoteListTitle} ({quote.items.length})
                </h3>
                {quote.items.length === 0 ? (
                  <p className="mt-0.5 text-sm text-slate">{dict.catalog.quoteListEmpty}</p>
                ) : (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {quote.items.map((item) => {
                      const prodCopy = dict.products[item.productId];
                      const colName = dict.catalog.colours[item.colourId];
                      return (
                        <span
                          key={item.id}
                          className="inline-flex items-center gap-2 rounded-full border border-line bg-canvas px-3 py-1 text-xs font-medium text-navy"
                        >
                          <span>
                            {prodCopy.name} · {colName} ({item.quantity})
                          </span>
                          <button
                            type="button"
                            aria-label={`${dict.catalog.removeItem} ${prodCopy.name}`}
                            onClick={() => quote.remove(item.id)}
                            className="text-slate hover:text-red-600"
                          >
                            <Trash2 aria-hidden className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <a
              href="#rfq"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-navy transition-colors hover:bg-[#d4b36f]"
            >
              <span>{dict.catalog.quoteListOpen}</span>
              <ArrowRight aria-hidden className="rtl-flip h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Technical Spec Sheet Modal */}
      <AnimatePresence>
        {specProduct ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="spec-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSpecProduct(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy/70 p-4 backdrop-blur-sm sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-line bg-white shadow-lift"
            >
              {/* Modal header */}
              <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-navy px-6 py-5 text-white">
                <div className="text-start">
                  <p className="eyebrow text-gold">{dict.modal.title}</p>
                  <h3 id="spec-modal-title" className="mt-1 font-display text-2xl font-semibold">
                    {dict.products[specProduct.id].name}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label={dict.common.close}
                  onClick={() => setSpecProduct(null)}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20 text-white hover:border-gold hover:text-gold"
                >
                  <X aria-hidden className="h-5 w-5" />
                </button>
              </div>

              {/* Modal body */}
              <div className="space-y-6 p-6 text-start">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-line bg-canvas p-4">
                    <p className="text-xs font-semibold text-slate">{dict.modal.classification}</p>
                    <p className="mt-1 font-mono text-sm font-bold text-navy" dir="ltr">
                      HS {specProduct.hs}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate">
                      {dict.products[specProduct.id].hsOfficial}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-line bg-canvas p-4">
                    <p className="text-xs font-semibold text-slate">{dict.modal.fabric}</p>
                    <p className="mt-1 text-sm font-semibold text-navy">
                      {dict.products[specProduct.id].fabric}
                    </p>
                    <p className="mt-1 text-xs text-gold-deep font-semibold" dir="ltr">
                      {dict.modal.gsm}: {formatGsm(specProduct)} {dict.common.gsm}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-line bg-canvas p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate">
                      <Layers aria-hidden className="h-3.5 w-3.5 text-gold-deep" />
                      <span>{dict.modal.lining}</span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-charcoal">
                      {dict.products[specProduct.id].lining}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-line bg-canvas p-4">
                    <p className="text-xs font-semibold text-slate">{dict.modal.fit}</p>
                    <p className="mt-1 text-sm font-medium text-charcoal">
                      {dict.products[specProduct.id].fit}
                    </p>
                  </div>
                </div>

                {/* Commercial summary */}
                <div className="grid gap-3 rounded-2xl border border-gold/40 bg-gold/10 p-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs font-semibold text-navy/70">{dict.modal.moq}</p>
                    <p className="mt-0.5 text-sm font-semibold text-navy">{dict.modal.moqValue}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-navy/70">{dict.modal.leadTime}</p>
                    <p className="mt-0.5 text-sm font-semibold text-navy">
                      {dict.modal.leadTimeValue}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-navy/70">{dict.modal.models}</p>
                    <p className="mt-0.5 text-sm font-semibold text-navy">
                      {dict.modal.modelsValue}
                    </p>
                  </div>
                </div>

                {/* EU 46-60 Size Chart */}
                <div>
                  <div className="flex items-center gap-2">
                    <Ruler aria-hidden className="h-4 w-4 text-gold-deep" />
                    <h4 className="text-sm font-semibold text-navy">{dict.modal.sizeChart}</h4>
                  </div>
                  <p className="mt-1 text-xs text-slate">{dict.modal.sizeNote}</p>
                  <div className="mt-3 overflow-x-auto rounded-2xl border border-line">
                    <table className="w-full text-start text-xs sm:text-sm">
                      <thead className="bg-canvas text-slate">
                        <tr>
                          <th className="px-4 py-2.5 font-semibold text-start">{dict.modal.size}</th>
                          <th className="px-4 py-2.5 font-semibold text-start">{dict.modal.chest} (cm)</th>
                          <th className="px-4 py-2.5 font-semibold text-start">{dict.modal.waist} (cm)</th>
                          <th className="px-4 py-2.5 font-semibold text-start">{dict.modal.jacketLength} (cm)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {SIZE_CHART.map((row) => (
                          <tr key={row.eu} className="hover:bg-canvas/60">
                            <td className="px-4 py-2 font-semibold text-navy">EU {row.eu}</td>
                            <td className="px-4 py-2 text-charcoal">{row.chest}</td>
                            <td className="px-4 py-2 text-charcoal">{row.waist}</td>
                            <td className="px-4 py-2 text-charcoal">{row.length}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Modal Footer CTA */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                  <div className="flex items-center gap-2 text-sm text-slate">
                    <span>{dict.modal.selectedColour}:</span>
                    <span className="font-semibold text-navy">
                      {dict.catalog.colours[selectedColours[specProduct.id]]}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        quote.add(specProduct.id, selectedColours[specProduct.id]);
                        setSpecProduct(null);
                      }}
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-navy hover:bg-[#d4b36f]"
                    >
                      <Plus aria-hidden className="h-4 w-4" />
                      <span>{dict.catalog.addToQuote}</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
