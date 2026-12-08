/**
 * Posta Merkezi duman testi (ağsız). Gerçek posta sunucusuna BAĞLANMAZ.
 *
 *   node --experimental-strip-types --no-warnings scripts/posta-duman.mjs
 *
 * Senkronun kullandığı aynı yol sınanır: ham .eml → iletiIceAl (ayrıştır → HTML temizle → ekleri diske yaz → depoya yaz)
 * → liste/okuma → gösterim HTML'i. Geçici bir klasörde çalışır (POSTA_VERI_DIZINI); data/posta'ya veri düşmez.
 * TypeScript kaynakları Node'un tür ayıklamasıyla yüklenir; "@/..." takma adı ve uzantısız göreli yollar aşağıdaki
 * küçük çözümleme kancasıyla çözülür.
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const kanca = `
const KOK = ${JSON.stringify(pathToFileURL(KOK + path.sep).href)};
export async function resolve(spec, ctx, next) {
  if (spec.startsWith('@/')) spec = new URL('src/' + spec.slice(2), KOK).href;
  try { return await next(spec, ctx); } catch (e) {
    if ((spec.startsWith('.') || spec.startsWith('file:')) && !/\\.[cm]?[jt]s$/.test(spec)) return next(spec + '.ts', ctx);
    throw e;
  }
}`;
register(`data:text/javascript,${encodeURIComponent(kanca)}`);

// Ortam: geçici veri klasörü, rastgele anahtar, dışa bağlantı kilidi KAPALI kalır
const GECICI = fs.mkdtempSync(path.join(os.tmpdir(), 'posta-duman-'));
process.env.POSTA_VERI_DIZINI = path.join(GECICI, 'posta');
process.env.POSTA_SIFRE_ANAHTARI = crypto.randomBytes(36).toString('base64url');
delete process.env.ALLOW_REAL_OUTBOUND;
delete process.env.POSTA_GERCEK_BAGLANTI;
process.env.NODE_ENV = 'test';
process.chdir(GECICI); // mail-log.jsonl ve diğer cwd tabanlı yollar da geçici klasöre düşsün

const depo = await import('@/lib/posta/depo');
const { iletiIceAl } = await import('@/lib/posta/ice-al');
const { gosterimHtml } = await import('@/lib/posta/html');
const sifre = await import('@/lib/posta/sifre');
const { bildirimMetni, MASKELI_KONU } = await import('@/lib/posta/bildirim');
const { gercekBaglanti, KILIT_MESAJI } = await import('@/lib/posta/baglanti');
const { hesapSenkron } = await import('@/lib/posta/senkron');
const { postaGonder } = await import('@/lib/posta/gonder');

let gecen = 0;
const sina = async (ad, fn) => {
  await fn();
  gecen += 1;
  console.log(`  ✓ ${ad}`);
};
const CRLF = (s) => s.replace(/\r?\n/g, '\r\n');
const b64 = (buf) => buf.toString('base64').replace(/(.{76})/g, '$1\r\n');

// ── Örnek iletiler ───────────────────────────────────────────
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const PDF = Buffer.concat([Buffer.from('%PDF-1.4\n% duman testi\n'), crypto.randomBytes(2048), Buffer.from('\n%%EOF\n')]);
const tarih = new Date().toUTCString().replace('GMT', '+0000');

const duz = CRLF(`From: =?UTF-8?Q?Ay=C5=9Fe_Y=C4=B1lmaz?= <ayse@ornek.de>
To: info@ysnsoft.com
Subject: Randevu talebi
Date: ${tarih}
Message-ID: <duz-1@ornek.de>
MIME-Version: 1.0
Content-Type: text/plain; charset=utf-8
Content-Transfer-Encoding: 8bit

Merhaba, salı günü 14:00 uygun mu? Özel anahtar kelime: zeytinyagi42
`);

const html = `<html><head><title><img title="</title><img src=x onerror=alert(9)>"></title>
<style>.kutu{background:url(https://iz.example/arka.png)} @import url("https://iz.example/x.css");</style>
<meta http-equiv="refresh" content="0;url=https://kotu.example"><base href="https://kotu.example/"></head>
<body><p onclick="calis()">Merhaba <b>dünya</b></p><script>alert(1)</script>
<a href="javascript:alert(2)" onmouseover="x()">tıkla</a> <a href="&#106;avascript&colon;alert(3)">b</a>
<img src="https://iz.example/piksel.gif" width="1" height="1"><img src="cid:logo123@ornek.de" alt="logo">
<img src=x onerror=alert(4)><img """ onerror=alert(5)><!-- <a title="--> <img src=y onerror=alert(6)>">
<svg><script>alert(7)</script><animate attributeName="href" to="javascript:alert(8)"/></svg>
<div style="background-image:url('https://iz.example/b.png');color:red">stil</div>
<iframe srcdoc="<script>alert(10)</script>"></iframe><form action="https://kotu.example"><input name="p"></form>
</body></html>`;

const htmlIleti = CRLF(`From: Bülten <bulten@ornek.com>
To: info@ysnsoft.com
Subject: Kasım bülteni
Date: ${tarih}
Message-ID: <html-2@ornek.com>
MIME-Version: 1.0
Content-Type: multipart/related; boundary="SINIR1"

--SINIR1
Content-Type: text/html; charset=utf-8
Content-Transfer-Encoding: base64

${b64(Buffer.from(html, 'utf8'))}
--SINIR1
Content-Type: image/png
Content-Transfer-Encoding: base64
Content-ID: <logo123@ornek.de>
Content-Disposition: inline; filename="logo.png"

${b64(PNG)}
--SINIR1--
`);

const pdfIleti = CRLF(`From: Muhasebe <muhasebe@musteri.de>
To: info@ysnsoft.com
Cc: yasin@ysnsoft.com
Reply-To: fatura@musteri.de
Subject: Teklif ektedir
Date: ${tarih}
Message-ID: <pdf-3@musteri.de>
MIME-Version: 1.0
Content-Type: multipart/mixed; boundary="SINIR2"

--SINIR2
Content-Type: text/plain; charset=utf-8

Teklifimiz ektedir.
--SINIR2
Content-Type: application/pdf; name="teklif.pdf"
Content-Transfer-Encoding: base64
Content-Disposition: attachment; filename="teklif.pdf"

${b64(PDF)}
--SINIR2--
`);

const konuTr = 'Fatura hatırlatması: Şubat ödemesi %50_indirim';
const trIleti = CRLF(`From: =?UTF-8?B?${Buffer.from('Gökhan Öztürk').toString('base64')}?= <gokhan@ornek.com.tr>
To: info@ysnsoft.com
Subject: =?UTF-8?B?${Buffer.from(konuTr).toString('base64')}?=
Date: ${tarih}
Message-ID: <tr-4@ornek.com.tr>
MIME-Version: 1.0
Content-Type: text/plain; charset=utf-8

Ödeme son günü yaklaşıyor.
`);

const iletiler = [duz, htmlIleti, pdfIleti, trIleti].map((s) => Buffer.from(s, 'utf8'));

console.log(`Posta Merkezi duman testi — geçici klasör: ${GECICI}`);
try {
  // ── Şifreleme ──
  await sina('parola şifreleme: v1: önekli, gidiş-dönüş aynı, düz metin içermiyor', () => {
    const s = sifre.parolaSakla('Gizli-Parola!2026');
    assert.ok(s.startsWith('v1:'), s.slice(0, 3));
    assert.ok(!s.includes('Gizli-Parola'));
    assert.equal(sifre.parolaCoz(s), 'Gizli-Parola!2026');
    assert.notEqual(sifre.parolaSakla('Gizli-Parola!2026'), s, 'her şifrelemede yeni iv');
  });
  await sina('anahtar yoksa fail closed (hata + anahtarVar=false + çözme boş)', () => {
    const s = sifre.parolaSakla('abc12345');
    const k = process.env.POSTA_SIFRE_ANAHTARI;
    delete process.env.POSTA_SIFRE_ANAHTARI;
    try {
      assert.equal(sifre.anahtarVar(), false);
      assert.throws(() => sifre.parolaSakla('x'), { message: sifre.ANAHTAR_YOK_MESAJI });
      assert.equal(sifre.parolaCoz(s), '');
    } finally { process.env.POSTA_SIFRE_ANAHTARI = k; }
    assert.equal(sifre.anahtarVar(), true);
  });

  // ── Hesap ──
  const hesapId = depo.hesapEkle({
    etiket: 'YSNSOFT', email: 'info@ysnsoft.com', gonderenAd: 'YSNSOFT', imapHost: 'mail.ysnsoft.com', imapPort: 993, imapSecure: true,
    imapUser: 'info@ysnsoft.com', imapPassSifreli: sifre.parolaSakla('imap-parola'), smtpHost: 'mail.ysnsoft.com', smtpPort: 587, smtpSecure: 'auto',
    smtpUser: 'info@ysnsoft.com', smtpPassSifreli: sifre.parolaSakla('smtp-parola'), aktif: true, varsayilan: false,
  });
  const hesap = { id: hesapId, email: 'info@ysnsoft.com' };
  await sina('hesap kaydı: tarayıcı biçiminde parola yok, ilk hesap varsayılan', () => {
    const g = depo.hesapGenel(depo.hesapKaydi(hesapId));
    assert.equal(g.imapParolaVar, true);
    assert.equal(g.varsayilan, true);
    assert.ok(!JSON.stringify(g).includes('v1:'));
    assert.ok(!('imapPassSifreli' in g));
  });

  // ── İçe alma + tekilleştirme ──
  const ilk = [];
  await sina('4 ileti içe alındı (ilk tur: hepsi yeni)', async () => {
    for (const [i, kaynak] of iletiler.entries()) {
      const r = await iletiIceAl(hesap, kaynak, { okundu: i === 0 });
      assert.equal(r.durum, 'yeni');
      ilk.push(r.id);
    }
  });
  await sina('ikinci içe alma: hepsi "mevcut", satır sayısı değişmedi', async () => {
    for (const kaynak of iletiler) assert.equal((await iletiIceAl(hesap, kaynak)).durum, 'mevcut');
    assert.equal(depo.iletiListesi({ klasor: 'gelen', sayfa: 1, sayfaBoyu: 50 }).toplam, 4);
  });
  await sina('aynı (hesap, Message-ID) doğrudan yazılırsa null (süreçler arası tekil dizin)', () => {
    const r = depo.iletiEkle({ hesapId, messageId: '<duz-1@ornek.de>', gelen: true, kimdenAd: null, kimdenAdres: 'x@y.z', kime: '', cc: null, bcc: null, yanitAdresi: null, konu: '', onizleme: '', metin: null, html: null, tarih: new Date().toISOString(), okundu: false }, []);
    assert.equal(r, null);
  });
  await sina('\\Seen → okundu eşlemesi (sunucuda okunmuş ileti yerelde de okundu olur)', async () => {
    assert.equal(depo.iletiKaydi(ilk[3]).okundu, false);
    await iletiIceAl(hesap, iletiler[3], { okundu: true });
    assert.equal(depo.iletiKaydi(ilk[3]).okundu, true);
    depo.bayrakGuncelle([ilk[3]], 'okundu', false);
  });

  // ── Başlıklar ──
  await sina('Türkçe encoded-word konu ve gönderen adı çözüldü', () => {
    const t = depo.iletiKaydi(ilk[3]);
    assert.equal(t.konu, konuTr);
    assert.equal(t.kimdenAd, 'Gökhan Öztürk');
    assert.equal(depo.iletiKaydi(ilk[0]).kimdenAd, 'Ayşe Yılmaz');
  });
  await sina('Reply-To → yanitAdresi, Cc kaydı', () => {
    const p = depo.iletiKaydi(ilk[2]);
    assert.equal(p.yanitAdresi, 'fatura@musteri.de');
    assert.equal(p.cc, 'yasin@ysnsoft.com');
  });

  // ── HTML güvenliği ──
  const h = depo.iletiKaydi(ilk[1]);
  console.log(`    saklanan HTML (ilk 400): ${h.html.replace(/\s+/g, ' ').slice(0, 400)}`);
  await sina('saklanan HTML: script/onclick/onerror/javascript:/iframe/form/meta/base/svg yok', () => {
    for (const yasak of ['<script', 'onclick', 'onerror', 'onmouseover', 'javascript:', '<iframe', 'srcdoc', '<form', '<meta', '<base', '<svg', '<animate', 'alert(']) {
      assert.ok(!h.html.toLowerCase().includes(yasak), `yasaklı içerik kaldı: ${yasak}`);
    }
    assert.ok(h.html.includes('<b>dünya</b>'), 'zararsız biçim korunmalı');
    assert.ok(h.html.includes('<style>'), '<style> korunur (KGLEX kararı)');
  });
  const gorseller = depo.iletiEkleri(ilk[1]).filter((e) => e.cid).map((e) => ({ cid: e.cid, tur: e.tur, boyut: e.boyut, oku: () => fs.readFileSync(depo.ekYolu(e.dosya)) }));
  await sina('varsayılan gösterim: uzak görseller etkisiz, uzakGorselVar=true, cid gömülü', () => {
    const g = gosterimHtml(h.html, gorseller, false);
    assert.equal(g.uzakGorselVar, true);
    assert.ok(!/\ssrc="https?:\/\//i.test(g.html), 'uzak src kalmamalı');
    assert.ok(!g.html.includes('url(https://') && !g.html.includes("url('https://") && !g.html.includes('@import'), 'CSS uzak url kalmamalı');
    assert.ok(g.html.includes('data-engelli-src="https://iz.example/piksel.gif"'));
    assert.ok(g.html.includes(`src="data:image/png;base64,${PNG.toString('base64')}"`), 'cid görsel data: URI olarak gömülmeli');
  });
  await sina('?gorseller=1: uzak görseller açık', () => {
    const g = gosterimHtml(h.html, gorseller, true);
    assert.equal(g.uzakGorselVar, true);
    assert.ok(g.html.includes('src="https://iz.example/piksel.gif"'));
    assert.ok(g.html.includes('url(https://iz.example/arka.png)'));
  });
  await sina('satır içi görsel ek listesinde satirIci=true, iletide ekVar=false', () => {
    const e = depo.iletiEkleri(ilk[1]);
    assert.equal(e.length, 1);
    assert.equal(e[0].satirIci, true);
    assert.equal(depo.iletiKaydi(ilk[1]).ekVar, false);
  });

  // ── Ek dosyası ──
  const pdfEk = depo.iletiEkleri(ilk[2])[0];
  await sina('PDF eki: kayıt, diskte UUID adla ve baytı baytına aynı', () => {
    assert.equal(pdfEk.ad, 'teklif.pdf');
    assert.equal(pdfEk.tur, 'application/pdf');
    assert.equal(pdfEk.satirIci, false);
    assert.equal(depo.iletiKaydi(ilk[2]).ekVar, true);
    assert.match(pdfEk.dosya, /^[0-9a-f-]{36}$/);
    const yol = depo.ekYolu(pdfEk.dosya);
    assert.ok(yol.startsWith(path.resolve(depo.eklerDizini())));
    assert.ok(fs.readFileSync(yol).equals(PDF));
  });
  await sina('ek yolu: dışarı çıkan/bizim üretmediğimiz adlar reddedilir', () => {
    for (const kotu of ['../posta.db', '..\\posta.db', 'teklif.pdf', '/etc/passwd', 'C:\\Windows\\win.ini', `${pdfEk.dosya}/../x`]) assert.equal(depo.ekYolu(kotu), null, kotu);
  });

  // ── Liste / arama ──
  await sina('liste: gövde kolonu yok, en yeni üstte; okunmamış sayacı', () => {
    const l = depo.iletiListesi({ klasor: 'gelen', sayfa: 1, sayfaBoyu: 50 });
    assert.equal(l.toplam, 4);
    assert.ok(!('metin' in l.iletiler[0]) && !('html' in l.iletiler[0]));
    assert.equal(depo.okunmamisSayaclari()[hesapId], 3);
  });
  await sina('arama: konu / gönderen / gövde; % ve _ kaçışlanır', () => {
    const ara = (q) => depo.iletiListesi({ klasor: 'gelen', q, sayfa: 1, sayfaBoyu: 50 }).iletiler.map((x) => x.id);
    assert.deepEqual(ara('Şubat'), [ilk[3]]);
    assert.deepEqual(ara('ayse@'), [ilk[0]]);
    assert.deepEqual(ara('zeytinyagi42'), [ilk[0]]);
    assert.deepEqual(ara('%50_'), [ilk[3]]);
    assert.deepEqual(ara('%'), [ilk[3]]);
    assert.deepEqual(ara('_'), [ilk[3]]);
    assert.deepEqual(ara('yok-boyle-bir-sey'), []);
  });

  // ── Bayraklar + kalıcı silme + mezar taşı ──
  await sina('yıldız/arşiv/çöp yerel bayrakları klasörleri doğru süzer', () => {
    depo.bayrakGuncelle([ilk[0]], 'yildizli', true);
    depo.bayrakGuncelle([ilk[1]], 'arsiv', true);
    assert.deepEqual(depo.iletiListesi({ klasor: 'yildizli', sayfa: 1, sayfaBoyu: 50 }).iletiler.map((x) => x.id), [ilk[0]]);
    assert.deepEqual(depo.iletiListesi({ klasor: 'arsiv', sayfa: 1, sayfaBoyu: 50 }).iletiler.map((x) => x.id), [ilk[1]]);
    assert.equal(depo.iletiListesi({ klasor: 'gelen', sayfa: 1, sayfaBoyu: 50 }).toplam, 3);
  });
  await sina('kalici-sil yalnız çöpteki iletide çalışır', () => {
    assert.equal(depo.kaliciSil([ilk[2]]), 0);
    assert.ok(depo.iletiKaydi(ilk[2]));
  });
  await sina('kalıcı silme: satır + ek dosyası gider, mezar taşı yeniden içe almayı engeller', async () => {
    const yol = depo.ekYolu(pdfEk.dosya);
    depo.bayrakGuncelle([ilk[2]], 'cop', true);
    assert.equal(depo.kaliciSil([ilk[2]]), 1);
    assert.equal(depo.iletiKaydi(ilk[2]), null);
    assert.equal(fs.existsSync(yol), false);
    assert.equal(depo.ekKaydi(pdfEk.id), null);
    assert.equal((await iletiIceAl(hesap, iletiler[2])).durum, 'silinmis');
    assert.equal(depo.iletiKaydi(ilk[2]), null);
  });
  await sina('kalıcı silme: gelen ileti sunucudan silinmek üzere kuyruğa girer, tamamlanınca çıkar', async () => {
    const bekleyen = depo.sunucuSilmeBekleyenler(hesap.id).get(hesap.id) ?? [];
    assert.equal(bekleyen.length, 1);
    assert.ok(bekleyen[0].includes('@'));
    // Dışa bağlantı kilidi kapalıyken sunucuya gidilmez, kuyruk olduğu gibi kalır
    const { sunucudanSilBekleyenler } = await import('@/lib/posta/senkron');
    assert.equal(await sunucudanSilBekleyenler(hesap.id), 0);
    assert.equal(depo.sunucuSilmeBekleyenler().get(hesap.id)?.length, 1);
    depo.sunucuSilmeTamam(hesap.id, bekleyen);
    assert.equal(depo.sunucuSilmeBekleyenler().size, 0);
    // Mezar taşı yerinde: ileti yine içe alınmaz
    assert.equal((await iletiIceAl(hesap, iletiler[2])).durum, 'silinmis');
  });

  // ── Bildirim maskesi ──
  await sina('bildirim: doğrulama kodu/PIN konusu maskelenir, normal konu görünür', () => {
    assert.equal(bildirimMetni([{ kimden: 'LinkedIn', konu: 'PIN kodunuz 416683', govde: '' }]).body, MASKELI_KONU);
    assert.equal(bildirimMetni([{ kimden: 'X', konu: 'Your verification code', govde: '' }]).body, MASKELI_KONU);
    assert.equal(bildirimMetni([{ kimden: 'Banka', konu: 'Bilgilendirme', govde: 'Doğrulama kodunuz: 552211' }]).body, MASKELI_KONU);
    const n = bildirimMetni([{ kimden: 'Ayşe', konu: 'Randevu talebi', govde: '' }]);
    assert.equal(n.title, 'Yeni e-posta: Ayşe');
    assert.equal(n.body, 'Randevu talebi');
    assert.equal(bildirimMetni([{ kimden: 'A', konu: 'a', govde: '' }, { kimden: 'B', konu: 'b', govde: '' }]).title, '2 yeni e-posta');
  });

  // ── Dışa bağlantı kilidi ──
  await sina('kilit: gercekBaglanti=false, senkron bağlanmadan kilit iletisi döner', async () => {
    assert.equal(gercekBaglanti(), false);
    const r = await hesapSenkron(hesapId);
    assert.equal(r.error, KILIT_MESAJI);
  });
  await sina('gönderim kilitliyken SIMULATED: Gönderilenler\'e yazılır, ek kopyalanır, mail-log satırı (gövdesiz)', async () => {
    const r = await postaGonder({
      hesapId, kime: 'Ali Veli <ali@ornek.de>, ayse@ornek.de', cc: '', bcc: 'gizli@ornek.de', konu: 'Re: Randevu talebi', metin: 'Olur.\n<b>kaçış</b> denemesi',
      yanitlananId: ilk[0], tur: 'yanit', ekler: [{ ad: 'not.txt', tur: 'text/plain', icerik: Buffer.from('ek içeriği') }],
    });
    assert.equal(r.durum, 'SIMULATED');
    const g = depo.iletiKaydi(r.iletiId);
    assert.equal(g.gelen, false);
    assert.equal(g.kime, 'ali@ornek.de, ayse@ornek.de');
    assert.equal(g.inReplyTo, '<duz-1@ornek.de>');
    assert.ok(g.html.includes('&lt;b&gt;kaçış&lt;/b&gt;'), 'metin HTML\'e kaçışlı çevrilmeli');
    assert.equal(depo.iletiListesi({ klasor: 'gonderilen', sayfa: 1, sayfaBoyu: 50 }).iletiler[0].id, r.iletiId);
    const ek = depo.iletiEkleri(r.iletiId)[0];
    assert.ok(fs.readFileSync(depo.ekYolu(ek.dosya)).equals(Buffer.from('ek içeriği')));
    const log = fs.readFileSync(path.join(GECICI, 'data', 'mail-log.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
    assert.equal(log.at(-1).status, 'SIMULATED');
    assert.ok(!JSON.stringify(log).includes('Olur.'), 'log gövde içermemeli');
  });
  await sina('gönderim doğrulaması: geçersiz adres, 20+ alıcı, başlığa satır sonu reddedilir', async () => {
    await assert.rejects(postaGonder({ hesapId, kime: 'gecersiz-adres', konu: 'x', metin: 'y', ekler: [] }), /geçersiz e-posta|geçerli e-posta/);
    const cok = Array.from({ length: 21 }, (_, i) => `k${i}@ornek.de`).join(',');
    await assert.rejects(postaGonder({ hesapId, kime: cok, konu: 'x', metin: 'y', ekler: [] }), /En çok 20/);
    // Satır sonu ayırıcı sayılır; konu tek satıra indirilir: ham başlık enjeksiyonu olmaz
    const r = await postaGonder({ hesapId, kime: 'a@ornek.de\r\nX-Enjekte: 1', konu: 'x\r\nBcc: c@ornek.de', metin: 'y', ekler: [] }).catch((e) => e);
    if (!(r instanceof Error)) {
      const g = depo.iletiKaydi(r.iletiId);
      assert.ok(!/[\r\n]/.test(g.kime + g.konu), 'kime/konu satır sonu içermemeli');
    }
    await assert.rejects(postaGonder({ hesapId, kime: 'a@ornek.de', konu: 'x', metin: 'y', ekler: [{ ad: 'b.bin', tur: null, icerik: Buffer.alloc(21 * 1024 * 1024) }] }), /20 MB/);
  });
  await sina('hesap silme: iletiler, ekler ve dosyalar yerelden gider', () => {
    const dosyalar = fs.readdirSync(depo.eklerDizini());
    assert.ok(dosyalar.length > 0);
    assert.equal(depo.hesapSil(hesapId), true);
    assert.equal(depo.iletiListesi({ klasor: 'gelen', sayfa: 1, sayfaBoyu: 50 }).toplam, 0);
    assert.equal(fs.readdirSync(depo.eklerDizini()).length, 0);
  });

  console.log(`\nSONUÇ: ${gecen} sınama geçti.`);
} finally {
  depo.vtKapat();
  process.chdir(os.tmpdir());
  fs.rmSync(GECICI, { recursive: true, force: true });
}
