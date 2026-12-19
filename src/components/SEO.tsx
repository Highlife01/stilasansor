import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { SupportedLanguageCode, isSupportedLanguage } from "@/i18n/languages";

export interface FAQItem {
  question: string;
  answer: string;
}

interface SEOProps {
  title: string;
  description: string;
  canonicalPath?: string;
  keywords?: string[];
  ogType?: "website" | "article" | "product";
  ogImage?: string;
  ogImageAlt?: string;
  faqs?: FAQItem[];
  schemaType?:
    | "LocalBusiness"
    | "Organization"
    | "Service"
    | "Product"
    | "Article"
    | "CollectionPage"
    | "AboutPage"
    | "ContactPage"
    | "TechArticle";
  serviceName?: string;
  breadcrumbs?: { name: string; path: string }[];
  noindex?: boolean;
  geoPlacename?: string;
  geoRegion?: string;
  geoPosition?: string;
}

const BASE_URL = "https://www.stilasansor.com.tr";
const DEFAULT_IMAGE = `${BASE_URL}/assets/stilasansor-hero.jpg`;
const COMPANY_NAME = "Stil Asansör — Adana Asansör Kurulum, Bakım & Revizyon";
const LAST_MODIFIED_DATE = "2026-12-19";

const DNS_GOOGLE_VERIFICATION_FALLBACK = "";

export const SEO_LANGUAGES: readonly SupportedLanguageCode[] = ["tr", "en", "ar"] as const;

const OG_LOCALE_MAP: Record<SupportedLanguageCode, string> = {
  tr: "tr_TR",
  en: "en_US",
  ar: "ar_SA",
};

const LOCALIZED_PAGE_META: Record<
  string,
  {
    en: { title: string; description: string };
    ar: { title: string; description: string };
  }
> = {
  "/": {
    en: {
      title: "Stil Asansör | Adana Elevator Installation, Maintenance & Modernization",
      description:
        "Stil Asansör (Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana) has delivered EN 81-20 passenger, panoramic, hospital stretcher, freight and villa elevators plus TSE HYB periodic maintenance and green-tag modernization since 1972.",
    },
    ar: {
      title: "ستيل للمصاعد (Stil Asansör) | تركيب وصيانة وتحديث المصاعد في أضنة",
      description:
        "شركة ستيل للمصاعد في تشوكوروفا / أضنة — جذور هندسية ممتدة منذ عام 1972 في تركيب مصاعد الركاب والبانوراما والمستشفيات والبضائع والفلل مع عقود صيانة شهرية معتمدة.",
    },
  },
  "/hizmetler": {
    en: {
      title: "Elevator Systems, Periodic Maintenance & Modernization | Stil Asansör Adana",
      description:
        "Explore Stil Asansör's complete vertical mobility lineup: MRL gearless passenger elevators, hydraulic freight lifts, glass panoramic cabins, stretcher lifts, villa homelifts and CE modernization.",
    },
    ar: {
      title: "أنظمة المصاعد وخدمات الصيانة والتحديث | ستيل للمصاعد أضنة",
      description:
        "تصفح جميع أنظمة مصاعد ستيل: مصاعد الركاب بدون غرفة ماكينة، مصاعد البضائع الثقيلة، المصاعد البانورامية، مصاعد المستشفيات، مصاعد الفلل وخدمات التحديث.",
    },
  },
  "/hesaplama": {
    en: {
      title: "Online Elevator Exploration & Monthly Maintenance Configurator | Stil Asansör",
      description:
        "Select elevator type, passenger capacity, number of stops, drive technology and cabin finish to receive an engineering exploration & pricing estimate on WhatsApp.",
    },
    ar: {
      title: "حاسبة عرض سعر تركيب وصيانة المصاعد | ستيل للمصاعد أضنة",
      description:
        "اختر نوع المصعد وعدد الطوابق والحمولة وتصميم الكابينة للحصول على تقدير هندسي وعرض سعر فوري عبر واتساب.",
    },
  },
  "/urunler/insan-asansorleri": {
    en: {
      title: "MRL Gearless Passenger Elevators (4–21 Persons) | Stil Asansör Adana",
      description:
        "Quiet VVVF gearless passenger elevators compliant with EN 81-20 & EN 81-50 for residential complexes and commercial plazas in Adana & Çukurova.",
    },
    ar: {
      title: "مصاعد الركاب بدون غرفة ماكينة (MRL) | ستيل للمصاعد أضنة",
      description:
        "مصاعد ركاب هادئة وموفرة للطاقة بتقنية VVVF متوافقة مع معايير EN 81-20 للمجمعات السكنية والأبراج.",
    },
  },
  "/urunler/yuk-asansorleri": {
    en: {
      title: "Heavy-Duty Freight & Car Elevators (1000–10000 kg) | Stil Asansör Adana",
      description:
        "Industrial hydraulic and traction freight lifts, vehicle elevators and factory cargo hoists engineered for continuous heavy operation.",
    },
    ar: {
      title: "مصاعد البضائع والسيارات الثقيلة (1000-10000 كغ) | ستيل للمصاعد أضنة",
      description:
        "مصاعد نقل البضائع والسيارات الهيدروليكية والكهربائية المصممة للمصانع والمستودعات والمراكز التجارية.",
    },
  },
  "/urunler/panoramik-asansorler": {
    en: {
      title: "Glass Panoramic Elevators for Malls, Hotels & Plazas | Stil Asansör Adana",
      description:
        "Custom 180° & 360° laminated safety glass panoramic cabins with architectural LED illumination and silent VVVF travel.",
    },
    ar: {
      title: "المصاعد البانورامية الزجاجية للمولات والفنادق | ستيل للمصاعد أضنة",
      description:
        "كبائن مصاعد بانورامية من الزجاج المصفح الآمن بزاوية 180 و 360 درجة وإضاءة معمارية فاخرة.",
    },
  },
  "/urunler/sedye-asansorleri": {
    en: {
      title: "Hospital Stretcher & Hygienic Bed Elevators | Stil Asansör Adana",
      description:
        "AISI 304 antibacterial stainless steel stretcher elevators with millimetric floor leveling, UPS emergency evacuation and VVVF comfort.",
    },
    ar: {
      title: "مصاعد المستشفيات والأسرة الطبية المضادة للبكتيريا | ستيل للمصاعد أضنة",
      description:
        "مصاعد طبية مجهزة بأبواب واسعة وفولاذ مقاوم للصدأ AISI 304 وتوقف دقيق على مستوى الطابق.",
    },
  },
  "/urunler/villa-engelli-asansorleri": {
    en: {
      title: "Villa Homelifts & Accessible PRM Platform Elevators | Stil Asansör Adana",
      description:
        "Compact low-pit / low-headroom villa elevators and EN 81-70 accessible barrier-free lifts operating smoothly on 220V/380V power.",
    },
    ar: {
      title: "مصاعد الفلل وذوي الاحتياجات الخاصة | ستيل للمصاعد أضنة",
      description:
        "مصاعد فلل مدمجة بدون حفرة عميقة ومصاعد مطابقة لمعايير الوصول السهل EN 81-70.",
    },
  },
  "/urunler/bakim-ariza-servisi": {
    en: {
      title: "Periodic Elevator Maintenance & Rapid Repair Service | Stil Asansör Adana",
      description:
        "TSE HYB certified monthly periodic elevator maintenance and rapid emergency rescue teams across Adana, Çukurova, Seyhan, Yüreğir and Sarıçam.",
    },
    ar: {
      title: "الصيانة الدورية وخدمة إصلاح الأعطال السريعة | ستيل للمصاعد أضنة",
      description:
        "عقود صيانة شهرية معتمدة TSE HYB وتدخل فني سريع للأعطال وحالات التوقف في أضنة والمناطق المجاورة.",
    },
  },
  "/urunler/revizyon-modernizasyon": {
    en: {
      title: "Green-Tag Elevator Modernization & EN 81-80 Safety Upgrades | Stil Asansör",
      description:
        "Turn red and yellow municipal inspection tags into green tags with compliant doors, VVVF control panels, speed governors and modern cabins.",
    },
    ar: {
      title: "تحديث وتجديد المصاعد وتحويل البطاقة الحمراء إلى الخضراء | ستيل للمصاعد",
      description:
        "تأهيل المصاعد القديمة وتحديث لوحات التحكم والأبواب الأوتوماتيكية للحصول على شهادة الفحص الدورية الخضراء.",
    },
  },
  "/iletisim": {
    en: {
      title: "Contact & Free Technical Survey | Stil Asansör Çukurova / Adana",
      description:
        "Visit Stil Asansör at Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana, call +90 (322) 224 16 16 or message +90 544 675 16 51 on WhatsApp for free shaft inspection.",
    },
    ar: {
      title: "اتصل بنا ومركز خدمة العملاء والطوارئ | ستيل للمصاعد أضنة",
      description:
        "تواصل مع ستيل للمصاعد في تشوكوروفا / أضنة عبر الهاتف 03222241616 أو واتساب 05446751651 لمعاينة مجانية.",
    },
  },
  "/bolgeler": {
    en: {
      title: "Service Regions: Adana, Mersin, Osmaniye, Hatay, Gaziantep, Kayseri & Niğde | Stil Asansör",
      description:
        "Regional elevator installation, TSE HYB periodic maintenance and EN 81-80 green-tag modernization across 7 provinces centered in Çukurova, Adana.",
    },
    ar: {
      title: "مناطق الخدمة: أضنة ومرسين وعثمانية وهاتاي وغازي عنتاب وقيصري ونيغدة | ستيل للمصاعد",
      description:
        "خدمات تركيب وصيانة وتحديث المصاعد في 7 ولايات تركية انطلاقاً من مركزنا في تشوكوروفا / أضنة.",
    },
  },
  "/rehber": {
    en: {
      title: "Elevator Shaft Dimensions, Inspection Tags & Standards Guide | Stil Asansör",
      description:
        "EN 81-20 & EN 81-80 elevator guide: 320–2000 kg shaft dimension matrix, red/yellow/blue/green inspection tag rules and 105+ engineering Q&As.",
    },
    ar: {
      title: "دليل مقاسات بئر المصعد وألوان البطاقات والمعايير الفنية | ستيل للمصاعد",
      description:
        "دليل شامل لمعايير EN 81-20 وEN 81-80، ومقاسات الآبار، ومعاني البطاقة الحمراء والصفراء والخضراء وأكثر من 105 أسئلة هندسية.",
    },
  },
  "/projeler": {
    en: {
      title: "Reference Projects — Residential, Hospitals, Schools, Hotels & Construction | Stil Asansör",
      description:
        "Explore 300+ elevator installation and maintenance references across residential complexes, hospitals, universities, hotels and contracting projects in Adana and surrounding provinces.",
    },
    ar: {
      title: "مشاريعنا المرجعية — المجمعات السكنية والمستشفيات والمدارس والفنادق | ستيل للمصاعد",
      description:
        "تعرف على أكثر من 300 مشروع مرجعي في تركيب وصيانة المصاعد للمجمعات السكنية والمستشفيات والجامعات والفنادق.",
    },
  },
  "/uretim-teknolojisi": {
    en: {
      title: "Elevator Engineering & Safety Technology | Stil Asansör Adana",
      description:
        "MRL gearless synchronous motors, VVVF drives, UCM A3 double brakes, UPS floor rescue and laser shaft alignment engineering standards.",
    },
    ar: {
      title: "تكنولوجيا الهندسة وسلامة المصاعد | ستيل للمصاعد أضنة",
      description:
        "محركات MRL بدون تروس، لوحات تحكم VVVF، فرامل أمان مزدوجة UCM A3، وأنظمة إنقاذ UPS عند انقطاع الكهرباء.",
    },
  },
  "/hakkimizda": {
    en: {
      title: "About Us | STİLL ASANSÖRLERİ® (Established 1972)",
      description:
        "Rooted in Istanbul Silivri since 1972 and headquartered in Çukurova, Adana, Stil Asansör delivers certified elevator installation, maintenance and modernization.",
    },
    ar: {
      title: "من نحن | ستيل للمصاعد (منذ عام 1972)",
      description:
        "تأسست جذور ستيل للمصاعد عام 1972 وتواصل من مقرها في تشوكوروفا / أضنة تقديم حلول التركيب والصيانة والتحديث المعتمدة.",
    },
  },
  "/siparis-takip": {
    en: {
      title: "Live Installation, Modernization & Service Tracking | Stil Asansör",
      description:
        "Track your elevator installation, green-tag modernization or maintenance workflow using your STL reference number and 6-digit security PIN.",
    },
    ar: {
      title: "تتبع التركيب والتحديث والصيانة مباشرة | ستيل للمصاعد",
      description:
        "تابع مراحل تركيب أو تحديث أو صيانة مصعدك عبر رقم الطلب STL ورمز التحقق المكون من 6 أرقام.",
    },
  },
  "/bolgeler/adana-asansor-firmasi": {
    en: {
      title: "Adana Elevator Company — Installation & Maintenance | Stil Asansör",
      description:
        "Headquartered in Çukurova, Adana, Stil Asansör serves Seyhan, Yüreğir, Sarıçam, Ceyhan and Adana OSB with EN 81-20 installation, TSE HYB maintenance and green-tag modernization.",
    },
    ar: {
      title: "شركة مصاعد في أضنة — تركيب وصيانة وتحديث | ستيل للمصاعد",
      description:
        "انطلاقاً من تشوكوروفا أضنة، تقدم ستيل للمصاعد خدمات التركيب والصيانة الشهرية والتحديث في سيهان ويوريغير وساريجام والمنطقة الصناعية.",
    },
  },
  "/bolgeler/mersin-asansor-bakim": {
    en: {
      title: "Mersin Elevator Installation & Coastal Maintenance | Stil Asansör",
      description:
        "Humidity-resistant AISI 304 stainless steel elevators, MRL installations and monthly maintenance across Mersin, Mezitli, Yenişehir, Tarsus and Erdemli.",
    },
    ar: {
      title: "تركيب وصيانة المصاعد في مرسين وطرطوس | ستيل للمصاعد",
      description:
        "مصاعد مقاومة لرطوبة الساحل من الفولاذ AISI 304 مع عقود صيانة وتحديث في مرسين وميزيتلي وينيشهر وطرطوس.",
    },
  },
  "/bolgeler/osmaniye-asansor-montaj": {
    en: {
      title: "Osmaniye Elevator Installation & Seismic Safety | Stil Asansör",
      description:
        "EN 81-77 seismic-ready residential elevators, Osmaniye OSB freight lifts and green-tag modernization across Osmaniye, Kadirli and Düziçi.",
    },
    ar: {
      title: "تركيب وصيانة المصاعد المقاومة للزلازل في عثمانية | ستيل للمصاعد",
      description:
        "مصاعد سكنية وصناعية مزودة بحساسات زلازل EN 81-77 وخدمات صيانة وتحديث في عثمانية وقادرلي.",
    },
  },
  "/bolgeler/hatay-asansor-revizyon": {
    en: {
      title: "Hatay & İskenderun Elevator Installation & Modernization | Stil Asansör",
      description:
        "Seismic-reinforced EN 81-20 & EN 81-77 passenger and freight elevators across Antakya, İskenderun, Defne, Arsuz and Dörtyol.",
    },
    ar: {
      title: "تركيب وتحديث المصاعد في هاتاي وإسكندرون | ستيل للمصاعد",
      description:
        "مصاعد حديثة مقاومة للزلازل وفق معايير EN 81-20 وEN 81-77 في أنطاكيا وإسكندرون ودورتيول.",
    },
  },
  "/bolgeler/gaziantep-asansor-servisi": {
    en: {
      title: "Gaziantep Industrial Freight & Commercial Elevators | Stil Asansör",
      description:
        "2–10 ton forklift freight elevators for Gaziantep Başpınar OSB factories plus high-speed commercial and panoramic lifts.",
    },
    ar: {
      title: "مصاعد البضائع الثقيلة والمصاعد التجارية في غازي عنتاب | ستيل للمصاعد",
      description:
        "مصاعد بضائع بقدرة 2 إلى 10 أطنان لمصانع المنطقة الصناعية باشبينار ومصاعد ركاب وبانوراما في غازي عنتاب.",
    },
  },
  "/bolgeler/kayseri-asansor-sistemleri": {
    en: {
      title: "Kayseri High-Rise Passenger & Industrial Elevators | Stil Asansör",
      description:
        "Cold-climate protected hydraulic lifts and duplex/triplex 1.6–2.0 m/s MRL passenger elevators for Melikgazi, Kocasinan and Talas.",
    },
    ar: {
      title: "مصاعد الأبراج السكنية والصناعية في قيصري | ستيل للمصاعد",
      description:
        "أنظمة مصاعد سريعة MRL وحلول هيدروليكية محمية من البرودة في مليك غازي وكوجاسينان وتالاس.",
    },
  },
  "/bolgeler/nigde-asansor-hizmetleri": {
    en: {
      title: "Niğde Elevator Maintenance, Installation & Homelifts | Stil Asansör",
      description:
        "Fast highway support from Adana for MRL residential lifts, 220V villa homelifts and green-tag modernization in Niğde and Bor.",
    },
    ar: {
      title: "صيانة وتركيب المصاعد ومصاعد الفلل في نيغدة | ستيل للمصاعد",
      description:
        "تركيب وصيانة المصاعد السكنية ومصاعد الفلل 220 فولت وخدمات التحديث في نيغدة وبور.",
    },
  },
  "/projeler/site-apartman-asansor-projeleri": {
    en: {
      title: "Residential Complex Elevator References | Stil Asansör Adana",
      description:
        "MRL installation, green-tag modernization and monthly maintenance references including Aytinpark, Filiz Plaza, Grand Altunbaş and Baskın Moderna.",
    },
    ar: {
      title: "مشاريع مصاعد المجمعات السكنية في أضنة | ستيل للمصاعد",
      description:
        "مرجعياتنا في تركيب وصيانة مصاعد المجمعات السكنية ومنها أيتين بارك وفيليز بلازا وغراند ألتونباش.",
    },
  },
  "/projeler/hastane-saglik-projeleri": {
    en: {
      title: "Hospital & Healthcare Stretcher Elevator References | Stil Asansör",
      description:
        "AISI 304 antibacterial stretcher elevator projects for Özel Adana Sağlık, Metro, Güney Adana hospitals and surgical centers.",
    },
    ar: {
      title: "مشاريع مصاعد المستشفيات والأسرة الطبية | ستيل للمصاعد",
      description:
        "مصاعد طبية مضادة للبكتيريا لمستشفيات أضنة الصحية الخاصة وميترو وجنوب أضنة والمراكز الجراحية.",
    },
  },
  "/projeler/okul-universite-projeleri": {
    en: {
      title: "School & University Elevator References | Stil Asansör Adana",
      description:
        "Accessible EN 81-70 and heavy-duty campus elevator references including Adana Science and Technology University (BTÜ).",
    },
    ar: {
      title: "مشاريع مصاعد المدارس والجامعات في أضنة | ستيل للمصاعد",
      description:
        "أنظمة مصاعد متوافقة مع ذوي الاحتياجات الخاصة لجامعة أضنة للعلوم والتكنولوجيا والمؤسسات التعليمية.",
    },
  },
  "/projeler/otel-turizm-projeleri": {
    en: {
      title: "Hotel & Hospitality Elevator References | Stil Asansör Adana",
      description:
        "Quiet MRL passenger and PVD/panoramic glass elevator installations for Royalton, Sürmeli, Taşköprü and Airport Hotels.",
    },
    ar: {
      title: "مشاريع مصاعد الفنادق والمنشآت السياحية | ستيل للمصاعد",
      description:
        "مصاعد هادئة وبانورامية فاخرة لفنادق رويالتون وسورميلي وطاشكوبرو وإيربورت.",
    },
  },
  "/projeler/insaat-mutahhit-projeleri": {
    en: {
      title: "Construction & Contractor Elevator References | Stil Asansör",
      description:
        "Turnkey new-build elevator projects from preliminary engineering to green-tag licensing with As Güven, Zirve, FSM and Dallaroğlu Construction.",
    },
    ar: {
      title: "مشاريع مصاعد شركات الإنشاءات والمقاولين | ستيل للمصاعد",
      description:
        "تنفيذ متكامل لمشاريع البناء الجديدة من التصميم الهندسي حتى استخراج البطاقة الخضراء.",
    },
  },
};

const SERVED_CITIES_SCHEMA = [
  {
    "@type": "City",
    name: "Adana",
    sameAs: ["https://tr.wikipedia.org/wiki/Adana", "https://www.wikidata.org/wiki/Q40939"],
    geo: { "@type": "GeoCoordinates", latitude: 37.0422, longitude: 35.2890 },
  },
  {
    "@type": "AdministrativeArea",
    name: "Çukurova, Adana",
    sameAs: "https://tr.wikipedia.org/wiki/%C3%87ukurova,_Adana",
  },
  {
    "@type": "AdministrativeArea",
    name: "Seyhan, Adana",
    sameAs: "https://tr.wikipedia.org/wiki/Seyhan",
  },
  {
    "@type": "AdministrativeArea",
    name: "Yüreğir, Adana",
    sameAs: "https://tr.wikipedia.org/wiki/Y%C3%BCre%C4%9Fir",
  },
  {
    "@type": "AdministrativeArea",
    name: "Sarıçam, Adana",
    sameAs: "https://tr.wikipedia.org/wiki/Sar%C4%B1%C3%A7am",
  },
  {
    "@type": "City",
    name: "Mersin",
    sameAs: ["https://tr.wikipedia.org/wiki/Mersin", "https://www.wikidata.org/wiki/Q134267"],
    geo: { "@type": "GeoCoordinates", latitude: 36.8121, longitude: 34.6415 },
  },
  {
    "@type": "City",
    name: "Osmaniye",
    sameAs: ["https://tr.wikipedia.org/wiki/Osmaniye", "https://www.wikidata.org/wiki/Q185806"],
    geo: { "@type": "GeoCoordinates", latitude: 37.0742, longitude: 36.2478 },
  },
  {
    "@type": "City",
    name: "Hatay",
    sameAs: ["https://tr.wikipedia.org/wiki/Hatay", "https://www.wikidata.org/wiki/Q79865"],
    geo: { "@type": "GeoCoordinates", latitude: 36.2021, longitude: 36.1606 },
  },
  {
    "@type": "City",
    name: "Gaziantep",
    sameAs: ["https://tr.wikipedia.org/wiki/Gaziantep", "https://www.wikidata.org/wiki/Q93338"],
    geo: { "@type": "GeoCoordinates", latitude: 37.0662, longitude: 37.3833 },
  },
  {
    "@type": "City",
    name: "Kayseri",
    sameAs: ["https://tr.wikipedia.org/wiki/Kayseri", "https://www.wikidata.org/wiki/Q48338"],
    geo: { "@type": "GeoCoordinates", latitude: 38.7312, longitude: 35.4787 },
  },
  {
    "@type": "City",
    name: "Niğde",
    sameAs: ["https://tr.wikipedia.org/wiki/Ni%C4%9Fde", "https://www.wikidata.org/wiki/Q200780"],
    geo: { "@type": "GeoCoordinates", latitude: 37.9667, longitude: 34.6833 },
  },
];

const OFFER_CATALOG_SCHEMA = {
  "@type": "OfferCatalog",
  name: "Stil Asansör — Adana Asansör Sistemleri, Bakım & Revizyon Kataloğu",
  itemListElement: [
    {
      "@type": "OfferCatalog",
      name: "İnsan (Yolcu) Asansörleri (EN 81-20 MRL & VVVF)",
      url: `${BASE_URL}/urunler/insan-asansorleri`,
    },
    {
      "@type": "OfferCatalog",
      name: "Yük & Araç Asansörleri (1000–10000 kg)",
      url: `${BASE_URL}/urunler/yuk-asansorleri`,
    },
    {
      "@type": "OfferCatalog",
      name: "Panoramik Lamine Cam Asansör Sistemleri",
      url: `${BASE_URL}/urunler/panoramik-asansorler`,
    },
    {
      "@type": "OfferCatalog",
      name: "Sedye & Hijyenik Hastane Asansörleri",
      url: `${BASE_URL}/urunler/sedye-asansorleri`,
    },
    {
      "@type": "OfferCatalog",
      name: "Villa (Homelift) & Engelli Platform Asansörleri",
      url: `${BASE_URL}/urunler/villa-engelli-asansorleri`,
    },
    {
      "@type": "OfferCatalog",
      name: "Periyodik Asansör Bakım & Hızlı Acil Kurtarma Servisi",
      url: `${BASE_URL}/urunler/bakim-ariza-servisi`,
    },
    {
      "@type": "OfferCatalog",
      name: "Yeşil Etiket Odaklı Asansör Revizyon & Kabin Modernizasyonu",
      url: `${BASE_URL}/urunler/revizyon-modernizasyon`,
    },
  ],
};

export const CANONICAL_PATH_MAP: Record<string, string> = {
  "/index.html": "/",
  "/home": "/",
  "/anasayfa": "/",
  "/urunler": "/hizmetler",
  "/kurumsal": "/hakkimizda",
  "/hakkimizda-stil": "/hakkimizda",
  "/referanslar": "/projeler",
  "/referanslarimiz": "/projeler",
  "/insan-asansoru": "/urunler/insan-asansorleri",
  "/insan-asansorleri": "/urunler/insan-asansorleri",
  "/yolcu-asansoru": "/urunler/insan-asansorleri",
  "/hizmetler/insan-asansorleri": "/urunler/insan-asansorleri",
  "/yuk-asansoru": "/urunler/yuk-asansorleri",
  "/yuk-asansorleri": "/urunler/yuk-asansorleri",
  "/hizmetler/yuk-asansorleri": "/urunler/yuk-asansorleri",
  "/panoramik-asansor": "/urunler/panoramik-asansorler",
  "/panoramik-asansorler": "/urunler/panoramik-asansorler",
  "/hizmetler/panoramik-asansorler": "/urunler/panoramik-asansorler",
  "/sedye-asansoru": "/urunler/sedye-asansorleri",
  "/hastane-asansoru": "/urunler/sedye-asansorleri",
  "/hizmetler/sedye-asansorleri": "/urunler/sedye-asansorleri",
  "/villa-asansoru": "/urunler/villa-engelli-asansorleri",
  "/engelli-asansoru": "/urunler/villa-engelli-asansorleri",
  "/hizmetler/villa-engelli-asansorleri": "/urunler/villa-engelli-asansorleri",
  "/bakim": "/urunler/bakim-ariza-servisi",
  "/ariza": "/urunler/bakim-ariza-servisi",
  "/periyodik-bakim": "/urunler/bakim-ariza-servisi",
  "/hizmetler/bakim-ariza-servisi": "/urunler/bakim-ariza-servisi",
  "/revizyon": "/urunler/revizyon-modernizasyon",
  "/modernizasyon": "/urunler/revizyon-modernizasyon",
  "/hizmetler/revizyon-modernizasyon": "/urunler/revizyon-modernizasyon",
  "/asansor-fiyat-hesaplama": "/hesaplama",
  "/teklif-al": "/hesaplama",
  "/teklif": "/hesaplama",
  "/fiyat-hesaplama": "/hesaplama",
  "/uretim-ve-kalite": "/uretim-teknolojisi",
  "/asansor-standartlari": "/rehber",
  "/adana-asansor": "/bolgeler/adana-asansor-firmasi",
  "/mersin-asansor": "/bolgeler/mersin-asansor-bakim",
  "/osmaniye-asansor": "/bolgeler/osmaniye-asansor-montaj",
  "/hatay-asansor": "/bolgeler/hatay-asansor-revizyon",
  "/gaziantep-asansor": "/bolgeler/gaziantep-asansor-servisi",
  "/kayseri-asansor": "/bolgeler/kayseri-asansor-sistemleri",
  "/nigde-asansor": "/bolgeler/nigde-asansor-hizmetleri",
  "/bolgeler/adana": "/bolgeler/adana-asansor-firmasi",
  "/bolgeler/mersin": "/bolgeler/mersin-asansor-bakim",
  "/bolgeler/osmaniye": "/bolgeler/osmaniye-asansor-montaj",
  "/bolgeler/hatay": "/bolgeler/hatay-asansor-revizyon",
  "/bolgeler/gaziantep": "/bolgeler/gaziantep-asansor-servisi",
  "/bolgeler/kayseri": "/bolgeler/kayseri-asansor-sistemleri",
  "/bolgeler/nigde": "/bolgeler/nigde-asansor-hizmetleri",
};

export function normalizeCanonicalPath(raw: string): string {
  if (!raw) return "/";
  const withoutHashOrQuery = raw.split("#")[0].split("?")[0].trim();
  const withLeadingSlash = withoutHashOrQuery.startsWith("/")
    ? withoutHashOrQuery
    : `/${withoutHashOrQuery}`;
  const collapsed = withLeadingSlash.replace(/\/+/g, "/");
  const stripped =
    collapsed.length > 1 && collapsed.endsWith("/") ? collapsed.slice(0, -1) : collapsed;
  return CANONICAL_PATH_MAP[stripped] || stripped || "/";
}

export function buildLanguageCanonicalUrl(cleanPath: string, lang?: string | null): string {
  const base = `${BASE_URL}${cleanPath === "/" ? "/" : cleanPath}`;
  if (lang === "en" || lang === "ar") {
    return `${base}?lang=${lang}`;
  }
  return base;
}

const absoluteUrl = (value: string) => {
  if (value.startsWith("http")) return value;
  const norm = normalizeCanonicalPath(value);
  return `${BASE_URL}${norm === "/" ? "/" : norm}`;
};

const KEYWORDS_BY_LANG: Record<SupportedLanguageCode, string[]> = {
  tr: [
    "stil asansör",
    "adana asansör firması",
    "çukurova asansör servisi",
    "seyhan asansör bakımı",
    "adana hızlı asansör arıza",
    "mrl dişlisiz insan asansörü",
    "panoramik cam asansör",
    "hastane sedye asansörü adana",
    "yük ve araç asansörü",
    "villa homelift asansör",
    "yeşil etiket asansör revizyon",
    "ts en 81-20 asansör modernizasyonu",
    "adana periyodik asansör bakımı",
    "gaziantep yük asansörü",
  ],
  en: [
    "stil asansor adana",
    "elevator company adana turkey",
    "rapid elevator maintenance adana",
    "mrl gearless passenger elevator",
    "panoramic glass elevator turkey",
    "hospital stretcher elevator",
    "elevator modernization en 81-80",
  ],
  ar: [
    "ستيل للمصاعد أضنة",
    "شركة مصاعد في أضنة",
    "صيانة مصاعد سريعة أضنة",
    "مصاعد ركاب وبانوراما تركيا",
    "تحديث وإصلاح المصاعد",
  ],
};

export const SEO = ({
  title,
  description,
  canonicalPath,
  keywords = [],
  ogType = "website",
  ogImage = DEFAULT_IMAGE,
  ogImageAlt = "Stil Asansör — Adana Asansör Sistemleri, Bakım ve Revizyon",
  faqs,
  schemaType = "LocalBusiness",
  serviceName,
  breadcrumbs = [],
  noindex = false,
  geoPlacename = "Çukurova, Adana",
  geoRegion = "TR-01",
  geoPosition = "37.0422;35.2890",
}: SEOProps) => {
  const location = useLocation();
  const { currentLanguage } = useLanguage();

  const searchParams = new URLSearchParams(location.search);
  const urlLangParam = searchParams.get("lang")?.toLowerCase();
  const activeLang: SupportedLanguageCode = isSupportedLanguage(urlLangParam)
    ? urlLangParam
    : currentLanguage.code;

  const normalizedPath = normalizeCanonicalPath(canonicalPath || location.pathname || "/");
  const baseCanonicalUrl = `${BASE_URL}${normalizedPath === "/" ? "/" : normalizedPath}`;
  const selfCanonicalUrl = buildLanguageCanonicalUrl(normalizedPath, activeLang);

  const localizedEntry = LOCALIZED_PAGE_META[normalizedPath];
  const resolvedTitle =
    activeLang === "en" && localizedEntry?.en
      ? localizedEntry.en.title
      : activeLang === "ar" && localizedEntry?.ar
        ? localizedEntry.ar.title
        : title.includes("Stil")
          ? title
          : `${title} | Stil Asansör Adana`;

  const resolvedDescription =
    activeLang === "en" && localizedEntry?.en
      ? localizedEntry.en.description
      : activeLang === "ar" && localizedEntry?.ar
        ? localizedEntry.ar.description
        : description;

  const langKeywords =
    activeLang === "en"
      ? KEYWORDS_BY_LANG.en
      : activeLang === "ar"
        ? KEYWORDS_BY_LANG.ar
        : KEYWORDS_BY_LANG.tr;
  const allKeywords = Array.from(new Set([...keywords, ...langKeywords])).join(", ");

  useEffect(() => {
    const setMeta = (name: string, content: string, isProperty = false) => {
      if (!content) return;
      const attr = isProperty ? "property" : "name";
      let element = document.head.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attr, name);
        document.head.appendChild(element);
      }
      element.content = content;
    };

    document.documentElement.lang = activeLang;
    document.documentElement.dir = activeLang === "ar" ? "rtl" : "ltr";

    document.title = resolvedTitle;
    setMeta("description", resolvedDescription);
    setMeta("keywords", allKeywords);
    setMeta(
      "robots",
      noindex
        ? "noindex, nofollow, noarchive"
        : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
    );
    setMeta("author", COMPANY_NAME);
    setMeta("geo.region", geoRegion);
    setMeta("geo.placename", geoPlacename);
    setMeta("geo.position", geoPosition);
    setMeta("ICBM", geoPosition.replace(";", ", "));
    setMeta("og:title", resolvedTitle, true);
    setMeta("og:description", resolvedDescription, true);
    setMeta("og:url", selfCanonicalUrl, true);
    setMeta("og:type", ogType, true);
    setMeta("og:site_name", COMPANY_NAME, true);
    setMeta("og:locale", OG_LOCALE_MAP[activeLang], true);
    const resolvedImageUrl = absoluteUrl(ogImage);
    setMeta("og:image", resolvedImageUrl, true);
    setMeta("og:image:alt", ogImageAlt, true);
    if (resolvedImageUrl === DEFAULT_IMAGE) {
      setMeta("og:image:type", "image/jpeg", true);
      setMeta("og:image:width", "1200", true);
      setMeta("og:image:height", "630", true);
    }
    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:title", resolvedTitle);
    setMeta("twitter:description", resolvedDescription);
    setMeta("twitter:url", selfCanonicalUrl);
    setMeta("twitter:image", resolvedImageUrl);
    setMeta("twitter:image:alt", ogImageAlt);

    document.head
      .querySelectorAll('meta[property="og:locale:alternate"]')
      .forEach((el) => el.remove());
    SEO_LANGUAGES.filter((code) => code !== activeLang).forEach((altCode) => {
      const meta = document.createElement("meta");
      meta.setAttribute("property", "og:locale:alternate");
      meta.content = OG_LOCALE_MAP[altCode];
      document.head.appendChild(meta);
    });

    const envGoogle =
      import.meta.env.VITE_GOOGLE_SITE_VERIFICATION || DNS_GOOGLE_VERIFICATION_FALLBACK;
    if (envGoogle) setMeta("google-site-verification", envGoogle);

    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = selfCanonicalUrl;

    const allowedHreflangs = new Set(["x-default", "tr", "en", "ar"]);
    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => {
      const code = el.getAttribute("hreflang");
      if (!code || !allowedHreflangs.has(code)) {
        el.remove();
      }
    });

    const setHreflang = (hreflang: string, href: string) => {
      let link = document.head.querySelector(
        `link[rel="alternate"][hreflang="${hreflang}"]`
      ) as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement("link");
        link.rel = "alternate";
        link.setAttribute("hreflang", hreflang);
        document.head.appendChild(link);
      }
      link.href = href;
    };

    setHreflang("x-default", baseCanonicalUrl);
    setHreflang("tr", baseCanonicalUrl);
    setHreflang("en", `${baseCanonicalUrl}?lang=en`);
    setHreflang("ar", `${baseCanonicalUrl}?lang=ar`);

    const oldScript = document.getElementById("dynamic-seo-jsonld");
    oldScript?.remove();
    const staticPrerenderScript = document.getElementById("static-prerender-jsonld");
    staticPrerenderScript?.remove();

    const schemas: Record<string, unknown>[] = [
      {
        "@type": "WebSite",
        "@id": `${BASE_URL}/#website`,
        url: `${BASE_URL}/`,
        name: COMPANY_NAME,
        alternateName: ["Stil Asansör", "STİL ASANSÖR", "Stil Asansör Adana"],
        inLanguage: ["tr", "en", "ar"],
        publisher: { "@id": `${BASE_URL}/#organization` },
        potentialAction: {
          "@type": "ViewAction",
          name: "Online Asansör Keşif & Bakım Teklifi Yapılandırıcı",
          target: `${BASE_URL}/hesaplama`,
        },
      },
      {
        "@type": ["LocalBusiness", "ProfessionalService", "Organization"],
        "@id": `${BASE_URL}/#organization`,
        name: COMPANY_NAME,
        alternateName: ["STİLL ASANSÖRLERİ", "STİLL Asansörleri®", "Stil Asansör Adana"],
        legalName: "STİLL Asansörleri® — Stil Asansör Mühendislik ve Bakım Hizmetleri",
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
        image: resolvedImageUrl,
        description: resolvedDescription,
        telephone: "+90 322 224 16 16",
        email: "info@stilasansor.com.tr",
        priceRange: "₺₺",
        inLanguage: ["tr", "en", "ar"],
        knowsLanguage: ["tr", "en", "ar"],
        hasMap: "https://www.google.com/maps?q=37.0422,35.2890",
        sameAs: [
          "https://www.facebook.com/stilhas",
          "https://www.instagram.com/stillasansorleri/",
          "https://www.youtube.com/channel/UCNdXrxx9-HmfZKTSRyH9tOA",
        ],
        brand: [{ "@type": "Brand", name: "Stil Asansör" }],
        knowsAbout: [
          "TS EN 81-20 & EN 81-50 Asansör Montaj Standartları",
          "TS EN 81-80 Asansör Revizyon ve Yeşil Etiket Uyumluluğu",
          "MRL Makine Dairesiz Dişlisiz VVVF Yolcu Asansörleri",
          "Panoramik Lamine Cam ve Sedye & Hijyenik Hastane Asansörleri",
          "Ağır Hizmet Yük & Araç Asansörleri ve Engelli Platformları",
          "Periyodik Bakım ve Acil Kurtarma Müdahalesi",
        ],
        hasOfferCatalog: OFFER_CATALOG_SCHEMA,
        hasCredential: [
          { "@type": "EducationalOccupationalCredential", credentialCategory: "TSE HYB — Hizmet Yeterlilik Belgesi" },
          { "@type": "EducationalOccupationalCredential", credentialCategory: "CE Uygunluk & TS EN 81-20 / 81-50" },
          { "@type": "EducationalOccupationalCredential", credentialCategory: "TS EN 81-80 Asansör Modernizasyonu" },
        ],
        address: {
          "@type": "PostalAddress",
          streetAddress: "Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D",
          addressLocality: "Çukurova",
          addressRegion: "Adana",
          postalCode: "01170",
          addressCountry: "TR",
        },
        geo: { "@type": "GeoCoordinates", latitude: 37.0422, longitude: 35.2890 },
        areaServed: SERVED_CITIES_SCHEMA,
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
            areaServed: ["TR-01", "TR-33", "TR-80", "TR-31", "TR-27", "TR-38", "TR-51"],
            availableLanguage: ["Turkish", "English", "Arabic"],
          },
          {
            "@type": "ContactPoint",
            telephone: "+90-544-675-16-51",
            contactType: "technical support",
            contactOption: "WhatsApp",
            areaServed: ["TR-01", "TR-33", "TR-80", "TR-31", "TR-27", "TR-38", "TR-51"],
            availableLanguage: ["Turkish", "English", "Arabic"],
          },
        ],
      },
      {
        "@type":
          schemaType === "CollectionPage"
            ? "CollectionPage"
            : schemaType === "AboutPage"
            ? "AboutPage"
            : schemaType === "ContactPage"
            ? "ContactPage"
            : schemaType === "TechArticle"
            ? "TechArticle"
            : schemaType === "Article"
            ? "Article"
            : "WebPage",
        "@id": `${selfCanonicalUrl}#webpage`,
        url: selfCanonicalUrl,
        name: resolvedTitle,
        ...(schemaType === "TechArticle" || schemaType === "Article"
          ? {
              headline: resolvedTitle,
              author: { "@id": `${BASE_URL}/#organization` },
              publisher: { "@id": `${BASE_URL}/#organization` },
              image: resolvedImageUrl,
            }
          : {}),
        description: resolvedDescription,
        dateModified: LAST_MODIFIED_DATE,
        inLanguage: activeLang,
        isPartOf: { "@id": `${BASE_URL}/#website` },
        about: { "@id": `${BASE_URL}/#organization` },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", ".geo-summary", ".seo-faq-section"],
        },
      },
    ];

    if (serviceName) {
      schemas.push({
        "@type": "Service",
        name: serviceName,
        description: resolvedDescription,
        serviceType: serviceName,
        category: schemaType === "Product" ? "Asansör Sistemleri" : "Asansör Teknik Servis & Bakım",
        image: resolvedImageUrl,
        url: selfCanonicalUrl,
        provider: { "@id": `${BASE_URL}/#organization` },
        areaServed: SERVED_CITIES_SCHEMA,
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
      });
    }

    if (breadcrumbs.length > 0) {
      schemas.push({
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: `${BASE_URL}/` },
          ...breadcrumbs.map((breadcrumb, index) => ({
            "@type": "ListItem",
            position: index + 2,
            name: breadcrumb.name,
            item: absoluteUrl(breadcrumb.path),
          })),
        ],
      });
    }

    if (faqs?.length) {
      schemas.push({
        "@type": "FAQPage",
        inLanguage: activeLang,
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      });
    }

    const script = document.createElement("script");
    script.id = "dynamic-seo-jsonld";
    script.type = "application/ld+json";
    script.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": schemas });
    document.head.appendChild(script);

    return () => {
      document.getElementById("dynamic-seo-jsonld")?.remove();
    };
  }, [
    activeLang,
    allKeywords,
    baseCanonicalUrl,
    breadcrumbs,
    faqs,
    geoPlacename,
    geoPosition,
    geoRegion,
    noindex,
    ogImage,
    ogImageAlt,
    ogType,
    resolvedDescription,
    resolvedTitle,
    schemaType,
    selfCanonicalUrl,
    serviceName,
  ]);

  return null;
};

export default SEO;
