import type {
  UserRole,
  RoleDefinition,
  FactoryPriceItem,
  FactoryServiceItem,
  InventoryItem,
  CheckInstrumentItem,
  CashLedgerItem,
  StaffPaymentItem,
  ApartmentElevatorRecord,
  MaintenanceLogItem,
} from "./erpTypes";

export const ROLE_DEFINITIONS: Record<UserRole, RoleDefinition> = {
  yonetici: {
    id: "yonetici",
    label: "Yönetici (Tam Yetki)",
    badgeColor: "bg-sky-500/15 text-sky-400 border-sky-500/30",
    description: "Tüm modüller, personel/rol yönetimi, fiyat tarifesi, stok düzeltme ve onay yetkileri.",
    maxDiscountPct: 50,
    allowedModules: [
      "control_center",
      "mail",
      "quotes",
      "maintenance",
      "finance",
      "inventory",
      "seo_geo",
      "governance",
      "crm",
      "orders",
      "production",
      "quality",
      "shipment",
      "reports",
    ],
    permissions: {
      canEditPrices: true,
      canApproveDiscount: true,
      canAdjustStock: true,
      canReleaseQualityHold: true,
      canCancelOrder: true,
      canManageProduction: true,
      canManageFinance: true,
      canViewCosts: true,
    },
  },
  satis_yoneticisi: {
    id: "satis_yoneticisi",
    label: "Proje & Satış Müdürü",
    badgeColor: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
    description: "CRM, keşif fırsatları, iskonto onayı, montaj/revizyon sözleşmeleri ve raporlar.",
    maxDiscountPct: 25,
    allowedModules: ["control_center", "crm", "quotes", "maintenance", "orders", "shipment", "finance", "reports", "seo_geo"],
    permissions: {
      canEditPrices: true,
      canApproveDiscount: true,
      canAdjustStock: false,
      canReleaseQualityHold: false,
      canCancelOrder: true,
      canManageProduction: false,
      canManageFinance: false,
      canViewCosts: true,
    },
  },
  satis: {
    id: "satis",
    label: "Keşif & Satış Uzmanı",
    badgeColor: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    description:
      "Site/bina yöneticileri, keşif, teklif ve sözleşme takibi; %10 üzeri iskonto onaya düşer.",
    maxDiscountPct: 10,
    allowedModules: ["control_center", "crm", "quotes", "maintenance", "orders", "shipment"],
    permissions: {
      canEditPrices: false,
      canApproveDiscount: false,
      canAdjustStock: false,
      canReleaseQualityHold: false,
      canCancelOrder: false,
      canManageProduction: false,
      canManageFinance: false,
      canViewCosts: false,
    },
  },
  uretim_planlama: {
    id: "uretim_planlama",
    label: "Montaj & Bakım Planlama",
    badgeColor: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    description: "Saha montaj rotası, aylık bakım takvimi, ekip ataması ve termin planlama.",
    maxDiscountPct: 0,
    allowedModules: [
      "control_center",
      "maintenance",
      "orders",
      "production",
      "inventory",
      "quality",
      "shipment",
      "reports",
    ],
    permissions: {
      canEditPrices: false,
      canApproveDiscount: false,
      canAdjustStock: false,
      canReleaseQualityHold: false,
      canCancelOrder: false,
      canManageProduction: true,
      canManageFinance: false,
      canViewCosts: true,
    },
  },
  operator: {
    id: "operator",
    label: "Saha Bakım & Montaj Teknisyeni",
    badgeColor: "bg-orange-500/15 text-orange-400 border-orange-500/30",
    description: "Atanmış saha montaj, revizyon, arıza ve periyodik bakım iş emirleri.",
    maxDiscountPct: 0,
    allowedModules: ["maintenance", "production", "quality"],
    permissions: {
      canEditPrices: false,
      canApproveDiscount: false,
      canAdjustStock: false,
      canReleaseQualityHold: false,
      canCancelOrder: false,
      canManageProduction: true,
      canManageFinance: false,
      canViewCosts: false,
    },
  },
  kalite: {
    id: "kalite",
    label: "EN 81-20/50 Muayene & Kalite",
    badgeColor: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    description: "Kuyu ön kontrol, A-tipi periyodik muayene öncesi güvenlik doğrulama ve yeşil etiket kontrolü.",
    maxDiscountPct: 0,
    allowedModules: ["control_center", "maintenance", "production", "quality", "shipment", "reports"],
    permissions: {
      canEditPrices: false,
      canApproveDiscount: false,
      canAdjustStock: false,
      canReleaseQualityHold: true,
      canCancelOrder: false,
      canManageProduction: false,
      canManageFinance: false,
      canViewCosts: false,
    },
  },
  depo_satinalma: {
    id: "depo_satinalma",
    label: "Yedek Parça & Depo",
    badgeColor: "bg-purple-500/15 text-purple-400 border-purple-500/30",
    description:
      "Motor, kumanda panosu, halat, kılavuz ray ve otomatik kapı yedek parça stok yönetimi.",
    maxDiscountPct: 0,
    allowedModules: ["control_center", "inventory", "quality", "shipment"],
    permissions: {
      canEditPrices: false,
      canApproveDiscount: false,
      canAdjustStock: true,
      canReleaseQualityHold: false,
      canCancelOrder: false,
      canManageProduction: false,
      canManageFinance: false,
      canViewCosts: true,
    },
  },
  finans: {
    id: "finans",
    label: "Finans & Bakım Tahsilat",
    badgeColor: "bg-teal-500/15 text-teal-400 border-teal-500/30",
    description: "Site/apartman bakım aidatı faturalama, hak ediş, kasa/banka ve mutabakat.",
    maxDiscountPct: 15,
    allowedModules: ["control_center", "maintenance", "orders", "finance", "reports"],
    permissions: {
      canEditPrices: false,
      canApproveDiscount: false,
      canAdjustStock: false,
      canReleaseQualityHold: false,
      canCancelOrder: false,
      canManageProduction: false,
      canManageFinance: true,
      canViewCosts: true,
    },
  },
};

export const INITIAL_PRICES: FactoryPriceItem[] = [
  {
    id: "insan-mrl-630",
    name: "MRL Dişlisiz İnsan Asansörü (8 Kişilik / 630 kg - Durak Bazı)",
    unitPrice: 125000,
    specification: "1.0 - 1.6 m/sn • EN 81-20",
    category: "İnsan Asansörü",
    stock: "Proje Bazlı",
    version: "2026-Asansor-v1",
  },
  {
    id: "insan-1000",
    name: "Yüksek Kapasiteli Konut & Plaza Asansörü (13 Kişi / 1000 kg)",
    unitPrice: 165000,
    specification: "1.6 - 2.0 m/sn • VVVF",
    category: "İnsan Asansörü",
    stock: "Proje Bazlı",
    version: "2026-Asansor-v1",
  },
  {
    id: "panoramik-cam",
    name: "Panoramik Lamine Cam Asansör Sistemi (AVM & Otel)",
    unitPrice: 210000,
    specification: "180° / 360° Lamine Cam",
    category: "Panoramik",
    stock: "Sipariş Üzeri",
    version: "2026-Asansor-v1",
  },
  {
    id: "sedye-2000",
    name: "Sedye & Hastane Asansörü (2000 kg / 304 Paslanmaz)",
    unitPrice: 245000,
    specification: "26 Kişi • AISI 304 İnox",
    category: "Sedye Asansörü",
    stock: "Proje Bazlı",
    version: "2026-Asansor-v1",
  },
  {
    id: "yuk-3000",
    name: "Ağır Hizmet Yük & Araç Asansörü (2000–5000 kg)",
    unitPrice: 195000,
    specification: "Hidrolik / Dişlili • EN 81",
    category: "Yük Asansörü",
    stock: "Proje Bazlı",
    version: "2026-Asansor-v1",
  },
  {
    id: "villa-homelift",
    name: "Villa & Engelli Homelift Asansörü (320–400 kg)",
    unitPrice: 135000,
    specification: "Düşük Kuyu Dibi • EN 81-41",
    category: "Villa / Engelli",
    stock: "Mevcut",
    version: "2026-Asansor-v1",
  },
  {
    id: "kabin-revizyon",
    name: "Lüks Kabin İçi Modernizasyon & Kapı Yenileme Paketi",
    unitPrice: 48000,
    specification: "PVD Gold / Siyah İnox / Satine",
    category: "Revizyon",
    stock: "Mevcut",
    version: "2026-Asansor-v1",
  },
  {
    id: "aylik-bakim",
    name: "Aylık Periyodik Bakım & Hızlı Arıza Sözleşmesi (Asansör Başı)",
    unitPrice: 2250,
    specification: "Aylık Kontrol + Acil Servis",
    category: "Bakım",
    stock: "Aktif",
    version: "2026-Asansor-v1",
  },
];

export const INITIAL_SERVICES: FactoryServiceItem[] = [
  { id: "srv-bakim", ad: "Aylık Periyodik Bakım ve Yağlama", fiyat: 2250, birim: "Ay" },
  { id: "srv-ariza", ad: "Hızlı Arıza Müdahale & Kurtarma Müdahalesi", fiyat: 1500, birim: "Servis" },
  { id: "srv-yesil", ad: "Kırmızı / Sarı Etiket Yasal Eksiklik Giderme", fiyat: 14500, birim: "Paket" },
  { id: "srv-pano", ad: "VVVF Frekans Kontrollü Kumanda Panosu Değişimi", fiyat: 32000, birim: "Adet" },
  { id: "srv-kapi", ad: "Otomatik Teleskopik Kabin & Kat Kapısı Dönüşümü", fiyat: 18500, birim: "Durak" },
  { id: "srv-halat", ad: "Çelik Halat & Hız Regülatörü Yenileme", fiyat: 12000, birim: "Set" },
  { id: "srv-ups", ad: "Otomatik Kurtarma (UPS / ARD) Sistemi Montajı", fiyat: 9500, birim: "Adet" },
  { id: "srv-kesif", ad: "Yerinde Teknik Kuyu Keşfi & Projelendirme", fiyat: 0, birim: "Ücretsiz" },
];

export const INITIAL_INVENTORY: InventoryItem[] = [];
export const INITIAL_CHECKS: CheckInstrumentItem[] = [];
export const INITIAL_CASH_LEDGER: CashLedgerItem[] = [];
export const INITIAL_STAFF_PAYMENTS: StaffPaymentItem[] = [];
export const INITIAL_APARTMENTS: ApartmentElevatorRecord[] = [];
export const INITIAL_MAINTENANCE_LOGS: MaintenanceLogItem[] = [];

export const DEFAULT_MAINTENANCE_CHECKLIST_ITEMS = [
  { key: "makine_motor", label: "Makine Dairesi & Motor Kontrolü" },
  { key: "fren_sistemi", label: "Fren Balata & Elektromanyetik Fren Ayarı" },
  { key: "halat_baglanti", label: "Çelik Halatlar, Kasnak & Denge Zinciri" },
  { key: "hiz_regulatoru", label: "Hız Regülatörü & Paraşüt Tertibatı" },
  { key: "kumanda_panosu", label: "Kumanda Panosu, VVVF Sürücü & Faz Koruma" },
  { key: "kabin_kapisi", label: "Otomatik Kabin Kapısı & Fotosel / Işık Perdesi" },
  { key: "kat_kapilari", label: "Kat Kapıları, Lirpomp & Emniyet Kilit Kontağı" },
  { key: "kuyu_dibi", label: "Kuyu Dibi, Tamponlar & Revizyon Stop Anahtarı" },
  { key: "ray_yaglama", label: "Klavuz Raylar, Patenler & Kabin Yağdanlıkları" },
  { key: "alarm_ups", label: "Acil Kurtarma (UPS/ARD), Diafon & Alarm Butonu" },
  { key: "aydinlatma_buton", label: "Kabin Aydınlatma, Fan & Kat/Kabin Butonları" },
  { key: "genel_seyir", label: "Kat Seviyeleme (Hizalama) & Genel Konfor Testi" },
] as const;

export const LEGACY_MOCK_IDS = new Set([
  "CEK-AL-202601",
  "CEK-AL-202602",
  "CEK-VER-202601",
  "KASA-2026-101",
  "KASA-2026-102",
  "KASA-2026-103",
  "stk-float-4mm",
  "stk-lowe-6mm",
  "stk-temp-8mm",
  "stk-lam-44",
  "stk-sarf-tiokol",
  "stk-sehpa-metal",
  "TKF-2026-8941",
  "TKF-2026-8940",
  "TKF-2026-8938",
  "TKF-2026-8935",
  "MSG-101",
  "MSG-102",
]);

/** Legacy role string -> canonical UserRole mapping for backward compatibility with existing user docs. */
export function normalizeUserRole(raw: unknown): UserRole | null {
  if (typeof raw !== "string") return null;
  const clean = raw.trim().toLowerCase();
  if (clean === "superadmin" || clean === "super_admin" || clean === "manager" || clean === "admin") return "yonetici";
  if (clean === "sales") return "satis";
  if (clean === "editor") return "satis_yoneticisi";
  if (
    clean === "yonetici" ||
    clean === "satis_yoneticisi" ||
    clean === "satis" ||
    clean === "uretim_planlama" ||
    clean === "operator" ||
    clean === "kalite" ||
    clean === "depo_satinalma" ||
    clean === "finans"
  ) {
    return clean;
  }
  return null;
}
