import {
  Building2,
  PackageCheck,
  Sparkles,
  HeartPulse,
  Home,
  Wrench,
  ArrowUpRight,
  MessageCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/LanguageContext";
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
    href: "/urunler/insan-asansorleri",
    image: imgPassenger,
    desc: "Apartman, site ve iş merkezleri için makine dairesiz (MRL), dişlisiz sessiz motorlu ve yüksek konforlu yolcu asansörleri.",
    summary: "4–21 Kişi (320–1600 kg) • TS EN 81-20",
  },
  {
    icon: PackageCheck,
    title: "Yük & Araç Asansörleri",
    href: "/urunler/yuk-asansorleri",
    image: imgFreight,
    desc: "Fabrika, depo, mağaza ve kapalı otoparklar için takviyeli karkaslı ağır hizmet hidrolik veya halatlı yük asansörleri.",
    summary: "1000–10.000 kg • Hidrolik & Halatlı",
  },
  {
    icon: Sparkles,
    title: "Panoramik Cam Asansörler",
    href: "/urunler/panoramik-asansorler",
    image: imgPanoramic,
    desc: "AVM, otel ve rezidans projeleri için çift kat lamine güvenlik camlı, çelik veya alüminyum giydirme şaftlı seyir asansörleri.",
    summary: "180° / 360° Görüş • Lamine Cam",
  },
  {
    icon: HeartPulse,
    title: "Sedye & Hastane Asansörleri",
    href: "/urunler/sedye-asansorleri",
    image: imgHospital,
    desc: "Hastaneler ve tıp merkezleri için antibakteriyel AISI 304 paslanmaz kabinli, sarsıntısız kat seviyelemeli sedye asansörleri.",
    summary: "1600–2500 kg • UPS Acil Tahliye",
  },
  {
    icon: Home,
    title: "Villa & Engelli Asansörleri",
    href: "/urunler/villa-engelli-asansorleri",
    image: imgModernization,
    desc: "Dubleks/müstakil villalar için 220V ile çalışabilen kompakt Homelift sistemleri ve TS EN 81-70 engelli erişim platformları.",
    summary: "Düşük Kuyu Dibi • EN 81-70",
  },
  {
    icon: Wrench,
    title: "Periyodik Bakım & Revizyon",
    href: "/urunler/bakim-ariza-servisi",
    image: imgMaintenance,
    desc: "TSE HYB yetkili aylık periyodik kontrol, orijinal yedek parça ile arıza onarımı ve kırmızı/sarı etiketten yeşil etikete geçiş.",
    summary: "TSE HYB • EN 81-80 Modernizasyon",
  },
];

const capacityGuideRows = [
  {
    type: "Villa & Butik Apartman",
    capacity: "320 – 480 kg (4–6 Kişi)",
    shaft: "145×150 – 160×165 cm",
    speed: "0.63 – 1.0 m/sn",
  },
  {
    type: "Standart Konut & Site",
    capacity: "630 – 800 kg (8–10 Kişi)",
    shaft: "175×185 – 190×210 cm",
    speed: "1.0 – 1.6 m/sn",
  },
  {
    type: "Plaza, Okul & Yoğun Bina",
    capacity: "1000 – 1600 kg (13–21 Kişi)",
    shaft: "210×220 – 240×270 cm",
    speed: "1.6 – 2.0 m/sn",
  },
  {
    type: "Hastane & Sedye Asansörü",
    capacity: "1600 – 2500 kg (Sedye)",
    shaft: "255×295 cm ve üzeri",
    speed: "1.0 – 1.6 m/sn (UPS Destekli)",
  },
  {
    type: "Sanayi Yük & Araç Platformu",
    capacity: "2000 – 10.000 kg",
    shaft: "Projeye Özel Ölçü",
    speed: "0.25 – 0.63 m/sn Hidrolik/Halatlı",
  },
];

export const Services = () => {
  const { t } = useLanguage();

  return (
    <section id="hizmetler" className="relative py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-5">
          <div className="max-w-2xl space-y-2.5">
            <span className="text-xs uppercase tracking-wider text-sky-700 font-bold">
              {t("servicesBadge", "Hizmetlerimiz ve Sistemlerimiz")}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Kurulum, Bakım ve Revizyon Çözümleri
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Yeni bina projelendirmesinden mevcut binaların yeşil etiket revizyonuna ve aylık düzenli bakımına kadar tüm asansör ihtiyaçlarınız için hizmet veriyoruz.
            </p>
          </div>
          <Link
            to="/urunler/revizyon-modernizasyon"
            className="text-sm font-bold text-sky-700 hover:text-sky-800 shrink-0"
          >
            Kırmızı / Sarı Etiket Revizyonu →
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((s) => {
            const Icon = s.icon;
            return (
              <Link
                to={s.href}
                key={s.title}
                className="group bg-white rounded-2xl overflow-hidden border border-slate-200 hover:border-sky-400 flex flex-col justify-between transition-all duration-300 shadow-sm hover:shadow-lg"
              >
                <div>
                  <div className="relative h-48 overflow-hidden bg-slate-100">
                    <img
                      src={s.image}
                      alt={s.title}
                      width={1280}
                      height={720}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 h-10 w-10 rounded-xl bg-white/95 border border-slate-200 grid place-items-center text-sky-700 shadow-sm">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="font-serif text-xl font-bold mb-2 text-slate-900 group-hover:text-sky-700 transition-colors">
                      {s.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
                  </div>
                </div>

                <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between text-xs">
                  <span className="text-slate-600 font-medium">{s.summary}</span>
                  <span className="font-bold text-sky-700 inline-flex items-center gap-1 shrink-0">
                    {t("servicesViewDetail", "İncele")}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-12 bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                Yapı Tipine Göre Standart Kapasite ve Kuyu Rehberi
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                TS EN 81-20 ve imar yönetmeliğine göre projelerde sık tercih edilen kuyu ve kapasite aralıkları:
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <a
                href="https://wa.me/905446751651?text=Merhaba%20Stil%20Asans%C3%B6r%2C%20kuyu%20%C3%B6l%C3%A7%C3%BClerimize%20g%C3%B6re%20asans%C3%B6r%20teklifi%20almak%20istiyorum."
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackConversion("whatsapp_click", "Services Kapasite Listesi WhatsApp")}
              >
                <Button className="rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5">
                  <MessageCircle className="mr-1.5 h-4 w-4" />
                  WhatsApp: 0544 675 16 51
                </Button>
              </a>
              <Link to="/hesaplama">
                <Button variant="outline" className="rounded-full border-slate-300 text-slate-800 text-xs font-bold px-5">
                  Detaylı Teklif Hesapla →
                </Button>
              </Link>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                  <th className="py-3 pr-4 font-bold">Yapı / Kullanım Tipi</th>
                  <th className="py-3 px-4 font-bold">Kapasite</th>
                  <th className="py-3 px-4 font-bold">Önerilen Kuyu Ölçüsü</th>
                  <th className="py-3 pl-4 font-bold">Nominal Hız &amp; Sistem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {capacityGuideRows.map((row) => (
                  <tr key={row.type} className="hover:bg-slate-50/80">
                    <td className="py-3 pr-4 font-semibold text-slate-900">{row.type}</td>
                    <td className="py-3 px-4">{row.capacity}</td>
                    <td className="py-3 px-4">{row.shaft}</td>
                    <td className="py-3 pl-4 text-slate-600">{row.speed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
