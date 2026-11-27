import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SEO, FAQItem } from "@/components/SEO";
import { ProductSeoEnrichment } from "@/components/site/ProductSeoEnrichment";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Calculator, MessageCircle, RefreshCw, ShieldCheck, CheckCircle2 } from "lucide-react";
import { trackConversion } from "@/lib/conversionTracker";
import heroImg from "@/assets/elev-modernization-cabin.jpg";

const faqs: FAQItem[] = [
  {
    question: "Kırmızı etiket alan asansörün eksiklikleri en hızlı kaç günde giderilir?",
    answer:
      "Muayene raporunuzu inceledikten sonra parça stoklarımızla 2 ila 5 iş günü içinde güvenlik eksikliklerini tamamlayarak A-Tipi takip kontrolü sonrası yeşil/mavi etiket onayı alıyoruz.",
  },
  {
    question: "Asansörü tamamen yenilemeden sadece kırmızı etiket maddelerini yaptırabilir miyiz?",
    answer:
      "Evet! İhtiyacınıza göre yalnızca muayene raporundaki zorunlu emniyet kalemlerini (regülatör, tampon, kabin iç kapı, etek sacı vb.) yenileyebileceğimiz gibi komple lüks kabin revizyonu da uygulayabiliriz.",
  },
];

export default function RevizyonModernizasyon() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pt-28 lg:pt-32">
      <SEO
        title="Asansör Revizyon & Yeşil Etiket Modernizasyonu (EN 81-80) | Stil Asansör"
        description="Kırmızı ve sarı etiketli asansörlerin TS EN 81-80 normlarına göre revizyonu, kabin iç kaplama yenileme, VVVF pano dönüşümü ve ilk denetimde yeşil etiket garantisi."
        canonicalPath="/urunler/revizyon-modernizasyon"
        schemaType="Service"
        serviceName="Yeşil Etiket Asansör Revizyon & Modernizasyonu"
        keywords={[
          "kırmızı etiket asansör revizyon",
          "yeşil etiket asansör adana",
          "ts en 81-80 modernizasyon",
          "asansör kabin yenileme",
        ]}
        faqs={faqs}
        breadcrumbs={[
          { name: "Hizmetlerimiz", path: "/hizmetler" },
          { name: "Revizyon & Modernizasyon", path: "/urunler/revizyon-modernizasyon" },
        ]}
      />
      <Navbar />

      <section className="py-12 bg-gradient-to-b from-sky-50 via-white to-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 border border-emerald-200 font-display text-xs uppercase tracking-[0.12em] text-emerald-800 font-bold">
              <RefreshCw className="h-3.5 w-3.5 text-emerald-600" /> TS EN 81-80 • Yeşil Etiket Garantisi
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-[-0.025em] leading-tight">
              Kırmızı &amp; Sarıdan <span className="text-gradient">Yeşil Etikete Revizyon</span>
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Mevcut apartman ve site asansörlerinizdeki A-Tipi periyodik muayene kusurlarını tek pakette gideriyor; kabin kapısı, yeni VVVF pano, çift yönlü regülatör ve lüks kabin kaplamasıyla asansörünüzü sıfır konforuna taşıyoruz.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/hesaplama">
                <Button size="lg" className="rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs sm:text-sm h-12 px-6">
                  <Calculator className="mr-2 h-4 w-4" />
                  Revizyon Paketi Teklifi Al
                </Button>
              </Link>
              <a
                href="https://wa.me/905446751651?text=Merhaba%20Still%20Asans%C3%B6r%2C%20k%C4%B1rm%C4%B1z%C4%B1/sar%C4%B1%20etiket%20revizyon%20raporumuzu%20payla%C5%9F%C4%B1p%20teklif%20almak%20istiyorum."
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackConversion("whatsapp_click", "Revizyon WhatsApp")}
              >
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-xl border-emerald-500 text-emerald-700 hover:bg-emerald-50 font-bold text-xs sm:text-sm h-12 px-6"
                >
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Raporu WhatsApp&apos;tan Gönder
                </Button>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-2xl bg-slate-900 relative aspect-[16/10]">
              <img
                src={heroImg}
                alt="Stil Asansör Kabin Modernizasyonu ve Yeşil Etiket Revizyonu"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-slate-950/85 backdrop-blur-md text-white p-4 rounded-2xl border border-white/15 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono text-emerald-400 font-bold">TS EN 81-80 GÜVENLİK</div>
                  <div className="text-sm font-bold">Mühür Açtırma • VVVF Pano • Modern Kabin</div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-mono font-bold shrink-0">
                  YEŞİL ETİKET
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
              icon: CheckCircle2,
              title: "Kırmızı & Sarı Etiket Giderme",
              desc: "Kabin iç kapısı, boydan ışık perdesi, kuyu dibi etek sacı/stop, çift yönlü regülatör ve halat yenilemeleri hızla tamamlanır.",
            },
            {
              icon: ShieldCheck,
              title: "VVVF İnvertörlü Akıllı Pano",
              desc: "Eski röleli veya çift hızlı motorlarda sert duruşları yumuşatan ve elektrik sarfiyatını %35 azaltan VVVF pano dönüşümü.",
            },
            {
              icon: RefreshCw,
              title: "Anahtar Teslim Kabin Yenileme",
              desc: "Altın PVD İnox, AISI 304 Paslanmaz, ahşap/cam dekorasyon, yeni granit taban ve dokunmatik dijital buton paneliyle modern görünüm.",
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
        categoryTitle="Asansör Revizyon & Yeşil Etiket Modernizasyonu"
        geoSummary="Stil Asansör, Adana ve çevre illerde kırmızı veya sarı etiket almış mevcut asansörlerin TS EN 81-80 emniyet normlarına göre eksikliklerini 2–7 iş gününde tamamlayarak A-Tipi muayene sonunda yeşil etiket tescilini gerçekleştirir."
        targetUsers={[
          "Belediye veya A-Tipi muayeneden Kırmızı/Sarı etiket raporu alan apartmanlar",
          "Sık arıza veren 15 yaş üzeri röleli/çift hızlı eski asansörlü siteler",
          "Kabin estetiğini ve sürüş konforunu modern seviyeye çıkarmak isteyen iş merkezleri",
        ]}
        priceFactors={[
          "A-Tipi kontrol raporunda tespit edilen zorunlu uygunsuzluk kalemleri",
          "Kabin iç kapısı / otomatik kapı değişimi ve VVVF hız kontrol panosu kapsamı",
          "Opsiyonel iç kabin dekorasyonu (Paslanmaz / Titanyum PVD / Cam / LED tavan)",
        ]}
        processDescription="Muayene raporunuz incelendikten sonra sabit bütçeli revizyon teklifi verilir; parça montajı 2–7 gün sürer ve takip muayenesi tarafımızdan refakat edilerek yeşil etiket onaylatılır."
        faqs={faqs}
        relatedLinks={[
          { label: "Bakım & Arıza", to: "/urunler/bakim-ariza-servisi", tag: "TSE HYB" },
          { label: "Site Referanslarımız", to: "/projeler/site-apartman-asansor-projeleri", tag: "Aytinpark • Filiz Plaza" },
          { label: "İnsan Asansörleri", to: "/urunler/insan-asansorleri", tag: "Komple Yenileme" },
        ]}
        trackingCategory="Asansör Revizyon"
      />
      <Footer />
    </main>
  );
}
