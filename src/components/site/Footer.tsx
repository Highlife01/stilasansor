import { useState } from "react";
import { Link } from "react-router-dom";
import {
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  ArrowUpRight,
  Lock,
  FileText,
  X,
  Calculator,
  PackageSearch,
  BookOpen,
  Cpu,
  MessageCircle,
  Clock,
} from "lucide-react";
import { Logo } from "./Logo";
import { useLanguage } from "@/context/LanguageContext";
import { resetCookieConsent, setCookieConsent } from "@/lib/analytics";
import { trackConversion } from "@/lib/conversionTracker";

export const Footer = () => {
  const { t } = useLanguage();
  const [legalModal, setLegalModal] = useState<"kvkk" | "cookies" | "terms" | null>(null);

  return (
    <footer className="border-t border-slate-800 bg-[#040f26] text-slate-200 pt-12 pb-10 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 overflow-hidden">
        {/* Quick Access & Utility Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pb-10 mb-10 border-b border-slate-800/90">
          <Link
            to="/hesaplama"
            className="group flex items-center justify-between gap-3 rounded-2xl bg-slate-900/80 hover:bg-sky-950/70 border border-slate-800 hover:border-sky-700/70 p-4 transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0">
                <Calculator className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-white group-hover:text-sky-300 transition-colors">
                  Keşif &amp; Bakım Robotu
                </div>
                <div className="text-[11px] text-slate-400">Online Asansör Teklifi Hesapla</div>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-sky-400 shrink-0 transition-colors" />
          </Link>

          <Link
            to="/siparis-takip"
            className="group flex items-center justify-between gap-3 rounded-2xl bg-slate-900/80 hover:bg-emerald-950/50 border border-slate-800 hover:border-emerald-700/60 p-4 transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
                <PackageSearch className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                  Canlı Montaj &amp; Arıza Takibi
                </div>
                <div className="text-[11px] text-slate-400">Kuyu Kurulum &amp; Servis Durumu</div>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-emerald-400 shrink-0 transition-colors" />
          </Link>

          <Link
            to="/rehber"
            className="group flex items-center justify-between gap-3 rounded-2xl bg-slate-900/80 hover:bg-amber-950/40 border border-slate-800 hover:border-amber-700/60 p-4 transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">
                  Asansör Mevzuat &amp; Bakım Rehberi
                </div>
                <div className="text-[11px] text-slate-400">MRL, Yeşil Etiket &amp; Kuyu Ölçüleri</div>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-amber-400 shrink-0 transition-colors" />
          </Link>

          <Link
            to="/uretim-teknolojisi"
            className="group flex items-center justify-between gap-3 rounded-2xl bg-slate-900/80 hover:bg-indigo-950/50 border border-slate-800 hover:border-indigo-700/60 p-4 transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center shrink-0">
                <Cpu className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors">
                  Mühendislik &amp; Güvenlik Süreci
                </div>
                <div className="text-[11px] text-slate-400">TS EN 81-20, VVVF &amp; 6 Aşama Test</div>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-indigo-400 shrink-0 transition-colors" />
          </Link>
        </div>

        {/* Main 5-Column Footer Navigation Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-6 pb-12 border-b border-slate-800/90">
          {/* Col 1: Brand Credential */}
          <div className="lg:col-span-3 space-y-4">
            <Link to="/" className="inline-block">
              <Logo size="lg" showSubtitle={false} theme="dark" />
            </Link>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
              Stil Asansör (Stil Asansör) olarak 20 yılı aşkın mühendislik deneyimimizle insan, yük, panoramik, sedye ve villa asansörleri montajı ile Hızlı periyodik bakım ve yeşil etiket revizyon hizmetleri sunuyoruz.
            </p>
            <div className="inline-flex items-center gap-2 text-[11px] text-sky-300 font-semibold bg-sky-950/70 px-3 py-2 rounded-xl border border-sky-800/80">
              <ShieldCheck className="h-4 w-4 shrink-0 text-sky-400" />
              <span>CE • TS EN 81-20/80 • TSE HYB</span>
            </div>
            <div className="flex items-center gap-2 pt-1 text-xs">
              <a
                href="https://www.facebook.com/stilhas"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-sky-400 text-slate-300 hover:text-white transition-colors"
              >
                Facebook
              </a>
              <a
                href="https://www.instagram.com/stillasansorleri/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-sky-400 text-slate-300 hover:text-white transition-colors"
              >
                Instagram
              </a>
              <a
                href="https://www.youtube.com/channel/UCNdXrxx9-HmfZKTSRyH9tOA"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-sky-400 text-slate-300 hover:text-white transition-colors"
              >
                YouTube
              </a>
            </div>
          </div>

          {/* Col 2: Elevator Systems */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display text-xs uppercase tracking-[0.14em] text-sky-400 font-bold">
              Asansör &amp; Servislerimiz
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
              <li>
                <Link to="/urunler/insan-asansorleri" className="hover:text-sky-400 transition-colors">
                  İnsan (Yolcu) Asansörleri (MRL)
                </Link>
              </li>
              <li>
                <Link to="/urunler/yuk-asansorleri" className="hover:text-sky-400 transition-colors">
                  Yük &amp; Araç Asansörleri
                </Link>
              </li>
              <li>
                <Link to="/urunler/panoramik-asansorler" className="hover:text-sky-400 transition-colors">
                  Panoramik Cam Asansörler
                </Link>
              </li>
              <li>
                <Link to="/urunler/sedye-asansorleri" className="hover:text-sky-400 transition-colors">
                  Sedye &amp; Hastane Asansörleri
                </Link>
              </li>
              <li>
                <Link to="/urunler/villa-engelli-asansorleri" className="hover:text-sky-400 transition-colors">
                  Villa (Homelift) &amp; Engelli Platformu
                </Link>
              </li>
              <li>
                <Link to="/urunler/bakim-ariza-servisi" className="hover:text-sky-400 transition-colors">
                  Periyodik Bakım &amp; Arıza
                </Link>
              </li>
              <li>
                <Link to="/urunler/revizyon-modernizasyon" className="hover:text-sky-400 transition-colors">
                  Revizyon &amp; Yeşil Etiket Çözümleri
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Corporate */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-display text-xs uppercase tracking-[0.14em] text-sky-400 font-bold">
              Kurumsal &amp; Bilgi
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
              <li>
                <Link to="/hakkimizda" className="hover:text-sky-400 transition-colors">
                  Hakkımızda / Kurumsal
                </Link>
              </li>
              <li>
                <Link to="/uretim-teknolojisi" className="hover:text-sky-400 transition-colors">
                  Mühendislik &amp; Emniyet Süreci
                </Link>
              </li>
              <li>
                <Link to="/rehber" className="hover:text-sky-400 transition-colors">
                  Teknik Seçim Rehberi
                </Link>
              </li>
              <li>
                <Link to="/projeler" className="hover:text-sky-400 transition-colors">
                  Referans Projelerimiz
                </Link>
              </li>
              <li>
                <Link to="/hesaplama" className="hover:text-sky-400 transition-colors text-sky-300 font-medium">
                  Keşif &amp; Bakım Robotu
                </Link>
              </li>
              <li>
                <Link to="/siparis-takip" className="hover:text-sky-400 transition-colors text-emerald-300 font-medium">
                  Montaj &amp; Servis Takibi
                </Link>
              </li>
              <li>
                <Link to="/iletisim" className="hover:text-sky-400 transition-colors">
                  İletişim &amp; Ücretsiz Keşif
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Service Regions */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-display text-xs uppercase tracking-[0.14em] text-sky-400 font-bold">
              Hizmet Bölgelerimiz
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
              <li>
                <Link to="/bolgeler/adana-asansor-firmasi" className="hover:text-sky-400 transition-colors">
                  Adana Merkez (Çukurova / Seyhan)
                </Link>
              </li>
              <li>
                <Link to="/bolgeler/mersin-asansor-bakim" className="hover:text-sky-400 transition-colors">
                  Mersin &amp; Tarsus Bakım
                </Link>
              </li>
              <li>
                <Link to="/bolgeler/osmaniye-asansor-montaj" className="hover:text-sky-400 transition-colors">
                  Osmaniye &amp; Kadirli Montaj
                </Link>
              </li>
              <li>
                <Link to="/bolgeler/hatay-asansor-revizyon" className="hover:text-sky-400 transition-colors">
                  Hatay &amp; İskenderun Revizyon
                </Link>
              </li>
              <li>
                <Link to="/bolgeler/gaziantep-asansor-servisi" className="hover:text-sky-400 transition-colors">
                  Gaziantep Sanayi &amp; Proje
                </Link>
              </li>
              <li>
                <Link
                  to="/bolgeler"
                  className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 font-semibold transition-colors pt-0.5"
                >
                  <span>Tüm Hizmet İllerimiz</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Direct Contact */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-display text-xs uppercase tracking-[0.14em] text-sky-400 font-bold">
              Merkez &amp; Hızlı İletişim
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
                <span>Mahfesığmaz Mahallesi, 79006. Sk. No:1, Çukurova / ADANA</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-sky-400 shrink-0" />
                <a
                  href="tel:+903225038888"
                  onClick={() => trackConversion("phone_click", "Footer Phone Link")}
                  className="hover:text-white transition-colors font-semibold"
                >
                  +90 (322) 503 88 88
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                <a
                  href="https://wa.me/905446751651"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackConversion("whatsapp_click", "Footer WhatsApp Link")}
                  className="text-emerald-400 hover:text-emerald-300 transition-colors font-semibold"
                >
                  0544 675 16 51 (WhatsApp)
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-sky-400 shrink-0" />
                <a href="mailto:info@stilasansor.com.tr" className="hover:text-white transition-colors">
                  info@stilasansor.com.tr
                </a>
              </li>
              <li className="flex items-center gap-2 text-slate-400 text-xs pt-0.5">
                <Clock className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                <span>Acil Müdahale: Planlı & Hızlı Servis</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Admin Link Bar */}
        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} Stil Asansör — Stil Asansör.{" "}
            {t("footerRights", "Tüm hakları saklıdır.")}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setLegalModal("kvkk")}
              className="hover:text-sky-400 transition-colors"
            >
              KVKK Aydınlatma Metni
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => setLegalModal("cookies")}
              className="hover:text-sky-400 transition-colors"
            >
              Çerez Politikası
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => setLegalModal("terms")}
              className="hover:text-sky-400 transition-colors"
            >
              Bakım &amp; Garanti Koşulları
            </button>
            <span>•</span>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-slate-400 hover:text-sky-400 transition-colors"
            >
              <Lock className="h-3 w-3" />
              <span>Yönetim</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KVKK / Legal Modal */}
      {legalModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 border border-slate-200 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto text-slate-800">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2.5">
                <FileText className="h-5 w-5 text-sky-600" />
                <h4 className="font-serif text-xl font-bold text-slate-900">
                  {legalModal === "kvkk" && "6698 Sayılı KVKK Aydınlatma Metni"}
                  {legalModal === "cookies" && "Gizlilik ve Çerez (Cookie) Politikası"}
                  {legalModal === "terms" && "TS EN 81-20 Kurulum & Periyodik Bakım Koşulları"}
                </h4>
              </div>
              <button
                onClick={() => setLegalModal(null)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {legalModal === "kvkk" && (
              <div className="text-xs sm:text-sm text-slate-600 space-y-3 leading-relaxed">
                <p>
                  <strong className="text-slate-900">Veri Sorumlusu:</strong> Stil Asansör — Stil Asansör (Mahfesığmaz Mahallesi, 79006. Sk. No:1, Çukurova / Adana).
                </p>
                <p>
                  Web sitemizdeki keşif formu, bakım hesaplama robotu ve servis takip ekranları üzerinden paylaştığınız ad-soyad, apartman/şantiye bilgisi, telefon numarası ve e-posta verileriniz; yalnızca keşif randevusu, periyodik bakım sözleşmesi ve mühendislik tekliflendirme amacıyla 6698 sayılı KVKK hükümlerine uygun işlenmektedir.
                </p>
                <p>
                  KVKK kapsamındaki bilgi edinme ve silme taleplerinizi{" "}
                  <strong className="text-sky-700">info@stilasansor.com.tr</strong> e-posta adresine iletebilirsiniz.
                </p>
              </div>
            )}

            {legalModal === "cookies" && (
              <div className="text-xs sm:text-sm text-slate-600 space-y-3 leading-relaxed">
                <p>
                  <strong className="text-slate-900">1. Zorunlu Depolama:</strong> Dil seçiminiz (TR / EN / AR) ve çerez onay tercihiniz tarayıcınızda saklanır; bu temel işlevler için izleme yapılmaz.
                </p>
                <p>
                  <strong className="text-slate-900">2. Analiz Çerezleri (Açık Rıza İle):</strong> Çerez banner&apos;ında &ldquo;Tümünü Kabul Et&rdquo; seçildiğinde Google Analytics (GA4) ve tarayıcı içi ziyaret sayacı devreye girer. Onayınızı istediğiniz an geri çekebilirsiniz.
                </p>
                <p>
                  <strong className="text-slate-900">3. Harici Google Bileşenleri:</strong> İletişim bölümünde gömülü Google Haritalar ve kullanıcı tercihine bağlı çoklu dil çevirisi ilgili servislerin Google gizlilik koşullarına tabidir.
                </p>
                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      resetCookieConsent();
                      setLegalModal(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
                  >
                    Çerez Tercihlerimi Güncelle
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCookieConsent("denied");
                      setLegalModal(null);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
                  >
                    Analiz Çerezlerini Reddet &amp; Temizle
                  </button>
                </div>
              </div>
            )}

            {legalModal === "terms" && (
              <div className="text-xs sm:text-sm text-slate-600 space-y-3 leading-relaxed">
                <p>
                  <strong className="text-slate-900">1. TSE &amp; CE Montaj Garantisi:</strong> Stil Asansör tarafından kurulan yeni nesil asansörler TS EN 81-20 ve EN 81-50 normlarında CE uygunluk beyanı ve üretici komponent garantisi ile teslim edilir.
                </p>
                <p>
                  <strong className="text-slate-900">2. Aylık Periyodik Bakım &amp; Hızlı Arıza:</strong> Asansör İşletme ve Bakım Yönetmeliği uyarınca aylık koruyucu bakımlar TSE HYB belgeli teknisyenler tarafından eksiksiz yapılır; kurtarma ve arıza çağrılarına Hızlı hızlı müdahale edilir.
                </p>
                <p>
                  <strong className="text-slate-900">3. Yeşil Etiket Revizyon:</strong> Belediye / A-Tipi muayene kuruluşlarının raporladığı kırmızı ve sarı etiket eksiklikleri TS EN 81-80 kriterlerine uygun biçimde giderilerek yeşil etiket onayı tamamlanır.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </footer>
  );
};
