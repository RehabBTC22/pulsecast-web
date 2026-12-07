import { siteConfig } from "@/config/site";
import { LogoMark } from "./Logo";
import { CaCapsule } from "./CaCapsule";
import { Socials } from "./Socials";
import { WalletButton } from "./WalletButton";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.05] bg-obsidian/55 shadow-[0_1px_0_rgba(0,242,254,0.06),0_10px_40px_-20px_rgba(0,0,0,0.8)] backdrop-blur-[24px]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <a href="#top" className="flex min-w-0 items-center gap-2.5">
          <LogoMark className="h-9 w-9" rounded="rounded-full" priority />
          <span className="hidden text-[15px] font-extrabold tracking-tight text-white min-[420px]:inline">
            {siteConfig.shortName}
            <span className="text-gradient"> AI</span>
          </span>
          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-bold tracking-widest text-emerald-300 sm:inline-flex">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            LIVE STUDIO
          </span>
        </a>

        <div className="hidden min-w-0 lg:block">
          <CaCapsule />
        </div>

        <div className="flex items-center gap-2">
          <Socials className="hidden md:flex" />
          <WalletButton />
        </div>
      </div>
      <div className="flex justify-center border-t border-white/[0.04] px-3 py-2 lg:hidden">
        <CaCapsule className="max-w-full" />
      </div>
    </header>
  );
}
