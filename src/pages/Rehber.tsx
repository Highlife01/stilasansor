import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SEO, FAQItem } from "@/components/SEO";
import { GeoQuestionHub } from "@/components/site/GeoQuestionHub";
import { GEO_QUESTIONS_DATABASE } from "@/data/geoQuestionsData";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
  BookOpen,
  ShieldCheck,
  Volume2,
  Cpu,
  Calculator,
  CheckCircle2,
  ArrowRight,
  HelpCircle,
  FileSpreadsheet,
  Award,
  RefreshCw,
} from "lucide-react";

const guideFaqs: FAQItem[] = [
  {
    question: "Kırmızı, sarı, mavi ve yeşil asansör etiketlerinin yasal anlamları nelerdir?",
    answer:
      "Yeşil etiket kusursuz uyumu, Mavi etiket hafif/kabul edilebilir uygunluğu ifade eder. Sarı etiket (Kusurlu) 120 gün içinde onarım gerektirir. Kırmızı etiket (Güvensiz) ise belediyece mühürlenir ve 60 gün içinde mutlaka EN 81-80 revizyonu yapılmalıdır.",
  },
  {
    question: "630 kg (8 kişilik) asansör için standart net kuyu ölçüsü kaç cm olmalıdır?",
    answer:
      "Tek kapılı MRL dişlisiz 630 kg konut asansörlerinde standart betonarme net kuyu iç ölçüsü minimum 175×185 cm veya 180×190 cm, kuyu dibi derinliği min 110–120 cm, son kat yüksekliği min 350–370 cm planlanmalıdır.",
  },
  {
    question: "Asansör periyodik bakımı her ay yapılmazsa ne olur?",
    answer:
      "Asansör İşletme ve Bakım Yönetmeliği gereği aylık bakım yapılmaması halinde can güvenliği riskinin yanı sıra bina yöneticisi hukuki açıdan doğrudan sorumlu tutulur ve yıllık A-Tipi muayenede kusur yazılır.",
  },
];

const allGuideFaqs: FAQItem[] = [
  ...guideFaqs,
  ...GEO_QUESTIONS_DATABASE.map((item) => ({
    question: item.question,
    answer: item.answer,
  })),
];

export default function Rehber() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pt-28 lg:pt-32">
      <SEO
        title="Asansör Mevzuat, Etiket Renkleri & Kuyu Ölçü Rehberi | Stil Asansör"
        description="TS EN 81-20 & 81-80 asansör standartları, kuyu ölçüleri matrisi, kırmızı/sarı/yeşil etiket farkları, MRL dişlisiz motor avantajları ve 105+ teknik GEO sorusu."
        canonicalPath="/rehber"
        schemaType="TechArticle"
        keywords={[
          "asansör kuyu ölçüleri",
          "kırmızı etiket asansör yönetmeliği",
          "mrl dişlisiz asansör rehberi",
          "ts en 81-20 standartları",
          "aylık asansör bakım kontrol listesi",
        ]}
        faqs={allGuideFaqs}
        breadcrumbs={[{ name: "Asansör Mevzuat & Seçim Rehberi", path: "/rehber" }]}
      />
      <Navbar />

      <section className="py-16 bg-gradient-to-b from-sky-50 via-white to-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100 border border-sky-200 font-display text-xs uppercase tracking-[0.12em] text-sky-800 font-bold mb-4">
            <BookOpen className="h-3.5 w-3.5 text-sky-600" />
            Stil Asansör Teknik Bilgi Bankası &amp; Mevzuat Kılavuzu
          </div>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-[-0.025em] max-w-4xl">
            Asansör Kuyu, Bakım &amp; <span className="text-gradient">Yönetmelik Rehberi</span>
          </h1>
          <p className="geo-summary mt-4 text-slate-700 max-w-3xl text-base sm:text-lg leading-relaxed font-normal bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <strong>Hızlı Mühendislik Özeti:</strong> Güvenli ve uzun ömürlü bir asansör işletmesinde;{" "}
            <strong>TS EN 81-20</strong> normunda kurulum, kat/nüfusa uygun{" "}
            <strong>MRL VVVF tahrik seçimi</strong>, aylık{" "}
            <strong>TSE HYB koruyucu bakım</strong> ve yıllık muayenede{" "}
            <strong>Yeşil Etiket</strong> devamlılığı temel standarttır.
          </p>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-6">
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-sky-700 font-bold flex items-center gap-1.5">
                <FileSpreadsheet className="h-4 w-4 text-sky-600" />
                Mühendislik &amp; Kuyu Ölçü Referansı
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Kapasiteye Göre Standart Kuyu &amp; Kapı Ölçüleri Matrisi
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl">
              <Award className="h-4 w-4 text-emerald-600" /> TS EN 81-20 &amp; EN 81-70
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b-2 border-slate-200 text-slate-800 uppercase text-[11px] tracking-wider font-bold bg-slate-50">
                  <th className="py-3.5 px-4">Kapasite</th>
                  <th className="py-3.5 px-4">Net Kuyu (En × Derinlik)</th>
                  <th className="py-3.5 px-4">Kuyu Dibi / Son Kat</th>
                  <th className="py-3.5 px-4">Otomatik Kapı</th>
                  <th className="py-3.5 px-4">Uygulama Alanı</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                <tr className="hover:bg-sky-50/40">
                  <td className="py-3.5 px-4 font-bold text-slate-900">4 Kişi / 320 kg</td>
                  <td className="py-3.5 px-4 font-mono">145 × 150 cm</td>
                  <td className="py-3.5 px-4 font-mono">105 / 340 cm</td>
                  <td className="py-3.5 px-4">70–80 cm Teleskopik</td>
                  <td className="py-3.5 px-4">Butik Apartman &amp; Villa Homelift</td>
                </tr>
                <tr className="hover:bg-sky-50/40">
                  <td className="py-3.5 px-4 font-bold text-sky-700">8 Kişi / 630 kg (EN 81-70)</td>
                  <td className="py-3.5 px-4 font-mono">175 × 185 cm</td>
                  <td className="py-3.5 px-4 font-mono">115 / 350 cm</td>
                  <td className="py-3.5 px-4">90 cm Tam Otomatik</td>
                  <td className="py-3.5 px-4">Yeni İmar Yönetmeliği Standart Konut</td>
                </tr>
                <tr className="hover:bg-sky-50/40">
                  <td className="py-3.5 px-4 font-bold text-emerald-700">10–13 Kişi / 800–1000 kg</td>
                  <td className="py-3.5 px-4 font-mono">205 × 220 cm</td>
                  <td className="py-3.5 px-4 font-mono">120 / 370 cm</td>
                  <td className="py-3.5 px-4">90–100 cm Merkezi</td>
                  <td className="py-3.5 px-4">Çok Bloklu Site, Plaza &amp; Yüksek Kat</td>
                </tr>
                <tr className="hover:bg-sky-50/40">
                  <td className="py-3.5 px-4 font-bold text-slate-900">21–26 Kişi / 1600–2000 kg</td>
                  <td className="py-3.5 px-4 font-mono">255 × 295 cm</td>
                  <td className="py-3.5 px-4 font-mono">135 / 390 cm</td>
                  <td className="py-3.5 px-4">110–130 cm Merkezi</td>
                  <td className="py-3.5 px-4">Hastane Sedye &amp; AVM Yolcu</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="py-8 max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-7">
          {[
            {
              icon: Cpu,
              title: "1. Adana Sıcağında Pano ve Motor Sağlığı",
              subtitle: "MRL Dişlisiz + Termal Soğutmalı VVVF Pano",
              desc: "Çukurova bölgesinde yaz sıcaklarında kontrol kartlarının hata vermemesi için makine dairesi menfezleri, termostatlı pano fanları ve kaliteli inverter sürücüler kritik önem taşır.",
              bullets: [
                "Yağsız senkron motorlar ile yüksek sıcaklıkta viskozite kaybı yaşanmaz",
                "%40 enerji tasarrufu ile yaz klima piklerinde düşük akım yükü",
                "Solar koruyuculu lamine panoramik cam seçenekleri",
              ],
            },
            {
              icon: RefreshCw,
              title: "2. Etiket Renkleri ve Yasal Süreçler",
              subtitle: "Yeşil • Mavi • Sarı (120 Gün) • Kırmızı (60 Gün)",
              desc: "A-Tipi muayene kuruluşu incelemelerinde Kırmızı etiket alan asansörler mühürlenir ve 60 gün içinde EN 81-80 güvenlik standartlarına göre revize edilmek zorundadır.",
              bullets: [
                "Kabin iç kapısı + boydan ışık perdesi kırmızı etiket çözümünün temelidir",
                "Çift yönlü hız regülatörü ve UCM halat kilidi güvenliği tamamlar",
                "Revizyon sonrası takip kontrol refakati Stil Asansör tarafından sağlanır",
              ],
            },
            {
              icon: ShieldCheck,
              title: "3. Aylık TSE HYB Bakım Disiplini",
              subtitle: "Yılda 12 Zorunlu Koruyucu Kontrol",
              desc: "Arıza çıkmadan önce aşınmaları tespit etmek hem can güvenliği sağlar hem de ani motor/kart maliyetlerini önler. Her bakımda 28 teknik nokta kontrol edilip raporlanır.",
              bullets: [
                "Fren balatası, halat çapı ve kasnak yiv kontrolleri",
                "Kabin alarmı, akülü kurtarma ve acil telefon testleri",
                "Adana genelinde hızlı kurtarma ve acil arıza müdahalesi",
              ],
            },
            {
              icon: Volume2,
              title: "4. Sessiz Seyir & Kabin İç Mimarisi",
              subtitle: "<48 dB Gürültü + AISI 304 İnox / PVD",
              desc: "Makaralı patenler, lazer şakül ayarlı raylar ve VVVF hız eğrisi sayesinde daire içlerine çalışma sesi taşınmaz; paslanmaz ve PVD kabinler değer katar.",
              bullets: [
                "12 farklı paslanmaz, PVD, ahşap ve cam kabin seçeneği",
                "Dokunmatik COP ekranlar ve Braille engelli butonları",
                "Bekleme modunda kapanan tasarruflu LED tavan aydınlatması",
              ],
            },
          ].map((card, i) => {
            const Icon = card.icon;
            return (
              <div key={i} className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200 shadow-md flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3.5 mb-5">
                    <div className="h-12 w-12 rounded-2xl bg-sky-50 border border-sky-200 grid place-items-center text-sky-600 shrink-0">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-serif text-xl font-bold text-slate-900">{card.title}</h3>
                      <span className="text-xs font-mono text-sky-700 font-semibold">{card.subtitle}</span>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5">{card.desc}</p>
                </div>

                <ul className="space-y-2 pt-4 border-t border-slate-100">
                  {card.bullets.map((b) => (
                    <li key={b} className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <section className="py-16 max-w-5xl mx-auto px-6">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-sky-700 font-bold">
            <HelpCircle className="h-4 w-4 text-sky-600" />
            Sıkça Sorulan Mevzuat Soruları
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 mt-2">
            Asansör Kuyu, Etiket &amp; Bakım Hakkında Merak Edilenler
          </h2>
        </div>

        <div className="space-y-4">
          {guideFaqs.map((faq, idx) => (
            <div key={idx} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h3 className="font-serif text-lg font-bold text-slate-900 mb-2 flex items-start gap-2.5">
                <span className="text-sky-600 font-mono text-sm mt-0.5">Q{idx + 1}.</span>
                <span>{faq.question}</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-7">{faq.answer}</p>
            </div>
          ))}
        </div>

        <div className="mt-12">
          <GeoQuestionHub />
        </div>

        <div className="mt-12 bg-gradient-to-r from-sky-600 to-sky-700 rounded-3xl p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div>
            <h3 className="font-serif text-2xl font-bold">Proje veya Bakım İhtiyacınızı Belirlediniz mi?</h3>
            <p className="text-xs sm:text-sm text-sky-100 mt-1">
              Keşif &amp; Bakım Robotu üzerinden durak sayısı ve kapasitenizi seçip anında mühendislik teklifi alın.
            </p>
          </div>
          <Link to="/hesaplama" className="shrink-0">
            <Button size="lg" className="rounded-full bg-white text-sky-900 hover:bg-sky-50 font-extrabold text-xs sm:text-sm px-7">
              <Calculator className="mr-2 h-4 w-4 text-sky-600" />
              Keşif Robotuna Git
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
