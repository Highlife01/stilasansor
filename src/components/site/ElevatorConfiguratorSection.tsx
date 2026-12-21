import { useState, useRef } from "react";
import { Calculator, CheckCircle2, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { submitPublicLead } from "@/lib/publicLeadSubmit";
import {
  checkSubmissionCooldown,
  isHoneypotTripped,
  markFormSubmitted,
  validatePublicLeadInput,
} from "@/lib/formGuard";
import { CABIN_DESIGN_ALTERNATIVES } from "@/data/cabinDesigns";
import { toast } from "sonner";
import { trackConversion } from "@/lib/conversionTracker";

const ELEVATOR_MODELS = [
  { id: "insan-630", name: "İnsan Asansörü — MRL Dişlisiz (8 Kişi / 630 kg)", capacity: 630, stops: 6 },
  { id: "insan-1000", name: "Konut & Plaza Asansörü — VVVF (13 Kişi / 1000 kg)", capacity: 1000, stops: 10 },
  { id: "panoramik", name: "Panoramik Cam Asansör (AVM & Otel — 8–16 Kişi)", capacity: 1000, stops: 5 },
  { id: "sedye-2000", name: "Sedye & Hastane Asansörü (2000 kg / AISI 304)", capacity: 2000, stops: 6 },
  { id: "yuk-3000", name: "Yük & Araç Asansörü (2000–5000 kg)", capacity: 3000, stops: 4 },
  { id: "villa-engelli", name: "Villa (Homelift) & Engelli Platformu (320–400 kg)", capacity: 400, stops: 3 },
  { id: "bakim-revizyon", name: "Aylık Periyodik Bakım veya Yeşil Etiket Revizyonu", capacity: 630, stops: 8 },
];

const DRIVE_OPTIONS = [
  { id: "MRL Dişlisiz (VVVF)", spec: "Makine Dairesiz • %40 Tasarruf" },
  { id: "Hidrolik Tahrik", spec: "Düşük Kuyu Dibi • Ağır Yük" },
  { id: "Bakım / Revizyon", spec: "TSE HYB • EN 81-80 Uyum" },
];

export const ElevatorConfiguratorSection = () => {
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
      productType: `[${selectedDrive}] ${selectedModel.name} [${cabinFinish}]`,
      specification: `${speedSpec} • ${doorType} • EN 81-20`,
      dimensions: `${stopsCount} Durak / ${capacityKg} kg (${shaftCount} Kuyu)`,
      totalQty: shaftCount,
      website: websiteTrap,
      formElapsedMs: Date.now() - formLoadedAtRef.current,
    });
    setSubmittingOrder(false);

    if (!result.ok || !result.id) {
      toast.error(result.error || "Talebiniz oluşturulamadı. Lütfen tekrar deneyin.");
      return;
    }

    markFormSubmitted("hero_quick_quote");
    trackConversion("quote_form_submit", `Ana Sayfa Konfigüratör: ${selectedDrive} / ${selectedModel.name}`);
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
    window.open(`https://wa.me/905446751651?text=${wpText}`, "_blank", "noopener,noreferrer");
    setShowOrderInput(false);
    setCustomerName("");
    setCustomerPhone("");
  };

  return (
    <section
      id="kesif-yapilandirici"
      className="scroll-mt-24 py-14 sm:py-16 bg-[#040f26] text-white border-y border-slate-800 overflow-x-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Side Compact Editorial Summary */}
          <div className="lg:col-span-5 space-y-5 min-w-0">
            <span className="inline-flex items-center gap-2 font-display text-xs uppercase tracking-[0.14em] text-sky-300 font-bold bg-sky-950/90 px-3.5 py-1.5 rounded-full border border-sky-500/40 max-w-full">
              <Calculator className="h-3.5 w-3.5 text-sky-300 shrink-0" />
              <span>Hızlı Teknik Yapılandırıcı</span>
            </span>

            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-[1.15] break-words">
              Asansörünüzü <span className="text-sky-300">Adım Adım Planlayın</span>
            </h2>

            <p className="text-slate-200 text-sm sm:text-base leading-relaxed break-words">
              Yeni montaj, aylık TSE HYB bakım veya yeşil etiket revizyonu için tahrik sistemi, durak ve kapasiteyi seçip aynı gün teknik keşif talebi oluşturun.
            </p>

            <div className="space-y-2.5">
              {[
                "Mühendislik hesaplı avan proje ve kuyu yerleşim desteği",
                "Talep No & Takip PIN ile anlık durum sorgulama",
                "Adana merkez ve çevre illerde yerinde keşif",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-100">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="break-words">{item}</span>
                </div>
              ))}
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <a
                href="tel:+903222241616"
                onClick={() => trackConversion("phone_click", "Configurator Section Phone")}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-sky-400 text-white text-xs font-bold transition-colors max-w-full"
              >
                <Phone className="h-4 w-4 text-sky-400 shrink-0" />
                <span>(322) 224 16 16</span>
              </a>
              <Link
                to="/hesaplama"
                className="text-xs font-bold text-amber-300 hover:text-amber-200 underline underline-offset-4"
              >
                Çoklu Kuyu Hesaplayıcı →
              </Link>
            </div>
          </div>

          {/* Right Side Configurator Form Card */}
          <div className="lg:col-span-7 min-w-0">
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border-2 border-slate-200 shadow-[0_24px_60px_rgba(2,6,23,0.45)] w-full max-w-full overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3.5 mb-3.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-9 w-9 rounded-xl bg-sky-700 grid place-items-center text-white shadow-sm shrink-0">
                    <Calculator className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-display text-[10px] uppercase tracking-[0.12em] text-sky-700 block font-extrabold">
                      Asansör Keşif &amp; Bakım Yapılandırıcı
                    </span>
                    <h3 className="font-display text-base sm:text-lg font-extrabold tracking-tight text-slate-950 truncate">
                      Sistem, Durak &amp; Kabin Seçin
                    </h3>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold shrink-0">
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
                  <label className="text-xs font-extrabold text-slate-800 block mb-1.5">
                    1. Tahrik / Hizmet Türü
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {DRIVE_OPTIONS.map((b) => {
                      const active = selectedDrive === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setSelectedDrive(b.id)}
                          className={`rounded-xl border-2 px-3 py-2 text-left transition-all min-w-0 w-full ${
                            active
                              ? "border-sky-700 bg-sky-50 ring-1 ring-sky-600/20"
                              : "border-slate-200 bg-slate-50 hover:border-sky-400"
                          }`}
                        >
                          <div className={`text-xs font-extrabold truncate ${active ? "text-sky-800" : "text-slate-950"}`}>
                            {b.id}
                          </div>
                          <div className="text-[10px] font-mono text-slate-600 truncate mt-0.5">{b.spec}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="cfg-model" className="text-xs font-extrabold text-slate-800 block mb-1">
                    2. Asansör Tipi / Paket
                  </label>
                  <select
                    id="cfg-model"
                    value={selectedModelId}
                    onChange={(e) => handleModelChange(e.target.value)}
                    className="w-full max-w-full min-w-0 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-950 text-xs font-bold focus:outline-none focus:border-sky-700 focus:bg-white transition-colors truncate"
                  >
                    {ELEVATOR_MODELS.map((item) => (
                      <option key={item.id} value={item.id} className="bg-white text-slate-900">
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-extrabold text-slate-700 block mb-1">
                    Kapasite Şablonları
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { l: "320 kg (4 Kişi)", cap: 320, st: 4 },
                      { l: "480 kg (6 Kişi)", cap: 480, st: 6 },
                      { l: "630 kg (8 Kişi)", cap: 630, st: 8 },
                      { l: "800 kg (10 Kişi)", cap: 800, st: 10 },
                      { l: "1000 kg (13 Kişi)", cap: 1000, st: 12 },
                      { l: "2000 kg Sedye", cap: 2000, st: 6 },
                    ].map((preset) => (
                      <button
                        key={preset.l}
                        type="button"
                        onClick={() => {
                          setCapacityKg(preset.cap);
                          setStopsCount(preset.st);
                        }}
                        className={`text-[11px] font-mono px-2 py-1 rounded-lg border font-bold transition-colors ${
                          capacityKg === preset.cap
                            ? "bg-sky-700 text-white border-sky-700"
                            : "bg-slate-50 text-slate-800 border-slate-300 hover:border-sky-500"
                        }`}
                      >
                        {preset.l}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-2">
                  <div className="min-w-0">
                    <label htmlFor="cfg-stops" className="text-[11px] font-extrabold text-slate-800 block mb-1 truncate">
                      Durak
                    </label>
                    <input
                      id="cfg-stops"
                      type="number"
                      min={2}
                      max={45}
                      value={stopsCount}
                      onChange={(e) => setStopsCount(Math.max(2, Number(e.target.value) || 2))}
                      className="w-full min-w-0 px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-950 font-mono text-sm font-bold focus:outline-none focus:border-sky-700 focus:bg-white"
                    />
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="cfg-capacity" className="text-[11px] font-extrabold text-slate-800 block mb-1 truncate">
                      Kapasite (kg)
                    </label>
                    <input
                      id="cfg-capacity"
                      type="number"
                      min={250}
                      max={10000}
                      step={50}
                      value={capacityKg}
                      onChange={(e) => setCapacityKg(Math.max(250, Number(e.target.value) || 630))}
                      className="w-full min-w-0 px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-950 font-mono text-sm font-bold focus:outline-none focus:border-sky-700 focus:bg-white"
                    />
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="cfg-units" className="text-[11px] font-extrabold text-slate-800 block mb-1 truncate">
                      Ünite
                    </label>
                    <input
                      id="cfg-units"
                      type="number"
                      min={1}
                      max={20}
                      value={shaftCount}
                      onChange={(e) => setShaftCount(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full min-w-0 px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-950 font-mono text-sm font-bold focus:outline-none focus:border-sky-700 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="min-w-0">
                    <label htmlFor="cfg-cabin" className="text-[11px] font-extrabold text-slate-800 block mb-1">Kabin Kaplama</label>
                    <select
                      id="cfg-cabin"
                      value={cabinFinish}
                      onChange={(e) => setCabinFinish(e.target.value)}
                      className="w-full max-w-full min-w-0 px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-950 text-xs font-bold truncate"
                    >
                      {CABIN_DESIGN_ALTERNATIVES.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name} ({c.code})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="cfg-speed" className="text-[11px] font-extrabold text-slate-800 block mb-1">Nominal Hız</label>
                    <select
                      id="cfg-speed"
                      value={speedSpec}
                      onChange={(e) => setSpeedSpec(e.target.value)}
                      className="w-full max-w-full min-w-0 px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-950 text-xs font-bold truncate"
                    >
                      <option value="0.63 m/sn">0.63 m/sn (Ekonomik)</option>
                      <option value="1.0 m/sn">1.0 m/sn (Standart)</option>
                      <option value="1.6 m/sn">1.6 m/sn (Yüksek Kat)</option>
                      <option value="2.0 m/sn">2.0 m/sn (Plaza Hızlı)</option>
                    </select>
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="cfg-door" className="text-[11px] font-extrabold text-slate-800 block mb-1">Kat Kapısı</label>
                    <select
                      id="cfg-door"
                      value={doorType}
                      onChange={(e) => setDoorType(e.target.value)}
                      className="w-full max-w-full min-w-0 px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-950 text-xs font-bold truncate"
                    >
                      <option value="Tam Otomatik Teleskopik (Paslanmaz)">Tam Otomatik Paslanmaz</option>
                      <option value="Tam Otomatik Camlı (Panoramik)">Tam Otomatik Camlı</option>
                      <option value="Merkezi (Ortadan Açılır)">Merkezi (Ortadan Açılır)</option>
                    </select>
                  </div>
                </div>

                <div className="rounded-2xl bg-sky-50 border border-sky-300 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs text-slate-800 font-bold">
                      Seçim:{" "}
                      <span className="text-slate-950 font-mono font-extrabold">
                        {stopsCount} Durak • {capacityKg} kg
                      </span>{" "}
                      ({shaftCount} Ünite)
                    </div>
                    <div className="text-xs text-sky-900 font-semibold mt-0.5 truncate">
                      {selectedDrive} • {cabinFinish} • {speedSpec}
                    </div>
                  </div>
                  <span className="inline-block w-fit text-[10px] font-mono font-extrabold px-2.5 py-1 rounded-lg bg-emerald-700 text-white shrink-0">
                    Ücretsiz Kuyu Keşfi
                  </span>
                </div>

                {submittedConfirmation && (
                  <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-400 p-3 text-xs text-emerald-950 flex flex-wrap items-center justify-between gap-2">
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
                      className="font-bold text-emerald-900 underline hover:text-emerald-950"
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
                      className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold h-11 text-xs shadow-sm"
                    >
                      <MessageCircle className="mr-1.5 h-4 w-4 shrink-0" />
                      WhatsApp&apos;tan Keşif / Teklif Al
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      className="w-full rounded-xl border-2 border-slate-300 bg-white hover:bg-slate-100 text-slate-900 font-bold h-11 text-xs"
                    >
                      <Link to="/hesaplama">Çoklu Kuyu Hesapla →</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2.5 pt-2 border-t border-slate-200 animate-fade-up">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        aria-label="Adınız, Site veya Firma"
                        type="text"
                        required
                        placeholder="Adınız / Site / Firma *"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full min-w-0 px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-950 text-xs font-semibold focus:outline-none focus:border-sky-700"
                      />
                      <input
                        aria-label="Telefon Numaranız"
                        type="tel"
                        required
                        placeholder="Telefon Numaranız *"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full min-w-0 px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-950 text-xs font-semibold focus:outline-none focus:border-sky-700"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="submit"
                        disabled={submittingOrder}
                        className="flex-1 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold h-10 text-xs"
                      >
                        {submittingOrder
                          ? "Hazırlanıyor..."
                          : "WhatsApp'tan Gönder (0544 675 16 51)"}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setShowOrderInput(false)}
                        className="text-xs text-slate-700 hover:text-slate-950 font-semibold h-10 px-3"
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
