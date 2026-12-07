"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { copyText } from "@/lib/clipboard";
import { shortAddress } from "@/config/site";

/** Generic copyable address chip with "Copied!" feedback. */
export function CopyField({
  value,
  label,
  short = false,
  className = "",
}: {
  value: string;
  label?: string;
  short?: boolean;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const onCopy = async () => {
    if (await copyText(value)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };
  return (
    <button
      type="button"
      onClick={onCopy}
      className={`group inline-flex min-h-[40px] max-w-full items-center gap-2.5 rounded-full border border-white/[0.07] border-t-white/[0.14] bg-ink/50 px-3.5 py-2 text-left backdrop-blur-xl transition hover:border-cyan/40 hover:bg-cyan/[0.05] ${className}`}
      aria-label={`Copy ${label ?? "address"}`}
    >
      {label && (
        <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold tracking-widest text-white/70">
          {label}
        </span>
      )}
      <span className="truncate font-mono text-xs text-white/90 sm:text-[13px]">
        {short ? shortAddress(value, 6) : value}
      </span>
      <span className="ml-auto flex shrink-0 items-center gap-1 text-xs font-semibold text-cyan">
        {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
        <span className={copied ? "text-emerald-400" : "hidden sm:inline"}>{copied ? "Copied!" : "Copy"}</span>
      </span>
    </button>
  );
}
