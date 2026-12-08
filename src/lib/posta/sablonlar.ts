/**
 * POSTA ŞABLON & ŞIK HTML E-POSTA MOTORU (İstemci + Sunucu ortak, saf modül).
 *
 * - 4 görsel tema: kurumsal (Apple/modern kart), koyu (premium koyu başlık), minimal (editöryel mektup), duz (klasik).
 * - Tüm kullanıcı metinleri HTML-kaçışlıdır; CTA bağlantısı yalnız http/https/mailto kabul eder.
 * - Gmail, Apple Mail, Outlook ve mobil istemciler için inline-CSS + tablo uyumlu HTML üretir.
 */
import type { PostaSablon, PostaTasarimTema } from '@/lib/posta/tipler';

export const TASARIM_TEMALARI: {
  id: PostaTasarimTema;
  ad: string;
  aciklama: string;
  onizlemeRenk: string;
}[] = [
  { id: 'kurumsal', ad: 'Kurumsal', aciklama: 'Modern kart, renkli üst şerit ve temiz imza', onizlemeRenk: '#0071E3' },
  { id: 'yanit', ad: 'Temiz Yanıt', aciklama: 'Yanıtlar için zarif marka şeridi, net alıntı ve imza', onizlemeRenk: '#0B815A' },
  { id: 'koyu', ad: 'Premium', aciklama: 'Koyu üst bantlı lansman ve teklif tasarımı', onizlemeRenk: '#1D1D1F' },
  { id: 'minimal', ad: 'Minimal', aciklama: 'Sade editöryel mektup ve zarif sol çizgi', onizlemeRenk: '#6E6E73' },
  { id: 'duz', ad: 'Düz metin', aciklama: 'Klasik çerçevesiz e-posta', onizlemeRenk: '#AEAEB2' },
];

export const HAZIR_SABLONLAR: PostaSablon[] = [
  {
    id: 'hazir-alindi',
    ad: 'Alındı & İnceliyoruz',
    kategori: 'Yanıt',
    tema: 'yanit',
    ustEtiket: '',
    konu: 'Talebiniz bize ulaştı',
    metin: `Merhaba {{ad}},

Mesajınız ve paylaştığınız detaylar için teşekkür ederiz. Ekibimiz konuyu incelemeye başladı.

> En geç bugün mesai bitimine kadar net dönüş ve sonraki adımları sizinle paylaşacağız.

Acil bir ek bilgi olursa bu e-postayı doğrudan yanıtlayabilirsiniz.

İyi çalışmalar dileriz.`,
    butonMetin: '',
    butonUrl: '',
    hazir: true,
  },
  {
    id: 'hazir-bilgi',
    ad: 'Kısa Bilgi & Netleştirme',
    kategori: 'Yanıt',
    tema: 'yanit',
    ustEtiket: '',
    konu: 'Süreci hızlandırmak için 2 kısa soru',
    metin: `Merhaba {{ad}},

Talebiniz için teşekkür ederiz. Size en doğru teklif ve takvimi hazırlayabilmemiz için aşağıdaki başlıkları netleştirebilir misiniz?

• Hedeflenen teslim tarihi veya öncelik sırası
• Varsa mevcut sistem / örnek bağlantı bilgileri

Kısa bir yanıtla paylaşmanız yeterli olacaktır; hemen ardından detaylı çalışmamızı iletelim.`,
    butonMetin: '',
    butonUrl: '',
    hazir: true,
  },
  {
    id: 'hazir-teklif',
    ad: 'Proje & Fiyat Teklifi',
    kategori: 'Satış',
    tema: 'kurumsal',
    ustEtiket: 'PROJE TEKLİFİ',
    konu: '{{hesap}} — Proje & Hizmet Teklifimiz',
    metin: `Merhaba {{ad}},

Görüşmemiz doğrultusunda projeniz için hazırladığımız kapsam, teslim takvimi ve bütçe özetimizi aşağıda paylaşıyoruz:

Kapsam: Modern, mobil uyumlu arayüz + yönetim paneli + SEO altyapısı
Tahmini Süre: 3–4 hafta (aşama aşama canlı önizleme ile)
Destek: Yayına alım sonrası 6 ay teknik bakım ve güvenlik güncellemeleri

> Detaylı teklif dosyasını inceledikten sonra sorularınız için bu e-postayı yanıtlayabilir veya kısa bir çevrimiçi görüşme planlayabiliriz.

İyi çalışmalar dileriz.`,
    butonMetin: 'Teklifi & Detayları İncele',
    butonUrl: '{{web}}',
    hazir: true,
  },
  {
    id: 'hazir-toplanti',
    ad: 'Toplantı & Demo Daveti',
    kategori: 'Görüşme',
    tema: 'yanit',
    ustEtiket: 'TOPLANTI DAVETİ',
    konu: 'Kısa Demo ve Değerlendirme Görüşmesi',
    metin: `Merhaba {{ad}},

Talebiniz üzerine sistemi canlı olarak incelemek ve ihtiyaçlarınızı netleştirmek için 20 dakikalık bir çevrimiçi görüşme planlamak isteriz.

Gündem: Mevcut ihtiyaç analizi, canlı demo ve yol haritası
Önerilen Zaman: Yarın 11:00 veya 15:00 (size uygun başka bir saat de olabilir)

Uygun olduğunuz zamanı bu e-postaya yanıt olarak iletebilirsiniz.`,
    butonMetin: 'Görüşme Saatini Onayla',
    butonUrl: '{{web}}',
    hazir: true,
  },
  {
    id: 'hazir-hosgeldin',
    ad: 'Yeni Müşteri Hoş Geldiniz',
    kategori: 'Müşteri',
    tema: 'koyu',
    ustEtiket: 'HOŞ GELDİNİZ',
    konu: '{{hesap}} ailesine hoş geldiniz!',
    metin: `Merhaba {{ad}},

Birlikte çalışmaya başladığımız için çok mutluyuz. Projenizin kurulum ve tasarım sürecini başlattık.

İlk adımlarımız:
• Proje çalışma alanınız ve iletişim kanallarınız oluşturuldu
• Tasarım ve teknik mimari taslağı 48 saat içinde paylaşılacak
• Tüm güncellemeleri tek panel üzerinden canlı takip edebileceksiniz

Herhangi bir sorunuzda doğrudan bu adresten bize ulaşabilirsiniz.`,
    butonMetin: 'Müşteri Portalına Git',
    butonUrl: '{{web}}',
    hazir: true,
  },
  {
    id: 'hazir-teslim',
    ad: 'Proje Güncelleme & Teslim',
    kategori: 'Proje',
    tema: 'kurumsal',
    ustEtiket: 'PROJE GÜNCELLEMESİ',
    konu: 'Projenizde Yeni Aşama Tamamlandı',
    metin: `Merhaba {{ad}},

Projenizin bu haftaki geliştirme aşamasını tamamladık ve test ortamında yayına aldık.

Tamamlanan başlıklar:
• Arayüz iyileştirmeleri ve mobil uyumluluk kontrolleri
• Performans ve güvenlik optimizasyonları
• Yönetim paneli yeni filtreleme ve raporlama özellikleri

Aşağıdaki bağlantıdan güncel sürümü inceleyip geri bildirimlerinizi bizimle paylaşabilirsiniz.`,
    butonMetin: 'Güncel Sürümü İncele',
    butonUrl: '{{web}}',
    hazir: true,
  },
  {
    id: 'hazir-duyuru',
    ad: 'Yeni Özellik & Lansman Duyurusu',
    kategori: 'Duyuru',
    tema: 'koyu',
    ustEtiket: 'YENİ SÜRÜM',
    konu: 'Yeni Özellikler Yayında — Daha Hızlı, Daha Akıllı',
    metin: `Merhaba {{ad}},

İş süreçlerinizi hızlandıracak yeni güncellememizi yayına aldık.

Öne çıkan yenilikler:
• Akıllı otomasyon ve kategori filtreleme
• Yenilenen modern arayüz ve anlık bildirimler
• Daha yüksek hız ve gelişmiş güvenlik katmanı

Yenilikleri hemen deneyimlemek için aşağıdaki bağlantıyı kullanabilirsiniz.`,
    butonMetin: 'Yenilikleri Keşfet',
    butonUrl: '{{web}}',
    hazir: true,
  },
  {
    id: 'hazir-fatura',
    ad: 'Fatura & Ödeme Bilgilendirme',
    kategori: 'Finans',
    tema: 'minimal',
    ustEtiket: 'FATURA BİLGİLENDİRME',
    konu: '{{tarih}} — Hizmet Faturası ve Ödeme Bilgileri',
    metin: `Sayın {{ad}},

İlgili döneme ait hizmet faturanız hazırlanarak ekte bilgilerinize sunulmuştur.

Belge Tarihi: {{tarih}}
Durum: Ekte PDF olarak iletilmiştir

> Ödeme vadesi veya dekont paylaşımı için bu e-postayı doğrudan yanıtlayabilirsiniz.

İş birliğiniz için teşekkür eder, iyi çalışmalar dileriz.`,
    butonMetin: '',
    butonUrl: '',
    hazir: true,
  },
  {
    id: 'hazir-takip',
    ad: 'Kısa Takip & Teşekkür',
    kategori: 'Yanıt',
    tema: 'yanit',
    ustEtiket: '',
    konu: 'Görüşmemiz hakkında kısa takip',
    metin: `Merhaba {{ad}},

Bugünkü güzel görüşmemiz için çok teşekkür ederiz. Konuştuğumuz maddeleri not aldık; eklemek veya netleştirmek istediğiniz bir nokta olursa dilediğiniz zaman yazabilirsiniz.

En kısa sürede tekrar görüşmek üzere,
İyi çalışmalar.`,
    butonMetin: '',
    butonUrl: '',
    hazir: true,
  },
];

function kacis(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function guvenliUrl(url?: string | null): string | null {
  const u = String(url || '').trim();
  if (!u) return null;
  if (/^(https?:\/\/|mailto:)/i.test(u)) return u;
  return null;
}

/** Şablon değişkenlerini doldurur: {{ad}}, {{hesap}}, {{tarih}}, {{web}} */
export function sablonDoldur(
  metin: string,
  degiskenler: { ad?: string; hesap?: string; tarih?: string; web?: string },
): string {
  const tarih =
    degiskenler.tarih ||
    new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  const ad = (degiskenler.ad || '').trim() || 'Değerli İş Ortağımız';
  const hesap = (degiskenler.hesap || '').trim() || 'YSNSOFT';
  const web = (degiskenler.web || '').trim() || 'https://ysnsoft.com';
  return metin
    .replace(/\{\{\s*ad\s*\}\}/gi, ad)
    .replace(/\{\{\s*hesap\s*\}\}/gi, hesap)
    .replace(/\{\{\s*tarih\s*\}\}/gi, tarih)
    .replace(/\{\{\s*web\s*\}\}/gi, web);
}

/** HTML-kaçışlı metinde **kalın** biçimlendirmesini güvenli şekilde uygular. */
function bicimliSatir(s: string): string {
  return kacis(s).replace(/\*\*([^*]+)\*\*/g, '<strong style="color:#1D1D1F;font-weight:600;">$1</strong>');
}

/** Yanıt metnini ana gövde ve alıntılanan eski ileti (--- ... yazdı: ---) olarak ayırır. */
function alintiAyir(metin: string): { ana: string; alinti: string } {
  const norm = metin.replace(/\r\n/g, '\n');
  const m = norm.match(/\n{1,3}(---\s*.+?\s*---[\s\S]*)$/);
  if (m && typeof m.index === 'number') {
    return { ana: norm.slice(0, m.index).trimEnd(), alinti: m[1].trim() };
  }
  return { ana: norm, alinti: '' };
}

/** Düz metni paragraflara, madde listelerine (• / -), bilgi kutularına (> ...) ve özet tablolarına (Anahtar: Değer) çevirir. */
function govdeBloklari(metin: string, vurguRenk: string): string {
  const satirlar = metin.replace(/\r\n/g, '\n').split('\n');
  const bloklar: string[] = [];
  let liste: string[] = [];
  let bilgi: string[] = [];
  let tablo: Array<[string, string]> = [];
  let paragraf: string[] = [];

  const listeKapat = () => {
    if (!liste.length) return;
    const maddeler = liste
      .map(
        (m) =>
          `<tr><td valign="top" style="padding:4px 10px 4px 0;color:${vurguRenk};font-size:15px;line-height:1.5;font-weight:700;">•</td><td style="padding:4px 0;color:#1D1D1F;font-size:14.5px;line-height:1.6;">${bicimliSatir(m)}</td></tr>`,
      )
      .join('');
    bloklar.push(
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:12px 0 16px;background:#F8F9FB;border-radius:12px;border:1px solid #ECEEF2;"><tr><td style="padding:12px 16px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${maddeler}</table></td></tr></table>`,
    );
    liste = [];
  };

  const bilgiKapat = () => {
    if (!bilgi.length) return;
    const icerik = bilgi.map(bicimliSatir).join('<br>');
    bloklar.push(
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:14px 0 16px;background:#F4F8FF;border-left:3.5px solid ${vurguRenk};border-radius:0 12px 12px 0;"><tr><td style="padding:12px 16px;color:#1D1D1F;font-size:14px;line-height:1.62;">${icerik}</td></tr></table>`,
    );
    bilgi = [];
  };

  const tabloKapat = () => {
    if (!tablo.length) return;
    if (tablo.length === 1) {
      paragraf.push(`${tablo[0][0]}: ${tablo[0][1]}`);
      tablo = [];
      return;
    }
    const satirHtml = tablo
      .map(
        ([k, v], idx) =>
          `<tr><td valign="top" width="34%" style="padding:8px 12px;${idx > 0 ? 'border-top:1px solid #ECEEF2;' : ''}color:#6E6E73;font-size:13px;font-weight:600;">${kacis(k)}</td><td valign="top" style="padding:8px 12px;${idx > 0 ? 'border-top:1px solid #ECEEF2;' : ''}color:#1D1D1F;font-size:13.5px;line-height:1.5;">${bicimliSatir(v)}</td></tr>`,
      )
      .join('');
    bloklar.push(
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:12px 0 16px;background:#FAFAFC;border-radius:12px;border:1px solid #ECEEF2;border-collapse:separate;">${satirHtml}</table>`,
    );
    tablo = [];
  };

  const paragrafKapat = () => {
    if (!paragraf.length) return;
    const icerik = paragraf.map(bicimliSatir).join('<br>');
    bloklar.push(`<p style="margin:0 0 14px;color:#2C2C2E;font-size:15px;line-height:1.68;">${icerik}</p>`);
    paragraf = [];
  };

  const hepsiniKapat = () => {
    listeKapat();
    bilgiKapat();
    tabloKapat();
    paragrafKapat();
  };

  for (const s of satirlar) {
    const t = s.trim();
    if (!t) {
      hepsiniKapat();
      continue;
    }
    const madde = t.match(/^(?:[•▪▸*]|\-\s+)\s*(.+)$/);
    const callout = t.match(/^>\s+(.+)$/);
    const kv = !madde && !callout ? t.match(/^([A-Za-zÇĞİÖŞÜçğıöşü0-9\s/&-]{2,28}):\s+(.+)$/) : null;
    if (madde) {
      bilgiKapat();
      tabloKapat();
      paragrafKapat();
      liste.push(madde[1].trim());
    } else if (callout) {
      listeKapat();
      tabloKapat();
      paragrafKapat();
      bilgi.push(callout[1].trim());
    } else if (kv && !/^https?$/i.test(kv[1].trim())) {
      listeKapat();
      bilgiKapat();
      paragrafKapat();
      tablo.push([kv[1].trim(), kv[2].trim()]);
    } else {
      listeKapat();
      bilgiKapat();
      tabloKapat();
      paragraf.push(s);
    }
  }
  hepsiniKapat();

  return bloklar.join('');
}

export interface HtmlRenderSecenekleri {
  tema: PostaTasarimTema;
  konu: string;
  metin: string;
  hesapEtiket: string;
  gonderenAd?: string | null;
  gonderenEmail: string;
  renk?: string;
  ustEtiket?: string | null;
  butonMetin?: string | null;
  butonUrl?: string | null;
  imza?: boolean;
  logoUrl?: string | null;
  imzaUnvan?: string | null;
  imzaTelefon?: string | null;
  imzaWeb?: string | null;
}

/** Seçilen temaya göre tüm e-posta istemcilerinde şık görünen inline-CSS HTML üretir. */
export function sablonHtmlUret(o: HtmlRenderSecenekleri): string {
  const vurgu = /^#[0-9a-f]{6}$/i.test(o.renk || '') ? o.renk! : '#0071E3';
  const marka = kacis(o.hesapEtiket || 'YSNSOFT');
  const gonderenAd = kacis((o.gonderenAd || o.hesapEtiket || '').trim());
  const gonderenEmail = kacis(o.gonderenEmail || '');
  const alan = o.gonderenEmail.includes('@') ? o.gonderenEmail.split('@')[1] : '';
  const konu = kacis(o.konu || '');
  const ustEtiket = kacis((o.ustEtiket || '').trim());
  const butonMetin = kacis((o.butonMetin || '').trim());
  const butonUrl = guvenliUrl(o.butonUrl);
  const logoUrl = guvenliUrl(o.logoUrl);
  const imzaUnvan = kacis((o.imzaUnvan || '').trim());
  const imzaTelefon = kacis((o.imzaTelefon || '').trim());
  const imzaWebUrl = guvenliUrl(o.imzaWeb) || (alan ? `https://${alan}` : null);
  const imzaWebMetin = imzaWebUrl ? kacis(imzaWebUrl.replace(/^https?:\/\//i, '').replace(/\/$/, '')) : '';
  const markaBaslik = logoUrl
    ? `<img src="${kacis(logoUrl)}" alt="${marka}" height="28" style="display:block;height:28px;max-width:160px;object-fit:contain;border:0;" />`
    : marka;

  if (o.tema === 'duz') {
    const htmlSatirlar = kacis(o.metin).replace(/\r?\n/g, '<br>');
    const imzaHtml = o.imza
      ? `<div style="margin-top:20px;padding-top:12px;border-top:1px solid #E5E5EA;color:#6E6E73;font-size:13px;line-height:1.5;"><strong style="color:#1D1D1F;">${gonderenAd || marka}</strong><br>${gonderenEmail}${alan ? ` · ${kacis(alan)}` : ''}</div>`
      : '';
    return `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.65;color:#1D1D1F;">${htmlSatirlar}${imzaHtml}</div>`;
  }

  const { ana, alinti } = alintiAyir(o.metin);
  const govde = govdeBloklari(ana, vurgu);
  const alintiHtml = alinti
    ? `<div style="margin-top:24px;padding:12px 16px;border-left:2.5px solid #D1D1D6;background:#FAFAFC;border-radius:0 10px 10px 0;color:#6E6E73;font-size:12.5px;line-height:1.55;">${kacis(alinti).replace(/\n/g, '<br>')}</div>`
    : '';
  const ctaHtml =
    butonMetin && butonUrl
      ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 8px;"><tr><td align="center" bgcolor="${vurgu}" style="border-radius:999px;"><a href="${kacis(butonUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 26px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:14px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:999px;">${butonMetin} &rarr;</a></td></tr></table>`
      : '';

  const imzaHtml = o.imza
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;border-top:1px solid #ECEEF2;"><tr>
        ${logoUrl ? `<td width="48" valign="top" style="padding-top:18px;padding-right:12px;"><img src="${kacis(logoUrl)}" alt="${marka}" width="40" style="display:block;width:40px;height:40px;object-fit:contain;border-radius:10px;border:1px solid #ECEEF2;" /></td>` : ''}
        <td valign="top" style="padding-top:18px;">
          <div style="font-size:14px;font-weight:700;color:#1D1D1F;">${gonderenAd || marka}</div>
          ${imzaUnvan ? `<div style="font-size:12.5px;color:#515154;margin-top:2px;">${imzaUnvan} · ${marka}</div>` : `<div style="font-size:12.5px;color:#515154;margin-top:2px;">${marka}</div>`}
          <div style="font-size:12px;color:#6E6E73;margin-top:4px;">
            <a href="mailto:${gonderenEmail}" style="color:${vurgu};text-decoration:none;">${gonderenEmail}</a>
            ${imzaTelefon ? ` &nbsp;·&nbsp; <a href="tel:${imzaTelefon.replace(/[^\d+]/g, '')}" style="color:#515154;text-decoration:none;">${imzaTelefon}</a>` : ''}
            ${imzaWebUrl ? ` &nbsp;·&nbsp; <a href="${kacis(imzaWebUrl)}" style="color:#515154;text-decoration:none;">${imzaWebMetin}</a>` : ''}
          </div>
        </td>
      </tr></table>`
    : '';

  if (o.tema === 'yanit') {
    return `<!doctype html><html><body style="margin:0;padding:20px 14px;background:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;">
        <tr><td style="padding-bottom:14px;border-bottom:2px solid ${vurgu};">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td style="font-size:14px;font-weight:700;color:#1D1D1F;letter-spacing:-0.01em;">${markaBaslik}</td>
              ${ustEtiket ? `<td align="right"><span style="display:inline-block;padding:3px 9px;border-radius:999px;background:#F2F6FF;color:${vurgu};font-size:10px;font-weight:700;letter-spacing:0.06em;">${ustEtiket}</span></td>` : ''}
            </tr>
          </table>
        </td></tr>
        <tr><td style="padding-top:18px;">
          ${govde}
          ${ctaHtml}
          ${imzaHtml}
          ${alintiHtml}
        </td></tr>
      </table>
    </body></html>`;
  }

  if (o.tema === 'minimal') {
    return `<!doctype html><html><body style="margin:0;padding:24px 16px;background:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;">
        <tr><td style="border-left:3px solid ${vurgu};padding-left:20px;">
          ${ustEtiket ? `<div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:${vurgu};text-transform:uppercase;margin-bottom:6px;">${ustEtiket}</div>` : ''}
          ${konu ? `<h1 style="margin:0 0 18px;font-size:21px;line-height:1.3;font-weight:700;color:#1D1D1F;letter-spacing:-0.01em;">${konu}</h1>` : ''}
          ${govde}
          ${ctaHtml}
          ${imzaHtml}
          ${alintiHtml}
        </td></tr>
      </table>
    </body></html>`;
  }

  if (o.tema === 'koyu') {
    return `<!doctype html><html><body style="margin:0;padding:28px 12px;background:#F2F3F7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;margin:0 auto;background:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #E5E7EB;">
        <tr><td style="background:#14161D;padding:28px 32px 24px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td style="font-size:14px;font-weight:700;color:#FFFFFF;letter-spacing:-0.01em;">${markaBaslik}</td>
              ${ustEtiket ? `<td align="right"><span style="display:inline-block;padding:4px 10px;border-radius:999px;background:${vurgu};color:#FFFFFF;font-size:10.5px;font-weight:700;letter-spacing:0.06em;">${ustEtiket}</span></td>` : ''}
            </tr>
          </table>
          ${konu ? `<h1 style="margin:18px 0 0;font-size:22px;line-height:1.32;font-weight:700;color:#FFFFFF;letter-spacing:-0.015em;">${konu}</h1>` : ''}
        </td></tr>
        <tr><td style="padding:28px 32px 26px;">
          ${govde}
          ${ctaHtml}
          ${imzaHtml}
          ${alintiHtml}
        </td></tr>
        <tr><td style="background:#F8F9FB;padding:14px 32px;border-top:1px solid #ECEEF2;font-size:11.5px;color:#8E8E93;text-align:center;">
          ${marka} · ${gonderenEmail}
        </td></tr>
      </table>
    </body></html>`;
  }

  // Varsayılan: 'kurumsal' (Apple-inspired modern kart)
  return `<!doctype html><html><body style="margin:0;padding:28px 12px;background:#F5F5F7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;margin:0 auto;background:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #E5E5EA;">
      <tr><td style="height:5px;background:${vurgu};font-size:0;line-height:0;">&nbsp;</td></tr>
      <tr><td style="padding:26px 32px 10px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="font-size:15px;font-weight:700;color:#1D1D1F;letter-spacing:-0.01em;">${markaBaslik}</td>
            ${ustEtiket ? `<td align="right"><span style="display:inline-block;padding:4px 10px;border-radius:999px;background:#F2F6FF;color:${vurgu};font-size:10.5px;font-weight:700;letter-spacing:0.06em;">${ustEtiket}</span></td>` : ''}
          </tr>
        </table>
        ${konu ? `<h1 style="margin:18px 0 6px;font-size:21px;line-height:1.32;font-weight:700;color:#1D1D1F;letter-spacing:-0.015em;">${konu}</h1>` : ''}
      </td></tr>
      <tr><td style="padding:10px 32px 26px;">
        ${govde}
        ${ctaHtml}
        ${imzaHtml}
        ${alintiHtml}
      </td></tr>
      <tr><td style="background:#FAFAFC;padding:14px 32px;border-top:1px solid #ECEEF2;font-size:11.5px;color:#8E8E93;text-align:center;">
        Bu ileti ${marka} (${gonderenEmail}) tarafından gönderilmiştir.
      </td></tr>
    </table>
  </body></html>`;
}
