import { useState } from "react";
import {
  Activity,
  ArrowRight,
  CheckCheck,
  Download,
  Edit2,
  FileText,
  Globe,
  Inbox,
  Mail,
  MessageSquare,
  PhoneCall,
  Plus,
  Printer,
  Trash2,
  Wallet,
  Package,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ApartmentElevatorRecord,
  CashLedgerItem,
  CheckInstrumentItem,
  ContactMessage,
  InventoryItem,
  MaintenanceLogItem,
  PurchaseOrderItem,
  QuoteItem,
  StaffPaymentItem,
  deleteAdminMessage,
  markMessageAsRead,
} from "@/lib/adminStorage";
import type { VisitorTelemetryStats } from "@/lib/analytics";
import { maskPiiText, printProposalDocument } from "./PrintHelpers";
import type { PrefillCustomerInfo } from "./QuoteConfiguratorModal";
import { STATUS_LABELS, formatWhatsAppUrl } from "./adminUiHelpers";

interface ControlCenterModuleViewProps {
  quotes: QuoteItem[];
  messages: ContactMessage[];
  telemetry: VisitorTelemetryStats;
  checks?: CheckInstrumentItem[];
  cashLedger?: CashLedgerItem[];
  staffPayments?: StaffPaymentItem[];
  inventory?: InventoryItem[];
  purchases?: PurchaseOrderItem[];
  apartments?: ApartmentElevatorRecord[];
  maintenanceLogs?: MaintenanceLogItem[];
  maskPii: boolean;
  onOpenNewQuote: (prefill?: PrefillCustomerInfo) => void;
  onOpenQuoteEdit: (quote: QuoteItem) => void;
  onNavigateModule: (moduleId: string) => void;
  onReplyViaMail: (msg: ContactMessage) => void;
  onNavigateQuotesWithFilter: (statusFilter: string) => void;
  onExportCsv: () => void;
}

/**
 * Module 1 (Streamlined): Live Operations, Finance, Payroll, Stock & Apartment Maintenance Summary.
 */
export function ControlCenterModuleView({
  quotes,
  messages,
  telemetry,
  checks = [],
  cashLedger = [],
  staffPayments = [],
  inventory = [],
  purchases = [],
  apartments = [],
  maintenanceLogs = [],
  maskPii,
  onOpenNewQuote,
  onOpenQuoteEdit,
  onNavigateModule,
  onReplyViaMail,
  onNavigateQuotesWithFilter,
  onExportCsv,
}: ControlCenterModuleViewProps) {
  const [msgFilter, setMsgFilter] = useState<"all" | "unread">("all");
  const [quoteFilter, setQuoteFilter] = useState<"all" | "pending" | "active" | "done">("all");

  const unreadMessages = messages.filter((m) => !m.isRead);
  const displayedMessages = msgFilter === "unread" ? unreadMessages : messages;

  const newLeadQuotes = quotes.filter((q) => q.status === "new" || q.status === "in_review");
  const quotedWaitingQuotes = quotes.filter((q) => q.status === "quoted");
  const approvedQuotes = quotes.filter((q) => q.status === "approved");
  const completedQuotes = quotes.filter((q) => q.status === "completed");

  const filteredQuotes = quotes.filter((q) => {
    if (quoteFilter === "pending") {
      return q.status === "new" || q.status === "in_review" || q.status === "quoted";
    }
    if (quoteFilter === "active") return q.status === "approved";
    if (quoteFilter === "done") return q.status === "completed";
    return true;
  });

  return (
    <div className="space-y-6">
      {/* 1. HIZLI ERİŞİM KARTLARI (SADE 4 AKSIYON) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => setMsgFilter(msgFilter === "unread" ? "all" : "unread")}
          className="p-4 rounded-2xl bg-slate-900 border-2 border-slate-700 hover:border-sky-500 text-left flex items-center justify-between gap-3 transition-all"
        >
          <div>
            <div className="text-sm font-extrabold text-white flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-sky-400" />
              <span>İletişim Formu Mesajları</span>
              {unreadMessages.length > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black">
                  {unreadMessages.length} Yeni
                </span>
              )}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Toplam {messages.length} web mesajı &amp; keşif talebi
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-sky-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigateModule("mail")}
          className="p-4 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white text-left flex items-center justify-between gap-3 shadow-lg transition-transform hover:-translate-y-0.5"
        >
          <div>
            <div className="text-sm font-extrabold flex items-center gap-1.5">
              <Mail className="h-4 w-4" />
              <span>info@stilasansor.com.tr (SafirMail)</span>
            </div>
            <div className="text-xs opacity-95 mt-1">
              Gelen kutusunu aç, e-postaları yanıtla
            </div>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onOpenNewQuote()}
          className="p-4 rounded-2xl bg-slate-900 border-2 border-slate-700 hover:border-emerald-500 text-left flex items-center justify-between gap-3 transition-all"
        >
          <div>
            <div className="text-sm font-extrabold text-white flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-emerald-400" />
              <span>Yeni Asansör / Bakım Teklifi</span>
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {quotes.length} kayıtlı teklif • A4 PDF &amp; WhatsApp
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-emerald-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigateModule("seo_geo")}
          className="p-4 rounded-2xl bg-slate-900 border-2 border-slate-700 hover:border-amber-500 text-left flex items-center justify-between gap-3 transition-all"
        >
          <div>
            <div className="text-sm font-extrabold text-white flex items-center gap-1.5">
              <Globe className="h-4 w-4 text-amber-400" />
              <span>SEO, GEO &amp; 6 Şehir Analizi</span>
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Adana • Mersin • Osmaniye • Hatay • Niğde • Kayseri
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-amber-400 shrink-0" />
        </button>
      </div>

      {/* 1B. GERÇEK VERİLİ FİNANS, PERSONEL, STOK/SİPARİŞ & APARTMAN BAKIM ÖZET ŞERİDİ */}
      {(() => {
        const cashBalance = cashLedger.reduce(
          (sum, row) => sum + (row.type === "in" ? row.amount : -row.amount),
          0
        );
        const openChecks = checks.filter(
          (c) =>
            c.status === "Portföyde (Kasada)" ||
            c.status === "Bankada Tahsilde" ||
            c.status === "Tedavülde (Ödeme Bekliyor)"
        );
        const pendingStaff = staffPayments.filter((p) => p.status === "Bekliyor");
        const pendingStaffTotal = pendingStaff.reduce((sum, p) => sum + p.amount, 0);
        const criticalStockCount = inventory.filter(
          (i) => i.availableQty <= i.minStockLevel
        ).length;
        const openOrdersCount = purchases.filter(
          (p) => p.status !== "Mal Kabul Yapıldı" && p.status !== "Kalite Red"
        ).length;
        const activeApartments = apartments.filter((a) => a.contractStatus === "Aktif Sözleşme");
        const todayIso = new Date().toISOString().slice(0, 10);
        const overdueMaint = activeApartments.filter(
          (a) => Boolean(a.nextMaintenanceDate && a.nextMaintenanceDate < todayIso)
        ).length;

        return (
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => onNavigateModule("finance")}
              className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/60 text-left transition-all"
            >
              <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                <span>Nakit &amp; Banka Bakiye</span>
                <Wallet className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="text-xl font-black text-white mt-1.5">
                ₺{cashBalance.toLocaleString("tr-TR")}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                {cashLedger.length} gerçek kasa/banka hareketi
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateModule("finance")}
              className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-sky-500/60 text-left transition-all"
            >
              <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                <span>Çek &amp; Senet Portföyü</span>
                <FileText className="h-4 w-4 text-sky-400" />
              </div>
              <div className="text-xl font-black text-white mt-1.5">
                {openChecks.length} Açık Evrak
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                Toplam {checks.length} çek/senet • Bekleyen personel: ₺
                {pendingStaffTotal.toLocaleString("tr-TR")}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateModule("inventory")}
              className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/60 text-left transition-all"
            >
              <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                <span>Malzeme Siparişi &amp; Stok</span>
                <Package className="h-4 w-4 text-amber-400" />
              </div>
              <div className="text-xl font-black text-white mt-1.5">
                {inventory.length} Kalem / {openOrdersCount} Sipariş
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                {criticalStockCount > 0
                  ? `${criticalStockCount} kritik stok uyarısı`
                  : "Kritik stok uyarısı yok"}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateModule("maintenance")}
              className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-indigo-500/60 text-left transition-all"
            >
              <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                <span>Apartman Asansör Bakım</span>
                <Building2 className="h-4 w-4 text-indigo-400" />
              </div>
              <div className="text-xl font-black text-white mt-1.5">
                {apartments.length} Bina • {maintenanceLogs.length} Kayıt
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                {overdueMaint > 0
                  ? `${overdueMaint} binanın bakımı gecikmiş`
                  : `${activeApartments.length} aktif sözleşme • Tek tuşla PDF`}
              </div>
            </button>
          </div>
        );
      })()}

      {/* 2. ANA PANEL: WEB İLETİŞİM MESAJLARI + SON TEKLİFLER */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* SOL (7 KOLON): WEB SİTESİ İLETİŞİM FORMU & KEŞİF MESAJLARI */}
        <div className="lg:col-span-7 p-5 rounded-3xl bg-slate-900 border-2 border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                <Inbox className="h-4 w-4 text-sky-400" />
                Web İletişim &amp; Keşif Mesajları ({messages.length})
              </h2>
              <p className="text-xs text-slate-400">
                Web sitesindeki iletişim ve keşif formlarından gelen her talep anlık olarak buraya düşer
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMsgFilter("all")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                  msgFilter === "all"
                    ? "bg-sky-600 text-white"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                Tümü ({messages.length})
              </button>
              <button
                type="button"
                onClick={() => setMsgFilter("unread")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                  msgFilter === "unread"
                    ? "bg-rose-600 text-white"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                Okunmamış ({unreadMessages.length})
              </button>
            </div>
          </div>

          <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
            {displayedMessages.length === 0 ? (
              <div className="p-8 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-2">
                <MessageSquare className="h-8 w-8 text-slate-600 mx-auto" />
                <div className="text-sm font-bold text-slate-300">
                  {msgFilter === "unread"
                    ? "Okunmamış yeni web mesajı bulunmuyor."
                    : "Henüz iletişim formundan gelen mesaj bulunmuyor."}
                </div>
                <p className="text-xs text-slate-400">
                  Ziyaretçiler İletişim veya Teklif Robotu formunu doldurduğunda sesli uyarı ile anında burada listelenir.
                </p>
              </div>
            ) : (
              displayedMessages.map((m) => (
                <div
                  key={m.id}
                  className={`p-4 rounded-2xl bg-slate-950 border space-y-2.5 text-xs transition-colors ${
                    !m.isRead ? "border-sky-500/60" : "border-slate-800"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-white">{m.name}</span>
                        {!m.isRead && (
                          <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-black">
                            YENİ
                          </span>
                        )}
                        {m.leadSource && (
                          <span className="px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300 border border-sky-500/30 text-[10px] font-bold">
                            {m.leadSource}
                          </span>
                        )}
                        {m.city && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-200 text-[10px] font-bold">
                            {m.city}
                          </span>
                        )}
                        <span className="font-mono font-bold text-sky-400">
                          {maskPiiText(m.phone, maskPii)}
                        </span>
                        {m.email && (
                          <span className="font-mono text-slate-300">
                            {maskPiiText(m.email, maskPii)}
                          </span>
                        )}
                      </div>
                      <div className="font-bold text-slate-200 mt-1">{m.subject}</div>
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0">{m.date}</span>
                  </div>

                  <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed">
                    {m.message}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-800/80">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {!m.isRead && (
                        <button
                          type="button"
                          onClick={() => markMessageAsRead(m.id)}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs inline-flex items-center gap-1"
                        >
                          <CheckCheck className="h-3.5 w-3.5 text-emerald-400" />
                          <span>Okundu</span>
                        </button>
                      )}
                      {m.email && (
                        <button
                          type="button"
                          onClick={() => {
                            markMessageAsRead(m.id);
                            onReplyViaMail(m);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs inline-flex items-center gap-1.5"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span>SafirMail ile Yanıtla</span>
                        </button>
                      )}
                      <a
                        href={formatWhatsAppUrl(
                          m.phone,
                          `Merhaba ${m.name}, Stil Asansör'e ilettiğiniz "${m.subject}" talebiniz için size ulaşıyoruz.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => markMessageAsRead(m.id)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs inline-flex items-center gap-1.5"
                      >
                        <PhoneCall className="h-3.5 w-3.5" />
                        <span>WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          markMessageAsRead(m.id);
                          onOpenNewQuote({
                            name: m.name,
                            phone: m.phone,
                            siteName: m.subject,
                          });
                        }}
                        className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs inline-flex items-center gap-1"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Teklif Hazırla</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteAdminMessage(m.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500"
                      title="Mesajı Sil"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* SAĞ (5 KOLON): SON TEKLİFLER & BAKIM SÖZLEŞMELERİ */}
        <div className="lg:col-span-5 p-5 rounded-3xl bg-slate-900 border-2 border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <FileText className="h-4 w-4 text-amber-400" />
                Teklifler &amp; Bakımlar ({quotes.length})
              </h3>
              <p className="text-xs text-slate-400">Hızlı düzenle, A4 yazdır veya paylaş</p>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                size="sm"
                variant="outline"
                onClick={() => onNavigateQuotesWithFilter("all")}
                className="h-8 border-slate-700 font-bold text-xs rounded-xl"
              >
                Tümü
              </Button>
              <Button
                size="sm"
                onClick={onExportCsv}
                className="h-8 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs rounded-xl"
              >
                <Download className="h-3.5 w-3.5 mr-1" /> CSV
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: `Tümü (${quotes.length})` },
                { id: "pending", label: `Bekleyen (${newLeadQuotes.length + quotedWaitingQuotes.length})` },
                { id: "active", label: `Onaylı (${approvedQuotes.length})` },
                { id: "done", label: `Tamamlanan (${completedQuotes.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setQuoteFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors ${
                  quoteFilter === tab.id
                    ? "bg-sky-600 text-white"
                    : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="space-y-3 max-h-[430px] overflow-y-auto pr-1">
            {filteredQuotes.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-3">
                <p className="text-xs text-slate-400">Bu filtrede kayıtlı teklif bulunmuyor.</p>
                <Button
                  size="sm"
                  onClick={() => onOpenNewQuote()}
                  className="bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Yeni Teklif Oluştur
                </Button>
              </div>
            ) : (
              filteredQuotes.slice(0, 8).map((q) => {
                const stInfo = STATUS_LABELS[q.status] || STATUS_LABELS.new;
                return (
                  <div
                    key={q.id}
                    className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-extrabold text-sky-400">{q.id}</span>
                        <span className="text-sm font-extrabold text-white">{q.customerName}</span>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${stInfo.badge}`}>
                          {stInfo.label}
                        </span>
                      </div>
                      <span className="font-mono text-base font-black text-emerald-400">
                        ₺{(q.estimatedPrice || 0).toLocaleString("tr-TR")}
                      </span>
                    </div>

                    <div className="text-xs text-slate-300">
                      {q.productType} • {q.dimensions}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => onOpenQuoteEdit(q)}
                        className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs inline-flex items-center gap-1"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        <span>Düzenle</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => printProposalDocument(q)}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs inline-flex items-center gap-1"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        <span>A4 Yazdır</span>
                      </button>
                      <a
                        href={formatWhatsAppUrl(
                          q.phone,
                          `Sayın ${q.customerName}, ${q.id} numaralı Stil Asansör teklifiniz (${q.productType}) toplam ₺${(q.estimatedPrice || 0).toLocaleString("tr-TR")} olarak hazırlanmıştır.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs inline-flex items-center gap-1"
                      >
                        <PhoneCall className="h-3.5 w-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Site Trafik Özeti */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3">
            <div className="text-xs font-extrabold text-sky-400 flex items-center gap-1.5">
              <Activity className="h-4 w-4" /> Web Trafiği
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span>
                Gösterim: <strong className="font-mono text-white">{telemetry.totalPageviews}</strong>
              </span>
              <span>
                Tekil: <strong className="font-mono text-emerald-400">{telemetry.uniqueVisitors}</strong>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
