import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Clock, Send, MessageCircle, Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { submitPublicLead } from "@/lib/adminStorage";
import { trackConversion } from "@/lib/conversionTracker";
import {
  checkSubmissionCooldown,
  isHoneypotTripped,
  markFormSubmitted,
  validatePublicLeadInput,
} from "@/lib/formGuard";

export const Contact = () => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Adana");
  const [district, setDistrict] = useState("Çukurova");
  const [buildingType, setBuildingType] = useState("Apartman / Site");
  const [floorCount, setFloorCount] = useState("8");
  const [elevatorCount, setElevatorCount] = useState("1");
  const [productType, setProductType] = useState("İnsan (Yolcu) Asansörü Kurulumu (EN 81-20)");
  const [details, setDetails] = useState("");
  const [kvkkApproved, setKvkkApproved] = useState(true);
  const [websiteTrap, setWebsiteTrap] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastTicket, setLastTicket] = useState<{ id: string; trackingPin: string } | null>(null);
  const formLoadedAtRef = useRef<number>(Date.now());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (isHoneypotTripped(websiteTrap)) {
      return;
    }

    if (!kvkkApproved) {
      toast.error("Lütfen KVKK aydınlatma metnini onaylayınız.");
      return;
    }

    const validation = validatePublicLeadInput({
      name,
      phone,
      email,
      details,
    });
    if (!validation.ok) {
      toast.error(validation.error || "Lütfen form alanlarını kontrol ediniz.");
      return;
    }

    const cooldown = checkSubmissionCooldown("contact_lead_form");
    if (!cooldown.allowed) {
      toast.error(`Spam koruması: Lütfen ${cooldown.waitSeconds} saniye bekleyip tekrar deneyin.`);
      return;
    }

    setLoading(true);
    const fullCityLabel = `${city}${district.trim() ? ` - ${district.trim()}` : ""}`;
    const result = await submitPublicLead({
      kind: "contact",
      customerName: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      city: fullCityLabel,
      siteName: `${buildingType} (${elevatorCount} Asansör • ${floorCount} Durak)`,
      leadSource: "İletişim Formu",
      productType,
      specification: "TS EN 81-20 / VVVF Dişlisiz & TSE HYB",
      dimensions: `${floorCount} Durak / ${elevatorCount} Asansör (${buildingType})`,
      totalQty: Math.max(1, Number(elevatorCount || 1)),
      subject: `Stil Asansör Talebi (${fullCityLabel}): ${productType}`,
      message: `${fullCityLabel} • ${buildingType} • ${floorCount} Kat / ${elevatorCount} Asansör${
        details.trim() ? `\nNot: ${details.trim()}` : ""
      }`,
      website: websiteTrap,
      formElapsedMs: Date.now() - formLoadedAtRef.current,
    });
    setLoading(false);

    if (!result.ok || !result.id) {
      toast.error(
        result.error || "Talebiniz oluşturulamadı. Lütfen tekrar deneyin."
      );
      return;
    }

    markFormSubmitted("contact_lead_form");
    trackConversion("quote_form_submit", `İletişim Formu (${city}): ${productType}`);
    const trackingPin = result.trackingPin || "";
    setLastTicket({ id: result.id, trackingPin });
    toast.success(
      `Talebiniz (#${result.id} • Takip PIN: ${trackingPin}) alındı ve yönetim paneline düştü! Mühendislik ekibimiz size dönüş yapacaktır.`
    );
    setName("");
    setPhone("");
    setEmail("");
    setDetails("");
  };

  const handleSendWhatsAppDirect = () => {
    trackConversion("whatsapp_click", `İletişim Formu WhatsApp: ${productType}`);
    const text = encodeURIComponent(
      `Merhaba Stil Asansör,\nWeb siteniz üzerinden keşif/bakım teklifi iletiyorum:\n\n` +
        `• Ad Soyad / Site / Firma: ${name || "-"}\n` +
        `• Telefon: ${phone || "-"}\n` +
        `• Hizmet Türü: ${productType}\n` +
        `• Durak Sayısı, Kapasite & Notlar: ${details || "Belirtilmedi"}`
    );
    window.open(`https://wa.me/905446751651?text=${text}`, "_blank");
  };

  return (
    <section id="iletisim" className="relative py-24 overflow-hidden bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 overflow-hidden">
        <div className="grid lg:grid-cols-5 gap-10">
          {/* Left info */}
          <div className="lg:col-span-2 space-y-6">
            <span className="inline-block font-display text-xs uppercase tracking-[0.14em] text-sky-700 font-bold bg-sky-100/80 px-3.5 py-1.5 rounded-full border border-sky-200">
              İletişim &amp; Ücretsiz Kuyu Keşfi
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.025em] text-slate-900 break-words">
              Asansör Projeniz İçin <span className="text-gradient">Teklif Alın</span>
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base font-normal">
              Yeni bina asansör projelendirmesi, aylık periyodik bakım sözleşmesi, hızlı arıza servisi ve yeşil etiket revizyon işlemleri için Stil Asansör mühendisliğine hemen ulaşın.
            </p>

            <div className="space-y-3.5 pt-2">
              {[
                {
                  icon: Phone,
                  label: "Merkez Sabit Hat",
                  value: "+90 (322) 224 16 16",
                  href: "tel:+903222241616",
                },
                {
                  icon: Phone,
                  label: "Cep Telefonu (Direkt Arama)",
                  value: "0544 675 16 51",
                  href: "tel:+905446751651",
                },
                {
                  icon: MessageCircle,
                  label: "WhatsApp Teklif & Servis",
                  value: "0544 675 16 51 (Tıkla & Yaz)",
                  href: "https://wa.me/905446751651?text=Merhaba%20Stil%20Asans%C3%B6r%2C%20ke%C5%9Fif%20ve%20bak%C4%B1m%20fiyat%20teklifi%20almak%20istiyorum.",
                },
                {
                  icon: Mail,
                  label: "Kurumsal E-Posta",
                  value: "info@stilasansor.com.tr",
                  href: "mailto:info@stilasansor.com.tr",
                },
                {
                  icon: MapPin,
                  label: "Merkez Ofis & Mühendislik Adresi",
                  value: "Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana",
                  href: "https://www.google.com/maps?q=37.0422,35.2890",
                },
                {
                  icon: Instagram,
                  label: "Instagram",
                  value: "@stillasansorleri (Projeler & Saha Paylaşımları)",
                  href: "https://www.instagram.com/stillasansorleri/",
                },
                {
                  icon: Clock,
                  label: "Çalışma & Acil Müdahale Saatleri",
                  value: "Hafta içi & Cumartesi: 08:30 – 18:30",
                },
              ].map((item) => {
                const Icon = item.icon;
                const Wrapper = item.href ? "a" : "div";
                return (
                  <Wrapper
                    key={item.label}
                    {...(item.href
                      ? {
                          href: item.href,
                          target: item.href.startsWith("http") ? "_blank" : undefined,
                          rel: "noopener noreferrer",
                        }
                      : {})}
                    className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-slate-200 hover:border-sky-400 transition-colors shadow-sm"
                  >
                    <div className="h-11 w-11 rounded-xl bg-sky-50 border border-sky-200 grid place-items-center text-sky-600 shrink-0">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 font-medium">{item.label}</div>
                      <div className="font-bold text-slate-900 text-sm sm:text-base mt-0.5">
                        {item.value}
                      </div>
                    </div>
                  </Wrapper>
                );
              })}
            </div>
          </div>

          {/* Right form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-3 bg-white rounded-3xl p-8 sm:p-10 space-y-6 border border-slate-200 shadow-xl"
          >
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="contact-website-trap">Web Sitesi</label>
              <input
                id="contact-website-trap"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteTrap}
                onChange={(e) => setWebsiteTrap(e.target.value)}
              />
            </div>
            <div className="border-b border-slate-100 pb-4">
              <h3 className="font-display text-2xl font-extrabold tracking-tight text-slate-900">
                Hızlı Keşif, Bakım &amp; Revizyon Talep Formu
              </h3>
              <p className="text-xs text-slate-500 mt-1 font-normal">
                Durak sayısını, kapasite veya apartman bilgisini yazın; mühendislerimiz ücretsiz teknik teklif hazırlasın.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-2">
                  Ad Soyad / Site Yönetimi / Firma *
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Adınız, Site Adı veya İnşaat Firması"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 focus:bg-white transition-colors text-sm font-medium"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-2">
                  Telefon *
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05XX XXX XX XX"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 focus:bg-white transition-colors text-sm font-medium"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-2">
                  E-Posta (Opsiyonel)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yonetim@site.com"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 focus:bg-white transition-colors text-sm font-medium"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-2">
                  Hizmet Kategorisi
                </label>
                <select
                  value={productType}
                  onChange={(e) => setProductType(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-sky-600 focus:bg-white transition-colors text-sm font-semibold"
                >
                  <option className="bg-white">İnsan (Yolcu) Asansörü Kurulumu (EN 81-20)</option>
                  <option className="bg-white">Periyodik Bakım &amp; Arıza Sözleşmesi (TSE HYB)</option>
                  <option className="bg-white">Yeşil Etiket Asansör Revizyon &amp; Modernizasyon</option>
                  <option className="bg-white">Yük &amp; Araç Asansörü (1000–10000 kg)</option>
                  <option className="bg-white">Panoramik Cam Asansör Sistemi</option>
                  <option className="bg-white">Sedye &amp; Hastane Asansörü (AISI 304 İnox)</option>
                  <option className="bg-white">Villa (Homelift) &amp; Engelli Platformu</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1.5">
                  Şehir *
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-semibold"
                >
                  <option>Adana</option>
                  <option>Mersin</option>
                  <option>Osmaniye</option>
                  <option>Hatay</option>
                  <option>Niğde</option>
                  <option>Kayseri</option>
                  <option>Gaziantep</option>
                  <option>Diğer</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1.5">
                  İlçe
                </label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Örn: Çukurova / Seyhan"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-medium"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1.5">
                  Bina Türü
                </label>
                <select
                  value={buildingType}
                  onChange={(e) => setBuildingType(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-semibold"
                >
                  <option>Apartman / Site</option>
                  <option>Müteahhit / Yeni İnşaat</option>
                  <option>Fabrika / OSB</option>
                  <option>Hastane / Sağlık</option>
                  <option>Otel / Turizm</option>
                  <option>AVM / İş Merkezi</option>
                  <option>Villa / Müstakil</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1.5">
                    Kat
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={60}
                    value={floorCount}
                    onChange={(e) => setFloorCount(e.target.value)}
                    className="w-full px-2.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1.5">
                    Adet
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={elevatorCount}
                    onChange={(e) => setElevatorCount(e.target.value)}
                    className="w-full px-2.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-mono font-bold"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-2">
                Durak Sayısı, Kuyu / Etiket Durumu &amp; Notlar
              </label>
              <textarea
                rows={4}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Örn: Çukurova Güzelyalı Mah. 10 duraklı binamız için yeşil etiket revizyonu veya aylık bakım teklifi talep ediyoruz..."
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 focus:bg-white transition-colors resize-none text-sm font-medium"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={kvkkApproved}
                onChange={(e) => setKvkkApproved(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              <span>
                6698 sayılı KVKK kapsamında iletişim ve keşif talebimin Stil Asansör teknik ekibi tarafından değerlendirilmesini ve tarafıma dönüş yapılmasını onaylıyorum.
              </span>
            </label>

            {lastTicket && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs sm:text-sm text-emerald-950 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold">Başvurunuz alındı:</span>{" "}
                  <span className="font-mono font-extrabold">{lastTicket.id}</span>
                  {lastTicket.trackingPin && (
                    <>
                      {" • "}Güvenlik PIN:{" "}
                      <span className="font-mono font-extrabold bg-emerald-200 px-2 py-0.5 rounded">
                        {lastTicket.trackingPin}
                      </span>
                    </>
                  )}
                </div>
                <Link
                  to={`/siparis-takip?id=${encodeURIComponent(lastTicket.id)}${
                    lastTicket.trackingPin
                      ? `&pin=${encodeURIComponent(lastTicket.trackingPin)}`
                      : ""
                  }`}
                  className="font-bold text-emerald-800 underline hover:text-emerald-950"
                >
                  Servis Durumunu Gör →
                </Link>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3 pt-1">
              <Button
                type="submit"
                size="lg"
                disabled={loading}
                className="w-full rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold h-12 shadow-md text-xs sm:text-sm"
              >
                <Send className="mr-2 h-4 w-4" />
                {loading ? "Kaydediliyor..." : "Keşif / Teklif Talebi Gönder"}
              </Button>

              <Button
                type="button"
                size="lg"
                onClick={handleSendWhatsAppDirect}
                className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-12 shadow-md text-xs sm:text-sm"
              >
                <MessageCircle className="mr-2 h-4 w-4" />
                WhatsApp: 0544 675 16 51
              </Button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
