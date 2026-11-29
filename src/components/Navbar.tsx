"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useCallback, useState, useSyncExternalStore } from "react";
import { LanguageDropdown } from "./LanguageSwitcher";
import { useLocale } from "./LocaleProvider";
import { Logo } from "./ui/Logo";

const subscribeScroll = (cb: () => void) => {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
};
const getScrolled = () => window.scrollY > 24;
const getScrolledServer = () => false;

export function Navbar() {
  const { locale, dict } = useLocale();
  const scrolled = useSyncExternalStore(subscribeScroll, getScrolled, getScrolledServer);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const links = [
    { href: "#collections", label: dict.nav.collections },
    { href: "#climate", label: dict.nav.climate },
    { href: "#specs", label: dict.nav.specs },
    { href: "#logistics", label: dict.nav.logistics },
    { href: "#rfq", label: dict.nav.quote },
  ];

  const solid = scrolled || menuOpen;

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:text-navy"
      >
        {dict.common.skipToContent}
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          solid
            ? "border-b border-line bg-white/90 shadow-soft backdrop-blur-xl"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <nav
          aria-label="Primary"
          className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8"
        >
          <a href={`/${locale}`} aria-label={dict.nav.home} className="shrink-0">
            <Logo tone={solid ? "dark" : "light"} />
          </a>

          <ul className="hidden items-center gap-1 xl:flex">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                    solid ? "text-charcoal hover:text-gold-deep" : "text-white/85 hover:text-gold"
                  }`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2.5">
            <LanguageDropdown tone={solid ? "dark" : "light"} />
            <a
              href="#rfq"
              className="hidden h-10 items-center rounded-full bg-gold px-5 text-sm font-semibold text-navy shadow-[0_6px_20px_-8px_rgb(200_164_93/0.9)] transition-all hover:-translate-y-0.5 hover:bg-[#d4b36f] sm:inline-flex"
            >
              {dict.nav.cta}
            </a>
            <button
              type="button"
              aria-label={menuOpen ? dict.nav.closeMenu : dict.nav.openMenu}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((v) => !v)}
              className={`inline-grid h-10 w-10 place-items-center rounded-full border transition-colors xl:hidden ${
                solid ? "border-line text-navy" : "border-white/25 text-white"
              }`}
            >
              {menuOpen ? <X aria-hidden className="h-5 w-5" /> : <Menu aria-hidden className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {menuOpen ? (
            <motion.div
              id="mobile-menu"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden border-t border-line bg-white xl:hidden"
            >
              <ul className="mx-auto max-w-7xl px-5 py-4 sm:px-8">
                {links.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={closeMenu}
                      className="block border-b border-line/70 py-3.5 text-base font-medium text-navy"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
                <li className="pt-4 sm:hidden">
                  <a
                    href="#rfq"
                    onClick={closeMenu}
                    className="flex h-12 items-center justify-center rounded-full bg-gold text-sm font-semibold text-navy"
                  >
                    {dict.nav.cta}
                  </a>
                </li>
              </ul>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>
    </>
  );
}
