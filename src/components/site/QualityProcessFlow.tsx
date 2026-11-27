import { ClipboardCheck, Compass, Layers, Cpu, ShieldCheck, Wrench } from "lucide-react";

const steps = [
  {
    step: "01",
    icon: ClipboardCheck,
    title: "Ücretsiz Kuyu Rölevesi & Trafik Analizi",
    desc: "Şantiye veya mevcut binada lazer kuyu ölçümü alınır; kat adedi, bina nüfusu ve kuyu boşluğuna göre kapasite ve nominal hız belirlenir.",
  },
  {
    step: "02",
    icon: Compass,
    title: "Avan & Uygulama Projesi (EN 81-20)",
    desc: "Mühendislerimiz statik yük hesaplarını, elektrik/makine projelerini ve kabin iç mimari tasarımını belediye mevzuatına tam uygun hazırlar.",
  },
  {
    step: "03",
    icon: Layers,
    title: "Kılavuz Ray & Otomatik Kat Kapısı Montajı",
    desc: "Şakül lazer hizalamasıyla T-profil kılavuz raylar, kat eşikleri ve yangına dayanıklı (EN 81-58) otomatik teleskopik/merkezi kapılar kurulur.",
  },
  {
    step: "04",
    icon: Cpu,
    title: "MRL Dişlisiz Motor & VVVF Kontrol Panosu",
    desc: "Çift frenli dişlisiz senkron makine, frekans kontrollü VVVF sürücü, ışık perdesi ve acil kurtarma (UPS) ünitesi kuyu tesisatına bağlanır.",
  },
  {
    step: "05",
    icon: ShieldCheck,
    title: "Dinamik Yük Testi & Yeşil Etiket Muayenesi",
    desc: "Tam yük (%125 statik / %100 dinamik) testleri, paraşüt fren denemeleri ve A-Tipi muayene kuruluşu denetimi yapılarak yeşil etiket alınır.",
  },
  {
    step: "06",
    icon: Wrench,
    title: "Anahtar Teslim & Periyodik Bakım",
    desc: "Yönetime garanti ve kullanım eğitimi sunulur; TSE HYB belgeli ekiplerimizle aylık periyodik bakım ve Hızlı kesintisiz arıza desteği sürdürülür.",
  },
];

export const QualityProcessFlow = () => {
  return (
    <section className="py-24 bg-slate-50 border-b border-slate-200 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="inline-block font-display text-xs uppercase tracking-[0.14em] text-sky-700 font-bold bg-sky-100/80 px-3.5 py-1.5 rounded-full border border-sky-200">
            6 Aşamalı Stil Asansör Mühendislik &amp; Montaj Süreci
          </span>
          <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-[-0.025em] text-slate-900">
            Röleveden Yeşil Etikete <span className="text-gradient">Disiplinli İş Akışı</span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-normal">
            Kurduğumuz ve modernize ettiğimiz her asansör; TS EN 81-20, EN 81-50 ve Asansör İşletme Yönetmeliği doğrultusunda 6 aşamalı sıkı mühendislik denetiminden geçer.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 relative">
          {steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-3xl p-6 border border-slate-200 hover:border-sky-400 transition-all duration-300 flex flex-col justify-between relative group shadow-sm hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                      ADIM {item.step}
                    </span>
                    <div className="h-10 w-10 rounded-xl bg-slate-100 border border-slate-200 grid place-items-center text-sky-600 group-hover:bg-sky-600 group-hover:text-white transition-colors">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="font-serif text-lg font-bold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-normal">{item.desc}</p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between font-display text-[10px] tracking-[0.12em] text-emerald-700 font-bold">
                  <span>MÜHENDİSLİK TESTİ</span>
                  <span>YEŞİL ETİKET ONAYLI</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
