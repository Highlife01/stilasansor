import { MapPin, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import projectResidential from "@/assets/elev-passenger-luxury.jpg";
import projectHospital from "@/assets/elev-hospital-stretcher.jpg";
import projectHotel from "@/assets/elev-panoramic-glass.jpg";
import projectSchool from "@/assets/elev-modernization-cabin.jpg";
import projectConstruction from "@/assets/elev-freight-industrial.jpg";

export const projectsData = [
  {
    slug: "site-apartman-asansor-projeleri",
    image: projectResidential,
    title: "Site & Apartman Asansör Projeleri — Aytinpark, Filiz Plaza, Grand Altunbaş",
    location: "Çukurova & Seyhan, Adana",
    category: "Site & Apartman",
    area: "300+ Bina & Blok",
    year: "2024–2026",
    spec: "MRL Dişlisiz Yolcu Asansörü + Aylık TSE Bakım",
    summary:
      "Aytinpark Sitesi (A-B-C-D Blok), Filiz Plaza (A-B-C Blok), Grand Altunbaş (B-C Blok), Adil Batmanoğlu Sitesi, Abul Apartmanı, Altunbaş Plaza, Baskın Moderna 1 Sitesi, Demircan Sitesi ve Alpşar Sitesi dahil yüzlerce konut bloğunda montaj, revizyon ve Hızlı periyodik bakım.",
    challenge:
      "Çok bloklu sitelerde sabah-akşam yoğun yolcu trafiğini kesintisiz yönetmek, kabin içi konforu korumak ve tüm blokların yıllık periyodik muayenelerinden yeşil etiket almasını sağlamak.",
    solution:
      "VVVF grup kumandalı dişlisiz motor sistemleri, UPS katta bırakma üniteleri ve her ay aksatılmadan yürütülen koruyucu bakım planıyla %100 yeşil etiket başarısı sağlandı.",
    metrics: [
      { label: "Öne Çıkan Siteler", val: "Aytinpark • Filiz Plaza • Grand Altunbaş" },
      { label: "Diğer Referanslar", val: "Baskın Moderna 1 • Demircan • Alpşar" },
      { label: "Tahrik & Konfor", val: "MRL Dişlisiz • 1.0–1.6 m/sn VVVF" },
      { label: "Muayene Durumu", val: "Yeşil Etiket & Teknik Servis" },
    ],
  },
  {
    slug: "hastane-saglik-projeleri",
    image: projectHospital,
    title: "Hastane & Sağlık Kuruluşları — Özel Sağlık, Metro & Güney Adana Hastaneleri",
    location: "Adana Merkez",
    category: "Hastane & Sağlık",
    area: "7 Sağlık Kurumu",
    year: "2024–2026",
    spec: "2000 kg Antibakteriyel AISI 304 Sedye Asansörü",
    summary:
      "Özel Adana Sağlık Hastanesi, Özel Güney Adana Hastanesi, Özel Metro Hastanesi, Batıkent Cerrahi Tıp Merkezi, Adana Cerrahi Tıp Merkezi, Özel Özülkü Tıp Merkezi ve Adil Cennet Engelli Bakım Yurdu tesislerinde hijyenik sedye asansörü ve kesintisiz bakım hizmetleri.",
    challenge:
      "Ameliyathane ve acil servis katlarında titreşimsiz duruş, tekerlekli sedye geçişinde milimetrik seviye hassasiyeti ve elektrik kesintisinde anlık jeneratör/UPS koordinasyonu.",
    solution:
      "AISI 304 antibakteriyel satine paslanmaz kabinler, çift sıra paslanmaz çarpma bariyerleri, öncelikli hastane çağırma anahtarı ve Hızlı öncelikli nöbetçi teknisyen desteği uygulandı.",
    metrics: [
      { label: "Referans Hastaneler", val: "Adana Sağlık • Metro • Güney Adana" },
      { label: "Tıp Merkezleri", val: "Batıkent • Adana Cerrahi • Özel Özülkü" },
      { label: "Kapasite & Kabin", val: "1600–2000 kg • Antibakteriyel İnox" },
      { label: "Güvenlik", val: "EN 81-20 + UPS Öncelikli Kat Tahliyesi" },
    ],
  },
  {
    slug: "otel-turizm-projeleri",
    image: projectHotel,
    title: "Otel & Turizm Tesisleri — Royalton Hotel, Sürmeli, Taşköprü & Airport Otel",
    location: "Seyhan & Çukurova, Adana",
    category: "Otel & Turizm",
    area: "4 Seçkin Otel",
    year: "2024–2026",
    spec: "Panoramik Lamine Cam & Altın PVD Sessiz Kabin",
    summary:
      "Royalton Hotel, Taşköprü Otel, Sürmeli Otel ve Airport Otel bünyesindeki misafir yolcu asansörleri, panoramik cam asansörler ve mutfak/servis monşarj sistemlerinin modernizasyon ve periyodik bakım operasyonları.",
    challenge:
      "Yüksek misafir sirkülasyonu sırasında sıfır ses/titreşim ile lüks otel mimarisine yakışan görsel bütünlüğü korumak.",
    solution:
      "Altın PVD ve Füme temperli cam kaplamalı kabin tasarımları, gizli LED tavan aydınlatmaları ve gece gürültüsüz çalışan dişlisiz MRL üniteler devreye alındı.",
    metrics: [
      { label: "Referans Oteller", val: "Royalton • Sürmeli • Taşköprü • Airport" },
      { label: "Kabin Tasarımı", val: "Altın PVD İnox & Panoramik Lamine Cam" },
      { label: "Ses Seviyesi", val: "< 48 dB Sessiz Gece Sürüşü" },
      { label: "Servis SLA", val: "Hızlı Öncelikli Misafir Kurtarma" },
    ],
  },
  {
    slug: "okul-universite-projeleri",
    image: projectSchool,
    title: "Okul & Eğitim Kampüsleri — Adana Bilim ve Teknoloji Ünv. & Eğitim Kurumları",
    location: "Yeşiloba & Kurttepe, Adana",
    category: "Okul & Eğitim",
    area: "5 Eğitim Kurumu",
    year: "2024–2026",
    spec: "EN 81-70 Engelli Erişimi & Ağır Hizmet Kapı",
    summary:
      "Adana Bilim ve Teknoloji Üniversitesi (Yeşiloba ve Kurttepe Yerleşkeleri), İsmail Hazar İlkokulu, YDV Yediveren Eğitim Kurumları, Yüreğir Özel Eğitim Uygulama Okulu ve Doruk Dershanesi yapılarında güvenli dikey ulaşım çözümleri.",
    challenge:
      "Teneffüs saatlerindeki ani ve yoğun öğrenci kullanımı, vandalizm dayanımı ve engelli öğrencilerin bağımsız kat erişimi.",
    solution:
      "TS EN 81-70 engelli erişimine uygun kabartmalı/sesli anonslu butonlar, çizilmez lazer desenli paslanmaz çelik paneller ve darbeye dayanıklı kat kapıları uygulandı.",
    metrics: [
      { label: "Üniversite", val: "Adana Bilim ve Teknoloji Ünv. (Yeşiloba & Kurttepe)" },
      { label: "Okullar", val: "İsmail Hazar • YDV Yediveren • Yüreğir Özel Eğitim" },
      { label: "Erişilebilirlik", val: "TS EN 81-70 Kabartmalı & Sesli Anons" },
      { label: "Dayanım", val: "Vandalizm Dirençli Çelik Buton & Panel" },
    ],
  },
  {
    slug: "insaat-mutahhit-projeleri",
    image: projectConstruction,
    title: "İnşaat & Müteahhit Projeleri — As Güven, Zirve, FSM & Dallaroğlu İnşaat",
    location: "Adana & Çukurova",
    category: "İnşaat & Şantiye",
    area: "B2B Müteahhit",
    year: "2024–2026",
    spec: "Anahtar Teslim Avan Proje, Montaj & CE Tescil",
    summary:
      "As Güven İnşaat, Zirve İnşaat, FSM İnşaat ve Dallaroğlu İnşaat gibi bölgenin öncü müteahhit firmalarının konut ve ticari şantiyeleri için anahtar teslim yeni asansör projelendirme, montaj ve iskan tescil çözümleri.",
    challenge:
      "Şantiye kaba inşaat takvimiyle birebir eşzamanlı malzeme sevkiyatı, hızlı ray/kapı kurulumu ve iskan ruhsatı öncesi eksiksiz yeşil etiket tescili.",
    solution:
      "Ruhsat aşamasından itibaren mühendislik avan projeleri hazırlanarak şantiye planına özel kademeli montaj ekipleri sahaya yönlendirildi.",
    metrics: [
      { label: "Müteahhit Partnerler", val: "As Güven • Zirve • FSM • Dallaroğlu İnşaat" },
      { label: "Sistem Kapsamı", val: "630–1000 kg MRL Konut & Araç Platformları" },
      { label: "Belgeler", val: "Avan Proje + CE Uygunluk + İskan Dosyası" },
      { label: "Teslim Garantisi", val: "İlk Muayenede Yeşil Etiket" },
    ],
  },
];

export const Projects = () => {
  const featured = projectsData.slice(0, 3);

  return (
    <section id="projeler" className="relative py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div className="space-y-4 max-w-2xl">
            <span className="inline-block font-display text-xs uppercase tracking-[0.14em] text-sky-700 font-bold bg-sky-100/80 px-3.5 py-1.5 rounded-full border border-sky-200">
              Adana &amp; Bölge Referans Portföyü
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.025em] text-slate-900 break-words">
              Güvenle Çalıştığımız{" "}
              <span className="text-gradient">Seçkin Referanslar</span>
            </h2>
          </div>
          <div className="space-y-3 max-w-md">
            <p className="text-slate-600 text-sm sm:text-base font-normal">
              Adana&apos;nın önde gelen siteleri, hastaneleri, üniversiteleri, otelleri ve müteahhit firmalarında Stil Asansör imzalı kurulum ve bakım projeleri.
            </p>
            <Link
              to="/projeler"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 hover:text-sky-700"
            >
              Tüm Referans Kategorilerini İncele (5 Sektör) <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-7">
          {featured.map((p) => (
            <Link
              to={`/projeler/${p.slug}`}
              key={p.slug}
              className="group relative rounded-3xl overflow-hidden border border-slate-200 hover:border-sky-400 bg-white flex flex-col justify-between transition-all duration-500 hover:-translate-y-1.5 shadow-md hover:shadow-xl"
            >
              <div>
                <div className="aspect-[4/3] overflow-hidden relative bg-slate-100">
                  <img
                    src={p.image}
                    alt={p.title}
                    width={1280}
                    height={720}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/20 to-transparent" />
                  <span className="absolute top-4 left-4 font-display text-xs uppercase tracking-[0.1em] px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-sky-700 border border-slate-200 font-bold shadow-sm">
                    {p.category}
                  </span>
                  <span className="absolute top-4 right-4 text-xs font-mono px-2.5 py-1 rounded-full bg-slate-900/85 text-white border border-white/20 font-semibold">
                    {p.area}
                  </span>
                </div>

                <div className="p-6 sm:p-7">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-2 font-medium">
                    <MapPin className="h-3.5 w-3.5 text-sky-600" />
                    <span>{p.location}</span>
                    <span className="mx-1">•</span>
                    <span>{p.year}</span>
                  </div>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 mb-2.5 group-hover:text-sky-600 transition-colors">
                    {p.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4 line-clamp-3 font-normal">
                    {p.summary}
                  </p>
                </div>
              </div>

              <div className="px-6 sm:px-7 pb-6 pt-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/70">
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-700 font-bold">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate max-w-[210px]">{p.spec}</span>
                </div>
                <div className="h-9 w-9 rounded-full bg-sky-50 border border-sky-200 grid place-items-center text-sky-600 group-hover:bg-sky-600 group-hover:text-white transition-all shrink-0">
                  <ArrowUpRight className="h-4 w-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link to="/projeler">
            <Button
              variant="outline"
              className="rounded-full border-sky-300 bg-sky-50 text-sky-700 hover:bg-sky-100 px-7 font-bold"
            >
              Okul, Hastane, Site, Otel &amp; İnşaat Referanslarının Tümünü Gör
              <ArrowUpRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};
