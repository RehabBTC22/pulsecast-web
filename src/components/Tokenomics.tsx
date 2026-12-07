import { ArrowRight, Cpu, Flame, Rocket, Wallet } from "lucide-react";
import { isValidSolanaAddress, siteConfig } from "@/config/site";
import { CopyField } from "./CopyField";
import { LogoMark } from "./Logo";
import { SectionHeading } from "./Section";

const STEPS = [
  {
    Icon: Rocket,
    title: "100% Fair Launch on Pump.fun",
    body: "No presale, no VC round, 0% team allocation. Everyone enters on the same bonding curve.",
    chips: ["0% team", "No presale", "Bonding curve"],
  },
  {
    Icon: Wallet,
    title: "Creator fees & Pro licence revenue",
    body: "Pump.fun creator rewards plus revenue from Syndicate API & partner licences flow to one public treasury.",
    chips: ["Creator fees", "API licences", "Public wallet"],
  },
  {
    Icon: Flame,
    title: "AI infra + public Buyback & Burn",
    body: `Treasury covers AI infrastructure; the surplus buys back and burns ${siteConfig.ticker} — verifiable on-chain.`,
    chips: ["AI infra", "Buyback", "Burn"],
  },
];

/** Flowing neon link between two network nodes (horizontal on desktop, vertical on mobile). */
function Connector() {
  return (
    <div className="relative flex items-center justify-center py-1 lg:px-1 lg:py-0" aria-hidden>
      <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-[linear-gradient(180deg,transparent,#00f2fe,#4f46e5,#7c3aed,transparent)] bg-[length:100%_200%] opacity-70 animate-flow lg:left-0 lg:top-1/2 lg:h-px lg:w-full lg:-translate-y-1/2 lg:translate-x-0 lg:bg-[linear-gradient(90deg,transparent,#00f2fe,#4f46e5,#7c3aed,transparent)] lg:bg-[length:200%_100%]" />
      <div className="glass relative grid h-10 w-10 place-items-center rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_0_24px_-6px_rgba(0,242,254,0.7)]">
        <ArrowRight className="h-4 w-4 rotate-90 text-cyan lg:rotate-0" />
      </div>
    </div>
  );
}

export function Tokenomics() {
  const treasury = siteConfig.treasuryAddress;
  return (
    <section id="tokenomics" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeading
        eyebrow="TOKENOMICS"
        title={
          <>
            The on-chain <span className="text-gradient">flywheel</span>
          </>
        }
        sub="Transparent by design: product usage funds infrastructure and a public buyback."
      />

      <div className="relative">
        <div aria-hidden className="pointer-events-none absolute inset-x-10 top-1/2 -z-10 h-40 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(0,242,254,0.12),rgba(124,58,237,0.12)_45%,transparent_70%)] blur-2xl" />
        <div className="grid items-stretch gap-3 lg:grid-cols-[1fr_72px_1fr_72px_1fr] lg:gap-0">
          {STEPS.map(({ Icon, title, body, chips }, i) => (
            <div key={title} className="contents">
              <div className="glass glass-hover relative flex flex-col rounded-[28px] p-6">
                <div className="flex items-center justify-between">
                  <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-cyan/70 via-indigo/70 to-violet/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_0_24px_-6px_rgba(0,242,254,0.6)]">
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <span className="font-mono text-xs text-white/30">NODE 0{i + 1}</span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-white">{title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-white/60">{body}</p>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {chips.map((c) => (
                    <span
                      key={c}
                      className="rounded-full border border-white/[0.06] border-t-white/[0.12] bg-ink/50 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wide text-cyan/80"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
              {i < STEPS.length - 1 && <Connector />}
            </div>
          ))}
        </div>
      </div>

      <div className="glass glass-hover mt-8 flex flex-col items-start gap-4 rounded-[28px] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-3">
          <LogoMark className="h-11 w-11" rounded="rounded-full" sizes="44px" />
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Cpu className="h-4 w-4 text-cyan" /> Public Treasury wallet
            </div>
            <div className="text-xs text-white/50">Every buyback & burn is traceable on Solscan.</div>
          </div>
        </div>
        {isValidSolanaAddress(treasury) ? (
          <CopyField value={treasury} label="TREASURY" className="w-full sm:w-auto" />
        ) : (
          <span className="rounded-full border border-white/[0.07] border-t-white/[0.14] bg-ink/50 px-4 py-2 font-mono text-xs text-white/50">
            Published at launch
          </span>
        )}
      </div>
    </section>
  );
}
