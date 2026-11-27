import { Award, Zap, HeadphonesIcon, ShieldCheck, CheckCircle2, Wrench } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const reasons = [
  {
    icon: ShieldCheck,
    num: "01",
    title: "20+ Yıllık Mühendislik & Saha Tecrübesi",
    desc: "Adana, Çukurova ve çevre illerde konut, hastane, okul, otel ve sanayi yapılarında 100+ sıfır kurulum ve 300+ aktif iş ortaklığı.",
  },
  {
    icon: Zap,
    num: "02",
    title: "MRL Dişlisiz & VVVF Enerji Tasarrufu",
    desc: "Makine dairesi gerektirmeyen dişlisiz senkron motorlar ve frekans kontrollü sürücülerle %40’a kadar elektrik tasarrufu ve 48 dB altında sessiz seyir.",
  },
  {
    icon: CheckCircle2,
    num: "03",
    title: "Yeşil Etiket Garantili EN 81-80 Revizyon",
    desc: "Belediye ve A-Tipi muayene kuruluşlarının raporladığı kırmızı/sarı etiket eksiklerini tek seferde gideriyor, güvenli yeşil etiket onayı alıyoruz.",
  },
  {
    icon: HeadphonesIcon,
    num: "04",
    title: "Planlı & Hızlı Servis Arıza & Acil Kurtarma",
    desc: "Adana genelindeki mobil servis araçlarımızla 4500+ periyodik bakım tecrübesi ve kabinde mahsur kalma durumlarına Hızlı hızlı müdahale.",
  },
];

export const WhyStillAsansor = () => {
  return (
    <section className="py-24 bg-[#040f26] text-white relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-14 gap-6">
          <div className="space-y-4 max-w-2xl">
            <span className="inline-flex items-center gap-2 font-display text-xs uppercase tracking-[0.14em] text-sky-400 font-bold bg-sky-500/15 px-3.5 py-1.5 rounded-full border border-sky-400/30">
              <Award className="h-3.5 w-3.5" />
              Neden Stil Asansör?
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.025em] text-white">
              Projeden Bakıma{" "}
              <span className="text-sky-400">Önce Can Güvenliği</span>
            </h2>
          </div>
          <div className="space-y-3 max-w-md">
            <p className="text-slate-300 text-sm sm:text-base font-normal leading-relaxed">
              Sertifikalı malzeme kullanımı, 15.000+ saat saha mühendisliği ve zamanında teslim disiplini ile yapılarınızın değerini ve güvenliğini artırıyoruz.
            </p>
            <Link to="/hakkimizda">
              <Button variant="outline" className="rounded-full border-slate-700 bg-slate-900 text-white hover:border-sky-400 hover:bg-slate-800 text-xs font-bold">
                <Wrench className="mr-1.5 h-3.5 w-3.5 text-sky-400" />
                Kurumsal Profil &amp; Belgelerimiz →
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {reasons.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.num}
                className="rounded-3xl bg-slate-900/90 border border-slate-800 p-7 hover:border-sky-400/80 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="h-12 w-12 rounded-2xl bg-sky-500/15 border border-sky-400/30 grid place-items-center text-sky-400 group-hover:scale-110 transition-transform">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="font-mono text-xs font-extrabold text-slate-500 group-hover:text-sky-400 transition-colors">
                      #{item.num}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-white mb-2.5">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
