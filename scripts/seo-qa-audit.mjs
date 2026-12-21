import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const publicDir = path.join(rootDir, "public");

const BASE_URL = "https://www.stilasansor.com.tr";

const FORBIDDEN_UNVERIFIED_REGEX =
  /yetkili\s*(?:üretici\s*)?bayi|resmi\s*yetkili|authorized\s*dealer|aggregaterating/i;

const FORBIDDEN_COPY_REGRESSION_REGEX =
  /müdahale\s+müdahalesi|20\+\s*yıllık|20\+\s*yıl\b/i;

const failures = [];
const warnings = [];
const passes = [];

function pass(msg) {
  passes.push(msg);
}
function warn(msg) {
  warnings.push(msg);
}
function fail(msg) {
  failures.push(msg);
}

function readUtf8(filePath) {
  return fs.readFileSync(filePath, "utf-8");
}

function auditHtmlFiles() {
  if (!fs.existsSync(distDir)) {
    fail("dist/ klasörü bulunamadı; önce 'npm run build' çalıştırın.");
    return;
  }

  const expectedRoutes = [
    "/",
    "/hesaplama",
    "/hizmetler",
    "/urunler/insan-asansorleri",
    "/urunler/yuk-asansorleri",
    "/urunler/panoramik-asansorler",
    "/urunler/sedye-asansorleri",
    "/urunler/villa-engelli-asansorleri",
    "/urunler/bakim-ariza-servisi",
    "/urunler/revizyon-modernizasyon",
    "/bolgeler",
    "/bolgeler/adana-asansor-firmasi",
    "/bolgeler/mersin-asansor-bakim",
    "/bolgeler/osmaniye-asansor-montaj",
    "/bolgeler/hatay-asansor-revizyon",
    "/bolgeler/gaziantep-asansor-servisi",
    "/bolgeler/kayseri-asansor-sistemleri",
    "/bolgeler/nigde-asansor-hizmetleri",
    "/rehber",
    "/projeler",
    "/uretim-teknolojisi",
    "/hakkimizda",
    "/iletisim",
    "/siparis-takip",
    "/projeler/site-apartman-asansor-projeleri",
    "/projeler/hastane-saglik-projeleri",
    "/projeler/okul-universite-projeleri",
    "/projeler/otel-turizm-projeleri",
    "/projeler/insaat-mutahhit-projeleri",
  ];

  const seenTitles = new Map();
  const seenOgAlts = new Map();

  for (const route of expectedRoutes) {
    const htmlPath =
      route === "/"
        ? path.join(distDir, "index.html")
        : path.join(distDir, ...route.split("/").filter(Boolean), "index.html");

    if (!fs.existsSync(htmlPath)) {
      fail(`Prerender eksik sayfa: ${route} -> ${path.relative(rootDir, htmlPath)}`);
      continue;
    }

    const html = readUtf8(htmlPath);
    const expectedCanonical = `${BASE_URL}${route === "/" ? "/" : route}`;

    const titleMatch = html.match(/<title>(.*?)<\/title>/is);
    const title = titleMatch?.[1]?.trim() || "";
    if (!title) {
      fail(`${route}: Boş <title> etiketi.`);
    } else {
      if (seenTitles.has(title)) {
        fail(`${route}: Tekrarlanan <title> (${seenTitles.get(title)} ile aynı): ${title}`);
      } else {
        seenTitles.set(title, route);
      }
      if (title.length > 65) {
        fail(`${route}: Başlık 65 karakterden uzun (SERP'te kırpılır, ${title.length} kar.): "${title}"`);
      }
    }

    const descMatch = html.match(/<meta\s+name=["']description["']\s+content=(?:"([^"]*)"|'([^']*)')/is);
    const desc = (descMatch?.[1] ?? descMatch?.[2] ?? "").trim();
    if (desc.length < 100) {
      fail(`${route}: Meta description çok kısa (${desc.length} kar., min 100).`);
    } else if (desc.length > 165) {
      warn(`${route}: Meta description 165 karakterden uzun (${desc.length} kar.).`);
    }

    const ogAltMatch = html.match(/<meta\s+property=["']og:image:alt["']\s+content=(?:"([^"]*)"|'([^']*)')/is);
    const ogAlt = (ogAltMatch?.[1] ?? ogAltMatch?.[2] ?? "").trim();
    if (!ogAlt) {
      fail(`${route}: og:image:alt etiketi eksik.`);
    } else if (seenOgAlts.has(ogAlt)) {
      fail(`${route}: Tekrarlanan og:image:alt (${seenOgAlts.get(ogAlt)} ile aynı): ${ogAlt}`);
    } else {
      seenOgAlts.set(ogAlt, route);
    }

    if (/content=(?:"\s*"|'\s*')/i.test(html.match(/<meta\s+name=["'](?:google-site-verification|msvalidate\.01|yandex-verification)["'][^>]*>/i)?.[0] || "")) {
      fail(`${route}: Boş verification meta etiketi (content="") tespit edildi.`);
    }

    const h1Count = (html.match(/<h1\b/gi) || []).length;
    if (h1Count !== 1) {
      fail(`${route}: Prerender HTML içinde tam 1 adet <h1> beklenirken ${h1Count} adet bulundu.`);
    }

    const canonicalMatch = html.match(/<link\s+rel=["']canonical["']\s+href=(?:"([^"]*)"|'([^']*)')/i);
    const canonicalHref = canonicalMatch?.[1] ?? canonicalMatch?.[2];
    if (!canonicalHref || canonicalHref !== expectedCanonical) {
      fail(`${route}: Canonical uyumsuz. Beklenen: ${expectedCanonical}, Bulunan: ${canonicalHref}`);
    }

    for (const lang of ["x-default", "tr", "en", "ar"]) {
      const re = new RegExp(`<link\\s+rel=["']alternate["']\\s+hreflang=["']${lang}["']`, "i");
      if (!re.test(html)) {
        fail(`${route}: hreflang="${lang}" bağlantısı eksik.`);
      }
    }

    const jsonLdMatch = html.match(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i);
    if (!jsonLdMatch) {
      fail(`${route}: Statik JSON-LD bloğu bulunamadı.`);
    } else {
      try {
        const parsed = JSON.parse(jsonLdMatch[1]);
        if (!Array.isArray(parsed["@graph"]) || parsed["@graph"].length < 2) {
          fail(`${route}: JSON-LD @graph geçersiz.`);
        }
        const bareProducts = parsed["@graph"].filter(
          (n) => n["@type"] === "Product" && !n.offers && !n.review && !n.aggregateRating
        );
        if (bareProducts.length > 0) {
          fail(`${route}: offers/review/aggregateRating içermeyen Product şeması bulundu (GSC uyarısı).`);
        }
        if (route === "/rehber") {
          const faqNode = parsed["@graph"].find((n) => n["@type"] === "FAQPage");
          const qCount = Array.isArray(faqNode?.mainEntity) ? faqNode.mainEntity.length : 0;
          if (qCount < 105) {
            fail(`/rehber: FAQPage JSON-LD içinde en az 105 soru beklenirken ${qCount} bulundu.`);
          }
          if (!html.includes("GEO-001") || !html.includes("GEO-105")) {
            fail("/rehber: Prerender HTML içinde GEO-001..GEO-105 soru havuzu eksik.");
          }
        }
      } catch (err) {
        fail(`${route}: JSON-LD parse hatası: ${err.message}`);
      }
    }

    if (FORBIDDEN_UNVERIFIED_REGEX.test(html)) {
      const match = html.match(FORBIDDEN_UNVERIFIED_REGEX);
      fail(`${route}: Doğrulanmamış ifade tespit edildi: "${match?.[0]}"`);
    }

    if (FORBIDDEN_COPY_REGRESSION_REGEX.test(html)) {
      const match = html.match(FORBIDDEN_COPY_REGRESSION_REGEX);
      fail(`${route}: Tutarsız/hatalı metin kalıntısı tespit edildi: "${match?.[0]}"`);
    }

    if (!/property=["']og:image:width["']\s+content=["']1200["']/i.test(html) || !/property=["']og:image:height["']\s+content=["']630["']/i.test(html)) {
      fail(`${route}: og:image:width/height (1200x630) meta etiketleri eksik.`);
    }

    if (!/class=["']geo-summary["']/i.test(html)) {
      fail(`${route}: Speakable uyumlu .geo-summary sınıfı eksik.`);
    }
  }
  pass(`Prerender kontrolü: ${expectedRoutes.length} kamusal rota benzersiz title (<=65 kar.), desc (100-165), unique og:image:alt, H1=1, canonical, hreflang, OG 1200x630, geo-summary, 105+ rehber GEO Q&A ve GSC-uyumlu JSON-LD ile doğrulandı.`);

  // Homepage bundle hygiene: ensure heavy Firebase SDK chunks are never eagerly modulepreloaded
  const homeHtml = readUtf8(path.join(distDir, "index.html"));
  if (/modulepreload[^>]+vendor-firebase-/i.test(homeHtml)) {
    fail("dist/index.html içinde Firebase paketi (vendor-firebase-*) başlangıçta modulepreload ediliyor.");
  } else {
    pass("dist/index.html başlangıç yükü Firebase SDK'sından tamamen arındırıldı (lazy-only).");
  }

  // /admin/index.html check
  const adminHtmlPath = path.join(distDir, "admin", "index.html");
  if (!fs.existsSync(adminHtmlPath)) {
    fail("dist/admin/index.html bulunamadı.");
  } else {
    const adminHtml = readUtf8(adminHtmlPath);
    if (!/noindex,\s*nofollow,\s*noarchive/i.test(adminHtml)) {
      fail("dist/admin/index.html içinde 'noindex, nofollow, noarchive' robots etiketi eksik.");
    } else if (/rel=["']canonical["']|hreflang=|ALIAS_MAP/i.test(adminHtml)) {
      fail("dist/admin/index.html içinde çelişkili canonical/hreflang/ALIAS_MAP kalıntısı bulundu.");
    } else {
      pass("dist/admin/index.html noindex, nofollow, noarchive ve canonical/hreflang temizliği doğrulandı.");
    }
  }

  // /404.html check
  const notFoundPath = path.join(distDir, "404.html");
  if (!fs.existsSync(notFoundPath)) {
    fail("dist/404.html bulunamadı (gerçek HTTP 404 yanıtı için gereklidir).");
  } else {
    const notFoundHtml = readUtf8(notFoundPath);
    if (!/noindex/i.test(notFoundHtml)) {
      fail("dist/404.html içinde noindex robots meta etiketi eksik.");
    } else if (/rel=["']canonical["']|hreflang=|property=["']og:url["']|ALIAS_MAP/i.test(notFoundHtml)) {
      fail("dist/404.html üzerinde hatalı canonical/hreflang/og:url/ALIAS_MAP kalıntısı bulundu.");
    } else {
      pass("dist/404.html gerçek HTTP 404 yapısı (noindex + canonical/hreflang/og:url temiz) doğrulandı.");
    }
  }
}

function auditFirebaseConfig() {
  const fbPath = path.join(rootDir, "firebase.json");
  const fb = JSON.parse(readUtf8(fbPath));
  const rewrites = fb?.hosting?.rewrites || [];
  const hasCatchAllRewrite = rewrites.some(
    (r) => r.source === "**" && r.destination === "/index.html"
  );
  if (hasCatchAllRewrite) {
    fail("firebase.json içinde Soft-404 üreten '** -> /index.html' rewrite kuralı hâlâ mevcut.");
  } else {
    pass("firebase.json Soft-404 catch-all rewrite içermiyor (gerçek HTTP 404 aktif).");
  }

  const redirects = fb?.hosting?.redirects || [];
  if (redirects.length < 25) {
    warn(`firebase.json içinde yalnızca ${redirects.length} adet 301 yönlendirme bulundu.`);
  } else {
    pass(`firebase.json ${redirects.length} adet 301 SEO yönlendirme kuralı doğrulandı.`);
  }
}

function auditSitemapAndCrawlers() {
  const sitemapPath = path.join(publicDir, "sitemap.xml");
  const sitemap = readUtf8(sitemapPath);
  const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());
  if (locs.length < 25) {
    fail(`public/sitemap.xml içinde beklenenden az URL var: ${locs.length}`);
  }
  for (const loc of locs) {
    if (!loc.startsWith(BASE_URL)) {
      fail(`sitemap.xml kanonik olmayan alan adı içeriyor: ${loc}`);
    }
    if (loc.includes("/admin")) {
      fail(`sitemap.xml admin URL'si sızdırıyor: ${loc}`);
    }
  }
  if (FORBIDDEN_UNVERIFIED_REGEX.test(sitemap)) {
    fail("public/sitemap.xml içinde doğrulanmamış yetkili bayi ifadesi bulundu.");
  } else if (!/xmlns:xhtml="http:\/\/www\.w3\.org\/1999\/xhtml"/i.test(sitemap) || !/<xhtml:link\s+rel="alternate"\s+hreflang="en"/i.test(sitemap)) {
    fail("public/sitemap.xml içinde xhtml:link hreflang tanımları eksik.");
  } else if (!/2026-12-\d{2}/.test(sitemap)) {
    fail("public/sitemap.xml lastmod güncel değil (2026-12-XX bekleniyor).");
  } else {
    pass(`public/sitemap.xml (${locs.length} URL) kanonik alan adı, güncel lastmod ve xhtml hreflang açısından doğrulandı.`);
  }

  for (const fname of ["robots.txt", "llms.txt", "llms-full.txt", "ai.txt"]) {
    const fpath = path.join(publicDir, fname);
    if (!fs.existsSync(fpath)) {
      fail(`public/${fname} eksik.`);
      continue;
    }
    const content = readUtf8(fpath);
    if (FORBIDDEN_UNVERIFIED_REGEX.test(content)) {
      fail(`public/${fname} doğrulanmamış ifade içeriyor.`);
    }
    if (fname === "robots.txt" && !/Disallow:\s*\/admin/i.test(content)) {
      fail("public/robots.txt içinde 'Disallow: /admin' eksik.");
    }
    if (fname === "ai.txt" && !/Gaziantep/i.test(content)) {
      fail("public/ai.txt Service-Regions alanında Gaziantep eksik.");
    }
  }
  pass("robots.txt, llms.txt, llms-full.txt ve ai.txt tarayıcı ve yapay zeka uyumu doğrulandı.");

  const entityPath = path.join(publicDir, "entity.jsonld");
  if (!fs.existsSync(entityPath)) {
    fail("public/entity.jsonld eksik.");
  } else {
    const entity = JSON.parse(readUtf8(entityPath));
    const org = (entity["@graph"] || []).find((n) => n["@id"] === `${BASE_URL}/#organization`);
    if (!org) {
      fail("public/entity.jsonld içinde #organization düğümü eksik.");
    } else {
      if (!Array.isArray(org.areaServed) || org.areaServed.length < 7) {
        fail("public/entity.jsonld içinde areaServed (>=7 bölge) eksik.");
      }
      if (!org.hasOfferCatalog) {
        fail("public/entity.jsonld içinde hasOfferCatalog eksik.");
      }
      if (Array.isArray(org.sameAs) && org.sameAs.some((u) => u === `${BASE_URL}/` || u === BASE_URL)) {
        fail("public/entity.jsonld sameAs alanında self-URL bulunmamalı.");
      }
      if (org.logo?.width !== 680 || org.logo?.height !== 257) {
        fail(`public/entity.jsonld logo boyutları 680x257 olmalı (bulunan: ${org.logo?.width}x${org.logo?.height}).`);
      }
      pass("public/entity.jsonld areaServed, hasOfferCatalog, temiz sameAs ve 680x257 logo boyutlarıyla doğrulandı.");
    }
  }

  const heroPath = path.join(publicDir, "assets", "stilasansor-hero.jpg");
  if (fs.existsSync(heroPath)) {
    const size = fs.statSync(heroPath).size;
    if (size > 250 * 1024) {
      fail(`public/assets/stilasansor-hero.jpg çok büyük (${Math.round(size / 1024)} KB > 250 KB).`);
    } else {
      pass(`public/assets/stilasansor-hero.jpg optimize (${Math.round(size / 1024)} KB <= 250 KB).`);
    }
  }

  const rssPath = path.join(publicDir, "rss.xml");
  if (!fs.existsSync(rssPath)) {
    fail("public/rss.xml eksik.");
  } else {
    const rss = readUtf8(rssPath);
    const items = (rss.match(/<item>/g) || []).length;
    if (!rss.includes("<rss version=\"2.0\"") || items < 8 || !rss.includes(BASE_URL)) {
      fail(`public/rss.xml geçersiz veya eksik öğe içeriyor (${items} öğe).`);
    } else {
      pass(`public/rss.xml (${items} öğe) RSS 2.0 formatında doğrulandı.`);
    }
  }
}

function loadTsModule(relPath) {
  const fullPath = path.join(rootDir, relPath);
  const src = readUtf8(fullPath);
  const js = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;
  const mod = { exports: {} };
  vm.runInNewContext(js, { module: mod, exports: mod.exports, console });
  return mod.exports;
}

function auditKeywordAndGeoSources() {
  const kwMod = loadTsModule(path.join("src", "data", "seoKeywordMap.ts"));
  const keywordDb = Array.isArray(kwMod.SEO_KEYWORD_DATABASE) ? kwMod.SEO_KEYWORD_DATABASE : [];
  if (keywordDb.length < 300) {
    fail(`src/data/seoKeywordMap.ts içinde en az 300 sorgu beklenirken ${keywordDb.length} bulundu.`);
  } else {
    pass(`src/data/seoKeywordMap.ts: ${keywordDb.length} benzersiz anahtar kelime sorgusu doğrulandı (>= 300).`);
  }

  const cannibalConflicts = typeof kwMod.detectKeywordCannibalization === "function"
    ? kwMod.detectKeywordCannibalization()
    : [];
  if (cannibalConflicts.length > 0) {
    fail(`src/data/seoKeywordMap.ts içinde ${cannibalConflicts.length} adet yamyamlık (cannibalization) çakışması bulundu.`);
  } else {
    pass("src/data/seoKeywordMap.ts: Yamyamlık (cannibalization) çakışması = 0 doğrulandı.");
  }

  const geoMod = loadTsModule(path.join("src", "data", "geoQuestionsData.ts"));
  const geoDb = Array.isArray(geoMod.GEO_QUESTIONS_DATABASE) ? geoMod.GEO_QUESTIONS_DATABASE : [];
  if (geoDb.length < 100) {
    fail(`src/data/geoQuestionsData.ts içinde en az 100 GEO soru-cevap beklenirken ${geoDb.length} bulundu.`);
  } else {
    pass(`src/data/geoQuestionsData.ts: ${geoDb.length} GEO soru-cevap kaydı doğrulandı (>= 100).`);
  }
}

auditHtmlFiles();
auditFirebaseConfig();
auditSitemapAndCrawlers();
auditKeywordAndGeoSources();

console.log("======================================================");
console.log("🔍 STİL ASANSÖR — OTOMATİK TECHNICAL SEO & GEO QA DENETİMİ");
console.log("======================================================");
for (const p of passes) console.log(`✓ PASS: ${p}`);
for (const w of warnings) console.warn(`⚠ WARN: ${w}`);
for (const f of failures) console.error(`✗ FAIL: ${f}`);
console.log("------------------------------------------------------");
console.log(`Özet: ${passes.length} Başarılı | ${warnings.length} Uyarı | ${failures.length} Kritik Hata`);
console.log("======================================================");

if (failures.length > 0) {
  process.exit(1);
}
