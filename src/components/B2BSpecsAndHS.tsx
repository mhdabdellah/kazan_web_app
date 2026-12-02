"use client";

import {
  BadgeCheck,
  Ban,
  Boxes,
  Clock,
  Ruler,
  Tag,
} from "lucide-react";
import { HS_TABLE } from "@/lib/products";
import { useDict } from "./LocaleProvider";
import { Reveal } from "./ui/Reveal";
import { SectionHeading } from "./ui/SectionHeading";

const CARD_ICONS = [Ruler, Boxes, Clock, Tag] as const;

export function B2BSpecsAndHS() {
  const dict = useDict();

  return (
    <section id="specs" className="scroll-mt-20 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow={dict.specs.eyebrow}
          title={dict.specs.title}
          subtitle={dict.specs.subtitle}
        />

        {/* Commercial Spec Cards */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {dict.specs.cards.map((card, idx) => {
            const Icon = CARD_ICONS[idx] ?? Boxes;
            return (
              <Reveal key={card.title} delay={idx * 0.06}>
                <div className="flex h-full flex-col rounded-3xl border border-line bg-surface p-6 text-start shadow-soft transition-all hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-lift">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl bg-navy text-gold">
                    <Icon aria-hidden className="h-5 w-5" />
                  </div>
                  <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-slate">
                    {card.title}
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-semibold text-navy">
                    {card.value}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate">{card.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Volume-Tiered FOB Istanbul Reference Pricing */}
        <Reveal className="mt-8 rounded-3xl border border-gold/40 bg-white p-6 shadow-soft text-start">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow text-gold-deep">FOB İstanbul (Ambarlı) · Volume-Tiered Indicative Pricing</p>
              <p className="mt-1 text-sm text-slate">
                30% advance T/T · 70% balance against B/L copy or confirmed irrevocable L/C at sight · Hanger-packed in polybags, 10 suits/carton.
              </p>
            </div>
            <span dir="ltr" className="rounded-full bg-navy px-3.5 py-1 font-mono text-xs font-semibold text-gold">
              USD $72 – $100 FOB
            </span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-line bg-canvas p-4">
              <p className="font-mono text-xs font-bold text-gold-deep">Pilot · 1,000 pcs (30d)</p>
              <p className="mt-1 text-sm font-semibold text-navy">Avg $91.20 · $91,200 FOB</p>
              <p className="mt-1 text-xs text-slate">Tropical $84 · Ceremony $92 · Wool OEM $100</p>
            </div>
            <div className="rounded-2xl border border-line bg-canvas p-4">
              <p className="font-mono text-xs font-bold text-gold-deep">Repeat · 2,000 pcs (40d)</p>
              <p className="mt-1 text-sm font-semibold text-navy">Avg $87.20 · $174,400 FOB</p>
              <p className="mt-1 text-xs text-slate">Tropical $80 · Ceremony $88 · Wool OEM $96</p>
            </div>
            <div className="rounded-2xl border border-line bg-canvas p-4">
              <p className="font-mono text-xs font-bold text-gold-deep">Volume · 10,000 pcs (75d)</p>
              <p className="mt-1 text-sm font-semibold text-navy">Avg $81.00 · $810,000 FOB</p>
              <p className="mt-1 text-xs text-slate">Tropical $72 · Ceremony $82 · Wool OEM $92</p>
            </div>
          </div>
        </Reveal>

        {/* Verified HS 2022 Table + Explicit Exclusions */}
        <Reveal className="mt-12 grid gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-line bg-surface p-6 shadow-soft sm:p-8 lg:col-span-8 text-start">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl font-semibold text-navy">
                  {dict.specs.hsTitle}
                </h3>
                <p className="mt-1 text-sm text-slate">{dict.specs.hsSubtitle}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                <BadgeCheck aria-hidden className="h-4 w-4 text-emerald-700" />
                <span>{dict.specs.verified}</span>
              </span>
            </div>

            <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
              <table className="w-full min-w-[560px] text-start text-sm">
                <thead className="bg-canvas text-xs uppercase text-slate">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-start">{dict.specs.colCode}</th>
                    <th className="px-4 py-3 font-semibold text-start">{dict.specs.colDescription}</th>
                    <th className="px-4 py-3 font-semibold text-start">{dict.specs.colSeries}</th>
                    <th className="px-4 py-3 font-semibold text-start">{dict.specs.colFabric}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {HS_TABLE.map((row) => {
                    const prod = dict.products[row.productId];
                    return (
                      <tr key={row.code} className="hover:bg-canvas/50">
                        <td className="px-4 py-3.5 font-mono font-bold text-navy whitespace-nowrap" dir="ltr">
                          {row.code}
                        </td>
                        <td className="px-4 py-3.5 text-charcoal leading-relaxed">
                          {prod.hsOfficial}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-navy whitespace-nowrap">
                          {prod.name}
                        </td>
                        <td className="px-4 py-3.5 text-slate">{prod.fabric}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-slate">{dict.specs.source}</p>
          </div>

          {/* Istanbul Atelier & Excluded Scope Panel */}
          <div className="flex flex-col justify-between overflow-hidden rounded-3xl border border-line bg-navy text-white shadow-soft lg:col-span-4 text-start">
            <div className="relative h-44 w-full overflow-hidden border-b border-white/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/kazan-atelier.jpg"
                alt="KAZAN Menswear Istanbul Tailoring Atelier"
                className="h-full w-full object-cover object-center"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy via-navy/25 to-transparent"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-gold">
                  <Ban aria-hidden className="h-4 w-4" />
                  <span>{dict.specs.excludedTitle}</span>
                </div>
                <ul className="mt-5 space-y-3.5">
                  {dict.specs.excluded.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 text-sm leading-relaxed text-white/85"
                    >
                      <span
                        aria-hidden
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-white/10 pt-5 text-xs text-white/65">
                <p className="font-mono text-gold">ITC Trade Map · HS 2022 · GTİP</p>
                <p className="mt-1">{dict.common.madeIn}</p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
