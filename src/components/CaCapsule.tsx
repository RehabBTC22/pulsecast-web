import { Rocket } from "lucide-react";
import { buyUrl, isCaLive, siteConfig } from "@/config/site";
import { CopyField } from "./CopyField";

/** Shows a copyable CA, or the pre-launch badge when no CA is configured. */
export function CaCapsule({ className = "" }: { className?: string }) {
  if (isCaLive()) {
    return (
      <CopyField
        value={siteConfig.contractAddress}
        label="CA"
        short
        className={`shadow-[0_0_30px_-8px_rgba(6,182,212,0.55)] ${className}`}
      />
    );
  }
  return (
    <a
      href={buyUrl()}
      target="_blank"
      rel="noopener noreferrer"
      className={`relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-violet/40 bg-violet/10 px-3.5 py-2 text-[10px] font-bold tracking-[0.14em] text-violet-200 shadow-[0_0_30px_-8px_rgba(124,58,237,0.7)] sm:text-[11px] ${className}`}
    >
      <Rocket className="h-3.5 w-3.5 shrink-0 text-cyan" />
      <span className="text-center leading-snug sm:whitespace-nowrap">LAUNCHING ON PUMP.FUN — CA COMING SOON</span>
    </a>
  );
}
