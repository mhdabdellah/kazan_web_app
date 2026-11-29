interface LogoProps {
  tone?: "light" | "dark";
  className?: string;
}

/** KAZAN Menswear mark: gold-ringed monogram + wordmark. `tone` is the text colour family. */
export function Logo({ tone = "dark", className = "" }: LogoProps) {
  const text = tone === "light" ? "text-white" : "text-navy";
  const sub = tone === "light" ? "text-white/60" : "text-slate";
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        aria-hidden
        viewBox="0 0 40 40"
        className="h-10 w-10 shrink-0"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="1" y="1" width="38" height="38" rx="10" fill="#122338" stroke="#C8A45D" strokeWidth="1.5" />
        <path d="M13 11v18M13 20l10-9M16.5 17.5 24 29" stroke="#C8A45D" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M27 11v18" stroke="#C8A45D" strokeOpacity=".35" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
      <span className="flex flex-col leading-none" dir="ltr">
        <span className={`brand-tracking font-display text-[1.35rem] font-semibold tracking-[0.28em] ${text}`}>
          KAZAN
        </span>
        <span className={`brand-tracking mt-1.5 text-[0.58rem] font-medium uppercase tracking-[0.3em] ${sub}`}>
          Menswear · Made in Türkiye
        </span>
      </span>
    </span>
  );
}
