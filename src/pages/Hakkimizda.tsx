import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SEO } from "@/components/SEO";
import { ShieldCheck, Award, Building2, CheckCircle2, Users, Target, Sparkles, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import corporateImg from "@/assets/elev-passenger-luxury.jpg";
import serviceImg from "@/assets/elev-maintenance-tech.jpg";

export default function Hakkimizda() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pt-28 lg:pt-32">
      <SEO
        title="Hakkımızda & Kurumsal | Stil Asansör — Stil Asansör"
        description="Adana Çukurova (Mahfesığmaz Mah. 79006. Sk. No:1) merkezli Stil Asansör; 20+ yıllık tecrübe, 300+ müşteri, 100+ sıfır kurulum ve 4500+ bakım ile hizmet vermektedir."
        canonicalPath="/hakkimizda"
        schemaType="AboutPage"
        breadcrumbs={[{ name: "Hakkımızda / Kurumsal", path: "/hakkimizda" }]}
      />
      <Navbar />

      {/* Hero Section */}
      <section className="py-16 border-b border-slate-200 relative overflow-hidden bg-gradient-to-b from-sky-50 via-white to-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <span className="inline-block font-display text-xs uppercase tracking-[0.14em] text-sky-700 font-bold bg-sky-100/80 px-3.5 py-1.5 rounded-full border border-sky-200 mb-3">
            Kurumsal Profil &amp; Mühendislik Disiplinimiz
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.025em] text-slate-900 max-w-4xl leading-tight">
            20+ Yıllık Tecrübe, Güçlü Referanslar ve <span className="text-gradient">Önce Can Güvenliği.</span>
          </h1>
          <p className="mt-4 text-slate-600 max-w-3xl text-base sm:text-lg leading-relaxed font-normal">
            <strong className="text-slate-900 font-bold">Stil Asansör (Stil Asansör)</strong> olarak; Adana Çukurova Mahfesığmaz Mahallesi&apos;ndeki merkezimizden Türkiye geneline TS EN 81-20 ve EN 81-80 standartlarında asansör projelendirme, montaj, modernizasyon ve Hızlı periyodik bakım çözümleri sunuyoruz.
          </p>
        </div>
      </section>

      {/* Corporate Overview Section */}
      <section className="py-16 max-w-7xl mx-auto px-6">
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-lg relative overflow-hidden mb-16">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center relative z-10">
            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-md relative group bg-slate-100">
                <img
                  src={corporateImg}
                  alt="Stil Asansör Kurumsal Proje ve Montaj Merkezi Çukurova Adana"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold px-3 py-1.5 rounded-full bg-white/95 text-sky-800 border border-slate-200 shadow-sm">
                    <Sparkles className="h-3.5 w-3.5 text-sky-600" />
                    Stil Asansör
                  </span>
                  <span className="text-xs font-mono text-white bg-slate-900/80 px-2.5 py-1 rounded-md border border-white/20 font-semibold">
                    Çukurova / ADANA
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-sky-700 font-bold">
                <Award className="h-4 w-4 text-sky-600" />
                20+ Yıl Tecrübe • 300+ Müşteri • 4500+ Bakım &amp; Servis
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
                Konutlardan Hastanelere, Otellerden Fabrikalara Kesintisiz Güven
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-normal">
                Adana ve Çukurova bölgesinde 15.000 saati aşan saha çalışmamızla 100&apos;ün üzerinde sıfır asansör kurulumu gerçekleştirdik. Özel Adana Sağlık Hastanesi, Özel Metro Hastanesi, Adana Bilim ve Teknoloji Üniversitesi, Royalton Hotel, Aytinpark Sitesi ve As Güven İnşaat gibi öncü kurumların çözüm ortağı olmaktan gurur duyuyoruz.
              </p>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-normal">
                Sertifikalı malzeme tedariğimiz, eğitimli mühendis/teknisyen kadromuz ve Hızlı kesintisiz arıza müdahale disiplinimizle asansörlerin sadece montajını değil, ömür boyu güvenli işletilmesini üstleniyoruz.
              </p>

              <div className="grid sm:grid-cols-2 gap-3 pt-2">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-sky-600 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-slate-900">Mahfesığmaz / Çukurova</div>
                    <div className="text-[11px] text-slate-600 font-medium">79006. Sk. No:1, Çukurova / Adana</div>
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex items-center gap-3">
                  <Phone className="h-5 w-5 text-emerald-600 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-slate-900">+90 (322) 503 88 88</div>
                    <div className="text-[11px] text-slate-600 font-medium">WhatsApp 7/24: 0544 675 16 51</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Technical & Operational Strengths */}
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-serif text-3xl font-bold text-slate-900">
              Stil Asansör Mühendislik &amp; Servis İlkelerimiz
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base font-normal">
              Asansör sistemlerinde güvenlik şansa bırakılamaz. Kurduğumuz tüm MRL dişlisiz ve hidrolik sistemlerde Avrupa Birliği EN 81-20 &amp; EN 81-50 normlarına tam uyumlu komponentler, çift frenli tahrik üniteleri ve UPS kurtarma tertibatı kullanıyoruz.
            </p>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base font-normal">
              Mevcut binalardaki bakım ve revizyon sözleşmelerimizde ise 4500&apos;ü aşkın periyodik kontrol birikimimizle kırmızı/sarı etiket kusurlarını kalıcı olarak çözüyor, apartman yönetimlerine sürprizsiz şeffaf maliyet sunuyoruz.
            </p>

            <div className="grid sm:grid-cols-2 gap-4 pt-4">
              {[
                "TSE HYB Yetkili Aylık Koruyucu Bakım Hizmeti",
                "TS EN 81-20 & CE Belgeli Sıfır Asansör Montajı",
                "Kırmızı & Sarıdan Yeşil Etikete Hızlı Revizyon",
                "AISI 304 İnox, PVD & Lamine Cam Kabin Tasarımı",
                "15.000+ Saat Saha Tecrübesi & 300+ Referans Kurum",
                "Planlı & Hızlı Servis Mobil Acil Kurtarma & Yedek Parça",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5 bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
                  <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0" />
                  <span className="text-xs sm:text-sm font-semibold text-slate-800">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 gap-5">
            <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-md aspect-[16/10]">
              <img src={serviceImg} alt="Stil Asansör Uzman Saha Bakım Teknisyenleri" className="w-full h-full object-cover" />
            </div>
            {[
              {
                icon: Target,
                title: "Misyonumuz",
                desc: "Adana ve çevre illerdeki konut, hastane, otel ve fabrikalara uluslararası güvenlik standartlarında konforlu, enerji tasarruflu ve kesintisiz dikey ulaşım sağlamak.",
              },
              {
                icon: ShieldCheck,
                title: "Kalite & Can Güvenliği Politikamız",
                desc: "Montajdan bakıma her aşamada yalnızca sertifikalı emniyet ekipmanları kullanarak yeşil etiket uyumluluğunu ve sıfır kaza hedefini korumak.",
              },
              {
                icon: Users,
                title: "Hızlı Ulaşılabilir Çözüm Ortaklığı",
                desc: "Projede müteahhitlere zamanında tescil, işletmede apartman ve tesis yöneticilerine ise gece gündüz ulaşılabilen teknik güvence sunmak.",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.title} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-2.5">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-sky-50 border border-sky-200 grid place-items-center text-sky-600">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-serif text-xl font-bold text-slate-900">{card.title}</h3>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 bg-sky-600 rounded-3xl p-8 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold">
              Mahfesığmaz / Çukurova Merkezimize Bekleriz
            </h3>
            <p className="text-sky-100 text-sm mt-1">
              Ücretsiz kuyu keşfi, bakım sözleşmesi veya kırmızı etiket analizi için hemen bizimle iletişime geçin.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/hesaplama">
              <Button size="lg" className="rounded-full bg-white text-sky-900 hover:bg-sky-50 font-bold text-xs sm:text-sm">
                Keşif &amp; Bakım Robotu
              </Button>
            </Link>
            <a
              href="https://wa.me/905446751651?text=Merhaba%20Still%20Asans%C3%B6r%2C%20kurumsal%20teklif%20almak%20istiyorum."
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button size="lg" variant="outline" className="rounded-full border-white text-white hover:bg-white/10 font-bold text-xs sm:text-sm">
                WhatsApp: 0544 675 16 51
              </Button>
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
