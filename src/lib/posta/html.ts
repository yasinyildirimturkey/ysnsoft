/**
 * Gelen e-posta HTML'inin güvenliği (YALNIZCA SUNUCU; saf metin işlemi, bağımlılık yok).
 *
 * Yöntem "ayrıştır ve yeniden yaz": HTML, tarayıcının etiket ayrıştırma kurallarına (WHATWG tokenizer) yakın küçük bir
 * ayrıştırıcıyla okunur ve YALNIZ bizim kurduğumuz biçimde yeniden yazılır: metindeki her "<" kaçışlanır, her etiket
 * öznitelikleriyle tırnaklı ve kaçışlı olarak yeniden kurulur. Böylece tarayıcının bizim görmediğimiz bir etiket bulması
 * (yorum, tırnak, RCDATA hileleri) mümkün olmaz.
 *
 * 1) İçe alırken `temizHtml` (KGLEX `safeHtml` kökenli, sıkılaştırılmış):
 *    - script, iframe, object, embed, applet, svg, math, template, noscript, frame(set), title, textarea, xmp, noembed,
 *      noframes, plaintext İÇERİKLERİYLE silinir; form, meta, link, base, param, input/button gibi denetimler atılır (içerik kalır).
 *    - on* olay öznitelikleri, srcset, formaction, http-equiv, srcdoc atılır.
 *    - javascript:, vbscript:, data:text/html (ve görsel dışı data:) adresleri "#" olur; style içindeki expression(),
 *      javascript:, -moz-binding, behavior etkisizleşir. Yorumlar silinir.
 *    - <style> blokları KORUNUR (KGLEX kararı: e-postanın tasarımı bozulmasın).
 * 2) Okurken `gosterimHtml`: cid: görseller data: URI olarak gömülür (tek görsel 2 MB'ı aşarsa atlanır). `uzakGorseller`
 *    false ise http/https/protokolsüz (//) src, poster, background ve style/<style> içindeki url(...) ile @import
 *    etkisizleştirilir ve `uzakGorselVar` bildirilir (izleme pikseli koruması).
 *
 * Bu süzgeç tek savunma DEĞİLDİR: arayüz HTML'i yalnız allow-scripts/allow-same-origin içermeyen sandbox iframe'de gösterir.
 */

/** İçeriğiyle birlikte silinen öğeler. */
const ICERIKLE_SIL = new Set(['script', 'iframe', 'object', 'embed', 'applet', 'svg', 'math', 'template', 'noscript', 'frameset', 'frame',
  'title', 'textarea', 'xmp', 'noembed', 'noframes', 'plaintext', 'select', 'audio', 'video', 'canvas', 'portal']);
/** Yalnız etiketi atılan öğeler (içerik metin olarak kalır). */
const ETIKETI_AT = new Set(['form', 'meta', 'link', 'base', 'basefont', 'isindex', 'param', 'input', 'button', 'keygen', 'option', 'optgroup', 'source', 'track', 'dialog', 'slot']);
/** Tarayıcının ham metin (RAWTEXT/RCDATA) olarak okuduğu öğeler: içerik bir sonraki </ad'a kadar etiket sayılmaz. */
const HAM_METIN = new Set(['style', 'script', 'xmp', 'iframe', 'noembed', 'noframes', 'textarea', 'title']);
const BOS_OGELER = new Set(['area', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr', 'base', 'param', 'keygen', 'basefont', 'frame', 'isindex']);

const URL_OZNITELIKLERI = new Set(['href', 'src', 'action', 'background', 'poster', 'cite', 'longdesc', 'lowsrc', 'dynsrc', 'xlink:href', 'data', 'codebase', 'usemap', 'manifest', 'ping', 'profile', 'classid', 'archive']);
const ATILAN_OZNITELIKLER = new Set(['srcset', 'imagesrcset', 'formaction', 'http-equiv', 'srcdoc', 'nonce', 'autofocus', 'contenteditable', 'is']);

const VARLIKLAR: Record<string, string> = { colon: ':', tab: '\t', newline: '\n', lpar: '(', rpar: ')', sol: '/', bsol: '\\', amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: '\u00a0', num: '#', period: '.', comma: ',', semi: ';', equals: '=', excl: '!', percnt: '%', commat: '@', plus: '+', ast: '*', quest: '?', lowbar: '_', hyphen: '-', dash: '-' };

/** HTML karakter başvurularını çözer (öznitelik değerini denetlemek ve yeniden yazmak için). */
export function varlikCoz(s: string): string {
  return s.replace(/&(#[xX][0-9a-fA-F]+|#\d+|[a-zA-Z][a-zA-Z0-9]*);?/g, (tam, v: string) => {
    if (v[0] === '#') {
      const kod = v[1] === 'x' || v[1] === 'X' ? parseInt(v.slice(2), 16) : parseInt(v.slice(1), 10);
      return Number.isFinite(kod) && kod > 0 && kod < 0x110000 && !(kod >= 0xd800 && kod <= 0xdfff) ? String.fromCodePoint(kod) : '\ufffd';
    }
    return VARLIKLAR[v.toLowerCase()] ?? tam;
  });
}

const kacisOznitelik = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const kacisMetin = (s: string) => s.replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Adresin şeması tehlikeli mi? (varlıklar çözülmüş değer; boşluk/denetim karakterleri atılarak bakılır) */
function tehlikeliAdres(deger: string, oznitelik: string): boolean {
  const v = deger.replace(/[\u0000- \u007f-\u009f\u00ad\u200b-\u200f\u2028\u2029\ufeff]+/g, '').toLowerCase();
  if (/^(javascript|vbscript|livescript|mocha|jar|feed|view-source|blob|filesystem):/.test(v)) return true;
  if (v.startsWith('data:')) {
    // Yalnız görsel alanında data:image (svg hariç) kabul edilir; data:text/html vb. her yerde reddedilir
    const gorselAlani = oznitelik === 'src' || oznitelik === 'background' || oznitelik === 'poster';
    return !(gorselAlani && /^data:image\/(png|jpe?g|gif|webp|bmp|x-icon|vnd\.microsoft\.icon|avif)[;,]/.test(v));
  }
  return false;
}

const TEHLIKELI_CSS = /expression\s*\(|javascript\s*:|vbscript\s*:|-moz-binding|behavior\s*:|data\s*:\s*text\/html/gi;

/** Yorumları atar. (Düzenli ifade kapanmamış "/*" dizilerinde karesel sürede çalışıyordu.) */
function cssYorumAt(css: string): string {
  let sonuc = '';
  let i = 0;
  for (;;) {
    const bas = css.indexOf('/*', i);
    if (bas < 0) return sonuc + css.slice(i);
    sonuc += css.slice(i, bas);
    const son = css.indexOf('*/', bas + 2);
    if (son < 0) return sonuc;
    i = son + 2;
  }
}

function cssKacisCoz(css: string): string {
  const cozulmus = css
    .replace(/\\([0-9a-fA-F]{1,6})\s?/g, (_, h: string) => { const k = parseInt(h, 16); return k > 0 && k < 0x110000 && !(k >= 0xd800 && k <= 0xdfff) ? String.fromCodePoint(k) : '\ufffd'; })
    .replace(/\\(.)/g, '$1');
  return cssYorumAt(cozulmus);
}

/**
 * CSS'teki betik taşıyabilen yapıları etkisizleştirir. Kaçışlar değişmeyene kadar çözülür (iç içe kaçış) ve "<" hiç
 * bırakılmaz: CSS'te gerekmez, <style> içinden HTML'e çıkmanın tek yoludur.
 */
function temizStil(css: string): string {
  let c = css;
  for (let tur = 0; tur < 8; tur++) {
    const yeni = cssKacisCoz(c);
    if (yeni === c) break;
    c = yeni;
  }
  if (c.includes('\\')) c = c.replaceAll('\\', '');
  return c.replace(TEHLIKELI_CSS, 'x-engelli(').replaceAll('<', '');
}

// ── Ayrıştırıcı ──────────────────────────────────────────────

type Oznitelik = { ad: string; deger: string | null };
type Jeton =
  | { t: 'metin'; v: string }
  | { t: 'ac'; ad: string; oz: Oznitelik[]; kendiKapanan: boolean }
  | { t: 'kapa'; ad: string }
  | { t: 'ham'; ad: string; v: string };

const BOSLUK = /[\t\n\f\r ]/;
const AZAMI_OZNITELIK = 200;

/** Tarayıcı ayrıştırıcısına yakın etiket okuyucu. Yorumlar, <!...>, <?...> ve EOF'ta yarım kalan etiketler düşer. */
function ayristir(html: string): Jeton[] {
  const s = html.replace(/\u0000/g, '');
  const n = s.length;
  const out: Jeton[] = [];
  let i = 0;
  let metin = '';
  const metniBosalt = () => { if (metin) { out.push({ t: 'metin', v: metin }); metin = ''; } };

  while (i < n) {
    const lt = s.indexOf('<', i);
    if (lt < 0) { metin += s.slice(i); break; }
    metin += s.slice(i, lt);
    i = lt;
    const c1 = s[i + 1];
    // Yorum
    if (s.startsWith('<!--', i)) {
      if (s.startsWith('<!-->', i)) { i += 5; continue; }
      if (s.startsWith('<!--->', i)) { i += 6; continue; }
      const m = /--!?>/g;
      m.lastIndex = i + 4;
      const son = m.exec(s);
      i = son ? son.index + son[0].length : n;
      continue;
    }
    // Sahte yorum: <!DOCTYPE ...>, <![CDATA[...]]> (HTML'de), <?xml ...?>
    if (c1 === '!' || c1 === '?') {
      const son = s.indexOf('>', i + 2);
      i = son < 0 ? n : son + 1;
      continue;
    }
    const kapanis = c1 === '/';
    const adBas = kapanis ? i + 2 : i + 1;
    if (!/[a-zA-Z]/.test(s[adBas] || '')) {
      if (kapanis) {
        // "</>" düşer; "</ harf-dışı" sahte yorumdur
        const son = s.indexOf('>', i + 2);
        i = son < 0 ? n : son + 1;
        continue;
      }
      metin += '<';
      i += 1;
      continue;
    }
    // Etiket adı
    let j = adBas;
    while (j < n && !BOSLUK.test(s[j]) && s[j] !== '/' && s[j] !== '>') j += 1;
    const ad = s.slice(adBas, j).toLowerCase();
    // Öznitelikler (WHATWG: tırnaklar yalnız "=" sonrasında değer ayırıcıdır)
    const oz: Oznitelik[] = [];
    const gorulen = new Set<string>();
    let kendiKapanan = false;
    let bitti = false;
    while (j < n) {
      const c = s[j];
      if (BOSLUK.test(c)) { j += 1; continue; }
      if (c === '>') { j += 1; bitti = true; break; }
      if (c === '/') { j += 1; if (s[j] === '>') { kendiKapanan = true; j += 1; bitti = true; break; } continue; }
      // öznitelik adı (ilk karakter "=" olabilir)
      let k = j + 1;
      while (k < n && !BOSLUK.test(s[k]) && s[k] !== '/' && s[k] !== '>' && s[k] !== '=') k += 1;
      const ozAd = s.slice(j, k).toLowerCase();
      j = k;
      while (j < n && BOSLUK.test(s[j])) j += 1;
      let deger: string | null = null;
      if (s[j] === '=') {
        j += 1;
        while (j < n && BOSLUK.test(s[j])) j += 1;
        const q = s[j];
        if (q === '"' || q === "'") {
          const son = s.indexOf(q, j + 1);
          if (son < 0) { j = n; break; }
          deger = s.slice(j + 1, son);
          j = son + 1;
        } else if (q === '>') {
          deger = '';
        } else {
          let k2 = j;
          while (k2 < n && !BOSLUK.test(s[k2]) && s[k2] !== '>') k2 += 1;
          deger = s.slice(j, k2);
          j = k2;
        }
      }
      // Tekrarlar ve olağandışı uzun öznitelik listeleri düşer (liste taraması tek iletiyle sunucuyu kilitleyebiliyordu)
      if (gorulen.has(ozAd) || gorulen.size >= AZAMI_OZNITELIK) continue;
      gorulen.add(ozAd);
      oz.push({ ad: ozAd, deger: deger === null ? null : varlikCoz(deger) });
    }
    if (!bitti) { i = n; break; } // EOF'ta yarım etiket: tarayıcı da düşürür
    i = j;
    metniBosalt();
    if (kapanis) { out.push({ t: 'kapa', ad }); continue; }
    out.push({ t: 'ac', ad, oz, kendiKapanan });
    if (ad === 'plaintext') { out.push({ t: 'ham', ad, v: s.slice(i) }); i = n; break; }
    if (HAM_METIN.has(ad)) {
      // Ham metin: </ad + (boşluk | / | >) görülene kadar
      const re = new RegExp(`</${ad}(?=[\\t\\n\\f\\r />])`, 'ig');
      re.lastIndex = i;
      const son = re.exec(s);
      const icerik = son ? s.slice(i, son.index) : s.slice(i);
      out.push({ t: 'ham', ad, v: icerik });
      if (!son) { i = n; break; }
      const kapa = s.indexOf('>', son.index);
      i = kapa < 0 ? n : kapa + 1;
      out.push({ t: 'kapa', ad });
    }
  }
  metniBosalt();
  return out;
}

const GECERLI_AD = /^[a-z][a-z0-9-]*(?::[a-z][a-z0-9-]*)?$/;
const GECERLI_OZ = /^[a-z_][a-z0-9_.:-]*$/;

function etiketYaz(ad: string, oz: Oznitelik[], kendiKapanan: boolean): string {
  const parca = oz.map((o) => (o.deger === null ? ` ${o.ad}` : ` ${o.ad}="${kacisOznitelik(o.deger)}"`)).join('');
  return `<${ad}${parca}${kendiKapanan && BOS_OGELER.has(ad) ? ' /' : ''}>`;
}

interface YazmaAyari {
  /** true: tehlikeli öğe/öznitelikleri at (içe alma) */
  temizle: boolean;
  oznitelik?: (ad: string, oz: Oznitelik[]) => Oznitelik[];
  stil?: (css: string) => string;
}

function yenidenYaz(html: string, a: YazmaAyari): string {
  const parcalar: string[] = [];
  const atlanan: string[] = []; // içeriğiyle silinen açık öğeler yığını
  for (const j of ayristir(html)) {
    if (atlanan.length) {
      if (j.t === 'ac' && j.ad === atlanan[atlanan.length - 1] && !j.kendiKapanan && !BOS_OGELER.has(j.ad)) atlanan.push(j.ad);
      else if (j.t === 'kapa' && j.ad === atlanan[atlanan.length - 1]) atlanan.pop();
      continue;
    }
    if (j.t === 'metin') { parcalar.push(kacisMetin(j.v)); continue; }
    if (j.t === 'ham') {
      // Yalnız <style> ham içeriği yazılır (silinen öğelerin ham içeriği buraya hiç gelmez)
      if (j.ad === 'style') parcalar.push((a.stil ?? ((c: string) => c))(temizStil(j.v)));
      continue;
    }
    if (!GECERLI_AD.test(j.ad)) continue;
    if (a.temizle && (ETIKETI_AT.has(j.ad) || ICERIKLE_SIL.has(j.ad))) {
      if (j.t === 'ac' && ICERIKLE_SIL.has(j.ad) && !j.kendiKapanan && !BOS_OGELER.has(j.ad)) atlanan.push(j.ad);
      continue;
    }
    if (j.t === 'kapa') { if (!BOS_OGELER.has(j.ad)) parcalar.push(`</${j.ad}>`); continue; }
    let oz = j.oz.filter((o) => GECERLI_OZ.test(o.ad));
    if (a.temizle) {
      oz = oz.flatMap((o) => {
        if (o.ad.startsWith('on') || ATILAN_OZNITELIKLER.has(o.ad)) return [];
        if (o.deger !== null && URL_OZNITELIKLERI.has(o.ad) && tehlikeliAdres(o.deger, o.ad)) return [{ ad: o.ad, deger: '#' }];
        if (o.ad === 'style' && o.deger) return [{ ad: o.ad, deger: temizStil(o.deger) }];
        return [o];
      });
    }
    if (a.oznitelik) oz = a.oznitelik(j.ad, oz);
    parcalar.push(etiketYaz(j.ad, oz, j.kendiKapanan));
    // Ham metin öğesi açıldıysa ve kapanışı yoksa (EOF) yine de kapat: sonraki içerik ham kalmasın
  }
  return parcalar.join('');
}

/** İçe alırken bir kez uygulanır; sonuç veritabanına yazılır. */
export function temizHtml(girdi: string): string {
  // Ayrıştır + yeniden yaz kararlıdır; yine de iki tur uygulanır (ilk turun çıktısı ikinci turda değişmemeli)
  const bir = yenidenYaz(String(girdi || ''), { temizle: true });
  return yenidenYaz(bir, { temizle: true });
}

// ── Gösterim ─────────────────────────────────────────────────

export interface SatirIciGorsel { cid: string; tur: string | null; boyut: number; oku: () => Buffer | null }

/** Tarayıcı gibi: sekme/satır sonları atılır, ters bölü düz bölü sayılır ("ht\\tps://", "https:\\\\host" kaçamakları). */
const uzakAdres = (deger: string) => /^(?:https?:|\/\/)/i.test(deger.replace(/[\t\n\r]/g, '').replace(/\\/g, '/').replace(/^[\u0000-\u0020]+/, ''));
const CSS_UZAK_VAR = /url\(\s*(?:['"]\s*)?(?:https?:|\/\/)|image-set\(|@import/i;
const AZAMI_GOMULU = 2 * 1024 * 1024;

function cssUzakEngelle(css: string): string {
  return css.replace(/(?:-webkit-)?image-set\([^;}]*/gi, 'none').replace(/url\(\s*(?:['"]\s*)?(?:https?:|\/\/)[^)]*\)?/gi, 'none').replace(/@import\s+[^;]*;?/gi, '');
}

/** cid değerini karşılaştırma için yalınlaştırır ("cid:<a@b>" → "a@b"). */
export function cidYalin(cid: string): string {
  let c = String(cid || '').trim().replace(/^cid:/i, '');
  try { c = decodeURIComponent(c); } catch { /* olduğu gibi */ }
  return c.replace(/^<|>$/g, '').trim().toLowerCase();
}

/**
 * Saklanan (temizlenmiş) HTML'den gösterim HTML'i üretir.
 * cid görselleri gömülür; uzak görseller `uzakGorseller` true değilse etkisizleştirilir.
 */
export function gosterimHtml(saklanan: string, gorseller: SatirIciGorsel[], uzakGorseller: boolean): { html: string; uzakGorselVar: boolean } {
  const harita = new Map(gorseller.map((g) => [cidYalin(g.cid), g]));
  const onbellek = new Map<string, string | null>();
  const gom = (cid: string): string | null => {
    const k = cidYalin(cid);
    if (onbellek.has(k)) return onbellek.get(k)!;
    const g = harita.get(k);
    let sonuc: string | null = null;
    const tur = (g?.tur || '').toLowerCase();
    if (g && g.boyut <= AZAMI_GOMULU && /^image\/(png|jpe?g|gif|webp|bmp|avif)$/.test(tur)) {
      const b = g.oku();
      if (b && b.length <= AZAMI_GOMULU) sonuc = `data:${tur};base64,${b.toString('base64')}`;
    }
    onbellek.set(k, sonuc);
    return sonuc;
  };

  let uzakVar = false;
  const html = yenidenYaz(saklanan || '', {
    temizle: false,
    oznitelik: (_ad, oz) => oz.flatMap((o) => {
      if (o.deger === null) return [o];
      if ((o.ad === 'src' || o.ad === 'background') && /^\s*cid:/i.test(o.deger)) {
        const d = gom(o.deger);
        return d ? [{ ad: o.ad, deger: d }] : [];
      }
      if ((o.ad === 'src' || o.ad === 'background' || o.ad === 'poster') && uzakAdres(o.deger)) {
        uzakVar = true;
        return uzakGorseller ? [o] : [{ ad: `data-engelli-${o.ad}`, deger: o.deger }];
      }
      if (o.ad === 'style' && CSS_UZAK_VAR.test(o.deger)) {
        uzakVar = true;
        return uzakGorseller ? [o] : [{ ad: o.ad, deger: cssUzakEngelle(o.deger) }];
      }
      return [o];
    }),
    stil: (css) => {
      if (!CSS_UZAK_VAR.test(css)) return css;
      uzakVar = true;
      return uzakGorseller ? css : cssUzakEngelle(css);
    },
  });
  return { html, uzakGorselVar: uzakVar };
}

/** HTML'de geçen cid başvuruları (içe alırken satır içi ekleri ayırmak için). */
export function cidBasvurulari(html: string): Set<string> {
  const out = new Set<string>();
  for (const m of String(html || '').matchAll(/cid:([^"'\s)>]+)/gi)) out.add(cidYalin(m[1]));
  return out;
}

/** Düz metinden basit, kaçışlı HTML (gönderimde). */
export function metniHtmlYap(metin: string): string {
  const kacis = String(metin || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
  return `<div style="font-family:Segoe UI,Arial,sans-serif;font-size:14px;line-height:1.5">${kacis.replace(/\r?\n/g, '<br>')}</div>`;
}

/** HTML'den kaba düz metin (önizleme ve arama için). */
export function htmlMetne(html: string): string {
  // Düzenli ifade yerine ayrıştırıcı: kapanmamış etiketlerde de doğrusal sürede biter
  const parcalar: string[] = [];
  for (const j of ayristir(String(html || ''))) {
    if (j.t === 'metin') parcalar.push(j.v);
    else if (j.t === 'ham') { if (j.ad === 'textarea') parcalar.push(j.v); }
    else parcalar.push(j.ad === 'br' || (j.t === 'kapa' && ['p', 'div', 'tr'].includes(j.ad)) ? '\n' : ' ');
  }
  return varlikCoz(parcalar.join(''))
    .replace(/[ \t\u00a0]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
}
