"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Anchor,
  ArrowRight,
  Clock,
  DollarSign,
  Plane,
  ShieldCheck,
  Ship,
  Truck,
} from "lucide-react";
import { useState } from "react";

type DeliveryModeKey = "sea" | "air" | "multimodal";

interface DeliveryMode {
  key: DeliveryModeKey;
  label: string;
  badge: string;
  incoterms: string;
  transit: string;
  speedScore: number; // 0-100
  costEfficiencyScore: number; // 0-100
  protectionScore: number; // 0-100
  sellerCostPct: number; // where seller cost ends
  sellerRiskPct: number; // where seller risk ends (Incoterms 2020)
  riskNote: string;
  bestFor: string;
  routeSteps: [string, string, string];
  icon: typeof Ship;
}

const MODES: readonly DeliveryMode[] = [
  {
    key: "sea",
    label: "Sea Freight (FCL / LCL)",
    badge: "Lowest Unit Cost",
    incoterms: "FOB · CFR · CIF (Incoterms® 2020)",
    transit: "18–28 days port-to-port",
    speedScore: 42,
    costEfficiencyScore: 95,
    protectionScore: 78,
    sellerCostPct: 78,
    sellerRiskPct: 32,
    riskNote:
      "Under CIF/CFR, seller pays main sea freight (+ marine insurance in CIF), while transit risk transfers to the buyer once loaded on board at Istanbul Ambarlı or Mersin.",
    bestFor:
      "Regular & high-volume container orders (500–10,000 suits) to Mombasa, Dar es Salaam, Libreville & Douala using moisture-barrier export cartons.",
    routeSteps: ["Istanbul / Mersin Port", "Red Sea / Atlantic Vessel", "Mombasa · Dar · Douala"],
    icon: Ship,
  },
  {
    key: "air",
    label: "Air Cargo (THY / Express)",
    badge: "Fastest Transit",
    incoterms: "CPT · CIP (Incoterms® 2020)",
    transit: "2–5 days airport-to-airport",
    speedScore: 96,
    costEfficiencyScore: 38,
    protectionScore: 96,
    sellerCostPct: 80,
    sellerRiskPct: 28,
    riskNote:
      "Under CIP/CPT, seller pays air freight (+ all-risk insurance in CIP), while risk passes to the buyer when handed over to the first air carrier (THY Cargo — 5x/wk to Nairobi).",
    bestFor:
      "7-day sample dispatches, urgent Nairobi Aug–Dec wedding peak restocks, and high-margin upper-segment boutique orders (Libreville).",
    routeSteps: ["Istanbul Airport (IST)", "Turkish Cargo (5x/wk)", "Nairobi JKIA / Libreville"],
    icon: Plane,
  },
  {
    key: "multimodal",
    label: "Road & Multimodal",
    badge: "Inland Hub Reach",
    incoterms: "DAP (Named Place · Buyer Unloads)",
    transit: "Port + 3–7 days inland",
    speedScore: 68,
    costEfficiencyScore: 72,
    protectionScore: 82,
    sellerCostPct: 92,
    sellerRiskPct: 92,
    riskNote:
      "Under DAP, seller bears both cost and risk up to the named inland hub (e.g., Mombasa → Nairobi or Douala → Yaoundé); buyer handles import customs, duties, and unloading.",
    bestFor:
      "Connecting coastal gateways to inland capitals (Nairobi, Kampala, Kigali, Yaoundé) and onward EAC / CEMAC / AfCFTA distribution.",
    routeSteps: ["Coastal Gateway Port", "Rail / Bonded Highway", "Nairobi · Yaoundé · EAC"],
    icon: Truck,
  },
] as const;

export function DeliveryMethodsVisualizer() {
  const [activeKey, setActiveKey] = useState<DeliveryModeKey>("sea");
  const reduce = useReducedMotion();
  const active = MODES.find((m) => m.key === activeKey) ?? MODES[0];
  const ActiveIcon = active.icon;

  return (
    <div className="mt-10 space-y-6 text-start">
      {/* Dual-Hub Ports Aerial Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-navy shadow-lift">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/turkiye-dual-hub-ports.jpg"
          alt="Istanbul Ambarlı Port and Mersin International Port dual-hub maritime export"
          className="aspect-[21/9] w-full object-cover object-center sm:aspect-[24/9]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/25 to-transparent"
        />
        <div className="absolute inset-x-4 bottom-3 flex flex-wrap items-end justify-between gap-2 sm:inset-x-6 sm:bottom-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-navy/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
            <Anchor aria-hidden className="h-3.5 w-3.5 text-gold" />
            <span>Istanbul Ambarlı Port (Marmara)</span>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-navy/80 px-3 py-1 text-xs font-semibold text-gold backdrop-blur-md">
            <Anchor aria-hidden className="h-3.5 w-3.5 text-gold" />
            <span>Mersin International Port (Mediterranean)</span>
          </div>
        </div>
      </div>

      {/* Interactive Delivery Methods Animator */}
      <div className="rounded-3xl border border-white/15 bg-white/[0.04] p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="eyebrow text-gold">Interactive Comparison · Incoterms® 2020</p>
            <h3 className="mt-1.5 font-display text-2xl font-semibold text-white">
              Delivery Methods &amp; How They Differ
            </h3>
          </div>

          {/* Animated Tab Selector */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Delivery methods">
            {MODES.map((mode) => {
              const Icon = mode.icon;
              const isSelected = mode.key === activeKey;
              return (
                <button
                  key={mode.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveKey(mode.key)}
                  className={`relative inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                    isSelected
                      ? "border-gold text-navy"
                      : "border-white/20 bg-navy/50 text-white/80 hover:border-gold hover:text-gold"
                  }`}
                >
                  {isSelected ? (
                    <motion.span
                      layoutId="delivery-tab-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-gold"
                    />
                  ) : null}
                  <span className="relative z-10 inline-flex items-center gap-2">
                    <Icon aria-hidden className="h-4 w-4" />
                    <span>{mode.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Animated Content Stage */}
        <AnimatePresence mode="wait">
          <motion.div
            key={active.key}
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
            className="mt-6 grid gap-6 lg:grid-cols-12"
          >
            {/* Left 7 cols: Animated Route Corridor + Incoterms Cost vs Risk Bar */}
            <div className="space-y-5 lg:col-span-7">
              {/* Animated Corridor Flow */}
              <div className="rounded-2xl border border-white/10 bg-navy/70 p-5" dir="ltr">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-gold">{active.incoterms}</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-white/90">
                    <Clock aria-hidden className="h-3 w-3 text-gold" />
                    {active.transit}
                  </span>
                </div>

                {/* Animated track with gliding mode badge */}
                <div className="relative mt-6 mb-3">
                  <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                    <motion.div
                      key={`track-${active.key}`}
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: reduce ? 0 : 1.1, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-gold via-amber-300 to-emerald-400"
                    />
                  </div>
                  <motion.div
                    key={`vehicle-${active.key}`}
                    initial={reduce ? false : { left: "4%" }}
                    animate={{ left: "50%" }}
                    transition={{ duration: reduce ? 0 : 1.1, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-full border border-gold bg-navy text-gold shadow-[0_0_20px_rgb(200_164_93/0.55)]"
                  >
                    <ActiveIcon aria-hidden className="h-4 w-4" />
                  </motion.div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2 text-[11px] font-medium text-white/85">
                  <div className="text-left">{active.routeSteps[0]}</div>
                  <div className="text-center text-gold">{active.routeSteps[1]}</div>
                  <div className="text-right">{active.routeSteps[2]}</div>
                </div>
              </div>

              {/* Animated Cost vs. Risk Transfer Split */}
              <div className="rounded-2xl border border-gold/25 bg-navy/70 p-5" dir="ltr">
                <p className="text-xs font-semibold text-white">
                  Incoterms® 2020 — Seller Cost vs. Risk Transfer Point
                </p>
                <div className="mt-3 space-y-2.5 text-[11px]">
                  <div>
                    <div className="flex justify-between text-white/70">
                      <span>Seller Pays Freight / Cost</span>
                      <span className="font-mono text-gold">{active.sellerCostPct}% of route</span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${active.sellerCostPct}%` }}
                        transition={{ duration: reduce ? 0 : 0.65, ease: "easeOut" }}
                        className="h-full rounded-full bg-gold"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-white/70">
                      <span>Seller Bears Transit Risk</span>
                      <span className="font-mono text-emerald-300">
                        {active.sellerRiskPct}% (Buyer thereafter)
                      </span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${active.sellerRiskPct}%` }}
                        transition={{ duration: reduce ? 0 : 0.65, ease: "easeOut", delay: 0.08 }}
                        className="h-full rounded-full bg-emerald-400"
                      />
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-white/75">{active.riskNote}</p>
              </div>
            </div>

            {/* Right 5 cols: Animated Performance Comparison Meters */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-navy/70 p-5 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold">
                    {active.badge}
                  </span>
                  <ArrowRight aria-hidden className="rtl-flip h-4 w-4 text-gold" />
                </div>

                <div className="mt-5 space-y-4 text-xs">
                  {[
                    { label: "Transit Speed", val: active.speedScore, Icon: Clock, bar: "bg-cyan-400" },
                    {
                      label: "Unit Cost Efficiency",
                      val: active.costEfficiencyScore,
                      Icon: DollarSign,
                      bar: "bg-gold",
                    },
                    {
                      label: "Garment Form & Humidity Protection",
                      val: active.protectionScore,
                      Icon: ShieldCheck,
                      bar: "bg-emerald-400",
                    },
                  ].map((metric) => {
                    const MIcon = metric.Icon;
                    return (
                      <div key={metric.label}>
                        <div className="flex items-center justify-between text-white/85">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <MIcon aria-hidden className="h-3.5 w-3.5 text-gold" />
                            {metric.label}
                          </span>
                          <span className="font-mono font-bold text-white">{metric.val}/100</span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${metric.val}%` }}
                            transition={{ duration: reduce ? 0 : 0.6, ease: "easeOut" }}
                            className={`h-full rounded-full ${metric.bar}`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gold">
                  Best Use Case
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-white/80">{active.bestFor}</p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
