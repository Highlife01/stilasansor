import { Navbar } from "@/components/site/Navbar";
import { ProductionTech } from "@/components/site/ProductionTech";
import { QualityProcessFlow } from "@/components/site/QualityProcessFlow";
import { Footer } from "@/components/site/Footer";
import { SEO } from "@/components/SEO";
import { Cpu, ShieldCheck, Layers, Wrench, CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const machineSpecs = [
  {
    icon: Cpu,
    title: "MRL Dişlisiz Senkron Motor & VVVF Sürücü",
    capacity: "320 kg – 2500 kg • %40 Enerji Tasarrufu",
    precision: "±3 mm Milimetrik Kat Seviyeleme",
    desc: "Yağsız çalışan sabit mıknatıslı senkron tahrik makineleri ve kapalı çevrim frekans kontrollü (VVVF) sürücülerle sarsıntısız kalkış-duruş konforu sağlanır.",
  },
  {
    icon: ShieldCheck,
    title: "UCM A3 Çift Fren & Çift Yönlü Hız Regülatörü",
    capacity: "TS EN 81-20 & EN 81-50 Güvenlik Devresi",
    precision: "%100 Kontrolsüz Hareket Koruması",
    desc: "Kapılar açıkken istenmeyen kabin hareketini önleyen UCM (EN 81-20) sistemi, çift bağımsız elektromanyetik fren ve çift yönlü kenetlemeli paraşüt tertibatı uygulanır.",
  },
  {
    icon: Layers,
    title: "UPS Acil Kurtarma & Boydan Işık Perdesi",
    capacity: "Sıfır Mahsur Kalma & Sıkışma Koruması",
    precision: "Anlık En Yakın Kat Tahliyesi",
    desc: "Şebeke elektriği kesildiğinde kesintisiz akü ünitesi kabini en yakın kata taşır; kapılarda 154+ kızılötesi ışınlı boydan perde engel algılandığında kapanmayı durdurur.",
  },
  {
    icon: Wrench,
    title: "Lazer Şakül Ray Ayarı & TSE HYB Bakım Altyapısı",
    capacity: "Adana Merkez + 7 İl Saha Mühendisliği",
    precision: "4500+ Bakım & 15.000+ Saat Tecrübe",
    desc: "Lazer hizalı T-kılavuz raylar üzerine sessiz kabin montajı yapılır ve aylık 28 nokta koruyucu bakımla asansör ömrü 25–30 yıl bandına taşınır.",
  },
];

export default function UretimTeknolojisiPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pt-28 lg:pt-32">
      <SEO
        title="Asansör Mühendisliği & Güvenlik Teknolojimiz | Stil Asansör Adana"
        description="Stil Asansör MRL dişlisiz senkron motorlar, VVVF hız kontrol panoları, UCM A3 çift fren güvenliği, UPS kat kurtarma ve TSE HYB bakım altyapısı."
        canonicalPath="/uretim-teknolojisi"
        keywords={[
          "mrl dişlisiz asansör teknolojisi",
          "ts en 81-20 emniyet sistemleri",
          "vvvf asansör sürücüsü",
          "asansör lazer şakül ayarı",
          "stil asansör mühendislik",
        ]}
        breadcrumbs={[{ name: "Mühendislik & Teknoloji", path: "/uretim-teknolojisi" }]}
      />
      <Navbar />

      <section className="py-14 border-b border-slate-200 bg-gradient-to-b from-sky-50 via-white to-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <span className="inline-block font-display text-xs uppercase tracking-[0.14em] text-sky-700 font-bold bg-sky-100/80 px-3.5 py-1.5 rounded-full border border-sky-200 mb-3">
            TS EN 81-20 • Akıllı Sürüş &amp; Emniyet Mühendisliği
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.025em] text-slate-900 max-w-4xl">
            Dikey Ulaşımda <span className="text-gradient">Yüksek Mühendislik</span>
          </h1>
          <p className="geo-summary mt-4 text-slate-600 max-w-2xl text-base sm:text-lg font-normal">
            Adana Çukurova (Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana) merkezimizden konut, hastane, otel ve sanayi tesislerine en üst düzey mekanik ve elektronik emniyet standartlarıyla kurulum ve bakım sağlıyoruz.
          </p>
        </div>
      </section>

      <ProductionTech />

      <section className="py-20 max-w-7xl mx-auto px-6">
        <div className="max-w-3xl mb-12 space-y-3">
          <span className="font-display text-xs uppercase tracking-[0.14em] text-sky-700 font-bold">
            Sistem Mimarimiz &amp; Donanım Kalitesi
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            4 Ana Mühendislik &amp; Emniyet İstasyonumuz
          </h2>
          <p className="text-slate-600 text-sm sm:text-base font-normal">
            Sıfır kurulum ve yeşil etiket modernizasyon projelerinde uyguladığımız sertifikalı donanım katmanları:
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {machineSpecs.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.title}
                className="bg-white rounded-3xl p-7 border border-slate-200 hover:border-sky-400 transition-all space-y-4 shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-sky-50 border border-sky-200 grid place-items-center text-sky-600 shrink-0">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="text-xs font-mono px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                    {m.precision}
                  </span>
                </div>

                <div>
                  <h3 className="font-serif text-2xl font-bold text-slate-900 mb-1">{m.title}</h3>
                  <div className="text-xs font-mono text-sky-700 font-semibold mb-3">{m.capacity}</div>
                  <p className="text-sm text-slate-600 leading-relaxed font-normal">{m.desc}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-600 font-semibold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>CE &amp; TS EN 81-20/80 Mühendislik Kalibrasyonu</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 bg-white rounded-3xl p-8 border border-slate-200 shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <ShieldCheck className="h-10 w-10 text-sky-600 shrink-0 mt-1" />
            <div>
              <h3 className="font-serif text-2xl font-bold text-slate-900">
                Müteahhitler &amp; Site Yönetimleri İçin Ücretsiz Mühendislik Keşfi
              </h3>
              <p className="text-sm text-slate-600 mt-1 max-w-2xl font-normal">
                Yeni kuyu avan projenizi veya kırmızı/sarı etiket raporunuzu paylaşın; sabit bütçe ve teslim takvimi sunalım.
              </p>
            </div>
          </div>
          <Link to="/hesaplama" className="shrink-0">
            <Button size="lg" className="rounded-full bg-sky-600 hover:bg-sky-700 text-white font-bold shadow-md">
              Keşif Listesi Oluştur &amp; Teklif Al
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <QualityProcessFlow />
      <Footer />
    </main>
  );
}
