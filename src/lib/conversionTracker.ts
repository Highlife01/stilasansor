import { AnalyticsEventParams, trackEvent } from "@/lib/analytics";

export type CroConversionType =
  | "whatsapp_click"
  | "phone_click"
  | "quote_form_submit"
  | "calculator_used"
  | "order_lookup"
  | "region_cta_click"
  | "catalog_download";

/**
 * Rıza kontrollü dönüşüm olayını GA4'e iletir.
 * Hiçbir sayaç tarayıcıda saklanmaz; gerçek veriler yalnızca Google Analytics'te toplanır
 * (izin verilmemişse `trackEvent` olayı sessizce yok sayar).
 */
export function trackConversion(
  type: CroConversionType,
  label: string,
  extraParams?: AnalyticsEventParams
) {
  const currentPath = typeof window !== "undefined" ? window.location.pathname || "/" : "/";

  trackEvent(type, {
    event_category: "cro_conversion",
    event_label: label,
    page_path: currentPath,
    ...extraParams,
  });
}
