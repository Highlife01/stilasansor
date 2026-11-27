import { useEffect, useState } from "react";
import { Mail, RefreshCw, AlertTriangle, CheckCircle2, Eye, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { auth, connectGmailPopup } from "@/lib/firebase";
import { api, downloadAttachment, fetchAttachmentBlob, uploadAttachment } from "./mail/api";
import Mailbox from "./mail/Mailbox";
import "./mail/safirmail.css";
import type {
  AdminOverview,
  AiSystemStatus,
  ArchiveRunResult,
  BulkAction,
  BulkResult,
  ComposeAssistInput,
  ComposeAssistResult,
  ComposeAttachment,
  ConnectionTest,
  CorporateProfile,
  Draft,
  FollowUpItem,
  FolderRole,
  GlobalSearchResult,
  GrokEmailAnalysis,
  InboxPreview,
  ListResult,
  MailAccount,
  MailMessage,
  MailboxQuota,
  MailTrackingInfo,
  QuoteFollowUpDraft,
  ScheduledEmail,
  SendPayload,
  SendResult,
  TelegramLink,
  TelegramSubscription,
  UnansweredQuoteItem,
  UserSettings,
} from "./mail/types";

type Session = {
  email: string;
  accounts: MailAccount[];
  canAddMailbox: boolean;
  settings?: UserSettings;
  telegram?: TelegramSubscription[];
};

interface SafirMailModuleViewProps {
  initialComposePrefill?: {
    to: string;
    subject: string;
    body: string;
    key: number;
  } | null;
}

const PREVIEW_ACCOUNTS: MailAccount[] = [
  {
    id: "mail-info",
    displayName: "Stil Asansör Bilgi",
    email: "info@stilasansor.com.tr",
    enabled: true,
  },
];

const PREVIEW_MESSAGES: ListResult["messages"] = [
  {
    uid: 101,
    subject: "Örnek Gelen İleti — Çukurova 10 Durak Asansör Revizyon Teklifi Talebi",
    from: "Aytinpark Site Yönetimi",
    fromEmail: "yonetim@aytinpark-ornek.com",
    date: new Date(Date.now() - 3600000).toISOString(),
    seen: false,
    flagged: true,
  },
  {
    uid: 100,
    subject: "Aylık Periyodik Bakım Sözleşmesi Yenileme",
    from: "Filiz Plaza Yönetimi",
    fromEmail: "bilgi@filizplaza-ornek.com",
    date: new Date(Date.now() - 7200000).toISOString(),
    seen: true,
    flagged: false,
  },
];

const PREVIEW_DETAIL: MailMessage = {
  ...PREVIEW_MESSAGES[0],
  to: "info@stilasansor.com.tr",
  toEmails: ["info@stilasansor.com.tr"],
  messageId: "<preview@stilasansor.com.tr>",
  attachments: [],
  html: "<p>Merhaba Stil Asansör Mühendislik Ekibi,</p><p>Binamızdaki iki adet asansör için yıllık TSE HYB periyodik bakım ve yeşil etiket uyumluluk keşfi talep ediyoruz.</p><p>İyi çalışmalar dileriz.</p>",
};

export function SafirMailModuleView({ initialComposePrefill }: SafirMailModuleViewProps) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [backendError, setBackendError] = useState<string>("");
  const [previewMode, setPreviewMode] = useState(false);

  const loadMailSession = async () => {
    setLoading(true);
    setBackendError("");
    const user = auth.currentUser;
    if (!user) {
      setSession(null);
      setBackendError("SafirMail sunucusuna bağlanmak için Firebase Auth oturumu gereklidir.");
      setLoading(false);
      return;
    }
    try {
      const data = await api<{
        user: { email: string };
        accounts: MailAccount[];
        canAddMailbox?: boolean;
        settings?: UserSettings;
      }>("/api/session", { method: "POST" });

      setSession({
        email: data.user.email || user.email || "",
        accounts: data.accounts || [],
        canAddMailbox: data.canAddMailbox !== false,
        settings: data.settings,
        telegram: [],
      });

      api<{ subscriptions: TelegramSubscription[] }>("/api/telegram/status")
        .then((status) => {
          setSession((prev) =>
            prev ? { ...prev, telegram: status.subscriptions || [] } : prev
          );
        })
        .catch(() => {
          /* Telegram devre dışıysa sessizce devam et */
        });
    } catch (err) {
      setSession(null);
      const msg =
        err instanceof Error
          ? err.message
          : "SafirMail API sunucusuna (Cloud Functions /api/session) ulaşılamadı.";
      setBackendError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMailSession();
  }, []);

  if (loading) {
    return (
      <div className="p-10 rounded-3xl bg-slate-900 border-2 border-slate-800 text-center space-y-3">
        <RefreshCw className="h-8 w-8 text-sky-400 animate-spin mx-auto" />
        <div className="text-sm font-bold text-white">
          SafirMail (info@stilasansor.com.tr) oturumu yükleniyor...
        </div>
      </div>
    );
  }

  if (previewMode) {
    return (
      <div className="space-y-3">
        <div className="p-3 rounded-2xl bg-amber-950/80 border border-amber-500/50 text-amber-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span>
            <strong>Önizleme Modu:</strong> Cloud Functions (Blaze) henüz devrede olmadığı için SafirMail tüm arayüz özellikleriyle önizleme modunda gösteriliyor.
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setPreviewMode(false);
              void loadMailSession();
            }}
            className="h-8 border-amber-400 text-amber-100 hover:bg-amber-800 text-xs font-bold"
          >
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Canlı Bağlantıyı Dene
          </Button>
        </div>
        <Mailbox
          userEmail="info@stilasansor.com.tr"
          accounts={PREVIEW_ACCOUNTS}
          canAddAccount={true}
          initialComposePrefill={initialComposePrefill}
          onLogout={() => setPreviewMode(false)}
          loadList={async () => ({
            messages: PREVIEW_MESSAGES,
            nextCursor: null,
            unseen: 1,
            total: PREVIEW_MESSAGES.length,
          })}
          loadMessage={async () => PREVIEW_DETAIL}
          loadPreview={async () => ({
            unseen: 1,
            total: PREVIEW_MESSAGES.length,
            lastUid: 101,
            messages: PREVIEW_MESSAGES,
          })}
          sendMail={async (_accountId, payload) => ({
            ok: true,
            stored: true,
            accepted: [payload.to, payload.cc, payload.bcc].filter(Boolean),
            rejected: [],
          })}
          setSeen={async () => undefined}
          setFlagged={async () => undefined}
          deleteMessage={async () => ({ ok: true, permanent: false })}
          moveMessage={async () => undefined}
          loadDrafts={async () => []}
          saveDraft={async () => undefined}
          deleteDraft={async () => undefined}
          downloadFile={async () => undefined}
          uploadFile={async (_accountId, file) => ({
            id: crypto.randomUUID(),
            filename: file.name,
            contentType: file.type || "application/octet-stream",
            size: file.size,
          })}
          removeUpload={async () => undefined}
          addAccount={async (input) => ({
            id: "mbox-preview",
            displayName: input.displayName || "Stil Asansör Bilgi",
            email: input.email,
          })}
          renameAccount={async (accountId, displayName) => ({
            ...PREVIEW_ACCOUNTS[0],
            id: accountId,
            displayName,
          })}
          testAccount={async () => ({
            ok: true,
            imap: { ok: true },
            smtp: { ok: true },
          })}
          removeAccount={async () => ({ ok: true, disabled: false })}
          bulkMessages={async () => ({ ok: true, count: 1 })}
        />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border-2 border-slate-800 space-y-5 text-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-extrabold">
              <AlertTriangle className="h-3.5 w-3.5" /> SafirMail Cloud Functions Kurulumu Bekleniyor
            </div>
            <h2 className="text-xl font-extrabold text-white pt-1 flex items-center gap-2">
              <Mail className="h-5 w-5 text-sky-400" /> info@stilasansor.com.tr — SafirMail Entegrasyonu
            </h2>
            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              Tarayıcılar güvenlik gereği doğrudan IMAP (993) ve SMTP (465) portlarına bağlanamaz; bu nedenle tüm SafirMail arka ucu (<code>functions/mailApi</code>) hazırdır ancak <strong>benimyaverim-tr</strong> projesi şu an Spark (ücretsiz) planda olduğu için Cloud Functions henüz yayında değildir.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() => void loadMailSession()}
              className="bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl"
            >
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Yeniden Bağlan
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setPreviewMode(true)}
              className="border-slate-700 text-slate-200 hover:bg-slate-800 font-bold text-xs rounded-xl"
            >
              <Eye className="h-3.5 w-3.5 mr-1.5" /> SafirMail Arayüzünü Önizle
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="font-extrabold text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" /> Doğrulanan Posta Sunucusu &amp; Hazır Modüller
            </div>
            <ul className="space-y-1.5 text-slate-300 list-disc pl-4">
              <li>
                Hesap: <strong className="text-white">info@stilasansor.com.tr</strong>
              </li>
              <li>
                IMAP / SMTP Sunucusu: <strong className="text-sky-400">mail.kurumsaleposta.com</strong> (993 SSL / 465 SSL — doğrulandı)
              </li>
              <li>
                Ported SafirMail Özellikleri: Gelen/Giden/Arşiv/Çöp/Spam, Özel Klasörler, Rich HTML Editör, Ek Yükleme &amp; Önizleme, Zamanlanmış E-posta, Geri Al (Undo Send), Yapay Zekâ Asistanı, Yanıtsız Teklif Tarayıcı, Sesli Asistan, Kişiler &amp; Telegram Bildirimleri.
              </li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="font-extrabold text-amber-300 flex items-center gap-1.5">
              <Plus className="h-4 w-4" /> Canlı Aktivasyon Adımı (Blaze Plan Sonrası Tek Komut)
            </div>
            <p className="text-slate-300 leading-relaxed">
              Firebase Console&apos;da <strong>benimyaverim-tr</strong> projesini Blaze plana geçirdikten sonra:
            </p>
            <pre className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] font-mono text-sky-300 overflow-x-auto">
{`gcloud firestore databases create --database=stilasansor --location=europe-west1 --project=benimyaverim-tr
firebase deploy --only firestore,functions,hosting --project benimyaverim-tr`}
            </pre>
            {backendError && (
              <div className="text-[11px] text-rose-400 font-mono">
                Detay: {backendError}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <Mailbox
      userEmail={session.email}
      accounts={session.accounts}
      canAddAccount={session.canAddMailbox}
      settings={session.settings}
      telegram={session.telegram}
      initialComposePrefill={initialComposePrefill}
      onLogout={() => void loadMailSession()}
      loadList={(accountId, folder, cursor, q, unseen, fresh) => {
        const params = new URLSearchParams({ folder });
        if (cursor) params.set("cursor", String(cursor));
        if (q) params.set("q", q);
        if (unseen) params.set("unseen", "1");
        if (fresh) params.set("fresh", "1");
        return api<ListResult>(`/api/accounts/${accountId}/messages?${params}`);
      }}
      searchAllAccounts={(folder, q, unseen) => {
        const params = new URLSearchParams({ folder, q });
        if (unseen) params.set("unseen", "1");
        return api<GlobalSearchResult>(`/api/messages/search?${params}`);
      }}
      loadMessage={(accountId, folder, uid, markSeen) =>
        api<MailMessage>(
          `/api/accounts/${accountId}/messages/${uid}?folder=${folder}${markSeen ? "&markSeen=1" : ""}`
        )
      }
      loadPreview={(accountId, fresh) =>
        api<InboxPreview>(`/api/accounts/${accountId}/preview${fresh ? "?fresh=1" : ""}`)
      }
      sendMail={(accountId, payload: SendPayload) =>
        api<SendResult>(`/api/accounts/${accountId}/send`, { method: "POST", body: payload })
      }
      loadScheduled={() =>
        api<{ scheduled?: ScheduledEmail[] }>("/api/scheduled").then((d) => d.scheduled || [])
      }
      scheduleMail={(items, scheduledAt) =>
        api<{ ok: boolean; scheduled: ScheduledEmail[] }>("/api/scheduled", {
          method: "POST",
          body: { items, scheduledAt },
        })
      }
      cancelScheduledMail={(id) =>
        api<{ ok: boolean }>(`/api/scheduled/${encodeURIComponent(id)}`, { method: "DELETE" })
      }
      sendScheduledNow={(id) =>
        api<{ ok: boolean }>(`/api/scheduled/${encodeURIComponent(id)}/send-now`, {
          method: "POST",
        })
      }
      setSeen={(accountId, folder: FolderRole, uid, seen) =>
        api(`/api/accounts/${accountId}/messages/${uid}/seen`, {
          method: "POST",
          body: { folder, seen },
        }).then(() => undefined)
      }
      setFlagged={(accountId, folder: FolderRole, uid, flagged) =>
        api(`/api/accounts/${accountId}/messages/${uid}/flag`, {
          method: "POST",
          body: { folder, flagged },
        }).then(() => undefined)
      }
      deleteMessage={(accountId, folder: FolderRole, uid) =>
        api<{ ok: boolean; permanent: boolean }>(
          `/api/accounts/${accountId}/messages/${uid}/delete`,
          { method: "POST", body: { folder } }
        )
      }
      moveMessage={(accountId, folder: FolderRole, uid, destination) =>
        api(`/api/accounts/${accountId}/messages/${uid}/move`, {
          method: "POST",
          body: { folder, destination },
        }).then(() => undefined)
      }
      loadDrafts={(accountId) =>
        api<{ drafts: Draft[] }>(`/api/drafts?accountId=${accountId}`).then((d) => d.drafts)
      }
      saveDraft={(draft) =>
        api(`/api/drafts/${draft.id}`, { method: "PUT", body: draft }).then(() => undefined)
      }
      deleteDraft={(id) =>
        api(`/api/drafts/${id}`, { method: "DELETE" }).then(() => undefined)
      }
      downloadFile={(accountId, folder, uid, index, filename) =>
        downloadAttachment(
          `/api/accounts/${accountId}/messages/${uid}/attachments/${index}?folder=${folder}`,
          filename
        )
      }
      previewFile={(accountId, folder, uid, index) =>
        fetchAttachmentBlob(
          `/api/accounts/${accountId}/messages/${uid}/attachments/${index}?folder=${folder}`
        )
      }
      uploadFile={(accountId, file) =>
        uploadAttachment<ComposeAttachment>(`/api/accounts/${accountId}/attachments`, file)
      }
      removeUpload={(accountId, id) =>
        api(`/api/accounts/${accountId}/attachments/${id}`, { method: "DELETE" }).then(
          () => undefined
        )
      }
      connectGoogleAccount={async (customDisplayName?: string) => {
        const { email, displayName, oauthAccessToken } = await connectGmailPopup();
        const data = await api<{ account: MailAccount }>("/api/accounts", {
          method: "POST",
          body: {
            displayName: customDisplayName?.trim() || displayName,
            email,
            oauthAccessToken,
            preset: "gmail",
          },
        });
        setSession((current) =>
          current
            ? {
                ...current,
                accounts: [
                  ...current.accounts.filter((item) => item.id !== data.account.id),
                  data.account,
                ],
              }
            : current
        );
        return data.account;
      }}
      addAccount={async (input) => {
        const data = await api<{ account: MailAccount }>("/api/accounts", {
          method: "POST",
          body: input,
        });
        setSession((current) =>
          current
            ? {
                ...current,
                accounts: [
                  ...current.accounts.filter((item) => item.id !== data.account.id),
                  data.account,
                ],
              }
            : current
        );
        return data.account;
      }}
      renameAccount={async (accountId, displayName) => {
        const data = await api<{ account: MailAccount }>(`/api/accounts/${accountId}`, {
          method: "PUT",
          body: { displayName },
        });
        setSession((current) =>
          current
            ? {
                ...current,
                accounts: current.accounts.map((item) =>
                  item.id === data.account.id
                    ? { ...item, displayName: data.account.displayName }
                    : item
                ),
              }
            : current
        );
        return data.account;
      }}
      testAccount={(accountId) =>
        api<ConnectionTest>(`/api/accounts/${accountId}/test`, { method: "POST" })
      }
      removeAccount={async (accountId) => {
        const data = await api<{ ok: boolean; disabled?: boolean }>(
          `/api/accounts/${accountId}`,
          { method: "DELETE" }
        );
        setSession((current) =>
          current
            ? { ...current, accounts: current.accounts.filter((item) => item.id !== accountId) }
            : current
        );
        return data;
      }}
      bulkMessages={(accountId, folder, uids, action: BulkAction, destination) =>
        api<BulkResult>(`/api/accounts/${accountId}/messages/bulk`, {
          method: "POST",
          body: { folder, uids, action, destination },
        })
      }
      loadQuota={(accountId) => api<MailboxQuota>(`/api/accounts/${accountId}/quota`)}
      runArchive={(accountId, options) =>
        api<ArchiveRunResult>(`/api/accounts/${accountId}/archive/run`, {
          method: "POST",
          body: options,
        })
      }
      saveSettings={async (patch) => {
        const recentIncluded = "recent" in patch || "deletedEmails" in patch;
        const payload = recentIncluded ? patch : { ...patch, omitRecent: true };
        const data = await api<{ settings: UserSettings & { recentOmitted?: boolean } }>(
          "/api/settings",
          { method: "PUT", body: payload }
        );
        const { recentOmitted, ...cleanSettings } = data.settings;
        let nextSettings: UserSettings = cleanSettings;
        setSession((current) => {
          if (!current) return current;
          if (recentOmitted) {
            nextSettings = { ...cleanSettings, recent: current.settings?.recent || [] };
          }
          return { ...current, settings: nextSettings };
        });
        return nextSettings;
      }}
      setAccountEnabled={async (accountId, enabled) => {
        const data = await api<{ account: MailAccount }>(`/api/accounts/${accountId}`, {
          method: "PUT",
          body: { enabled },
        });
        setSession((current) =>
          current
            ? {
                ...current,
                accounts: current.accounts.map((item) =>
                  item.id === data.account.id ? { ...item, enabled: data.account.enabled } : item
                ),
              }
            : current
        );
        return data.account;
      }}
      createTelegramLink={(accountId) =>
        api<TelegramLink>("/api/telegram/link", { method: "POST", body: { accountId } })
      }
      setTelegramEnabled={async (accountId, enabled) => {
        const data = await api<{ subscription: TelegramSubscription }>(
          `/api/telegram/subscriptions/${accountId}`,
          { method: "PUT", body: { enabled } }
        );
        setSession((current) =>
          current
            ? {
                ...current,
                telegram: [
                  ...(current.telegram || []).filter((item) => item.accountId !== accountId),
                  data.subscription,
                ],
              }
            : current
        );
        return data.subscription;
      }}
      unlinkTelegram={async (accountId) => {
        await api(`/api/telegram/subscriptions/${accountId}`, { method: "DELETE" });
        setSession((current) =>
          current
            ? {
                ...current,
                telegram: (current.telegram || []).filter((item) => item.accountId !== accountId),
              }
            : current
        );
      }}
      refreshTelegram={async () => {
        const data = await api<{ subscriptions: TelegramSubscription[] }>("/api/telegram/status");
        setSession((current) =>
          current ? { ...current, telegram: data.subscriptions } : current
        );
        return data.subscriptions;
      }}
      testTelegram={async () => {
        const data = await api<{
          ok: boolean;
          checked: number;
          notifications: number;
          subscriptions: TelegramSubscription[];
        }>("/api/telegram/test", { method: "POST", body: {} });
        setSession((current) =>
          current ? { ...current, telegram: data.subscriptions } : current
        );
        return data.subscriptions;
      }}
      loadTracking={(accountId) =>
        api<{ tracking: MailTrackingInfo[] }>(`/api/accounts/${accountId}/tracking`).then(
          (d) => d.tracking || []
        )
      }
      loadAdminOverview={() => api<AdminOverview>("/api/admin/overview")}
      inviteUser={(input) =>
        api("/api/admin/invitations", { method: "POST", body: input }).then(() => undefined)
      }
      setUserAccess={(input) =>
        api("/api/admin/access", { method: "PUT", body: input }).then(() => undefined)
      }
      analyzeMessage={(accountId, folder, uid, options) =>
        api<{ analysis: GrokEmailAnalysis }>(
          `/api/accounts/${accountId}/messages/${uid}/analyze`,
          { method: "POST", body: { folder, ...options } }
        ).then((d) => d.analysis)
      }
      updateAnalysisStatus={(analysisId, status) =>
        api(`/api/ai/analyses/${analysisId}/status`, {
          method: "PUT",
          body: { status },
        }).then(() => undefined)
      }
      loadFollowUps={(organizationId) =>
        api<{ followUps?: FollowUpItem[]; followups?: FollowUpItem[] }>(
          `/api/ai/followups${
            organizationId ? `?organizationId=${encodeURIComponent(organizationId)}` : ""
          }`
        ).then((d) => d.followUps || d.followups || [])
      }
      loadAiStatus={() => api<AiSystemStatus>("/api/ai/status")}
      saveAiSettings={(input) =>
        api<AiSystemStatus>("/api/ai/settings", { method: "PUT", body: input })
      }
      saveCorporateProfile={(profile) =>
        api<{ profiles: CorporateProfile[] }>("/api/ai/profiles", {
          method: "PUT",
          body: profile,
        }).then((d) => d.profiles || [])
      }
      deleteCorporateProfile={(profileId) =>
        api<{ profiles: CorporateProfile[] }>(
          `/api/ai/profiles/${encodeURIComponent(profileId)}`,
          { method: "DELETE" }
        ).then((d) => d.profiles || [])
      }
      composeAssist={(input: ComposeAssistInput) =>
        api<ComposeAssistResult>("/api/ai/compose-assist", { method: "POST", body: input })
      }
      loadUnansweredQuotes={(options) => {
        const params = new URLSearchParams();
        if (options?.minDays) params.set("minDays", String(options.minDays));
        if (options?.accountId) params.set("accountId", options.accountId);
        if (options?.quotesOnly) params.set("quotesOnly", "1");
        const qs = params.toString();
        return api<{ quotes: UnansweredQuoteItem[]; scannedAccounts: number; failedAccounts: number }>(
          `/api/ai/unanswered-quotes${qs ? `?${qs}` : ""}`
        );
      }}
      createQuoteFollowUpDraft={(input) =>
        api<{ draft: QuoteFollowUpDraft }>("/api/ai/unanswered-quotes/draft", {
          method: "POST",
          body: input,
        }).then((d) => d.draft)
      }
    />
  );
}
