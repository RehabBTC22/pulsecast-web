import { Check, Compass, Crown, Gem } from "lucide-react";
import { siteConfig } from "@/config/site";
import { SectionHeading } from "./Section";

const n = (v: number) => v.toLocaleString("en-US");

const TIERS = [
  {
    name: "Explorer",
    Icon: Compass,
    req: "Free — no wallet",
    features: [
      "Instant in-browser demo",
      `${siteConfig.freeDailyLimit} generations per day`,
      "Base card themes (HD, watermarked)",
      "Alpha Anchor & Calm Analyst voices",
    ],
    featured: false,
  },
  {
    name: "Pro Creator",
    Icon: Gem,
    req: `Hold ${n(siteConfig.gates.pro)}+ ${siteConfig.ticker}`,
    features: [
      "Unlimited generations",
      "Watermark-free 4K PNG export",
      "All AI voice profiles",
      "Premium Gold & Neon card themes",
    ],
    featured: true,
  },
  {
    name: "Alpha Syndicate",
    Icon: Crown,
    req: `Hold ${n(siteConfig.gates.syndicate)}+ ${siteConfig.ticker}`,
    features: [
      "Everything in Pro Creator",
      "Custom brand logo on cards",
      "Early access to new AI modules",
      "Private API access",
    ],
    featured: false,
  },
];

export function Tiers() {
  return (
    <section id="access" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeading
        eyebrow={`${siteConfig.ticker} UTILITY`}
        title="Token-gated access tiers"
        sub="Connect Phantom or Solflare — your balance is checked on-chain in real time. No subscriptions, no signups."
      />
      <div className="grid gap-5 md:grid-cols-3">
        {TIERS.map(({ name, Icon, req, features, featured }) => (
          <div
            key={name}
            className={`glass glass-hover relative flex flex-col rounded-3xl p-6 sm:p-7 ${
              featured
                ? "border-violet/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_0_0_1px_rgba(124,58,237,0.35),0_0_60px_-10px_rgba(124,58,237,0.7)] md:-translate-y-3"
                : ""
            }`}
          >
            {featured && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-violet to-cyan px-3 py-1 text-[10px] font-bold tracking-widest text-white">
                MOST POPULAR
              </div>
            )}
            <div
              className={`grid h-11 w-11 place-items-center rounded-2xl ${
                featured ? "bg-gradient-to-br from-violet to-cyan" : "border border-white/10 bg-white/[0.05]"
              }`}
            >
              <Icon className="h-5 w-5 text-white" />
            </div>
            <h3 className="mt-5 text-xl font-extrabold text-white">{name}</h3>
            <div className="mt-1 font-mono text-sm text-cyan">{req}</div>
            <ul className="mt-6 space-y-3 text-sm text-white/75">
              {features.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <Check className={`mt-0.5 h-4 w-4 shrink-0 ${featured ? "text-violet-300" : "text-emerald-400"}`} />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
