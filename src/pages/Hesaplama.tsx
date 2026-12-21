import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import {
  Calculator,
  Plus,
  Trash2,
  CheckCircle2,
  Send,
  ShieldCheck,
  Printer,
  MessageCircle,
} from "lucide-react";
import { toast } from "sonner";
import { submitPublicLead } from "@/lib/publicLeadSubmit";
import {
  checkSubmissionCooldown,
  isHoneypotTripped,
  markFormSubmitted,
  validatePublicLeadInput,
} from "@/lib/formGuard";
import { CABIN_DESIGN_ALTERNATIVES } from "@/data/cabinDesigns";
import { trackEvent } from "@/lib/analytics";
import { trackConversion } from "@/lib/conversionTracker";

interface ElevatorRow {
  id: number;
  serviceKind: string;
  elevatorModel: string;
  stops: number;
  capacityKg: number;
  shafts: number;
  cabinFinish: string;
  speedSpec: string;
  doorType: string;
}

const SERVICE_KINDS = [
  "Sıfır Asansör Kurulumu (TS EN 81-20)",
  "Aylık Periyodik Bakım Sözleşmesi (TSE HYB)",
  "Yeşil Etiket Revizyon & Modernizasyon (EN 81-80)",
];

const ELEVATOR_MODELS = [
  "İnsan (Yolcu) Asansörü — MRL Dişlisiz",
  "Hastane & Sedye Asansörü (AISI 304 İnox)",
  "Panoramik Lamine Cam Asansör (180°/360°)",
  "Ağır Hizmet Yük & Araç Asansörü",
  "Villa (Homelift) & Engelli Erişim Platformu",
];

const SPEED_OPTIONS = ["0.63 m/sn", "1.0 m/sn", "1.6 m/sn", "2.0 m/sn", "0.15 m/sn (Villa)"];
const DOOR_OPTIONS = [
  "Tam Otomatik Teleskopik (Paslanmaz)",
  "Tam Otomatik Merkezi (Ortadan Açılır)",
  "Tam Otomatik Camlı (Panoramik)",
  "Ağır Hizmet 4 Panelli Yük Kapısı",
];

const CITIES = [
  "Adana - Çukurova",
  "Adana - Seyhan",
  "Adana - Yüreğir",
  "Adana - Sarıçam",
  "Adana - Ceyhan / Kozan",
  "Mersin & Tarsus",
  "Osmaniye & Kadirli",
  "Hatay & İskenderun",
  "Gaziantep & OSB",
  "Kayseri / Niğde",
];

export default function Hesaplama() {
  const [rows, setRows] = useState<ElevatorRow[]>([
    {
      id: 1,
      serviceKind: SERVICE_KINDS[0],
      elevatorModel: ELEVATOR_MODELS[0],
      stops: 8,
      capacityKg: 630,
      shafts: 2,
      cabinFinish: CABIN_DESIGN_ALTERNATIVES[0].name,
      speedSpec: "1.0 m/sn",
      doorType: DOOR_OPTIONS[0],
    },
    {
      id: 2,
      serviceKind: SERVICE_KINDS[1],
      elevatorModel: ELEVATOR_MODELS[0],
      stops: 10,
      capacityKg: 800,
      shafts: 1,
      cabinFinish: CABIN_DESIGN_ALTERNATIVES[1].name,
      speedSpec: "1.6 m/sn",
      doorType: DOOR_OPTIONS[1],
    },
  ]);

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Adana - Çukurova");
  const [websiteTrap, setWebsiteTrap] = useState("");
  const [submittingQuote, setSubmittingQuote] = useState(false);
  const [lastSubmittedQuote, setLastSubmittedQuote] = useState<{
    id: string;
    trackingPin: string;
  } | null>(null);
  const formLoadedAtRef = useRef<number>(Date.now());

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      {
        id: Date.now(),
        serviceKind: SERVICE_KINDS[0],
        elevatorModel: ELEVATOR_MODELS[0],
        stops: 6,
        capacityKg: 630,
        shafts: 1,
        cabinFinish: CABIN_DESIGN_ALTERNATIVES[0].name,
        speedSpec: "1.0 m/sn",
        doorType: DOOR_OPTIONS[0],
      },
    ]);
  };

  const removeRow = (id: number) => {
    if (rows.length <= 1) return;
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const updateRow = (id: number, field: keyof ElevatorRow, value: string | number) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const totalShafts = rows.reduce((sum, r) => sum + Math.max(1, Number(r.shafts || 1)), 0);
  const totalStops = rows.reduce(
    (sum, r) => sum + Math.max(2, Number(r.stops || 2)) * Math.max(1, Number(r.shafts || 1)),
    0
  );

  const handleRequestOfficialQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingQuote) return;
    if (isHoneypotTripped(websiteTrap)) {
      return;
    }

    const validation = validatePublicLeadInput({
      name: customerName,
      phone,
    });
    if (!validation.ok) {
      toast.error(validation.error || "Lütfen adınızı ve geçerli telefon numaranızı giriniz.");
      return;
    }

    const cooldown = checkSubmissionCooldown("hesaplama_quote_form");
    if (!cooldown.allowed) {
      toast.error(`Spam koruması: Lütfen ${cooldown.waitSeconds} saniye bekleyip tekrar deneyin.`);
      return;
    }

    const summaryDims = rows
      .map((r) => `${r.stops} Durak / ${r.capacityKg}kg (${r.shafts} Kuyu - ${r.cabinFinish})`)
      .join(", ");

    setSubmittingQuote(true);
    const result = await submitPublicLead({
      kind: "quote",
      customerName: customerName.trim(),
      phone: phone.trim(),
      city,
      leadSource: "Asansör Keşif & Bakım Robotu",
      productType: `${rows[0]?.serviceKind} — ${rows[0]?.elevatorModel}`,
      specification: `${rows[0]?.speedSpec} • ${rows[0]?.cabinFinish}`,
      dimensions: summaryDims,
      totalQty: totalShafts,
      website: websiteTrap,
      formElapsedMs: Date.now() - formLoadedAtRef.current,
    });
    setSubmittingQuote(false);

    if (!result.ok || !result.id || !result.trackingPin) {
      toast.error(result.error || "Teklif talebi oluşturulamadı. Lütfen tekrar deneyin.");
      return;
    }

    markFormSubmitted("hesaplama_quote_form");
    formLoadedAtRef.current = Date.now();
    setLastSubmittedQuote({ id: result.id, trackingPin: result.trackingPin });

    trackEvent("quote_calculated", {
      quote_id: result.id,
      city,
      total_shafts: totalShafts,
    });
    trackConversion("calculator_used", `Keşif Robotu: ${city} (${totalShafts} Kuyu)`);
    trackConversion("quote_form_submit", `Keşif Robotu Formu: ${city}`);
    trackConversion("whatsapp_click", `Keşif Robotu WhatsApp: ${city}`);

    toast.success(
      `Keşif listeniz (#${result.id} • PIN: ${result.trackingPin}) kaydedildi! WhatsApp destek hattına aktarılıyorsunuz.`
    );

    const wpLines = rows
      .map(
        (r, i) =>
          `${i + 1}) [${r.serviceKind}] ${r.elevatorModel} — ${r.stops} Durak / ${r.capacityKg} kg x ${r.shafts} Ünite | Kabin: ${r.cabinFinish} | Hız: ${r.speedSpec} | ${r.doorType}`
      )
      .join("\n");

    const wpMessage = encodeURIComponent(
      `Merhaba Stil Asansör,\nWeb sitenizdeki Çoklu Asansör Keşif & Bakım Robotundan mühendislik teklifi rica ediyorum:\n\n` +
        `• Talep No: ${result.id}\n` +
        `• Takip PIN: ${result.trackingPin}\n` +
        `• Yönetici / Firma: ${customerName.trim()}\n` +
        `• Telefon: ${phone.trim()}\n` +
        `• Bölge: ${city}\n\n` +
        `ASANSÖR / KUYU LİSTESİ:\n${wpLines}\n\n` +
        `• Toplam Ünite: ${totalShafts} Asansör (${totalStops} Durak-Ünite)\n\n` +
        `Ücretsiz yerinde inceleme ve detaylı fiyat teklifi için dönüşünüzü rica ederim.`
    );

    window.open(`https://wa.me/905446751651?text=${wpMessage}`, "_blank", "noopener,noreferrer");
    setCustomerName("");
    setPhone("");
  };

  const handlePrintPdf = () => {
    const printWin = window.open("", "_blank", "width=920,height=760");
    if (!printWin) {
      toast.error("Lütfen tarayıcınızda açılır pencerelere izin verin.");
      return;
    }
    trackConversion("catalog_download", `Keşif Listesi PDF (${totalShafts} Asansör)`);

    const doc = printWin.document;
    doc.title = "Stil Asansör - Mühendislik Keşif ve Teklif Formu";

    const style = doc.createElement("style");
    style.textContent = `
      body { font-family: Arial, sans-serif; padding: 32px; color: #0f172a; }
      .header { display: flex; justify-content: space-between; border-bottom: 3px solid #0284c7; padding-bottom: 16px; margin-bottom: 24px; }
      .brand { font-size: 22px; font-weight: 800; color: #0b4f9c; }
      .sub { font-size: 12px; color: #64748b; margin-top: 4px; }
      table { width: 100%; border-collapse: collapse; margin-top: 16px; }
      th, td { border: 1px solid #cbd5e1; padding: 10px 12px; text-align: left; font-size: 12px; }
      th { background: #f1f5f9; font-weight: 700; }
      .total-box { margin-top: 24px; text-align: right; font-size: 15px; font-weight: 800; color: #0284c7; }
      .footer { margin-top: 36px; font-size: 11px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 12px; }
    `;
    doc.head.appendChild(style);

    const body = doc.body;
    body.replaceChildren();

    const header = doc.createElement("div");
    header.className = "header";

    const leftHeader = doc.createElement("div");
    const brand = doc.createElement("div");
    brand.className = "brand";
    brand.textContent = "STİL ASANSÖR — Mühendislik & Bakım Merkezi";
    const sub1 = doc.createElement("div");
    sub1.className = "sub";
    sub1.textContent = "Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana • Tel: (322) 224 16 16";
    leftHeader.appendChild(brand);
    leftHeader.appendChild(sub1);

    const rightHeader = doc.createElement("div");
    rightHeader.style.textAlign = "right";
    const titleRight = doc.createElement("div");
    titleRight.style.fontWeight = "700";
    titleRight.textContent = "ASANSÖR KEŞİF, BAKIM & REVİZYON LİSTESİ";
    const dateSub = doc.createElement("div");
    dateSub.className = "sub";
    dateSub.textContent = `Tarih: ${new Date().toLocaleDateString("tr-TR")} | Başvuran: ${customerName || "Belirtilmedi"}`;
    const phoneSub = doc.createElement("div");
    phoneSub.className = "sub";
    phoneSub.textContent = `Tel: ${phone || "-"} | Bölge: ${city}`;
    rightHeader.appendChild(titleRight);
    rightHeader.appendChild(dateSub);
    rightHeader.appendChild(phoneSub);

    header.appendChild(leftHeader);
    header.appendChild(rightHeader);
    body.appendChild(header);

    const table = doc.createElement("table");
    const thead = doc.createElement("thead");
    const headRow = doc.createElement("tr");
    ["#", "Hizmet / Kapsam", "Asansör Modeli", "Durak / Kapasite", "Hız & Kapı", "Kabin Kaplama", "Ünite"].forEach((h) => {
      const th = doc.createElement("th");
      th.textContent = h;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = doc.createElement("tbody");
    rows.forEach((r, idx) => {
      const tr = doc.createElement("tr");
      const cells = [
        String(idx + 1),
        r.serviceKind,
        r.elevatorModel,
        `${r.stops} Durak • ${r.capacityKg} kg`,
        `${r.speedSpec} • ${r.doorType}`,
        r.cabinFinish,
        String(r.shafts),
      ];
      cells.forEach((txt) => {
        const td = doc.createElement("td");
        td.textContent = txt;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    body.appendChild(table);

    const totalBox = doc.createElement("div");
    totalBox.className = "total-box";
    totalBox.textContent = `Toplam Asansör Ünitesi: ${totalShafts} Adet | Toplam Durak Kapasitesi: ${totalStops} Durak-Ünite`;
    body.appendChild(totalBox);

    const footerDiv = doc.createElement("div");
    footerDiv.className = "footer";
    footerDiv.textContent =
      "Stil Asansör — TS EN 81-20 & EN 81-80 standartlarında montaj, revizyon ve TSE HYB aylık periyodik bakım. WhatsApp: 0544 675 16 51 | info@stilasansor.com.tr";
    body.appendChild(footerDiv);

    printWin.focus();
    setTimeout(() => printWin.print(), 250);
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pt-28 lg:pt-32">
      <SEO
        title="Asansör Kurulum, Bakım & Revizyon Teklif Hesaplama | Stil Asansör"
        description="Asansör durak sayısı, kapasite (320–5000 kg), tahrik tipi, hız ve kabin kaplamasını seçerek Stil Asansör mühendisliğinden anında keşif ve bakım teklifi alın."
        canonicalPath="/hesaplama"
        breadcrumbs={[{ name: "Keşif & Bakım Hesaplama", path: "/hesaplama" }]}
      />
      <Navbar />

      <section className="py-12 border-b border-slate-200 bg-gradient-to-b from-sky-50 via-white to-slate-50">
        <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-2 font-display text-xs uppercase tracking-[0.14em] text-sky-700 font-bold bg-sky-100 px-3.5 py-1.5 rounded-full border border-sky-200 mb-3">
              <Calculator className="h-3.5 w-3.5" />
              Çoklu Asansör Keşif &amp; Teklif Yapılandırıcı
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.025em] text-slate-900">
              Proje &amp; Bakım <span className="text-gradient">Teklif Robotu</span>
            </h1>
            <p className="geo-summary mt-3 text-slate-600 text-sm sm:text-base max-w-2xl">
              Sıfır bina kurulumu, aylık apartman bakım sözleşmesi veya kırmızı etiket revizyonu için bloklarınızı/asansörlerinizi ekleyin; tek tıkla A4 çıktı alın veya WhatsApp’tan fiyat isteyin.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handlePrintPdf}
              className="rounded-xl border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs h-11 px-5 shadow-sm"
            >
              <Printer className="mr-2 h-4 w-4 text-sky-600" />
              A4 Teknik Form Yazdır / PDF
            </Button>
          </div>
        </div>
      </section>

      <section className="py-12 max-w-7xl mx-auto px-6 space-y-10">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left 8 cols: Rows Configurator */}
          <div className="lg:col-span-8 space-y-5">
            {rows.map((row, idx) => (
              <div
                key={row.id}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 relative"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="h-8 w-8 rounded-xl bg-sky-600 text-white font-mono text-xs font-extrabold grid place-items-center">
                      #{idx + 1}
                    </span>
                    <span className="font-serif text-base font-bold text-slate-900">
                      Blok / Asansör Ünitesi Kalemi
                    </span>
                  </div>
                  {rows.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeRow(row.id)}
                      className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 text-xs"
                    >
                      <Trash2 className="h-4 w-4 mr-1" /> Kaldır
                    </Button>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      Hizmet Türü
                    </label>
                    <select
                      value={row.serviceKind}
                      onChange={(e) => updateRow(row.id, "serviceKind", e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-900"
                    >
                      {SERVICE_KINDS.map((sk) => (
                        <option key={sk} value={sk}>
                          {sk}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      Asansör Modeli
                    </label>
                    <select
                      value={row.elevatorModel}
                      onChange={(e) => updateRow(row.id, "elevatorModel", e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-900"
                    >
                      {ELEVATOR_MODELS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Durak Sayısı</label>
                    <input
                      type="number"
                      min={2}
                      max={45}
                      value={row.stops}
                      onChange={(e) => updateRow(row.id, "stops", Number(e.target.value) || 2)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono text-sm font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Kapasite (kg)</label>
                    <input
                      type="number"
                      min={250}
                      max={10000}
                      step={50}
                      value={row.capacityKg}
                      onChange={(e) => updateRow(row.id, "capacityKg", Number(e.target.value) || 630)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono text-sm font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Kuyu / Ünite Adet</label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={row.shafts}
                      onChange={(e) => updateRow(row.id, "shafts", Number(e.target.value) || 1)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono text-sm font-bold text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Kabin Tasarımı</label>
                    <select
                      value={row.cabinFinish}
                      onChange={(e) => updateRow(row.id, "cabinFinish", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-900"
                    >
                      {CABIN_DESIGN_ALTERNATIVES.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Nominal Hız</label>
                    <select
                      value={row.speedSpec}
                      onChange={(e) => updateRow(row.id, "speedSpec", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-900"
                    >
                      {SPEED_OPTIONS.map((sp) => (
                        <option key={sp} value={sp}>
                          {sp}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Kat Kapısı</label>
                    <select
                      value={row.doorType}
                      onChange={(e) => updateRow(row.id, "doorType", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-900"
                    >
                      {DOOR_OPTIONS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              onClick={addRow}
              className="w-full rounded-2xl border-dashed border-2 border-sky-300 bg-sky-50/50 hover:bg-sky-100/70 text-sky-700 font-bold h-12 text-xs sm:text-sm"
            >
              <Plus className="mr-2 h-4 w-4" />
              Yeni Blok / Asansör Ünitesi Ekle
            </Button>
          </div>

          {/* Right 4 cols: Lead Form Summary */}
          <form
            onSubmit={handleRequestOfficialQuote}
            className="lg:col-span-4 bg-white rounded-3xl p-7 border border-slate-200 shadow-xl space-y-5 sticky top-28"
          >
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="calc-website-trap">Web</label>
              <input
                id="calc-website-trap"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteTrap}
                onChange={(e) => setWebsiteTrap(e.target.value)}
              />
            </div>

            <div className="border-b border-slate-100 pb-4">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 mb-2">
                <ShieldCheck className="h-3.5 w-3.5" /> TS EN 81-20 &amp; TSE HYB
              </span>
              <h2 className="font-serif text-xl font-bold text-slate-900">Proje Özeti &amp; Teklif İste</h2>
            </div>

            <div className="rounded-2xl bg-slate-950 text-white p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Listelenen Kalem:</span>
                <span className="font-mono font-bold text-sky-300">{rows.length} Satır</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Toplam Asansör Sayısı:</span>
                <span className="font-mono font-bold text-white">{totalShafts} Ünite</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-800">
                <span className="text-slate-300 font-semibold">Toplam Durak Hacmi:</span>
                <span className="font-mono font-extrabold text-emerald-400">{totalStops} Durak</span>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Ad Soyad / Site / Firma *</label>
                <input
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Yönetim veya İnşaat Adı"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Telefon *</label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05XX XXX XX XX"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">İl / İlçe</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-900"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {lastSubmittedQuote && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-950 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Talep No: <span className="font-mono">{lastSubmittedQuote.id}</span>
                </div>
                <div>
                  PIN: <span className="font-mono font-extrabold bg-emerald-200 px-1.5 py-0.5 rounded">{lastSubmittedQuote.trackingPin}</span>
                  {" • "}
                  <Link
                    to={`/siparis-takip?id=${encodeURIComponent(lastSubmittedQuote.id)}&pin=${encodeURIComponent(lastSubmittedQuote.trackingPin)}`}
                    className="underline font-bold"
                  >
                    Takip Ekranı →
                  </Link>
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={submittingQuote}
              className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-12 text-xs sm:text-sm shadow-md"
            >
              <MessageCircle className="mr-2 h-4 w-4" />
              {submittingQuote ? "Gönderiliyor..." : "Teklif İste & WhatsApp'a Aktar"}
              <Send className="ml-2 h-3.5 w-3.5" />
            </Button>
          </form>
        </div>
      </section>

      <Footer />
    </main>
  );
}
