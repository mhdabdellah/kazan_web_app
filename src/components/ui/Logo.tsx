interface LogoProps {
  tone?: "light" | "dark";
  className?: string;
}

/** KAZAN Menswear official crest + wordmark. `tone` is the text colour family. */
export function Logo({ tone = "dark", className = "" }: LogoProps) {
  const text = tone === "light" ? "text-white" : "text-navy";
  const sub = tone === "light" ? "text-white/65" : "text-slate";
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-gold/70 bg-[#F7F6F2] p-0.5 shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/kazan-crest.png"
          alt=""
          aria-hidden
          className="h-full w-full object-contain"
        />
      </span>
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
