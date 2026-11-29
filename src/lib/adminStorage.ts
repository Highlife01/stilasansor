import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  where,
  runTransaction,
  type Query,
  type Unsubscribe,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { db, auth, isFirebaseConfigured } from "./firebase";
import {
  type UserRole,
  type RoleDefinition,
  type StaffUserRecord,
  type QuoteLineItem,
  type QuoteRevision,
  type DeliveryProof,
  type QuoteItem,
  type ProductionOrderItem,
  type PublicOrderTrackingItem,
  type CustomerRecord,
  type OpportunityStage,
  type OpportunityItem,
  type ActivityItem,
  type InventoryItem,
  type PurchaseOrderItem,
  type QualityInspectionItem,
  type AuditEventItem,
  type ContactMessage,
  type FactoryPriceItem,
  type FactoryServiceItem,
  type CheckInstrumentItem,
  type CashLedgerItem,
  type StaffPaymentItem,
  type ElevatorLabelColor,
  type ApartmentElevatorRecord,
  type MaintenanceChecklistEntry,
  type MaintenanceLogItem,
} from "./erpTypes";
import {
  ROLE_DEFINITIONS,
  INITIAL_INVENTORY,
  INITIAL_CHECKS,
  INITIAL_CASH_LEDGER,
  INITIAL_STAFF_PAYMENTS,
  INITIAL_APARTMENTS,
  INITIAL_MAINTENANCE_LOGS,
  DEFAULT_MAINTENANCE_CHECKLIST_ITEMS,
  LEGACY_MOCK_IDS,
  normalizeUserRole,
} from "./erpSeeds";
import {
  generateOrderId,
  generateTrackingPin,
  getOrderTrackingDocId,
  getPhoneTrackingDocId,
  normalizeOrderId,
  normalizeTrackingPin,
  normalizeTrPhone10,
  toProductionOrderItem,
  toPublicOrderTrackingItem,
} from "./orderTracking";
import { upgradeLegacyKeys } from "./legacyFieldMigration";

export {
  ROLE_DEFINITIONS,
  INITIAL_INVENTORY,
  INITIAL_CHECKS,
  INITIAL_CASH_LEDGER,
  INITIAL_STAFF_PAYMENTS,
  INITIAL_APARTMENTS,
  INITIAL_MAINTENANCE_LOGS,
  DEFAULT_MAINTENANCE_CHECKLIST_ITEMS,
  normalizeUserRole,
  generateOrderId,
  generateTrackingPin,
  toProductionOrderItem,
  toPublicOrderTrackingItem,
};

export type {
  UserRole,
  RoleDefinition,
  StaffUserRecord,
  QuoteLineItem,
  QuoteRevision,
  DeliveryProof,
  QuoteItem,
  ProductionOrderItem,
  PublicOrderTrackingItem,
  CustomerRecord,
  OpportunityStage,
  OpportunityItem,
  ActivityItem,
  InventoryItem,
  PurchaseOrderItem,
  QualityInspectionItem,
  AuditEventItem,
  ContactMessage,
  FactoryPriceItem,
  FactoryServiceItem,
  CheckInstrumentItem,
  CashLedgerItem,
  StaffPaymentItem,
  ElevatorLabelColor,
  ApartmentElevatorRecord,
  MaintenanceChecklistEntry,
  MaintenanceLogItem,
};

export interface AdminAuthState {
  sessionUid: string | null;
  authResolved: boolean;
  isAuthorizedStaff: boolean;
  assignedBackendRole: UserRole | null;
  canSimulateRoles: boolean;
}

export interface AdminSyncState {
  status: "idle" | "synced" | "error";
  lastSyncedAt: number | null;
  lastError: string | null;
  failedCount: number;
}

export interface PublicLeadSubmissionInput {
  kind: "quote" | "contact";
  customerName: string;
  phone: string;
  email?: string;
  city?: string;
  siteName?: string;
  leadSource?: string;
  productType?: string;
  specification?: string;
  dimensions?: string;
  totalQty?: number;
  notes?: string;
  subject?: string;
  message?: string;
  website?: string;
  formElapsedMs?: number;
}

export interface PublicLeadSubmissionResult {
  ok: boolean;
  id?: string;
  messageId?: string;
  trackingPin?: string;
  date?: string;
  error?: string;
}

const TENANT_ID = "stilasansor";
const TRANSACTIONAL_QUERY_LIMIT = 250;
const CATALOG_QUERY_LIMIT = 500;
const STAFF_QUERY_LIMIT = 100;

const UNSCOPED_LEGACY_KEYS = [
  "stilasansor_quotes_v1",
  "stilasansor_messages_v1",
  "stilasansor_visitor_telemetry_v1",
  "stilasansor_live_v3_quotes",
  "stilasansor_live_v3_messages",
  "stilasansor_live_v3_checks",
  "stilasansor_live_v3_cash_ledger",
  "stilasansor_live_v3_customers",
  "stilasansor_live_v3_opportunities",
  "stilasansor_live_v3_activities",
  "stilasansor_live_v3_staff_payments",
] as const;

const COLLECTIONS = {
  QUOTES: "stilasansor_quotes",
  PRODUCTION_ORDERS: "stilasansor_production_orders",
  ORDER_TRACKING: "stilasansor_order_tracking",
  PUBLIC_LEADS: "stilasansor_public_leads",
  MESSAGES: "stilasansor_messages",
  PRICES: "stilasansor_prices",
  SERVICES: "stilasansor_services",
  CUSTOMERS: "stilasansor_customers",
  OPPORTUNITIES: "stilasansor_opportunities",
  ACTIVITIES: "stilasansor_activities",
  INVENTORY: "stilasansor_inventory",
  PURCHASES: "stilasansor_purchases",
  QUALITY: "stilasansor_quality",
  AUDIT_LOGS: "stilasansor_audit_logs",
  CHECKS: "stilasansor_checks",
  CASH_LEDGER: "stilasansor_cash_ledger",
  STAFF_PAYMENTS: "stilasansor_staff_payments",
  APARTMENTS: "stilasansor_apartments",
  MAINTENANCE_LOGS: "stilasansor_maintenance_logs",
  USERS: "stilasansor_users",
};

function boundedQuery(colName: string, maxDocs: number, orderByCreated = true): Query {
  const colRef = collection(db, colName);
  return orderByCreated
    ? query(colRef, orderBy("createdAt", "desc"), limit(maxDocs))
    : query(colRef, limit(maxDocs));
}

export function generateUniqueId(prefix: string): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${ts}-${rnd}`;
}

function stripUndefined<T extends object>(obj: T): Record<string, Partial<unknown> | undefined> {
  const clean: Record<string, Partial<unknown> | undefined> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      clean[key] = value as Partial<unknown>;
    }
  }
  return clean;
}

export function formatTrNow(): string {
  return new Date().toLocaleString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function statusToDefaultStage(status: QuoteItem["status"]): 1 | 2 | 3 | 4 | 5 | 6 {
  switch (status) {
    case "new":
      return 1;
    case "in_review":
      return 2;
    case "quoted":
      return 3;
    case "approved":
      return 4;
    case "completed":
      return 6;
    default:
      return 1;
  }
}

class ActiveDataStore {
  private quotes: QuoteItem[] = [];
  private productionOrders: ProductionOrderItem[] = [];
  private messages: ContactMessage[] = [];
  private directMessages: ContactMessage[] = [];
  private publicLeadMessages: ContactMessage[] = [];
  private publicLeadIds: Set<string> = new Set();
  private prices: FactoryPriceItem[] = [];
  private services: FactoryServiceItem[] = [];
  private customers: CustomerRecord[] = [];
  private opportunities: OpportunityItem[] = [];
  private activities: ActivityItem[] = [];
  private inventory: InventoryItem[] = [...INITIAL_INVENTORY];
  private purchases: PurchaseOrderItem[] = [];
  private qualityInspections: QualityInspectionItem[] = [];
  private auditLogs: AuditEventItem[] = [];
  private checks: CheckInstrumentItem[] = [...INITIAL_CHECKS];
  private cashLedger: CashLedgerItem[] = [...INITIAL_CASH_LEDGER];
  private staffPayments: StaffPaymentItem[] = [...INITIAL_STAFF_PAYMENTS];
  private apartments: ApartmentElevatorRecord[] = [...INITIAL_APARTMENTS];
  private maintenanceLogs: MaintenanceLogItem[] = [...INITIAL_MAINTENANCE_LOGS];
  private staffUsers: StaffUserRecord[] = [];

  private sessionUid: string | null = null;
  private authResolved = false;
  private isAuthorizedStaff = false;
  private assignedBackendRole: UserRole | null = null;
  private activeRole: UserRole = "yonetici";

  private syncState: AdminSyncState = {
    status: "idle",
    lastSyncedAt: null,
    lastError: null,
    failedCount: 0,
  };

  private realtimeUnsubscribers: Unsubscribe[] = [];

  private quoteListeners: Set<(quotes: QuoteItem[]) => void> = new Set();
  private messageListeners: Set<(messages: ContactMessage[]) => void> = new Set();
  private priceListeners: Set<(prices: FactoryPriceItem[]) => void> = new Set();
  private serviceListeners: Set<(services: FactoryServiceItem[]) => void> = new Set();
  private customerListeners: Set<(customers: CustomerRecord[]) => void> = new Set();
  private opportunityListeners: Set<(items: OpportunityItem[]) => void> = new Set();
  private activityListeners: Set<(items: ActivityItem[]) => void> = new Set();
  private inventoryListeners: Set<(items: InventoryItem[]) => void> = new Set();
  private purchaseListeners: Set<(items: PurchaseOrderItem[]) => void> = new Set();
  private qualityListeners: Set<(items: QualityInspectionItem[]) => void> = new Set();
  private auditListeners: Set<(items: AuditEventItem[]) => void> = new Set();
  private checkListeners: Set<(items: CheckInstrumentItem[]) => void> = new Set();
  private cashLedgerListeners: Set<(items: CashLedgerItem[]) => void> = new Set();
  private staffPaymentListeners: Set<(items: StaffPaymentItem[]) => void> = new Set();
  private apartmentListeners: Set<(items: ApartmentElevatorRecord[]) => void> = new Set();
  private maintenanceLogListeners: Set<(items: MaintenanceLogItem[]) => void> = new Set();
  private sessionListeners: Set<(uid: string | null) => void> = new Set();
  private roleListeners: Set<(role: UserRole) => void> = new Set();
  private authStateListeners: Set<(state: AdminAuthState) => void> = new Set();
  private syncStateListeners: Set<(state: AdminSyncState) => void> = new Set();
  private staffUsersListeners: Set<(items: StaffUserRecord[]) => void> = new Set();

  constructor() {
    // İş verisi tarayıcıda saklanmaz: eski sürümlerden kalan yerel kopyaları temizle, yalnızca Firestore ile çalış
    this.wipeOperationalLocalStorage();
    this.initRealtimeFirebaseSync();
  }

  private wipeOperationalLocalStorage(): void {
    try {
      if (typeof window === "undefined" || !window.localStorage) return;
      for (const legacyKey of UNSCOPED_LEGACY_KEYS) {
        localStorage.removeItem(legacyKey);
      }
      if (isFirebaseConfigured) {
        const toRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i += 1) {
          const k = localStorage.key(i);
          if (k && (k.startsWith("stilasansor_live_v3_") || k.startsWith("stilasansor_iso_"))) {
            toRemove.push(k);
          }
        }
        toRemove.forEach((k) => localStorage.removeItem(k));
      }
    } catch {
      // Ignore storage access errors
    }
  }

  private resetAllOperationalMemory(notifyListeners = true): void {
    this.quotes = [];
    this.productionOrders = [];
    this.messages = [];
    this.directMessages = [];
    this.publicLeadMessages = [];
    this.publicLeadIds.clear();
    this.customers = [];
    this.opportunities = [];
    this.activities = [];
    this.inventory = [...INITIAL_INVENTORY];
    this.purchases = [];
    this.qualityInspections = [];
    this.auditLogs = [];
    this.checks = [...INITIAL_CHECKS];
    this.cashLedger = [...INITIAL_CASH_LEDGER];
    this.staffPayments = [...INITIAL_STAFF_PAYMENTS];
    this.apartments = [...INITIAL_APARTMENTS];
    this.maintenanceLogs = [...INITIAL_MAINTENANCE_LOGS];
    this.staffUsers = [];
    this.prices = [];
    this.services = [];
    this.wipeOperationalLocalStorage();

    if (notifyListeners) {
      this.notifyQuotes();
      this.notifyMessages();
      this.notifyCustomers();
      this.notifyOpportunities();
      this.notifyActivities();
      this.notifyInventory();
      this.notifyPurchases();
      this.notifyQuality();
      this.notifyAuditLogs();
      this.notifyChecks();
      this.notifyCashLedger();
      this.notifyStaffPayments();
      this.notifyApartments();
      this.notifyMaintenanceLogs();
      this.notifyPrices();
      this.notifyServices();
      this.notifyStaffUsers();
    }
  }

  private initRealtimeFirebaseSync(): void {
    if (typeof window === "undefined" || !isFirebaseConfigured) return;

    try {
      onAuthStateChanged(auth, (user) => {
        if (!user) {
          this.sessionUid = null;
          this.assignedBackendRole = null;
          this.isAuthorizedStaff = false;
          this.authResolved = true;
          this.activeRole = "yonetici";
          this.detachRealtimeListeners();
          this.resetAllOperationalMemory(true);
          this.notifySession();
          this.notifyAuthState();
          this.notifyRole();
          return;
        }

        const isAccountSwitch = this.sessionUid !== null && this.sessionUid !== user.uid;
        this.sessionUid = user.uid;
        this.assignedBackendRole = null;
        this.isAuthorizedStaff = false;
        this.authResolved = false;
        this.detachRealtimeListeners();
        if (
          isAccountSwitch ||
          this.quotes.length > 0 ||
          this.customers.length > 0 ||
          this.checks.length > 0 ||
          this.cashLedger.length > 0 ||
          this.staffPayments.length > 0 ||
          this.apartments.length > 0 ||
          this.maintenanceLogs.length > 0 ||
          this.messages.length > 0
        ) {
          this.resetAllOperationalMemory(true);
        }
        this.notifySession();
        this.notifyAuthState();

        void this.resolveBackendUserRole(user.uid);
      });
    } catch (err) {
      this.authResolved = true;
      this.recordSyncError("Oturum dinleyicisi", err);
      this.notifyAuthState();
    }
  }

  private formatSyncError(operation: string, err: unknown): string {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code || "")
        : "";
    const msg =
      err instanceof Error ? err.message : typeof err === "string" ? err : "Bilinmeyen bağlantı/yetki hatası";
    if (code.includes("permission-denied") || msg.includes("PERMISSION_DENIED")) {
      return `${operation}: Firestore yetkisi reddedildi (PERMISSION_DENIED). Değişiklik sunucuya kaydedilemedi.`;
    }
    if (code.includes("unavailable") || msg.toLowerCase().includes("network")) {
      return `${operation}: Sunucu bağlantısı kurulamadı. Değişiklik yalnızca yerel önbellekte, eşitlenemedi.`;
    }
    return `${operation}: Sunucu eşitlemesi başarısız (${msg}).`;
  }

  private recordSyncSuccess(): void {
    this.syncState = {
      status: "synced",
      lastSyncedAt: Date.now(),
      lastError: null,
      failedCount: this.syncState.failedCount,
    };
    this.notifySyncState();
  }

  private recordSyncError(operation: string, err: unknown): void {
    const readable = this.formatSyncError(operation, err);
    console.warn("[StillAsansorSync]", readable, err);
    this.syncState = {
      status: "error",
      lastSyncedAt: this.syncState.lastSyncedAt,
      lastError: readable,
      failedCount: this.syncState.failedCount + 1,
    };
    this.notifySyncState();
  }

  private persistWrite(operation: string, promise: Promise<unknown>): void {
    void promise
      .then(() => {
        this.recordSyncSuccess();
      })
      .catch((err) => {
        this.recordSyncError(operation, err);
      });
  }

  public getSyncState(): AdminSyncState {
    return { ...this.syncState };
  }

  public clearSyncError(): void {
    this.syncState = {
      ...this.syncState,
      status: this.syncState.lastSyncedAt ? "synced" : "idle",
      lastError: null,
    };
    this.notifySyncState();
  }

  public subscribeSyncState(callback: (state: AdminSyncState) => void): () => void {
    this.syncStateListeners.add(callback);
    callback(this.getSyncState());
    return () => this.syncStateListeners.delete(callback);
  }

  private notifySyncState(): void {
    const current = this.getSyncState();
    this.syncStateListeners.forEach((cb) => cb(current));
  }

  private canRoleReadQuotes(role: UserRole | null): boolean {
    return role === "yonetici" || role === "satis_yoneticisi" || role === "satis" || role === "finans";
  }

  private canRoleSell(role: UserRole | null): boolean {
    return role === "yonetici" || role === "satis_yoneticisi" || role === "satis";
  }

  private canRoleFinance(role: UserRole | null): boolean {
    return role === "yonetici" || role === "finans" || role === "satis_yoneticisi";
  }

  private canRolePurchases(role: UserRole | null): boolean {
    return (
      this.canRoleSell(role) ||
      this.canRoleFinance(role) ||
      role === "uretim_planlama" ||
      role === "depo_satinalma"
    );
  }

  private canRoleAudit(role: UserRole | null): boolean {
    return role === "yonetici" || role === "finans" || role === "kalite";
  }

  private isStaffSessionLockedOut(): boolean {
    return this.sessionUid !== null && !this.isAuthorizedStaff;
  }

  private get isVitestEnv(): boolean {
    return (
      (typeof import.meta !== "undefined" && Boolean(import.meta.env?.VITEST)) ||
      (typeof process !== "undefined" && Boolean(process.env?.VITEST))
    );
  }

  private canReadOperationalStore(): boolean {
    if (this.isStaffSessionLockedOut()) return false;
    if (isFirebaseConfigured && !this.isVitestEnv) {
      return this.isAuthorizedStaff;
    }
    return true;
  }

  private canMutateStore(operation: string): boolean {
    if (this.isStaffSessionLockedOut()) {
      this.recordSyncError(operation, new Error("Yetkisiz hesap oturumu ile veri değiştirilemez."));
      return false;
    }
    if (isFirebaseConfigured && !this.isVitestEnv && (!this.sessionUid || !this.isAuthorizedStaff)) {
      this.recordSyncError(
        operation,
        new Error("Yetkili personel oturumu açılmadan değişiklik kaydedilemez.")
      );
      return false;
    }
    return true;
  }

  private isVisibleToCurrentSalesRep(item: {
    assignedToUid?: string;
    createdByUid?: string;
  }): boolean {
    if (this.sessionUid === null || this.assignedBackendRole !== "satis") {
      return true;
    }
    return (
      !item.assignedToUid ||
      item.assignedToUid === this.sessionUid ||
      item.createdByUid === this.sessionUid
    );
  }

  private productionOrderToSafeQuote(po: ProductionOrderItem): QuoteItem {
    return {
      id: po.id,
      trackingPin: po.trackingPin,
      customerName: `İş Emri #${po.id}`,
      phone: "",
      city: "Adana",
      productType: po.productType,
      specification: po.specification,
      dimensions: po.dimensions,
      totalQty: po.totalQty,
      estimatedPrice: 0,
      routeSteps: po.routeSteps,
      productionStage: po.productionStage,
      stationStatus: po.stationStatus,
      assignedOperator: po.assignedOperator,
      machineName: po.machineName,
      downtimeMinutes: po.downtimeMinutes,
      downtimeReason: po.downtimeReason,
      scrapQty: po.scrapQty,
      scrapCost: po.scrapCost,
      scrapReason: po.scrapReason,
      scrapStation: po.scrapStation,
      reservedLotNo: po.reservedLotNo,
      qualityHold: po.qualityHold,
      qualityHoldReason: po.qualityHoldReason,
      qualityDisposition: po.qualityDisposition,
      qualityInspector: po.qualityInspector,
      qualityCheckedAt: po.qualityCheckedAt,
      estimatedDeliveryDate: po.estimatedDeliveryDate,
      vehiclePlate: po.vehiclePlate,
      driverName: po.driverName,
      palletNo: po.palletNo,
      packageCount: po.packageCount,
      craneRequired: po.craneRequired,
      dueDate: po.dueDate,
      notes: po.notes,
      date: po.date,
      createdAt: po.createdAt,
      status: po.status,
    };
  }

  private applyProductionOrdersMerge(): void {
    const prodMap = new Map(this.productionOrders.map((p) => [p.id, p]));

    if (this.sessionUid && !this.canRoleReadQuotes(this.assignedBackendRole)) {
      this.quotes = this.productionOrders.map((po) => this.productionOrderToSafeQuote(po));
      this.quotes.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      this.notifyQuotes();
      return;
    }

    if (prodMap.size === 0) return;

    let changed = false;
    this.quotes = this.quotes.map((q) => {
      const po = prodMap.get(q.id);
      if (!po) return q;
      if ((po.updatedAt || 0) < (q.createdAt || 0)) return q;
      changed = true;
      return {
        ...q,
        productionStage: po.productionStage ?? q.productionStage,
        stationStatus: po.stationStatus ?? q.stationStatus,
        assignedOperator: po.assignedOperator ?? q.assignedOperator,
        machineName: po.machineName ?? q.machineName,
        downtimeMinutes: po.downtimeMinutes ?? q.downtimeMinutes,
        downtimeReason: po.downtimeReason ?? q.downtimeReason,
        scrapQty: po.scrapQty ?? q.scrapQty,
        scrapCost: po.scrapCost ?? q.scrapCost,
        scrapReason: po.scrapReason ?? q.scrapReason,
        scrapStation: po.scrapStation ?? q.scrapStation,
        reservedLotNo: po.reservedLotNo ?? q.reservedLotNo,
        qualityHold: po.qualityHold ?? q.qualityHold,
        qualityHoldReason: po.qualityHoldReason ?? q.qualityHoldReason,
        qualityDisposition: po.qualityDisposition ?? q.qualityDisposition,
        qualityInspector: po.qualityInspector ?? q.qualityInspector,
        qualityCheckedAt: po.qualityCheckedAt ?? q.qualityCheckedAt,
        estimatedDeliveryDate: po.estimatedDeliveryDate ?? q.estimatedDeliveryDate,
        vehiclePlate: po.vehiclePlate ?? q.vehiclePlate,
        driverName: po.driverName ?? q.driverName,
        palletNo: po.palletNo ?? q.palletNo,
        packageCount: po.packageCount ?? q.packageCount,
        craneRequired: po.craneRequired ?? q.craneRequired,
        status: po.status ?? q.status,
      };
    });
    if (changed) {
      this.notifyQuotes();
    }
  }

  private async resolveBackendUserRole(uid: string): Promise<void> {
    try {
      const currentUser = auth.currentUser;
      const isEmailVerified = Boolean(currentUser?.emailVerified);

      const userSnap = await getDoc(doc(db, COLLECTIONS.USERS, uid)).catch((err) => {
        this.recordSyncError("Personel yetki belgesi okuma", err);
        return null;
      });

      if (auth.currentUser && auth.currentUser.uid !== uid) return;

      // Authoritative real-time tenant, active flag, verified email, and role check from Firestore
      const userData = userSnap && userSnap.exists() ? userSnap.data() : null;
      const docActive = userData ? userData.active === true : false;
      const docRole = userData ? normalizeUserRole(userData.role) : null;
      const docTenantOk = !userData?.tenantId || userData.tenantId === TENANT_ID;

      let resolvedRole: UserRole | null = null;
      let authorized = false;

      if (isEmailVerified && docActive && docTenantOk && docRole) {
        resolvedRole = docRole;
        authorized = true;
      }

      this.assignedBackendRole = resolvedRole;
      this.isAuthorizedStaff = authorized;
      this.authResolved = true;
      if (resolvedRole) {
        this.activeRole = resolvedRole;
      }

      if (!authorized) {
        this.detachRealtimeListeners();
        this.resetAllOperationalMemory(true);
        this.notifyAuthState();
        this.notifyRole();
        return;
      }

      // Enforce per-role memory slices so privileged data never survives a role downgrade
      if (!this.canRoleReadQuotes(resolvedRole)) {
        this.quotes = [];
        this.notifyQuotes();
      }
      if (!this.canRoleSell(resolvedRole)) {
        this.messages = [];
        this.opportunities = [];
        this.activities = [];
        this.notifyMessages();
        this.notifyOpportunities();
        this.notifyActivities();
      }
      if (!(this.canRoleSell(resolvedRole) || this.canRoleFinance(resolvedRole))) {
        this.customers = [];
        this.notifyCustomers();
      }
      if (!this.canRoleFinance(resolvedRole)) {
        this.checks = [];
        this.cashLedger = [];
        this.staffPayments = [];
        this.notifyChecks();
        this.notifyCashLedger();
        this.notifyStaffPayments();
      }
      if (!this.canRolePurchases(resolvedRole)) {
        this.purchases = [];
        this.notifyPurchases();
      }
      if (!this.canRoleAudit(resolvedRole)) {
        this.auditLogs = [];
        this.notifyAuditLogs();
      }
      if (resolvedRole !== "yonetici") {
        this.staffUsers = [];
        this.notifyStaffUsers();
      }

      this.notifyAuthState();
      this.notifyRole();

      this.detachRealtimeListeners();
      this.attachRealtimeListeners();
    } catch (err) {
      this.assignedBackendRole = null;
      this.isAuthorizedStaff = false;
      this.authResolved = true;
      this.detachRealtimeListeners();
      this.resetAllOperationalMemory(true);
      this.recordSyncError("Yetki doğrulama", err);
      this.notifyAuthState();
    }
  }

  private detachRealtimeListeners(): void {
    if (this.realtimeUnsubscribers.length === 0) return;
    this.realtimeUnsubscribers.forEach((unsub) => {
      try {
        unsub();
      } catch {
        // Ignore unsubscribe error
      }
    });
    this.realtimeUnsubscribers = [];
  }

  private attachSalesScopedListener<T extends { id: string; createdAt?: number }>(
    colName: string,
    errLabel: string,
    onMerged: (items: T[]) => void,
    transform: (docId: string, raw: Record<string, unknown>) => T | null
  ): void {
    const role = this.assignedBackendRole;
    if (role !== "satis" || !this.sessionUid) {
      this.realtimeUnsubscribers.push(
        onSnapshot(
          boundedQuery(colName, TRANSACTIONAL_QUERY_LIMIT),
          (snapshot) => {
            const list: T[] = [];
            snapshot.forEach((docSnap) => {
              const parsed = transform(docSnap.id, docSnap.data());
              if (parsed) list.push(parsed);
            });
            list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
            onMerged(list);
          },
          (err) => this.recordSyncError(errLabel, err)
        )
      );
      return;
    }

    // Mirrors firestore.rules canListSalesScoped without requiring composite indexes in firestore.indexes.json.
    const colRef = collection(db, colName);
    const assignedMap = new Map<string, T>();
    const createdMap = new Map<string, T>();
    const emit = () => {
      const merged = new Map<string, T>([...assignedMap, ...createdMap]);
      const list = Array.from(merged.values());
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      onMerged(list);
    };

    const assignedQ = query(
      colRef,
      where("assignedToUid", "in", [this.sessionUid, ""]),
      limit(TRANSACTIONAL_QUERY_LIMIT)
    );
    const createdQ = query(
      colRef,
      where("createdByUid", "==", this.sessionUid),
      limit(TRANSACTIONAL_QUERY_LIMIT)
    );

    this.realtimeUnsubscribers.push(
      onSnapshot(
        assignedQ,
        (snapshot) => {
          assignedMap.clear();
          snapshot.forEach((docSnap) => {
            const parsed = transform(docSnap.id, docSnap.data());
            if (parsed) assignedMap.set(parsed.id, parsed);
          });
          emit();
        },
        (err) => this.recordSyncError(errLabel, err)
      ),
      onSnapshot(
        createdQ,
        (snapshot) => {
          createdMap.clear();
          snapshot.forEach((docSnap) => {
            const parsed = transform(docSnap.id, docSnap.data());
            if (parsed) createdMap.set(parsed.id, parsed);
          });
          emit();
        },
        (err) => this.recordSyncError(errLabel, err)
      )
    );
  }

  private attachRealtimeListeners(): void {
    if (this.realtimeUnsubscribers.length > 0 || !isFirebaseConfigured || !this.isAuthorizedStaff) {
      return;
    }

    const role = this.assignedBackendRole;
    const canReadQuotes = this.canRoleReadQuotes(role);
    const canSell = this.canRoleSell(role);
    const canFinance = this.canRoleFinance(role);
    const canPurchases =
      canSell || canFinance || role === "uretim_planlama" || role === "depo_satinalma";
    const canAudit = role === "yonetici" || role === "finans" || role === "kalite";

    try {
      // 1a. Full Quotes & Orders (Strictly sales & finance roles only; workshop roles use production_orders)
      if (canReadQuotes) {
        this.attachSalesScopedListener<QuoteItem>(
          COLLECTIONS.QUOTES,
          "Teklif/Sipariş dinleyicisi",
          (merged) => {
            this.quotes = merged;
            this.applyProductionOrdersMerge();
            this.notifyQuotes();
            this.recordSyncSuccess();
          },
          (docId, raw) => {
            if (LEGACY_MOCK_IDS.has(docId)) {
              this.persistWrite(
                `Eski sahte kayıt temizliği (${docId})`,
                deleteDoc(doc(db, COLLECTIONS.QUOTES, docId))
              );
              return null;
            }
            const data = upgradeLegacyKeys(raw) as unknown as QuoteItem;
            return { ...data, id: data.id || docId };
          }
        );
      }

      // 1b. Non-PII Production Orders (All active staff, primary view for shopfloor/quality/warehouse)
      this.realtimeUnsubscribers.push(
        onSnapshot(
          boundedQuery(COLLECTIONS.PRODUCTION_ORDERS, TRANSACTIONAL_QUERY_LIMIT),
          (snapshot) => {
            const list: ProductionOrderItem[] = [];
            snapshot.forEach((docSnap) => {
              const docId = docSnap.id;
              if (LEGACY_MOCK_IDS.has(docId)) return;
              const data = upgradeLegacyKeys(docSnap.data()) as ProductionOrderItem;
              list.push({ ...data, id: data.id || docId });
            });
            list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
            this.productionOrders = list;
            this.applyProductionOrdersMerge();
            this.recordSyncSuccess();
          },
          (err) => this.recordSyncError("Üretim iş emirleri dinleyicisi", err)
        )
      );

      // 2. Contact Messages + Public Website Leads (Sales/Management only)
      if (canSell) {
        const mergeMessagesFromStreams = () => {
          const mergedMap = new Map<string, ContactMessage>();
          this.publicLeadMessages.forEach((m) => mergedMap.set(m.id, m));
          this.directMessages.forEach((m) => mergedMap.set(m.id, m));
          const merged = Array.from(mergedMap.values());
          merged.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          this.messages = merged;
          this.notifyMessages();
        };

        this.attachSalesScopedListener<ContactMessage>(
          COLLECTIONS.MESSAGES,
          "Mesajlar dinleyicisi",
          (list) => {
            this.directMessages = list;
            mergeMessagesFromStreams();
          },
          (docId, raw) => {
            if (LEGACY_MOCK_IDS.has(docId)) {
              this.persistWrite(
                `Eski mesaj temizliği (${docId})`,
                deleteDoc(doc(db, COLLECTIONS.MESSAGES, docId))
              );
              return null;
            }
            const data = raw as unknown as ContactMessage;
            return { ...data, id: data.id || docId };
          }
        );

        this.realtimeUnsubscribers.push(
          onSnapshot(
            boundedQuery(COLLECTIONS.PUBLIC_LEADS, TRANSACTIONAL_QUERY_LIMIT),
            (snapshot) => {
              const leadsList: ContactMessage[] = [];
              const nextLeadIds = new Set<string>();
              snapshot.forEach((docSnap) => {
                const docId = docSnap.id;
                const d = upgradeLegacyKeys(docSnap.data()) as {
                  id?: string;
                  customerName?: string;
                  phone?: string;
                  email?: string;
                  city?: string;
                  siteName?: string;
                  leadSource?: string;
                  kind?: "quote" | "contact";
                  productType?: string;
                  dimensions?: string;
                  notes?: string;
                  message?: string;
                  subject?: string;
                  status?: string;
                  isRead?: boolean;
                  date?: string;
                  createdAt?: number;
                  tenantId?: string;
                };
                const itemId = d.id || docId;
                nextLeadIds.add(itemId);
                leadsList.push({
                  id: itemId,
                  name: d.customerName || "Web Ziyaretçisi",
                  phone: d.phone || "",
                  email: d.email,
                  city: d.city,
                  leadSource: d.leadSource || "İletişim Formu",
                  kind: d.kind || "contact",
                  subject:
                    d.subject ||
                    `${d.city ? `[${d.city}] ` : ""}${d.productType || "Asansör Keşif / İletişim Talebi"}`,
                  message: [
                    d.siteName || d.dimensions,
                    d.notes || d.message || "Web iletişim / keşif formu üzerinden talep gönderildi.",
                  ]
                    .filter(Boolean)
                    .join(" — "),
                  date: d.date || formatTrNow(),
                  createdAt: d.createdAt || 0,
                  isRead: Boolean(d.isRead) || Boolean(d.status && d.status !== "new"),
                  tenantId: d.tenantId,
                });
              });
              this.publicLeadIds = nextLeadIds;
              this.publicLeadMessages = leadsList;
              mergeMessagesFromStreams();
            },
            (err) => this.recordSyncError("Web iletişim formları dinleyicisi", err)
          )
        );
      }

      // 3. Factory Unit Prices (Catalog readable by active staff)
      this.realtimeUnsubscribers.push(
        onSnapshot(
          boundedQuery(COLLECTIONS.PRICES, CATALOG_QUERY_LIMIT, false),
          (snapshot) => {
            if (snapshot.empty) {
              this.prices = [];
              this.notifyPrices();
              return;
            }
            const items: FactoryPriceItem[] = [];
            snapshot.forEach((docSnap) => {
              const data = upgradeLegacyKeys(docSnap.data()) as FactoryPriceItem;
              items.push({
                category: "Özel Asansör Sistemi",
                stock: "Mevcut",
                version: "2026-Liste-v1",
                ...data,
                id: data.id || docSnap.id,
              });
            });
            items.sort((a, b) => (a.name || "").localeCompare(b.name || "", "tr"));
            this.prices = items;
            this.notifyPrices();
          },
          (err) => this.recordSyncError("Fiyat listesi dinleyicisi", err)
        )
      );

      // 4. Extra Services
      this.realtimeUnsubscribers.push(
        onSnapshot(
          boundedQuery(COLLECTIONS.SERVICES, CATALOG_QUERY_LIMIT, false),
          (snapshot) => {
            if (snapshot.empty) {
              this.services = [];
              this.notifyServices();
              return;
            }
            const items: FactoryServiceItem[] = [];
            snapshot.forEach((docSnap) => {
              const data = docSnap.data() as FactoryServiceItem;
              items.push({
                birim: "İşlem",
                ...data,
                id: data.id || docSnap.id,
              });
            });
            items.sort((a, b) => (a.ad || "").localeCompare(b.ad || "", "tr"));
            this.services = items;
            this.notifyServices();
          },
          (err) => this.recordSyncError("Hizmet tarifeleri dinleyicisi", err)
        )
      );

      // 5. Customers (Sales & Finance only)
      if (canSell || canFinance) {
        this.attachSalesScopedListener<CustomerRecord>(
          COLLECTIONS.CUSTOMERS,
          "Müşteriler dinleyicisi",
          (items) => {
            this.customers = items;
            this.notifyCustomers();
          },
          (docId, raw) => {
            const data = upgradeLegacyKeys(raw) as unknown as CustomerRecord;
            return { ...data, id: data.id || docId };
          }
        );
      }

      // 6 & 7. Opportunities & Activities (Sales/Management only)
      if (canSell) {
        this.attachSalesScopedListener<OpportunityItem>(
          COLLECTIONS.OPPORTUNITIES,
          "Fırsatlar dinleyicisi",
          (items) => {
            this.opportunities = items;
            this.notifyOpportunities();
          },
          (docId, raw) => {
            const data = upgradeLegacyKeys(raw) as unknown as OpportunityItem;
            return { ...data, id: data.id || docId };
          }
        );

        this.attachSalesScopedListener<ActivityItem>(
          COLLECTIONS.ACTIVITIES,
          "Aktiviteler dinleyicisi",
          (items) => {
            this.activities = items;
            this.notifyActivities();
          },
          (docId, raw) => {
            const data = raw as unknown as ActivityItem;
            return { ...data, id: data.id || docId };
          }
        );
      }

      // 8. Inventory
      this.realtimeUnsubscribers.push(
        onSnapshot(
          boundedQuery(COLLECTIONS.INVENTORY, CATALOG_QUERY_LIMIT, false),
          (snapshot) => {
            const items: InventoryItem[] = [];
            snapshot.forEach((docSnap) => {
              const docId = docSnap.id;
              if (LEGACY_MOCK_IDS.has(docId)) {
                this.persistWrite(
                  `Eski stok temizliği (${docId})`,
                  deleteDoc(doc(db, COLLECTIONS.INVENTORY, docId))
                );
                return;
              }
              const data = upgradeLegacyKeys(docSnap.data()) as InventoryItem;
              items.push({ ...data, id: data.id || docId });
            });
            this.inventory = items;
            this.notifyInventory();
          },
          (err) => this.recordSyncError("Stok dinleyicisi", err)
        )
      );

      // 9. Purchases (Procurement, Planning, Sales, Finance only)
      if (canPurchases) {
        this.realtimeUnsubscribers.push(
          onSnapshot(
            boundedQuery(COLLECTIONS.PURCHASES, TRANSACTIONAL_QUERY_LIMIT),
            (snapshot) => {
              const items: PurchaseOrderItem[] = [];
              snapshot.forEach((docSnap) => {
                const data = upgradeLegacyKeys(docSnap.data()) as PurchaseOrderItem;
                items.push({ ...data, id: data.id || docSnap.id });
              });
              items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
              this.purchases = items;
              this.notifyPurchases();
            },
            (err) => this.recordSyncError("Satın alma dinleyicisi", err)
          )
        );
      }

      // 10. Quality Inspections
      this.realtimeUnsubscribers.push(
        onSnapshot(
          boundedQuery(COLLECTIONS.QUALITY, TRANSACTIONAL_QUERY_LIMIT),
          (snapshot) => {
            const items: QualityInspectionItem[] = [];
            snapshot.forEach((docSnap) => {
              const data = upgradeLegacyKeys(docSnap.data()) as QualityInspectionItem;
              items.push({ ...data, id: data.id || docSnap.id });
            });
            items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
            this.qualityInspections = items;
            this.notifyQuality();
          },
          (err) => this.recordSyncError("Kalite kontrol dinleyicisi", err)
        )
      );

      // 11. Audit Logs (Management, Finance, Quality only)
      if (canAudit) {
        this.realtimeUnsubscribers.push(
          onSnapshot(
            boundedQuery(COLLECTIONS.AUDIT_LOGS, TRANSACTIONAL_QUERY_LIMIT),
            (snapshot) => {
              const items: AuditEventItem[] = [];
              snapshot.forEach((docSnap) => {
                const data = docSnap.data() as AuditEventItem;
                items.push({ ...data, id: data.id || docSnap.id });
              });
              items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
              this.auditLogs = items;
              this.notifyAuditLogs();
            },
            (err) => this.recordSyncError("Denetim günlüğü dinleyicisi", err)
          )
        );
      }

      // 12 & 13. Checks & Cash Ledger (Finance & Management only)
      if (canFinance) {
        this.realtimeUnsubscribers.push(
          onSnapshot(
            boundedQuery(COLLECTIONS.CHECKS, TRANSACTIONAL_QUERY_LIMIT),
            (snapshot) => {
              const items: CheckInstrumentItem[] = [];
              snapshot.forEach((docSnap) => {
                const docId = docSnap.id;
                if (LEGACY_MOCK_IDS.has(docId)) {
                  this.persistWrite(
                    `Eski çek temizliği (${docId})`,
                    deleteDoc(doc(db, COLLECTIONS.CHECKS, docId))
                  );
                  return;
                }
                const data = docSnap.data() as CheckInstrumentItem;
                items.push({ ...data, id: data.id || docId });
              });
              items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
              this.checks = items;
              this.notifyChecks();
            },
            (err) => this.recordSyncError("Çek/Senet dinleyicisi", err)
          )
        );

        this.realtimeUnsubscribers.push(
          onSnapshot(
            boundedQuery(COLLECTIONS.CASH_LEDGER, TRANSACTIONAL_QUERY_LIMIT),
            (snapshot) => {
              const items: CashLedgerItem[] = [];
              snapshot.forEach((docSnap) => {
                const docId = docSnap.id;
                if (LEGACY_MOCK_IDS.has(docId)) {
                  this.persistWrite(
                    `Eski kasa temizliği (${docId})`,
                    deleteDoc(doc(db, COLLECTIONS.CASH_LEDGER, docId))
                  );
                  return;
                }
                const data = docSnap.data() as CashLedgerItem;
                items.push({ ...data, id: data.id || docId });
              });
              items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
              this.cashLedger = items;
              this.notifyCashLedger();
            },
            (err) => this.recordSyncError("Kasa/Banka dinleyicisi", err)
          )
        );

        this.realtimeUnsubscribers.push(
          onSnapshot(
            boundedQuery(COLLECTIONS.STAFF_PAYMENTS, TRANSACTIONAL_QUERY_LIMIT),
            (snapshot) => {
              const items: StaffPaymentItem[] = [];
              snapshot.forEach((docSnap) => {
                const data = docSnap.data() as StaffPaymentItem;
                items.push({ ...data, id: data.id || docSnap.id });
              });
              items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
              this.staffPayments = items;
              this.notifyStaffPayments();
            },
            (err) => this.recordSyncError("Personel ödemeleri dinleyicisi", err)
          )
        );
      }

      // 14. Apartment Elevators & Maintenance Logs (All Authorized Staff)
      this.realtimeUnsubscribers.push(
        onSnapshot(
          boundedQuery(COLLECTIONS.APARTMENTS, TRANSACTIONAL_QUERY_LIMIT),
          (snapshot) => {
            const items: ApartmentElevatorRecord[] = [];
            snapshot.forEach((docSnap) => {
              const data = docSnap.data() as ApartmentElevatorRecord;
              items.push({ ...data, id: data.id || docSnap.id });
            });
            items.sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0));
            this.apartments = items;
            this.notifyApartments();
          },
          (err) => this.recordSyncError("Apartman asansör sicil dinleyicisi", err)
        )
      );

      this.realtimeUnsubscribers.push(
        onSnapshot(
          boundedQuery(COLLECTIONS.MAINTENANCE_LOGS, TRANSACTIONAL_QUERY_LIMIT),
          (snapshot) => {
            const items: MaintenanceLogItem[] = [];
            snapshot.forEach((docSnap) => {
              const data = docSnap.data() as MaintenanceLogItem;
              items.push({ ...data, id: data.id || docSnap.id });
            });
            items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
            this.maintenanceLogs = items;
            this.notifyMaintenanceLogs();
          },
          (err) => this.recordSyncError("Bakım kayıtları dinleyicisi", err)
        )
      );

      // 15. Staff Users (Only readable/writable by yonetici)
      if (role === "yonetici") {
        this.realtimeUnsubscribers.push(
          onSnapshot(
            boundedQuery(COLLECTIONS.USERS, STAFF_QUERY_LIMIT, false),
            (snapshot) => {
              const list: StaffUserRecord[] = [];
              snapshot.forEach((docSnap) => {
                const raw = docSnap.data() as Partial<StaffUserRecord>;
                const normalizedRole = normalizeUserRole(raw.role) || "satis";
                list.push({
                  uid: raw.uid || docSnap.id,
                  email: raw.email || "",
                  displayName: raw.displayName || raw.email || docSnap.id,
                  role: normalizedRole,
                  active: raw.active !== false,
                  updatedAt: typeof raw.updatedAt === "number" ? raw.updatedAt : Date.now(),
                });
              });
              list.sort((a, b) => b.updatedAt - a.updatedAt);
              this.staffUsers = list;
              this.notifyStaffUsers();
            },
            (err) => this.recordSyncError("Personel yetki listesi dinleyicisi", err)
          )
        );
      }
    } catch (err) {
      this.recordSyncError("Canlı dinleyici başlatma", err);
    }
  }

  private canEditPrices(): boolean {
    return ROLE_DEFINITIONS[this.activeRole].permissions.canEditPrices;
  }

  /** Sync two-factor PIN-protected order tracking projection (no PII or financial fields). */
  private syncPublicOrderTracking(quote: QuoteItem, allowOverwrite: boolean): void {
    if (!isFirebaseConfigured || !quote.trackingPin) return;

    const trackingItem = toPublicOrderTrackingItem(quote);
    const orderDocId = getOrderTrackingDocId(quote.id, quote.trackingPin);
    if (orderDocId) {
      const orderRef = doc(db, COLLECTIONS.ORDER_TRACKING, orderDocId);
      const cleanPayload = stripUndefined(trackingItem);
      this.persistWrite(
        `Takip kaydı güncelleme (${quote.id})`,
        allowOverwrite ? setDoc(orderRef, cleanPayload, { merge: true }) : setDoc(orderRef, cleanPayload)
      );
    }

    const phoneDocId = getPhoneTrackingDocId(quote.phone, quote.trackingPin);
    if (phoneDocId) {
      const phoneRef = doc(db, COLLECTIONS.ORDER_TRACKING, phoneDocId);
      const entryPayload = stripUndefined(trackingItem);
      this.persistWrite(
        `Telefon takip projeksiyonu (${quote.id})`,
        runTransaction(db, async (tx) => {
          const snap = await tx.get(phoneRef);
          if (!snap.exists()) {
            tx.set(phoneRef, {
              kind: "phone",
              latestOrderId: trackingItem.orderId,
              entries: {
                [trackingItem.orderId]: entryPayload,
              },
              updatedAt: trackingItem.updatedAt,
            });
          } else {
            tx.update(phoneRef, {
              latestOrderId: trackingItem.orderId,
              [`entries.${trackingItem.orderId}`]: entryPayload,
              updatedAt: trackingItem.updatedAt,
            });
          }
        })
      );
    }
  }

  // --- Session, Auth & Active Role Management ---
  public getSession(): string | null {
    return this.sessionUid;
  }

  public setSession(uid: string | null): void {
    const prevUid = this.sessionUid;
    this.sessionUid = uid;
    if (!uid) {
      this.assignedBackendRole = null;
      this.isAuthorizedStaff = false;
      this.authResolved = true;
      this.activeRole = "yonetici";
      this.detachRealtimeListeners();
      this.resetAllOperationalMemory(true);
    } else if (prevUid !== uid) {
      this.assignedBackendRole = null;
      this.isAuthorizedStaff = false;
      this.authResolved = false;
      this.detachRealtimeListeners();
      this.resetAllOperationalMemory(true);
    }
    this.notifySession();
    this.notifyAuthState();
    this.notifyRole();
  }

  public subscribeSession(callback: (uid: string | null) => void): () => void {
    this.sessionListeners.add(callback);
    callback(this.sessionUid);
    return () => this.sessionListeners.delete(callback);
  }

  private notifySession(): void {
    const current = this.sessionUid;
    this.sessionListeners.forEach((cb) => cb(current));
  }

  public getAuthState(): AdminAuthState {
    return {
      sessionUid: this.sessionUid,
      authResolved: this.authResolved,
      isAuthorizedStaff: this.isAuthorizedStaff,
      assignedBackendRole: this.assignedBackendRole,
      canSimulateRoles:
        this.sessionUid === null || this.assignedBackendRole === "yonetici",
    };
  }

  public subscribeAuthState(callback: (state: AdminAuthState) => void): () => void {
    this.authStateListeners.add(callback);
    callback(this.getAuthState());
    return () => this.authStateListeners.delete(callback);
  }

  private notifyAuthState(): void {
    const current = this.getAuthState();
    this.authStateListeners.forEach((cb) => cb(current));
  }

  public getRole(): UserRole {
    return this.activeRole;
  }

  public setRole(role: UserRole): { ok: boolean; error?: string } {
    if (this.sessionUid !== null && this.assignedBackendRole !== "yonetici") {
      this.logAuditEvent(
        "RBAC_DENIED",
        "ROLE_SWITCH",
        `${ROLE_DEFINITIONS[this.activeRole].label} hesabından istemci rolü "${ROLE_DEFINITIONS[role].label}" olarak değiştirilmeye çalışıldı ve engellendi.`
      );
      return {
        ok: false,
        error:
          "YETKİ ENGELİ: Rol simülasyonu yalnızca backend'de Yönetici (yonetici) yetkisine sahip hesaplarla kullanılabilir.",
      };
    }

    this.activeRole = role;
    const current = this.activeRole;
    this.roleListeners.forEach((cb) => cb(current));
    return { ok: true };
  }

  private notifyRole(): void {
    const current = this.activeRole;
    this.roleListeners.forEach((cb) => cb(current));
  }

  public subscribeRole(callback: (role: UserRole) => void): () => void {
    this.roleListeners.add(callback);
    callback(this.activeRole);
    return () => this.roleListeners.delete(callback);
  }

  // --- Staff User Role Administration (`stilasansor_users/{uid}`) ---
  public getStaffUsers(): StaffUserRecord[] {
    if (!this.canReadOperationalStore()) return [];
    if (this.sessionUid !== null && this.assignedBackendRole !== "yonetici") return [];
    return [...this.staffUsers];
  }

  public saveStaffUser(record: Omit<StaffUserRecord, "updatedAt">): { ok: boolean; error?: string } {
    if (!this.canMutateStore("Personel yetkisi")) {
      return { ok: false, error: "Yetkili personel oturumu olmadan değişiklik kaydedilemez." };
    }
    if (this.assignedBackendRole !== "yonetici" && this.sessionUid !== null) {
      return { ok: false, error: "Personel yetkilerini yalnızca Yönetici düzenleyebilir." };
    }
    const cleanUid = record.uid.trim();
    if (!cleanUid) {
      return { ok: false, error: "Firebase Auth UID boş olamaz." };
    }
    const normalized: StaffUserRecord = {
      uid: cleanUid,
      email: record.email.trim(),
      displayName: record.displayName.trim() || record.email.trim(),
      role: record.role,
      active: record.active,
      tenantId: TENANT_ID,
      updatedAt: Date.now(),
    };
    this.staffUsers = [normalized, ...this.staffUsers.filter((u) => u.uid !== cleanUid)];
    this.notifyStaffUsers();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Personel yetkisi (${normalized.email || cleanUid})`,
        setDoc(doc(db, COLLECTIONS.USERS, cleanUid), stripUndefined(normalized), { merge: true })
      );
    }
    this.logAuditEvent(
      "STAFF_ROLE_CHANGE",
      cleanUid,
      `${normalized.email || cleanUid} rolü "${ROLE_DEFINITIONS[normalized.role].label}" (${
        normalized.active ? "Aktif" : "Pasif"
      }) olarak güncellendi.`
    );
    return { ok: true };
  }

  public deleteStaffUser(uid: string): { ok: boolean; error?: string } {
    if (!this.canMutateStore("Personel kaydı silme")) {
      return { ok: false, error: "Yetkili personel oturumu olmadan değişiklik kaydedilemez." };
    }
    if (this.assignedBackendRole !== "yonetici" && this.sessionUid !== null) {
      return { ok: false, error: "Personel kaydını yalnızca Yönetici silebilir." };
    }
    this.staffUsers = this.staffUsers.filter((u) => u.uid !== uid);
    this.notifyStaffUsers();
    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Personel kaydı silme (${uid})`,
        deleteDoc(doc(db, COLLECTIONS.USERS, uid))
      );
    }
    return { ok: true };
  }

  public subscribeStaffUsers(callback: (items: StaffUserRecord[]) => void): () => void {
    this.staffUsersListeners.add(callback);
    callback(this.getStaffUsers());
    return () => this.staffUsersListeners.delete(callback);
  }

  private notifyStaffUsers(): void {
    const current = this.getStaffUsers();
    this.staffUsersListeners.forEach((cb) => cb(current));
  }

  // --- Audit Log Recording ---
  public getAuditLogs(): AuditEventItem[] {
    if (!this.canReadOperationalStore()) return [];
    if (this.sessionUid !== null && !this.canRoleAudit(this.assignedBackendRole)) return [];
    return [...this.auditLogs];
  }

  public logAuditEvent(
    actionType: AuditEventItem["actionType"],
    targetId: string,
    summary: string,
    actorEmail?: string
  ): AuditEventItem {
    const now = Date.now();
    const entry: AuditEventItem = {
      id: `AUD-${now}-${Math.floor(Math.random() * 900 + 100)}`,
      actorUid: this.sessionUid || undefined,
      actorEmail: actorEmail || auth.currentUser?.email || "info@stilasansor.com.tr",
      actorRole: this.assignedBackendRole || this.activeRole,
      tenantId: TENANT_ID,
      actionType,
      targetId,
      summary,
      timestamp: formatTrNow(),
      createdAt: now,
    };
    if (!this.canReadOperationalStore()) {
      return entry;
    }
    this.auditLogs = [entry, ...this.auditLogs];
    this.notifyAuditLogs();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Denetim kaydı (${entry.id})`,
        setDoc(doc(db, COLLECTIONS.AUDIT_LOGS, entry.id), stripUndefined(entry))
      );
    }
    return entry;
  }

  public subscribeAuditLogs(callback: (items: AuditEventItem[]) => void): () => void {
    this.auditListeners.add(callback);
    callback(this.getAuditLogs());
    return () => this.auditListeners.delete(callback);
  }

  private notifyAuditLogs(): void {
    const current = this.getAuditLogs();
    this.auditListeners.forEach((cb) => cb(current));
  }

  // --- Quotes & Orders Operations ---
  public getQuotes(): QuoteItem[] {
    if (!this.canReadOperationalStore()) return [];
    if (this.sessionUid !== null && this.isAuthorizedStaff) {
      if (!this.canRoleReadQuotes(this.assignedBackendRole)) {
        return [...this.quotes];
      }
      if (this.assignedBackendRole === "satis") {
        return this.quotes.filter((q) => this.isVisibleToCurrentSalesRep(q));
      }
    }
    return [...this.quotes];
  }

  public addQuote(quote: Omit<QuoteItem, "id" | "date"> & { id?: string }): QuoteItem {
    const now = Date.now();
    const generatedId = quote.id || generateOrderId(new Date(now).getFullYear());
    const trackingPin = quote.trackingPin || generateTrackingPin();
    const estimatedCost =
      quote.estimatedCost ?? 0;
    const isStaffWrite = Boolean(this.sessionUid && this.isAuthorizedStaff);
    const newQuote: QuoteItem = {
      paymentStatus: "unpaid",
      paidAmount: 0,
      discountRate: 0,
      extraCost: 0,
      version: 1,
      priceListVersion: "2026-Liste-v1",
      approvalStatus:
        (quote.discountRate || 0) > ROLE_DEFINITIONS[this.activeRole].maxDiscountPct
          ? "pending_approval"
          : "approved",
      routeSteps: [1, 2, 3, 4, 5, 6],
      productionStage: quote.productionStage || statusToDefaultStage(quote.status),
      stationStatus: "waiting",
      estimatedCost,
      actualCost: estimatedCost,
      tenantId: TENANT_ID,
      createdByUid: quote.createdByUid ?? (this.sessionUid || undefined),
      ...quote,
      assignedToUid:
        quote.assignedToUid ??
        (this.assignedBackendRole === "satis" && this.sessionUid ? this.sessionUid : ""),
      trackingPin,
      id: generatedId,
      createdAt: now,
      date: formatTrNow(),
    };
    if (!this.canMutateStore(`Yeni teklif/sipariş (${newQuote.id})`)) {
      return newQuote;
    }
    this.quotes = [newQuote, ...this.quotes.filter((q) => q.id !== generatedId)];
    this.notifyQuotes();

    if (isFirebaseConfigured && isStaffWrite) {
      this.persistWrite(
        `Yeni teklif/sipariş (${newQuote.id})`,
        setDoc(doc(db, COLLECTIONS.QUOTES, newQuote.id), stripUndefined(newQuote))
      );
      this.persistWrite(
        `Üretim iş emri (${newQuote.id})`,
        setDoc(
          doc(db, COLLECTIONS.PRODUCTION_ORDERS, newQuote.id),
          stripUndefined(toProductionOrderItem(newQuote))
        )
      );
      this.syncPublicOrderTracking(newQuote, true);
    }
    return newQuote;
  }

  public updateQuoteStatus(id: string, status: QuoteItem["status"]): { ok: boolean; error?: string } {
    if (!this.canMutateStore(`Sipariş durum güncelleme (${id})`)) {
      return { ok: false, error: "Yetkili personel oturumu olmadan değişiklik kaydedilemez." };
    }
    const existing = this.quotes.find((q) => q.id === id);
    if (!existing) return { ok: false, error: "Sipariş bulunamadı." };

    if (existing.qualityHold && status === "completed") {
      this.logAuditEvent(
        "RBAC_DENIED",
        id,
        `Kalite blokajı (${existing.qualityHoldReason || "Karantina"}) bulunan siparişin teslim/sevk edilmesi engellendi.`
      );
      return {
        ok: false,
        error: `KABUL TESTİ #5 ENGELİ: ${id} siparişinde aktif KALİTE BLOKAJI (${existing.qualityHoldReason || "Uygunsuzluk"}) var! Kalite modülünden serbest bırakılmadan sevkiyata/teslime kapatılamaz.`,
      };
    }

    const nextStage = statusToDefaultStage(status);
    const orderSnapshotAt =
      status === "approved" && !existing.orderSnapshotAt ? formatTrNow() : existing.orderSnapshotAt;

    const updated: QuoteItem = { ...existing, status, productionStage: nextStage, orderSnapshotAt };
    this.quotes = this.quotes.map((q) => (q.id === id ? updated : q));
    this.notifyQuotes();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      if (this.canRoleReadQuotes(this.assignedBackendRole)) {
        this.persistWrite(
          `Sipariş durum güncelleme (${id})`,
          updateDoc(
            doc(db, COLLECTIONS.QUOTES, id),
            stripUndefined({
              status,
              productionStage: nextStage,
              orderSnapshotAt,
            })
          )
        );
      }
      this.persistWrite(
        `Üretim iş emri durumu (${id})`,
        setDoc(
          doc(db, COLLECTIONS.PRODUCTION_ORDERS, id),
          stripUndefined(toProductionOrderItem(updated)),
          { merge: true }
        )
      );
      this.syncPublicOrderTracking(updated, true);
    }
    return { ok: true };
  }

  public updateQuote(
    id: string,
    fields: Partial<QuoteItem>,
    revisionReason?: string
  ): { ok: boolean; error?: string } {
    if (!this.canMutateStore(`Sipariş/Teklif güncelleme (${id})`)) {
      return { ok: false, error: "Yetkili personel oturumu olmadan değişiklik kaydedilemez." };
    }
    const existing = this.quotes.find((q) => q.id === id);
    if (!existing) return { ok: false, error: "Kayıt bulunamadı." };

    const targetStage = fields.productionStage ?? existing.productionStage;
    const isStillHeld = fields.qualityHold !== undefined ? fields.qualityHold : existing.qualityHold;
    if (isStillHeld && targetStage && targetStage >= 5 && fields.qualityHold !== false) {
      this.logAuditEvent(
        "RBAC_DENIED",
        id,
        `Kalite blokajlı ürünün Sevkiyat (Aşama ${targetStage}) adımına ilerletilmesi engellendi.`
      );
      return {
        ok: false,
        error: `KALİTE BLOKAJI ENGELİ: Bu sipariş karantinada olduğu için Sevkiyat / Teslimat aşamasına geçirilemez!`,
      };
    }

    let updatedRevisions = existing.revisions ? [...existing.revisions] : [];
    let nextVersion = existing.version || 1;

    const priceChanged =
      fields.estimatedPrice !== undefined && fields.estimatedPrice !== existing.estimatedPrice;
    const areaChanged =
      fields.totalQty !== undefined && fields.totalQty !== existing.totalQty;
    const dimChanged =
      fields.dimensions !== undefined && fields.dimensions !== existing.dimensions;

    if (priceChanged || areaChanged || dimChanged || revisionReason) {
      const revEntry: QuoteRevision = {
        version: nextVersion,
        date: existing.date || formatTrNow(),
        updatedBy: auth.currentUser?.email || ROLE_DEFINITIONS[this.activeRole].label,
        previousTotal: existing.estimatedPrice || 0,
        previousQty: existing.totalQty || 0,
        dimensionsSummary: existing.dimensions || "-",
        discountRate: existing.discountRate || 0,
        priceListVersion: existing.priceListVersion || "2026-Liste-v1",
        reason: revisionReason || "Teklif kalem / fiyat revizyonu",
      };
      updatedRevisions = [revEntry, ...updatedRevisions];
      nextVersion += 1;

      this.logAuditEvent(
        "QUOTE_REVISION",
        id,
        `v${revEntry.version} (₺${revEntry.previousTotal.toLocaleString("tr-TR")}) -> v${nextVersion} (₺${(fields.estimatedPrice ?? existing.estimatedPrice).toLocaleString("tr-TR")}) revize edildi.`
      );
    }

    const merged: QuoteItem = {
      ...existing,
      ...fields,
      version: nextVersion,
      revisions: updatedRevisions,
    };

    this.quotes = this.quotes.map((q) => (q.id === id ? merged : q));
    this.notifyQuotes();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      if (this.canRoleReadQuotes(this.assignedBackendRole)) {
        this.persistWrite(
          `Sipariş/Teklif güncelleme (${id})`,
          updateDoc(
            doc(db, COLLECTIONS.QUOTES, id),
            stripUndefined({
              ...fields,
              version: nextVersion,
              revisions: updatedRevisions,
            })
          )
        );
      }
      this.persistWrite(
        `Üretim iş emri güncelleme (${id})`,
        setDoc(
          doc(db, COLLECTIONS.PRODUCTION_ORDERS, id),
          stripUndefined(toProductionOrderItem(merged)),
          { merge: true }
        )
      );
      this.syncPublicOrderTracking(merged, true);
    }
    return { ok: true };
  }

  public cancelQuoteWithReason(id: string, reason: string): void {
    if (!this.canMutateStore(`Sipariş iptali (${id})`)) return;
    const existing = this.quotes.find((q) => q.id === id);
    if (!existing) return;
    const cancelledBy = auth.currentUser?.email || ROLE_DEFINITIONS[this.activeRole].label;
    this.updateQuote(id, {
      status: "cancelled",
      cancelReason: reason,
      cancelledBy,
    });
    this.logAuditEvent("ORDER_CANCEL", id, `Kayıt gerekçeli olarak iptal edildi: "${reason}"`);
  }

  public deleteQuote(id: string): void {
    if (!this.canMutateStore(`Sipariş silme (${id})`)) return;
    const existing = this.quotes.find((q) => q.id === id);
    this.quotes = this.quotes.filter((q) => q.id !== id);
    this.notifyQuotes();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(`Sipariş silme (${id})`, deleteDoc(doc(db, COLLECTIONS.QUOTES, id)));
      this.persistWrite(
        `Üretim iş emri silme (${id})`,
        deleteDoc(doc(db, COLLECTIONS.PRODUCTION_ORDERS, id))
      );
      if (existing?.trackingPin) {
        const orderDocId = getOrderTrackingDocId(id, existing.trackingPin);
        if (orderDocId) {
          this.persistWrite(
            `Takip projeksiyonu silme (${id})`,
            deleteDoc(doc(db, COLLECTIONS.ORDER_TRACKING, orderDocId))
          );
        }
        const phoneDocId = getPhoneTrackingDocId(existing.phone, existing.trackingPin);
        const normalizedOrderId = normalizeOrderId(id);
        if (phoneDocId && normalizedOrderId) {
          const phoneRef = doc(db, COLLECTIONS.ORDER_TRACKING, phoneDocId);
          this.persistWrite(
            `Telefon takip projeksiyonu silme (${id})`,
            runTransaction(db, async (tx) => {
              const snap = await tx.get(phoneRef);
              if (!snap.exists()) return;
              const data = snap.data() as {
                entries?: Record<string, PublicOrderTrackingItem>;
              };
              const entries = { ...(data.entries || {}) };
              if (!(normalizedOrderId in entries)) return;
              delete entries[normalizedOrderId];
              const remaining = Object.values(entries);
              if (remaining.length === 0) {
                tx.delete(phoneRef);
              } else {
                remaining.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
                tx.set(phoneRef, {
                  kind: "phone",
                  latestOrderId: remaining[0].orderId,
                  entries,
                  updatedAt: Date.now(),
                });
              }
            })
          );
        }
      }
    }
  }

  public subscribeQuotes(callback: (quotes: QuoteItem[]) => void): () => void {
    this.quoteListeners.add(callback);
    callback(this.getQuotes());
    return () => this.quoteListeners.delete(callback);
  }

  private notifyQuotes(): void {
    const current = this.getQuotes();
    this.quoteListeners.forEach((cb) => cb(current));
  }

  // --- Customers (CRM 360) Operations ---
  public getCustomers(): CustomerRecord[] {
    if (!this.canReadOperationalStore()) return [];
    if (
      this.sessionUid !== null &&
      !(this.canRoleSell(this.assignedBackendRole) || this.canRoleFinance(this.assignedBackendRole))
    ) {
      return [];
    }
    if (this.sessionUid !== null && this.assignedBackendRole === "satis") {
      return this.customers.filter((c) => this.isVisibleToCurrentSalesRep(c));
    }
    return [...this.customers];
  }

  public saveCustomer(
    record: Omit<CustomerRecord, "id" | "createdAt"> & { id?: string }
  ): CustomerRecord {
    const now = Date.now();
    const id = record.id || generateUniqueId("MUS");
    const defaultAssigned =
      record.assignedToUid ??
      (this.assignedBackendRole === "satis" && this.sessionUid ? this.sessionUid : "");
    const fullRecord: CustomerRecord = {
      tenantId: TENANT_ID,
      createdByUid: record.createdByUid ?? (this.sessionUid || undefined),
      ...record,
      assignedToUid: defaultAssigned,
      id,
      createdAt: now,
    };
    if (!this.canMutateStore(`Müşteri kartı kaydetme (${id})`)) {
      return fullRecord;
    }
    this.customers = [fullRecord, ...this.customers.filter((c) => c.id !== id)];
    this.notifyCustomers();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Müşteri kartı kaydetme (${id})`,
        setDoc(doc(db, COLLECTIONS.CUSTOMERS, id), stripUndefined(fullRecord))
      );
    }
    return fullRecord;
  }

  public subscribeCustomers(callback: (customers: CustomerRecord[]) => void): () => void {
    this.customerListeners.add(callback);
    callback(this.getCustomers());
    return () => this.customerListeners.delete(callback);
  }

  private notifyCustomers(): void {
    const current = this.getCustomers();
    this.customerListeners.forEach((cb) => cb(current));
  }

  // --- Opportunities (CRM Funnel) Operations ---
  public getOpportunities(): OpportunityItem[] {
    if (!this.canReadOperationalStore()) return [];
    if (this.sessionUid !== null && !this.canRoleSell(this.assignedBackendRole)) return [];
    if (this.sessionUid !== null && this.assignedBackendRole === "satis") {
      return this.opportunities.filter((o) => this.isVisibleToCurrentSalesRep(o));
    }
    return [...this.opportunities];
  }

  public addOpportunity(
    item: Omit<OpportunityItem, "id" | "createdAt" | "date"> & { id?: string }
  ): OpportunityItem {
    const now = Date.now();
    const id = item.id || generateUniqueId("FRS");
    const defaultAssigned =
      item.assignedToUid ??
      (this.assignedBackendRole === "satis" && this.sessionUid ? this.sessionUid : "");
    const created: OpportunityItem = {
      tenantId: TENANT_ID,
      createdByUid: item.createdByUid ?? (this.sessionUid || undefined),
      ...item,
      assignedToUid: defaultAssigned,
      id,
      createdAt: now,
      date: formatTrNow(),
    };
    if (!this.canMutateStore(`Fırsat ekleme (${id})`)) {
      return created;
    }
    this.opportunities = [created, ...this.opportunities];
    this.notifyOpportunities();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Fırsat ekleme (${id})`,
        setDoc(doc(db, COLLECTIONS.OPPORTUNITIES, id), stripUndefined(created))
      );
    }
    return created;
  }

  public updateOpportunity(id: string, fields: Partial<OpportunityItem>): void {
    if (!this.canMutateStore(`Fırsat güncelleme (${id})`)) return;
    this.opportunities = this.opportunities.map((o) => (o.id === id ? { ...o, ...fields } : o));
    this.notifyOpportunities();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Fırsat güncelleme (${id})`,
        updateDoc(doc(db, COLLECTIONS.OPPORTUNITIES, id), stripUndefined(fields))
      );
    }
  }

  public subscribeOpportunities(callback: (items: OpportunityItem[]) => void): () => void {
    this.opportunityListeners.add(callback);
    callback(this.getOpportunities());
    return () => this.opportunityListeners.delete(callback);
  }

  private notifyOpportunities(): void {
    const current = this.getOpportunities();
    this.opportunityListeners.forEach((cb) => cb(current));
  }

  // --- Activities Operations ---
  public getActivities(): ActivityItem[] {
    if (!this.canReadOperationalStore()) return [];
    if (this.sessionUid !== null && !this.canRoleSell(this.assignedBackendRole)) return [];
    if (this.sessionUid !== null && this.assignedBackendRole === "satis") {
      return this.activities.filter((a) => this.isVisibleToCurrentSalesRep(a));
    }
    return [...this.activities];
  }

  public addActivity(item: Omit<ActivityItem, "id" | "createdAt">): ActivityItem {
    const now = Date.now();
    const defaultAssigned =
      item.assignedToUid ??
      (this.assignedBackendRole === "satis" && this.sessionUid ? this.sessionUid : "");
    const created: ActivityItem = {
      tenantId: TENANT_ID,
      createdByUid: item.createdByUid ?? (this.sessionUid || undefined),
      ...item,
      assignedToUid: defaultAssigned,
      id: generateUniqueId("AKT"),
      createdAt: now,
    };
    if (!this.canMutateStore(`Aktivite ekleme (${created.id})`)) {
      return created;
    }
    this.activities = [created, ...this.activities];
    this.notifyActivities();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Aktivite ekleme (${created.id})`,
        setDoc(doc(db, COLLECTIONS.ACTIVITIES, created.id), stripUndefined(created))
      );
    }
    return created;
  }

  public toggleActivityCompleted(id: string): void {
    if (!this.canMutateStore(`Aktivite güncelleme (${id})`)) return;
    const target = this.activities.find((a) => a.id === id);
    if (!target) return;
    const nextState = !target.completed;
    this.activities = this.activities.map((a) =>
      a.id === id ? { ...a, completed: nextState } : a
    );
    this.notifyActivities();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Aktivite güncelleme (${id})`,
        updateDoc(doc(db, COLLECTIONS.ACTIVITIES, id), { completed: nextState })
      );
    }
  }

  public subscribeActivities(callback: (items: ActivityItem[]) => void): () => void {
    this.activityListeners.add(callback);
    callback(this.getActivities());
    return () => this.activityListeners.delete(callback);
  }

  private notifyActivities(): void {
    const current = this.getActivities();
    this.activityListeners.forEach((cb) => cb(current));
  }

  // --- Inventory & Stock Operations ---
  public getInventory(): InventoryItem[] {
    if (!this.canReadOperationalStore()) return [];
    return [...this.inventory];
  }

  public updateInventoryItem(
    id: string,
    fields: Partial<InventoryItem>,
    reason = "Stok hareketi / düzeltme"
  ): { ok: boolean; error?: string } {
    if (!this.canMutateStore(`Stok güncelleme (${id})`)) {
      return { ok: false, error: "Yetkili personel oturumu olmadan değişiklik kaydedilemez." };
    }
    if (!ROLE_DEFINITIONS[this.activeRole].permissions.canAdjustStock) {
      this.logAuditEvent(
        "RBAC_DENIED",
        id,
        `${ROLE_DEFINITIONS[this.activeRole].label} rolü ile yetkisiz stok düzeltme denemesi engellendi.`
      );
      return {
        ok: false,
        error: "YETKİ ENGELİ (Kabul Testi #9): Bu rol ile stok düzeltme işlemi yapılamaz.",
      };
    }

    this.inventory = this.inventory.map((item) =>
      item.id === id ? { ...item, ...fields, updatedAt: formatTrNow() } : item
    );
    this.notifyInventory();

    const target = this.inventory.find((i) => i.id === id);
    if (target && isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Stok güncelleme (${id})`,
        setDoc(doc(db, COLLECTIONS.INVENTORY, id), stripUndefined(target), { merge: true })
      );
    }
    this.logAuditEvent("STOCK_ADJUSTMENT", id, `${target?.name || id}: ${reason}`);
    return { ok: true };
  }

  public addInventoryItem(item: Omit<InventoryItem, "id">): InventoryItem | null {
    const id = generateUniqueId("STK").toLowerCase();
    if (!this.canMutateStore(`Yeni stok kartı (${id})`)) {
      return null;
    }
    if (!ROLE_DEFINITIONS[this.activeRole].permissions.canAdjustStock) {
      this.logAuditEvent(
        "RBAC_DENIED",
        "NEW_INVENTORY",
        "Yetkisiz yeni stok kartı ekleme girişimi engellendi."
      );
      return null;
    }
    const created: InventoryItem = { tenantId: TENANT_ID, ...item, id, updatedAt: formatTrNow() };
    this.inventory = [...this.inventory, created];
    this.notifyInventory();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Yeni stok kartı (${id})`,
        setDoc(doc(db, COLLECTIONS.INVENTORY, id), stripUndefined(created))
      );
    }
    this.logAuditEvent("STOCK_ADJUSTMENT", id, `Yeni stok kartı açıldı: ${created.name} (${created.lotNo})`);
    return created;
  }

  public deleteInventoryItem(id: string): { ok: boolean; error?: string } {
    if (!this.canMutateStore(`Stok kartı silme (${id})`)) {
      return { ok: false, error: "Yetkili personel oturumu olmadan değişiklik kaydedilemez." };
    }
    if (!ROLE_DEFINITIONS[this.activeRole].permissions.canAdjustStock) {
      return {
        ok: false,
        error: "YETKİ ENGELİ: Stok kartı silme işlemi için Yönetici veya Depo yetkisi gereklidir.",
      };
    }
    const target = this.inventory.find((i) => i.id === id);
    this.inventory = this.inventory.filter((i) => i.id !== id);
    this.notifyInventory();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Stok kartı silme (${id})`,
        deleteDoc(doc(db, COLLECTIONS.INVENTORY, id))
      );
    }
    this.logAuditEvent("STOCK_ADJUSTMENT", id, `Stok kartı silindi: ${target?.name || id}`);
    return { ok: true };
  }

  public subscribeInventory(callback: (items: InventoryItem[]) => void): () => void {
    this.inventoryListeners.add(callback);
    callback(this.getInventory());
    return () => this.inventoryListeners.delete(callback);
  }

  private notifyInventory(): void {
    const current = this.getInventory();
    this.inventoryListeners.forEach((cb) => cb(current));
  }

  // --- Purchase Orders Operations ---
  public getPurchases(): PurchaseOrderItem[] {
    if (!this.canReadOperationalStore()) return [];
    if (this.sessionUid !== null && !this.canRolePurchases(this.assignedBackendRole)) return [];
    return [...this.purchases];
  }

  public addPurchaseOrder(
    po: Omit<PurchaseOrderItem, "id" | "createdAt" | "date">
  ): PurchaseOrderItem {
    const now = Date.now();
    const created: PurchaseOrderItem = {
      tenantId: TENANT_ID,
      createdByUid: po.createdByUid ?? (this.sessionUid || undefined),
      ...po,
      id: generateUniqueId("SAT"),
      createdAt: now,
      date: formatTrNow(),
    };
    if (!this.canMutateStore(`Satın alma emri (${created.id})`)) {
      return created;
    }
    this.purchases = [created, ...this.purchases];
    this.notifyPurchases();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Satın alma emri (${created.id})`,
        setDoc(doc(db, COLLECTIONS.PURCHASES, created.id), stripUndefined(created))
      );
    }
    return created;
  }

  public updatePurchaseOrder(id: string, fields: Partial<PurchaseOrderItem>): void {
    if (!this.canMutateStore(`Satın alma güncelleme (${id})`)) return;
    this.purchases = this.purchases.map((p) => (p.id === id ? { ...p, ...fields } : p));
    this.notifyPurchases();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Satın alma güncelleme (${id})`,
        updateDoc(doc(db, COLLECTIONS.PURCHASES, id), stripUndefined(fields))
      );
    }
  }

  public deletePurchaseOrder(id: string): { ok: boolean; error?: string } {
    if (!this.canMutateStore(`Satın alma silme (${id})`)) {
      return { ok: false, error: "Yetkili personel oturumu olmadan değişiklik kaydedilemez." };
    }
    if (!this.canRolePurchases(this.activeRole)) {
      return {
        ok: false,
        error: "YETKİ ENGELİ: Malzeme siparişi silmek için satın alma yetkisi gereklidir.",
      };
    }
    this.purchases = this.purchases.filter((p) => p.id !== id);
    this.notifyPurchases();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Satın alma siparişi silme (${id})`,
        deleteDoc(doc(db, COLLECTIONS.PURCHASES, id))
      );
    }
    return { ok: true };
  }

  public subscribePurchases(callback: (items: PurchaseOrderItem[]) => void): () => void {
    this.purchaseListeners.add(callback);
    callback(this.getPurchases());
    return () => this.purchaseListeners.delete(callback);
  }

  private notifyPurchases(): void {
    const current = this.getPurchases();
    this.purchaseListeners.forEach((cb) => cb(current));
  }

  // --- Quality Control Operations ---
  public getQualityInspections(): QualityInspectionItem[] {
    if (!this.canReadOperationalStore()) return [];
    return [...this.qualityInspections];
  }

  public addQualityInspection(
    q: Omit<QualityInspectionItem, "id" | "createdAt" | "date">
  ): QualityInspectionItem {
    const now = Date.now();
    const created: QualityInspectionItem = {
      tenantId: TENANT_ID,
      ...q,
      id: generateUniqueId("KAL"),
      createdAt: now,
      date: formatTrNow(),
    };
    if (!this.canMutateStore(`Kalite kontrol kaydı (${created.id})`)) {
      return created;
    }
    this.qualityInspections = [created, ...this.qualityInspections];
    this.notifyQuality();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Kalite kontrol kaydı (${created.id})`,
        setDoc(doc(db, COLLECTIONS.QUALITY, created.id), stripUndefined(created))
      );
    }

    if (q.orderId) {
      const shouldHold = q.result === "Karantina (Blokaj)" || q.result === "Hurda / Yeniden İşleme";
      this.updateQuote(q.orderId, {
        qualityHold: shouldHold,
        qualityHoldReason: shouldHold ? q.defectReason || "Kalite uygunsuzluğu" : "",
        qualityDisposition: shouldHold ? "Bekliyor" : "Serbest",
        qualityInspector: q.inspector,
        qualityCheckedAt: created.date,
        stationStatus: shouldHold ? "quality_hold" : "running",
      });
      this.logAuditEvent(
        shouldHold ? "QUALITY_HOLD" : "QUALITY_RELEASE",
        q.orderId,
        `${q.inspectionType} sonucu: ${q.result} (${q.defectReason || "Uygun"})`
      );
    }

    return created;
  }

  public releaseOrderQualityHold(
    orderId: string,
    disposition: "Yeniden İşleme" | "Şartlı Kabul" | "Müşteri Onayı" | "Serbest",
    note: string
  ): { ok: boolean; error?: string } {
    if (!this.canMutateStore(`Kalite blokajı kaldırma (${orderId})`)) {
      return { ok: false, error: "Yetkili personel oturumu olmadan değişiklik kaydedilemez." };
    }
    if (!ROLE_DEFINITIONS[this.activeRole].permissions.canReleaseQualityHold) {
      this.logAuditEvent(
        "RBAC_DENIED",
        orderId,
        `${ROLE_DEFINITIONS[this.activeRole].label} rolü ile yetkisiz kalite blokajı kaldırma denemesi engellendi.`
      );
      return {
        ok: false,
        error: "YETKİ ENGELİ (Kabul Testi #9): Kalite blokajını yalnızca Kalite Kontrol Uzmanı veya Yönetici kaldırabilir.",
      };
    }

    this.updateQuote(orderId, {
      qualityHold: false,
      qualityDisposition: disposition,
      qualityHoldReason: note,
      stationStatus: "running",
    });

    this.logAuditEvent(
      "QUALITY_RELEASE",
      orderId,
      `Kalite blokajı "${disposition}" kararıyla serbest bırakıldı: ${note}`
    );
    return { ok: true };
  }

  public subscribeQuality(callback: (items: QualityInspectionItem[]) => void): () => void {
    this.qualityListeners.add(callback);
    callback(this.getQualityInspections());
    return () => this.qualityListeners.delete(callback);
  }

  private notifyQuality(): void {
    const current = this.getQualityInspections();
    this.qualityListeners.forEach((cb) => cb(current));
  }

  // --- Messages Operations ---
  public getMessages(): ContactMessage[] {
    if (!this.canReadOperationalStore()) return [];
    if (this.sessionUid !== null && !this.canRoleSell(this.assignedBackendRole)) return [];
    if (this.sessionUid !== null && this.assignedBackendRole === "satis") {
      return this.messages.filter((m) => this.isVisibleToCurrentSalesRep(m));
    }
    return [...this.messages];
  }

  public addMessage(msg: Omit<ContactMessage, "id" | "date" | "isRead">): ContactMessage {
    const now = Date.now();
    const defaultAssigned =
      msg.assignedToUid ??
      (this.assignedBackendRole === "satis" && this.sessionUid ? this.sessionUid : "");
    const newMsg: ContactMessage = {
      tenantId: TENANT_ID,
      createdByUid: msg.createdByUid ?? (this.sessionUid || undefined),
      ...msg,
      assignedToUid: defaultAssigned,
      id: generateUniqueId("MSG"),
      createdAt: now,
      date: formatTrNow(),
      isRead: false,
    };
    if (!this.canMutateStore(`Mesaj kaydetme (${newMsg.id})`)) {
      return newMsg;
    }
    this.messages = [newMsg, ...this.messages];
    this.notifyMessages();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Mesaj kaydetme (${newMsg.id})`,
        setDoc(doc(db, COLLECTIONS.MESSAGES, newMsg.id), stripUndefined(newMsg))
      );
    }
    return newMsg;
  }

  public markMessageAsRead(id: string): void {
    if (!this.canMutateStore(`Mesaj okundu (${id})`)) return;
    this.messages = this.messages.map((m) => (m.id === id ? { ...m, isRead: true } : m));
    this.directMessages = this.directMessages.map((m) => (m.id === id ? { ...m, isRead: true } : m));
    this.publicLeadMessages = this.publicLeadMessages.map((m) =>
      m.id === id ? { ...m, isRead: true } : m
    );
    this.notifyMessages();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      if (this.publicLeadIds.has(id)) {
        this.persistWrite(
          `Web formu okundu (${id})`,
          updateDoc(doc(db, COLLECTIONS.PUBLIC_LEADS, id), { status: "in_review" })
        );
      } else {
        this.persistWrite(
          `Mesaj okundu (${id})`,
          updateDoc(doc(db, COLLECTIONS.MESSAGES, id), { isRead: true })
        );
      }
    }
  }

  public deleteMessage(id: string): { ok: boolean; error?: string } {
    if (!this.canMutateStore(`Mesaj silme (${id})`)) {
      return { ok: false, error: "Yetkili personel oturumu olmadan değişiklik kaydedilemez." };
    }
    if (this.sessionUid !== null && !this.canRoleSell(this.assignedBackendRole)) {
      this.logAuditEvent("RBAC_DENIED", id, "Yetkisiz mesaj silme girişimi engellendi.");
      return { ok: false, error: "Mesaj silme yetkiniz bulunmamaktadır." };
    }
    this.messages = this.messages.filter((m) => m.id !== id);
    this.directMessages = this.directMessages.filter((m) => m.id !== id);
    this.publicLeadMessages = this.publicLeadMessages.filter((m) => m.id !== id);
    this.notifyMessages();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      if (this.publicLeadIds.has(id)) {
        this.publicLeadIds.delete(id);
        this.persistWrite(
          `Web formu silme (${id})`,
          deleteDoc(doc(db, COLLECTIONS.PUBLIC_LEADS, id))
        );
      } else {
        this.persistWrite(
          `Mesaj silme (${id})`,
          deleteDoc(doc(db, COLLECTIONS.MESSAGES, id))
        );
      }
    }
    return { ok: true };
  }

  public subscribeMessages(callback: (messages: ContactMessage[]) => void): () => void {
    this.messageListeners.add(callback);
    callback(this.getMessages());
    return () => this.messageListeners.delete(callback);
  }

  private notifyMessages(): void {
    const current = this.getMessages();
    this.messageListeners.forEach((cb) => cb(current));
  }

  // --- Prices Operations (RBAC Protected) ---
  public getPrices(): FactoryPriceItem[] {
    if (!this.canReadOperationalStore()) return [];
    return [...this.prices];
  }

  public updatePrice(id: string, newPrice: number): { ok: boolean; error?: string } {
    if (!this.canMutateStore(`Fiyat güncelleme (${id})`)) {
      return { ok: false, error: "Yetkili personel oturumu olmadan değişiklik kaydedilemez." };
    }
    if (!this.canEditPrices()) {
      this.logAuditEvent(
        "RBAC_DENIED",
        id,
        `${ROLE_DEFINITIONS[this.activeRole].label} rolü ile yetkisiz fiyat değiştirme denemesi engellendi.`
      );
      return {
        ok: false,
        error: "YETKİ ENGELİ (Kabul Testi #9): Mevcut rolünüz fiyat listesini değiştirmeye yetkili değildir.",
      };
    }

    const oldItem = this.prices.find((p) => p.id === id);
    this.prices = this.prices.map((p) => (p.id === id ? { ...p, unitPrice: newPrice } : p));
    this.notifyPrices();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      const target = this.prices.find((p) => p.id === id);
      if (target) {
        this.persistWrite(
          `Fiyat güncelleme (${id})`,
          setDoc(doc(db, COLLECTIONS.PRICES, id), stripUndefined(target), { merge: true })
        );
      }
    }
    this.logAuditEvent(
      "PRICE_CHANGE",
      id,
      `${oldItem?.name || id} birim fiyatı ₺${oldItem?.unitPrice || 0} -> ₺${newPrice} olarak güncellendi.`
    );
    return { ok: true };
  }

  public updatePriceItem(id: string, fields: Partial<FactoryPriceItem>): { ok: boolean; error?: string } {
    if (!this.canMutateStore(`Fiyat kartı (${id})`)) {
      return { ok: false, error: "Yetkili personel oturumu olmadan değişiklik kaydedilemez." };
    }
    if (!this.canEditPrices()) {
      this.logAuditEvent("RBAC_DENIED", id, "Yetkisiz fiyat kartı güncelleme denemesi engellendi.");
      return {
        ok: false,
        error: "YETKİ ENGELİ (Kabul Testi #9): Mevcut rolünüz fiyat kartlarını değiştiremez.",
      };
    }

    this.prices = this.prices.map((p) => (p.id === id ? { ...p, ...fields } : p));
    this.notifyPrices();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      const target = this.prices.find((p) => p.id === id);
      if (target) {
        this.persistWrite(
          `Fiyat kartı (${id})`,
          setDoc(doc(db, COLLECTIONS.PRICES, id), stripUndefined(target), { merge: true })
        );
      }
    }
    return { ok: true };
  }

  public applyBulkPricePercentage(percentChange: number): { ok: boolean; error?: string } {
    if (!this.canMutateStore("Toplu fiyat güncelleme")) {
      return { ok: false, error: "Yetkili personel oturumu olmadan değişiklik kaydedilemez." };
    }
    if (!this.canEditPrices()) {
      this.logAuditEvent("RBAC_DENIED", "ALL_PRICES", "Yetkisiz toplu fiyat güncelleme denemesi engellendi.");
      return {
        ok: false,
        error: "YETKİ ENGELİ (Kabul Testi #9): Toplu fiyat güncellemesi için Yönetici veya Satış Yöneticisi yetkisi gereklidir.",
      };
    }

    const factor = 1 + percentChange / 100;
    this.prices = this.prices.map((p) => ({
      ...p,
      unitPrice: Math.max(10, Math.round((p.unitPrice * factor) / 5) * 5),
    }));
    this.notifyPrices();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.prices.forEach((item) => {
        this.persistWrite(
          `Toplu fiyat (${item.id})`,
          setDoc(doc(db, COLLECTIONS.PRICES, item.id), stripUndefined(item), { merge: true })
        );
      });
    }
    this.logAuditEvent(
      "PRICE_CHANGE",
      "BULK_PRICES",
      `Tüm asansör sistem ve bakım birim fiyatlarına toplu %${percentChange > 0 ? `+${percentChange}` : percentChange} güncelleme uygulandı.`
    );
    return { ok: true };
  }

  public addPriceItem(item: Omit<FactoryPriceItem, "id"> & { id?: string }): FactoryPriceItem | null {
    if (!this.canMutateStore("Yeni fiyat kartı")) return null;
    if (!this.canEditPrices()) {
      this.logAuditEvent("RBAC_DENIED", "NEW_PRICE", "Yetkisiz yeni fiyat kalemi ekleme denemesi engellendi.");
      return null;
    }

    const slugBase = item.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const slugId = item.id || generateUniqueId(slugBase || "FYT");
    const created: FactoryPriceItem = {
      tenantId: TENANT_ID,
      category: "Özel Asansör Sistemi",
      stock: "Mevcut",
      version: "2026-Liste-v1",
      ...item,
      id: slugId,
    };
    this.prices = [...this.prices, created];
    this.notifyPrices();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Yeni fiyat kartı (${created.id})`,
        setDoc(doc(db, COLLECTIONS.PRICES, created.id), stripUndefined(created))
      );
    }
    this.logAuditEvent("PRICE_CHANGE", created.id, `Yeni sistem/bakım fiyat kartı eklendi: ${created.name} (₺${created.unitPrice})`);
    return created;
  }

  public deletePriceItem(id: string): { ok: boolean; error?: string } {
    if (!this.canMutateStore(`Fiyat kartı silme (${id})`)) {
      return { ok: false, error: "Yetkili personel oturumu olmadan değişiklik kaydedilemez." };
    }
    if (!this.canEditPrices()) {
      this.logAuditEvent("RBAC_DENIED", id, "Yetkisiz fiyat kartı silme girişimi engellendi.");
      return { ok: false, error: "Fiyat kartı silme yetkiniz bulunmamaktadır." };
    }
    this.prices = this.prices.filter((p) => p.id !== id);
    this.notifyPrices();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Fiyat kartı silme (${id})`,
        deleteDoc(doc(db, COLLECTIONS.PRICES, id))
      );
    }
    return { ok: true };
  }

  public subscribePrices(callback: (prices: FactoryPriceItem[]) => void): () => void {
    this.priceListeners.add(callback);
    callback(this.getPrices());
    return () => this.priceListeners.delete(callback);
  }

  private notifyPrices(): void {
    const current = this.getPrices();
    this.priceListeners.forEach((cb) => cb(current));
  }

  // --- Extra Services Operations ---
  public getServices(): FactoryServiceItem[] {
    if (!this.canReadOperationalStore()) return [];
    return [...this.services];
  }

  public updateService(id: string, fields: Partial<FactoryServiceItem>): void {
    if (!this.canMutateStore(`Hizmet güncelleme (${id})`)) return;
    if (!this.canEditPrices()) return;
    this.services = this.services.map((s) => (s.id === id ? { ...s, ...fields } : s));
    this.notifyServices();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      const target = this.services.find((s) => s.id === id);
      if (target) {
        this.persistWrite(
          `Hizmet güncelleme (${id})`,
          setDoc(doc(db, COLLECTIONS.SERVICES, id), stripUndefined(target), { merge: true })
        );
      }
    }
  }

  public addService(item: Omit<FactoryServiceItem, "id"> & { id?: string }): FactoryServiceItem | null {
    if (!this.canMutateStore("Yeni hizmet kartı")) return null;
    if (!this.canEditPrices()) return null;
    const srvBase = item.ad
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const slugId = item.id || generateUniqueId(`srv-${srvBase || "hizmet"}`).toLowerCase();
    const created: FactoryServiceItem = {
      tenantId: TENANT_ID,
      birim: "İşlem",
      ...item,
      id: slugId,
    };
    this.services = [...this.services, created];
    this.notifyServices();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Yeni hizmet kartı (${created.id})`,
        setDoc(doc(db, COLLECTIONS.SERVICES, created.id), stripUndefined(created))
      );
    }
    return created;
  }

  public deleteService(id: string): { ok: boolean; error?: string } {
    if (!this.canMutateStore(`Hizmet kartı silme (${id})`)) {
      return { ok: false, error: "Yetkili personel oturumu olmadan değişiklik kaydedilemez." };
    }
    if (!this.canEditPrices()) {
      this.logAuditEvent("RBAC_DENIED", id, "Yetkisiz hizmet kartı silme girişimi engellendi.");
      return { ok: false, error: "Hizmet kartı silme yetkiniz bulunmamaktadır." };
    }
    this.services = this.services.filter((s) => s.id !== id);
    this.notifyServices();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Hizmet kartı silme (${id})`,
        deleteDoc(doc(db, COLLECTIONS.SERVICES, id))
      );
    }
    return { ok: true };
  }

  public subscribeServices(callback: (services: FactoryServiceItem[]) => void): () => void {
    this.serviceListeners.add(callback);
    callback(this.getServices());
    return () => this.serviceListeners.delete(callback);
  }

  private notifyServices(): void {
    const current = this.getServices();
    this.serviceListeners.forEach((cb) => cb(current));
  }

  // --- Checks Portfolio Operations ---
  public getChecks(): CheckInstrumentItem[] {
    if (!this.canReadOperationalStore()) return [];
    if (this.sessionUid !== null && !this.canRoleFinance(this.assignedBackendRole)) return [];
    return [...this.checks];
  }

  public addCheck(
    item: Omit<CheckInstrumentItem, "id" | "createdAt" | "issueDate"> & { issueDate?: string }
  ): CheckInstrumentItem {
    const now = Date.now();
    const kind = item.instrumentType || "Çek";
    const typePrefix = kind === "Senet" ? "SNT" : "CEK";
    const prefix = item.direction === "received" ? `${typePrefix}-AL` : `${typePrefix}-VER`;
    const created: CheckInstrumentItem = {
      instrumentType: kind,
      ...item,
      id: generateUniqueId(prefix),
      issueDate: item.issueDate || formatTrNow().slice(0, 10),
      createdAt: now,
    };
    if (!this.canMutateStore(`${kind} kaydı (${created.id})`)) {
      return created;
    }
    this.checks = [created, ...this.checks];
    this.notifyChecks();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `${kind} kaydı (${created.id})`,
        setDoc(doc(db, COLLECTIONS.CHECKS, created.id), stripUndefined({ ...created, tenantId: TENANT_ID }))
      );
    }
    this.logAuditEvent(
      "INVOICE_ISSUE",
      created.id,
      `${item.direction === "received" ? "Alınan" : "Verilen"} ${kind} kaydedildi: ${created.counterparty} — ₺${created.amount.toLocaleString("tr-TR")} (Vade: ${created.dueDate})`
    );
    return created;
  }

  public updateCheck(id: string, fields: Partial<CheckInstrumentItem>): void {
    if (!this.canMutateStore(`Çek güncelleme (${id})`)) return;
    this.checks = this.checks.map((c) => (c.id === id ? { ...c, ...fields } : c));
    this.notifyChecks();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Çek güncelleme (${id})`,
        updateDoc(doc(db, COLLECTIONS.CHECKS, id), stripUndefined(fields))
      );
    }
  }

  public deleteCheck(id: string): void {
    if (!this.canMutateStore(`Çek silme (${id})`)) return;
    this.checks = this.checks.filter((c) => c.id !== id);
    this.notifyChecks();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Çek silme (${id})`,
        deleteDoc(doc(db, COLLECTIONS.CHECKS, id))
      );
    }
  }

  public subscribeChecks(callback: (items: CheckInstrumentItem[]) => void): () => void {
    this.checkListeners.add(callback);
    callback(this.getChecks());
    return () => this.checkListeners.delete(callback);
  }

  private notifyChecks(): void {
    const current = this.getChecks();
    this.checkListeners.forEach((cb) => cb(current));
  }

  // --- Cash & Bank Ledger Operations ---
  public getCashLedger(): CashLedgerItem[] {
    if (!this.canReadOperationalStore()) return [];
    if (this.sessionUid !== null && !this.canRoleFinance(this.assignedBackendRole)) return [];
    return [...this.cashLedger];
  }

  public addCashLedgerEntry(
    item: Omit<CashLedgerItem, "id" | "createdAt" | "date">
  ): CashLedgerItem {
    const now = Date.now();
    const created: CashLedgerItem = {
      ...item,
      id: generateUniqueId("KASA"),
      date: formatTrNow(),
      createdAt: now,
    };
    if (!this.canMutateStore(`Kasa hareketi (${created.id})`)) {
      return created;
    }
    this.cashLedger = [created, ...this.cashLedger];
    this.notifyCashLedger();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Kasa hareketi (${created.id})`,
        setDoc(doc(db, COLLECTIONS.CASH_LEDGER, created.id), stripUndefined({ ...created, tenantId: TENANT_ID }))
      );
    }
    this.logAuditEvent(
      "INVOICE_ISSUE",
      created.id,
      `Kasa/Banka (${created.accountName}) ${created.type === "in" ? "GİRİŞ" : "ÇIKIŞ"}: ₺${created.amount.toLocaleString("tr-TR")} — ${created.counterparty}`
    );
    return created;
  }

  public deleteCashLedgerEntry(id: string): void {
    if (!this.canMutateStore(`Kasa kaydı silme (${id})`)) return;
    this.cashLedger = this.cashLedger.filter((e) => e.id !== id);
    this.notifyCashLedger();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Kasa kaydı silme (${id})`,
        deleteDoc(doc(db, COLLECTIONS.CASH_LEDGER, id))
      );
    }
  }

  public subscribeCashLedger(callback: (items: CashLedgerItem[]) => void): () => void {
    this.cashLedgerListeners.add(callback);
    callback(this.getCashLedger());
    return () => this.cashLedgerListeners.delete(callback);
  }

  private notifyCashLedger(): void {
    const current = this.getCashLedger();
    this.cashLedgerListeners.forEach((cb) => cb(current));
  }

  // --- Staff Payments (Personel Ödemeleri) Operations ---
  public getStaffPayments(): StaffPaymentItem[] {
    if (!this.canReadOperationalStore()) return [];
    if (this.sessionUid !== null && !this.canRoleFinance(this.assignedBackendRole)) return [];
    return [...this.staffPayments];
  }

  public addStaffPayment(
    item: Omit<StaffPaymentItem, "id" | "createdAt" | "cashLedgerId">,
    options?: { deductFromCash?: boolean }
  ): StaffPaymentItem {
    const now = Date.now();
    const id = generateUniqueId("PRS");
    if (!this.canMutateStore(`Personel ödemesi (${id})`)) {
      return {
        tenantId: TENANT_ID,
        ...item,
        id,
        createdAt: now,
      };
    }
    let cashLedgerId: string | undefined;

    if (item.status === "Ödendi" && options?.deductFromCash !== false) {
      const ledgerEntry = this.addCashLedgerEntry({
        type: "out",
        accountName: item.accountName,
        category: "Personel / Teknisyen Ödemesi",
        counterparty: item.staffName,
        amount: item.amount,
        referenceNo: id,
        description: `${item.periodMonth} ${item.paymentType} ödemesi (${item.staffRole})${
          item.notes ? ` — ${item.notes}` : ""
        }`,
      });
      cashLedgerId = ledgerEntry.id;
    }

    const created: StaffPaymentItem = {
      tenantId: TENANT_ID,
      createdByUid: this.sessionUid || undefined,
      ...item,
      id,
      cashLedgerId,
      createdAt: now,
    };
    this.staffPayments = [created, ...this.staffPayments];
    this.notifyStaffPayments();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Personel ödemesi (${created.id})`,
        setDoc(
          doc(db, COLLECTIONS.STAFF_PAYMENTS, created.id),
          stripUndefined({ ...created, tenantId: TENANT_ID })
        )
      );
    }
    this.logAuditEvent(
      "INVOICE_ISSUE",
      created.id,
      `Personel ödemesi (${created.status}): ${created.staffName} (${created.paymentType}) — ₺${created.amount.toLocaleString("tr-TR")}`
    );
    return created;
  }

  public updateStaffPayment(id: string, fields: Partial<StaffPaymentItem>): void {
    if (!this.canMutateStore(`Personel ödeme güncelleme (${id})`)) return;
    this.staffPayments = this.staffPayments.map((p) => (p.id === id ? { ...p, ...fields } : p));
    this.notifyStaffPayments();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Personel ödeme güncelleme (${id})`,
        updateDoc(doc(db, COLLECTIONS.STAFF_PAYMENTS, id), stripUndefined(fields))
      );
    }
  }

  public payStaffPayment(id: string): void {
    if (!this.canMutateStore(`Personel ödeme onayı (${id})`)) return;
    const existing = this.staffPayments.find((p) => p.id === id);
    if (!existing || existing.status === "Ödendi") return;

    let cashLedgerId = existing.cashLedgerId;
    if (!cashLedgerId) {
      const ledgerEntry = this.addCashLedgerEntry({
        type: "out",
        accountName: existing.accountName,
        category: "Personel / Teknisyen Ödemesi",
        counterparty: existing.staffName,
        amount: existing.amount,
        referenceNo: existing.id,
        description: `${existing.periodMonth} ${existing.paymentType} ödemesi (${existing.staffRole})`,
      });
      cashLedgerId = ledgerEntry.id;
    }

    this.updateStaffPayment(id, {
      status: "Ödendi",
      paymentDate: new Date().toISOString().slice(0, 10),
      cashLedgerId,
    });
  }

  public deleteStaffPayment(id: string, revertCash = true): void {
    if (!this.canMutateStore(`Personel ödemesi silme (${id})`)) return;
    const existing = this.staffPayments.find((p) => p.id === id);
    this.staffPayments = this.staffPayments.filter((p) => p.id !== id);
    this.notifyStaffPayments();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Personel ödemesi silme (${id})`,
        deleteDoc(doc(db, COLLECTIONS.STAFF_PAYMENTS, id))
      );
    }
    if (revertCash && existing?.cashLedgerId) {
      this.deleteCashLedgerEntry(existing.cashLedgerId);
    }
  }

  public subscribeStaffPayments(callback: (items: StaffPaymentItem[]) => void): () => void {
    this.staffPaymentListeners.add(callback);
    callback(this.getStaffPayments());
    return () => this.staffPaymentListeners.delete(callback);
  }

  private notifyStaffPayments(): void {
    const current = this.getStaffPayments();
    this.staffPaymentListeners.forEach((cb) => cb(current));
  }

  // --- Apartment Elevators & Monthly Maintenance Logs Operations ---
  public getApartments(): ApartmentElevatorRecord[] {
    if (!this.canReadOperationalStore()) return [];
    return [...this.apartments];
  }

  public addApartment(
    item: Omit<ApartmentElevatorRecord, "id" | "createdAt" | "updatedAt" | "elevatorCode"> & {
      elevatorCode?: string;
    }
  ): ApartmentElevatorRecord {
    const now = Date.now();
    const id = generateUniqueId("APT");
    const elevatorCode = item.elevatorCode?.trim() || generateUniqueId("STL");
    const created: ApartmentElevatorRecord = {
      tenantId: TENANT_ID,
      createdByUid: this.sessionUid || undefined,
      ...item,
      id,
      elevatorCode,
      createdAt: now,
      updatedAt: now,
    };
    if (!this.canMutateStore(`Apartman asansör kaydı (${created.id})`)) {
      return created;
    }
    this.apartments = [created, ...this.apartments];
    this.notifyApartments();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Apartman asansör kaydı (${created.id})`,
        setDoc(doc(db, COLLECTIONS.APARTMENTS, created.id), stripUndefined(created))
      );
    }
    this.logAuditEvent(
      "INVOICE_ISSUE",
      created.id,
      `Apartman asansör sicili açıldı: ${created.buildingName} ${created.blockName || ""} (${created.elevatorCode})`
    );
    return created;
  }

  public updateApartment(id: string, fields: Partial<ApartmentElevatorRecord>): void {
    if (!this.canMutateStore(`Apartman sicil güncelleme (${id})`)) return;
    const updatedAt = Date.now();
    this.apartments = this.apartments.map((a) =>
      a.id === id ? { ...a, ...fields, updatedAt } : a
    );
    this.notifyApartments();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Apartman sicil güncelleme (${id})`,
        updateDoc(doc(db, COLLECTIONS.APARTMENTS, id), stripUndefined({ ...fields, updatedAt }))
      );
    }
  }

  public deleteApartment(id: string): { ok: boolean; error?: string } {
    if (!this.canMutateStore(`Apartman kaydı silme (${id})`)) {
      return { ok: false, error: "Yetkili personel oturumu olmadan değişiklik kaydedilemez." };
    }
    if (
      this.sessionUid !== null &&
      this.assignedBackendRole !== "yonetici" &&
      this.assignedBackendRole !== "uretim_planlama"
    ) {
      this.logAuditEvent("RBAC_DENIED", id, "Yetkisiz apartman sicili silme girişimi engellendi.");
      return {
        ok: false,
        error: "Apartman sicili silme yetkisi yalnızca Yönetici veya Üretim Planlama rolüne aittir.",
      };
    }
    const childLogIds = this.maintenanceLogs
      .filter((l) => l.apartmentId === id)
      .map((l) => l.id);
    this.apartments = this.apartments.filter((a) => a.id !== id);
    this.maintenanceLogs = this.maintenanceLogs.filter((l) => l.apartmentId !== id);
    this.notifyApartments();
    this.notifyMaintenanceLogs();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Apartman kaydı silme (${id})`,
        deleteDoc(doc(db, COLLECTIONS.APARTMENTS, id))
      );
      childLogIds.forEach((logId) => {
        this.persistWrite(
          `Bağlı bakım kaydı silme (${logId})`,
          deleteDoc(doc(db, COLLECTIONS.MAINTENANCE_LOGS, logId))
        );
      });
    }
    return { ok: true };
  }

  public subscribeApartments(callback: (items: ApartmentElevatorRecord[]) => void): () => void {
    this.apartmentListeners.add(callback);
    callback(this.getApartments());
    return () => this.apartmentListeners.delete(callback);
  }

  private notifyApartments(): void {
    const current = this.getApartments();
    this.apartmentListeners.forEach((cb) => cb(current));
  }

  public getMaintenanceLogs(): MaintenanceLogItem[] {
    if (!this.canReadOperationalStore()) return [];
    return [...this.maintenanceLogs];
  }

  public addMaintenanceLog(
    item: Omit<MaintenanceLogItem, "id" | "createdAt">,
    options?: { recordCashCollection?: boolean }
  ): MaintenanceLogItem {
    const now = Date.now();
    const id = generateUniqueId("BKM");
    const canCollectCash = this.canRoleFinance(this.activeRole);
    const wantsCollect = Boolean(options?.recordCashCollection || item.paymentCollected);
    const effectiveCollected = Boolean(wantsCollect && canCollectCash);
    const created: MaintenanceLogItem = {
      tenantId: TENANT_ID,
      createdByUid: this.sessionUid || undefined,
      ...item,
      paymentCollected: effectiveCollected,
      id,
      createdAt: now,
    };
    if (!this.canMutateStore(`Bakım tutanağı (${created.id})`)) {
      return created;
    }
    this.maintenanceLogs = [created, ...this.maintenanceLogs];
    this.notifyMaintenanceLogs();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Bakım tutanağı (${created.id})`,
        setDoc(doc(db, COLLECTIONS.MAINTENANCE_LOGS, created.id), stripUndefined(created))
      );
    }

    // Update apartment's latest service date, next due date, and tag status
    if (created.apartmentId) {
      const nextDue =
        created.nextDueDate ||
        (() => {
          const d = new Date(created.serviceDate || Date.now());
          d.setMonth(d.getMonth() + 1);
          return d.toISOString().slice(0, 10);
        })();
      this.updateApartment(created.apartmentId, {
        lastMaintenanceDate: created.serviceDate,
        nextMaintenanceDate: nextDue,
        labelStatus: created.labelAtService,
        assignedTechnician: created.technicianName,
      });
    }

    // Optional automatic CashLedger collection when maintenance fee is collected on site
    if (effectiveCollected && (created.totalServiceFee || 0) > 0) {
      this.addCashLedgerEntry({
        type: "in",
        accountName: created.paymentAccount || "Saha Servis Kasası",
        category: "Bakım Sözleşmesi Tahsilatı",
        counterparty: `${created.buildingName}${created.blockName ? ` (${created.blockName})` : ""}`,
        amount: created.totalServiceFee,
        referenceNo: created.id,
        description: `${created.periodMonth} ${created.maintenanceType} tahsilatı — ${created.actionsPerformed.slice(0, 80)}`,
      });
    }

    return created;
  }

  public deleteMaintenanceLog(id: string): { ok: boolean; error?: string } {
    if (!this.canMutateStore(`Bakım kaydı silme (${id})`)) {
      return { ok: false, error: "Yetkili personel oturumu olmadan değişiklik kaydedilemez." };
    }
    if (
      this.sessionUid !== null &&
      this.assignedBackendRole !== "yonetici" &&
      this.assignedBackendRole !== "uretim_planlama"
    ) {
      this.logAuditEvent("RBAC_DENIED", id, "Yetkisiz bakım kaydı silme girişimi engellendi.");
      return {
        ok: false,
        error: "Bakım tutanağı silme yetkisi yalnızca Yönetici veya Üretim Planlama rolüne aittir.",
      };
    }
    this.maintenanceLogs = this.maintenanceLogs.filter((l) => l.id !== id);
    this.notifyMaintenanceLogs();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      this.persistWrite(
        `Bakım kaydı silme (${id})`,
        deleteDoc(doc(db, COLLECTIONS.MAINTENANCE_LOGS, id))
      );
    }
    return { ok: true };
  }

  public subscribeMaintenanceLogs(callback: (items: MaintenanceLogItem[]) => void): () => void {
    this.maintenanceLogListeners.add(callback);
    callback(this.getMaintenanceLogs());
    return () => this.maintenanceLogListeners.delete(callback);
  }

  private notifyMaintenanceLogs(): void {
    const current = this.getMaintenanceLogs();
    this.maintenanceLogListeners.forEach((cb) => cb(current));
  }

  public purgeAllTransactionalData(): { ok: boolean; error?: string } {
    if (!this.canMutateStore("Toplu veri temizliği")) {
      return { ok: false, error: "Yetkili personel oturumu olmadan değişiklik kaydedilemez." };
    }
    if (this.sessionUid !== null && this.assignedBackendRole !== "yonetici") {
      this.logAuditEvent(
        "RBAC_DENIED",
        "PURGE_ALL",
        "Yönetici yetkisi olmadan toplu veri silme girişimi engellendi."
      );
      return {
        ok: false,
        error: "Toplu veri sıfırlama yalnızca Yönetici yetkisiyle yapılabilir.",
      };
    }
    const existingQuotes = [...this.quotes];
    const phoneDocIds = new Set<string>();
    existingQuotes.forEach((q) => {
      if (q.trackingPin && q.phone) {
        const pid = getPhoneTrackingDocId(q.phone, q.trackingPin);
        if (pid) phoneDocIds.add(pid);
      }
    });
    const leadIdSet = new Set(this.publicLeadIds);
    const msgIds = this.messages.map((m) => m.id);
    const custIds = this.customers.map((c) => c.id);
    const oppIds = this.opportunities.map((o) => o.id);
    const actIds = this.activities.map((a) => a.id);
    const invIds = this.inventory.map((i) => i.id);
    const purIds = this.purchases.map((p) => p.id);
    const qualIds = this.qualityInspections.map((q) => q.id);
    const chkIds = this.checks.map((c) => c.id);
    const cashIds = this.cashLedger.map((c) => c.id);
    const payIds = this.staffPayments.map((s) => s.id);
    const aptIds = this.apartments.map((a) => a.id);
    const bkmIds = this.maintenanceLogs.map((l) => l.id);

    this.quotes = [];
    this.productionOrders = [];
    this.messages = [];
    this.directMessages = [];
    this.publicLeadMessages = [];
    this.publicLeadIds.clear();
    this.customers = [];
    this.opportunities = [];
    this.activities = [];
    this.inventory = [];
    this.purchases = [];
    this.qualityInspections = [];
    this.checks = [];
    this.cashLedger = [];
    this.staffPayments = [];
    this.apartments = [];
    this.maintenanceLogs = [];

    this.notifyQuotes();
    this.notifyMessages();
    this.notifyCustomers();
    this.notifyOpportunities();
    this.notifyActivities();
    this.notifyInventory();
    this.notifyPurchases();
    this.notifyQuality();
    this.notifyChecks();
    this.notifyCashLedger();
    this.notifyStaffPayments();
    this.notifyApartments();
    this.notifyMaintenanceLogs();
    this.wipeOperationalLocalStorage();

    if (isFirebaseConfigured && this.sessionUid && this.isAuthorizedStaff) {
      existingQuotes.forEach((q) => {
        this.persistWrite(`Toplu temizlik teklif (${q.id})`, deleteDoc(doc(db, COLLECTIONS.QUOTES, q.id)));
        this.persistWrite(
          `Toplu temizlik üretim (${q.id})`,
          deleteDoc(doc(db, COLLECTIONS.PRODUCTION_ORDERS, q.id))
        );
        if (q.trackingPin) {
          const orderDocId = getOrderTrackingDocId(q.id, q.trackingPin);
          if (orderDocId) {
            this.persistWrite(
              `Toplu temizlik takip (${q.id})`,
              deleteDoc(doc(db, COLLECTIONS.ORDER_TRACKING, orderDocId))
            );
          }
        }
      });
      phoneDocIds.forEach((phoneDocId) =>
        this.persistWrite(
          `Toplu temizlik telefon takip (${phoneDocId})`,
          deleteDoc(doc(db, COLLECTIONS.ORDER_TRACKING, phoneDocId))
        )
      );
      msgIds.forEach((id) => {
        const colName = leadIdSet.has(id) ? COLLECTIONS.PUBLIC_LEADS : COLLECTIONS.MESSAGES;
        this.persistWrite(`Toplu temizlik mesaj (${id})`, deleteDoc(doc(db, colName, id)));
      });
      custIds.forEach((id) =>
        this.persistWrite(`Toplu temizlik müşteri (${id})`, deleteDoc(doc(db, COLLECTIONS.CUSTOMERS, id)))
      );
      oppIds.forEach((id) =>
        this.persistWrite(`Toplu temizlik fırsat (${id})`, deleteDoc(doc(db, COLLECTIONS.OPPORTUNITIES, id)))
      );
      actIds.forEach((id) =>
        this.persistWrite(`Toplu temizlik aktivite (${id})`, deleteDoc(doc(db, COLLECTIONS.ACTIVITIES, id)))
      );
      invIds.forEach((id) =>
        this.persistWrite(`Toplu temizlik stok (${id})`, deleteDoc(doc(db, COLLECTIONS.INVENTORY, id)))
      );
      purIds.forEach((id) =>
        this.persistWrite(`Toplu temizlik satınalma (${id})`, deleteDoc(doc(db, COLLECTIONS.PURCHASES, id)))
      );
      qualIds.forEach((id) =>
        this.persistWrite(`Toplu temizlik kalite (${id})`, deleteDoc(doc(db, COLLECTIONS.QUALITY, id)))
      );
      chkIds.forEach((id) =>
        this.persistWrite(`Toplu temizlik çek (${id})`, deleteDoc(doc(db, COLLECTIONS.CHECKS, id)))
      );
      cashIds.forEach((id) =>
        this.persistWrite(`Toplu temizlik kasa (${id})`, deleteDoc(doc(db, COLLECTIONS.CASH_LEDGER, id)))
      );
      payIds.forEach((id) =>
        this.persistWrite(
          `Toplu temizlik personel ödeme (${id})`,
          deleteDoc(doc(db, COLLECTIONS.STAFF_PAYMENTS, id))
        )
      );
      aptIds.forEach((id) =>
        this.persistWrite(
          `Toplu temizlik apartman (${id})`,
          deleteDoc(doc(db, COLLECTIONS.APARTMENTS, id))
        )
      );
      bkmIds.forEach((id) =>
        this.persistWrite(
          `Toplu temizlik bakım (${id})`,
          deleteDoc(doc(db, COLLECTIONS.MAINTENANCE_LOGS, id))
        )
      );
    }
    return { ok: true };
  }
}

export const liveStore = new ActiveDataStore();
export const purgeAllAdminTransactionalData = () => liveStore.purgeAllTransactionalData();

export const getAdminChecks = () => liveStore.getChecks();
export const addAdminCheck = (
  item: Omit<CheckInstrumentItem, "id" | "createdAt" | "issueDate"> & { issueDate?: string }
) => liveStore.addCheck(item);
export const updateAdminCheck = (id: string, fields: Partial<CheckInstrumentItem>) =>
  liveStore.updateCheck(id, fields);
export const deleteAdminCheck = (id: string) => liveStore.deleteCheck(id);
export const subscribeAdminChecks = (cb: (items: CheckInstrumentItem[]) => void) =>
  liveStore.subscribeChecks(cb);

export const getAdminCashLedger = () => liveStore.getCashLedger();
export const addAdminCashLedgerEntry = (item: Omit<CashLedgerItem, "id" | "createdAt" | "date">) =>
  liveStore.addCashLedgerEntry(item);
export const deleteAdminCashLedgerEntry = (id: string) => liveStore.deleteCashLedgerEntry(id);
export const subscribeAdminCashLedger = (cb: (items: CashLedgerItem[]) => void) =>
  liveStore.subscribeCashLedger(cb);

export const getAdminStaffPayments = () => liveStore.getStaffPayments();
export const addAdminStaffPayment = (
  item: Omit<StaffPaymentItem, "id" | "createdAt" | "cashLedgerId">,
  options?: { deductFromCash?: boolean }
) => liveStore.addStaffPayment(item, options);
export const updateAdminStaffPayment = (id: string, fields: Partial<StaffPaymentItem>) =>
  liveStore.updateStaffPayment(id, fields);
export const payAdminStaffPayment = (id: string) => liveStore.payStaffPayment(id);
export const deleteAdminStaffPayment = (id: string, revertCash = true) =>
  liveStore.deleteStaffPayment(id, revertCash);
export const subscribeAdminStaffPayments = (cb: (items: StaffPaymentItem[]) => void) =>
  liveStore.subscribeStaffPayments(cb);

export const getAdminApartments = () => liveStore.getApartments();
export const addAdminApartment = (
  item: Omit<ApartmentElevatorRecord, "id" | "createdAt" | "updatedAt" | "elevatorCode"> & {
    elevatorCode?: string;
  }
) => liveStore.addApartment(item);
export const updateAdminApartment = (id: string, fields: Partial<ApartmentElevatorRecord>) =>
  liveStore.updateApartment(id, fields);
export const deleteAdminApartment = (id: string) => liveStore.deleteApartment(id);
export const subscribeAdminApartments = (cb: (items: ApartmentElevatorRecord[]) => void) =>
  liveStore.subscribeApartments(cb);

export const getAdminMaintenanceLogs = () => liveStore.getMaintenanceLogs();
export const addAdminMaintenanceLog = (
  item: Omit<MaintenanceLogItem, "id" | "createdAt">,
  options?: { recordCashCollection?: boolean }
) => liveStore.addMaintenanceLog(item, options);
export const deleteAdminMaintenanceLog = (id: string) => liveStore.deleteMaintenanceLog(id);
export const subscribeAdminMaintenanceLogs = (cb: (items: MaintenanceLogItem[]) => void) =>
  liveStore.subscribeMaintenanceLogs(cb);

export const getAdminQuotes = () => liveStore.getQuotes();
export const addAdminQuote = (q: Omit<QuoteItem, "id" | "date"> & { id?: string }) =>
  liveStore.addQuote(q);
export const updateQuoteStatus = (id: string, status: QuoteItem["status"]) =>
  liveStore.updateQuoteStatus(id, status);
export const updateAdminQuote = (id: string, fields: Partial<QuoteItem>, reason?: string) =>
  liveStore.updateQuote(id, fields, reason);
export const cancelAdminQuoteWithReason = (id: string, reason: string) =>
  liveStore.cancelQuoteWithReason(id, reason);
export const deleteAdminQuote = (id: string) => liveStore.deleteQuote(id);
export const subscribeAdminQuotes = (cb: (quotes: QuoteItem[]) => void) =>
  liveStore.subscribeQuotes(cb);

export const getAdminMessages = () => liveStore.getMessages();
export const addAdminMessage = (m: Omit<ContactMessage, "id" | "date" | "isRead">) =>
  liveStore.addMessage(m);
export const markMessageAsRead = (id: string) => liveStore.markMessageAsRead(id);
export const deleteAdminMessage = (id: string) => liveStore.deleteMessage(id);
export const subscribeAdminMessages = (cb: (messages: ContactMessage[]) => void) =>
  liveStore.subscribeMessages(cb);

export const getAdminPrices = () => liveStore.getPrices();
export const updateAdminPrice = (id: string, price: number) => liveStore.updatePrice(id, price);
export const updateAdminPriceItem = (id: string, fields: Partial<FactoryPriceItem>) =>
  liveStore.updatePriceItem(id, fields);
export const applyBulkAdminPricePercentage = (percent: number) =>
  liveStore.applyBulkPricePercentage(percent);
export const addAdminPrice = (item: Omit<FactoryPriceItem, "id"> & { id?: string }) =>
  liveStore.addPriceItem(item);
export const deleteAdminPrice = (id: string) => liveStore.deletePriceItem(id);
export const subscribeAdminPrices = (cb: (prices: FactoryPriceItem[]) => void) =>
  liveStore.subscribePrices(cb);

export const getAdminServices = () => liveStore.getServices();
export const updateAdminService = (id: string, fields: Partial<FactoryServiceItem>) =>
  liveStore.updateService(id, fields);
export const addAdminService = (item: Omit<FactoryServiceItem, "id"> & { id?: string }) =>
  liveStore.addService(item);
export const deleteAdminService = (id: string) => liveStore.deleteService(id);
export const subscribeAdminServices = (cb: (services: FactoryServiceItem[]) => void) =>
  liveStore.subscribeServices(cb);

export const getAdminCustomers = () => liveStore.getCustomers();
export const saveAdminCustomer = (c: Omit<CustomerRecord, "id" | "createdAt"> & { id?: string }) =>
  liveStore.saveCustomer(c);
export const subscribeAdminCustomers = (cb: (customers: CustomerRecord[]) => void) =>
  liveStore.subscribeCustomers(cb);

export const getAdminOpportunities = () => liveStore.getOpportunities();
export const addAdminOpportunity = (
  o: Omit<OpportunityItem, "id" | "createdAt" | "date"> & { id?: string }
) => liveStore.addOpportunity(o);
export const updateAdminOpportunity = (id: string, fields: Partial<OpportunityItem>) =>
  liveStore.updateOpportunity(id, fields);
export const subscribeAdminOpportunities = (cb: (items: OpportunityItem[]) => void) =>
  liveStore.subscribeOpportunities(cb);

export const getAdminActivities = () => liveStore.getActivities();
export const addAdminActivity = (a: Omit<ActivityItem, "id" | "createdAt">) =>
  liveStore.addActivity(a);
export const toggleAdminActivity = (id: string) => liveStore.toggleActivityCompleted(id);
export const subscribeAdminActivities = (cb: (items: ActivityItem[]) => void) =>
  liveStore.subscribeActivities(cb);

export const getAdminInventory = () => liveStore.getInventory();
export const updateAdminInventory = (id: string, fields: Partial<InventoryItem>, reason?: string) =>
  liveStore.updateInventoryItem(id, fields, reason);
export const addAdminInventory = (item: Omit<InventoryItem, "id">) => liveStore.addInventoryItem(item);
export const deleteAdminInventory = (id: string) => liveStore.deleteInventoryItem(id);
export const subscribeAdminInventory = (cb: (items: InventoryItem[]) => void) =>
  liveStore.subscribeInventory(cb);

export const getAdminPurchases = () => liveStore.getPurchases();
export const addAdminPurchase = (po: Omit<PurchaseOrderItem, "id" | "createdAt" | "date">) =>
  liveStore.addPurchaseOrder(po);
export const updateAdminPurchase = (id: string, fields: Partial<PurchaseOrderItem>) =>
  liveStore.updatePurchaseOrder(id, fields);
export const deleteAdminPurchase = (id: string) => liveStore.deletePurchaseOrder(id);
export const subscribeAdminPurchases = (cb: (items: PurchaseOrderItem[]) => void) =>
  liveStore.subscribePurchases(cb);

export const getAdminQuality = () => liveStore.getQualityInspections();
export const addAdminQuality = (q: Omit<QualityInspectionItem, "id" | "createdAt" | "date">) =>
  liveStore.addQualityInspection(q);
export const releaseAdminQualityHold = (
  orderId: string,
  disposition: "Yeniden İşleme" | "Şartlı Kabul" | "Müşteri Onayı" | "Serbest",
  note: string
) => liveStore.releaseOrderQualityHold(orderId, disposition, note);
export const subscribeAdminQuality = (cb: (items: QualityInspectionItem[]) => void) =>
  liveStore.subscribeQuality(cb);

export const getAdminAuditLogs = () => liveStore.getAuditLogs();
export const recordAdminAudit = (
  actionType: AuditEventItem["actionType"],
  targetId: string,
  summary: string
) => liveStore.logAuditEvent(actionType, targetId, summary);
export const subscribeAdminAuditLogs = (cb: (items: AuditEventItem[]) => void) =>
  liveStore.subscribeAuditLogs(cb);

export const getActiveUserRole = () => liveStore.getRole();
export const setActiveUserRole = (role: UserRole) => liveStore.setRole(role);
export const subscribeActiveUserRole = (cb: (role: UserRole) => void) => liveStore.subscribeRole(cb);

export const getLiveSession = () => liveStore.getSession();
export const setLiveSession = (uid: string | null) => liveStore.setSession(uid);
export const subscribeLiveSession = (cb: (uid: string | null) => void) => liveStore.subscribeSession(cb);

export const getAdminAuthState = () => liveStore.getAuthState();
export const subscribeAdminAuthState = (cb: (state: AdminAuthState) => void) =>
  liveStore.subscribeAuthState(cb);

export const getStaffUsers = () => liveStore.getStaffUsers();
export const saveStaffUser = (record: Omit<StaffUserRecord, "updatedAt">) =>
  liveStore.saveStaffUser(record);
export const deleteStaffUser = (uid: string) => liveStore.deleteStaffUser(uid);
export const subscribeStaffUsers = (cb: (items: StaffUserRecord[]) => void) =>
  liveStore.subscribeStaffUsers(cb);

export const getAdminSyncState = () => liveStore.getSyncState();
export const clearAdminSyncError = () => liveStore.clearSyncError();
export const subscribeAdminSyncState = (cb: (state: AdminSyncState) => void) =>
  liveStore.subscribeSyncState(cb);

/**
 * Submit a public website quote or contact inquiry through the hardened HTTPS Cloud Function
 * (`stilasansorSubmitPublicLead`) when configured, with isolated Firestore `stilasansor_public_leads`
 * and Spark-safe reference/PIN fallback when Cloud Functions are not yet deployed.
 */
export async function submitPublicLead(
  input: PublicLeadSubmissionInput
): Promise<PublicLeadSubmissionResult> {
  const configuredEndpoint =
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_PUBLIC_LEAD_ENDPOINT) || "";
  const isTestEnv = Boolean(typeof import.meta !== "undefined" && import.meta.env?.VITEST);
  const sameOriginEndpoint =
    !isTestEnv && typeof window !== "undefined" && /^https?:$/i.test(window.location.protocol)
      ? "/api/public-lead"
      : "";
  const leadEndpoint = configuredEndpoint || sameOriginEndpoint;

  if (leadEndpoint) {
    try {
      const response = await fetch(leadEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...input, tenantId: TENANT_ID }),
      });

      const data = (await response.json().catch(() => null)) as PublicLeadSubmissionResult | null;
      if (response.ok && data && data.ok) {
        return data;
      }
      if (!response.ok && data?.error) {
        return { ok: false, error: data.error };
      }
    } catch {
      // Fall through to isolated Firestore public_leads or Spark-safe reference fallback
    }
  }

  if (input.website && input.website.trim().length > 0) {
    return { ok: false, error: "Güvenlik doğrulaması başarısız." };
  }

  const refId = generateOrderId();
  const trackingPin = generateTrackingPin();
  const date = formatTrNow();
  const now = Date.now();

  if (isFirebaseConfigured) {
    try {
      await setDoc(
        doc(db, COLLECTIONS.PUBLIC_LEADS, refId),
        stripUndefined({
          id: refId,
          tenantId: TENANT_ID,
          kind: input.kind,
          customerName: (input.customerName || "").trim().slice(0, 100),
          phone: (input.phone || "").trim().slice(0, 24),
          email: (input.email || "").trim().slice(0, 120) || undefined,
          city: (input.city || "Adana").trim().slice(0, 80),
          siteName: (input.siteName || "").trim().slice(0, 160) || undefined,
          leadSource: (input.leadSource || "web-form").trim().slice(0, 80),
          productType: (input.productType || "Asansör Keşif & Teklif").trim().slice(0, 140),
          specification: (input.specification || "Standart").trim().slice(0, 100),
          dimensions: (input.dimensions || "Adana / Çukurova").trim().slice(0, 160),
          totalQty: Number(input.totalQty || 1),
          notes: (input.notes || input.message || "").trim().slice(0, 1200) || undefined,
          subject: (input.subject || "").trim().slice(0, 180) || undefined,
          trackingPin,
          status: "new",
          date,
          createdAt: now,
        })
      );
      return {
        ok: true,
        id: refId,
        messageId: input.kind === "contact" ? refId : undefined,
        trackingPin,
        date,
      };
    } catch {
      if (!isTestEnv) {
        return {
          ok: false,
          error:
            "Talebiniz sunucuya kaydedilemedi. Lütfen internet bağlantınızı kontrol edin veya +90 (322) 224 16 16 / 0544 675 16 51 üzerinden bize ulaşın.",
        };
      }
    }
  }

  if (!isTestEnv) {
    return {
      ok: false,
      error: "Sunucu bağlantısı bulunamadı. Lütfen telefon veya WhatsApp hattımızdan bize ulaşın.",
    };
  }

  return {
    ok: true,
    id: refId,
    messageId: input.kind === "contact" ? refId : undefined,
    trackingPin,
    date,
  };
}

/**
 * Resolve sanitized public order tracking status from Firestore (`stilasansor_order_tracking`)
 * requiring TWO-FACTOR credentials: (orderId OR canonical phone) + 6-character trackingPin.
 */
export async function fetchPublicOrderTrackingWithStatus(
  queryStr: string,
  trackingPin: string
): Promise<{ ok: boolean; items: PublicOrderTrackingItem[]; error?: string }> {
  const cleanQuery = (queryStr || "").trim();
  const cleanPin = normalizeTrackingPin(trackingPin);

  if (!cleanQuery || cleanPin.length < 6) {
    return {
      ok: true,
      items: [],
    };
  }

  const normalizedQueryId = normalizeOrderId(cleanQuery);
  const canonicalPhone10 = normalizeTrPhone10(cleanQuery);
  const orderDocId = getOrderTrackingDocId(cleanQuery, cleanPin);
  const phoneDocId = canonicalPhone10 ? getPhoneTrackingDocId(canonicalPhone10, cleanPin) : null;

  const isTestEnv = typeof process !== "undefined" && Boolean(process.env?.VITEST);

  if (isFirebaseConfigured && !isTestEnv) {
    let remoteError: string | undefined;

    const getDocWithTimeout = <T,>(ref: ReturnType<typeof doc>) =>
      Promise.race([
        getDoc(ref),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Sipariş takip sunucusu zaman aşımına uğradı.")), 3500)
        ),
      ]) as Promise<Awaited<ReturnType<typeof getDoc>>>;

    if (orderDocId) {
      try {
        const orderSnap = await getDocWithTimeout(doc(db, COLLECTIONS.ORDER_TRACKING, orderDocId));
        if (orderSnap.exists()) {
          const item = upgradeLegacyKeys(orderSnap.data()) as PublicOrderTrackingItem;
          return {
            ok: true,
            items: [{ ...item, orderId: item.orderId || normalizedQueryId }],
          };
        }
      } catch (err) {
        remoteError =
          err instanceof Error
            ? err.message
            : "Sipariş takip sunucusuna bağlanılamadı.";
      }
    }

    if (phoneDocId) {
      try {
        const phoneSnap = await getDocWithTimeout(doc(db, COLLECTIONS.ORDER_TRACKING, phoneDocId));
        if (phoneSnap.exists()) {
          const data = upgradeLegacyKeys(phoneSnap.data()) as {
            entries?: Record<string, PublicOrderTrackingItem>;
          };
          const entriesMap = data.entries || {};
          const items = Object.values(entriesMap);
          items.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
          if (items.length > 0) {
            return { ok: true, items };
          }
        }
      } catch (err) {
        remoteError =
          err instanceof Error
            ? err.message
            : "Sipariş takip sunucusuna bağlanılamadı.";
      }
    }

    // Fallback check for locally created ERP session items before reporting remoteError
    const offlineFallback = liveStore
      .getQuotes()
      .filter((q) => {
        if (normalizeTrackingPin(q.trackingPin || "") !== cleanPin) return false;
        if (normalizeOrderId(q.id) === normalizedQueryId) return true;
        if (canonicalPhone10 && normalizeTrPhone10(q.phone) === canonicalPhone10) return true;
        return false;
      })
      .map(toPublicOrderTrackingItem);

    if (offlineFallback.length > 0) {
      return { ok: true, items: offlineFallback };
    }

    if (remoteError) {
      return { ok: false, items: [], error: remoteError };
    }
  }

  // Fallback for locally created ERP session items when offline/dev test
  const localMatches = liveStore
    .getQuotes()
    .filter((q) => {
      if (normalizeTrackingPin(q.trackingPin || "") !== cleanPin) return false;
      if (normalizeOrderId(q.id) === normalizedQueryId) return true;
      if (canonicalPhone10 && normalizeTrPhone10(q.phone) === canonicalPhone10) return true;
      return false;
    })
    .map(toPublicOrderTrackingItem);

  return { ok: true, items: localMatches };
}

export async function fetchPublicOrderTracking(
  queryStr: string,
  trackingPin = ""
): Promise<PublicOrderTrackingItem[]> {
  const res = await fetchPublicOrderTrackingWithStatus(queryStr, trackingPin);
  return res.items;
}

/** @deprecated Prefer fetchPublicOrderTrackingWithStatus with trackingPin. */
export async function fetchPublicQuoteById(
  id: string,
  trackingPin = ""
): Promise<PublicOrderTrackingItem | null> {
  const results = await fetchPublicOrderTracking(id, trackingPin);
  return results[0] || null;
}
