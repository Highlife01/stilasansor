import { describe, it, expect, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { SiteIntro } from "@/components/site/SiteIntro";
import {
  getCookieConsent,
  setCookieConsent,
  resetCookieConsent,
  trackPageView,
} from "@/lib/analytics";
import { SEO_KEYWORD_DATABASE, detectKeywordCannibalization } from "@/data/seoKeywordMap";
import { GEO_QUESTIONS_DATABASE } from "@/data/geoQuestionsData";
import { trackConversion } from "@/lib/conversionTracker";
import { LanguageProvider } from "@/context/LanguageContext";
import { Hero } from "@/components/site/Hero";
import { ElevatorConfiguratorSection } from "@/components/site/ElevatorConfiguratorSection";
import fs from "fs";
import path from "path";

describe("1. Multilingual Cookie Consent & First-Party Analytics", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    resetCookieConsent();
  });

  it("should not load GA or store anything in localStorage before consent or after revocation", () => {
    expect(getCookieConsent()).toBeNull();
    trackPageView("/urunler/oncesi", "İzinsiz Ziyaret");
    expect(document.getElementById("ga4-script")).toBeNull();

    setCookieConsent("granted");
    expect(getCookieConsent()).toBe("granted");
    expect(document.cookie).toContain("stilasansor_cookie_consent=granted");
    expect(document.getElementById("ga4-script")).not.toBeNull();

    // Revoke consent: GA disabled, script removed
    setCookieConsent("denied");
    expect(getCookieConsent()).toBe("denied");
    expect(document.getElementById("ga4-script")).toBeNull();
    expect((window as unknown as Record<string, unknown>)["ga-disable-G-STILASANSOR01"]).toBe(true);

    // Hiçbir ziyaretçi/dönüşüm verisi localStorage'a yazılmamalı
    expect(localStorage.length).toBe(0);
  });

  it("CookieConsent copy must accurately disclose third-party Google integrations", () => {
    const cookieConsentPath = path.resolve(__dirname, "../components/site/CookieConsent.tsx");
    const content = fs.readFileSync(cookieConsentPath, "utf-8");
    expect(content).not.toContain("asla 3. taraflarla paylaşılmaz");
    expect(content).not.toContain("never sold or shared with third parties");
    expect(content).toContain("Google Analytics");
  });
});

describe("2. Search Engine Verification & Hreflang", () => {
  it("index.html should declare canonical and strictly tr, en, ar hreflang", () => {
    const indexPath = path.resolve(__dirname, "../../index.html");
    const indexContent = fs.readFileSync(indexPath, "utf-8");

    expect(indexContent).not.toContain('content=""');
    expect(indexContent).toContain('rel="canonical" href="https://www.stilasansor.com.tr/"');
    expect(indexContent).toContain('hreflang="x-default" href="https://www.stilasansor.com.tr/"');
    expect(indexContent).toContain('hreflang="tr" href="https://www.stilasansor.com.tr/"');
    expect(indexContent).toContain('hreflang="en" href="https://www.stilasansor.com.tr/?lang=en"');
    expect(indexContent).toContain('hreflang="ar" href="https://www.stilasansor.com.tr/?lang=ar"');
    expect(indexContent).toContain("stilasansor.web.app");
    expect(indexContent).toContain("stilasansor.firebaseapp.com");
    expect(indexContent).toContain('"https://www.stilasansor.com.tr"');
    expect(indexContent).toContain("window.location.replace(");
    expect(indexContent).toContain('"/gaziantep-asansor": "/bolgeler/gaziantep-asansor-servisi"');
    expect(indexContent).toContain('property="og:image:width" content="1200"');
    expect(indexContent).toContain('property="og:image:height" content="630"');
    expect(indexContent).not.toContain('hreflang="de"');
    expect(indexContent).not.toContain('hreflang="ru"');
    expect(indexContent).not.toMatch(/acarpen|firatpen|pimapen|winsa/i);
  });

  it("NotFound page should enforce noindex so soft-404 routes are not indexed", () => {
    const notFoundPath = path.resolve(__dirname, "../pages/NotFound.tsx");
    const content = fs.readFileSync(notFoundPath, "utf-8");
    expect(content).toContain("noindex");
  });
});

describe("3. IndexNow Automation & Endpoints", () => {
  it("ping-indexnow.mjs should exist, use www.stilasansor.com.tr exclusively, and include all 3 endpoints", () => {
    const scriptPath = path.resolve(__dirname, "../../scripts/ping-indexnow.mjs");
    expect(fs.existsSync(scriptPath)).toBe(true);
    const scriptContent = fs.readFileSync(scriptPath, "utf-8");

    expect(scriptContent).toContain("www.stilasansor.com.tr");
    expect(scriptContent).not.toMatch(/acarpen/i);
    expect(scriptContent).toContain("https://www.bing.com/indexnow");
    expect(scriptContent).toContain("https://yandex.com/indexnow");
    expect(scriptContent).toContain("https://api.indexnow.org/indexnow");
  });

  it("IndexNow verification key file should exist in public directory", () => {
    const key = "f4a91c82e7d043b68519c2a4d8e7103f";
    const keyPath = path.resolve(__dirname, `../../public/${key}.txt`);
    expect(fs.existsSync(keyPath)).toBe(true);
    expect(fs.readFileSync(keyPath, "utf-8").trim()).toBe(key);
  });
});

describe("4. International SEO & GEO (AI Search Engines)", () => {
  it("llms.txt, llms-full.txt and ai.txt should exist and contain verified Stil Asansor elevator details", () => {
    const llmsPath = path.resolve(__dirname, "../../public/llms.txt");
    const llmsFullPath = path.resolve(__dirname, "../../public/llms-full.txt");
    const aiTxtPath = path.resolve(__dirname, "../../public/ai.txt");

    expect(fs.existsSync(llmsPath)).toBe(true);
    expect(fs.existsSync(llmsFullPath)).toBe(true);
    expect(fs.existsSync(aiTxtPath)).toBe(true);

    const fullContent = fs.readFileSync(llmsFullPath, "utf-8");
    expect(fullContent).toContain("Stil Asansör");
    expect(fullContent).toContain("Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana");
    expect(fullContent).toContain("+90 (322) 224 16 16");
    expect(fullContent).toContain("+90 544 675 16 51");
    expect(fullContent).toContain("EN 81-20");
    expect(fullContent).toContain("Gaziantep");
    expect(fullContent).not.toMatch(/acarpen|firatpen|winsa|pimapen/i);

    const aiContent = fs.readFileSync(aiTxtPath, "utf-8");
    expect(aiContent).toContain("Gaziantep");
    expect(aiContent).toContain("Entity-Founded: 1972");
  });

  it("robots.txt should permit AI search crawlers (GEO) and reference llms.txt & ai.txt", () => {
    const robotsPath = path.resolve(__dirname, "../../public/robots.txt");
    expect(fs.existsSync(robotsPath)).toBe(true);
    const robotsContent = fs.readFileSync(robotsPath, "utf-8");

    expect(robotsContent).toContain("User-agent: GPTBot");
    expect(robotsContent).toContain("User-agent: PerplexityBot");
    expect(robotsContent).toContain("User-agent: ClaudeBot");
    expect(robotsContent).toContain("User-agent: Applebot");
    expect(robotsContent).toContain("llms.txt");
    expect(robotsContent).toContain("ai.txt");
  });

  it("prerender script should produce valid semantic static HTML with www.stilasansor.com.tr canonical, hreflang and SpeakableSpecification", () => {
    const homeHtmlPath = path.resolve(__dirname, "../../dist/index.html");
    const regionalHtmlPath = path.resolve(
      __dirname,
      "../../dist/bolgeler/adana-asansor-firmasi/index.html"
    );
    expect(fs.existsSync(homeHtmlPath)).toBe(true);
    expect(fs.existsSync(regionalHtmlPath)).toBe(true);

    const homeHtml = fs.readFileSync(homeHtmlPath, "utf-8");
    expect(homeHtml).toContain('rel="canonical" href="https://www.stilasansor.com.tr/"');
    expect(homeHtml).toContain('"url": "https://www.stilasansor.com.tr/"');

    const html = fs.readFileSync(regionalHtmlPath, "utf-8");
    expect(html).toContain("<title>Adana Asansör Firması – Montaj, Bakım ve Servis | Stil</title>");
    expect(html).toContain(
      'rel="canonical" href="https://www.stilasansor.com.tr/bolgeler/adana-asansor-firmasi"'
    );
    expect(html).toContain(
      'hreflang="en" href="https://www.stilasansor.com.tr/bolgeler/adana-asansor-firmasi?lang=en"'
    );
    expect(html).toContain(
      'hreflang="ar" href="https://www.stilasansor.com.tr/bolgeler/adana-asansor-firmasi?lang=ar"'
    );
    expect(html).toContain('id="static-prerender-jsonld"');
    expect(html).toContain("SpeakableSpecification");
    expect(html).toContain("prerender-table");
    expect(html).toContain("prerender-faqs");
  });

  it("sitemap.xml should contain valid www.stilasansor.com.tr URLs exclusively and updated lastmod", () => {
    const sitemapPath = path.resolve(__dirname, "../../public/sitemap.xml");
    const content = fs.readFileSync(sitemapPath, "utf-8");
    const locs = [...content.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

    expect(locs.length).toBeGreaterThanOrEqual(29);
    expect(locs.every((u) => u.startsWith("https://www.stilasansor.com.tr/"))).toBe(true);
    expect(content).toContain("<loc>https://www.stilasansor.com.tr/</loc>");
    expect(content).toContain("<loc>https://www.stilasansor.com.tr/hesaplama</loc>");
    expect(content).toContain("<loc>https://www.stilasansor.com.tr/urunler/insan-asansorleri</loc>");
    expect(content).toContain("<loc>https://www.stilasansor.com.tr/bolgeler/adana-asansor-firmasi</loc>");
    expect(content).toContain('xhtml:link rel="alternate" hreflang="en"');
    expect(content).toMatch(/2026-12-\d{2}/);
    expect(content).not.toMatch(/acarpen/i);
  });

  it("entity.jsonld should exist, declare Organization and WebSite schema for www.stilasansor.com.tr", () => {
    const entityPath = path.resolve(__dirname, "../../public/entity.jsonld");
    expect(fs.existsSync(entityPath)).toBe(true);
    const content = fs.readFileSync(entityPath, "utf-8");
    const json = JSON.parse(content);
    expect(json["@context"]).toBe("https://schema.org");
    expect(content).toContain("https://www.stilasansor.com.tr/");
    const org = json["@graph"].find(
      (node: { "@id"?: string }) => node["@id"] === "https://www.stilasansor.com.tr/#organization"
    );
    expect(org.areaServed.length).toBeGreaterThanOrEqual(7);
    expect(org.hasOfferCatalog).toBeDefined();
    expect(org.logo.width).toBe(680);
    expect(org.logo.height).toBe(257);
    expect(org.sameAs).not.toContain("https://www.stilasansor.com.tr/");
    expect(content).not.toMatch(/acarpen/i);
  });

  it("all Stil Asansor favicon, app icon, manifest and Organization logo assets should exist and be linked", () => {
    const publicDir = path.resolve(__dirname, "../../public");
    const requiredAssets = [
      "favicon.svg",
      "favicon.ico",
      "favicon-32x32.png",
      "favicon-16x16.png",
      "apple-touch-icon.png",
      "pwa-192x192.png",
      "pwa-512x512.png",
      "masked-icon.svg",
      "site.webmanifest",
      "assets/stilasansor-logo.png",
    ];
    for (const rel of requiredAssets) {
      expect(fs.existsSync(path.join(publicDir, rel))).toBe(true);
    }

    const indexHtml = fs.readFileSync(path.resolve(__dirname, "../../index.html"), "utf-8");
    expect(indexHtml).toContain('href="/favicon.svg"');
    expect(indexHtml).toContain('href="/favicon-32x32.png"');
    expect(indexHtml).toContain('href="/favicon.ico"');
    expect(indexHtml).toContain('href="/apple-touch-icon.png"');
    expect(indexHtml).toContain('href="/site.webmanifest"');
  });
});

describe("5. Branded Architectural Site Entry Intro & Asset Optimization", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it("stages the official Stil Asansor intro logo under 120 KB and wires SiteIntro into App.tsx", () => {
    const logoAssetPath = path.resolve(__dirname, "../assets/still-logo-light.png");
    expect(fs.existsSync(logoAssetPath)).toBe(true);
    expect(fs.statSync(logoAssetPath).size).toBeLessThan(120 * 1024);

    const appContent = fs.readFileSync(path.resolve(__dirname, "../App.tsx"), "utf-8");
    expect(appContent).toContain("SiteIntro");
  });

  it("renders SiteIntro once per session on public routes, supports instant skip, and skips /admin", () => {
    const { unmount } = render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ["/"] },
        React.createElement(SiteIntro)
      )
    );

    expect(screen.getByTestId("stilasansor-site-intro")).toBeInTheDocument();
    expect(
      screen.getByAltText("STİL ASANSÖRLERİ — Kurulum, Bakım ve Revizyon Merkezi")
    ).toBeInTheDocument();
    expect(sessionStorage.getItem("stilasansor_intro_seen")).toBe("1");

    const skipButton = screen.getByRole("button", { name: "Giriş animasyonunu atla" });
    fireEvent.click(skipButton);
    unmount();

    // Subsequent visit in same session must not replay automatically
    render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ["/"] },
        React.createElement(SiteIntro)
      )
    );
    expect(screen.queryByTestId("stilasansor-site-intro")).toBeNull();

    // Admin routes must never mount SiteIntro even in a fresh session
    sessionStorage.clear();
    render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ["/admin"] },
        React.createElement(SiteIntro)
      )
    );
    expect(screen.queryByTestId("stilasansor-site-intro")).toBeNull();
  });
});

describe("6. SEO + GEO Master Audit, Keyword Strategy & CRO Conversion Gating", () => {
  beforeEach(() => {
    localStorage.clear();
    resetCookieConsent();
  });

  it("should provide 300+ unique SEO/GEO queries with zero keyword cannibalization conflicts", () => {
    expect(SEO_KEYWORD_DATABASE.length).toBeGreaterThanOrEqual(300);
    const conflicts = detectKeywordCannibalization();
    expect(conflicts).toEqual([]);
  });

  it("should provide 100+ verified GEO Q&As across all core service categories", () => {
    expect(GEO_QUESTIONS_DATABASE.length).toBeGreaterThanOrEqual(100);
    for (const q of GEO_QUESTIONS_DATABASE) {
      expect(q.question.length).toBeGreaterThan(10);
      expect(q.answer.length).toBeGreaterThan(30);
      expect(q.targetUrl.startsWith("/")).toBe(true);
    }
  });

  it("prerendered dist/404.html and dist/admin/index.html must enforce noindex and strip unverified claims", () => {
    const notFoundPath = path.resolve(__dirname, "../../dist/404.html");
    const adminPath = path.resolve(__dirname, "../../dist/admin/index.html");
    const homeHtmlPath = path.resolve(__dirname, "../../dist/index.html");

    expect(fs.existsSync(notFoundPath)).toBe(true);
    expect(fs.existsSync(adminPath)).toBe(true);

    const notFoundHtml = fs.readFileSync(notFoundPath, "utf-8");
    expect(notFoundHtml).toContain("noindex");
    expect(notFoundHtml).not.toMatch(/rel=["']canonical["']|hreflang=|property=["']og:url["']|ALIAS_MAP/i);

    const adminHtml = fs.readFileSync(adminPath, "utf-8");
    expect(adminHtml).toContain("noindex, nofollow, noarchive");
    expect(adminHtml).not.toMatch(/rel=["']canonical["']|hreflang=|ALIAS_MAP/i);

    const rehberPath = path.resolve(__dirname, "../../dist/rehber/index.html");
    const rehberHtml = fs.readFileSync(rehberPath, "utf-8");
    expect(rehberHtml).toContain("GEO-001");
    expect(rehberHtml).toContain("GEO-105");
    expect((rehberHtml.match(/"@type":\s*"Question"/g) || []).length).toBeGreaterThanOrEqual(105);

    const rssPath = path.resolve(__dirname, "../../public/rss.xml");
    expect(fs.existsSync(rssPath)).toBe(true);
    expect(fs.readFileSync(rssPath, "utf-8")).toContain("https://www.stilasansor.com.tr/rss.xml");

    const homeHtml = fs.readFileSync(homeHtmlPath, "utf-8");
    expect(homeHtml).not.toMatch(/yetkili\s*(?:üretici\s*)?bayi/i);
    expect(homeHtml).not.toContain("AggregateRating");
    expect(homeHtml).not.toMatch(/müdahale\s+müdahalesi|20\+\s*yıl/i);
    expect(homeHtml).toContain("Gaziantep");

    const heroAssetPath = path.resolve(__dirname, "../../public/assets/stilasansor-hero.jpg");
    expect(fs.statSync(heroAssetPath).size).toBeLessThan(250 * 1024);
  });

  it("CRO conversionTracker forwards to GA only with consent and never stores counters locally", () => {
    const calls: unknown[][] = [];
    const win = window as unknown as { gtag?: (...a: unknown[]) => void };

    trackConversion("whatsapp_click", "İzinsiz Test");
    expect(localStorage.length).toBe(0);

    setCookieConsent("granted");
    win.gtag = (...args: unknown[]) => {
      calls.push(args);
    };
    trackConversion("whatsapp_click", "İzinli Test");
    expect(calls.some((c) => c[0] === "event" && c[1] === "whatsapp_click")).toBe(true);
    expect(localStorage.length).toBe(0);

    setCookieConsent("denied");
    calls.length = 0;
    trackConversion("whatsapp_click", "Red Sonrası");
    expect(calls.length).toBe(0);
  });

  it("Hero renders cleanly without the configurator card, and ElevatorConfiguratorSection renders below on Index", () => {
    const { container: heroContainer, unmount: unmountHero } = render(
      React.createElement(
        LanguageProvider,
        null,
        React.createElement(
          MemoryRouter,
          { initialEntries: ["/"] },
          React.createElement(Hero)
        )
      )
    );
    expect(heroContainer.textContent).not.toContain("Sistem, Durak & Kabin Seçin");
    expect(heroContainer.querySelector('a[href="#kesif-yapilandirici"]')).not.toBeNull();
    unmountHero();

    const { container: cfgContainer, unmount: unmountCfg } = render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ["/"] },
        React.createElement(ElevatorConfiguratorSection)
      )
    );
    expect(cfgContainer.querySelector("section#kesif-yapilandirici")).not.toBeNull();
    expect(cfgContainer.textContent).toContain("Asansör Keşif & Bakım Yapılandırıcı");
    expect(cfgContainer.textContent).toContain("Sistem, Durak & Kabin Seçin");
    unmountCfg();

    const indexSource = fs.readFileSync(
      path.resolve(__dirname, "../pages/Index.tsx"),
      "utf-8"
    );
    expect(indexSource.indexOf("<Hero />")).toBeGreaterThan(-1);
    expect(indexSource.indexOf("<ElevatorConfiguratorSection />")).toBeGreaterThan(
      indexSource.indexOf("<Hero />")
    );
  });
});
