import React, { useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FileDown,
  Filter,
  Plus,
  Printer,
  Search,
  Trash2,
  Wrench,
  AlertTriangle,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ApartmentElevatorRecord,
  CashLedgerItem,
  DEFAULT_MAINTENANCE_CHECKLIST_ITEMS,
  ElevatorLabelColor,
  MaintenanceChecklistEntry,
  MaintenanceLogItem,
  StaffUserRecord,
  addAdminApartment,
  addAdminMaintenanceLog,
  deleteAdminApartment,
  deleteAdminMaintenanceLog,
  updateAdminApartment,
} from "@/lib/adminStorage";
import {
  maskPiiText,
  printApartmentHistoryPdf,
  printMaintenanceReportPdf,
} from "./PrintHelpers";
import { toast } from "sonner";

interface ApartmentMaintenanceModuleProps {
  apartments: ApartmentElevatorRecord[];
  maintenanceLogs: MaintenanceLogItem[];
  staffUsers: StaffUserRecord[];
  maskPii: boolean;
}

const LABEL_BADGE_MAP: Record<ElevatorLabelColor, string> = {
  "Yeşil Etiket": "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40",
  "Mavi Etiket": "bg-sky-500/20 text-sky-400 border border-sky-500/40",
  "Sarı Etiket": "bg-amber-500/20 text-amber-400 border border-amber-500/40",
  "Kırmızı Etiket": "bg-rose-500/20 text-rose-400 border border-rose-500/40",
  Belirsiz: "bg-slate-700/60 text-slate-300 border border-slate-600",
};

const LABEL_OPTIONS: ElevatorLabelColor[] = [
  "Yeşil Etiket",
  "Mavi Etiket",
  "Sarı Etiket",
  "Kırmızı Etiket",
  "Belirsiz",
];

function nextMonthIso(baseDateStr?: string): string {
  const d = baseDateStr ? new Date(baseDateStr) : new Date();
  if (Number.isNaN(d.getTime())) return new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
  d.setMonth(d.getMonth() + 1);
  return d.toISOString().slice(0, 10);
}

function createInitialChecklist(): MaintenanceChecklistEntry[] {
  return DEFAULT_MAINTENANCE_CHECKLIST_ITEMS.map((item) => ({
    key: item.key,
    label: item.label,
    status: "Uygun",
  }));
}

export const ApartmentMaintenanceModuleView: React.FC<ApartmentMaintenanceModuleProps> = ({
  apartments,
  maintenanceLogs,
  staffUsers,
  maskPii,
}) => {
  const todayIso = new Date().toISOString().slice(0, 10);
  const currentPeriod = todayIso.slice(0, 7);

  const [subTab, setSubTab] = useState<"apartments" | "log_entry" | "logs_history">("apartments");
  const [aptSearch, setAptSearch] = useState("");
  const [aptLabelFilter, setAptLabelFilter] = useState<string>("ALL");
  const [onlyOverdue, setOnlyOverdue] = useState(false);
  const [showNewAptForm, setShowNewAptForm] = useState(false);

  const [selectedApartmentId, setSelectedApartmentId] = useState<string>("");
  const [historyAptFilter, setHistoryAptFilter] = useState<string>("ALL");
  const [historyPeriodFilter, setHistoryPeriodFilter] = useState<string>("ALL");
  const [historySearch, setHistorySearch] = useState("");

  // Yeni Apartman / Asansör Kayıt Formu (Varsayılan sahte veri yok)
  const [aptForm, setAptForm] = useState({
    buildingName: "",
    blockName: "",
    elevatorCode: "",
    officialIdentityNo: "",
    city: "Adana",
    district: "Çukurova",
    address: "",
    managerName: "",
    managerPhone: "",
    elevatorType: "İnsan (Yolcu) Asansörü" as ApartmentElevatorRecord["elevatorType"],
    capacityKg: "",
    stopsCount: "",
    driveType: "MRL Dişlisiz" as ApartmentElevatorRecord["driveType"],
    labelStatus: "Yeşil Etiket" as ElevatorLabelColor,
    monthlyFee: "",
    assignedTechnician: "",
    nextMaintenanceDate: todayIso,
    contractStatus: "Aktif Sözleşme" as ApartmentElevatorRecord["contractStatus"],
    notes: "",
  });

  // Bakım / Yapılan İşlem Giriş Formu
  const [logForm, setLogForm] = useState({
    apartmentId: "",
    maintenanceType: "Aylık Periyodik Bakım" as MaintenanceLogItem["maintenanceType"],
    serviceDate: todayIso,
    periodMonth: currentPeriod,
    technicianName: "",
    labelAtService: "Yeşil Etiket" as ElevatorLabelColor,
    actionsPerformed: "",
    partsReplaced: "",
    totalServiceFee: "",
    paymentCollected: false,
    paymentAccount: "Saha Servis Kasası" as CashLedgerItem["accountName"],
    nextDueDate: nextMonthIso(todayIso),
    managerSignedBy: "",
    notes: "",
  });
  const [checklist, setChecklist] = useState<MaintenanceChecklistEntry[]>(createInitialChecklist);
  const [showChecklistGrid, setShowChecklistGrid] = useState(true);

  const staffSuggestions = useMemo(() => {
    const names = new Set<string>();
    staffUsers.forEach((u) => {
      if (u.displayName) names.add(u.displayName);
    });
    apartments.forEach((a) => {
      if (a.assignedTechnician) names.add(a.assignedTechnician);
    });
    maintenanceLogs.forEach((l) => {
      if (l.technicianName) names.add(l.technicianName);
    });
    return Array.from(names).sort();
  }, [staffUsers, apartments, maintenanceLogs]);

  const stats = useMemo(() => {
    const activeContracts = apartments.filter((a) => a.contractStatus === "Aktif Sözleşme").length;
    const overdueCount = apartments.filter(
      (a) =>
        a.contractStatus === "Aktif Sözleşme" &&
        a.nextMaintenanceDate &&
        a.nextMaintenanceDate < todayIso
    ).length;
    const criticalTagCount = apartments.filter(
      (a) => a.labelStatus === "Kırmızı Etiket" || a.labelStatus === "Sarı Etiket"
    ).length;
    const thisMonthDoneCount = maintenanceLogs.filter((l) => l.periodMonth === currentPeriod).length;
    const totalCollectedFee = maintenanceLogs.reduce(
      (sum, l) => sum + (Number(l.totalServiceFee) || 0),
      0
    );
    return {
      activeContracts,
      overdueCount,
      criticalTagCount,
      thisMonthDoneCount,
      totalCollectedFee,
    };
  }, [apartments, maintenanceLogs, todayIso, currentPeriod]);

  const filteredApartments = apartments.filter((apt) => {
    if (aptLabelFilter !== "ALL" && apt.labelStatus !== aptLabelFilter) return false;
    if (onlyOverdue) {
      const isOverdue =
        apt.contractStatus === "Aktif Sözleşme" &&
        apt.nextMaintenanceDate &&
        apt.nextMaintenanceDate < todayIso;
      if (!isOverdue) return false;
    }
    if (!aptSearch.trim()) return true;
    const q = aptSearch.trim().toLowerCase();
    return (
      apt.buildingName.toLowerCase().includes(q) ||
      (apt.blockName || "").toLowerCase().includes(q) ||
      apt.elevatorCode.toLowerCase().includes(q) ||
      apt.managerName.toLowerCase().includes(q) ||
      apt.district.toLowerCase().includes(q) ||
      apt.city.toLowerCase().includes(q)
    );
  });

  const filteredLogs = maintenanceLogs.filter((log) => {
    if (historyAptFilter !== "ALL" && log.apartmentId !== historyAptFilter) return false;
    if (historyPeriodFilter !== "ALL" && log.periodMonth !== historyPeriodFilter) return false;
    if (!historySearch.trim()) return true;
    const q = historySearch.trim().toLowerCase();
    return (
      log.buildingName.toLowerCase().includes(q) ||
      log.actionsPerformed.toLowerCase().includes(q) ||
      (log.partsReplaced || "").toLowerCase().includes(q) ||
      log.technicianName.toLowerCase().includes(q) ||
      log.id.toLowerCase().includes(q)
    );
  });

  const selectedApartment = apartments.find((a) => a.id === selectedApartmentId);
  const selectedApartmentLogs = useMemo(
    () =>
      selectedApartmentId
        ? maintenanceLogs.filter((l) => l.apartmentId === selectedApartmentId)
        : [],
    [maintenanceLogs, selectedApartmentId]
  );

  const openLogEntryForApartment = (apt: ApartmentElevatorRecord) => {
    setSelectedApartmentId(apt.id);
    setLogForm({
      apartmentId: apt.id,
      maintenanceType: "Aylık Periyodik Bakım",
      serviceDate: todayIso,
      periodMonth: currentPeriod,
      technicianName: apt.assignedTechnician || "",
      labelAtService: apt.labelStatus,
      actionsPerformed: "",
      partsReplaced: "",
      totalServiceFee: apt.monthlyFee ? String(apt.monthlyFee) : "",
      paymentCollected: false,
      paymentAccount: "Saha Servis Kasası",
      nextDueDate: nextMonthIso(todayIso),
      managerSignedBy: apt.managerName || "",
      notes: "",
    });
    setChecklist(createInitialChecklist());
    setSubTab("log_entry");
  };

  const handleAddApartmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aptForm.buildingName.trim() || !aptForm.managerName.trim() || !aptForm.managerPhone.trim()) {
      toast.error("Apartman/Site adı, bina yöneticisi adı ve telefon numarası zorunludur.");
      return;
    }
    const created = addAdminApartment({
      buildingName: aptForm.buildingName.trim(),
      blockName: aptForm.blockName.trim() || undefined,
      elevatorCode: aptForm.elevatorCode.trim() || undefined,
      officialIdentityNo: aptForm.officialIdentityNo.trim() || undefined,
      city: aptForm.city.trim() || "Adana",
      district: aptForm.district.trim() || "Çukurova",
      address: aptForm.address.trim() || undefined,
      managerName: aptForm.managerName.trim(),
      managerPhone: aptForm.managerPhone.trim(),
      elevatorType: aptForm.elevatorType,
      capacityKg: aptForm.capacityKg.trim() || "630 kg (8 Kişi)",
      stopsCount: Math.max(1, Number(aptForm.stopsCount) || 5),
      driveType: aptForm.driveType,
      labelStatus: aptForm.labelStatus,
      monthlyFee: Math.max(0, Number(aptForm.monthlyFee) || 0),
      assignedTechnician: aptForm.assignedTechnician.trim() || undefined,
      nextMaintenanceDate: aptForm.nextMaintenanceDate || todayIso,
      contractStatus: aptForm.contractStatus,
      notes: aptForm.notes.trim() || undefined,
    });
    toast.success(`${created.buildingName} (${created.elevatorCode}) apartman asansör sicili oluşturuldu!`);
    setSelectedApartmentId(created.id);
    setShowNewAptForm(false);
    setAptForm({
      buildingName: "",
      blockName: "",
      elevatorCode: "",
      officialIdentityNo: "",
      city: "Adana",
      district: "Çukurova",
      address: "",
      managerName: "",
      managerPhone: "",
      elevatorType: "İnsan (Yolcu) Asansörü",
      capacityKg: "",
      stopsCount: "",
      driveType: "MRL Dişlisiz",
      labelStatus: "Yeşil Etiket",
      monthlyFee: "",
      assignedTechnician: "",
      nextMaintenanceDate: todayIso,
      contractStatus: "Aktif Sözleşme",
      notes: "",
    });
  };

  const handleAddMaintenanceLogSubmit = (e: React.FormEvent, alsoPrintPdf: boolean) => {
    e.preventDefault();
    const targetApt = apartments.find((a) => a.id === logForm.apartmentId);
    if (!targetApt) {
      toast.error("Lütfen bakım yapılan apartmanı listeden seçiniz.");
      return;
    }
    if (!logForm.technicianName.trim() || !logForm.actionsPerformed.trim()) {
      toast.error("Teknisyen adı ve 'Apartmana Ne Yapıldı / Yapılan İşlemler' alanı zorunludur.");
      return;
    }

    const created = addAdminMaintenanceLog(
      {
        apartmentId: targetApt.id,
        buildingName: targetApt.buildingName,
        blockName: targetApt.blockName,
        elevatorCode: targetApt.elevatorCode,
        cityDistrict: `${targetApt.city} / ${targetApt.district}`,
        managerName: targetApt.managerName,
        managerPhone: targetApt.managerPhone,
        maintenanceType: logForm.maintenanceType,
        serviceDate: logForm.serviceDate || todayIso,
        periodMonth: logForm.serviceDate ? logForm.serviceDate.slice(0, 7) : currentPeriod,
        technicianName: logForm.technicianName.trim(),
        labelAtService: logForm.labelAtService,
        checklist: [...checklist],
        actionsPerformed: logForm.actionsPerformed.trim(),
        partsReplaced: logForm.partsReplaced.trim() || undefined,
        totalServiceFee: Math.max(0, Number(logForm.totalServiceFee) || 0),
        paymentCollected: logForm.paymentCollected,
        paymentAccount: logForm.paymentAccount,
        nextDueDate: logForm.nextDueDate || nextMonthIso(logForm.serviceDate),
        managerSignedBy: logForm.managerSignedBy.trim() || targetApt.managerName,
        notes: logForm.notes.trim() || undefined,
      },
      { recordCashCollection: logForm.paymentCollected }
    );

    if (logForm.paymentCollected && !created.paymentCollected) {
      toast.warning(
        `${targetApt.buildingName} için ${created.id} bakım tutanağı kaydedildi; ancak kasa tahsilatı için Finans yetkisi gerekir.`
      );
    } else {
      toast.success(`${targetApt.buildingName} için ${created.id} bakım tutanağı kaydedildi!`);
    }
    if (alsoPrintPdf) {
      printMaintenanceReportPdf(created, targetApt);
    }

    setHistoryAptFilter(targetApt.id);
    setLogForm({
      ...logForm,
      actionsPerformed: "",
      partsReplaced: "",
      paymentCollected: false,
      notes: "",
    });
    setSubTab("logs_history");
  };

  return (
    <div className="space-y-6">
      <datalist id="still-tech-names">
        {staffSuggestions.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>

      {/* Top 4 Real-Data Maintenance KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => {
            setSubTab("apartments");
            setOnlyOverdue(false);
            setAptLabelFilter("ALL");
          }}
          className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-sky-500/50 text-left transition-all"
        >
          <div className="text-[11px] text-slate-400 uppercase font-bold flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5 text-sky-400" />
            Kayıtlı Apartman &amp; Asansör
          </div>
          <div className="text-2xl font-black text-sky-400 font-mono mt-1">
            {apartments.length} Bina
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Aktif Sözleşme: {stats.activeContracts} Apartman
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setSubTab("logs_history");
            setHistoryAptFilter("ALL");
            setHistoryPeriodFilter(currentPeriod);
          }}
          className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 text-left transition-all"
        >
          <div className="text-[11px] text-slate-400 uppercase font-bold flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            Bu Ay Tamamlanan Bakım
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono mt-1">
            {stats.thisMonthDoneCount} İşlem
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Toplam Bakım Tutarları: ₺{stats.totalCollectedFee.toLocaleString("tr-TR")}
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setSubTab("apartments");
            setOnlyOverdue(true);
            setAptLabelFilter("ALL");
          }}
          className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-rose-500/50 text-left transition-all"
        >
          <div className="text-[11px] text-slate-400 uppercase font-bold flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-rose-400" />
            Geciken Bakım Takibi
          </div>
          <div
            className={`text-2xl font-black font-mono mt-1 ${
              stats.overdueCount > 0 ? "text-rose-400" : "text-emerald-400"
            }`}
          >
            {stats.overdueCount} Bina
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Bakım tarihi geçmiş aktif asansörler
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setSubTab("apartments");
            setOnlyOverdue(false);
            setAptLabelFilter("Kırmızı Etiket");
          }}
          className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 text-left transition-all"
        >
          <div className="text-[11px] text-slate-400 uppercase font-bold flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
            Sarı / Kırmızı Etiket Uyarı
          </div>
          <div
            className={`text-2xl font-black font-mono mt-1 ${
              stats.criticalTagCount > 0 ? "text-amber-400" : "text-emerald-400"
            }`}
          >
            {stats.criticalTagCount} Asansör
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Revizyon / muayene öncelikli
          </div>
        </button>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 p-3 rounded-2xl">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab("apartments")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
              subTab === "apartments" ? "bg-sky-600 text-white" : "bg-slate-800 text-slate-300"
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            1. Apartman &amp; Asansör Listesi ({apartments.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("log_entry")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
              subTab === "log_entry" ? "bg-emerald-600 text-white" : "bg-slate-800 text-slate-300"
            }`}
          >
            <Wrench className="h-3.5 w-3.5" />
            2. Bakım &amp; Yapılan İşlem Gir (+ PDF)
          </button>
          <button
            type="button"
            onClick={() => setSubTab("logs_history")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
              subTab === "logs_history"
                ? "bg-indigo-600 text-white"
                : "bg-slate-800 text-slate-300"
            }`}
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            3. Yapılan Bakımlar &amp; PDF Arşivi ({maintenanceLogs.length})
          </button>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={() => {
            setSubTab("apartments");
            setShowNewAptForm(!showNewAptForm);
          }}
          className="bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl"
        >
          <Plus className="h-4 w-4 mr-1" />
          Yeni Apartman / Asansör Ekle
        </Button>
      </div>

      {/* ===================================================================== */}
      {/* 1. APARTMAN & ASANSÖR LİSTESİ (BİNA BAZLI TAKİP) */}
      {/* ===================================================================== */}
      {subTab === "apartments" && (
        <div className="space-y-6">
          {(showNewAptForm || apartments.length === 0) && (
            <form
              onSubmit={handleAddApartmentSubmit}
              className="p-5 rounded-3xl bg-slate-900/90 border-2 border-sky-500/40 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-sky-400" />
                  Yeni Apartman / Site Asansör Sicil Kartı Oluştur
                </h3>
                {apartments.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowNewAptForm(false)}
                    className="text-xs text-slate-400 hover:text-rose-400 font-bold"
                  >
                    Formu Kapat
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <input
                  type="text"
                  placeholder="Apartman / Site Adı *"
                  value={aptForm.buildingName}
                  onChange={(e) => setAptForm({ ...aptForm, buildingName: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
                <input
                  type="text"
                  placeholder="Blok / Kuyu (Örn: A Blok)"
                  value={aptForm.blockName}
                  onChange={(e) => setAptForm({ ...aptForm, blockName: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
                <input
                  type="text"
                  placeholder="Yönetici Adı Soyadı *"
                  value={aptForm.managerName}
                  onChange={(e) => setAptForm({ ...aptForm, managerName: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
                <input
                  type="tel"
                  placeholder="Yönetici Telefon (05XX...) *"
                  value={aptForm.managerPhone}
                  onChange={(e) => setAptForm({ ...aptForm, managerPhone: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                />

                <input
                  type="text"
                  placeholder="İl (Örn: Adana)"
                  value={aptForm.city}
                  onChange={(e) => setAptForm({ ...aptForm, city: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
                <input
                  type="text"
                  placeholder="İlçe (Örn: Çukurova / Seyhan)"
                  value={aptForm.district}
                  onChange={(e) => setAptForm({ ...aptForm, district: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
                <input
                  type="text"
                  placeholder="Açık Bina Adresi (Mahalle / Sokak / No)"
                  value={aptForm.address}
                  onChange={(e) => setAptForm({ ...aptForm, address: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white lg:col-span-2"
                />

                <select
                  value={aptForm.elevatorType}
                  onChange={(e) =>
                    setAptForm({
                      ...aptForm,
                      elevatorType: e.target.value as ApartmentElevatorRecord["elevatorType"],
                    })
                  }
                  className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                >
                  <option value="İnsan (Yolcu) Asansörü">İnsan (Yolcu) Asansörü</option>
                  <option value="Yük / Araç Asansörü">Yük / Araç Asansörü</option>
                  <option value="Sedye / Hastane">Sedye / Hastane</option>
                  <option value="Panoramik Cam">Panoramik Cam</option>
                  <option value="Villa / Engelli">Villa / Engelli</option>
                </select>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Kapasite (Örn: 630 kg)"
                    value={aptForm.capacityKg}
                    onChange={(e) => setAptForm({ ...aptForm, capacityKg: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                  <input
                    type="number"
                    min="1"
                    placeholder="Durak"
                    value={aptForm.stopsCount}
                    onChange={(e) => setAptForm({ ...aptForm, stopsCount: e.target.value })}
                    className="w-24 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                  />
                </div>
                <select
                  value={aptForm.labelStatus}
                  onChange={(e) =>
                    setAptForm({ ...aptForm, labelStatus: e.target.value as ElevatorLabelColor })
                  }
                  className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                >
                  {LABEL_OPTIONS.map((lbl) => (
                    <option key={lbl} value={lbl}>
                      {lbl}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="0"
                  placeholder="Aylık Bakım Aidatı (₺)"
                  value={aptForm.monthlyFee}
                  onChange={(e) => setAptForm({ ...aptForm, monthlyFee: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                />

                <input
                  type="text"
                  placeholder="Asansör Kodu (Boşsa otomatik STL-...)"
                  value={aptForm.elevatorCode}
                  onChange={(e) => setAptForm({ ...aptForm, elevatorCode: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                />
                <input
                  type="text"
                  placeholder="Resmî Kimlik No (Opsiyonel)"
                  value={aptForm.officialIdentityNo}
                  onChange={(e) => setAptForm({ ...aptForm, officialIdentityNo: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                />
                <input
                  type="text"
                  list="still-tech-names"
                  placeholder="Sorumlu Teknisyen / Ekip"
                  value={aptForm.assignedTechnician}
                  onChange={(e) => setAptForm({ ...aptForm, assignedTechnician: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5">
                    Planlı Sonraki Bakım
                  </label>
                  <input
                    type="date"
                    value={aptForm.nextMaintenanceDate}
                    onChange={(e) =>
                      setAptForm({ ...aptForm, nextMaintenanceDate: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                  />
                </div>

                <input
                  type="text"
                  placeholder="Makine dairesi / yönetici / erişim notu (Opsiyonel)"
                  value={aptForm.notes}
                  onChange={(e) => setAptForm({ ...aptForm, notes: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white lg:col-span-3"
                />
                <Button
                  type="submit"
                  className="bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Apartmanı Kaydet
                </Button>
              </div>
            </form>
          )}

          {/* Filter & Search Bar */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
              <div className="relative flex-1 max-w-sm">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  placeholder="Apartman, yönetici, ilçe veya kod ara..."
                  value={aptSearch}
                  onChange={(e) => setAptSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>
              <select
                value={aptLabelFilter}
                onChange={(e) => setAptLabelFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
              >
                <option value="ALL">Tüm Etiketler</option>
                {LABEL_OPTIONS.map((lbl) => (
                  <option key={lbl} value={lbl}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => setOnlyOverdue(!onlyOverdue)}
              className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 border ${
                onlyOverdue
                  ? "bg-rose-600 text-white border-rose-500"
                  : "bg-slate-800 text-slate-300 border-slate-700"
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              Sadece Geciken Bakımlar ({stats.overdueCount})
            </button>
          </div>

          {/* Apartments Table */}
          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] font-mono uppercase text-slate-400 bg-slate-950/60">
                    <th className="py-3.5 px-4">Kod &amp; Apartman / Site</th>
                    <th className="py-3.5 px-4">Yönetici &amp; Konum</th>
                    <th className="py-3.5 px-4">Özellikler &amp; Aidat</th>
                    <th className="py-3.5 px-4">Son &amp; Sonraki Bakım</th>
                    <th className="py-3.5 px-4">Etiket</th>
                    <th className="py-3.5 px-4 text-right">Bakım Gir &amp; Tek Tuşla PDF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredApartments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-500">
                        {apartments.length === 0
                          ? "Henüz kayıtlı apartman / asansör sicili bulunmuyor. Yukarıdaki formdan ilk apartmanı ekleyin."
                          : "Filtreye uygun apartman kaydı bulunamadı."}
                      </td>
                    </tr>
                  ) : (
                    filteredApartments.map((apt) => {
                      const aptLogs = maintenanceLogs.filter((l) => l.apartmentId === apt.id);
                      const isOverdue =
                        apt.contractStatus === "Aktif Sözleşme" &&
                        apt.nextMaintenanceDate &&
                        apt.nextMaintenanceDate < todayIso;
                      return (
                        <tr key={apt.id} className="hover:bg-slate-800/40">
                          <td className="py-3.5 px-4">
                            <div className="font-mono font-bold text-sky-400">
                              {apt.elevatorCode}
                            </div>
                            <div className="font-bold text-white text-sm">
                              {apt.buildingName}
                              {apt.blockName ? ` — ${apt.blockName}` : ""}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {aptLogs.length} kayıtlı bakım işlemi
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white">{apt.managerName}</div>
                            <div className="text-[11px] text-sky-400 font-mono">
                              {maskPiiText(apt.managerPhone, maskPii)}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {apt.city} / {apt.district}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="text-slate-200 font-medium">
                              {apt.stopsCount} Durak • {apt.capacityKg}
                            </div>
                            <div className="text-[11px] text-emerald-400 font-mono font-bold">
                              Aylık: ₺{(apt.monthlyFee || 0).toLocaleString("tr-TR")}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono">
                            <div className="text-[11px] text-slate-300">
                              Son: {apt.lastMaintenanceDate || "Henüz yok"}
                            </div>
                            <div
                              className={`text-[11px] font-bold ${
                                isOverdue ? "text-rose-400" : "text-emerald-400"
                              }`}
                            >
                              Plan: {apt.nextMaintenanceDate || "-"}{" "}
                              {isOverdue ? "(GECİKTİ!)" : ""}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={apt.labelStatus}
                              onChange={(e) =>
                                updateAdminApartment(apt.id, {
                                  labelStatus: e.target.value as ElevatorLabelColor,
                                })
                              }
                              className={`px-2 py-1 rounded-lg text-[11px] font-bold bg-slate-950 ${
                                LABEL_BADGE_MAP[apt.labelStatus]
                              }`}
                            >
                              {LABEL_OPTIONS.map((lbl) => (
                                <option key={lbl} value={lbl}>
                                  {lbl}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                              <Button
                                size="sm"
                                onClick={() => openLogEntryForApartment(apt)}
                                className="h-8 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                              >
                                <Wrench className="h-3.5 w-3.5 mr-1" />
                                Bakım Gir
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedApartmentId(apt.id);
                                  setHistoryAptFilter(apt.id);
                                  setSubTab("logs_history");
                                }}
                                className="h-8 border-slate-700 text-xs"
                              >
                                Geçmiş ({aptLogs.length})
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => printApartmentHistoryPdf(apt, aptLogs)}
                                className="h-8 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs"
                                title="Apartmana yapılan tüm bakımları tek tuşla PDF indir"
                              >
                                <FileDown className="h-3.5 w-3.5 mr-1" />
                                PDF Rapor
                              </Button>
                              <button
                                type="button"
                                onClick={() => {
                                  const res = deleteAdminApartment(apt.id);
                                  if (!res.ok) {
                                    toast.error(res.error || "Apartman sicili silinemedi.");
                                    return;
                                  }
                                  toast.info(`${apt.buildingName} sicili silindi.`);
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400"
                                title="Apartmanı Sil"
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
      {/* 2. APARTMANA YAPILAN BAKIM / İŞLEM VERİLERİ GİRME + PDF OLUŞTURMA */}
      {/* ===================================================================== */}
      {subTab === "log_entry" && (
        <div className="space-y-6">
          {apartments.length === 0 ? (
            <div className="p-8 rounded-3xl bg-slate-900/90 border border-slate-800 text-center space-y-3">
              <p className="text-sm font-bold text-white">
                Önce bakım kaydı gireceğiniz apartmanı oluşturmalısınız.
              </p>
              <Button
                type="button"
                onClick={() => {
                  setSubTab("apartments");
                  setShowNewAptForm(true);
                }}
                className="bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs"
              >
                + Yeni Apartman Ekle
              </Button>
            </div>
          ) : (
            <form
              onSubmit={(e) => handleAddMaintenanceLogSubmit(e, false)}
              className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Wrench className="h-4 w-4 text-emerald-400" />
                    Apartman Bakım / Arıza / Parça Değişimi Tutanağı Oluştur
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Apartmana yapılan tüm kontrolleri, değişen parçaları ve açıklamaları girin; tek tuşla PDF bakım raporu alın.
                  </p>
                </div>
                {selectedApartment && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      printApartmentHistoryPdf(selectedApartment, selectedApartmentLogs)
                    }
                    className="border-slate-700 text-xs font-bold"
                  >
                    <Printer className="h-3.5 w-3.5 mr-1.5" />
                    Önceki Geçmiş PDF ({selectedApartmentLogs.length})
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="lg:col-span-2">
                  <label className="text-[10px] text-slate-400 block mb-1">
                    Bakım Yapılan Apartman / Site *
                  </label>
                  <select
                    value={logForm.apartmentId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setSelectedApartmentId(nextId);
                      const apt = apartments.find((a) => a.id === nextId);
                      setLogForm({
                        ...logForm,
                        apartmentId: nextId,
                        technicianName: apt?.assignedTechnician || logForm.technicianName,
                        labelAtService: apt?.labelStatus || logForm.labelAtService,
                        totalServiceFee: apt?.monthlyFee ? String(apt.monthlyFee) : logForm.totalServiceFee,
                        managerSignedBy: apt?.managerName || logForm.managerSignedBy,
                      });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                  >
                    <option value="">-- Apartman Seçiniz --</option>
                    {apartments.map((apt) => (
                      <option key={apt.id} value={apt.id}>
                        {apt.buildingName}
                        {apt.blockName ? ` (${apt.blockName})` : ""} — {apt.city}/{apt.district} [
                        {apt.elevatorCode}]
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">İşlem Türü *</label>
                  <select
                    value={logForm.maintenanceType}
                    onChange={(e) =>
                      setLogForm({
                        ...logForm,
                        maintenanceType: e.target.value as MaintenanceLogItem["maintenanceType"],
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                  >
                    <option value="Aylık Periyodik Bakım">Aylık Periyodik Bakım</option>
                    <option value="Arıza Müdahale / Onarım">Arıza Müdahale / Onarım</option>
                    <option value="Revizyon / Parça Değişimi">Revizyon / Parça Değişimi</option>
                    <option value="Yıllık Muayene Hazırlığı">Yıllık Muayene Hazırlığı</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">
                    Teknisyen / Sorumlu Ekip *
                  </label>
                  <input
                    type="text"
                    list="still-tech-names"
                    placeholder="Örn: Ahmet Yılmaz"
                    value={logForm.technicianName}
                    onChange={(e) => setLogForm({ ...logForm, technicianName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">İşlem Tarihi *</label>
                  <input
                    type="date"
                    value={logForm.serviceDate}
                    onChange={(e) =>
                      setLogForm({
                        ...logForm,
                        serviceDate: e.target.value,
                        nextDueDate: nextMonthIso(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">
                    Sonraki Planlı Bakım
                  </label>
                  <input
                    type="date"
                    value={logForm.nextDueDate}
                    onChange={(e) => setLogForm({ ...logForm, nextDueDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Etiket Durumu</label>
                  <select
                    value={logForm.labelAtService}
                    onChange={(e) =>
                      setLogForm({
                        ...logForm,
                        labelAtService: e.target.value as ElevatorLabelColor,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                  >
                    {LABEL_OPTIONS.map((lbl) => (
                      <option key={lbl} value={lbl}>
                        {lbl}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">
                    Teslim Alan Bina Sorumlusu
                  </label>
                  <input
                    type="text"
                    placeholder="Yönetici / Bina görevlisi adı"
                    value={logForm.managerSignedBy}
                    onChange={(e) => setLogForm({ ...logForm, managerSignedBy: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="text-[11px] font-bold text-sky-400 block mb-1">
                    Apartmanda Ne Yapıldı? (Yapılan İşlemler &amp; Kontroller) *
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Örn: Ray yağlama ve paten temizliği yapıldı, kat kapısı kilit kontakları ayarlandı, fren balata açıklığı kontrol edildi, acil kurtarma aküsü test edildi..."
                    value={logForm.actionsPerformed}
                    onChange={(e) => setLogForm({ ...logForm, actionsPerformed: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white leading-relaxed"
                  />
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-300 block mb-1">
                      Değişen Yedek Parça / Sarf Malzemesi (Varsa)
                    </label>
                    <input
                      type="text"
                      placeholder="Örn: 2 adet kat kapısı lamba/kontak, 1 adet kabin aydınlatma LED"
                      value={logForm.partsReplaced}
                      onChange={(e) => setLogForm({ ...logForm, partsReplaced: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">
                        Bakım / Servis Tutarı (₺)
                      </label>
                      <input
                        type="number"
                        min="0"
                        placeholder="Örn: 2250"
                        value={logForm.totalServiceFee}
                        onChange={(e) =>
                          setLogForm({ ...logForm, totalServiceFee: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">Tahsilat Hesabı</label>
                      <select
                        value={logForm.paymentAccount}
                        disabled={!logForm.paymentCollected}
                        onChange={(e) =>
                          setLogForm({
                            ...logForm,
                            paymentAccount: e.target.value as CashLedgerItem["accountName"],
                          })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white disabled:opacity-50"
                      >
                        <option value="Saha Servis Kasası">Saha Servis Kasası</option>
                        <option value="Merkez Nakit Kasa">Merkez Nakit Kasa</option>
                        <option value="İş Bankası Ticari Hesap">İş Bankası Ticari Hesap</option>
                      </select>
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-300 pt-1">
                    <input
                      type="checkbox"
                      checked={logForm.paymentCollected}
                      onChange={(e) =>
                        setLogForm({ ...logForm, paymentCollected: e.target.checked })
                      }
                    />
                    <span>Bakım ücreti tahsil edildi (Otomatik Nakit Kasa/Banka girişine işle)</span>
                  </label>
                </div>
              </div>

              {/* 12-Item Control Checklist */}
              <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setShowChecklistGrid(!showChecklistGrid)}
                    className="text-xs font-extrabold text-white flex items-center gap-1.5"
                  >
                    <ClipboardCheck className="h-4 w-4 text-sky-400" />
                    12 Maddelik Periyodik Bakım Kontrol Listesi (PDF Tutanağa Dahil Edilir)
                  </button>
                  <button
                    type="button"
                    onClick={() => setChecklist(createInitialChecklist())}
                    className="text-[11px] font-bold text-emerald-400 hover:underline"
                  >
                    ✓ Tümünü Uygun İşaretle
                  </button>
                </div>

                {showChecklistGrid && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                    {checklist.map((item, idx) => (
                      <div
                        key={item.key}
                        className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2"
                      >
                        <span className="font-medium text-slate-200 leading-snug">
                          {idx + 1}. {item.label}
                        </span>
                        <select
                          value={item.status}
                          onChange={(e) => {
                            const nextStatus = e.target.value as MaintenanceChecklistEntry["status"];
                            setChecklist((prev) =>
                              prev.map((c) => (c.key === item.key ? { ...c, status: nextStatus } : c))
                            );
                          }}
                          className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[11px] font-bold text-white shrink-0"
                        >
                          <option value="Uygun">Uygun</option>
                          <option value="Kusurlu / Müdahale Edildi">Müdahale Edildi</option>
                          <option value="Değişim Gerekli">Değişim Gerekli</option>
                          <option value="Uygulanamaz">Uygulanamaz</option>
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <Button
                  type="submit"
                  variant="outline"
                  className="border-slate-700 font-bold text-xs rounded-xl h-11 px-5"
                >
                  Sadece Kaydet
                </Button>
                <Button
                  type="button"
                  onClick={(e) => handleAddMaintenanceLogSubmit(e, true)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl h-11 px-6 shadow-md"
                >
                  <FileDown className="h-4 w-4 mr-1.5" />
                  Kaydet &amp; Tek Tuşla PDF Raporu Yazdır
                </Button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* 3. YAPILAN BAKIMLAR & PDF RAPOR ARŞİVİ */}
      {/* ===================================================================== */}
      {subTab === "logs_history" && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  placeholder="Apartman, yapılan işlem veya parça ara..."
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>
              <select
                value={historyAptFilter}
                onChange={(e) => setHistoryAptFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
              >
                <option value="ALL">Tüm Apartmanlar</option>
                {apartments.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.buildingName} {a.blockName ? `(${a.blockName})` : ""}
                  </option>
                ))}
              </select>
              <input
                type="month"
                value={historyPeriodFilter === "ALL" ? "" : historyPeriodFilter}
                onChange={(e) => setHistoryPeriodFilter(e.target.value || "ALL")}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono"
              />
              {historyPeriodFilter !== "ALL" && (
                <button
                  type="button"
                  onClick={() => setHistoryPeriodFilter("ALL")}
                  className="px-3 py-2 rounded-xl bg-slate-800 text-sky-400 font-bold"
                >
                  Tüm Aylar
                </button>
              )}
            </div>

            {historyAptFilter !== "ALL" && (() => {
              const aptObj = apartments.find((a) => a.id === historyAptFilter);
              if (!aptObj) return null;
              return (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => printApartmentHistoryPdf(aptObj, filteredLogs)}
                  className="bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl"
                >
                  <FileDown className="h-4 w-4 mr-1.5" />
                  Bu Apartmanın Tüm Geçmişi PDF
                </Button>
              );
            })()}
          </div>

          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] font-mono uppercase text-slate-400 bg-slate-950/60">
                    <th className="py-3.5 px-4">Tutanak No &amp; Tarih</th>
                    <th className="py-3.5 px-4">Apartman &amp; Teknisyen</th>
                    <th className="py-3.5 px-4">Yapılan İşlemler &amp; Değişen Parçalar</th>
                    <th className="py-3.5 px-4">Etiket &amp; Tutar</th>
                    <th className="py-3.5 px-4 text-right">Tek Tuşla PDF Rapor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-slate-500">
                        Henüz kayıtlı bakım veya servis tutanağı bulunmuyor.
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map((log) => {
                      const apt = apartments.find((a) => a.id === log.apartmentId);
                      return (
                        <tr key={log.id} className="hover:bg-slate-800/40 align-top">
                          <td className="py-3.5 px-4 font-mono">
                            <div className="font-bold text-sky-400">{log.id}</div>
                            <div className="text-[11px] text-white font-bold">{log.serviceDate}</div>
                            <div className="text-[10px] text-slate-400">{log.maintenanceType}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white">
                              {log.buildingName}
                              {log.blockName ? ` — ${log.blockName}` : ""}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              Teknisyen: <strong className="text-slate-200">{log.technicianName}</strong>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 max-w-md">
                            <div className="text-slate-200 whitespace-pre-line leading-relaxed">
                              {log.actionsPerformed}
                            </div>
                            {log.partsReplaced && (
                              <div className="text-[11px] text-amber-300 font-bold mt-1">
                                Parça: {log.partsReplaced}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                                LABEL_BADGE_MAP[log.labelAtService]
                              }`}
                            >
                              {log.labelAtService}
                            </span>
                            <div className="font-mono font-bold text-emerald-400 mt-1">
                              ₺{(Number(log.totalServiceFee) || 0).toLocaleString("tr-TR")}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Button
                                size="sm"
                                onClick={() => printMaintenanceReportPdf(log, apt)}
                                className="h-8 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                              >
                                <FileDown className="h-3.5 w-3.5 mr-1" />
                                PDF İndir / Yazdır
                              </Button>
                              <button
                                type="button"
                                onClick={() => {
                                  const res = deleteAdminMaintenanceLog(log.id);
                                  if (!res.ok) {
                                    toast.error(res.error || "Bakım kaydı silinemedi.");
                                    return;
                                  }
                                  toast.info(`${log.id} bakım kaydı silindi.`);
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400"
                                title="Kaydı Sil"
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
    </div>
  );
};
