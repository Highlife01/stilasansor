import { useState, useEffect } from "react";
import { ArrowRight, Calculator, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";

import slidePanoramic from "@/assets/elev-panoramic-glass.webp";
import slidePassenger from "@/assets/elev-passenger-luxury.webp";
import slideMaintenance from "@/assets/elev-maintenance-tech.webp";
import slideHospital from "@/assets/elev-hospital-stretcher.webp";
import slideFreight from "@/assets/elev-freight-industrial.webp";

const heroSlides = [
  {
    image: slidePanoramic,
    badge: "Panoramik Lamine Cam Sistemler",
    caption: "AVM, otel ve plazalar için 180° / 360° seyir açılı mimari cam kabinler.",
    metric: "EN 81-20 • Mimari Cam",
  },
  {
    image: slidePassenger,
    badge: "MRL Dişlisiz Yolcu Asansörleri",
    caption: "Konut ve iş merkezleri için sessiz VVVF sürüş konforu ve paslanmaz kabinler.",
    metric: "4–21 Kişi • 320–1600 kg",
  },
  {
    image: slideMaintenance,
    badge: "Aylık Bakım & Yeşil Etiket",
    caption: "Adana ve çevresinde TSE HYB belgeli periyodik bakım ve hızlı teknik servis.",
    metric: "4500+ Yıllık Bakım Kontrolü",
  },
  {
    image: slideHospital,
    badge: "Hastane & Sedye Asansörleri",
    caption: "AISI 304 antibakteriyel kabin, hassas kat hizalama ve UPS kurtarma desteği.",
    metric: "1600–2500 kg • UPS Destekli",
  },
  {
    image: slideFreight,
    badge: "Yük, Araç & Sanayi Asansörleri",
    caption: "Fabrika, depo ve otoparklara özel yüksek kapasiteli ağır hizmet sistemleri.",
    metric: "1000–10.000 kg Kapasite",
  },
];

export const Hero = () => {
  const { t, isRTL } = useLanguage();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loadedSlides, setLoadedSlides] = useState<Set<number>>(() => new Set([0]));

  useEffect(() => {
    setLoadedSlides((prev) => {
      const nextIdx = (currentSlide + 1) % heroSlides.length;
      if (prev.has(currentSlide) && prev.has(nextIdx)) return prev;
      const updated = new Set(prev);
      updated.add(currentSlide);
      updated.add(nextIdx);
      return updated;
    });
  }, [currentSlide]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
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
    <section className="relative min-h-[560px] lg:min-h-[76vh] flex items-center overflow-x-hidden overflow-y-hidden pt-24 sm:pt-28 lg:pt-32 pb-12 lg:pb-16 bg-[#020817]">
      {/* Vivid Background Slide with Directional High-Contrast Scrim */}
      <div className="absolute inset-0 z-0">
        {heroSlides.map((slide, index) => {
          const isActive = index === currentSlide;
          const shouldMount = isActive || loadedSlides.has(index);
          if (!shouldMount) return null;
          return (
            <div
              key={slide.badge}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                isActive ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            >
              <img
                src={slide.image}
                alt={slide.badge}
                width={1280}
                height={714}
                loading={index === 0 ? "eager" : "lazy"}
                decoding={index === 0 ? "sync" : "async"}
                {...({ fetchpriority: index === 0 ? "high" : "low" } as Record<string, string>)}
                className="w-full h-full object-cover object-center brightness-[0.90] contrast-[1.12] saturate-[1.06]"
              />
            </div>
          );
        })}
        <div
          className="absolute inset-0 lg:hidden"
          style={{
            background:
              "linear-gradient(180deg, rgba(2, 8, 23, 0.90) 0%, rgba(2, 8, 23, 0.84) 65%, rgba(2, 8, 23, 0.96) 100%)",
          }}
        />
        <div
          className="hidden lg:block absolute inset-0"
          style={{
            background: isRTL
              ? "linear-gradient(264deg, rgba(2, 8, 23, 0.96) 0%, rgba(2, 8, 23, 0.90) 45%, rgba(2, 8, 23, 0.56) 72%, rgba(2, 8, 23, 0.34) 100%)"
              : "linear-gradient(96deg, rgba(2, 8, 23, 0.96) 0%, rgba(2, 8, 23, 0.90) 45%, rgba(2, 8, 23, 0.56) 72%, rgba(2, 8, 23, 0.34) 100%)",
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Clean, High-Contrast Primary Copy */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-5 min-w-0">
            <div className="inline-flex items-center px-3.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/70 text-amber-100 text-[11px] sm:text-xs font-bold tracking-wide backdrop-blur-md">
              <span>{t("heroBadge", "STİL ASANSÖR • 1972’DEN GÜNÜMÜZE ADANA")}</span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl lg:text-[3.1rem] font-extrabold leading-[1.12] tracking-tight text-white break-words [text-shadow:0_4px_24px_rgba(2,8,23,0.92)]">
              {t("heroTitle1", "Adana ve Çevre İllerde")}{" "}
              <span className="text-sky-300">
                {t("heroTitleHighlight", "Profesyonel Asansör")}
              </span>{" "}
              {t("heroTitle2", "Montaj & Bakım")} {t("heroTitleHighlight2", "Çözümleri")}
            </h1>

            <p className="geo-summary text-sm sm:text-base text-slate-100 font-normal max-w-xl leading-relaxed [text-shadow:0_2px_12px_rgba(2,8,23,0.9)]">
              {t(
                "heroDesc",
                "Konut, hastane, otel ve sanayi yapıları için EN 81-20 standartlarında yeni asansör montajı, aylık TSE HYB periyodik bakım ve yeşil etiket modernizasyonu sunuyoruz."
              )}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                asChild
                size="lg"
                className="rounded-full bg-sky-400 hover:bg-sky-300 text-slate-950 font-extrabold px-6 h-11 text-sm shadow-[0_10px_28px_rgba(56,189,248,0.35)] group transition-all"
              >
                <Link to="/iletisim">
                  {t("heroCtaQuote", "Ücretsiz Keşif İste")}
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <a
                href="#kesif-yapilandirici"
                className="inline-flex items-center justify-center rounded-full border border-white/65 bg-white/10 hover:bg-white/20 text-white font-bold px-5 h-11 text-sm backdrop-blur-md transition-colors"
              >
                <Calculator className="mr-2 h-4 w-4 text-sky-300" />
                {t("heroCtaCalculator", "Keşif Yapılandırıcı ↓")}
              </a>
            </div>
          </div>

          {/* Right Side Clean Framed Visual Showcase */}
          <div className="lg:col-span-5 min-w-0">
            <div className="rounded-2xl sm:rounded-3xl overflow-hidden border border-white/25 bg-[#040f26]/95 shadow-[0_24px_60px_rgba(0,0,0,0.7)]">
              <div className="relative aspect-[16/10] bg-slate-950 overflow-hidden">
                <img
                  src={activeSlide.image}
                  alt={activeSlide.badge}
                  width={1280}
                  height={714}
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover object-center brightness-[1.03] contrast-[1.08] transition-all duration-700"
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-16"
                  style={{
                    background: "linear-gradient(180deg, transparent 0%, rgba(4, 15, 38, 0.90) 100%)",
                  }}
                />
                <span className="absolute top-3 start-3 px-2.5 py-1 rounded-full bg-[#020817]/90 border border-sky-400/50 text-sky-200 text-[11px] font-bold backdrop-blur-md">
                  {activeSlide.badge}
                </span>
                <span className="absolute top-3 end-3 px-2.5 py-1 rounded-full bg-[#020817]/90 border border-white/25 text-white text-[11px] font-mono font-bold">
                  0{currentSlide + 1} / 0{heroSlides.length}
                </span>
              </div>

              <div className="p-4 space-y-3 bg-[#040f26] border-t border-white/10">
                <div>
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-300">
                    {activeSlide.metric}
                  </div>
                  <p className="text-xs sm:text-sm text-white font-medium leading-snug mt-0.5">
                    {activeSlide.caption}
                  </p>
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
                          idx === currentSlide ? "w-7 bg-sky-400" : "w-2 bg-white/35 hover:bg-white/75"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handlePrevSlide}
                      aria-label="Önceki slayt"
                      className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/25 border border-white/25 text-white grid place-items-center transition-colors"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextSlide}
                      aria-label="Sonraki slayt"
                      className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/25 border border-white/25 text-white grid place-items-center transition-colors"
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
