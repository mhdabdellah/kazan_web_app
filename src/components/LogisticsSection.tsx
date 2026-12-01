"use client";

import {
  Anchor,
  ArrowRight,
  Check,
  Landmark,
  MapPin,
  Plane,
  ShieldAlert,
  Ship,
  Truck,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { LOGISTICS, type GatewayId } from "@/lib/products";
import { useDict } from "./LocaleProvider";
import { Reveal } from "./ui/Reveal";
import { SectionHeading } from "./ui/SectionHeading";

export function LogisticsSection() {
  const dict = useDict();
  const [selectedGateway, setSelectedGateway] = useState<GatewayId>("mombasa");
  const activeGateway = dict.logistics.gateways[selectedGateway];

  return (
    <section id="logistics" className="scroll-mt-20 bg-navy py-20 text-white sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          tone="dark"
          eyebrow={dict.logistics.eyebrow}
          title={dict.logistics.title}
          subtitle={dict.logistics.subtitle}
        />

        {/* Türkiye Ports -> African Gateways Route Board */}
        <Reveal className="mt-12 grid gap-6 lg:grid-cols-12">
          {/* Origin Ports */}
          <div className="rounded-3xl border border-white/12 bg-white/[0.04] p-6 text-start lg:col-span-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-gold">
              <Anchor aria-hidden className="h-4 w-4" />
              <span>{dict.logistics.originTitle}</span>
            </div>

            <div className="mt-5 space-y-3.5">
              {LOGISTICS.origins.map((originKey) => {
                const port = dict.logistics.origins[originKey];
                return (
                  <div
                    key={originKey}
                    className="rounded-2xl border border-white/10 bg-navy/60 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display text-xl font-semibold text-white">{port.name}</p>
                      <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-[11px] font-semibold text-gold">
                        TR
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-white/70">{port.note}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center gap-2 rounded-2xl border border-gold/25 bg-gold/10 px-4 py-3 text-xs leading-relaxed text-white/85">
              <Ship aria-hidden className="h-4 w-4 shrink-0 text-gold" />
              <span>{dict.logistics.transitNote}</span>
            </div>
          </div>

          {/* Interactive African Gateways */}
          <div className="rounded-3xl border border-white/12 bg-white/[0.04] p-6 text-start lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-gold">
                <MapPin aria-hidden className="h-4 w-4" />
                <span>{dict.logistics.gatewayTitle}</span>
              </div>
              <span className="text-xs text-white/60">{dict.logistics.gatewayHint}</span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              {LOGISTICS.gateways.map((gwId) => {
                const gw = dict.logistics.gateways[gwId];
                const active = gwId === selectedGateway;
                return (
                  <button
                    key={gwId}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedGateway(gwId)}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold transition-all ${
                      active
                        ? "border-gold bg-gold text-navy"
                        : "border-white/20 bg-navy/50 text-white/80 hover:border-gold hover:text-gold"
                    }`}
                  >
                    {gw.name}
                  </button>
                );
              })}
            </div>

            {/* Active gateway details */}
            <div className="mt-6 rounded-2xl border border-gold/30 bg-navy/70 p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-4">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-white">
                    {activeGateway.name}
                  </h3>
                  <p className="text-sm text-white/65">{activeGateway.country}</p>
                </div>
                <div className="text-end">
                  <p className="text-xs text-white/60">{dict.logistics.corridorLabel}</p>
                  <p className="mt-0.5 text-sm font-semibold text-gold">
                    {activeGateway.corridor}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs font-semibold text-white/65">{dict.logistics.servesLabel}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {activeGateway.serves.map((market) => (
                    <span
                      key={market}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white"
                    >
                      <ArrowRight aria-hidden className="rtl-flip h-3 w-3 text-gold" />
                      <span>{market}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Transport Modes + Incoterms 2020 & Tariff Accuracy Strip */}
        <Reveal className="mt-10 grid gap-4 md:grid-cols-3 text-start">
          <div className="rounded-3xl border border-white/12 bg-white/[0.04] p-5">
            <div className="flex items-center gap-2.5 text-gold">
              <Ship aria-hidden className="h-5 w-5" />
              <h3 className="font-display text-lg font-semibold text-white">Sea Freight (FCL / LCL)</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-white/75">
              Lowest unit cost for volume runs into Mombasa, Dar es Salaam, Libreville &amp; Douala (CFR/CIF). Packed in moisture-resistant export cartons.
            </p>
          </div>
          <div className="rounded-3xl border border-white/12 bg-white/[0.04] p-5">
            <div className="flex items-center gap-2.5 text-gold">
              <Plane aria-hidden className="h-5 w-5" />
              <h3 className="font-display text-lg font-semibold text-white">Air Cargo (CIP / CPT)</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-white/75">
              Fast transit for swatches, Nairobi Aug–Dec wedding peaks &amp; Libreville upper-segment boutique orders — minimizing wrinkling and lead time.
            </p>
          </div>
          <div className="rounded-3xl border border-white/12 bg-white/[0.04] p-5">
            <div className="flex items-center gap-2.5 text-gold">
              <Truck aria-hidden className="h-5 w-5" />
              <h3 className="font-display text-lg font-semibold text-white">Road &amp; Multimodal (DAP)</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-white/75">
              Inland hub connections (Mombasa–Nairobi DAP, Douala–Yaoundé) and onward EAC / CEMAC / AfCFTA regional distribution.
            </p>
          </div>
        </Reveal>

        {/* Incoterms 2020 & Payment Methods */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* FOB & CIF */}
          <Reveal className="rounded-3xl border border-white/12 bg-white/[0.04] p-6 text-start sm:p-7">
            <h3 className="font-display text-2xl font-semibold text-white">
              {dict.logistics.incotermsTitle} (Incoterms® 2020)
            </h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[dict.logistics.fob, dict.logistics.cif].map((term) => (
                <div
                  key={term.title}
                  className="rounded-2xl border border-white/10 bg-navy/60 p-5"
                >
                  <p className="font-display text-xl font-semibold text-gold">{term.title}</p>
                  <p className="mt-1 text-xs font-medium text-white/65">{term.place}</p>
                  <p className="mt-3 text-sm leading-relaxed text-white/80">{term.text}</p>
                  <ul className="mt-4 space-y-2 border-t border-white/10 pt-3.5 text-xs text-white/75">
                    {term.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <Check aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-gold/25 bg-gold/10 px-4 py-3 text-xs leading-relaxed text-white/85">
              <ShieldAlert aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span>
                <strong>Incoterms® 2020 &amp; Tariffs:</strong> Under C-group terms (CFR/CIF, CPT/CIP), risk transfers to the buyer at loading/first carrier. No bilateral FTA exists with Türkiye (EAC CET 25%–35%; Kenya adds 16% VAT, 2.5% IDF &amp; 2% RDL) — all shipments include Commercial Invoice &amp; Certificate of Origin.
              </span>
            </div>
          </Reveal>

          {/* L/C & T/T & CAD */}
          <Reveal delay={0.08} className="rounded-3xl border border-white/12 bg-white/[0.04] p-6 text-start sm:p-7">
            <h3 className="font-display text-2xl font-semibold text-white">
              {dict.logistics.paymentTitle} (ICC Standards)
            </h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                { data: dict.logistics.lc, Icon: Landmark },
                { data: dict.logistics.tt, Icon: Wallet },
              ].map(({ data, Icon }) => (
                <div
                  key={data.title}
                  className="rounded-2xl border border-white/10 bg-navy/60 p-5"
                >
                  <div className="flex items-center gap-2.5 text-gold">
                    <Icon aria-hidden className="h-5 w-5 shrink-0" />
                    <p className="font-display text-lg font-semibold text-white">{data.title}</p>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-white/80">{data.text}</p>
                  <ul className="mt-4 space-y-2 border-t border-white/10 pt-3.5 text-xs text-white/75">
                    {data.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <Check aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-2xl border border-white/10 bg-navy/60 px-4 py-3 text-xs leading-relaxed text-white/75">
              <strong className="text-gold">ICC Governance:</strong> L/C follows <strong>ICC UCP 600</strong>; Cash Against Documents (<strong>CAD · ICC URC 522</strong>) is available for vetted repeat buyers. Open Account is not offered on initial export contracts to manage collection &amp; FX risk.
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
