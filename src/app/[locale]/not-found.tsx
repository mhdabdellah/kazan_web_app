import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-navy px-6 text-center text-white">
      <div>
        <p className="font-display text-7xl text-gold">404</p>
        <p className="mt-4 text-white/70">This page could not be found.</p>
        <Link
          href="/"
          className="mt-8 inline-block rounded-full bg-gold px-6 py-3 text-sm font-semibold text-navy"
        >
          KAZAN Menswear
        </Link>
      </div>
    </main>
  );
}
