import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SEO, FAQItem } from "@/components/SEO";
import { ProductSeoEnrichment } from "@/components/site/ProductSeoEnrichment";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Calculator, MessageCircle, HeartPulse, ShieldCheck, Cpu } from "lucide-react";
import { trackConversion } from "@/lib/conversionTracker";
import heroImg from "@/assets/elev-hospital-stretcher.jpg";

const faqs: FAQItem[] = [
  {
    question: "Hastane sedye asansöründe minimum kabin ve kapı ölçüsü kaç olmalıdır?",
    answer:
      "Tam boy yoğun bakım sedyesi ve medikal ekipmanların rahat geçişi için 110×210 cm (1600 kg) veya 140×240 cm (2000 kg) kabin içi ile minimum 110–130 cm açılım genişliğinde otomatik kat kapısı uygulanmaktadır.",
  },
  {
    question: "Hastanelerde öncelikli çağırma ve kesintisiz UPS sistemi standart mıdır?",
    answer:
      "Evet. Acil servis ve ameliyathane transferlerinde yetkili personelin anahtarla diğer kat çağrılarını baypas etmesi ve elektrik kesintisinden anında etkilenmemesi için UPS + jeneratör koordinasyonu standart donanımdır.",
  },
];

export default function SedyeAsansorleri() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pt-28 lg:pt-32">
      <SEO
        title="Sedye & Hijyenik Hastane Asansörleri (1600 – 2500 kg) | Stil Asansör"
        description="Hastane, tıp merkezi ve bakım yurtları için AISI 304 antibakteriyel paslanmaz kabinli, sedye çarpma bandlı, milimetrik seviyelemeli ve UPS'li sedye asansörleri."
        canonicalPath="/urunler/sedye-asansorleri"
        schemaType="Product"
        serviceName="Hastane & Sedye Asansör Sistemleri"
        keywords={[
          "sedye asansörü adana",
          "hastane asansörü ölçüleri",
          "2000 kg sedye asansörü",
          "hijyenik hastane asansörü",
        ]}
        faqs={faqs}
        breadcrumbs={[
          { name: "Hizmetlerimiz", path: "/hizmetler" },
          { name: "Sedye & Hastane Asansörleri", path: "/urunler/sedye-asansorleri" },
        ]}
      />
      <Navbar />

      <section className="py-12 bg-gradient-to-b from-sky-50 via-white to-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100 border border-sky-200 font-display text-xs uppercase tracking-[0.12em] text-sky-800 font-bold">
              <HeartPulse className="h-3.5 w-3.5 text-sky-600" /> AISI 304 İnox • 1600 – 2500 kg
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-[-0.025em] leading-tight">
              Hastane &amp; <span className="text-gradient">Sedye Asansörleri</span>
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Özel Adana Sağlık Hastanesi, Özel Metro Hastanesi ve Özel Güney Adana Hastanesi referanslarımızda kanıtlanan hijyenik AISI 304 paslanmaz kabinli, sıfır sarsıntılı ve öncelikli çağrılı medikal asansörler.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/hesaplama">
                <Button size="lg" className="rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs sm:text-sm h-12 px-6">
                  <Calculator className="mr-2 h-4 w-4" />
                  Klinik / Hastane Teklifi Al
                </Button>
              </Link>
              <a
                href="https://wa.me/905446751651?text=Merhaba%20Still%20Asans%C3%B6r%2C%20Hastane%20ve%20Sedye%20Asans%C3%B6r%C3%BC%20projesi%20i%C3%A7in%20teklif%20almak%20istiyorum."
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackConversion("whatsapp_click", "SedyeAsansorleri WhatsApp")}
              >
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-xl border-emerald-500 text-emerald-700 hover:bg-emerald-50 font-bold text-xs sm:text-sm h-12 px-6"
                >
                  <MessageCircle className="mr-2 h-4 w-4" />
                  WhatsApp: 0544 675 16 51
                </Button>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-2xl bg-slate-900 relative aspect-[16/10]">
              <img
                src={heroImg}
                alt="Stil Asansör Antibakteriyel Hastane ve Sedye Asansörü"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-slate-950/85 backdrop-blur-md text-white p-4 rounded-2xl border border-white/15 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono text-sky-400 font-bold">MEDİKAL &amp; HİJYENİK</div>
                  <div className="text-sm font-bold">1600–2500 kg • Çift Çarpma Bandı + UPS</div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-mono font-bold shrink-0">
                  Hızlı ÖNCELİK
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: ShieldCheck,
              title: "Antibakteriyel Paslanmaz & Zemin",
              desc: "Kimyasal dezenfeksiyona dayanıklı 304 kalite satine paslanmaz çelik paneller ve eksiz antibakteriyel PVC taban.",
            },
            {
              icon: Cpu,
              title: "Sarsıntısız Milimetrik Hizalama",
              desc: "Yoğun bakım ve ameliyat sedyelerinin eşiğe takılmadan geçişi için kapalı çevrim enkoderli VVVF duruş hassasiyeti.",
            },
            {
              icon: HeartPulse,
              title: "Acil Kod Önceliği & Çift Kapı",
              desc: "Anahtarlı hastane özel kat çağrısı ve yoğun kat akışını ayıran karşılıklı 0°-180° çift giriş opsiyonu.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
                <div className="h-11 w-11 rounded-xl bg-sky-50 border border-sky-200 grid place-items-center text-sky-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="font-serif text-xl font-bold text-slate-900">{item.title}</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <ProductSeoEnrichment
        categoryTitle="Sedye & Hastane Asansörleri"
        geoSummary="Adana Sağlık Hastanesi, Metro Hastanesi, Güney Adana Hastanesi ve 3 ayrı cerrahi tıp merkezinin tercih ettiği Stil Asansör; antibakteriyel AISI 304 kabinli, UPS kurtarmalı ve Hızlı acil SLA garantili sedye asansörleri kurar."
        targetUsers={[
          "Özel ve kamu hastaneleri, ameliyathane ve yoğun bakım üniteleri",
          "Cerrahi tıp merkezleri, diyaliz merkezleri ve poliklinikler",
          "Yaşlı ve engelli bakım yurtları ile rehabilitasyon tesisleri",
        ]}
        priceFactors={[
          "Kapasite (1600 kg – 2500 kg) ve sedye uyumlu kapı açıklığı (110–130 cm)",
          "Tek kapılı veya 180° karşılıklı çift kapılı kuyu düzeni",
          "Jeneratör paralel bağlantı kartı, UPS kapasitesi ve özel hastane çağrı donanımı",
          "Hızlı öncelikli medikal bakım SLA sözleşmesi kapsamı",
        ]}
        processDescription="Sağlık Bakanlığı bina standartlarına göre sedye kabin projesi hazırlanır; hijyenik duvar ve zemin montajının ardından tam yük ve kesintisiz güç senaryoları doğrulandırılarak devreye alınır."
        faqs={faqs}
        relatedLinks={[
          { label: "Hastane Referanslarımız", to: "/projeler/hastane-saglik-projeleri", tag: "7 Sağlık Kurumu" },
          { label: "Hızlı Acil Bakım Servisi", to: "/urunler/bakim-ariza-servisi", tag: "SLA Önceliği" },
          { label: "Villa & Engelli Asansörleri", to: "/urunler/villa-engelli-asansorleri", tag: "EN 81-70" },
        ]}
        trackingCategory="Sedye Asansörü"
      />
      <Footer />
    </main>
  );
}
