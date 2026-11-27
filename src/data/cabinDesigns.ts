export interface CabinDesignOption {
  id: string;
  name: string;
  code: string;
  category: "Paslanmaz & İnox" | "Titanyum PVD" | "Cam & Panoramik" | "Ahşap & Kompozit";
  wallBg: string;
  panelGradient: string;
  trimColor: string;
  ledColor: string;
  floorColor: string;
  spec: string;
  usage: string;
}

export const CABIN_DESIGN_ALTERNATIVES: CabinDesignOption[] = [
  {
    id: "satine-paslanmaz",
    name: "AISI 304 Satine Paslanmaz",
    code: "STL-304",
    category: "Paslanmaz & İnox",
    wallBg: "from-slate-300 via-slate-100 to-slate-400",
    panelGradient: "linear-gradient(135deg, #cbd5e1 0%, #f8fafc 45%, #94a3b8 100%)",
    trimColor: "#475569",
    ledColor: "#bae6fd",
    floorColor: "#1e293b",
    spec: "1.2 mm AISI 304 Fırçalı Paslanmaz Çelik • Çizilmeye Dayanıklı",
    usage: "Konut, Site, Hastane ve Yoğun Trafikli İş Merkezleri",
  },
  {
    id: "gold-titanyum",
    name: "Altın Titanyum PVD Ayna",
    code: "PVD-AU",
    category: "Titanyum PVD",
    wallBg: "from-amber-400 via-yellow-200 to-amber-600",
    panelGradient: "linear-gradient(135deg, #b45309 0%, #fde68a 48%, #d97706 100%)",
    trimColor: "#78350f",
    ledColor: "#fef3c7",
    floorColor: "#0f172a",
    spec: "PVD Vakum Kaplamalı Altın Paslanmaz • Boydan Füme Ayna",
    usage: "Lüks Rezidans, Otel, Plaza ve Prestij Konut Projeleri",
  },
  {
    id: "siyah-fircali-inox",
    name: "Siyah Fırçalı PVD İnox",
    code: "PVD-BK",
    category: "Titanyum PVD",
    wallBg: "from-slate-800 via-slate-900 to-black",
    panelGradient: "linear-gradient(135deg, #1e293b 0%, #334155 45%, #020617 100%)",
    trimColor: "#f59e0b",
    ledColor: "#fde68a",
    floorColor: "#090d16",
    spec: "Black Hairline PVD İnox • Gizli Amber LED Tavan Aydınlatma",
    usage: "Modern Butik Oteller, Ofis Kuleleri & Özel Tasarım Kabinler",
  },
  {
    id: "rose-gold-pvd",
    name: "Bakır / Rose Gold PVD",
    code: "PVD-RG",
    category: "Titanyum PVD",
    wallBg: "from-rose-300 via-amber-200 to-rose-400",
    panelGradient: "linear-gradient(135deg, #be123c 0%, #fed7aa 50%, #9f1239 100%)",
    trimColor: "#881337",
    ledColor: "#fff1f2",
    floorColor: "#1c1917",
    spec: "Parmak İzi Bırakmayan Rose Gold PVD • Lazer Desen Opsiyonlu",
    usage: "Villa, Showroom, Özel Klinik ve Mağaza Asansörleri",
  },
  {
    id: "fume-ayna-cam",
    name: "Füme Temperli Cam & İnox",
    code: "GLS-SM",
    category: "Cam & Panoramik",
    wallBg: "from-slate-600 via-slate-700 to-slate-900",
    panelGradient: "linear-gradient(135deg, #334155 0%, #64748b 50%, #0f172a 100%)",
    trimColor: "#cbd5e1",
    ledColor: "#e0f2fe",
    floorColor: "#1e293b",
    spec: "8 mm Füme Lamine Emniyet Camı • Krom Küpeşte",
    usage: "Modern Apartman Yenileme, İş Merkezi ve Revizyon Projeleri",
  },
  {
    id: "panoramik-clear",
    name: "Panoramik Lamine Şeffaf Cam",
    code: "PAN-CR",
    category: "Cam & Panoramik",
    wallBg: "from-sky-200 via-cyan-100 to-sky-300",
    panelGradient: "linear-gradient(135deg, #bae6fd 0%, #f0f9ff 55%, #7dd3fc 100%)",
    trimColor: "#0369a1",
    ledColor: "#ffffff",
    floorColor: "#334155",
    spec: "10+10 mm Çift Lamine Temperli Cam • 180°/360° Görüş Açısı",
    usage: "AVM Atriumları, Oteller, Seyir Asansörleri & Dış Cephe",
  },
  {
    id: "ceviz-ahsap-laminat",
    name: "Doğal Ceviz & Krem İnox",
    code: "WD-WAL",
    category: "Ahşap & Kompozit",
    wallBg: "from-amber-800 via-stone-700 to-amber-950",
    panelGradient: "linear-gradient(135deg, #78350f 0%, #b45309 48%, #451a03 100%)",
    trimColor: "#d97706",
    ledColor: "#fef3c7",
    floorColor: "#292524",
    spec: "Yangına Dayanıklı (B-s1,d0) Kompakt Laminat • Sıcak Atmosfer",
    usage: "Villa Asansörleri, Butik Konutlar ve Tarihi Bina Restorasyonu",
  },
  {
    id: "mermer-granit-luks",
    name: "Emprenye Mermer & Krom",
    code: "MRB-LUX",
    category: "Ahşap & Kompozit",
    wallBg: "from-stone-200 via-amber-50 to-stone-300",
    panelGradient: "linear-gradient(135deg, #e7e5e4 0%, #ffffff 50%, #d6d3d1 100%)",
    trimColor: "#b45309",
    ledColor: "#fffbeb",
    floorColor: "#1c1917",
    spec: "Hafifletilmiş Kompozit Mermer Panel • Doğal Granit Taban",
    usage: "Otel Lobileri, Prestij Konutlar ve Yönetim Binaları",
  },
  {
    id: "dekoratif-desenli-inox",
    name: "Lazer Etched Desenli Çelik",
    code: "STL-ETC",
    category: "Paslanmaz & İnox",
    wallBg: "from-slate-400 via-zinc-200 to-slate-500",
    panelGradient: "linear-gradient(135deg, #94a3b8 0%, #e2e8f0 50%, #64748b 100%)",
    trimColor: "#0f172a",
    ledColor: "#f0f9ff",
    floorColor: "#0f172a",
    spec: "Asit İndirme Geometrik Desenli Paslanmaz • Darbe Koruma",
    usage: "Site & Apartmanlar, Okullar ve Ticari Yapılar",
  },
  {
    id: "antibakteriyel-hastane",
    name: "Antibakteriyel 304 Hastane İnox",
    code: "MED-304",
    category: "Paslanmaz & İnox",
    wallBg: "from-slate-100 via-sky-50 to-slate-200",
    panelGradient: "linear-gradient(135deg, #e2e8f0 0%, #f8fafc 50%, #cbd5e1 100%)",
    trimColor: "#0284c7",
    ledColor: "#ffffff",
    floorColor: "#475569",
    spec: "Antibakteriyel PVC Zemin • Çift Sıra Sedye Çarpma Bandı",
    usage: "Hastaneler, Tıp Merkezleri ve Engelli Bakım Kurumları",
  },
  {
    id: "antrasit-kompozit-led",
    name: "Antrasit Mat & Amber LED",
    code: "ANT-MAT",
    category: "Ahşap & Kompozit",
    wallBg: "from-zinc-700 via-zinc-800 to-zinc-900",
    panelGradient: "linear-gradient(135deg, #3f3f46 0%, #52525b 50%, #27272a 100%)",
    trimColor: "#f59e0b",
    ledColor: "#fde047",
    floorColor: "#18181b",
    spec: "Antrasit Elektrostatik Kaplama • Dokunmatik Cam COP Panel",
    usage: "Yeni Nesil Rezidans ve Akıllı Bina Projeleri",
  },
  {
    id: "baklava-yuk-kabin",
    name: "Takviyeli Yük & Darbe Kabini",
    code: "CAR-HD",
    category: "Paslanmaz & İnox",
    wallBg: "from-slate-500 via-slate-600 to-slate-700",
    panelGradient: "linear-gradient(135deg, #64748b 0%, #94a3b8 50%, #475569 100%)",
    trimColor: "#f59e0b",
    ledColor: "#e2e8f0",
    floorColor: "#334155",
    spec: "3 mm Baklava Desen Sac Taban • Ahşap/Poliüretan Tampon Bar",
    usage: "Fabrikalar, Depolar, Mağazalar ve Otopark Araç Asansörleri",
  },
];

export const CABIN_DESIGN_FEATURES = [
  {
    title: "EN 81-20 & EN 81-50 Güvenlik Normları",
    desc: "Tüm kabin tasarımlarımız yanmaz B-s1,d0 sertifikalı malzemeler, lamine emniyet aynaları ve çift yönlü acil haberleşme sistemleriyle üretilir.",
  },
  {
    title: "Braille Kabartmalı & Sesli Anonslu COP",
    desc: "Görme engelli kullanıcılar için Braille alfabeli paslanmaz butonlar, LCD kat göstergesi ve çift tonlu sesli kat anonsu standarttır.",
  },
  {
    title: "Boy Fotoselli Tam Otomatik Kapılar",
    desc: "Sıkışma önleyici yüksek hassasiyetli boy fotosel perdesi ve VVVF inverterli sessiz otomatik kapı mekanizması ile maksimum güvenlik.",
  },
  {
    title: "Eski Kabinlerde Hızlı Revizyon İmkanı",
    desc: "Mevcut asansörünüzün mekanik aksamını koruyarak veya revize ederek kabininizi 2–3 gün içinde sıfır görünümüne kavuşturuyoruz.",
  },
];

export interface ElevatorSafetyFeature {
  id: string;
  name: string;
  spec: string;
  colorHex: string;
  gradientClass: string;
  matchingSystems: string;
  usage: string;
  benefit: string;
  standardCode: string;
  tagLabel: string;
}

export const ELEVATOR_SAFETY_SYSTEMS: ElevatorSafetyFeature[] = [
  {
    id: "vvvf-surucu",
    name: "VVVF Frekans Kontrollü Pano",
    spec: "Sarsıntısız Kalkış & Milimetrik Kat Seviyeleme",
    colorHex: "#0284c7",
    gradientClass: "from-sky-600 via-blue-700 to-slate-900",
    matchingSystems: "İnsan, Sedye, Panoramik & Revizyon Asansörleri",
    usage: "Tüm yeni montajlar ve eski röleli/tek hızlı asansör modernizasyonları",
    benefit: "Enerji tüketimini %40'a kadar azaltır, halat ve motor ömrünü uzatır, duruş sarsıntısını tamamen ortadan kaldırır.",
    standardCode: "%40 Enerji Tasarrufu",
    tagLabel: "Mikroişlemcili",
  },
  {
    id: "ard-kurtarma",
    name: "Otomatik Kurtarma (ARD / UPS)",
    spec: "Elektrik Kesintisinde Otomatik Kata Getirme",
    colorHex: "#059669",
    gradientClass: "from-emerald-600 via-teal-700 to-slate-900",
    matchingSystems: "Site, Apartman, Hastane ve Otel Asansörleri",
    usage: "Adana'da şebeke dalgalanmaları ve elektrik kesintilerine karşı tam koruma",
    benefit: "Elektrik kesildiği anda akü destekli sistem devreye girer, kabini en yakın kata indirip kapıları güvenli şekilde açar.",
    standardCode: "Mahsur Kalma Sonu",
    tagLabel: "Kesintisiz Güvenlik",
  },
  {
    id: "mrl-dislisiz",
    name: "MRL Dişlisiz Senkron Motor",
    spec: "Makine Dairesiz & Yağsız Çevre Dostu Tahrik",
    colorHex: "#d97706",
    gradientClass: "from-amber-600 via-orange-700 to-stone-900",
    matchingSystems: "Yeni Konutlar, Rezidanslar & İş Merkezleri",
    usage: "Çatı katında makine dairesi gerektirmeyen tüm modern yapılar",
    benefit: "Dişli kutusu sesi ve yağ sızıntısı olmadan ultra sessiz çalışır, binada ekstra alan kazandırır.",
    standardCode: "<55 dB Sessiz Çalışma",
    tagLabel: "Permanent Magnet",
  },
  {
    id: "uacm-fren",
    name: "UCM / Çift Yönlü Güvenlik Freni",
    spec: "EN 81-20 İstenmeyen Hareket & Aşırı Hız Koruması",
    colorHex: "#dc2626",
    gradientClass: "from-rose-600 via-red-800 to-slate-950",
    matchingSystems: "Tüm Yeni ve Revize Edilen Asansörler",
    usage: "Kapı açıkken hareket engelleme ve kırmızı/sarı etiket giderme",
    benefit: "Kapılar tam kilitlenmeden hareketi engeller; aşırı hız veya halat gevşemesinde mekanik paraşüt frenini milisaniyede devreye alır.",
    standardCode: "EN 81-20 Tam Uyum",
    tagLabel: "Yeşil Etiket Garantisi",
  },
  {
    id: "boy-fotosel",
    name: "Boy Fotosel & Aşırı Yük Sensörü",
    spec: "Çok Işınlı Kapı Perdesi & Elektronik Yük Tartımı",
    colorHex: "#4f46e5",
    gradientClass: "from-indigo-600 via-violet-800 to-slate-950",
    matchingSystems: "Apartman, Okul, Hastane ve AVM Asansörleri",
    usage: "Çocuklar, bebek arabaları ve tekerlekli sandalyeler için kapı güvenliği",
    benefit: "Kapı kapanırken 154 kızılötesi ışın perdesiyle en küçük engeli algılayıp anında geri açılır; aşırı yükte kabini uyarır.",
    standardCode: "154 Işınlı Perde",
    tagLabel: "Çocuk & Engelli Dostu",
  },
  {
    id: "interkom-724",
    name: "GSM / İnterkom Hızlı Acil Hat",
    spec: "Kabin İçi Tek Tuşla Stil Asansör Destek Hattı",
    colorHex: "#0f172a",
    gradientClass: "from-slate-700 via-slate-800 to-black",
    matchingSystems: "Bakım Sözleşmeli Tüm Asansörler",
    usage: "Kabin, kuyu dibi ve makine dairesi arası 3 yönlü sesli iletişim",
    benefit: "Acil durum butonuna basıldığında doğrudan Stil Asansör Hızlı nöbetçi teknik ekibiyle sesli bağlantı kurulur.",
    standardCode: "Hızlı Anında İletişim",
    tagLabel: "EN 81-28 Uyumlu",
  },
];
