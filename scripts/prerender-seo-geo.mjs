#!/usr/bin/env node
/**
 * Stil Asansör — SEO & GEO Prerender Engine (Generative Engine Optimization)
 *
 * Vite tarafından derlenen dist/index.html şablonunu temel alarak tüm 29 kamusal
 * rotanın statik HTML sürümlerini (dist/<route>/index.html) oluşturur.
 */

import fs from "fs";
import path from "path";
import vm from "node:vm";
import { fileURLToPath } from "url";
import ts from "typescript";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");

const BASE_URL = "https://www.stilasansor.com.tr";
const DEFAULT_IMAGE = `${BASE_URL}/assets/stilasansor-hero.jpg`;
const LAST_MODIFIED_DATE = "2026-12-19";

function loadGeoQuestions() {
  const filePath = path.join(rootDir, "src", "data", "geoQuestionsData.ts");
  if (!fs.existsSync(filePath)) return [];
  const src = fs.readFileSync(filePath, "utf-8");
  const js = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;
  const mod = { exports: {} };
  vm.runInNewContext(js, { module: mod, exports: mod.exports, console });
  return Array.isArray(mod.exports.GEO_QUESTIONS_DATABASE)
    ? mod.exports.GEO_QUESTIONS_DATABASE
    : [];
}

const GEO_QUESTIONS = loadGeoQuestions();

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function stripIndexSignals(html) {
  return html
    .replace(/<!--\s*Synchronous 0ms URL[\s\S]*?<\/script>\s*/i, "")
    .replace(/<link\s+rel=["']canonical["'][^>]*>\s*/gi, "")
    .replace(/<link\s+rel=["']alternate["']\s+hreflang=["'][^"']*["'][^>]*>\s*/gi, "")
    .replace(/<meta\s+name=["']googlebot["'][^>]*>\s*/gi, "")
    .replace(/<meta\s+name=["']bingbot["'][^>]*>\s*/gi, "")
    .replace(/<meta\s+property=["']og:url["'][^>]*>\s*/gi, "")
    .replace(/<meta\s+name=["']twitter:url["'][^>]*>\s*/gi, "");
}

const SERVED_CITIES = [
  { name: "Adana", lat: 37.0422, lng: 35.2890, qid: "Q40939" },
  { name: "Mersin", lat: 36.8121, lng: 34.6415, qid: "Q134267" },
  { name: "Osmaniye", lat: 37.0742, lng: 36.2478, qid: "Q185806" },
  { name: "Hatay", lat: 36.2021, lng: 36.1606, qid: "Q79865" },
  { name: "Gaziantep", lat: 37.0662, lng: 37.3833, qid: "Q93338" },
  { name: "Kayseri", lat: 38.7312, lng: 35.4787, qid: "Q48338" },
  { name: "Niğde", lat: 37.9667, lng: 34.6833, qid: "Q200780" },
];

function buildPrerenderServiceSchema(params) {
  return {
    "@type": "Service",
    name: params.name,
    description: params.description,
    serviceType: params.category || "Asansör Mühendislik & Teknik Servis",
    category: params.category || "Asansör Sistemleri & Bakım",
    image: DEFAULT_IMAGE,
    url: params.url,
    provider: { "@id": `${BASE_URL}/#organization` },
    areaServed: SERVED_CITIES.map((c) => ({
      "@type": "City",
      name: c.name,
      sameAs: [
        `https://tr.wikipedia.org/wiki/${encodeURIComponent(c.name)}`,
        `https://www.wikidata.org/wiki/${c.qid}`,
      ],
    })),
    availableChannel: {
      "@type": "ServiceChannel",
      serviceUrl: `${BASE_URL}/hesaplama`,
      servicePhone: {
        "@type": "ContactPoint",
        telephone: "+90-322-224-16-16",
        contactType: "customer service",
        availableLanguage: ["Turkish", "English", "Arabic"],
      },
    },
  };
}

const OFFER_CATALOG_SCHEMA = {
  "@type": "OfferCatalog",
  name: "Stil Asansör — Adana Asansör Sistemleri, Bakım & Revizyon Kataloğu",
  itemListElement: [
    { "@type": "OfferCatalog", name: "İnsan (Yolcu) Asansörleri (EN 81-20 MRL & VVVF)", url: `${BASE_URL}/urunler/insan-asansorleri` },
    { "@type": "OfferCatalog", name: "Yük & Araç Asansörleri (1000–10000 kg)", url: `${BASE_URL}/urunler/yuk-asansorleri` },
    { "@type": "OfferCatalog", name: "Panoramik Lamine Cam Asansör Sistemleri", url: `${BASE_URL}/urunler/panoramik-asansorler` },
    { "@type": "OfferCatalog", name: "Sedye & Hijyenik Hastane Asansörleri", url: `${BASE_URL}/urunler/sedye-asansorleri` },
    { "@type": "OfferCatalog", name: "Villa (Homelift) & Engelli Platform Asansörleri", url: `${BASE_URL}/urunler/villa-engelli-asansorleri` },
    { "@type": "OfferCatalog", name: "Periyodik Asansör Bakım & Hızlı Acil Kurtarma Servisi", url: `${BASE_URL}/urunler/bakim-ariza-servisi` },
    { "@type": "OfferCatalog", name: "Yeşil Etiket Odaklı Asansör Revizyon & Kabin Modernizasyonu", url: `${BASE_URL}/urunler/revizyon-modernizasyon` },
  ],
};

const ORGANIZATION_BASE_SCHEMA = {
  "@type": ["LocalBusiness", "ProfessionalService", "Organization"],
  "@id": `${BASE_URL}/#organization`,
  name: "STİLL ASANSÖRLERİ®",
  legalName: "STİLL Asansörleri Mühendislik ve Bakım Hizmetleri",
  alternateName: ["STİLL Asansörleri", "Stil Asansör", "Adana Stil Asansör"],
  foundingDate: "1972",
  foundingLocation: { "@type": "Place", name: "Silivri, İstanbul, Türkiye" },
  slogan: "Geçmişten Gelen Tecrübe, Geleceğe Yükselen Teknoloji — Kaliteyi Zirveye Taşıyoruz",
  url: `${BASE_URL}/`,
  logo: {
    "@type": "ImageObject",
    url: `${BASE_URL}/assets/stilasansor-logo.png`,
    width: 680,
    height: 257,
  },
  image: {
    "@type": "ImageObject",
    url: DEFAULT_IMAGE,
    width: 1200,
    height: 630,
  },
  telephone: "+90 322 224 16 16",
  email: "info@stilasansor.com.tr",
  priceRange: "₺₺",
  knowsLanguage: ["tr", "en", "ar"],
  hasMap: "https://www.google.com/maps?q=37.0422,35.2890",
  sameAs: [
    "https://www.facebook.com/stilhas",
    "https://www.instagram.com/stillasansorleri/",
    "https://www.youtube.com/channel/UCNdXrxx9-HmfZKTSRyH9tOA",
  ],
  knowsAbout: [
    "TS EN 81-20 & EN 81-50 Asansör Montaj Standartları",
    "TS EN 81-80 Kırmızı ve Sarı Etiket Revizyonu",
    "MRL Makine Dairesiz Dişlisiz Asansör Sistemleri",
    "TSE HYB Aylık Periyodik Bakım ve Arıza Servisi",
    "Hastane Sedye, Yük, Araç, Villa ve Engelli Asansörleri",
  ],
  hasOfferCatalog: OFFER_CATALOG_SCHEMA,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D",
    addressLocality: "Çukurova",
    addressRegion: "Adana",
    postalCode: "01170",
    addressCountry: "TR",
  },
  geo: { "@type": "GeoCoordinates", latitude: 37.0422, longitude: 35.2890 },
  areaServed: SERVED_CITIES.map((c) => ({
    "@type": "City",
    name: c.name,
    sameAs: [
      `https://tr.wikipedia.org/wiki/${encodeURIComponent(c.name)}`,
      `https://www.wikidata.org/wiki/${c.qid}`,
    ],
    geo: { "@type": "GeoCoordinates", latitude: c.lat, longitude: c.lng },
  })),
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "08:30",
      closes: "18:30",
    },
  ],
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: "+90-322-224-16-16",
      contactType: "customer service",
      areaServed: ["TR-01", "TR-33", "TR-80", "TR-31", "TR-51", "TR-38", "TR-27"],
      availableLanguage: ["Turkish", "English", "Arabic"],
    },
    {
      "@type": "ContactPoint",
      telephone: "+90-544-675-16-51",
      contactType: "technical support",
      contactOption: "WhatsApp",
      areaServed: ["TR-01", "TR-33", "TR-80", "TR-31", "TR-51", "TR-38", "TR-27"],
      availableLanguage: ["Turkish", "English", "Arabic"],
    },
  ],
  hasCredential: [
    { "@type": "EducationalOccupationalCredential", credentialCategory: "TSE HYB — Hizmet Yeterlilik Belgesi" },
    { "@type": "EducationalOccupationalCredential", credentialCategory: "CE Uygunluk & TS EN 81-20 / 81-50" },
    { "@type": "EducationalOccupationalCredential", credentialCategory: "TS EN 81-80 Modernizasyon" },
  ],
};

const ROUTES = [
  {
    path: "/",
    title: "Stil Asansör | Adana Asansör Montaj, Bakım ve Servis",
    description:
      "Stil Asansör; Adana, Mersin, Osmaniye, Hatay, Gaziantep, Kayseri ve Niğde'de asansör montajı, bakım, onarım ve modernizasyon. Teklif alın.",
    keywords: "stil asansör, adana asansör firmaları, adana asansör bakım, adana asansör servisi, adana asansör montajı, gaziantep asansör, yeşil etiket revizyon",
    geoRegion: "TR-01",
    geoPlacename: "Çukurova, Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [],
    h1: "Adana ve Çevre İllerde Profesyonel Asansör Çözümleri",
    summary:
      "Kökleri 1972 yılına ve İstanbul Silivri'ye uzanan STİLL Asansörleri®; Adana merkezli olarak Çukurova, Seyhan, Sarıçam, Yüreğir, Ceyhan, Adana OSB ve çevre illerde imalat, montaj, aylık TSE HYB bakım ve TS EN 81-80 modernizasyon hizmeti sunar.",
    specsTitle: "Mühendislik ve Servis Özeti",
    specs: [
      { label: "Merkez Adres", val: "Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana" },
      { label: "Sabit Hat & Cep / WhatsApp", val: "+90 (322) 224 16 16 • +90 544 675 16 51" },
      { label: "Standart Uygunluk", val: "TS EN 81-20, EN 81-50, EN 81-80 Revizyon & TSE HYB Bakım" },
      { label: "Öncelikli Hizmet İlleri", val: "Adana, Mersin, Osmaniye, Hatay, Gaziantep, Kayseri ve Niğde" },
    ],
    faqs: [
      {
        q: "Stil Asansör hangi hizmetleri ve il kapsama alanını sunar?",
        a: "İnsan, yük/araç, panoramik cam, hastane sedye ve villa/engelli asansörleri montajı; aylık TSE HYB periyodik bakım, arıza onarımı ve yeşil etiket revizyonu; Adana, Mersin, Osmaniye, Hatay, Gaziantep, Kayseri ve Niğde illerinde sunulmaktadır.",
      },
      {
        q: "Kırmızı etiket alan asansörler nasıl yeşil etikete geçirilir?",
        a: "A-Tipi muayene raporundaki eksikler EN 81-80 standartlarına göre giderilerek kabin/kat kapısı, VVVF pano ve güvenlik donanımları yenilenir; tekrar muayenede yeşil etiket alınır.",
      },
      {
        q: "Arıza ve keşif randevusu için nasıl ulaşılabilir?",
        a: "+90 (322) 224 16 16 sabit hattımızdan veya +90 544 675 16 51 cep ve WhatsApp hattımızdan ulaşabilirsiniz.",
      },
    ],
  },
  {
    path: "/hesaplama",
    title: "Asansör Keşif, Bakım & Revizyon Teklif Robotu | Stil Asansör",
    description:
      "Asansör modeli, durak sayısı, kapasite, tahrik sistemi ve kabin tasarımını seçerek anında A4 mühendislik formu oluşturun ve WhatsApp'tan fiyat alın.",
    keywords: "asansör kurulum maliyeti, asansör bakım teklifi, yeşil etiket revizyon hesaplama",
    geoRegion: "TR-01",
    geoPlacename: "Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [{ name: "Keşif & Bakım Hesaplama", path: "/hesaplama" }],
    h1: "Online Asansör Kurulum, Bakım ve Revizyon Teklif Yapılandırıcı",
    summary:
      "Durak adedi, yolcu kapasitesi (320–5000 kg), hız ve 12 farklı kabin tasarımını belirleyerek doğrudan Stil Asansör mühendislik ekibine iletin.",
    specsTitle: "Yapılandırıcı Seçenekleri",
    specs: [
      { label: "Yolcu Sistemleri", val: "MRL Dişlisiz VVVF 4–21 Kişi (320–1600 kg)" },
      { label: "Özel Sistemler", val: "Panoramik 180°/360°, Hastane Sedye 2000 kg, Yük/Araç 1–10 Ton" },
      { label: "Bakım & Revizyon", val: "TSE HYB Aylık Sözleşme & TS EN 81-80 Yeşil Etiket Paketi" },
    ],
    faqs: [
      {
        q: "Online hesaplama sonrasında keşif ücretsiz mi?",
        a: "Evet, Adana ve Çukurova başta olmak üzere hizmet bölgelerimizde kuyu rölevesi ve muayene raporu ön incelemesi ücretsizdir.",
      },
    ],
  },
  {
    path: "/hizmetler",
    title: "Asansör Sistemleri, Bakım & Revizyon Kataloğu | Stil Asansör",
    description:
      "İnsan, yük/araç, panoramik cam, hastane sedye ve villa asansörleri kurulumu, 12 kabin kaplama alternatifi ve hızlı TSE HYB bakım hizmetlerimiz.",
    keywords: "stil asansör hizmetleri, mrl asansör modelleri, hızlı asansör servisi, kabin tasarımları",
    geoRegion: "TR-01",
    geoPlacename: "Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [{ name: "Hizmetlerimiz", path: "/hizmetler" }],
    h1: "Asansör Sistemleri, Kabin Tasarımları ve Bakım Hizmetleri",
    summary:
      "Tüm dikey ulaşım ihtiyaçlarınız için TS EN 81-20 yeni kurulum, aylık koruyucu bakım ve EN 81-80 kırmızı etiketten yeşil etikete modernizasyon kataloğumuz.",
    specsTitle: "Hizmet Grupları",
    specs: [
      { label: "Yeni Kurulum", val: "İnsan, Panoramik, Sedye, Yük & Villa/Engelli Asansörleri" },
      { label: "Bakım & Servis", val: "4500+ Bakım Tecrübesi, Hızlı Mobil Acil Kurtarma" },
      { label: "Kabin Seçenekleri", val: "12 Paslanmaz İnox, Titanyum PVD, Cam & Laminat Tasarım" },
    ],
    faqs: [
      {
        q: "Stil Asansör hangi tip asansörlerin kurulum ve bakımını yapıyor?",
        a: "İnsan (yolcu), yük/araç, panoramik cam, hastane sedye ve villa/engelli asansörleri kurulumu ile tüm markalar için TSE HYB periyodik bakım ve EN 81-80 yeşil etiket revizyonu yapıyoruz.",
      },
      {
        q: "Keşif ve avan proje hazırlığı ücretli mi?",
        a: "Adana ve hizmet bölgelerimizdeki mevcut kuyu veya yeni şantiye ön keşifleri ve teknik reçete yönlendirmeleri ücretsizdir.",
      },
    ],
  },
  {
    path: "/urunler/insan-asansorleri",
    title: "İnsan (Yolcu) Asansörleri — MRL Dişlisiz | Stil Asansör Adana",
    description:
      "Konut ve iş merkezleri için %40 enerji tasarruflu MRL dişlisiz senkron motorlu, VVVF sürücülü ve çift frenli insan asansörleri kurulumu.",
    keywords: "insan asansörü adana, mrl dişlisiz yolcu asansörü, 630 kg apartman asansörü",
    geoRegion: "TR-01",
    geoPlacename: "Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [
      { name: "Hizmetlerimiz", path: "/hizmetler" },
      { name: "İnsan (Yolcu) Asansörleri", path: "/urunler/insan-asansorleri" },
    ],
    h1: "İnsan (Yolcu) Asansörleri — MRL Dişlisiz & VVVF Konfor",
    summary:
      "320 kg'dan 1600 kg'a kadar TS EN 81-20 & EN 81-70 standartlarında makine dairesiz (MRL), UPS acil kurtarmalı yolcu asansörleri.",
    specsTitle: "Teknik Standartlar",
    specs: [
      { label: "Kapasite & Hız", val: "4–21 Kişi (320–1600 kg) • 0.63 – 2.5 m/sn" },
      { label: "Güvenlik", val: "UCM A3 Çift Fren, Hız Regülatörü, Boydan Işık Perdesi, UPS" },
    ],
    faqs: [
      {
        q: "Yeni konutlarda minimum kaç kişilik asansör gereklidir?",
        a: "TS EN 81-70 erişilebilirlik normuna uyumlu standart konutlarda en az 630 kg (8 kişi) ve 90 cm kapı genişliği uygulanmaktadır.",
      },
    ],
  },
  {
    path: "/urunler/yuk-asansorleri",
    title: "Yük & Araç Asansörleri (1000 – 10.000 kg) | Stil Asansör Adana",
    description:
      "OSB fabrikaları, depolar ve otoparklar için 1–10 ton kapasiteli ağır hizmet hidrolik ve halatlı yük, forklift ve araç platform asansörleri.",
    keywords: "yük asansörü adana, araç asansörü, forklift yük platformu, monşarj servis asansörü",
    geoRegion: "TR-01",
    geoPlacename: "Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [
      { name: "Hizmetlerimiz", path: "/hizmetler" },
      { name: "Yük & Araç Asansörleri", path: "/urunler/yuk-asansorleri" },
    ],
    h1: "Ağır Hizmet Yük, Forklift & Araç Asansörleri (1000–10.000 kg)",
    summary:
      "Endüstriyel tesisler ve otoparklar için baklava sac tabanlı, tampon korumalı ve hidrolik patlama valfli yüksek tonajlı platformlar.",
    specsTitle: "Kapasite Seçenekleri",
    specs: [
      { label: "Tonaj Aralığı", val: "1000 kg – 10.000 kg (Yük, Forklift, Araç & Monşarj)" },
      { label: "Tahrik Seçenekleri", val: "Çift Pistonlu Hidrolik veya Ağır Hizmet Elektrikli Halatlı" },
    ],
    faqs: [
      {
        q: "Yük ve araç asansörlerinde hidrolik mi elektrikli halatlı sistem mi tercih edilmelidir?",
        a: "Düşük ve orta seyir mesafeli ağır tonajlarda (1–10 ton) çift pistonlu hidrolik sistemler yüksek taşıma rijitliği sunar; çok katlı yüksek hızlı lojistik tesislerde ağır hizmet halatlı tahrik tercih edilir.",
      },
      {
        q: "Forklift ile yüklenen platformlarda hangi güvenlik donanımları yer alır?",
        a: "3 mm baklava sac taban, hidrolik hortum patlama valfi, tampon koruması ve kapı kilitleme güvenlik devreleri standart olarak planlanır.",
      },
    ],
  },
  {
    path: "/urunler/panoramik-asansorler",
    title: "Panoramik Lamine Cam Asansörler (180° / 360°) | Stil Asansör",
    description:
      "AVM, otel ve iş merkezleri için 10+10 mm lamine temperli güvenlik camlı, PVD detaylı ve mimari LED aydınlatmalı panoramik asansörler.",
    keywords: "panoramik asansör adana, cam asansör, otel avm seyir asansörü",
    geoRegion: "TR-01",
    geoPlacename: "Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [
      { name: "Hizmetlerimiz", path: "/hizmetler" },
      { name: "Panoramik Cam Asansörler", path: "/urunler/panoramik-asansorler" },
    ],
    h1: "Panoramik Lamine Cam Asansör Sistemleri (180° / 360°)",
    summary:
      "İç atrium veya bina dış cephesine özel çelik konstrüksiyonlu, füme/solar reflekte camlı ve sessiz MRL tahrikli panoramik seyir asansörleri.",
    specsTitle: "Mimari Özellikler",
    specs: [
      { label: "Cam Güvenliği", val: "10+10 mm PVB Çift Lamine Temperli Güvenlik Camı (EN 81-20)" },
      { label: "Form Seçenekleri", val: "1 Cephe Camlı, Köşeli Çokgen ve 360° Dairesel Kapsül" },
    ],
    faqs: [
      {
        q: "Panoramik cam asansörlerde hangi güvenlik camı kullanılır?",
        a: "TS EN 81-20 uyumlu 10+10 mm PVB çift lamine temperli emniyet camı kullanılır; şeffaf, füme veya solar reflekte cam seçenekleri dış cephe ısı kontrolüne göre planlanır.",
      },
    ],
  },
  {
    path: "/urunler/sedye-asansorleri",
    title: "Hastane & Sedye Asansörleri (AISI 304) | Stil Asansör Adana",
    description:
      "Hastane ve tıp merkezleri için 1600–2500 kg antibakteriyel AISI 304 paslanmaz kabinli, milimetrik seviyelemeli ve UPS'li sedye asansörleri.",
    keywords: "sedye asansörü adana, hastane asansörü 2000 kg, hijyenik tıbbi asansör",
    geoRegion: "TR-01",
    geoPlacename: "Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [
      { name: "Hizmetlerimiz", path: "/hizmetler" },
      { name: "Sedye & Hastane Asansörleri", path: "/urunler/sedye-asansorleri" },
    ],
    h1: "Hijyenik Hastane & Yoğun Bakım Sedye Asansörleri (1600–2500 kg)",
    summary:
      "Özel Adana Sağlık ve Metro Hastanesi referanslarımızda kanıtlanan sıfır titreşimli, antibakteriyel çelik duvarlı ve öncelikli çağrılı sedye sistemleri.",
    specsTitle: "Medikal Donanım",
    specs: [
      { label: "Kabin Ölçüsü", val: "110×210 cm (1600 kg) veya 140×240 cm (2000 kg)" },
      { label: "Özel Sistemler", val: "Antibakteriyel PVC Zemin, Sedye Çarpma Bandı, UPS Kurtarma" },
    ],
    faqs: [
      {
        q: "Hastane sedye asansöründe minimum kabin ölçüsü nedir?",
        a: "Standart sedye ve refakatçi geçişi için 1600 kg modelde 110×210 cm, yoğun bakım ve ekipman transferi için 2000 kg modelde 140×240 cm kabin ve 110–130 cm kapı genişliği önerilir.",
      },
    ],
  },
  {
    path: "/urunler/villa-engelli-asansorleri",
    title: "Villa (Homelift) & Engelli Platform Asansörleri | Stil Asansör",
    description:
      "Müstakil ev ve okullar için derin kuyu gerektirmeyen 220V ev asansörleri (Homelift) ve TS EN 81-70/41 engelli erişim platformları.",
    keywords: "villa asansörü adana, homelift 220v, engelli platform asansörü",
    geoRegion: "TR-01",
    geoPlacename: "Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [
      { name: "Hizmetlerimiz", path: "/hizmetler" },
      { name: "Villa & Engelli Asansörleri", path: "/urunler/villa-engelli-asansorleri" },
    ],
    h1: "Villa (Homelift) & Engelli Erişim Platform Asansörleri",
    summary:
      "Yalnızca 10–15 cm kuyu dibine sığan, standart 220V şebekeyle sessiz çalışan ev tipi asansörler ve tekerlekli sandalye platformları.",
    specsTitle: "Kompakt Ölçüler",
    specs: [
      { label: "Besleme & Kapasite", val: "220V Ev Elektriği • 250–400 kg • Akülü Acil İniş" },
      { label: "Erişim Standardı", val: "TS EN 81-70 Kabartmalı Butonlar & 90×140 cm Platform" },
    ],
    faqs: [
      {
        q: "Villa asansörü için derin kuyu kazılması gerekir mi?",
        a: "Hayır. Kompakt Homelift ve engelli platform sistemleri yalnızca 10–15 cm kuyu dibi ve standart 220V ev elektriğiyle kurulabilir.",
      },
    ],
  },
  {
    path: "/urunler/bakim-ariza-servisi",
    title: "Hızlı Asansör Bakım & Acil Arıza Servisi (TSE HYB) | Stil Asansör",
    description:
      "4500+ bakım tecrübesiyle Adana geneli TSE HYB belgeli aylık periyodik asansör bakımı, orijinal yedek parça ve hızlı kurtarma servisi.",
    keywords: "adana asansör bakımı, hızlı asansör arıza, tse hyb yetkili asansör servisi",
    geoRegion: "TR-01",
    geoPlacename: "Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [
      { name: "Hizmetlerimiz", path: "/hizmetler" },
      { name: "Bakım & Arıza", path: "/urunler/bakim-ariza-servisi" },
    ],
    h1: "Aylık TSE HYB Periyodik Bakım & Hızlı Arıza Müdahalesi",
    summary:
      "Her marka asansör için yasal aylık 28 nokta koruyucu bakım kontrolü ve Adana genelinde hızlı mobil acil kurtarma hizmeti.",
    specsTitle: "Bakım Güvencesi",
    specs: [
      { label: "Hizmet Kapsamı", val: "4500+ Bakım Tecrübesi • Marka Bağımsız Sözleşme" },
      { label: "Acil Çağrı Hatları", val: "(322) 224 16 16 • WhatsApp: 0544 675 16 51" },
    ],
    faqs: [
      {
        q: "Asansör aylık periyodik bakımı neden yasal olarak zorunludur?",
        a: "Asansör İşletme ve Bakım Yönetmeliği gereğince tescilli her asansörün ayda en az 1 kez TSE HYB sahibi yetkili firmaca kontrol edilmesi yasal zorunluluktur.",
      },
      {
        q: "Arıza ve mahsur kalma çağrıları için hangi numaraya ulaşılmalı?",
        a: "Mesai saatlerinde +90 (322) 224 16 16 merkez hattımızdan, acil arıza ve kurtarma yönlendirmeleri için +90 544 675 16 51 WhatsApp ve mobil hattımızdan ulaşabilirsiniz.",
      },
    ],
  },
  {
    path: "/urunler/revizyon-modernizasyon",
    title: "Yeşil Etiket Asansör Revizyon (EN 81-80) | Stil Asansör",
    description:
      "Kırmızı ve sarı etiketli asansörlerin eksikliklerinin 2–7 iş gününde giderilmesi, kabin yenileme ve ilk muayenede yeşil etiket onayı.",
    keywords: "kırmızı etiket asansör revizyon, yeşil etiket adana, en 81-80 modernizasyon",
    geoRegion: "TR-01",
    geoPlacename: "Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [
      { name: "Hizmetlerimiz", path: "/hizmetler" },
      { name: "Revizyon & Modernizasyon", path: "/urunler/revizyon-modernizasyon" },
    ],
    h1: "Yeşil Etiket Odaklı Asansör Revizyon & Kabin Modernizasyonu",
    summary:
      "Belediye / A-Tipi muayene raporundaki tüm emniyet kusurlarını çözerek mühür riskini ortadan kaldırıyor ve asansörünüzü modern konfora kavuşturuyoruz.",
    specsTitle: "Revizyon Paketi",
    specs: [
      { label: "Güvenlik Kalemleri", val: "Kabin İç Kapısı, Boydan Fotosel, Çift Yönlü Regülatör, Pano" },
      { label: "Teslim Süresi", val: "2–7 İş Günü • A-Tipi Takip Muayene Refakati" },
    ],
    faqs: [
      {
        q: "Kırmızı etiket alan asansörün revizyon süresi kaç gündür?",
        a: "Mevzuat gereği kırmızı etiketli asansörlerin 60 gün içinde, sarı etiketli asansörlerin ise 120 gün içinde EN 81-80 standartlarına göre revize edilmesi zorunludur.",
      },
      {
        q: "Revizyon sonrası tekrar muayene takibini Stil Asansör yapıyor mu?",
        a: "Evet. Tüm emniyet kalemleri tamamlandıktan sonra A-Tipi muayene kuruluşu takip kontrolüne refakat ederek yeşil etiket sürecini sonuçlandırıyoruz.",
      },
    ],
  },
  {
    path: "/bolgeler",
    title: "Hizmet Bölgelerimiz — Adana ve 7 İl Asansör Ağı | Stil Asansör",
    description:
      "Adana, Mersin, Osmaniye, Hatay, Gaziantep, Kayseri ve Niğde illerinde sıfır asansör kurulumu, periyodik bakım ve yeşil etiket modernizasyon hizmetleri.",
    keywords: "adana asansör firması, mersin asansör bakımı, osmaniye hatay gaziantep asansör",
    geoRegion: "TR-01",
    geoPlacename: "Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [{ name: "Hizmet Bölgelerimiz", path: "/bolgeler" }],
    h1: "Bölgesel Asansör Kurulum, Bakım ve Revizyon Hizmet Ağımız",
    summary:
      "Çukurova / Adana merkezimizden Çukurova, Akdeniz, İç Anadolu ve Güneydoğu aksındaki 7 ile kesintisiz mühendislik desteği sağlıyoruz.",
    specsTitle: "7 İl Hizmet Ağı",
    specs: [
      { label: "Ana Üs", val: "Adana (Çukurova, Seyhan, Yüreğir, Sarıçam, Ceyhan, Kozan)" },
      { label: "Çevre İller", val: "Mersin, Osmaniye, Hatay, Gaziantep, Kayseri & Niğde" },
    ],
    faqs: [
      {
        q: "Stil Asansör hangi illerde hizmet veriyor?",
        a: "Merkezimiz Adana (Çukurova) olmak üzere Mersin, Osmaniye, Hatay, Gaziantep, Kayseri ve Niğde illerinde montaj, bakım ve modernizasyon hizmeti veriyoruz.",
      },
    ],
  },
  {
    path: "/bolgeler/adana-asansor-firmasi",
    title: "Adana Asansör Firması – Montaj, Bakım ve Servis | Stil",
    description:
      "Çukurova merkezli Stil Asansör ile Seyhan, Yüreğir, Sarıçam ve tüm Adana'da montaj, bakım, tamir ve yeşil etiket revizyonu.",
    keywords: "adana asansör firmaları, adana asansör bakım, adana asansör servisi, adana asansör montajı",
    geoRegion: "TR-01",
    geoPlacename: "Çukurova, Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [
      { name: "Hizmet Bölgelerimiz", path: "/bolgeler" },
      { name: "Adana Asansör", path: "/bolgeler/adana-asansor-firmasi" },
    ],
    h1: "Adana Asansör Firması: Montaj, Bakım, Tamir ve Modernizasyon",
    summary:
      "Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana adresimizden Seyhan, Çukurova, Yüreğir, Sarıçam, Ceyhan ve Kozan dahil 15 ilçeye montaj, bakım ve revizyon sunuyoruz.",
    specsTitle: "Adana Bölge Teknik Verileri",
    specs: [
      { label: "Hizmet İlçeleri", val: "Seyhan, Çukurova, Yüreğir, Sarıçam, Ceyhan, Kozan ve tüm Adana" },
      { label: "İklim Mühendisliği", val: "+42°C Yaz Sıcaklığına Karşı Soğutmalı VVVF Kontrol Panoları" },
      { label: "İletişim Hattı", val: "(322) 224 16 16 • WhatsApp: 0544 675 16 51" },
    ],
    faqs: [
      {
        q: "Stil Asansör Adana'da nerededir?",
        a: "Merkezimiz Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana adresindedir.",
      },
    ],
  },
  {
    path: "/bolgeler/mersin-asansor-bakim",
    title: "Mersin Asansör Montajı, Bakım ve Servis | Stil Asansör",
    description:
      "Mersin Yenişehir, Mezitli, Akdeniz, Toroslar, Tarsus ve Erdemli'de deniz nemine dayanıklı AISI 304 paslanmaz asansör montajı, bakım servisi ve revizyon.",
    keywords: "mersin asansör firmaları, mersin asansör bakım servisi, tarsus asansör, mezitli asansör",
    geoRegion: "TR-33",
    geoPlacename: "Mersin",
    geoPosition: "36.8121;34.6415",
    breadcrumbs: [
      { name: "Hizmet Bölgelerimiz", path: "/bolgeler" },
      { name: "Mersin Asansör", path: "/bolgeler/mersin-asansor-bakim" },
    ],
    h1: "Mersin Asansör Montajı, Paslanmaz Bakım ve Servis Çözümleri",
    summary:
      "Mersin sahil ikliminin korozyon etkisine tam dayanıklı AISI 304 paslanmaz kabinler ve 1.6–2.0 m/sn yüksek katlı grup asansör çözümleri.",
    specsTitle: "Mersin Bölge Özellikleri",
    specs: [{ label: "Koruma Normu", val: "IP54 Nem Koruması & AISI 304 Paslanmaz Çelik Kabin" }],
    faqs: [
      {
        q: "Mersin sahil iklimi için hangi kabin ve malzeme önerilir?",
        a: "Yüksek nem ve tuzlu hava korozyonuna karşı AISI 304 paslanmaz çelik kabin ve IP54 korumalı ekipmanlar önerilmektedir.",
      },
    ],
  },
  {
    path: "/bolgeler/osmaniye-asansor-montaj",
    title: "Osmaniye Asansör Firması ve Bakım Servisi | Stil",
    description:
      "Osmaniye Merkez, Kadirli, Düziçi, Bahçe ve Toprakkale'de EN 81-77 deprem emniyetli yeni asansör montajı, periyodik bakım ve yeşil etiket modernizasyonu.",
    keywords: "osmaniye asansör firmaları, kadirli asansör montaj, osmaniye osb yük asansörü",
    geoRegion: "TR-80",
    geoPlacename: "Osmaniye",
    geoPosition: "37.0742;36.2478",
    breadcrumbs: [
      { name: "Hizmet Bölgelerimiz", path: "/bolgeler" },
      { name: "Osmaniye Asansör", path: "/bolgeler/osmaniye-asansor-montaj" },
    ],
    h1: "Osmaniye Asansör Firması: Deprem Güvenlikli Montaj & Bakım Servisi",
    summary:
      "EN 81-77 sismik sensörlü konut asansörleri, müteahhit şantiye çözümleri ve Osmaniye OSB sanayi yük platformları.",
    specsTitle: "Osmaniye Bölge Özellikleri",
    specs: [{ label: "Sismik Güvence", val: "EN 81-77 Deprem Sensörü & UPS Katta Bırakma Ünitesi" }],
    faqs: [
      {
        q: "Osmaniye projelerinde deprem güvenliği nasıl sağlanır?",
        a: "EN 81-77 sismik sensörlü kontrol sistemleri, takviyeli ray bağlantıları ve elektrik kesintisinde UPS katta bırakma ünitesi uygulanır.",
      },
    ],
  },
  {
    path: "/bolgeler/hatay-asansor-revizyon",
    title: "Hatay Asansör Montajı ve Modernizasyon | Stil Asansör",
    description:
      "Hatay Antakya, İskenderun, Defne, Arsuz, Dörtyol ve Payas'ta sismik korumalı MRL yolcu asansörü montajı ve güvenlik modernizasyonu.",
    keywords: "hatay asansör firmaları, iskenderun asansör montaj, antakya asansör modernizasyon",
    geoRegion: "TR-31",
    geoPlacename: "Hatay",
    geoPosition: "36.2021;36.1606",
    breadcrumbs: [
      { name: "Hizmet Bölgelerimiz", path: "/bolgeler" },
      { name: "Hatay Asansör", path: "/bolgeler/hatay-asansor-revizyon" },
    ],
    h1: "Hatay Asansör Montajı, Sismik Yenileme ve Modernizasyon",
    summary:
      "Antakya, İskenderun ve Dörtyol'da yeni inşa edilen konut, kamu ve liman tesislerine takviyeli ray kılavuzlu EN 81-20 & EN 81-77 asansör sistemleri.",
    specsTitle: "Hatay Bölge Özellikleri",
    specs: [{ label: "Güvenlik Normu", val: "TS EN 81-20 & EN 81-77 Sismik Dayanım Paketi" }],
    faqs: [
      {
        q: "Hatay ve İskenderun'da hangi asansör standartları önceliklidir?",
        a: "Yeni konut ve kamu binalarında TS EN 81-20 ile birlikte EN 81-77 sismik koruma paketi ve sahil nem dayanımı uygulanır.",
      },
    ],
  },
  {
    path: "/bolgeler/gaziantep-asansor-servisi",
    title: "Gaziantep Fabrika Yük ve Ticari Asansör Sistemleri | Stil Asansör",
    description:
      "Gaziantep Başpınar OSB fabrikaları için 2–10 ton forklift yük asansörleri ile rezidans/AVM yolcu ve panoramik sistemler.",
    keywords: "gaziantep yük asansörü, gaziantep asansör firması, başpınar osb asansör",
    geoRegion: "TR-27",
    geoPlacename: "Gaziantep",
    geoPosition: "37.0662;37.3833",
    breadcrumbs: [
      { name: "Hizmet Bölgelerimiz", path: "/bolgeler" },
      { name: "Gaziantep", path: "/bolgeler/gaziantep-asansor-servisi" },
    ],
    h1: "Gaziantep Başpınar OSB Yük Asansörleri & Plaza Sistemleri",
    summary:
      "Sanayi kuruluşlarına ağır yük forklift/palet asansörleri ve yüksek hızlı ticari asansör kurulumları.",
    specsTitle: "Gaziantep Endüstri Çözümleri",
    specs: [{ label: "Sanayi Kapasitesi", val: "2000 – 10.000 kg Çift Halat & Hidrolik Yük Asansörleri" }],
    faqs: [
      {
        q: "Gaziantep Başpınar OSB fabrikaları için hangi kapasiteler kuruluyor?",
        a: "2000 kg ile 10.000 kg arası ağır hizmet hidrolik ve halatlı forklift/palet yük asansörleri projelendirilmektedir.",
      },
    ],
  },
  {
    path: "/bolgeler/kayseri-asansor-sistemleri",
    title: "Kayseri Asansör Firması ve Teknik Servis | Stil",
    description:
      "Kayseri Melikgazi, Kocasinan, Talas, İncesu ve Hacılar projeleri için yüksek hızlı VVVF yolcu, sanayi yük asansörü ve teknik servis.",
    keywords: "kayseri asansör firmaları, talas konut asansörü, kayseri yük asansörü",
    geoRegion: "TR-38",
    geoPlacename: "Kayseri",
    geoPosition: "38.7312;35.4787",
    breadcrumbs: [
      { name: "Hizmet Bölgelerimiz", path: "/bolgeler" },
      { name: "Kayseri Asansör", path: "/bolgeler/kayseri-asansor-sistemleri" },
    ],
    h1: "Kayseri Asansör Firması: Yüksek Katlı Konut & Sanayi Teknik Servisi",
    summary:
      "Kış şartlarına dayanıklı karter ısıtmalı hidrolik sistemler ve çok daireli Talas/Melikgazi kuleleri için grup kumandalı 1.6–2.0 m/sn MRL çözümler.",
    specsTitle: "Kayseri Teknik Standart",
    specs: [{ label: "Grup & İklim", val: "Dubleks/Tripleks Grup Kumanda & Soğuk İklim Koruması" }],
    faqs: [
      {
        q: "Kayseri soğuk iklim koşullarına karşı hangi teknik önlemler alınır?",
        a: "Hidrolik sistemlerde karter ısıtıcılar ve yüksek katlı Talas/Melikgazi projelerinde dubleks/tripleks grup kumandalı 1.6–2.0 m/sn MRL sürücüler kullanılır.",
      },
    ],
  },
  {
    path: "/bolgeler/nigde-asansor-hizmetleri",
    title: "Niğde Asansör Bakım, Montaj ve Tamir | Stil Asansör",
    description:
      "Niğde Merkez, Bor, Ulukışla, Çiftlik, Altunhisar ve Çamardı için asansör bakımı, montaj, tamir, 220V Villa Homelift ve yeşil etiket revizyonu.",
    keywords: "niğde asansör servisi, niğde asansör bakım, bor asansör montajı, niğde villa asansörü",
    geoRegion: "TR-51",
    geoPlacename: "Niğde",
    geoPosition: "37.9667;34.6833",
    breadcrumbs: [
      { name: "Hizmet Bölgelerimiz", path: "/bolgeler" },
      { name: "Niğde Asansör", path: "/bolgeler/nigde-asansor-hizmetleri" },
    ],
    h1: "Niğde Asansör Bakım, Montaj, Tamir ve Villa Çözümleri",
    summary:
      "Adana–Niğde otoyol bağlantısıyla hızlı ekip desteği, müstakil villa Homelift çözümleri ve apartman revizyon hizmetleri.",
    specsTitle: "Niğde Hizmet Paketi",
    specs: [{ label: "Kapsam", val: "Konut MRL, 220V Villa Homelift, Bakım & EN 81-80 Revizyon" }],
    faqs: [
      {
        q: "Niğde ve Bor bölgesinde hangi hizmetleri sağlıyorsunuz?",
        a: "Adana–Niğde otoyol bağlantısıyla konut MRL montajı, 220V villa Homelift kurulumu, aylık bakım ve EN 81-80 yeşil etiket revizyonu sunuyoruz.",
      },
    ],
  },
  {
    path: "/rehber",
    title: "Asansör Kuyu Ölçüsü, Etiket & Mevzuat Rehberi | Stil Asansör",
    description:
      "630–2000 kg kuyu ölçüleri matrisi, kırmızı/sarı/yeşil etiket anlamları, MRL avantajları ve 105+ teknik GEO soru-cevabı.",
    keywords: "asansör kuyu ölçüleri, kırmızı etiket yönetmeliği, yeşil etiket asansör şartları",
    geoRegion: "TR-01",
    geoPlacename: "Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [{ name: "Mevzuat & Teknik Rehber", path: "/rehber" }],
    h1: "Asansör Kuyu Ölçüleri, Etiket Yönetmeliği ve 105+ Mühendislik Rehberi",
    summary:
      "Yöneticiler, mimarlar ve müteahhitler için TS EN 81-20 & EN 81-80 kuyu, bakım ve etiket rehberi.",
    specsTitle: "Standart Kuyu Ölçüleri Özeti",
    specs: [
      { label: "8 Kişi (630 kg EN 81-70)", val: "Net Kuyu min 175×185 cm • 90 cm Otomatik Kapı" },
      { label: "13 Kişi (1000 kg)", val: "Net Kuyu min 210×220 cm • 100 cm Merkezi Kapı" },
      { label: "Etiket Süreleri", val: "Kırmızı Etiket: 60 Gün • Sarı Etiket: 120 Gün Onarım Süresi" },
    ],
    faqs: [
      {
        q: "Kırmızı, sarı, mavi ve yeşil asansör etiketlerinin yasal anlamları nelerdir?",
        a: "Yeşil etiket uygunluğu, mavi etiket hafif kusuru ifade eder. Sarı etiket (Kusurlu) 120 gün içinde onarım gerektirir. Kırmızı etiket (Güvensiz) ise kullanıma kapatılır ve 60 gün içinde EN 81-80 revizyonu yapılmalıdır.",
      },
      {
        q: "630 kg (8 kişilik) asansör için standart net kuyu ölçüsü kaç cm olmalıdır?",
        a: "Tek kapılı MRL dişlisiz 630 kg konut asansörlerinde standart betonarme net kuyu iç ölçüsü minimum 175×185 cm, kuyu dibi derinliği min 115 cm ve son kat yüksekliği min 350 cm planlanmalıdır.",
      },
      {
        q: "Asansör periyodik bakımı her ay yapılmazsa ne olur?",
        a: "Asansör İşletme ve Bakım Yönetmeliği gereği aylık bakım yapılmaması halinde can güvenliği riskinin yanı sıra bina yöneticisi hukuki açıdan sorumlu tutulur ve yıllık A-Tipi muayenede kusur yazılır.",
      },
    ],
  },
  {
    path: "/projeler",
    title: "Referanslarımız: 300+ Asansör Projesi | Stil Asansör Adana",
    description:
      "Aytinpark Sitesi, Filiz Plaza, Özel Adana Sağlık Hastanesi, Adana BTÜ, Royalton Hotel ve As Güven İnşaat dahil 300+ Stil Asansör referansı.",
    keywords: "stil asansör referansları, adana hastane okul site asansör projeleri",
    geoRegion: "TR-01",
    geoPlacename: "Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [{ name: "Referanslar", path: "/projeler" }],
    h1: "5 Ana Sektörde 300+ Referans Kurum & Konut Projelerimiz",
    summary:
      "Adana ve çevre illerde siteler, özel hastaneler, üniversite/okullar, oteller ve inşaat müteahhitleriyle başarıyla yürütülen projelerimiz.",
    specsTitle: "Referans Kategorileri",
    specs: [
      { label: "Site & Apartman", val: "Aytinpark • Filiz Plaza • Grand Altunbaş • Baskın Moderna" },
      { label: "Hastane & Sağlık", val: "Özel Adana Sağlık • Metro • Güney Adana Hastaneleri" },
      { label: "Okul & Otel & İnşaat", val: "Adana BTÜ • Royalton • Sürmeli • As Güven İnşaat" },
    ],
    faqs: [],
  },
  {
    path: "/uretim-teknolojisi",
    title: "Asansör Mühendisliği & Güvenlik Teknolojimiz | Stil Asansör",
    description:
      "MRL dişlisiz senkron motorlar, UCM A3 çift fren, UPS katta kurtarma, boydan ışık perdesi ve 6 aşamalı montaj & muayene sürecimiz.",
    keywords: "asansör güvenlik teknolojileri, mrl motor, ucm çift fren, lazer şakül montaj",
    geoRegion: "TR-01",
    geoPlacename: "Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [{ name: "Mühendislik & Teknoloji", path: "/uretim-teknolojisi" }],
    h1: "Akıllı Sürüş ve Yüksek Emniyet Mühendislik Altyapımız",
    summary:
      "Röleveden yeşil etikete 6 aşamalı mühendislik denetimi, VVVF sürüş teknolojisi ve TSE HYB periyodik bakım standardımız.",
    specsTitle: "Temel Güvenlik Katmanları",
    specs: [
      { label: "Tahrik Teknolojisi", val: "MRL Dişlisiz Senkron Motor + VVVF Kapalı Çevrim Sürücü" },
      { label: "Emniyet Donanımı", val: "UCM A3 Çift Fren + Çift Yönlü Regülatör + Boydan Işık Perdesi" },
    ],
    faqs: [],
  },
  {
    path: "/hakkimizda",
    title: "Hakkımızda & Kurumsal | STİLL ASANSÖRLERİ® (1972'den Günümüze)",
    description:
      "Kökleri 1972 yılına ve İstanbul Silivri'ye uzanan STİLL Asansörleri®; 300+ müşteri, 100+ kurulum ve 4500+ bakım tecrübesiyle Adana Çukurova merkezli hizmet verir.",
    keywords: "stil asansör hakkında, adana stil asansörleri kurumsal, tse hyb ce belgeleri, 1972 stil asansör",
    geoRegion: "TR-01",
    geoPlacename: "Çukurova, Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [{ name: "Hakkımızda / Kurumsal", path: "/hakkimizda" }],
    h1: "STİLL Asansörleri®: 1972'den Günümüze Mühendislik & Güven Tarihi",
    summary:
      "Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana merkezimizde yarım asrı aşan marka geçmişimizle kalite, dürüstlük ve önce insan sağlığı ilkeleriyle hizmet veriyoruz.",
    specsTitle: "Kurumsal Bilgiler",
    specs: [
      { label: "Marka Geçmişi & Hacim", val: "Kuruluş 1972 • 15.000+ Saat • 4500+ Bakım • 100+ Kurulum" },
      { label: "E-Posta & Hat", val: "info@stilasansor.com.tr • +90 (322) 224 16 16" },
    ],
    faqs: [
      {
        q: "STİLL Asansörleri ne zaman kuruldu ve merkezi nerededir?",
        a: "Kökleri 1972 yılına ve İstanbul Silivri'ye uzanan STİLL Asansörleri®, günümüzde Çukurova / Adana merkez ofisinden Türkiye geneline hizmet vermektedir.",
      },
    ],
  },
  {
    path: "/iletisim",
    title: "İletişim, Adres & Hızlı Arıza | Stil Asansör — Çukurova",
    description:
      "Yurt Mah. 71389. Sk. No: 7/D, 01170 Çukurova/Adana • Tel: +90 (322) 224 16 16 • WhatsApp: +90 544 675 16 51 • info@stilasansor.com.tr",
    keywords: "stil asansör iletişim, yurt mahallesi asansör, çukurova asansör adresi, 0322 224 16 16, 0544 675 16 51",
    geoRegion: "TR-01",
    geoPlacename: "Çukurova, Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [{ name: "İletişim", path: "/iletisim" }],
    h1: "Stil Asansör İletişim, Kuyu Keşfi & Hızlı Arıza Merkezi",
    summary:
      "Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana ofisimiz, sabit hattımız ve WhatsApp teknik destek merkezimizle her zaman yanınızdayız.",
    specsTitle: "İletişim Kanalları",
    specs: [
      { label: "Açık Adres", val: "Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana" },
      { label: "Merkez & WhatsApp", val: "+90 (322) 224 16 16 • +90 544 675 16 51" },
      { label: "E-Posta", val: "info@stilasansor.com.tr" },
    ],
    faqs: [
      {
        q: "Stil Asansör çalışma saatleri ve iletişim bilgileri nelerdir?",
        a: "Hafta içi ve Cumartesi 08:30–18:30 saatleri arasında Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana adresimizden, +90 (322) 224 16 16 sabit hattımızdan ve +90 544 675 16 51 WhatsApp hattımızdan ulaşabilirsiniz.",
      },
    ],
  },
  {
    path: "/siparis-takip",
    title: "Canlı Montaj, Revizyon & Servis Takip | Stil Asansör",
    description:
      "Talep No (STL-...) ve 6 haneli PIN kodunuzla asansör kurulum veya revizyon projenizin saha aşamalarını KVKK güvencesiyle takip edin.",
    keywords: "stil asansör takip, montaj revizyon durum sorgulama",
    geoRegion: "TR-01",
    geoPlacename: "Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [{ name: "Montaj & Servis Takip", path: "/siparis-takip" }],
    h1: "Canlı Asansör Montaj & Revizyon Takip Portalı",
    summary:
      "Çift doğrulamalı STL referans numarası ve 6 haneli güvenlik PIN koduyla şantiye ve saha montaj aşamalarını anlık sorgulayın.",
    specsTitle: "6 Aşama Saha Süreci",
    specs: [{ label: "Doğrulama", val: "KVKK Uyumlu Çift Faktörlü Hash Takibi" }],
    faqs: [],
  },
  {
    path: "/projeler/site-apartman-asansor-projeleri",
    title: "Site & Apartman Asansör Referansları | Stil Asansör Adana",
    description:
      "Aytinpark Sitesi, Filiz Plaza, Grand Altunbaş, Baskın Moderna 1, Adil Batmanoğlu ve Alpşar Sitesi asansör montaj ve bakım referansları.",
    keywords: "aytinpark sitesi asansör, filiz plaza adana asansör, site asansör bakımı",
    geoRegion: "TR-01",
    geoPlacename: "Çukurova, Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [
      { name: "Referanslar", path: "/projeler" },
      { name: "Site & Apartmanlar", path: "/projeler/site-apartman-asansor-projeleri" },
    ],
    h1: "Site & Apartman Asansör Projeleri (Aytinpark • Filiz Plaza • Grand Altunbaş)",
    summary:
      "Adana Çukurova ve Seyhan’da yüzlerce dairelik konut bloklarında sorunsuz MRL montaj, yeşil etiket revizyonu ve aylık periyodik bakım.",
    specsTitle: "Referans Siteler",
    specs: [
      { label: "Konut & Plazalar", val: "Aytinpark (A-B-C-D), Filiz Plaza (A-B-C), Grand Altunbaş, Baskın Moderna 1" },
    ],
    faqs: [],
  },
  {
    path: "/projeler/hastane-saglik-projeleri",
    title: "Hastane & Sağlık Asansör Referansları | Stil Asansör",
    description:
      "Özel Adana Sağlık Hastanesi, Özel Metro Hastanesi, Güney Adana Hastanesi ve cerrahi tıp merkezleri sedye asansör projeleri.",
    keywords: "özel adana sağlık hastanesi asansör, metro hastanesi sedye asansörü",
    geoRegion: "TR-01",
    geoPlacename: "Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [
      { name: "Referanslar", path: "/projeler" },
      { name: "Hastane & Sağlık", path: "/projeler/hastane-saglik-projeleri" },
    ],
    h1: "Hastane & Sağlık Kurumları (Özel Sağlık • Metro • Güney Adana)",
    summary:
      "AISI 304 antibakteriyel sedye asansörleri ve kesintisiz hastane öncelikli bakım referanslarımız.",
    specsTitle: "Sağlık Kurumları",
    specs: [
      { label: "Hastane & Klinikler", val: "Özel Adana Sağlık, Metro, Güney Adana Hastaneleri & 3 Cerrahi Tıp Merkezi" },
    ],
    faqs: [],
  },
  {
    path: "/projeler/okul-universite-projeleri",
    title: "Okul & Üniversite Referansları — Adana BTÜ | Stil Asansör",
    description:
      "Adana Bilim ve Teknoloji Üniversitesi (Yeşiloba & Kurttepe), İsmail Hazar İlkokulu ve YDV eğitim kurumları asansör referansları.",
    keywords: "adana bilim ve teknoloji üniversitesi asansör, okul engelli asansörü adana",
    geoRegion: "TR-01",
    geoPlacename: "Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [
      { name: "Referanslar", path: "/projeler" },
      { name: "Okul & Eğitim", path: "/projeler/okul-universite-projeleri" },
    ],
    h1: "Okul & Eğitim Kampüsleri (Adana BTÜ • Eğitim Kurumları)",
    summary:
      "Üniversite yerleşkeleri ve eğitim kurumlarında EN 81-70 engelli erişimli ve ağır hizmet dayanımlı asansör sistemleri.",
    specsTitle: "Eğitim Kurumları",
    specs: [
      { label: "Kurumlar", val: "Adana Bilim ve Teknoloji Ünv., İsmail Hazar İlkokulu, YDV Yediveren" },
    ],
    faqs: [],
  },
  {
    path: "/projeler/otel-turizm-projeleri",
    title: "Otel & Turizm Asansör Referansları | Stil Asansör Adana",
    description:
      "Royalton Hotel, Taşköprü Otel, Sürmeli Otel ve Airport Otel panoramik ve yolcu asansörü referansları.",
    keywords: "royalton hotel adana asansör, sürmeli otel panoramik asansör",
    geoRegion: "TR-01",
    geoPlacename: "Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [
      { name: "Referanslar", path: "/projeler" },
      { name: "Otel & Turizm", path: "/projeler/otel-turizm-projeleri" },
    ],
    h1: "Otel & Turizm Tesisleri (Royalton • Sürmeli • Taşköprü • Airport Otel)",
    summary:
      "Konaklama tesislerinde sessiz MRL konforu, Altın PVD / cam panoramik kabinler ve hızlı teknik servis desteği.",
    specsTitle: "Otel Referansları",
    specs: [{ label: "Oteller", val: "Royalton Hotel, Sürmeli Otel, Taşköprü Otel & Airport Otel" }],
    faqs: [],
  },
  {
    path: "/projeler/insaat-mutahhit-projeleri",
    title: "İnşaat & Müteahhit Referansları — As Güven & FSM | Stil Asansör",
    description:
      "As Güven İnşaat, Zirve İnşaat, FSM İnşaat ve Dallaroğlu İnşaat şantiyeleri için anahtar teslim yeni asansör montaj projeleri.",
    keywords: "as güven inşaat asansör, adana müteahhit asansör firması",
    geoRegion: "TR-01",
    geoPlacename: "Adana",
    geoPosition: "37.0422;35.2890",
    breadcrumbs: [
      { name: "Referanslar", path: "/projeler" },
      { name: "İnşaat & Müteahhit", path: "/projeler/insaat-mutahhit-projeleri" },
    ],
    h1: "İnşaat & Müteahhit Projeleri (As Güven • Zirve • FSM • Dallaroğlu)",
    summary:
      "Şantiye avan projesinden ilk denetimde yeşil etiket ve iskan tesciline kadar müteahhitlerin anahtar teslim çözüm ortağı.",
    specsTitle: "Müteahhit Partnerler",
    specs: [{ label: "Firmalar", val: "As Güven İnşaat, Zirve İnşaat, FSM İnşaat, Dallaroğlu İnşaat" }],
    faqs: [],
  },
];

function buildSemanticHTML(route) {
  const breadcrumbMarkup =
    route.breadcrumbs.length > 0
      ? `<nav aria-label="Breadcrumb" class="prerender-breadcrumb">
          <ol itemscope itemtype="https://schema.org/BreadcrumbList">
            <li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
              <a itemprop="item" href="/"><span itemprop="name">Ana Sayfa</span></a>
              <meta itemprop="position" content="1" />
            </li>
            ${route.breadcrumbs
              .map(
                (b, idx) => `
              <li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
                <span class="sep">/</span>
                <a itemprop="item" href="${b.path}"><span itemprop="name">${b.name}</span></a>
                <meta itemprop="position" content="${idx + 2}" />
              </li>`
              )
              .join("")}
          </ol>
        </nav>`
      : "";

  const specsMarkup =
    route.specs && route.specs.length > 0
      ? `<section class="prerender-specs">
          <h2>${route.specsTitle || "Teknik Özellikler ve Performans Parametreleri"}</h2>
          <table class="prerender-table">
            <thead>
              <tr><th>Kriter / Parametre</th><th>Değer / Standart</th></tr>
            </thead>
            <tbody>
              ${route.specs
                .map((s) => `<tr><td><strong>${s.label}</strong></td><td>${s.val}</td></tr>`)
                .join("")}
            </tbody>
          </table>
        </section>`
      : "";

  const faqsMarkup =
    route.faqs && route.faqs.length > 0
      ? `<section class="prerender-faqs">
          <h2>Sıkça Sorulan Sorular (SSS)</h2>
          <div class="faq-list">
            ${route.faqs
              .map(
                (f) => `<details class="faq-item">
                  <summary><strong>${f.q}</strong></summary>
                  <p>${f.a}</p>
                </details>`
              )
              .join("")}
          </div>
        </section>`
      : "";

  const geoHubMarkup =
    route.path === "/rehber" && GEO_QUESTIONS.length > 0
      ? `<section id="geo-soru-cevap-havuzu" class="prerender-geo-hub" style="margin-top:2.5rem;">
          <h2>Asansör Kurulum, Bakım ve Yeşil Etiket Bilgi Bankası (${GEO_QUESTIONS.length} Soru)</h2>
          <div class="geo-qa-list">
            ${GEO_QUESTIONS.map(
              (entry) => `<article id="${escapeHtml(entry.id)}" style="padding:1rem 0;border-bottom:1px solid #e2e8f0;">
                <span style="font-size:0.75rem;color:#0369a1;font-weight:700;">${escapeHtml(entry.category)} • #${escapeHtml(entry.id)}</span>
                <h3 style="margin:0.35rem 0;font-size:1.05rem;color:#0f172a;">${escapeHtml(entry.question)}</h3>
                <p style="margin:0.25rem 0 0.5rem;color:#334155;">${escapeHtml(entry.answer)}</p>
                <a href="${escapeHtml(entry.targetUrl)}" style="font-size:0.875rem;color:#0369a1;font-weight:600;text-decoration:none;">${escapeHtml(entry.targetLabel)} →</a>
              </article>`
            ).join("")}
          </div>
        </section>`
      : "";

  return `
    <header class="prerender-header" style="background:#040f26;color:#ffffff;padding:1.25rem 2rem;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1e293b;">
      <a href="/" style="color:#ffffff;text-decoration:none;font-size:1.55rem;font-weight:800;letter-spacing:-0.03em;display:inline-flex;align-items:center;gap:0.55rem;">
        <img src="/favicon.svg" alt="Stil Asansör Logo" width="34" height="34" style="border-radius:7px;" />
        <span>STİL <span style="color:#009dff;">ASANSÖR</span></span>
      </a>
      <nav aria-label="Ana Menü" style="display:flex;gap:1.5rem;font-size:0.925rem;">
        <a href="/" style="color:#cbd5e1;text-decoration:none;">Ana Sayfa</a>
        <a href="/hizmetler" style="color:#cbd5e1;text-decoration:none;">Hizmetlerimiz</a>
        <a href="/projeler" style="color:#cbd5e1;text-decoration:none;">Referanslar</a>
        <a href="/hakkimizda" style="color:#cbd5e1;text-decoration:none;">Kurumsal</a>
        <a href="/iletisim" style="color:#cbd5e1;text-decoration:none;">İletişim</a>
        <a href="/hesaplama" style="color:#38bdf8;text-decoration:none;font-weight:600;">Keşif &amp; Bakım Robotu</a>
      </nav>
    </header>

    <main class="prerender-main" style="max-width:1200px;margin:0 auto;padding:3rem 1.5rem;font-family:'Inter','Plus Jakarta Sans',system-ui,-apple-system,sans-serif;color:#1e293b;line-height:1.6;">
      ${breadcrumbMarkup}

      <article>
        <header style="margin-bottom:2.5rem;">
          <span style="display:inline-block;padding:0.35rem 0.85rem;background:#e0f2fe;color:#0369a1;border-radius:9999px;font-size:0.75rem;font-weight:bold;text-transform:uppercase;margin-bottom:0.75rem;">
            Stil Asansör • TS EN 81-20 &amp; Teknik Servis
          </span>
          <h1 style="font-size:2.25rem;font-weight:800;color:#0f172a;letter-spacing:-0.03em;margin-top:0.25rem;line-height:1.2;">
            ${route.h1}
          </h1>
          <p class="geo-summary" style="font-size:1.15rem;color:#475569;margin-top:1rem;max-width:900px;">
            ${route.summary}
          </p>
        </header>

        ${specsMarkup}

        ${faqsMarkup}

        ${geoHubMarkup}

        ${buildRelatedLinksMarkup(route)}
      </article>

      <section class="prerender-cta" style="margin-top:3.5rem;padding:2.5rem;background:#0f172a;border-radius:1rem;color:#ffffff;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:1.5rem;">
        <div>
          <h3 style="font-size:1.5rem;font-weight:700;margin-bottom:0.5rem;color:#ffffff;">Ücretsiz Kuyu Keşfi &amp; Bakım Teklifi Alın</h3>
          <p style="color:#94a3b8;font-size:0.95rem;margin:0;">Sabit Hat: +90 (322) 224 16 16 veya WhatsApp: 0544 675 16 51</p>
        </div>
        <div style="display:flex;gap:1rem;flex-wrap:wrap;">
          <a href="/hesaplama" style="display:inline-block;padding:0.85rem 1.5rem;background:#0284c7;color:#ffffff;text-decoration:none;border-radius:0.5rem;font-weight:700;">
            Online Keşif Robotu
          </a>
          <a href="https://wa.me/905446751651" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:0.85rem 1.5rem;background:#10b981;color:#ffffff;text-decoration:none;border-radius:0.5rem;font-weight:700;">
            WhatsApp: 0544 675 16 51
          </a>
        </div>
      </section>
    </main>

    <footer class="prerender-footer" style="background:#040f26;color:#94a3b8;padding:3rem 2rem;border-top:1px solid #1e293b;margin-top:4rem;font-family:'Inter','Plus Jakarta Sans',system-ui,-apple-system,sans-serif;font-size:0.875rem;">
      <div style="max-width:1200px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:2rem;">
        <div>
          <strong style="color:#ffffff;font-size:1.1rem;display:block;margin-bottom:0.75rem;">STİL ASANSÖR</strong>
          <p style="margin:0.25rem 0;">Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana</p>
          <p style="margin:0.25rem 0;">Merkez Tel: +90 (322) 224 16 16 • WhatsApp: +90 544 675 16 51</p>
          <p style="margin:0.25rem 0;">E-Posta: info@stilasansor.com.tr</p>
        </div>
        <div>
          <strong style="color:#ffffff;display:block;margin-bottom:0.75rem;">Sistem &amp; Servislerimiz</strong>
          <p style="margin:0.25rem 0;"><a href="/urunler/insan-asansorleri" style="color:#38bdf8;text-decoration:none;">İnsan (Yolcu) Asansörleri</a></p>
          <p style="margin:0.25rem 0;"><a href="/urunler/yuk-asansorleri" style="color:#38bdf8;text-decoration:none;">Yük &amp; Araç Asansörleri</a></p>
          <p style="margin:0.25rem 0;"><a href="/urunler/panoramik-asansorler" style="color:#38bdf8;text-decoration:none;">Panoramik Cam Asansörler</a></p>
          <p style="margin:0.25rem 0;"><a href="/urunler/sedye-asansorleri" style="color:#38bdf8;text-decoration:none;">Hastane &amp; Sedye Asansörleri</a></p>
          <p style="margin:0.25rem 0;"><a href="/urunler/bakim-ariza-servisi" style="color:#38bdf8;text-decoration:none;">Periyodik Bakım &amp; Arıza</a></p>
          <p style="margin:0.25rem 0;"><a href="/urunler/revizyon-modernizasyon" style="color:#38bdf8;text-decoration:none;">Yeşil Etiket Revizyon</a></p>
        </div>
        <div>
          <strong style="color:#ffffff;display:block;margin-bottom:0.75rem;">Kurumsal &amp; Bilgi Merkezi</strong>
          <p style="margin:0.25rem 0;"><a href="/hakkimizda" style="color:#38bdf8;text-decoration:none;">Hakkımızda / Kurumsal</a></p>
          <p style="margin:0.25rem 0;"><a href="/uretim-teknolojisi" style="color:#38bdf8;text-decoration:none;">Mühendislik &amp; Teknoloji</a></p>
          <p style="margin:0.25rem 0;"><a href="/rehber" style="color:#38bdf8;text-decoration:none;">Mevzuat &amp; Kuyu Rehberi</a></p>
          <p style="margin:0.25rem 0;"><a href="/hesaplama" style="color:#38bdf8;text-decoration:none;">Online Keşif Robotu</a></p>
          <p style="margin:0.25rem 0;"><a href="/siparis-takip" style="color:#38bdf8;text-decoration:none;">Canlı Montaj &amp; Servis Takibi</a></p>
        </div>
        <div>
          <strong style="color:#ffffff;display:block;margin-bottom:0.75rem;">Hizmet Bölgelerimiz</strong>
          <p style="margin:0.25rem 0;"><a href="/bolgeler/adana-asansor-firmasi" style="color:#38bdf8;text-decoration:none;">Adana Merkez (Çukurova / Seyhan)</a></p>
          <p style="margin:0.25rem 0;"><a href="/bolgeler/mersin-asansor-bakim" style="color:#38bdf8;text-decoration:none;">Mersin &amp; Tarsus Bakım</a></p>
          <p style="margin:0.25rem 0;"><a href="/bolgeler/osmaniye-asansor-montaj" style="color:#38bdf8;text-decoration:none;">Osmaniye &amp; Kadirli Montaj</a></p>
          <p style="margin:0.25rem 0;"><a href="/bolgeler/hatay-asansor-revizyon" style="color:#38bdf8;text-decoration:none;">Hatay &amp; İskenderun Revizyon</a></p>
          <p style="margin:0.25rem 0;"><a href="/bolgeler/gaziantep-asansor-servisi" style="color:#38bdf8;text-decoration:none;">Gaziantep &amp; Başpınar OSB</a></p>
          <p style="margin:0.25rem 0;"><a href="/bolgeler" style="color:#38bdf8;text-decoration:none;">Tüm Hizmet İllerimiz →</a></p>
        </div>
      </div>
    </footer>
  `;
}

function getRelatedLinks(route) {
  if (route.path.startsWith("/urunler/")) {
    return [
      { href: "/hesaplama", label: "Online Keşif & Teklif Hesaplama" },
      { href: "/rehber", label: "Kuyu Ölçüleri & Etiket Rehberi" },
      { href: "/hizmetler", label: "Tüm Asansör Sistemleri" },
      { href: "/bolgeler/adana-asansor-firmasi", label: "Adana Asansör Hizmetleri" },
      { href: "/projeler", label: "300+ Referans Projeler" },
    ];
  }
  if (route.path.startsWith("/bolgeler/")) {
    return [
      { href: "/urunler/insan-asansorleri", label: "İnsan (Yolcu) Asansörleri" },
      { href: "/urunler/yuk-asansorleri", label: "Yük & Araç Asansörleri" },
      { href: "/urunler/bakim-ariza-servisi", label: "Periyodik Bakım & Arıza Servisi" },
      { href: "/urunler/revizyon-modernizasyon", label: "Yeşil Etiket Revizyon" },
      { href: "/bolgeler", label: "7 İl Hizmet Ağımız" },
    ];
  }
  return [
    { href: "/hizmetler", label: "Asansör Sistemleri & Bakım" },
    { href: "/bolgeler", label: "7 İl Hizmet Ağımız" },
    { href: "/rehber", label: "Mevzuat & 105+ GEO Rehberi" },
    { href: "/hesaplama", label: "Online Keşif & Teklif Robotu" },
    { href: "/projeler", label: "Referans Projeler" },
  ];
}

function buildRelatedLinksMarkup(route) {
  const links = getRelatedLinks(route).filter((l) => l.href !== route.path);
  const geoHubMarkup =
    route.path === "/rehber" && GEO_QUESTIONS.length > 0
      ? `<section id="geo-soru-cevap-havuzu" class="prerender-geo-hub" style="margin-top:2.5rem;">
          <h2>Asansör Kurulum, Bakım ve Yeşil Etiket Bilgi Bankası (${GEO_QUESTIONS.length} Soru)</h2>
          <div class="geo-qa-list">
            ${GEO_QUESTIONS.map(
              (entry) => `<article id="${escapeHtml(entry.id)}" style="padding:1rem 0;border-bottom:1px solid #e2e8f0;">
                <span style="font-size:0.75rem;color:#0369a1;font-weight:700;">${escapeHtml(entry.category)} • #${escapeHtml(entry.id)}</span>
                <h3 style="margin:0.35rem 0;font-size:1.05rem;color:#0f172a;">${escapeHtml(entry.question)}</h3>
                <p style="margin:0.25rem 0 0.5rem;color:#334155;">${escapeHtml(entry.answer)}</p>
                <a href="${escapeHtml(entry.targetUrl)}" style="font-size:0.875rem;color:#0369a1;font-weight:600;text-decoration:none;">${escapeHtml(entry.targetLabel)} →</a>
              </article>`
            ).join("")}
          </div>
        </section>`
      : "";

  return `<nav aria-label="İlgili Sayfalar" class="prerender-related" style="margin-top:2.5rem;padding-top:1.5rem;border-top:1px solid #e2e8f0;">
    <h2 style="font-size:1.15rem;font-weight:700;color:#0f172a;margin-bottom:0.85rem;">İlgili Sayfalar ve Hızlı Bağlantılar</h2>
    <ul style="list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:0.65rem;">
      ${links
        .map(
          (l) =>
            `<li><a href="${l.href}" style="display:inline-block;padding:0.45rem 0.9rem;border:1px solid #cbd5e1;border-radius:9999px;color:#0369a1;text-decoration:none;font-size:0.875rem;font-weight:600;background:#f8fafc;">${l.label}</a></li>`
        )
        .join("")}
    </ul>
  </nav>`;
}

function buildJSONLDSchemas(route) {
  const canonicalUrl = `${BASE_URL}${route.path === "/" ? "/" : route.path}`;
  const pageType =
    route.path === "/hizmetler" || route.path === "/bolgeler" || route.path === "/projeler"
      ? "CollectionPage"
      : route.path === "/hakkimizda"
      ? "AboutPage"
      : route.path === "/iletisim"
      ? "ContactPage"
      : route.path === "/rehber"
      ? "TechArticle"
      : "WebPage";

  const schemas = [
    {
      "@type": "WebSite",
      "@id": `${BASE_URL}/#website`,
      url: `${BASE_URL}/`,
      name: "Stil Asansör — Adana Asansör Kurulum, Bakım ve Revizyon Merkezi",
      inLanguage: ["tr", "en", "ar"],
      publisher: { "@id": `${BASE_URL}/#organization` },
      potentialAction: {
        "@type": "ViewAction",
        name: "Online Asansör Keşif & Bakım Yapılandırıcı",
        target: `${BASE_URL}/hesaplama`,
      },
    },
    ORGANIZATION_BASE_SCHEMA,
    {
      "@type": pageType,
      "@id": `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: route.title,
      ...(pageType === "TechArticle"
        ? {
            headline: route.h1,
            author: { "@id": `${BASE_URL}/#organization` },
            publisher: { "@id": `${BASE_URL}/#organization` },
            image: DEFAULT_IMAGE,
          }
        : {}),
      description: route.description,
      dateModified: LAST_MODIFIED_DATE,
      inLanguage: "tr",
      isPartOf: { "@id": `${BASE_URL}/#website` },
      about: { "@id": `${BASE_URL}/#organization` },
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: ["h1", ".geo-summary", ".prerender-specs", ".prerender-faqs"],
      },
    },
  ];

  if (route.path === "/hizmetler") {
    schemas.push({
      "@type": "ItemList",
      name: "Stil Asansör Sistem ve Servis Listesi",
      itemListElement: ROUTES.filter((r) => r.path.startsWith("/urunler/")).map((r, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: r.h1,
        url: `${BASE_URL}${r.path}`,
      })),
    });
  } else if (route.path === "/bolgeler") {
    schemas.push({
      "@type": "ItemList",
      name: "Stil Asansör 7 İl Hizmet Ağı",
      itemListElement: ROUTES.filter((r) => r.path.startsWith("/bolgeler/")).map((r, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: r.h1,
        url: `${BASE_URL}${r.path}`,
      })),
    });
  } else if (route.path === "/projeler") {
    schemas.push({
      "@type": "ItemList",
      name: "Stil Asansör Referans Sektörleri",
      itemListElement: ROUTES.filter((r) => r.path.startsWith("/projeler/")).map((r, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: r.h1,
        url: `${BASE_URL}${r.path}`,
      })),
    });
  }

  if (route.breadcrumbs && route.breadcrumbs.length > 0) {
    schemas.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: `${BASE_URL}/` },
        ...route.breadcrumbs.map((b, idx) => ({
          "@type": "ListItem",
          position: idx + 2,
          name: b.name,
          item: `${BASE_URL}${b.path}`,
        })),
      ],
    });
  }

  if (route.path === "/hesaplama") {
    schemas.push({
      "@type": "HowTo",
      name: "Asansör Kurulumu ve Aylık Bakım Teklifi Nasıl Alınır?",
      description:
        "Stil Asansör keşif yapılandırıcı üzerinden durak ve kapasite seçimi ile hızlı teklif alma adımları.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Hizmet ve Kapasite Seçimi",
          text: "Yolcu, panoramik, sedye, yük veya bakım kategorisi ile durak ve kilo kapasitesini seçin.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Kabin Kaplama Tercihi",
          text: "12 farklı paslanmaz İnox, Titanyum PVD, cam veya ahşap kabin tasarımından birini seçin.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Anında Keşif Talebi",
          text: "Oluşturulan kuyu/bakım özetini 0544 675 16 51 WhatsApp hattımıza ileterek ücretsiz keşif planlayın.",
        },
      ],
    });
  }

  if (route.path.startsWith("/urunler/") || route.path.startsWith("/bolgeler/")) {
    schemas.push(
      buildPrerenderServiceSchema({
        name: route.h1,
        description: route.description,
        category: route.h1,
        url: canonicalUrl,
      })
    );
  }

  const combinedFaqs =
    route.path === "/rehber" && GEO_QUESTIONS.length > 0
      ? [
          ...(route.faqs || []),
          ...GEO_QUESTIONS.map((q) => ({ q: q.question, a: q.answer })),
        ]
      : route.faqs || [];

  if (combinedFaqs.length > 0) {
    schemas.push({
      "@type": "FAQPage",
      inLanguage: "tr",
      mainEntity: combinedFaqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }

  return JSON.stringify({ "@context": "https://schema.org", "@graph": schemas }, null, 2);
}

async function main() {
  console.log("======================================================");
  console.log("⚡ Stil Asansör - SEO & GEO Prerender Engine Çalışıyor");
  console.log("======================================================");

  const templatePath = path.join(distDir, "index.html");
  if (!fs.existsSync(templatePath)) {
    console.error(`[Prerender HATA] dist/index.html bulunamadı! Önce 'vite build' çalıştırın.`);
    process.exit(1);
  }

  const baseHtml = fs.readFileSync(templatePath, "utf-8");
  let generatedCount = 0;

  for (const route of ROUTES) {
    const canonicalUrl = `${BASE_URL}${route.path === "/" ? "/" : route.path}`;
    const semanticBody = buildSemanticHTML(route);
    const jsonLdContent = buildJSONLDSchemas(route);

    let html = baseHtml;

    const escapedTitle = route.title.replace(/"/g, "&quot;");
    const escapedDesc = route.description.replace(/"/g, "&quot;");
    const escapedKeywords = route.keywords.replace(/"/g, "&quot;");
    const escapedAlt = `${route.h1} — Stil Asansör`.replace(/"/g, "&quot;");

    html = html.replace(/<title>.*?<\/title>/s, `<title>${route.title}</title>`);
    html = html.replace(
      /<meta\s+name=["']description["']\s+content=(?:"[^"]*"|'[^']*')\s*\/?>/i,
      `<meta name="description" content="${escapedDesc}" />`
    );
    html = html.replace(
      /<meta\s+name=["']keywords["']\s+content=(?:"[^"]*"|'[^']*')\s*\/?>/i,
      `<meta name="keywords" content="${escapedKeywords}" />`
    );
    html = html.replace(
      /<link\s+rel=["']canonical["']\s+href=(?:"[^"]*"|'[^']*')\s*\/?>/i,
      `<link rel="canonical" href="${canonicalUrl}" />`
    );
    html = html.replace(
      /<link\s+rel=["']alternate["']\s+hreflang=["']x-default["']\s+href=(?:"[^"]*"|'[^']*')\s*\/?>/i,
      `<link rel="alternate" hreflang="x-default" href="${canonicalUrl}" />`
    );
    html = html.replace(
      /<link\s+rel=["']alternate["']\s+hreflang=["']tr["']\s+href=(?:"[^"]*"|'[^']*')\s*\/?>/i,
      `<link rel="alternate" hreflang="tr" href="${canonicalUrl}" />`
    );
    html = html.replace(
      /<link\s+rel=["']alternate["']\s+hreflang=["']en["']\s+href=(?:"[^"]*"|'[^']*')\s*\/?>/i,
      `<link rel="alternate" hreflang="en" href="${canonicalUrl}?lang=en" />`
    );
    html = html.replace(
      /<link\s+rel=["']alternate["']\s+hreflang=["']ar["']\s+href=(?:"[^"]*"|'[^']*')\s*\/?>/i,
      `<link rel="alternate" hreflang="ar" href="${canonicalUrl}?lang=ar" />`
    );
    html = html.replace(
      /<meta\s+property=["']og:title["']\s+content=(?:"[^"]*"|'[^']*')\s*\/?>/i,
      `<meta property="og:title" content="${escapedTitle}" />`
    );
    html = html.replace(
      /<meta\s+property=["']og:description["']\s+content=(?:"[^"]*"|'[^']*')\s*\/?>/i,
      `<meta property="og:description" content="${escapedDesc}" />`
    );
    html = html.replace(
      /<meta\s+property=["']og:url["']\s+content=(?:"[^"]*"|'[^']*')\s*\/?>/i,
      `<meta property="og:url" content="${canonicalUrl}" />`
    );
    html = html.replace(
      /<meta\s+property=["']og:image:alt["']\s+content=(?:"[^"]*"|'[^']*')\s*\/?>/i,
      `<meta property="og:image:alt" content="${escapedAlt}" />`
    );
    html = html.replace(
      /<meta\s+name=["']twitter:url["']\s+content=(?:"[^"]*"|'[^']*')\s*\/?>/i,
      `<meta name="twitter:url" content="${canonicalUrl}" />`
    );
    html = html.replace(
      /<meta\s+name=["']twitter:title["']\s+content=(?:"[^"]*"|'[^']*')\s*\/?>/i,
      `<meta name="twitter:title" content="${escapedTitle}" />`
    );
    html = html.replace(
      /<meta\s+name=["']twitter:description["']\s+content=(?:"[^"]*"|'[^']*')\s*\/?>/i,
      `<meta name="twitter:description" content="${escapedDesc}" />`
    );
    html = html.replace(
      /<meta\s+name=["']twitter:image:alt["']\s+content=(?:"[^"]*"|'[^']*')\s*\/?>/i,
      `<meta name="twitter:image:alt" content="${escapedAlt}" />`
    );

    if (route.geoRegion) {
      html = html.replace(
        /<meta\s+name=["']geo.region["']\s+content=["'].*?["']\s*\/?>/i,
        `<meta name="geo.region" content="${route.geoRegion}" />`
      );
    }
    if (route.geoPlacename) {
      html = html.replace(
        /<meta\s+name=["']geo.placename["']\s+content=["'].*?["']\s*\/?>/i,
        `<meta name="geo.placename" content="${route.geoPlacename}" />`
      );
    }
    if (route.geoPosition) {
      html = html.replace(
        /<meta\s+name=["']geo.position["']\s+content=["'].*?["']\s*\/?>/i,
        `<meta name="geo.position" content="${route.geoPosition}" />`
      );
      html = html.replace(
        /<meta\s+name=["']ICBM["']\s+content=["'].*?["']\s*\/?>/i,
        `<meta name="ICBM" content="${route.geoPosition.replace(";", ", ")}" />`
      );
    }

    const extraVerifyTags = [
      process.env.VITE_GSC_VERIFICATION
        ? `<meta name="google-site-verification" content="${process.env.VITE_GSC_VERIFICATION}" />`
        : "",
      process.env.VITE_BING_VERIFICATION
        ? `<meta name="msvalidate.01" content="${process.env.VITE_BING_VERIFICATION}" />`
        : "",
      process.env.VITE_YANDEX_VERIFICATION
        ? `<meta name="yandex-verification" content="${process.env.VITE_YANDEX_VERIFICATION}" />`
        : "",
    ]
      .filter(Boolean)
      .join("\n    ");
    const jsonLdTag = `\n    ${extraVerifyTags ? `${extraVerifyTags}\n    ` : ""}<script type="application/ld+json" id="static-prerender-jsonld">\n${jsonLdContent}\n    </script>\n  </head>`;
    html = html.replace("</head>", jsonLdTag);
    html = html.replace('<div id="root"></div>', `<div id="root">${semanticBody}</div>`);

    let targetFilePath;
    if (route.path === "/") {
      targetFilePath = path.join(distDir, "index.html");
    } else {
      const targetDir = path.join(distDir, ...route.path.split("/").filter(Boolean));
      fs.mkdirSync(targetDir, { recursive: true });
      targetFilePath = path.join(targetDir, "index.html");
    }

    fs.writeFileSync(targetFilePath, html, "utf-8");
    generatedCount++;
    console.log(`✓ [Prerender] ${route.path.padEnd(42)} -> ${path.relative(distDir, targetFilePath)}`);
  }

  // Generate explicit noindex static entry for /admin
  {
    const adminDir = path.join(distDir, "admin");
    fs.mkdirSync(adminDir, { recursive: true });
    let adminHtml = stripIndexSignals(baseHtml)
      .replace(/<title>.*?<\/title>/s, `<title>Yönetici &amp; ERP Portalı | Stil Asansör</title>`)
      .replace(
        /<meta\s+name=["']robots["']\s+content=(?:"[^"]*"|'[^']*')\s*\/?>/i,
        `<meta name="robots" content="noindex, nofollow, noarchive" />`
      );
    fs.writeFileSync(path.join(adminDir, "index.html"), adminHtml, "utf-8");
    generatedCount++;
    console.log(`✓ [Prerender] ${"/admin".padEnd(42)} -> admin/index.html (noindex, canonicalsız)`);
  }

  // Generate genuine HTTP 404 static document
  {
    const notFoundSemantic = `
      <main style="max-width:760px;margin:5rem auto;padding:2.5rem;font-family:'Inter','Plus Jakarta Sans',system-ui,sans-serif;text-align:center;color:#0f172a;">
        <div style="font-size:4rem;font-weight:900;color:#0284c7;line-height:1;">404</div>
        <h1 style="font-size:1.75rem;font-weight:800;margin-top:0.75rem;">Aradığınız Sayfa Bulunamadı</h1>
        <p style="color:#475569;margin-top:0.75rem;line-height:1.6;">
          Talep ettiğiniz adres taşınmış, silinmiş veya hatalı yazılmış olabilir. Stil Asansör Adana ana sayfasına veya hizmetlerimize geçebilirsiniz.
        </p>
        <div style="margin-top:1.75rem;display:flex;gap:0.75rem;justify-content:center;flex-wrap:wrap;">
          <a href="/" style="padding:0.75rem 1.5rem;background:#0284c7;color:#ffffff;text-decoration:none;border-radius:9999px;font-weight:700;">Ana Sayfaya Dön</a>
          <a href="/hizmetler" style="padding:0.75rem 1.5rem;border:1px solid #cbd5e1;color:#0f172a;text-decoration:none;border-radius:9999px;font-weight:700;">Hizmetlerimiz</a>
          <a href="/hesaplama" style="padding:0.75rem 1.5rem;border:1px solid #cbd5e1;color:#0f172a;text-decoration:none;border-radius:9999px;font-weight:700;">Keşif &amp; Bakım Robotu</a>
        </div>
      </main>`;
    let notFoundHtml = stripIndexSignals(baseHtml)
      .replace(/<title>.*?<\/title>/s, `<title>Sayfa Bulunamadı (404) | Stil Asansör Adana</title>`)
      .replace(
        /<meta\s+name=["']description["']\s+content=(?:"[^"]*"|'[^']*')\s*\/?>/i,
        `<meta name="description" content="Aradığınız sayfa Stil Asansör web sitesinde bulunamadı (HTTP 404)." />`
      )
      .replace(
        /<meta\s+name=["']robots["']\s+content=(?:"[^"]*"|'[^']*')\s*\/?>/i,
        `<meta name="robots" content="noindex, nofollow" />`
      )
      .replace('<div id="root"></div>', `<div id="root">${notFoundSemantic}</div>`);
    fs.writeFileSync(path.join(distDir, "404.html"), notFoundHtml, "utf-8");
    generatedCount++;
    console.log(`✓ [Prerender] ${"/404.html".padEnd(42)} -> 404.html (genuine 404, noindex, canonicalsız)`);
  }

  console.log("======================================================");
  console.log(`🎉 Başarılı: Toplam ${generatedCount} sayfa statik SEO/GEO HTML olarak üretildi!`);
  console.log("======================================================");
  return generatedCount;
}

export { main, ROUTES, BASE_URL };

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  main().catch((err) => {
    console.error("[Prerender Hata]:", err);
    process.exit(1);
  });
}
