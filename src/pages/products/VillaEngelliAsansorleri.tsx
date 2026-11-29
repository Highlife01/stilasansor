import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SEO, FAQItem } from "@/components/SEO";
import { ProductSeoEnrichment } from "@/components/site/ProductSeoEnrichment";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Calculator, MessageCircle, Home, ShieldCheck, Layers } from "lucide-react";
import { trackConversion } from "@/lib/conversionTracker";
import heroImg from "@/assets/elev-modernization-cabin.webp";

const faqs: FAQItem[] = [
  {
    question: "Villa (Homelift) asansörü için derin kuyu kazmak gerekir mi?",
    answer:
      "Hayır. Kompakt Homelift ve engelli platform sistemlerimiz yalnızca 10–15 cm kuyu dibi ve 255 cm tavan yüksekliği gerektirir; mevcut betonarme döşemeyi kırmadan uygulanabilir.",
  },
  {
    question: "220V ev elektriği ile çalışan villa asansörü mevcut mudur?",
    answer:
      "Evet, 250–400 kg kapasiteli Homelift asansörlerimiz standart 220V monofaze priz beslemesiyle sessizce çalışır ve acil durumda aküyle en yakın kata iniş yapar.",
  },
];

export default function VillaEngelliAsansorleri() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pt-28 lg:pt-32">
      <SEO
        title="Villa (Homelift) & Engelli Asansörleri — 220V Düşük Kuyu | Stil Asansör"
        description="Müstakil villa, dubleks ve kamu yapıları için kuyu dibi gerektirmeyen 220V Homelift ev asansörleri ve TS EN 81-70/81-41 engelli erişim platformları."
        canonicalPath="/urunler/villa-engelli-asansorleri"
        schemaType="Product"
        serviceName="Villa (Homelift) & Engelli Erişim Asansörleri"
        keywords={[
          "villa asansörü adana",
          "homelift ev asansörü",
          "engelli asansörü platformu",
          "kuyu dibisiz asansör",
        ]}
        faqs={faqs}
        breadcrumbs={[
          { name: "Hizmetlerimiz", path: "/hizmetler" },
          { name: "Villa & Engelli Asansörleri", path: "/urunler/villa-engelli-asansorleri" },
        ]}
      />
      <Navbar />

      <section className="py-12 bg-gradient-to-b from-sky-50 via-white to-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100 border border-sky-200 font-display text-xs uppercase tracking-[0.12em] text-sky-800 font-bold">
              <Home className="h-3.5 w-3.5 text-sky-600" /> 220V Ev Elektriği • EN 81-70/41
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-[-0.025em] leading-tight">
              Villa (Homelift) &amp; <span className="text-gradient">Engelli Asansörleri</span>
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Müstakil villalar, dubleks konutlar, klinikler ve eğitim kurumları için minimum kuyu derinliğine sığan şık camlı ev asansörleri ve dikey engelli erişim platformları kuruyoruz.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/hesaplama">
                <Button size="lg" className="rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs sm:text-sm h-12 px-6">
                  <Calculator className="mr-2 h-4 w-4" />
                  Ölçü &amp; Kat Sayısı Hesapla
                </Button>
              </Link>
              <a
                href="https://wa.me/905446751651?text=Merhaba%20Stil%20Asans%C3%B6r%2C%20Villa%20ve%20Engelli%20Asans%C3%B6r%C3%BC%20i%C3%A7in%20ke%C5%9Fif%20ve%20fiyat%20istiyorum."
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackConversion("whatsapp_click", "VillaEngelli WhatsApp")}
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
                alt="Stil Asansör Şık Villa Homelift ve Engelli Platform Asansörü"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-slate-950/85 backdrop-blur-md text-white p-4 rounded-2xl border border-white/15 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono text-sky-400 font-bold">KOMPAKT ŞAFT &amp; 220V</div>
                  <div className="text-sm font-bold">250–400 kg • 10 cm Kuyu Dibi • Akülü İniş</div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-mono font-bold shrink-0">
                  EN 81-41 / 70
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
              icon: Home,
              title: "Merdiven Kovasına Çelik/Cam Şaft",
              desc: "Kuyu bırakılmamış mevcut villalarda merdiven boşluğuna veya bahçe cephesine kendinden taşıyıcı minimalist camlı şaft kurulumu.",
            },
            {
              icon: ShieldCheck,
              title: "220V Monofaze & Akülü Kurtarma",
              desc: "Trifaze sanayi elektriği gerektirmeden ev elektriğiyle sessiz çalışır ve kesintide tek tuşla güvenli iniş yapar.",
            },
            {
              icon: Layers,
              title: "Okul & Kamu Kurumu Erişimi",
              desc: "Tekerlekli sandalye uyumlu 90×140 / 110×140 cm platform, kabartmalı butonlar ve sesli kat anonsu.",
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
        categoryTitle="Villa (Homelift) & Engelli Asansörleri"
        geoSummary="Stil Asansör, Adana Çukurova Güzelyalı ve Yurt Mahallesi villaları, Mersin yazlıkları ve eğitim/kamu kurumları için kuyu dibi gerektirmeyen 220V Homelift asansörleri ile EN 81-70/41 engelli platformları kurmaktadır."
        targetUsers={[
          "Müstakil villa, tripleks ve dubleks konut sahipleri",
          "Okullar, üniversiteler, bankalar ve kamu hizmet binaları",
          "Tekerlekli sandalye erişimi gerektiren klinikler, eczaneler ve mağazalar",
        ]}
        priceFactors={[
          "Durak adedi (2–5 durak arası) ve mevcut beton kuyu veya dış mekan çelik şaft ihtiyacı",
          "Dikey açık platform tipi veya tam kapalı otomatik kapılı Homelift tercihi",
          "Panoramik cam kaplama ve ceviz/altın/rose PVD kabin içi dekorasyon seçimi",
        ]}
        processDescription="Villa merdiven boşluğu veya cephesinde milimetrik lazer ölçüm yapılır; minimum tadilatla çelik/cam şaft ve ses yalıtımlı tahrik sistemi 5–8 iş gününde devreye alınır."
        faqs={faqs}
        relatedLinks={[
          { label: "Eğitim & Okul Referanslarımız", to: "/projeler/okul-universite-projeleri", tag: "EN 81-70" },
          { label: "İnsan Asansörleri", to: "/urunler/insan-asansorleri", tag: "MRL" },
          { label: "Panoramik Cam Kabin", to: "/urunler/panoramik-asansorler", tag: "180° / 360°" },
        ]}
        trackingCategory="Villa & Engelli Asansörü"
      />
      <Footer />
    </main>
  );
}
