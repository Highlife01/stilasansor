/**
 * Eski (cam / doğrama fabrikası dönemi) alan adlarını asansör alan adlarına çevirir.
 *
 * Firestore ve localStorage'daki eski kayıtlar okunurken `upgradeLegacyKeys` uygulanır;
 * böylece veri kaybı olmadan tüm uygulama yeni alan adlarıyla çalışır. Kayıtlar bir
 * sonraki kaydetmede yeni adlarıyla yazılır.
 */

/** eski alan adı -> yeni alan adı */
export const LEGACY_KEY_MAP: Readonly<Record<string, string>> = {
  glassType: "productType",
  thickness: "specification",
  totalArea: "totalQty",
  totalM2: "totalQty",
  m2Price: "unitPrice",
  estimatedAreaM2: "estimatedQty",
  previousArea: "previousQty",
  scrapM2: "scrapQty",
  shippedM2: "shippedQty",
  rackNo: "palletNo",
  edgeWork: "serviceScope",
  tempered: "upsRescue",
  holesCount: "extraStops",
  laminatedOrIgu: "controlSystem",
  sealantArgonOk: "safetyDeviceOk",
  opticalSurfaceOk: "surfaceOk",
  temperStressOk: "chassisWeldOk",
};

/** Artık hiçbir anlamı olmayan, kayıtlardan atılacak eski alanlar. */
const LEGACY_DROPPED_KEYS: ReadonlySet<string> = new Set(["m2", "wastePct"]);

/** Cam işçiliğine ait eski `edgeWork` değerleri asansör kapsamına dönüştürülür. */
const LEGACY_SCOPE_VALUES: Readonly<Record<string, string>> = {
  Rodaj: "Standart",
  Bizote: "Standart",
  Zımpara: "Standart",
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== "object") return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * Bir kaydı (ve içindeki `lines`, `revisions` vb. iç içe nesneleri) yeni alan adlarına çevirir.
 * Yeni ad zaten varsa üzerine yazılmaz. Girdi değiştirilmez; yeni nesne döner.
 */
export function upgradeLegacyKeys<T = unknown>(input: T): T {
  if (Array.isArray(input)) {
    return input.map((item) => upgradeLegacyKeys(item)) as unknown as T;
  }
  if (!isPlainObject(input)) return input;

  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (LEGACY_DROPPED_KEYS.has(key)) continue;
    const mapped = LEGACY_KEY_MAP[key];
    const targetKey = mapped ?? key;
    if (mapped && Object.prototype.hasOwnProperty.call(input, mapped)) continue; // yeni ad öncelikli
    let next: unknown = upgradeLegacyKeys(value);
    if (targetKey === "serviceScope" && typeof next === "string" && next in LEGACY_SCOPE_VALUES) {
      next = LEGACY_SCOPE_VALUES[next];
    }
    out[targetKey] = next;
  }
  return out as T;
}
