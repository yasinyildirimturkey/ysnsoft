export interface ProductMetric {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  tagline: string;
  category: 'legal' | 'cad' | 'saas' | 'ecommerce' | 'tourism';
  categoryLabel: string;
  badge: string;
  shortDesc: string;
  longDesc: string;
  metrics: ProductMetric[];
  features: string[];
  techStack: string[];
  accentColor: string;
  previewType: 'legal' | 'cad' | 'portal' | 'ecommerce' | 'food' | 'tourism';
  liveUrl: string;
  displayDomain: string;
  secondaryUrl?: string;
  secondaryDomain?: string;
  realCodePath?: string;
  /** Varsa "Detayları Gör" bu adrese gider (ürünün kendi tanıtım sayfası). */
  infoUrl?: string;
  /** Gerçek bir müşteri sitesi değil, denenebilir örnek kurulum. "Canlı siteler" bölümünde listelenmez. */
  isDemo?: boolean;
  /** Alan adı şu an yanıt vermiyor (kontrol tarihi). Kayıt korunur ama canlı projeler, sayılar ve site haritasında gösterilmez; site geri gelince bu alanı silin. */
  offlineSince?: string;
  /** Eskiden ölçülmeyen "kullanıcı/uptime/ciro" rakamları vardı; kaldırıldı. Eski kayıtlarla uyum için isteğe bağlı. */
  liveStats?: {
    users?: string;
    uptime?: string;
    processedVolume?: string;
    speed?: string;
  };
}

export const PRODUCTS: Product[] = [
  {
    id: 'kglex-hukuk',
    name: 'KGLEX LegalTech AI',
    tagline: 'UYAP Robotu, Dava & İcra Takibi ve Yapay Zeka Hukuk Asistanı',
    category: 'legal',
    categoryLabel: 'Hukuk Teknolojileri',
    badge: 'Canlıda Yayında',
    shortDesc: 'UYAP otomasyonu, icra ve dava takibi, müvekkil portalı, arabuluculuk ve hukuk bürosu muhasebesini tek çatı altında toplayan yeni nesil LegalTech SaaS ekosistemi.',
    longDesc: 'KGLEX, avukatlar ve kurumsal hukuk departmanları için UYAP sorgulamalarını otomatikleştiren, duruşma ve tebligatları takip eden, yapay zekâyla mevzuat ve içtihat taraması yapan entegre bir hukuk yönetim platformudur. Web arayüzü, mobil uygulama ve büro bilgisayarında çalışan robotla kullanılır.',
    metrics: [
      { label: 'Kullanıcı', value: 'Hukuk büroları' },
      { label: 'Kapsam', value: 'Dava & icra takibi' },
      { label: 'Erişim', value: 'Web tarayıcısı' }
    ],
    features: [
      'Otonom UYAP Robotu ile Anlık Evrak, Tebligat & Dosya Taraması',
      'İcra & Dava Yönetimi, Süreli Duruşma Ajandası & SMS/E-Posta Hatırlatma',
      'Müvekkil Portalı ile Güvenli Dosya Paylaşımı & Sanal POS Tahsilat',
      'Arabuluculuk & Tevkil Ağı Entegrasyonu, KEP & Mobil E-İmza Desteği'
    ],
    techStack: ['Next.js 16', 'React 19', 'Node.js', 'Playwright Robot', 'MySQL / Prisma', 'Tailwind v4'],
    accentColor: '#0071E3',
    previewType: 'legal',
    liveUrl: 'https://www.kglex.com',
    displayDomain: 'kglex.com',
    realCodePath: 'D:\\hukuk\\kglex'
  },
  {
    id: 'hgavukatlik',
    name: 'HG Hukuk Gündem',
    tagline: 'Hukuk Haberleri, Resmî Gazete Bülteni ve Hukuk Yazılımları Rehberi',
    category: 'legal',
    categoryLabel: 'Hukuk İçerik Sitesi',
    badge: 'KGLEX ile bağlantılı',
    shortDesc: 'Avukatlar için güncel hukuk haberleri, Resmî Gazete bülteni, hesaplama araçları ve dilekçe şablonları yayınlayan içerik sitesi. Site YSNSOFT tarafından geliştirilir; içerikte yer alan KGLEX de YSNSOFT ürünüdür ve bu ilişki sitede açıkça belirtilir.',
    longDesc: 'HG Hukuk Gündem, hgavukatlik.com adresinde yayınlanan Next.js tabanlı bir hukuk içerik sitesidir: haberler, Resmî Gazete ve Yargıtay özetleri, hesaplama araçları, dilekçe şablonları ve büro yazılımı seçimi için rehberler içerir. KGLEX’in geliştiricisi olan YSNSOFT tarafından geliştirildiği için her sayfada bağlantı açıklaması gösterilir.',
    metrics: [
      { label: 'Tür', value: 'Hukuk içerik sitesi' },
      { label: 'İçerik', value: 'Haber & rehber' },
      { label: 'Bağlantı', value: 'KGLEX (YSNSOFT)' }
    ],
    features: [
      'Hukuk Haberleri ve Resmî Gazete Bülteni',
      'Hesaplama Araçları ve Dilekçe Şablonları',
      'Büro Yazılımı Seçimi için Rehberler',
      'Her Sayfada KGLEX / YSNSOFT Bağlantı Açıklaması'
    ],
    techStack: ['Next.js 16', 'React 19', 'Tailwind CSS', 'TypeScript'],
    accentColor: '#0284C7',
    previewType: 'legal',
    liveUrl: 'https://www.hgavukatlik.com',
    displayDomain: 'hgavukatlik.com',
    realCodePath: 'D:\\hukuk\\hg-medya'
  },
  {
    id: 'acikellaw',
    name: 'Açıkel Law & Danışmanlık',
    tagline: 'Uluslararası Ticaret & Tahkim Hukuk Bürosu Web Portalı',
    category: 'legal',
    categoryLabel: 'Hukuk Portalları',
    badge: 'Canlıda Yayında',
    shortDesc: 'Uluslararası tahkim, yabancılar hukuku ve kurumsal danışmanlık hizmetleri sunan prestijli hukuk ofisi portali.',
    longDesc: 'Açıkel Hukuk için geliştirilmiş bu altyapı; arama motoru uyumlu Türkçe sayfalar, online randevu takvimi ve müvekkil evrak paylaşım alanı içerir.',
    metrics: [
      { label: 'Tür', value: 'Hukuk bürosu sitesi' },
      { label: 'Dil', value: 'Türkçe' },
      { label: 'Alan', value: 'Ticaret & tahkim' }
    ],
    features: [
      'Kurumsal Hukuk Departmanı Tanıtımı ve Makaleler',
      'Müvekkil İletişim & Online Danışmanlık Randevu Formu',
      'Mobil Uyumlu Modern Cupertino UI Tasarımı',
      'SSL & KVKK Uyumlu İletişim Kanalları'
    ],
    techStack: ['Next.js 16', 'React 19', 'Tailwind CSS', 'TypeScript'],
    accentColor: '#1E40AF',
    previewType: 'legal',
    liveUrl: 'https://www.acikellaw.com',
    displayDomain: 'acikellaw.com',
    realCodePath: 'D:\\hukuk\\acikel\\law_front'
  },
  {
    id: 'haritaplan-geoplan',
    name: 'HaritaPlan / GeoPlan',
    tagline: '3D Harita Stüdyosu, İmar Planlama & CBS Mühendislik SaaS',
    category: 'cad',
    categoryLabel: 'Harita & CBS',
    badge: '3D Three.js Destekli',
    shortDesc: '3194 Sayılı Kanun Md. 18 DOP hesabı, ifraz, tevhid, kamulaştırma, plankote ve 3D bina gabarisi üreten, tarayıcıda çalışan bulut harita mühendisliği platformu.',
    longDesc: 'Harita mühendisleri, şehir plancıları ve belediyeler için tasarlanmış HaritaPlan; Netcad (.ncn) ve AutoCAD (.dxf) dosyalarını doğrudan tarayıcıda okuyup işleyen, tapu harçlarını hesaplayan ve resmi dağıtım cetvellerini tek tıkla üreten profesyonel bir CBS ekosistemidir.',
    metrics: [
      { label: 'Konu', value: 'İmar uygulaması' },
      { label: 'Dosya', value: 'Netcad & DXF' },
      { label: 'Görünüm', value: 'Tarayıcıda 3D' }
    ],
    features: [
      '3194 Md. 18 Arazi Düzenlemesi ve Otomatik Düzenleme Ortaklık Payı (DOP)',
      '3D Harita Stüdyosu ile Bina Gabarisi, Güneş-Gölge Analizi ve Enine Kesit',
      'Netcad (.NCN) ve AutoCAD (.DXF) Çift Yönlü Dosya Dönüştürme',
      'Kamulaştırma, Kentsel Dönüşüm (%50+1 Protokolü) ve HKMO Antetli Teklif'
    ],
    techStack: ['Next.js 15', 'Three.js 3D', 'Leaflet CBS', 'TypeScript', 'Node.js'],
    accentColor: '#10B981',
    previewType: 'cad',
    liveUrl: 'https://www.haritaplan.com',
    displayDomain: 'haritaplan.com',
    realCodePath: 'D:\\harita'
  },
  {
    id: 'panelde-saas',
    name: 'Panelde Multi-Tenant SaaS',
    tagline: 'Gelişmiş Çok Kiracılı Emlak, İlan & Kurumsal Yönetim Portalı',
    category: 'saas',
    categoryLabel: 'Yönetim Portalları',
    badge: 'Multi-Tenant Mimari',
    shortDesc: 'Birbirinden bağımsız ofis ve acentelerin tek altyapıdan yönetildiği; ilan portalları, CRM, müşteri talep eşleme ve muhasebe platformu.',
    longDesc: 'Panelde; Express 4 API, Next.js App Router ve React Native mobil altyapısıyla çalışan çok kiracılı (multi-tenant) bir kurumsal platformdur. Soket tabanlı gerçek zamanlı mesajlaşma, MariaDB/Sequelize veri mimarisi ve IIS (iisnode) üzerinde çalışan sunucu katmanı içerir.',
    metrics: [
      { label: 'Kullanıcı', value: 'Emlak ofisleri' },
      { label: 'Yapı', value: 'Çok kiracılı' },
      { label: 'Kapsam', value: 'İlan & ofis yönetimi' }
    ],
    features: [
      'Çok Kiracılı (Multi-Tenant) İlan, Portföy ve Şube Yönetim Konsolu',
      'Akıllı Müşteri Talep & Gayrimenkul Eşleştirme Algoritması',
      'Entegre Sanal POS, Tahsilat, Cari Takip ve Otomatik E-Fatura',
      'Web, Mobil (Expo / React Native) ve RESTful API Tam Senkronizasyonu'
    ],
    techStack: ['Next.js', 'Express 4', 'Socket.IO', 'MariaDB', 'React Native / Expo'],
    accentColor: '#8B5CF6',
    previewType: 'portal',
    liveUrl: 'https://www.panelde.com',
    displayDomain: 'panelde.com',
    realCodePath: 'D:\\panelde'
  },
  {
    id: 'samatya-mezecisi',
    name: 'Tarihi Samatya Mezecisi',
    tagline: 'B2B & B2C Gurme Gıda E-Ticaret, QR Menü & Sipariş Platformu',
    category: 'ecommerce',
    categoryLabel: 'Gıda & Restoran SaaS',
    badge: 'B2B + B2C + QR',
    shortDesc: 'Gurme meze satışını (toptan ve bireysel), QR menüyü, online siparişi ve sipariş takibini işletmenin kendi alan adında birleştiren e-ticaret ve restoran platformu.',
    longDesc: 'Tarihi Samatya Mezecisi için özel geliştirilen platform; Playwright ile uçtan uca test edilmiş, Google ile girişli, QR menü, online sipariş, sesli uyarılı mutfak sipariş ekranı ve sipariş takibi sunan Next.js 16 e-ticaret sistemidir.',
    metrics: [
      { label: 'Satış', value: 'B2B + B2C' },
      { label: 'Menü', value: 'QR menü' },
      { label: 'Sipariş', value: 'Online sipariş' }
    ],
    features: [
      'B2B Restoran/Otel Toptan Tedarik & B2C Bireysel Gurme Satış Modülü',
      'Masadaki QR Kodla Açılan Menü ve Sesli Uyarılı Mutfak Sipariş Ekranı',
      'Ürün, Kategori ve Stok Yönetimi; Müşteri için Sipariş Takip Sayfası',
      'Google ile Tek Tıkla Giriş & Sanal POS ile Online Ödeme'
    ],
    techStack: ['Next.js 16', 'React 19', 'QR Engine', 'Google OAuth', 'Tailwind'],
    accentColor: '#F59E0B',
    previewType: 'food',
    liveUrl: 'https://www.tarihisamatyamezecisi.com',
    displayDomain: 'tarihisamatyamezecisi.com',
    realCodePath: 'D:\\samatya'
  },
  {
    id: 'flamantyou-kozmetik',
    name: 'Flamantyou Kozmetik & Beauty',
    tagline: 'Cilt Analizi ve Yapay Zekâ Danışmanı, B2B Bayi & Influencer E-Ticaret',
    category: 'ecommerce',
    categoryLabel: 'E-Ticaret & AI',
    badge: 'Cilt Analizi & AI Danışman',
    shortDesc: 'Yüklenen fotoğraf ve kısa anketle cilde uygun ürünleri öneren cilt analizi aracı, yapay zekâ danışman sohbeti, bayi iskonto matrisi ve influencer affiliate ağı barındıran kozmetik e-ticaret sistemi.',
    longDesc: 'Flamantyou projesi; Next.js, Express, Prisma ORM ve mobil uygulamayı kapsayan, bir kozmetik markası için geliştirilmiş uçtan uca bir e-ticaret sistemidir. Cilt günlüğü takibi, bayi fiyatlandırması ve kargo entegrasyonu sunar.',
    metrics: [
      { label: 'Tür', value: 'E-ticaret' },
      { label: 'Özellik', value: 'Cilt analizi & AI danışman' },
      { label: 'Kanal', value: 'Bayi & influencer' }
    ],
    features: [
      'Fotoğraf Yükleme ve Kısa Anketle Cilt Analizi, Kişiye Uygun Ürün Önerisi ve Yapay Zekâ Danışman Sohbeti',
      'Influencer Özel Link & Komisyon Takip Sistemi (Affiliate)',
      'B2B Kurumsal Bayi İskonto & Taksitli Sanal POS Portalı',
      'Yurtiçi Kargo Entegrasyonu, Kargo Takip Bağlantısı ve SMS Bildirimi'
    ],
    techStack: ['Next.js', 'Express', 'Prisma ORM', 'MySQL', 'Tailwind'],
    accentColor: '#EC4899',
    previewType: 'ecommerce',
    liveUrl: 'https://www.flamantyou.com',
    displayDomain: 'flamantyou.com',
    realCodePath: 'D:\\kozmetik'
  },
  {
    id: 'bodrum-luxury',
    name: 'Dolphin & ARM Bodrum Luxury',
    tagline: 'Bodrum Villa ve Yat Kiralama, Transfer Rezervasyon Sitesi',
    category: 'tourism',
    categoryLabel: 'Turizm & Rezervasyon',
    badge: 'Çok Dilli Rezervasyon',
    shortDesc: 'Bodrum’da villa kiralama, yat kiralama ve transfer taleplerini tek yerde toplayan çok dilli rezervasyon sitesi.',
    longDesc: 'Bodrum’daki villa kiralama, yat kiralama ve transfer hizmetleri için geliştirilen çok dilli rezervasyon sitesidir.',
    metrics: [
      { label: 'Tür', value: 'Villa & yat kiralama' },
      { label: 'Hizmet', value: 'Transfer' },
      { label: 'Bölge', value: 'Bodrum' }
    ],
    features: [
      'Villa Kiralama',
      'Yat Kiralama',
      'Transfer Rezervasyon Talebi',
      'Çok Dilli Arayüz'
    ],
    techStack: ['Çok dilli web sitesi'],
    accentColor: '#0284C7',
    previewType: 'tourism',
    liveUrl: 'https://www.dolphinbodrum.com',
    offlineSince: '2026-12-22',
    displayDomain: 'dolphinbodrum.com',
    realCodePath: 'D:\\web\\2026yy'
  },
  {
    id: 'dmyacht',
    name: 'DMyacht',
    tagline: 'Yat Kiralama, Gulet ve Tekne Turu Pazaryeri',
    category: 'tourism',
    categoryLabel: 'Turizm & Pazaryeri',
    badge: '6 Dilde Rezervasyon',
    shortDesc: 'Bodrum, Göcek, Fethiye ve Marmaris’te saatlik, günlük ve haftalık yat kiralama, gulet ile mavi tur ve günlük tekne turlarını tek yerde toplayan tekne kiralama platformu.',
    longDesc: 'DMyacht; tekne firmalarının ilanlarını yayınladığı, misafirlerin müsaitliğe bakıp çevrim içi rezervasyon yaptığı bir pazaryeridir. Misafir rotasını ve bütçesini yazar, bölgedeki firmalar teklif gönderir. Harita üzerinden arama, denizde hava durumu (rüzgâr, yağmur, dalga), firma yönetim paneli ve Türkçe, İngilizce, Almanca, Rusça, Arapça arayüz içerir.',
    metrics: [
      { label: 'Tür', value: 'Tekne kiralama pazaryeri' },
      { label: 'Diller', value: 'TR / EN / DE / RU / AR / FR' },
      { label: 'Bölge', value: 'Ege & Akdeniz' }
    ],
    features: [
      'Saatlik, Günlük ve Haftalık Kiralama, Mavi Tur ve Günlük Tekne Turu İlanları',
      '“Rotanı Yaz, Firmalar Teklif Versin” Ters Pazaryeri Akışı',
      'Harita Üzerinden Arama ve Denizde Hava Durumu (Rüzgâr, Yağmur, Dalga)',
      'Firma Paneli, 3D Secure Ödeme ve Dijital Biniş Kartı'
    ],
    techStack: ['Next.js', 'React', 'Harita Entegrasyonu', '3D Secure Ödeme', '5 Dil (RTL dahil)'],
    accentColor: '#0EA5E9',
    previewType: 'tourism',
    liveUrl: 'https://dmyacht.com',
    displayDomain: 'dmyacht.com'
  },
  {
    id: 'kenangumusten',
    name: 'Av. Kenan Gümüşten',
    tagline: 'Hukuk ve Danışmanlık Bürosu Web Sitesi, Müvekkil Portalı',
    category: 'legal',
    categoryLabel: 'Hukuk Portalları',
    badge: 'Çok Dilli (TR/EN/DE/RU/AR)',
    shortDesc: 'İstanbul’da ticaret ve şirketler, icra-iflas, iş, gayrimenkul, sözleşmeler ve ceza hukuku alanlarında çalışan avukatlık bürosu için beş dilli kurumsal site ve müvekkil portalı.',
    longDesc: 'Av. Kenan Gümüşten Hukuk ve Danışmanlık için geliştirilen site; uzmanlık alanları, kurumsal danışmanlık modeli, çalışma süreci ve sık sorulan sorular bölümlerini Türkçe, İngilizce, Almanca, Rusça ve Arapça sunar. Müvekkiller portala giriş yapabilir, ziyaretçiler danışmanlık talep formuyla görüşme isteyebilir.',
    metrics: [
      { label: 'Tür', value: 'Hukuk bürosu sitesi' },
      { label: 'Diller', value: 'TR / EN / DE / RU / AR' },
      { label: 'Bölüm', value: 'Müvekkil portalı' }
    ],
    features: [
      'TR, EN, DE, RU ve AR Beş Dilli Kurumsal Sayfalar (Arapça Sağdan Sola)',
      'Müvekkil Portalı Girişi',
      'Danışmanlık Talep Formu ve Görüşme Planlama',
      'Uzmanlık Alanları, Çalışma Süreci ve Sık Sorulan Sorular Bölümleri'
    ],
    techStack: ['Next.js', 'React', 'Tailwind CSS', '5 Dil (RTL dahil)'],
    accentColor: '#14284B',
    previewType: 'legal',
    liveUrl: 'https://www.kenangumusten.com',
    displayDomain: 'kenangumusten.com'
  },
  {
    // Örnek kurulum: Pati Koy kurgusal bir oteldir, müşteri sitesi değildir. Rozet ve metinler bunu söyler.
    id: 'otel-asistani',
    name: 'Otel Asistanı',
    tagline: 'Otel Web Sitesi ve WhatsApp için 7/24 Yapay Zekâ Resepsiyon',
    category: 'tourism',
    categoryLabel: 'Turizm & Rezervasyon',
    badge: 'Canlı Demo',
    shortDesc: 'Misafirin sorularını kendi dilinde yanıtlayan, fiyat ve müsaitliği rezervasyon sisteminden alan ve rezervasyon sayfasına yönlendiren asistan. Kurgusal bir örnek otel üzerinde hemen deneyebilirsiniz.',
    longDesc: 'Otel Asistanı, otelin onayladığı bilgi bankasından cevap verir; fiyat ve müsaitliği kendisi üretmez, rezervasyon sisteminden aktarır. Rezervasyon oluşturmaz ve kart bilgisi istemez; misafiri otelin kendi rezervasyon sayfasına yönlendirir, cevaplayamadığı talebi açık rızayla ekibe iletir. Demo, kurgusal Pati Koy oteli ve örnek fiyat verisiyle çalışır.',
    metrics: [
      { label: 'Tür', value: 'Misafir asistanı' },
      { label: 'Kanal', value: 'Web & WhatsApp' },
      { label: 'Diller', value: 'TR / EN / DE / RU / AR' }
    ],
    features: [
      'Tarih ve Kişi Sayısına Göre Canlı Fiyat, Fotoğraflı Oda Kartları',
      'Yalnız Otelin Bilgi Bankasından Cevap; Bilmediğini Ekibe Devreder',
      'Mevcut Siteye Tek Satır Kodla Eklenir, 5 Dilde Arayüz',
      'Yönetim Paneli: Sohbetler, Cevaplanamayan Sorular, Haftalık Rapor'
    ],
    techStack: ['Node.js', 'TypeScript', 'Claude API', 'SQLite'],
    accentColor: '#0F6E6E',
    previewType: 'tourism',
    liveUrl: 'https://patiotel.ysnsoft.com',
    displayDomain: 'patiotel.ysnsoft.com',
    infoUrl: 'https://patiotel.ysnsoft.com/oteller-icin',
    isDemo: true
  }
];

/** Gerçek alan adında yayında olan müşteri/ürün projeleri (örnek kurulumlar hariç): proje sayfaları, sitemap, llms.txt */
/** Canlı projeler listesinde gösterilir mi: örnek kurulum değil ve alan adı şu an erişilebilir */
export const isListed = (p: Pick<Product, 'isDemo' | 'offlineSince'>) => !p.isDemo && !p.offlineSince;

export const PORTFOLIO = PRODUCTS.filter(isListed);
export const getProduct = (id: string) => PORTFOLIO.find((p) => p.id === id);

// Eskiden burada gerçek kişilere ait OLMAYAN alıntılar ve sonuç rakamları vardı (2026-11-18 kaldırıldı).
// Yalnız müşterinin yazılı izniyle alınmış gerçek yorumlar eklenmeli.
export const CLIENT_TESTIMONIALS: { name: string; role: string; company: string; comment: string; rating: number; result: string; siteUrl: string }[] = [];

export const TECH_STACK_ITEMS = [
  { name: 'Next.js 16 & 15', desc: 'App Router & Turbopack', category: 'Frontend' },
  { name: 'React 19', desc: 'Modern Bileşen Mimarisi', category: 'Frontend' },
  { name: 'Three.js 3D', desc: '3D Harita & Gabari Modelleme', category: 'CAD' },
  { name: 'Node.js UYAP Robotu', desc: 'Playwright Robot & OCR', category: 'Robotics' },
  { name: 'Node.js & Express 4', desc: 'Yüksek Hızlı API Katmanı', category: 'Backend' },
  { name: 'MySQL & MariaDB', desc: 'İlişkisel Veri Güvenliği', category: 'Database' },
  { name: 'Leaflet CBS', desc: 'Harita & Parsel Sorgulama', category: 'GIS' },
  { name: 'React Native / Expo', desc: 'iOS & Android Native Mobil', category: 'Mobile' },
];
