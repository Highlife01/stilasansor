import { FAQItem } from "@/components/SEO";

export interface RegionCityData {
  slug: string;
  shortSlug: string;
  city: string;
  plateCode: string;
  seoWeightPct?: number;
  geoRegion: string;
  geoPosition: string;
  distanceKm: string;
  deliverySchedule: string;
  heroBadge: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  summary: string;
  climateProfile: string;
  recommendedSystem: string;
  recommendedStandard: string;
  recommendedEnergyFeature: string;
  districts: string[];
  industrialZones: string[];
  highlights: string[];
  keywords: string[];
  productSpecs: {
    product: string;
    combination: string;
    benefit: string;
  }[];
  faqs: FAQItem[];
}

export const REGIONS_DATA: RegionCityData[] = [
  {
    slug: "adana-asansor-firmasi",
    shortSlug: "/adana-asansor",
    city: "Adana",
    plateCode: "01",
    seoWeightPct: 35,
    geoRegion: "TR-01",
    geoPosition: "37.0422;35.2890",
    distanceKm: "Merkez Mühendislik Ofisi (Yurt Mahallesi / Çukurova)",
    deliverySchedule: "Aynı Gün Kuyu Keşfi & Hızlı Teknik Servis",
    heroBadge: "1. Öncelikli Bölge (%35) • Merkez Ofis",
    title: "Adana Asansör Firması: Montaj, Bakım, Tamir ve Modernizasyon",
    metaTitle: "Adana Asansör Firması – Montaj, Bakım ve Servis | Stil",
    metaDescription:
      "Çukurova Yurt Mahallesi merkezli Stil Asansör ile Seyhan, Çukurova, Yüreğir, Sarıçam ve tüm Adana ilçelerinde asansör montajı, bakım, tamir ve yeşil etiket revizyonu.",
    summary:
      "Adana Çukurova (Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana) merkezimizden Seyhan, Çukurova, Yüreğir, Sarıçam, Ceyhan, Kozan ve tüm Adana ilçelerine TS EN 81-20 MRL yolcu asansörü kurulumu, hastane/otel/okul periyodik bakımları, arıza onarımı ve kırmızı etiket revizyonu sağlıyoruz.",
    climateProfile: "Yüksek Yaz Sıcaklığı (+42°C) — Pano Termal Koruma Gereksinimi",
    recommendedSystem: "MRL Dişlisiz Senkron Motor + Termal Korumalı VVVF Pano",
    recommendedStandard: "TS EN 81-20 / CE",
    recommendedEnergyFeature: "%40 VVVF Enerji Tasarrufu & UPS Kurtarma",
    districts: [
      "Seyhan",
      "Çukurova",
      "Yüreğir",
      "Sarıçam",
      "Ceyhan",
      "Kozan",
      "Karataş",
      "İmamoğlu",
      "Pozantı",
      "Yumurtalık",
      "Karaisalı",
      "Aladağ",
      "Feke",
      "Saimbeyli",
      "Tufanbeyli",
    ],
    industrialZones: [
      "Adana Hacı Sabancı OSB (AOSB)",
      "Adana Metal Sanayi & Oto Tamirciler Sitesi",
      "Ceyhan Enerji İhtisas Endüstri Bölgesi",
    ],
    highlights: [
      "Seyhan, Çukurova, Yüreğir ve Sarıçam'da aynı gün ücretsiz kuyu keşfi ve etiket ön incelemesi",
      "4500+ aylık periyodik bakım tecrübesi ve hızlı arıza müdahale organizasyonu",
      "Aytinpark, Filiz Plaza, Özel Adana Sağlık Hastanesi ve Adana BTÜ dahil 300+ aktif iş ortaklığı",
      "Adana yaz sıcaklarına dayanıklı fanlı/soğutmalı VVVF kontrol panoları ve UPS katta kalmama sistemi",
    ],
    keywords: [
      "adana asansör firmaları",
      "adana asansör bakım",
      "adana asansör servisi",
      "adana asansör montajı",
      "adana asansör tamiri",
      "adana asansör fiyatları",
    ],
    productSpecs: [
      {
        product: "Konut & Rezidans MRL Yolcu Asansörü",
        combination: "630–1000 kg Dişlisiz Motor + AISI 304 Kabin + EN 81-20",
        benefit: "Makine dairesiz çatı uyumu, sessiz seyir ve düşük ortak alan enerji tüketimi",
      },
      {
        product: "Yeşil Etiket Revizyon Paketi",
        combination: "TS EN 81-80 Uyumlu Otomatik Kabin Kapısı + VVVF + Işık Perdesi",
        benefit: "Kırmızı ve sarı belediye muayene eksikliklerini tek pakette çözer",
      },
      {
        product: "Yıllık Bakım Sözleşmesi (TSE HYB)",
        combination: "Aylık 28 Nokta Kontrol + Yağlama + Arıza Onarım",
        benefit: "Arızaları önceden tespit eder, kesintisiz ve güvenli çalışmayı güvence altına alır",
      },
    ],
    faqs: [
      {
        question: "Stil Asansör Adana'da nerededir ve hangi ilçelere hizmet verir?",
        answer:
          "Merkezimiz Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana adresindedir. Seyhan, Çukurova, Yüreğir, Sarıçam, Ceyhan ve Kozan başta olmak üzere Adana'nın 15 ilçesinin tamamına montaj, bakım, tamir ve revizyon hizmeti veriyoruz.",
      },
      {
        question: "Adana yaz sıcağında asansör arızalarını önlemek için ne yapılmalıdır?",
        answer:
          "40°C üzeri yaz günlerinde makine dairesi havalandırması, pano termal fan bakımı ve kaliteli VVVF inverter kalibrasyonu kritik önem taşır; aylık bakımlarımızda termal ölçümleri standart olarak yapıyoruz.",
      },
    ],
  },
  {
    slug: "mersin-asansor-bakim",
    shortSlug: "/mersin-asansor",
    city: "Mersin",
    plateCode: "33",
    seoWeightPct: 25,
    geoRegion: "TR-33",
    geoPosition: "36.8121;34.6415",
    distanceKm: "68 km (TEM Otoyolu ile 45 Dk)",
    deliverySchedule: "Haftalık Düzenli Proje, Kurulum & Bakım Rotası",
    heroBadge: "2. Öncelikli Bölge (%25) • Mersin & Tarsus",
    title: "Mersin Asansör Montajı, Paslanmaz Bakım ve Servis Çözümleri",
    metaTitle: "Mersin Asansör Montajı, Bakım ve Servis | Stil Asansör",
    metaDescription:
      "Mersin Yenişehir, Mezitli, Akdeniz, Toroslar, Tarsus, Erdemli ve Silifke'de deniz nemine dayanıklı AISI 304 paslanmaz asansör montajı, bakım servisi ve revizyon.",
    summary:
      "Adana merkezimizden 45 dakikalık mesafedeki Mersin Yenişehir, Mezitli, Akdeniz, Toroslar, Tarsus, Erdemli ve Silifke'de yüksek katlı sahil rezidansları, lojistik depolar ve turizm tesisleri için korozyona tam dayanıklı AISI 304 paslanmaz kabinli asansörler kuruyoruz.",
    climateProfile: "Yüksek Deniz Nemi & Tuzlu Sahil Korozyon Etkisi",
    recommendedSystem: "AISI 304/316 Paslanmaz Çelik Kabin + 1.6 m/sn VVVF MRL",
    recommendedStandard: "IP54 Nem Korumalı Pano",
    recommendedEnergyFeature: "Korozyon Önleyici Halat & Ray Kaplama",
    districts: [
      "Yenişehir",
      "Mezitli",
      "Akdeniz",
      "Toroslar",
      "Tarsus",
      "Erdemli",
      "Silifke",
      "Anamur",
      "Mut",
      "Gülnar",
      "Aydıncık",
      "Bozyazı",
      "Çamlıyayla",
    ],
    industrialZones: ["Mersin Tarsus OSB (MTOSB)", "Mersin Serbest Bölgesi", "Tarsus Gıda İhtisas OSB"],
    highlights: [
      "Yenişehir, Mezitli ve Tarsus sahil şeridine yüksek katlı (1.6 – 2.0 m/sn) grup kumandalı asansör montajı",
      "Deniz nemine ve tuzlu korozyona karşı IP54 korumalı kontaklar ve AISI 304 paslanmaz kat kapıları",
      "Mersin liman & lojistik bölgesi fabrikalarına 2000–5000 kg ağır hizmet yük asansörleri",
    ],
    keywords: [
      "mersin asansör firmaları",
      "mersin asansör bakım servisi",
      "tarsus asansör montajı",
      "mezitli asansör revizyon",
    ],
    productSpecs: [
      {
        product: "Sahil Şeridi Yüksek Hızlı Konut Asansörü",
        combination: "1.6 m/sn MRL + Grup Kumanda + AISI 304 İnox",
        benefit: "20+ katlı binalarda bekleme süresini azaltır, deniz neminde paslanmaz",
      },
      {
        product: "MTOSB Ağır Hizmet Yük Asansörü",
        combination: "2000–5000 kg Hidrolik Çift Pistonlu Platform",
        benefit: "Forklift ve transpalet yüklemelerine tam mukavemet sağlar",
      },
    ],
    faqs: [
      {
        question: "Mersin ve Tarsus projeleri için bakım servisi ve montaj yapıyor musunuz?",
        answer:
          "Evet, Adana Çukurova merkezimizden Yenişehir, Mezitli, Akdeniz, Toroslar, Tarsus ve Erdemli başta olmak üzere tüm Mersin ilçelerine montaj, bakım servisi ve yeşil etiket revizyonu hizmetleri sunuyoruz.",
      },
    ],
  },
  {
    slug: "osmaniye-asansor-montaj",
    shortSlug: "/osmaniye-asansor",
    city: "Osmaniye",
    plateCode: "80",
    seoWeightPct: 12,
    geoRegion: "TR-80",
    geoPosition: "37.0742;36.2478",
    distanceKm: "90 km (Adana–Gaziantep Otoyolu ile 55 Dk)",
    deliverySchedule: "Haftalık Düzenli Montaj & Bakım Sevkiyatı",
    heroBadge: "3. Öncelikli Bölge (%12) • Osmaniye & Kadirli",
    title: "Osmaniye Asansör Firması: Deprem Güvenlikli Montaj & Bakım Servisi",
    metaTitle: "Osmaniye Asansör Firması ve Bakım Servisi | Stil",
    metaDescription:
      "Osmaniye Merkez, Kadirli, Düziçi, Bahçe, Toprakkale, Hasanbeyli ve Sumbas'ta TS EN 81-77 sismik güvenlikli asansör montajı, bakım servisi ve revizyon.",
    summary:
      "Osmaniye Merkez, Kadirli, Düziçi ve Bahçe'deki yeni yapılaşma alanları ile Osmaniye OSB sanayi tesislerine EN 81-77 sismik güvenlik opsiyonlu yolcu, sedye ve yük asansörleri kuruyor, düzenli bakım ve revizyon hizmeti veriyoruz.",
    climateProfile: "Yüksek Sismik Güvenlik Gereksinimi & Sıcak Yazlar",
    recommendedSystem: "EN 81-77 Sismik Sensörlü MRL & Çelik Konsollu Ray",
    recommendedStandard: "EN 81-20 + Deprem Emniyeti",
    recommendedEnergyFeature: "UPS Acil Kat Tahliyesi",
    districts: ["Merkez", "Kadirli", "Düziçi", "Bahçe", "Toprakkale", "Hasanbeyli", "Sumbas"],
    industrialZones: ["Osmaniye Organize Sanayi Bölgesi (OOSB)", "Kadirli Karma OSB"],
    highlights: [
      "Deprem anında kabini güvenli katta durduran EN 81-77 sismik algılama opsiyonu",
      "Osmaniye ve Kadirli müteahhitlerine iskan ruhsatına hazır anahtar teslim kurulum",
      "Osmaniye OSB tesislerine 2000–5000 kg sanayi yük asansörleri",
    ],
    keywords: [
      "osmaniye asansör firmaları",
      "kadirli asansör bakımı",
      "osmaniye yük asansörü",
      "osmaniye asansör bakım servisi",
    ],
    productSpecs: [
      {
        product: "Sismik Güvenceli Konut Asansörü",
        combination: "Takviyeli Ray Konsolu + Deprem Sensörü + UPS",
        benefit: "Deprem sarsıntısında kabini otomatik en yakın kata indirir ve kapıları açar",
      },
    ],
    faqs: [
      {
        question: "Osmaniye ve Kadirli şantiyelerine anahtar teslim montaj ve bakım veriyor musunuz?",
        answer:
          "Evet, Adana–Osmaniye otoyol hattımız üzerinden tüm projelere avan proje, montaj, bakım sözleşmesi ve muayene tescil dahil anahtar teslim hizmet sunuyoruz.",
      },
    ],
  },
  {
    slug: "hatay-asansor-revizyon",
    shortSlug: "/hatay-asansor",
    city: "Hatay",
    plateCode: "31",
    seoWeightPct: 12,
    geoRegion: "TR-31",
    geoPosition: "36.2021;36.1606",
    distanceKm: "130 km (İskenderun – Antakya Hattı)",
    deliverySchedule: "Düzenli Proje & Şantiye Mühendislik Desteği",
    heroBadge: "4. Öncelikli Bölge (%12) • Antakya & İskenderun",
    title: "Hatay Asansör Montajı, Sismik Yenileme ve Modernizasyon",
    metaTitle: "Hatay Asansör Montajı ve Modernizasyon | Stil Asansör",
    metaDescription:
      "Hatay Antakya, İskenderun, Defne, Arsuz, Dörtyol, Payas ve Kırıkhan'daki yeni konutlar ve tesisler için sismik korumalı MRL asansör montaj ve modernizasyon.",
    summary:
      "Antakya, İskenderun, Defne, Arsuz, Dörtyol, Payas ve tüm Hatay ilçelerinde yükselen yeni konut projeleri, sağlık kuruluşları ve sanayi tesislerine depreme dayanıklı çelik konstrüksiyonlu, EN 81-20 & EN 81-77 uyumlu asansör montajı ve modernizasyon hizmeti sağlıyoruz.",
    climateProfile: "Deprem Güvenliği Öncelikli & Yüksek Nemli Sahil Şeridi",
    recommendedSystem: "EN 81-77 Sismik Pano + Takviyeli Karşı Ağırlık Kılavuzu",
    recommendedStandard: "TS EN 81-20 & 81-77",
    recommendedEnergyFeature: "UPS Kurtarma + Çelik Kuyu Opsiyonu",
    districts: [
      "Antakya",
      "İskenderun",
      "Defne",
      "Arsuz",
      "Dörtyol",
      "Payas",
      "Kırıkhan",
      "Samandağ",
      "Reyhanlı",
      "Hassa",
      "Belen",
      "Erzin",
      "Altınözü",
      "Kumlu",
      "Yayladağı",
    ],
    industrialZones: ["İskenderun Demir-Çelik & Liman Aksı", "Payas & Dörtyol OSB", "Antakya OSB"],
    highlights: [
      "Yeni inşa edilen konut ve kamu binaları için ruhsat uyumlu komple avan proje ve montaj",
      "Kılavuz ray şakülleme, halat, hız regülatörü ve pano güvenlik modernizasyonları",
      "İskenderun ve Payas sanayi tesisleri için ağır hizmet yük ve servis asansörleri",
    ],
    keywords: [
      "hatay asansör firmaları",
      "iskenderun asansör montaj",
      "antakya asansör modernizasyon",
      "dörtyol asansör bakım",
    ],
    productSpecs: [
      {
        product: "Yeni Konut & Kamu Asansörü",
        combination: "630–1000 kg MRL + Sismik Sensör + EN 81-70",
        benefit: "Deprem emniyeti, erişilebilirlik ve hızlı iskan tescili",
      },
    ],
    faqs: [
      {
        question: "Hatay ve İskenderun şantiyelerinde deprem sonrası asansör güvenliği nasıl test edilir?",
        answer:
          "Ray şakül ölçümleri, karşı ağırlık braket kontrolleri ve paraşüt fren testleri yapılarak hasarlı aksamlar yenilenir ve A-Tipi muayenede yeşil etiket alınır.",
      },
    ],
  },
  {
    slug: "nigde-asansor-hizmetleri",
    shortSlug: "/nigde-asansor",
    city: "Niğde",
    plateCode: "51",
    seoWeightPct: 8,
    geoRegion: "TR-51",
    geoPosition: "37.9667;34.6833",
    distanceKm: "195 km (Adana–Niğde Otoyolu ile 1 Saat 45 Dk)",
    deliverySchedule: "Haftalık Düzenli Proje & Bakım Servisi Rotası",
    heroBadge: "5. Öncelikli Bölge (%8) • Niğde, Bor & Ulukışla",
    title: "Niğde Asansör Bakım, Montaj, Tamir ve Villa Çözümleri",
    metaTitle: "Niğde Asansör Bakım, Montaj ve Tamir | Stil Asansör",
    metaDescription:
      "Niğde Merkez, Bor, Ulukışla, Çiftlik, Altunhisar ve Çamardı'daki apartmanlar, villalar ve tesisler için asansör bakımı, montaj, tamir ve yeşil etiket revizyonu.",
    summary:
      "Adana–Niğde Otoyolu üzerinden 1 saat 45 dakikalık erişimle Niğde Merkez, Bor, Ulukışla, Çiftlik, Altunhisar ve Çamardı'daki apartman, bağ/villa evi, okul ve ticari yapılara yeni MRL yolcu asansörleri, villa Homelift ve yeşil etiket modernizasyonu ulaştırıyoruz.",
    climateProfile: "Soğuk Karasal Kışlar & Müstakil/Çok Katlı Karma Yapı",
    recommendedSystem: "Düşük Enerjili 220V Homelift & 630 kg MRL",
    recommendedStandard: "TS EN 81-20 / 81-41",
    recommendedEnergyFeature: "Düşük İlk Kurulum & Bakım Maliyeti",
    districts: ["Merkez", "Bor", "Ulukışla", "Çiftlik", "Altunhisar", "Çamardı"],
    industrialZones: ["Niğde OSB", "Bor Karma OSB"],
    highlights: [
      "Adana–Niğde otoyolu üzerinden hızlı malzeme, teknik ekip ve revizyon desteği",
      "Bağ evleri ve çok katlı villalar için minimum kuyu derinlikli Homelift çözümleri",
    ],
    keywords: [
      "niğde asansör servisi",
      "niğde asansör bakım",
      "bor asansör montajı",
      "niğde yeşil etiket revizyon",
    ],
    productSpecs: [
      {
        product: "Villa & Düşük Katlı Konut Asansörü",
        combination: "320–480 kg Kompakt MRL veya Hidrolik",
        benefit: "Az yer kaplar, sessiz çalışır ve minimum kuyu boşluğuna sığar",
      },
    ],
    faqs: [
      {
        question: "Niğde ve Bor'daki apartmanların kırmızı etiket revizyonlarını yapıyor musunuz?",
        answer:
          "Evet, Adana–Niğde otoyol güzergahımız sayesinde düzenli ekiplerimizle Niğde Merkez, Bor ve Ulukışla'da yeşil etiket revizyonu, tamir ve yeni kurulum projeleri yürütüyoruz.",
      },
    ],
  },
  {
    slug: "kayseri-asansor-sistemleri",
    shortSlug: "/kayseri-asansor",
    city: "Kayseri",
    plateCode: "38",
    seoWeightPct: 8,
    geoRegion: "TR-38",
    geoPosition: "38.7312;35.4787",
    distanceKm: "330 km (İç Anadolu Sanayi & Konut Hattı)",
    deliverySchedule: "Proje Bazlı Mühendislik, Montaj & Teknik Servis",
    heroBadge: "6. Öncelikli Bölge (%8) • Melikgazi, Kocasinan & Talas",
    title: "Kayseri Asansör Firması: Yüksek Katlı Konut & Sanayi Teknik Servisi",
    metaTitle: "Kayseri Asansör Firması ve Teknik Servis | Stil",
    metaDescription:
      "Kayseri Melikgazi, Kocasinan, Talas, İncesu, Hacılar ve Develi'de çok katlı konut asansörleri, fabrika yük asansörleri, bakım ve modernizasyon.",
    summary:
      "Kayseri Melikgazi, Kocasinan, Talas, İncesu, Hacılar, Develi, Bünyan, Yahyalı ve Pınarbaşı'ndaki yüksek katlı konut blokları, özel klinikler ve Organize Sanayi tesisleri için soğuk iklim uyumlu VVVF dişlisiz yolcu, sedye ve ağır hizmet yük asansörleri kuruyoruz.",
    climateProfile: "Sert Kış Koşulları & Çok Katlı Konut Trafiği",
    recommendedSystem: "1.6–2.0 m/sn Grup Kumandalı VVVF + Soğuk İklim Pano Termostatı",
    recommendedStandard: "EN 81-20 & EN 81-58",
    recommendedEnergyFeature: "Yüksek İvme Konforu",
    districts: [
      "Melikgazi",
      "Kocasinan",
      "Talas",
      "İncesu",
      "Hacılar",
      "Develi",
      "Bünyan",
      "Yahyalı",
      "Pınarbaşı",
    ],
    industrialZones: ["Kayseri Organize Sanayi Bölgesi", "Mimarsinan OSB", "İncesu OSB"],
    highlights: [
      "Kış aylarında kuyu içi yoğuşma/donmayı önleyen karter ısıtmalı hidrolik ve korumalı pano seçenekleri",
      "Çok daireli Talas, Melikgazi ve Kocasinan kuleleri için akıllı grup çağrı algoritması",
    ],
    keywords: [
      "kayseri asansör firmaları",
      "talas asansör montajı",
      "melikgazi asansör bakım servisi",
      "kayseri yük asansörü",
    ],
    productSpecs: [
      {
        product: "Çok Katlı Konut Grup Asansörü",
        combination: "2×1000 kg Dubleks VVVF + Dokunmatik COP",
        benefit: "Pik saatlerde bekleme süresini yarıya düşürür",
      },
    ],
    faqs: [
      {
        question: "Soğuk kış iklimine sahip Kayseri projelerinde hangi özel önlemler uygulanır?",
        answer:
          "Hidrolik sistemlerde termostatlı yağ ısıtıcıları, kuyu içi IP koruma ve soğukta performans kaybetmeyen sentetik yağlama sistemleri kullanılır.",
      },
    ],
  },
  {
    slug: "gaziantep-asansor-servisi",
    shortSlug: "/gaziantep-asansor",
    city: "Gaziantep",
    plateCode: "27",
    geoRegion: "TR-27",
    geoPosition: "37.0662;37.3833",
    distanceKm: "220 km (TAG Otoyolu ile 2 Saat 15 Dk)",
    deliverySchedule: "Proje Bazlı Montaj & OSB Sanayi Tedariği",
    heroBadge: "Bölgesel OSB & Büyük Sanayi Tesisleri",
    title: "Gaziantep Fabrika Yük Asansörleri, Panoramik ve Ticari Sistemler",
    metaTitle: "Gaziantep Yük Asansörü, Plaza & Konut Asansörleri | Stil Asansör",
    metaDescription:
      "Gaziantep Başpınar OSB fabrikaları, AVM'ler ve prestijli rezidanslar için 2000-10000 kg yük asansörleri, panoramik cam asansörler ve yüksek hızlı MRL kurulumlar.",
    summary:
      "Gaziantep Şehitkamil, Şahinbey ve Başpınar Organize Sanayi Bölgesi'ndeki büyük tekstil/gıda fabrikaları ile konut komplekslerine yüksek kapasiteli yük, forklift ve panoramik yolcu asansörü çözümleri sunuyoruz.",
    climateProfile: "Yüksek Tonajlı Endüstriyel Kullanım & Karasal İklim",
    recommendedSystem: "2000–5000 kg Ağır Hizmet Yük & Çift Halatlı Sistem",
    recommendedStandard: "IP54 Toz Korumalı Motor",
    recommendedEnergyFeature: "Rejeneratif Sürücü Seçeneği",
    districts: ["Şehitkamil", "Şahinbey", "Nizip", "İslahiye", "Oğuzeli"],
    industrialZones: ["Gaziantep 1-2-3-4-5. OSB (Başpınar)", "KÜSGET Sanayi"],
    highlights: [
      "Tekstil ve lojistik tesisleri için 2 tondan 10 tona kadar forklift/palet asansörleri",
      "Yüksek katlı plazalar için çiftli veya üçlü grup kumandalı 2.0 m/sn dişlisiz asansörler",
      "AVM ve oteller için özel çelik konstrüksiyonlu 180°/360° panoramik asansörler",
    ],
    keywords: ["gaziantep yük asansörü", "gaziantep asansör firması", "başpınar sanayi asansörü"],
    productSpecs: [
      {
        product: "OSB Ağır Sanayi Yük Asansörü",
        combination: "3000–5000 kg Baklava Sac Taban + İki Taraflı Işık Perdesi",
        benefit: "Kesintisiz endüstriyel üretim temposuna dayanıklı çelik şasi",
      },
    ],
    faqs: [
      {
        question: "Gaziantep Başpınar OSB fabrikalarına yüksek tonajlı yük asansörü kuruyor musunuz?",
        answer:
          "Evet, palet ve transpalet yüklemelerine özel takviyeli eşik ve hidrolik/traksiyonlu yük asansörlerini projelendirip anahtar teslim kuruyoruz.",
      },
    ],
  },
];

export const getRegionBySlug = (slug?: string): RegionCityData | undefined =>
  REGIONS_DATA.find((r) => r.slug === slug);
