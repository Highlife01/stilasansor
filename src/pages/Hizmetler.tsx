import { Navbar } from "@/components/site/Navbar";
import { Services } from "@/components/site/Services";
import { Footer } from "@/components/site/Footer";
import { SEO } from "@/components/SEO";
import { CheckCircle2, ArrowRight, FileDown, ShieldCheck, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { trackConversion } from "@/lib/conversionTracker";

export default function Hizmetler() {
  const handleDownloadCatalog = () => {
    const specContent = `====================================================================
STİL ASANSÖR — ADANA ASANSÖR SİSTEMLERİ & BAKIM ŞARTNAMESİ (2026)
Stil Asansör Mühendislik ve Bakım Hizmetleri
Adres: Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana
Merkez Tel: +90 (322) 224 16 16 | WhatsApp: +90 544 675 16 51
E-Posta: info@stilasansor.com.tr | Web: https://www.stilasansor.com.tr
====================================================================

1. İNSAN (YOLCU) ASANSÖRLERİ (TS EN 81-20 / MRL DİŞLİSİZ)
- Kapasite Seçenekleri: 320 kg (4 kişi) – 1600 kg (21 kişi)
- Tahrik Sistemi: MRL Makine Dairesiz Sabit Mıknatıslı Dişlisiz Motor + VVVF
- Hız Aralığı: 0.63 – 2.5 m/sn | Enerji Tasarrufu: %40'a kadar
- Emniyet: UCM A3 Çift Fren, Hız Regülatörü, Boydan Işık Perdesi, UPS Kat Kurtarma

2. HASTANE & SEDYE ASANSÖRLERİ (1600 – 2500 kg)
- AISI 304 Antibakteriyel Paslanmaz Çelik Kabin & PVC Zemin
- Çift Sıra Paslanmaz Sedye Çarpma Bandı + 110-130 cm Kapı Açıklığı
- Öncelikli Hastane Acil Çağırma (Emergency) ve Jeneratör/UPS Senkronu

3. PANORAMİK CAM ASANSÖRLER (180° / 360°)
- 10+10 mm Çift Kat PVB Lamine Temperli Güvenlik Camı (Füme / Şeffaf / Reflekte)
- Özel Formlu Kapsül, Köşeli veya Dış Cephe Çelik Şaft Tasarımı

4. AĞIR HİZMET YÜK & ARAÇ ASANSÖRLERİ (1000 – 10.000 kg)
- Hidrolik Çift Pistonlu veya Traksiyon Tahrik • 3 mm Baklava Desen Sac Zemin
- RF Uzaktan Kumanda, Trafik Işıkları, Hidrolik Hortum Patlama Valfi

5. VİLLA (HOMELİFT) & ENGELLİ ERİŞİM PLATFORMLARI
- Minimum 10-15 cm Kuyu Dibi • 220V Ev Elektriği • EN 81-70 / 81-41 Uyumlu

6. PERİYODİK BAKIM, HIZLI ARIZA & YEŞİL ETİKET REVİZYONU
- TSE HYB Yetkili Aylık 28 Nokta Kontrol • Hızlı Acil Kurtarma
- Kırmızı ve Sarı Etiket Eksiklerinin TS EN 81-80 Kapsamında Giderilmesi
====================================================================`;

    const blob = new Blob([specContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Stil-Asansor-Teknik-Sartname-ve-Hizmet-Katalogu.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    trackConversion("catalog_download", "Hizmetler Teknik Asansör Kataloğu");
    toast.success("Stil Asansör Teknik Ürün & Bakım Kataloğu indirildi!");
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pt-28 lg:pt-32">
      <SEO
        title="Asansör Sistemleri, Bakım & Yeşil Etiket Hizmetleri | Stil Asansör Adana"
        description="Stil Asansör hizmet kataloğu: İnsan (Yolcu), Yük/Araç, Panoramik, Hastane Sedye ve Villa asansörleri kurulumu ile hızlı TSE HYB bakım ve EN 81-80 yeşil etiket revizyonu."
        canonicalPath="/hizmetler"
        schemaType="CollectionPage"
        breadcrumbs={[{ name: "Hizmetlerimiz", path: "/hizmetler" }]}
      />
      <Navbar />

      {/* Page Header */}
      <section className="py-14 border-b border-slate-200 bg-gradient-to-b from-sky-50 via-white to-slate-50">
        <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <span className="inline-block font-display text-xs uppercase tracking-[0.14em] text-sky-700 font-bold bg-sky-100/80 px-3.5 py-1.5 rounded-full border border-sky-200 mb-3">
              Stil Asansör — Kurulum • Bakım • Modernizasyon
            </span>
            <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.025em] text-slate-900 max-w-3xl">
              Asansör Sistemleri &amp; <span className="text-gradient">Mühendislik Çözümleri</span>
            </h1>
            <p className="geo-summary mt-4 text-slate-600 max-w-2xl text-base sm:text-lg font-normal">
              Çukurova / Adana merkezli mühendislik kadromuzla TS EN 81-20 yeni asansör montajından 4500+ aylık periyodik bakıma ve yeşil etiket modernizasyonuna kadar tüm dikey ulaşım çözümlerini tek merkezden sunuyoruz.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={handleDownloadCatalog}
              variant="outline"
              className="rounded-xl border-sky-300 bg-white text-sky-700 hover:bg-sky-50 font-bold h-11 shadow-sm"
            >
              <FileDown className="mr-2 h-4 w-4 text-sky-600" />
              Teknik Katalog &amp; Şartname İndir
            </Button>
            <Link to="/hesaplama">
              <Button className="rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold h-11 shadow-md">
                Keşif &amp; Bakım Fiyatı Hesapla
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Services />

      {/* Technical Comparison Table */}
      <section className="py-16 max-w-7xl mx-auto px-6">
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-sky-700 font-bold">
                Mühendislik &amp; Performans Karşılaştırma Tablosu
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Stil Asansör Sistem Grupları &amp; Yönetmelik Parametreleri
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 text-xs text-emerald-700 font-bold bg-emerald-50 px-3.5 py-2 rounded-xl border border-emerald-200">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              TS EN 81-20 &amp; TSE HYB Onaylı
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b-2 border-slate-200 text-slate-700 font-mono text-[11px] uppercase bg-slate-50">
                  <th className="py-3.5 px-4 font-bold">Sistem / Hizmet Grubu</th>
                  <th className="py-3.5 px-4 font-bold">Kapasite &amp; Tahrik</th>
                  <th className="py-3.5 px-4 font-bold">Hız / Performans</th>
                  <th className="py-3.5 px-4 font-bold">Emniyet &amp; Kabin Standardı</th>
                  <th className="py-3.5 px-4 font-bold">Kullanım Alanı</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                <tr className="hover:bg-sky-50/40">
                  <td className="py-3.5 px-4 font-bold text-slate-900">İnsan (Yolcu) Asansörleri</td>
                  <td className="py-3.5 px-4 font-mono">320–1600 kg • MRL Dişlisiz</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">0.63 – 2.5 m/sn • VVVF</td>
                  <td className="py-3.5 px-4">UCM Çift Fren + Işık Perdesi + UPS</td>
                  <td className="py-3.5 px-4">Apartman, Site, Plaza &amp; Rezidans</td>
                </tr>
                <tr className="hover:bg-sky-50/40">
                  <td className="py-3.5 px-4 font-bold text-sky-700">Panoramik Cam Asansörler</td>
                  <td className="py-3.5 px-4 font-mono">630–1600 kg • 180°/360°</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">1.0 – 2.0 m/sn • Sessiz</td>
                  <td className="py-3.5 px-4">10+10mm Lamine Cam + PVD Çerçeve</td>
                  <td className="py-3.5 px-4">AVM, Otel Lobisi &amp; Dış Cephe</td>
                </tr>
                <tr className="hover:bg-sky-50/40">
                  <td className="py-3.5 px-4 font-bold text-emerald-700">Hastane &amp; Sedye Asansörü</td>
                  <td className="py-3.5 px-4 font-mono">1600–2500 kg • Medikal</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">±3 mm Kat Seviyeleme</td>
                  <td className="py-3.5 px-4">AISI 304 İnox + Çarpma Bandı + UPS</td>
                  <td className="py-3.5 px-4">Hastane, Tıp Merkezi &amp; Bakım Yurdu</td>
                </tr>
                <tr className="hover:bg-sky-50/40">
                  <td className="py-3.5 px-4 font-bold text-slate-900">Yük &amp; Araç Platformları</td>
                  <td className="py-3.5 px-4 font-mono">1000–10000 kg • Hidrolik/Halat</td>
                  <td className="py-3.5 px-4 text-sky-700 font-bold">Ağır Şasi &amp; Forklift Uyumu</td>
                  <td className="py-3.5 px-4">Patlama Valfi + Yük Hücresi + Baklava Sac</td>
                  <td className="py-3.5 px-4">OSB Fabrika, Depo &amp; Otopark</td>
                </tr>
                <tr className="hover:bg-sky-50/40">
                  <td className="py-3.5 px-4 font-bold text-slate-900">Villa &amp; Engelli Asansörü</td>
                  <td className="py-3.5 px-4 font-mono">250–400 kg • 220V Ev Elektriği</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">10 cm Kuyu Dibi • Akülü</td>
                  <td className="py-3.5 px-4">TS EN 81-70 / 81-41 Erişilebilirlik</td>
                  <td className="py-3.5 px-4">Müstakil Villa, Okul &amp; Kamu Girişi</td>
                </tr>
                <tr className="hover:bg-sky-50/40">
                  <td className="py-3.5 px-4 font-bold text-amber-700">Bakım, Arıza &amp; Revizyon</td>
                  <td className="py-3.5 px-4 font-mono">Tüm Markalar • TSE HYB</td>
                  <td className="py-3.5 px-4 text-amber-700 font-bold">Hızlı Müdahale &amp; Yeşil Etiket</td>
                  <td className="py-3.5 px-4">TS EN 81-80 Tam Güvenlik Paketi</td>
                  <td className="py-3.5 px-4">Adana &amp; Çevre İller Mevcut Binalar</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
              <CheckCircle2 className="h-4 w-4 text-sky-600" />
              <span>Ücretsiz kuyu keşfi, kırmızı etiket raporu analizi veya bakım teklifi için bize yazabilirsiniz.</span>
            </div>
            <a
              href="https://wa.me/905446751651?text=Merhaba%20Stil%20Asans%C3%B6r%2C%20hizmet%20katalo%C4%9Funuz%20hakk%C4%B1nda%20teklif%20almak%20istiyorum."
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackConversion("whatsapp_click", "Hizmetler Katalog WhatsApp CTA")}
            >
              <Button className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md">
                <MessageCircle className="mr-1.5 h-4 w-4" />
                WhatsApp: 0544 675 16 51
              </Button>
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
