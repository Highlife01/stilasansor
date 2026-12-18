import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, HelpCircle, MapPin, ShieldCheck, ArrowUpRight } from "lucide-react";
import { FAQItem } from "@/components/SEO";

export const HOME_GEO_FAQS: FAQItem[] = [
  {
    question: "Stil Asansör adresi nerededir ve hangi hizmetleri sunar?",
    answer:
      "Stil Asansör; Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana merkez ofisinden 1972'den günümüze yarım asrı aşan marka geçmişiyle yeni asansör kurulumu (insan, yük, panoramik, sedye, villa/engelli), aylık periyodik bakım, hızlı arıza müdahalesi ve yeşil etiket modernizasyonu sunmaktadır.",
  },
  {
    question: "Asansör periyodik bakımı ne sıklıkla yapılmalıdır ve hızlı kurtarma var mıdır?",
    answer:
      "Asansör İşletme ve Bakım Yönetmeliği uyarınca her asansörün ayda en az 1 kez TSE HYB yetkili firma tarafından bakımdan geçirilmesi yasal zorunluluktur. Stil Asansör olarak 4500+ bakım tecrübemiz ve mobil ekiplerimizle Adana genelinde hızlı arıza ve mahsur kalma çağrılarına anında müdahale ediyoruz.",
  },
  {
    question: "Kırmızı veya sarı etiket alan asansörler nasıl yeşil etikete geçirilir?",
    answer:
      "Belediye / A-Tipi muayene kuruluşu raporundaki eksiklikler teknik ekibimizce ücretsiz incelenir; kabin kapısı, kat kapı kilitleme, VVVF hız regülatörü, tampon veya kontrol panosu TS EN 81-80 standardına göre yenilenerek ilk tekrar muayenede yeşil (veya mavi) uygunluk etiketi alınır.",
  },
  {
    question: "MRL (Makine Dairesiz) dişlisiz asansörün apartman ve plazalara avantajı nedir?",
    answer:
      "Makine dairesiz (MRL) sabit mıknatıslı dişlisiz senkron motorlar çatı üstü ilave makine dairesi gerektirmez, dişli kutusu olmadığı için yağ değişimi istemez, geleneksel motorlara göre %40'a varan elektrik tasarrufu sağlar ve VVVF sürücü sayesinde çok daha sessiz çalışır.",
  },
  {
    question: "Hastane sedye, yük, araç ve panoramik asansörler için proje desteği veriyor musunuz?",
    answer:
      "Evet. Özel hastaneler için 1600–2000 kg antibakteriyel AISI 304 sedye asansörleri, AVM/oteller için 180°/360° lamine cam panoramik asansörler ve fabrikalar/otoparklar için 10 tona kadar ağır hizmet yük ve araç asansörleri projelendirip kuruyoruz.",
  },
  {
    question: "Adana dışında hangi çevre illerde montaj, bakım ve revizyon yapıyorsunuz?",
    answer:
      "Adana (Çukurova, Seyhan, Yüreğir, Sarıçam, Ceyhan, Kozan) başta olmak üzere Mersin, Osmaniye, Hatay, Gaziantep, Kayseri ve Niğde illerindeki konut siteleri, ticari yapılar ve sanayi tesislerine proje ve servis hizmeti sunmaktayız.",
  },
  {
    question: "Müteahhitler için iskan ruhsatı öncesi asansör tescil ve avan proje dosyası hazırlıyor musunuz?",
    answer:
      "Evet. İnşaat henüz ruhsat veya kaba aşamadayken kuyu trafik hesabını ve avan projeyi hazırlıyor; montaj sonrası tüm CE belgelerini ve A-Tipi muayene yeşil etiket tescilini tamamlayarak yapı kullanma iznine hazır teslim ediyoruz.",
  },
  {
    question: "Ücretsiz kuyu keşfi, bakım sözleşmesi veya revizyon teklifi nasıl alabilirim?",
    answer:
      "Sayfamızdaki Asansör Yapılandırıcıyı kullanabilir, +90 (322) 224 16 16 numaralı merkez hattımızı arayabilir veya 0544 675 16 51 WhatsApp hattımızdan bina/durak bilginizi yazarak aynı gün içinde keşif ve fiyat teklifi alabilirsiniz.",
  },
];

const ADANA_DISTRICTS_AND_REGIONS = [
  { label: "Çukurova & Yurt Mah. Asansör", href: "/bolgeler/adana-asansor-firmasi" },
  { label: "Seyhan, Yüreğir & Sarıçam", href: "/bolgeler/adana-asansor-firmasi" },
  { label: "Mersin & Tarsus Bakım Ağı", href: "/bolgeler/mersin-asansor-bakim" },
  { label: "Osmaniye & Kadirli Montaj", href: "/bolgeler/osmaniye-asansor-montaj" },
  { label: "Hatay & İskenderun Revizyon", href: "/bolgeler/hatay-asansor-revizyon" },
  { label: "Gaziantep Sanayi Asansörleri", href: "/bolgeler/gaziantep-asansor-servisi" },
  { label: "Kayseri Konut & Yük Sistemleri", href: "/bolgeler/kayseri-asansor-sistemleri" },
  { label: "Niğde & Çevresi Servis", href: "/bolgeler/nigde-asansor-hizmetleri" },
];

export const SeoGeoFaqSection = () => {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section
      id="sss-bilgi-merkezi"
      className="seo-faq-section py-14 sm:py-16 bg-slate-50 border-t border-slate-200"
      aria-labelledby="faq-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-4 min-w-0">
            <div>
              <span className="inline-flex items-center gap-2 font-display text-xs uppercase tracking-[0.14em] text-sky-700 font-bold bg-sky-100 px-3 py-1 rounded-full border border-sky-200 mb-2.5">
                <HelpCircle className="h-3.5 w-3.5" />
                Sıkça Sorulan Sorular
              </span>
              <h2
                id="faq-heading"
                className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-slate-900"
              >
                Mühendislik{" "}
                <span className="text-gradient">Bilgi Merkezi</span>
              </h2>
            </div>

            <article className="geo-summary rounded-2xl bg-white p-5 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>TSE HYB • TS EN 81-20/80 • CE Standartları</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                <strong>STİLL Asansörleri®</strong> (1972); Çukurova / Adana merkezinden tüm Çukurova ve İç Anadolu illerine anahtar teslim kurulum, aylık bakım ve yeşil etiket revizyonu sunar.
              </p>

              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 mb-2.5">
                  <MapPin className="h-3.5 w-3.5 text-sky-600" />
                  <span>Hizmet Bölgelerimiz</span>
                </div>
                <div className="grid sm:grid-cols-2 gap-1.5">
                  {ADANA_DISTRICTS_AND_REGIONS.map((reg) => (
                    <Link
                      key={reg.label}
                      to={reg.href}
                      className="text-xs text-slate-600 hover:text-sky-700 hover:bg-sky-50 px-2.5 py-1.5 rounded-lg border border-slate-100 hover:border-sky-200 transition-all flex items-center justify-between"
                    >
                      <span className="truncate font-medium">{reg.label}</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0 text-sky-600" />
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-1">
                <Link
                  to="/rehber"
                  className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:text-sky-800"
                >
                  Tüm Teknik Seçim &amp; Mevzuat Rehberini İncele →
                </Link>
              </div>
            </article>
          </div>

          {/* Right Column: Interactive Visible FAQ Accordion */}
          <div className="lg:col-span-7 space-y-2.5 min-w-0">
            {HOME_GEO_FAQS.slice(0, 6).map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.question}
                  className={`rounded-2xl border transition-all bg-white ${
                    isOpen
                      ? "border-sky-400 shadow-sm ring-1 ring-sky-400/20"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left px-5 py-3.5"
                  >
                    <h3 className="font-serif text-sm sm:text-base font-bold text-slate-900 leading-snug">
                      {item.question}
                    </h3>
                    <ChevronDown
                      className={`h-4 w-4 text-sky-600 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
