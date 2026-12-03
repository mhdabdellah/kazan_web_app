"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileCheck2,
  Landmark,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { useState } from "react";

type PaymentKey = "tt" | "lc" | "cad" | "open";

interface PaymentProfile {
  key: PaymentKey;
  title: string;
  standard: string;
  status: "RECOMMENDED" | "STANDARD" | "VETTED_ONLY" | "NOT_OFFERED";
  statusLabel: string;
  exporterSafety: number; // 0-100
  buyerFlexibility: number; // 0-100
  steps: [string, string, string, string];
  advantage: string;
  tradeoff: string;
  icon: typeof Landmark;
}

const PAYMENTS: readonly PaymentProfile[] = [
  {
    key: "lc",
    title: "Letter of Credit (L/C)",
    standard: "ICC UCP 600",
    status: "RECOMMENDED",
    statusLabel: "Balanced Bank Protection",
    exporterSafety: 92,
    buyerFlexibility: 74,
    steps: [
      "Buyer opens Irrevocable L/C",
      "Istanbul Bank confirms L/C",
      "KAZAN ships & presents docs",
      "Bank releases payment at sight",
    ],
    advantage:
      "Bank-backed payment guarantee protects both KAZAN and the African importer until shipping documents strictly comply.",
    tradeoff:
      "Requires bank commission fees, exact document alignment, and correspondent bank processing time.",
    icon: Landmark,
  },
  {
    key: "tt",
    title: "Advance Payment (T/T)",
    standard: "30% Deposit / 70% vs B/L",
    status: "STANDARD",
    statusLabel: "Lowest Collection Risk",
    exporterSafety: 96,
    buyerFlexibility: 52,
    steps: [
      "Proforma & sample approval",
      "30% T/T deposit starts tailoring",
      "Goods shipped · B/L copy sent",
      "70% balance T/T releases originals",
    ],
    advantage:
      "Lowest banking fees and fastest settlement — ideal for pilot orders (1,000 pcs) and established repeat buyers.",
    tradeoff:
      "Places higher upfront financing commitment on first-time buyers before trust is fully established.",
    icon: Wallet,
  },
  {
    key: "cad",
    title: "Cash Against Documents (CAD)",
    standard: "ICC URC 522",
    status: "VETTED_ONLY",
    statusLabel: "Vetted Repeat Buyers",
    exporterSafety: 64,
    buyerFlexibility: 82,
    steps: [
      "KAZAN manufactures & ships",
      "Docs sent via collecting bank",
      "Buyer pays collecting bank",
      "Bank releases B/L for customs",
    ],
    advantage:
      "More flexible working capital for the buyer than full advance payment, with lower bank fees than L/C.",
    tradeoff:
      "Carries port demurrage and non-pickup risk if buyer refuses documents at destination; restricted to vetted partners.",
    icon: FileCheck2,
  },
  {
    key: "open",
    title: "Open Account (Mal Mukabili)",
    standard: "Deferred Post-Delivery",
    status: "NOT_OFFERED",
    statusLabel: "Disabled for New Buyers",
    exporterSafety: 18,
    buyerFlexibility: 98,
    steps: [
      "Goods shipped without guarantee",
      "Buyer clears & sells stock",
      "Payment due 30–90 days later",
      "High collection & FX risk",
    ],
    advantage: "Maximum payment flexibility for the buyer.",
    tradeoff:
      "Highest risk for exporters in markets with FX/dollarization volatility or slow legal enforcement — not offered on initial export contracts.",
    icon: AlertTriangle,
  },
] as const;

export function PaymentMethodsVisualizer() {
  const [activeKey, setActiveKey] = useState<PaymentKey>("lc");
  const reduce = useReducedMotion();
  const active = PAYMENTS.find((p) => p.key === activeKey) ?? PAYMENTS[0];

  const isDisabledMethod = active.status === "NOT_OFFERED";

  return (
    <div className="mt-6 rounded-3xl border border-white/15 bg-white/[0.04] p-5 text-start sm:p-7">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <p className="eyebrow text-gold">Interactive Comparison · ICC Trade Finance</p>
          <h3 className="mt-1.5 font-display text-2xl font-semibold text-white">
            Payment Methods &amp; Risk Balance
          </h3>
        </div>

        {/* Animated Payment Selector */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Payment methods">
          {PAYMENTS.map((pm) => {
            const Icon = pm.icon;
            const selected = pm.key === activeKey;
            return (
              <button
                key={pm.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveKey(pm.key)}
                className={`relative inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  selected
                    ? pm.status === "NOT_OFFERED"
                      ? "border-rose-400 text-white"
                      : "border-gold text-navy"
                    : "border-white/20 bg-navy/50 text-white/80 hover:border-gold hover:text-gold"
                }`}
              >
                {selected ? (
                  <motion.span
                    layoutId="payment-tab-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className={`absolute inset-0 rounded-full ${
                      pm.status === "NOT_OFFERED" ? "bg-rose-600" : "bg-gold"
                    }`}
                  />
                ) : null}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <Icon aria-hidden className="h-3.5 w-3.5" />
                  <span>{pm.title}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Payment Details */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active.key}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.28 }}
          className="mt-6 space-y-5"
        >
          {/* Animated 4-Step Settlement Timeline */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {active.steps.map((stepText, idx) => (
              <motion.div
                key={stepText}
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: reduce ? 0 : idx * 0.08 }}
                className={`relative rounded-2xl border p-4 ${
                  isDisabledMethod
                    ? "border-rose-400/30 bg-rose-500/10"
                    : "border-white/10 bg-navy/70"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-mono text-xs font-bold ${
                      isDisabledMethod ? "text-rose-300" : "text-gold"
                    }`}
                  >
                    STEP 0{idx + 1}
                  </span>
                  {idx < 3 ? (
                    <ArrowRight aria-hidden className="rtl-flip h-3.5 w-3.5 text-white/40" />
                  ) : (
                    <CheckCircle2
                      aria-hidden
                      className={`h-4 w-4 ${isDisabledMethod ? "text-rose-300" : "text-emerald-400"}`}
                    />
                  )}
                </div>
                <p className="mt-2 text-xs font-medium leading-relaxed text-white/90">{stepText}</p>
              </motion.div>
            ))}
          </div>

          {/* Animated Security vs Buyer Flexibility Meters + Pros/Cons */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="rounded-2xl border border-white/10 bg-navy/70 p-5 lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-gold">{active.standard}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    isDisabledMethod
                      ? "bg-rose-500/20 text-rose-200"
                      : "bg-emerald-500/20 text-emerald-300"
                  }`}
                >
                  {active.statusLabel}
                </span>
              </div>

              <div className="mt-4 space-y-3.5 text-xs">
                <div>
                  <div className="flex items-center justify-between text-white/85">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <ShieldCheck aria-hidden className="h-3.5 w-3.5 text-emerald-400" />
                      Exporter Collection Security
                    </span>
                    <span className="font-mono font-bold text-white">{active.exporterSafety}%</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${active.exporterSafety}%` }}
                      transition={{ duration: reduce ? 0 : 0.6, ease: "easeOut" }}
                      className={`h-full rounded-full ${
                        isDisabledMethod ? "bg-rose-400" : "bg-emerald-400"
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-white/85">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Building2 aria-hidden className="h-3.5 w-3.5 text-gold" />
                      Buyer Cash-Flow Flexibility
                    </span>
                    <span className="font-mono font-bold text-white">{active.buyerFlexibility}%</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${active.buyerFlexibility}%` }}
                      transition={{ duration: reduce ? 0 : 0.6, ease: "easeOut", delay: 0.08 }}
                      className="h-full rounded-full bg-gold"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Key Advantage
                </p>
                <p className="mt-2 text-xs leading-relaxed text-white/85">{active.advantage}</p>
              </div>
              <div className="rounded-2xl border border-amber-400/25 bg-amber-500/10 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-200">
                  Trade-Off / Risk Watch
                </p>
                <p className="mt-2 text-xs leading-relaxed text-white/85">{active.tradeoff}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
