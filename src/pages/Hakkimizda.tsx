import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SEO } from "@/components/SEO";
import { ShieldCheck, Award, CheckCircle2, Users, Target, MapPin, Phone, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import corporateImg from "@/assets/elev-passenger-luxury.webp";
import serviceImg from "@/assets/elev-maintenance-tech.webp";

export default function Hakkimizda() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pt-28 lg:pt-32">
      <SEO
        title="Hakkımızda & Kurumsal | STİLL ASANSÖRLERİ® (1972'den Günümüze)"
        description="Kökleri 1972 yılına ve İstanbul Silivri'ye uzanan STİLL Asansörleri®, Adana merkezli olarak montaj, imalat, periyodik bakım, arıza ve modernizasyon hizmeti sunar."
        canonicalPath="/hakkimizda"
        schemaType="AboutPage"
        breadcrumbs={[{ name: "Hakkımızda / Kurumsal", path: "/hakkimizda" }]}
      />
      <Navbar />

      {/* Header */}
      <section className="py-14 border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <span className="text-xs uppercase tracking-wider text-amber-700 font-bold">
            STİLL ASANSÖRLERİ® • Kuruluş: 1972
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 max-w-4xl leading-tight mt-2">
            Geçmişten Gelen Tecrübe,{" "}
            <span className="text-sky-700">Geleceğe Yükselen Teknoloji.</span>
          </h1>
          <p className="geo-summary mt-4 text-slate-600 max-w-3xl text-base sm:text-lg leading-relaxed">
            Kökleri <strong>1972 yılına</strong> ve <strong>İstanbul Silivri’ye</strong> uzanan{" "}
            <strong className="text-slate-900">STİLL Asansörleri</strong>, bugün{" "}
            <strong>Adana merkezli</strong> olarak asansör sektöründe kalite, güvenlik ve mühendislik anlayışıyla hizmet vermektedir.
          </p>
        </div>
      </section>

      {/* Main Brand Story */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm mb-14">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-slate-200 relative bg-slate-100 aspect-[4/3]">
                <img
                  src={corporateImg}
                  alt="STİLL Asansörleri Kurumsal Proje ve Montaj Merkezi — Adana"
                  width={1280}
                  height={720}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <div className="text-xs uppercase tracking-wider text-amber-300 font-bold">
                    1972 Silivri → Adana Merkez
                  </div>
                  <div className="font-serif text-lg font-bold">
                    STİLL ASANSÖRLERİ® — Kaliteyi Zirveye Taşıyoruz
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-amber-700 font-bold">
                <Award className="h-4 w-4 text-amber-600" />
                Yarım Asrı Aşan Marka Geçmişi
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
                Yarım Asrı Aşan Tecrübe, Uzman Kadro ve Uzun Ömürlü Sistemler
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Yarım asrı aşan marka geçmişimiz, deneyimli mühendislerimiz ve uzman teknik kadromuzla asansör montajı, imalatı, periyodik bakım, arıza, onarım, revizyon ve modernizasyon alanlarında profesyonel çözümler sunuyoruz.
              </p>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Apartmanlar, siteler, oteller, hastaneler, alışveriş merkezleri, fabrikalar ve endüstriyel tesisler için ihtiyaca uygun, güvenli, konforlu ve uzun ömürlü asansör sistemleri geliştiriyoruz.
              </p>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Adana başta olmak üzere <strong>Çukurova, Seyhan, Sarıçam, Yüreğir, Ceyhan ve Adana Organize Sanayi Bölgesi’nde</strong> teknik servis hizmetleri sunarken, Türkiye genelinde ve uluslararası projelerde mühendislik çözümleri üretiyoruz.
              </p>

              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-sm font-serif font-semibold text-slate-900">
                &ldquo;Tecrübemiz geçmişten, gücümüz teknolojiden, önceliğimiz güvenliğinizden gelir.&rdquo;
              </div>

              <div className="grid sm:grid-cols-2 gap-3 pt-2">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-sky-600 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-slate-900">Adana Merkez Ofis</div>
                    <div className="text-[11px] text-slate-600 font-medium">
                      Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex items-center gap-3">
                  <Phone className="h-5 w-5 text-emerald-600 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-slate-900">+90 (322) 224 16 16</div>
                    <div className="text-[11px] text-slate-600 font-medium">
                      WhatsApp &amp; Cep: 0544 675 16 51
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Technical & Engineering Values */}
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
              Güvene Dayalı Uzun Yıllar Sürecek İş Birlikleri
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              Gelişen asansör teknolojilerini yakından takip ederek mevcut sistemlerin modernizasyonunu, işletme maliyetlerinin azaltılmasını ve kullanıcı güvenliğinin artırılmasını hedefliyoruz.
            </p>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              <strong>STİLL Asansörleri</strong> olarak yalnızca asansör sistemleri kurmuyor, güvene dayalı ve uzun yıllar sürecek iş birlikleri inşa ediyoruz.
            </p>

            <div className="grid sm:grid-cols-2 gap-3.5 pt-2">
              {[
                "TSE HYB Yetkili Aylık Koruyucu Bakım",
                "TS EN 81-20 & CE Belgeli Kurulum & İmalat",
                "TS EN 81-80 Yeşil Etiket Revizyonu",
                "Adana OSB Fabrika & Endüstriyel Yük Sistemleri",
                "Türkiye Geneli ve Uluslararası Mühendislik",
                "Çukurova, Seyhan, Sarıçam, Yüreğir, Ceyhan Servisi",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5 bg-white p-3.5 rounded-xl border border-slate-200">
                  <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0" />
                  <span className="text-xs sm:text-sm font-semibold text-slate-800">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm aspect-[16/10]">
              <img src={serviceImg} alt="STİLL Asansörleri Teknik Bakım ve Montaj Ekibi" width={1280} height={720} loading="lazy" decoding="async" className="w-full h-full object-cover" />
            </div>
            {[
              {
                icon: Target,
                title: "Misyonumuz",
                desc: "Apartmanlar, siteler, oteller, hastaneler, alışveriş merkezleri ve sanayi tesisleri için ihtiyaca uygun, güvenli, konforlu ve uzun ömürlü asansör sistemleri geliştirmek.",
              },
              {
                icon: ShieldCheck,
                title: "Önceliğimiz Güvenliğiniz",
                desc: "Montajdan bakıma her aşamada güncel standartlara uyarak işletme maliyetlerini düşürmek ve kullanıcı güvenliğini en üst düzeyde tutmak.",
              },
              {
                icon: Users,
                title: "Kaliteyi Zirveye Taşıyoruz",
                desc: "1972'den bugüne uzanan köklü geçmişimiz ve mühendislik gücümüzle uzun vadeli, şeffaf çözüm ortaklığı sunmak.",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.title} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-sky-50 border border-sky-200 grid place-items-center text-sky-700 shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="font-serif text-lg font-bold text-slate-900">{card.title}</h3>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-14 bg-slate-900 rounded-3xl p-8 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="text-xs uppercase tracking-wider text-amber-400 font-bold mb-1">
              STİLL ASANSÖRLERİ®
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold">
              Kaliteyi Zirveye Taşıyoruz
            </h3>
            <p className="text-slate-300 text-sm mt-1">
              Ücretsiz kuyu keşfi, bakım sözleşmesi veya modernizasyon analizi için Adana merkezimizle iletişime geçin.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button
              asChild
              size="lg"
              className="rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm"
            >
              <Link to="/hesaplama">Teklif Hesapla</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full border-white/45 bg-transparent hover:bg-white/15 text-white hover:text-white font-bold text-xs sm:text-sm"
            >
              <a
                href="https://wa.me/905446751651?text=Merhaba%20ST%C4%B0LL%20Asans%C3%B6rleri%2C%20kurumsal%20teklif%20almak%20istiyorum."
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="mr-1.5 h-4 w-4" />
                WhatsApp: 0544 675 16 51
              </a>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
