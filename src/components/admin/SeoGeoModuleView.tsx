import React, { useEffect, useMemo, useState } from "react";
import {
  Globe,
  Search,
  CheckCircle2,
  AlertTriangle,
  Download,
  Bot,
  Activity,
  Phone,
  MessageCircle,
  Calculator,
  FileText,
  Sparkles,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  SEO_KEYWORD_DATABASE,
  detectKeywordCannibalization,
  getKeywordClusterSummary,
  type KeywordClusterCode,
  type KeywordPriority,
  type SearchIntent,
  type SeoKeywordEntry,
} from "@/data/seoKeywordMap";
import { GEO_QUESTIONS_DATABASE } from "@/data/geoQuestionsData";
import { buildSeoKeywordsCsv, escapeCsvCell } from "@/lib/csvExport";
import { migrateLegacyLocalSeoResearch, saveSeoResearch, subscribeSeoResearch } from "@/lib/seoResearchStore";
import { generateUniqueId } from "@/lib/adminStorage";

type SeoTab = "overview" | "keywords" | "technical" | "geo_ai" | "competitors";

interface CompetitorTarget {
  city: string;
  weightPct: number;
  targetFirms: number;
  analyzedFirms: number;
  focusKeywords: string;
  gapOpportunity: string;
  adsStrategy: string;
}

const COMPETITOR_TARGETS: CompetitorTarget[] = [
  {
    city: "Adana",
    weightPct: 35,
    targetFirms: 30,
    analyzedFirms: 0,
    focusKeywords: "adana asansör firmaları, adana asansör bakım, adana asansör servisi, adana asansör montajı, adana asansör tamiri, adana asansör fiyatları",
    gapOpportunity: "Seyhan, Çukurova, Yüreğir, Sarıçam, Ceyhan ve Kozan dahil 15 ilçe bazlı bakım/revizyon rehberleri ve kırmızı etiket kaldırma odaklı landing sayfaları.",
    adsStrategy: "Yerel arama niyeti yüksek bakım/arıza aramalarında call-only + site bağlantısı uzantıları; rakiplerin marka adı kullanılmadan ticari alternatif hedefleme.",
  },
  {
    city: "Mersin",
    weightPct: 25,
    targetFirms: 25,
    analyzedFirms: 0,
    focusKeywords: "mersin asansör firmaları, mersin asansör bakım servisi, tarsus asansör montajı, mezitli asansör",
    gapOpportunity: "Sahil nemine dayanıklı AISI 304 paslanmaz kabin teknik tabloları ve Yenişehir/Mezitli/Tarsus yüksek katlı bina grup kumanda çözümleri.",
    adsStrategy: "Yenişehir, Mezitli, Akdeniz, Toroslar, Tarsus ve Erdemli coğrafi hedeflemesi ile bakım sözleşmesi ve MTOSB yük asansörü reklam grupları.",
  },
  {
    city: "Osmaniye",
    weightPct: 12,
    targetFirms: 15,
    analyzedFirms: 0,
    focusKeywords: "osmaniye asansör firmaları, kadirli asansör bakımı, osmaniye yük asansörü",
    gapOpportunity: "EN 81-77 sismik güvenlikli konut asansörü içerikleri ve Kadirli/Düziçi müteahhitlerine iskan ruhsatına hazır proje sayfaları.",
    adsStrategy: "Merkez, Kadirli ve Düziçi odaklı sıfır montaj ve OSB sanayi yük asansörü teklif kampanyaları.",
  },
  {
    city: "Hatay",
    weightPct: 12,
    targetFirms: 20,
    analyzedFirms: 0,
    focusKeywords: "hatay asansör firmaları, iskenderun asansör montaj, antakya asansör modernizasyon",
    gapOpportunity: "Deprem sonrası asansör ray/halat güvenliği kontrolü, Antakya/İskenderun/Defne yeni konut şantiye çözümleri.",
    adsStrategy: "Müteahhit/şantiye ve modernizasyon odaklı arama terimleri + telefon dönüşüm takibi.",
  },
  {
    city: "Niğde",
    weightPct: 8,
    targetFirms: 15,
    analyzedFirms: 0,
    focusKeywords: "niğde asansör servisi, bor asansör montajı, niğde villa asansörü",
    gapOpportunity: "220V Villa Homelift, Bor Karma OSB yük asansörü ve düşük katlı apartman yeşil etiket revizyon içerikleri.",
    adsStrategy: "Adana–Niğde otoyol güzergahı villa/homelift ve revizyon aramaları.",
  },
  {
    city: "Kayseri",
    weightPct: 8,
    targetFirms: 25,
    analyzedFirms: 0,
    focusKeywords: "kayseri asansör firmaları, talas asansör montajı, kayseri yük asansörü",
    gapOpportunity: "Melikgazi/Kocasinan/Talas çok katlı rezidans grup kumandası ve Kayseri OSB ağır sanayi yük asansörü karşılaştırma içerikleri.",
    adsStrategy: "Ticari B2B sanayi yük asansörü ve yüksek kapasiteli yolcu sistemleri hedeflemesi.",
  },
];

interface CompetitorEntry {
  id: string;
  firmName: string;
  website: string;
  city: string;
  topKeywords: string;
  keywordGapNote: string;
  status: "İncelenecek" | "Analiz Edildi" | "İçerik Açığı Planlandı";
}

type GeoEngine = "ChatGPT" | "Gemini" | "Perplexity" | "Bing Copilot";
type GeoCheckStatus = "Ölçülmedi" | "Doğru Kaynaklandı" | "Kısmi / Eksik Bilgi" | "Görünmedi";

interface GeoVisibilityTestRow {
  id: string;
  prompt: string;
  engine: GeoEngine;
  status: GeoCheckStatus;
  brandMentioned: boolean;
  napAccurate: boolean;
  notes: string;
  testedAt: string;
}


const TECHNICAL_CHECKLIST_ITEMS = [
  {
    title: "Kanonik Domain & HTTPS Yönlendirmesi",
    detail: "https://www.stilasansor.com.tr ana host olarak tanımlı; stilasansor.web.app ve stilasansor.firebaseapp.com trafiği ana domaine yönleniyor.",
    status: "Aktif (Kodda Doğrulandı)",
  },
  {
    title: "301 SEO Alias Yönlendirmeleri (firebase.json + İstemci)",
    detail: "35 eski ve varyant URL (/insan-asansorleri, /bakim, /revizyon, /bolgeler/adana vb.) kalıcı 301 ile hedef URL'lere taşındı.",
    status: "Aktif (35 Kural)",
  },
  {
    title: "Gerçek HTTP 404 Politikası (Soft-404 Temizliği)",
    detail: "firebase.json içindeki '** -> /index.html' kuralı kaldırıldı; bilinmeyen rotalar noindex/canonicalsız dist/404.html döndürüyor.",
    status: "Aktif (Canlı 404)",
  },
  {
    title: "/admin Portalı İndeks Koruması",
    detail: "robots.txt 'Disallow: /admin', X-Robots-Tag: noindex, nofollow, noarchive başlığı ve dist/admin/index.html meta etiketi aktif.",
    status: "Aktif (Korumalı)",
  },
  {
    title: "Görsel Boyut Optimizasyonu & LCP Niteliği",
    detail: "Hero LCP görseline loading='eager' ve fetchPriority='high' eklendi; resmi Stil Asansör logoları stage edildi.",
    status: "Aktif (Optimize)",
  },
  {
    title: "Veri İzolasyonu & Bağımlılık Temizliği",
    detail: "benimyaverim-tr içindeki stilasansor hosting sitesi ve stilasansor_* koleksiyon isimleri diğer uygulamalardan tamamen izole edildi.",
    status: "Uyumlu (İzole)",
  },
  {
    title: "Google Search Console & Bing Doğrulama Kodu",
    detail: "Boş content='' meta etiketleri temizlendi. Gerçek GSC/Bing/Yandex doğrulama anahtarları VITE_GOOGLE_SITE_VERIFICATION ile eklenebilir.",
    status: "Aksiyon Bekliyor",
  },
  {
    title: "TSE HYB & Referans Kurum Doğrulaması",
    detail: "Resmî Stil Asansör iletişim (Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana), +90 (322) 224 16 16, 0544 675 16 51 ve referans kurumlar doğrulandı.",
    status: "Doğrulandı",
  },
];

export const SeoGeoModuleView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SeoTab>("overview");

  // Keyword manager filters
  const [kwSearch, setKwSearch] = useState("");
  const [kwCluster, setKwCluster] = useState<KeywordClusterCode | "ALL">("ALL");
  const [kwIntent, setKwIntent] = useState<SearchIntent | "ALL">("ALL");
  const [kwPriority, setKwPriority] = useState<KeywordPriority | "ALL">("ALL");
  const [kwCity, setKwCity] = useState<string>("ALL");

  // GEO visibility test log (strictly user-recorded, zero pre-seeded mock rows)
  const [geoTests, setGeoTests] = useState<GeoVisibilityTestRow[]>([]);
  const [geoPromptInput, setGeoPromptInput] = useState("");
  const [geoEngineInput, setGeoEngineInput] = useState<GeoEngine>("ChatGPT");
  const [competitors, setCompetitors] = useState<CompetitorEntry[]>([]);

  // Gerçek veriler yalnızca Firestore'dan okunur / yazılır (localStorage kullanılmaz)
  useEffect(() => {
    void migrateLegacyLocalSeoResearch();
    const unsubCompetitors = subscribeSeoResearch<CompetitorEntry>("competitors", setCompetitors, () =>
      toast.error("Rakip kayıtları Firestore'dan okunamadı (yetki veya bağlantı).")
    );
    const unsubGeo = subscribeSeoResearch<GeoVisibilityTestRow>("geo_tests", setGeoTests, () =>
      toast.error("GEO test kayıtları Firestore'dan okunamadı (yetki veya bağlantı).")
    );
    return () => {
      unsubCompetitors();
      unsubGeo();
    };
  }, []);

  const persistResearch = (kind: "competitors" | "geo_tests", items: unknown[]) => {
    saveSeoResearch(kind, items).catch(() => toast.error("Kayıt Firestore'a yazılamadı. Yetkinizi ve bağlantınızı kontrol edin."));
  };
  const [compForm, setCompForm] = useState({
    firmName: "",
    website: "",
    city: "Adana",
    topKeywords: "",
    keywordGapNote: "",
  });

  const handleAddCompetitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compForm.firmName.trim()) {
      toast.error("Rakip firma adı zorunludur.");
      return;
    }
    const next: CompetitorEntry[] = [
      {
        id: generateUniqueId("CMP"),
        firmName: compForm.firmName.trim(),
        website: compForm.website.trim() || "-",
        city: compForm.city,
        topKeywords: compForm.topKeywords.trim() || "Veri bekleniyor",
        keywordGapNote: compForm.keywordGapNote.trim() || "İçerik açığı incelenecek",
        status: "İncelenecek",
      },
      ...competitors,
    ];
    setCompetitors(next);
    persistResearch("competitors", next);
    setCompForm({ firmName: "", website: "", city: "Adana", topKeywords: "", keywordGapNote: "" });
    toast.success("Rakip analiz kaydı eklendi.");
  };

  const handleDeleteCompetitor = (id: string) => {
    const next = competitors.filter((c) => c.id !== id);
    setCompetitors(next);
    persistResearch("competitors", next);
  };

  const cannibalizationFindings = useMemo(() => detectKeywordCannibalization(), []);
  const clusterSummaries = useMemo(() => getKeywordClusterSummary(), []);

  const distinctCities = useMemo(() => {
    const set = new Set(SEO_KEYWORD_DATABASE.map((k) => k.targetCity));
    return Array.from(set).sort();
  }, []);

  const filteredKeywords = useMemo<SeoKeywordEntry[]>(() => {
    const q = kwSearch.trim().toLowerCase();
    return SEO_KEYWORD_DATABASE.filter((entry) => {
      if (kwCluster !== "ALL" && entry.cluster !== kwCluster) return false;
      if (kwIntent !== "ALL" && entry.intent !== kwIntent) return false;
      if (kwPriority !== "ALL" && entry.priority !== kwPriority) return false;
      if (kwCity !== "ALL" && entry.targetCity !== kwCity) return false;
      if (!q) return true;
      return (
        entry.keyword.toLowerCase().includes(q) ||
        entry.targetLandingPage.toLowerCase().includes(q) ||
        entry.targetDistrict.toLowerCase().includes(q) ||
        entry.id.toLowerCase().includes(q)
      );
    });
  }, [kwSearch, kwCluster, kwIntent, kwPriority, kwCity]);

  const handleDownloadKeywordsCsv = () => {
    const csv = buildSeoKeywordsCsv(filteredKeywords);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stilasansor_seo_anahtar_kelimeler_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`${filteredKeywords.length} anahtar kelime güvenli CSV olarak indirildi.`);
  };

  const handleUpdateGeoRow = (id: string, patch: Partial<GeoVisibilityTestRow>) => {
    const next = geoTests.map((row) =>
      row.id === id
        ? {
            ...row,
            ...patch,
            testedAt: new Date().toLocaleDateString("tr-TR"),
          }
        : row
    );
    setGeoTests(next);
    persistResearch("geo_tests", next);
  };

  const handleAddGeoTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!geoPromptInput.trim()) {
      toast.error("Test edilecek arama sorgusunu giriniz.");
      return;
    }
    const created: GeoVisibilityTestRow = {
      id: generateUniqueId("GEO"),
      prompt: geoPromptInput.trim(),
      engine: geoEngineInput,
      status: "Ölçülmedi",
      brandMentioned: false,
      napAccurate: false,
      notes: "",
      testedAt: new Date().toLocaleDateString("tr-TR"),
    };
    const next = [created, ...geoTests];
    setGeoTests(next);
    persistResearch("geo_tests", next);
    setGeoPromptInput("");
    toast.success("Gerçek GEO gözlem kaydı eklendi.");
  };

  const handleDeleteGeoRow = (id: string) => {
    const next = geoTests.filter((r) => r.id !== id);
    setGeoTests(next);
    persistResearch("geo_tests", next);
  };

  const handleExportGeoCsv = () => {
    const headers = [
      "Test ID",
      "Motor",
      "Test Sorgusu",
      "Durum",
      "Stil Asansor Atifi Var",
      "NAP (Adres/Tel) Dogru",
      "Test Tarihi",
      "Operator Notu",
    ];
    const rows = geoTests.map((r) =>
      [
        r.id,
        r.engine,
        r.prompt,
        r.status,
        r.brandMentioned ? "EVET" : "HAYIR",
        r.napAccurate ? "EVET" : "HAYIR",
        r.testedAt,
        r.notes,
      ]
        .map(escapeCsvCell)
        .join(",")
    );
    const csv = "\uFEFF" + [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stilasansor_geo_ai_gorunurluk_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("GEO (AI Arama) test kaydı CSV olarak indirildi.");
  };


  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-sky-400 font-bold mb-1">
            <Globe className="h-3.5 w-3.5" />
            SEO + GEO + Yerel Arama &amp; CRO Yönetim Merkezi
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            Organik Görünürlük, {SEO_KEYWORD_DATABASE.length} Anahtar Kelime ve Dönüşüm İzleme
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-3xl">
            Dış Google Search Console / SERP verileri bağlanana kadar dış metrikler şeffaf biçimde{" "}
            <strong className="text-amber-300">&ldquo;Veri bekleniyor&rdquo;</strong> olarak gösterilir; ziyaretçi ve CRO dönüşüm sayıları yalnızca KVKK çerez onayı verildiğinde cihaz bazlı ölçülür.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm" className="border-slate-700 text-slate-200 hover:text-white text-xs">
              <ExternalLink className="h-3.5 w-3.5 mr-1.5" /> sitemap.xml
            </Button>
          </a>
          <a href="/llms.txt" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm" className="border-slate-700 text-slate-200 hover:text-white text-xs">
              <Bot className="h-3.5 w-3.5 mr-1.5" /> llms.txt
            </Button>
          </a>
          <Button
            size="sm"
            onClick={handleDownloadKeywordsCsv}
            className="bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs"
          >
            <Download className="h-3.5 w-3.5 mr-1.5" />
            Anahtar Kelime CSV ({filteredKeywords.length})
          </Button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 bg-slate-900/70 p-2 rounded-2xl border border-slate-800">
        {[
          { id: "overview" as const, label: "Genel Bakış & 6 Şehir Ağırlığı", icon: Activity },
          { id: "keywords" as const, label: `Anahtar Kelimeler (${SEO_KEYWORD_DATABASE.length})`, icon: Search },
          { id: "technical" as const, label: "Teknik SEO & QA Listesi", icon: CheckCircle2 },
          { id: "geo_ai" as const, label: `GEO (AI Arama) & ${GEO_QUESTIONS_DATABASE.length} Soru`, icon: Sparkles },
          { id: "competitors" as const, label: `Rakip Analizi & Gap (${competitors.length}/130)`, icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                active
                  ? "bg-sky-600 text-white shadow-md"
                  : "text-slate-300 hover:text-white hover:bg-slate-800"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & CRO */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
              <div className="text-[11px] font-mono uppercase text-slate-400 font-bold">Prerender Rotalar</div>
              <div className="text-3xl font-extrabold text-white mt-1">29 + 2</div>
              <div className="text-xs text-emerald-400 mt-1 font-medium">
                29 kamusal sayfa + /admin (noindex) + /404
              </div>
            </div>
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
              <div className="text-[11px] font-mono uppercase text-slate-400 font-bold">Anahtar Kelime Havuzu</div>
              <div className="text-3xl font-extrabold text-sky-400 mt-1">{SEO_KEYWORD_DATABASE.length}</div>
              <div className="text-xs text-slate-400 mt-1">
                Yamyamlaşma (Cannibalization):{" "}
                <strong className={cannibalizationFindings.length === 0 ? "text-emerald-400" : "text-amber-400"}>
                  {cannibalizationFindings.length}
                </strong>
              </div>
            </div>
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
              <div className="text-[11px] font-mono uppercase text-slate-400 font-bold">GEO Soru-Cevap Bankası</div>
              <div className="text-3xl font-extrabold text-emerald-400 mt-1">{GEO_QUESTIONS_DATABASE.length}</div>
              <div className="text-xs text-slate-400 mt-1">/rehber üzerinde aranabilir hub aktif</div>
            </div>
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
              <div className="text-[11px] font-mono uppercase text-slate-400 font-bold">GSC &amp; SERP Durumu</div>
              <div className="text-lg font-extrabold text-amber-300 mt-2">Veri bekleniyor</div>
              <div className="text-xs text-slate-400 mt-1">Canlı GSC API / mülk doğrulaması gerektirir</div>
            </div>
          </div>

          {/* Ziyaretçi & dönüşüm verileri: yalnızca Google Analytics (GA4) */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-2">
            <h3 className="text-base font-extrabold text-white">Ziyaretçi &amp; Dönüşüm Verileri</h3>
            <p className="text-xs text-slate-400">
              Sayfa görüntüleme, WhatsApp/telefon tıklaması ve form dönüşümleri tarayıcıda saklanmaz; çerez izni verilen ziyaretçiler için
              doğrudan Google Analytics (GA4) üzerinden toplanır. Gerçek rakamlar için GA4 raporlarını kullanın.
            </p>
          </div>
        </div>
      )}

      {/* TAB 2: 300+ KEYWORDS & CANNIBALIZATION */}
      {activeTab === "keywords" && (
        <div className="space-y-6">
          {/* Cluster Summary Strip */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {clusterSummaries.map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() => setKwCluster(kwCluster === c.code ? "ALL" : c.code)}
                className={`text-left p-3.5 rounded-xl border transition-all ${
                  kwCluster === c.code
                    ? "bg-sky-950/60 border-sky-500 text-white"
                    : "bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="truncate pr-2">{c.label}</span>
                  <span className="font-mono text-sky-400 shrink-0">{c.count}</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  P0 Acil: <strong className="text-amber-300">{c.p0Count}</strong> • {c.pages.length} URL
                </div>
              </button>
            ))}
          </div>

          {/* Filter Bar */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="search"
              value={kwSearch}
              onChange={(e) => setKwSearch(e.target.value)}
              placeholder="Sorgu, ilçe veya URL ara..."
              className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-sky-500"
            />
            <select
              value={kwIntent}
              onChange={(e) => setKwIntent(e.target.value as SearchIntent | "ALL")}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
            >
              <option value="ALL">Tüm Niyetler</option>
              <option value="ticari">Ticari (Fiyat/Teklif)</option>
              <option value="islem">İşlemsel (Hesapla/Sipariş)</option>
              <option value="bilgi">Bilgi (Nasıl/Nedir)</option>
              <option value="navigasyon">Navigasyon (Adres/Marka)</option>
            </select>
            <select
              value={kwPriority}
              onChange={(e) => setKwPriority(e.target.value as KeywordPriority | "ALL")}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
            >
              <option value="ALL">Tüm Öncelikler</option>
              <option value="P0">P0 (Kritik Adana & Ticari)</option>
              <option value="P1">P1 (Yüksek Bölge & Ürün)</option>
              <option value="P2">P2 (Orta Semantik)</option>
              <option value="P3">P3 (Destekleyici)</option>
            </select>
            <select
              value={kwCity}
              onChange={(e) => setKwCity(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
            >
              <option value="ALL">Tüm İller</option>
              {distinctCities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <Button
              type="button"
              size="sm"
              onClick={handleDownloadKeywordsCsv}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
            >
              <Download className="h-3.5 w-3.5 mr-1.5" /> CSV İndir ({filteredKeywords.length})
            </Button>
          </div>

          {/* Keywords Table */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>
                Listelenen: <strong className="text-white">{filteredKeywords.length}</strong> /{" "}
                {SEO_KEYWORD_DATABASE.length} anahtar kelime (ilk 100 satır gösteriliyor, tamamı CSV ile indirilebilir)
              </span>
              <span className="font-mono text-emerald-400">
                Yamyamlaşma Çakışması: {cannibalizationFindings.length}
              </span>
            </div>
            <div className="overflow-x-auto max-h-[540px]">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 bg-slate-950 text-slate-400 uppercase text-[10px]">
                  <tr>
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">Anahtar Kelime</th>
                    <th className="py-3 px-4">Küme</th>
                    <th className="py-3 px-4">Niyet / Seviye</th>
                    <th className="py-3 px-4">İl / İlçe</th>
                    <th className="py-3 px-4">Hedef Sayfa</th>
                    <th className="py-3 px-4">GSC / Hacim</th>
                    <th className="py-3 px-4">Öncelik</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-200">
                  {filteredKeywords.slice(0, 100).map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-800/40">
                      <td className="py-2.5 px-4 font-mono text-[11px] text-slate-400">{entry.id}</td>
                      <td className="py-2.5 px-4 font-semibold text-white">{entry.keyword}</td>
                      <td className="py-2.5 px-4 text-slate-300">{entry.clusterLabel}</td>
                      <td className="py-2.5 px-4 font-mono text-[11px]">
                        <span className="text-sky-400">{entry.intent}</span> • {entry.tier}
                      </td>
                      <td className="py-2.5 px-4 text-slate-300">
                        {entry.targetCity} / {entry.targetDistrict}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-[11px] text-emerald-400">
                        {entry.targetLandingPage}
                      </td>
                      <td className="py-2.5 px-4 text-[11px] text-amber-300">Veri bekleniyor</td>
                      <td className="py-2.5 px-4 font-mono font-bold">
                        <span
                          className={`px-2 py-0.5 rounded ${
                            entry.priority === "P0"
                              ? "bg-rose-500/20 text-rose-300"
                              : entry.priority === "P1"
                              ? "bg-amber-500/20 text-amber-300"
                              : "bg-slate-800 text-slate-300"
                          }`}
                        >
                          {entry.priority}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TECHNICAL SEO QA CHECKLIST */}
      {activeTab === "technical" && (
        <div className="grid md:grid-cols-2 gap-4">
          {TECHNICAL_CHECKLIST_ITEMS.map((item) => {
            const isPending = item.status.includes("Bekliyor");
            return (
              <div
                key={item.title}
                className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 font-bold text-white text-sm">
                    {isPending ? (
                      <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    )}
                    <span>{item.title}</span>
                  </div>
                  <span
                    className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                      isPending
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed pl-6">{item.detail}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: GEO AI VISIBILITY TEST LOG */}
      {activeTab === "geo_ai" && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-white">
                Yapay Zekâ (GEO) Görünürlük Test Kaydı
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                ChatGPT, Gemini, Perplexity ve Bing Copilot üzerinde sorgular test edildiğinde yalnızca gerçek ölçümlerinizi kaydedin.
              </p>
            </div>
            <Button
              size="sm"
              onClick={handleExportGeoCsv}
              className="bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs"
            >
              <Download className="h-3.5 w-3.5 mr-1.5" /> GEO Raporu İndir (CSV)
            </Button>
          </div>

          <form onSubmit={handleAddGeoTest} className="grid sm:grid-cols-5 gap-2.5 text-xs">
            <select
              value={geoEngineInput}
              onChange={(e) => setGeoEngineInput(e.target.value as GeoEngine)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
            >
              <option value="ChatGPT">ChatGPT</option>
              <option value="Gemini">Gemini</option>
              <option value="Perplexity">Perplexity</option>
              <option value="Bing Copilot">Bing Copilot</option>
            </select>
            <input
              type="text"
              placeholder="Gerçek test ettiğiniz AI arama sorusu *"
              value={geoPromptInput}
              onChange={(e) => setGeoPromptInput(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white sm:col-span-3"
            />
            <Button type="submit" className="bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs">
              + Test Kaydı Ekle
            </Button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                  <th className="py-3 px-3">ID / Motor</th>
                  <th className="py-3 px-3">Test Edilen Soru</th>
                  <th className="py-3 px-3">Gözlem Durumu</th>
                  <th className="py-3 px-3">Marka Atıfı</th>
                  <th className="py-3 px-3">NAP Doğruluğu</th>
                  <th className="py-3 px-3">Tarih &amp; Not</th>
                  <th className="py-3 px-3 text-right">Sil</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {geoTests.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Henüz kayıtlı AI arama testi bulunmuyor. Yukarıdan gerçek test sonucunuzu ekleyebilirsiniz.
                    </td>
                  </tr>
                ) : (
                  geoTests.map((row) => (
                    <tr key={row.id} className="align-top">
                      <td className="py-3 px-3">
                        <div className="font-mono text-[11px] text-sky-400 font-bold">{row.id}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{row.engine}</div>
                      </td>
                      <td className="py-3 px-3 max-w-xs font-medium text-white">{row.prompt}</td>
                      <td className="py-3 px-3">
                        <select
                          value={row.status}
                          onChange={(e) =>
                            handleUpdateGeoRow(row.id, { status: e.target.value as GeoCheckStatus })
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white text-[11px]"
                        >
                          <option value="Ölçülmedi">Ölçülmedi</option>
                          <option value="Doğru Kaynaklandı">Doğru Kaynaklandı</option>
                          <option value="Kısmi / Eksik Bilgi">Kısmi / Eksik Bilgi</option>
                          <option value="Görünmedi">Görünmedi</option>
                        </select>
                      </td>
                      <td className="py-3 px-3">
                        <input
                          type="checkbox"
                          checked={row.brandMentioned}
                          onChange={(e) =>
                            handleUpdateGeoRow(row.id, { brandMentioned: e.target.checked })
                          }
                          aria-label={`${row.id} marka atıfı`}
                        />
                      </td>
                      <td className="py-3 px-3">
                        <input
                          type="checkbox"
                          checked={row.napAccurate}
                          onChange={(e) =>
                            handleUpdateGeoRow(row.id, { napAccurate: e.target.checked })
                          }
                          aria-label={`${row.id} NAP doğruluğu`}
                        />
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-[10px] font-mono text-slate-400 mb-1">{row.testedAt}</div>
                        <input
                          type="text"
                          value={row.notes}
                          placeholder="Gözlem notu..."
                          onChange={(e) => handleUpdateGeoRow(row.id, { notes: e.target.value })}
                          className="w-48 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-[11px]"
                        />
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteGeoRow(row.id)}
                          className="text-rose-400 hover:underline font-bold text-xs"
                        >
                          Sil
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: RAKİP ANALİZİ, KEYWORD GAP & 6 ŞEHİR ÖNCELİĞİ */}
      {activeTab === "competitors" && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {COMPETITOR_TARGETS.map((ct) => {
              const logged = competitors.filter((c) => c.city === ct.city).length;
              return (
                <div
                  key={ct.city}
                  className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-extrabold text-white">{ct.city}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 font-mono text-xs font-bold">
                      Ağırlık %{ct.weightPct}
                    </span>
                  </div>
                  <div className="text-xs text-slate-300">
                    Rakip Araştırma Hedefi: <strong className="text-amber-300">{ct.targetFirms} firma</strong>{" "}
                    (Kayıtlı: <strong className="text-emerald-400">{logged}</strong>)
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    <strong className="text-slate-200">Content / Keyword Gap:</strong> {ct.gapOpportunity}
                  </p>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    <strong className="text-slate-200">Google Ads Stratejisi:</strong> {ct.adsStrategy}
                  </p>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleAddCompetitor}
            className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 grid sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs"
          >
            <input
              type="text"
              placeholder="Rakip Firma Adı *"
              value={compForm.firmName}
              onChange={(e) => setCompForm({ ...compForm, firmName: e.target.value })}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
            />
            <input
              type="text"
              placeholder="Web Sitesi (https://...)"
              value={compForm.website}
              onChange={(e) => setCompForm({ ...compForm, website: e.target.value })}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
            />
            <select
              value={compForm.city}
              onChange={(e) => setCompForm({ ...compForm, city: e.target.value })}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
            >
              {COMPETITOR_TARGETS.map((c) => (
                <option key={c.city} value={c.city}>
                  {c.city}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Sıralandığı Anahtar Kelimeler"
              value={compForm.topKeywords}
              onChange={(e) => setCompForm({ ...compForm, topKeywords: e.target.value })}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
            />
            <input
              type="text"
              placeholder="Keyword / Content Gap Fırsatı"
              value={compForm.keywordGapNote}
              onChange={(e) => setCompForm({ ...compForm, keywordGapNote: e.target.value })}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
            />
            <Button type="submit" className="bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs">
              Rakip Ekle
            </Button>
          </form>

          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-800 text-xs text-slate-400 flex justify-between">
              <span>Rakip Firma Veri Tabanı (Yalnızca doğrulanmış ölçümler eklenmelidir)</span>
              <span className="font-mono text-sky-400">{competitors.length} / 130 Kayıt</span>
            </div>
            {competitors.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                Henüz rakip analizi kaydı girilmedi. Ölçülmemiş SERP/DA verileri uydurulmaz; yukarıdaki formdan gerçek rakip analizlerinizi kaydedebilirsiniz.
              </div>
            ) : (
              <div className="divide-y divide-slate-800 text-xs">
                {competitors.map((c) => (
                  <div key={c.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-bold text-white mr-2">{c.firmName}</span>
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-sky-300 text-[10px] font-bold mr-2">
                        {c.city}
                      </span>
                      <span className="font-mono text-slate-400">{c.website}</span>
                      <div className="text-[11px] text-slate-300 mt-1">
                        Kelimeler: {c.topKeywords} • Açık: {c.keywordGapNote}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCompetitor(c.id)}
                      className="text-xs text-rose-400 hover:underline font-bold"
                    >
                      Sil
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
