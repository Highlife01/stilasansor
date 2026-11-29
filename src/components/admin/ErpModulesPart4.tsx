import React, { useState, useMemo } from "react";
import {
  DollarSign,
  FileText,
  CheckCircle2,
  AlertTriangle,
  BarChart3,
  Download,
  ShieldCheck,
  KeyRound,
  History,
  ArrowRight,
  RefreshCw,
  Wallet,
  Landmark,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Trash2,
  Users,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  QuoteItem,
  OpportunityItem,
  InventoryItem,
  AuditEventItem,
  CheckInstrumentItem,
  CashLedgerItem,
  StaffPaymentItem,
  StaffUserRecord,
  UserRole,
  ROLE_DEFINITIONS,
  updateAdminQuote,
  recordAdminAudit,
  setActiveUserRole,
  saveStaffUser,
  deleteStaffUser,
  addAdminCheck,
  updateAdminCheck,
  deleteAdminCheck,
  addAdminCashLedgerEntry,
  deleteAdminCashLedgerEntry,
  addAdminStaffPayment,
  payAdminStaffPayment,
  deleteAdminStaffPayment,
  generateUniqueId,
} from "@/lib/adminStorage";
import { toast } from "sonner";

// ============================================================================
// MODÜL 9: FİNANS, KASA/BANKA, ÇEK/SENET & PERSONEL ÖDEMELERİ
// ============================================================================

interface FinanceModuleProps {
  quotes: QuoteItem[];
  checks: CheckInstrumentItem[];
  cashLedger: CashLedgerItem[];
  staffPayments: StaffPaymentItem[];
  staffUsers: StaffUserRecord[];
  onOpenQuoteEdit: (q: QuoteItem) => void;
}

export const FinanceModuleView: React.FC<FinanceModuleProps> = ({
  quotes,
  checks,
  cashLedger,
  staffPayments,
  staffUsers,
  onOpenQuoteEdit,
}) => {
  const [subTab, setSubTab] = useState<
    "cash_bank" | "received_checks" | "issued_checks" | "staff_payments" | "ledger" | "reconciliation"
  >("cash_bank");

  // Kasa & Banka Filter + Form State
  const [ledgerFilter, setLedgerFilter] = useState<"all" | "cash" | "bank" | "in" | "out">("all");
  const [ledgerSearch, setLedgerSearch] = useState("");
  const [cashForm, setCashForm] = useState({
    type: "in" as CashLedgerItem["type"],
    accountName: "Merkez Nakit Kasa" as CashLedgerItem["accountName"],
    category: "Bakım Sözleşmesi Tahsilatı" as CashLedgerItem["category"],
    counterparty: "",
    amount: "",
    referenceNo: "",
    description: "",
  });

  // Alınan Çek / Senet (Received Instrument) Filter + Form State
  const [recInstrumentFilter, setRecInstrumentFilter] = useState<"ALL" | "Çek" | "Senet">("ALL");
  const [recCheckForm, setRecCheckForm] = useState({
    instrumentType: "Çek" as "Çek" | "Senet",
    serialNo: "",
    counterparty: "",
    bankName: "",
    amount: "",
    dueDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    relatedOrderId: "",
    notes: "",
  });

  // Verilen Çek / Senet (Issued Instrument) Filter + Form State
  const [issInstrumentFilter, setIssInstrumentFilter] = useState<"ALL" | "Çek" | "Senet">("ALL");
  const [issCheckForm, setIssCheckForm] = useState({
    instrumentType: "Çek" as "Çek" | "Senet",
    serialNo: "",
    counterparty: "",
    bankName: "",
    amount: "",
    dueDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    relatedOrderId: "",
    notes: "",
  });

  // Personel Ödemeleri Filter + Form State
  const currentMonthStr = new Date().toISOString().slice(0, 7);
  const [staffPeriodFilter, setStaffPeriodFilter] = useState<string>("ALL");
  const [staffTypeFilter, setStaffTypeFilter] = useState<string>("ALL");
  const [staffSearch, setStaffSearch] = useState("");
  const [staffPayForm, setStaffPayForm] = useState({
    staffName: "",
    staffRole: "",
    paymentType: "Maaş" as StaffPaymentItem["paymentType"],
    periodMonth: currentMonthStr,
    accountName: "Merkez Nakit Kasa" as CashLedgerItem["accountName"],
    amount: "",
    status: "Ödendi" as StaffPaymentItem["status"],
    paymentDate: new Date().toISOString().slice(0, 10),
    notes: "",
    deductFromCash: true,
  });

  const activeQuotes = quotes.filter((q) => q.status !== "cancelled");

  const totalRevenue = activeQuotes.reduce((acc, q) => acc + (q.estimatedPrice || 0), 0);
  const totalCollected = activeQuotes.reduce((acc, q) => {
    const rev = q.estimatedPrice || 0;
    const paid = q.paymentStatus === "paid" ? rev : Math.min(rev, Number(q.paidAmount) || 0);
    return acc + paid;
  }, 0);
  const totalOpenReceivables = Math.max(0, totalRevenue - totalCollected);

  // Kasa & Banka Bakiye Hesaplamaları
  const cashAndBankStats = useMemo(() => {
    let merkezKasa = 0;
    let sahaKasa = 0;
    let bankaToplam = 0;
    let totalIn = 0;
    let totalOut = 0;

    cashLedger.forEach((entry) => {
      const sign = entry.type === "in" ? 1 : -1;
      const val = (Number(entry.amount) || 0) * sign;
      if (entry.type === "in") totalIn += Number(entry.amount) || 0;
      else totalOut += Number(entry.amount) || 0;

      if (entry.accountName === "Merkez Nakit Kasa") merkezKasa += val;
      else if (
        entry.accountName === "Saha Servis Kasası" ||
        entry.accountName === "Şantiye Nakit Kasa"
      ) {
        sahaKasa += val;
      } else {
        bankaToplam += val;
      }
    });

    return {
      merkezKasa,
      sahaKasa,
      nakitToplam: merkezKasa + sahaKasa,
      bankaToplam,
      genelToplam: merkezKasa + sahaKasa + bankaToplam,
      totalIn,
      totalOut,
    };
  }, [cashLedger]);

  // Çek & Senet Portföyü Hesaplamaları
  const receivedChecks = useMemo(
    () => checks.filter((c) => c.direction === "received"),
    [checks]
  );
  const issuedChecks = useMemo(
    () => checks.filter((c) => c.direction === "issued"),
    [checks]
  );

  const filteredReceivedChecks = receivedChecks.filter((c) =>
    recInstrumentFilter === "ALL" ? true : (c.instrumentType || "Çek") === recInstrumentFilter
  );
  const filteredIssuedChecks = issuedChecks.filter((c) =>
    issInstrumentFilter === "ALL" ? true : (c.instrumentType || "Çek") === issInstrumentFilter
  );

  const portfolioReceivedTotal = receivedChecks
    .filter((c) => c.status === "Portföyde (Kasada)" || c.status === "Bankada Tahsilde")
    .reduce((acc, c) => acc + (c.amount || 0), 0);

  const endorsedChecksTotal = receivedChecks
    .filter((c) => c.status === "Ciro Edildi (Tedarikçiye)")
    .reduce((acc, c) => acc + (c.amount || 0), 0);

  const collectedChecksTotal = receivedChecks
    .filter((c) => c.status === "Tahsil Edildi")
    .reduce((acc, c) => acc + (c.amount || 0), 0);

  const pendingIssuedTotal = issuedChecks
    .filter((c) => c.status === "Tedavülde (Ödeme Bekliyor)")
    .reduce((acc, c) => acc + (c.amount || 0), 0);

  const paidIssuedTotal = issuedChecks
    .filter((c) => c.status === "Ödendi (Bankadan Çıktı)")
    .reduce((acc, c) => acc + (c.amount || 0), 0);

  // Personel Ödemeleri İstatistikleri
  const staffStats = useMemo(() => {
    const thisMonthPaid = staffPayments
      .filter((p) => p.status === "Ödendi" && p.periodMonth === currentMonthStr)
      .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    const totalPaid = staffPayments
      .filter((p) => p.status === "Ödendi")
      .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    const pendingTotal = staffPayments
      .filter((p) => p.status === "Bekliyor")
      .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    const pendingCount = staffPayments.filter((p) => p.status === "Bekliyor").length;
    return { thisMonthPaid, totalPaid, pendingTotal, pendingCount };
  }, [staffPayments, currentMonthStr]);

  const distinctStaffNames = useMemo(() => {
    const set = new Set<string>();
    staffUsers.forEach((u) => {
      if (u.displayName) set.add(u.displayName);
    });
    staffPayments.forEach((p) => {
      if (p.staffName) set.add(p.staffName);
    });
    return Array.from(set).sort();
  }, [staffUsers, staffPayments]);

  const filteredStaffPayments = staffPayments.filter((p) => {
    if (staffPeriodFilter !== "ALL" && p.periodMonth !== staffPeriodFilter) return false;
    if (staffTypeFilter !== "ALL" && p.paymentType !== staffTypeFilter) return false;
    if (!staffSearch.trim()) return true;
    const q = staffSearch.trim().toLowerCase();
    return (
      p.staffName.toLowerCase().includes(q) ||
      p.staffRole.toLowerCase().includes(q) ||
      (p.notes || "").toLowerCase().includes(q)
    );
  });

  const getDaysUntilDue = (dueDateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDateStr);
    due.setHours(0, 0, 0, 0);
    return Math.round((due.getTime() - today.getTime()) / 86400000);
  };

  // Kasa / Banka İşlemi Kaydet
  const handleAddCashEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(cashForm.amount);
    if (!cashForm.counterparty.trim() || !amt || amt <= 0) {
      toast.error("Lütfen cari/kişi adını ve geçerli bir tutar giriniz.");
      return;
    }
    const created = addAdminCashLedgerEntry({
      type: cashForm.type,
      accountName: cashForm.accountName,
      category: cashForm.category,
      counterparty: cashForm.counterparty.trim(),
      amount: amt,
      referenceNo: cashForm.referenceNo.trim() || generateUniqueId("MKB"),
      description:
        cashForm.description.trim() ||
        `${cashForm.category} (${cashForm.type === "in" ? "Tahsilat" : "Ödeme"})`,
    });
    toast.success(
      `${created.accountName} hesabına ₺${amt.toLocaleString("tr-TR")} ${
        created.type === "in" ? "GİRİŞ (Tahsilat)" : "ÇIKIŞ (Ödeme)"
      } işlendi!`
    );
    setCashForm({ ...cashForm, counterparty: "", amount: "", referenceNo: "", description: "" });
  };

  // Alınan Çek / Senet Kaydet
  const handleAddReceivedCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(recCheckForm.amount);
    if (!recCheckForm.serialNo.trim() || !recCheckForm.counterparty.trim() || !amt || amt <= 0) {
      toast.error("Belge seri no, keşideci müşteri adı ve tutar zorunludur.");
      return;
    }
    const created = addAdminCheck({
      direction: "received",
      instrumentType: recCheckForm.instrumentType,
      serialNo: recCheckForm.serialNo.trim(),
      counterparty: recCheckForm.counterparty.trim(),
      bankName:
        recCheckForm.bankName.trim() ||
        (recCheckForm.instrumentType === "Senet" ? "Ticari Senet (Adana)" : "-"),
      amount: amt,
      dueDate: recCheckForm.dueDate,
      relatedOrderId: recCheckForm.relatedOrderId.trim() || undefined,
      status: "Portföyde (Kasada)",
      notes:
        recCheckForm.notes.trim() ||
        `Müşteriden alınan ${recCheckForm.instrumentType.toLowerCase()}`,
    });
    toast.success(
      `Alınan ${created.instrumentType || "Çek"} (${created.serialNo} — ₺${amt.toLocaleString("tr-TR")}) portföye eklendi!`
    );
    setRecCheckForm({
      ...recCheckForm,
      serialNo: "",
      counterparty: "",
      bankName: "",
      amount: "",
      relatedOrderId: "",
      notes: "",
    });
  };

  // Alınan Çek/Senet Tahsil Et ve Otomatik Kasaya/Bankaya İşle
  const handleCollectReceivedCheck = (chk: CheckInstrumentItem) => {
    if (chk.status === "Tahsil Edildi") {
      toast.info("Bu belge zaten tahsil edilmiş ve kasaya/bankaya işlenmiş.");
      return;
    }
    const targetAccount: CashLedgerItem["accountName"] =
      chk.instrumentType === "Senet" ? "Merkez Nakit Kasa" : "İş Bankası Ticari Hesap";
    updateAdminCheck(chk.id, { status: "Tahsil Edildi" });
    addAdminCashLedgerEntry({
      type: "in",
      accountName: targetAccount,
      category: "Alınan Çek / Senet Tahsilatı",
      counterparty: chk.counterparty,
      amount: chk.amount,
      referenceNo: chk.serialNo,
      description: `${chk.serialNo} nolu müşteri ${
        chk.instrumentType === "Senet" ? "senedi" : "çeki"
      } tahsilatı (${chk.bankName})`,
    });
    toast.success(
      `${chk.serialNo} TAHSİL EDİLDİ ve ₺${chk.amount.toLocaleString("tr-TR")} ${targetAccount} hesabına GİRİŞ işlendi!`
    );
  };

  // Alınan Çek/Senedi Tedarikçiye Ciro Et
  const handleEndorseReceivedCheck = (chk: CheckInstrumentItem) => {
    const firm = window.prompt(
      "Ciro edilecek tedarikçi / cari firma adını yazınız:",
      chk.endorsedTo || ""
    );
    if (!firm || !firm.trim()) return;
    updateAdminCheck(chk.id, {
      status: "Ciro Edildi (Tedarikçiye)",
      endorsedTo: firm.trim(),
    });
    toast.success(`${chk.serialNo} nolu belge "${firm.trim()}" firmasına ciro edildi.`);
  };

  // Kesilen / Verilen Çek veya Senet Kaydet
  const handleAddIssuedCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(issCheckForm.amount);
    if (!issCheckForm.serialNo.trim() || !issCheckForm.counterparty.trim() || !amt || amt <= 0) {
      toast.error("Belge/koçan seri no, alacaklı firma adı ve tutar zorunludur.");
      return;
    }
    const created = addAdminCheck({
      direction: "issued",
      instrumentType: issCheckForm.instrumentType,
      serialNo: issCheckForm.serialNo.trim(),
      counterparty: issCheckForm.counterparty.trim(),
      bankName:
        issCheckForm.bankName.trim() ||
        (issCheckForm.instrumentType === "Senet" ? "Firma Borç Senedi" : "Ticari Banka Hesabı"),
      amount: amt,
      dueDate: issCheckForm.dueDate,
      relatedOrderId: issCheckForm.relatedOrderId.trim() || undefined,
      status: "Tedavülde (Ödeme Bekliyor)",
      notes:
        issCheckForm.notes.trim() ||
        `Tedarikçiye verilen ${issCheckForm.instrumentType.toLowerCase()}`,
    });
    toast.success(
      `Verilen ${created.instrumentType || "Çek"} (${created.serialNo} — ₺${amt.toLocaleString("tr-TR")}) tedavüle kaydedildi!`
    );
    setIssCheckForm({
      ...issCheckForm,
      serialNo: "",
      counterparty: "",
      bankName: "",
      amount: "",
      relatedOrderId: "",
      notes: "",
    });
  };

  // Kesilen Çek/Senet Öde ve Bankadan/Kasadan Otomatik Düş
  const handlePayIssuedCheck = (chk: CheckInstrumentItem) => {
    if (chk.status === "Ödendi (Bankadan Çıktı)") {
      toast.info("Bu belge zaten ödenmiş ve hesaptan düşülmüş.");
      return;
    }
    const targetAccount: CashLedgerItem["accountName"] =
      chk.instrumentType === "Senet" ? "Merkez Nakit Kasa" : "İş Bankası Ticari Hesap";
    updateAdminCheck(chk.id, { status: "Ödendi (Bankadan Çıktı)" });
    addAdminCashLedgerEntry({
      type: "out",
      accountName: targetAccount,
      category: "Kesilen Çek / Senet Ödemesi",
      counterparty: chk.counterparty,
      amount: chk.amount,
      referenceNo: chk.serialNo,
      description: `${chk.serialNo} nolu verilen ${
        chk.instrumentType === "Senet" ? "senedin" : "çekin"
      } vade ödemesi (${chk.counterparty})`,
    });
    toast.success(
      `${chk.serialNo} ÖDENDİ ve ₺${chk.amount.toLocaleString("tr-TR")} ${targetAccount} hesabından otomatik ÇIKIŞ düşüldü!`
    );
  };

  // Personel Ödemesi Kaydet
  const handleAddStaffPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(staffPayForm.amount);
    if (!staffPayForm.staffName.trim() || !amt || amt <= 0) {
      toast.error("Lütfen personel adını ve geçerli bir ödeme tutarını giriniz.");
      return;
    }
    const created = addAdminStaffPayment(
      {
        staffName: staffPayForm.staffName.trim(),
        staffRole: staffPayForm.staffRole.trim() || "Saha / Ofis Personeli",
        paymentType: staffPayForm.paymentType,
        periodMonth: staffPayForm.periodMonth || currentMonthStr,
        accountName: staffPayForm.accountName,
        amount: amt,
        status: staffPayForm.status,
        paymentDate: staffPayForm.paymentDate || new Date().toISOString().slice(0, 10),
        notes: staffPayForm.notes.trim() || undefined,
      },
      { deductFromCash: staffPayForm.deductFromCash }
    );
    toast.success(
      `${created.staffName} (${created.paymentType}) için ₺${amt.toLocaleString("tr-TR")} ${
        created.status === "Ödendi" ? "ödeme işlendi!" : "ödeme planı oluşturuldu!"
      }`
    );
    setStaffPayForm({
      ...staffPayForm,
      staffName: "",
      staffRole: "",
      amount: "",
      notes: "",
    });
  };

  // Tekil fatura referansı ve Idempotency kimliği üretimi
  const handleCreateUniqueInvoice = (q: QuoteItem) => {
    if (q.invoiceNo && q.syncId) {
      toast.info(
        `${q.id} için zaten tekil fatura (${q.invoiceNo} / İşlem: ${q.syncId}) mevcut.`
      );
      return;
    }
    const invoiceYear = new Date().getFullYear();
    const invoiceNo = `FTR-${invoiceYear}-${
      q.id.replace(/[^0-9]/g, "").slice(-6) || Math.floor(Math.random() * 900000 + 100000)
    }`;
    const syncId = `IDEMP-${q.id}-V${q.version || 1}`;
    updateAdminQuote(q.id, {
      invoiceNo,
      syncId,
      dueDate: q.dueDate || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    });
    recordAdminAudit(
      "INVOICE_ISSUE",
      q.id,
      `Tekil fatura referansı (${invoiceNo}) ve idempotency anahtarı (${syncId}) oluşturuldu.`
    );
    toast.success(`${invoiceNo} tekil fatura referansı (${syncId}) oluşturuldu.`);
  };

  const reconciliationDiscrepancies = activeQuotes.filter((q) => {
    const rev = q.estimatedPrice || 0;
    const paid = q.paymentStatus === "paid" ? rev : Math.min(rev, Number(q.paidAmount) || 0);
    const isCompletedWithoutInvoice = q.status === "completed" && !q.invoiceNo;
    const isInvoicedButUnpaid = Boolean(q.invoiceNo) && paid < rev;
    const hasCostOverrun = (q.estimatedCost || 0) > 0 && (q.actualCost || 0) > (q.estimatedCost || 0);
    return isCompletedWithoutInvoice || isInvoicedButUnpaid || hasCostOverrun;
  });

  const filteredCashLedger = cashLedger.filter((item) => {
    if (ledgerFilter === "cash" && !item.accountName.includes("Kasa")) return false;
    if (ledgerFilter === "bank" && item.accountName.includes("Kasa")) return false;
    if (ledgerFilter === "in" && item.type !== "in") return false;
    if (ledgerFilter === "out" && item.type !== "out") return false;
    if (!ledgerSearch.trim()) return true;
    const q = ledgerSearch.trim().toLowerCase();
    return (
      item.counterparty.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      (item.referenceNo || "").toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Top 5 Real-Data Financial & Payroll KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <button
          type="button"
          onClick={() => setSubTab("cash_bank")}
          className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 text-left transition-all"
        >
          <div className="text-[11px] text-slate-400 uppercase font-bold flex items-center gap-1.5">
            <Wallet className="h-3.5 w-3.5 text-emerald-400" />
            Nakit Kasa Bakiyesi
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono mt-1">
            ₺{cashAndBankStats.nakitToplam.toLocaleString("tr-TR")}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Merkez: ₺{cashAndBankStats.merkezKasa.toLocaleString("tr-TR")} • Saha: ₺
            {cashAndBankStats.sahaKasa.toLocaleString("tr-TR")}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSubTab("cash_bank")}
          className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-sky-500/50 text-left transition-all"
        >
          <div className="text-[11px] text-slate-400 uppercase font-bold flex items-center gap-1.5">
            <Landmark className="h-3.5 w-3.5 text-sky-400" />
            Banka &amp; Toplam Likidite
          </div>
          <div className="text-2xl font-black text-sky-400 font-mono mt-1">
            ₺{cashAndBankStats.bankaToplam.toLocaleString("tr-TR")}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Genel Toplam: ₺{cashAndBankStats.genelToplam.toLocaleString("tr-TR")}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSubTab("received_checks")}
          className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-indigo-500/50 text-left transition-all"
        >
          <div className="text-[11px] text-slate-400 uppercase font-bold flex items-center gap-1.5">
            <ArrowDownLeft className="h-3.5 w-3.5 text-indigo-400" />
            Alınan Çek &amp; Senet
          </div>
          <div className="text-2xl font-black text-indigo-400 font-mono mt-1">
            ₺{portfolioReceivedTotal.toLocaleString("tr-TR")}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {receivedChecks.length} Belge • Ciro: ₺{endorsedChecksTotal.toLocaleString("tr-TR")}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSubTab("issued_checks")}
          className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-rose-500/50 text-left transition-all"
        >
          <div className="text-[11px] text-slate-400 uppercase font-bold flex items-center gap-1.5">
            <ArrowUpRight className="h-3.5 w-3.5 text-rose-400" />
            Verilen Çek &amp; Senet
          </div>
          <div className="text-2xl font-black text-rose-400 font-mono mt-1">
            ₺{pendingIssuedTotal.toLocaleString("tr-TR")}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {issuedChecks.length} Belge • Ödenen: ₺{paidIssuedTotal.toLocaleString("tr-TR")}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSubTab("staff_payments")}
          className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 text-left transition-all"
        >
          <div className="text-[11px] text-slate-400 uppercase font-bold flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-amber-400" />
            Personel Ödemeleri (Bu Ay)
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono mt-1">
            ₺{staffStats.thisMonthPaid.toLocaleString("tr-TR")}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Bekleyen: {staffStats.pendingCount} (₺{staffStats.pendingTotal.toLocaleString("tr-TR")})
          </div>
        </button>
      </div>

      {/* Accounting Module Sub-Navigation */}
      <div className="flex flex-wrap gap-2 bg-slate-900/90 border border-slate-800 p-3 rounded-2xl">
        <button
          type="button"
          onClick={() => setSubTab("cash_bank")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            subTab === "cash_bank"
              ? "bg-emerald-600 text-white shadow-md"
              : "bg-slate-800 text-slate-300"
          }`}
        >
          💵 1. Nakit Kasa &amp; Banka ({cashLedger.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab("received_checks")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            subTab === "received_checks"
              ? "bg-sky-600 text-white shadow-md"
              : "bg-slate-800 text-slate-300"
          }`}
        >
          📥 2. Alınan Çek &amp; Senet ({receivedChecks.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab("issued_checks")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            subTab === "issued_checks"
              ? "bg-rose-600 text-white shadow-md"
              : "bg-slate-800 text-slate-300"
          }`}
        >
          📤 3. Verilen Çek &amp; Senet ({issuedChecks.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab("staff_payments")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            subTab === "staff_payments"
              ? "bg-amber-500 text-slate-950 shadow-md"
              : "bg-slate-800 text-slate-300"
          }`}
        >
          👷 4. Personel Ödemeleri ({staffPayments.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab("ledger")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            subTab === "ledger"
              ? "bg-indigo-600 text-white shadow-md"
              : "bg-slate-800 text-slate-300"
          }`}
        >
          🧾 5. Faturalama ({activeQuotes.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab("reconciliation")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            subTab === "reconciliation"
              ? "bg-sky-600 text-white shadow-md"
              : "bg-slate-800 text-slate-300"
          }`}
        >
          🔄 6. Mutabakat ({reconciliationDiscrepancies.length})
        </button>
      </div>

      {/* ===================================================================== */}
      {/* 1. NAKİT KASA & BANKA HAREKETLERİ DEFTERİ */}
      {/* ===================================================================== */}
      {subTab === "cash_bank" && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddCashEntry}
            className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Wallet className="h-4 w-4 text-emerald-400" />
                Yeni Nakit Kasa / Banka Giriş — Çıkış Fişi
              </h3>
              <span className="text-xs text-slate-400">
                Toplam Giriş:{" "}
                <strong className="text-emerald-400">
                  ₺{cashAndBankStats.totalIn.toLocaleString("tr-TR")}
                </strong>{" "}
                • Toplam Çıkış:{" "}
                <strong className="text-rose-400">
                  ₺{cashAndBankStats.totalOut.toLocaleString("tr-TR")}
                </strong>{" "}
                • Açık Cari Alacak:{" "}
                <strong className="text-amber-400">
                  ₺{totalOpenReceivables.toLocaleString("tr-TR")}
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <select
                value={cashForm.type}
                onChange={(e) =>
                  setCashForm({ ...cashForm, type: e.target.value as CashLedgerItem["type"] })
                }
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
              >
                <option value="in">➕ KASA / BANKA GİRİŞİ (Tahsilat)</option>
                <option value="out">➖ KASA / BANKA ÇIKIŞI (Ödeme / Gider)</option>
              </select>

              <select
                value={cashForm.accountName}
                onChange={(e) =>
                  setCashForm({
                    ...cashForm,
                    accountName: e.target.value as CashLedgerItem["accountName"],
                  })
                }
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              >
                <option value="Merkez Nakit Kasa">Merkez Nakit Kasa</option>
                <option value="Saha Servis Kasası">Saha Servis Kasası</option>
                <option value="İş Bankası Ticari Hesap">İş Bankası Ticari Hesap</option>
                <option value="Garanti BBVA POS / Ticari">Garanti BBVA POS / Ticari</option>
                <option value="Ziraat Bankası Kurumsal">Ziraat Bankası Kurumsal</option>
              </select>

              <select
                value={cashForm.category}
                onChange={(e) =>
                  setCashForm({
                    ...cashForm,
                    category: e.target.value as CashLedgerItem["category"],
                  })
                }
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              >
                <option value="Bakım Sözleşmesi Tahsilatı">Bakım Sözleşmesi Tahsilatı</option>
                <option value="Montaj / Revizyon Hak Edişi">Montaj / Revizyon Hak Edişi</option>
                <option value="Alınan Çek / Senet Tahsilatı">Alınan Çek / Senet Tahsilatı</option>
                <option value="Kesilen Çek / Senet Ödemesi">Kesilen Çek / Senet Ödemesi</option>
                <option value="Malzeme Siparişi / Tedarikçi Ödemesi">
                  Malzeme Siparişi / Tedarikçi Ödemesi
                </option>
                <option value="Personel / Teknisyen Ödemesi">Personel / Teknisyen Ödemesi</option>
                <option value="Saha Servis Araç & Yakıt Gideri">
                  Saha Servis Araç &amp; Yakıt Gideri
                </option>
                <option value="Genel İşletme / Kira / Vergi">Genel İşletme / Kira / Vergi</option>
                <option value="Diğer İşlem">Diğer İşlem</option>
              </select>

              <input
                type="text"
                placeholder="Cari / Müşteri / Tedarikçi Adı *"
                value={cashForm.counterparty}
                onChange={(e) => setCashForm({ ...cashForm, counterparty: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />

              <input
                type="number"
                placeholder="Tutar (₺) *"
                value={cashForm.amount}
                onChange={(e) => setCashForm({ ...cashForm, amount: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono font-bold"
              />

              <input
                type="text"
                placeholder="Makbuz / Dekont / Sipariş No"
                value={cashForm.referenceNo}
                onChange={(e) => setCashForm({ ...cashForm, referenceNo: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
              />

              <input
                type="text"
                placeholder="Açıklama (Örn: Aylık bakım tahsilatı / şantiye gideri)"
                value={cashForm.description}
                onChange={(e) => setCashForm({ ...cashForm, description: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />

              <Button
                type="submit"
                className={`font-bold rounded-xl ${
                  cashForm.type === "in"
                    ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                    : "bg-rose-600 hover:bg-rose-500 text-white"
                }`}
              >
                <Plus className="h-4 w-4 mr-1.5" />
                {cashForm.type === "in" ? "Nakit / Banka Girişi" : "Nakit / Banka Çıkışı"}
              </Button>
            </div>
          </form>

          {/* Kasa & Banka Hareket Tablosu */}
          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <h4 className="text-sm font-bold text-white">Nakit Kasa &amp; Banka Defteri</h4>
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    placeholder="Cari, açıklama veya belge ara..."
                    value={ledgerSearch}
                    onChange={(e) => setLedgerSearch(e.target.value)}
                    className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "all", label: "Tüm Hareketler" },
                  { id: "cash", label: "Sadece Nakit Kasalar" },
                  { id: "bank", label: "Sadece Banka Hesapları" },
                  { id: "in", label: "Girişler (Tahsilat)" },
                  { id: "out", label: "Çıkışlar (Ödeme)" },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setLedgerFilter(f.id as typeof ledgerFilter)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold ${
                      ledgerFilter === f.id
                        ? "bg-sky-600 text-white"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] font-mono uppercase text-slate-400 bg-slate-950/60">
                    <th className="py-3.5 px-4">Fiş No &amp; Tarih</th>
                    <th className="py-3.5 px-4">Kasa / Banka Hesabı</th>
                    <th className="py-3.5 px-4">İşlem Türü &amp; Kategori</th>
                    <th className="py-3.5 px-4">İlgili Cari &amp; Açıklama</th>
                    <th className="py-3.5 px-4">Tutar (₺)</th>
                    <th className="py-3.5 px-4 text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredCashLedger.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        Henüz kayıtlı nakit veya banka hareketi bulunmuyor.
                      </td>
                    </tr>
                  ) : (
                    filteredCashLedger.map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-800/40">
                        <td className="py-3.5 px-4 font-mono">
                          <div className="font-bold text-sky-400">{entry.id}</div>
                          <div className="text-[10px] text-slate-400">
                            {entry.date} • Belge: {entry.referenceNo || "-"}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-white">{entry.accountName}</td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold ${
                              entry.type === "in"
                                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                : "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                            }`}
                          >
                            {entry.type === "in" ? "➕ GİRİŞ (TAHSİLAT)" : "➖ ÇIKIŞ (ÖDEME)"}
                          </span>
                          <div className="text-[11px] text-slate-400 mt-1">{entry.category}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white">{entry.counterparty}</div>
                          <div className="text-[11px] text-slate-400">{entry.description}</div>
                        </td>
                        <td
                          className={`py-3.5 px-4 font-mono font-black text-sm ${
                            entry.type === "in" ? "text-emerald-400" : "text-rose-400"
                          }`}
                        >
                          {entry.type === "in" ? "+" : "-"}₺
                          {entry.amount.toLocaleString("tr-TR")}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => deleteAdminCashLedgerEntry(entry.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400"
                            title="Fişi Kaldır"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 2. ALINAN ÇEK & SENET PORTFÖYÜ (MÜŞTERİDEN ALINAN) */}
      {/* ===================================================================== */}
      {subTab === "received_checks" && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddReceivedCheck}
            className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ArrowDownLeft className="h-4 w-4 text-sky-400" />
                Müşteriden Alınan Çek / Senet Kaydı (Portföy Girişi)
              </h3>
              <span className="text-xs text-slate-400">
                Portföydeki Bekleyen:{" "}
                <strong className="text-sky-400">
                  ₺{portfolioReceivedTotal.toLocaleString("tr-TR")}
                </strong>{" "}
                • Tahsil Edilen:{" "}
                <strong className="text-emerald-400">
                  ₺{collectedChecksTotal.toLocaleString("tr-TR")}
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <select
                value={recCheckForm.instrumentType}
                onChange={(e) =>
                  setRecCheckForm({
                    ...recCheckForm,
                    instrumentType: e.target.value as "Çek" | "Senet",
                  })
                }
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
              >
                <option value="Çek">Alınan ÇEK</option>
                <option value="Senet">Alınan SENET</option>
              </select>
              <input
                type="text"
                placeholder={
                  recCheckForm.instrumentType === "Senet"
                    ? "Senet Belge No *"
                    : "Çek Seri / Yaprak No *"
                }
                value={recCheckForm.serialNo}
                onChange={(e) => setRecCheckForm({ ...recCheckForm, serialNo: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
              />
              <input
                type="text"
                placeholder="Keşideci Müşteri / Site / Cari Adı *"
                value={recCheckForm.counterparty}
                onChange={(e) => setRecCheckForm({ ...recCheckForm, counterparty: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />
              <input
                type="text"
                placeholder={
                  recCheckForm.instrumentType === "Senet"
                    ? "Düzenleme Yeri / Kefil (Opsiyonel)"
                    : "Banka & Şube Adı *"
                }
                value={recCheckForm.bankName}
                onChange={(e) => setRecCheckForm({ ...recCheckForm, bankName: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />
              <input
                type="number"
                placeholder="Tutar (₺) *"
                value={recCheckForm.amount}
                onChange={(e) => setRecCheckForm({ ...recCheckForm, amount: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono font-bold"
              />
              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Vade Tarihi *</label>
                <input
                  type="date"
                  value={recCheckForm.dueDate}
                  onChange={(e) => setRecCheckForm({ ...recCheckForm, dueDate: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">
                  İlgili Sipariş / Sözleşme No
                </label>
                <input
                  type="text"
                  placeholder="Örn: STL-2026-..."
                  value={recCheckForm.relatedOrderId}
                  onChange={(e) =>
                    setRecCheckForm({ ...recCheckForm, relatedOrderId: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                />
              </div>
              <div className="flex items-end gap-2">
                <input
                  type="text"
                  placeholder="Not / Şantiye"
                  value={recCheckForm.notes}
                  onChange={(e) => setRecCheckForm({ ...recCheckForm, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
                <Button
                  type="submit"
                  className="shrink-0 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Ekle
                </Button>
              </div>
            </div>
          </form>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {(["ALL", "Çek", "Senet"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setRecInstrumentFilter(t)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                  recInstrumentFilter === t
                    ? "bg-sky-600 text-white"
                    : "bg-slate-800 text-slate-300"
                }`}
              >
                {t === "ALL" ? `Tümü (${receivedChecks.length})` : `Sadece ${t}`}
              </button>
            ))}
          </div>

          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] font-mono uppercase text-slate-400 bg-slate-950/60">
                    <th className="py-3.5 px-4">Tür &amp; Seri No</th>
                    <th className="py-3.5 px-4">Keşideci (Müşteri) &amp; Banka</th>
                    <th className="py-3.5 px-4">Vade Tarihi &amp; Kalan Gün</th>
                    <th className="py-3.5 px-4">Tutar (₺)</th>
                    <th className="py-3.5 px-4">Portföy Durumu</th>
                    <th className="py-3.5 px-4 text-right">Tahsilat / Ciro</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredReceivedChecks.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        Portföyde kayıtlı alınan çek veya senet bulunmuyor.
                      </td>
                    </tr>
                  ) : (
                    filteredReceivedChecks.map((chk) => {
                      const daysLeft = getDaysUntilDue(chk.dueDate);
                      const kind = chk.instrumentType || "Çek";
                      return (
                        <tr key={chk.id} className="hover:bg-slate-800/40">
                          <td className="py-3.5 px-4 font-mono">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[10px] font-black mb-1 ${
                                kind === "Senet"
                                  ? "bg-indigo-500/20 text-indigo-300"
                                  : "bg-sky-500/20 text-sky-300"
                              }`}
                            >
                              {kind.toUpperCase()}
                            </span>
                            <div className="font-bold text-sky-400">{chk.serialNo}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white">{chk.counterparty}</div>
                            <div className="text-[11px] text-slate-400">
                              {chk.bankName} {chk.notes ? `• ${chk.notes}` : ""}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono">
                            <div className="font-bold text-white">{chk.dueDate}</div>
                            {chk.status !== "Tahsil Edildi" && (
                              <span
                                className={`text-[10px] font-bold ${
                                  daysLeft < 0
                                    ? "text-rose-400"
                                    : daysLeft <= 7
                                    ? "text-amber-400"
                                    : "text-emerald-400"
                                }`}
                              >
                                {daysLeft < 0
                                  ? `${Math.abs(daysLeft)} gün vadesi geçti!`
                                  : daysLeft === 0
                                  ? "Bugün Vadeli!"
                                  : `${daysLeft} gün kaldı`}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 font-mono font-black text-emerald-400 text-sm">
                            ₺{chk.amount.toLocaleString("tr-TR")}
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={chk.status}
                              onChange={(e) =>
                                updateAdminCheck(chk.id, {
                                  status: e.target.value as CheckInstrumentItem["status"],
                                })
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                            >
                              <option value="Portföyde (Kasada)">Portföyde (Kasada)</option>
                              <option value="Bankada Tahsilde">Bankada Tahsilde</option>
                              <option value="Ciro Edildi (Tedarikçiye)">
                                Ciro Edildi (Tedarikçiye)
                              </option>
                              <option value="Tahsil Edildi">Tahsil Edildi</option>
                              <option value="Karşılıksız / Protestolu">
                                Karşılıksız / Protestolu
                              </option>
                            </select>
                            {chk.endorsedTo && (
                              <div className="text-[10px] text-indigo-400 mt-0.5">
                                Ciro: {chk.endorsedTo}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {chk.status !== "Tahsil Edildi" && (
                                <>
                                  <Button
                                    size="sm"
                                    onClick={() => handleCollectReceivedCheck(chk)}
                                    className="h-8 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                                  >
                                    Tahsil Et &amp; Kasaya İşle
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleEndorseReceivedCheck(chk)}
                                    className="h-8 border-slate-700 text-xs"
                                  >
                                    Ciro Et
                                  </Button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() => deleteAdminCheck(chk.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400"
                                title="Sil"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 3. VERİLEN / KESİLEN ÇEK & SENETLER */}
      {/* ===================================================================== */}
      {subTab === "issued_checks" && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddIssuedCheck}
            className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ArrowUpRight className="h-4 w-4 text-rose-400" />
                Tedarikçiye Verilen Çek / Senet Kaydı (Borçlarımız)
              </h3>
              <span className="text-xs text-slate-400">
                Tedavülde Bekleyen:{" "}
                <strong className="text-rose-400">
                  ₺{pendingIssuedTotal.toLocaleString("tr-TR")}
                </strong>{" "}
                • Ödenen:{" "}
                <strong className="text-emerald-400">
                  ₺{paidIssuedTotal.toLocaleString("tr-TR")}
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <select
                value={issCheckForm.instrumentType}
                onChange={(e) =>
                  setIssCheckForm({
                    ...issCheckForm,
                    instrumentType: e.target.value as "Çek" | "Senet",
                  })
                }
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
              >
                <option value="Çek">Verilen ÇEK</option>
                <option value="Senet">Verilen SENET</option>
              </select>
              <input
                type="text"
                placeholder={
                  issCheckForm.instrumentType === "Senet"
                    ? "Senet Belge No *"
                    : "Çek Koçan / Seri No *"
                }
                value={issCheckForm.serialNo}
                onChange={(e) => setIssCheckForm({ ...issCheckForm, serialNo: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
              />
              <input
                type="text"
                placeholder="Alacaklı Tedarikçi / Firma Adı *"
                value={issCheckForm.counterparty}
                onChange={(e) => setIssCheckForm({ ...issCheckForm, counterparty: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />
              <input
                type="text"
                placeholder={
                  issCheckForm.instrumentType === "Senet"
                    ? "Düzenleme Yeri / Açıklama (Opsiyonel)"
                    : "Çekin Çekildiği Banka Hesabımız *"
                }
                value={issCheckForm.bankName}
                onChange={(e) => setIssCheckForm({ ...issCheckForm, bankName: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />
              <input
                type="number"
                placeholder="Tutar (₺) *"
                value={issCheckForm.amount}
                onChange={(e) => setIssCheckForm({ ...issCheckForm, amount: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono font-bold"
              />
              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Vade Tarihi *</label>
                <input
                  type="date"
                  value={issCheckForm.dueDate}
                  onChange={(e) => setIssCheckForm({ ...issCheckForm, dueDate: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">
                  İlgili Malzeme Siparişi / Fatura No
                </label>
                <input
                  type="text"
                  placeholder="Örn: SAT-..."
                  value={issCheckForm.relatedOrderId}
                  onChange={(e) =>
                    setIssCheckForm({ ...issCheckForm, relatedOrderId: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                />
              </div>
              <div className="flex items-end gap-2">
                <input
                  type="text"
                  placeholder="Ödeme Açıklaması"
                  value={issCheckForm.notes}
                  onChange={(e) => setIssCheckForm({ ...issCheckForm, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
                <Button
                  type="submit"
                  className="shrink-0 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Kaydet
                </Button>
              </div>
            </div>
          </form>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {(["ALL", "Çek", "Senet"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setIssInstrumentFilter(t)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                  issInstrumentFilter === t
                    ? "bg-rose-600 text-white"
                    : "bg-slate-800 text-slate-300"
                }`}
              >
                {t === "ALL" ? `Tümü (${issuedChecks.length})` : `Sadece ${t}`}
              </button>
            ))}
          </div>

          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] font-mono uppercase text-slate-400 bg-slate-950/60">
                    <th className="py-3.5 px-4">Tür &amp; Seri No</th>
                    <th className="py-3.5 px-4">Alacaklı Tedarikçi &amp; Banka</th>
                    <th className="py-3.5 px-4">Vade Tarihi &amp; Kalan Gün</th>
                    <th className="py-3.5 px-4">Tutar (₺)</th>
                    <th className="py-3.5 px-4">Ödeme Durumu</th>
                    <th className="py-3.5 px-4 text-right">Banka / Kasa Ödeme</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredIssuedChecks.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        Kayıtlı verilen çek veya senet bulunmuyor.
                      </td>
                    </tr>
                  ) : (
                    filteredIssuedChecks.map((chk) => {
                      const daysLeft = getDaysUntilDue(chk.dueDate);
                      const kind = chk.instrumentType || "Çek";
                      return (
                        <tr key={chk.id} className="hover:bg-slate-800/40">
                          <td className="py-3.5 px-4 font-mono">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[10px] font-black mb-1 ${
                                kind === "Senet"
                                  ? "bg-indigo-500/20 text-indigo-300"
                                  : "bg-rose-500/20 text-rose-300"
                              }`}
                            >
                              {kind.toUpperCase()}
                            </span>
                            <div className="font-bold text-rose-400">{chk.serialNo}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white">{chk.counterparty}</div>
                            <div className="text-[11px] text-slate-400">
                              {chk.bankName} {chk.notes ? `• ${chk.notes}` : ""}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono">
                            <div className="font-bold text-white">{chk.dueDate}</div>
                            {chk.status !== "Ödendi (Bankadan Çıktı)" && (
                              <span
                                className={`text-[10px] font-bold ${
                                  daysLeft <= 5 ? "text-rose-400" : "text-amber-400"
                                }`}
                              >
                                {daysLeft < 0
                                  ? `${Math.abs(daysLeft)} gün vadesi geçti!`
                                  : daysLeft === 0
                                  ? "Bugün Ödenecek!"
                                  : `${daysLeft} gün kaldı`}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 font-mono font-black text-rose-400 text-sm">
                            ₺{chk.amount.toLocaleString("tr-TR")}
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={chk.status}
                              onChange={(e) =>
                                updateAdminCheck(chk.id, {
                                  status: e.target.value as CheckInstrumentItem["status"],
                                })
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                            >
                              <option value="Tedavülde (Ödeme Bekliyor)">
                                Tedavülde (Ödeme Bekliyor)
                              </option>
                              <option value="Ödendi (Bankadan Çıktı)">
                                Ödendi (Bankadan Çıktı)
                              </option>
                              <option value="İade / İptal">İade / İptal</option>
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {chk.status !== "Ödendi (Bankadan Çıktı)" && (
                                <Button
                                  size="sm"
                                  onClick={() => handlePayIssuedCheck(chk)}
                                  className="h-8 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs"
                                >
                                  Ödendi İşaretle &amp; Hesaptan Düş
                                </Button>
                              )}
                              <button
                                type="button"
                                onClick={() => deleteAdminCheck(chk.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400"
                                title="Sil"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 4. PERSONEL ÖDEMELERİ (MAAŞ, AVANS, MESAİ, HARCIRAH & SGK) */}
      {/* ===================================================================== */}
      {subTab === "staff_payments" && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddStaffPaymentSubmit}
            className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Users className="h-4 w-4 text-amber-400" />
                Personel / Teknisyen Ödemesi İşle (Maaş, Avans, Mesai, Yol/Yemek)
              </h3>
              <span className="text-xs text-slate-400">
                Bu Ay Ödenen:{" "}
                <strong className="text-emerald-400">
                  ₺{staffStats.thisMonthPaid.toLocaleString("tr-TR")}
                </strong>{" "}
                • Planlı/Bekleyen:{" "}
                <strong className="text-amber-400">
                  ₺{staffStats.pendingTotal.toLocaleString("tr-TR")}
                </strong>
              </span>
            </div>

            <datalist id="still-staff-names">
              {distinctStaffNames.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <input
                type="text"
                list="still-staff-names"
                placeholder="Personel Adı Soyadı *"
                value={staffPayForm.staffName}
                onChange={(e) => setStaffPayForm({ ...staffPayForm, staffName: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />
              <input
                type="text"
                placeholder="Görevi / Unvanı (Örn: Montaj Ustası / Teknisyen)"
                value={staffPayForm.staffRole}
                onChange={(e) => setStaffPayForm({ ...staffPayForm, staffRole: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />
              <select
                value={staffPayForm.paymentType}
                onChange={(e) =>
                  setStaffPayForm({
                    ...staffPayForm,
                    paymentType: e.target.value as StaffPaymentItem["paymentType"],
                  })
                }
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
              >
                <option value="Maaş">Maaş</option>
                <option value="Avans">Avans</option>
                <option value="Mesai / Prim">Mesai / Prim</option>
                <option value="Yol / Yemek / Harcırah">Yol / Yemek / Harcırah</option>
                <option value="SGK / Vergi">SGK / Vergi</option>
              </select>
              <select
                value={staffPayForm.accountName}
                onChange={(e) =>
                  setStaffPayForm({
                    ...staffPayForm,
                    accountName: e.target.value as CashLedgerItem["accountName"],
                  })
                }
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              >
                <option value="Merkez Nakit Kasa">Merkez Nakit Kasa</option>
                <option value="Saha Servis Kasası">Saha Servis Kasası</option>
                <option value="İş Bankası Ticari Hesap">İş Bankası Ticari Hesap</option>
                <option value="Garanti BBVA POS / Ticari">Garanti BBVA POS / Ticari</option>
                <option value="Ziraat Bankası Kurumsal">Ziraat Bankası Kurumsal</option>
              </select>

              <input
                type="number"
                min="1"
                placeholder="Ödeme Tutarı (₺) *"
                value={staffPayForm.amount}
                onChange={(e) => setStaffPayForm({ ...staffPayForm, amount: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono font-bold"
              />
              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Dönem (Ay)</label>
                <input
                  type="month"
                  value={staffPayForm.periodMonth}
                  onChange={(e) =>
                    setStaffPayForm({ ...staffPayForm, periodMonth: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Ödeme Tarihi</label>
                <input
                  type="date"
                  value={staffPayForm.paymentDate}
                  onChange={(e) =>
                    setStaffPayForm({ ...staffPayForm, paymentDate: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                />
              </div>
              <select
                value={staffPayForm.status}
                onChange={(e) =>
                  setStaffPayForm({
                    ...staffPayForm,
                    status: e.target.value as StaffPaymentItem["status"],
                  })
                }
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
              >
                <option value="Ödendi">Ödendi (Kasa/Bankadan Düş)</option>
                <option value="Bekliyor">Bekliyor (Ödeme Planla)</option>
              </select>

              <input
                type="text"
                placeholder="Açıklama / Not (Opsiyonel)"
                value={staffPayForm.notes}
                onChange={(e) => setStaffPayForm({ ...staffPayForm, notes: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white lg:col-span-2"
              />
              <label className="flex items-center gap-2 text-xs text-slate-300 px-2">
                <input
                  type="checkbox"
                  checked={staffPayForm.deductFromCash}
                  onChange={(e) =>
                    setStaffPayForm({ ...staffPayForm, deductFromCash: e.target.checked })
                  }
                />
                <span>Ödendiğinde Kasa/Banka hesabından otomatik düş</span>
              </label>
              <Button
                type="submit"
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl"
              >
                <Plus className="h-4 w-4 mr-1" />
                Personel Ödemesi Kaydet
              </Button>
            </div>
          </form>

          {/* Filter Bar */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  placeholder="Personel adı veya açıklama ara..."
                  value={staffSearch}
                  onChange={(e) => setStaffSearch(e.target.value)}
                  className="pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>
              <select
                value={staffTypeFilter}
                onChange={(e) => setStaffTypeFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
              >
                <option value="ALL">Tüm Ödeme Türleri</option>
                <option value="Maaş">Maaş</option>
                <option value="Avans">Avans</option>
                <option value="Mesai / Prim">Mesai / Prim</option>
                <option value="Yol / Yemek / Harcırah">Yol / Yemek / Harcırah</option>
                <option value="SGK / Vergi">SGK / Vergi</option>
              </select>
              <input
                type="month"
                value={staffPeriodFilter === "ALL" ? "" : staffPeriodFilter}
                onChange={(e) => setStaffPeriodFilter(e.target.value || "ALL")}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono"
              />
              {staffPeriodFilter !== "ALL" && (
                <button
                  type="button"
                  onClick={() => setStaffPeriodFilter("ALL")}
                  className="px-3 py-2 rounded-xl bg-slate-800 text-sky-400 font-bold"
                >
                  Tüm Aylar
                </button>
              )}
            </div>
            <div className="text-xs text-slate-400">
              Genel Toplam Ödenen:{" "}
              <strong className="font-mono text-emerald-400">
                ₺{staffStats.totalPaid.toLocaleString("tr-TR")}
              </strong>
            </div>
          </div>

          {/* Staff Payments Table */}
          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] font-mono uppercase text-slate-400 bg-slate-950/60">
                    <th className="py-3.5 px-4">Kayıt No &amp; Dönem</th>
                    <th className="py-3.5 px-4">Personel &amp; Görev</th>
                    <th className="py-3.5 px-4">Ödeme Türü &amp; Kanalı</th>
                    <th className="py-3.5 px-4">Tutar (₺)</th>
                    <th className="py-3.5 px-4">Durum</th>
                    <th className="py-3.5 px-4 text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredStaffPayments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        Henüz kayıtlı personel ödemesi bulunmuyor. Yukarıdaki formdan gerçek maaş, avans veya harcırah ödemelerinizi girebilirsiniz.
                      </td>
                    </tr>
                  ) : (
                    filteredStaffPayments.map((sp) => (
                      <tr key={sp.id} className="hover:bg-slate-800/40">
                        <td className="py-3.5 px-4 font-mono">
                          <div className="font-bold text-sky-400">{sp.id}</div>
                          <div className="text-[10px] text-slate-400">
                            Dönem: {sp.periodMonth} • {sp.paymentDate}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white">{sp.staffName}</div>
                          <div className="text-[11px] text-slate-400">
                            {sp.staffRole}
                            {sp.notes ? ` • ${sp.notes}` : ""}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 text-[10px] font-bold">
                            {sp.paymentType}
                          </span>
                          <div className="text-[11px] text-slate-400 mt-1">{sp.accountName}</div>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-black text-rose-400 text-sm">
                          ₺{sp.amount.toLocaleString("tr-TR")}
                        </td>
                        <td className="py-3.5 px-4">
                          {sp.status === "Ödendi" ? (
                            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                              ✓ Ödendi
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px] font-bold">
                              ⏳ Bekliyor
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {sp.status === "Bekliyor" && (
                              <Button
                                size="sm"
                                onClick={() => {
                                  payAdminStaffPayment(sp.id);
                                  toast.success(
                                    `${sp.staffName} ödemesi tamamlandı ve ${sp.accountName} hesabından düşüldü.`
                                  );
                                }}
                                className="h-8 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                              >
                                Öde &amp; Kasadan Düş
                              </Button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                deleteAdminStaffPayment(sp.id, true);
                                toast.info(`${sp.id} personel ödeme kaydı silindi.`);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400"
                              title="Ödeme Kaydını Sil"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 5. SİPARİŞ FATURALAMA, MALİYET & TAHSİLAT TABLOSU */}
      {/* ===================================================================== */}
      {subTab === "ledger" && (
        <div className="rounded-3xl bg-slate-900/90 border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] font-mono uppercase text-slate-400 bg-slate-950/60">
                  <th className="py-3.5 px-4">Sipariş &amp; Müşteri</th>
                  <th className="py-3.5 px-4">Tekil Fatura &amp; Sync ID</th>
                  <th className="py-3.5 px-4">Tutar &amp; Tahsilat</th>
                  <th className="py-3.5 px-4">Planlanan vs Gerçek Maliyet</th>
                  <th className="py-3.5 px-4">Kâr Marjı</th>
                  <th className="py-3.5 px-4 text-right">Finans İşlemi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {activeQuotes.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-500">
                      Henüz faturalandırılacak aktif teklif veya proje bulunmuyor.
                    </td>
                  </tr>
                ) : (
                  activeQuotes.map((q) => {
                    const rev = q.estimatedPrice || 0;
                    const paid =
                      q.paymentStatus === "paid" ? rev : Math.min(rev, Number(q.paidAmount) || 0);
                    const estCost = q.estimatedCost || 0;
                    const actCost = q.actualCost || estCost;
                    const profit = rev - actCost;
                    return (
                      <tr key={q.id} className="hover:bg-slate-800/40">
                        <td className="py-3.5 px-4">
                          <div className="font-mono font-bold text-sky-400">{q.id}</div>
                          <div className="font-bold text-white">{q.customerName}</div>
                        </td>
                        <td className="py-3.5 px-4 font-mono">
                          {q.invoiceNo ? (
                            <div>
                              <div className="text-emerald-400 font-bold">{q.invoiceNo}</div>
                              <div className="text-[10px] text-slate-400">{q.syncId}</div>
                            </div>
                          ) : (
                            <span className="text-amber-400 text-[11px]">Fatura Kesilmedi</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-mono">
                          <div className="text-white font-bold">₺{rev.toLocaleString("tr-TR")}</div>
                          <div className="text-[11px] text-emerald-400">
                            Tahsilat: ₺{paid.toLocaleString("tr-TR")}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px]">
                          <div className="text-slate-300">
                            Plan: ₺{estCost.toLocaleString("tr-TR")}
                          </div>
                          <div className="text-rose-300">
                            Gerçek: ₺{actCost.toLocaleString("tr-TR")}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                          ₺{profit.toLocaleString("tr-TR")} (%
                          {rev > 0 ? Math.round((profit / rev) * 100) : 0})
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              size="sm"
                              onClick={() => handleCreateUniqueInvoice(q)}
                              className="h-8 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs"
                            >
                              {q.invoiceNo ? "Faturayı Doğrula" : "Tekil Fatura Kes"}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onOpenQuoteEdit(q)}
                              className="h-8 border-slate-700 text-xs"
                            >
                              Tahsilat Gir
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 6. GÜNLÜK MUTABAKAT RAPORU */}
      {/* ===================================================================== */}
      {subTab === "reconciliation" && (
        <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-amber-400" />
                Günlük Proje — Fatura — Tahsilat Mutabakat Raporu
              </h4>
              <p className="text-xs text-slate-400">
                Tamamlanıp faturası kesilmeyen veya tahsilatı açık kalan kayıtları otomatik listeler.
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {reconciliationDiscrepancies.length === 0 ? (
              <div className="p-8 text-center text-xs text-emerald-400 font-bold">
                ✓ Tüm proje, fatura ve tahsilat kayıtları tam mutabakat halinde!
              </div>
            ) : (
              reconciliationDiscrepancies.map((q) => {
                const rev = q.estimatedPrice || 0;
                const paid =
                  q.paymentStatus === "paid" ? rev : Math.min(rev, Number(q.paidAmount) || 0);
                const issues: string[] = [];
                if (q.status === "completed" && !q.invoiceNo) issues.push("Teslim Edilmiş Siparişte Fatura Eksik");
                if (q.invoiceNo && paid < rev)
                  issues.push(`Açık Tahsilat Farkı: ₺${(rev - paid).toLocaleString("tr-TR")}`);
                if ((q.estimatedCost || 0) > 0 && (q.actualCost || 0) > (q.estimatedCost || 0)) {
                  issues.push("Maliyet Sapması");
                }

                return (
                  <div
                    key={q.id}
                    className="p-4 rounded-2xl bg-slate-950 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sky-400">{q.id}</span>
                        <span className="font-bold text-white">{q.customerName}</span>
                        <span className="font-mono text-slate-400">
                          Fatura: {q.invoiceNo || "YOK"}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {issues.map((iss, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[11px]"
                          >
                            ⚠ {iss}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {!q.invoiceNo && (
                        <Button
                          size="sm"
                          onClick={() => handleCreateUniqueInvoice(q)}
                          className="h-8 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs"
                        >
                          Fatura Referansı Ata
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onOpenQuoteEdit(q)}
                        className="h-8 border-slate-700 text-xs"
                      >
                        Mutabakat Düzelt
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// MODÜL 10: RAPORLAMA VE ANALİTİK (Bölüm 6 & Kabul Testi #6)
// ============================================================================

interface ReportsModuleProps {
  quotes: QuoteItem[];
  opportunities: OpportunityItem[];
  inventory: InventoryItem[];
  onExportCsv: () => void;
}

export const ReportsModuleView: React.FC<ReportsModuleProps> = ({
  quotes,
  opportunities,
  inventory,
  onExportCsv,
}) => {
  const totalQuotes = quotes.length;
  const wonQuotes = quotes.filter((q) => q.status === "approved" || q.status === "completed").length;
  const conversionRate = totalQuotes > 0 ? Math.round((wonQuotes / totalQuotes) * 100) : 0;

  const totalScrapQty = quotes.reduce((acc, q) => acc + (q.scrapQty || 0), 0);
  const totalScrapCost = quotes.reduce((acc, q) => acc + (q.scrapCost || 0), 0);
  const totalDowntimeMin = quotes.reduce((acc, q) => acc + (q.downtimeMinutes || 0), 0);
  const qualityHoldCount = quotes.filter((q) => q.qualityHold).length;
  const criticalStockCount = inventory.filter((i) => i.availableQty < i.minStockLevel).length;

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-sky-400" />
            Yönetim Raporlama & KPI Analitik Merkezi (Bölüm 6 & Kabul Testi #6)
          </h3>
          <p className="text-xs text-slate-400">
            Teklif dönüşüm oranı, kayıp nedenleri (% {opportunities.length} fırsat), üretim fire/hasar maliyeti, istasyon duruşları ve stok doğruluğu.
          </p>
        </div>
        <Button
          onClick={onExportCsv}
          className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl"
        >
          <Download className="h-4 w-4 mr-1.5" />
          Tüm ERP Verisini CSV / Excel İndir
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800">
          <div className="text-[11px] text-slate-400 uppercase font-bold">
            Tekliften Siparişe Dönüşüm
          </div>
          <div className="text-3xl font-black text-emerald-400 font-mono mt-1">
            %{conversionRate}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {wonQuotes} Kazanılan / {totalQuotes} Toplam Teklif
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800">
          <div className="text-[11px] text-slate-400 uppercase font-bold">
            Üretim Fire & Hasar (Kabul Testi #6)
          </div>
          <div className="text-3xl font-black text-amber-400 font-mono mt-1">
            {totalScrapQty.toFixed(2)} adet
          </div>
          <div className="text-xs text-slate-400 mt-1">
            Fire Maliyet Etkisi: ₺{Math.round(totalScrapCost).toLocaleString("tr-TR")}
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800">
          <div className="text-[11px] text-slate-400 uppercase font-bold">
            İstasyon Duruş & Kalite Blokaj
          </div>
          <div className="text-3xl font-black text-rose-400 font-mono mt-1">
            {totalDowntimeMin} dk
          </div>
          <div className="text-xs text-slate-400 mt-1">
            Aktif Kalite Karantinası: {qualityHoldCount} Sipariş
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800">
          <div className="text-[11px] text-slate-400 uppercase font-bold">
            Kritik Stok & Satın Alma İhtiyacı
          </div>
          <div className="text-3xl font-black text-sky-400 font-mono mt-1">
            {criticalStockCount} Kalem
          </div>
          <div className="text-xs text-slate-400 mt-1">
            Toplam {inventory.length} stok/lot kartı izleniyor
          </div>
        </div>
      </div>

      {/* Scrap & Material Consumption Breakdown Table (Acceptance Test #6) */}
      <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-5 space-y-4">
        <h4 className="text-sm font-bold text-white">
          Sipariş Bazlı Fire / Hasar, Lot Tüketimi ve Planlanan vs Gerçekleşen Maliyet Raporu (Kabul Testi #6)
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] font-mono uppercase text-slate-400">
                <th className="py-3 px-3">Sipariş No</th>
                <th className="py-3 px-3">Müşteri & Ürün</th>
                <th className="py-3 px-3">Kullanılan Lot</th>
                <th className="py-3 px-3">Fire Miktarı & Nedeni</th>
                <th className="py-3 px-3">Planlanan Maliyet</th>
                <th className="py-3 px-3">Gerçekleşen Maliyet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {quotes.map((q) => {
                const est = q.estimatedCost || 0;
                const act = q.actualCost || est;
                return (
                  <tr key={q.id}>
                    <td className="py-3 px-3 font-mono font-bold text-sky-400">{q.id}</td>
                    <td className="py-3 px-3 text-white">
                      {q.customerName} — {q.productType} ({q.totalQty} adet)
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-300">
                      {q.reservedLotNo || "-"}
                    </td>
                    <td className="py-3 px-3">
                      {q.scrapQty ? (
                        <span className="text-amber-400 font-bold">
                          {q.scrapQty} adet ({q.scrapReason} - {q.scrapStation})
                        </span>
                      ) : (
                        <span className="text-emerald-400">0 adet (Firesiz)</span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono">₺{est.toLocaleString("tr-TR")}</td>
                    <td className="py-3 px-3 font-mono font-bold text-rose-300">
                      ₺{act.toLocaleString("tr-TR")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MODÜL 11: YÖNETİM, ROLLER (RBAC), DENETİM İZİ & 10 KABUL TESTİ (Bölüm 8, 9, 11)
// ============================================================================

interface GovernanceModuleProps {
  activeRole: UserRole;
  assignedBackendRole?: UserRole | null;
  canSimulateRoles?: boolean;
  staffUsers?: StaffUserRecord[];
  auditLogs: AuditEventItem[];
  onNavigateModule: (modId: string) => void;
}

export const GovernanceModuleView: React.FC<GovernanceModuleProps> = ({
  activeRole,
  assignedBackendRole = null,
  canSimulateRoles = true,
  staffUsers = [],
  auditLogs,
  onNavigateModule,
}) => {
  const [staffUid, setStaffUid] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffName, setStaffName] = useState("");
  const [staffRole, setStaffRole] = useState<UserRole>("satis");
  const [staffActive, setStaffActive] = useState(true);

  const handleSaveStaffRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const res = saveStaffUser({
      uid: staffUid,
      email: staffEmail,
      displayName: staffName,
      role: staffRole,
      active: staffActive,
    });
    if (!res.ok) {
      toast.error(res.error || "Personel kaydı güncellenemedi.");
      return;
    }
    toast.success("Firestore personel yetki kaydı (stilasansor_users/{uid}) güncellendi.");
    setStaffUid("");
    setStaffEmail("");
    setStaffName("");
  };
  const ACCEPTANCE_TESTS = [
    {
      no: 1,
      title: "Müşteri ve şantiye için ölçü/işlem kalemleriyle teklif hazırlanabilmeli; fiyat kaynağı ve sürüm görülebilmeli",
      module: "quotes",
      moduleLabel: "Teklif & Fiyat Modülü",
    },
    {
      no: 2,
      title: "Teklif revize edildiğinde eski teklif sürümü (v1, v2) ve önceki toplamı korunmalı",
      module: "quotes",
      moduleLabel: "Teklif & Fiyat Modülü",
    },
    {
      no: 3,
      title: "Teklif siparişe çevrildiğinde müşteri, teknik detay, termin ve belgeler eksiksiz taşınmalı",
      module: "quotes",
      moduleLabel: "Teklifler & Revizyonlar",
    },
    {
      no: 4,
      title: "Sipariş üretim/onay adımlarında ilerlerken durumu takip edilebilmeli; QR ile sipariş bulunabilmeli",
      module: "quotes",
      moduleLabel: "Teklifler & QR Etiket",
    },
    {
      no: 5,
      title: "Kalite blokajı (karantina) olan ürün veya malzeme stokta güvenceye alınmalı",
      module: "inventory",
      moduleLabel: "Stok & Karantina Yönetimi",
    },
    {
      no: 6,
      title: "Malzeme tüketimi, stok hareketleri ve gerçekleşen maliyet raporunda görünmeli",
      module: "inventory",
      moduleLabel: "Stok & Satın Alma",
    },
    {
      no: 7,
      title: "Sipariş ve bakım durumu müşteri takip ekranında (/siparis-takip) doğru yansımalı",
      module: "quotes",
      moduleLabel: "Teklif & Sipariş Takibi",
    },
    {
      no: 8,
      title: "Fatura/sipariş referansı tekil (idempotent) olmalı; çift fatura kaydı engellenmeli",
      module: "finance",
      moduleLabel: "Finans & Muhasebe",
    },
    {
      no: 9,
      title: "Yetkisiz rol fiyat değiştirememeli, stok düzeltmemeli veya onay adımını atlayamamalı",
      module: "governance",
      moduleLabel: "Rol & Yetki (RBAC)",
    },
    {
      no: 10,
      title: "Günlük mutabakat raporu sipariş, fatura ve tahsilat arasında eşleşmeyen kayıtları listelemeli",
      module: "finance",
      moduleLabel: "Günlük Mutabakat",
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Role-Based Access Control (RBAC) Simulator (Acceptance Test #9) */}
      <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-sky-400" />
              Rol Bazlı Yetki Kontrolü (RBAC) & Onay Eşikleri (Bölüm 8 & Kabul Testi #9)
            </h3>
            <p className="text-xs text-slate-400">
              {canSimulateRoles
                ? "Yönetici yetkinizle arayüz rol simülasyonunu test edebilirsiniz. Gerçek yazma/okuma izinleri Firestore Security Rules (stilasansor_users/{uid} ve Custom Claims) tarafından backend tarafında zorlanır."
                : `Backend yetkiniz "${assignedBackendRole ? ROLE_DEFINITIONS[assignedBackendRole].label : "Personel"}" olarak kilitlenmiştir; yalnızca Yönetici rolü arayüz simülasyonu değiştirebilir.`}
            </p>
          </div>
          {assignedBackendRole && (
            <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
              Backend Rolü: {ROLE_DEFINITIONS[assignedBackendRole].label}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(Object.keys(ROLE_DEFINITIONS) as UserRole[]).map((rKey) => {
            const def = ROLE_DEFINITIONS[rKey];
            const isSelected = activeRole === rKey;
            return (
              <button
                key={rKey}
                type="button"
                disabled={!canSimulateRoles && !isSelected}
                onClick={() => {
                  const res = setActiveUserRole(rKey);
                  if (!res.ok) {
                    toast.error(res.error || "Rol değiştirme yetkiniz yok.");
                    return;
                  }
                  toast.success(`Aktif simülasyon rolü "${def.label}" olarak değiştirildi.`);
                }}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  isSelected
                    ? "bg-sky-500/20 border-sky-400 shadow-lg"
                    : canSimulateRoles
                    ? "bg-slate-950 border-slate-800 hover:border-slate-700"
                    : "bg-slate-950/50 border-slate-800/60 opacity-50 cursor-not-allowed"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{def.label}</span>
                  {isSelected && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-sky-500 text-slate-950 font-black">
                      AKTİF
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5 leading-snug">{def.description}</p>
                <div className="mt-2 pt-2 border-t border-slate-800/80 text-[10px] font-mono text-sky-300">
                  Maks. İskonto: %{def.maxDiscountPct} • Fiyat:{def.permissions.canEditPrices ? "✓" : "✗"} • Stok:{def.permissions.canAdjustStock ? "✓" : "✗"}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1B. Firestore Personel & Rol Kayıtları (Yönetici Only) */}
      {canSimulateRoles && (
        <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-sky-400" />
              Backend Personel Rol Ataması (Firestore stilasansor_users/&#123;uid&#125;)
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Firebase Authentication üzerinde oluşturduğunuz personel hesaplarının UID bilgisini buraya ekleyerek Firestore güvenlik kurallarında gerçek rol bazlı erişim tanımlayın.
            </p>
          </div>

          <form onSubmit={handleSaveStaffRecord} className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <input
              type="text"
              required
              value={staffUid}
              onChange={(e) => setStaffUid(e.target.value)}
              placeholder="Firebase Auth UID"
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-mono"
            />
            <input
              type="email"
              required
              value={staffEmail}
              onChange={(e) => setStaffEmail(e.target.value)}
              placeholder="personel@stilasansor.com.tr"
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
            />
            <input
              type="text"
              value={staffName}
              onChange={(e) => setStaffName(e.target.value)}
              placeholder="Ad Soyad"
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
            />
            <select
              value={staffRole}
              onChange={(e) => setStaffRole(e.target.value as UserRole)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-bold"
            >
              {(Object.keys(ROLE_DEFINITIONS) as UserRole[]).map((rk) => (
                <option key={rk} value={rk}>
                  {ROLE_DEFINITIONS[rk].label}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs text-slate-300 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={staffActive}
                  onChange={(e) => setStaffActive(e.target.checked)}
                />
                Aktif
              </label>
              <Button
                type="submit"
                size="sm"
                className="flex-1 h-9 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl"
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                Kaydet
              </Button>
            </div>
          </form>

          {staffUsers.length > 0 && (
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {staffUsers.map((su) => (
                <div
                  key={su.uid}
                  className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-white">
                      {su.displayName} <span className="text-slate-400 font-normal">({su.email})</span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">UID: {su.uid}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-300 font-bold">
                      {ROLE_DEFINITIONS[su.role]?.label || su.role}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        saveStaffUser({ ...su, active: !su.active })
                      }
                      className={`px-2.5 py-1 rounded-full font-bold ${
                        su.active
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      {su.active ? "Aktif" : "Pasif"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteStaffUser(su.uid)}
                      aria-label="Personel kaydını sil"
                      className="p-1.5 rounded-lg bg-slate-900 text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. 10 Acceptance Tests Interactive Verification Checklist (Bölüm 11) */}
      <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
        <h4 className="text-sm font-bold text-white flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          Bölüm 11 — İlk 10 Kabul Testi (UAT) Canlı Doğrulama Merkezi
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ACCEPTANCE_TESTS.map((t) => (
            <div
              key={t.no}
              className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono text-[10px] font-bold">
                    TEST #{t.no} AKTİF
                  </span>
                  <span className="text-[11px] text-sky-400 font-semibold">{t.moduleLabel}</span>
                </div>
                <p className="text-xs text-slate-200">{t.title}</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onNavigateModule(t.module)}
                className="h-8 border-slate-700 text-xs shrink-0"
              >
                <span>Git</span>
                <ArrowRight className="h-3 w-3 ml-1" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Immutable Audit Trail (Bölüm 9) */}
      <div className="rounded-3xl bg-slate-900/90 border border-slate-800 overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <History className="h-4 w-4 text-sky-400" />
            Güvenlik & Denetim Kayıtları (AuditEvent — Bölüm 9)
          </h4>
          <span className="text-xs text-slate-400 font-mono">
            Toplam {auditLogs.length} Denetim Kaydı
          </span>
        </div>
        <div className="overflow-x-auto max-h-96">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] font-mono uppercase text-slate-400 bg-slate-950/60">
                <th className="py-3 px-4">Zaman Damgası</th>
                <th className="py-3 px-4">Olay Türü</th>
                <th className="py-3 px-4">Kullanıcı & Rol</th>
                <th className="py-3 px-4">Hedef Kayıt</th>
                <th className="py-3 px-4">İşlem Detayı</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    Henüz denetim kaydı oluşmadı. Fiyat değişikliği, revizyon, stok hareketi, kalite blokajı veya yetkisiz işlem denemeleri otomatik kaydedilir.
                  </td>
                </tr>
              ) : (
                auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                      {log.timestamp}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                          log.actionType === "RBAC_DENIED" || log.actionType === "QUALITY_HOLD"
                            ? "bg-rose-500/20 text-rose-400"
                            : "bg-sky-500/15 text-sky-400"
                        }`}
                      >
                        {log.actionType}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-white">{log.actorEmail}</div>
                      <div className="text-[10px] text-slate-400">
                        {ROLE_DEFINITIONS[log.actorRole]?.label || log.actorRole}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-white">{log.targetId}</td>
                    <td className="py-3 px-4 text-slate-300">{log.summary}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
