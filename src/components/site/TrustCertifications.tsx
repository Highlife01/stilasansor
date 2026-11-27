import { ShieldCheck, Award, CheckCircle2, FileCheck2, Sparkles } from "lucide-react";

const certs = [
  {
    code: "TS EN 81-20 & 81-50",
    title: "Avrupa Birliği Asansör Güvenlik Normu",
    desc: "Yeni nesil MRL dişlisiz ve hidrolik sistemlerde tam emniyet devresi, paraşüt fren ve çift frenli motor standartları",
    icon: ShieldCheck,
  },
  {
    code: "TS EN 81-80 REVİZYON",
    title: "Yeşil Etiket Modernizasyon Uyumu",
    desc: "Kırmızı ve sarı kusur etiketlerinin hızlı giderilmesi, A-Tipi periyodik muayeneye %100 uygunluk taahhüdü",
    icon: CheckCircle2,
  },
  {
    code: "TSE HYB BELGELİ",
    title: "Yetkili Periyodik Bakım & Teknik Servis",
    desc: "Aylık koruyucu bakım prosedürleri, yedek parça stoğu ve Adana genelinde Hızlı hızlı acil kurtarma müdahalesi",
    icon: Award,
  },
  {
    code: "CE MODÜL G / B+F",
    title: "Tam Otomatik Son Kontrol & Tescil",
    desc: "Kuyu teslimi öncesi hız regülatörü, tampon, aşırı yük ve acil kurtarma (UPS) senaryolarının mühendislik doğrulaması",
    icon: FileCheck2,
  },
  {
    code: "ISO 9001 & VVVF",
    title: "A Sınıfı Enerji & Sessiz Sürüş",
    desc: "Frekans kontrollü (VVVF) sürücülerle %40’a varan enerji tasarrufu ve sarsıntısız kat seviyeleme konforu",
    icon: Sparkles,
  },
];

export const TrustCertifications = () => {
  return (
    <section className="py-12 bg-[#040f26] text-white border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8 pb-6 border-b border-slate-800">
          <div>
            <span className="font-display text-[11px] uppercase tracking-[0.16em] text-sky-400 font-bold block mb-1">
              20+ Yıllık Deneyim • Uluslararası Güvenlik Normları
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Stil Asansör Güvenlik, Kalite &amp; Mevzuat Standartları
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md font-normal">
            Kurulumunu, revizyonunu ve aylık periyodik bakımını üstlendiğimiz her asansör TS EN 81-20, EN 81-80 ve CE yönetmeliklerine tam uyumludur.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {certs.map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.code}
                className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 hover:border-sky-400 transition-all group"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10.5px] font-mono font-extrabold px-2.5 py-1 rounded-md bg-sky-500/20 text-sky-300 border border-sky-400/30">
                    {c.code}
                  </span>
                  <Icon className="h-5 w-5 text-emerald-400 group-hover:scale-110 transition-transform shrink-0" />
                </div>
                <div className="font-serif font-bold text-sm text-white mb-1">{c.title}</div>
                <div className="text-[11px] text-slate-300 leading-relaxed">{c.desc}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
