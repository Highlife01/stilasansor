import { useEffect, useState } from 'react';
import { CorporateProfile, FollowUpItem, FolderRole, GrokEmailAnalysis, MailAccount, MailMessage } from './types';

export const CORPORATE_PROFILES_LIST: { id: string; name: string; focus: string }[] = [
  { id: 'stil-asansor-montaj', name: 'Stil Asansör — Proje & Montaj', focus: 'MRL yolcu, yük, panoramik, sedye, villa asansörü teklif & kuyu keşfi' },
  { id: 'stil-asansor-bakim', name: 'Stil Asansör — Periyodik Bakım & Arıza', focus: 'Aylık TSE HYB bakım sözleşmesi, arıza onarım, yedek parça' },
  { id: 'stil-asansor-revizyon', name: 'Stil Asansör — Revizyon & Yeşil Etiket', focus: 'EN 81-80 modernizasyon, kırmızı/sarı etiket giderme, kabin yenileme' }
];

type ToneKey = 'professional' | 'friendly' | 'short' | 'detailed';

const TONE_LABELS: { key: ToneKey; label: string }[] = [
  { key: 'professional', label: 'Profesyonel' },
  { key: 'friendly', label: 'Samimi' },
  { key: 'short', label: 'Kısa' },
  { key: 'detailed', label: 'Ayrıntılı' }
];

type Props = {
  account: MailAccount | null;
  folder: FolderRole;
  message: MailMessage;
  analysis: GrokEmailAnalysis | null;
  loading: boolean;
  error: string;
  profiles?: CorporateProfile[];
  followUps?: FollowUpItem[];
  onAnalyze: (options?: { organizationId?: string; forceRefresh?: boolean; includeAttachments?: boolean }) => void;
  onUseDraftInComposer: (draftText: string, subject: string, analysisId?: string) => void;
  onSaveDraftOnly: (draftText: string, subject: string, analysisId?: string) => void;
  onUpdateStatus?: (analysisId: string, status: GrokEmailAnalysis['status']) => void;
  onOpenFollowUpMessage?: (item: FollowUpItem) => void;
  onOpenUnansweredQuotes?: () => void;
  onClose?: () => void;
};

export function GrokAssistantPanel({
  account,
  message,
  analysis,
  loading,
  error,
  profiles,
  followUps = [],
  onAnalyze,
  onUseDraftInComposer,
  onSaveDraftOnly,
  onUpdateStatus,
  onOpenFollowUpMessage,
  onOpenUnansweredQuotes,
  onClose
}: Props) {
  const availableProfiles = profiles && profiles.length ? profiles : CORPORATE_PROFILES_LIST;
  const [selectedOrgId, setSelectedOrgId] = useState<string>(analysis?.organizationId || '');
  const [activeTone, setActiveTone] = useState<ToneKey>('professional');
  const [editableDraft, setEditableDraft] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [showFollowUps, setShowFollowUps] = useState(false);

  useEffect(() => {
    if (analysis) {
      setSelectedOrgId(analysis.organizationId);
      const nextText =
        analysis.replyDrafts?.[activeTone] ||
        analysis.replyDrafts?.professional ||
        '';
      setEditableDraft(nextText);
    }
  }, [analysis?.analysisId, analysis?.organizationId, analysis?.analyzedAt]);

  useEffect(() => {
    if (analysis?.replyDrafts) {
      setEditableDraft(analysis.replyDrafts[activeTone] || analysis.replyDrafts.professional || '');
    }
  }, [activeTone]);

  function handleProfileChange(newOrgId: string) {
    setSelectedOrgId(newOrgId);
    onAnalyze({ organizationId: newOrgId, forceRefresh: true });
  }

  function handleCopyDraft() {
    if (!editableDraft) return;
    navigator.clipboard?.writeText(editableDraft);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    if (analysis?.analysisId && onUpdateStatus) {
      onUpdateStatus(analysis.analysisId, 'reviewed');
    }
  }

  function handleSaveToDrafts() {
    if (!editableDraft) return;
    const subj = analysis?.suggestedSubject || (message.subject?.startsWith('Re:') ? message.subject : `Re: ${message.subject || ''}`);
    onSaveDraftOnly(editableDraft, subj, analysis?.analysisId);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
    if (analysis?.analysisId && onUpdateStatus) {
      onUpdateStatus(analysis.analysisId, 'draft');
    }
  }

  function handleOpenInEditor() {
    if (!editableDraft) return;
    const subj = analysis?.suggestedSubject || (message.subject?.startsWith('Re:') ? message.subject : `Re: ${message.subject || ''}`);
    onUseDraftInComposer(editableDraft, subj, analysis?.analysisId);
    if (analysis?.analysisId && onUpdateStatus) {
      onUpdateStatus(analysis.analysisId, 'approved');
    }
  }

  const currentProfileInfo =
    availableProfiles.find((p) => p.id === (selectedOrgId || analysis?.organizationId)) ||
    availableProfiles[0];

  const req = analysis?.requirements;
  const hasRequirements =
    req &&
    Boolean(
      req.product ||
        req.quantity ||
        req.incoterm ||
        req.destination ||
        req.packaging ||
        req.paymentTerms ||
        req.deliveryDate ||
        req.serviceType
    );

  return (
    <section className="grok-panel" aria-label="OpenAI E-posta Asistanı">
      <div className="grok-panel-header">
        <div className="grok-brand">
          <span className="grok-logo-badge">AI</span>
          <div>
            <div className="grok-title-row">
              <strong>Safir Mail • OpenAI Asistan</strong>
              <span className="grok-model-pill" title={`Kullanılan Model: ${analysis?.model || 'gpt-4o-mini'}`}>
                {(() => {
                  const m = (analysis?.model || '').toLowerCase();
                  if (m.includes('gemini')) return `✨ ${analysis?.model}`;
                  if (m.includes('gpt') || m.includes('o3')) return `🟢 ${analysis?.model}`;
                  if (m.includes('claude')) return `🟣 ${analysis?.model}`;
                  return analysis?.model ? `🤖 ${analysis.model}` : '🟢 gpt-4o-mini';
                })()}
              </span>
              {analysis?.cached && <span className="grok-cached-pill" title="Önbellekten yüklendi">Hazır Analiz</span>}
            </div>
            <span className="grok-subtitle">
              {account?.displayName || account?.email} • Kullanıcı onayı olmadan asla e-posta göndermez
            </span>
          </div>
        </div>

        <div className="grok-header-controls">
          <label className="grok-profile-select-wrap" title="Kurumsal Şirket Profili (İmza ve Ticari Kurallar)">
            <span>Şirket Profili:</span>
            <select
              value={selectedOrgId || analysis?.organizationId || 'stil-asansor-montaj'}
              onChange={(e) => handleProfileChange(e.target.value)}
              disabled={loading}
            >
              {availableProfiles.map((prof) => (
                <option key={prof.id} value={prof.id}>
                  {prof.name}
                </option>
              ))}
            </select>
          </label>

          {followUps.length > 0 && (
            <button
              type="button"
              className={`ghost grok-followup-btn ${showFollowUps ? 'active' : ''}`}
              onClick={() => setShowFollowUps((v) => !v)}
              title="Yanıt bekleyen müşterileri listele (Takip Merkezi)"
            >
              ⏳ Takip ({followUps.length})
            </button>
          )}

          {onOpenUnansweredQuotes && (
            <button
              type="button"
              className="ghost grok-followup-btn"
              onClick={onOpenUnansweredQuotes}
              title="Gönderilenler klasöründe 3+ gündür yanıt gelmeyen teklifleri ve iletileri tara"
            >
              🔔 Bekleyen Teklifler
            </button>
          )}

          <button
            type="button"
            className="ghost"
            disabled={loading}
            onClick={() => onAnalyze({ organizationId: selectedOrgId || analysis?.organizationId, forceRefresh: true, includeAttachments: true })}
            title="Ek dosyalarla birlikte yeniden analiz et"
          >
            {loading ? 'Analiz Ediliyor…' : '🔄 Yenile'}
          </button>

          {onClose && (
            <button type="button" className="ghost" onClick={onClose} title="AI Panelini Gizle">
              ✕
            </button>
          )}
        </div>
      </div>

      {currentProfileInfo && (
        <div className="grok-profile-bar">
          <span>🏢 <strong>{currentProfileInfo.name}:</strong> {currentProfileInfo.focus}</span>
          <span className="grok-safety-tag">🛡️ Fiyat Güvenliği Aktif (Onaysız fiyat/tarih üretilmez)</span>
        </div>
      )}

      {showFollowUps && followUps.length > 0 && (
        <div className="grok-followup-drawer">
          <div className="grok-followup-head">
            <strong>⏳ Takip Merkezi — Yanıt Bekleyen Müşteriler ({followUps.length})</strong>
            <button type="button" className="ghost" onClick={() => setShowFollowUps(false)}>Kapat</button>
          </div>
          <div className="grok-followup-list">
            {followUps.slice(0, 8).map((item) => (
              <div key={item.analysisId} className="grok-followup-item">
                <div>
                  <strong>{item.subject || '(Konusuz)'}</strong>
                  <span className="muted"> • {item.sender || item.senderEmail} ({item.organizationName})</span>
                  <p>{item.summary}</p>
                </div>
                {onOpenFollowUpMessage && (
                  <button type="button" className="ghost" onClick={() => onOpenFollowUpMessage(item)}>
                    Aç
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {loading && (
        <div className="grok-loading">
          <div className="grok-spinner" />
          <div>
            <strong>Yapay Zekâ e-postayı ve konuşma geçmişini inceliyor…</strong>
            <p>Konu, müşteri talepleri, eksik bilgiler, risk bayrakları ve kurumsal yanıt taslağı hazırlanıyor.</p>
          </div>
        </div>
      )}

      {!loading && error && (
        <div className="grok-error-box">
          <strong>⚠️ Analiz sırasında bir sorun oluştu:</strong> {error}
          <button type="button" onClick={() => onAnalyze({ forceRefresh: true })}>Tekrar Dene</button>
        </div>
      )}

      {!loading && !analysis && !error && (
        <div className="grok-empty-cta">
          <p>
            Bu e-postayı <strong>OpenAI (ChatGPT)</strong> ile analiz ederek Türkçe özetini, müşteri taleplerini, eksik bilgileri ve kurumsal yanıt taslaklarını çıkarabilirsiniz.
            {message.attachments && message.attachments.length > 0 ? (
              <span style={{ display: 'block', marginTop: 4, color: '#1d4ed8', fontWeight: 600 }}>
                📎 Bu iletideki {message.attachments.length} adet ek dosya da (PDF / Excel / Word / Görsel şartname) otomatik olarak okunup analize dahil edilecektir.
              </span>
            ) : null}
          </p>
          <button type="button" className="grok-primary-btn" onClick={() => onAnalyze({ organizationId: selectedOrgId || undefined, includeAttachments: true })}>
            ✨ {message.attachments && message.attachments.length > 0 ? 'E-postayı ve Ekleri Analiz Et' : 'Yapay Zekâ ile Analiz Et'}
          </button>
        </div>
      )}

      {!loading && analysis && (
        <div className="grok-body-grid">
          {/* Sol / Üst Kart: Akıllı Analiz */}
          <div className="grok-card">
            <div className="grok-card-head">
              <span className="grok-section-label">AKILLI İLETİ ANALİZİ</span>
              <span className={`grok-category-badge cat-${analysis.category}`}>
                {analysis.categoryLabel}
              </span>
            </div>

            <p className="grok-summary-text">{analysis.summary}</p>

            <div className="grok-badges-row">
              <span className="grok-pill lang">🌐 {analysis.languageLabel}</span>
              {analysis.requiresPriceInfo && (
                <span className="grok-pill warn">💰 Fiyat bilgisi gerekli</span>
              )}
              <span className="grok-pill customer">
                👤 {analysis.customerStatus}
                {analysis.priorConversationCount ? ` (${analysis.priorConversationCount} önceki mesaj)` : ''}
              </span>
              <span className={`grok-pill prio-${analysis.priority}`}>
                ⚡ {analysis.priorityLabel}
              </span>
              {analysis.analyzedAttachments && analysis.analyzedAttachments.length > 0 && (
                <span className="grok-pill lang" title="Ek dosyalar yapay zekâ tarafından okundu">
                  📎 {analysis.analyzedAttachments.filter((a) => a.parsed).length}/{analysis.analyzedAttachments.length} Ek Okundu
                </span>
              )}
            </div>

            {analysis.analyzedAttachments && analysis.analyzedAttachments.length > 0 && (
              <div
                style={{
                  marginTop: 10,
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: 'rgba(37,99,235,0.06)',
                  border: '1px solid rgba(37,99,235,0.18)',
                  fontSize: 12,
                  display: 'grid',
                  gap: 4,
                }}
              >
                <strong>📎 İncelenen Ek Dosyalar &amp; Şartnameler</strong>
                {analysis.analyzedAttachments.map((att, idx) => (
                  <div key={`${att.index}-${idx}`} style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'baseline' }}>
                    <span style={{ fontWeight: 600 }}>
                      {att.parsed ? '✅' : 'ℹ️'} {att.filename}
                    </span>
                    <small style={{ color: 'var(--text-muted)' }}>({att.kind.toUpperCase()})</small>
                    {att.warning ? <small style={{ color: '#b45309' }}>— {att.warning}</small> : null}
                  </div>
                ))}
              </div>
            )}

            {hasRequirements && req && (
              <div className="grok-req-box">
                <strong>📦 Teklif Asistanı — Çıkarılan Talepler</strong>
                <div className="grok-req-grid">
                  {req.product && (
                    <div><span>Ürün / Hizmet:</span> <strong>{req.product}</strong></div>
                  )}
                  {(req.quantity !== null && req.quantity !== undefined && req.quantity !== '') && (
                    <div><span>Miktar:</span> <strong>{req.quantity} {req.unit || ''}</strong></div>
                  )}
                  {req.incoterm && (
                    <div><span>Teslim Şekli (Incoterm):</span> <strong>{req.incoterm}</strong></div>
                  )}
                  {req.destination && (
                    <div><span>Varış Limanı / Yeri:</span> <strong>{req.destination}</strong></div>
                  )}
                  {req.packaging && (
                    <div><span>Ambalaj:</span> <strong>{req.packaging}</strong></div>
                  )}
                  {req.paymentTerms && (
                    <div><span>Ödeme Şartı:</span> <strong>{req.paymentTerms}</strong></div>
                  )}
                  {req.deliveryDate && (
                    <div><span>Teslim Tarihi:</span> <strong>{req.deliveryDate}</strong></div>
                  )}
                  {req.serviceType && (
                    <div><span>Hizmet Tipi:</span> <strong>{req.serviceType}</strong></div>
                  )}
                </div>
              </div>
            )}

            {analysis.missingInformation && analysis.missingInformation.length > 0 && (
              <div className="grok-missing-box">
                <strong>❓ Müşteriden Teyit Edilmesi Gereken Eksik Bilgiler</strong>
                <ul>
                  {analysis.missingInformation.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.riskFlags && analysis.riskFlags.length > 0 && (
              <div className="grok-risk-box">
                <strong>🚨 Risk ve Güvenlik Uyarıları</strong>
                <ul>
                  {analysis.riskFlags.map((flag, idx) => (
                    <li key={idx}>{flag}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Sağ / Alt Kart: AI Yanıt Taslağı */}
          <div className="grok-card grok-draft-card">
            <div className="grok-card-head">
              <span className="grok-section-label">AI YANIT TASLAĞI ({analysis.languageLabel})</span>
              <div className="grok-tone-tabs">
                {TONE_LABELS.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    className={activeTone === t.key ? 'active' : 'ghost'}
                    onClick={() => setActiveTone(t.key)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              className="grok-draft-textarea"
              rows={8}
              value={editableDraft}
              onChange={(e) => setEditableDraft(e.target.value)}
              placeholder="OpenAI yanıt taslağı..."
            />

            <div className="grok-draft-actions">
              <button type="button" className="ghost" onClick={handleCopyDraft}>
                {copied ? '✓ Kopyalandı' : '📋 Taslağı Kopyala'}
              </button>
              <button type="button" className="ghost" onClick={handleSaveToDrafts}>
                {savedToast ? '✓ Taslaklara Kaydedildi' : '💾 Taslak Olarak Kaydet'}
              </button>
              <button type="button" className="grok-primary-btn" onClick={handleOpenInEditor}>
                ✍️ Editörde Aç & İncele
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
