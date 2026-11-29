import { FormEvent, useEffect, useRef, useState } from 'react';
import type { AdminOverview, CorporateProfile, MailAccount, TelegramLink, TelegramSubscription, UserSettings, AiSystemStatus } from './types';
import RichEditor from './RichEditor';

type Props = {
  accounts: MailAccount[];
  accountId: string;
  customFolders?: string[];
  settings: UserSettings;
  busy?: boolean;
  onClose: () => void;
  onAddAccount?: () => void;
  onSave: (patch: Partial<UserSettings>) => Promise<void>;
  onRenameAccount?: (accountId: string, displayName: string) => Promise<void>;
  onToggleEnabled?: (accountId: string, enabled: boolean) => Promise<void>;
  onTest?: (accountId: string) => Promise<void>;
  telegram?: TelegramSubscription[];
  onCreateTelegramLink?: (accountId: string) => Promise<TelegramLink>;
  onSetTelegramEnabled?: (accountId: string, enabled: boolean) => Promise<TelegramSubscription>;
  onUnlinkTelegram?: (accountId: string) => Promise<void>;
  onRefreshTelegram?: () => Promise<TelegramSubscription[]>;
  onTestTelegram?: () => Promise<TelegramSubscription[]>;
  onLoadAdminOverview?: () => Promise<AdminOverview>;
  onInviteUser?: (input: { email: string; accountIds: string[]; permissions: { read: boolean; send: boolean; manage: boolean } }) => Promise<void>;
  onSetUserAccess?: (input: { uid: string; accountId: string; permissions: { read: boolean; send: boolean; manage: boolean } | null }) => Promise<void>;
  aiStatus?: AiSystemStatus | null;
  onSaveAiSettings?: (input: {
    provider?: string;
    model?: string;
    geminiApiKey?: string;
    openaiApiKey?: string;
    claudeApiKey?: string;
    apiKey?: string;
  }) => Promise<AiSystemStatus>;
  onRefreshAiStatus?: () => Promise<AiSystemStatus>;
  onSaveCorporateProfile?: (profile: CorporateProfile) => Promise<CorporateProfile[]>;
  onDeleteCorporateProfile?: (profileId: string) => Promise<CorporateProfile[]>;
};

const BUILTIN_PROFILE_IDS = new Set([
  'stil-asansor-montaj',
  'stil-asansor-bakim',
  'stil-asansor-revizyon',
]);

const FALLBACK_PROFILES: CorporateProfile[] = [
  {
    id: 'stil-asansor-montaj',
    name: 'Stil Asansör — Proje & Montaj',
    focus: 'İnsan, yük, panoramik, sedye, villa asansörü kurulumu ve keşif teklifleri',
    rules: 'Kuyu ölçüsü, durak sayısı, kapasite (kg/kişi) ve il/ilçe netleşmeden kesin fiyat taahhüt edilmez; keşif önerilir.',
    approvedCatalog: 'MRL Dişlisiz Yolcu Asansörü (EN 81-20), Ağır Hizmet Yük & Araç Asansörü, Panoramik Cam Kabin, AISI 304 Hastane Sedye Asansörü, Villa Homelift',
    signature: 'Saygılarımızla,\nStil Asansör Mühendislik\nYurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana\nTel: +90 (322) 224 16 16 | info@stilasansor.com.tr',
    boundAccountIds: [],
  },
  {
    id: 'stil-asansor-bakim',
    name: 'Stil Asansör — Bakım & Arıza Servisi',
    focus: 'Aylık TSE HYB periyodik bakım sözleşmesi ve arıza onarım',
    rules: 'Asansör sayısı, durak adedi ve bina konumu teyit edilmeden aylık bakım tarifesi kesinleştirilmez.',
    approvedCatalog: 'Aylık Periyodik Bakım Sözleşmesi, 28 Nokta Kontrol, Arıza Onarım & Orijinal Yedek Parça',
    signature: 'Saygılarımızla,\nStil Asansör Teknik Servis\nTel: +90 (322) 224 16 16 | WhatsApp: +90 544 675 16 51',
    boundAccountIds: [],
  },
  {
    id: 'stil-asansor-revizyon',
    name: 'Stil Asansör — Revizyon & Yeşil Etiket',
    focus: 'EN 81-80 modernizasyon, kırmızı/sarı etiket giderme, kabin yenileme',
    rules: 'A-Tipi muayene raporu kusur maddeleri incelenmeden kesin revizyon tutarı paylaşılmaz.',
    approvedCatalog: 'TS EN 81-80 Yeşil Etiket Revizyon Paketi, Otomatik Kabin Kapısı, VVVF Pano Dönüşümü, UPS Kurtarma, Kabin Yenileme',
    signature: 'Saygılarımızla,\nStil Asansör Revizyon & Modernizasyon Ekibi',
    boundAccountIds: [],
  },
];

const PROVIDER_OPTIONS = [
  { id: 'openai', name: '🟢 OpenAI (Önerilen: ChatGPT — GPT-4o, GPT-4o-mini, o3-mini)', description: 'Yüksek mantıksal doğruluk ve katı kural uyumu.' },
  { id: 'auto', name: '🌟 Otomatik En İyi (Akıllı Yedekli: OpenAI → Gemini → Claude)', description: 'Tüm tanımlı sağlayıcıları sırayla dener, kesintisiz yanıt sağlar.' },
  { id: 'gemini', name: '✨ Google Gemini (Gemini 2.0 / 2.5 Flash)', description: 'Google DeepMind multimodal motoru.' },
  { id: 'claude', name: '🟣 Anthropic Claude (Claude 3.5 Sonnet / Haiku)', description: 'En doğal kurumsal yazışma dili.' },
];

const MODEL_OPTIONS: Record<string, { id: string; name: string }[]> = {
  openai: [
    { id: 'gpt-4o-mini', name: 'GPT-4o Mini (Varsayılan - Hızlı & Ekonomik)' },
    { id: 'gpt-4o', name: 'GPT-4o (Amiral Gemisi Çoklu Ortam)' },
    { id: 'o3-mini', name: 'o3-mini (Gelişmiş Mantıksal Çıkarım)' },
    { id: 'gpt-4-turbo', name: 'GPT-4 Turbo' },
  ],
  gemini: [
    { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash (Varsayılan - Hızlı & Zeki)' },
    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash (En Yeni Flash)' },
    { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash (Kararlı)' },
    { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro (Ağır Muhakeme & Derin Analiz)' },
  ],
  claude: [
    { id: 'claude-3-5-sonnet-latest', name: 'Claude 3.5 Sonnet (Varsayılan - Zirve Kalite)' },
    { id: 'claude-3-5-haiku-latest', name: 'Claude 3.5 Haiku (Yıldırım Hızında)' },
    { id: 'claude-3-opus-latest', name: 'Claude 3 Opus (Kapsamlı Derin Analiz)' },
  ],
};

export default function SettingsPanel(props: Props) {
  const current = props.accounts.find((item) => item.id === props.accountId) || props.accounts[0];
  const signature = current ? props.settings.signatures[current.id] || { new: '', reply: '' } : { new: '', reply: '' };
  const [theme, setTheme] = useState(props.settings.theme);
  const [defaultAccountId, setDefaultAccountId] = useState(props.settings.defaultAccountId || props.accountId);
  const [undoSendSeconds, setUndoSendSeconds] = useState(props.settings.undoSendSeconds !== undefined ? props.settings.undoSendSeconds : 5);
  const [sigNew, setSigNew] = useState(signature.new);
  const [sigReply, setSigReply] = useState(signature.reply);
  const [templates, setTemplates] = useState(props.settings.templates);
  const [labels, setLabels] = useState(props.settings.labels || [
    { id: 'lbl_work', name: 'İş / Müşteri', color: '#2563eb' },
    { id: 'lbl_urgent', name: 'Acil', color: '#dc2626' },
    { id: 'lbl_finance', name: 'Fatura / Muhasebe', color: '#16a34a' },
  ]);
  const [newLabelName, setNewLabelName] = useState('');
  const [newLabelColor, setNewLabelColor] = useState('#2563eb');
  const [rules, setRules] = useState(props.settings.rules || []);
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleField, setNewRuleField] = useState<'from' | 'to' | 'subject'>('from');
  const [newRuleCondition, setNewRuleCondition] = useState<'contains' | 'equals' | 'starts'>('contains');
  const [newRuleValue, setNewRuleValue] = useState('');
  const [newRuleAction, setNewRuleAction] = useState<'label' | 'star' | 'read' | 'move'>('label');
  const [newRuleTarget, setNewRuleTarget] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [telegram, setTelegram] = useState(props.telegram || []);
  const [telegramBusy, setTelegramBusy] = useState('');
  const telegramPending = useRef(false);
  const [telegramNotice, setTelegramNotice] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(props.settings.sound !== 'off');
  const [notifPerm, setNotifPerm] = useState(() => {
    try { return typeof window !== 'undefined' && 'Notification' in window ? window.Notification.permission : 'unsupported'; } catch { return 'unsupported'; }
  });
  const [link, setLink] = useState<TelegramLink | null>(null);
  const telegramDisabled = Boolean(props.busy || telegramBusy);
  const [renamingAccountId, setRenamingAccountId] = useState('');
  const [renameAccountName, setRenameAccountName] = useState('');
  const [renameBusy, setRenameBusy] = useState(false);
  const [accountNotice, setAccountNotice] = useState('');
  const [adminData, setAdminData] = useState<AdminOverview | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminBusy, setAdminBusy] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteAccounts, setInviteAccounts] = useState<string[]>([]);
  const [invitePerms, setInvitePerms] = useState({ read: true, send: true, manage: false });
  const [adminNotice, setAdminNotice] = useState('');

  async function loadAdmin() {
    if (!props.onLoadAdminOverview || adminBusy) return;
    setAdminBusy(true);
    setError('');
    try {
      const res = await props.onLoadAdminOverview();
      setAdminData(res);
      setAdminOpen(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Yönetici verileri alınamadı.');
    } finally {
      setAdminBusy(false);
    }
  }

  async function submitInvite() {
    if (!props.onInviteUser || !inviteEmail.trim() || !inviteAccounts.length || adminBusy) return;
    setAdminBusy(true);
    setError('');
    setAdminNotice('');
    try {
      await props.onInviteUser({ email: inviteEmail.trim(), accountIds: inviteAccounts, permissions: invitePerms });
      setInviteEmail('');
      setInviteAccounts([]);
      setAdminNotice('Kullanıcı yetkilendirildi / davet oluşturuldu.');
      if (props.onLoadAdminOverview) setAdminData(await props.onLoadAdminOverview());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Davet gönderilemedi.');
    } finally {
      setAdminBusy(false);
    }
  }

  async function revokeGrant(uid: string, accId: string) {
    if (!props.onSetUserAccess || adminBusy) return;
    setAdminBusy(true);
    setError('');
    try {
      await props.onSetUserAccess({ uid, accountId: accId, permissions: null });
      if (props.onLoadAdminOverview) setAdminData(await props.onLoadAdminOverview());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Yetki kaldırılamadı.');
    } finally {
      setAdminBusy(false);
    }
  }

  const [aiProvider, setAiProvider] = useState<string>(props.aiStatus?.provider || 'openai');
  const [aiModel, setAiModel] = useState<string>(props.aiStatus?.model || 'gpt-4o-mini');
  const [geminiKey, setGeminiKey] = useState<string>('');
  const [openaiKey, setOpenaiKey] = useState<string>('');
  const [claudeKey, setClaudeKey] = useState<string>('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiNotice, setAiNotice] = useState('');
  const [aiError, setAiError] = useState('');

  useEffect(() => {
    if (props.aiStatus) {
      if (props.aiStatus.provider) setAiProvider(props.aiStatus.provider);
      if (props.aiStatus.model) setAiModel(props.aiStatus.model);
    }
  }, [props.aiStatus?.provider, props.aiStatus?.model]);

  async function handleSaveAiSettings() {
    if (!props.onSaveAiSettings || aiBusy) return;
    setAiBusy(true);
    setAiError('');
    setAiNotice('');
    try {
      const payload: {
        provider?: string;
        model?: string;
        geminiApiKey?: string;
        openaiApiKey?: string;
        claudeApiKey?: string;
      } = {
        provider: aiProvider,
        model: aiModel,
      };
      if (geminiKey.trim()) payload.geminiApiKey = geminiKey.trim();
      if (openaiKey.trim()) payload.openaiApiKey = openaiKey.trim();
      if (claudeKey.trim()) payload.claudeApiKey = claudeKey.trim();

      const updated = await props.onSaveAiSettings(payload);
      setGeminiKey('');
      setOpenaiKey('');
      setClaudeKey('');
      setAiNotice('Yapay zekâ sağlayıcı ve model ayarları başarıyla kaydedildi.');
      if (updated.provider) setAiProvider(updated.provider);
      if (updated.model) setAiModel(updated.model);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI ayarları kaydedilemedi.');
    } finally {
      setAiBusy(false);
    }
  }

  const initialProfiles = props.aiStatus?.profiles?.length ? props.aiStatus.profiles : FALLBACK_PROFILES;
  const [corpProfiles, setCorpProfiles] = useState<CorporateProfile[]>(initialProfiles);
  const [selectedProfId, setSelectedProfId] = useState<string>(initialProfiles[0]?.id || 'stil-asansor-montaj');
  const [profEditorOpen, setProfEditorOpen] = useState<boolean>(false);
  const [isNewProfile, setIsNewProfile] = useState<boolean>(false);
  const [profName, setProfName] = useState<string>('');
  const [profFocus, setProfFocus] = useState<string>('');
  const [profRules, setProfRules] = useState<string>('');
  const [profCatalog, setProfCatalog] = useState<string>('');
  const [profSignature, setProfSignature] = useState<string>('');
  const [profKeywords, setProfKeywords] = useState<string>('');
  const [profAccounts, setProfAccounts] = useState<string[]>([]);
  const [profBusy, setProfBusy] = useState<boolean>(false);
  const [profNotice, setProfNotice] = useState<string>('');

  useEffect(() => {
    if (props.aiStatus?.profiles?.length) {
      setCorpProfiles(props.aiStatus.profiles);
    }
  }, [props.aiStatus?.profiles]);

  function loadProfileIntoForm(prof: CorporateProfile) {
    setIsNewProfile(false);
    setSelectedProfId(prof.id);
    setProfName(prof.name || '');
    setProfFocus(prof.focus || '');
    setProfRules(Array.isArray(prof.rules) ? prof.rules.join('. ') : String(prof.rules || ''));
    setProfCatalog(Array.isArray(prof.approvedCatalog) ? prof.approvedCatalog.join(', ') : String(prof.approvedCatalog || ''));
    setProfSignature(prof.signature || '');
    setProfKeywords(Array.isArray(prof.keywords) ? prof.keywords.join(', ') : '');
    setProfAccounts(Array.isArray(prof.boundAccountIds) ? prof.boundAccountIds : []);
    setProfNotice('');
  }

  function startNewCorporateProfile() {
    setProfEditorOpen(true);
    setIsNewProfile(true);
    setSelectedProfId('');
    setProfName('');
    setProfFocus('');
    setProfRules('Onaysız birim fiyat, iskonto veya bağlayıcı teslim tarihi paylaşılmaz.');
    setProfCatalog('');
    setProfSignature('Saygılarımızla / Best Regards,\n');
    setProfKeywords('');
    setProfAccounts([]);
    setProfNotice('');
  }

  async function handleSaveProfile() {
    if (!props.onSaveCorporateProfile || profBusy) return;
    if (!profName.trim()) {
      setProfNotice('⚠️ Şirket profil adı zorunludur.');
      return;
    }
    setProfBusy(true);
    setProfNotice('');
    try {
      const updatedList = await props.onSaveCorporateProfile({
        id: isNewProfile ? '' : selectedProfId,
        name: profName.trim(),
        focus: profFocus.trim(),
        rules: profRules.trim(),
        approvedCatalog: profCatalog.trim(),
        signature: profSignature.trim(),
        keywords: profKeywords.split(',').map((k) => k.trim().toLowerCase()).filter(Boolean),
        boundAccountIds: profAccounts,
      });
      if (Array.isArray(updatedList) && updatedList.length > 0) {
        setCorpProfiles(updatedList);
        const saved = updatedList.find((p) => p.name.toLowerCase() === profName.trim().toLowerCase()) || updatedList[0];
        if (saved) loadProfileIntoForm(saved);
      }
      setProfNotice('✅ Kurumsal şirket profili kaydedildi.');
    } catch (err) {
      setProfNotice(`⚠️ ${err instanceof Error ? err.message : 'Profil kaydedilemedi.'}`);
    } finally {
      setProfBusy(false);
    }
  }

  async function handleResetOrDeleteProfile() {
    if (!props.onDeleteCorporateProfile || !selectedProfId || profBusy) return;
    setProfBusy(true);
    setProfNotice('');
    try {
      const updatedList = await props.onDeleteCorporateProfile(selectedProfId);
      if (Array.isArray(updatedList) && updatedList.length > 0) {
        setCorpProfiles(updatedList);
        loadProfileIntoForm(updatedList[0]);
      }
      setProfNotice(BUILTIN_PROFILE_IDS.has(selectedProfId)
        ? '✅ Profil varsayılan ayarlarına sıfırlandı.'
        : '✅ Özel şirket profili silindi.');
    } catch (err) {
      setProfNotice(`⚠️ ${err instanceof Error ? err.message : 'İşlem başarısız.'}`);
    } finally {
      setProfBusy(false);
    }
  }

  useEffect(() => setTelegram(props.telegram || []), [props.telegram]);

  async function save(event: FormEvent) {
    event.preventDefault();
    setError('');
    try {
      const signatures = { ...props.settings.signatures };
      if (current) signatures[current.id] = { new: sigNew, reply: sigReply };
      await props.onSave({ theme, defaultAccountId, signatures, templates, labels, rules, undoSendSeconds });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ayarlar kaydedilemedi.');
    }
  }

  function addLabel() {
    if (!newLabelName.trim()) return;
    const newLbl = { id: `lbl_${Date.now()}`, name: newLabelName.trim(), color: newLabelColor };
    setLabels((prev) => [...prev, newLbl]);
    setNewLabelName('');
  }

  function removeLabel(id: string) {
    setLabels((prev) => prev.filter((l) => l.id !== id));
  }

  function addRule() {
    if (!newRuleValue.trim()) return;
    const rule = {
      id: `rule_${Date.now()}`,
      name: newRuleName.trim() || `${newRuleField} ${newRuleCondition} ${newRuleValue}`,
      field: newRuleField,
      condition: newRuleCondition,
      value: newRuleValue.trim(),
      action: newRuleAction,
      target: newRuleTarget.trim(),
      enabled: true,
    };
    setRules((prev) => [...prev, rule]);
    setNewRuleName('');
    setNewRuleValue('');
    setNewRuleTarget('');
  }

  function removeRule(id: string) {
    setRules((prev) => prev.filter((r) => r.id !== id));
  }

  function beginTelegram(action: string) {
    if (props.busy || telegramPending.current) return false;
    telegramPending.current = true;
    setTelegramBusy(action);
    setError('');
    setTelegramNotice('');
    return true;
  }

  function endTelegram() {
    telegramPending.current = false;
    setTelegramBusy('');
  }

  async function connectTelegram(accountId: string) {
    if (!props.onCreateTelegramLink || !beginTelegram(accountId)) return;
    try {
      setLink(await props.onCreateTelegramLink(accountId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Telegram bağlantısı oluşturulamadı.');
    } finally {
      endTelegram();
    }
  }

  async function refreshTelegram() {
    if (!props.onRefreshTelegram || !beginTelegram('refresh')) return;
    try { setTelegram(await props.onRefreshTelegram()); }
    catch (err) { setError(err instanceof Error ? err.message : 'Telegram durumu alınamadı.'); }
    finally { endTelegram(); }
  }

  async function testTelegram() {
    if (!props.onTestTelegram || !beginTelegram('test')) return;
    try {
      setTelegram(await props.onTestTelegram());
      setTelegramNotice('Telegram test bildirimi gönderildi. Posta bağlantı durumunu aşağıdan kontrol edebilirsiniz.');
    }
    catch (err) { setError(err instanceof Error ? err.message : 'Telegram test bildirimi gönderilemedi.'); }
    finally { endTelegram(); }
  }

  async function toggleTelegram(accountId: string, enabled: boolean) {
    if (!props.onSetTelegramEnabled || !beginTelegram(accountId)) return;
    try {
      const next = await props.onSetTelegramEnabled(accountId, enabled);
      setTelegram((rows) => [...rows.filter((item) => item.accountId !== accountId), next]);
    } catch (err) { setError(err instanceof Error ? err.message : 'Telegram ayarı güncellenemedi.'); }
    finally { endTelegram(); }
  }

  async function unlinkTelegram(accountId: string) {
    if (!props.onUnlinkTelegram || props.busy || telegramPending.current || !window.confirm('Bu posta hesabının Telegram bağlantısı kaldırılsın mı?') || !beginTelegram(accountId)) return;
    try {
      await props.onUnlinkTelegram(accountId);
      setTelegram((rows) => rows.filter((item) => item.accountId !== accountId));
      setLink(null);
    } catch (err) { setError(err instanceof Error ? err.message : 'Telegram bağlantısı kaldırılamadı.'); }
    finally { endTelegram(); }
  }

  async function submitAccountRename(accountId: string) {
    if (!props.onRenameAccount || props.busy || renameBusy) return;
    const clean = renameAccountName.trim();
    if (!clean) {
      setError('Görünen ad boş olamaz.');
      return;
    }
    setError('');
    setAccountNotice('');
    setRenameBusy(true);
    try {
      await props.onRenameAccount(accountId, clean);
      setRenamingAccountId('');
      setRenameAccountName('');
      setAccountNotice(`Hesap adı “${clean}” olarak kaydedildi.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Hesap adı kaydedilemedi.');
    } finally {
      setRenameBusy(false);
    }
  }

  async function addTemplate(event: FormEvent) {
    event.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setTemplates((rows) => [...rows, { id: crypto.randomUUID(), title: title.trim(), body }].slice(0, 12));
    setTitle('');
    setBody('');
  }

  return (
    <div className="settings card">
      <div className="settings-head">
        <h2>Ayarlar</h2>
        <button type="button" className="text-btn" onClick={props.onClose} disabled={props.busy}>Kapat</button>
      </div>
      {props.onAddAccount ? (
        <button type="button" className="primary slim" style={{ marginTop: 16 }} onClick={props.onAddAccount} disabled={props.busy}>Yeni e-posta hesabı ekle</button>
      ) : null}
      <form onSubmit={save}>
        <h3>Telegram bildirimleri</h3>
        <p className="meta">Yeni gelen iletiler saat başı taranır ve Telegram hesabınıza tek özet olarak gönderilir. E-posta gövdesi ve ekler gönderilmez. İlk bağlantıda eski iletiler bildirilmez; yeni eklenen posta hesapları da otomatik dahil edilir.</p>
        {props.onCreateTelegramLink ? (
          <div className="actions" style={{ marginBottom: 10 }}>
            <button type="button" className="primary slim" disabled={telegramDisabled} onClick={() => { void connectTelegram('all'); }}>
              {telegramBusy === 'all' ? 'Hazırlanıyor…' : 'Tüm posta hesaplarını Telegram’a bağla'}
            </button>
            {props.onTestTelegram ? (
              <button type="button" className="text-btn" disabled={telegramDisabled} onClick={() => { void testTelegram(); }}>
                {telegramBusy === 'test' ? 'Gönderiliyor…' : 'Test bildirimi gönder'}
              </button>
            ) : null}
            {props.onRefreshTelegram ? (
              <button type="button" className="text-btn" disabled={telegramDisabled} onClick={() => { void refreshTelegram(); }}>
                {telegramBusy === 'refresh' ? 'Yenileniyor…' : 'Durumu yenile'}
              </button>
            ) : null}
          </div>
        ) : null}
        {telegramNotice ? <p className="note" role="status">{telegramNotice}</p> : null}
        {link ? (
          <div className="note telegram-link" style={{ marginBottom: 12 }}>
            <strong>Telegram bağlantısı hazır ({link.accountId === 'all' ? 'tüm hesaplar' : 'seçili hesap'}).</strong>
            <span>Bağlantı 10 dakika geçerlidir. Telegram’da açıp Başlat’a basın.</span>
            <a href={link.url} target="_blank" rel="noreferrer">Telegram’da bağlantıyı aç</a>
            <button type="button" className="text-btn" onClick={() => setLink(null)}>Kapat</button>
          </div>
        ) : null}
        {props.accounts.map((item) => {
          const subscription = telegram.find((row) => row.accountId === item.id);
          const busy = telegramBusy === item.id;
          const status = subscription?.linked
            ? (subscription.needsCheck ? 'Bağlantı kontrolü gerekli' : (subscription.enabled ? 'Telegram aktif' : 'Telegram duraklatıldı'))
            : 'Telegram bağlı değil';
          return (
            <div key={item.id} className="settings-account telegram-row">
              <div>
                <strong>{item.displayName}</strong>
                <small>{item.email} · {status}</small>
                {subscription?.lastError ? <small className="settings-error">{subscription.lastError}</small> : null}
              </div>
              <div className="settings-account-actions">
                {subscription?.linked ? (
                  <>
                    <button type="button" className="text-btn" disabled={telegramDisabled || !props.onSetTelegramEnabled} onClick={() => { void toggleTelegram(item.id, !subscription.enabled); }}>{subscription.enabled ? 'Duraklat' : 'Devam ettir'}</button>
                    <button type="button" className="text-btn danger" disabled={telegramDisabled || !props.onUnlinkTelegram} onClick={() => { void unlinkTelegram(item.id); }}>Bağlantıyı kaldır</button>
                  </>
                ) : <button type="button" className="text-btn" disabled={telegramDisabled || !props.onCreateTelegramLink} onClick={() => { void connectTelegram(item.id); }}>{busy ? 'Hazırlanıyor…' : 'Telegram bağla'}</button>}
              </div>
            </div>
          );
        })}
        <div className="note" style={{ marginTop: 10, marginBottom: 14, display: 'grid', gap: 6 }}>
          <strong>📱 Telefondan Telegram ile Mail Okuma, Gönderme ve OpenAI Komutları</strong>
          <small>• Özet mesajındaki <b>Oku</b>, <b>Analiz</b> ve <b>Gönder</b> düğmeleri hesabı kendisi seçer. Gönder, analiz taslağı hazır olmadan e-posta yollamaz.</small>
          <small>• Düz yazı: <code>son maili oku</code>, <code>125 analiz</code>, <code>bu taslağı gönder</code></small>
          <small>• <code>/son</code> — Son gelen e-postaları ve UID numaralarını listeler</small>
          <small>• <code>/oku &lt;uid&gt;</code> — Seçilen e-postanın tam metnini telefonda okur</small>
          <small>• <code>/analiz &lt;uid&gt;</code> — E-postayı OpenAI ile analiz eder ve hazır yanıt taslağı üretir</small>
          <small>• <code>/yanitla &lt;uid&gt; &lt;mesajınız&gt;</code> — E-postaya doğrudan telefondan yanıt gönderir</small>
          <small>• <code>/gonder alici@firma.com | Konu | Mesaj</code> — Yeni e-posta gönderir (veya <em>"Ahmet Bey'e ... diye mail at"</em> yazabilirsiniz)</small>
        </div>
        <h3>🧠 Yapay Zekâ Motoru &amp; Model Seçimi (OpenAI)</h3>
        <p className="meta">
          E-posta analizi, kurumsal teklif taslakları, sabah brifingi ve otomatik takip için OpenAI (ChatGPT) veya alternatif yapay zekâ modellerini seçebilirsiniz. API anahtarlarınız sunucuda AES-256-GCM ile şifrelenerek saklanır.
        </p>

        {/* Durum & Aktif Motor Rozeti */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: '10px 14px', borderRadius: 8, background: 'rgba(37, 99, 235, 0.08)', border: '1px solid rgba(37, 99, 235, 0.2)', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 16 }}>⚡</span>
            <span style={{ fontSize: 13, fontWeight: 600 }}>
              Aktif Motor: {(() => {
                const p = props.aiStatus?.activeProvider || (aiProvider !== 'auto' ? aiProvider : 'openai');
                if (p === 'openai') return '🟢 OpenAI (ChatGPT)';
                if (p === 'gemini') return '✨ Google Gemini';
                if (p === 'claude') return '🟣 Anthropic Claude';
                return p;
              })()}
            </span>
            <span style={{ fontSize: 12, background: 'rgba(0,0,0,0.06)', padding: '2px 8px', borderRadius: 12, fontWeight: 500 }}>
              {props.aiStatus?.model || aiModel}
            </span>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 12, background: props.aiStatus?.configuredProviders?.includes('openai') ? '#10b98122' : '#6b728022', color: props.aiStatus?.configuredProviders?.includes('openai') ? '#059669' : '#6b7280', fontWeight: 600 }}>
              OpenAI: {props.aiStatus?.configuredProviders?.includes('openai') ? 'Aktif' : 'Yok'}
            </span>
            <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 12, background: props.aiStatus?.configuredProviders?.includes('gemini') ? '#10b98122' : '#6b728022', color: props.aiStatus?.configuredProviders?.includes('gemini') ? '#059669' : '#6b7280', fontWeight: 600 }}>
              Gemini: {props.aiStatus?.configuredProviders?.includes('gemini') ? 'Aktif' : 'Yok'}
            </span>
            <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 12, background: props.aiStatus?.configuredProviders?.includes('claude') ? '#10b98122' : '#6b728022', color: props.aiStatus?.configuredProviders?.includes('claude') ? '#059669' : '#6b7280', fontWeight: 600 }}>
              Claude: {props.aiStatus?.configuredProviders?.includes('claude') ? 'Aktif' : 'Yok'}
            </span>
          </div>
        </div>

        {/* Sağlayıcı & Model Seçimi */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 12 }}>
          <label>
            <strong>Tercih Edilen AI Sağlayıcısı</strong>
            <select
              value={aiProvider}
              onChange={(e) => {
                const nextProv = e.target.value;
                setAiProvider(nextProv);
                if (nextProv !== 'auto' && MODEL_OPTIONS[nextProv]?.[0]) {
                  setAiModel(MODEL_OPTIONS[nextProv][0].id);
                }
              }}
              disabled={props.busy || aiBusy}
            >
              {PROVIDER_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>{opt.name}</option>
              ))}
            </select>
          </label>

          <label>
            <strong>Çalıştırılacak Model</strong>
            <select
              value={aiModel}
              onChange={(e) => setAiModel(e.target.value)}
              disabled={props.busy || aiBusy}
            >
              {aiProvider === 'auto' ? (
                <>
                  <optgroup label="🟢 OpenAI">
                    {MODEL_OPTIONS.openai.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </optgroup>
                  <optgroup label="✨ Google Gemini">
                    {MODEL_OPTIONS.gemini.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </optgroup>
                  <optgroup label="🟣 Anthropic Claude">
                    {MODEL_OPTIONS.claude.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </optgroup>
                </>
              ) : (
                (MODEL_OPTIONS[aiProvider] || []).map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))
              )}
            </select>
          </label>
        </div>

        {/* API Anahtarları Girişi */}
        <div style={{ display: 'grid', gap: 10, background: 'rgba(0,0,0,0.02)', padding: 12, borderRadius: 8, border: '1px solid rgba(0,0,0,0.06)', marginBottom: 12 }}>
          <strong style={{ fontSize: 13 }}>🔑 API Anahtarları (OpenAI varsayılan olarak aktiftir)</strong>

          {/* OpenAI */}
          <div style={{ display: 'grid', gap: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, fontWeight: 600 }}>🟢 OpenAI (ChatGPT) API Anahtarı</span>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: props.aiStatus?.configuredProviders?.includes('openai') ? '#059669' : '#6b7280' }}>
                  {props.aiStatus?.configuredProviders?.includes('openai') ? '🔒 Sunucuda Kayıtlı' : '⚪ Girilmedi'}
                </span>
                <a href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer" style={{ fontSize: 11, color: '#2563eb' }}>
                  OpenAI Anahtar Al ↗
                </a>
              </div>
            </div>
            <input
              type="password"
              placeholder={props.aiStatus?.configuredProviders?.includes('openai') ? 'Yeni anahtar ile değiştirmek için girin (sk-...)' : 'sk-proj-... anahtarınızı girin'}
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
              disabled={props.busy || aiBusy}
              autoComplete="off"
            />
          </div>

          {/* Gemini */}
          <div style={{ display: 'grid', gap: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, fontWeight: 600 }}>✨ Google Gemini API Anahtarı</span>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: props.aiStatus?.configuredProviders?.includes('gemini') ? '#059669' : '#6b7280' }}>
                  {props.aiStatus?.configuredProviders?.includes('gemini') ? '🔒 Sunucuda Kayıtlı' : '⚪ Girilmedi'}
                </span>
                <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" style={{ fontSize: 11, color: '#2563eb' }}>
                  Ücretsiz Anahtar Al ↗
                </a>
              </div>
            </div>
            <input
              type="password"
              placeholder={props.aiStatus?.configuredProviders?.includes('gemini') ? 'Yeni anahtar ile değiştirmek için girin (AIza...)' : 'AIzaSy... anahtarınızı girin'}
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              disabled={props.busy || aiBusy}
              autoComplete="off"
            />
          </div>

          {/* Anthropic Claude */}
          <div style={{ display: 'grid', gap: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, fontWeight: 600 }}>🟣 Anthropic Claude API Anahtarı</span>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: props.aiStatus?.configuredProviders?.includes('claude') ? '#059669' : '#6b7280' }}>
                  {props.aiStatus?.configuredProviders?.includes('claude') ? '🔒 Sunucuda Kayıtlı' : '⚪ Girilmedi'}
                </span>
                <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer" style={{ fontSize: 11, color: '#2563eb' }}>
                  Claude Anahtar Al ↗
                </a>
              </div>
            </div>
            <input
              type="password"
              placeholder={props.aiStatus?.configuredProviders?.includes('claude') ? 'Yeni anahtar ile değiştirmek için girin (sk-ant-...)' : 'sk-ant-... anahtarınızı girin'}
              value={claudeKey}
              onChange={(e) => setClaudeKey(e.target.value)}
              disabled={props.busy || aiBusy}
              autoComplete="off"
            />
          </div>

          {aiNotice ? <p className="note" role="status" style={{ margin: 0, color: '#059669' }}>✅ {aiNotice}</p> : null}
          {aiError ? <p className="alert" role="alert" style={{ margin: 0 }}>⚠️ {aiError}</p> : null}

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
            <button
              type="button"
              className="primary slim"
              disabled={props.busy || aiBusy}
              onClick={() => { void handleSaveAiSettings(); }}
            >
              {aiBusy ? 'Kaydediliyor…' : 'AI Motor & Model Ayarlarını Kaydet'}
            </button>
          </div>
        </div>

        {/* Kurumsal Şirket Profilleri Düzenleyici */}
        <div className="preset" style={{ marginBottom: 14, display: 'grid', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <strong style={{ fontSize: 13 }}>🏢 Kurumsal Şirket Profilleri &amp; Ticari Kural Düzenleyici ({corpProfiles.length})</strong>
              <p className="meta" style={{ margin: '2px 0 0 0' }}>
                Her şirketin ürün kataloğunu, AI ticari kurallarını, kurumsal imzasını ve bağlı e-posta hesaplarını özelleştirin veya yeni şirket ekleyin.
              </p>
            </div>
            {props.onSaveCorporateProfile ? (
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="chip-btn"
                  onClick={() => {
                    if (!profEditorOpen) {
                      const target = corpProfiles.find((p) => p.id === selectedProfId) || corpProfiles[0];
                      if (target) loadProfileIntoForm(target);
                    }
                    setProfEditorOpen((v) => !v);
                  }}
                >
                  {profEditorOpen ? 'Düzenleyiciyi Gizle' : '✏️ Profilleri Düzenle'}
                </button>
                <button type="button" className="primary slim" onClick={startNewCorporateProfile}>
                  + Yeni Şirket Ekle
                </button>
              </div>
            ) : null}
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {corpProfiles.map((prof) => {
              const active = profEditorOpen && !isNewProfile && selectedProfId === prof.id;
              return (
                <button
                  key={prof.id}
                  type="button"
                  className={active ? 'chip-btn on' : 'chip-btn'}
                  onClick={() => {
                    if (props.onSaveCorporateProfile) {
                      setProfEditorOpen(true);
                      loadProfileIntoForm(prof);
                    }
                  }}
                  title={prof.focus}
                >
                  🏢 {prof.name}
                  {prof.boundAccountIds && prof.boundAccountIds.length > 0 ? ` (${prof.boundAccountIds.length} hesap)` : ''}
                </button>
              );
            })}
          </div>

          {profEditorOpen && props.onSaveCorporateProfile ? (
            <div style={{ display: 'grid', gap: 8, padding: 12, background: 'rgba(37,99,235,0.04)', borderRadius: 8, border: '1px solid rgba(37,99,235,0.18)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 8 }}>
                <label style={{ fontSize: 12 }}>
                  <strong>Şirket / Marka Adı</strong>
                  <input
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                    placeholder="Örn: Stil Asansör Mühendislik"
                    disabled={profBusy}
                  />
                </label>
                <label style={{ fontSize: 12 }}>
                  <strong>Faaliyet Odağı</strong>
                  <input
                    value={profFocus}
                    onChange={(e) => setProfFocus(e.target.value)}
                    placeholder="Örn: MRL asansör montaj, bakım & revizyon"
                    disabled={profBusy}
                  />
                </label>
              </div>

              <label style={{ fontSize: 12 }}>
                <strong>Onaylı Ürün / Hizmet Kataloğu</strong>
                <input
                  value={profCatalog}
                  onChange={(e) => setProfCatalog(e.target.value)}
                  placeholder="Virgülle ayırın (Örn: MRL Yolcu Asansörü, Yük Asansörü, Aylık Periyodik Bakım, EN 81-80 Revizyon…)"
                  disabled={profBusy}
                />
              </label>

              <label style={{ fontSize: 12 }}>
                <strong>AI Ticari Kuralları &amp; Fiyat Güvenliği Kısıtları</strong>
                <textarea
                  rows={2}
                  value={profRules}
                  onChange={(e) => setProfRules(e.target.value)}
                  placeholder="Örn: Onaysız kesin birim fiyat veya teslim tarihi verme; varış limanı ve ambalajı teyit et."
                  disabled={profBusy}
                />
              </label>

              <label style={{ fontSize: 12 }}>
                <strong>Kurumsal E-posta İmzası (AI taslaklarının sonuna eklenir)</strong>
                <textarea
                  rows={3}
                  value={profSignature}
                  onChange={(e) => setProfSignature(e.target.value)}
                  placeholder="Saygılarımızla / Best Regards,&#10;Firma Adı — Departman"
                  disabled={profBusy}
                />
              </label>

              <label style={{ fontSize: 12 }}>
                <strong>Otomatik Eşleşme Anahtar Kelimeleri (İsteğe bağlı)</strong>
                <input
                  value={profKeywords}
                  onChange={(e) => setProfKeywords(e.target.value)}
                  placeholder="asansör montaj, bakım teklifi, yeşil etiket, revizyon, yedek parça…"
                  disabled={profBusy}
                />
              </label>

              {props.accounts.length > 0 ? (
                <div style={{ display: 'grid', gap: 4 }}>
                  <strong style={{ fontSize: 12 }}>Bu Profile Bağlı Posta Hesapları ({profAccounts.length} seçili)</strong>
                  <div className="bulk-picker-grid" style={{ maxHeight: 120 }}>
                    {props.accounts.map((acc) => (
                      <label key={acc.id} className="choice bulk-choice" style={{ fontSize: 12 }}>
                        <input
                          type="checkbox"
                          checked={profAccounts.includes(acc.id)}
                          disabled={profBusy}
                          onChange={() => setProfAccounts((cur) => cur.includes(acc.id) ? cur.filter((x) => x !== acc.id) : [...cur, acc.id])}
                        />
                        <span><strong>{acc.displayName}</strong> <small>{acc.email}</small></span>
                      </label>
                    ))}
                  </div>
                </div>
              ) : null}

              {profNotice ? (
                <p className="note" role="status" style={{ margin: 0, color: profNotice.startsWith('⚠️') ? '#dc2626' : '#059669' }}>
                  {profNotice}
                </p>
              ) : null}

              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                {!isNewProfile && selectedProfId && props.onDeleteCorporateProfile ? (
                  <button
                    type="button"
                    className="text-btn danger"
                    disabled={profBusy}
                    onClick={() => { void handleResetOrDeleteProfile(); }}
                  >
                    {BUILTIN_PROFILE_IDS.has(selectedProfId) ? 'Varsayılana Sıfırla' : 'Profili Sil'}
                  </button>
                ) : null}
                <button
                  type="button"
                  className="primary slim"
                  disabled={profBusy}
                  onClick={() => { void handleSaveProfile(); }}
                >
                  {profBusy ? 'Kaydediliyor…' : isNewProfile ? 'Yeni Şirket Profilini Oluştur' : 'Şirket Profilini Güncelle'}
                </button>
              </div>
            </div>
          ) : null}
        </div>
        <h3>Sesli ve masaüstü bildirimleri</h3>
        <div className="preset" style={{ marginBottom: 14 }}>
          <label className="choice">
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => {
                const next = e.target.checked;
                setSoundEnabled(next);
                void props.onSave({ sound: next ? 'on' : 'off' });
              }}
            />
            Yeni gelen iletilerde sesli bildirim çal
          </label>
          {notifPerm !== 'unsupported' ? (
            <div className="actions" style={{ marginTop: 4 }}>
              <span className="meta">
                Tarayıcı bildirimi: <strong>{notifPerm === 'granted' ? 'Açık' : notifPerm === 'denied' ? 'Engellendi' : 'İzin bekleniyor'}</strong>
              </span>
              {notifPerm !== 'granted' ? (
                <button
                  type="button"
                  className="chip-btn"
                  onClick={() => {
                    try {
                      void window.Notification.requestPermission().then((res) => setNotifPerm(res));
                    } catch { /* ignore */ }
                  }}
                >
                  Bildirim izni ver
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
        <h3>Görünüm</h3>
        <fieldset className="preset">
          <legend>Tema</legend>
          <label className="choice"><input type="radio" name="theme" checked={theme === 'light'} onChange={() => setTheme('light')} /> Açık</label>
          <label className="choice"><input type="radio" name="theme" checked={theme === 'dark'} onChange={() => setTheme('dark')} /> Koyu</label>
        </fieldset>
        <label>Varsayılan hesap
          <select value={defaultAccountId} onChange={(e) => setDefaultAccountId(e.target.value)} disabled={props.busy}>
            {props.accounts.map((item) => <option key={item.id} value={item.id}>{item.displayName} — {item.email}</option>)}
          </select>
        </label>
        <label>Gönderimi Geri Alma Süresi (Undo Send)
          <select value={undoSendSeconds} onChange={(e) => setUndoSendSeconds(Number(e.target.value))} disabled={props.busy}>
            <option value={0}>Kapalı (Anında Gönder)</option>
            <option value={5}>5 Saniye</option>
            <option value={10}>10 Saniye (Önerilen)</option>
            <option value={20}>20 Saniye</option>
            <option value={30}>30 Saniye</option>
          </select>
        </label>
        {current ? (
          <>
            <h3>{current.displayName} imzası</h3>
            <p className="meta">Yeni iletiler ve yanıtlar için ayrı imza kullanabilirsiniz.</p>
            <label className="body-field">Yeni ileti imzası
              <RichEditor value={sigNew} onChange={setSigNew} disabled={props.busy} label="Yeni ileti imzası" />
            </label>
            <label className="body-field">Yanıt / ilet imzası
              <RichEditor value={sigReply} onChange={setSigReply} disabled={props.busy} label="Yanıt imzası" />
            </label>
          </>
        ) : null}
        <h3>Hazır şablonlar</h3>
        <div className="template-add">
          <label>Başlık<input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} /></label>
          <label className="body-field">Metin
            <RichEditor value={body} onChange={setBody} disabled={props.busy} label="Şablon" />
          </label>
          <button type="button" className="text-btn" onClick={addTemplate} disabled={props.busy}>Şablon ekle</button>
        </div>
        {templates.map((item) => (
          <div key={item.id} className="template-row">
            <strong>{item.title}</strong>
            <button type="button" className="text-btn danger" onClick={() => setTemplates((rows) => rows.filter((row) => row.id !== item.id))} disabled={props.busy}>Sil</button>
          </div>
        ))}
        <h3>Renkli Etiketler (Labels)</h3>
        <p className="meta">İletileri kategorize etmek ve gelen kutusunda ayırt etmek için özel etiketler tanımlayın.</p>
        <div className="template-add" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            value={newLabelName}
            onChange={(e) => setNewLabelName(e.target.value)}
            placeholder="Etiket adı (Örn: Müşteri, Teklif, Acil)"
            style={{ flex: 1 }}
          />
          <input
            type="color"
            value={newLabelColor}
            onChange={(e) => setNewLabelColor(e.target.value)}
            title="Renk seçin"
            style={{ width: 40, height: 36, padding: 2, cursor: 'pointer' }}
          />
          <button type="button" className="text-btn" onClick={addLabel} disabled={props.busy}>Etiket Ekle</button>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          {labels.map((lbl) => (
            <span key={lbl.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: `${lbl.color}22`, color: lbl.color, border: `1px solid ${lbl.color}`, borderRadius: 16, padding: '4px 10px', fontSize: 13, fontWeight: 500 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: lbl.color }} />
              {lbl.name}
              <button type="button" onClick={() => removeLabel(lbl.id)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0, fontSize: 14 }}>×</button>
            </span>
          ))}
        </div>

        <h3>Otomatik Filtre Kuralları (Auto-Rules)</h3>
        <p className="meta">Etiket kuralları ileti listesinde anlık uygulanır; yıldızlama, okundu ve taşıma kurallarını Gelen Kutusu çubuğundan tek tıkla çalıştırabilirsiniz.</p>
        <div className="template-add" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8, background: 'rgba(0,0,0,0.03)', padding: 12, borderRadius: 8 }}>
          <input value={newRuleName} onChange={(e) => setNewRuleName(e.target.value)} placeholder="Kural Adı" />
          <select value={newRuleField} onChange={(e) => setNewRuleField(e.target.value as typeof newRuleField)}>
            <option value="from">Gönderen</option>
            <option value="to">Alıcı</option>
            <option value="subject">Konu</option>
          </select>
          <select value={newRuleCondition} onChange={(e) => setNewRuleCondition(e.target.value as typeof newRuleCondition)}>
            <option value="contains">İçeriyorsa</option>
            <option value="equals">Tam Eşleşirse</option>
            <option value="starts">İle Başlıyorsa</option>
          </select>
          <input value={newRuleValue} onChange={(e) => setNewRuleValue(e.target.value)} placeholder="Eşleşecek Değer (Örn: @firma.com)" />
          <select value={newRuleAction} onChange={(e) => setNewRuleAction(e.target.value as typeof newRuleAction)}>
            <option value="label">Etiketle</option>
            <option value="star">Yıldızla</option>
            <option value="read">Okundu İşaretle</option>
            <option value="move">Klasöre Taşı</option>
          </select>
          {newRuleAction === 'label' ? (
            <select value={newRuleTarget} onChange={(e) => setNewRuleTarget(e.target.value)}>
              <option value="">Etiket seçin…</option>
              {labels.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          ) : newRuleAction === 'move' ? (
            <select value={newRuleTarget} onChange={(e) => setNewRuleTarget(e.target.value)}>
              <option value="">Klasör seçin…</option>
              <option value="archive">Arşiv</option>
              <option value="trash">Çöp</option>
              <option value="spam">Spam</option>
              {(props.customFolders || []).map((cf) => (
                <option key={cf} value={cf}>{cf}</option>
              ))}
            </select>
          ) : null}
          <button type="button" className="primary slim" onClick={addRule} disabled={props.busy} style={{ gridColumn: '1 / -1' }}>Kural Ekle</button>
        </div>
        {rules.map((rule) => (
          <div key={rule.id} className="template-row" style={{ marginTop: 8 }}>
            <span>
              <strong>{rule.name}</strong>{' '}
              <small>({rule.field} {rule.condition} "{rule.value}" → {rule.action} {rule.target || ''})</small>
            </span>
            <button type="button" className="text-btn danger" onClick={() => removeRule(rule.id)} disabled={props.busy}>Sil</button>
          </div>
        ))}
        <h3>Hesaplar</h3>
        {accountNotice ? <p className="note" role="status">{accountNotice}</p> : null}
        {props.accounts.map((item) => (
          <div key={item.id} className="settings-account">
            <div style={{ flex: 1, minWidth: 0 }}>
              {renamingAccountId === item.id ? (
                <div className="rename-inline" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <input
                    type="text"
                    aria-label={`${item.email} görünen adı`}
                    value={renameAccountName}
                    onChange={(e) => setRenameAccountName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void submitAccountRename(item.id);
                      } else if (e.key === 'Escape') {
                        e.preventDefault();
                        setRenamingAccountId('');
                        setRenameAccountName('');
                      }
                    }}
                    maxLength={80}
                    autoComplete="off"
                    disabled={props.busy || renameBusy}
                    style={{ minWidth: 180, flex: '1 1 200px' }}
                  />
                  <button type="button" className="primary slim" disabled={props.busy || renameBusy} onClick={() => { void submitAccountRename(item.id); }}>
                    {renameBusy ? 'Kaydediliyor…' : 'Adı kaydet'}
                  </button>
                  <button type="button" className="text-btn" disabled={props.busy || renameBusy} onClick={() => { setRenamingAccountId(''); setRenameAccountName(''); }}>
                    Vazgeç
                  </button>
                </div>
              ) : (
                <>
                  <strong>{item.displayName}</strong>
                  <small>{item.email}{item.enabled === false ? ' · Pasif' : ''}{item.lastOkAt ? ` · Son bağlantı ${new Date(item.lastOkAt).toLocaleString('tr-TR')}` : ''}{item.lastError ? ` · ${item.lastError}` : ''}</small>
                </>
              )}
            </div>
            <div className="settings-account-actions">
              {props.onRenameAccount && renamingAccountId !== item.id ? (
                <button
                  type="button"
                  className="text-btn"
                  disabled={props.busy || renameBusy}
                  onClick={() => {
                    setError('');
                    setAccountNotice('');
                    setRenamingAccountId(item.id);
                    setRenameAccountName(item.displayName || '');
                  }}
                >
                  Adı düzenle
                </button>
              ) : null}
              {props.onToggleEnabled ? <button type="button" className="text-btn" disabled={props.busy || renameBusy} onClick={() => { void props.onToggleEnabled?.(item.id, item.enabled === false); }}>{item.enabled === false ? 'Etkinleştir' : 'Pasifleştir'}</button> : null}
              {props.onTest ? <button type="button" className="text-btn" disabled={props.busy || renameBusy} onClick={() => { void props.onTest?.(item.id); }}>IMAP/SMTP test</button> : null}
            </div>
          </div>
        ))}
        {props.onLoadAdminOverview ? (
          <>
            <h3>Ekip &amp; Yetki Yönetimi (Admin)</h3>
            <p className="meta">Ekip üyelerine belirli posta hesapları için okuma, gönderme veya yönetim yetkisi tanımlayın.</p>
            {!adminOpen ? (
              <button type="button" className="chip-btn" disabled={props.busy || adminBusy} onClick={() => { void loadAdmin(); }}>
                {adminBusy ? 'Yükleniyor…' : 'Yetki ve Denetim Panelini Aç'}
              </button>
            ) : (
              <div className="bulk-picker" style={{ marginBottom: 14 }}>
                <div className="bulk-picker-bar">
                  <strong>Kullanıcı Yetkilendir / Davet Et</strong>
                  <button type="button" className="chip-btn" disabled={adminBusy} onClick={() => { void loadAdmin(); }}>Yenile</button>
                </div>
                {adminNotice ? <p className="note" role="status">{adminNotice}</p> : null}
                <div className="template-add" style={{ display: 'grid', gap: 8 }}>
                  <input
                    type="email"
                    placeholder="Ekip üyesi e-posta adresi (örn: kullanici@firma.com)"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                  />
                  <div className="contact-groups-bar">
                    <span className="quick-label">İzinler:</span>
                    <label className="choice"><input type="checkbox" checked={invitePerms.read} onChange={(e) => setInvitePerms((p) => ({ ...p, read: e.target.checked }))} /> Okuma</label>
                    <label className="choice"><input type="checkbox" checked={invitePerms.send} onChange={(e) => setInvitePerms((p) => ({ ...p, send: e.target.checked }))} /> Gönderme</label>
                    <label className="choice"><input type="checkbox" checked={invitePerms.manage} onChange={(e) => setInvitePerms((p) => ({ ...p, manage: e.target.checked }))} /> Yönetim</label>
                    <button type="button" className="chip-btn" onClick={() => setInviteAccounts(props.accounts.map((a) => a.id))}>Tüm Hesapları Seç</button>
                  </div>
                  <div className="bulk-picker-grid" style={{ maxHeight: 140 }}>
                    {props.accounts.map((acc) => (
                      <label key={acc.id} className="choice bulk-choice">
                        <input
                          type="checkbox"
                          checked={inviteAccounts.includes(acc.id)}
                          onChange={() => setInviteAccounts((cur) => cur.includes(acc.id) ? cur.filter((x) => x !== acc.id) : [...cur, acc.id])}
                        />
                        <span><strong>{acc.displayName}</strong> <small>{acc.email}</small></span>
                      </label>
                    ))}
                  </div>
                  <button type="button" className="primary slim" disabled={adminBusy || !inviteEmail.trim() || !inviteAccounts.length} onClick={() => { void submitInvite(); }}>
                    Yetki Tanımla / Davet Gönder
                  </button>
                </div>
                {adminData && adminData.grants.length > 0 ? (
                  <div style={{ marginTop: 10 }}>
                    <strong style={{ fontSize: 12 }}>Mevcut Yetkiler ({adminData.grants.length})</strong>
                    {adminData.grants.slice(0, 30).map((g) => {
                      const usr = adminData.users.find((u) => u.uid === g.uid);
                      const acc = props.accounts.find((a) => a.id === g.accountId);
                      return (
                        <div key={`${g.uid}:${g.accountId}`} className="template-row" style={{ marginTop: 6 }}>
                          <span>
                            <strong>{usr?.email || g.uid}</strong> → {acc?.displayName || g.accountId}{' '}
                            <small>({[g.permissions.read && 'Oku', g.permissions.send && 'Gönder', g.permissions.manage && 'Yönet'].filter(Boolean).join(', ')})</small>
                          </span>
                          <button type="button" className="text-btn danger" disabled={adminBusy} onClick={() => { void revokeGrant(g.uid, g.accountId); }}>Kaldır</button>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            )}
          </>
        ) : null}
        <h3>Kısayollar</h3>
        <p className="shortcuts"><kbd>C</kbd>/<kbd>N</kbd> yeni · <kbd>R</kbd> yanıtla · <kbd>F</kbd> ilet · <kbd>E</kbd> arşivle · <kbd>Del</kbd> sil · <kbd>Shift+I</kbd> okundu · <kbd>/</kbd> ara · <kbd>Esc</kbd> geri</p>
        {error ? <p className="alert" role="alert">{error}</p> : null}
        <div className="actions"><button className="primary" type="submit" disabled={props.busy}>Ayarları kaydet</button></div>
      </form>
    </div>
  );
}
