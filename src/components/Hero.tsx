"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Ban, CheckCircle2, Globe2, ShieldCheck } from "lucide-react";
import { useDict } from "./LocaleProvider";

export function Hero() {
  const dict = useDict();
  const reduce = useReducedMotion();

  const fadeUp = (delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section className="relative overflow-hidden bg-navy text-white">
      {/* Subtle Istanbul flagship boutique architectural backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/kazan-storefront.jpg"
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-[0.14]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-navy/80 via-navy/85 to-navy"
      />
      {/* Subtle twill & radial gold glow */}
      <div aria-hidden className="twill pointer-events-none absolute inset-0 opacity-60" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 end-0 h-[36rem] w-[36rem] rounded-full bg-gold/12 blur-[120px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 start-0 h-80 w-80 rounded-full bg-white/5 blur-[100px]"
      />

      <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-32 sm:px-8 sm:pt-36 lg:pb-24 lg:pt-40">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Editorial copy */}
          <div className="lg:col-span-7 text-start">
            <motion.p
              {...fadeUp(0)}
              className="eyebrow inline-flex items-center gap-3 text-gold"
            >
              <span aria-hidden className="h-px w-8 bg-gold" />
              {dict.hero.eyebrow}
            </motion.p>

            <motion.h1
              {...fadeUp(0.08)}
              className="mt-6 font-display text-4xl leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-[4rem]"
            >
              <span className="block">{dict.hero.titleA}</span>
              <span className="mt-1 block text-gold italic">{dict.hero.titleB}</span>
            </motion.h1>

            <motion.p
              {...fadeUp(0.16)}
              className="mt-6 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg"
            >
              {dict.hero.subtitle}
            </motion.p>

            {/* CTAs */}
            <motion.div
              {...fadeUp(0.24)}
              className="mt-9 flex flex-wrap items-center gap-3.5"
            >
              <a
                href="#collections"
                className="inline-flex h-12 items-center gap-2.5 rounded-full bg-gold px-7 text-sm font-semibold text-navy shadow-[0_10px_28px_-10px_rgb(200_164_93/0.85)] transition-all hover:-translate-y-0.5 hover:bg-[#d4b36f]"
              >
                {dict.hero.ctaPrimary}
                <ArrowRight aria-hidden className="rtl-flip h-4 w-4" />
              </a>
              <a
                href="#rfq"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 bg-white/5 px-7 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:border-gold hover:text-gold"
              >
                {dict.hero.ctaSecondary}
              </a>
            </motion.div>

            {/* Product scope & explicit exclusions */}
            <motion.div
              {...fadeUp(0.32)}
              className="mt-10 grid gap-3 sm:grid-cols-2"
            >
              <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-xs font-semibold text-gold">
                  <CheckCircle2 aria-hidden className="h-4 w-4 shrink-0" />
                  <span>{dict.hero.scopeTitle}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-white/75">
                  {dict.hero.scope}
                </p>
              </div>
              <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-xs font-semibold text-white/70">
                  <Ban aria-hidden className="h-4 w-4 shrink-0 text-white/60" />
                  <span>{dict.hero.excludesTitle}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-white/65">
                  {dict.hero.excludes}
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right editorial showcase card */}
          <motion.div
            {...fadeUp(0.18)}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-navy-soft/90 via-navy to-[#0c1828] p-6 shadow-lift sm:p-8">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2 text-xs font-medium text-white/75">
                  <Globe2 aria-hidden className="h-4 w-4 text-gold" />
                  <span>{dict.hero.regionLabel}:</span>
                  <span className="font-semibold text-white">{dict.hero.regionValue}</span>
                </div>
                <span className="rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 text-[11px] font-semibold text-gold">
                  HS 6203
                </span>
              </div>

              <div className="relative my-5 overflow-hidden rounded-2xl border border-white/15 bg-[#EFECE6] shadow-inner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/classic-wool.jpg"
                  alt={dict.hero.imageAlt}
                  className="aspect-[3/4] w-full object-cover object-top"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-navy/65 to-transparent" />
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-4 text-xs text-white/70">
                <div className="flex items-center gap-2">
                  <ShieldCheck aria-hidden className="h-4 w-4 text-gold shrink-0" />
                  <span>{dict.common.madeIn}</span>
                </div>
                <span dir="ltr" className="font-mono text-gold/90">
                  190–260 {dict.common.gsm}
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Trust Metrics Bar */}
        <motion.div
          {...fadeUp(0.38)}
          aria-label={dict.hero.metricsLabel}
          className="mt-14 grid grid-cols-2 gap-3 rounded-3xl border border-white/12 bg-white/[0.05] p-4 backdrop-blur-md sm:gap-4 sm:p-6 lg:mt-20 lg:grid-cols-4"
        >
          {dict.hero.metrics.map((metric, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-white/8 bg-navy/40 px-4 py-4 text-start sm:px-5"
            >
              <p className="font-display text-2xl font-semibold text-gold sm:text-3xl" dir="ltr">
                {metric.value}
              </p>
              <p className="mt-1.5 text-xs leading-snug text-white/75 sm:text-sm">
                {metric.label}
              </p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
