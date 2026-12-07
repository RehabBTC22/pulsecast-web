import { Background } from "@/components/Background";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Studio } from "@/components/studio/Studio";
import { Tiers } from "@/components/Tiers";
import { Tokenomics } from "@/components/Tokenomics";
import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Background />
      <Header />
      <main>
        <Hero />
        <Studio />
        <Tiers />
        <Tokenomics />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
