"use client";

import { AlertCircle, ArrowRight, KeyRound, Lock, Mail, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";

const QUICK_ACCOUNTS = [
  {
    label: "Director (Super Admin)",
    name: "Mohamed Abdellahi Blal",
    email: "director@kazanmenswear.com",
    pass: "Kazan@2026!Dir",
  },
  {
    label: "Export Manager",
    name: "Zeeshan Haider",
    email: "export@kazanmenswear.com",
    pass: "Kazan@2026!Exp",
  },
  {
    label: "Warehouse Lead",
    name: "Abdul Kudus",
    email: "warehouse@kazanmenswear.com",
    pass: "Kazan@2026!Whs",
  },
  {
    label: "Tailoring Foreman",
    name: "Abdul Nafi",
    email: "production@kazanmenswear.com",
    pass: "Kazan@2026!Prd",
  },
];

export default function AdminLoginPage() {
  const router = useRouter();
  const { refreshUser } = useAdmin();
  const [email, setEmail] = useState("director@kazanmenswear.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Invalid credentials.");
        return;
      }
      await refreshUser();
      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#0F1E33] px-4 py-12 text-white">
      {/* Subtle storefront backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/kazan-storefront.jpg"
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.12]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0F1E33]/80 via-[#0F1E33]/90 to-[#091321]"
      />

      <div className="relative z-10 w-full max-w-md">
        <div className="rounded-3xl border border-white/15 bg-[#14243B]/95 p-7 shadow-2xl backdrop-blur-xl sm:p-9">
          {/* Crest + Title */}
          <div className="flex flex-col items-center text-center">
            <div className="grid h-20 w-20 place-items-center overflow-hidden rounded-2xl border border-[#C8A45D]/60 bg-[#122338] p-2 shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/kazan-shield-logo.svg"
                alt="KAZAN Menswear Official Crest"
                className="h-full w-full object-contain"
              />
            </div>
            <p className="mt-4 font-display text-2xl font-semibold tracking-[0.26em] text-white">
              KAZAN <span className="text-[#C8A45D]">ERP</span>
            </p>
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C8A45D]">
              Menswear · Made in Türkiye
            </p>
            <p className="mt-1 text-[11px] text-white/55">
              KAZAN Tekstil Sanayi ve Ticaret Limited Şirketi
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <label className="block text-xs font-semibold text-white/80">
              Work Email
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C8A45D]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="director@kazanmenswear.com"
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#0F1E33] pl-10 pr-3.5 text-sm text-white placeholder:text-white/35 focus:border-[#C8A45D] focus:outline-none"
                />
              </div>
            </label>

            <label className="block text-xs font-semibold text-white/80">
              Password
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C8A45D]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#0F1E33] pl-10 pr-3.5 text-sm text-white placeholder:text-white/35 focus:border-[#C8A45D] focus:outline-none"
                />
              </div>
            </label>

            {error ? (
              <div className="flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#C8A45D] text-sm font-semibold text-[#0F1E33] shadow-lg transition-colors hover:bg-[#d6b572] disabled:opacity-60"
            >
              <span>{loading ? "Authenticating..." : "Sign In to Export ERP"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick-Fill Default Role Buttons */}
          <div className="mt-6 border-t border-white/10 pt-5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#C8A45D]">
              <KeyRound className="h-3.5 w-3.5" />
              Default Accounts (Click to Autofill)
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {QUICK_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => {
                    setEmail(acc.email);
                    setPassword(acc.pass);
                    setError(null);
                  }}
                  className="rounded-xl border border-white/10 bg-[#0F1E33]/80 px-3 py-2 text-left transition-colors hover:border-[#C8A45D]/60"
                >
                  <p className="text-[11px] font-semibold text-white">{acc.label}</p>
                  <p className="truncate text-[10px] text-white/55">{acc.name}</p>
                </button>
              ))}
            </div>
          </div>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-white/45">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C8A45D]" />
            Protected by HMAC-SHA256 HttpOnly Session
          </p>
        </div>
      </div>
    </div>
  );
}
