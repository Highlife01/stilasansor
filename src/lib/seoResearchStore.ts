/**
 * SEO / GEO araştırma kayıtları (rakip analizi, GEO görünürlük testleri).
 * Veriler tarayıcıda (localStorage) değil, yalnızca Firestore'da tutulur.
 *
 * Koleksiyon: `stilasansor_seo_research` — belge kimliği = kayıt türü, `items` dizisi içerir.
 */
import { doc, getDoc, onSnapshot, setDoc } from "firebase/firestore";
import { db, TENANT_ID } from "./firebase";

export type SeoResearchKind = "competitors" | "geo_tests";

const COLLECTION = "stilasansor_seo_research";

export function subscribeSeoResearch<T>(
  kind: SeoResearchKind,
  onItems: (items: T[]) => void,
  onError?: (err: Error) => void
): () => void {
  return onSnapshot(
    doc(db, COLLECTION, kind),
    (snap) => {
      const data = snap.data() as { items?: unknown } | undefined;
      onItems(Array.isArray(data?.items) ? (data!.items as T[]) : []);
    },
    (err) => onError?.(err)
  );
}

export async function saveSeoResearch<T>(kind: SeoResearchKind, items: T[]): Promise<void> {
  await setDoc(doc(db, COLLECTION, kind), {
    tenantId: TENANT_ID,
    kind,
    items: JSON.parse(JSON.stringify(items)),
    updatedAt: Date.now(),
  });
}

const LEGACY_LOCAL_KEYS: ReadonlyArray<readonly [SeoResearchKind, string]> = [
  ["competitors", "stilasansor_competitor_research_v1"],
  ["geo_tests", "stilasansor_geo_visibility_log_v1"],
];

/**
 * Eski sürümde localStorage'a yazılmış gerçek rakip / GEO kayıtlarını bir kereliğine Firestore'a taşır,
 * ardından yerel kopyayı siler. Taşıma başarısız olursa yerel veri silinmez.
 */
export async function migrateLegacyLocalSeoResearch(): Promise<void> {
  if (typeof window === "undefined" || !window.localStorage) return;
  for (const [kind, key] of LEGACY_LOCAL_KEYS) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const local = JSON.parse(raw) as Array<{ id?: string }>;
      if (Array.isArray(local) && local.length > 0) {
        const snap = await getDoc(doc(db, COLLECTION, kind));
        const remote = (snap.exists() ? (snap.data().items as Array<{ id?: string }>) : []) || [];
        const known = new Set(remote.map((r) => r?.id));
        const merged = [...remote, ...local.filter((r) => r && !known.has(r.id))];
        await saveSeoResearch(kind, merged);
      }
      window.localStorage.removeItem(key);
    } catch {
      // Taşıma başarısız: yerel veri korunur, sonraki açılışta yeniden denenir
    }
  }
}