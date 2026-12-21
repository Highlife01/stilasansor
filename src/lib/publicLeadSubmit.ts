import { generateOrderId, generateTrackingPin } from "./orderTracking";

export interface PublicLeadSubmissionInput {
  kind: "quote" | "contact";
  customerName: string;
  phone: string;
  email?: string;
  city?: string;
  siteName?: string;
  leadSource?: string;
  productType?: string;
  specification?: string;
  dimensions?: string;
  totalQty?: number;
  notes?: string;
  subject?: string;
  message?: string;
  website?: string;
  formElapsedMs?: number;
}

export interface PublicLeadSubmissionResult {
  ok: boolean;
  id?: string;
  messageId?: string;
  trackingPin?: string;
  date?: string;
  error?: string;
}

const TENANT_ID = "stilasansor";
const PUBLIC_LEADS_COLLECTION = "stilasansor_public_leads";

function formatTrNow(): string {
  return new Date().toLocaleString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function stripUndefined<T extends object>(obj: T): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      clean[key] = value;
    }
  }
  return clean;
}

/**
 * Lightweight zero-Firebase-eager submission helper for public website forms.
 * Sends inquiries to `/api/public-lead` first; only dynamically loads Firebase SDK
 * if the HTTPS endpoint is unreachable in browser mode.
 */
export async function submitPublicLead(
  input: PublicLeadSubmissionInput
): Promise<PublicLeadSubmissionResult> {
  const configuredEndpoint =
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_PUBLIC_LEAD_ENDPOINT) || "";
  const isTestEnv = Boolean(typeof import.meta !== "undefined" && import.meta.env?.VITEST);
  const sameOriginEndpoint =
    !isTestEnv && typeof window !== "undefined" && /^https?:$/i.test(window.location.protocol)
      ? "/api/public-lead"
      : "";
  const leadEndpoint = configuredEndpoint || sameOriginEndpoint;

  if (leadEndpoint) {
    try {
      const response = await fetch(leadEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...input, tenantId: TENANT_ID }),
      });

      const data = (await response.json().catch(() => null)) as PublicLeadSubmissionResult | null;
      if (response.ok && data && data.ok) {
        return data;
      }
      if (!response.ok && data?.error) {
        return { ok: false, error: data.error };
      }
    } catch {
      // Fall through to lazy Firestore fallback
    }
  }

  if (input.website && input.website.trim().length > 0) {
    return { ok: false, error: "Güvenlik doğrulaması başarısız." };
  }

  const refId = generateOrderId();
  const trackingPin = generateTrackingPin();
  const date = formatTrNow();
  const now = Date.now();

  if (!isTestEnv) {
    try {
      const [{ doc, setDoc }, { db, isFirebaseConfigured }] = await Promise.all([
        import("firebase/firestore"),
        import("./firebase"),
      ]);
      if (isFirebaseConfigured) {
        await setDoc(
          doc(db, PUBLIC_LEADS_COLLECTION, refId),
          stripUndefined({
            id: refId,
            tenantId: TENANT_ID,
            kind: input.kind,
            customerName: (input.customerName || "").trim().slice(0, 100),
            phone: (input.phone || "").trim().slice(0, 24),
            email: (input.email || "").trim().slice(0, 120) || undefined,
            city: (input.city || "Adana").trim().slice(0, 80),
            siteName: (input.siteName || "").trim().slice(0, 160) || undefined,
            leadSource: (input.leadSource || "web-form").trim().slice(0, 80),
            productType: (input.productType || "Asansör Keşif & Teklif").trim().slice(0, 140),
            specification: (input.specification || "Standart").trim().slice(0, 100),
            dimensions: (input.dimensions || "Adana / Çukurova").trim().slice(0, 160),
            totalQty: Number(input.totalQty || 1),
            notes: (input.notes || input.message || "").trim().slice(0, 1200) || undefined,
            subject: (input.subject || "").trim().slice(0, 180) || undefined,
            trackingPin,
            status: "new",
            date,
            createdAt: now,
          })
        );
        return {
          ok: true,
          id: refId,
          messageId: input.kind === "contact" ? refId : undefined,
          trackingPin,
          date,
        };
      }
    } catch {
      return {
        ok: false,
        error:
          "Talebiniz sunucuya kaydedilemedi. Lütfen internet bağlantınızı kontrol edin veya +90 (322) 224 16 16 / 0544 675 16 51 üzerinden bize ulaşın.",
      };
    }

    return {
      ok: false,
      error: "Sunucu bağlantısı bulunamadı. Lütfen telefon veya WhatsApp hattımızdan bize ulaşın.",
    };
  }

  return {
    ok: true,
    id: refId,
    messageId: input.kind === "contact" ? refId : undefined,
    trackingPin,
    date,
  };
}
