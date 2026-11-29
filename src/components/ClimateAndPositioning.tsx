"use client";

import { motion } from "framer-motion";
import { Flame, ThermometerSun, Wind } from "lucide-react";
import { useState } from "react";
import { PRODUCTS, WINTER_WOOL_GSM, formatGsm, type ProductId } from "@/lib/products";
import { useDict } from "./LocaleProvider";
import { Reveal } from "./ui/Reveal";
import { SectionHeading } from "./ui/SectionHeading";

const SCALE_MIN = 160;
const SCALE_MAX = 380;

function toPercent(gsm: number): number {
  return Math.max(0, Math.min(100, ((gsm - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100));
}

// Relative strength indicators (1-5) for mid-to-upper African retail programme
const MATRIX_SCORES: readonly (readonly number[])[] = [
  [5, 2, 1, 5],
  [5, 2, 1, 5],
  [5, 4, 2, 1],
  [5, 2, 1, 2],
  [5, 3, 1, 1],
];

export function ClimateAndPositioning() {
  const dict = useDict();
  const [activeId, setActiveId] = useState<ProductId>("tropical");
  const activeProduct = PRODUCTS.find((p) => p.id === activeId) ?? PRODUCTS[1];

  const kazanStart = toPercent(190);
  const kazanWidth = toPercent(260) - kazanStart;
  const activeStart = toPercent(activeProduct.gsm.min);
  const activeWidth = toPercent(activeProduct.gsm.max) - activeStart;
  const winterStart = toPercent(WINTER_WOOL_GSM);

  return (
    <section id="climate" className="scroll-mt-20 bg-white py-20 sm:py-28 border-y border-line">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow={dict.climate.eyebrow}
          title={dict.climate.title}
          subtitle={dict.climate.subtitle}
        />

        {/* Interactive GSM Fabric Weight Gauge */}
        <Reveal className="mt-12 rounded-3xl border border-line bg-navy p-6 text-white shadow-lift sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="text-start">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-gold">
                <ThermometerSun aria-hidden className="h-4 w-4" />
                <span>{dict.climate.gaugeTitle}</span>
              </div>
              <p className="mt-1.5 text-sm text-white/70">{dict.climate.gaugeHint}</p>
            </div>

            {/* Series selector buttons */}
            <div className="flex flex-wrap gap-2">
              {PRODUCTS.map((product) => {
                const selected = product.id === activeId;
                return (
                  <button
                    key={product.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActiveId(product.id)}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                      selected
                        ? "border-gold bg-gold text-navy"
                        : "border-white/20 bg-white/5 text-white/80 hover:border-gold hover:text-gold"
                    }`}
                  >
                    {dict.products[product.id].name} ·{" "}
                    <span dir="ltr">
                      {formatGsm(product)} {dict.common.gsm}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Gauge Track (always LTR numeric scale for gsm readability) */}
          <div className="mt-10" dir="ltr">
            <div className="flex items-center justify-between text-xs text-white/60 font-mono">
              <span>160 gsm</span>
              <span className="text-gold font-semibold">
                {dict.climate.rangeLabel}: 190–260 gsm
              </span>
              <span className="text-rose-300 font-semibold">340+ gsm</span>
            </div>

            <div className="relative mt-3 h-12 rounded-2xl border border-white/15 bg-white/5 overflow-hidden">
              {/* KAZAN 190-260 comfort band */}
              <div
                style={{ left: `${kazanStart}%`, width: `${kazanWidth}%` }}
                className="absolute inset-y-0 bg-emerald-400/15 border-x border-emerald-400/40"
              />

              {/* Winter wool 340+ band */}
              <div
                style={{ left: `${winterStart}%`, right: 0 }}
                className="absolute inset-y-0 bg-rose-500/20 border-l border-rose-400/50"
              />

              {/* Animated active series marker */}
              <motion.div
                layout
                transition={{ type: "spring", stiffness: 260, damping: 28 }}
                style={{ left: `${activeStart}%`, width: `${activeWidth}%` }}
                className="absolute inset-y-1.5 rounded-xl bg-gold shadow-[0_0_24px_rgb(200_164_93/0.6)] flex items-center justify-center"
              >
                <span className="px-2 font-mono text-xs font-bold text-navy whitespace-nowrap">
                  {formatGsm(activeProduct)}
                </span>
              </motion.div>
            </div>
          </div>

          {/* Selected series climate explanation vs winter wool */}
          <div className="mt-8 grid gap-4 lg:grid-cols-12">
            <div className="rounded-2xl border border-gold/30 bg-white/[0.06] p-5 text-start lg:col-span-7">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-gold">
                  <Wind aria-hidden className="h-4 w-4" />
                  <span>{dict.products[activeProduct.id].name}</span>
                </div>
                <span dir="ltr" className="font-mono text-xs font-semibold text-white/80">
                  {formatGsm(activeProduct)} {dict.common.gsm}
                </span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-white/80">
                {dict.climate.fit[activeProduct.id]}
              </p>
            </div>

            <div className="rounded-2xl border border-rose-400/25 bg-rose-500/10 p-5 text-start lg:col-span-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-rose-200">
                <Flame aria-hidden className="h-4 w-4" />
                <span>{dict.climate.winterLabel} (340+ {dict.common.gsm})</span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                {dict.climate.winterNote}
              </p>
            </div>
          </div>
        </Reveal>

        {/* Mid-to-Upper Positioning Matrix */}
        <Reveal className="mt-16">
          <div className="max-w-3xl text-start">
            <h3 className="font-display text-3xl font-semibold text-navy">
              {dict.climate.positioningTitle}
            </h3>
            <p className="mt-2.5 text-base text-slate">{dict.climate.positioningSubtitle}</p>
          </div>

          <div className="mt-8 overflow-x-auto rounded-3xl border border-line bg-surface shadow-soft">
            <table className="w-full min-w-[720px] text-start text-sm">
              <thead>
                <tr className="border-b border-line bg-canvas">
                  <th className="px-5 py-4 font-semibold text-slate text-start w-48">
                    {dict.climate.criteria}
                  </th>
                  {dict.climate.columns.map((col, idx) => (
                    <th
                      key={col}
                      className={`px-5 py-4 text-start font-semibold ${
                        idx === 0
                          ? "bg-navy text-gold"
                          : "text-navy"
                      }`}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {dict.climate.rows.map((row, rowIdx) => (
                  <tr key={row.label} className="align-top">
                    <th className="px-5 py-4 text-start font-semibold text-navy bg-canvas/50">
                      {row.label}
                    </th>
                    {row.cells.map((cell, colIdx) => {
                      const score = MATRIX_SCORES[rowIdx]?.[colIdx] ?? 3;
                      const isKazan = colIdx === 0;
                      return (
                        <td
                          key={colIdx}
                          className={`px-5 py-4 ${
                            isKazan ? "bg-navy/[0.03] font-medium text-navy" : "text-slate"
                          }`}
                        >
                          <div className="flex items-center gap-1 mb-2" aria-hidden>
                            {[1, 2, 3, 4, 5].map((dot) => (
                              <span
                                key={dot}
                                className={`h-1.5 w-3.5 rounded-full ${
                                  dot <= score
                                    ? isKazan
                                      ? "bg-gold-deep"
                                      : "bg-slate/50"
                                    : "bg-line"
                                }`}
                              />
                            ))}
                          </div>
                          <p className="leading-relaxed">{cell}</p>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-slate text-start">{dict.climate.legend}</p>
        </Reveal>
      </div>
    </section>
  );
}
