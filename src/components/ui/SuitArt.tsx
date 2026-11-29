import { useId } from "react";

interface SuitArtProps {
  colour: string;
  /** Adds a waistcoat to hint at a 3-piece option. */
  threePiece?: boolean;
  className?: string;
  label?: string;
}

/** Stylised front view of a two/three-piece suit, filled with the selected colourway. */
export function SuitArt({ colour, threePiece = false, className, label }: SuitArtProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 240 330"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`sheen-${uid}`} x1="40" y1="40" x2="200" y2="320" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff" stopOpacity=".2" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".22" />
        </linearGradient>
        <filter id={`shadow-${uid}`} x="-20%" y="-10%" width="140%" height="130%">
          <feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#122338" floodOpacity=".28" />
        </filter>
      </defs>
      <g filter={`url(#shadow-${uid})`}>
        {/* trousers */}
        <path d="M82 206h76l7 118h-42l-3-92-3 92H75z" fill={colour} />
        <path d="M82 206h76l7 118h-42l-3-92-3 92H75z" fill={`url(#sheen-${uid})`} />
        {/* jacket */}
        <path
          d="M120 36 94 46 66 60c-14 7-20 20-22 44l-6 90 28 2 8-70 2 96h88l2-96 8 70 28-2-6-90c-2-24-8-37-22-44l-28-14z"
          fill={colour}
        />
        <path
          d="M120 36 94 46 66 60c-14 7-20 20-22 44l-6 90 28 2 8-70 2 96h88l2-96 8 70 28-2-6-90c-2-24-8-37-22-44l-28-14z"
          fill={`url(#sheen-${uid})`}
        />
      </g>
      {/* shirt + waistcoat + tie */}
      <path d="M120 40 100 48l20 96 20-96z" fill="#F7F8FA" />
      {threePiece ? (
        <path d="M104 62 120 150l16-88-16 38z" fill={colour} stroke="#000" strokeOpacity=".3" strokeWidth="1" />
      ) : null}
      <path d="M116 54h8l3 34-7 40-7-40z" fill="#C8A45D" />
      <path d="M116 54h8l-1 6h-6z" fill="#8A6B2C" />
      {/* lapels */}
      <path d="M94 46 120 152l-22-4-18-52z" fill="#fff" fillOpacity=".07" stroke="#000" strokeOpacity=".35" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="m146 46-26 106 22-4 18-52z" fill="#fff" fillOpacity=".07" stroke="#000" strokeOpacity=".35" strokeWidth="1.2" strokeLinejoin="round" />
      {/* front edge, buttons, pockets */}
      <path d="M120 152v66" stroke="#000" strokeOpacity=".35" strokeWidth="1.2" />
      <circle cx="115" cy="176" r="2.4" fill="#000" fillOpacity=".55" />
      <circle cx="115" cy="198" r="2.4" fill="#000" fillOpacity=".55" />
      <path d="M86 186h24M130 186h24" stroke="#000" strokeOpacity=".3" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M142 80h12" stroke="#fff" strokeOpacity=".5" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
