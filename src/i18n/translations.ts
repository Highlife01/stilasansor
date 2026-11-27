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
    heroBadge: "STİL ASANSÖR • 1972'den Günümüze Adana Merkezli | Montaj • Bakım • Revizyon",
    heroTitle1: "Adana ve Çevre İllerde",
    heroTitleHighlight: "Profesyonel Asansör",
    heroTitle2: "Montaj, Bakım ve",
    heroTitleHighlight2: "Revizyon Çözümleri",
    heroDesc:
      "Geçmişten gelen tecrübe, geleceğe yükselen teknoloji. 1972’de İstanbul Silivri’de başlayan yarım asrı aşan marka geçmişimizle; Adana merkez, Çukurova, Seyhan, Sarıçam, Yüreğir, Ceyhan, Adana OSB ve çevre illerde imalat, montaj, bakım ve modernizasyon hizmeti sunuyoruz.",
    heroCtaQuote: "Ücretsiz Kuyu Keşfi İste",
    heroCtaCalculator: "Keşif & Bakım Yapılandırıcı ↓",
    heroCert1: "50+ Yıllık Tecrübe (1972)",
    heroCert2: "TS EN 81-20 & CE Belgeli",
    heroCert3: "Hızlı Arıza Müdahale Ekibi",
    servicesBadge: "Stil Asansör Hizmet & Sistem Kataloğu",
    servicesTitle: "Asansör Montaj, Bakım &",
    servicesTitleHighlight: "Modernizasyon Çözümleri",
    servicesDesc:
      "İnsan, yük, panoramik, sedye ve villa asansörlerinde sıfırdan anahtar teslim kurulum, marka bağımsız aylık periyodik bakım, orijinal yedek parça tedariki ve Kırmızı/Sarı etiket revizyon hizmetleri sunuyoruz.",
    servicesViewDetail: "Teknik Detayları İncele",
    statArea: "Yıllık Sektör Tecrübesi",
    statExp: "Mutlu Müşteri & Apartman",
    statCapacity: "Bakım & Servis Operasyonu",
    statClients: "Saat Saha Çalışması",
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
    navMaintenance: "Maintenance & 24/7 Repair",
    navModernization: "Revision & Cabin Modernization",
    heroBadge: "Adana Elevator Installation | Maintenance | Modernization • 20+ Years",
    heroTitle1: "The Address of Ascent in Adana —",
    heroTitleHighlight: "Stil Asansör",
    heroTitle2: "Engineering Precision &",
    heroTitleHighlight2: "Safety.",
    heroDesc:
      "Based in Çukurova / Adana, Stil Asansör delivers EN 81-20/50 compliant passenger, freight, panoramic, hospital, and villa elevator installations alongside 24/7 maintenance and modernization across Turkey.",
    heroCtaQuote: "Request Free Survey & Quote",
    heroCtaCalculator: "Configure Elevator & Maintenance",
    heroCert1: "20+ Years Experience",
    heroCert2: "EN 81-20/50 & CE Certified",
    heroCert3: "24/7 Emergency Response",
    servicesBadge: "Stil Asansör Systems & Engineering Catalog",
    servicesTitle: "Elevator Installation, Maintenance &",
    servicesTitleHighlight: "Modernization Solutions",
    servicesDesc:
      "From MRL gearless passenger lifts to multi-brand periodic maintenance, original spare parts, and safety modernization.",
    servicesViewDetail: "Explore Technical Details",
    statArea: "Years of Experience",
    statExp: "Residential & Corporate Clients",
    statCapacity: "Maintenance & Service Runs",
    statClients: "Field Engineering Hours",
    projectsBadge: "Verified References",
    projectsTitle: "Completed",
    projectsTitleHighlight: "Projects & Clients",
    contactBadge: "24/7 Service & Free Survey",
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
    navMaintenance: "الصيانة الدورية وطوارئ 24/7",
    navModernization: "التحديث وتصميم الكبائن",
    heroBadge: "تركيب | صيانة | تحديث المصاعد في أضنة • خبرة +20 عاماً",
    heroTitle1: "عنوان الارتقاء والجودة في أضنة —",
    heroTitleHighlight: "Stil Asansör",
    heroTitle2: "هندسة متقنة",
    heroTitleHighlight2: "وأمان متكامل.",
    heroDesc:
      "في شركة ستيل للمصاعد (Stil Asansör) في تشوكوروفا / أضنة، نقدم خدمات تصميم وتركيب وصيانة وتحديث كافة أنواع المصاعد السكنية والتجارية والمستشفيات والمدارس والفنادق وفق أعلى معايير السلامة الأوروبية EN 81-20/50 على مدار 24 ساعة.",
    heroCtaQuote: "اطلب معاينة مجانية وعرض سعر",
    heroCtaCalculator: "صمم المصعد واطلب عرض سعر",
    heroCert1: "خبرة تتجاوز 20 عاماً",
    heroCert2: "معايير EN 81-20/50 & CE",
    heroCert3: "فريق طوارئ على مدار 24 ساعة",
    servicesBadge: "كتالوج أنظمة وخدمات ستيل للمصاعد",
    servicesTitle: "حلول تركيب وصيانة",
    servicesTitleHighlight: "وتحديث المصاعد",
    servicesDesc:
      "تركيب مصاعد الركاب والبضائع والمستشفيات والفلل والمصاعد البانورامية مع عقود صيانة شهرية وخدمة طوارئ لجميع الماركات.",
    servicesViewDetail: "استعراض التفاصيل الفنية",
    statArea: "سنوات من الخبرة",
    statExp: "عملاء ومجمعات سكنية",
    statCapacity: "عمليات صيانة وخدمة",
    statClients: "ساعات عمل ميداني",
    projectsBadge: "مشاريعنا المرجعية",
    projectsTitle: "أبرز المشاريع",
    projectsTitleHighlight: "والشراكات",
    contactBadge: "خدمة طوارئ 24/7 ومعاينة مجانية",
    contactTitle: "احصل على عرض سعر لمشروعك",
    contactDesc: "تواصل مع فريقنا الهندسي لتركيب أو صيانة أو تحديث مصعدك.",
    footerRights: "جميع الحقوق محفوظة.",
    selectLanguage: "اختر اللغة",
    searchLanguage: "ابحث عن لغة...",
  },
};
