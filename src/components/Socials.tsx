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
          className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-white/70 transition hover:border-violet/50 hover:bg-violet/10 hover:text-white"
        >
          <Icon />
        </a>
      ))}
    </div>
  );
}
