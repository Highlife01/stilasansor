import { FormEvent, useEffect, useRef, useState } from 'react';
import type { ContactItem, FolderRole, MailAccount, MailListItem, MailMessage, SendPayload, SendResult } from './types';
import { extractRecipientTokens, findInvalidRecipientTokens, formatRecipientInput } from './compose';
import { htmlToText, textToHtml } from './format';
import Icon from './Icon';

type Props = {
  accounts: MailAccount[];
  activeAccount: MailAccount | null;
  folder: FolderRole;
  items: MailListItem[];
  openMessage: MailMessage | null;
  contacts: ContactItem[];
  busy: boolean;
  onSelectMessage: (uid: number) => Promise<void> | void;
  onLoadFullMessage: (accountId: string, folder: FolderRole, uid: number) => Promise<MailMessage>;
  onSendMail: (accountId: string, payload: SendPayload) => Promise<SendResult>;
  onOpenInComposer: (accountId: string, to: string, subject: string, bodyHtml: string, replyUid?: number) => void;
  onNotify: (text: string) => void;
};

type ParsedCommand = {
  intent: 'read_open' | 'read_list' | 'read_unread' | 'next_mail' | 'stop' | 'reply' | 'compose' | 'send_confirm' | 'unknown';
  senderAccountId?: string;
  toEmail?: string;
  toLabel?: string;
  subject?: string;
  body?: string;
  summary: string;
};

type SpeechRecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
};

function normalizeTr(text: string): string {
  return String(text || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTurkishDativeSuffix(rawName: string): string {
  return rawName
    .trim()
    .replace(/['’](?:a|e|ya|ye|na|ne)$/i, '')
    .replace(/\s+(?:bey['’]?e|bey|hanim['’]?a|hanim|hnm|firma['’]?sina)$/i, '')
    .trim();
}

export function parseVoiceInstruction(
  rawText: string,
  accounts: MailAccount[],
  activeAccount: MailAccount | null,
  contacts: ContactItem[],
  openMessage: MailMessage | null,
): ParsedCommand {
  const text = String(rawText || '').trim();
  const norm = normalizeTr(text);
  if (!norm) {
    return { intent: 'unknown', summary: 'Komut algılanamadı.' };
  }

  // 1. Durdurma komutları
  if (/^(dur|durdur|sus|sustur|kapat|iptal|okumayi durdur)$/.test(norm)) {
    return { intent: 'stop', summary: 'Sesli okuma durduruldu.' };
  }

  // 2. Gönderim onay komutları
  if (/^(onayla|gonder|hemen gonder|evet gonder|onayla ve gonder|maili gonder)$/.test(norm)) {
    return { intent: 'send_confirm', summary: 'Hazırlanan e-posta gönderiliyor…' };
  }

  // 3. Sonraki ileti komutu
  if (/^(sonraki|sonraki mail|sonraki ileti|siradaki|siradaki mail|gec|atla)$/.test(norm)) {
    return { intent: 'next_mail', summary: 'Sıradaki iletiye geçiliyor…' };
  }

  // 4. Okuma komutları
  if (
    /^(bu maili oku|acik maili oku|acik iletiyi oku|maili oku|iletiyi oku|bunu oku)$/.test(norm)
    || (norm.includes('bu maili') && norm.includes('oku'))
  ) {
    return { intent: 'read_open', summary: 'Açık olan ileti sesli okunuyor…' };
  }

  if (
    norm.includes('okunmamis') && (norm.includes('oku') || norm.includes('dinle') || norm.includes('anlat'))
  ) {
    return { intent: 'read_unread', summary: 'Okunmamış e-postalar sırayla sesli okunuyor…' };
  }

  if (
    /^(mailleri oku|gelen mailleri oku|gelen kutusunu oku|son mailleri oku|iletileri oku|maillerimi oku|yeni mailleri oku|oku)$/.test(norm)
    || ((norm.includes('mailleri') || norm.includes('gelen kutusu') || norm.includes('iletileri')) && (norm.includes('oku') || norm.includes('ozetle')))
  ) {
    return { intent: 'read_list', summary: 'Gelen kutusundaki son e-postalar sırayla sesli okunuyor…' };
  }

  // 5. Yanıtlama (Reply) komutları
  const replyMatch = text.match(/^(?:bu maili|bu maile|acik maile|açık maile|son maile|yanıtla|yanitla|cevapla|cevap yaz|yanıt yaz)[:\s,-]+(.+)$/i)
    || text.match(/^(.+?)\s+(?:diye\s+)?(?:yanıtla|yanitla|cevapla|cevap ver|yanıt gönder|yanit gonder)$/i);
  if (replyMatch && openMessage) {
    const cleanBody = replyMatch[1]
      .replace(/^(?:diye|olarak)\s+/i, '')
      .replace(/\s+(?:diye|olarak)$/i, '')
      .trim();
    const replyTo = openMessage.fromEmail || openMessage.from;
    const rawSubj = openMessage.subject || '';
    const replySubject = /^re:/i.test(rawSubj) ? rawSubj : `Re: ${rawSubj}`;
    return {
      intent: 'reply',
      senderAccountId: activeAccount?.id || accounts[0]?.id,
      toEmail: replyTo,
      toLabel: openMessage.from || replyTo,
      subject: replySubject,
      body: cleanBody,
      summary: `"${openMessage.from || replyTo}" kişisine yanıt hazırlandı.`,
    };
  }

  // 6. Yeni Mail Gönderme komutu
  // Gönderen hesap eşleştirmesi (ör: "satış hesabından", "info adresinden")
  let senderAccount = activeAccount || accounts.find((a) => a.enabled !== false) || accounts[0] || null;
  let workingText = text;
  for (const acc of accounts) {
    if (acc.enabled === false) continue;
    const accNameNorm = normalizeTr(acc.displayName);
    const accLocalNorm = normalizeTr(acc.email.split('@')[0]);
    const patterns = [
      new RegExp(`^${acc.displayName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s+(?:hesabından|hesabindan|adresinden|mailinden)\\s+`, 'i'),
      new RegExp(`^${acc.email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s+(?:hesabından|hesabindan|adresinden|mailinden)\\s+`, 'i'),
    ];
    for (const pat of patterns) {
      if (pat.test(workingText)) {
        senderAccount = acc;
        workingText = workingText.replace(pat, '').trim();
        break;
      }
    }
    if (accNameNorm && norm.startsWith(`${accNameNorm} hesabindan `)) {
      senderAccount = acc;
    } else if (accLocalNorm && norm.startsWith(`${accLocalNorm} hesabindan `)) {
      senderAccount = acc;
    }
  }

  // Alıcı e-posta doğrudan metin içinde geçiyor mu?
  let matchedEmail = '';
  let matchedLabel = '';
  const explicitEmailMatch = workingText.match(/([^\s@,;<>]+@[^\s@,;<>]+\.[a-zA-Z]{2,})/);
  if (explicitEmailMatch) {
    matchedEmail = explicitEmailMatch[1].trim();
    matchedLabel = matchedEmail;
    workingText = workingText
      .replace(explicitEmailMatch[0], '')
      .replace(/^\s*(?:adresine|kisisine|kişisine|mailine|e-postasina|epostasına|alıcısına|alicisina)\s*/i, '')
      .trim();
  } else {
    // Rehberden kişi adı veya şirket adı ile eşleştir
    const normWorking = normalizeTr(workingText);
    for (const c of contacts) {
      const cName = String(c.name || '').trim();
      const cCompany = String(c.company || '').trim();
      const cNorm = normalizeTr(cName);
      const compNorm = normalizeTr(cCompany);
      if (cNorm && cNorm.length >= 3 && normWorking.includes(cNorm)) {
        matchedEmail = c.email;
        matchedLabel = `${cName} <${c.email}>`;
        const idx = normWorking.indexOf(cNorm);
        if (idx === 0) {
          workingText = workingText.slice(cName.length).replace(/^['’]?(?:a|e|ya|ye|na|ne)?\s*(?:bey['’]?e|hanım['’]?a|hanima|kişisine|kisisine|adresine)?\s*/i, '').trim();
        }
        break;
      }
      // İlk isim eşleşmesi (ör: "Ahmet Bey'e")
      const firstToken = cNorm.split(' ')[0];
      if (firstToken && firstToken.length >= 3 && (normWorking.startsWith(`${firstToken} beye `) || normWorking.startsWith(`${firstToken} bey'e `) || normWorking.startsWith(`${firstToken} hanima `) || normWorking.startsWith(`${firstToken} hanıma `) || normWorking.startsWith(`${firstToken}'e `) || normWorking.startsWith(`${firstToken}'a `))) {
        matchedEmail = c.email;
        matchedLabel = `${cName} <${c.email}>`;
        workingText = workingText.replace(/^\S+(?:\s+(?:bey['’]?e|hanım['’]?a|hanima))?\s*/i, '').trim();
        break;
      }
      if (compNorm && compNorm.length >= 3 && normWorking.includes(compNorm)) {
        matchedEmail = c.email;
        matchedLabel = `${cCompany} <${c.email}>`;
        break;
      }
    }

    // Eğer rehberde bulunamadıysa "... kişisine / ...'a" kalıbından alıcı ipucunu yakala
    if (!matchedEmail) {
      const targetHint = workingText.match(/^(.+?)\s+(?:kişisine|kisisine|adresine|firmasına|firmasina)\s+(.+)$/i);
      if (targetHint) {
        const hint = stripTurkishDativeSuffix(targetHint[1]);
        const hintNorm = normalizeTr(hint);
        const found = contacts.find((c) => normalizeTr(c.name || '').includes(hintNorm) || normalizeTr(c.email).includes(hintNorm));
        if (found) {
          matchedEmail = found.email;
          matchedLabel = found.name ? `${found.name} <${found.email}>` : found.email;
        } else {
          matchedLabel = hint;
        }
        workingText = targetHint[2].trim();
      }
    }
  }

  // Konu ve mesaj metnini ayıkla
  let subject = '';
  let body = workingText
    .replace(/\s+(?:diye\s+)?(?:mail\s+at|mail\s+gönder|mail\s+gonder|e-posta\s+gönder|eposta\s+gonder|iletisini\s+gönder|gönder|gonder|yaz)\.?$/i, '')
    .replace(/^(?:mail\s+at|mail\s+gönder|mail\s+gonder|yeni\s+mail|ilet)[:\s,-]*/i, '')
    .trim();

  const subjBodyMatch = body.match(/^(?:konu|konusu|başlık|baslik)[:\s]+(.+?)\s+(?:mesaj|içerik|icerik|metin|ileti)[:\s]+(.+)$/i);
  if (subjBodyMatch) {
    subject = subjBodyMatch[1].trim();
    body = subjBodyMatch[2].trim();
  } else {
    const pipeParts = body.split('|').map((p) => p.trim()).filter(Boolean);
    if (pipeParts.length >= 2) {
      subject = pipeParts[0];
      body = pipeParts.slice(1).join('\n');
    }
  }

  if (body && !subject) {
    const firstSentence = body.split(/[.!?\n]/)[0].trim();
    subject = firstSentence.length > 52 ? `${firstSentence.slice(0, 49)}...` : (firstSentence || 'Bilgilendirme');
  }

  if (matchedEmail || body) {
    return {
      intent: 'compose',
      senderAccountId: senderAccount?.id,
      toEmail: matchedEmail,
      toLabel: matchedLabel,
      subject,
      body,
      summary: matchedEmail
        ? `Alıcı (${matchedLabel}) için yeni ileti taslağı hazırlandı.`
        : 'İleti metni hazırlandı. Lütfen alıcı e-posta adresini seçin veya söyleyin.',
    };
  }

  return {
    intent: 'unknown',
    summary: 'Komut anlaşılamadı. Örnek: "Okunmamış mailleri oku" veya "Ahmet Bey\'e teklifi onaylıyoruz diye mail at".',
  };
}

export default function VoiceAssistant(props: Props) {
  const [open, setOpen] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [listening, setListening] = useState(false);
  const [rate, setRate] = useState<number>(1.0);
  const [statusText, setStatusText] = useState('Hazır · Mailleri sesli okutabilir veya konuşarak mail gönderebilirsiniz.');
  const [transcript, setTranscript] = useState('');
  const [readingQueue, setReadingQueue] = useState<MailListItem[]>([]);
  const [readingIndex, setReadingIndex] = useState<number>(-1);
  const [readFullBody, setReadFullBody] = useState<boolean>(true);

  // Hazırlanan taslak (Sesli/yazılı talimatla oluşturulan mail)
  const [draftSenderId, setDraftSenderId] = useState<string>(props.activeAccount?.id || props.accounts[0]?.id || '');
  const [draftTo, setDraftTo] = useState<string>('');
  const [draftSubject, setDraftSubject] = useState<string>('');
  const [draftBody, setDraftBody] = useState<string>('');
  const [draftReplyUid, setDraftReplyUid] = useState<number | undefined>(undefined);
  const [sendingDraft, setSendingDraft] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const stopRequestedRef = useRef(false);

  useEffect(() => {
    if (props.activeAccount?.id && !draftSenderId) {
      setDraftSenderId(props.activeAccount.id);
    }
  }, [props.activeAccount?.id, draftSenderId]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      recognitionRef.current?.abort();
    };
  }, []);

  function getTurkishVoice(): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    return (
      voices.find((v) => v.lang.toLowerCase().startsWith('tr') && /natural|online|google|yelda|emel|filiz/i.test(v.name))
      || voices.find((v) => v.lang.toLowerCase().startsWith('tr'))
      || null
    );
  }

  function stopSpeaking() {
    stopRequestedRef.current = true;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
    setPaused(false);
    setReadingIndex(-1);
    setReadingQueue([]);
  }

  function speakText(text: string, onDone?: () => void) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      props.onNotify('Tarayıcınız sesli okuma (SpeechSynthesis) özelliğini desteklemiyor.');
      onDone?.();
      return;
    }
    stopRequestedRef.current = false;
    window.speechSynthesis.cancel();
    const clean = String(text || '')
      .replace(/https?:\/\/\S+/g, 'bağlantı adresi')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) {
      onDone?.();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = 'tr-TR';
    utterance.rate = rate;
    const trVoice = getTurkishVoice();
    if (trVoice) utterance.voice = trVoice;
    utterance.onstart = () => {
      setSpeaking(true);
      setPaused(false);
    };
    utterance.onend = () => {
      setSpeaking(false);
      setPaused(false);
      if (!stopRequestedRef.current) onDone?.();
    };
    utterance.onerror = () => {
      setSpeaking(false);
      setPaused(false);
    };
    window.speechSynthesis.speak(utterance);
  }

  function togglePauseResume() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setPaused(false);
      setStatusText('Sesli okuma devam ediyor…');
    } else if (window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setPaused(true);
      setStatusText('Sesli okuma duraklatıldı.');
    }
  }

  function readCurrentlyOpenMessage() {
    const msg = props.openMessage;
    if (!msg) {
      setStatusText('Şu an açık bir ileti yok. Gelen kutusundaki iletileri okumamı ister misiniz?');
      speakText('Şu an açık bir ileti yok. Gelen kutusunu okumak için mailleri oku diyebilirsiniz.');
      return;
    }
    const plainBody = htmlToText(msg.html || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 1800);
    const sender = msg.from || msg.fromEmail || 'Bilinmeyen gönderen';
    const subject = msg.subject || 'Konu belirtilmemiş';
    const speech = `Gönderen: ${sender}. Konu: ${subject}. İleti metni: ${plainBody || 'İçerik boş.'}`;
    setStatusText(`🔊 Okunuyor: ${sender} — ${subject}`);
    speakText(speech);
  }

  async function readQueueAt(queue: MailListItem[], idx: number) {
    if (stopRequestedRef.current || idx < 0 || idx >= queue.length) {
      setSpeaking(false);
      setReadingIndex(-1);
      setStatusText('Listedeki iletilerin sesli okunması tamamlandı.');
      return;
    }
    const item = queue[idx];
    setReadingIndex(idx);
    const sender = item.from || item.fromEmail || 'Bilinmeyen gönderen';
    const subject = item.subject || 'Konu yok';
    setStatusText(`🔊 (${idx + 1}/${queue.length}) ${sender} — ${subject}`);

    let bodySnippet = '';
    if (readFullBody && props.activeAccount) {
      try {
        void props.onSelectMessage(item.uid);
        const full = await props.onLoadFullMessage(props.activeAccount.id, props.folder, item.uid);
        bodySnippet = htmlToText(full.html || '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 900);
      } catch {
        bodySnippet = '';
      }
    }

    const narration = bodySnippet
      ? `${idx + 1}. ileti. Gönderen: ${sender}. Konu: ${subject}. İçerik: ${bodySnippet}`
      : `${idx + 1}. ileti. Gönderen: ${sender}. Konu: ${subject}.`;

    speakText(narration, () => {
      if (!stopRequestedRef.current && idx + 1 < queue.length) {
        void readQueueAt(queue, idx + 1);
      } else if (!stopRequestedRef.current) {
        setReadingIndex(-1);
        setStatusText('Tüm seçili iletiler okundu.');
      }
    });
  }

  function startReadingList(onlyUnread: boolean) {
    const source = onlyUnread ? props.items.filter((i) => !i.seen) : props.items;
    const batch = source.slice(0, 10);
    if (!batch.length) {
      const msg = onlyUnread ? 'Okunmamış ileti bulunmuyor.' : 'Listede okunacak ileti bulunmuyor.';
      setStatusText(msg);
      speakText(msg);
      return;
    }
    stopRequestedRef.current = false;
    setReadingQueue(batch);
    void readQueueAt(batch, 0);
  }

  async function executeSendDraft(e?: FormEvent) {
    e?.preventDefault();
    const targetAccountId = draftSenderId || props.activeAccount?.id || props.accounts[0]?.id;
    if (!targetAccountId) {
      props.onNotify('Gönderen posta hesabı bulunamadı.');
      return;
    }
    const validToTokens = extractRecipientTokens(draftTo);
    const invalidToTokens = findInvalidRecipientTokens(draftTo);
    if (!validToTokens.length || invalidToTokens.length || !draftBody.trim()) {
      const warn = invalidToTokens.length
        ? `Alıcı adresi geçersiz (Kime): ${invalidToTokens.join(', ')}`
        : 'Alıcı e-posta adresi ve mesaj metni zorunludur.';
      setStatusText(warn);
      speakText(warn);
      return;
    }
    const formattedTo = formatRecipientInput(draftTo) || draftTo.trim();
    setSendingDraft(true);
    setStatusText('E-posta gönderiliyor…');
    try {
      const htmlBody = textToHtml(draftBody.trim());
      const res = await props.onSendMail(targetAccountId, {
        mode: draftReplyUid ? 'reply' : 'new',
        folder: props.folder,
        uid: draftReplyUid,
        to: formattedTo,
        cc: '',
        bcc: '',
        subject: draftSubject.trim() || 'Bilgilendirme',
        body: draftBody.trim(),
        htmlBody,
        attachments: [],
      });
      if (res.ok && res.accepted.length) {
        const doneMsg = `E-posta ${res.accepted.join(', ')} adresine başarıyla gönderildi.`;
        setStatusText(`✅ ${doneMsg}`);
        props.onNotify(doneMsg);
        speakText('E-postanız başarıyla gönderildi.');
        setDraftTo('');
        setDraftSubject('');
        setDraftBody('');
        setDraftReplyUid(undefined);
      } else {
        setStatusText('Gönderim tamamlanamadı. Alıcı adresini kontrol edin.');
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Gönderim hatası';
      setStatusText(`Hata: ${errMsg}`);
      props.onNotify(errMsg);
    } finally {
      setSendingDraft(false);
    }
  }

  function applyVoiceCommand(rawCommand: string) {
    const parsed = parseVoiceInstruction(
      rawCommand,
      props.accounts,
      props.activeAccount,
      props.contacts,
      props.openMessage,
    );
    setStatusText(parsed.summary);

    if (parsed.intent === 'stop') {
      stopSpeaking();
      return;
    }
    if (parsed.intent === 'read_open') {
      readCurrentlyOpenMessage();
      return;
    }
    if (parsed.intent === 'read_unread') {
      startReadingList(true);
      return;
    }
    if (parsed.intent === 'read_list') {
      startReadingList(false);
      return;
    }
    if (parsed.intent === 'next_mail') {
      if (readingQueue.length && readingIndex + 1 < readingQueue.length) {
        void readQueueAt(readingQueue, readingIndex + 1);
      } else {
        speakText('Sırada başka ileti yok.');
      }
      return;
    }
    if (parsed.intent === 'send_confirm') {
      if (draftTo.trim() && draftBody.trim()) {
        void executeSendDraft();
      } else {
        speakText('Henüz gönderilecek hazır bir taslak yok.');
      }
      return;
    }
    if (parsed.intent === 'reply' || parsed.intent === 'compose') {
      if (parsed.senderAccountId) setDraftSenderId(parsed.senderAccountId);
      if (parsed.toEmail) setDraftTo(parsed.toEmail);
      if (parsed.subject) setDraftSubject(parsed.subject);
      if (parsed.body) setDraftBody(parsed.body);
      setDraftReplyUid(parsed.intent === 'reply' ? props.openMessage?.uid : undefined);

      const confirmSpeech = parsed.toEmail
        ? `${parsed.toLabel || parsed.toEmail} alıcısına, "${parsed.subject || 'Bilgilendirme'}" konulu e-posta hazırlandı. İçerik: ${parsed.body}. Göndermek için Hemen Gönder düğmesine basabilir veya gönder diyebilirsiniz.`
        : `İleti metni hazırlandı ancak alıcı e-posta adresi bulunamadı. Lütfen listeden alıcıyı seçin.`;
      speakText(confirmSpeech);
      return;
    }

    speakText(parsed.summary);
  }

  function toggleListening() {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const Win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = Win.SpeechRecognition || Win.webkitSpeechRecognition;
    if (!SpeechRec) {
      props.onNotify('Tarayıcınız sesli komut tanıma (SpeechRecognition) özelliğini desteklemiyor. Aşağıdaki kutuya yazarak talimat verebilirsiniz.');
      return;
    }
    stopSpeaking();
    const rec = new SpeechRec();
    rec.lang = 'tr-TR';
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript || '';
      if (spoken.trim()) {
        setTranscript(spoken.trim());
        applyVoiceCommand(spoken.trim());
      }
    };
    rec.onerror = () => {
      setListening(false);
      setStatusText('Mikrofon dinlemesi sonlandı veya izin verilmedi.');
    };
    rec.onend = () => {
      setListening(false);
    };
    recognitionRef.current = rec;
    setListening(true);
    setStatusText('🎙️ Dinleniyor… Lütfen talimatınızı söyleyin (Örn: "Okunmamış mailleri oku" veya "Ahmet Bey\'e yarın toplantı var diye mail at")');
    rec.start();
  }

  return (
    <>
      <button
        type="button"
        className={speaking || listening ? 'voice-fab active' : 'voice-fab'}
        onClick={() => setOpen((v) => !v)}
        title="Sesli Asistan: Mailleri Sesli Oku & Telefondan Talimatla Mail Gönder"
        aria-label="Sesli Asistan"
      >
        <span>{listening ? '🎙️' : speaking ? '🔊' : '🎧'}</span>
        <span className="voice-fab-label">{listening ? 'Dinliyor…' : speaking ? 'Okuyor…' : 'Sesli Asistan'}</span>
      </button>

      {open ? (
        <div className="voice-drawer card" role="dialog" aria-label="Sesli Mail Asistanı">
          <div className="voice-drawer-head">
            <div>
              <strong>🎙️ Safir Sesli Mail Asistanı</strong>
              <small>Maillerinizi sesli dinleyin, telefonunuzdan konuşarak veya yazarak mail gönderin</small>
            </div>
            <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Kapat">
              <Icon name="close" size={16} />
            </button>
          </div>

          <div className="voice-status-box" role="status">
            <span>{statusText}</span>
          </div>

          <div className="voice-controls-row">
            <button
              type="button"
              className={listening ? 'primary voice-mic-btn listening' : 'primary voice-mic-btn'}
              onClick={toggleListening}
              disabled={props.busy || sendingDraft}
            >
              {listening ? '⏹ Dinlemeyi Bitir' : '🎙️ Mikrofona Konuş (Talimat Ver)'}
            </button>

            <button
              type="button"
              className="cmd"
              onClick={() => startReadingList(true)}
              disabled={props.busy}
              title="Okunmamış iletileri sırayla sesli oku"
            >
              🔊 Okunmamışları Oku ({props.items.filter((i) => !i.seen).length})
            </button>

            <button
              type="button"
              className="cmd"
              onClick={() => startReadingList(false)}
              disabled={props.busy || !props.items.length}
              title="Listedeki son iletileri sırayla sesli oku"
            >
              📻 Son Mailleri Oku
            </button>

            {props.openMessage ? (
              <button
                type="button"
                className="cmd"
                onClick={readCurrentlyOpenMessage}
                disabled={props.busy}
              >
                📖 Açık Maili Oku
              </button>
            ) : null}
          </div>

          {speaking || readingIndex >= 0 ? (
            <div className="voice-player-bar">
              <button type="button" className="chip-btn" onClick={togglePauseResume}>
                {paused ? '▶️ Devam Et' : '⏸ Duraklat'}
              </button>
              {readingQueue.length > 1 && readingIndex + 1 < readingQueue.length ? (
                <button type="button" className="chip-btn" onClick={() => { void readQueueAt(readingQueue, readingIndex + 1); }}>
                  ⏭ Sonraki İleti ({readingIndex + 2}/{readingQueue.length})
                </button>
              ) : null}
              <button type="button" className="chip-btn danger" onClick={stopSpeaking}>
                ⏹ Durdur
              </button>
              <label className="voice-rate-label">
                Hız:
                <select value={String(rate)} onChange={(e) => setRate(Number(e.target.value))}>
                  <option value="0.9">0.9x</option>
                  <option value="1">1.0x</option>
                  <option value="1.2">1.2x</option>
                  <option value="1.4">1.4x</option>
                </select>
              </label>
              <label className="choice voice-full-toggle">
                <input type="checkbox" checked={readFullBody} onChange={(e) => setReadFullBody(e.target.checked)} />
                <span>İçeriği de oku</span>
              </label>
            </div>
          ) : null}

          <form
            className="voice-command-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (transcript.trim()) applyVoiceCommand(transcript.trim());
            }}
          >
            <input
              type="text"
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Sesli veya yazılı talimat (Örn: Ahmet Bey'e konu Teklif mesaj Fiyatları onaylıyoruz diye mail at)"
              disabled={sendingDraft}
            />
            <button type="submit" className="cmd" disabled={!transcript.trim() || sendingDraft}>
              Talimatı Uygula
            </button>
          </form>

          <div className="voice-draft-box">
            <div className="voice-draft-head">
              <strong>✉️ Talimatla Hazırlanan Hızlı İleti / Yanıt</strong>
              <small>Konuştuğunuzda otomatik dolar; kontrol edip tek tıkla gönderebilirsiniz</small>
            </div>
            <div className="voice-draft-grid">
              <label>
                Gönderen Hesap
                <select value={draftSenderId} onChange={(e) => setDraftSenderId(e.target.value)} disabled={sendingDraft}>
                  {props.accounts.filter((a) => a.enabled !== false).map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.displayName} ({acc.email})
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Alıcı (E-posta veya Rehberden)
                <input
                  type="text"
                  value={draftTo}
                  onChange={(e) => setDraftTo(e.target.value)}
                  placeholder="alici@firma.com"
                  list="voice-contacts-list"
                  disabled={sendingDraft}
                />
                <datalist id="voice-contacts-list">
                  {props.contacts.slice(0, 300).map((c) => (
                    <option key={c.email} value={c.email}>
                      {c.name ? `${c.name} (${c.email})` : c.email}
                    </option>
                  ))}
                </datalist>
              </label>
              <label>
                Konu
                <input
                  type="text"
                  value={draftSubject}
                  onChange={(e) => setDraftSubject(e.target.value)}
                  placeholder="Konu başlığı"
                  disabled={sendingDraft}
                />
              </label>
            </div>
            <label className="voice-draft-body-label">
              İleti Metni
              <textarea
                rows={3}
                value={draftBody}
                onChange={(e) => setDraftBody(e.target.value)}
                placeholder="Mikrofonla söylediğiniz veya yazdığınız mesaj metni buraya gelir…"
                disabled={sendingDraft}
              />
            </label>
            <div className="voice-draft-actions">
              <button
                type="button"
                className="primary slim"
                disabled={sendingDraft || !draftTo.trim() || !draftBody.trim()}
                onClick={() => { void executeSendDraft(); }}
              >
                <Icon name="send" size={14} /> {sendingDraft ? 'Gönderiliyor…' : '✅ Onayla ve Hemen Gönder'}
              </button>
              <button
                type="button"
                className="cmd"
                disabled={sendingDraft || (!draftTo.trim() && !draftBody.trim())}
                onClick={() => {
                  const targetAcc = draftSenderId || props.activeAccount?.id || props.accounts[0]?.id || '';
                  props.onOpenInComposer(targetAcc, draftTo, draftSubject, textToHtml(draftBody), draftReplyUid);
                  setOpen(false);
                }}
              >
                📝 Tam Editörde Aç
              </button>
              {(draftTo || draftSubject || draftBody) ? (
                <button
                  type="button"
                  className="text-btn"
                  disabled={sendingDraft}
                  onClick={() => {
                    setDraftTo('');
                    setDraftSubject('');
                    setDraftBody('');
                    setDraftReplyUid(undefined);
                  }}
                >
                  Temizle
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
