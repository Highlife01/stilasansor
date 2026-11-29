export interface TranslationKeys {
  navHome: string;
  navServices: string;
  navProjects: string;
  navAbout: string;
  navContact: string;
  navCalculator: string;
  navQuoteBtn: string;
  navPassenger: string;
  navFreight: string;
  navPanoramic: string;
  navHospital: string;
  navVilla: string;
  navMaintenance: string;
  navModernization: string;

  heroBadge: string;
  heroTitle1: string;
  heroTitleHighlight: string;
  heroTitle2: string;
  heroTitleHighlight2: string;
  heroDesc: string;
  heroCtaQuote: string;
  heroCtaCalculator: string;
  heroCert1: string;
  heroCert2: string;
  heroCert3: string;

  servicesBadge: string;
  servicesTitle: string;
  servicesTitleHighlight: string;
  servicesDesc: string;
  servicesViewDetail: string;

  statUnitFounded: string;
  statFoundedDesc: string;
  statUnitYears: string;
  statUnitProjects: string;
  statUnitChecks: string;
  statArea: string;
  statExp: string;
  statCapacity: string;
  statClients: string;

  projectsBadge: string;
  projectsTitle: string;
  projectsTitleHighlight: string;

  contactBadge: string;
  contactTitle: string;
  contactDesc: string;
  footerRights: string;
  selectLanguage: string;
  searchLanguage: string;
}

export const TRANSLATIONS: Record<"tr" | "en" | "ar", Partial<TranslationKeys>> = {
  tr: {
    navHome: "Ana Sayfa",
    navServices: "Hizmetlerimiz",
    navProjects: "Referanslar",
    navAbout: "Kurumsal",
    navContact: "İletişim",
    navCalculator: "Teklif Robotu",
    navQuoteBtn: "Teklif Al",
    navPassenger: "İnsan (Yolcu) Asansörleri",
    navFreight: "Yük & Araç Asansörleri",
    navPanoramic: "Panoramik Cam Asansörler",
    navHospital: "Sedye & Hastane Asansörleri",
    navVilla: "Villa & Engelli Asansörleri",
    navMaintenance: "Periyodik Bakım & Hızlı Arıza",
    navModernization: "Revizyon, Modernizasyon & Kabin",
    heroBadge: "STİL ASANSÖR • 1972'DEN GÜNÜMÜZE ADANA",
    heroTitle1: "Adana ve Çevre İllerde",
    heroTitleHighlight: "Profesyonel Asansör",
    heroTitle2: "Montaj & Bakım",
    heroTitleHighlight2: "Çözümleri",
    heroDesc:
      "Konut, hastane, otel ve sanayi yapıları için EN 81-20 standartlarında yeni asansör montajı, aylık TSE HYB periyodik bakım ve yeşil etiket modernizasyonu sunuyoruz.",
    heroCtaQuote: "Ücretsiz Keşif İste",
    heroCtaCalculator: "Keşif Yapılandırıcı ↓",
    heroCert1: "50+ Yıllık Tecrübe (1972)",
    heroCert2: "TS EN 81-20 & CE Belgeli",
    heroCert3: "Hızlı Arıza Müdahale Ekibi",
    servicesBadge: "Stil Asansör Hizmet & Sistem Kataloğu",
    servicesTitle: "Asansör Montaj, Bakım &",
    servicesTitleHighlight: "Modernizasyon Çözümleri",
    servicesDesc:
      "İnsan, yük, panoramik, sedye ve villa asansörlerinde sıfırdan anahtar teslim kurulum, marka bağımsız aylık periyodik bakım, orijinal yedek parça tedariki ve Kırmızı/Sarı etiket revizyon hizmetleri sunuyoruz.",
    servicesViewDetail: "Teknik Detayları İncele",
    statUnitFounded: "Köklü Marka",
    statFoundedDesc: "İstanbul Silivri'den Adana'ya Yarım Asırlık Güven",
    statUnitYears: "Yıl",
    statUnitProjects: "Yapı",
    statUnitChecks: "Kontrol",
    statArea: "İmalat, Montaj, Bakım ve Revizyon Tecrübesi",
    statExp: "Mutlu Müşteri & Apartman",
    statCapacity: "Apartman, Site, Otel, Hastane ve AVM Projesi",
    statClients: "Yıllık Periyodik Bakım & Teknik Servis İşlemi",
    projectsBadge: "Seçkin Referanslar",
    projectsTitle: "Güvenle Yükselen",
    projectsTitleHighlight: "Referanslarımız",
    contactBadge: "Hızlı Acil Servis & Ücretsiz Keşif",
    contactTitle: "Projeniz İçin Teklif Alın",
    contactDesc:
      "Yeni bina asansör kurulumu, aylık bakım sözleşmesi veya etiket revizyonu için bize ulaşın; mühendislik ekibimiz hızlıca dönüş yapsın.",
    footerRights: "Tüm hakları saklıdır.",
    selectLanguage: "Dil Seçimi",
    searchLanguage: "Dil ara...",
  },
  en: {
    navHome: "Home",
    navServices: "Services",
    navProjects: "References",
    navAbout: "Corporate",
    navContact: "Contact",
    navCalculator: "Quote Builder",
    navQuoteBtn: "Get Quote",
    navPassenger: "Passenger Elevators",
    navFreight: "Freight & Car Elevators",
    navPanoramic: "Panoramic Glass Elevators",
    navHospital: "Hospital Stretcher Elevators",
    navVilla: "Villa & Accessibility Lifts",
    navMaintenance: "Periodic Maintenance & Rapid Repair",
    navModernization: "Revision & Cabin Modernization",
    heroBadge: "STİL ASANSÖR • ADANA & REGION SINCE 1972",
    heroTitle1: "Adana & Region",
    heroTitleHighlight: "Professional Elevator",
    heroTitle2: "Engineering &",
    heroTitleHighlight2: "Maintenance.",
    heroDesc:
      "Based in Çukurova / Adana, Stil Asansör delivers EN 81-20/50 compliant passenger, freight, panoramic, hospital, and villa elevator installations alongside TSE HYB monthly maintenance and modernization.",
    heroCtaQuote: "Request Free Survey & Quote",
    heroCtaCalculator: "Configure Elevator & Maintenance",
    heroCert1: "50+ Years Heritage (Est. 1972)",
    heroCert2: "EN 81-20/50 & CE Certified",
    heroCert3: "Rapid Emergency Field Team",
    servicesBadge: "Stil Asansör Systems & Engineering Catalog",
    servicesTitle: "Elevator Installation, Maintenance &",
    servicesTitleHighlight: "Modernization Solutions",
    servicesDesc:
      "From MRL gearless passenger lifts to multi-brand periodic maintenance, original spare parts, and safety modernization.",
    servicesViewDetail: "Explore Technical Details",
    statUnitFounded: "Est. Brand",
    statFoundedDesc: "Half a Century of Trust from Istanbul to Adana",
    statUnitYears: "Years",
    statUnitProjects: "Buildings",
    statUnitChecks: "Checks",
    statArea: "Manufacturing, Installation & Revision Experience",
    statExp: "Residential & Corporate Clients",
    statCapacity: "Residential, Hotel, Hospital & Mall Projects",
    statClients: "Annual Periodic Maintenance & Service Runs",
    projectsBadge: "Verified References",
    projectsTitle: "Completed",
    projectsTitleHighlight: "Projects & Clients",
    contactBadge: "Rapid Technical Service & Free Survey",
    contactTitle: "Request a Project Quote",
    contactDesc: "Contact Stil Asansör for turnkey installation, monthly maintenance, or modernization.",
    footerRights: "All rights reserved.",
    selectLanguage: "Select Language",
    searchLanguage: "Search language...",
  },
  ar: {
    navHome: "الرئيسية",
    navServices: "خدماتنا",
    navProjects: "المشاريع",
    navAbout: "من نحن",
    navContact: "اتصل بنا",
    navCalculator: "حاسبة العروض",
    navQuoteBtn: "اطلب عرض سعر",
    navPassenger: "مصاعد الركاب",
    navFreight: "مصاعد البضائع والسيارات",
    navPanoramic: "المصاعد البانورامية الزجاجية",
    navHospital: "مصاعد المستشفيات والمرضى",
    navVilla: "مصاعد الفلل وذوي الهمم",
    navMaintenance: "الصيانة الدورية وتدخل الأعطال السريع",
    navModernization: "التحديث وتصميم الكبائن",
    heroBadge: "ستيل للمصاعد • منذ عام 1972 في أضنة",
    heroTitle1: "عنوان الجودة الهندسية في أضنة —",
    heroTitleHighlight: "Stil Asansör",
    heroTitle2: "لتركيب وصيانة",
    heroTitleHighlight2: "المصاعد الحديثة.",
    heroDesc:
      "في شركة ستيل للمصاعد (Stil Asansör) في تشوكوروفا / أضنة، نقدم خدمات تصميم وتركيب وصيانة وتحديث كافة أنواع المصاعد السكنية والتجارية والمستشفيات والفنادق وفق أعلى معايير السلامة الأوروبية EN 81-20/50 وخدمة صيانة سريعة.",
    heroCtaQuote: "اطلب معاينة مجانية وعرض سعر",
    heroCtaCalculator: "صمم المصعد واطلب عرض سعر",
    heroCert1: "خبرة تتجاوز 50 عاماً (منذ 1972)",
    heroCert2: "معايير EN 81-20/50 & CE",
    heroCert3: "فريق تدخل سريع للأعطال",
    servicesBadge: "كتالوج أنظمة وخدمات ستيل للمصاعد",
    servicesTitle: "حلول تركيب وصيانة",
    servicesTitleHighlight: "وتحديث المصاعد",
    servicesDesc:
      "تركيب مصاعد الركاب والبضائع والمستشفيات والفلل والمصاعد البانورامية مع عقود صيانة شهرية وخدمة أعطال سريعة لجميع الماركات.",
    servicesViewDetail: "استعراض التفاصيل الفنية",
    statUnitFounded: "منذ 1972",
    statFoundedDesc: "نصف قرن من الثقة الهندسية من إسطنبول إلى أضنة",
    statUnitYears: "عاماً",
    statUnitProjects: "مبنى",
    statUnitChecks: "فحصاً",
    statArea: "خبرة في التصنيع والتركيب والصيانة والتحديث",
    statExp: "عملاء ومجمعات سكنية",
    statCapacity: "مشاريع السكن والفنادق والمستشفيات والمولات",
    statClients: "عملية صيانة وفحص دوري سنوياً",
    projectsBadge: "مشاريعنا المرجعية",
    projectsTitle: "أبرز المشاريع",
    projectsTitleHighlight: "والشراكات",
    contactBadge: "خدمة فنية سريعة ومعاينة مجانية",
    contactTitle: "احصل على عرض سعر لمشروعك",
    contactDesc: "تواصل مع فريقنا الهندسي لتركيب أو صيانة أو تحديث مصعدك.",
    footerRights: "جميع الحقوق محفوظة.",
    selectLanguage: "اختر اللغة",
    searchLanguage: "ابحث عن لغة...",
  },
};
