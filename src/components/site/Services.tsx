import { useState } from "react";
import {
  Building2,
  PackageCheck,
  Sparkles,
  HeartPulse,
  Home,
  Wrench,
  RefreshCw,
  ArrowUpRight,
  Palette,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/LanguageContext";
import {
  CABIN_DESIGN_ALTERNATIVES,
  CABIN_DESIGN_FEATURES,
  ELEVATOR_SAFETY_SYSTEMS,
} from "@/data/cabinDesigns";
import { trackConversion } from "@/lib/conversionTracker";

import imgPassenger from "@/assets/elev-passenger-luxury.jpg";
import imgPanoramic from "@/assets/elev-panoramic-glass.jpg";
import imgHospital from "@/assets/elev-hospital-stretcher.jpg";
import imgFreight from "@/assets/elev-freight-industrial.jpg";
import imgMaintenance from "@/assets/elev-maintenance-tech.jpg";
import imgModernization from "@/assets/elev-modernization-cabin.jpg";

const services = [
  {
    icon: Building2,
    title: "İnsan (Yolcu) Asansörleri",
    badge: "MRL Dişlisiz • 4–21 Kişi",
    href: "/urunler/insan-asansorleri",
    image: imgPassenger,
    desc: "Konut, apartman, site ve rezidanslar için TS EN 81-20 standardında sessiz dişlisiz senkron motorlu, frekans kontrollü (VVVF) yüksek konforlu yolcu asansörleri.",
    specs: ["320 kg – 1600 kg Kapasite", "Makine Dairesiz (MRL)", "%40 Enerji Tasarrufu"],
  },
  {
    icon: PackageCheck,
    title: "Yük & Araç Asansörleri",
    badge: "1000 – 10.000 kg",
    href: "/urunler/yuk-asansorleri",
    image: imgFreight,
    desc: "Fabrika, lojistik depo, alışveriş merkezi ve kapalı otoparklar için takviyeli karkaslı, baklava desen zeminli ağır hizmet hidrolik veya halatlı yük ve araç asansörleri.",
    specs: ["Endüstriyel Şasi", "Hidrolik & Halatlı", "Çift Hızlı Ağır Kapı"],
  },
  {
    icon: Sparkles,
    title: "Panoramik Cam Asansörler",
    badge: "180° / 360° Lamine Cam",
    href: "/urunler/panoramik-asansorler",
    image: imgPanoramic,
    desc: "AVM, otel, iş merkezi ve prestijli yapılar için çift kat lamine güvenlik camlı, çelik veya alüminyum giydirme şaftlı mimari seyir asansörleri.",
    specs: ["Dairesel / Köşeli Kabin", "10+10 mm Lamine Cam", "Mimari LED Aydınlatma"],
  },
  {
    icon: HeartPulse,
    title: "Sedye & Hastane Asansörleri",
    badge: "1600 – 2500 kg • Hijyenik",
    href: "/urunler/sedye-asansorleri",
    image: imgHospital,
    desc: "Hastaneler, tıp merkezleri ve yaşlı bakım yurtları için AISI 304 antibakteriyel paslanmaz kabin, sedye çarpma bandı, milimetrik kat seviyeleme ve UPS tahliye sistemi.",
    specs: ["AISI 304 İnox Kabin", "UPS Acil Kurtarma", "Milimetrik Kat Ayarı"],
  },
  {
    icon: Home,
    title: "Villa (Homelift) & Engelli Asansörleri",
    badge: "Düşük Kuyu Dibi • 220V",
    href: "/urunler/villa-engelli-asansorleri",
    image: imgModernization,
    desc: "Müstakil villalar, dubleks konutlar ve kamu binaları için 220V ev elektriğiyle çalışabilen kompakt Homelift çözümleri ve TS EN 81-70 engelli erişim platformları.",
    specs: ["Kompakt Kuyu Ölçüsü", "Sessiz Hidrolik / MRL", "EN 81-70 Erişilebilirlik"],
  },
  {
    icon: Wrench,
    title: "Periyodik Bakım & Arıza",
    badge: "4500+ Bakım Tecrübesi",
    href: "/urunler/bakim-ariza-servisi",
    image: imgMaintenance,
    desc: "TSE HYB belgeli uzman ekiplerle aylık yasal periyodik bakım, orijinal yedek parça değişimi ve Adana geneli Hızlı hızlı acil kurtarma müdahalesi.",
    specs: ["Hızlı Acil Kurtarma", "TSE HYB Standart Bakım", "Şeffaf Dijital Rapor"],
  },
];

const standardElevatorMatrix = [
  { cap: "4 Kişi / 320 kg", spec: "Villa & Butik Apartman Asansörü", detail: "Kuyu: min 145×150 cm • Hız: 0.63–1.0 m/sn • 70–80 cm Otomatik Kapı" },
  { cap: "6 Kişi / 480 kg", spec: "Standart Apartman Yolcu Asansörü", detail: "Kuyu: min 160×165 cm • Hız: 1.0 m/sn MRL • 80 cm Teleskopik Kapı" },
  { cap: "8 Kişi / 630 kg", spec: "Yeni Yönetmelik Standart Konut", detail: "Kuyu: min 175×185 cm • EN 81-70 Engelli Uyumlu • 90 cm Otomatik Kapı" },
  { cap: "10 Kişi / 800 kg", spec: "Yüksek Katlı Rezidans Asansörü", detail: "Kuyu: min 190×210 cm • Hız: 1.0–1.6 m/sn • Çift Frenli Dişlisiz Motor" },
  { cap: "13 Kişi / 1000 kg", spec: "Site, Plaza & Yoğun Trafik Asansörü", detail: "Kuyu: min 210×220 cm • Hız: 1.6–2.0 m/sn • Grup Kumandalı VVVF Pano" },
  { cap: "21 Kişi / 1600 kg", spec: "AVM, Otel & Küçük Sedye Asansörü", detail: "Kuyu: min 240×270 cm • Merkezi / Teleskopik 110–120 cm Kapı" },
  { cap: "26 Kişi / 2000 kg", spec: "Tam Boy Hastane & Sedye Asansörü", detail: "Kuyu: min 255×295 cm • Antibakteriyel İnox • UPS + Öncelikli Çağrı" },
  { cap: "2000 – 5000 kg", spec: "Sanayi Yük & Araç Platform Asansörü", detail: "Hidrolik veya Redüktörlü Çift Halat • Baklava Sac Zemin & Işık Perdesi" },
  { cap: "Aylık Bakım", spec: "TSE HYB Periyodik Bakım & Arıza", detail: "Ayda 1 zorunlu teknik kontrol + Hızlı kurtarma + 30 dk – 1 saat müdahale" },
  { cap: "EN 81-80 Revizyon", spec: "Kırmızı / Sarıdan Yeşil Etikete Geçiş", detail: "Kapı kilidi, kabin iç kapı, regülatör, tampon ve pano modernizasyonu" },
];

export const Services = () => {
  const { t } = useLanguage();
  const [activeCabin, setActiveCabin] = useState(CABIN_DESIGN_ALTERNATIVES[0]);

  return (
    <section id="hizmetler" className="relative py-24 overflow-hidden bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 overflow-hidden">
        {/* Section Header */}
        <div className="max-w-3xl mb-14 space-y-4">
          <span className="inline-block font-display text-xs uppercase tracking-[0.14em] text-sky-700 font-bold bg-sky-100/80 px-3.5 py-1.5 rounded-full border border-sky-200">
            {t("servicesBadge", "Stil Asansör Hizmet & Sistem Kataloğu")}
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.025em] text-slate-900 break-words">
            Kurulum, Bakım &amp;{" "}
            <span className="text-gradient">Modern Asansör Sistemleri</span>
          </h2>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed font-normal">
            Konut, hastane, okul, otel ve endüstriyel tesisler için sıfır asansör projelendirme &amp; montajından kırmızı etiket revizyonuna ve Hızlı kesintisiz bakıma kadar uçtan uca mühendislik sunuyoruz.
          </p>
        </div>

        {/* 3 Core Engineering Pillars */}
        <div className="mb-12 grid md:grid-cols-3 gap-5">
          {[
            {
              title: "Sıfır Kurulum",
              tag: "TS EN 81-20 & CE",
              series: "İnsan • Panoramik • Sedye • Yük • Villa",
              desc: "Kuyu rölevesi, trafik hesabı, CE uygunluk sertifikası ve yeşil etiket garantisiyle anahtar teslim yeni asansör montajı.",
              to: "/urunler/insan-asansorleri",
            },
            {
              title: "Bakım & Arıza",
              tag: "TSE HYB Yetkili",
              series: "4500+ Bakım • Hızlı Kurtarma Müdahalesi",
              desc: "Apartman, site ve işletmeler için aylık düzenli koruyucu bakım, yağlama/ayar kontrolleri ve Hızlı acil arıza müdahalesi.",
              to: "/urunler/bakim-ariza-servisi",
            },
            {
              title: "Revizyon & Yeşil Etiket",
              tag: "TS EN 81-80 Uyum",
              series: "Kırmızı & Sarı Etiket Giderme",
              desc: "Belediye ve A-Tipi muayene eksikliklerinin giderilmesi, yeni nesil VVVF pano, otomatik kabin kapısı ve modern kabin yenileme.",
              to: "/urunler/revizyon-modernizasyon",
            },
          ].map((b) => (
            <div
              key={b.title}
              className="rounded-3xl bg-white border border-slate-200 hover:border-sky-400 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="font-serif text-2xl font-extrabold text-slate-900">{b.title}</span>
                  <span className="text-[10px] font-mono uppercase font-bold px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                    {b.tag}
                  </span>
                </div>
                <div className="text-xs font-mono font-bold text-sky-700 mb-2">{b.series}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{b.desc}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-sky-600">
                <span>Adana &amp; 7 İl Hizmet Ağı</span>
                <Link to={b.to} className="hover:text-sky-800">
                  Detayları İncele →
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* 6 Main Elevator Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
          {services.map((s) => {
            const Icon = s.icon;
            return (
              <Link
                to={s.href}
                key={s.title}
                className="group relative bg-white rounded-3xl overflow-hidden transition-all duration-500 hover:-translate-y-1.5 border border-slate-200 hover:border-sky-400 flex flex-col justify-between shadow-md hover:shadow-xl"
              >
                <div>
                  <div className="relative h-52 overflow-hidden bg-slate-100">
                    <img
                      src={s.image}
                      alt={s.title}
                      width={1280}
                      height={720}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-slate-900/15 to-transparent" />
                    <div className="absolute top-3.5 left-3.5 h-11 w-11 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 grid place-items-center text-sky-600 shadow-md">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="absolute top-3.5 right-3.5 text-[11px] font-mono uppercase tracking-wider px-3 py-1 rounded-full bg-slate-900/85 backdrop-blur-md text-white border border-white/20 font-semibold">
                      {s.badge}
                    </span>
                  </div>

                  <div className="p-6 sm:p-7">
                    <h3 className="font-serif text-xl sm:text-2xl font-bold mb-2.5 text-slate-900 group-hover:text-sky-600 transition-colors">
                      {s.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-5 font-normal">
                      {s.desc}
                    </p>
                  </div>
                </div>

                <div className="px-6 sm:px-7 pb-6 pt-4 border-t border-slate-100 space-y-4 bg-slate-50/60">
                  <div className="flex flex-wrap gap-1.5">
                    {s.specs.map((sp) => (
                      <span
                        key={sp}
                        className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-white text-slate-700 border border-slate-200 font-semibold"
                      >
                        {sp}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold text-sky-600 group-hover:text-sky-700">
                    <span>{t("servicesViewDetail", "Teknik Özellikleri İncele")}</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Interactive 3-Column Cabin Design & Material Configurator Showcase */}
        <div className="mt-20 bg-white rounded-3xl p-7 sm:p-10 border border-slate-200 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10 pb-6 border-b border-slate-100">
            <div>
              <span className="inline-flex items-center gap-2 font-display text-xs uppercase tracking-[0.14em] text-sky-700 font-bold mb-2">
                <Palette className="h-4 w-4 text-sky-600" />
                Canlı Kabin İç Tasarımı Önizleme • {CABIN_DESIGN_ALTERNATIVES.length} Farklı Malzeme
              </span>
              <h3 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                Asansör Kabin Tasarım Alternatifleri
              </h3>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold px-3.5 py-1.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">
                Seçili: {activeCabin.name} ({activeCabin.code})
              </span>
              <Link to="/urunler/revizyon-modernizasyon">
                <Button variant="outline" size="sm" className="rounded-full border-slate-300 text-xs font-bold">
                  <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                  Kabin Revizyonu →
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Column: 4 Engineering Feature Blocks */}
            <div className="lg:col-span-4 space-y-4 flex flex-col justify-between">
              {CABIN_DESIGN_FEATURES.map((feat, i) => (
                <div
                  key={i}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 hover:border-sky-300 hover:bg-white transition-all shadow-sm"
                >
                  <h4 className="font-serif text-base font-bold text-slate-900 mb-1.5 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0" />
                    <span>{feat.title}</span>
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-normal">{feat.desc}</p>
                </div>
              ))}
            </div>

            {/* Center Column: Interactive Live Architectural Cabin Render */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center bg-gradient-to-b from-slate-100 to-slate-200/80 rounded-3xl p-6 border border-slate-200 min-h-[420px]">
              {/* Simulated Architectural Elevator Cabin Interior */}
              <div
                className="relative w-full max-w-[270px] h-[330px] rounded-2xl overflow-hidden shadow-2xl border-4 flex flex-col justify-between p-4 transition-all duration-300"
                style={{
                  background: activeCabin.panelGradient,
                  borderColor: activeCabin.trimColor,
                }}
              >
                {/* Ceiling LED Lighting */}
                <div
                  className="h-4 w-full rounded-lg shadow-inner border border-white/40"
                  style={{
                    backgroundColor: activeCabin.ledColor,
                    boxShadow: `0 6px 24px ${activeCabin.ledColor}`,
                  }}
                />

                {/* Back Mirror & Handrail & COP Display */}
                <div className="relative flex-1 my-3 flex items-center justify-between gap-2">
                  {/* Left Side Panel */}
                  <div className="w-4 h-full rounded-sm bg-black/15 border-r border-white/20" />

                  {/* Half Mirror Center */}
                  <div className="flex-1 h-full rounded-lg bg-gradient-to-br from-white/35 via-sky-100/20 to-black/15 border border-white/40 backdrop-blur-sm flex flex-col justify-between p-2.5">
                    <div className="flex justify-between items-center text-[9px] font-mono text-white bg-slate-950/65 px-2 py-0.5 rounded">
                      <span>STİL</span>
                      <span className="text-emerald-300">▲ 08</span>
                    </div>
                    {/* Stainless Handrail Bar */}
                    <div
                      className="h-2.5 w-full rounded-full shadow-md border border-white/50 my-auto"
                      style={{ backgroundColor: activeCabin.trimColor }}
                    />
                    <div className="text-[8px] font-mono text-center text-white/90 bg-slate-900/50 rounded py-0.5">
                      {activeCabin.code} • EN 81-20
                    </div>
                  </div>

                  {/* Right Touch COP Panel */}
                  <div className="w-7 h-full rounded-md bg-slate-950/90 border border-slate-600 p-1 flex flex-col items-center justify-between">
                    <div className="w-full h-5 rounded bg-sky-500/30 border border-sky-400/50 flex items-center justify-center text-[8px] font-mono font-bold text-sky-200">
                      8
                    </div>
                    <div className="grid grid-cols-2 gap-0.5">
                      {Array.from({ length: 8 }).map((_, idx) => (
                        <span
                          key={idx}
                          className="w-1.5 h-1.5 rounded-full bg-amber-300/80"
                        />
                      ))}
                    </div>
                    <span className="w-2.5 h-2 rounded-sm bg-emerald-400" />
                  </div>
                </div>

                {/* Heavy-duty Granite/Composite Cabin Floor */}
                <div
                  className="h-5 w-full rounded-md border-t border-white/30"
                  style={{ backgroundColor: activeCabin.floorColor }}
                />
              </div>

              <div className="mt-5 text-center">
                <div className="font-serif text-lg font-bold text-slate-900">
                  {activeCabin.name}
                </div>
                <div className="text-xs font-mono text-sky-700 font-semibold mt-0.5">
                  {activeCabin.spec}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">{activeCabin.usage}</div>
              </div>
            </div>

            {/* Right Column: 12 Material Swatches Grid */}
            <div className="lg:col-span-4 flex flex-col justify-between">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Kabin Kaplama Seçin ({CABIN_DESIGN_ALTERNATIVES.length} Seri)
                  </span>
                  <span className="text-[11px] text-slate-500">Tıklayarak Önizleyin</span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-2.5">
                  {CABIN_DESIGN_ALTERNATIVES.map((c) => {
                    const isSelected = activeCabin.id === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setActiveCabin(c)}
                        title={`${c.name} (${c.code})`}
                        className={`group flex flex-col items-center p-2 rounded-2xl border transition-all ${
                          isSelected
                            ? "border-sky-600 bg-sky-50 ring-2 ring-sky-500/30 shadow-md scale-[1.03]"
                            : "border-slate-200 bg-slate-50 hover:border-sky-300 hover:bg-white"
                        }`}
                      >
                        <div
                          className="w-11 h-11 rounded-xl border border-slate-300 shadow-inner mb-1.5"
                          style={{ background: c.panelGradient }}
                        />
                        <span className="text-[10px] font-bold text-slate-800 text-center leading-tight line-clamp-1">
                          {c.name}
                        </span>
                        <span className="text-[9px] font-mono text-slate-500">{c.code}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200">
                <Link to="/hesaplama" className="w-full block">
                  <Button className="w-full rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs h-10 shadow-sm">
                    {activeCabin.name} Kabinli Teklif Oluştur →
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Elevator Safety Systems Strip */}
          <div className="mt-8 pt-7 border-t border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h4 className="font-serif text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  <span>Standart Donanım: 6 Kritik Asansör Emniyet Teknolojisi</span>
                </h4>
                <p className="text-xs text-slate-600">
                  Kurduğumuz ve modernize ettiğimiz tüm sistemlerde CE ve TS EN 81-20 uyarınca uygulanan standart güvenlik bileşenleri:
                </p>
              </div>
              <Link
                to="/uretim-teknolojisi"
                className="text-xs font-bold text-sky-600 hover:text-sky-800 shrink-0"
              >
                Mühendislik Detaylarını İncele →
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-3">
              {ELEVATOR_SAFETY_SYSTEMS.map((g) => (
                <div
                  key={g.id}
                  className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 hover:border-sky-400 transition-all"
                >
                  <div className="flex items-center gap-2.5 mb-2">
                    <span
                      className={`w-7 h-7 rounded-lg bg-gradient-to-br ${g.gradientClass} border border-slate-300 shrink-0`}
                    />
                    <span className="font-bold text-xs text-slate-900 leading-tight">
                      {g.name}
                    </span>
                  </div>
                  <div className="text-[10px] font-mono text-sky-700 font-semibold mb-1">
                    {g.standard}
                  </div>
                  <p className="text-[11px] text-slate-600 line-clamp-2">{g.benefit}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Standard Elevator Capacity & Shaft Matrix */}
        <div className="mt-16 bg-white rounded-3xl p-7 sm:p-10 border border-slate-200 shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 font-display text-xs uppercase tracking-[0.14em] text-sky-700 font-bold mb-2">
                <CheckCircle2 className="h-4 w-4 text-sky-600" />
                Standart Kuyu Ölçüleri &amp; Kapasite Planlama Matrisi
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                Bina Tipine Göre Tavsiye Edilen Asansör Kapasiteleri
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl">
                Planlı Alanlar İmar Yönetmeliği ve TS EN 81-20 / 81-70 kriterlerine uygun standart kapasite, kuyu açıklığı ve hız önerilerimiz:
              </p>
            </div>
            <a
              href="https://wa.me/905446751651?text=Merhaba%20Still%20Asans%C3%B6r%2C%20kuyu%20%C3%B6l%C3%A7%C3%BClerimiz%20ve%20durak%20say%C4%B1m%C4%B1za%20g%C3%B6re%20asans%C3%B6r%20teklifi%20almak%20istiyorum."
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackConversion("whatsapp_click", "Services Kapasite Listesi WhatsApp")}
            >
              <Button className="rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5">
                <MessageCircle className="mr-1.5 h-4 w-4" />
                Kuyu Bilgisi Gönder &amp; Teklif Al
              </Button>
            </a>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {standardElevatorMatrix.map((item) => (
              <div
                key={item.cap}
                className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-col justify-between hover:border-sky-400 hover:bg-white transition-all"
              >
                <div>
                  <span className="inline-block text-xs font-mono font-extrabold text-sky-700 bg-sky-100 px-2.5 py-1 rounded-lg border border-sky-200 mb-2.5">
                    {item.cap}
                  </span>
                  <h4 className="font-serif text-sm font-bold text-slate-900 mb-1.5">
                    {item.spec}
                  </h4>
                  <p className="text-[11px] text-slate-600 leading-relaxed">{item.detail}</p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-slate-200/80 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-emerald-700 font-bold">EN 81-20</span>
                  <Link
                    to="/hesaplama"
                    className="text-[11px] font-bold text-sky-600 hover:text-sky-800"
                  >
                    Teklif İste →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
