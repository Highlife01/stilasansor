import { useEffect, useState } from 'react';
import type { MailAccount, QuoteFollowUpDraft, UnansweredQuoteItem } from './types';

type Props = {
  open: boolean;
  accounts: MailAccount[];
  onLoadQuotes: (options?: { minDays?: number; accountId?: string; quotesOnly?: boolean }) => Promise<{
    quotes: UnansweredQuoteItem[];
    scannedAccounts: number;
    failedAccounts: number;
  }>;
  onGenerateDraft: (item: UnansweredQuoteItem) => Promise<QuoteFollowUpDraft>;
  onOpenDraftInComposer: (item: UnansweredQuoteItem, draft: QuoteFollowUpDraft) => void;
  onOpenSentMessage?: (item: UnansweredQuoteItem) => void;
  onClose: () => void;
};

export default function UnansweredQuotesModal({
  open,
  accounts,
  onLoadQuotes,
  onGenerateDraft,
  onOpenDraftInComposer,
  onOpenSentMessage,
  onClose,
}: Props) {
  const [minDays, setMinDays] = useState<number>(3);
  const [accountFilter, setAccountFilter] = useState<string>('');
  const [quotesOnly, setQuotesOnly] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [items, setItems] = useState<UnansweredQuoteItem[]>([]);
  const [scannedCount, setScannedCount] = useState<number>(0);
  const [draftingKey, setDraftingKey] = useState<string>('');

  async function scanNow(days = minDays, accId = accountFilter, onlyQuotes = quotesOnly) {
    setLoading(true);
    setError('');
    try {
      const res = await onLoadQuotes({
        minDays: days,
        accountId: accId || undefined,
        quotesOnly: onlyQuotes,
      });
      setItems(res.quotes || []);
      setScannedCount(res.scannedAccounts || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gönderilen iletiler taranamadı.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (open) {
      void scanNow(minDays, accountFilter, quotesOnly);
    }
  }, [open]);

  if (!open) return null;

  async function handleCreateFollowUp(item: UnansweredQuoteItem) {
    const rowKey = `${item.accountId}:${item.uid}`;
    if (draftingKey) return;
    setDraftingKey(rowKey);
    setError('');
    try {
      const draft = await onGenerateDraft(item);
      onOpenDraftInComposer(item, draft);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Hatırlatma taslağı oluşturulamadı.');
    } finally {
      setDraftingKey('');
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Cevapsız Kalan Teklifler Radarı">
      <div
        className="modal-content scheduled-modal"
        style={{ maxWidth: 820, width: '95vw' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h3 style={{ margin: 0 }}>🔔 Bekleyen Teklifler &amp; Yanıtsız İletiler Radarı</h3>
            <small style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Gönderilenler klasörünüzle Gelen Kutunuz karşılaştırılır; karşı tarafın yanıt vermediği teklifler için tek tıkla nazik hatırlatma taslağı hazırlanır.
            </small>
          </div>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Kapat">✕</button>
        </div>

        <div className="scheduled-modal-body" style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', padding: '8px 10px', background: 'rgba(0,0,0,0.03)', borderRadius: 8 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600 }}>
              Bekleme Süresi:
              <select
                value={minDays}
                disabled={loading}
                onChange={(e) => {
                  const next = Number(e.target.value) || 3;
                  setMinDays(next);
                  void scanNow(next, accountFilter, quotesOnly);
                }}
              >
                <option value={1}>En az 1 gündür yanıtsız</option>
                <option value={2}>En az 2 gündür yanıtsız</option>
                <option value={3}>En az 3 gündür yanıtsız (Önerilen)</option>
                <option value={5}>En az 5 gündür yanıtsız</option>
                <option value={7}>En az 7 gündür yanıtsız</option>
              </select>
            </label>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600 }}>
              Hesap:
              <select
                value={accountFilter}
                disabled={loading}
                onChange={(e) => {
                  const next = e.target.value;
                  setAccountFilter(next);
                  void scanNow(minDays, next, quotesOnly);
                }}
              >
                <option value="">🌐 Tüm Yetkili Hesaplar ({accounts.filter((a) => a.enabled !== false).length})</option>
                {accounts.filter((a) => a.enabled !== false).map((acc) => (
                  <option key={acc.id} value={acc.id}>{acc.displayName || acc.email}</option>
                ))}
              </select>
            </label>

            <label className="choice" style={{ fontSize: 12 }}>
              <input
                type="checkbox"
                checked={quotesOnly}
                disabled={loading}
                onChange={(e) => {
                  const next = e.target.checked;
                  setQuotesOnly(next);
                  void scanNow(minDays, accountFilter, next);
                }}
              />
              <span>Sadece teklif / ekli iletiler</span>
            </label>

            <button
              type="button"
              className="cmd"
              style={{ marginLeft: 'auto' }}
              disabled={loading}
              onClick={() => { void scanNow(); }}
            >
              {loading ? '⏳ Taranıyor…' : '🔄 Yeniden Tara'}
            </button>
          </div>

          {error ? (
            <div className="alert" role="alert">⚠️ {error}</div>
          ) : null}

          {loading ? (
            <div className="empty-hint-box">
              <p><strong>🔍 Posta hesaplarınızın Gönderilenler ve Gelen Kutuları taranıyor…</strong></p>
              <p className="sub-hint">Yanıt gelmiş olan yazışmalar otomatik eleniyor.</p>
            </div>
          ) : items.length === 0 ? (
            <div className="empty-hint-box">
              <p>🎉 Harika! Son {minDays}+ gündür yanıtsız bekleyen teklif veya ileti bulunamadı ({scannedCount} hesap tarandı).</p>
              <p className="sub-hint">Daha yeni gönderimleri görmek için yukarıdan "En az 1 gündür yanıtsız" seçeneğini deneyebilirsiniz.</p>
            </div>
          ) : (
            <div className="scheduled-list" style={{ maxHeight: '56vh', overflowY: 'auto' }}>
              {items.map((item) => {
                const rowKey = `${item.accountId}:${item.uid}`;
                const isDrafting = draftingKey === rowKey;
                return (
                  <div key={rowKey} className="scheduled-item" style={{ alignItems: 'flex-start' }}>
                    <div className="scheduled-item-info" style={{ flex: 1 }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginBottom: 4 }}>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: 12,
                            background: item.daysWaiting >= 7 ? 'rgba(220,38,38,0.14)' : 'rgba(217,119,6,0.15)',
                            color: item.daysWaiting >= 7 ? '#b91c1c' : '#b45309',
                          }}
                        >
                          ⏳ {item.daysWaiting} gündür yanıt yok
                        </span>
                        {item.isQuote ? (
                          <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 12, background: 'rgba(16,185,129,0.14)', color: '#047857' }}>
                            💼 Teklif / Dosyalı
                          </span>
                        ) : null}
                        <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 12, background: 'rgba(37,99,235,0.1)', color: '#1d4ed8' }}>
                          {item.accountDisplayName}
                        </span>
                        <small style={{ color: 'var(--text-muted)' }}>
                          Gönderim: {new Date(item.sentAt).toLocaleDateString('tr-TR')}
                        </small>
                      </div>
                      <h4 className="scheduled-subject" style={{ margin: '2px 0' }}>
                        {item.hasAttachments ? '📎 ' : ''}{item.subject}
                      </h4>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        Alıcı: <strong>{item.recipient || item.recipientEmail}</strong>
                      </div>
                    </div>

                    <div className="scheduled-item-actions" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {onOpenSentMessage ? (
                        <button
                          type="button"
                          className="text-btn"
                          disabled={Boolean(draftingKey)}
                          onClick={() => {
                            onOpenSentMessage(item);
                            onClose();
                          }}
                        >
                          İletiyi Gör
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className="primary slim"
                        disabled={Boolean(draftingKey)}
                        onClick={() => { void handleCreateFollowUp(item); }}
                        title="Alıcının dilinde nazik B2B hatırlatma taslağı oluşturup yazım ekranında açar (otomatik göndermez)"
                      >
                        {isDrafting ? '⏳ Hazırlanıyor…' : '✨ Hatırlatma Taslağı Hazırla'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
