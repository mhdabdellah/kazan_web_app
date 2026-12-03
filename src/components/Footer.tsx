"use client";

import {
  BadgeCheck,
  BookOpen,
  Clock,
  Code2,
  FileCode2,
  FileUser,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import Link from "next/link";
import { site } from "@/lib/site";
import { LanguageList } from "./LanguageSwitcher";
import { useLocale } from "./LocaleProvider";
import { Logo } from "./ui/Logo";

export function Footer() {
  const { locale, dict } = useLocale();
  const eng = site.engineer;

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
              <li className="pt-2 border-t border-white/10">
                <Link
                  href={`/${locale}/overview`}
                  className="inline-flex items-center gap-1.5 text-gold/90 transition-colors hover:text-gold"
                >
                  <BookOpen aria-hidden className="h-3.5 w-3.5" />
                  <span>Platform Overview</span>
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/technical-docs`}
                  className="inline-flex items-center gap-1.5 text-gold/90 transition-colors hover:text-gold"
                >
                  <FileCode2 aria-hidden className="h-3.5 w-3.5" />
                  <span>Technical Docs</span>
                </Link>
              </li>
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

        {/* Software Engineer Contact & CV Strip */}
        <div className="mt-12 rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-start">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-gold">
                <Code2 aria-hidden className="h-3.5 w-3.5" />
                <span>Platform Software Engineer</span>
              </p>
              <p className="mt-1 text-sm font-semibold text-white">
                {eng.name}{" "}
                <span className="font-normal text-white/60">· {eng.location}</span>
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-white/70">
                <a
                  href={`mailto:${eng.email}`}
                  className="inline-flex items-center gap-1.5 hover:text-gold"
                  dir="ltr"
                >
                  <Mail aria-hidden className="h-3.5 w-3.5 text-gold" />
                  {eng.email}
                </a>
                <a
                  href={eng.phoneHref}
                  className="inline-flex items-center gap-1.5 hover:text-gold"
                  dir="ltr"
                >
                  <Phone aria-hidden className="h-3.5 w-3.5 text-gold" />
                  {eng.phoneDisplay}
                </a>
                <a
                  href={eng.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-emerald-400"
                  dir="ltr"
                >
                  <MessageCircle aria-hidden className="h-3.5 w-3.5 text-emerald-400" />
                  WhatsApp
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={eng.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 text-xs font-medium text-white/85 hover:border-gold hover:text-gold"
              >
                <svg aria-hidden viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
                  <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.16c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                </svg>
                <span>GitHub</span>
              </a>
              <a
                href={eng.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 text-xs font-medium text-white/85 hover:border-gold hover:text-gold"
              >
                <svg aria-hidden viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
                  <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.64h.05c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.58c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.95V21h-4V9Z" />
                </svg>
                <span>LinkedIn</span>
              </a>
              <Link
                href={`/${locale}/cv`}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gold px-4 text-xs font-semibold text-navy hover:bg-[#d4b36f]"
              >
                <FileUser aria-hidden className="h-3.5 w-3.5" />
                <span>View Engineer CV</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-center text-xs text-white/50 sm:flex-row sm:text-start">
          <span>{dict.footer.rights}</span>
          <span className="text-white/60">{site.legalName}</span>
        </div>
      </div>
    </footer>
  );
}
