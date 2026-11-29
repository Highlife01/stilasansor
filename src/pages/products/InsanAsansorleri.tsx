import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SEO, FAQItem } from "@/components/SEO";
import { ProductSeoEnrichment } from "@/components/site/ProductSeoEnrichment";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { CheckCircle2, Calculator, MessageCircle, ShieldCheck, Cpu, Layers } from "lucide-react";
import { trackConversion } from "@/lib/conversionTracker";
import heroImg from "@/assets/elev-passenger-luxury.webp";

const faqs: FAQItem[] = [
  {
    question: "Konut ve rezidanslarda MRL dişlisiz yolcu asansörü mü redüktörlü sistem mi seçilmelidir?",
    answer:
      "Günümüz modern konut ve ticari binalarında çatı makine dairesine ihtiyaç duymayan, yağı bulunmayan, VVVF sürücülü sabit mıknatıslı MRL dişlisiz senkron motorlar %40 enerji tasarrufu ve fısıltı sessizliği nedeniyle standart tercih olarak önerilmektedir.",
  },
  {
    question: "İnsan asansörlerinde hangi taşıma kapasiteleri yaygındır?",
    answer:
      "Butik konutlarda 4–6 kişi (320–480 kg), yeni yönetmelik standart apartmanlarda 8–10 kişi (630–800 kg), site blokları ve iş merkezlerinde ise 13–21 kişi (1000–1600 kg) kapasiteli modeller uygulanmaktadır.",
  },
  {
    question: "Yeni kurulan yolcu asansörlerinin yeşil etiket alması garanti mi?",
    answer:
      "Evet. Stil Asansör olarak avan proje, kuyu montajı ve CE son kontrol süreçlerinin tamamını TS EN 81-20 & EN 81-70 normlarına uyumlu yürütüp A-Tipi muayenede yeşil etiket onayı ile teslim ediyoruz.",
  },
];

const configurations = [
  {
    cap: "4 – 6 Kişi (320 – 480 kg)",
    shaft: "min 150×160 cm",
    speed: "0.63 – 1.0 m/sn",
    door: "70–80 cm Otomatik Teleskopik",
    rec: "Mevcut dar kuyular, 3–5 katlı apartmanlar ve butik yapılar",
  },
  {
    cap: "8 Kişi (630 kg — Standart)",
    shaft: "min 175×185 cm",
    speed: "1.0 – 1.6 m/sn",
    door: "90 cm Otomatik (EN 81-70)",
    rec: "Yeni imar yönetmeliğine uygun tüm modern konut & apartmanlar",
  },
  {
    cap: "10 – 13 Kişi (800 – 1000 kg)",
    shaft: "min 195×215 cm",
    speed: "1.6 – 2.0 m/sn",
    door: "90–100 cm Merkezi Açılır",
    rec: "Yüksek katlı siteler, rezidans blokları ve yoğun ofis plazaları",
  },
  {
    cap: "16 – 21 Kişi (1275 – 1600 kg)",
    shaft: "min 230×255 cm",
    speed: "1.6 – 2.5 m/sn",
    door: "110–120 cm Paslanmaz Merkezi",
    rec: "Büyük iş kuleleri, belediye binaları, AVM ve yüksek kapasiteli kompleksler",
  },
];

export default function InsanAsansorleri() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pt-28 lg:pt-32">
      <SEO
        title="İnsan (Yolcu) Asansörleri — MRL Dişlisiz VVVF Kurulum | Stil Asansör Adana"
        description="Adana & Çukurova'da TS EN 81-20 normlarında 4–21 kişilik MRL dişlisiz senkron motorlu yolcu asansörü kurulumu, AISI 304 paslanmaz kabin ve yeşil etiket garantisi."
        canonicalPath="/urunler/insan-asansorleri"
        schemaType="Product"
        serviceName="MRL Dişlisiz İnsan (Yolcu) Asansörleri"
        keywords={[
          "insan asansörü adana",
          "mrl dişlisiz yolcu asansörü",
          "8 kişilik 630 kg asansör",
          "apartman asansörü kurulum",
          "ts en 81-20 yolcu asansörü",
        ]}
        faqs={faqs}
        breadcrumbs={[
          { name: "Hizmetlerimiz", path: "/hizmetler" },
          { name: "İnsan (Yolcu) Asansörleri", path: "/urunler/insan-asansorleri" },
        ]}
      />
      <Navbar />

      <section className="py-12 bg-gradient-to-b from-sky-50 via-white to-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100 border border-sky-200 font-display text-xs uppercase tracking-[0.12em] text-sky-800 font-bold">
              <ShieldCheck className="h-3.5 w-3.5 text-sky-600" /> TS EN 81-20 • MRL Dişlisiz Senkron
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-[-0.025em] leading-tight">
              İnsan (Yolcu) Asansörleri — <span className="text-gradient">Sessiz &amp; Tasarruflu</span>
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Konutlar, apartman siteleri, plazalar ve kamu binaları için makine dairesiz (MRL), frekans kontrollü (VVVF) sürücülü, UPS acil kat kurtarmalı ve EN 81-70 engelli uyumlu modern yolcu asansörleri kuruyoruz.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/hesaplama">
                <Button size="lg" className="rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs sm:text-sm h-12 px-6">
                  <Calculator className="mr-2 h-4 w-4" />
                  Kapasite Seç &amp; Teklif Oluştur
                </Button>
              </Link>
              <a
                href="https://wa.me/905446751651?text=Merhaba%20Stil%20Asans%C3%B6r%2C%20%C4%B0nsan%20(Yolcu)%20Asans%C3%B6r%C3%BC%20kurulumu%20hakk%C4%B1nda%20teklif%20almak%20istiyorum."
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackConversion("whatsapp_click", "InsanAsansorleri WhatsApp")}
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
                alt="Stil Asansör MRL Dişlisiz Yolcu Asansörü Paslanmaz Çelik Kabin"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-slate-950/85 backdrop-blur-md text-white p-4 rounded-2xl border border-white/15 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono text-sky-400 font-bold">MRL • VVVF DİŞLİSİZ</div>
                  <div className="text-sm font-bold">4 – 21 Kişi Kapasite • 0.63 – 2.5 m/sn Hız</div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-mono font-bold shrink-0">
                  CE &amp; EN 81-20
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-6 space-y-10">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: Cpu,
              title: "%40 Enerji Tasarruflu MRL Motor",
              desc: "Sabit mıknatıslı dişlisiz senkron motorlar geleneksel redüktörlü sistemlere kıyasla çok düşük akım çeker ve bina aidat yükünü düşürür.",
            },
            {
              icon: ShieldCheck,
              title: "Çift Fren & Boydan Işık Perdesi",
              desc: "UCM A3 kontrolsüz kabin hareketi engelleme sistemi, aşırı yük alarmı ve kapıda boydan kızılötesi güvenlik fotoseli standarttır.",
            },
            {
              icon: Layers,
              title: "12 Farklı Mimari Kabin Tasarımı",
              desc: "AISI 304 Satine Paslanmaz, Altın PVD İnox, Rose Gold, Ahşap Laminat ve Füme Cam seçenekleriyle bina lobinize özel uyum.",
            },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.title} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
                <div className="h-11 w-11 rounded-xl bg-sky-50 border border-sky-200 grid place-items-center text-sky-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="font-serif text-xl font-bold text-slate-900">{c.title}</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{c.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-3xl p-7 sm:p-9 border border-slate-200 shadow-lg space-y-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              İnsan Asansörü Kuyu Ölçüleri ve Teknik Seçenekler
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Standart tek girişli MRL yolcu asansörleri için tavsiye edilen minimum net kuyu ve kapı değerleri:
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b-2 border-slate-200 text-slate-700 font-bold">
                  <th className="py-3 px-4">Kapasite</th>
                  <th className="py-3 px-4">Önerilen Kuyu (En×Boy)</th>
                  <th className="py-3 px-4">Nominal Hız</th>
                  <th className="py-3 px-4">Kat Kapısı</th>
                  <th className="py-3 px-4">Uygun Yapı Tipi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {configurations.map((row) => (
                  <tr key={row.cap} className="hover:bg-sky-50/50 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-sky-700">{row.cap}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-800">{row.shaft}</td>
                    <td className="py-3.5 px-4 font-mono text-emerald-700 font-semibold">{row.speed}</td>
                    <td className="py-3.5 px-4 text-slate-700">{row.door}</td>
                    <td className="py-3.5 px-4 text-slate-600">{row.rec}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <ProductSeoEnrichment
        categoryTitle="İnsan (Yolcu) Asansörleri"
        geoSummary="Stil Asansör (Çukurova / Adana), 320 kg ile 1600 kg arası taşıma kapasitesine sahip TS EN 81-20 & EN 81-50 normlu MRL dişlisiz yolcu asansörlerini sıfır projelendirme, CE belgelendirme ve yeşil etiket tescili dahil anahtar teslim sunmaktadır."
        targetUsers={[
          "Yeni konut ve çok bloklu site inşa eden müteahhitler",
          "Kentsel dönüşüm kapsamında yüksek konforlu asansör arayan apartmanlar",
          "İş merkezleri, ofis kuleleri ve yönetim binaları",
          "Okul, yurt ve kamu hizmet binaları",
        ]}
        priceFactors={[
          "Durak sayısı ve toplam seyir yüksekliği (3 duraktan 40 durağa)",
          "Kabin kapasitesi (480 kg, 630 kg, 800 kg, 1000 kg) ve nominal hız (1.0 – 2.5 m/sn)",
          "Otomatik kat kapısı yangın sınıfı ve AISI 304 paslanmaz / PVD kaplama tercihi",
          "Grup kumanda (Dubleks/Tripleks) ve kartlı güvenlik opsiyonları",
        ]}
        processDescription="Mühendislik ekibimiz kuyu rölevesini ücretsiz alır, trafik ve avan projeyi hazırlar; kılavuz ray, otomatik kapı, MRL dişlisiz motor ve VVVF pano montajını tamamlayıp A-Tipi muayenede yeşil etiketle teslim eder."
        faqs={faqs}
        relatedLinks={[
          { label: "Panoramik Cam Asansörler", to: "/urunler/panoramik-asansorler", tag: "180° / 360°" },
          { label: "Periyodik Bakım", to: "/urunler/bakim-ariza-servisi", tag: "TSE HYB" },
          { label: "Yeşil Etiket Revizyon", to: "/urunler/revizyon-modernizasyon", tag: "EN 81-80" },
        ]}
        trackingCategory="İnsan Asansörü"
      />
      <Footer />
    </main>
  );
}
