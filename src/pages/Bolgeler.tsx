import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { REGIONS_DATA } from "@/data/regionsData";
import { trackConversion } from "@/lib/conversionTracker";
import { MapPin, Building2, Wrench, ShieldCheck, Calculator, Phone, CheckCircle2, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const SECTORS = [
  {
    title: "Site & Çok Bloklu Konutlar",
    desc: "Aytinpark, Filiz Plaza, Grand Altunbaş ve yeni toplu konut projeleri için MRL yolcu asansörü kurulumu ve aylık TSE HYB periyodik bakım.",
  },
  {
    title: "Hastane & Tıp Merkezleri",
    desc: "Özel Sağlık, Metro ve Güney Adana Hastaneleri standartlarında 2000 kg AISI 304 antibakteriyel sedye asansörleri ve hızlı öncelikli servis.",
  },
  {
    title: "Okul, Üniversite & Kamu",
    desc: "Adana BTÜ ve okul yapıları için TS EN 81-70 tekerlekli sandalye uyumlu kabinler, vandalizm dirençli butonlar ve engelli erişim platformları.",
  },
  {
    title: "Otel & Fabrika (OSB) Çözümleri",
    desc: "Royalton & Sürmeli Otel ayarında 180°/360° panoramik asansörler ile OSB sanayi tesislerine 1–10 ton ağır yük & araç asansörleri.",
  },
];

export default function Bolgeler() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pt-28 lg:pt-32">
      <SEO
        title="Hizmet Bölgelerimiz: Adana, Mersin, Osmaniye, Hatay, Gaziantep, Kayseri, Niğde | Stil Asansör"
        description="Adana Çukurova (Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana) merkezimizden Adana, Mersin, Osmaniye, Hatay, Gaziantep, Kayseri ve Niğde illerine asansör montaj, periyodik bakım ve yeşil etiket revizyonu."
        canonicalPath="/bolgeler"
        schemaType="CollectionPage"
        keywords={[
          "adana asansör firması",
          "çukurova asansör servisi",
          "mersin asansör bakımı",
          "osmaniye asansör montaj",
          "hatay asansör revizyon",
          "gaziantep yük asansörü",
          "kayseri konut asansörü",
          "niğde villa asansörü",
        ]}
        faqs={[
          {
            question: "Stil Asansör hangi illerde kurulum, bakım ve revizyon hizmeti veriyor?",
            answer:
              "Adana Çukurova (Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana) merkezimizden Adana geneli (Çukurova, Seyhan, Yüreğir, Sarıçam) ile Mersin, Osmaniye, Hatay, Gaziantep, Kayseri ve Niğde illerindeki projelere aktif kurulum ve servis hizmeti sunuyoruz.",
          },
          {
            question: "Bölgesel asansör keşfi veya kırmızı etiket raporu analizi nasıl istenir?",
            answer:
              "+90 (322) 224 16 16 veya +90 544 675 16 51 WhatsApp hattımız üzerinden ilçe, durak sayısı veya rapor fotoğrafını ileterek ücretsiz teknik değerlendirme alabilirsiniz.",
          },
        ]}
        breadcrumbs={[{ name: "Hizmet Bölgelerimiz", path: "/bolgeler" }]}
      />
      <Navbar />

      {/* Hero Bölümü */}
      <section className="py-16 bg-gradient-to-b from-sky-50 via-white to-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-display text-xs font-bold uppercase tracking-[0.12em] text-sky-800 bg-sky-50 border border-sky-200 shadow-sm">
                <Wrench className="h-3.5 w-3.5 text-sky-600" /> Adana • Mersin • Osmaniye • Hatay • Gaziantep • Kayseri • Niğde
              </span>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-[-0.025em]">
                Bölgesel Servis &amp; <span className="text-gradient">Proje Ağımız</span>
              </h1>
              <p className="geo-summary text-slate-600 text-sm sm:text-base leading-relaxed max-w-2xl">
                Adana Çukurova&apos;daki (<strong>Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D</strong>) merkez mühendislik üssümüzden 7 ilde sıfır MRL/hidrolik asansör montajı, kırmızı etiket revizyonu ve aylık periyodik bakım organizasyonu yürütüyoruz.
              </p>
            </div>
            <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-sky-50 border border-sky-200 grid place-items-center text-sky-600">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Teknik Servis &amp; Mühendislik</div>
                  <div className="font-serif text-lg font-bold text-slate-900">Stil Asansör</div>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Her ilin iklim, sismik yönetmelik ve bina trafik ihtiyacına özel TS EN 81-20 &amp; EN 81-80 çözümleri geliştiriyoruz.
              </p>
              <Link to="/hesaplama" className="block">
                <Button className="w-full rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold">
                  <Calculator className="mr-2 h-4 w-4" /> Ücretsiz Keşif &amp; Teklif Al
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7 İl Kartları */}
      <section className="py-16 max-w-7xl mx-auto px-6 space-y-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {REGIONS_DATA.map((reg) => (
            <article
              key={reg.slug}
              id={reg.slug}
              className="bg-white rounded-3xl p-7 border border-slate-200 shadow-sm hover:shadow-lg hover:border-sky-300 transition-all flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-800 bg-sky-50 border border-sky-200 px-3 py-1 rounded-full">
                    <MapPin className="h-3.5 w-3.5 text-sky-600" /> {reg.city} ({reg.plateCode})
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                    {reg.deliverySchedule}
                  </span>
                </div>

                <Link to={`/bolgeler/${reg.slug}`} className="block group">
                  <h2 className="font-serif text-xl font-bold text-slate-900 group-hover:text-sky-700 transition-colors">
                    {reg.title}
                  </h2>
                </Link>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                  {reg.summary}
                </p>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
                  <span className="font-bold text-slate-800 block">Önerilen Mühendislik Paketi:</span>
                  <span className="text-sky-700 font-semibold">{reg.recommendedSystem}</span>
                </div>

                <ul className="space-y-2 pt-1">
                  {reg.highlights.slice(0, 3).map((h, i) => (
                    <li key={i} className="text-xs text-slate-700 flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between">
                <Link
                  to={`/bolgeler/${reg.slug}`}
                  className="text-xs font-bold text-sky-700 hover:text-sky-800 inline-flex items-center gap-1"
                >
                  {reg.city} Detay &amp; Referanslar <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <a
                  href="tel:+903222241616"
                  onClick={() => trackConversion("phone_click", `Bölgeler Kartı Telefon: ${reg.city}`)}
                  className="text-xs font-mono font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1"
                >
                  <Phone className="h-3 w-3" /> (322) 224 16 16
                </a>
              </div>
            </article>
          ))}
        </div>

        {/* 7 İl Karşılaştırma Tablosu */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
          <div className="mb-6">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
              İllere Göre Asansör Tasarım, Emniyet &amp; Servis Tablosu
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Adana, Mersin, Osmaniye, Hatay, Gaziantep, Kayseri ve Niğde bölgelerinin iklim ve yapı koşullarına göre önerilen mühendislik standartları:
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b-2 border-slate-200 bg-slate-50 text-slate-800 uppercase text-[11px] tracking-wider font-bold">
                  <th className="py-3.5 px-4">İl / Bölge</th>
                  <th className="py-3.5 px-4">Çevresel Koşul</th>
                  <th className="py-3.5 px-4">Tavsiye Edilen Sistem</th>
                  <th className="py-3.5 px-4">Yönetmelik Normu</th>
                  <th className="py-3.5 px-4">Servis Planı</th>
                </tr>
              </thead>
              <tbody>
                {REGIONS_DATA.map((r) => (
                  <tr key={r.slug} className="border-b border-slate-100 hover:bg-sky-50/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      <Link to={`/bolgeler/${r.slug}`} className="text-sky-700 hover:underline">
                        {r.city} ({r.plateCode})
                      </Link>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{r.climateProfile}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">{r.recommendedSystem}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-700">{r.recommendedStandard}</td>
                    <td className="py-3.5 px-4 text-slate-600">{r.deliverySchedule}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sektörel Çözümler */}
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-sm">
          <div className="max-w-2xl mb-8">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-sky-700">
              <Building2 className="h-4 w-4" /> Sektörel Asansör Çözümleri
            </span>
            <h2 className="font-serif text-3xl font-bold text-slate-900 mt-2">
              Her Yapı Tipine Özel Kurulum &amp; Bakım Sözleşmesi
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SECTORS.map((sec, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <h3 className="font-serif text-lg font-bold text-slate-900">{sec.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{sec.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
