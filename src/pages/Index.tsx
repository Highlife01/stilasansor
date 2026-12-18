import { Navbar } from "@/components/site/Navbar";
import { Hero } from "@/components/site/Hero";
import { Stats } from "@/components/site/Stats";
import { Services } from "@/components/site/Services";
import { QualityProcessFlow } from "@/components/site/QualityProcessFlow";
import { ElevatorConfiguratorSection } from "@/components/site/ElevatorConfiguratorSection";
import { Projects } from "@/components/site/Projects";
import { Testimonials } from "@/components/site/Testimonials";
import { SeoGeoFaqSection, HOME_GEO_FAQS } from "@/components/site/SeoGeoFaqSection";
import { Contact } from "@/components/site/Contact";
import { GoogleMapLocation } from "@/components/site/GoogleMapLocation";
import { Footer } from "@/components/site/Footer";
import { FloatingWhatsApp } from "@/components/site/FloatingWhatsApp";
import { SEO } from "@/components/SEO";

const Index = () => {
  return (
    <main className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <SEO
        title="Stil Asansör | Adana Asansör Montaj, Bakım ve Servis"
        description="Stil Asansör; Adana, Mersin, Osmaniye, Hatay, Gaziantep, Niğde ve Kayseri'de asansör montajı, bakım, onarım ve modernizasyon çözümleri. Teklif alın."
        canonicalPath="/"
        keywords={[
          "stil asansör",
          "adana asansör firmaları",
          "adana asansör bakım",
          "adana asansör servisi",
          "adana asansör montajı",
          "adana asansör tamiri",
          "adana asansör fiyatları",
          "mersin asansör bakım servisi",
          "yeşil etiket asansör revizyon",
          "osmaniye hatay gaziantep niğde kayseri asansör",
        ]}
        faqs={HOME_GEO_FAQS}
      />
      <Navbar />
      <Hero />
      <Stats />
      <Services />
      <QualityProcessFlow />
      <ElevatorConfiguratorSection />
      <Projects />
      <Testimonials />
      <SeoGeoFaqSection />
      <Contact />
      <GoogleMapLocation />
      <Footer />
      <FloatingWhatsApp />
    </main>
  );
};

export default Index;
