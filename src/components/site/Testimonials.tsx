import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Hasan Yıldırım",
    role: "Proje Koordinatörü — As Güven & FSM İnşaat",
    comment:
      "Çukurova bölgesindeki konut şantiyelerimizde 1000 kg MRL dişlisiz asansörleri Stil Asansör ile kurduk. Avan projeden yeşil etiket tesciline kadar tüm süreci söz verdikleri tarihte teslim ettiler.",
  },
  {
    name: "Murat Karakuş",
    role: "Teknik İşler Sorumlusu — Özel Sağlık Kurumu (Seyhan)",
    comment:
      "Sedye asansörlerimizde kat hizalama hassasiyeti ve elektrik kesintisinde otomatik kat kurtarma sistemi bizim için çok kritik. Aylık bakımları hiç aksatmıyorlar ve aradığımızda hemen dönüş yapıyorlar.",
  },
  {
    name: "Ahmet Korkmaz",
    role: "Site Yöneticisi — Aytinpark Sitesi (Çukurova)",
    comment:
      "Bloklarımızdaki kırmızı etiketli eski panoları ve kapı emniyet aksamlarını yeniledik. Tüm asansörlerimiz ilk muayenede yeşil etiket aldı; bakım maliyetlerimiz de sürprizsiz ilerledi.",
  },
];

export const Testimonials = () => {
  return (
    <section className="py-14 sm:py-16 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-8 space-y-2">
          <span className="text-xs uppercase tracking-wider text-sky-700 font-bold">
            Müşteri Görüşleri
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Yöneticiler ve Müteahhitler Ne Diyor?
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            Adana ve çevre illerde bakım ve montaj hizmetimizi sürdürdüğümüz site yönetimi, hastane ve inşaat firmalarından geri bildirimler.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {testimonials.map((item) => (
            <div
              key={item.name}
              className="bg-slate-50 rounded-2xl p-6 sm:p-7 border border-slate-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-500 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-slate-700 text-sm leading-relaxed mb-6">
                  &ldquo;{item.comment}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200/80">
                <div className="font-serif font-bold text-slate-900 text-base">{item.name}</div>
                <div className="text-xs text-slate-500 mt-0.5 font-medium">{item.role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
