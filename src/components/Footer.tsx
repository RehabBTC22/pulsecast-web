import { siteConfig } from "@/config/site";
import { LogoMark } from "./Logo";
import { Socials } from "./Socials";
import { CaCapsule } from "./CaCapsule";

export function Footer() {
  return (
    <footer className="relative mt-10 border-t border-white/[0.05] bg-ink/40 shadow-[0_-1px_0_rgba(0,242,254,0.06)] backdrop-blur-[24px]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-3">
            <LogoMark className="h-11 w-11" rounded="rounded-full" />
            <div>
              <div className="font-extrabold text-white">{siteConfig.name}</div>
              <div className="font-mono text-xs text-white/40">
                {siteConfig.ticker} · {siteConfig.network}
              </div>
            </div>
          </div>
          <CaCapsule className="max-w-full" />
          <Socials dex />
        </div>
        <p className="mx-auto mt-10 max-w-4xl text-center text-[11px] leading-relaxed text-white/35">
          <b className="text-white/50">Risk disclaimer:</b> {siteConfig.ticker} is a community utility token with no
          intrinsic value or expectation of financial return. Nothing on this site is financial, investment, legal or tax
          advice. Crypto assets are highly volatile — you can lose your entire investment. AI-generated content may be
          inaccurate; review before publishing. Always verify the contract address through official channels and comply
          with the laws of your jurisdiction.
        </p>
        <p className="mt-6 text-center font-mono text-[11px] text-white/30">
          © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
