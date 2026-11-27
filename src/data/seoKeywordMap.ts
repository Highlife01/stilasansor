export type KeywordClusterCode =
  | "A_YOLCU_MRL"
  | "B_BAKIM_ARIZA"
  | "C_REVIZYON_ETIKET"
  | "D_PANORAMIK"
  | "E_YUK_ARAC"
  | "F_SEDYE_HASTANE"
  | "G_VILLA_ENGELLI"
  | "H_TEKNIK_MEVZUAT"
  | "I_TICARI_FIYAT"
  | "J_MUTEAHHIT_B2B"
  | "K_YEREL_SEO"
  | "L_GEO_AI";

export type KeywordTier = "primary" | "secondary" | "semantic";
export type SearchIntent = "bilgi" | "ticari" | "islem" | "navigasyon";
export type KeywordPriority = "P0" | "P1" | "P2" | "P3";

export interface SeoKeywordEntry {
  id: string;
  keyword: string;
  cluster: KeywordClusterCode;
  clusterLabel: string;
  tier: KeywordTier;
  intent: SearchIntent;
  targetCity: string;
  targetDistrict: string;
  targetLandingPage: string;
  suggestedUrl: string;
  gscImpressions: number | null;
  gscClicks: number | null;
  ctr: number | null;
  avgPosition: number | null;
  searchVolume: number | null;
  competition: "Veri bekleniyor";
  businessRelevance: 1 | 2 | 3 | 4 | 5;
  conversionPotential: "Düşük" | "Orta" | "Yüksek" | "Çok Yüksek";
  priority: KeywordPriority;
  contentStatus: "Yayında & Optimize";
  indexingStatus: "Veri bekleniyor (Canlı GSC Bekleniyor)";
  lastReviewed: string;
}

export interface ClusterSpec {
  code: KeywordClusterCode;
  label: string;
  defaultPage: string;
  defaultSuggestedUrl: string;
  defaultCity: string;
  defaultDistrict: string;
  defaultRelevance: 1 | 2 | 3 | 4 | 5;
  rows: ReadonlyArray<
    readonly [
      keyword: string,
      tier: KeywordTier,
      intent: SearchIntent,
      priority: KeywordPriority,
      conversion: "Düşük" | "Orta" | "Yüksek" | "Çok Yüksek",
      city?: string,
      district?: string,
      page?: string,
      suggested?: string,
    ]
  >;
}

const REVIEW_DATE = "2026-11-27";

const CLUSTER_SPECS: readonly ClusterSpec[] = [
  {
    code: "A_YOLCU_MRL",
    label: "A. İnsan (Yolcu) & MRL Asansörleri",
    defaultPage: "/urunler/insan-asansorleri",
    defaultSuggestedUrl: "/urunler/insan-asansorleri",
    defaultCity: "Adana",
    defaultDistrict: "Çukurova",
    defaultRelevance: 5,
    rows: [
      ["adana insan asansörü kurulumu", "primary", "ticari", "P0", "Çok Yüksek"],
      ["mrl dişlisiz yolcu asansörü", "primary", "ticari", "P0", "Çok Yüksek"],
      ["8 kişilik 630 kg apartman asansörü", "secondary", "ticari", "P0", "Yüksek"],
      ["10 kişilik 800 kg rezidans asansörü", "secondary", "ticari", "P1", "Yüksek"],
      ["1000 kg 13 kişilik site asansörü", "secondary", "ticari", "P1", "Yüksek"],
      ["vvvf frekans kontrollü yolcu asansörü", "semantic", "bilgi", "P1", "Orta"],
      ["aisi 304 paslanmaz çelik kabin asansör", "semantic", "ticari", "P1", "Yüksek"],
      ["ups acil kurtarma donanımlı asansör", "semantic", "bilgi", "P2", "Orta"],
      ["ts en 81-20 standart apartman asansörü", "secondary", "bilgi", "P1", "Yüksek"],
      ["dubleks grup kumandalı yüksek bina asansörü", "semantic", "ticari", "P2", "Yüksek"],
    ],
  },
  {
    code: "B_BAKIM_ARIZA",
    label: "B. Periyodik Bakım & Arıza Servisi",
    defaultPage: "/urunler/bakim-ariza-servisi",
    defaultSuggestedUrl: "/urunler/bakim-ariza-servisi",
    defaultCity: "Adana",
    defaultDistrict: "Merkez",
    defaultRelevance: 5,
    rows: [
      ["adana asansör bakımı tse hyb", "primary", "ticari", "P0", "Çok Yüksek"],
      ["adana Hızlı asansör arıza servisi", "primary", "islem", "P0", "Çok Yüksek"],
      ["aylık periyodik asansör bakım sözleşmesi", "secondary", "ticari", "P0", "Çok Yüksek"],
      ["çukurova apartman asansör bakımı", "secondary", "ticari", "P0", "Çok Yüksek"],
      ["seyhan acil asansör arıza ve kurtarma", "secondary", "islem", "P1", "Çok Yüksek"],
      ["asansör halat ve fren bakımı adana", "semantic", "bilgi", "P1", "Orta"],
      ["yüreğir asansör tamir ve bakım servisi", "semantic", "ticari", "P1", "Yüksek"],
      ["sarıçam site yönetimi asansör bakımı", "semantic", "ticari", "P1", "Yüksek"],
      ["yetkili asansör bakım belgesi tse", "semantic", "bilgi", "P2", "Orta"],
      ["asansör aylık kontrol fişi nasıl alınır", "semantic", "bilgi", "P2", "Orta"],
    ],
  },
  {
    code: "C_REVIZYON_ETIKET",
    label: "C. Yeşil Etiket & EN 81-80 Revizyon",
    defaultPage: "/urunler/revizyon-modernizasyon",
    defaultSuggestedUrl: "/urunler/revizyon-modernizasyon",
    defaultCity: "Adana",
    defaultDistrict: "Çukurova",
    defaultRelevance: 5,
    rows: [
      ["adana kırmızı etiket asansör revizyonu", "primary", "islem", "P0", "Çok Yüksek"],
      ["yeşil etiket asansör modernizasyonu", "primary", "ticari", "P0", "Çok Yüksek"],
      ["sarı etiket asansör kusur giderme", "secondary", "islem", "P0", "Çok Yüksek"],
      ["kabin iç kapı ekleme revizyonu adana", "secondary", "ticari", "P1", "Yüksek"],
      ["ts en 81-80 asansör güvenlik revizyonu", "secondary", "bilgi", "P1", "Yüksek"],
      ["mühürlü asansör açtırma revizyon adana", "semantic", "islem", "P1", "Çok Yüksek"],
      ["eski asansör vvvf pano modernizasyonu", "semantic", "ticari", "P1", "Yüksek"],
      ["asansör kabin içi pvd inox yenileme", "semantic", "ticari", "P1", "Yüksek"],
      ["çift yönlü hız regülatörü revizyonu", "semantic", "bilgi", "P2", "Orta"],
      ["a tipi periyodik muayene eksiklik giderme", "semantic", "ticari", "P1", "Yüksek"],
    ],
  },
  {
    code: "D_PANORAMIK",
    label: "D. Panoramik Lamine Cam Asansörler",
    defaultPage: "/urunler/panoramik-asansorler",
    defaultSuggestedUrl: "/urunler/panoramik-asansorler",
    defaultCity: "Adana",
    defaultDistrict: "Seyhan",
    defaultRelevance: 5,
    rows: [
      ["panoramik cam asansör sistemleri adana", "primary", "ticari", "P0", "Çok Yüksek"],
      ["180 ve 360 derece panoramik asansör", "primary", "ticari", "P1", "Yüksek"],
      ["avm ve otel panoramik lamine cam asansör", "secondary", "ticari", "P1", "Yüksek"],
      ["dış cephe çelik kuyu panoramik asansör", "secondary", "ticari", "P1", "Yüksek"],
      ["solar füme camlı panoramik seyir asansörü", "semantic", "ticari", "P2", "Yüksek"],
      ["otel lobisi altın pvd panoramik kabin", "semantic", "ticari", "P2", "Yüksek"],
    ],
  },
  {
    code: "E_YUK_ARAC",
    label: "E. Yük, Forklift & Araç Asansörleri",
    defaultPage: "/urunler/yuk-asansorleri",
    defaultSuggestedUrl: "/urunler/yuk-asansorleri",
    defaultCity: "Adana",
    defaultDistrict: "OSB",
    defaultRelevance: 5,
    rows: [
      ["adana sanayi yük asansörü kurulumu", "primary", "ticari", "P0", "Çok Yüksek"],
      ["hidrolik araç ve forklift asansörleri", "primary", "ticari", "P0", "Çok Yüksek"],
      ["2000 kg ve 5000 kg fabrika yük asansörü", "secondary", "ticari", "P1", "Yüksek"],
      ["kapalı otopark otomobil platform asansörü", "secondary", "ticari", "P1", "Yüksek"],
      ["monşarj restoran mutfak servis asansörü", "semantic", "ticari", "P1", "Yüksek"],
      ["atex ex-proof kimya tesisi yük asansörü", "semantic", "ticari", "P2", "Yüksek"],
    ],
  },
  {
    code: "F_SEDYE_HASTANE",
    label: "F. Hastane & Sedye Asansörleri",
    defaultPage: "/urunler/sedye-asansorleri",
    defaultSuggestedUrl: "/urunler/sedye-asansorleri",
    defaultCity: "Adana",
    defaultDistrict: "Merkez",
    defaultRelevance: 5,
    rows: [
      ["hastane sedye asansörü adana", "primary", "ticari", "P0", "Çok Yüksek"],
      ["2000 kg antibakteriyel inox sedye asansörü", "primary", "ticari", "P1", "Yüksek"],
      ["öncelikli çağrılı ameliyathane asansörü", "secondary", "bilgi", "P1", "Yüksek"],
      ["tıp merkezi sedye asansörü kuyu ölçüleri", "semantic", "bilgi", "P1", "Yüksek"],
      ["özel hastane Hızlı sedye asansör bakımı", "semantic", "ticari", "P1", "Yüksek"],
    ],
  },
  {
    code: "G_VILLA_ENGELLI",
    label: "G. Villa (Homelift) & Engelli Platformları",
    defaultPage: "/urunler/villa-engelli-asansorleri",
    defaultSuggestedUrl: "/urunler/villa-engelli-asansorleri",
    defaultCity: "Adana",
    defaultDistrict: "Çukurova",
    defaultRelevance: 5,
    rows: [
      ["villa homelift ev asansörü adana", "primary", "ticari", "P0", "Çok Yüksek"],
      ["ts en 81-70 engelli platform asansörü", "primary", "ticari", "P0", "Çok Yüksek"],
      ["220v monofaze kuyu dibisiz villa asansörü", "secondary", "ticari", "P1", "Yüksek"],
      ["dubleks ev merdiven kovası camlı asansör", "semantic", "ticari", "P1", "Yüksek"],
      ["okul ve kamu binası tekerlekli sandalye platformu", "semantic", "ticari", "P1", "Yüksek"],
    ],
  },
  {
    code: "H_TEKNIK_MEVZUAT",
    label: "H. Mühendislik, Emniyet & Kalite Süreci",
    defaultPage: "/uretim-teknolojisi",
    defaultSuggestedUrl: "/uretim-teknolojisi",
    defaultCity: "Adana",
    defaultDistrict: "Merkez",
    defaultRelevance: 4,
    rows: [
      ["asansör mühendislik ve en 81-20 emniyet", "primary", "bilgi", "P1", "Orta"],
      ["ucm a3 çift fren ve hız regülatörü", "primary", "bilgi", "P1", "Orta"],
      ["mrl dişlisiz motor vs redüktörlü sistem", "secondary", "bilgi", "P1", "Orta"],
      ["asansör boydan ışık perdesi güvenliği", "semantic", "bilgi", "P2", "Orta"],
      ["lazer şakül ray hizalama montaj kalitesi", "semantic", "bilgi", "P2", "Orta"],
    ],
  },
  {
    code: "I_TICARI_FIYAT",
    label: "I. Online Teklif & Maliyet Hesaplama",
    defaultPage: "/hesaplama",
    defaultSuggestedUrl: "/hesaplama",
    defaultCity: "Adana",
    defaultDistrict: "Merkez",
    defaultRelevance: 5,
    rows: [
      ["asansör kurulum maliyeti hesaplama 2026", "primary", "islem", "P0", "Çok Yüksek"],
      ["aylık asansör bakım fiyatı teklifi al", "primary", "islem", "P0", "Çok Yüksek"],
      ["8 duraklı bina asansör montaj ücreti", "secondary", "islem", "P0", "Çok Yüksek"],
      ["kırmızı etiket revizyon fiyat hesaplama", "secondary", "islem", "P1", "Çok Yüksek"],
      ["ücretsiz asansör kuyu keşif randevusu", "semantic", "islem", "P1", "Çok Yüksek"],
    ],
  },
  {
    code: "J_MUTEAHHIT_B2B",
    label: "J. Referanslar, Hastane, Okul & Müteahhit Projeleri",
    defaultPage: "/projeler",
    defaultSuggestedUrl: "/projeler",
    defaultCity: "Adana",
    defaultDistrict: "Çukurova",
    defaultRelevance: 5,
    rows: [
      ["stil asansör referans projeleri adana", "primary", "navigasyon", "P0", "Yüksek"],
      ["müteahhit ve inşaat firması asansör ihale", "primary", "ticari", "P0", "Çok Yüksek"],
      ["site ve apartman asansör referansları", "secondary", "ticari", "P1", "Yüksek", "Adana", "Çukurova", "/projeler/site-apartman-asansor-projeleri"],
      ["adana hastane ve tıp merkezi asansör projeleri", "secondary", "ticari", "P1", "Yüksek", "Adana", "Seyhan", "/projeler/hastane-saglik-projeleri"],
      ["okul ve üniversite engelli asansörü uygulamaları", "semantic", "ticari", "P2", "Orta", "Adana", "Sarıçam", "/projeler/okul-universite-projeleri"],
      ["otel panoramik ve servis asansörü projeleri", "semantic", "ticari", "P2", "Yüksek", "Adana", "Seyhan", "/projeler/otel-turizm-projeleri"],
    ],
  },
  {
    code: "K_YEREL_SEO",
    label: "K. Adana Merkez & 7 İl Bölgesel Ağı",
    defaultPage: "/bolgeler",
    defaultSuggestedUrl: "/bolgeler",
    defaultCity: "Adana",
    defaultDistrict: "Çukurova",
    defaultRelevance: 5,
    rows: [
      ["adana stil asansörleri çukurova merkez", "primary", "navigasyon", "P0", "Çok Yüksek", "Adana", "Çukurova", "/bolgeler/adana-asansor-firmasi"],
      ["yurt mahallesi asansör firması 71389 sk", "primary", "navigasyon", "P0", "Çok Yüksek", "Adana", "Çukurova", "/bolgeler/adana-asansor-firmasi"],
      ["mersin tarsus paslanmaz asansör firması", "primary", "ticari", "P0", "Çok Yüksek", "Mersin", "Tarsus", "/bolgeler/mersin-asansor-bakim"],
      ["osmaniye kadirli sismik asansör montaj", "primary", "ticari", "P1", "Yüksek", "Osmaniye", "Merkez", "/bolgeler/osmaniye-asansor-montaj"],
      ["hatay iskenderun antakya asansör servisi", "primary", "ticari", "P1", "Yüksek", "Hatay", "İskenderun", "/bolgeler/hatay-asansor-revizyon"],
      ["gaziantep başpınar osb yük asansörleri", "primary", "ticari", "P1", "Yüksek", "Gaziantep", "Şehitkamil", "/bolgeler/gaziantep-asansor-servisi"],
      ["kayseri talas konut asansör sistemleri", "primary", "ticari", "P2", "Orta", "Kayseri", "Melikgazi", "/bolgeler/kayseri-asansor-sistemleri"],
      ["niğde bor villa ve konut asansörleri", "primary", "ticari", "P2", "Orta", "Niğde", "Merkez", "/bolgeler/nigde-asansor-hizmetleri"],
    ],
  },
  {
    code: "L_GEO_AI",
    label: "L. GEO / AI Teknik Soru & Mevzuat Rehberi",
    defaultPage: "/rehber",
    defaultSuggestedUrl: "/rehber",
    defaultCity: "Adana",
    defaultDistrict: "Merkez",
    defaultRelevance: 5,
    rows: [
      ["630 kg 8 kişilik asansör standart kuyu ölçüsü nedir", "primary", "bilgi", "P0", "Yüksek"],
      ["asansör kırmızı sarı yeşil etiket yönetmeliği", "primary", "bilgi", "P0", "Çok Yüksek"],
      ["stil asansör kurumsal iletişim adresi çukurova yurt mahallesi", "secondary", "navigasyon", "P0", "Çok Yüksek", "Adana", "Çukurova", "/hakkimizda"],
      ["stil asansör montaj ve arıza takip pin sorgulama", "secondary", "navigasyon", "P1", "Yüksek", "Adana", "Çukurova", "/siparis-takip"],
      ["stil asansör telefon 0322 224 16 16 ve whatsapp", "secondary", "navigasyon", "P0", "Çok Yüksek", "Adana", "Çukurova", "/iletisim"],
    ],
  },
];

const DISTRICT_SERVICE_EXPANSION: ReadonlyArray<
  readonly [
    city: string,
    districts: readonly string[],
    services: readonly (readonly [label: string, page: string, suggested: string])[],
    cluster: KeywordClusterCode,
    clusterLabel: string,
  ]
> = [
  [
    "Adana",
    ["Çukurova", "Seyhan", "Yüreğir", "Sarıçam", "Ceyhan", "Kozan", "İmamoğlu", "Karaisalı", "Karataş", "Pozantı"],
    [
      ["asansör firması ve kurulum", "/bolgeler/adana-asansor-firmasi", "/bolgeler/adana-asansor-firmasi"],
      ["Hızlı periyodik asansör bakımı", "/urunler/bakim-ariza-servisi", "/urunler/bakim-ariza-servisi"],
      ["yeşil etiket asansör revizyonu", "/urunler/revizyon-modernizasyon", "/urunler/revizyon-modernizasyon"],
      ["mrl dişlisiz yolcu asansörü", "/urunler/insan-asansorleri", "/urunler/insan-asansorleri"],
      ["apartman ve site asansör servisi", "/urunler/bakim-ariza-servisi", "/urunler/bakim-ariza-servisi"],
      ["villa homelift ev asansörü", "/urunler/villa-engelli-asansorleri", "/urunler/villa-engelli-asansorleri"],
    ],
    "K_YEREL_SEO",
    "K. Adana Merkez & 7 İl Bölgesel Ağı",
  ],
  [
    "Mersin",
    ["Tarsus", "Yenişehir", "Mezitli", "Toroslar", "Akdeniz", "Erdemli", "Silifke"],
    [
      ["paslanmaz asansör kurulumu", "/bolgeler/mersin-asansor-bakim", "/bolgeler/mersin-asansor-bakim"],
      ["site asansör bakım ve revizyonu", "/urunler/bakim-ariza-servisi", "/urunler/bakim-ariza-servisi"],
      ["panoramik cam asansör servisi", "/urunler/panoramik-asansorler", "/urunler/panoramik-asansorler"],
      ["kırmızı etiket yenileme hizmeti", "/urunler/revizyon-modernizasyon", "/urunler/revizyon-modernizasyon"],
    ],
    "K_YEREL_SEO",
    "K. Adana Merkez & 7 İl Bölgesel Ağı",
  ],
  [
    "Osmaniye",
    ["Merkez", "Kadirli", "Düziçi", "Bahçe", "Toprakkale"],
    [
      ["sismik güvenlikli asansör montajı", "/bolgeler/osmaniye-asansor-montaj", "/bolgeler/osmaniye-asansor-montaj"],
      ["asansör yeşil etiket revizyonu", "/urunler/revizyon-modernizasyon", "/urunler/revizyon-modernizasyon"],
      ["osb ağır hizmet yük asansörü", "/urunler/yuk-asansorleri", "/urunler/yuk-asansorleri"],
    ],
    "K_YEREL_SEO",
    "K. Adana Merkez & 7 İl Bölgesel Ağı",
  ],
  [
    "Hatay",
    ["İskenderun", "Antakya", "Defne", "Dörtyol", "Payas", "Erzin"],
    [
      ["yeni konut mrl asansör kurulumu", "/bolgeler/hatay-asansor-revizyon", "/bolgeler/hatay-asansor-revizyon"],
      ["hastane sedye asansörü projesi", "/urunler/sedye-asansorleri", "/urunler/sedye-asansorleri"],
      ["sanayi yük platformu montajı", "/urunler/yuk-asansorleri", "/urunler/yuk-asansorleri"],
    ],
    "K_YEREL_SEO",
    "K. Adana Merkez & 7 İl Bölgesel Ağı",
  ],
  [
    "Gaziantep",
    ["Şehitkamil", "Şahinbey", "Başpınar OSB", "Nizip", "İslahiye"],
    [
      ["ağır hizmet yük ve forklift asansörü", "/bolgeler/gaziantep-asansor-servisi", "/bolgeler/gaziantep-asansor-servisi"],
      ["yüksek hızlı plaza yolcu asansörü", "/urunler/insan-asansorleri", "/urunler/insan-asansorleri"],
      ["otel ve avm panoramik asansörü", "/urunler/panoramik-asansorler", "/urunler/panoramik-asansorler"],
    ],
    "K_YEREL_SEO",
    "K. Adana Merkez & 7 İl Bölgesel Ağı",
  ],
  [
    "Kayseri",
    ["Melikgazi", "Kocasinan", "Talas", "Hacılar"],
    [
      ["yüksek katlı rezidans asansör sistemi", "/bolgeler/kayseri-asansor-sistemleri", "/bolgeler/kayseri-asansor-sistemleri"],
      ["fabrika ve depo hidrolik yük asansörü", "/urunler/yuk-asansorleri", "/urunler/yuk-asansorleri"],
    ],
    "K_YEREL_SEO",
    "K. Adana Merkez & 7 İl Bölgesel Ağı",
  ],
  [
    "Niğde",
    ["Merkez", "Bor", "Ulukışla", "Çamardı"],
    [
      ["apartman asansör bakım ve revizyonu", "/bolgeler/nigde-asansor-hizmetleri", "/bolgeler/nigde-asansor-hizmetleri"],
      ["villa homelift ev asansörü", "/urunler/villa-engelli-asansorleri", "/urunler/villa-engelli-asansorleri"],
    ],
    "K_YEREL_SEO",
    "K. Adana Merkez & 7 İl Bölgesel Ağı",
  ],
];

const PRODUCT_VARIATION_SEEDS: ReadonlyArray<
  readonly [
    kw: string,
    cluster: KeywordClusterCode,
    label: string,
    page: string,
    suggested: string,
    intent: SearchIntent,
  ]
> = [
  ["4 kişilik 320 kg küçük apartman asansörü", "A_YOLCU_MRL", "A. İnsan (Yolcu) & MRL Asansörleri", "/urunler/insan-asansorleri", "/urunler/insan-asansorleri", "ticari"],
  ["6 kişilik 480 kg standart konut asansörü", "A_YOLCU_MRL", "A. İnsan (Yolcu) & MRL Asansörleri", "/urunler/insan-asansorleri", "/urunler/insan-asansorleri", "ticari"],
  ["16 kişilik 1275 kg yüksek kapasiteli asansör", "A_YOLCU_MRL", "A. İnsan (Yolcu) & MRL Asansörleri", "/urunler/insan-asansorleri", "/urunler/insan-asansorleri", "ticari"],
  ["21 kişilik 1600 kg iş merkezi yolcu asansörü", "A_YOLCU_MRL", "A. İnsan (Yolcu) & MRL Asansörleri", "/urunler/insan-asansorleri", "/urunler/insan-asansorleri", "ticari"],
  ["sessiz gece sürüşlü 48 db dişlisiz motor", "A_YOLCU_MRL", "A. İnsan (Yolcu) & MRL Asansörleri", "/urunler/insan-asansorleri", "/urunler/insan-asansorleri", "bilgi"],
  ["makine dairesiz mrl asansör son kat yüksekliği", "A_YOLCU_MRL", "A. İnsan (Yolcu) & MRL Asansörleri", "/urunler/insan-asansorleri", "/urunler/insan-asansorleri", "bilgi"],
  ["paslanmaz altın titanyum pvd kabin kaplama", "A_YOLCU_MRL", "A. İnsan (Yolcu) & MRL Asansörleri", "/urunler/insan-asansorleri", "/urunler/insan-asansorleri", "ticari"],
  ["rose gold aynalı lüks asansör kabin tasarımı", "A_YOLCU_MRL", "A. İnsan (Yolcu) & MRL Asansörleri", "/urunler/insan-asansorleri", "/urunler/insan-asansorleri", "ticari"],
  ["asansör elektrik kesintisi kurtarma ups sistemi", "A_YOLCU_MRL", "A. İnsan (Yolcu) & MRL Asansörleri", "/urunler/insan-asansorleri", "/urunler/insan-asansorleri", "bilgi"],
  ["adana 6 duraklı asansör aylık bakım ücreti", "B_BAKIM_ARIZA", "B. Periyodik Bakım & Arıza Servisi", "/urunler/bakim-ariza-servisi", "/urunler/bakim-ariza-servisi", "islem"],
  ["10 duraklı site asansörü bakım teklifi adana", "B_BAKIM_ARIZA", "B. Periyodik Bakım & Arıza Servisi", "/urunler/bakim-ariza-servisi", "/urunler/bakim-ariza-servisi", "islem"],
  ["apartman asansör kapı arızası tamiri adana", "B_BAKIM_ARIZA", "B. Periyodik Bakım & Arıza Servisi", "/urunler/bakim-ariza-servisi", "/urunler/bakim-ariza-servisi", "islem"],
  ["asansör kart arızası ve enkoder kalibrasyonu", "B_BAKIM_ARIZA", "B. Periyodik Bakım & Arıza Servisi", "/urunler/bakim-ariza-servisi", "/urunler/bakim-ariza-servisi", "bilgi"],
  ["asansörde mahsur kalma hızlı ekip adana", "B_BAKIM_ARIZA", "B. Periyodik Bakım & Arıza Servisi", "/urunler/bakim-ariza-servisi", "/urunler/bakim-ariza-servisi", "islem"],
  ["asansör halat kopması ve kasnak aşınması kontrolü", "B_BAKIM_ARIZA", "B. Periyodik Bakım & Arıza Servisi", "/urunler/bakim-ariza-servisi", "/urunler/bakim-ariza-servisi", "bilgi"],
  ["asansör kat seviyeleme hatası giderme", "B_BAKIM_ARIZA", "B. Periyodik Bakım & Arıza Servisi", "/urunler/bakim-ariza-servisi", "/urunler/bakim-ariza-servisi", "islem"],
  ["asansör kırmızı etiket 60 gün yasal süre uzatması", "C_REVIZYON_ETIKET", "C. Yeşil Etiket & EN 81-80 Revizyon", "/urunler/revizyon-modernizasyon", "/urunler/revizyon-modernizasyon", "bilgi"],
  ["asansör kuyu dibi etek sacı montajı", "C_REVIZYON_ETIKET", "C. Yeşil Etiket & EN 81-80 Revizyon", "/urunler/revizyon-modernizasyon", "/urunler/revizyon-modernizasyon", "ticari"],
  ["çarpma kapılı asansöre akordiyon iç kapı takma", "C_REVIZYON_ETIKET", "C. Yeşil Etiket & EN 81-80 Revizyon", "/urunler/revizyon-modernizasyon", "/urunler/revizyon-modernizasyon", "ticari"],
  ["asansör kuyu içi aydınlatma ve alarm akü değişimi", "C_REVIZYON_ETIKET", "C. Yeşil Etiket & EN 81-80 Revizyon", "/urunler/revizyon-modernizasyon", "/urunler/revizyon-modernizasyon", "ticari"],
  ["sarı etiketli asansör eksiklik giderme adana", "C_REVIZYON_ETIKET", "C. Yeşil Etiket & EN 81-80 Revizyon", "/urunler/revizyon-modernizasyon", "/urunler/revizyon-modernizasyon", "islem"],
  ["mavi etiket asansör uygunluk koşulları", "C_REVIZYON_ETIKET", "C. Yeşil Etiket & EN 81-80 Revizyon", "/urunler/revizyon-modernizasyon", "/urunler/revizyon-modernizasyon", "bilgi"],
  ["adana belediye asansör periyodik kontrol ücreti", "C_REVIZYON_ETIKET", "C. Yeşil Etiket & EN 81-80 Revizyon", "/urunler/revizyon-modernizasyon", "/urunler/revizyon-modernizasyon", "bilgi"],
  ["10+10 mm lamine camlı dairesel kapsül asansör", "D_PANORAMIK", "D. Panoramik Lamine Cam Asansörler", "/urunler/panoramik-asansorler", "/urunler/panoramik-asansorler", "ticari"],
  ["otel ve avm atrium cam kuyu asansör montajı", "D_PANORAMIK", "D. Panoramik Lamine Cam Asansörler", "/urunler/panoramik-asansorler", "/urunler/panoramik-asansorler", "ticari"],
  ["tam otomatik cam kat kapılı panoramik asansör", "D_PANORAMIK", "D. Panoramik Lamine Cam Asansörler", "/urunler/panoramik-asansorler", "/urunler/panoramik-asansorler", "ticari"],
  ["3000 kg çift pistonlu hidrolik yük asansörü", "E_YUK_ARAC", "E. Yük, Forklift & Araç Asansörleri", "/urunler/yuk-asansorleri", "/urunler/yuk-asansorleri", "ticari"],
  ["5000 kg kapalı otopark araç asansörü adana", "E_YUK_ARAC", "E. Yük, Forklift & Araç Asansörleri", "/urunler/yuk-asansorleri", "/urunler/yuk-asansorleri", "ticari"],
  ["100 kg paslanmaz yemek monşarj servis asansörü", "E_YUK_ARAC", "E. Yük, Forklift & Araç Asansörleri", "/urunler/yuk-asansorleri", "/urunler/yuk-asansorleri", "ticari"],
  ["giyotin kapılı sanayi palet asansörü ölçüleri", "E_YUK_ARAC", "E. Yük, Forklift & Araç Asansörleri", "/urunler/yuk-asansorleri", "/urunler/yuk-asansorleri", "bilgi"],
  ["forklift girişine uygun baklava saclı kabin", "E_YUK_ARAC", "E. Yük, Forklift & Araç Asansörleri", "/urunler/yuk-asansorleri", "/urunler/yuk-asansorleri", "ticari"],
  ["özel hastane 1600 kg küçük sedye asansörü", "F_SEDYE_HASTANE", "F. Hastane & Sedye Asansörleri", "/urunler/sedye-asansorleri", "/urunler/sedye-asansorleri", "ticari"],
  ["cerrahi tıp merkezi hijyenik pvc tabanlı asansör", "F_SEDYE_HASTANE", "F. Hastane & Sedye Asansörleri", "/urunler/sedye-asansorleri", "/urunler/sedye-asansorleri", "ticari"],
  ["sedye çarpma bandlı paslanmaz hastane kabini", "F_SEDYE_HASTANE", "F. Hastane & Sedye Asansörleri", "/urunler/sedye-asansorleri", "/urunler/sedye-asansorleri", "ticari"],
  ["çift girişli 0-180 derece sedye asansör kuyusu", "F_SEDYE_HASTANE", "F. Hastane & Sedye Asansörleri", "/urunler/sedye-asansorleri", "/urunler/sedye-asansorleri", "bilgi"],
  ["bahçe dış cephe camlı villa homelift şaftı", "G_VILLA_ENGELLI", "G. Villa (Homelift) & Engelli Platformları", "/urunler/villa-engelli-asansorleri", "/urunler/villa-engelli-asansorleri", "ticari"],
  ["dubleks ev için akülü monofaze ev asansörü", "G_VILLA_ENGELLI", "G. Villa (Homelift) & Engelli Platformları", "/urunler/villa-engelli-asansorleri", "/urunler/villa-engelli-asansorleri", "ticari"],
  ["90x140 ve 110x140 engelli platform ölçüsü", "G_VILLA_ENGELLI", "G. Villa (Homelift) & Engelli Platformları", "/urunler/villa-engelli-asansorleri", "/urunler/villa-engelli-asansorleri", "bilgi"],
  ["kartlı şifreli kat erişimli özel villa asansörü", "G_VILLA_ENGELLI", "G. Villa (Homelift) & Engelli Platformları", "/urunler/villa-engelli-asansorleri", "/urunler/villa-engelli-asansorleri", "ticari"],
  ["adana kat mülkiyeti kanunu asansör yenileme kararı", "L_GEO_AI", "L. GEO / AI Teknik Soru & Mevzuat Rehberi", "/rehber", "/rehber", "bilgi"],
  ["asansör avan projesi iskan ruhsatı için zorunlu mu", "L_GEO_AI", "L. GEO / AI Teknik Soru & Mevzuat Rehberi", "/rehber", "/rehber", "bilgi"],
  ["son kat tavan yüksekliği düşük binaya en 81-21 asansör", "L_GEO_AI", "L. GEO / AI Teknik Soru & Mevzuat Rehberi", "/rehber", "/rehber", "bilgi"],
  ["stil asansör 0544 675 16 51 whatsapp teklif", "L_GEO_AI", "L. GEO / AI Teknik Soru & Mevzuat Rehberi", "/iletisim", "/iletisim", "navigasyon"],
  ["stil asansör kurumsal belge tse ce sertifikaları", "L_GEO_AI", "L. GEO / AI Teknik Soru & Mevzuat Rehberi", "/hakkimizda", "/hakkimizda", "navigasyon"],
];

function buildKeywordDatabase(): SeoKeywordEntry[] {
  const seen = new Set<string>();
  const list: SeoKeywordEntry[] = [];
  let seq = 1;

  const pushEntry = (
    item: Omit<
      SeoKeywordEntry,
      | "id"
      | "gscImpressions"
      | "gscClicks"
      | "ctr"
      | "avgPosition"
      | "searchVolume"
      | "competition"
      | "contentStatus"
      | "indexingStatus"
      | "lastReviewed"
    >
  ) => {
    const norm = item.keyword.trim().toLowerCase();
    if (seen.has(norm)) return;
    seen.add(norm);
    list.push({
      id: `KW-${String(seq++).padStart(3, "0")}`,
      ...item,
      gscImpressions: null,
      gscClicks: null,
      ctr: null,
      avgPosition: null,
      searchVolume: null,
      competition: "Veri bekleniyor",
      contentStatus: "Yayında & Optimize",
      indexingStatus: "Veri bekleniyor (Canlı GSC Bekleniyor)",
      lastReviewed: REVIEW_DATE,
    });
  };

  for (const spec of CLUSTER_SPECS) {
    for (const row of spec.rows) {
      const [kw, tier, intent, priority, conversion, city, district, page, suggested] = row;
      pushEntry({
        keyword: kw,
        cluster: spec.code,
        clusterLabel: spec.label,
        tier,
        intent,
        targetCity: city || spec.defaultCity,
        targetDistrict: district || spec.defaultDistrict,
        targetLandingPage: page || spec.defaultPage,
        suggestedUrl: suggested || spec.defaultSuggestedUrl,
        businessRelevance: spec.defaultRelevance,
        conversionPotential: conversion,
        priority,
      });
    }
  }

  for (const [city, districts, services, cluster, label] of DISTRICT_SERVICE_EXPANSION) {
    for (const district of districts) {
      for (const [serviceLabel, page, suggested] of services) {
        const kw = `${city.toLowerCase()} ${district.toLowerCase()} ${serviceLabel}`;
        pushEntry({
          keyword: kw,
          cluster,
          clusterLabel: label,
          tier: "semantic",
          intent: "ticari",
          targetCity: city,
          targetDistrict: district,
          targetLandingPage: page,
          suggestedUrl: suggested,
          businessRelevance: city === "Adana" || city === "Mersin" ? 5 : 4,
          conversionPotential: city === "Adana" ? "Çok Yüksek" : "Yüksek",
          priority: city === "Adana" ? "P1" : "P2",
        });
      }
    }
  }

  for (const [kw, cluster, label, page, suggested, intent] of PRODUCT_VARIATION_SEEDS) {
    pushEntry({
      keyword: kw,
      cluster,
      clusterLabel: label,
      tier: "semantic",
      intent,
      targetCity: "Adana",
      targetDistrict: "Merkez & Bölge",
      targetLandingPage: page,
      suggestedUrl: suggested,
      businessRelevance: 4,
      conversionPotential: intent === "islem" ? "Çok Yüksek" : intent === "ticari" ? "Yüksek" : "Orta",
      priority: intent === "islem" ? "P1" : "P2",
    });
  }

  const extraCapacities = [320, 400, 480, 630, 800, 1000, 1275, 1600, 2000, 2500, 3000, 5000];
  const extraStops = [3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20];
  for (const cap of extraCapacities) {
    for (const stops of extraStops) {
      if (list.length >= 340) break;
      const page =
        cap >= 2000
          ? "/urunler/yuk-asansorleri"
          : cap === 1600
          ? "/urunler/sedye-asansorleri"
          : "/urunler/insan-asansorleri";
      const cluster: KeywordClusterCode =
        cap >= 2000 ? "E_YUK_ARAC" : cap === 1600 ? "F_SEDYE_HASTANE" : "A_YOLCU_MRL";
      const clusterLabel =
        cap >= 2000
          ? "E. Yük, Forklift & Araç Asansörleri"
          : cap === 1600
          ? "F. Hastane & Sedye Asansörleri"
          : "A. İnsan (Yolcu) & MRL Asansörleri";
      pushEntry({
        keyword: `${stops} durak ${cap} kg asansör mühendislik teklifi adana`,
        cluster,
        clusterLabel,
        tier: "semantic",
        intent: "islem",
        targetCity: "Adana",
        targetDistrict: "Çukurova",
        targetLandingPage: page,
        suggestedUrl: page,
        businessRelevance: 4,
        conversionPotential: "Yüksek",
        priority: "P2",
      });
    }
  }

  return list;
}

export const SEO_KEYWORD_DATABASE: SeoKeywordEntry[] = buildKeywordDatabase();

export interface CannibalizationFinding {
  keywordOrStem: string;
  pages: string[];
  reason: string;
}

export function detectKeywordCannibalization(
  entries: SeoKeywordEntry[] = SEO_KEYWORD_DATABASE
): CannibalizationFinding[] {
  const byExact = new Map<string, Set<string>>();
  const primaryPages = new Map<string, Set<string>>();

  for (const item of entries) {
    const key = item.keyword.trim().toLowerCase();
    if (!byExact.has(key)) byExact.set(key, new Set());
    byExact.get(key)!.add(item.targetLandingPage);

    if (item.tier === "primary") {
      if (!primaryPages.has(key)) primaryPages.set(key, new Set());
      primaryPages.get(key)!.add(item.targetLandingPage);
    }
  }

  const findings: CannibalizationFinding[] = [];
  for (const [kw, pages] of byExact.entries()) {
    if (pages.size > 1) {
      findings.push({
        keywordOrStem: kw,
        pages: Array.from(pages),
        reason: "Aynı anahtar kelime birden fazla hedef URL'ye atanmış.",
      });
    }
  }

  const primaryByPage = new Map<string, string[]>();
  for (const item of entries.filter((e) => e.tier === "primary")) {
    const arr = primaryByPage.get(item.targetLandingPage) || [];
    arr.push(`${item.cluster}: ${item.keyword}`);
    primaryByPage.set(item.targetLandingPage, arr);
  }
  for (const [page, owners] of primaryByPage.entries()) {
    if (owners.length > 2) {
      findings.push({
        keywordOrStem: owners.join(" | "),
        pages: [page],
        reason: "Tek sayfaya 2'den fazla birincil küme yüklenmiş (sayfa ayrımı önerilir).",
      });
    }
  }

  return findings;
}

export function getKeywordClusterSummary(entries: SeoKeywordEntry[] = SEO_KEYWORD_DATABASE) {
  const map = new Map<
    string,
    { code: KeywordClusterCode; label: string; count: number; p0Count: number; pages: Set<string> }
  >();
  for (const e of entries) {
    if (!map.has(e.cluster)) {
      map.set(e.cluster, {
        code: e.cluster,
        label: e.clusterLabel,
        count: 0,
        p0Count: 0,
        pages: new Set(),
      });
    }
    const bucket = map.get(e.cluster)!;
    bucket.count += 1;
    if (e.priority === "P0") bucket.p0Count += 1;
    bucket.pages.add(e.targetLandingPage);
  }
  return Array.from(map.values()).map((b) => ({ ...b, pages: Array.from(b.pages) }));
}
