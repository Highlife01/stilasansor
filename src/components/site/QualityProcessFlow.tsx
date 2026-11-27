import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const steps = [
  {
    step: "1",
    title: "Yerinde Ücretsiz Kuyu Keşfi",
    desc: "Mühendis ekibimiz binanıza gelerek kuyu ölçülerini, kat yüksekliğini ve elektrik altyapısını yerinde inceler. Mevcut asansörlerde kırmızı veya sarı etiket raporunu tek tek kontrol eder.",
  },
  {
    step: "2",
    title: "Projelendirme ve Net Teklif",
    desc: "Bina trafiğine uygun kapasite, hız ve kabin kaplaması belirlenir. Sürpriz ek maliyet çıkarmayan, açık kalemlerden oluşan yazılı teklif sunulur.",
  },
  {
    step: "3",
    title: "Montaj ve Emniyet Testleri",
    desc: "Ray, otomatik kat kapısı, MRL dişlisiz motor ve VVVF pano kurulumu tamamlanır. Paraşüt fren, hız regülatörü ve tam yük testleri sahada uygulanır.",
  },
  {
    step: "4",
    title: "Yeşil Etiket ve Aylık Bakım",
    desc: "A-Tipi muayene kuruluşu denetimiyle yeşil etiket alınır. Teslim sonrası her ay düzenli TSE HYB periyodik bakım ve hızlı arıza desteği sürdürülür.",
  },
];

export const QualityProcessFlow = () => {
  return (
    <section className="py-12 sm:py-14 bg-white border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div className="max-w-2xl space-y-2.5">
            <span className="text-xs uppercase tracking-wider text-sky-700 font-bold">
              Nasıl Çalışıyoruz?
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Keşiften Yeşil Etikete 4 Net Adım
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Yeni bina asansörü kurulumunda da eski sistemlerin revizyonunda da karmaşık prosedürleri sizin yerinize yönetiyoruz.
            </p>
          </div>
          <Link
            to="/uretim-teknolojisi"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-700 hover:text-sky-800 shrink-0"
          >
            Teknik Standartlarımızı İnceleyin
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl bg-slate-50 border border-slate-200 p-6 flex flex-col gap-3"
            >
              <div className="h-9 w-9 rounded-xl bg-sky-600 text-white font-bold text-sm flex items-center justify-center">
                {item.step}
              </div>
              <h3 className="font-serif text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
