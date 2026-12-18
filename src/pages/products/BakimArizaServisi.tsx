import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SEO, FAQItem } from "@/components/SEO";
import { ProductSeoEnrichment } from "@/components/site/ProductSeoEnrichment";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Calculator, MessageCircle, Wrench, PhoneCall, ShieldCheck } from "lucide-react";
import { trackConversion } from "@/lib/conversionTracker";
import heroImg from "@/assets/elev-maintenance-tech.webp";

const faqs: FAQItem[] = [
  {
    question: "Asansör aylık periyodik bakımı neden yasal olarak zorunludur?",
    answer:
      "Asansör İşletme ve Bakım Yönetmeliği gereğince tescilli her asansörün ayda en az 1 kez TSE HYB (Hizmet Yeterlilik Belgesi) sahibi yetkili firmaca kontrol edilmesi yasal zorunluluktur ve apartman yönetiminin hukuki güvencesidir.",
  },
  {
    question: "Adana içi acil kurtarma ve arıza hattınıza nasıl ulaşılır?",
    answer:
      "Mesai saatlerinde +90 (322) 224 16 16 merkez numaramızdan, tüm arıza ve acil kurtarma çağrılarında ise +90 544 675 16 51 WhatsApp ve mobil servis hattımızdan doğrudan destek ve öncelikli saha yönlendirmesi sağlıyoruz.",
  },
];

export default function BakimArizaServisi() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pt-28 lg:pt-32">
      <SEO
        title="Hızlı Asansör Bakım & Acil Arıza Servisi | TSE HYB Yetkili — Stil Asansör"
        description="Adana & Çukurova'da 4500+ bakım tecrübesi ve TSE HYB güvencesiyle aylık periyodik asansör bakımı, orijinal yedek parça değişimi ve hızlı acil kurtarma servisi."
        canonicalPath="/urunler/bakim-ariza-servisi"
        schemaType="Service"
        serviceName="Hızlı Periyodik Asansör Bakım ve Acil Arıza Müdahalesi"
        keywords={[
          "adana asansör bakımı",
          "hızlı asansör arıza servisi",
          "çukurova asansör servisi",
          "periyodik asansör bakım sözleşmesi",
        ]}
        faqs={faqs}
        breadcrumbs={[
          { name: "Hizmetlerimiz", path: "/hizmetler" },
          { name: "Bakım & Arıza Servisi", path: "/urunler/bakim-ariza-servisi" },
        ]}
      />
      <Navbar />

      <section className="py-12 bg-gradient-to-b from-sky-50 via-white to-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 border border-emerald-200 font-display text-xs uppercase tracking-[0.12em] text-emerald-800 font-bold">
              <Wrench className="h-3.5 w-3.5 text-emerald-600" /> 4500+ Bakım &amp; Servis • Hızlı Müdahale
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-[-0.025em] leading-tight">
              Aylık Periyodik Bakım &amp; <span className="text-gradient">Hızlı Arıza Servisi</span>
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Marka veya yaş fark etmeksizin apartman, site, hastane, otel ve fabrika asansörlerinizin TSE HYB standartlarında aylık bakımını yapıyor; arıza ve mahsur kalma çağrılarına Hızlı mobil ekiplerle müdahale ediyoruz.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/hesaplama">
                <Button size="lg" className="rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs sm:text-sm h-12 px-6">
                  <Calculator className="mr-2 h-4 w-4" />
                  Aylık Bakım Teklifi Hesapla
                </Button>
              </Link>
              <a
                href="tel:+903222241616"
                onClick={() => trackConversion("phone_click", "BakimAriza Acil Telefon")}
              >
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-xl border-emerald-500 text-emerald-700 hover:bg-emerald-50 font-bold text-xs sm:text-sm h-12 px-6"
                >
                  <PhoneCall className="mr-2 h-4 w-4" />
                  Acil Hat: (322) 224 16 16
                </Button>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-2xl bg-slate-900 relative aspect-[16/10]">
              <img
                src={heroImg}
                alt="Stil Asansör TSE HYB Periyodik Bakım ve Teknik Servis Teknisyeni"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-slate-950/85 backdrop-blur-md text-white p-4 rounded-2xl border border-white/15 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono text-emerald-400 font-bold">Hızlı KESİNTİSİZ DESTEK</div>
                  <div className="text-sm font-bold">Aylık 28 Nokta Koruyucu Bakım + Dijital Form</div>
                </div>
                <span className="px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30 text-[11px] font-mono font-bold shrink-0">
                  TSE HYB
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
              title: "28 Nokta Koruyucu Kontrol",
              desc: "Motor freni, halat çapı, kat kilidi, ışık perdesi, hız regülatörü, yağlama ve UPS akü seviyeleri her ay eksiksiz test edilir.",
            },
            {
              icon: PhoneCall,
              title: "Hızlı Kurtarma Ağı",
              desc: "Mahsur kalma ve kritik duruşlarda Çukurova, Seyhan, Yüreğir ve Sarıçam mobil ekiplerimiz en kısa sürede adrese ulaşır.",
            },
            {
              icon: MessageCircle,
              title: "Şeffaf Yönetici Raporlaması",
              desc: "Her bakım sonunda yapılan kontroller, yağlama/ayar kalemleri ve varsa muayene riskleri imzalı servis formuyla yönetime bildirilir.",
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
        categoryTitle="Periyodik Bakım & Arıza Servisi"
        geoSummary="Stil Asansör, 4500+ bakım & servis geçmişi ve TSE HYB yetki belgeli kadrosuyla Çukurova, Seyhan, Yüreğir ve Sarıçam’daki 300+ site, hastane ve işletmeye aylık periyodik bakım ve kesintisiz arıza desteği verir."
        targetUsers={[
          "Çok bloklu apartman ve site yönetimleri",
          "24 saat durmaksızın çalışan hastane, otel ve AVM işletmeleri",
          "Fabrikalar, okullar ve kamu hizmet binaları",
        ]}
        priceFactors={[
          "Bloktaki asansör ünite adedi ve toplam durak sayısı",
          "Tahrik tipi (MRL dişlisiz, redüktörlü elektrikli veya hidrolik sistem)",
          "Sözleşme kapsamı (Standart bakım vs. yedek parça dahil tam kapsamlı bakım)",
        ]}
        processDescription="Teknisyenlerimiz asansörlerinize ücretsiz ön sağlık analizi yapar; bakım sözleşmesi sonrası aylık kontrolleri dijital form ile belgeleyip muayenede yeşil etiket kalıcılığını sağlar."
        faqs={faqs}
        relatedLinks={[
          { label: "Yeşil Etiket Revizyonu", to: "/urunler/revizyon-modernizasyon", tag: "EN 81-80" },
          { label: "Site & Apartman Referansları", to: "/projeler/site-apartman-asansor-projeleri", tag: "300+ Müşteri" },
          { label: "Adana Çukurova Merkez", to: "/bolgeler/adana-asansor-firmasi", tag: "Hızlı Ekip" },
        ]}
        trackingCategory="Bakım & Arıza"
      />
      <Footer />
    </main>
  );
}
