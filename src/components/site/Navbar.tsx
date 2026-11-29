import { useState, useEffect } from "react";
import {
  Menu,
  X,
  Phone,
  ChevronDown,
  Calculator,
  MapPin,
  ShieldCheck,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import { Logo } from "./Logo";
import { LanguageSelector } from "../LanguageSelector";
import { useLanguage } from "@/context/LanguageContext";
import { trackConversion } from "@/lib/conversionTracker";

const productLinks = [
  { label: "İnsan (Yolcu) Asansörleri", href: "/urunler/insan-asansorleri", badge: "MRL • 4–21 Kişi" },
  { label: "Yük & Araç Asansörleri", href: "/urunler/yuk-asansorleri", badge: "1000–10000 kg" },
  { label: "Panoramik Cam Asansörler", href: "/urunler/panoramik-asansorler", badge: "180° / 360°" },
  { label: "Sedye & Hastane Asansörleri", href: "/urunler/sedye-asansorleri", badge: "AISI 304 İnox" },
  { label: "Villa (Homelift) & Engelli Asansörleri", href: "/urunler/villa-engelli-asansorleri", badge: "220V / EN 81-70" },
  { label: "Periyodik Bakım & Arıza Servisi", href: "/urunler/bakim-ariza-servisi", badge: "TSE HYB Yetkili" },
  { label: "Asansör Revizyon & Yeşil Etiket", href: "/urunler/revizyon-modernizasyon", badge: "EN 81-80" },
];

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const location = useLocation();
  const { t } = useLanguage();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setDropdownOpen(false);
    setMobileProductsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white shadow-md border-b border-slate-200"
          : "bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-200"
      }`}
    >
      {/* Slim Single-Line Top Corporate Bar */}
      <div className="hidden lg:block border-b border-slate-800 bg-[#040f26] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 flex items-center justify-between gap-4 text-xs text-slate-200 whitespace-nowrap">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="h-3.5 w-3.5 text-sky-400 shrink-0" />
              TS EN 81-20 &amp; CE Belgeli • TSE HYB Yetkili Bakım
            </span>
            <span className="text-slate-700">|</span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <MapPin className="h-3.5 w-3.5 text-sky-400 shrink-0" />
              Çukurova / Adana
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <a
              href="tel:+903222241616"
              onClick={() => trackConversion("phone_click", "Navbar Top Bar Phone")}
              className="flex items-center gap-1.5 font-semibold text-slate-100 hover:text-sky-300 transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-sky-400" />
              <span>(322) 224 16 16</span>
            </a>
            <span className="text-slate-700">|</span>
            <a
              href="https://wa.me/905446751651"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackConversion("whatsapp_click", "Navbar Top Bar WhatsApp")}
              className="flex items-center gap-1.5 font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp: 0544 675 16 51</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Official Brand Logo */}
        <Link to="/" className="flex items-center group shrink-0">
          <Logo size="sm" showSubtitle={false} theme="light" />
        </Link>

        {/* Streamlined Core Desktop Navigation */}
        <nav aria-label="Ana Menü" className="hidden lg:flex items-center gap-5 xl:gap-7 whitespace-nowrap">
          <Link
            to="/"
            className={`text-sm font-semibold transition-colors whitespace-nowrap ${
              location.pathname === "/" ? "text-sky-600" : "text-slate-700 hover:text-sky-600"
            }`}
          >
            {t("navHome", "Ana Sayfa")}
          </Link>

          {/* Services & Systems Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setDropdownOpen(true)}
            onMouseLeave={() => setDropdownOpen(false)}
            onFocus={() => setDropdownOpen(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setDropdownOpen(false);
              }
            }}
          >
            <Link
              to="/hizmetler"
              aria-expanded={dropdownOpen}
              aria-haspopup="menu"
              className={`flex items-center gap-1 text-sm font-semibold transition-colors py-2 whitespace-nowrap ${
                location.pathname.startsWith("/urunler") || location.pathname === "/hizmetler"
                  ? "text-sky-600"
                  : "text-slate-700 hover:text-sky-600"
              }`}
            >
              {t("navServices", "Hizmetlerimiz")}
              <ChevronDown
                className={`h-4 w-4 transition-transform ${
                  dropdownOpen ? "rotate-180 text-sky-600" : ""
                }`}
              />
            </Link>

            {dropdownOpen && (
              <div role="menu" className="absolute top-full start-0 w-[340px] pt-2 z-50">
                <div className="bg-white rounded-2xl p-2 border border-slate-200 shadow-2xl space-y-1">
                  {productLinks.map((item) => (
                    <Link
                      key={item.href}
                      to={item.href}
                      className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:text-sky-700 hover:bg-sky-50 transition-colors"
                    >
                      <span>{item.label}</span>
                      <span className="shrink-0 font-display text-[10px] font-bold tracking-wide px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 border border-sky-200">
                        {item.badge}
                      </span>
                    </Link>
                  ))}
                  <div className="pt-1 mt-1 border-t border-slate-100">
                    <Link
                      to="/hizmetler"
                      className="block text-center py-2 text-xs font-bold text-sky-600 hover:text-sky-700"
                    >
                      Tüm Asansör &amp; Servis Çözümleri →
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link
            to="/projeler"
            className={`text-sm font-semibold transition-colors whitespace-nowrap ${
              location.pathname.startsWith("/projeler")
                ? "text-sky-600"
                : "text-slate-700 hover:text-sky-600"
            }`}
          >
            {t("navProjects", "Referanslar")}
          </Link>

          <Link
            to="/hakkimizda"
            className={`text-sm font-semibold transition-colors whitespace-nowrap ${
              location.pathname === "/hakkimizda"
                ? "text-sky-600"
                : "text-slate-700 hover:text-sky-600"
            }`}
          >
            {t("navAbout", "Kurumsal")}
          </Link>

          <Link
            to="/iletisim"
            className={`text-sm font-semibold transition-colors whitespace-nowrap ${
              location.pathname === "/iletisim"
                ? "text-sky-600"
                : "text-slate-700 hover:text-sky-600"
            }`}
          >
            {t("navContact", "İletişim")}
          </Link>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <LanguageSelector />

          <Button
            asChild
            variant="outline"
            className="rounded-full border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-700 font-semibold px-3.5 text-xs h-9 whitespace-nowrap shrink-0"
          >
            <Link to="/hesaplama">
              <Calculator className="h-3.5 w-3.5 mr-1.5 text-sky-600" />
              {t("navCalculator", "Hesapla")}
            </Link>
          </Button>

          <Button
            asChild
            className="rounded-full bg-sky-600 hover:bg-sky-700 text-white font-semibold px-4 text-xs h-9 shadow-sm whitespace-nowrap shrink-0"
          >
            <Link to="/iletisim">{t("navQuoteBtn", "Teklif Al")}</Link>
          </Button>
        </div>

        {/* Mobile Actions & Hamburger */}
        <div className="flex lg:hidden items-center gap-2">
          <LanguageSelector />
          <button
            type="button"
            className="text-slate-800 p-2 rounded-lg hover:bg-slate-100"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menü"
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Streamlined Mobile Drawer */}
      {open && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden bg-white border-t border-slate-200 px-6 py-5 space-y-3.5 max-h-[85vh] overflow-y-auto shadow-xl"
        >
          <Link to="/" className="block text-base font-bold text-slate-900 hover:text-sky-600 py-1">
            {t("navHome", "Ana Sayfa")}
          </Link>

          <div className="border-y border-slate-100 py-2.5">
            <button
              type="button"
              onClick={() => setMobileProductsOpen((v) => !v)}
              className="w-full flex items-center justify-between text-base font-bold text-slate-900 py-1"
            >
              <span>{t("navServices", "Hizmetlerimiz")}</span>
              <ChevronDown
                className={`h-4 w-4 text-slate-500 transition-transform ${
                  mobileProductsOpen ? "rotate-180 text-sky-600" : ""
                }`}
              />
            </button>

            {mobileProductsOpen && (
              <div className="mt-2 space-y-1.5 pl-2">
                {productLinks.map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    className="flex items-center justify-between py-1.5 text-sm font-medium text-slate-700 hover:text-sky-600"
                  >
                    <span>{item.label}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                      {item.badge}
                    </span>
                  </Link>
                ))}
                <Link
                  to="/hizmetler"
                  className="block pt-1 text-xs font-bold text-sky-600 hover:text-sky-700"
                >
                  Tüm Hizmet &amp; Sistemleri Gör →
                </Link>
              </div>
            )}
          </div>

          <Link
            to="/projeler"
            className="block text-base font-bold text-slate-900 hover:text-sky-600 py-1"
          >
            {t("navProjects", "Referanslar")}
          </Link>

          <Link
            to="/hakkimizda"
            className="block text-base font-bold text-slate-900 hover:text-sky-600 py-1"
          >
            {t("navAbout", "Kurumsal / Hakkımızda")}
          </Link>

          <Link
            to="/iletisim"
            className="block text-base font-bold text-slate-900 hover:text-sky-600 py-1"
          >
            {t("navContact", "İletişim & Hızlı Arıza")}
          </Link>

          <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Button
              asChild
              variant="outline"
              className="w-full rounded-full border-sky-300 bg-sky-50 text-sky-700 font-bold"
            >
              <Link to="/hesaplama">
                <Calculator className="h-4 w-4 mr-2" />
                {t("navCalculator", "Keşif & Bakım Robotu")}
              </Link>
            </Button>
            <Button asChild className="w-full rounded-full bg-sky-600 text-white font-bold">
              <Link to="/iletisim">{t("navQuoteBtn", "Hemen Teklif Al")}</Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
};
