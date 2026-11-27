import { ShieldCheck } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export const Stats = () => {
  const { t } = useLanguage();

  const stats = [
    { value: "1972", unit: "Silivri → Adana", label: "Yarım Asrı Aşan Köklü Marka Geçmişi" },
    { value: "50+", unit: "Yıl", label: "İmalat, Montaj, Bakım ve Modernizasyon Tecrübesi" },
    { value: "300+", unit: "Yapı", label: t("statCapacity", "Apartman, Site, Otel, Hastane ve AVM Projesi") },
    { value: "4500+", unit: "Kontrol", label: t("statClients", "Adana ve Çevre İllerde Düzenli Bakım & Servis") },
  ];

  const standards = [
    "TS EN 81-20 & 81-50 Güvenlik Normu",
    "TS EN 81-80 Yeşil Etiket Revizyonu",
    "TSE HYB Yetkili Bakım Servisi",
    "CE Uygunluk & A-Tipi Muayene Hazırlığı",
  ];

  return (
    <section className="relative py-12 sm:py-14 border-y border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`min-w-0 ${i !== 0 ? "lg:pl-8 lg:border-l lg:border-slate-200" : ""}`}
            >
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight tabular-nums">
                  {s.value}
                </span>
                <span className="text-sm sm:text-base text-sky-600 font-bold">{s.unit}</span>
              </div>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-600 font-medium break-words">
                {s.label}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Mevzuata Tam Uyumlu Hizmet:</span>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1.5">
            {standards.map((std) => (
              <span key={std} className="text-slate-600 font-medium">
                • {std}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
