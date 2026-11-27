/**
 * Küçük tarayıcı tercihleri (çerez izni, dil, form bekleme süresi vb.) için
 * localStorage yerine birinci taraf çerez (cookie) tabanlı yardımcı.
 *
 * İş verisi (teklif, sipariş, müşteri, fiyat vb.) ASLA burada tutulmaz; yalnızca Firestore'da yaşar.
 */

const DEFAULT_MAX_AGE_DAYS = 180;

export function getPref(key: string): string | null {
  if (typeof document === "undefined") return null;
  try {
    const prefix = `${encodeURIComponent(key)}=`;
    for (const part of document.cookie.split(";")) {
      const trimmed = part.trim();
      if (trimmed.startsWith(prefix)) {
        return decodeURIComponent(trimmed.slice(prefix.length));
      }
    }
  } catch {
    // çerezlere erişilemiyor
  }
  return null;
}

export function setPref(key: string, value: string, maxAgeDays = DEFAULT_MAX_AGE_DAYS): void {
  if (typeof document === "undefined") return;
  try {
    const maxAge = Math.max(0, Math.round(maxAgeDays * 86400));
    const secure = typeof location !== "undefined" && location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${encodeURIComponent(key)}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; SameSite=Lax${secure}`;
  } catch {
    // çerezlere erişilemiyor
  }
}

export function removePref(key: string): void {
  if (typeof document === "undefined") return;
  try {
    document.cookie = `${encodeURIComponent(key)}=; Max-Age=0; Path=/; SameSite=Lax`;
  } catch {
    // çerezlere erişilemiyor
  }
}
