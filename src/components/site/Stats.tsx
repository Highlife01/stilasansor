import { useLanguage } from "@/context/LanguageContext";

export const Stats = () => {
  const { t } = useLanguage();

  const stats = [
    { value: "20+", unit: "Yıl", label: "Adana & Çukurova Asansör Mühendisliği Tecrübesi" },
    { value: "300+", unit: "Müşteri", label: "Aktif Apartman, Site, Hastane & Plaza İş Ortaklığı" },
    { value: "100+", unit: "Kurulum", label: t("statCapacity", "CE & TS EN 81-20 Sıfır Asansör Projesi") },
    { value: "4500+", unit: "Bakım & Servis", label: t("statClients", "Aylık Periyodik Kontrol & Hızlı Müdahale") },
  ];

  return (
    <section className="relative py-16 border-y border-slate-200 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`relative min-w-0 ${
                i !== 0 ? "lg:pl-8 lg:border-l lg:border-slate-200" : ""
              }`}
            >
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="font-display text-3xl sm:text-5xl font-extrabold text-gradient tracking-[-0.03em] tabular-nums">
                  {s.value}
                </span>
                <span className="font-mono text-sm sm:text-lg text-sky-600 font-bold">{s.unit}</span>
              </div>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 font-semibold break-words">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
