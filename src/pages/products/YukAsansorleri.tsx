import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SEO, FAQItem } from "@/components/SEO";
import { ProductSeoEnrichment } from "@/components/site/ProductSeoEnrichment";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Calculator, MessageCircle, ShieldCheck, PackageCheck, Truck } from "lucide-react";
import { trackConversion } from "@/lib/conversionTracker";
import heroImg from "@/assets/elev-freight-industrial.webp";

const faqs: FAQItem[] = [
  {
    question: "Yük asansörlerinde maksimum kaç tona kadar kurulum yapıyorsunuz?",
    answer:
      "Depolar, fabrikalar ve kapalı otoparklar için 1000 kg'dan başlayarak 2000, 3000, 5000 ve 10.000 kg kapasiteli ağır hizmet yük ve araç asansörleri kuruyoruz.",
  },
  {
    question: "Forklift girişine uygun zemin ve darbe koruması uygulanıyor mu?",
    answer:
      "Evet. Forklift aks yüküne göre hesaplanmış takviyeli karkas şasi, 3 mm anti-skid baklava desen çelik taban, tampon koruma bariyerleri ve boydan ışık perdesi uygulanır.",
  },
  {
    question: "Mutfak ve restoranlar için servis (monşarj) asansörü yapıyor musunuz?",
    answer:
      "50 kg – 300 kg kapasiteli, paslanmaz çelik iç hazneli, sessiz giyotin kapılı yemek ve malzeme monşarj sistemlerini anahtar teslim kuruyoruz.",
  },
];

export default function YukAsansorleri() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pt-28 lg:pt-32">
      <SEO
        title="Yük & Araç Asansörleri (1000 – 10.000 kg) | Stil Asansör Adana"
        description="Adana, Mersin ve Gaziantep OSB sanayi tesisleri, depolar ve otoparklar için ağır hizmet hidrolik ve halatlı yük asansörleri, forklift platformları ve monşarj sistemleri."
        canonicalPath="/urunler/yuk-asansorleri"
        schemaType="Product"
        serviceName="Ağır Hizmet Yük & Araç Asansörleri"
        keywords={[
          "yük asansörü adana",
          "araç asansörü adana",
          "sanayi yük asansörü",
          "forklift asansörü",
          "monşarj servis asansörü",
        ]}
        faqs={faqs}
        breadcrumbs={[
          { name: "Hizmetlerimiz", path: "/hizmetler" },
          { name: "Yük & Araç Asansörleri", path: "/urunler/yuk-asansorleri" },
        ]}
      />
      <Navbar />

      <section className="py-12 bg-gradient-to-b from-sky-50 via-white to-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100 border border-sky-200 font-display text-xs uppercase tracking-[0.12em] text-sky-800 font-bold">
              <PackageCheck className="h-3.5 w-3.5 text-sky-600" /> 1000 – 10.000 kg Ağır Hizmet
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-[-0.025em] leading-tight">
              Yük, Forklift &amp; <span className="text-gradient">Araç Asansörleri</span>
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Fabrika, lojistik depo, AVM mal kabul alanları ve kapalı otoparklar için hidrolik çift pistonlu veya yüksek torklu elektrikli ağır hizmet yük ve otomobil asansörleri üretip monte ediyoruz.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/hesaplama">
                <Button size="lg" className="rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs sm:text-sm h-12 px-6">
                  <Calculator className="mr-2 h-4 w-4" />
                  Kapasite &amp; Tonaj Teklifi Al
                </Button>
              </Link>
              <a
                href="https://wa.me/905446751651?text=Merhaba%20Stil%20Asans%C3%B6r%2C%20Y%C3%BCk%20ve%20Ara%C3%A7%20Asans%C3%B6r%C3%BC%20projesi%20i%C3%A7in%20fiyat%20teklifi%20almak%20istiyorum."
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackConversion("whatsapp_click", "YukAsansorleri WhatsApp")}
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
                alt="Stil Asansör Endüstriyel Yük ve Araç Asansörü"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-slate-950/85 backdrop-blur-md text-white p-4 rounded-2xl border border-white/15 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono text-sky-400 font-bold">ENDÜSTRİYEL AĞIR HİZMET</div>
                  <div className="text-sm font-bold">1 Ton – 10 Ton Kapasite • Hidrolik &amp; Halatlı</div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-mono font-bold shrink-0">
                  CE BELGELİ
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
              icon: PackageCheck,
              title: "Palet & Forklift Yük Dayanımı",
              desc: "Aşırı nokta yüklerine karşı takviyeli karkas, baklava desenli çelik taban ve üç kademeli ahşap/poliüretan çarpma barları.",
            },
            {
              icon: Truck,
              title: "Otopark Araç Asansörleri",
              desc: "3000–5000 kg kapasiteli, RF uzaktan kumandalı, kat girişinde kırmızı/yeşil trafik ışıklı tam otomatik otomobil asansörleri.",
            },
            {
              icon: ShieldCheck,
              title: "Hidrolik Patlama Valfi & Aşırı Yük",
              desc: "Hortum basınç kaybında anında kilitlenen hidrolik emniyet valfi ve aşırı yükte hareketi kesen dijital yük hücresi.",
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
        categoryTitle="Yük, Forklift & Araç Asansörleri"
        geoSummary="Stil Asansör, Adana Hacı Sabancı OSB, Mersin Tarsus OSB ve Gaziantep Başpınar başta olmak üzere endüstriyel işletmeler, lojistik merkezleri ve otoparklar için 1000 kg ile 10.000 kg aralığında yüksek dayanımlı yük ve araç asansörleri tasarlar ve kurar."
        targetUsers={[
          "Fabrikalar, tekstil/gıda işletmeleri ve OSB üretim tesisleri",
          "Lojistik merkezleri, katlı depolar ve toptan mağazalar",
          "Kapalı otoparklara sahip apartman, otel ve iş merkezleri",
          "Restoran, otel ve catering mutfakları (Monşarj servis asansörleri)",
        ]}
        priceFactors={[
          "Taşıma kapasitesi (1000 kg – 10.000 kg) ve forklift/araç aks yükü",
          "Tahrik tipi (Hidrolik çift pistonlu vs. halatlı elektrikli traksiyon)",
          "Kapı tipi (4 panelli ağır hizmet merkezi, yarı otomatik çarpma veya giyotin kapı)",
          "Çift cephe 0°-180° giriş veya dış mekan çelik kuyu giydirme ihtiyacı",
        ]}
        processDescription="Mühendislik ekibimiz tesisinizdeki forklift veya palet boyutlarına göre statik kuyu projesini çizer; ray/kapı montajı sonrası tam yük ve aşırı yük kalibrasyon testlerini yaparak işletmenize teslim eder."
        faqs={faqs}
        relatedLinks={[
          { label: "İnsan (Yolcu) Asansörleri", to: "/urunler/insan-asansorleri", tag: "MRL VVVF" },
          { label: "Bakım Sözleşmesi", to: "/urunler/bakim-ariza-servisi", tag: "OSB Destek" },
          { label: "Adana & 7 İl Servis", to: "/bolgeler", tag: "Bölgesel Ağ" },
        ]}
        trackingCategory="Yük Asansörü"
      />
      <Footer />
    </main>
  );
}
