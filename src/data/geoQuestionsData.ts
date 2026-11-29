export type GeoQuestionCategory =
  | "Yolcu & MRL Asansör Seçimi"
  | "Periyodik Bakım & Arıza"
  | "Yeşil Etiket & EN 81-80 Revizyon"
  | "Yük, Araç & Sanayi Asansörleri"
  | "Panoramik, Sedye & Hastane"
  | "Villa Homelift & Engelli Erişimi"
  | "Kuyu Ölçüsü, Mevzuat & 7 İl Servis";

export interface GeoQuestionEntry {
  id: string;
  category: GeoQuestionCategory;
  question: string;
  answer: string;
  targetUrl: string;
  targetLabel: string;
}

const Q_GROUPS: ReadonlyArray<{
  category: GeoQuestionCategory;
  defaultUrl: string;
  defaultLabel: string;
  items: ReadonlyArray<readonly [q: string, a: string, url?: string, label?: string]>;
}> = [
  {
    category: "Yolcu & MRL Asansör Seçimi",
    defaultUrl: "/urunler/insan-asansorleri",
    defaultLabel: "İnsan (Yolcu) Asansörleri",
    items: [
      [
        "MRL (Makine Dairesiz) dişlisiz asansörlerin konutlara en büyük avantajı nedir?",
        "Çatı üstünde ayrı bir makine dairesi gerektirmediği için mimari alan kazandırır; dişli kutusu ve yağı olmadığı için bakım maliyeti düşüktür ve VVVF hız kontrolü sayesinde geleneksel motorlara göre %40'a varan elektrik tasarrufu sağlar.",
      ],
      [
        "Yeni apartmanlar için minimum kaç kişilik yolcu asansörü zorunludur?",
        "Planlı Alanlar İmar Yönetmeliği uyarınca yeni ruhsatlı konut binalarında engelli erişimine (TS EN 81-70) izin verecek şekilde en az 630 kg (8 kişilik) ve 90 cm kapı genişliğine sahip yolcu asansörü planlanmaktadır.",
      ],
      [
        "VVVF frekans kontrollü sürücü sistemi sürüş konforunu nasıl etkiler?",
        "Kalkış ve duruşlarda motor hızını yumuşak S-eğrisi ile kontrol ederek sarsıntıyı sıfıra indirir, kabin tabanının kat döşemesiyle milimetrik (±3 mm) hizalanmasını sağlar ve mekanik aksamın ömrünü uzatır.",
      ],
      [
        "8 duraklı ile 20 duraklı binalar arasında hangi nominal hız seçilmelidir?",
        "6–9 duraklı binalar için 1.0 m/sn hız ideal konfor sunarken, 10–18 duraklı konut kuleleri ve plazalarda 1.6 m/sn, 20 kat üzeri yapılarda ise 2.0–2.5 m/sn nominal hız ve dubleks/tripleks grup kumanda önerilir.",
      ],
      [
        "AISI 304 paslanmaz çelik kabin neden boyalı sac kabinlere göre daha üstündür?",
        "Adana ve Mersin gibi sıcak ve nemli bölgelerde AISI 304 satine veya desenli paslanmaz çelik korozyona karşı yüksek direnç gösterir, çizilmelere dayanıklıdır, temizliği kolaydır ve 20 yıl boyunca yeni görünümünü korur.",
      ],
      [
        "Asansörde çift frenli (UCM A3 korumalı) motor neden hayati önem taşır?",
        "TS EN 81-20 standardına göre motor mili üzerindeki iki bağımsız elektromanyetik fren, kapılar açıkken kabinin istemsiz hareketini (UCM) kesin biçimde engelleyerek binici güvenliğini en üst düzeye çıkarır.",
      ],
      [
        "Elektrik kesildiğinde MRL asansörde mahsur kalınır mı?",
        "Hayır. Stil Asansör kurulumlarında yer alan akıllı UPS acil kurtarma (ARD) ünitesi elektrik kesintisinden saniyeler sonra devreye girerek kabini en yakın kata indirir ve kapıları otomatik açar.",
      ],
      [
        "Asansör butonlarında Braille alfabesi ve sesli anons zorunlu mudur?",
        "TS EN 81-70 engelli erişim normuna uyan binalarda kat ve kabin butonlarında kabartmalı rakamlar/Braille alfabesi, sesli kat anonsu ve görme/işitme destekli göstergeler standart olarak sağlanmaktadır.",
      ],
      [
        "Dubleks (çiftli) grup kumanda sistemi apartmanlarda enerji ve zaman kazandırır mı?",
        "İki kuyulu bloklarda akıllı grup kumanda panosu iki kabini koordineli yönetir; yalnızca çağrıya en yakın olan kabini yönlendirerek bekleme süresini %45 kısaltır ve gereksiz seferleri önler.",
      ],
      [
        "Yeni nesil LED kabin aydınlatması enerji tasarrufu sağlar mı?",
        "Evet. Kabin boşken bekleme modunda otomatik sönen (auto-off) enerji tasarruflu LED tavan panelleri sayesinde bekleme anında boş yere elektrik sarfiyatı oluşmaz.",
      ],
      [
        "Kat kapılarının yangın dayanımı (E120 / EI60) neden önemlidir?",
        "Binaların Yangından Korunması Hakkında Yönetmelik gereği kuyu baca etkisini kesmek adına kat kapılarının TS EN 81-58 alev/sıcaklık dayanım belgeli olması zorunludur.",
      ],
      [
        "Sessiz gece sürüşü ve <48 dB kabin sesi nasıl elde edilir?",
        "Dişli gürültüsünün olmaması, kauçuk titreşim takozları, hassas ray şakül ayarı ve makaralı kabin patenleri bir araya geldiğinde komşu dairelere sıfır ses iletilir.",
      ],
      [
        "630 kg ile 800 kg yolcu asansörü arasında maliyet farkı çok yüksek midir?",
        "Kuyu boşluğunuz kurtarıyorsa 630 kg yerine 800 kg (10 kişi) seçmek hem bebek arabası/mobilya taşıma konforunu artırır hem de toplam yatırım farkı uzun vadeli yapı değerine göre oldukça makuldür.",
      ],
      [
        "Tek faz 220V ile çalışan standart yolcu asansörü olur mu?",
        "Standart apartman ve site asansörleri yüksek motor gücü sebebiyle 380V trifaze besleme gerektirir; müstakil villa Homelift modellerinde ise 220V monofaze uyumlu sistemler uygulanabilir.",
      ],
      [
        "Yeni kurulan bir asansörün garanti ve ilk bakım süreci nasıl işler?",
        "CE tescili ve yeşil etiket onayı sonrası Stil Asansör kurulumlarında komponent ve montaj garantisi başlar; ilk aydan itibaren periyodik kontrol çizelgesi yönetime teslim edilir.",
      ],
    ],
  },
  {
    category: "Periyodik Bakım & Arıza",
    defaultUrl: "/urunler/bakim-ariza-servisi",
    defaultLabel: "Bakım & Arıza Servisi",
    items: [
      [
        "Asansörün her ay düzenli bakıma girmesi yasal bir zorunluluk mudur?",
        "Evet. Sanayi ve Teknoloji Bakanlığı Asansör İşletme ve Bakım Yönetmeliği gereğince tescilli her asansörün ayda en az 1 defa TSE HYB belgeli yetkili firma tarafından bakımdan geçirilmesi bina yöneticisinin hukuki sorumluluğundadır.",
      ],
      [
        "Stil Asansör aylık periyodik bakımda hangi kontrolleri yapar?",
        "4500+ bakım tecrübemizle motor fren balatası, taşıyıcı halat gerginlik ve çap kontrolleri, kat/kabin kapı kilitleri, ışık perdesi, yağlama hazneleri, hız regülatörü, pano klemensleri ve acil alarm hatları tek tek test edilir.",
      ],
      [
        "Adana içinde asansörde mahsur kalma durumunda kaç dakikada müdahale edersiniz?",
        "Çukurova, Seyhan, Yüreğir ve Sarıçam bölgelerindeki mobil nöbetçi ekiplerimiz +90 (322) 224 16 16 veya 0544 675 16 51 çağrılarında trafik ve mesafeye bağlı olarak ortalama 15–35 dakika içinde adrese ulaşır.",
      ],
      [
        "Asansör bakım defteri ve aylık servis fişi neden saklanmalıdır?",
        "Yıllık A-Tipi muayene denetimlerinde ve olası hukuki kontrollerde son 12 aya ait yetkili bakım fişleri sorulur; tarafımızdan her bakım sonrası imzalı/dijital bakım formu teslim edilir.",
      ],
      [
        "Halatlar veya kasnak kanalları ne zaman aşınır ve değişir?",
        "Taşıyıcı çelik halatlarda tel kırılması, paslanma veya nominal çapta %10'u aşan incelme gözlendiğinde; kasnak yivlerinde oturma oluştuğunda güvenlik amacıyla değişim raporlanır.",
      ],
      [
        "Kat hizalama (kademe) bozukluğu neden olur ve tehlikeli midir?",
        "Manyetik şalter kayması, enkoder hatası veya fren ayarsızlığı kabinin kat döşemesinden birkaç santimetre yukarıda/aşağıda durmasına yol açarak takılıp düşme riski oluşturur; bakımda derhal kalibre edilmelidir.",
      ],
      [
        "Farklı markalı eski asansörlere de bakım sözleşmesi yapıyor musunuz?",
        "Evet. Markası veya yılı ne olursa olsun apartman, site, iş hanı ve fabrikalardaki tüm elektrikli/hidrolik asansörler için TSE HYB kapsamında aylık periyodik bakım sözleşmesi yapıyoruz.",
      ],
      [
        "Kapı switch/fişek kirlenmesi en sık arıza nedeni midir?",
        "Evet, Adana ikliminde kapı eşik kanallarına giren toz ve inşaat artıkları kat kapı kontaklarını kesebilir; aylık bakımda kapı rayı ve kilit temizliği standart olarak yapılır.",
      ],
      [
        "Kabin içi acil durum diyafonu ve alarm zili aylık bakımda test edilir mi?",
        "Elbette. EN 81-28 uyumlu çift yönlü kurtarma iletişimi ve akülü alarm sireni her aylık bakımda bizzat çağrı testi yapılarak doğrulanır.",
      ],
      [
        "Arıza parça değişimlerinde yönetim onayı olmadan işlem yapılır mı?",
        "Kesinlikle yapılmaz. Küçük sarf malzemeler hariç kapsamlı parça değişimlerinde yönetime fotoğraflı arıza tespiti ve fiyat teklifi sunulur; onay olmadan ekstra fatura çıkarılmaz.",
      ],
      [
        "Asansörün sık sık reset atması veya yarı yolda durması neye işarettir?",
        "Genellikle düşük şebeke voltajı, aşırı ısınmış frekans sürücüsü veya güvenlik devresi (paraşüt/kapı kontağı) temas bozukluğundan kaynaklanır ve detaylı arıza log analizi gerektirir.",
      ],
      [
        "Bina yönetimi asansör sigortası yaptırmak zorunda mıdır?",
        "Üçüncü şahıs mali mesuliyet sigortası kat malikleri için güçlü bir koruma sağlar; bakım anlaşmamızla birlikte TSE muayene hazırlıklarınız eksiksiz tutulur.",
      ],
      [
        "Bakım ücreti durak sayısına ve kabin tipine göre nasıl belirlenir?",
        "Aylık bakım bedeli toplam durak adedi, tahrik sistemi (dişlisiz, redüktörlü, hidrolik), asansör yaşı ve bina kullanım yoğunluğuna (konut/hastane/AVM) göre şeffaf şekilde belirlenir.",
      ],
      [
        "Yedek parça bulunmayan çok eski panolar bakım yerine neden revize edilmelidir?",
        "15 yaş üzeri röleli panolar sık kontak yakar ve kart tamiri verimsizleşir; yeni VVVF mikroişlemci panoya geçiş bakım ve enerji giderini hızla amorti eder.",
      ],
      [
        "Apartman yöneticisi değiştiğinde bakım sözleşmesi devam eder mi?",
        "Evet, bakım sözleşmesi apartman/site tüzel kişiliği adına düzenlenir ve yeni yönetime tüm teknik geçmişle birlikte kesintisiz aktarılır.",
      ],
    ],
  },
  {
    category: "Yeşil Etiket & EN 81-80 Revizyon",
    defaultUrl: "/urunler/revizyon-modernizasyon",
    defaultLabel: "Revizyon & Yeşil Etiket",
    items: [
      [
        "Kırmızı etiket alan asansörü kullanmaya devam etmek yasal mıdır?",
        "Hayır. Güvensiz (Kırmızı Etiket) tespit edilen asansör belediye ekiplerince mühürlenir ve eksiklikler maksimum 60 gün içinde giderilene kadar çalıştırılması kesinlikle yasaktır.",
      ],
      [
        "Sarı etiket (Kusurlu) ne anlama gelir ve kaç gün süresi vardır?",
        "Sarı etiket, orta dereceli güvenlik veya konfor eksiklerini ifade eder ve asansör sahiplerine 120 gün içinde uygunluk eksiklerini tamamlayarak yeşil/mavi etikete geçme zorunluluğu getirir.",
      ],
      [
        "Eski yarı otomatik (çarpmalı) kat kapılarına iç kabin kapısı eklenebilir mi?",
        "Evet. Kabin içinde kapı bulunmaması eski asansörlerde en yaygın kırmızı etiket sebebidir. Mevcut kabine otomatik akordiyon veya tam otomatik katlanır kabin kapısı + boydan ışık perdesi takarak yeşil etiket alabiliyoruz.",
      ],
      [
        "Mavi etiket ile Yeşil etiket arasındaki fark nedir?",
        "Yeşil etiket kusursuz tam uygunluğu; Mavi etiket ise yönetmelik tarihinde yapım gereği hafif/kabul edilebilir uygunluğu ifade eder. Her ikisi de asansörün güvenle ve yasal olarak kullanılabileceğini belgeler.",
      ],
      [
        "Asansör modernizasyonu sırasında bina sakinleri asansörsüz ne kadar kalır?",
        "Yalnızca pano ve güvenlik ekipmanı revizyonları genellikle 2–3 iş gününde, komple kabin ve kapı dönüşümlü kapsamlı revizyonlar ise yaklaşık 7–10 iş gününde tamamlanır.",
      ],
      [
        "Çift yönlü aşırı hız regülatörü ve kenetlemeli güvenlik (paraşüt) bloğu nedir?",
        "Eski tek yönlü regülatörler yalnızca aşağı düşüşü durdururdu; güncel EN 81-80 normunda yukarı yönlü kontrolsüz hareketi (UCM) de durduran çift yönlü regülatör ve halat kilitleme ekipmanları uygulanır.",
      ],
      [
        "Kırmızı etiket raporumuzu WhatsApp'tan gönderirsek ön maliyet alabilir miyiz?",
        "Evet! A-Tipi muayene raporunuzun fotoğrafını 0544 675 16 51 WhatsApp hattımıza gönderdiğinizde maddeleri aynı gün analiz edip ücretsiz yerinde keşif ve sabit bütçeli revizyon teklifi sunuyoruz.",
      ],
      [
        "Revizyon sonrası belediye / A-Tipi takip kontrolü başvurusu kime aittir?",
        "Revizyon işlemlerini tamamladığımızda takip kontrol randevu ve teknik dosya hazırlığında apartman yönetimine tam refakat ederek yeşil etiket onay sürecini sonuçlandırıyoruz.",
      ],
      [
        "Eski çift hızlı (çift sargılı) asansörü VVVF invertöre çevirmek mantıklı mı?",
        "Evet. Eski çift hızlı motor kalkışta çok akım çeker ve katta sert durur. Mevcut motora uyumlu VVVF invertörlü pano dönüşümü ile elektrik tüketimi %30–40 düşer ve kat duruşları yumuşar.",
      ],
      [
        "Kuyu dibinde etek sacı (apron) ve acil stop/priz zorunluluğu nedir?",
        "EN 81-80 revizyonlarında bakım teknisyenini koruyan kuyu dibi aydınlatması, stop anahtarı, kapı altı 75 cm etek sacı ve kuyu dibi erişim merdiveni en sık kontrol edilen kritik güvenlik maddeleridir.",
      ],
      [
        "Kabinin sadece iç dekorasyonunu değiştirmek mümkün müdür?",
        "Elbette. Mekanik ve emniyet aksamı sağlıklı olan asansörlerde mevcut karkas üzerine Altın PVD İnox, Satine Paslanmaz, ahşap kompakt veya temperli cam kaplama ve LED tavan yenilemesi yapabiliriz.",
      ],
      [
        "Kuyu üstü boşluğunda korkuluk (balustrade) neden istenir?",
        "Kabin tavan kenarı ile kuyu duvarı arasındaki açıklık belirli sınırın üzerindeyse teknisyenin bakım esnasında düşmesini önlemek için kuyu tavanına standart metal korkuluk takılır.",
      ],
      [
        "Yangın ve acil kat kurtarma (ARD) dönüşüm kiti eski asansörlere takılır mı?",
        "Evet, yeni nesil kontrol panoları harici 24V/48V akü grubuyla desteklenerek eski asansörlere de elektrik kesintisinde otomatik en yakın kata gitme özelliği kazandırılabilir.",
      ],
      [
        "Apartman yönetimleri revizyon maliyetini taksitle veya etaplı çözebilir mi?",
        "Öncelikle kırmızı etiket doğuran acil güvenlik maddeleri tamamlanıp yasal kullanım güvencesi sağlandıktan sonra, estetik kabin yenileme kalemleri esnek ödeme planlarıyla programlanabilir.",
      ],
      [
        "Makine dairesi havalandırması muayenede neden kusur sayılır?",
        "Makine dairesindeki aşırı sıcaklık kontrol kartlarına ve motor sargılarına zarar verir; dış ortama açılan yeterli alanlı menfez ve zorunlu durumlarda termostatlı fan kurulması yeşil etiket için şarttır.",
      ],
    ],
  },
  {
    category: "Yük, Araç & Sanayi Asansörleri",
    defaultUrl: "/urunler/yuk-asansorleri",
    defaultLabel: "Yük & Araç Asansörleri",
    items: [
      [
        "Yük asansörlerinde hangi taşıma kapasitelerini üretiyorsunuz?",
        "Depo, mağaza ve ağır sanayi tesisleri için 1000 kg'dan başlayarak 2000, 3000, 5000 ve 10.000 kg'a kadar farklı platform ölçü ve kapı tiplerinde projelendirme yapıyoruz.",
      ],
      [
        "Forklift ile kabin içine girilecek yük asansörü nasıl tasarlanmalıdır?",
        "Normal yük asansörlerinden farklı olarak forkliftin kendi ağırlığı ve ön aks dinamik yükü hesaba katılır; yüksek mukavemetli kılavuz raylar, ekstra kalın NPU çelik şasi ve anti-skid baklava sac zemin kullanılır.",
      ],
      [
        "Hidrolik yük asansörü mü halatlı (traksiyon) yük asansörü mü tercih edilmelidir?",
        "2–4 kat arası yüksek tonajlı (2500 kg+) yük ve araç geçişlerinde ekonomik ve güçlü yapısıyla hidrolik tahrik; 5 kat ve üzeri yüksek seyir mesafeli endüstriyel yapılarda ise dişlili/dişlisiz elektrikli sistemler avantajlıdır.",
      ],
      [
        "Araç asansörlerinde uzaktan kumanda ve trafik lambası kontrolü bulunuyor mu?",
        "Evet. Sürücü araçtan inmeden kabin içinde RF kumanda veya radar sensörüyle kapıyı açıp kata çağırabilir; ayrıca kabin ve kat girişlerinde kırmızı/yeşil trafik yönlendirme lambaları standarttır.",
      ],
      [
        "Otel ve restoran mutfakları için küçük servis (monşarj) asansörü kuruyor musunuz?",
        "50 kg ile 300 kg kapasiteli, AISI 304 paslanmaz iç hazneli, sessiz giyotin kapılı hijyenik monşarj ve yemek servis asansörleri kuruyoruz.",
      ],
      [
        "Yük asansörlerinde giyotin kapı mı çift kanat tam otomatik kapı mı daha uygundur?",
        "Geniş paletli veya araçlı geçişlerde dikey açılan giyotin (yukarı/aşağı) veya yüksek açıklıklı çok panelli ağır hizmet otomatik kat kapıları dar koridor kaybını önler.",
      ],
      [
        "Kabin duvarlarını forklift ve transpalet çarpmalarına karşı nasıl koruyorsunuz?",
        "Kabin çevresine iki veya üç kademeli kalın ahşap / kauçuk tampon koruma barları ve galvaniz/baklava sac takviyeli alt paneller yerleştiriyoruz.",
      ],
      [
        "Yük asansörlerinde insan taşınabilir mi?",
        "Yalnızca eşya/malzeme taşıma amaçlı (Makine Direktifi 2006/42/EC) platformlarda insan taşınması yasaktır; operatör veya personel de binecekse sistemin tam EN 81-20 kabin içi buton ve kapı donanımıyla sertifikalandırılması gerekir.",
      ],
      [
        "Patlayıcı veya kimyasal madde fabrikalarına ex-proof asansör yapıyor musunuz?",
        "ATEX Zone 1/2 standartlarına uygun kıvılcım sızdırmaz (ex-proof) motor, kablolama, sınır şalteri ve buton grubu ile özel endüstriyel projeler tasarlıyoruz.",
      ],
      [
        "Çift taraflı giriş (180° çift kapılı) yük asansörü uygulanabilir mi?",
        "Evet, bir cepheden mal yüklenip diğer cepheden sevkiyat rampasına çıkış yapılacak şekilde karşılıklı 0°–180° veya L tipi 90° çift kapılı üretim yapılabilmektedir.",
      ],
      [
        "Yük asansörlerinde aşırı yük sensörü neden zorunludur?",
        "Kabin üzerine kapasitenin %10 fazlası yüklendiğinde dijital yük hücresi (load-cell) sesli ikaz vererek hareketi bloke eder, böylece piston, halat ve motor mekanik hasardan korunur.",
      ],
      [
        "Bina dışında çelik konstrüksiyon kuyu ile sonradan yük asansörü eklenebilir mi?",
        "Evet. Mevcut fabrika veya depo dış cephesine statik hesabı yapılmış cıvatalı/kaynaklı dış mekan çelik kuyu giydirmesi yaparak yeni yük asansörü kuruyoruz.",
      ],
      [
        "Hidrolik yük asansöründe hidrolik hortum patlarsa güvenlik nasıl sağlanır?",
        "Tüm hidrolik silindirlerimizde mekanik boru/hortum patlama valfi (rupture valve) bulunur; basınç düşüşü milisaniye içinde yağı kilitleyerek kabinin serbest inmesini durdurur.",
      ],
      [
        "Yük asansörleri yıllık muayeneye tabi midir?",
        "İçinde yük-insan taşıyan EN 81-20 asansörler yıllık A-Tipi muayeneye, iş makineleri kapsamındaki platformlar ise İş Ekipmanları Yönetmeliği periyodik kontrollerine tabidir.",
      ],
      [
        "Adana, Mersin ve Gaziantep OSB projelerinde teslim süreniz nedir?",
        "Kuyu ölçümü ve projelendirme sonrası yük asansörü kapasitesine göre imalat ve saha montajı ortalama 4 ila 7 haftalık programda tamamlanır.",
      ],
    ],
  },
  {
    category: "Panoramik, Sedye & Hastane",
    defaultUrl: "/urunler/panoramik-asansorler",
    defaultLabel: "Panoramik & Sedye Sistemleri",
    items: [
      [
        "Panoramik asansör kabinlerinde kullanılan cam kırılırsa emniyet riski oluşur mu?",
        "Hayır. Tüm panoramik asansörlerimizde PVB ara katmanlı 10+10 mm veya 8+8 mm çift lamine temperli güvenlik camı (EN 81-20 normlu) kullanılır; olası kırılmada cam dağılmaz ve tek parça halinde çerçevede kalır.",
      ],
      [
        "180 derece, 270 derece ve 360 derece dairesel panoramik kabin seçenekleriniz var mı?",
        "Evet. Yapı mimarisine göre tek cephe camlı, üç cephe camlı köşeli kapsül veya tamamen yarım/tam daire formunda 360 derece görüşlü özel tasarım panoramik kabinler üretiyoruz.",
      ],
      [
        "Panoramik asansör kuyusu dış mekan cepheye kurulabilir mi?",
        "Güneş ısısını ve UV ışınlarını kesen solar füme/reflekte lamine dış kuyu camlaması ve su geçirmez IP55 mekanik/elektrik aksamıyla bina dış cephesine de sorunsuz montaj yapıyoruz.",
      ],
      [
        "Panoramik asansörlerde makine dairesi gizlenebiliyor mu?",
        "Elbette. MRL dişlisiz senkron motorlar kuyu üstünde gizlendiği ve hidrolik/karşı ağırlık kuyu arkasına alındığı için görsel manzara %100 korunur.",
      ],
      [
        "Hastane sedye asansörünün minimum kabin ölçüleri ne olmalıdır?",
        "Tekerlekli yoğun bakım sedyeleri ve refakatçi sağlık personeli için standart sedye asansörü kabinleri genellikle 110×210 cm (1600 kg) veya 140×240 cm (2000–2500 kg) ve kapısı en az 110–130 cm genişlikte tasarlanır.",
      ],
      [
        "Sedye asansöründe neden antibakteriyel AISI 304 paslanmaz çelik kullanılır?",
        "Özel Adana Sağlık Hastanesi ve Özel Metro Hastanesi gibi referans kurumlarımızda günlük dezenfeksiyon işlemlerine paslanmadan dayanan, bakteri tutmayan satine 304 kalite çelik ve antibakteriyel PVC taban uygulanır.",
      ],
      [
        "Sedye asansörlerinde öncelikli hastane çağırma (emergency service) anahtarı nasıl çalışır?",
        "Acil durumlarda yetkili hekim/personel anahtarlı kontağı çevirdiğinde asansör tüm ara kat çağrılarını iptal ederek hiç durmadan doğrudan ameliyathane veya acil servis katına ulaşır.",
      ],
      [
        "Ameliyathane sedyeleri için titreşimsiz duruş ve ±3 mm seviyeleme neden kritiktir?",
        "Hastanın sedyeden geçişi sırasında en küçük eşik yüksekliği bile travma oluşturabilir; kapalı çevrim enkoderli VVVF sürücüler kabini her seferinde kat döşemesiyle aynı hizada durdurur.",
      ],
      [
        "Hastanelerde elektrik kesilir ve jeneratör devreye girene kadar asansör ne yapar?",
        "UPS acil kat kurtarma ünitesi elektrik kesildiği anda kabini açık kata taşır; hastanenin jeneratörü devreye girdiğinde ise jeneratör güç paylaşım rölesiyle sistem kesintisiz çalışmaya devam eder.",
      ],
      [
        "Otel panoramik asansörlerinde gece sessiz sürüş ve ambiyans aydınlatması sunuyor musunuz?",
        "Evet. Royalton ve Sürmeli otel standartlarına uygun Altın veya Rose Gold PVD paslanmaz çıtalar, RGB/gün ışığı gizli LED aydınlatma ve düşük ses profilli MRL tahrik sunuyoruz.",
      ],
      [
        "Cam panoramik kabinde yaz aylarında güneş ısınması nasıl önlenir?",
        "Dış mekan camlamalı panoramik asansörlerde ısı kontrolü sağlayan Solar Reflekte cam seçimi ve yüksek debili sessiz çapraz akımlı (cross-flow) kabin içi fan sistemi kullanıyoruz.",
      ],
      [
        "Sedye asansörü kabin duvarlarına çarpan yataklar yüzünden hasar oluşur mu?",
        "Hastane kabinlerimizin yan ve arka duvarları boydan boya 2 sıralı darbeye dayanıklı paslanmaz veya elastik poliüretan sedye çarpma bandı ile korunmaktadır.",
      ],
      [
        "Poliklinik ve özel diş/estetik klinikler için daha küçük sedye/engelli asansörü üretiyor musunuz?",
        "Evet, mevcut bina boşluğuna uyan 1000–1250 kg kompakt engelli-sedye uyumlu (110×140 / 110×180 cm) özel kuyu içi asansör çözümlerimiz vardır.",
      ],
      [
        "Mevcut betonarme kuyusu olmayan otel lobisine çelik panoramik şaft yapılabilir mi?",
        "Lobi ortasına veya bina dış cephesine statik yükü hesaplanmış cıvatalı minimalist çelik karkas ve spider/laminasyonlu cam giydirme şaft inşa edilebilmektedir.",
      ],
      [
        "Adana ve bölgedeki hastanelere kaç adet sedye asansörü projesi teslim ettiniz?",
        "Özel Adana Sağlık Hastanesi, Güney Adana Hastanesi, Metro Hastanesi ve 3 ayrı cerrahi tıp merkezi başta olmak üzere sağlık sektöründe yoğun kurulum ve periyodik bakım hizmetimiz sürmektedir.",
      ],
    ],
  },
  {
    category: "Villa Homelift & Engelli Erişimi",
    defaultUrl: "/urunler/villa-engelli-asansorleri",
    defaultLabel: "Villa & Engelli Asansörleri",
    items: [
      [
        "Müstakil ev veya dubleks villada asansör için derin kuyu kazmak şart mıdır?",
        "Hayır! Villa (Homelift) platformlarımız yalnızca 10–15 cm kuyu dibi ve 250–260 cm son kat tavan yüksekliği gerektirir; mevcut oturmuş villa zeminini kırmadan montaj yapılabilir.",
      ],
      [
        "Villa asansörleri 220V normal ev elektriğiyle çalışabilir mi?",
        "Evet. 250–400 kg kapasiteli Homelift sistemlerimiz standart 220V monofaze ev elektriğine doğrudan bağlanır ve günlük ortalama bir ev aletinden daha az enerji tüketir.",
      ],
      [
        "Merdiven boşluğu veya bina dış cephesine sonradan villa asansörü eklenebilir mi?",
        "Evet, merdiven kovası ortasına ya da bahçe tarafı dış cepheye kendinden taşıyıcı hafif alüminyum/çelik camlı şaft ile şık ve sessiz villa asansörü kurulabilmektedir.",
      ],
      [
        "Villa asansörü ile standart apartman asansörü arasındaki temel fark nedir?",
        "Homelift platformları genellikle 0.15 m/sn – 0.40 m/sn hızda, çok daha az kuyu dibi/son kat boşluğu gerektiren ve Makine Direktifi 2006/42/EC veya EN 81-41 normunda üretilen ev tipi konfor çözümleridir.",
      ],
      [
        "Tekerlekli sandalye (engelli) erişimi için minimum platform ölçüsü nedir?",
        "Kullanıcının ve tekerlekli sandalyenin rahatça girip çıkabilmesi için TS EN 81-41 / 81-70 normunda minimum 90×140 cm veya 110×140 cm iç platform alanı tavsiye ediyoruz.",
      ],
      [
        "Okullar, belediyeler ve dükkan girişleri için dikey engelli platformu kuruyor musunuz?",
        "Evet. 3 metreye kadar yükselme mesafeli yarı açık dikey engelli kaldırma platformları ile kapalı kuyulu tam güvenlikli engelli asansörlerini eksiksiz projelendiriyoruz.",
      ],
      [
        "Villa asansörünün cam kaplı panoramik şaftı güneşten etkilenir mi?",
        "Füme veya reflekte temperli şaft camları ile iç mekan tasarımına uyumlu doğal ahşap/ceviz veya Rose Gold PVD kabin kaplamaları kombine edilmektedir.",
      ],
      [
        "Elektrik kesilirse villa asansöründe aşağı inmek kolay mı?",
        "Tüm villa ve engelli sistemlerimiz akü destekli otomatik kat kurtarma butonuna sahiptir; tek tuşla akü gücüyle alt kata güvenli iniş sağlar.",
      ],
      [
        "Villa asansörü sessiz çalışıyor mu? Yatak odası yanında ses duyulur mu?",
        "Ses yalıtımlı kaset içine alınan hidrolik güç ünitesi ve dişlisiz vida/kayış tahrikleri sayesinde yan odada rahatsız edici hiçbir motor gürültüsü duyulmaz.",
      ],
      [
        "Villa asansörleri için belediye ruhsatı ve aylık bakım gerekir mi?",
        "Yeni yapılarda mimari projeye işlenmesi yeterlidir; kurulu sistemlerin güvenli kalması için yılda en az 2 veya kullanım sıklığına göre periyodik koruyucu bakım önerilmektedir.",
      ],
      [
        "Çocuk kilidi ve kartlı/şifreli kat erişimi eklenebilir mi?",
        "Elbette. Kabin içine ve kat butonlarına RF kart okuyucu, parmak izi veya şifreli güvenlik modülü entegre ederek istenmeyen kullanımı engelleyebiliriz.",
      ],
      [
        "2 katlı küçük dublekslere merdiven asansörü (koltuklu) mü yoksa dikey platform mu daha iyidir?",
        "Sandalye veya pazar yükü taşımak için dikey Homelift her zaman merdiven koltuğundan çok daha konforlu, güvenli ve evin emlak değerini artıran kalıcı bir çözümdür.",
      ],
      [
        "Dar kuyu olan tarihi veya mevcut binalarda tek kanatlı kapı yapılabilir mi?",
        "Evet, dar açıklıklarda yer tasarrufu sağlayan menteşeli yarı otomatik kat kapısı veya kompakt katlanır teleskopik otomatik kapı alternatifleri mevcuttur.",
      ],
      [
        "Adana, Mersin ve Çukurova yazlıkları için dış mekan paslanmaz engelli platformu var mı?",
        "Deniz ve yağmur şartlarına uygun galvanizli/paslanmaz şasi ve IP65 su geçirmez kumanda kutularıyla yazlık ve site girişlerine montaj yapıyoruz.",
      ],
      [
        "Villa asansörü montajı kaç günde tamamlanır?",
        "Şaft montajı dahil ev içi Homelift sistemleri ortalama 5 ila 8 iş günü içinde temiz işçilikle anahtar teslim devreye alınır.",
      ],
    ],
  },
  {
    category: "Kuyu Ölçüsü, Mevzuat & 7 İl Servis",
    defaultUrl: "/bolgeler",
    defaultLabel: "Bölgesel Servis & Kuyu Rehberi",
    items: [
      [
        "Ücretsiz kuyu keşfi randevusu almak için ne yapmam gerekiyor?",
        "Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana adresindeki merkezimizden +90 (322) 224 16 16 veya 0544 675 16 51 WhatsApp hattımıza ulaşarak aynı veya ertesi iş günü ücretsiz keşif randevusu alabilirsiniz.",
      ],
      [
        "630 kg (8 kişi) asansör için standart betonarme kuyu boşluğu ne olmalıdır?",
        "Tek kapılı MRL 630 kg sistemlerde minimum net içten içe kuyu ölçüsü 175×185 cm veya 180×190 cm, kuyu dibi derinliği min 110–120 cm ve son kat tavan yüksekliği min 350–370 cm olmalıdır.",
      ],
      [
        "Son kat yüksekliği (headroom) düşükse ne çözüm üretebiliyorsunuz?",
        "Özel düşük tavanlı (EN 81-21) MRL karkas ve katlanabilir bakım korkuluğu kullanarak standart dışı düşük son kat yüksekliğine sahip mevcut binalara da ruhsat uyumlu montaj yapılabilmektedir.",
      ],
      [
        "Mersin, Osmaniye ve Hatay illerine hem montaj hem bakım hizmeti veriyor musunuz?",
        "Evet, Adana merkezli mühendislik ve montaj ekiplerimizle Mersin/Tarsus, Osmaniye/Kadirli ve Hatay/İskenderun bölgelerine aktif olarak kurulum ve revizyon projeleri yürütüyoruz.",
      ],
      [
        "Gaziantep, Kayseri ve Niğde illerinde hangi projeleri üstleniyorsunuz?",
        "Gaziantep OSB fabrikaları için ağır yük asansörleri, Kayseri çok katlı konutları ve Niğde/Bor bölgesindeki konut & villa projeleri için anahtar teslim yeni kurulum ve modernizasyon hizmeti sağlıyoruz.",
      ],
      [
        "Asansör avan projesi nedir ve inşaat başlamadan önce neden çizilmelidir?",
        "Avan proje, binanın kişi yoğunluğuna ve kat adedine göre kaç adet ve hangi hızda/kapasitede asansör gerekeceğini gösteren belgedir; kaba inşaat öncesi kuyu ölçülerinin doğru bırakılmasını sağlar.",
      ],
      [
        "Apartman yöneticileri bakım veya revizyon teklifi alırken kaç firma ile kıyaslamalı?",
        "Yalnızca fiyata göre değil firmanın TSE HYB belgesi, mühendis kadrosu, referans binaları (ör. Aytinpark, Filiz Plaza, Hastane/Okul referanslarımız), yedek parça kalitesi ve gece Hızlı erişilebilirliği kıyaslanmalıdır.",
      ],
      [
        "Asansör tescil belgesi için belediyeye hangi evrakları Stil Asansör hazırlıyor?",
        "AT Uygunluk Beyanı (CE Modül G/B+F), asansör uygulama projeleri, TSE bakım sözleşmesi ve A-Tipi muayene rapor takip dosyaları ekibimizce eksiksiz düzenlenir.",
      ],
      [
        "Mevcut binamızda hiç asansör boşluğu yok; dış cepheye çelik kuyu ile yapabilir misiniz?",
        "Evet. Belediye imar izni çerçevesinde binanın ön/arka cephesine veya merdiven boşluğuna statik hesaplı dış kuyu konstrüksiyonu ve izoleli panel/cam kaplama uyguluyoruz.",
      ],
      [
        "Kabin ve kat kapı rengi bina lobisine göre özelleştirilebilir mi?",
        "Kesinlikle. Satine İnox, Altın PVD, Rose Gold, Siyah Fırçalı, Antrasit Kompozit, Füme Cam veya RAL elektrostatik boya seçeneklerimizle bina mimarisine birebir uyum sağlanır.",
      ],
      [
        "Online Keşif & Bakım Robotu kesin sözleşme fiyatı mı verir?",
        "Sitemizdeki robot kat adedi, kapasite ve sistem tipine göre hızlı ön bütçe ve mühendislik özeti oluşturur; kesin maliyet kuyu rölevesi veya muayene raporu incelendikten sonra netleşir.",
      ],
      [
        "Stil Asansör’ün kaç yıllık sektör ve saha tecrübesi vardır?",
        "1972'den bugüne uzanan 50+ yıllık marka geçmişiyle Stil Asansör, Adana ve çevre illerde 300+ referans proje ve yılda 4500+ periyodik bakım & teknik kontrol operasyonu sunmaktadır.",
      ],
      [
        "Hastaneler, okullar ve oteller için özel bakım sözleşmesi farkı nedir?",
        "Kamu binaları, eğitim kurumları (ör. Adana Bilim ve Teknoloji Ünv.) ve sağlık kuruluşlarında yüksek trafik yoğunluğu nedeniyle yedek parça önceliği ve kesintisiz öncelikli acil ekip garantisi sağlanır.",
      ],
      [
        "Kuyu dibi su basması asansöre zarar verir mi? Nasıl önlenir?",
        "Yağmur veya gider sızıntısı kuyu dibi elektrik kontaklarını ve halat/tampon mekanizmasını çürütür. Montaj öncesi su yalıtımı (kristalize izolasyon) ve gerekirse otomatik dalgıç pompa yuvası planlanması sağlanır.",
      ],
      [
        "Asansörlerin ortalama ekonomik ömrü kaç yıldır?",
        "Doğru aylık koruyucu bakım ve 12–15 yılda bir yapılan elektronik pano/halat modernizasyonlarıyla kaliteli bir çelik ve mekanik tesisat 25–30 yılı aşkın süre güvenle hizmet verir.",
      ],
    ],
  },
];

function buildGeoQuestions(): GeoQuestionEntry[] {
  const list: GeoQuestionEntry[] = [];
  let idx = 1;
  for (const grp of Q_GROUPS) {
    for (const [q, a, url, label] of grp.items) {
      list.push({
        id: `GEO-${String(idx++).padStart(3, "0")}`,
        category: grp.category,
        question: q,
        answer: a,
        targetUrl: url || grp.defaultUrl,
        targetLabel: label || grp.defaultLabel,
      });
    }
  }
  return list;
}

export const GEO_QUESTIONS_DATABASE: GeoQuestionEntry[] = buildGeoQuestions();
export const GEO_QUESTION_CATEGORIES: GeoQuestionCategory[] = Q_GROUPS.map((g) => g.category);
