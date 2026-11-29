import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SEO, FAQItem } from "@/components/SEO";
import { ProductSeoEnrichment } from "@/components/site/ProductSeoEnrichment";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Calculator, MessageCircle, Sparkles, ShieldCheck, Layers } from "lucide-react";
import { trackConversion } from "@/lib/conversionTracker";
import heroImg from "@/assets/elev-panoramic-glass.webp";

const faqs: FAQItem[] = [
  {
    question: "Panoramik cam asansörlerde hangi cam kalınlığı ve güvenlik standardı kullanılır?",
    answer:
      "TS EN 81-20 standardına uygun 10+10 mm veya 8+8 mm çift kat PVB lamine temperli güvenlik camı kullanılır. Darbe halinde cam dağılmaz ve yüksek mukavemetle kabin bütünlüğünü korur.",
  },
  {
    question: "Bina dış cephesine veya AVM atriumuna çelik konstrüksiyonlu panoramik kuyu yapılabilir mi?",
    answer:
      "Evet. Mevcut betonarme kuyusu olmayan yapılar için cıvatalı mimari çelik konstrüksiyon şaft tasarlayıp şeffaf, füme veya solar reflekte camla kaplayabiliyoruz.",
  },
];

export default function PanoramikAsansorler() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pt-28 lg:pt-32">
      <SEO
        title="Panoramik Cam Asansörler — 180° & 360° Lamine Cam | Stil Asansör Adana"
        description="AVM, otel, iş merkezi ve lüks konutlar için 180° / 360° görüş açılı çift lamine güvenlik camlı, VVVF dişlisiz ve mimari LED aydınlatmalı panoramik asansörler."
        canonicalPath="/urunler/panoramik-asansorler"
        schemaType="Product"
        serviceName="Panoramik Lamine Cam Asansör Sistemleri"
        keywords={[
          "panoramik asansör adana",
          "cam asansör fiyatları",
          "otel panoramik asansör",
          "avm cam asansör kurulumu",
        ]}
        faqs={faqs}
        breadcrumbs={[
          { name: "Hizmetlerimiz", path: "/hizmetler" },
          { name: "Panoramik Cam Asansörler", path: "/urunler/panoramik-asansorler" },
        ]}
      />
      <Navbar />

      <section className="py-12 bg-gradient-to-b from-sky-50 via-white to-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100 border border-sky-200 font-display text-xs uppercase tracking-[0.12em] text-sky-800 font-bold">
              <Sparkles className="h-3.5 w-3.5 text-sky-600" /> 180° / 270° / 360° Mimari Seyir
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-[-0.025em] leading-tight">
              Panoramik Lamine <span className="text-gradient">Cam Asansörler</span>
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Alışveriş merkezleri, otel lobileri, iş kuleleri ve prestijli rezidanslar için estetik paslanmaz çelik / PVD detaylı, çift kat lamine güvenlik camlı ve MRL gizli motorlu panoramik asansörler kuruyoruz.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/hesaplama">
                <Button size="lg" className="rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs sm:text-sm h-12 px-6">
                  <Calculator className="mr-2 h-4 w-4" />
                  Kabin Tipi &amp; Teklif Oluştur
                </Button>
              </Link>
              <a
                href="https://wa.me/905446751651?text=Merhaba%20Stil%20Asans%C3%B6r%2C%20Panoramik%20Cam%20Asans%C3%B6r%20hakk%C4%B1nda%20teklif%20almak%20istiyorum."
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackConversion("whatsapp_click", "PanoramikAsansorler WhatsApp")}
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
                alt="Stil Asansör Panoramik Lamine Cam Asansör Sistemi"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-slate-950/85 backdrop-blur-md text-white p-4 rounded-2xl border border-white/15 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono text-sky-400 font-bold">LAMİNE GÜVENLİK CAMI</div>
                  <div className="text-sm font-bold">Köşeli, Yarım Oval &amp; 360° Kapsül Kabin</div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-mono font-bold shrink-0">
                  MİMARİ TASARIM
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
              icon: Sparkles,
              title: "Özel Formlu Kabin Geometrisi",
              desc: "Yarım silindirik, çokgen (trapez) veya kare tam camlı kabinler ve Altın/Rose PVD kaplamalı tavan-taban çerçeveleri.",
            },
            {
              icon: ShieldCheck,
              title: "Solar Lamine Dış Cephe Uyumu",
              desc: "Dış mekanda güneşe maruz kalan sistemlerde ısı ve UV blokajlı füme/reflekte lamine cam ve IP55 korumalı kuyu tesisatı.",
            },
            {
              icon: Layers,
              title: "Tam Otomatik Cam Kat Kapıları",
              desc: "Alüminyum çerçeveli geniş cam görüşlü otomatik kat ve kabin kapıları ile lobiden kesintisiz şeffaf görünüm.",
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
        categoryTitle="Panoramik Cam Asansörler"
        geoSummary="Royalton Hotel, Sürmeli Otel ve plaza referanslarına sahip Stil Asansör, oteller, AVM'ler ve prestijli ticari yapılar için 180°–360° lamine güvenlik camlı, cam kat kapılı ve dişlisiz MRL sürüşlü panoramik asansörler projelendirir."
        targetUsers={[
          "Lüks oteller, resort tesisleri ve alışveriş merkezleri",
          "Prestijli iş kuleleri, plazalar ve showroom yapıları",
          "Dış cepheden manzaralı dikey erişim isteyen villalar ve konutlar",
        ]}
        priceFactors={[
          "Kabin cam formu (Düz 1 cephe, 3 cephe köşeli veya bombeli 360° lamine cam)",
          "Mevcut betonarme kuyu içi veya dış mekan çelik konstrüksiyon kuyu imalatı",
          "PVD kaplama (Altın/Siyah/Rose Gold) ve mimari LED ambiyans donanımı",
          "Kapasite (630–1600 kg) ve seyir hızı (1.0–2.5 m/sn)",
        ]}
        processDescription="Mimari projeye uygun 3B kuyu/konstrüksiyon yerleşimi hazırlanır, bombeli veya düz lamine cam kabin ile MRL tahrik sistemi kurulur ve CE/yeşil etiket tesciliyle teslim edilir."
        faqs={faqs}
        relatedLinks={[
          { label: "Otel & AVM Referanslarımız", to: "/projeler/otel-turizm-projeleri", tag: "Royalton • Sürmeli" },
          { label: "İnsan (Yolcu) Asansörleri", to: "/urunler/insan-asansorleri", tag: "EN 81-20" },
          { label: "Kabin Tasarım Seçenekleri", to: "/hizmetler", tag: "12 Seri" },
        ]}
        trackingCategory="Panoramik Asansör"
      />
      <Footer />
    </main>
  );
}
