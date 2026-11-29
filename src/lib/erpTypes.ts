export type UserRole =
  | "yonetici"
  | "satis_yoneticisi"
  | "satis"
  | "uretim_planlama"
  | "operator"
  | "kalite"
  | "depo_satinalma"
  | "finans";

export const VALID_USER_ROLES: ReadonlySet<UserRole> = new Set<UserRole>([
  "yonetici",
  "satis_yoneticisi",
  "satis",
  "uretim_planlama",
  "operator",
  "kalite",
  "depo_satinalma",
  "finans",
]);

export interface RoleDefinition {
  id: UserRole;
  label: string;
  badgeColor: string;
  description: string;
  maxDiscountPct: number;
  allowedModules: string[];
  permissions: {
    canEditPrices: boolean;
    canApproveDiscount: boolean;
    canAdjustStock: boolean;
    canReleaseQualityHold: boolean;
    canCancelOrder: boolean;
    canManageProduction: boolean;
    canManageFinance: boolean;
    canViewCosts: boolean;
  };
}

export interface StaffUserRecord {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  active: boolean;
  tenantId?: string;
  updatedAt: number;
}

export interface QuoteLineItem {
  id: string;
  productType: string;
  specification: string;
  widthMm: number;
  heightMm: number;
  qty: number;
  serviceScope:
    | "Yok"
    | "Montaj Dahil"
    | "Proje + Montaj"
    | "Standart"
    | "Otomatik Teleskopik";
  extraStops: number;
  upsRescue: boolean;
  controlSystem: string;
  unitPrice: number;
  lineTotal: number;
}

export interface QuoteRevision {
  version: number;
  date: string;
  updatedBy: string;
  previousTotal: number;
  previousQty: number;
  dimensionsSummary: string;
  discountRate: number;
  priceListVersion: string;
  reason: string;
}

export interface DeliveryProof {
  deliveredAt: string;
  receivedBy: string;
  signatureRef: string;
  shippedQty: number;
  packageCount: number;
  damageNote?: string;
  verifiedByQr: boolean;
}

export interface QuoteItem {
  id: string;
  customerName: string;
  phone: string;
  email?: string;
  city: string;
  siteName?: string;
  customerType?: "Site / Apartman Yönetimi" | "Müteahhit / İnşaat" | "Hastane / Okul / Otel" | "Bireysel";
  salesRep?: string;
  leadSource?: string;
  productType: string;
  specification: string;
  dimensions: string;
  totalQty: number;
  estimatedPrice: number;
  discountRate?: number;
  extraCost?: number;
  lines?: QuoteLineItem[];
  priceListVersion?: string;
  validUntil?: string;
  version?: number;
  revisions?: QuoteRevision[];
  approvalStatus?: "approved" | "pending_approval" | "rejected";
  approvedBy?: string;
  technicalApproved?: boolean;
  paymentTerms?: "Peşin" | "%50 Avans + Teslimde" | "30 Gün Vadeli" | "60 Gün Vadeli";
  orderSnapshotAt?: string;
  cancelReason?: string;
  cancelledBy?: string;
  paymentStatus?: "unpaid" | "deposit" | "paid";
  paidAmount?: number;
  estimatedCost?: number;
  actualCost?: number;
  invoiceNo?: string;
  waybillNo?: string;
  syncId?: string;
  dueDate?: string;
  routeSteps?: number[];
  productionStage?: 1 | 2 | 3 | 4 | 5 | 6;
  stationStatus?: "waiting" | "running" | "paused" | "completed" | "quality_hold";
  assignedOperator?: string;
  machineName?: string;
  downtimeMinutes?: number;
  downtimeReason?: string;
  scrapQty?: number;
  scrapCost?: number;
  scrapReason?: string;
  scrapStation?: string;
  reservedLotNo?: string;
  qualityHold?: boolean;
  qualityHoldReason?: string;
  qualityDisposition?:
    | "Bekliyor"
    | "Yeniden İşleme"
    | "Şartlı Kabul"
    | "Hurda"
    | "Müşteri Onayı"
    | "Serbest";
  qualityInspector?: string;
  qualityCheckedAt?: string;
  estimatedDeliveryDate?: string;
  vehiclePlate?: string;
  driverName?: string;
  palletNo?: string;
  packageCount?: number;
  craneRequired?: boolean;
  deliveryAddress?: string;
  deliveryProof?: DeliveryProof;
  notes?: string;
  date: string;
  createdAt?: number;
  status: "new" | "in_review" | "quoted" | "approved" | "completed" | "cancelled";
  urgency?: "high" | "normal" | "low";
  trackingPin?: string;
  tenantId?: string;
  createdByUid?: string;
  assignedToUid?: string;
}

export interface ProductionOrderItem {
  id: string;
  trackingPin?: string;
  productType: string;
  specification: string;
  dimensions: string;
  totalQty: number;
  routeSteps?: number[];
  productionStage: 1 | 2 | 3 | 4 | 5 | 6;
  stationStatus?: QuoteItem["stationStatus"];
  assignedOperator?: string;
  machineName?: string;
  downtimeMinutes?: number;
  downtimeReason?: string;
  scrapQty?: number;
  scrapCost?: number;
  scrapReason?: string;
  scrapStation?: string;
  reservedLotNo?: string;
  qualityHold?: boolean;
  qualityHoldReason?: string;
  qualityDisposition?: QuoteItem["qualityDisposition"];
  qualityInspector?: string;
  qualityCheckedAt?: string;
  estimatedDeliveryDate?: string;
  vehiclePlate?: string;
  driverName?: string;
  palletNo?: string;
  packageCount?: number;
  craneRequired?: boolean;
  dueDate?: string;
  notes?: string;
  date: string;
  createdAt?: number;
  updatedAt?: number;
  status: QuoteItem["status"];
}

export interface PublicOrderTrackingItem {
  orderId: string;
  status: QuoteItem["status"];
  productionStage: 1 | 2 | 3 | 4 | 5 | 6;
  stationStatus?: QuoteItem["stationStatus"];
  qualityHold?: boolean;
  systemCategory?: string;
  estimatedDeliveryDate?: string;
  date: string;
  updatedAt: number;
}

export interface CustomerRecord {
  id: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  email?: string;
  taxOffice?: string;
  taxNumber?: string;
  city: string;
  siteName?: string;
  address?: string;
  customerType: "Site / Apartman Yönetimi" | "Müteahhit / İnşaat" | "Hastane / Okul / Otel" | "Bireysel";
  salesRep: string;
  paymentTerms: "Peşin" | "%50 Avans + Teslimde" | "30 Gün Vadeli" | "60 Gün Vadeli";
  creditLimit: number;
  kvkkConsent: boolean;
  notes?: string;
  createdAt: number;
  tenantId?: string;
  createdByUid?: string;
  assignedToUid?: string;
}

export type OpportunityStage =
  | "new_lead"
  | "measurement"
  | "technical_review"
  | "quote_prepared"
  | "quote_sent"
  | "negotiation"
  | "won"
  | "lost";

export interface OpportunityItem {
  id: string;
  customerName: string;
  phone: string;
  email?: string;
  city: string;
  siteName: string;
  source:
    | "Web Formu"
    | "Telefon"
    | "WhatsApp"
    | "E-Posta"
    | "Site Yönetimi Referansı"
    | "Fuar"
    | "Mevcut Müşteri Tavsiyesi";
  stage: OpportunityStage;
  productGroup: string;
  estimatedQty: number;
  estimatedAmount: number;
  targetDecisionDate: string;
  competitor?: string;
  nextAction: string;
  assignedRep: string;
  lossReason?:
    | "Fiyat"
    | "Termin"
    | "Teknik Uyumsuzluk"
    | "Proje İptali"
    | "Rakip"
    | "Ulaşılamama"
    | "Diğer";
  convertedQuoteId?: string;
  createdAt: number;
  date: string;
  tenantId?: string;
  createdByUid?: string;
  assignedToUid?: string;
}

export interface ActivityItem {
  id: string;
  type:
    | "Telefon Görüşmesi"
    | "Toplantı"
    | "Kuyu Keşfi"
    | "Saha Keşfi"
    | "Periyodik Bakım"
    | "WhatsApp Notu"
    | "Takip Görevi"
    | "Arıza Müdahale";
  customerName: string;
  relatedId?: string;
  summary: string;
  dueDate: string;
  assignedTo: string;
  completed: boolean;
  createdAt: number;
  tenantId?: string;
  createdByUid?: string;
  assignedToUid?: string;
}

export interface InventoryItem {
  id: string;
  code: string;
  name: string;
  category: "Motor & Tahrik" | "Kumanda & Elektronik" | "Kabin & Kapı" | "Halat & Ray" | "Güvenlik & Yedek Parça";
  specification: string;
  dimensions: string;
  supplier: string;
  warehouseLocation: string;
  lotNo: string;
  unit: "Adet" | "Takım" | "Metre" | "Kg";
  availableQty: number;
  reservedQty: number;
  quarantineQty: number;
  damagedQty: number;
  minStockLevel: number;
  unitCost: number;
  updatedAt?: string;
  tenantId?: string;
}

export interface PurchaseOrderItem {
  id: string;
  materialName: string;
  category: string;
  supplier: string;
  qty: number;
  unit: string;
  unitPrice: number;
  totalAmount: number;
  expectedDate: string;
  status: "Talep Açıldı" | "Onaylandı" | "Sipariş Verildi" | "Mal Kabul Yapıldı" | "Kalite Red";
  lotNo?: string;
  invoiceMatched?: boolean;
  supplierRating?: number;
  requestedBy: string;
  createdAt: number;
  date: string;
  tenantId?: string;
  createdByUid?: string;
  assignedToUid?: string;
}

export interface QualityInspectionItem {
  id: string;
  orderId: string;
  customerName: string;
  inspectionType:
    | "Girdi Kalite (Mal Kabul)"
    | "Kuyu & Ray Ön Kontrol"
    | "Montaj Proses Kontrol"
    | "Proses Kontrol (İstasyon)"
    | "EN 81-20/50 Final Muayene"
    | "Final Kalite (Yeşil Etiket Ön Kontrol)"
    | "Final Kalite (Sevk Öncesi)";
  stationName: string;
  dimensionToleranceOk: boolean;
  surfaceOk: boolean;
  chassisWeldOk: boolean;
  safetyDeviceOk: boolean;
  result:
    | "Kabul"
    | "Karantina (Blokaj)"
    | "Şartlı Kabul"
    | "Revizyon Gerekli"
    | "Hurda / Yeniden İşleme";
  disposition?: "Bekliyor" | "Yeniden İşleme" | "Şartlı Kabul" | "Hurda" | "Müşteri Onayı" | "Serbest";
  defectReason?: string;
  inspector: string;
  date: string;
  createdAt: number;
  tenantId?: string;
}

export interface AuditEventItem {
  id: string;
  actionType:
    | "PRICE_CHANGE"
    | "QUOTE_REVISION"
    | "DISCOUNT_APPROVAL"
    | "STOCK_ADJUSTMENT"
    | "QUALITY_HOLD"
    | "QUALITY_RELEASE"
    | "ORDER_CANCEL"
    | "INVOICE_CREATE"
    | "INVOICE_ISSUE"
    | "RBAC_DENIED"
    | "DATA_EXPORT"
    | "STAFF_ROLE_CHANGE";
  actorUid?: string;
  actorEmail: string;
  actorRole: UserRole;
  tenantId?: string;
  targetId: string;
  summary: string;
  timestamp: string;
  createdAt: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email?: string;
  city?: string;
  leadSource?: string;
  kind?: "quote" | "contact";
  subject: string;
  message: string;
  date: string;
  createdAt?: number;
  isRead: boolean;
  replied?: boolean;
  tenantId?: string;
  createdByUid?: string;
  assignedToUid?: string;
}

export interface FactoryPriceItem {
  id: string;
  name: string;
  unitPrice: number;
  specification: string;
  category?: string;
  stock?: string;
  version?: string;
  tenantId?: string;
}

export interface FactoryServiceItem {
  id: string;
  ad: string;
  fiyat: number;
  birim?: string;
  aktif?: boolean;
  tenantId?: string;
}

export interface CheckInstrumentItem {
  id: string;
  direction: "received" | "issued";
  instrumentType?: "Çek" | "Senet";
  serialNo: string;
  counterparty: string;
  bankName: string;
  amount: number;
  issueDate: string;
  dueDate: string;
  relatedOrderId?: string;
  endorsedTo?: string;
  status:
    | "Portföyde (Kasada)"
    | "Bankada Tahsilde"
    | "Ciro Edildi (Tedarikçiye)"
    | "Tahsil Edildi"
    | "Karşılıksız / Protestolu"
    | "Tedavülde (Ödeme Bekliyor)"
    | "Ödendi (Bankadan Çıktı)"
    | "İade / İptal";
  notes?: string;
  createdAt: number;
  tenantId?: string;
  createdByUid?: string;
  assignedToUid?: string;
}

export interface CashLedgerItem {
  id: string;
  type: "in" | "out";
  accountName:
    | "Merkez Nakit Kasa"
    | "Şantiye Nakit Kasa"
    | "Saha Servis Kasası"
    | "İş Bankası Ticari Hesap"
    | "Garanti BBVA POS / Ticari"
    | "Ziraat Bankası Kurumsal";
  category:
    | "Bakım Sözleşmesi Tahsilatı"
    | "Bakım / Proje Tahsilatı"
    | "Müşteri Sipariş Tahsilatı"
    | "Montaj / Revizyon Hak Edişi"
    | "Alınan Çek Tahsilatı"
    | "Alınan Çek / Senet Tahsilatı"
    | "Kesilen Çek Ödemesi"
    | "Kesilen Çek / Senet Ödemesi"
    | "Motor / Pano / Ekipman Alımı"
    | "Motor / Kumanda Panosu / Ekipman Alımı"
    | "Malzeme Siparişi / Tedarikçi Ödemesi"
    | "Saha Servis Araç & Yakıt Gideri"
    | "Nakliye / Yakıt / Vinç Gideri"
    | "Personel / Teknisyen Ödemesi"
    | "Personel / İşçilik Ödemesi"
    | "Fabrika Genel Gider / Enerji"
    | "Genel İşletme / Kira / Vergi"
    | "Diğer İşlem";
  counterparty: string;
  amount: number;
  referenceNo?: string;
  description: string;
  date: string;
  createdAt: number;
}

export interface StaffPaymentItem {
  id: string;
  staffName: string;
  staffRole: string;
  paymentType: "Maaş" | "Avans" | "Mesai / Prim" | "Yol / Yemek / Harcırah" | "SGK / Vergi";
  periodMonth: string;
  accountName: CashLedgerItem["accountName"];
  amount: number;
  status: "Ödendi" | "Bekliyor";
  paymentDate: string;
  notes?: string;
  cashLedgerId?: string;
  createdAt: number;
  tenantId?: string;
  createdByUid?: string;
}

export type ElevatorLabelColor =
  | "Yeşil Etiket"
  | "Mavi Etiket"
  | "Sarı Etiket"
  | "Kırmızı Etiket"
  | "Belirsiz";

export interface ApartmentElevatorRecord {
  id: string;
  buildingName: string;
  blockName?: string;
  elevatorCode: string;
  officialIdentityNo?: string;
  city: string;
  district: string;
  address?: string;
  managerName: string;
  managerPhone: string;
  elevatorType:
    | "İnsan (Yolcu) Asansörü"
    | "Yük / Araç Asansörü"
    | "Sedye / Hastane"
    | "Panoramik Cam"
    | "Villa / Engelli";
  capacityKg: string;
  stopsCount: number;
  driveType: "MRL Dişlisiz" | "Dişlili Elektrikli" | "Hidrolik";
  labelStatus: ElevatorLabelColor;
  monthlyFee: number;
  assignedTechnician?: string;
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
  annualInspectionDate?: string;
  contractStatus: "Aktif Sözleşme" | "Teklif Aşamasında" | "Pasif / Arşiv";
  notes?: string;
  createdAt: number;
  updatedAt: number;
  tenantId?: string;
  createdByUid?: string;
}

export interface MaintenanceChecklistEntry {
  key: string;
  label: string;
  status: "Uygun" | "Kusurlu / Müdahale Edildi" | "Değişim Gerekli" | "Uygulanamaz";
}

export interface MaintenanceLogItem {
  id: string;
  apartmentId: string;
  buildingName: string;
  blockName?: string;
  elevatorCode?: string;
  cityDistrict?: string;
  managerName?: string;
  managerPhone?: string;
  maintenanceType:
    | "Aylık Periyodik Bakım"
    | "Arıza Müdahale / Onarım"
    | "Revizyon / Parça Değişimi"
    | "Yıllık Muayene Hazırlığı";
  serviceDate: string;
  periodMonth: string;
  technicianName: string;
  labelAtService: ElevatorLabelColor;
  checklist: MaintenanceChecklistEntry[];
  actionsPerformed: string;
  partsReplaced?: string;
  totalServiceFee: number;
  paymentCollected?: boolean;
  paymentAccount?: CashLedgerItem["accountName"];
  nextDueDate?: string;
  managerSignedBy?: string;
  notes?: string;
  createdAt: number;
  tenantId?: string;
  createdByUid?: string;
}
