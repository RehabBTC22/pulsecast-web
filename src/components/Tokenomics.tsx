import { ArrowRight, Cpu, Flame, Rocket, Wallet } from "lucide-react";
import { isValidSolanaAddress, siteConfig } from "@/config/site";
import { CopyField } from "./CopyField";
import { SectionHeading } from "./Section";

const STEPS = [
  {
    Icon: Rocket,
    title: "100% Fair Launch on Pump.fun",
    body: "No presale, no VC round, 0% team allocation. Everyone enters on the same bonding curve.",
  },
  {
    Icon: Wallet,
    title: "Creator fees & Pro licence revenue",
    body: "Pump.fun creator rewards plus revenue from Syndicate API & partner licences flow to one public treasury.",
  },
  {
    Icon: Flame,
    title: "AI infra + public Buyback & Burn",
    body: "Treasury covers AI infrastructure; the surplus buys back and burns $PULSE — verifiable on-chain.",
  },
];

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

      <div className="grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
        {STEPS.map(({ Icon, title, body }, i) => (
          <div key={title} className="contents">
            <div className="glass glass-hover relative rounded-3xl p-6">
              <div className="flex items-center justify-between">
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-violet/70 to-cyan/60">
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <span className="font-mono text-xs text-white/30">0{i + 1}</span>
              </div>
              <h3 className="mt-5 text-lg font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/60">{body}</p>
            </div>
            {i < STEPS.length - 1 && (
              <div className="flex items-center justify-center text-cyan/70">
                <ArrowRight className="h-6 w-6 rotate-90 lg:rotate-0" />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="glass mt-8 flex flex-col items-start gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-3">
          <Cpu className="h-5 w-5 text-cyan" />
          <div>
            <div className="text-sm font-bold text-white">Public Treasury wallet</div>
            <div className="text-xs text-white/50">Every buyback & burn is traceable on Solscan.</div>
          </div>
        </div>
        {isValidSolanaAddress(treasury) ? (
          <CopyField value={treasury} label="TREASURY" className="w-full sm:w-auto" />
        ) : (
          <span className="rounded-full border border-white/10 bg-black/30 px-4 py-2 font-mono text-xs text-white/50">
            Published at launch
          </span>
        )}
      </div>
    </section>
  );
}
