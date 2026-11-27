import { Navbar } from "@/components/site/Navbar";
import { Hero } from "@/components/site/Hero";
import { TrustCertifications } from "@/components/site/TrustCertifications";
import { Stats } from "@/components/site/Stats";
import { Services } from "@/components/site/Services";
import { WhyStillAsansor } from "@/components/site/WhyStillAsansor";
import { ProductionTech } from "@/components/site/ProductionTech";
import { QualityProcessFlow } from "@/components/site/QualityProcessFlow";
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
        description="Stil Asansör; Adana, Mersin, Osmaniye, Hatay, Niğde ve Kayseri'de asansör montajı, bakım, onarım ve modernizasyon çözümleri. Teklif alın."
        canonicalPath="/"
        keywords={[
          "stil asansör",
          "adana asansör firmaları",
          "adana asansör bakım",
          "adana asansör servisi",
          "adana asansör montajı",
          "adana asansör tamiri",
          "adana asansör fiyatları",
          "yeşil etiket asansör revizyon",
          "mrl dişlisiz yolcu asansörü",
          "mersin osmaniye hatay asansör",
        ]}
        faqs={HOME_GEO_FAQS}
      />
      <Navbar />
      <Hero />
      <TrustCertifications />
      <Stats />
      <Services />
      <WhyStillAsansor />
      <ProductionTech />
      <QualityProcessFlow />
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
