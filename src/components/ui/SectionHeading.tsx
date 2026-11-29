import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  tone?: "light" | "dark";
  align?: "start" | "center";
  children?: ReactNode;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  tone = "light",
  align = "start",
}: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <Reveal className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl text-start"}>
      <p
        className={`eyebrow inline-flex items-center gap-3 ${dark ? "text-gold" : "text-gold-deep"}`}
      >
        <span aria-hidden className={`h-px w-8 ${dark ? "bg-gold" : "bg-gold-deep"}`} />
        {eyebrow}
      </p>
      <h2
        className={`mt-4 font-display text-4xl leading-[1.12] text-balance sm:text-5xl ${
          dark ? "text-white" : "text-navy"
        }`}
      >
        {title}
      </h2>
      {subtitle ? (
        <p className={`mt-5 text-base leading-relaxed sm:text-lg ${dark ? "text-white/70" : "text-slate"}`}>
          {subtitle}
        </p>
      ) : null}
    </Reveal>
  );
}
