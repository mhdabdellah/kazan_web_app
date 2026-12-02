"use client";

import { BadgeCheck, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { site } from "@/lib/site";
import { LanguageList } from "./LanguageSwitcher";
import { useDict } from "./LocaleProvider";
import { Logo } from "./ui/Logo";

export function Footer() {
  const dict = useDict();

  const navLinks = [
    { href: "#collections", label: dict.nav.collections },
    { href: "#climate", label: dict.nav.climate },
    { href: "#specs", label: dict.nav.specs },
    { href: "#logistics", label: dict.nav.logistics },
    { href: "#rfq", label: dict.nav.quote },
  ];

  return (
    <footer className="border-t border-white/10 bg-[#0d1a2b] text-white">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 text-start">
          {/* Brand column */}
          <div className="lg:col-span-4">
            <Logo tone="light" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/75">
              {dict.footer.tagline}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-white/55">
              {dict.footer.scopeNote}
            </p>

            {/* Compliance Badge */}
            <div className="mt-6 inline-flex items-start gap-2.5 rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3 text-xs text-white/90">
              <BadgeCheck aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <div>
                <p className="font-semibold text-gold">{dict.footer.complianceTitle}</p>
                <p className="mt-0.5 leading-relaxed text-white/75">
                  {dict.footer.complianceBadge}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gold">
              {dict.footer.navTitle}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-white/75 transition-colors hover:text-gold"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Istanbul Export Desk */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gold">
              {dict.footer.deskTitle}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-2.5">
                <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{dict.footer.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{dict.footer.hours}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <a href={`mailto:${site.email}`} className="hover:text-gold" dir="ltr">
                  {site.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <a href={site.phoneHref} className="hover:text-gold" dir="ltr">
                  {site.phoneDisplay}
                </a>
              </li>
            </ul>

            <a
              href={site.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-emerald-600 px-5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
            >
              <MessageCircle aria-hidden className="h-4 w-4" />
              <span>{dict.footer.whatsappCta}</span>
            </a>
          </div>

          {/* Language Switcher */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gold">
              {dict.footer.languageTitle}
            </h3>
            <div className="mt-4">
              <LanguageList />
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-center text-xs text-white/50 sm:flex-row sm:text-start">
          <span>{dict.footer.rights}</span>
          <span className="text-white/60">{site.legalName}</span>
        </div>
      </div>
    </footer>
  );
}
