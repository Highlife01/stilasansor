import { Star, Quote, Building2, CheckCircle2 } from "lucide-react";

const testimonials = [
  {
    name: "Müh. Hasan Yıldırım",
    role: "Proje Koordinatörü",
    company: "As Güven & FSM İnşaat (Adana)",
    rating: 5,
    comment:
      "Çukurova bölgesindeki çok bloklu konut şantiyelerimizde 1000 kg MRL dişlisiz yolcu asansörleri için Stil Asansör ile çalıştık. Avan projeden son kontrol muayenesine ve yeşil etiket tesciline kadar tüm süreci sıfır gecikmeyle teslim ettiler.",
    projectTag: "Toplu Konut MRL Kurulumu",
  },
  {
    name: "Dr. Murat Karakuş",
    role: "Başhekim Yardımcısı / Teknik İşler",
    company: "Özel Sağlık Kurumu (Seyhan / Adana)",
    rating: 5,
    comment:
      "2000 kg kapasiteli antibakteriyel AISI 304 paslanmaz sedye asansörlerimizde kat seviyeleme hassasiyeti ve UPS acil kurtarma sistemi hayat kurtarıyor. Stil Asansör’ün aylık koruyucu bakım ekibi son derece titiz çalışıyor.",
    projectTag: "Sedye Asansörü & Bakım",
  },
  {
    name: "Ahmet Korkmaz",
    role: "Site Yöneticisi",
    company: "Aytinpark Sitesi (A-B-C-D Blok)",
    rating: 5,
    comment:
      "Bloklarımızdaki kırmızı etiket uyarısı veren eski panoları Stil Asansör ile TS EN 81-80 standartlarında modernize ettik. Tüm bloklarımız ilk denetimde yeşil etiket aldı; ayrıca gece arızalarına dakikalar içinde müdahale ediyorlar.",
    projectTag: "Yeşil Etiket Revizyon & Site Bakımı",
  },
];

export const Testimonials = () => {
  return (
    <section className="py-24 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-14 gap-6">
          <div className="space-y-4 max-w-2xl">
            <span className="inline-block font-display text-xs uppercase tracking-[0.14em] text-sky-700 font-bold bg-sky-50 px-3.5 py-1.5 rounded-full border border-sky-200">
              Site Yönetimleri, Hastaneler &amp; Müteahhit Görüşleri
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-[-0.025em] text-slate-900">
              İş Ortaklarımızın{" "}
              <span className="text-gradient">Stil Asansör Deneyimi</span>
            </h2>
          </div>
          <p className="text-slate-600 max-w-md text-sm sm:text-base font-normal">
            Adana ve çevre illerde bakımını, revizyonunu ve sıfır montajını üstlendiğimiz seçkin site, hastane, otel ve inşaat firmalarının değerlendirmeleri.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-7">
          {testimonials.map((t, idx) => (
            <div
              key={idx}
              className="bg-slate-50 rounded-3xl p-7 border border-slate-200 hover:border-sky-300 hover:bg-white transition-all duration-300 flex flex-col justify-between shadow-sm hover:shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <Quote className="h-8 w-8 text-sky-200" />
                </div>

                <p className="text-slate-700 text-sm sm:text-[15px] leading-relaxed mb-6 font-normal">
                  &ldquo;{t.comment}&rdquo;
                </p>
              </div>

              <div className="pt-5 border-t border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-serif font-bold text-slate-900 text-base">{t.name}</div>
                    <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 font-medium">
                      <Building2 className="h-3 w-3 text-sky-600" />
                      <span>
                        {t.role} — {t.company}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 font-semibold">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                  <span>{t.projectTag}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
