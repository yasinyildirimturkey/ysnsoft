#!/usr/bin/env node
/**
 * YAPAY ZEKÂ GÖRÜNÜRLÜK İZLEYİCİSİ (11.10.2026, GEO)
 *
 * Avukatların ChatGPT, Gemini, Perplexity, Grok ve Claude'a sorduğu soruları (sorular.json) web aramalı
 * modlarda sorar; KGLEX'in yanıtta geçip geçmediğini, kaçıncı sırada anıldığını, kglex.com'un kaynak
 * olarak gösterilip gösterilmediğini ve rakiplerin anılma sayısını kaydeder.
 *
 *   node izle.mjs                → tüm sağlayıcılar (anahtarı .env'de olanlar)
 *   node izle.mjs openai claude  → yalnız seçilenler
 *
 * Çıktı: raporlar/<tarih>.json (ham yanıtlar), raporlar/<tarih>.md (özet + önceki çalıştırmayla fark),
 * raporlar/gecmis.csv (her satır bir soru×sağlayıcı; Excel'de eğilim grafiği için).
 * Not: API yanıtı tüketici uygulamasıyla birebir aynı değildir (kişiselleştirme, bölge); eğilimi ölçer.
 * Google'ın "AI Bakışı"nın API'si yok; onu Search Console + elle arama izler.
 */
import { readFileSync, writeFileSync, existsSync, appendFileSync, readdirSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = dirname(fileURLToPath(import.meta.url));
const RAPOR = join(KOK, 'raporlar');
mkdirSync(RAPOR, { recursive: true });

// .env (bağımlılıksız okuyucu)
if (existsSync(join(KOK, '.env'))) {
  for (const satir of readFileSync(join(KOK, '.env'), 'utf8').split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(satir);
    if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const env = (ad, varsayilan) => process.env[ad] || varsayilan;
const PROJE = (process.argv.find((a) => a.startsWith('--proje=')) || '').slice('--proje='.length) || 'kglex';
const DIL = (process.argv.find((a) => a.startsWith('--dil=')) || '').slice('--dil='.length) || 'tr';
let dosyaAdi;
if (DIL !== 'tr') {
  dosyaAdi = `sorular-${PROJE}-${DIL}.json`;
} else {
  dosyaAdi = PROJE === 'kglex' ? 'sorular.json' : `sorular-${PROJE}.json`;
}
const dosyaYolu = join(KOK, dosyaAdi);
if (!existsSync(dosyaYolu)) { console.error(`Soru dosyası bulunamadı: ${dosyaAdi}`); process.exit(1); }
const SORU_DOSYASI = JSON.parse(readFileSync(dosyaYolu, 'utf8'));
const { marka, rakipler } = SORU_DOSYASI;
// (14.11.2026) Soru kümesi: varsayılan genel sorular (24.10'dan beri eğilim bunlarla ölçülür, DEĞİŞTİRİLMEZ);
// `--kume=ozellik` özellik sorularını (sorular.json → ozellikSorulari) AYRI rapora ve AYRI geçmişe yazar (<tarih>-ozellik.*, gecmis-ozellik.csv).
const KUME = (process.argv.find((a) => a.startsWith('--kume=')) || '').slice('--kume='.length) || 'genel';
const sorular = KUME === 'ozellik' ? (SORU_DOSYASI.ozellikSorulari || []) : SORU_DOSYASI.sorular;
const projeEki = PROJE === 'kglex' ? '' : `-${PROJE}`;
const dilEki = DIL === 'tr' ? '' : `-${DIL}`;
const kumeEki = KUME === 'genel' ? '' : `-${KUME}`;
const EK = `${projeEki}${dilEki}${kumeEki}`;
if (!sorular.length) { console.error(`"${KUME}" kümesinde soru yok (${dosyaAdi}).`); process.exit(1); }

async function postJson(url, govde, basliklar) {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...basliklar }, body: JSON.stringify(govde), signal: AbortSignal.timeout(180_000) });
  const metin = await r.text();
  if (!r.ok) {
    // durum/govde/bekle: hataSinifla() kesik mesaj yerine tam gövdeye bakar; bekle = Retry-After (sn)
    const bekle = r.headers.get('retry-after');
    throw Object.assign(new Error(`HTTP ${r.status}: ${metin.slice(0, 300)}`), { durum: r.status, govde: metin, bekle: bekle === null ? NaN : Number(bekle) });
  }
  return JSON.parse(metin);
}

// (21.12.2026) Hata sınıflandırma. KALICI türlerde (kota | model | yetki) aynı çalıştırmada kalan sorular da aynı hatayı
// alır: sağlayıcı ilk hatada atlanır, günlüğe TEK satır yazılır, raporda "ölçülemedi" görünür. GEÇİCİ türler (hiz | gecici)
// kısa beklemeyle yeniden denenir. Yalnız mesajla da çalışır ({ message: 'HTTP 402: …' }): eski raporların satırları için.
//   kota   → kredi/bakiye/harcama limiti bitti (HTTP 402; 429 + insufficient_quota; "credit balance is too low" …)
//   model  → model kullanımdan kalkmış / bulunamıyor (404 model_not_found)
//   yetki  → API anahtarı geçersiz (401)
//   hiz    → sıradan hız sınırı (429, kota değil)      gecici → sunucu yoğun (503/529)
const KOTA_DESENI = /insufficient_quota|billing_hard_limit|billing_not_active|spending[-_ ]limit|\b(?:no|out of|insufficient) credits?\b|credits? (?:are |is |have been |has been )?(?:depleted|exhausted)|credit balance is too low|prepayment|payment required|insufficient (?:funds|balance)|\b(?:usage|spend|spending|monthly) limits?\b/;
function hataSinifla(e) {
  const mesaj = String(e?.message || '');
  const durum = e?.durum ?? Number((/^HTTP (\d{3})/.exec(mesaj) || [])[1] || 0);
  const govde = String(e?.govde ?? mesaj.replace(/^HTTP \d{3}:\s*/, ''));
  const g = govde.toLowerCase();
  let kod = '';
  try { const j = JSON.parse(govde); kod = [j.error?.code, j.code, j.error?.type, j.error?.status, j.type].find((k) => typeof k === 'string' && k) || ''; } catch { /* JSON değil ya da kesik */ }
  if (!kod) kod = (/"(?:code|type|status)"\s*:\s*"([^"]+)"/.exec(govde) || [])[1] || '';
  const sonuc = (tur, neden) => ({ tur, neden, kalici: ['kota', 'model', 'yetki'].includes(tur), etiket: `HTTP ${durum}${kod ? ` ${kod}` : ''}` });
  if (!durum) return { tur: 'diger', neden: 'hata', kalici: false, etiket: mesaj.slice(0, 80) };
  if (durum === 402 || (durum < 500 && KOTA_DESENI.test(g))) return sonuc('kota', /spending[-_ ]limit/.test(g) ? 'harcama limiti' : 'kredi/kota bitti');
  // Gemini 429: hız sınırı da "exceeded your current quota" der; yalnız günlük kota ya da limit 0 kalıcı sayılır.
  if (durum === 429 && /perday|per day|limit: 0\b/.test(g)) return sonuc('kota', 'günlük kota doldu');
  if (durum === 429) return sonuc('hiz', 'hız sınırı');
  if (durum === 404 && /model_not_found|deprecated|decommissioned|model.{0,80}(?:not found|does not exist)|not_found_error/.test(g)) return sonuc('model', 'model kullanımdan kalkmış/bulunamadı');
  if (durum === 401 || /invalid_api_key|incorrect api key|api key not valid/.test(g)) return sonuc('yetki', 'API anahtarı geçersiz');
  if (durum === 503 || durum === 529) return sonuc('gecici', 'sunucu yoğun');
  return sonuc('diger', 'hata');
}
const bekleMs = (ms) => new Promise((c) => setTimeout(c, ms));

// OpenAI Responses biçimi (OpenAI + xAI ortak): output[].content[].text + url_citation açıklamaları
function responsesAyikla(d) {
  const metin = []; const kaynak = [];
  for (const o of d.output || []) for (const c of o.content || []) {
    if (c.text) metin.push(c.text);
    for (const a of c.annotations || []) if (a.url) kaynak.push(a.url);
  }
  for (const c of d.citations || []) kaynak.push(typeof c === 'string' ? c : c.url);
  return { metin: metin.join('\n') || d.output_text || '', kaynaklar: kaynak };
}

const SAGLAYICILAR = {
  openai: {
    anahtar: 'OPENAI_API_KEY', model: () => env('OPENAI_MODEL', 'gpt-5.4-mini'),
    sor: async (soru, model) => responsesAyikla(await postJson('https://api.openai.com/v1/responses',
      { model, input: soru, tools: [{ type: 'web_search' }] },
      { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` })),
  },
  gemini: {
    // (24.10.2026) 2.5 yeni anahtarlara kapandı. Ücretsiz katmanda Google Search kotası 0 → 429 gelirse aramasız sorulur (raporda işaretlenir).
    anahtar: 'GEMINI_API_KEY', model: () => env('GEMINI_MODEL', 'gemini-3.8-flash'),
    sor: async (soru, model) => {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
      const basliklar = { 'x-goog-api-key': process.env.GEMINI_API_KEY };
      let d; let not;
      try {
        d = await postJson(url, { contents: [{ parts: [{ text: soru }] }], tools: [{ google_search: {} }] }, basliklar);
      } catch (e) {
        if (!e.message.startsWith('HTTP 429')) throw e;
        d = await postJson(url, { contents: [{ parts: [{ text: soru }] }] }, basliklar);
        not = 'aramasız: Google Search kotası yok (faturalandırma açılınca aramalı sorulur)';
      }
      const aday = d.candidates?.[0] || {};
      return {
        metin: (aday.content?.parts || []).map((p) => p.text || '').join('\n'),
        kaynaklar: (aday.groundingMetadata?.groundingChunks || []).map((c) => [c.web?.uri, c.web?.title].filter(Boolean).join(' ')),
        not,
      };
    },
  },
  perplexity: {
    // (24.10.2026) Sonar → Agent API: /chat/completions 403 döner; model yerine "effort" (sonar = fast).
    // Raporda model sütununa effort yazılır. Yanıt: output[] içinde type=message (metin) ve type=search_results (kaynak).
    anahtar: 'PERPLEXITY_API_KEY', model: () => env('PERPLEXITY_EFFORT', 'fast'),
    sor: async (soru, effort) => {
      const d = await postJson('https://api.perplexity.ai/v1/agent',
        { effort, input: soru },
        { Authorization: `Bearer ${process.env.PERPLEXITY_API_KEY}` });
      const metin = []; const kaynak = [];
      for (const o of d.output || []) {
        if (o.type === 'message') for (const c of o.content || []) if (c.text) metin.push(c.text);
        if (o.type === 'search_results') for (const r of o.results || []) if (r.url) kaynak.push(r.url);
      }
      return { metin: metin.join('\n') || d.output_text || '', kaynaklar: kaynak };
    },
  },
  grok: {
    anahtar: 'XAI_API_KEY', model: () => env('XAI_MODEL', 'grok-4'),
    sor: async (soru, model) => {
      const basliklar = { Authorization: `Bearer ${process.env.XAI_API_KEY}` };
      try {
        return responsesAyikla(await postJson('https://api.x.ai/v1/responses', { model, input: soru, tools: [{ type: 'web_search' }, { type: 'x_search' }] }, basliklar));
      } catch (e) { // aramalı uç desteklenmiyorsa aramasız sohbete düş (raporda işaretlenir)
        // Kredi/anahtar/hız sınırı hatasında aramasız uç da aynı hatayı verir: boşuna ikinci istek atma.
        if (['kota', 'yetki', 'hiz', 'gecici'].includes(hataSinifla(e).tur)) throw e;
        const d = await postJson('https://api.x.ai/v1/chat/completions', { model, messages: [{ role: 'user', content: soru }] }, basliklar);
        return { metin: d.choices?.[0]?.message?.content || '', kaynaklar: d.citations || [], not: `aramasız: ${e.message.slice(0, 80)}` };
      }
    },
  },
  claude: {
    anahtar: 'ANTHROPIC_API_KEY', model: () => env('ANTHROPIC_MODEL', 'claude-sonnet-5-5'),
    sor: async (soru, model) => {
      const d = await postJson('https://api.anthropic.com/v1/messages',
        { model, max_tokens: 2000, messages: [{ role: 'user', content: soru }], tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 3 }] },
        // Çalışma alanına bağlı olmayan anahtar "anthropic-workspace-id" başlığı ister (ANTHROPIC_WORKSPACE_ID=wrkspc_...)
        { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', ...(process.env.ANTHROPIC_WORKSPACE_ID ? { 'anthropic-workspace-id': process.env.ANTHROPIC_WORKSPACE_ID } : {}) });
      const metin = []; const kaynak = [];
      for (const b of d.content || []) {
        if (b.type === 'text') { metin.push(b.text); for (const c of b.citations || []) if (c.url) kaynak.push(c.url); }
        if (b.type === 'web_search_tool_result' && Array.isArray(b.content)) for (const r of b.content) if (r.url) kaynak.push(r.url);
      }
      return { metin: metin.join(''), kaynaklar: kaynak };
    },
  },
};

// Yanıtta bir adın ilk geçtiği konum (Türkçe büyük/küçük harf duyarsız, TAM KELİME: "Günce" ≠ "güncel")
const kucuk = (s) => s.toLocaleLowerCase('tr-TR');
const kacis = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const konum = (metin, ad) => kucuk(metin).search(new RegExp(`(?<![\\p{L}\\p{N}])${kacis(kucuk(ad))}(?![\\p{L}\\p{N}])`, 'u'));
const markaKonum = (metin) => {
  const k = [marka.desen, ...(marka.digerDesenler || [])].map((d) => konum(metin, d)).filter((x) => x >= 0);
  return k.length ? Math.min(...k) : -1;
};

function cozumle(metin, kaynaklar) {
  const anilanlar = [marka.ad, ...rakipler]
    // (28.11.2026) marka.digerDesenler: aynı markanın başka yazımları ("YSN Soft" ↔ "ysnsoft"); en erken eşleşme sayılır
    .map((ad) => ({ ad, k: ad === marka.ad ? markaKonum(metin) : konum(metin, ad) }))
    .filter((x) => x.k >= 0).sort((a, b) => a.k - b.k);
  const sira = anilanlar.findIndex((x) => x.ad === marka.ad);
  return {
    kglexGeciyor: sira >= 0,
    sira: sira >= 0 ? sira + 1 : null,
    anilanlar: anilanlar.map((x) => x.ad),
    kglexKaynak: kaynaklar.some((u) => String(u).toLowerCase().includes(marka.alanAdi)),
    kaynakSayisi: kaynaklar.length,
  };
}

const secilen = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const istenen = Object.entries(SAGLAYICILAR).filter(([ad]) => !secilen.length || secilen.includes(ad));
// (24.12.2026) Claude OTOMATİK SORULMAZ (web aramalı sorular API kredisinin neredeyse tamamını tüketiyordu); diğerleri haftalık.
// Elle ölçmek için adını verin: node izle.mjs claude (varsa --proje=… --dil=… --kume=… ile)
const YALNIZ_ELLE = ['claude'];
const elleKaldi = secilen.length ? [] : YALNIZ_ELLE;
const aktif = istenen.filter(([ad, s]) => process.env[s.anahtar] && !elleKaldi.includes(ad));
const atlanan = istenen.filter(([ad, s]) => !process.env[s.anahtar] || elleKaldi.includes(ad)).map(([ad, s]) => (elleKaldi.includes(ad) ? `${ad} (yalnız elle ölçülür)` : `${ad} (${s.anahtar} yok)`));
if (!aktif.length) { console.error(`Sorgulanacak sağlayıcı yok. .env dosyasına anahtar ekleyin. Atlanan: ${atlanan.join(', ')}`); process.exit(1); }

// (02.11.2026) Tek çalıştırma kilidi: platform paneli ("Şimdi Ölç"), Pazartesi zamanlayıcısı ve IZLE.bat aynı kilidi görür.
// Canlı pid'li ve 3 saatten genç kilit varsa çıkılır; bayat kilit devralınır. Panel aynı dosyayı okur (kglex_back lib/ai-gorunurluk.ts).
const KILIT = join(KOK, `.izle${EK}.lock`);
const kilitAl = () => { try { writeFileSync(KILIT, JSON.stringify({ pid: process.pid, baslangic: new Date().toISOString() }), { flag: 'wx' }); return true; } catch { return false; } };
if (!kilitAl()) {
  let k = {};
  try { k = JSON.parse(readFileSync(KILIT, 'utf8')); } catch { /* yarım yazılmış */ }
  let yasiyor = false;
  try { process.kill(Number(k.pid), 0); yasiyor = true; } catch (e) { yasiyor = e?.code === 'EPERM'; }
  if (yasiyor && Date.now() - new Date(k.baslangic).getTime() < 3 * 3600_000) { console.log(`Ölçüm zaten sürüyor (pid ${k.pid}, ${k.baslangic}); çıkıldı.`); process.exit(0); }
  rmSync(KILIT, { force: true });
  if (!kilitAl()) { console.log('Kilit alınamadı (aynı anda başka çalıştırma); çıkıldı.'); process.exit(0); }
}
process.on('exit', () => { try { if (JSON.parse(readFileSync(KILIT, 'utf8')).pid === process.pid) rmSync(KILIT, { force: true }); } catch { /* yok */ } });

const tarih = new Date().toISOString().slice(0, 10);
const sonuclar = [];
for (const [ad, s] of aktif) {
  const model = s.model();
  let kalici = null; // { hata, sinif }: kredi/model/anahtar hatası → kalan sorular sorulmaz
  for (let i = 0; i < sorular.length; i++) {
    const soru = sorular[i];
    if (kalici) { // sorulmadı; geçmişte/karşılaştırmada sıradan hata satırı gibi durur (yanlış "düştü" üretmez)
      sonuclar.push({ saglayici: ad, model, soruNo: i + 1, soru, hata: kalici.hata, hataTuru: kalici.sinif.tur, atlandi: true });
      continue;
    }
    process.stdout.write(`${ad} #${i + 1} … `);
    try {
      // Sıradan hız sınırı (429) / sunucu yoğun (503, 529): en çok 2 kez, Retry-After ya da 15 sn → 45 sn bekleyip yeniden sor.
      let yanit;
      for (let deneme = 0; ; deneme++) {
        try { yanit = await s.sor(soru, model); break; } catch (e) {
          const sinif = hataSinifla(e);
          if (deneme >= 2 || !['hiz', 'gecici'].includes(sinif.tur)) throw e;
          const sn = Number.isFinite(e.bekle) ? Math.min(Math.max(e.bekle, 1), 90) : [15, 45][deneme];
          process.stdout.write(`${sinif.neden}, ${sn} sn bekleniyor … `);
          await bekleMs(sn * 1000);
        }
      }
      const { metin, kaynaklar, not } = yanit;
      const c = cozumle(metin, kaynaklar);
      // Marka sorunun içinde geçiyorsa ("KGLEX nedir?") cevapta adın geçmesi bir şey kanıtlamaz (model "bulamadım" da
      // diyebilir): bu sorularda yalnız kglex.com kaynak gösterildiyse "anıldı" sayılır.
      if (konum(soru, marka.desen) >= 0 && !c.kglexKaynak) { c.kglexGeciyor = false; c.sira = null; }
      sonuclar.push({ saglayici: ad, model, soruNo: i + 1, soru, ...c, not, metin, kaynaklar });
      console.log(c.kglexGeciyor ? `${marka.ad} ✓ (${c.sira}. sırada${c.kglexKaynak ? ', kaynak' : ''})` : `${marka.ad} yok [${c.anilanlar.join(', ') || '-'}]`);
    } catch (e) {
      const sinif = hataSinifla(e);
      sonuclar.push({ saglayici: ad, model, soruNo: i + 1, soru, hata: e.message, hataTuru: sinif.tur });
      if (sinif.kalici) {
        kalici = { hata: e.message, sinif };
        const kalan = sorular.length - i - 1;
        console.log(`ölçülemedi\n${ad}: ${sinif.neden} (${sinif.etiket}) — bu sağlayıcı atlandı${kalan ? ` (kalan ${kalan} soru sorulmadı)` : ''}`);
      } else console.log(`HATA ${e.message.slice(0, 120)}`);
    }
  }
}

// Önceki çalıştırma (fark için)
const oncekiDosya = readdirSync(RAPOR).filter((f) => new RegExp(`^\\d{4}-\\d{2}-\\d{2}${EK}\\.json$`).test(f) && f !== `${tarih}${EK}.json`).sort().pop();
const onceki = oncekiDosya ? JSON.parse(readFileSync(join(RAPOR, oncekiDosya), 'utf8')) : null;
const oncekiBul = (s) => onceki?.sonuclar.find((o) => o.saglayici === s.saglayici && o.soru === s.soru);

// Aynı gün başka sağlayıcılarla da çalıştırıldıysa birleştir (yalnız şimdi sorulan sağlayıcıların satırları yenilenir).
const bugunDosya = join(RAPOR, `${tarih}${EK}.json`);
if (existsSync(bugunDosya)) {
  const simdiki = new Set(aktif.map(([ad]) => ad));
  const eski = JSON.parse(readFileSync(bugunDosya, 'utf8')).sonuclar.filter((s) => !simdiki.has(s.saglayici));
  sonuclar.unshift(...eski);
  for (const ad of new Set(eski.map((s) => s.saglayici))) if (!aktif.some(([a]) => a === ad)) aktif.push([ad, SAGLAYICILAR[ad]]);
}
writeFileSync(bugunDosya, JSON.stringify({ tarih, sonuclar }, null, 2));

const csv = join(RAPOR, `gecmis${EK}.csv`);
if (!existsSync(csv)) writeFileSync(csv, `﻿tarih;saglayici;model;soru_no;${marka.desen}_geciyor;sira;${marka.desen}_kaynak;anilanlar;hata\n`);
for (const s of sonuclar) {
  appendFileSync(csv, [tarih, s.saglayici, s.model, s.soruNo, s.hata ? '' : s.kglexGeciyor ? 1 : 0, s.sira ?? '', s.kglexKaynak ? 1 : 0, (s.anilanlar || []).join('|'), s.hata ? 'HATA' : ''].join(';') + '\n');
}

// Markdown özet
const gecerli = sonuclar.filter((s) => !s.hata);
const oran = (liste) => (liste.length ? `${liste.filter((s) => s.kglexGeciyor).length}/${liste.length}` : '-');
const anilmaSayimi = {};
for (const s of gecerli) for (const a of s.anilanlar) anilmaSayimi[a] = (anilmaSayimi[a] || 0) + 1;
// (21.12.2026) Sağlayıcı durumu: hiç geçerli yanıtı olmayan sağlayıcı "ölçülemedi" sayılır (neden: ilk hatanın sınıfı).
// Satırdaki hata metninden türetilir; böylece aynı gün birleştirilen eski satırlar için de doğru çıkar.
const durumlar = aktif.map(([ad]) => {
  const hepsi = sonuclar.filter((s) => s.saglayici === ad);
  const iyi = hepsi.filter((s) => !s.hata);
  const hatali = hepsi.filter((s) => s.hata);
  const kaliciSatir = hatali.map((s) => hataSinifla({ message: s.hata })).find((x) => x.kalici);
  const neden = kaliciSatir ? `${kaliciSatir.neden}, ${kaliciSatir.etiket}` : hatali.length ? hataSinifla({ message: hatali[0].hata }).etiket : '';
  return { ad, model: hepsi[0]?.model || '-', iyi, hataSayisi: hatali.length, neden, olculemedi: hepsi.length > 0 && !iyi.length };
});
const olculemeyen = durumlar.filter((d) => d.olculemedi);
const kismi = durumlar.filter((d) => !d.olculemedi && d.hataSayisi);
const olculemeyenAdlar = new Set(olculemeyen.map((d) => d.ad));
const md = [
  `# Yapay zekâ görünürlük raporu — ${marka.ad} — ${tarih}${KUME === 'genel' ? '' : ` (${KUME} soruları)`}`, '',
  `${marka.ad} anılma: **${oran(gecerli)}** yanıt${onceki ? ` (önceki ${onceki.tarih}: ${oran(onceki.sonuclar.filter((s) => !s.hata))})` : ''}`,
  atlanan.length ? `Atlanan: ${atlanan.join(', ')}` : '',
  ...(olculemeyen.length ? ['', `⚠ Ölçülemeyen sağlayıcılar: ${olculemeyen.map((d) => `${d.ad} (${d.neden})`).join('; ')}. Bu sağlayıcılar anılma oranına dahil değildir; önceki raporla karşılaştırırken paydaya dikkat edin.`] : []),
  ...(kismi.length ? ['', `⚠ Kısmen ölçülen: ${kismi.map((d) => `${d.ad} (${d.hataSayisi} soru yanıtsız: ${d.neden})`).join('; ')}`] : []),
  '',
  '## Sağlayıcı bazında', '', `| Sağlayıcı | Model | ${marka.ad} anıldı | ${marka.alanAdi} kaynak |`, '|---|---|---|---|',
  ...durumlar.map((d) => (d.olculemedi
    ? `| ${d.ad} | ${d.model} | ölçülemedi: ${d.neden} | - |`
    : `| ${d.ad} | ${d.model} | ${oran(d.iyi)}${d.hataSayisi ? ` (${d.hataSayisi} soru yanıtsız)` : ''} | ${d.iyi.filter((s) => s.kglexKaynak).length} |`)),
  '', '## Kim anılıyor (yanıt sayısı)', '', ...Object.entries(anilmaSayimi).sort((a, b) => b[1] - a[1]).map(([a, n]) => `- ${a}: ${n}`),
  '', '## Soru bazında', '',
  ...(olculemeyen.length ? [`Ölçülemeyen sağlayıcıların (${olculemeyen.map((d) => d.ad).join(', ')}) satırları gösterilmedi.`, ''] : []),
  `| # | Soru | Sağlayıcı | ${marka.ad} | Değişim | Anılanlar |`, '|---|---|---|---|---|---|',
  ...sonuclar.filter((s) => !olculemeyenAdlar.has(s.saglayici)).map((s) => {
    const o = oncekiBul(s);
    const simdi = s.hata ? (s.atlandi ? 'sorulmadı' : 'HATA') : s.kglexGeciyor ? `✓ ${s.sira}.` : '—';
    const fark = !o || o.hata || s.hata || o.kglexGeciyor === s.kglexGeciyor ? '' : s.kglexGeciyor ? '🟢 yeni' : '🔴 düştü';
    return `| ${s.soruNo} | ${s.soru.slice(0, 60)} | ${s.saglayici} | ${simdi} | ${fark} | ${(s.anilanlar || []).join(', ')}${s.not ? ` (${s.not})` : ''} |`;
  }),
  '', `Ham yanıtlar: raporlar/${tarih}${EK}.json`,
].join('\n');
writeFileSync(join(RAPOR, `${tarih}${EK}.md`), md);
if (olculemeyen.length) console.log(`\nÖlçülemeyen sağlayıcılar: ${olculemeyen.map((d) => `${d.ad} (${d.neden})`).join('; ')}`);
console.log(`${olculemeyen.length ? '' : '\n'}${marka.ad} anılma: ${oran(gecerli)} — rapor: ${join(RAPOR, `${tarih}${EK}.md`)}`);
