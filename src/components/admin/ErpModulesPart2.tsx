import React, { useState } from "react";
import {
  Cpu,
  Flame,
  Layers,
  Truck,
  FileCheck,
  PackageCheck,
  Play,
  Pause,
  ArrowRight,
  ShieldAlert,
  AlertTriangle,
  QrCode,
  Printer,
  Package,
  ShoppingCart,
  Plus,
  CheckCircle2,
  Search,
  Trash2,
  Filter,
  Warehouse,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  QuoteItem,
  InventoryItem,
  PurchaseOrderItem,
  UserRole,
  updateAdminQuote,
  updateAdminInventory,
  addAdminInventory,
  deleteAdminInventory,
  addAdminPurchase,
  updateAdminPurchase,
  deleteAdminPurchase,
  addAdminCashLedgerEntry,
  addAdminQuality,
  generateUniqueId,
} from "@/lib/adminStorage";
import { printThermalLabelDocument } from "./PrintHelpers";
import { toast } from "sonner";

const STATIONS = [
  { id: 1, name: "1. Kuyu Keşfi & Avan Proje", icon: FileCheck },
  { id: 2, name: "2. Ray, Konsol & Kuyu İçi Montaj", icon: Cpu },
  { id: 3, name: "3. Motor, Pano & Halat Çekimi", icon: Flame },
  { id: 4, name: "4. Kabin & Otomatik Kapı Montajı", icon: Layers },
  { id: 5, name: "5. VVVF Ayar & Muayene Ön Kontrol", icon: Truck },
  { id: 6, name: "6. Yeşil Etiket & Teslimat", icon: PackageCheck },
] as const;

interface ProductionModuleProps {
  quotes: QuoteItem[];
  inventory: InventoryItem[];
  onShowQrModal: (q: QuoteItem) => void;
}

export const ProductionModuleView: React.FC<ProductionModuleProps> = ({
  quotes,
  inventory,
  onShowQrModal,
}) => {
  const [stationFilter, setStationFilter] = useState<number | "all">("all");
  const [qrSearch, setQrSearch] = useState("");
  const [scrapModalOrder, setScrapModalOrder] = useState<QuoteItem | null>(null);
  const [scrapQtyInput, setScrapQtyInput] = useState("1");
  const [scrapUnitCostInput, setScrapUnitCostInput] = useState("");
  const [scrapReasonInput, setScrapReasonInput] = useState("Kuyu montaj / malzeme fire & hasar kaydı");
  const [scrapStationInput, setScrapStationInput] = useState<string>(STATIONS[2].name);

  const activeOrders = quotes.filter((q) => {
    if (q.status === "cancelled") return false;
    const st = q.productionStage || 1;
    if (stationFilter !== "all" && st !== stationFilter) return false;
    if (qrSearch.trim()) {
      const s = qrSearch.trim().toLowerCase();
      return (
        q.id.toLowerCase().includes(s) ||
        q.customerName.toLowerCase().includes(s) ||
        (q.palletNo || "").toLowerCase().includes(s) ||
        (q.reservedLotNo || "").toLowerCase().includes(s)
      );
    }
    return true;
  });

  const handleAdvanceStation = (q: QuoteItem) => {
    const current = q.productionStage || 1;
    const next = Math.min(6, current + 1) as 1 | 2 | 3 | 4 | 5 | 6;
    const res = updateAdminQuote(q.id, {
      productionStage: next,
      stationStatus: next === 6 ? "completed" : "running",
      status: next === 6 ? "completed" : "approved",
    });
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(`${q.id} iş emri Aşama ${next}/6 istasyonuna ilerletildi.`);
  };

  const handleRecordScrap = () => {
    if (!scrapModalOrder) return;
    const addedScrap = Math.max(1, Math.round(Number(scrapQtyInput) || 0));
    const prevScrap = scrapModalOrder.scrapQty || 0;
    const totalScrap = Number((prevScrap + addedScrap).toFixed(2));
    const scrapCostAdd = Math.max(0, Math.round(addedScrap * (Number(scrapUnitCostInput) || 0)));
    const nextActualCost = (scrapModalOrder.actualCost ?? scrapModalOrder.estimatedCost ?? 0) + scrapCostAdd;

    updateAdminQuote(scrapModalOrder.id, {
      scrapQty: totalScrap,
      scrapReason: scrapReasonInput,
      scrapStation: scrapStationInput,
      actualCost: nextActualCost,
      scrapCost: (scrapModalOrder.scrapCost || 0) + scrapCostAdd,
    });

    toast.success(
      `KABUL TESTİ #6: ${scrapModalOrder.id} için ${addedScrap} adet fire/hasar ve +₺${scrapCostAdd.toLocaleString("tr-TR")} gerçekleşen maliyet kaydedildi.`
    );
    setScrapModalOrder(null);
  };

  return (
    <div className="space-y-6">
      {/* Station Queue Counters & QR Lookup Bar (Acceptance Test #4) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {STATIONS.map((st) => {
          const count = quotes.filter(
            (q) => q.status !== "cancelled" && (q.productionStage || 1) === st.id
          ).length;
          const Icon = st.icon;
          const active = stationFilter === st.id;
          return (
            <button
              key={st.id}
              onClick={() => setStationFilter(active ? "all" : st.id)}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                active
                  ? "bg-sky-500/20 border-sky-400 text-white shadow-lg"
                  : "bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon className="h-4 w-4 text-sky-400" />
                <span className="font-mono text-sm font-black text-white">{count} İş</span>
              </div>
              <div className="text-[11px] font-bold mt-2 leading-tight">{st.name}</div>
            </button>
          );
        })}
      </div>

      {/* Barcode / QR Quick Search */}
      <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Barkod / QR Okutun veya İş Emri No (STL-...), Palet No, Lot No ara..."
            value={qrSearch}
            onChange={(e) => setQrSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white font-mono"
          />
        </div>
        {stationFilter !== "all" && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setStationFilter("all")}
            className="border-slate-700 text-xs"
          >
            Tüm İstasyonları Göster
          </Button>
        )}
      </div>

      {/* Tablet-Friendly Operator Station Cards */}
      <div className="space-y-4">
        {activeOrders.length === 0 ? (
          <div className="p-12 rounded-3xl bg-slate-900/80 border border-slate-800 text-center text-xs text-slate-500">
            Bu istasyon kuyruğunda bekleyen iş emri bulunmuyor.
          </div>
        ) : (
          activeOrders.map((q) => {
            const st = q.productionStage || 1;
            return (
              <div
                key={q.id}
                className={`p-5 rounded-3xl border transition-all space-y-4 ${
                  q.qualityHold
                    ? "bg-rose-950/25 border-rose-500/50"
                    : "bg-slate-900/90 border-slate-800"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-base font-black text-sky-400">{q.id}</span>
                    <span className="px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-300 border border-sky-500/30 text-xs font-bold">
                      İstasyon {st}/6: {STATIONS.find((s) => s.id === st)?.name}
                    </span>
                    {q.qualityHold && (
                      <span className="px-2.5 py-1 rounded-lg bg-rose-500 text-white text-xs font-bold flex items-center gap-1">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        KALİTE BLOKAJI ({q.qualityHoldReason || "Karantina"})
                      </span>
                    )}
                    {q.scrapQty && q.scrapQty > 0 ? (
                      <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-mono font-bold">
                        Fire: {q.scrapQty} adet ({q.scrapReason})
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onShowQrModal(q)}
                      className="h-8 border-slate-700 text-sky-400 text-xs"
                    >
                      <QrCode className="h-3.5 w-3.5 mr-1" />
                      QR Etiket
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => printThermalLabelDocument(q)}
                      className="h-8 border-slate-700 text-slate-300 text-xs"
                    >
                      <Printer className="h-3.5 w-3.5 mr-1" />
                      10x15 Termal Yazdır
                    </Button>
                  </div>
                </div>

                {/* Technical & Assignment Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="text-[10px] text-slate-500 uppercase font-bold">Müşteri & Ürün</div>
                    <div className="font-bold text-white truncate">{q.customerName}</div>
                    <div className="text-slate-400 truncate">
                      {q.productType} ({q.totalQty} adet)
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <label className="text-[10px] text-slate-500 uppercase font-bold block mb-1">
                      Atanan Operatör / Usta
                    </label>
                    <input
                      type="text"
                      placeholder="Örn: Mustafa Usta (CNC-1)"
                      value={q.assignedOperator || ""}
                      onChange={(e) => updateAdminQuote(q.id, { assignedOperator: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white text-xs"
                    />
                  </div>

                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <label className="text-[10px] text-slate-500 uppercase font-bold block mb-1">
                      Ekipman / Yedek Parça Lot No
                    </label>
                    <select
                      value={q.reservedLotNo || ""}
                      onChange={(e) => updateAdminQuote(q.id, { reservedLotNo: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-white text-xs font-mono"
                    >
                      <option value="">Lot Seçiniz...</option>
                      {inventory.map((i) => (
                        <option key={i.id} value={i.lotNo}>
                          {i.lotNo} ({i.name.slice(0, 22)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <label className="text-[10px] text-slate-500 uppercase font-bold block mb-1">
                      Sevkiyat Kasası / Palet
                    </label>
                    <input
                      type="text"
                      placeholder="Örn: PLT-01"
                      value={q.palletNo || ""}
                      onChange={(e) => updateAdminQuote(q.id, { palletNo: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white text-xs font-mono"
                    />
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <label className="text-[10px] text-slate-500 uppercase font-bold block mb-1">
                      Doğrudan İstasyon Seç
                    </label>
                    <select
                      value={st}
                      onChange={(e) => {
                        const res = updateAdminQuote(q.id, {
                          productionStage: Number(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6,
                        });
                        if (!res.ok) toast.error(res.error);
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-sky-400 font-bold text-xs"
                    >
                      {STATIONS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Operator Large Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        updateAdminQuote(q.id, { stationStatus: "running" });
                        toast.success(`${q.id} istasyonda başlatıldı.`);
                      }}
                      className="h-9 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                    >
                      <Play className="h-3.5 w-3.5 mr-1.5" />
                      İstasyonda Başlat
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        updateAdminQuote(q.id, {
                          stationStatus: "paused",
                          downtimeMinutes: (q.downtimeMinutes || 0) + 15,
                        });
                        toast.info(`${q.id} için duruş (+15 dk) kaydedildi.`);
                      }}
                      className="h-9 border-slate-700 text-amber-300 text-xs"
                    >
                      <Pause className="h-3.5 w-3.5 mr-1.5" />
                      Duruş Kaydet ({q.downtimeMinutes || 0} dk)
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setScrapModalOrder(q)}
                      className="h-9 border-amber-500/40 text-amber-400 hover:bg-amber-500/10 text-xs"
                    >
                      <AlertTriangle className="h-3.5 w-3.5 mr-1.5" />
                      Fire / Hasar Gir
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        addAdminQuality({
                          orderId: q.id,
                          customerName: q.customerName,
                          inspectionType: "Proses Kontrol (İstasyon)",
                          stationName: STATIONS.find((s) => s.id === st)?.name || "Üretim Hattı",
                          dimensionToleranceOk: true,
                          surfaceOk: false,
                          chassisWeldOk: true,
                          safetyDeviceOk: true,
                          result: "Karantina (Blokaj)",
                          defectReason: "İstasyon operatörü yüzey çizik/kabarcık uyarısı",
                          inspector: q.assignedOperator || "Hat Operatörü",
                        });
                        toast.warning(`${q.id} kalite karantinasına (blokaja) alındı!`);
                      }}
                      className="h-9 border-rose-500/40 text-rose-400 hover:bg-rose-500/10 text-xs"
                    >
                      <ShieldAlert className="h-3.5 w-3.5 mr-1.5" />
                      Kalite Beklet (Blokaj)
                    </Button>
                  </div>

                  {st < 6 && (
                    <Button
                      size="sm"
                      onClick={() => handleAdvanceStation(q)}
                      className="h-9 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs"
                    >
                      <span>Tamamla & Sonraki İstasyon ({st + 1}/6)</span>
                      <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Scrap / Fire Recording Modal (Acceptance Test #6) */}
      {scrapModalOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-6 space-y-4">
            <h4 className="text-base font-bold text-white flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-400" />
              Üretim Fire & Hasar Kaydı ({scrapModalOrder.id})
            </h4>
            <p className="text-xs text-slate-400">
              Girilen fire miktarı sorumlu istasyonla kaydedilir ve siparişin gerçekleşen üretim maliyetine otomatik yansıtılır (Kabul Testi #6).
            </p>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Fire / Hasar Miktarı (adet)</label>
                <input
                  type="number"
                  step="1"
                  min="1"
                  value={scrapQtyInput}
                  onChange={(e) => setScrapQtyInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Birim Maliyet (₺ / adet) — gerçek maliyeti girin</label>
                <input
                  type="number"
                  min="0"
                  value={scrapUnitCostInput}
                  onChange={(e) => setScrapUnitCostInput(e.target.value)}
                  placeholder="0"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Sorumlu İstasyon</label>
                <select
                  value={scrapStationInput}
                  onChange={(e) => setScrapStationInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                >
                  {STATIONS.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Fire / Hasar Nedeni</label>
                <input
                  type="text"
                  value={scrapReasonInput}
                  onChange={(e) => setScrapReasonInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setScrapModalOrder(null)}
                className="border-slate-700 text-xs"
              >
                İptal
              </Button>
              <Button
                onClick={handleRecordScrap}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
              >
                Fire & Maliyet Kaydet
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// MODÜL 6: STOK DURUMU & MALZEME SİPARİŞLERİ (DEPO & TEDARİK)
// ============================================================================

const INVENTORY_CATEGORIES: InventoryItem["category"][] = [
  "Motor & Tahrik",
  "Kumanda & Elektronik",
  "Kabin & Kapı",
  "Halat & Ray",
  "Güvenlik & Yedek Parça",
];

const INVENTORY_UNITS: InventoryItem["unit"][] = ["Adet", "Takım", "Metre", "Kg"];

interface InventoryModuleProps {
  inventory: InventoryItem[];
  purchases: PurchaseOrderItem[];
  activeRole: UserRole;
}

export const InventoryPurchasingModuleView: React.FC<InventoryModuleProps> = ({
  inventory,
  purchases,
  activeRole,
}) => {
  const [subTab, setSubTab] = useState<"stock" | "purchasing">("stock");
  const [stockSearch, setStockSearch] = useState("");
  const [stockCategoryFilter, setStockCategoryFilter] = useState<string>("ALL");
  const [onlyCriticalStock, setOnlyCriticalStock] = useState(false);

  const [purchaseSearch, setPurchaseSearch] = useState("");
  const [purchaseStatusFilter, setPurchaseStatusFilter] = useState<string>("ALL");

  const [newStock, setNewStock] = useState({
    code: "",
    name: "",
    category: "Motor & Tahrik" as InventoryItem["category"],
    specification: "",
    dimensions: "",
    supplier: "",
    warehouseLocation: "",
    lotNo: "",
    unit: "Adet" as InventoryItem["unit"],
    availableQty: "",
    minStockLevel: "",
    unitCost: "",
  });

  const [newPurchase, setNewPurchase] = useState({
    stockItemId: "",
    materialName: "",
    category: "Motor & Tahrik" as InventoryItem["category"],
    supplier: "",
    qty: "",
    unit: "Adet" as InventoryItem["unit"],
    unitPrice: "",
    expectedDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    status: "Sipariş Verildi" as PurchaseOrderItem["status"],
    lotNo: "",
  });

  const criticalItems = inventory.filter((i) => i.availableQty < i.minStockLevel);
  const totalStockValue = inventory.reduce(
    (sum, i) => sum + (Number(i.availableQty) || 0) * (Number(i.unitCost) || 0),
    0
  );
  const openPurchases = purchases.filter(
    (p) => p.status !== "Mal Kabul Yapıldı" && p.status !== "Kalite Red"
  );
  const openPurchasesTotal = openPurchases.reduce((sum, p) => sum + (Number(p.totalAmount) || 0), 0);
  const receivedPurchases = purchases.filter((p) => p.status === "Mal Kabul Yapıldı");
  const receivedPurchasesTotal = receivedPurchases.reduce(
    (sum, p) => sum + (Number(p.totalAmount) || 0),
    0
  );

  const filteredInventory = inventory.filter((item) => {
    if (stockCategoryFilter !== "ALL" && item.category !== stockCategoryFilter) return false;
    if (onlyCriticalStock && item.availableQty >= item.minStockLevel) return false;
    if (!stockSearch.trim()) return true;
    const q = stockSearch.trim().toLowerCase();
    return (
      item.name.toLowerCase().includes(q) ||
      item.code.toLowerCase().includes(q) ||
      (item.supplier || "").toLowerCase().includes(q) ||
      (item.warehouseLocation || "").toLowerCase().includes(q) ||
      (item.lotNo || "").toLowerCase().includes(q)
    );
  });

  const filteredPurchases = purchases.filter((po) => {
    if (purchaseStatusFilter === "OPEN") {
      if (po.status === "Mal Kabul Yapıldı" || po.status === "Kalite Red") return false;
    } else if (purchaseStatusFilter !== "ALL" && po.status !== purchaseStatusFilter) {
      return false;
    }
    if (!purchaseSearch.trim()) return true;
    const q = purchaseSearch.trim().toLowerCase();
    return (
      po.id.toLowerCase().includes(q) ||
      po.materialName.toLowerCase().includes(q) ||
      (po.supplier || "").toLowerCase().includes(q) ||
      (po.lotNo || "").toLowerCase().includes(q)
    );
  });

  const handleSelectStockForPurchase = (stockId: string) => {
    const matched = inventory.find((i) => i.id === stockId);
    if (!matched) {
      setNewPurchase((prev) => ({ ...prev, stockItemId: "" }));
      return;
    }
    setNewPurchase((prev) => ({
      ...prev,
      stockItemId: matched.id,
      materialName: matched.name,
      category: matched.category,
      supplier: matched.supplier || prev.supplier,
      unit: matched.unit,
      unitPrice: matched.unitCost ? String(matched.unitCost) : prev.unitPrice,
    }));
  };

  const handleAddPurchaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(newPurchase.qty);
    const unitPrice = Number(newPurchase.unitPrice) || 0;
    if (!newPurchase.materialName.trim() || !newPurchase.supplier.trim() || !qty || qty <= 0) {
      toast.error("Malzeme adı, tedarikçi firma ve sipariş miktarı zorunludur.");
      return;
    }
    const created = addAdminPurchase({
      materialName: newPurchase.materialName.trim(),
      category: newPurchase.category,
      supplier: newPurchase.supplier.trim(),
      qty,
      unit: newPurchase.unit,
      unitPrice,
      totalAmount: qty * unitPrice,
      expectedDate: newPurchase.expectedDate || new Date().toISOString().slice(0, 10),
      status: newPurchase.status,
      lotNo: newPurchase.lotNo.trim() || generateUniqueId("LOT"),
      requestedBy: activeRole,
    });
    toast.success(
      `${created.id} malzeme siparişi kaydedildi (${created.qty} ${created.unit} • ₺${created.totalAmount.toLocaleString("tr-TR")}).`
    );
    setNewPurchase({
      ...newPurchase,
      stockItemId: "",
      materialName: "",
      supplier: "",
      qty: "",
      unitPrice: "",
      lotNo: "",
    });
  };

  const handleQuickPurchaseFromCritical = (item: InventoryItem) => {
    const suggestedQty = Math.max(1, item.minStockLevel * 2 - item.availableQty);
    setNewPurchase({
      stockItemId: item.id,
      materialName: item.name,
      category: item.category,
      supplier: item.supplier || "",
      qty: String(suggestedQty),
      unit: item.unit,
      unitPrice: item.unitCost ? String(item.unitCost) : "",
      expectedDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      status: "Sipariş Verildi",
      lotNo: "",
    });
    setSubTab("purchasing");
    toast.info(`"${item.name}" için sipariş formu ön dolduruldu; bilgileri onaylayıp kaydedebilirsiniz.`);
  };

  const handleReceivePurchase = (po: PurchaseOrderItem) => {
    updateAdminPurchase(po.id, { status: "Mal Kabul Yapıldı" });
    const matchStock = inventory.find(
      (i) => i.name.trim().toLowerCase() === po.materialName.trim().toLowerCase()
    );
    if (matchStock) {
      const res = updateAdminInventory(
        matchStock.id,
        {
          availableQty: matchStock.availableQty + po.qty,
          unitCost: po.unitPrice > 0 ? po.unitPrice : matchStock.unitCost,
        },
        `Malzeme siparişi teslim alındı (${po.id}: +${po.qty} ${po.unit})`
      );
      if (!res.ok) {
        toast.warning(`${po.id} teslim alındı fakat stok artışı için yetki gerekiyor: ${res.error}`);
        return;
      }
      toast.success(`${po.id} mal kabulü yapıldı ve "${matchStock.name}" stoğu +${po.qty} ${po.unit} artırıldı.`);
    } else {
      const createdInv = addAdminInventory({
        code: generateUniqueId("STOK"),
        name: po.materialName,
        category: INVENTORY_CATEGORIES.includes(po.category as InventoryItem["category"])
          ? (po.category as InventoryItem["category"])
          : "Güvenlik & Yedek Parça",
        specification: "-",
        dimensions: "-",
        supplier: po.supplier,
        warehouseLocation: "Merkez Depo / Adana",
        lotNo: po.lotNo || generateUniqueId("LOT"),
        unit: INVENTORY_UNITS.includes(po.unit as InventoryItem["unit"])
          ? (po.unit as InventoryItem["unit"])
          : "Adet",
        availableQty: po.qty,
        reservedQty: 0,
        quarantineQty: 0,
        damagedQty: 0,
        minStockLevel: Math.max(1, Math.floor(po.qty / 2)),
        unitCost: po.unitPrice || 0,
      });
      if (!createdInv) {
        toast.warning(`${po.id} mal kabulü kaydedildi ancak yeni stok kartı açma yetkiniz yok.`);
        return;
      }
      toast.success(
        `${po.id} mal kabulü yapıldı ve yeni stok kartı (${createdInv.name}) depoya işlendi.`
      );
    }
  };

  const handleRecordSupplierCashPayment = (po: PurchaseOrderItem, accountName: "Merkez Nakit Kasa" | "İş Bankası Ticari Hesap") => {
    if (po.invoiceMatched) {
      toast.info("Bu siparişin ödemesi zaten kasa/banka defterine işlenmiş.");
      return;
    }
    addAdminCashLedgerEntry({
      type: "out",
      accountName,
      category: "Malzeme Siparişi / Tedarikçi Ödemesi",
      counterparty: po.supplier,
      amount: po.totalAmount || 0,
      referenceNo: po.id,
      description: `${po.materialName} (${po.qty} ${po.unit}) malzeme siparişi ödemesi`,
    });
    updateAdminPurchase(po.id, { invoiceMatched: true });
    toast.success(`${po.id} ödemesi (₺${(po.totalAmount || 0).toLocaleString("tr-TR")}) ${accountName} hesabından düşüldü.`);
  };

  return (
    <div className="space-y-6">
      {/* Top 4 Real-Data Stock & Purchasing KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => {
            setSubTab("stock");
            setOnlyCriticalStock(false);
          }}
          className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-sky-500/50 text-left transition-all"
        >
          <div className="text-[11px] text-slate-400 uppercase font-bold flex items-center gap-1.5">
            <Warehouse className="h-3.5 w-3.5 text-sky-400" />
            Stok Kalemi &amp; Envanter Değeri
          </div>
          <div className="text-2xl font-black text-sky-400 font-mono mt-1">
            {inventory.length} Kalem
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Toplam Değer: ₺{totalStockValue.toLocaleString("tr-TR")}
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setSubTab("stock");
            setOnlyCriticalStock(true);
          }}
          className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-rose-500/50 text-left transition-all"
        >
          <div className="text-[11px] text-slate-400 uppercase font-bold flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
            Kritik Stok Uyarısı
          </div>
          <div
            className={`text-2xl font-black font-mono mt-1 ${
              criticalItems.length > 0 ? "text-rose-400" : "text-emerald-400"
            }`}
          >
            {criticalItems.length} Kalem
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Alt limitin altındaki parçalar
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setSubTab("purchasing");
            setPurchaseStatusFilter("OPEN");
          }}
          className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 text-left transition-all"
        >
          <div className="text-[11px] text-slate-400 uppercase font-bold flex items-center gap-1.5">
            <ShoppingCart className="h-3.5 w-3.5 text-amber-400" />
            Açık Malzeme Siparişleri
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono mt-1">
            {openPurchases.length} Sipariş
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Açık Tutar: ₺{openPurchasesTotal.toLocaleString("tr-TR")}
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setSubTab("purchasing");
            setPurchaseStatusFilter("Mal Kabul Yapıldı");
          }}
          className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 text-left transition-all"
        >
          <div className="text-[11px] text-slate-400 uppercase font-bold flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            Teslim Alınan Siparişler
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono mt-1">
            {receivedPurchases.length} Sipariş
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Toplam Alım: ₺{receivedPurchasesTotal.toLocaleString("tr-TR")}
          </div>
        </button>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 p-3 rounded-2xl">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab("stock")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
              subTab === "stock"
                ? "bg-sky-600 text-white"
                : "bg-slate-800 text-slate-300"
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            1. Stok Durumu &amp; Depo ({inventory.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("purchasing")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
              subTab === "purchasing"
                ? "bg-sky-600 text-white"
                : "bg-slate-800 text-slate-300"
            }`}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            2. Malzeme Siparişleri &amp; Mal Kabul ({purchases.length})
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 1. STOK DURUMU & DEPO */}
      {/* ===================================================================== */}
      {subTab === "stock" && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newStock.name.trim()) {
                toast.error("Lütfen malzeme / yedek parça adını giriniz.");
                return;
              }
              const createdInv = addAdminInventory({
                code: newStock.code.trim() || generateUniqueId("STOK"),
                name: newStock.name.trim(),
                category: newStock.category,
                specification: newStock.specification.trim() || "-",
                dimensions: newStock.dimensions.trim() || "-",
                supplier: newStock.supplier.trim() || "-",
                warehouseLocation: newStock.warehouseLocation.trim() || "Merkez Depo",
                lotNo: newStock.lotNo.trim() || generateUniqueId("LOT"),
                unit: newStock.unit,
                availableQty: Math.max(0, Number(newStock.availableQty) || 0),
                reservedQty: 0,
                quarantineQty: 0,
                damagedQty: 0,
                minStockLevel: Math.max(0, Number(newStock.minStockLevel) || 0),
                unitCost: Math.max(0, Number(newStock.unitCost) || 0),
              });
              if (!createdInv) {
                toast.error("YETKİ ENGELİ: Yeni stok kartı açma yetkiniz bulunmamaktadır.");
                return;
              }
              toast.success("Yeni asansör stok kartı depoya eklendi.");
              setNewStock({
                ...newStock,
                code: "",
                name: "",
                specification: "",
                dimensions: "",
                supplier: "",
                warehouseLocation: "",
                lotNo: "",
                availableQty: "",
                minStockLevel: "",
                unitCost: "",
              });
            }}
            className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4"
          >
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-sky-400" />
              Yeni Gerçek Stok Kartı Aç (Asansör Parça / Ekipman)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
              <input
                type="text"
                placeholder="Parça / Malzeme Adı (Örn: 630 kg Dişlisiz Motor) *"
                value={newStock.name}
                onChange={(e) => setNewStock({ ...newStock, name: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white lg:col-span-2"
              />
              <select
                value={newStock.category}
                onChange={(e) =>
                  setNewStock({ ...newStock, category: e.target.value as InventoryItem["category"] })
                }
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
              >
                {INVENTORY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Stok Kodu (Boşsa STOK-...)"
                value={newStock.code}
                onChange={(e) => setNewStock({ ...newStock, code: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
              />
              <input
                type="text"
                placeholder="Marka / Teknik Özellik (Örn: VVVF 7.5 kW)"
                value={newStock.dimensions}
                onChange={(e) => setNewStock({ ...newStock, dimensions: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />
              <input
                type="text"
                placeholder="Tedarikçi Firma"
                value={newStock.supplier}
                onChange={(e) => setNewStock({ ...newStock, supplier: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />
              <input
                type="text"
                placeholder="Depo / Raf Konumu (Örn: A-04)"
                value={newStock.warehouseLocation}
                onChange={(e) => setNewStock({ ...newStock, warehouseLocation: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  min="0"
                  placeholder="Miktar *"
                  value={newStock.availableQty}
                  onChange={(e) => setNewStock({ ...newStock, availableQty: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                />
                <select
                  value={newStock.unit}
                  onChange={(e) =>
                    setNewStock({ ...newStock, unit: e.target.value as InventoryItem["unit"] })
                  }
                  className="px-2.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                >
                  {INVENTORY_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="0"
                  placeholder="Min Kritik"
                  value={newStock.minStockLevel}
                  onChange={(e) => setNewStock({ ...newStock, minStockLevel: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Birim ₺"
                  value={newStock.unitCost}
                  onChange={(e) => setNewStock({ ...newStock, unitCost: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                />
              </div>
              <Button
                type="submit"
                className="bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl"
              >
                <Plus className="h-4 w-4 mr-1" />
                Stok Kartı Ekle
              </Button>
            </div>
          </form>

          {/* Search & Category Filter */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
              <div className="relative flex-1 max-w-xs">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  placeholder="Kod, parça adı, tedarikçi veya raf ara..."
                  value={stockSearch}
                  onChange={(e) => setStockSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>
              <select
                value={stockCategoryFilter}
                onChange={(e) => setStockCategoryFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
              >
                <option value="ALL">Tüm Kategoriler</option>
                {INVENTORY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => setOnlyCriticalStock(!onlyCriticalStock)}
              className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 border ${
                onlyCriticalStock
                  ? "bg-rose-600 text-white border-rose-500"
                  : "bg-slate-800 text-slate-300 border-slate-700"
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              Sadece Kritik Stoklar ({criticalItems.length})
            </button>
          </div>

          {/* Inventory Table */}
          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] font-mono uppercase text-slate-400 bg-slate-950/60">
                    <th className="py-3.5 px-4">Kod &amp; Kategori</th>
                    <th className="py-3.5 px-4">Parça Adı, Özellik &amp; Depo</th>
                    <th className="py-3.5 px-4">Mevcut Stok</th>
                    <th className="py-3.5 px-4">Rezerve</th>
                    <th className="py-3.5 px-4">Birim Maliyet</th>
                    <th className="py-3.5 px-4">Kritik Durum</th>
                    <th className="py-3.5 px-4 text-right">Hızlı Stok &amp; Sipariş</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {filteredInventory.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-500">
                        {inventory.length === 0
                          ? "Depoda henüz kayıtlı gerçek stok kartı bulunmuyor. Yukarıdaki formdan asansör yedek parça ve malzemelerinizi ekleyebilirsiniz."
                          : "Seçili arama/filtreye uygun stok kaydı bulunamadı."}
                      </td>
                    </tr>
                  ) : (
                    filteredInventory.map((item) => {
                      const isCritical = item.availableQty < item.minStockLevel;
                      return (
                        <tr key={item.id} className="hover:bg-slate-800/40">
                          <td className="py-3.5 px-4">
                            <div className="font-mono font-bold text-sky-400">{item.code}</div>
                            <div className="text-[11px] text-slate-400">{item.category}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white">{item.name}</div>
                            <div className="text-[11px] text-slate-400">
                              {item.dimensions !== "-" ? `${item.dimensions} • ` : ""}
                              {item.warehouseLocation}
                              {item.supplier && item.supplier !== "-" ? ` • ${item.supplier}` : ""}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono font-black text-emerald-400 text-sm">
                            {item.availableQty} {item.unit}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-sky-300">
                            {item.reservedQty} {item.unit}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-slate-200">
                            ₺{(Number(item.unitCost) || 0).toLocaleString("tr-TR")}
                          </td>
                          <td className="py-3.5 px-4">
                            {isCritical ? (
                              <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/40 text-[10px] font-bold">
                                Kritik (&lt;{item.minStockLevel})
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-bold">
                                Yeterli (Min: {item.minStockLevel})
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex flex-wrap items-center justify-end gap-1">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  const res = updateAdminInventory(
                                    item.id,
                                    { availableQty: Math.max(0, item.availableQty - 1) },
                                    `Saha çıkışı / stok düşüşü (-1 ${item.unit})`
                                  );
                                  if (!res.ok) toast.error(res.error);
                                  else toast.success(`${item.name} stoğundan 1 ${item.unit} düşüldü.`);
                                }}
                                className="h-7 px-2 border-slate-700 text-rose-400 text-xs font-mono"
                              >
                                -1
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  const res = updateAdminInventory(
                                    item.id,
                                    { availableQty: item.availableQty + 1 },
                                    `Depo girişi (+1 ${item.unit})`
                                  );
                                  if (!res.ok) toast.error(res.error);
                                  else toast.success(`${item.name} stoğu +1 ${item.unit} artırıldı.`);
                                }}
                                className="h-7 px-2 border-slate-700 text-emerald-400 text-xs font-mono"
                              >
                                +1
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  const res = updateAdminInventory(
                                    item.id,
                                    { availableQty: item.availableQty + 10 },
                                    `Toplu depo girişi (+10 ${item.unit})`
                                  );
                                  if (!res.ok) toast.error(res.error);
                                  else toast.success(`${item.name} stoğu +10 ${item.unit} artırıldı.`);
                                }}
                                className="h-7 px-2 border-slate-700 text-xs font-mono"
                              >
                                +10
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  if (item.availableQty < 1) {
                                    toast.error("Rezerve edilecek kullanılabilir stok kalmadı.");
                                    return;
                                  }
                                  const res = updateAdminInventory(
                                    item.id,
                                    {
                                      availableQty: item.availableQty - 1,
                                      reservedQty: item.reservedQty + 1,
                                    },
                                    `Montaj/projeye 1 ${item.unit} rezervasyon`
                                  );
                                  if (!res.ok) toast.error(res.error);
                                  else toast.success(`${item.name} için 1 ${item.unit} rezerve edildi.`);
                                }}
                                className="h-7 px-2 border-slate-700 text-sky-400 text-xs"
                              >
                                Rezerve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleQuickPurchaseFromCritical(item)}
                                className="h-7 px-2 border-slate-700 text-amber-400 text-xs"
                                title="Bu parça için malzeme siparişi oluştur"
                              >
                                Sipariş Ver
                              </Button>
                              <button
                                type="button"
                                onClick={() => {
                                  const res = deleteAdminInventory(item.id);
                                  if (!res.ok) toast.error(res.error);
                                  else toast.success(`"${item.name}" stok kartı silindi.`);
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400"
                                title="Stok Kartını Sil"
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
      {/* 2. MALZEME SİPARİŞLERİ & TEDARİK TAKİBİ */}
      {/* ===================================================================== */}
      {subTab === "purchasing" && (
        <div className="space-y-6">
          {/* Direct New Purchase Order Form */}
          <form
            onSubmit={handleAddPurchaseSubmit}
            className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-amber-400" />
                Yeni Malzeme Siparişi Oluştur (Tedarik &amp; Şantiye Alımı)
              </h3>
              {Number(newPurchase.qty) > 0 && Number(newPurchase.unitPrice) > 0 && (
                <span className="text-xs font-mono font-bold text-emerald-400">
                  Toplam Tutar: ₺
                  {(Number(newPurchase.qty) * Number(newPurchase.unitPrice)).toLocaleString("tr-TR")}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
              {inventory.length > 0 && (
                <select
                  value={newPurchase.stockItemId}
                  onChange={(e) => handleSelectStockForPurchase(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white lg:col-span-2"
                >
                  <option value="">-- Mevcut Stok Kartından Seç (Opsiyonel) --</option>
                  {inventory.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.code} — {i.name} (Mevcut: {i.availableQty} {i.unit})
                    </option>
                  ))}
                </select>
              )}
              <input
                type="text"
                placeholder="Sipariş Edilen Malzeme / Parça Adı *"
                value={newPurchase.materialName}
                onChange={(e) => setNewPurchase({ ...newPurchase, materialName: e.target.value })}
                className={`px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white ${
                  inventory.length > 0 ? "" : "lg:col-span-2"
                }`}
              />
              <input
                type="text"
                placeholder="Tedarikçi Firma Adı *"
                value={newPurchase.supplier}
                onChange={(e) => setNewPurchase({ ...newPurchase, supplier: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />
              <select
                value={newPurchase.category}
                onChange={(e) =>
                  setNewPurchase({
                    ...newPurchase,
                    category: e.target.value as InventoryItem["category"],
                  })
                }
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
              >
                {INVENTORY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <div className="flex gap-2">
                <input
                  type="number"
                  min="1"
                  placeholder="Miktar *"
                  value={newPurchase.qty}
                  onChange={(e) => setNewPurchase({ ...newPurchase, qty: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                />
                <select
                  value={newPurchase.unit}
                  onChange={(e) =>
                    setNewPurchase({
                      ...newPurchase,
                      unit: e.target.value as InventoryItem["unit"],
                    })
                  }
                  className="px-2.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                >
                  {INVENTORY_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="number"
                min="0"
                placeholder="Birim Fiyat (₺)"
                value={newPurchase.unitPrice}
                onChange={(e) => setNewPurchase({ ...newPurchase, unitPrice: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
              />
              <input
                type="date"
                value={newPurchase.expectedDate}
                onChange={(e) => setNewPurchase({ ...newPurchase, expectedDate: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
              />
              <select
                value={newPurchase.status}
                onChange={(e) =>
                  setNewPurchase({
                    ...newPurchase,
                    status: e.target.value as PurchaseOrderItem["status"],
                  })
                }
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
              >
                <option value="Talep Açıldı">Talep Açıldı</option>
                <option value="Onaylandı">Onaylandı</option>
                <option value="Sipariş Verildi">Sipariş Verildi</option>
              </select>
              <Button
                type="submit"
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl"
              >
                <Plus className="h-4 w-4 mr-1" />
                Siparişi Kaydet
              </Button>
            </div>
          </form>

          {/* Search & Filter */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="relative flex-1 max-w-sm">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                placeholder="Sipariş no, malzeme veya tedarikçi ara..."
                value={purchaseSearch}
                onChange={(e) => setPurchaseSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "ALL", label: "Tümü" },
                { id: "OPEN", label: "Açık Siparişler" },
                { id: "Mal Kabul Yapıldı", label: "Teslim Alınan" },
                { id: "Kalite Red", label: "İptal / Red" },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setPurchaseStatusFilter(st.id)}
                  className={`px-3 py-1.5 rounded-xl font-bold ${
                    purchaseStatusFilter === st.id
                      ? "bg-sky-600 text-white"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Purchases Table */}
          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] font-mono uppercase text-slate-400 bg-slate-950/60">
                    <th className="py-3.5 px-4">Sipariş No &amp; Lot</th>
                    <th className="py-3.5 px-4">Malzeme &amp; Tedarikçi</th>
                    <th className="py-3.5 px-4">Miktar &amp; Toplam Tutar</th>
                    <th className="py-3.5 px-4">Beklenen Termin</th>
                    <th className="py-3.5 px-4">Durum</th>
                    <th className="py-3.5 px-4 text-right">Mal Kabul &amp; Ödeme</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {filteredPurchases.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-500">
                        Henüz kayıtlı malzeme siparişi bulunmuyor. Yukarıdaki formdan yeni tedarik siparişi oluşturabilirsiniz.
                      </td>
                    </tr>
                  ) : (
                    filteredPurchases.map((po) => (
                      <tr key={po.id} className="hover:bg-slate-800/40">
                        <td className="py-3.5 px-4 font-mono">
                          <div className="font-bold text-sky-400">{po.id}</div>
                          <div className="text-[10px] text-slate-400">
                            {po.lotNo || "-"} • {po.date}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white">{po.materialName}</div>
                          <div className="text-[11px] text-slate-400">
                            {po.supplier} • {po.category}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono">
                          <div>
                            {po.qty} {po.unit}
                          </div>
                          <div className="font-bold text-emerald-400">
                            ₺{(Number(po.totalAmount) || 0).toLocaleString("tr-TR")}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-200">{po.expectedDate}</td>
                        <td className="py-3.5 px-4">
                          <select
                            value={po.status}
                            disabled={po.status === "Mal Kabul Yapıldı"}
                            onChange={(e) =>
                              updateAdminPurchase(po.id, {
                                status: e.target.value as PurchaseOrderItem["status"],
                              })
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white disabled:opacity-70"
                          >
                            <option value="Talep Açıldı">Talep Açıldı</option>
                            <option value="Onaylandı">Onaylandı</option>
                            <option value="Sipariş Verildi">Sipariş Verildi</option>
                            <option value="Mal Kabul Yapıldı">Mal Kabul Yapıldı</option>
                            <option value="Kalite Red">Kalite Red / İptal</option>
                          </select>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            {po.status !== "Mal Kabul Yapıldı" && po.status !== "Kalite Red" ? (
                              <Button
                                size="sm"
                                onClick={() => handleReceivePurchase(po)}
                                className="h-8 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                                Mal Kabul &amp; Stoğa Al
                              </Button>
                            ) : po.status === "Mal Kabul Yapıldı" ? (
                              <span className="text-emerald-400 font-bold text-xs">✓ Stoğa Alındı</span>
                            ) : null}
                            {!po.invoiceMatched && po.totalAmount > 0 && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  handleRecordSupplierCashPayment(po, "Merkez Nakit Kasa")
                                }
                                className="h-8 border-slate-700 text-amber-400 text-xs"
                                title="Bu sipariş tutarını Merkez Nakit Kasa çıkışına işle"
                              >
                                Kasadan Öde
                              </Button>
                            )}
                            {po.invoiceMatched && (
                              <span className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-400 text-[10px] font-bold">
                                Ödendi
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                const res = deleteAdminPurchase(po.id);
                                if (!res.ok) toast.error(res.error);
                                else toast.success(`${po.id} siparişi silindi.`);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400"
                              title="Siparişi Sil"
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
    </div>
  );
};
