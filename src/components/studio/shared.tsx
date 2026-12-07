"use client";

import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import { siteConfig } from "@/config/site";

export function Label({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-white/60">
      <span>{children}</span>
      {hint && <span className="font-mono text-white/40">{hint}</span>}
    </div>
  );
}

export function LimitNotice() {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-100">
      <Lock className="mt-0.5 h-4 w-4 shrink-0" />
      <span>
        Daily free limit reached ({siteConfig.freeDailyLimit}/day). Connect a wallet holding{" "}
        <b className="font-mono">{siteConfig.gates.pro.toLocaleString("en-US")}+ {siteConfig.ticker}</b> for unlimited
        Pro access — or come back tomorrow.
      </span>
    </div>
  );
}

export function ProBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-amber-300/25 to-fuchsia-400/25 px-1.5 py-0.5 text-[9px] font-bold tracking-widest text-amber-200">
      <Lock className="h-2.5 w-2.5" /> PRO
    </span>
  );
}

export const primaryBtn =
  "btn-plasma inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60";

export const ghostBtn =
  "inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-white/[0.06] border-t-white/[0.12] bg-ink/50 px-4 py-3 text-sm font-semibold text-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl transition hover:border-cyan/35 hover:bg-cyan/[0.05] hover:shadow-[0_0_24px_-8px_rgba(0,242,254,0.5)] disabled:cursor-not-allowed disabled:opacity-40";
