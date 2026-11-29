import { useLanguage } from "@/context/LanguageContext";

export const Stats = () => {
  const { t } = useLanguage();

  const stats = [
    {
      value: "1972",
      unit: t("statUnitFounded", "Köklü Marka"),
      label: t("statFoundedDesc", "İstanbul Silivri'den Adana'ya Yarım Asırlık Güven"),
    },
    {
      value: "50+",
      unit: t("statUnitYears", "Yıl"),
      label: t("statArea", "İmalat, Montaj, Bakım ve Revizyon Tecrübesi"),
    },
    {
      value: "300+",
      unit: t("statUnitProjects", "Yapı"),
      label: t("statCapacity", "Apartman, Site, Otel, Hastane ve AVM Projesi"),
    },
    {
      value: "4500+",
      unit: t("statUnitChecks", "Kontrol"),
      label: t("statClients", "Yıllık Periyodik Bakım & Teknik Servis İşlemi"),
    },
  ];

  return (
    <section className="relative py-8 sm:py-10 border-y border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`min-w-0 ${i !== 0 ? "lg:pl-8 lg:border-l lg:border-slate-200" : ""}`}
            >
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight tabular-nums">
                  {s.value}
                </span>
                <span className="text-xs sm:text-sm text-sky-700 font-bold">{s.unit}</span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 font-medium break-words">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
