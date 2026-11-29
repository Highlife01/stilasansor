import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { buildQuotesCsv, escapeCsvCell, sanitizeCsvFormula } from "../lib/csvExport";
import {
  generateOrderId,
  generateTrackingPin,
  getOrderTrackingDocId,
  getPhoneTrackingDocId,
  maskCustomerName,
  normalizeTrPhone10,
  sha256Hex,
  toProductionOrderItem,
  toPublicOrderTrackingItem,
} from "../lib/orderTracking";
import {
  checkSubmissionCooldown,
  isHoneypotTripped,
  markFormSubmitted,
  resetSubmissionCooldown,
  validatePublicLeadInput,
} from "../lib/formGuard";
import {
  addAdminApartment,
  addAdminCashLedgerEntry,
  addAdminCheck,
  addAdminInventory,
  addAdminMaintenanceLog,
  addAdminMessage,
  addAdminPrice,
  addAdminPurchase,
  addAdminQuality,
  addAdminQuote,
  addAdminStaffPayment,
  clearAdminSyncError,
  deleteAdminApartment,
  deleteAdminInventory,
  deleteAdminMaintenanceLog,
  deleteAdminPurchase,
  deleteAdminQuote,
  deleteAdminStaffPayment,
  fetchPublicOrderTracking,
  fetchPublicOrderTrackingWithStatus,
  getAdminApartments,
  getAdminAuditLogs,
  getAdminAuthState,
  getAdminCashLedger,
  getAdminChecks,
  getAdminCustomers,
  getAdminInventory,
  getAdminMaintenanceLogs,
  getAdminMessages,
  getAdminPrices,
  getAdminPurchases,
  getAdminQuotes,
  getAdminServices,
  getAdminStaffPayments,
  getAdminSyncState,
  payAdminStaffPayment,
  releaseAdminQualityHold,
  saveAdminCustomer,
  setActiveUserRole,
  setLiveSession,
  updateAdminInventory,
  updateAdminPrice,
  updateAdminQuote,
  updateQuoteStatus,
  type QuoteItem,
} from "../lib/adminStorage";

describe("CSV Export Security & RFC 4180 Formatting", () => {
  it("neutralizes spreadsheet formula triggers while keeping normal values intact", () => {
    expect(sanitizeCsvFormula("=CMD('calc')")).toBe("'=CMD('calc')");
    expect(sanitizeCsvFormula("+905446751651")).toBe("'+905446751651");
    expect(sanitizeCsvFormula("-1+1")).toBe("'-1+1");
    expect(sanitizeCsvFormula("@SUM(A1:A5)")).toBe("'@SUM(A1:A5)");
    expect(sanitizeCsvFormula("\t=1+1")).toBe("'\t=1+1");
    expect(sanitizeCsvFormula("  =cmd")).toBe("'  =cmd");
    expect(sanitizeCsvFormula("Adana Çukurova")).toBe("Adana Çukurova");
  });

  it("escapes inner quotes, commas, and newlines per RFC 4180", () => {
    expect(escapeCsvCell('MRL "630" Seri, Adana\n8 Durak')).toBe('"MRL ""630"" Seri, Adana\n8 Durak"');
    expect(escapeCsvCell("=2+2")).toBe('"\'=2+2"');
    expect(escapeCsvCell(null)).toBe('""');
    expect(escapeCsvCell(undefined)).toBe('""');
  });

  it("builds a complete BOM-prefixed CRLF CSV from QuoteItem rows", () => {
    const sampleQuote: QuoteItem = {
      id: "STL-2026-990001",
      customerName: '=HYPERLINK("https://evil.example","Click")',
      phone: "+905446751651",
      city: "Adana, Çukurova",
      siteName: 'Site "A-Blok"',
      productType: "MRL Dişlisiz Yolcu Asansörü\n8 Durak",
      specification: "1.0 m/sn • 630 kg",
      dimensions: "8 Durak / 630 kg",
      totalQty: 8,
      estimatedPrice: 450000,
      paidAmount: 150000,
      productionStage: 3,
      qualityHold: false,
      status: "quoted",
      date: "27.11.2026",
    };

    const csv = buildQuotesCsv([sampleQuote]);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("\r\n");
    expect(csv).toContain('"\'=HYPERLINK(""https://evil.example"",""Click"")"');
    expect(csv).toContain('"\'+905446751651"');
    expect(csv).toContain('"Site ""A-Blok"""');
    expect(csv).toContain('"Adana, Çukurova"');
  });
});

describe("Public Order Tracking Sanitization & Hashed Phone Lookup", () => {
  it("computes standard FIPS 180-4 SHA-256 hex digest deterministically", () => {
    expect(sha256Hex("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    );
  });

  it("normalizes Turkish phone numbers across formats to canonical 10 digits and identical doc IDs", () => {
    expect(normalizeTrPhone10("0544 675 16 51")).toBe("5446751651");
    expect(normalizeTrPhone10("+90 (544) 675-16-51")).toBe("5446751651");
    expect(normalizeTrPhone10("905446751651")).toBe("5446751651");
    expect(normalizeTrPhone10("5446751651")).toBe("5446751651");
    expect(normalizeTrPhone10("12345")).toBe("");

    expect(getPhoneTrackingDocId("0544 675 16 51")).toBeNull();
    expect(getOrderTrackingDocId("stl-2026-123")).toBe("");

    const d1 = getPhoneTrackingDocId("0544 675 16 51", "K7M9PQ");
    const d2 = getPhoneTrackingDocId("+90 544 675 16 51", "k7m9pq");
    expect(d1).toMatch(/^PHONE_[a-f0-9]{64}$/);
    expect(d1).toBe(d2);
    expect(d1).not.toBe(getPhoneTrackingDocId("0544 675 16 51", "X2Y3Z4"));

    const o1 = getOrderTrackingDocId(" stl-2026-123 ", "K7M9PQ");
    const o2 = getOrderTrackingDocId("STL-2026-123", "k7m9pq");
    expect(o1).toMatch(/^ORDER_[a-f0-9]{64}$/);
    expect(o1).toBe(o2);
    expect(o1).not.toBe(getOrderTrackingDocId("STL-2026-123", "X2Y3Z4"));
  });

  it("generates CSPRNG order IDs (STL-YYYY-...) and 6-character tracking PINs", () => {
    const id1 = generateOrderId(2026);
    const id2 = generateOrderId(2026);
    const pin = generateTrackingPin();

    expect(id1).toMatch(/^STL-2026-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/);
    expect(id1).not.toBe(id2);
    expect(pin).toMatch(/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/);
  });

  it("masks customer names and strips all PII/financial fields from public tracking and field output", () => {
    const internalQuote: QuoteItem = {
      id: "STL-2026-777777",
      trackingPin: "K7M9PQ",
      customerName: "Aytinpark Sitesi Yönetimi",
      phone: "05446751651",
      email: "yonetim@example.com",
      city: "Adana",
      deliveryAddress: "Gizli Adres Sokak No 9",
      productType: "İnsan (Yolcu) Asansörü MRL",
      specification: "1.0 m/sn • 630 kg",
      dimensions: "8 Durak / 630 kg",
      totalQty: 8,
      estimatedPrice: 650000,
      paidAmount: 250000,
      estimatedCost: 480000,
      actualCost: 490000,
      discountRate: 10,
      invoiceNo: "FTR-2026-55",
      notes: "Gizli iskonto notu",
      status: "approved",
      productionStage: 4,
      date: "27.11.2026",
      createdAt: 1794750000000,
    };

    const tracking = toPublicOrderTrackingItem(internalQuote) as unknown as Record<string, unknown>;
    expect(maskCustomerName("Aytinpark Sitesi Yönetimi")).toBe("A*** S*** Y***");
    expect(tracking.orderId).toBe("STL-2026-777777");
    expect(tracking.systemCategory).toBe("İnsan (Yolcu) Asansörü");
    expect(tracking.productionStage).toBe(4);

    for (const forbidden of [
      "phone",
      "email",
      "customerName",
      "maskedCustomer",
      "city",
      "deliveryAddress",
      "productType",
      "specification",
      "dimensions",
      "totalQty",
      "estimatedPrice",
      "paidAmount",
      "estimatedCost",
      "actualCost",
      "discountRate",
      "invoiceNo",
      "notes",
      "lines",
      "trackingPin",
    ]) {
      expect(forbidden in tracking).toBe(false);
    }

    const workshopOrder = toProductionOrderItem(internalQuote) as unknown as Record<string, unknown>;
    expect(workshopOrder.id).toBe("STL-2026-777777");
    expect(workshopOrder.dimensions).toBe("8 Durak / 630 kg");
    for (const workshopForbidden of [
      "phone",
      "email",
      "customerName",
      "maskedCustomer",
      "city",
      "deliveryAddress",
      "estimatedPrice",
      "paidAmount",
      "estimatedCost",
      "actualCost",
      "discountRate",
      "invoiceNo",
      "waybillNo",
    ]) {
      expect(workshopForbidden in workshopOrder).toBe(false);
    }
  });
});

describe("Public Form Guard (Honeypot, Validation & Cooldown)", () => {
  beforeEach(() => {
    resetSubmissionCooldown();
  });

  it("detects filled honeypot fields cleanly", () => {
    expect(isHoneypotTripped("")).toBe(false);
    expect(isHoneypotTripped("   ")).toBe(false);
    expect(isHoneypotTripped("https://bot.spam")).toBe(true);
  });

  it("validates public quote lead fields strictly", () => {
    expect(validatePublicLeadInput({ name: "A", phone: "05446751651" }).ok).toBe(false);
    expect(validatePublicLeadInput({ name: "Ali Demir", phone: "12345" }).ok).toBe(false);
    expect(
      validatePublicLeadInput({
        name: "Ali Demir",
        phone: "0544 675 16 51",
        email: "gecersiz-mail",
      }).ok
    ).toBe(false);
    expect(
      validatePublicLeadInput({
        name: "Ali Demir",
        phone: "0544 675 16 51",
        email: "info@stilasansor.com.tr",
      }).ok
    ).toBe(true);
  });

  it("enforces submission cooldown rate-limit per form key", () => {
    const t0 = 1_794_750_000_000;
    expect(checkSubmissionCooldown("test_form", 30_000, t0).allowed).toBe(true);
    markFormSubmitted("test_form", t0);

    const blocked = checkSubmissionCooldown("test_form", 30_000, t0 + 10_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.waitSeconds).toBe(20);

    expect(checkSubmissionCooldown("test_form", 30_000, t0 + 30_000).allowed).toBe(true);
  });
});

describe("ERP RBAC, Quality Hold Gate & Order Lookup Integration", () => {
  const createdIds: string[] = [];

  afterEach(() => {
    setLiveSession(null);
    setActiveUserRole("yonetici");
    while (createdIds.length > 0) {
      const id = createdIds.pop();
      if (id) deleteAdminQuote(id);
    }
    clearAdminSyncError();
  });

  it("blocks unauthorized roles from changing prices, adjusting stock, or releasing quality holds", () => {
    setActiveUserRole("satis");
    expect(updateAdminPrice("insan-630", 9999).ok).toBe(false);
    expect(updateAdminInventory("non-existent", { availableQty: 99 }).ok).toBe(false);
    expect(releaseAdminQualityHold("STL-NONE", "Serbest", "Bypass denemesi").ok).toBe(false);

    const logs = getAdminAuditLogs();
    expect(logs.some((l) => l.actionType === "RBAC_DENIED")).toBe(true);
  });

  it("blocks authenticated non-yonetici staff from client-side role elevation", () => {
    setLiveSession("uid-sales-staff-01");
    const elevation = setActiveUserRole("kalite");
    expect(elevation.ok).toBe(false);
  });

  it("enforces Acceptance Test #5: qualityHold blocks completion and stage >= 5 shipment", () => {
    setActiveUserRole("yonetici");
    const quote = addAdminQuote({
      id: "STL-2026-991122",
      customerName: "As Güven İnşaat Test",
      phone: "05446751651",
      city: "Adana",
      productType: "MRL Dişlisiz Yolcu Asansörü",
      specification: "1.0 m/sn",
      dimensions: "8 Durak",
      totalQty: 1,
      estimatedPrice: 450000,
      status: "approved",
    });
    createdIds.push(quote.id);

    addAdminQuality({
      orderId: quote.id,
      customerName: quote.customerName,
      inspectionType: "Final Kalite (Yeşil Etiket Ön Kontrol)",
      stationName: "Son Kontrol",
      dimensionToleranceOk: false,
      surfaceOk: true,
      chassisWeldOk: true,
      safetyDeviceOk: true,
      result: "Karantina (Blokaj)",
      defectReason: "Regülatör halatı kalibrasyonu",
      inspector: "Kalite Ekibi",
    });

    expect(updateQuoteStatus(quote.id, "completed").ok).toBe(false);
    expect(updateAdminQuote(quote.id, { productionStage: 5 }).ok).toBe(false);

    setActiveUserRole("kalite");
    expect(releaseAdminQualityHold(quote.id, "Serbest", "Kalibrasyon tamam").ok).toBe(true);
    expect(updateQuoteStatus(quote.id, "completed").ok).toBe(true);
  });

  it("requires valid two-factor PIN and finds public tracking projections without exposing PII", async () => {
    const quote = addAdminQuote({
      id: "STL-2026-882244",
      trackingPin: "K7M9PQ",
      customerName: "Filiz Plaza Yönetimi",
      phone: "0542 111 22 33",
      city: "Adana",
      productType: "Asansör Revizyon & Modernizasyon",
      specification: "TS EN 81-80",
      dimensions: "10 Durak",
      totalQty: 1,
      estimatedPrice: 120000,
      status: "in_review",
    });
    createdIds.push(quote.id);

    expect(await fetchPublicOrderTracking("STL-2026-882244")).toEqual([]);
    expect(await fetchPublicOrderTracking("STL-2026-882244", "WRONG1")).toEqual([]);
    expect(await fetchPublicOrderTracking("+90 542 111 22 33", "WRONG1")).toEqual([]);

    const byOrder = await fetchPublicOrderTrackingWithStatus("STL-2026-882244", "k7m9pq");
    expect(byOrder.ok).toBe(true);
    expect(byOrder.items).toHaveLength(1);
    expect(byOrder.items[0].orderId).toBe("STL-2026-882244");
    expect(byOrder.items[0].systemCategory).toBe("Asansör Revizyon & Modernizasyon");
    expect("maskedCustomer" in (byOrder.items[0] as unknown as Record<string, unknown>)).toBe(false);

    const byPhone = await fetchPublicOrderTracking("+90 542 111 22 33", "K7M9PQ");
    expect(byPhone).toHaveLength(1);
    expect(byPhone[0].orderId).toBe("STL-2026-882244");
  });

  it("enforces strict session/user/localStorage data isolation across logout and account switch", () => {
    setActiveUserRole("yonetici");
    const quote = addAdminQuote({
      id: "STL-2026-ISO111",
      customerName: "İzolasyon Müşteri A.Ş.",
      phone: "05446751651",
      city: "Adana",
      productType: "Aylık Periyodik Bakım",
      specification: "TSE HYB",
      dimensions: "8 Durak",
      totalQty: 1,
      estimatedPrice: 12000,
      status: "quoted",
    });
    createdIds.push(quote.id);

    addAdminMessage({
      name: "Veli Kaya",
      phone: "05441112233",
      subject: "Bakım Talebi",
      message: "Gizli müşteri mesajı",
    });
    saveAdminCustomer({
      companyName: "Özel Site Yönetimi",
      contactPerson: "Veli Kaya",
      phone: "05441112233",
      city: "Adana",
      customerType: "Site / Apartman Yönetimi",
      salesRep: "Merkez",
      paymentTerms: "Peşin",
      creditLimit: 50000,
      kvkkConsent: true,
    });
    addAdminCheck({
      direction: "received",
      serialNo: "CHK-991",
      counterparty: "Özel Site Yönetimi",
      bankName: "İş Bankası",
      amount: 15000,
      dueDate: "30.12.2026",
      status: "Portföyde (Kasada)",
    });
    addAdminCashLedgerEntry({
      type: "in",
      accountName: "Merkez Nakit Kasa",
      category: "Bakım / Proje Tahsilatı",
      counterparty: "Özel Site Yönetimi",
      amount: 5000,
      description: "Kapora",
    });

    // Global unscoped localStorage must remain completely empty (zero PII leakage across tenants/visitors)
    expect(localStorage.getItem("stilasansor_live_v3_quotes")).toBeNull();
    expect(localStorage.getItem("stilasansor_live_v3_messages")).toBeNull();
    expect(localStorage.getItem("stilasansor_live_v3_customers")).toBeNull();
    expect(localStorage.getItem("stilasansor_live_v3_checks")).toBeNull();
    expect(localStorage.getItem("stilasansor_live_v3_cash_ledger")).toBeNull();

    // Switching to another session UID immediately wipes prior operational data and blocks unauthorized reads
    setLiveSession("uid-user-b");
    expect(getAdminAuthState().isAuthorizedStaff).toBe(false);
    expect(getAdminQuotes()).toEqual([]);
    expect(getAdminMessages()).toEqual([]);
    expect(getAdminCustomers()).toEqual([]);
    expect(getAdminChecks()).toEqual([]);
    expect(getAdminCashLedger()).toEqual([]);
    expect(getAdminAuditLogs()).toEqual([]);

    // Explicit sign-out wipes operational state cleanly
    setLiveSession(null);
    expect(getAdminQuotes()).toEqual([]);
    expect(getAdminMessages()).toEqual([]);
    expect(getAdminCustomers()).toEqual([]);
    expect(getAdminChecks()).toEqual([]);
    expect(getAdminCashLedger()).toEqual([]);
    expect(getAdminAuditLogs()).toEqual([]);
  });

  it("rejects reads and phantom in-memory writes when an authenticated session is unauthorized", () => {
    setLiveSession("uid-unauthorized-user");
    expect(getAdminAuthState().isAuthorizedStaff).toBe(false);
    expect(getAdminPrices()).toEqual([]);
    expect(getAdminServices()).toEqual([]);

    const priceRes = addAdminPrice({
      name: "Yetkisiz Kalem",
      specification: "Test",
      unitPrice: 1000,
    });
    expect(priceRes).toBeNull();

    addAdminQuote({
      id: "STL-2026-UNAUTH",
      customerName: "Yetkisiz Test",
      phone: "05440000000",
      city: "Adana",
      productType: "Test",
      specification: "Test",
      dimensions: "Test",
      totalQty: 1,
      estimatedPrice: 1000,
      status: "new",
    });
    expect(getAdminQuotes()).toEqual([]);
    expect(getAdminSyncState().status).toBe("error");
  });
});

describe("Firestore Security Rules & Data Isolation Contract Verification", () => {
  const rulesPath = path.resolve(process.cwd(), "firestore.rules");
  const rules = fs.readFileSync(rulesPath, "utf-8");

  it("enforces stilasansor tenant isolation and removes legacy unisolated collections", () => {
    expect(rules).not.toMatch(/acarpen/i);
    expect(rules).toContain("request.auth.token.email_verified == true");
    expect(rules).toContain("exists(userDocPath())");
    expect(rules).toContain("me().active == true");
    expect(rules).toContain("me().role in roles");
    expect(rules).toContain("stilasansor_users");
    expect(rules).toContain("isSameTenant");
    expect(rules).toContain("incomingTenantValid");
    expect(rules).toContain("data.tenantId == 'stilasansor'");
    expect(rules).toContain("canListSalesScoped");
    expect(rules).toContain("request.resource.data.get('qualityHold', true) == true");
    expect(rules).toContain("'admin'");
  });

  it("separates PII/financial stilasansor_quotes from sanitized stilasansor_production_orders and locks tracking to two-factor hashes", () => {
    const quotesBlock =
      rules.match(
        /match \/stilasansor_quotes\/\{id\}[\s\S]*?match \/stilasansor_production_orders\/\{id\}/
      )?.[0] ?? "";
    const prodBlock =
      rules.match(
        /match \/stilasansor_production_orders\/\{id\}[\s\S]*?match \/stilasansor_order_tracking\/\{id\}/
      )?.[0] ?? "";
    const trackingBlock =
      rules.match(
        /match \/stilasansor_order_tracking\/\{id\}[\s\S]*?match \/stilasansor_public_leads\/\{id\}/
      )?.[0] ?? "";

    expect(quotesBlock).not.toMatch(/allow get:\s*if\s*true/);
    expect(quotesBlock).toContain("canSell() || canManageFinance()");
    expect(quotesBlock).toContain("isAssignedOrOwnerless");
    expect(quotesBlock).toContain("validDiscountState");
    expect(quotesBlock).toContain("validQuoteReleaseTransition");
    expect(prodBlock).toContain("isAdminOrStaff()");
    expect(prodBlock).toContain("'estimatedPrice'");
    expect(prodBlock).toContain("'customerName'");
    expect(trackingBlock).toMatch(/allow list:\s*if\s*false/);
    expect(trackingBlock).toContain("^(ORDER|PHONE)_[a-f0-9]{64}$");
  });

  it("protects public lead drop-box with schema validation and locks rate-limit counters and audit logs", () => {
    const publicLeadsBlock =
      rules.match(
        /match \/stilasansor_public_leads\/\{id\}[\s\S]*?match \/stilasansor_rate_limits\/\{id\}/
      )?.[0] ?? "";

    expect(publicLeadsBlock).toContain("request.resource.data.tenantId == 'stilasansor'");
    expect(publicLeadsBlock).toContain("allow get, list: if canSell()");
    expect(rules).toMatch(/match \/stilasansor_rate_limits\/\{id\}[\s\S]*allow read, write:\s*if\s*false/);
    expect(rules).toMatch(/match \/stilasansor_audit_logs\/\{id\}[\s\S]*allow update, delete:\s*if\s*false/);
    expect(rules).toMatch(/match \/stilasansor_audit_logs\/\{id\}[\s\S]*actorUid/);
    expect(rules).toMatch(/match \/stilasansor_users\/\{uid\}[\s\S]*allow get:\s*if\s*signedIn\(\)\s*&&\s*\(request\.auth\.uid == uid \|\| isYonetici\(\)\)/);
    expect(rules).toMatch(/match \/stilasansor_users\/\{uid\}[\s\S]*allow list:\s*if\s*isYonetici\(\)/);
    expect(rules).toMatch(/match \/stilasansor_users\/\{uid\}[\s\S]*allow create:\s*if\s*isYonetici\(\)/);
    expect(rules).toMatch(/match \/stilasansor_users\/\{uid\}[\s\S]*allow update:\s*if\s*isYonetici\(\)/);
    expect(rules).toMatch(/match \/stilasansor_users\/\{uid\}[\s\S]*allow delete:\s*if\s*isYonetici\(\)/);
    expect(rules).toMatch(/match \/stilasansor_prices\/\{id\}[\s\S]*allow create, update:\s*if\s*canEditPrices\(\)/);
    expect(rules).toMatch(/match \/stilasansor_prices\/\{id\}[\s\S]*allow delete:\s*if\s*canEditPrices\(\)/);
  });

  it("keeps reCAPTCHA / App Check completely removed from Firebase client and CSP", () => {
    const firebaseTs = fs.readFileSync(path.resolve(process.cwd(), "src/lib/firebase.ts"), "utf-8");
    const firebaseJson = fs.readFileSync(path.resolve(process.cwd(), "firebase.json"), "utf-8");
    expect(firebaseTs).not.toMatch(/recaptcha|ReCaptcha|initializeAppCheck/i);
    expect(firebaseJson).not.toMatch(/recaptcha|gstatic\.com\/recaptcha/i);
    expect(firebaseJson).toContain("cloudfunctions.net");
  });

  it("secures staff payments, apartments, and maintenance logs collections in firestore.rules", () => {
    expect(rules).toContain("function canManageMaintenance()");
    expect(rules).toContain("match /stilasansor_staff_payments/{id}");
    expect(rules).toContain("match /stilasansor_apartments/{id}");
    expect(rules).toContain("match /stilasansor_maintenance_logs/{id}");
  });
});

describe("Real-Data Staff Payroll, Promissory Notes, Stock/Orders & Apartment Maintenance", () => {
  beforeEach(() => {
    setLiveSession(null);
    setActiveUserRole("yonetici");
  });

  afterEach(() => {
    setLiveSession(null);
    setActiveUserRole("yonetici");
  });

  it("tracks Senet (promissory note) and Staff Payments with CashLedger sync/revert", () => {
    const senet = addAdminCheck({
      direction: "received",
      instrumentType: "Senet",
      serialNo: "SNT-9001",
      bankName: "Adana 3. Noter",
      counterparty: "Toros İnşaat A.Ş.",
      amount: 45000,
      dueDate: "2026-12-15",
      status: "Portföyde (Kasada)",
      notes: "Hakediş senedi",
    });
    expect(senet.id).toMatch(/^SNT-AL-/);
    expect(senet.instrumentType).toBe("Senet");
    expect(getAdminChecks().some((c) => c.id === senet.id && c.instrumentType === "Senet")).toBe(true);

    const paidWage = addAdminStaffPayment(
      {
        staffName: "Mehmet Kaya",
        staffRole: "Bakım Teknisyeni",
        paymentType: "Maaş",
        periodMonth: "2026-11",
        accountName: "Merkez Nakit Kasa",
        amount: 32000,
        status: "Ödendi",
        paymentDate: "2026-11-27",
      },
      { deductFromCash: true }
    );
    expect(paidWage.cashLedgerId).toBeTruthy();
    expect(
      getAdminCashLedger().some(
        (e) => e.id === paidWage.cashLedgerId && e.type === "out" && e.amount === 32000
      )
    ).toBe(true);

    const pendingBonus = addAdminStaffPayment({
      staffName: "Ahmet Yılmaz",
      staffRole: "Montaj Teknisyeni",
      paymentType: "Mesai / Prim",
      periodMonth: "2026-11",
      accountName: "Garanti BBVA POS / Ticari",
      amount: 6500,
      status: "Bekliyor",
      paymentDate: "2026-11-27",
    });
    payAdminStaffPayment(pendingBonus.id);
    const updatedBonus = getAdminStaffPayments().find((p) => p.id === pendingBonus.id);
    expect(updatedBonus?.status).toBe("Ödendi");
    expect(updatedBonus?.cashLedgerId).toBeTruthy();

    deleteAdminStaffPayment(paidWage.id, true);
    expect(getAdminStaffPayments().some((p) => p.id === paidWage.id)).toBe(false);
    expect(getAdminCashLedger().some((e) => e.id === paidWage.cashLedgerId)).toBe(false);

    setLiveSession(null);
    expect(getAdminStaffPayments()).toEqual([]);
  });

  it("supports Inventory & Material Purchase Order creation, deletion and RBAC", () => {
    const item = addAdminInventory({
      code: "MTR-880",
      name: "10.6 kW Dişlisiz Makine Motoru",
      category: "Motor & Tahrik",
      specification: "630 kg",
      dimensions: "1.6 m/sn MRL",
      supplier: "Asansör Motor Sanayi",
      warehouseLocation: "A-01 Rafı",
      lotNo: "LOT-2611",
      unit: "Adet",
      availableQty: 3,
      reservedQty: 0,
      quarantineQty: 0,
      damagedQty: 0,
      minStockLevel: 2,
      unitCost: 48000,
    });
    expect(item).not.toBeNull();
    if (!item) throw new Error("Expected inventory item");
    expect(getAdminInventory().some((i) => i.id === item.id)).toBe(true);

    const po = addAdminPurchase({
      supplier: "Asansör Motor Sanayi",
      materialName: "10.6 kW Dişlisiz Makine Motoru",
      category: "Motor & Tahrik",
      qty: 2,
      unit: "Adet",
      unitPrice: 48000,
      totalAmount: 96000,
      expectedDate: "2026-12-05",
      status: "Sipariş Verildi",
      requestedBy: "Satınalma",
    });
    expect(getAdminPurchases().some((p) => p.id === po.id)).toBe(true);

    setActiveUserRole("operator");
    expect(deleteAdminInventory(item.id).ok).toBe(false);
    expect(deleteAdminPurchase(po.id).ok).toBe(false);

    setActiveUserRole("yonetici");
    expect(deleteAdminPurchase(po.id).ok).toBe(true);
    expect(deleteAdminInventory(item.id).ok).toBe(true);
    expect(getAdminPurchases().some((p) => p.id === po.id)).toBe(false);
    expect(getAdminInventory().some((i) => i.id === item.id)).toBe(false);
  });

  it("manages per-apartment elevators, logs maintenance work done, syncs dates & cash, and isolates sessions", () => {
    const apt = addAdminApartment({
      buildingName: "Yalman Life Apartmanı",
      blockName: "A Blok",
      city: "Adana",
      district: "Çukurova",
      address: "Yurt Mah. 71389. Sk. No: 7/D",
      managerName: "Ali Yönetici",
      managerPhone: "05320001122",
      elevatorType: "İnsan (Yolcu) Asansörü",
      capacityKg: "630 kg / 8 kişi",
      stopsCount: 10,
      driveType: "MRL Dişlisiz",
      labelStatus: "Yeşil Etiket",
      monthlyFee: 2800,
      contractStatus: "Aktif Sözleşme",
    });
    expect(apt.elevatorCode).toMatch(/^STL-/);
    expect(getAdminApartments().some((a) => a.id === apt.id)).toBe(true);

    // Finance-authorized role logs maintenance + cash collection
    setActiveUserRole("finans");
    const log = addAdminMaintenanceLog(
      {
        apartmentId: apt.id,
        buildingName: apt.buildingName,
        blockName: apt.blockName,
        elevatorCode: apt.elevatorCode,
        cityDistrict: "Adana / Çukurova",
        managerName: apt.managerName,
        managerPhone: apt.managerPhone,
        maintenanceType: "Aylık Periyodik Bakım",
        serviceDate: "2026-11-27",
        periodMonth: "2026-11",
        technicianName: "Teknik Ekip 01",
        labelAtService: "Yeşil Etiket",
        checklist: [{ key: "motor_fren", label: "Makine & Fren Ayarı", status: "Uygun" }],
        actionsPerformed: "Kabin rayları yağlandı, fren balata boşluğu ölçüldü, fotosel test edildi.",
        partsReplaced: "2 adet kat kilit kontağı",
        totalServiceFee: 2800,
        paymentCollected: true,
        paymentAccount: "Merkez Nakit Kasa",
        nextDueDate: "2026-12-27",
      },
      { recordCashCollection: true }
    );

    expect(getAdminMaintenanceLogs().some((l) => l.id === log.id)).toBe(true);
    const updatedApt = getAdminApartments().find((a) => a.id === apt.id);
    expect(updatedApt?.lastMaintenanceDate).toBe("2026-11-27");
    expect(updatedApt?.nextMaintenanceDate).toBe("2026-12-27");
    expect(
      getAdminCashLedger().some(
        (c) => c.type === "in" && c.amount === 2800 && c.referenceNo === log.id
      )
    ).toBe(true);

    // Non-finance field operator still logs maintenance without posting unauthorized cash entries
    setActiveUserRole("operator");
    const fieldLog = addAdminMaintenanceLog(
      {
        apartmentId: apt.id,
        buildingName: apt.buildingName,
        maintenanceType: "Arıza Müdahale / Onarım",
        serviceDate: "2026-11-28",
        periodMonth: "2026-11",
        technicianName: "Saha Ekip 02",
        labelAtService: "Yeşil Etiket",
        checklist: [],
        actionsPerformed: "Kapı switch temassızlığı giderildi.",
        totalServiceFee: 1500,
        paymentCollected: true,
        paymentAccount: "Saha Servis Kasası",
      },
      { recordCashCollection: true }
    );
    expect(getAdminCashLedger().some((c) => c.referenceNo === fieldLog.id)).toBe(false);
    expect(fieldLog.paymentCollected).toBe(false);

    // Operator cannot add inventory cards
    expect(
      addAdminInventory({
        code: "STOK-UNAUTH",
        name: "Yetkisiz Kart",
        category: "Güvenlik & Yedek Parça",
        specification: "-",
        dimensions: "-",
        supplier: "-",
        warehouseLocation: "Merkez Depo",
        lotNo: "LOT-0",
        unit: "Adet",
        availableQty: 1,
        reservedQty: 0,
        quarantineQty: 0,
        damagedQty: 0,
        minStockLevel: 1,
        unitCost: 0,
      })
    ).toBeNull();

    setActiveUserRole("yonetici");
    // deleteAdminApartment cascades and removes all child maintenance logs
    expect(deleteAdminApartment(apt.id).ok).toBe(true);
    expect(getAdminMaintenanceLogs().some((l) => l.apartmentId === apt.id)).toBe(false);
    expect(getAdminApartments().some((a) => a.id === apt.id)).toBe(false);

    setLiveSession(null);
    expect(getAdminApartments()).toEqual([]);
    expect(getAdminMaintenanceLogs()).toEqual([]);
  });

  it("ensures firestore.rules never pairs allow write with incomingTenantValid() so deleteDoc succeeds", () => {
    const rulesText = fs.readFileSync(path.resolve(process.cwd(), "firestore.rules"), "utf-8");
    expect(rulesText).not.toMatch(/allow\s+write:[^\n;]*incomingTenantValid\(/);
    expect(rulesText).toMatch(/match\s+\/stilasansor_prices\/\{id\}[\s\S]*allow\s+delete:/);
    expect(rulesText).toMatch(/match\s+\/stilasansor_services\/\{id\}[\s\S]*allow\s+delete:/);
  });
});
