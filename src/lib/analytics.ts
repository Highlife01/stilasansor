/**
 * Stil Asansör - Çerez İzni & Google Analytics (GA4) Yönetimi
 * KVKK, GDPR ve ePrivacy uyumlu: izin verilmeden hiçbir ölçüm başlatılmaz.
 *
 * Ziyaretçi/dönüşüm verileri tarayıcıda SAKLANMAZ; gerçek veriler yalnızca GA4'te toplanır.
 * İzin tercihi birinci taraf çerezde tutulur (localStorage kullanılmaz).
 */

import { getPref, removePref, setPref } from "@/lib/clientPrefs";

export type CookieConsentStatus = "granted" | "denied" | null;

const CONSENT_STORAGE_KEY = "stilasansor_cookie_consent";
const CONSENT_DATE_KEY = "stilasansor_consent_timestamp";

const DEFAULT_GA_ID = "G-STILASANSOR01";

export type AnalyticsEventParams = Record<string, string | number | boolean | undefined>;

interface WindowWithGtag extends Window {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  [key: `ga-disable-${string}`]: boolean | undefined;
}

function getGtagWindow(): WindowWithGtag {
  return window as unknown as WindowWithGtag;
}

class AnalyticsManager {
  private consentListeners: Set<(consent: CookieConsentStatus) => void> = new Set();
  private currentConsent: CookieConsentStatus = null;
  private gaInitialized = false;

  constructor() {
    this.init();
  }

  private init() {
    if (typeof window === "undefined") return;

    try {
      const savedConsent = getPref(CONSENT_STORAGE_KEY) as CookieConsentStatus;
      if (savedConsent === "granted" || savedConsent === "denied") {
        this.currentConsent = savedConsent;
      }
      if (this.currentConsent === "granted") {
        this.initGA();
      }
    } catch (e) {
      console.warn("Analytics initialization notice:", e);
    }
  }

  public getConsent(): CookieConsentStatus {
    return this.currentConsent;
  }

  private expireAnalyticsCookies() {
    if (typeof document === "undefined" || typeof window === "undefined") return;
    try {
      const gaId = (import.meta.env.VITE_GA_MEASUREMENT_ID || DEFAULT_GA_ID).replace(/^G-/, "");
      const cookieNames = ["_ga", "_gid", "_gat", `_ga_${gaId}`];
      const host = window.location.hostname;
      const rootDomain = host.includes(".") ? `.${host.replace(/^www\./, "")}` : "";
      for (const name of cookieNames) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`;
        if (rootDomain) {
          document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${rootDomain}; SameSite=Lax`;
        }
      }
    } catch {
      // Ignore cookie expiration errors
    }
  }

  private revokeGA() {
    if (typeof window === "undefined") return;
    try {
      const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID || DEFAULT_GA_ID;
      const win = getGtagWindow();
      win[`ga-disable-${gaId}`] = true;

      if (typeof win.gtag === "function") {
        win.gtag("consent", "update", {
          analytics_storage: "denied",
          ad_storage: "denied",
          functionality_storage: "denied",
          personalization_storage: "denied",
        });
      }

      const script = document.getElementById("ga4-script");
      if (script && script.parentNode) {
        script.parentNode.removeChild(script);
      }
      this.gaInitialized = false;
      this.expireAnalyticsCookies();
    } catch {
      // Ignore GA revocation errors
    }
  }

  public setConsent(status: "granted" | "denied") {
    this.currentConsent = status;

    try {
      if (typeof window !== "undefined") {
        setPref(CONSENT_STORAGE_KEY, status);
        setPref(CONSENT_DATE_KEY, new Date().toISOString());

        if (status === "granted") {
          this.initGA();
          this.trackPageView(window.location.pathname, document.title);
        } else {
          this.revokeGA();
        }

        this.notifyConsentListeners();
      }
    } catch (e) {
      console.warn("Set consent error:", e);
    }
  }

  public resetConsent() {
    this.currentConsent = null;
    try {
      if (typeof window !== "undefined") {
        removePref(CONSENT_STORAGE_KEY);
        removePref(CONSENT_DATE_KEY);
        this.revokeGA();
        this.notifyConsentListeners();
      }
    } catch (e) {
      console.warn("Reset consent error:", e);
    }
  }

  public subscribeConsent(callback: (consent: CookieConsentStatus) => void): () => void {
    this.consentListeners.add(callback);
    callback(this.currentConsent);
    return () => this.consentListeners.delete(callback);
  }

  private notifyConsentListeners() {
    this.consentListeners.forEach((cb) => cb(this.currentConsent));
  }

  public initGA() {
    if (this.currentConsent !== "granted" || this.gaInitialized || typeof window === "undefined") return;

    try {
      const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID || DEFAULT_GA_ID;
      const win = getGtagWindow();
      win[`ga-disable-${gaId}`] = false;

      win.dataLayer = win.dataLayer || [];
      function gtag(...args: unknown[]) {
        win.dataLayer?.push(args);
      }
      win.gtag = gtag;

      gtag("consent", "default", {
        analytics_storage: "granted",
        ad_storage: "denied",
        wait_for_update: 500,
      });

      gtag("js", new Date());
      gtag("config", gaId, {
        page_path: window.location.pathname,
        cookie_domain: window.location.hostname,
        send_page_view: true,
      });

      if (!document.getElementById("ga4-script")) {
        const script = document.createElement("script");
        script.id = "ga4-script";
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
        document.head.appendChild(script);
      }

      this.gaInitialized = true;
    } catch (e) {
      console.warn("GA4 initialization error:", e);
    }
  }

  public trackPageView(path: string, title?: string) {
    if (typeof window === "undefined") return;
    if (path.startsWith("/admin")) return;
    if (this.currentConsent !== "granted") return;

    const win = getGtagWindow();
    if (typeof win.gtag === "function") {
      try {
        win.gtag("event", "page_view", {
          page_title: title || document.title || "Stil Asansör",
          page_location: window.location.href,
          page_path: path,
          language: document.documentElement.lang || "tr",
        });
      } catch {
        // Ignore analytics dispatch errors
      }
    }
  }

  public trackEvent(eventName: string, params: AnalyticsEventParams = {}) {
    const win = getGtagWindow();
    if (this.currentConsent === "granted" && typeof win.gtag === "function") {
      try {
        win.gtag("event", eventName, params);
      } catch {
        // Ignore analytics dispatch errors
      }
    }
  }
}

export const analyticsManager = new AnalyticsManager();

export const getCookieConsent = () => analyticsManager.getConsent();
export const setCookieConsent = (status: "granted" | "denied") => analyticsManager.setConsent(status);
export const resetCookieConsent = () => analyticsManager.resetConsent();
export const subscribeCookieConsent = (cb: (consent: CookieConsentStatus) => void) =>
  analyticsManager.subscribeConsent(cb);

export const trackPageView = (path: string, title?: string) => analyticsManager.trackPageView(path, title);
export const trackEvent = (name: string, params?: AnalyticsEventParams) =>
  analyticsManager.trackEvent(name, params);
