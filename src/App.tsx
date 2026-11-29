import { useEffect, lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "./context/LanguageContext";
import { CookieConsent } from "@/components/site/CookieConsent";
import { SiteIntro } from "@/components/site/SiteIntro";
import { trackPageView } from "@/lib/analytics";
import Index from "./pages/Index.tsx";

const Hizmetler = lazy(() => import("./pages/Hizmetler.tsx"));
const Projeler = lazy(() => import("./pages/Projeler.tsx"));
const ProjectDetail = lazy(() => import("./pages/ProjectDetail.tsx"));
const Hakkimizda = lazy(() => import("./pages/Hakkimizda.tsx"));
const Iletisim = lazy(() => import("./pages/Iletisim.tsx"));
const Hesaplama = lazy(() => import("./pages/Hesaplama.tsx"));
const SiparisTakip = lazy(() => import("./pages/SiparisTakip.tsx"));
const UretimTeknolojisiPage = lazy(() => import("./pages/UretimTeknolojisiPage.tsx"));
const Rehber = lazy(() => import("./pages/Rehber.tsx"));
const Bolgeler = lazy(() => import("./pages/Bolgeler.tsx"));
const BolgeDetay = lazy(() => import("./pages/BolgeDetay.tsx"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard.tsx"));
const InsanAsansorleri = lazy(() => import("./pages/products/InsanAsansorleri.tsx"));
const YukAsansorleri = lazy(() => import("./pages/products/YukAsansorleri.tsx"));
const PanoramikAsansorler = lazy(() => import("./pages/products/PanoramikAsansorler.tsx"));
const SedyeAsansorleri = lazy(() => import("./pages/products/SedyeAsansorleri.tsx"));
const VillaEngelliAsansorleri = lazy(() => import("./pages/products/VillaEngelliAsansorleri.tsx"));
const BakimArizaServisi = lazy(() => import("./pages/products/BakimArizaServisi.tsx"));
const RevizyonModernizasyon = lazy(() => import("./pages/products/RevizyonModernizasyon.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));

const queryClient = new QueryClient();

const RouteTracker = () => {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    const timer = setTimeout(() => {
      trackPageView(
        location.pathname,
        document.title || "Stil Asansör — Adana Asansör Kurulum, Bakım & Revizyon"
      );
    }, 150);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  if (location.pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <SiteIntro />
      <CookieConsent />
    </>
  );
};

const App = () => (
  <LanguageProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <RouteTracker />
          <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/hizmetler" element={<Hizmetler />} />
              <Route path="/urunler/insan-asansorleri" element={<InsanAsansorleri />} />
              <Route path="/urunler/yuk-asansorleri" element={<YukAsansorleri />} />
              <Route path="/urunler/panoramik-asansorler" element={<PanoramikAsansorler />} />
              <Route path="/urunler/sedye-asansorleri" element={<SedyeAsansorleri />} />
              <Route path="/urunler/villa-engelli-asansorleri" element={<VillaEngelliAsansorleri />} />
              <Route path="/urunler/bakim-ariza-servisi" element={<BakimArizaServisi />} />
              <Route path="/urunler/revizyon-modernizasyon" element={<RevizyonModernizasyon />} />

              <Route path="/projeler" element={<Projeler />} />
              <Route path="/projeler/:slug" element={<ProjectDetail />} />
              <Route path="/uretim-teknolojisi" element={<UretimTeknolojisiPage />} />
              <Route path="/rehber" element={<Rehber />} />
              <Route path="/bolgeler" element={<Bolgeler />} />
              <Route path="/bolgeler/:slug" element={<BolgeDetay />} />
              <Route path="/adana-asansor" element={<Navigate to="/bolgeler/adana-asansor-firmasi" replace />} />
              <Route path="/mersin-asansor" element={<Navigate to="/bolgeler/mersin-asansor-bakim" replace />} />
              <Route path="/osmaniye-asansor" element={<Navigate to="/bolgeler/osmaniye-asansor-montaj" replace />} />
              <Route path="/hatay-asansor" element={<Navigate to="/bolgeler/hatay-asansor-revizyon" replace />} />
              <Route path="/gaziantep-asansor" element={<Navigate to="/bolgeler/gaziantep-asansor-servisi" replace />} />
              <Route path="/nigde-asansor" element={<Navigate to="/bolgeler/nigde-asansor-hizmetleri" replace />} />
              <Route path="/kayseri-asansor" element={<Navigate to="/bolgeler/kayseri-asansor-sistemleri" replace />} />
              <Route path="/hakkimizda" element={<Hakkimizda />} />
              <Route path="/iletisim" element={<Iletisim />} />
              <Route path="/hesaplama" element={<Hesaplama />} />
              <Route path="/siparis-takip" element={<SiparisTakip />} />

              <Route path="/admin" element={<AdminDashboard />} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </LanguageProvider>
);

export default App;
