import { Cpu, ShieldCheck, Layers, Wrench, CheckCircle2, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import productionHeroImg from "@/assets/elev-maintenance-tech.webp";

const engineeringPillars = [
  {
    icon: Cpu,
    title: "MRL Dişlisiz Senkron Motor & VVVF Sürüş",
    badge: "%40 Enerji Tasarrufu",
    desc: "Yağsız çalışan sabit mıknatıslı senkron motorlar ve kapalı çevrim VVVF sürücüler ile 48 dB altında fısıltı sessizliğinde seyir ve milimetrik kat duruşu.",
  },
  {
    icon: ShieldCheck,
    title: "Çift Fren & Hız Regülatörü Emniyeti",
    badge: "TS EN 81-20 Normu",
    desc: "Aşırı hız, halat gevşemesi veya kontrolsüz kabin hareketine (UCM A3) karşı çift bağımsız elektromanyetik fren ve çift yönlü kaymalı paraşüt tertibatı.",
  },
  {
    icon: Layers,
    title: "Akıllı UPS Tahliye & Boydan Işık Perdesi",
    badge: "Sıfır Mahsur Kalma",
    desc: "Elektrik kesintisinde devreye giren kesintisiz UPS sistemi kabini otomatik en yakın kata indirip kapıları açar; boydan kızılötesi perde kapı çarpmasını önler.",
  },
  {
    icon: Wrench,
    title: "TSE HYB Koruyucu Bakım & Dijital Takip",
    badge: "Hızlı Adana Servisi",
    desc: "Çukurova / Adana merkezli yedek parça stoğu ve mobil ekiplerle aylık periyodik kontrol, yağlama, halat gerginlik ölçümü ve hızlı arıza servisi.",
  },
];

export const ProductionTech = () => {
  return (
    <section className="relative py-24 overflow-hidden bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 overflow-hidden">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-14 gap-6">
          <div className="space-y-4 max-w-2xl">
            <span className="inline-block font-display text-xs uppercase tracking-[0.14em] text-sky-700 font-bold bg-sky-100 px-3.5 py-1.5 rounded-full border border-sky-200">
              Mühendislik &amp; Güvenlik Teknolojimiz
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.025em] text-slate-900 break-words">
              Akıllı Sürüş &amp;{" "}
              <span className="text-gradient">Yüksek Emniyet Sistemleri</span>
            </h2>
          </div>
          <p className="text-slate-600 max-w-md text-sm sm:text-base leading-relaxed font-normal">
            Adana ve çevre illerde kurduğumuz ve bakımını üstlendiğimiz her asansörde sertifikalı komponentler, EN 81-20 emniyet devresi ve VVVF tahrik teknolojisi kullanıyoruz.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-center">
          {/* Left: Engineering Visual Card */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xl relative group overflow-hidden">
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 relative aspect-[4/3]">
                <img
                  src={productionHeroImg}
                  alt="Stil Asansör Mühendisleri Dişlisiz Motor ve Pano Kalibrasyonu"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/30 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white space-y-2">
                  <span className="inline-block font-display text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-sky-500 text-slate-950 font-extrabold">
                    Çukurova / Adana Mühendislik Ekibi
                  </span>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold">
                    Stil Asansör — 15.000+ Saat Saha Mühendisliği
                  </h3>
                  <p className="text-xs text-slate-200">
                    MRL Dişlisiz • VVVF Kontrol • Boydan Işık Perdesi • UPS Kat Kurtarma • EN 81-80 Revizyon
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                {[
                  { label: "Güvenlik Normu", val: "TS EN 81-20" },
                  { label: "Sürüş Konforu", val: "VVVF Dişlisiz" },
                  { label: "Etiket Başarısı", val: "%100 Yeşil" },
                  { label: "Acil Destek", val: "Adana Merkez" },
                ].map((b) => (
                  <div
                    key={b.label}
                    className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-center"
                  >
                    <div className="text-[10px] text-slate-500 uppercase font-mono font-semibold">
                      {b.label}
                    </div>
                    <div className="text-xs font-bold text-sky-700 mt-0.5">{b.val}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: 4 Core Pillars */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md mb-4">
              <div className="flex items-center gap-3 mb-2">
                <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
                <span className="font-display text-xs uppercase tracking-[0.12em] text-emerald-700 font-bold">
                  Stil Asansör Güvenlik &amp; Teknoloji Mimarisi
                </span>
              </div>
              <h3 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 mb-2">
                Projeden Teslime Maksimum Seyir Emniyeti
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                Yeni kurulan binalarda kesintisiz yolcu akışı, mevcut apartmanlarda ise kırmızı/sarı etiket sorununu kökten çözen modernizasyon çözümleri sunuyoruz.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {engineeringPillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-sky-400 transition-all duration-300 flex flex-col justify-between shadow-sm hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="h-10 w-10 rounded-xl bg-sky-50 border border-sky-200 grid place-items-center text-sky-600 shrink-0">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-semibold">
                          {pillar.badge}
                        </span>
                      </div>
                      <h4 className="font-serif text-base font-bold text-slate-900 mb-1.5">
                        {pillar.title}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed font-normal">
                        {pillar.desc}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      <span>CE &amp; TSE Normlarına Tam Uyum</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-4 bg-sky-50 rounded-2xl p-4 border border-sky-200">
              <div className="text-xs text-slate-800 font-medium">
                <strong className="text-slate-900 font-bold">
                  Kırmızı Etiket veya Yeni Kuyu Projeniz mi Var?
                </strong>{" "}
                Ücretsiz kuyu ve güvenlik analizi randevusu alın.
              </div>
              <Link to="/uretim-teknolojisi">
                <Button size="sm" className="rounded-full bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs px-4">
                  Teknik Altyapımız <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
