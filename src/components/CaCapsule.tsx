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
        className={`shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_0_30px_-8px_rgba(0,242,254,0.5)] ${className}`}
      />
    );
  }
  return (
    <a
      href={buyUrl()}
      target="_blank"
      rel="noopener noreferrer"
      className={`relative inline-flex min-h-[40px] items-center gap-2 overflow-hidden rounded-full border border-cyan/25 border-t-cyan/40 bg-ink/50 px-3.5 py-2 text-[10px] font-bold tracking-[0.14em] text-cyan/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_30px_-8px_rgba(0,242,254,0.45),0_0_40px_-14px_rgba(124,58,237,0.6)] backdrop-blur-xl sm:text-[11px] ${className}`}
    >
      <Rocket className="h-3.5 w-3.5 shrink-0 text-cyan" />
      <span className="text-center leading-snug sm:whitespace-nowrap">LAUNCHING ON PUMP.FUN — CA COMING SOON</span>
    </a>
  );
}
