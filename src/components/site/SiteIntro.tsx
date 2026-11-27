import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import introLogo from "@/assets/still-logo-light.png";

const INTRO_SESSION_KEY = "stilasansor_intro_seen";
const REVEAL_DELAY_MS = 1200;
const UNMOUNT_DELAY_MS = 1650;

function readInitialIntroVisibility(pathname: string, search: string): boolean {
  if (typeof window === "undefined") return false;
  if (pathname.startsWith("/admin")) return false;

  try {
    const params = new URLSearchParams(search);
    if (params.get("intro") === "1") return true;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      window.sessionStorage?.setItem(INTRO_SESSION_KEY, "1");
      return false;
    }
    if (window.sessionStorage?.getItem(INTRO_SESSION_KEY) === "1") {
      return false;
    }
  } catch {
    return false;
  }

  return true;
}

export function SiteIntro() {
  const location = useLocation();
  const [visible, setVisible] = useState<boolean>(() =>
    readInitialIntroVisibility(location.pathname, location.search)
  );
  const [exiting, setExiting] = useState(false);

  const dismissIntro = useCallback(() => {
    try {
      window.sessionStorage?.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // Ignore storage access restrictions
    }
    setExiting(true);
  }, []);

  useEffect(() => {
    if (location.pathname.startsWith("/admin")) {
      setVisible(false);
      return;
    }
    const params = new URLSearchParams(location.search);
    if (params.get("intro") === "1") {
      setExiting(false);
      setVisible(true);
    }
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!visible) return;

    try {
      window.sessionStorage?.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // Ignore storage restrictions
    }

    const revealTimer = window.setTimeout(() => {
      setExiting(true);
    }, REVEAL_DELAY_MS);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dismissIntro();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(revealTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [visible, dismissIntro]);

  useEffect(() => {
    if (!visible || !exiting) return;
    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, UNMOUNT_DELAY_MS - REVEAL_DELAY_MS);

    return () => {
      window.clearTimeout(hideTimer);
    };
  }, [visible, exiting]);

  if (!visible || location.pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <div
      data-testid="stilasansor-site-intro"
      role="dialog"
      aria-modal="true"
      aria-label="Stil Asansör Açılış İntrosu"
      onClick={dismissIntro}
      className={`fixed inset-0 z-[120] flex items-center justify-center overflow-hidden bg-white transition-opacity duration-500 ${
        exiting ? "pointer-events-none opacity-0" : "cursor-pointer opacity-100"
      }`}
    >
      {/* Sol ve Sağ Aydınlık Asansör Kapıları */}
      <div
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-1/2 bg-white border-r border-amber-400/35 shadow-[8px_0_32px_rgba(217,119,6,0.08)] transition-transform duration-700 ease-out ${
          exiting ? "-translate-x-full" : "translate-x-0"
        }`}
      />
      <div
        aria-hidden="true"
        className={`absolute inset-y-0 right-0 w-1/2 bg-white border-l border-amber-400/35 shadow-[-8px_0_32px_rgba(217,119,6,0.08)] transition-transform duration-700 ease-out ${
          exiting ? "translate-x-full" : "translate-x-0"
        }`}
      />

      {/* Belirgin Beyaz Merkez Sahne */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative z-10 mx-4 flex max-w-[620px] w-full flex-col items-center rounded-3xl border border-slate-200/90 bg-white px-7 py-10 sm:px-14 sm:py-12 shadow-[0_24px_80px_-20px_rgba(15,23,42,0.16)] transition-all duration-500 ${
          exiting ? "scale-95 opacity-0" : "stilasansor-intro-card-in scale-100 opacity-100"
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.09),transparent_70%)]"
        >
          <div className="stilasansor-intro-beam h-full w-1/3 bg-gradient-to-r from-transparent via-amber-200/40 to-transparent" />
        </div>

        <img
          src={introLogo}
          alt="STİL ASANSÖRLERİ — Kurulum, Bakım ve Revizyon Merkezi"
          width={680}
          height={257}
          loading="eager"
          decoding="sync"
          className="stilasansor-intro-logo-in relative z-10 h-auto w-[280px] sm:w-[400px] md:w-[440px] select-none object-contain"
        />

        <div className="mt-6 flex flex-col items-center gap-1.5 text-center relative z-10">
          <p className="font-display text-xs sm:text-sm font-extrabold uppercase tracking-[0.18em] text-amber-700">
            1972&apos;DEN GÜNÜMÜZE • STİLL ASANSÖRLERİ®
          </p>
          <p className="text-xs sm:text-sm font-semibold text-slate-700">
            Geçmişten Gelen Tecrübe, Geleceğe Yükselen Teknoloji — Kaliteyi Zirveye Taşıyoruz
          </p>
        </div>

        <div className="relative z-10 mt-6 h-1.5 w-56 sm:w-64 overflow-hidden rounded-full bg-slate-100 border border-slate-200/70">
          <div className="stilasansor-intro-progress h-full rounded-full bg-gradient-to-r from-amber-500 via-amber-600 to-slate-900" />
        </div>

        <button
          type="button"
          onClick={dismissIntro}
          aria-label="Giriş animasyonunu atla"
          className="relative z-10 mt-5 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-5 py-2 font-display text-xs font-bold tracking-tight text-slate-800 transition hover:border-amber-500 hover:bg-amber-50 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        >
          Girişi Atla
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}

export default SiteIntro;
