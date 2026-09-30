import Hero from "@/components/landing/Hero";
import ModelSection from "@/components/landing/ModelSection";
import Navbar from "@/components/landing/Navbar";
import {
  CallToAction,
  Footer,
  HowItWorks,
  Personas,
  Problem,
  Roles,
  TrustStrip,
  Workflow,
} from "@/components/landing/Sections";
import WarmUp from "@/components/landing/WarmUp";
import { getLandingData } from "@/lib/landing";

// Pre-rendered, refreshed at most hourly (live example, personas and model stats come from the API)
export const revalidate = 3600;

export default async function LandingPage() {
  const { model, hero, personas } = await getLandingData();

  return (
    <>
      <WarmUp />
      <Navbar />
      <main>
        <Hero example={hero} highThreshold={model?.thresholds.high} />
        <TrustStrip model={model} />
        <Problem />
        <HowItWorks />
        <Roles />
        <ModelSection model={model} />
        <Workflow example={hero} />
        <Personas personas={personas} />
        <CallToAction />
      </main>
      <Footer />
    </>
  );
}
