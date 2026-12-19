import { Navbar } from "@/components/site/Navbar";
import { Contact } from "@/components/site/Contact";
import { GoogleMapLocation } from "@/components/site/GoogleMapLocation";
import { Footer } from "@/components/site/Footer";
import { SEO } from "@/components/SEO";

export default function Iletisim() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pt-28 lg:pt-32">
      <SEO
        title="İletişim, Adres & Hızlı Arıza Hattı | Stil Asansör — Çukurova / Adana"
        description="Stil Asansör iletişim bilgileri: Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana. Tel: +90 (322) 224 16 16 • WhatsApp: 0544 675 16 51 • info@stilasansor.com.tr"
        canonicalPath="/iletisim"
        schemaType="ContactPage"
        breadcrumbs={[{ name: "İletişim", path: "/iletisim" }]}
      />
      <Navbar />
      <section className="py-12 border-b border-slate-200 bg-gradient-to-b from-sky-50 via-white to-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <span className="inline-block font-display text-xs uppercase tracking-[0.14em] text-sky-700 font-bold bg-sky-100/80 px-3.5 py-1.5 rounded-full border border-sky-200 mb-3">
            İletişim, Kuyu Keşfi &amp; Hızlı Arıza Servisi
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.025em] text-slate-900">
            Bize <span className="text-gradient">Ulaşın</span>
          </h1>
          <p className="geo-summary mt-3 text-slate-600 max-w-2xl text-sm sm:text-base">
            Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana • Tel: +90 (322) 224 16 16 • WhatsApp: 0544 675 16 51
          </p>
        </div>
      </section>
      <Contact />
      <GoogleMapLocation />
      <Footer />
    </main>
  );
}
