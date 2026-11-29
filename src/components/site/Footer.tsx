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
  MessageCircle,
  Clock,
  Instagram,
} from "lucide-react";
import { Logo } from "./Logo";
import { useLanguage } from "@/context/LanguageContext";
import { resetCookieConsent, setCookieConsent } from "@/lib/analytics";
import { trackConversion } from "@/lib/conversionTracker";

export const Footer = () => {
  const { t } = useLanguage();
  const [legalModal, setLegalModal] = useState<"kvkk" | "cookies" | "terms" | null>(null);

  return (
    <footer className="border-t border-slate-800 bg-[#040f26] text-slate-200 pt-10 pb-20 sm:pb-12 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 overflow-hidden">
        {/* Main 5-Column Footer Navigation Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-6 pb-12 border-b border-slate-800/90">
          {/* Col 1: Brand Credential */}
          <div className="lg:col-span-3 space-y-4">
            <Link to="/" className="inline-block">
              <Logo size="lg" showSubtitle={false} theme="dark" />
            </Link>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
              Kökleri 1972 yılına ve İstanbul Silivri’ye uzanan STİLL Asansörleri® olarak Adana merkezimizden montaj, imalat, periyodik bakım ve modernizasyon çözümleri sunuyoruz. Kaliteyi Zirveye Taşıyoruz.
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
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-pink-500/40 hover:border-pink-400 text-pink-200 hover:text-white transition-colors"
              >
                <Instagram className="h-3.5 w-3.5" />
                <span>@stillasansorleri</span>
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
                  Gaziantep &amp; Başpınar OSB
                </Link>
              </li>
              <li>
                <Link to="/bolgeler/nigde-asansor-hizmetleri" className="hover:text-sky-400 transition-colors">
                  Niğde Asansör Hizmetleri
                </Link>
              </li>
              <li>
                <Link to="/bolgeler/kayseri-asansor-sistemleri" className="hover:text-sky-400 transition-colors">
                  Kayseri Asansör Sistemleri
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
                <span>Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-sky-400 shrink-0" />
                <a
                  href="tel:+903222241616"
                  onClick={() => trackConversion("phone_click", "Footer Phone Link")}
                  className="hover:text-white transition-colors font-semibold"
                >
                  +90 (322) 224 16 16
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-sky-400 shrink-0" />
                <a
                  href="tel:+905446751651"
                  onClick={() => trackConversion("phone_click", "Footer Mobile Link")}
                  className="hover:text-white transition-colors font-semibold"
                >
                  0544 675 16 51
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
                  WhatsApp: 0544 675 16 51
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
                <span>Servis Saatleri: Pzt – Cmt 08:30 – 18:30</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Admin Link Bar */}
        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-400 sm:pr-32">
          <p>
            © {new Date().getFullYear()} STİLL ASANSÖRLERİ® — Tecrübemiz geçmişten, gücümüz teknolojiden, önceliğimiz güvenliğinizden gelir.{" "}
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
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="footer-legal-modal-title"
          onKeyDown={(e) => {
            if (e.key === "Escape") setLegalModal(null);
          }}
        >
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 border border-slate-200 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto text-slate-800">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2.5">
                <FileText className="h-5 w-5 text-sky-600" />
                <h4 id="footer-legal-modal-title" className="font-serif text-xl font-bold text-slate-900">
                  {legalModal === "kvkk" && "6698 Sayılı KVKK Aydınlatma Metni"}
                  {legalModal === "cookies" && "Gizlilik ve Çerez (Cookie) Politikası"}
                  {legalModal === "terms" && "TS EN 81-20 Kurulum & Periyodik Bakım Koşulları"}
                </h4>
              </div>
              <button
                type="button"
                aria-label="Kapat"
                onClick={() => setLegalModal(null)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {legalModal === "kvkk" && (
              <div className="text-xs sm:text-sm text-slate-600 space-y-3 leading-relaxed">
                <p>
                  <strong className="text-slate-900">Veri Sorumlusu:</strong> Stil Asansör (Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana).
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
                  <strong className="text-slate-900">2. Aylık Periyodik Bakım &amp; Hızlı Arıza:</strong> Asansör İşletme ve Bakım Yönetmeliği uyarınca aylık koruyucu bakımlar TSE HYB belgeli teknisyenler tarafından eksiksiz yapılır; kurtarma ve arıza çağrılarına hızlı müdahale edilir.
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
