import { siteConfig, buyUrl } from "@/config/site";
import { DexIcon, PumpIcon, TelegramIcon, XIcon } from "./BrandIcons";

export function Socials({ dex = false, className = "" }: { dex?: boolean; className?: string }) {
  const items = [
    { href: siteConfig.links.x, label: "X / Twitter", Icon: XIcon },
    { href: siteConfig.links.telegram, label: "Telegram", Icon: TelegramIcon },
    { href: buyUrl(), label: "Pump.fun", Icon: PumpIcon },
    ...(dex ? [{ href: siteConfig.links.dexscreener, label: "DexScreener", Icon: DexIcon }] : []),
  ];
  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      {items.map(({ href, label, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.06] border-t-white/[0.12] bg-ink/40 text-white/70 backdrop-blur-xl transition hover:border-cyan/40 hover:bg-cyan/[0.06] hover:text-white hover:shadow-[0_0_18px_-6px_rgba(0,242,254,0.6)]"
        >
          <Icon />
        </a>
      ))}
    </div>
  );
}
