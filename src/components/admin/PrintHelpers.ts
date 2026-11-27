import {
  QuoteItem,
  ApartmentElevatorRecord,
  MaintenanceLogItem,
} from "@/lib/adminStorage";
import { generateQrSvgMarkup } from "@/lib/qrCode";
import { toast } from "sonner";

/**
 * Safely masks PII (phone or email) when privacy mode is enabled in UI tables.
 */
export function maskPiiText(value: string | undefined, enabled: boolean): string {
  if (!value) return "-";
  if (!enabled) return value;
  const trimmed = value.trim();
  if (trimmed.length <= 4) return "****";
  return `${trimmed.slice(0, 3)}***${trimmed.slice(-3)}`;
}

/**
 * Safe DOM-constructed print window for A4 Proposal & Financial Summary
 */
export function printProposalDocument(q: QuoteItem): void {
  const printWin = window.open("", "_blank", "width=920,height=820");
  if (!printWin) {
    toast.error("Yazdırma penceresi engellendi. Lütfen açılır pencerelere izin verin.");
    return;
  }

  const doc = printWin.document;
  doc.title = `Stil Asansör — Resmi Teklif & Keşif Formu (${q.id})`;

  const style = doc.createElement("style");
  style.textContent = `
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; font-family: 'Segoe UI', Arial, sans-serif; }
    body { margin: 0; padding: 20px; color: #0f172a; background: #fff; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #0284c7; padding-bottom: 14px; margin-bottom: 20px; }
    .brand { font-size: 22px; font-weight: 900; color: #0f172a; letter-spacing: 0.4px; }
    .sub { font-size: 11px; color: #475569; margin-top: 4px; }
    .badge { display: inline-block; background: #e0f2fe; color: #0369a1; font-weight: 800; padding: 5px 10px; border-radius: 6px; font-family: monospace; font-size: 14px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 18px; }
    .box { border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px; background: #f8fafc; }
    .box-title { font-size: 10px; font-weight: 800; text-transform: uppercase; color: #64748b; margin-bottom: 6px; }
    .row { font-size: 12px; margin: 4px 0; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; }
    th { background: #0f172a; color: #fff; text-align: left; padding: 9px 10px; font-size: 11px; text-transform: uppercase; }
    td { padding: 10px; border-bottom: 1px solid #cbd5e1; font-size: 12px; }
    .totals { margin-left: auto; width: 320px; border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px; background: #f8fafc; }
    .t-row { display: flex; justify-content: space-between; font-size: 12px; padding: 4px 0; }
    .t-final { font-size: 16px; font-weight: 900; color: #0284c7; border-top: 2px solid #cbd5e1; padding-top: 8px; margin-top: 6px; }
    .footer { margin-top: 26px; display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid #e2e8f0; padding-top: 14px; font-size: 11px; color: #64748b; }
  `;
  doc.head.appendChild(style);

  const body = doc.body;
  body.replaceChildren();

  const header = doc.createElement("div");
  header.className = "header";

  const leftH = doc.createElement("div");
  leftH.style.display = "flex";
  leftH.style.alignItems = "center";
  leftH.style.gap = "12px";

  const logoImg = doc.createElement("img");
  logoImg.src = `${window.location.origin}/favicon.svg`;
  logoImg.alt = "Stil Asansör Logo";
  logoImg.width = 44;
  logoImg.height = 44;
  logoImg.style.borderRadius = "9px";

  const leftText = doc.createElement("div");
  const brand = doc.createElement("div");
  brand.className = "brand";
  brand.textContent = "STİL ASANSÖR";
  const sub = doc.createElement("div");
  sub.className = "sub";
  sub.textContent = "Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana • Tel: (322) 224 16 16 • 0544 675 16 51";
  leftText.append(brand, sub);
  leftH.append(logoImg, leftText);

  const rightH = doc.createElement("div");
  rightH.style.textAlign = "right";
  const badge = doc.createElement("div");
  badge.className = "badge";
  badge.textContent = `${q.id} (Sürüm v${q.version || 1})`;
  const dateEl = doc.createElement("div");
  dateEl.className = "sub";
  dateEl.textContent = `Tarih: ${q.date} • Fiyat Kaynağı: ${q.priceListVersion || "2026-Liste-v1"}`;
  rightH.append(badge, dateEl);

  header.append(leftH, rightH);
  body.appendChild(header);

  const grid = doc.createElement("div");
  grid.className = "grid";

  const custBox = doc.createElement("div");
  custBox.className = "box";
  const custTitle = doc.createElement("div");
  custTitle.className = "box-title";
  custTitle.textContent = "Müşteri & Şantiye Bilgileri";
  const c1 = doc.createElement("div");
  c1.className = "row";
  c1.textContent = `Müşteri / Firma: ${q.customerName}`;
  const c2 = doc.createElement("div");
  c2.className = "row";
  c2.textContent = `Şantiye / Proje: ${q.siteName || q.city}`;
  const c3 = doc.createElement("div");
  c3.className = "row";
  c3.textContent = `Telefon: ${q.phone} • Şehir: ${q.city}`;
  custBox.append(custTitle, c1, c2, c3);

  const prodBox = doc.createElement("div");
  prodBox.className = "box";
  const prodTitle = doc.createElement("div");
  prodTitle.className = "box-title";
  prodTitle.textContent = "Üretim, Termin & Sözleşme Koşulları";
  const p1 = doc.createElement("div");
  p1.className = "row";
  p1.textContent = `Ödeme Koşulu: ${q.paymentTerms || "%50 Avans + Teslimde"}`;
  const p2 = doc.createElement("div");
  p2.className = "row";
  p2.textContent = `Hedef Termin: ${q.estimatedDeliveryDate || "Planlanıyor"}`;
  const p3 = doc.createElement("div");
  p3.className = "row";
  p3.textContent = `Sevk Aracı / Palet: ${q.vehiclePlate || "-"} / ${q.palletNo || "-"}`;
  prodBox.append(prodTitle, p1, p2, p3);

  grid.append(custBox, prodBox);
  body.appendChild(grid);

  const table = doc.createElement("table");
  const thead = doc.createElement("thead");
  const trHead = doc.createElement("tr");
  ["Kalem / Asansör Tipi", "Teknik Özellik & Kapsam", "Kuyu & Ek Durak", "Adet", "Tutar (₺)"].forEach((h) => {
    const th = doc.createElement("th");
    th.textContent = h;
    trHead.appendChild(th);
  });
  thead.appendChild(trHead);
  table.appendChild(thead);

  const tbody = doc.createElement("tbody");
  if (q.lines && q.lines.length > 0) {
    q.lines.forEach((line, idx) => {
      const tr = doc.createElement("tr");
      const vals = [
        `${idx + 1}. ${line.productType} (${line.controlSystem})`,
        `${line.specification} • ${line.serviceScope}${line.upsRescue ? " • UPS Kat Kurtarma" : ""}`,
        `Kuyu ${line.widthMm}x${line.heightMm}mm${line.extraStops ? ` (+${line.extraStops} ek durak)` : ""}`,
        `${line.qty} Adet`,
        `₺${line.lineTotal.toLocaleString("tr-TR")}`,
      ];
      vals.forEach((v) => {
        const td = doc.createElement("td");
        td.textContent = v;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  } else {
    const tr = doc.createElement("tr");
    [
      q.productType,
      `${q.specification} • TS EN 81-20`,
      q.dimensions,
      `${q.totalQty} Ünite`,
      `₺${(q.estimatedPrice || 0).toLocaleString("tr-TR")}`,
    ].forEach((v) => {
      const td = doc.createElement("td");
      td.textContent = v;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  body.appendChild(table);

  const totals = doc.createElement("div");
  totals.className = "totals";
  const addTotalRow = (label: string, val: string, isFinal = false) => {
    const r = doc.createElement("div");
    r.className = isFinal ? "t-row t-final" : "t-row";
    const s1 = doc.createElement("span");
    s1.textContent = label;
    const s2 = doc.createElement("span");
    s2.textContent = val;
    r.append(s1, s2);
    totals.appendChild(r);
  };

  const paid = q.paidAmount || 0;
  const remaining = Math.max(0, (q.estimatedPrice || 0) - paid);
  addTotalRow("İskonto Oranı:", `%${q.discountRate || 0}`);
  addTotalRow("Nakliye / Montaj / Ek İşlem:", `₺${(q.extraCost || 0).toLocaleString("tr-TR")}`);
  addTotalRow("Net Toplam Tutar:", `₺${(q.estimatedPrice || 0).toLocaleString("tr-TR")}`, true);
  addTotalRow("Alınan Kapora / Tahsilat:", `₺${paid.toLocaleString("tr-TR")}`);
  addTotalRow("Kalan Açık Bakiye:", `₺${remaining.toLocaleString("tr-TR")}`);
  body.appendChild(totals);

  const footer = doc.createElement("div");
  footer.className = "footer";
  const fText = doc.createElement("div");
  fText.textContent =
    "Bu teklif Stil Asansör ERP sistemi tarafından oluşturulmuştur. TS EN 81-20 & EN 81-80 standartları ile TSE HYB bakım kriterlerine uygun hazırlanmıştır.";
  const pinQuery = q.trackingPin ? `&pin=${encodeURIComponent(q.trackingPin)}` : "";
  const qrWrap = doc.createElement("div");
  const trackingUrl = `https://www.stilasansor.com.tr/siparis-takip?id=${encodeURIComponent(q.id)}${pinQuery}`;
  const svgDoc = new DOMParser().parseFromString(
    generateQrSvgMarkup(trackingUrl, 84, 1),
    "image/svg+xml"
  );
  qrWrap.appendChild(doc.importNode(svgDoc.documentElement, true));
  footer.append(fText, qrWrap);
  body.appendChild(footer);

  setTimeout(() => {
    printWin.focus();
    printWin.print();
  }, 250);
}

/**
 * Safe DOM-constructed print window for 100mm x 150mm Thermal Barcode/QR Label
 */
export function printThermalLabelDocument(q: QuoteItem): void {
  const printWin = window.open("", "_blank", "width=520,height=720");
  if (!printWin) {
    toast.error("Yazdırma penceresi engellendi. Lütfen açılır pencerelere izin verin.");
    return;
  }

  const doc = printWin.document;
  doc.title = `Termal Üretim Etiketi - ${q.id}`;

  const style = doc.createElement("style");
  style.textContent = `
    @page { size: 100mm 150mm; margin: 4mm; }
    * { box-sizing: border-box; font-family: Arial, sans-serif; }
    body { margin: 0; padding: 8px; color: #000; background: #fff; }
    .card { border: 3px solid #000; border-radius: 8px; padding: 10px; }
    .top { border-bottom: 2px solid #000; padding-bottom: 6px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; }
    .title { font-size: 15px; font-weight: 900; }
    .id { font-family: monospace; font-size: 16px; font-weight: 900; background: #000; color: #fff; padding: 3px 7px; border-radius: 4px; }
    .row { font-size: 12px; margin: 5px 0; border-bottom: 1px dashed #94a3b8; padding-bottom: 4px; }
    .lbl { font-weight: 800; text-transform: uppercase; font-size: 10px; color: #334155; display: block; }
    .val { font-size: 13px; font-weight: 900; }
    .qr-box { text-align: center; margin-top: 10px; padding-top: 8px; border-top: 2px solid #000; }
  `;
  doc.head.appendChild(style);

  const card = doc.createElement("div");
  card.className = "card";

  const top = doc.createElement("div");
  top.className = "top";
  const t1 = doc.createElement("div");
  t1.className = "title";
  t1.textContent = "STİL ASANSÖR";
  const t2 = doc.createElement("div");
  t2.className = "id";
  t2.textContent = q.id;
  top.append(t1, t2);
  card.appendChild(top);

  const addField = (label: string, value: string) => {
    const r = doc.createElement("div");
    r.className = "row";
    const l = doc.createElement("span");
    l.className = "lbl";
    l.textContent = label;
    const v = doc.createElement("span");
    v.className = "val";
    v.textContent = value;
    r.append(l, v);
    card.appendChild(r);
  };

  addField("Müşteri / Şantiye", `${q.customerName} (${q.siteName || q.city})`);
  addField("Sistem Kombinasyonu", `${q.productType} • ${q.specification}`);
  addField("Kuyu Ölçüsü & Adet", `${q.dimensions} (${q.totalQty} adet)`);
  addField(
    "Palet / Lot / Termin",
    `Palet: ${q.palletNo || "-"} • Lot: ${q.reservedLotNo || "-"} • Termin: ${q.estimatedDeliveryDate || "-"}`
  );

  const pinQuery = q.trackingPin ? `&pin=${encodeURIComponent(q.trackingPin)}` : "";
  const qrBox = doc.createElement("div");
  qrBox.className = "qr-box";
  const trackingUrl = `https://www.stilasansor.com.tr/siparis-takip?id=${encodeURIComponent(q.id)}${pinQuery}`;
  const svgDoc = new DOMParser().parseFromString(
    generateQrSvgMarkup(trackingUrl, 130, 1),
    "image/svg+xml"
  );
  qrBox.appendChild(doc.importNode(svgDoc.documentElement, true));
  const cap = doc.createElement("div");
  cap.style.fontSize = "10px";
  cap.style.fontWeight = "bold";
  cap.style.marginTop = "4px";
  cap.textContent = q.trackingPin
    ? `TAKİP PIN: ${q.trackingPin} • QR OKUTARAK DOĞRULAYIN`
    : "QR OKUTARAK İSTASYON & SEVKIYAT DOĞRULAYIN";
  qrBox.appendChild(cap);

  card.appendChild(qrBox);
  doc.body.replaceChildren(card);

  setTimeout(() => {
    printWin.focus();
    printWin.print();
  }, 250);
}

function buildBrandHeader(
  doc: Document,
  reportTitle: string,
  badgeText: string,
  metaLine: string
): HTMLElement {
  const header = doc.createElement("div");
  header.className = "header";

  const leftH = doc.createElement("div");
  leftH.style.display = "flex";
  leftH.style.alignItems = "center";
  leftH.style.gap = "12px";

  const logoImg = doc.createElement("img");
  logoImg.src = `${window.location.origin}/favicon.svg`;
  logoImg.alt = "Stil Asansör Logo";
  logoImg.width = 44;
  logoImg.height = 44;
  logoImg.style.borderRadius = "9px";

  const leftText = doc.createElement("div");
  const brand = doc.createElement("div");
  brand.className = "brand";
  brand.textContent = "STİL ASANSÖRLERİ®";
  const sub = doc.createElement("div");
  sub.className = "sub";
  sub.textContent =
    "Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana • Tel: +90 (322) 224 16 16 • 0544 675 16 51";
  const subtitle = doc.createElement("div");
  subtitle.style.fontSize = "12px";
  subtitle.style.fontWeight = "800";
  subtitle.style.color = "#0369a1";
  subtitle.style.marginTop = "2px";
  subtitle.textContent = reportTitle;
  leftText.append(brand, subtitle, sub);
  leftH.append(logoImg, leftText);

  const rightH = doc.createElement("div");
  rightH.style.textAlign = "right";
  const badge = doc.createElement("div");
  badge.className = "badge";
  badge.textContent = badgeText;
  const dateEl = doc.createElement("div");
  dateEl.className = "sub";
  dateEl.textContent = metaLine;
  rightH.append(badge, dateEl);

  header.append(leftH, rightH);
  return header;
}

const MAINTENANCE_PRINT_CSS = `
  @page { size: A4; margin: 13mm; }
  * { box-sizing: border-box; font-family: 'Segoe UI', Arial, sans-serif; }
  body { margin: 0; padding: 16px; color: #0f172a; background: #fff; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #0284c7; padding-bottom: 12px; margin-bottom: 16px; gap: 12px; }
  .brand { font-size: 20px; font-weight: 900; color: #0f172a; letter-spacing: 0.4px; }
  .sub { font-size: 10.5px; color: #475569; margin-top: 3px; }
  .badge { display: inline-block; background: #e0f2fe; color: #0369a1; font-weight: 800; padding: 5px 10px; border-radius: 6px; font-family: monospace; font-size: 13px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px; }
  .box { border: 1px solid #cbd5e1; border-radius: 10px; padding: 11px; background: #f8fafc; }
  .box-title { font-size: 10px; font-weight: 800; text-transform: uppercase; color: #0369a1; margin-bottom: 6px; letter-spacing: 0.4px; }
  .row { font-size: 11.5px; margin: 3px 0; line-height: 1.45; }
  .work-box { border: 1.5px solid #0284c7; border-radius: 10px; padding: 12px; background: #f0f9ff; margin-bottom: 14px; }
  .work-text { font-size: 12px; line-height: 1.55; white-space: pre-line; margin-top: 4px; color: #0f172a; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0; }
  th { background: #0f172a; color: #fff; text-align: left; padding: 7px 9px; font-size: 10.5px; text-transform: uppercase; }
  td { padding: 7px 9px; border-bottom: 1px solid #cbd5e1; font-size: 11px; vertical-align: top; }
  .ok { color: #15803d; font-weight: 700; }
  .warn { color: #b45309; font-weight: 700; }
  .crit { color: #b91c1c; font-weight: 800; }
  .sigs { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-top: 20px; }
  .sig-box { border: 1px dashed #94a3b8; border-radius: 8px; padding: 12px; min-height: 76px; font-size: 11px; color: #334155; }
  .footer { margin-top: 16px; border-top: 1px solid #e2e8f0; padding-top: 10px; font-size: 10px; color: #64748b; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
`;

/**
 * Tek Tuşla A4 Kurumsal PDF — Tekil Bakım & Servis Raporu Tutanağı
 */
export function printMaintenanceReportPdf(
  log: MaintenanceLogItem,
  apartment?: ApartmentElevatorRecord
): void {
  const printWin = window.open("", "_blank", "width=920,height=840");
  if (!printWin) {
    toast.error("PDF penceresi engellendi. Lütfen açılır pencerelere izin verin.");
    return;
  }

  const doc = printWin.document;
  doc.title = `Stil Asansör Bakım Raporu — ${log.buildingName} (${log.id})`;

  const style = doc.createElement("style");
  style.textContent = MAINTENANCE_PRINT_CSS;
  doc.head.appendChild(style);

  const body = doc.body;
  body.replaceChildren();

  body.appendChild(
    buildBrandHeader(
      doc,
      "ASANSÖR PERİYODİK BAKIM & SERVİS RAPORU",
      `${log.id}`,
      `Tarih: ${log.serviceDate} • Dönem: ${log.periodMonth}`
    )
  );

  const grid = doc.createElement("div");
  grid.className = "grid";

  const aptBox = doc.createElement("div");
  aptBox.className = "box";
  const aptTitle = doc.createElement("div");
  aptTitle.className = "box-title";
  aptTitle.textContent = "Apartman / Bina & Asansör Sicili";
  const aptRows = [
    `Apartman / Site: ${log.buildingName}${log.blockName ? ` (${log.blockName})` : ""}`,
    `Asansör Kodu / Kimlik: ${log.elevatorCode || apartment?.elevatorCode || "-"}${
      apartment?.officialIdentityNo ? ` • Kimlik: ${apartment.officialIdentityNo}` : ""
    }`,
    `Konum / Adres: ${apartment?.address || log.cityDistrict || "-"}`,
    `Bina Yöneticisi: ${log.managerName || apartment?.managerName || "-"} (${
      log.managerPhone || apartment?.managerPhone || "-"
    })`,
  ];
  aptBox.appendChild(aptTitle);
  aptRows.forEach((t) => {
    const r = doc.createElement("div");
    r.className = "row";
    r.textContent = t;
    aptBox.appendChild(r);
  });

  const techBox = doc.createElement("div");
  techBox.className = "box";
  const techTitle = doc.createElement("div");
  techTitle.className = "box-title";
  techTitle.textContent = "Teknik İşlem, Muayene & Ödeme Özeti";
  const techRows = [
    `İşlem Türü: ${log.maintenanceType}`,
    `Bakım Teknisyeni: ${log.technicianName}`,
    `Muayene Etiket Durumu: ${log.labelAtService}`,
    `Sonraki Planlı Bakım: ${log.nextDueDate || apartment?.nextMaintenanceDate || "-"}`,
    `Bakım / Parça Tutarı: ₺${(Number(log.totalServiceFee) || 0).toLocaleString("tr-TR")}${
      log.paymentCollected ? " (Tahsil Edildi)" : ""
    }`,
  ];
  techBox.appendChild(techTitle);
  techRows.forEach((t) => {
    const r = doc.createElement("div");
    r.className = "row";
    r.textContent = t;
    techBox.appendChild(r);
  });

  grid.append(aptBox, techBox);
  body.appendChild(grid);

  const workBox = doc.createElement("div");
  workBox.className = "work-box";
  const workTitle = doc.createElement("div");
  workTitle.className = "box-title";
  workTitle.textContent = "Apartmanda Yapılan İşlemler, Tespitler & Değişen Parçalar";
  const workText = doc.createElement("div");
  workText.className = "work-text";
  workText.textContent = log.actionsPerformed;
  workBox.append(workTitle, workText);
  if (log.partsReplaced) {
    const partsEl = doc.createElement("div");
    partsEl.className = "row";
    partsEl.style.marginTop = "6px";
    partsEl.style.fontWeight = "700";
    partsEl.textContent = `Değişen Parçalar / Malzemeler: ${log.partsReplaced}`;
    workBox.appendChild(partsEl);
  }
  if (log.notes) {
    const notesEl = doc.createElement("div");
    notesEl.className = "row";
    notesEl.textContent = `Ek Teknisyen Notu: ${log.notes}`;
    workBox.appendChild(notesEl);
  }
  body.appendChild(workBox);

  if (log.checklist && log.checklist.length > 0) {
    const table = doc.createElement("table");
    const thead = doc.createElement("thead");
    const trh = doc.createElement("tr");
    ["#", "Periyodik Kontrol Maddesi", "Kontrol Sonucu"].forEach((h) => {
      const th = doc.createElement("th");
      th.textContent = h;
      trh.appendChild(th);
    });
    thead.appendChild(trh);
    table.appendChild(thead);

    const tbody = doc.createElement("tbody");
    log.checklist.forEach((item, idx) => {
      const tr = doc.createElement("tr");
      const td0 = doc.createElement("td");
      td0.textContent = String(idx + 1);
      td0.style.width = "36px";
      const td1 = doc.createElement("td");
      td1.textContent = item.label;
      const td2 = doc.createElement("td");
      td2.textContent = item.status;
      td2.className =
        item.status === "Uygun"
          ? "ok"
          : item.status === "Değişim Gerekli"
          ? "crit"
          : item.status === "Kusurlu / Müdahale Edildi"
          ? "warn"
          : "";
      tr.append(td0, td1, td2);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    body.appendChild(table);
  }

  const sigs = doc.createElement("div");
  sigs.className = "sigs";
  const s1 = doc.createElement("div");
  s1.className = "sig-box";
  s1.textContent = `STİL ASANSÖR YETKİLİ TEKNİSYEN\nAd Soyad: ${log.technicianName}\nİmza / Kaşe:`;
  s1.style.whiteSpace = "pre-line";
  const s2 = doc.createElement("div");
  s2.className = "sig-box";
  s2.textContent = `BİNA / APARTMAN YÖNETİMİ TESLİM ALAN\nAd Soyad: ${
    log.managerSignedBy || log.managerName || "-"
  }\nİmza:`;
  s2.style.whiteSpace = "pre-line";
  sigs.append(s1, s2);
  body.appendChild(sigs);

  const footer = doc.createElement("div");
  footer.className = "footer";
  const ft = doc.createElement("div");
  ft.textContent =
    "Bu bakım raporu STİL ASANSÖRLERİ® TSE HYB ve TS EN 81-20/80 periyodik bakım standartları kapsamında dijital olarak düzenlenmiştir.";
  footer.appendChild(ft);
  body.appendChild(footer);

  setTimeout(() => {
    printWin.focus();
    printWin.print();
  }, 250);
}

/**
 * Tek Tuşla A4 Kurumsal PDF — Apartman / Bina Tüm Bakım Geçmişi Dosyası
 */
export function printApartmentHistoryPdf(
  apartment: ApartmentElevatorRecord,
  logs: MaintenanceLogItem[]
): void {
  const printWin = window.open("", "_blank", "width=940,height=840");
  if (!printWin) {
    toast.error("PDF penceresi engellendi. Lütfen açılır pencerelere izin verin.");
    return;
  }

  const doc = printWin.document;
  doc.title = `Stil Asansör Apartman Bakım Dosyası — ${apartment.buildingName}`;

  const style = doc.createElement("style");
  style.textContent = MAINTENANCE_PRINT_CSS;
  doc.head.appendChild(style);

  const body = doc.body;
  body.replaceChildren();

  body.appendChild(
    buildBrandHeader(
      doc,
      "APARTMAN ASANSÖR SİCİL & TÜM BAKIM GEÇMİŞİ RAPORU",
      apartment.elevatorCode,
      `Yazdırma: ${new Date().toLocaleDateString("tr-TR")} • Etiket: ${apartment.labelStatus}`
    )
  );

  const grid = doc.createElement("div");
  grid.className = "grid";

  const leftBox = doc.createElement("div");
  leftBox.className = "box";
  const lTitle = doc.createElement("div");
  lTitle.className = "box-title";
  lTitle.textContent = "Bina & Yönetici Bilgileri";
  leftBox.appendChild(lTitle);
  [
    `Apartman / Site: ${apartment.buildingName}${apartment.blockName ? ` (${apartment.blockName})` : ""}`,
    `İl / İlçe & Adres: ${apartment.city} / ${apartment.district}${
      apartment.address ? ` — ${apartment.address}` : ""
    }`,
    `Yönetici: ${apartment.managerName} • Tel: ${apartment.managerPhone}`,
    `Sözleşme Durumu: ${apartment.contractStatus} • Aylık Aidat: ₺${(
      apartment.monthlyFee || 0
    ).toLocaleString("tr-TR")}`,
  ].forEach((t) => {
    const r = doc.createElement("div");
    r.className = "row";
    r.textContent = t;
    leftBox.appendChild(r);
  });

  const rightBox = doc.createElement("div");
  rightBox.className = "box";
  const rTitle = doc.createElement("div");
  rTitle.className = "box-title";
  rTitle.textContent = "Asansör Teknik Özellikleri";
  rightBox.appendChild(rTitle);
  [
    `Sistem & Tahrik: ${apartment.elevatorType} (${apartment.driveType})`,
    `Kapasite & Durak: ${apartment.capacityKg} • ${apartment.stopsCount} Durak`,
    `Son Bakım: ${apartment.lastMaintenanceDate || "-"} • Sonraki: ${
      apartment.nextMaintenanceDate || "-"
    }`,
    `Toplam Kayıtlı Bakım / Servis: ${logs.length} İşlem`,
  ].forEach((t) => {
    const r = doc.createElement("div");
    r.className = "row";
    r.textContent = t;
    rightBox.appendChild(r);
  });

  grid.append(leftBox, rightBox);
  body.appendChild(grid);

  const table = doc.createElement("table");
  const thead = doc.createElement("thead");
  const trh = doc.createElement("tr");
  ["Tarih & Tür", "Teknisyen", "Apartmanda Yapılan İşlemler", "Değişen Parçalar", "Tutar & Etiket"].forEach(
    (h) => {
      const th = doc.createElement("th");
      th.textContent = h;
      trh.appendChild(th);
    }
  );
  thead.appendChild(trh);
  table.appendChild(thead);

  const tbody = doc.createElement("tbody");
  if (logs.length === 0) {
    const tr = doc.createElement("tr");
    const td = doc.createElement("td");
    td.colSpan = 5;
    td.textContent = "Bu apartman için henüz bakım işlemi kaydedilmemiştir.";
    tr.appendChild(td);
    tbody.appendChild(tr);
  } else {
    logs.forEach((l) => {
      const tr = doc.createElement("tr");
      const cells = [
        `${l.serviceDate}\n${l.maintenanceType}`,
        l.technicianName,
        l.actionsPerformed + (l.notes ? `\nNot: ${l.notes}` : ""),
        l.partsReplaced || "-",
        `₺${(l.totalServiceFee || 0).toLocaleString("tr-TR")}\n${l.labelAtService}`,
      ];
      cells.forEach((c) => {
        const td = doc.createElement("td");
        td.textContent = c;
        td.style.whiteSpace = "pre-line";
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  }
  table.appendChild(tbody);
  body.appendChild(table);

  const footer = doc.createElement("div");
  footer.className = "footer";
  const ft = doc.createElement("div");
  ft.textContent = `STİL ASANSÖRLERİ® — Apartman Bakım & Müdahale Sicil Özeti (${apartment.buildingName}) • www.stilasansor.com.tr`;
  footer.appendChild(ft);
  body.appendChild(footer);

  setTimeout(() => {
    printWin.focus();
    printWin.print();
  }, 250);
}
