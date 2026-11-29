"use client";

import { Check, ChevronDown, Globe } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LOCALE_COOKIE, localeMeta, locales, type Locale } from "@/lib/i18n";
import { useLocale } from "./LocaleProvider";

/** Swaps the locale segment of the current URL, keeps the #section, and remembers the choice. */
function useSwitchLocale() {
  const pathname = usePathname();
  const router = useRouter();
  return useCallback(
    (next: Locale) => {
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
      const rest = pathname.split("/").slice(2).join("/");
      router.push(`/${next}${rest ? `/${rest}` : ""}${window.location.hash}`);
    },
    [pathname, router],
  );
}

export function LanguageDropdown({ tone = "dark" }: { tone?: "light" | "dark" }) {
  const { locale, dict } = useLocale();
  const switchLocale = useSwitchLocale();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    rootRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus();
  }, [open]);

  const onListKey = (event: KeyboardEvent<HTMLUListElement>) => {
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="option"]'));
    const index = items.indexOf(document.activeElement as HTMLElement);
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      items[(index + 1) % items.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      items[(index - 1 + items.length) % items.length]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  const triggerTone =
    tone === "light"
      ? "border-white/25 text-white hover:border-gold hover:text-gold"
      : "border-line bg-white text-navy hover:border-gold-deep";

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${dict.common.language}: ${localeMeta[locale].english}`}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors ${triggerTone}`}
      >
        <Globe aria-hidden className="h-4 w-4" />
        <span>{localeMeta[locale].short}</span>
        <ChevronDown
          aria-hidden
          className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.ul
            id={listId}
            role="listbox"
            aria-label={dict.common.language}
            onKeyDown={onListKey}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute end-0 top-[calc(100%+0.5rem)] z-50 w-56 overflow-hidden rounded-2xl border border-line bg-white p-1.5 shadow-lift"
          >
            {locales.map((code) => {
              const active = code === locale;
              return (
                <li
                  key={code}
                  role="option"
                  aria-selected={active}
                  tabIndex={-1}
                  lang={code}
                  onClick={() => {
                    setOpen(false);
                    if (!active) switchLocale(code);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setOpen(false);
                      if (!active) switchLocale(code);
                    }
                  }}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm text-charcoal outline-none transition-colors hover:bg-canvas focus-visible:bg-canvas ${
                    active ? "font-semibold" : ""
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="w-6 text-xs font-semibold text-slate">{localeMeta[code].short}</span>
                    {localeMeta[code].native}
                  </span>
                  {active ? <Check aria-hidden className="h-4 w-4 text-gold-deep" /> : null}
                </li>
              );
            })}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function LanguageList() {
  const { locale, dict } = useLocale();
  const switchLocale = useSwitchLocale();
  return (
    <ul className="flex flex-wrap gap-2" aria-label={dict.common.language}>
      {locales.map((code) => {
        const active = code === locale;
        return (
          <li key={code}>
            <button
              type="button"
              lang={code}
              aria-pressed={active}
              onClick={() => !active && switchLocale(code)}
              className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                active
                  ? "border-gold bg-gold text-navy font-semibold"
                  : "border-white/20 text-white/75 hover:border-gold hover:text-gold"
              }`}
            >
              {localeMeta[code].native}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
