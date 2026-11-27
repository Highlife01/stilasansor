import { useState, useEffect } from "react";
import { ArrowRight, Calculator, ChevronLeft, ChevronRight, MessageCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { trackConversion } from "@/lib/conversionTracker";

import slidePassenger from "@/assets/elev-passenger-luxury.jpg";
import slidePanoramic from "@/assets/elev-panoramic-glass.jpg";
import slideHospital from "@/assets/elev-hospital-stretcher.jpg";
import slideMaintenance from "@/assets/elev-maintenance-tech.jpg";
import slideFreight from "@/assets/elev-freight-industrial.jpg";

const heroSlides = [
  {
    image: slidePassenger,
    badge: "TS EN 81-20 & CE Uyumlu Montaj",
    caption: "MRL Dişlisiz Yolcu Asansörlerinde Sessiz VVVF Sürüş Konforu ve Paslanmaz Kabin Tasarımları",
    metric: "4–21 Kişi • 320–1600 kg",
  },
  {
    image: slidePanoramic,
    badge: "Panoramik Lamine Cam Asansör Sistemleri",
    caption: "AVM, Otel ve İş Merkezleri İçin 180° / 360° Görüş Açılı Mimari Cam Kabinler",
    metric: "180° / 360° Lamine Cam",
  },
  {
    image: slideMaintenance,
    badge: "4500+ Bakım & Hızlı Teknik Müdahale",
    caption: "Adana ve Çukurova Genelinde TSE HYB Belgeli Periyodik Bakım ve Hızlı Kurtarma Ekipleri",
    metric: "TSE HYB Yetkili Servis",
  },
  {
    image: slideHospital,
    badge: "Hastane & Sedye Asansörleri • AISI 304 İnox",
    caption: "Sağlık Kuruluşlarına Özel Milimetrik Kat Hizalama, Antibakteriyel Kabin ve UPS Güç Desteği",
    metric: "1600–2500 kg • UPS Tahliye",
  },
  {
    image: slideFreight,
    badge: "Yük, Araç & Sanayi Asansörleri",
    caption: "Fabrika, Depo ve Otopark Projeleri İçin Yüksek Taşıma Kapasiteli Ağır Hizmet Sistemleri",
    metric: "1000–10.000 kg Kapasite",
  },
];

export const Hero = () => {
  const { t } = useLanguage();
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const activeSlide = heroSlides[currentSlide];

  return (
    <section className="relative min-h-[78vh] lg:min-h-[84vh] flex items-center overflow-hidden pt-28 sm:pt-32 lg:pt-36 pb-16 lg:pb-20 bg-[#020817]">
      {/* Vivid Full-Bleed Slide Background with Directional High-Contrast Scrim */}
      <div className="absolute inset-0 z-0">
        {heroSlides.map((slide, index) => (
          <div
            key={slide.badge}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentSlide ? "opacity-100 scale-100" : "opacity-0 scale-105"
            }`}
          >
            <img
              src={slide.image}
              alt={slide.badge}
              width={1280}
              height={720}
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "low"}
              decoding={index === 0 ? "sync" : "async"}
              className="w-full h-full object-cover object-center brightness-[0.92] contrast-[1.12] saturate-[1.08]"
            />
          </div>
        ))}
        {/* Strong Dark Scrim Behind Left Text & Softer Atmospheric Vignette on Right Showcase */}
        <div
          className="absolute inset-0 lg:hidden"
          style={{
            background:
              "linear-gradient(180deg, rgba(2, 8, 23, 0.90) 0%, rgba(2, 8, 23, 0.84) 60%, rgba(2, 8, 23, 0.95) 100%)",
          }}
        />
        <div
          className="hidden lg:block absolute inset-0"
          style={{
            background:
              "linear-gradient(96deg, rgba(2, 8, 23, 0.97) 0%, rgba(2, 8, 23, 0.92) 44%, rgba(2, 8, 23, 0.56) 72%, rgba(2, 8, 23, 0.34) 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-28"
          style={{
            background: "linear-gradient(180deg, transparent 0%, rgba(2, 8, 23, 0.96) 100%)",
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Primary Hero Copy & High-Contrast Action Controls */}
          <div className="lg:col-span-7 space-y-6 min-w-0">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/20 border border-amber-300/70 text-amber-100 text-xs font-bold tracking-wide shadow-md backdrop-blur-md">
              <span>{t("heroBadge", "STİL ASANSÖR • 1972’den Günümüze Adana Merkezli")}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.45rem] font-extrabold leading-[1.08] tracking-tight text-white break-words [text-shadow:0_4px_24px_rgba(2,8,23,0.92)]">
              {t("heroTitle1", "Adana ve Çevre İllerde")}{" "}
              <span className="text-sky-300">
                {t("heroTitleHighlight", "Profesyonel Asansör")}
              </span>{" "}
              {t("heroTitle2", "Montaj, Bakım ve")}{" "}
              <span className="text-amber-300">
                {t("heroTitleHighlight2", "Revizyon Çözümleri")}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-100 font-normal max-w-2xl leading-relaxed [text-shadow:0_2px_14px_rgba(2,8,23,0.9)]">
              {t(
                "heroDesc",
                "Geçmişten gelen tecrübe, geleceğe yükselen teknoloji. 1972’de İstanbul Silivri’de başlayan yarım asrı aşan marka geçmişimizle; Adana merkez, Çukurova, Seyhan, Sarıçam, Yüreğir, Ceyhan, Adana OSB ve çevre illerde imalat, montaj, bakım ve modernizasyon hizmeti sunuyoruz."
              )}
            </p>

            {/* High-Contrast Assurance Pills */}
            <div className="flex flex-wrap gap-2.5">
              {[
                t("heroCert1", "50+ Yıllık Tecrübe (1972)"),
                t("heroCert2", "TS EN 81-20 & CE Belgeli"),
                t("heroCert3", "Hızlı Arıza Müdahale Ekibi"),
              ].map((cert) => (
                <div
                  key={cert}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#040f26]/95 border border-sky-400/45 text-white text-xs font-bold shadow-md"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-sky-300 shrink-0" />
                  <span>{cert}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link to="/iletisim">
                <Button
                  size="lg"
                  className="rounded-full bg-sky-400 hover:bg-sky-300 text-slate-950 font-extrabold px-7 h-12 text-sm sm:text-base shadow-[0_12px_32px_rgba(56,189,248,0.4)] group transition-all"
                >
                  {t("heroCtaQuote", "Ücretsiz Kuyu Keşfi İste")}
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <a
                href="https://wa.me/905446751651?text=Merhaba%20Stil%20Asans%C3%B6r%2C%20asans%C3%B6r%20kurulum%2C%20bak%C4%B1m%20veya%20revizyon%20i%C3%A7in%20teklif%20almak%20istiyorum."
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackConversion("whatsapp_click", "Hero WhatsApp CTA")}
              >
                <Button
                  size="lg"
                  className="rounded-full bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold px-6 h-12 text-sm sm:text-base shadow-[0_12px_32px_rgba(52,211,153,0.35)]"
                >
                  <MessageCircle className="mr-2 h-4 w-4" />
                  WhatsApp: 0544 675 16 51
                </Button>
              </a>
              <a
                href="#kesif-yapilandirici"
                className="inline-flex items-center justify-center rounded-full border-2 border-white/65 bg-white/15 hover:bg-white/25 text-white font-bold px-5 h-12 text-sm backdrop-blur-md transition-colors"
              >
                <Calculator className="mr-2 h-4 w-4 text-sky-300" />
                {t("heroCtaCalculator", "Asansör Keşif Yapılandırıcı ↓")}
              </a>
            </div>
          </div>

          {/* Right Side Unobstructed Elevator Photography Showcase Frame */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl overflow-hidden border-2 border-white/30 bg-[#040f26]/95 shadow-[0_28px_70px_rgba(0,0,0,0.8)]">
              <div className="relative aspect-[16/11] bg-slate-950 overflow-hidden">
                <img
                  src={activeSlide.image}
                  alt={activeSlide.badge}
                  width={1280}
                  height={720}
                  className="w-full h-full object-cover object-center brightness-[1.03] contrast-[1.08] transition-all duration-700"
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-20"
                  style={{
                    background: "linear-gradient(180deg, transparent 0%, rgba(4, 15, 38, 0.92) 100%)",
                  }}
                />
                <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#020817]/90 border border-sky-400/60 text-sky-200 text-[11px] font-bold shadow-lg backdrop-blur-md">
                  {activeSlide.badge}
                </span>
                <span className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-[#020817]/90 border border-white/25 text-white text-[11px] font-mono font-bold shadow-lg">
                  0{currentSlide + 1} / 0{heroSlides.length}
                </span>
              </div>

              <div className="p-4 sm:p-5 space-y-3.5 bg-[#040f26] border-t border-white/15">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-300">
                      {activeSlide.metric}
                    </div>
                    <p className="text-sm text-white font-semibold leading-snug">
                      {activeSlide.caption}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <div className="flex items-center gap-1.5">
                    {heroSlides.map((s, idx) => (
                      <button
                        key={s.badge}
                        type="button"
                        onClick={() => setCurrentSlide(idx)}
                        aria-label={s.badge}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          idx === currentSlide ? "w-8 bg-sky-400" : "w-2 bg-white/40 hover:bg-white/80"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handlePrevSlide}
                      aria-label="Önceki slayt"
                      className="h-8 w-8 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white grid place-items-center transition-colors"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextSlide}
                      aria-label="Sonraki slayt"
                      className="h-8 w-8 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white grid place-items-center transition-colors"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
