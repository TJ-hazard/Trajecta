import Hero from "@/components/landing/Hero";
import ModelSection from "@/components/landing/ModelSection";
import Navbar from "@/components/landing/Navbar";
import { CallToAction, Features, Footer, GradingScale, HowItWorks, Problem } from "@/components/landing/Sections";
import WarmUp from "@/components/landing/WarmUp";
import { getLandingData } from "@/lib/landing";

// Pre-rendered, refreshed at most hourly (live example + model stats come from the API)
export const revalidate = 3600;

export default async function LandingPage() {
  const { model, hero } = await getLandingData();

  return (
    <>
      <WarmUp />
      <Navbar />
      <main>
        <Hero example={hero} />
        <Problem />
        <HowItWorks />
        <Features />
        <ModelSection model={model} />
        <GradingScale />
        <CallToAction />
      </main>
      <Footer />
    </>
  );
}
