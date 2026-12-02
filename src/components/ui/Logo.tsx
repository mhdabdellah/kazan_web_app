interface LogoProps {
  tone?: "light" | "dark";
  className?: string;
}

/** KAZAN Menswear official shield & needle crest + wordmark. `tone` is the text colour family. */
export function Logo({ tone = "dark", className = "" }: LogoProps) {
  const text = tone === "light" ? "text-white" : "text-navy";
  const sub = tone === "light" ? "text-gold" : "text-gold-deep";
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#122338] p-1 shadow-sm ring-1 ring-gold/50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/kazan-shield-logo.svg"
          alt=""
          aria-hidden
          className="h-full w-full object-contain"
        />
      </span>
      <span className="flex flex-col leading-none" dir="ltr">
        <span className={`brand-tracking font-display text-[1.35rem] font-semibold tracking-[0.28em] ${text}`}>
          KAZAN
        </span>
        <span className={`brand-tracking mt-1.5 text-[0.58rem] font-semibold uppercase tracking-[0.28em] ${sub}`}>
          Menswear · Made in Türkiye
        </span>
      </span>
    </span>
  );
}
