import { useState, useEffect, useRef } from "react";
import { ArrowRight, ShieldCheck, Sparkles, Award, Calculator, CheckCircle2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { submitPublicLead } from "@/lib/adminStorage";
import {
  checkSubmissionCooldown,
  isHoneypotTripped,
  markFormSubmitted,
  validatePublicLeadInput,
} from "@/lib/formGuard";
import { useLanguage } from "@/context/LanguageContext";
import { CABIN_DESIGN_ALTERNATIVES } from "@/data/cabinDesigns";
import { toast } from "sonner";
import { trackConversion } from "@/lib/conversionTracker";

import slidePassenger from "@/assets/elev-passenger-luxury.jpg";
import slidePanoramic from "@/assets/elev-panoramic-glass.jpg";
import slideHospital from "@/assets/elev-hospital-stretcher.jpg";
import slideMaintenance from "@/assets/elev-maintenance-tech.jpg";
import slideFreight from "@/assets/elev-freight-industrial.jpg";

const heroSlides = [
  {
    image: slidePassenger,
    badge: "20+ Yıllık Tecrübe • TS EN 81-20 & CE Uyumlu Montaj",
    caption: "MRL Dişlisiz Yolcu Asansörlerinde Sessiz VVVF Sürüş Konforu ve Paslanmaz Kabin Tasarımları",
  },
  {
    image: slidePanoramic,
    badge: "Panoramik Lamine Cam Asansör Sistemleri",
    caption: "AVM, Otel ve İş Merkezleri İçin 180° / 360° Görüş Açılı Mimari Cam Kabinler",
  },
  {
    image: slideMaintenance,
    badge: "4500+ Bakım & Servis • Hızlı Teknik Müdahale",
    caption: "Adana ve Çukurova Genelinde TSE HYB Belgeli Periyodik Bakım ve Hızlı Kurtarma Ekipleri",
  },
  {
    image: slideHospital,
    badge: "Hastane & Sedye Asansörleri • AISI 304 İnox",
    caption: "Sağlık Kuruluşlarına Özel Milimetrik Kat Hizalama, Antibakteriyel Kabin ve UPS Güç Desteği",
  },
  {
    image: slideFreight,
    badge: "Yük, Araç & Sanayi Asansörleri (1000–10000 kg)",
    caption: "Fabrika, Depo ve Otopark Projeleri İçin Yüksek Taşıma Kapasiteli Ağır Hizmet Sistemleri",
  },
];

const ELEVATOR_MODELS = [
  { id: "insan-630", name: "İnsan (Yolcu) Asansörü — MRL Dişlisiz (8 Kişi / 630 kg)", capacity: 630, stops: 6 },
  { id: "insan-1000", name: "Konut & Plaza Asansörü — VVVF (13 Kişi / 1000 kg)", capacity: 1000, stops: 10 },
  { id: "panoramik", name: "Panoramik Cam Asansör (AVM & Otel — 8–16 Kişi)", capacity: 1000, stops: 5 },
  { id: "sedye-2000", name: "Sedye & Hastane Asansörü (2000 kg / AISI 304 İnox)", capacity: 2000, stops: 6 },
  { id: "yuk-3000", name: "Yük & Araç Asansörü (2000–5000 kg Hidrolik/Halatlı)", capacity: 3000, stops: 4 },
  { id: "villa-engelli", name: "Villa (Homelift) & Engelli Platformu (320–400 kg)", capacity: 400, stops: 3 },
  { id: "bakim-revizyon", name: "Aylık Periyodik Bakım veya Yeşil Etiket Revizyonu", capacity: 630, stops: 8 },
];

const DRIVE_OPTIONS = [
  { id: "MRL Dişlisiz (VVVF)", spec: "Makine Dairesiz • %40 Tasarruf" },
  { id: "Hidrolik Tahrik", spec: "Düşük Kuyu Dibi • Ağır Yük" },
  { id: "Bakım / Revizyon", spec: "TSE HYB • EN 81-80 Uyum" },
];

export const Hero = () => {
  const { t } = useLanguage();
  const [currentSlide, setCurrentSlide] = useState(0);

  const [selectedDrive, setSelectedDrive] = useState("MRL Dişlisiz (VVVF)");
  const [selectedModelId, setSelectedModelId] = useState(ELEVATOR_MODELS[0].id);
  const [stopsCount, setStopsCount] = useState<number>(6);
  const [capacityKg, setCapacityKg] = useState<number>(630);
  const [shaftCount, setShaftCount] = useState<number>(1);
  const [cabinFinish, setCabinFinish] = useState(CABIN_DESIGN_ALTERNATIVES[0].name);
  const [speedSpec, setSpeedSpec] = useState("1.0 m/sn");
  const [doorType, setDoorType] = useState("Tam Otomatik Teleskopik (Paslanmaz)");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [websiteTrap, setWebsiteTrap] = useState("");
  const [showOrderInput, setShowOrderInput] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [submittedConfirmation, setSubmittedConfirmation] = useState<{
    id: string;
    trackingPin: string;
  } | null>(null);
  const formLoadedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const selectedModel = ELEVATOR_MODELS.find((m) => m.id === selectedModelId) || ELEVATOR_MODELS[0];

  const handleModelChange = (id: string) => {
    setSelectedModelId(id);
    const found = ELEVATOR_MODELS.find((m) => m.id === id);
    if (found) {
      setCapacityKg(found.capacity);
      setStopsCount(found.stops);
    }
  };

  const handleQuickOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingOrder) return;
    if (isHoneypotTripped(websiteTrap)) {
      setShowOrderInput(false);
      return;
    }

    const validation = validatePublicLeadInput({
      name: customerName,
      phone: customerPhone,
    });
    if (!validation.ok) {
      toast.error(validation.error || "Lütfen adınızı ve geçerli telefon numaranızı giriniz.");
      return;
    }

    const cooldown = checkSubmissionCooldown("hero_quick_quote");
    if (!cooldown.allowed) {
      toast.error(`Spam koruması: Lütfen ${cooldown.waitSeconds} saniye bekleyip tekrar deneyin.`);
      return;
    }

    setSubmittingOrder(true);
    const result = await submitPublicLead({
      kind: "quote",
      customerName: customerName.trim(),
      phone: customerPhone.trim(),
      city: "Çukurova / Adana (Asansör Konfigüratörü)",
      leadSource: "Ana Sayfa Asansör Konfigüratörü",
      glassType: `[${selectedDrive}] ${selectedModel.name} [${cabinFinish}]`,
      thickness: `${speedSpec} • ${doorType} • EN 81-20`,
      dimensions: `${stopsCount} Durak / ${capacityKg} kg (${shaftCount} Kuyu)`,
      totalArea: shaftCount,
      website: websiteTrap,
      formElapsedMs: Date.now() - formLoadedAtRef.current,
    });
    setSubmittingOrder(false);

    if (!result.ok || !result.id) {
      toast.error(result.error || "Talebiniz oluşturulamadı. Lütfen tekrar deneyin.");
      return;
    }

    markFormSubmitted("hero_quick_quote");
    trackConversion("quote_form_submit", `Hero Konfigüratör: ${selectedDrive} / ${selectedModel.name}`);
    const trackingPin = result.trackingPin || "";
    setSubmittedConfirmation({ id: result.id, trackingPin });

    toast.success(
      `Talebiniz (#${result.id} • Takip PIN: ${trackingPin}) kaydedildi! WhatsApp hattına aktarılıyorsunuz.`
    );

    const wpText = encodeURIComponent(
      `Merhaba Stil Asansör,\nWeb sitenizdeki Asansör Keşif Yapılandırıcıdan teklif rica ediyorum:\n\n` +
        `• Talep No: ${result.id}\n` +
        (trackingPin ? `• Takip PIN: ${trackingPin}\n` : "") +
        `• Ad Soyad / Firma: ${customerName}\n` +
        `• Telefon: ${customerPhone}\n` +
        `• Tahrik / Hizmet: ${selectedDrive}\n` +
        `• Asansör Modeli: ${selectedModel.name}\n` +
        `• Durak & Kapasite: ${stopsCount} Durak / ${capacityKg} kg (${shaftCount} Ünite)\n` +
        `• Kabin Kaplaması: ${cabinFinish}\n` +
        `• Hız & Kapı Tipi: ${speedSpec} / ${doorType}\n\n` +
        `Ücretsiz kuyu keşfi ve detaylı fiyat teklifi için dönüşünüzü rica ederim.`
    );
    window.open(`https://wa.me/905446751651?text=${wpText}`, "_blank");
    setShowOrderInput(false);
    setCustomerName("");
    setCustomerPhone("");
  };

  return (
    <section className="relative min-h-[88vh] flex items-center overflow-hidden pt-28 lg:pt-36 pb-24 bg-[#040f26]">
      <div className="absolute inset-0 z-0">
        {heroSlides.map((slide, index) => (
          <div
            key={index}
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
              className="w-full h-full object-cover object-center brightness-[0.82] contrast-[1.05]"
            />
          </div>
        ))}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(95deg, rgba(4, 15, 38, 0.90) 0%, rgba(4, 15, 38, 0.72) 52%, rgba(4, 15, 38, 0.48) 100%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(4, 15, 38, 0.55) 0%, rgba(4, 15, 38, 0.15) 42%, rgba(4, 15, 38, 0.98) 100%)",
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-5 min-w-0">
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/95 backdrop-blur-md border border-sky-200 shadow-lg max-w-full">
              <Sparkles className="h-4 w-4 text-sky-600 shrink-0" />
              <span className="font-display text-[11px] sm:text-xs font-bold tracking-[0.08em] uppercase text-slate-900 leading-snug">
                {t("heroBadge", "STİL ASANSÖR • Çukurova / Adana Mühendislik Merkezi")}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.6)] break-words">
              {t("heroTitle1", "Adana ve Çevre İllerde")}{" "}
              <span className="bg-gradient-to-r from-sky-200 via-sky-300 to-cyan-200 bg-clip-text text-transparent">
                {t("heroTitleHighlight", "Profesyonel Asansör")}
              </span>{" "}
              <span className="text-emerald-300">
                {t("heroTitleHighlight2", "Çözümleri")}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-white max-w-2xl leading-relaxed font-medium bg-slate-900/55 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-white/20 shadow-xl">
              Adana, Mersin, Osmaniye, Hatay, Niğde ve Kayseri&apos;de <strong>20 yılı aşkın tecrübemizle</strong>; insan, yük, panoramik, hastane sedye ve villa asansörlerinin projelendirme &amp; montajını, TS EN 81-80 modernizasyonunu ve 4500+ periyodik bakım &amp; arıza onarımını tek merkezden yürütüyoruz.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link to="/iletisim">
                <Button
                  size="lg"
                  className="rounded-full bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold px-7 h-12 text-sm sm:text-base shadow-[0_10px_30px_rgba(14,165,233,0.45)] group transition-all"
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
                  variant="outline"
                  className="rounded-full border-emerald-400/80 bg-emerald-600/90 hover:bg-emerald-500 text-white font-bold px-6 h-12 text-sm sm:text-base backdrop-blur-md shadow-lg"
                >
                  <MessageCircle className="mr-2 h-4 w-4" />
                  WhatsApp: 0544 675 16 51
                </Button>
              </a>
            </div>

            <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-2xl">
              {[
                { icon: ShieldCheck, label: "TS EN 81-20 / CE", sub: "Tam Güvenlik Normu" },
                { icon: Award, label: "20+ Yıl Deneyim", sub: "100+ Sıfır Kurulum" },
                { icon: Sparkles, label: "4500+ Bakım", sub: "300+ Apartman & Kurum" },
                { icon: CheckCircle2, label: "Hızlı Acil Servis", sub: "Hızlı Kurtarma Ekibi" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-2.5 bg-white/95 backdrop-blur-md rounded-xl p-2.5 border border-slate-200 shadow-md"
                  >
                    <div className="h-8 w-8 rounded-lg bg-sky-50 border border-sky-200 grid place-items-center text-sky-600 shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-slate-900 truncate">{item.label}</div>
                      <div className="text-[10px] text-slate-600 font-medium truncate">{item.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                {heroSlides.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentSlide(idx)}
                    aria-label={s.badge}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === currentSlide ? "w-8 bg-sky-400" : "w-2 bg-white/50 hover:bg-white/80"
                    }`}
                  />
                ))}
              </div>
              <span className="font-display text-xs text-white font-semibold tracking-wide bg-slate-900/75 px-3 py-1 rounded-full border border-white/20">
                {heroSlides[currentSlide].badge}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-[0_24px_60px_rgba(15,23,42,0.35)] relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-3.5">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-sky-600 grid place-items-center text-white shadow-md">
                    <Calculator className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="font-display text-[10px] uppercase tracking-[0.14em] text-sky-600 block font-bold">
                      Asansör Keşif &amp; Bakım Yapılandırıcı
                    </span>
                    <h2 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
                      Sistem, Durak &amp; Kabin Seçin
                    </h2>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold shrink-0">
                  CE • EN 81-20
                </span>
              </div>

              <form onSubmit={handleQuickOrder} className="space-y-3">
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="hero-company-website">Web Sitesi</label>
                  <input
                    id="hero-company-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={websiteTrap}
                    onChange={(e) => setWebsiteTrap(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    1. Tahrik / Hizmet Türü Seçin
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {DRIVE_OPTIONS.map((b) => {
                      const active = selectedDrive === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setSelectedDrive(b.id)}
                          className={`rounded-xl border px-2.5 py-2 text-left transition-all ${
                            active
                              ? "border-sky-600 bg-sky-50 ring-2 ring-sky-500/20"
                              : "border-slate-200 bg-slate-50 hover:border-sky-300"
                          }`}
                        >
                          <div className={`text-[11px] font-extrabold truncate ${active ? "text-sky-700" : "text-slate-900"}`}>
                            {b.id}
                          </div>
                          <div className="text-[9px] font-mono text-slate-500 truncate">{b.spec}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    2. Asansör Tipi / Hizmet Paketi Seçin
                  </label>
                  <select
                    value={selectedModelId}
                    onChange={(e) => handleModelChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-semibold focus:outline-none focus:border-sky-600 focus:bg-white transition-colors"
                  >
                    {ELEVATOR_MODELS.map((item) => (
                      <option key={item.id} value={item.id} className="bg-white text-slate-900">
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    Standart Kapasite Şablonları
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { l: "4 Kişi / 320kg", cap: 320, st: 4 },
                      { l: "6 Kişi / 480kg", cap: 480, st: 6 },
                      { l: "8 Kişi / 630kg", cap: 630, st: 8 },
                      { l: "10 Kişi / 800kg", cap: 800, st: 10 },
                      { l: "13 Kişi / 1000kg", cap: 1000, st: 12 },
                      { l: "26 Kişi Sedye", cap: 2000, st: 6 },
                    ].map((preset) => (
                      <button
                        key={preset.l}
                        type="button"
                        onClick={() => {
                          setCapacityKg(preset.cap);
                          setStopsCount(preset.st);
                        }}
                        className={`text-[10px] font-mono px-2 py-1 rounded-lg border font-bold transition-colors ${
                          capacityKg === preset.cap
                            ? "bg-sky-600 text-white border-sky-600"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:border-sky-300"
                        }`}
                      >
                        {preset.l}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Durak Sayısı</label>
                    <input
                      type="number"
                      min={2}
                      max={45}
                      value={stopsCount}
                      onChange={(e) => setStopsCount(Math.max(2, Number(e.target.value) || 2))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 font-mono text-sm font-bold focus:outline-none focus:border-sky-600 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Kapasite (kg)</label>
                    <input
                      type="number"
                      min={250}
                      max={10000}
                      step={50}
                      value={capacityKg}
                      onChange={(e) => setCapacityKg(Math.max(250, Number(e.target.value) || 630))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 font-mono text-sm font-bold focus:outline-none focus:border-sky-600 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Kuyu / Ünite</label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={shaftCount}
                      onChange={(e) => setShaftCount(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 font-mono text-sm font-bold focus:outline-none focus:border-sky-600 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Kabin Kaplama</label>
                    <select
                      value={cabinFinish}
                      onChange={(e) => setCabinFinish(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-semibold"
                    >
                      {CABIN_DESIGN_ALTERNATIVES.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name} ({c.code})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Nominal Hız</label>
                    <select
                      value={speedSpec}
                      onChange={(e) => setSpeedSpec(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-semibold"
                    >
                      <option value="0.63 m/sn">0.63 m/sn (Ekonomik)</option>
                      <option value="1.0 m/sn">1.0 m/sn (Standart)</option>
                      <option value="1.6 m/sn">1.6 m/sn (Yüksek Kat)</option>
                      <option value="2.0 m/sn">2.0 m/sn (Plaza Hızlı)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Kat Kapısı</label>
                    <select
                      value={doorType}
                      onChange={(e) => setDoorType(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-semibold"
                    >
                      <option value="Tam Otomatik Teleskopik (Paslanmaz)">Tam Otomatik Paslanmaz</option>
                      <option value="Tam Otomatik Camlı (Panoramik)">Tam Otomatik Camlı</option>
                      <option value="Merkezi (Ortadan Açılır)">Merkezi (Ortadan Açılır)</option>
                    </select>
                  </div>
                </div>

                <div className="rounded-2xl bg-sky-50/90 border border-sky-200 p-3.5 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-slate-700 font-semibold">
                      Konfigürasyon: <span className="text-slate-900 font-mono font-bold">{stopsCount} Durak • {capacityKg} kg</span> ({shaftCount} Kuyu)
                    </div>
                    <div className="text-[11px] text-sky-800 font-medium mt-0.5 truncate max-w-[260px]">
                      {selectedDrive} • {cabinFinish} • {speedSpec}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="inline-block text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-emerald-600 text-white">
                      Ücretsiz Kuyu Keşfi
                    </span>
                  </div>
                </div>

                {submittedConfirmation && (
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-3 text-xs text-emerald-950 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold">Talep Kaydedildi:</span>{" "}
                      <span className="font-mono font-extrabold">{submittedConfirmation.id}</span>
                      {submittedConfirmation.trackingPin && (
                        <>
                          {" • "}Takip PIN:{" "}
                          <span className="font-mono font-extrabold bg-emerald-200 px-1.5 py-0.5 rounded">
                            {submittedConfirmation.trackingPin}
                          </span>
                        </>
                      )}
                    </div>
                    <Link
                      to={`/siparis-takip?id=${encodeURIComponent(submittedConfirmation.id)}${
                        submittedConfirmation.trackingPin
                          ? `&pin=${encodeURIComponent(submittedConfirmation.trackingPin)}`
                          : ""
                      }`}
                      className="font-bold text-emerald-800 underline hover:text-emerald-950"
                    >
                      Takip Ekranı →
                    </Link>
                  </div>
                )}

                {!showOrderInput ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <Button
                      type="button"
                      onClick={() => {
                        formLoadedAtRef.current = Date.now();
                        setShowOrderInput(true);
                      }}
                      className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-11 text-xs shadow-md"
                    >
                      <MessageCircle className="mr-1.5 h-4 w-4" />
                      WhatsApp&apos;tan Keşif / Teklif Al
                    </Button>
                    <Link to="/hesaplama" className="w-full">
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full rounded-xl border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold h-11 text-xs"
                      >
                        Çoklu Kuyu &amp; Bakım Hesapla →
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-2.5 pt-2 border-t border-slate-200 animate-fade-up">
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        placeholder="Adınız / Site / Firma *"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs focus:outline-none focus:border-sky-600"
                      />
                      <input
                        type="tel"
                        required
                        placeholder="Telefon Numaranız *"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs focus:outline-none focus:border-sky-600"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="submit"
                        disabled={submittingOrder}
                        className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-10 text-xs"
                      >
                        {submittingOrder
                          ? "Hazırlanıyor..."
                          : "WhatsApp'tan Gönder (0544 675 16 51)"}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setShowOrderInput(false)}
                        className="text-xs text-slate-600 hover:text-slate-900 h-10 px-3"
                      >
                        İptal
                      </Button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
