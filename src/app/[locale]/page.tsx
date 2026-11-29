import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { CatalogSection } from "@/components/CatalogSection";
import { ClimateAndPositioning } from "@/components/ClimateAndPositioning";
import { B2BSpecsAndHS } from "@/components/B2BSpecsAndHS";
import { LogisticsSection } from "@/components/LogisticsSection";
import { RFQCalculator } from "@/components/RFQCalculator";
import { Footer } from "@/components/Footer";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main id="main">
        <Hero />
        <CatalogSection />
        <ClimateAndPositioning />
        <B2BSpecsAndHS />
        <LogisticsSection />
        <RFQCalculator />
      </main>
      <Footer />
    </>
  );
}
