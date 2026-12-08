'use client';

import { useId, useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronDown, Eye, EyeOff, Loader2, PlugZap, Settings2, Sparkles, XCircle } from 'lucide-react';
import { HESAP_RENKLERI, type BaglantiTesti, type HesapGirdisi, type PostaHesap, type SmtpGuvenlik } from '@/lib/posta/tipler';
import { postaApi } from '@/lib/posta/istemci';
import SiteLogo from './SiteLogo';
import { cn } from './yardimcilar';

interface Alanlar {
  etiket: string;
  email: string;
  gonderenAd: string;
  renk: string;
  imapHost: string;
  imapPort: string;
  imapSecure: boolean;
  imapUser: string;
  imapPass: string;
  smtpHost: string;
  smtpPort: string;
  smtpSecure: SmtpGuvenlik;
  smtpUser: string;
  smtpPass: string;
  aktif: boolean;
  varsayilan: boolean;
  logoUrl: string;
  imzaUnvan: string;
  imzaTelefon: string;
  imzaWeb: string;
}
type OtoAlan = 'imapHost' | 'imapUser' | 'smtpHost' | 'smtpUser' | 'etiket';

const HAZIR = {
  plesk: { ad: 'Kendi sunucum (Plesk)', not: 'Siteniz bizim sunucudaysa: mail.alanadı, IMAP 993 SSL, SMTP 465 SSL.' },
  gmail: { ad: 'Gmail / Workspace', not: 'Gmail ve Google Workspace normal şifreyle değil, 16 haneli "Uygulama Parolası" ile bağlanır.' },
  outlook: { ad: 'Outlook / Microsoft 365', not: 'Outlook/Microsoft 365 için hesabınızda oluşturacağınız "Uygulama Parolası" gerekir.' },
} as const;
type HazirAd = keyof typeof HAZIR;

function hazirAyar(ad: HazirAd, email: string): Pick<Alanlar, 'imapHost' | 'imapPort' | 'imapSecure' | 'smtpHost' | 'smtpPort' | 'smtpSecure'> {
  if (ad === 'gmail') return { imapHost: 'imap.gmail.com', imapPort: '993', imapSecure: true, smtpHost: 'smtp.gmail.com', smtpPort: '465', smtpSecure: 'ssl' };
  if (ad === 'outlook') return { imapHost: 'outlook.office365.com', imapPort: '993', imapSecure: true, smtpHost: 'smtp.office365.com', smtpPort: '587', smtpSecure: 'starttls' };
  const alan = email.split('@')[1]?.trim().toLowerCase() || '';
  const host = alan ? `mail.${alan}` : '';
  return { imapHost: host, imapPort: '993', imapSecure: true, smtpHost: host, smtpPort: '465', smtpSecure: 'ssl' };
}

function otomatikEtiket(email: string): string {
  const e = email.trim().toLowerCase();
  if (!e.includes('@')) return '';
  const [yerel, alan] = e.split('@');
  const markaHam = (alan || '').split('.')[0] || '';
  const marka = markaHam ? markaHam.charAt(0).toLocaleUpperCase('tr-TR') + markaHam.slice(1) : '';
  if (!marka) return yerel || '';
  return yerel ? `${marka} — ${yerel}` : marka;
}

function baslangic(h: PostaHesap | null, hesaplar: PostaHesap[], taslak?: HesapGirdisi | null): Alanlar {
  if (h) {
    return {
      etiket: h.etiket, email: h.email, gonderenAd: h.gonderenAd ?? '', renk: h.renk,
      imapHost: h.imapHost, imapPort: String(h.imapPort), imapSecure: h.imapSecure, imapUser: h.imapUser, imapPass: '',
      smtpHost: h.smtpHost, smtpPort: String(h.smtpPort), smtpSecure: h.smtpSecure, smtpUser: h.smtpUser, smtpPass: '',
      aktif: h.aktif, varsayilan: h.varsayilan,
      logoUrl: h.logoUrl ?? '', imzaUnvan: h.imzaUnvan ?? '', imzaTelefon: h.imzaTelefon ?? '', imzaWeb: h.imzaWeb ?? '',
    };
  }
  const bos: Alanlar = {
    etiket: '', email: '', gonderenAd: '', renk: HESAP_RENKLERI[hesaplar.length % HESAP_RENKLERI.length],
    imapHost: '', imapPort: '993', imapSecure: true, imapUser: '', imapPass: '',
    smtpHost: '', smtpPort: '465', smtpSecure: 'ssl', smtpUser: '', smtpPass: '',
    aktif: true, varsayilan: hesaplar.length === 0,
    logoUrl: '', imzaUnvan: '', imzaTelefon: '', imzaWeb: '',
  };
  if (taslak) {
    return {
      ...bos,
      etiket: taslak.etiket, email: taslak.email, gonderenAd: taslak.gonderenAd ?? '',
      imapHost: taslak.imapHost, imapPort: String(taslak.imapPort ?? 993), imapSecure: taslak.imapSecure !== false, imapUser: taslak.imapUser,
      smtpHost: taslak.smtpHost, smtpPort: String(taslak.smtpPort ?? 465), smtpSecure: taslak.smtpSecure ?? 'ssl', smtpUser: taslak.smtpUser,
    };
  }
  return bos;
}

export default function HesapFormu({
  hesap,
  hesaplar,
  anahtarVar,
  taslak,
  onKaydedildi,
  onIptal,
}: {
  hesap: PostaHesap | null;
  hesaplar: PostaHesap[];
  anahtarVar: boolean;
  taslak?: HesapGirdisi | null;
  onKaydedildi: (h: PostaHesap) => void;
  onIptal: () => void;
}) {
  const id = useId();
  const [f, setF] = useState<Alanlar>(() => baslangic(hesap, hesaplar, taslak));
  const [dokunulan, setDokunulan] = useState<Set<OtoAlan>>(() =>
    new Set(hesap || taslak ? ['imapHost', 'imapUser', 'smtpHost', 'smtpUser', 'etiket'] : []),
  );
  // Yeni hesapta yalın "E-posta + Parola" görünümü; düzenlemede tüm gelişmiş ayarlar açık
  const [gelismisAcik, setGelismisAcik] = useState(Boolean(hesap));
  const [parolaGoster, setParolaGoster] = useState(false);
  const [bulunanSaglayici, setBulunanSaglayici] = useState<{ ad: string; uygulamaParolasi: boolean } | null>(null);
  const [kesfediliyor, setKesfediliyor] = useState(false);

  const odakParola = !hesap && !!taslak;
  const [ayniParola, setAyniParola] = useState(true);
  const [hazir, setHazir] = useState<HazirAd | null>(() => {
    if (!hesap) return null;
    if (/gmail\.com$/i.test(hesap.imapHost)) return 'gmail';
    if (/office365\.com$/i.test(hesap.imapHost)) return 'outlook';
    return 'plesk';
  });
  const [test, setTest] = useState<BaglantiTesti | null>(null);
  const [testEdiliyor, setTestEdiliyor] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  const degis = <K extends keyof Alanlar>(k: K, v: Alanlar[K]) => {
    setF((o) => ({ ...o, [k]: v }));
    if (k === 'imapHost' || k === 'imapUser' || k === 'smtpHost' || k === 'smtpUser' || k === 'etiket') {
      setDokunulan((d) => new Set(d).add(k as OtoAlan));
    }
    setTest(null);
  };

  const emailDegis = (email: string) => {
    setTest(null);
    setBulunanSaglayici(null);
    const alan = email.split('@')[1]?.trim().toLowerCase() || '';
    const otoHazir: HazirAd =
      alan === 'gmail.com' || alan === 'googlemail.com'
        ? 'gmail'
        : ['outlook.com', 'hotmail.com', 'hotmail.com.tr', 'live.com', 'msn.com'].includes(alan)
          ? 'outlook'
          : hazir === 'gmail' || hazir === 'outlook'
            ? hazir
            : 'plesk';
    setF((o) => {
      const yeni = { ...o, email };
      const kalip = hazirAyar(otoHazir, email);
      if (!dokunulan.has('etiket')) yeni.etiket = otomatikEtiket(email);
      if (!dokunulan.has('imapUser')) yeni.imapUser = email.trim();
      if (!dokunulan.has('smtpUser')) yeni.smtpUser = email.trim();
      if (!dokunulan.has('imapHost')) Object.assign(yeni, { imapHost: kalip.imapHost, imapPort: kalip.imapPort, imapSecure: kalip.imapSecure });
      if (!dokunulan.has('smtpHost')) Object.assign(yeni, { smtpHost: kalip.smtpHost, smtpPort: kalip.smtpPort, smtpSecure: kalip.smtpSecure });
      return yeni;
    });
  };

  /** E-posta alanı çıkıldığında DNS MX ile sunucuyu otomatik tespit et (sadece hızlı kurulumda). */
  const sunucuOtomatikBul = async (emailVal?: string): Promise<Alanlar> => {
    const e = (emailVal ?? f.email).trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) || dokunulan.has('imapHost')) return f;
    setKesfediliyor(true);
    try {
      const y = await postaApi.sunucuBul(e);
      setBulunanSaglayici({ ad: y.saglayiciAd, uygulamaParolasi: y.uygulamaParolasiGerekli });
      if (y.saglayici === 'gmail') setHazir('gmail');
      else if (y.saglayici === 'outlook') setHazir('outlook');
      else setHazir('plesk');
      const guncel: Alanlar = {
        ...f,
        email: e,
        etiket: f.etiket.trim() || otomatikEtiket(e),
        imapHost: y.imapHost,
        imapPort: String(y.imapPort),
        imapSecure: y.imapSecure,
        imapUser: f.imapUser.trim() || e,
        smtpHost: y.smtpHost,
        smtpPort: String(y.smtpPort),
        smtpSecure: y.smtpSecure,
        smtpUser: f.smtpUser.trim() || e,
      };
      setF(guncel);
      return guncel;
    } catch {
      return f;
    } finally {
      setKesfediliyor(false);
    }
  };

  const hazirUygula = (ad: HazirAd) => {
    setHazir(ad);
    setTest(null);
    setAyniParola(true);
    setF((o) => ({
      ...o,
      ...hazirAyar(ad, o.email),
      ...(o.email.trim() ? { imapUser: o.email.trim(), smtpUser: o.email.trim() } : {}),
    }));
  };

  const girdi = (kaynak: Alanlar = f): HesapGirdisi | string => {
    const e = kaynak.email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return 'Geçerli bir e-posta adresi yazın.';
    const etiket = kaynak.etiket.trim() || otomatikEtiket(e);
    if (!etiket) return 'Kısa ad (etiket) gerekli.';
    if (!kaynak.imapHost.trim() || !(kaynak.imapUser.trim() || e)) return 'IMAP sunucusu ve kullanıcı adı gerekli.';
    if (!kaynak.smtpHost.trim() || !(kaynak.smtpUser.trim() || e)) return 'SMTP sunucusu ve kullanıcı adı gerekli.';
    const ip = Number(kaynak.imapPort), sp = Number(kaynak.smtpPort);
    if (!Number.isInteger(ip) || ip < 1 || ip > 65535 || !Number.isInteger(sp) || sp < 1 || sp > 65535) return 'Port 1–65535 arasında olmalı.';
    const smtpPass = ayniParola ? kaynak.imapPass : kaynak.smtpPass;
    if (!hesap && (!kaynak.imapPass || !smtpPass)) return 'Parola gerekli.';
    return {
      etiket, email: e, gonderenAd: kaynak.gonderenAd.trim() || null, renk: kaynak.renk,
      imapHost: kaynak.imapHost.trim(), imapPort: ip, imapSecure: kaynak.imapSecure, imapUser: kaynak.imapUser.trim() || e,
      smtpHost: kaynak.smtpHost.trim(), smtpPort: sp, smtpSecure: kaynak.smtpSecure, smtpUser: kaynak.smtpUser.trim() || e,
      aktif: kaynak.aktif, varsayilan: kaynak.varsayilan,
      logoUrl: kaynak.logoUrl.trim() || null,
      imzaUnvan: kaynak.imzaUnvan.trim() || null,
      imzaTelefon: kaynak.imzaTelefon.trim() || null,
      imzaWeb: kaynak.imzaWeb.trim() || null,
      ...(kaynak.imapPass ? { imapPass: kaynak.imapPass } : {}),
      ...(smtpPass ? { smtpPass } : {}),
    };
  };

  const testEt = async () => {
    const guncel = !gelismisAcik ? await sunucuOtomatikBul() : f;
    const g = girdi(guncel);
    if (typeof g === 'string') return setHata(g);
    setHata(null);
    setTestEdiliyor(true);
    try {
      const sonuc = await postaApi.baglantiTesti({ ...g, ...(hesap ? { id: hesap.id } : {}) });
      setTest(sonuc);
      if ((sonuc.imap && !sonuc.imap.ok) || (sonuc.smtp && !sonuc.smtp.ok)) {
        setGelismisAcik(true);
      }
    } catch (e) {
      setHata(e instanceof Error ? e.message : 'Test yapılamadı.');
      setGelismisAcik(true);
    } finally {
      setTestEdiliyor(false);
    }
  };

  const kaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (kaydediliyor || !anahtarVar) return;
    setHata(null);
    setKaydediliyor(true);
    try {
      // Hızlı kurulumda: önce DNS MX ile sunucuyu bul, bağlantıyı doğrula; başarısız olursa Gelişmiş Ayarlar'ı aç!
      const guncel = !hesap && !gelismisAcik ? await sunucuOtomatikBul() : f;
      const g = girdi(guncel);
      if (typeof g === 'string') {
        setHata(g);
        setKaydediliyor(false);
        return;
      }
      if (!hesap && !gelismisAcik) {
        const t = await postaApi.baglantiTesti(g);
        setTest(t);
        if ((t.imap && !t.imap.ok) || (t.smtp && !t.smtp.ok)) {
          setHata('Otomatik bağlantı kurulamadı. Aşağıdaki Gelişmiş Ayarlar bölümünden sunucu veya parolayı kontrol edebilirsiniz.');
          setGelismisAcik(true);
          setKaydediliyor(false);
          return;
        }
      }
      const y = hesap ? await postaApi.hesapGuncelle(hesap.id, g) : await postaApi.hesapEkle(g);
      onKaydedildi(y.hesap);
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'Kaydedilemedi.');
      setGelismisAcik(true);
      setKaydediliyor(false);
    }
  };

  const giris = 'w-full min-h-11 px-3 rounded-xl bg-[#F5F5F7] border border-black/[0.08] text-[16px] sm:text-[14px] placeholder:text-[#8E8E93] focus:bg-white focus:border-[#0071E3]';
  const etiketCls = 'block text-[13px] font-medium text-[#1D1D1F] mb-1';
  const parolaNotu = hesap ? 'kayıtlı — değiştirmek için yazın' : '';

  const sonuc = (ad: string, s: { ok: boolean; error?: string } | null) =>
    s === null ? (
      <p className="text-[13px] text-[#6E6E73]">{ad}: denenmedi</p>
    ) : (
      <p className={cn('flex items-start gap-1.5 text-[13px]', s.ok ? 'text-[#0B815A]' : 'text-red-700')}>
        {s.ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />}
        <span className="min-w-0 break-words">
          <span className="font-semibold">{ad}:</span> {s.ok ? 'bağlantı başarılı' : s.error || 'bağlanılamadı'}
        </span>
      </p>
    );

  return (
    <form onSubmit={kaydet} noValidate className="space-y-4">
      {/* Hızlı Kurulum: Yalnızca E-posta + Parola */}
      <fieldset className="space-y-3">
        <legend className="sr-only">Hesap bilgileri</legend>
        {!hesap && !gelismisAcik && (
          <div className="flex items-center gap-2.5 rounded-2xl bg-[#F8FBFF] border border-[#0071E3]/15 px-3.5 py-2.5 text-[12.5px] text-[#1D1D1F]">
            <Sparkles className="w-4 h-4 text-[#0071E3] shrink-0" aria-hidden="true" />
            <span>Sadece e-posta ve parolanızı yazın; sunucu ayarlarını otomatik algılayıp bağlanalım.</span>
          </div>
        )}

        <div>
          <label htmlFor={`${id}-email`} className={etiketCls}>E-posta adresi</label>
          <div className="relative flex items-center gap-2">
            {f.email.includes('@') && (
              <SiteLogo email={f.email} etiket={f.etiket || f.email} renk={f.renk} logoUrl={f.logoUrl} boyut="lg" />
            )}
            <input
              id={`${id}-email`}
              data-ilk-odak={odakParola ? undefined : true}
              type="email"
              inputMode="email"
              autoComplete="off"
              value={f.email}
              onChange={(e) => emailDegis(e.target.value)}
              onBlur={() => {
                if (!hesap && !gelismisAcik) void sunucuOtomatikBul();
              }}
              placeholder="ornek@siteniz.com veya ad@gmail.com"
              className={giris}
            />
          </div>
          {kesfediliyor && (
            <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-[#6E6E73]">
              <Loader2 className="w-3 h-3 animate-spin" /> Sunucu ayarları algılanıyor…
            </p>
          )}
          {bulunanSaglayici && !kesfediliyor && (
            <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-emerald-700 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              Algılanan sunucu: {bulunanSaglayici.ad}
            </p>
          )}
        </div>

        {/* Hızlı kurulumda tek parola kutusu */}
        {!gelismisAcik && (
          <div>
            <label htmlFor={`${id}-hizli-pass`} className={etiketCls}>
              {bulunanSaglayici?.uygulamaParolasi || hazir === 'gmail' || hazir === 'outlook'
                ? 'Uygulama Parolası'
                : 'Parola'}
            </label>
            <div className="relative">
              <input
                id={`${id}-hizli-pass`}
                data-ilk-odak={odakParola ? true : undefined}
                type={parolaGoster ? 'text' : 'password'}
                autoComplete="new-password"
                value={f.imapPass}
                onChange={(e) => degis('imapPass', e.target.value)}
                placeholder={
                  bulunanSaglayici?.uygulamaParolasi || hazir === 'gmail'
                    ? '16 haneli Google Uygulama Parolası'
                    : 'E-posta parolanız'
                }
                className={cn(giris, 'pr-11')}
              />
              <button
                type="button"
                onClick={() => setParolaGoster((v) => !v)}
                aria-label={parolaGoster ? 'Parolayı gizle' : 'Parolayı göster'}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full text-[#6E6E73] hover:bg-black/[0.06]"
              >
                {parolaGoster ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {(bulunanSaglayici?.uygulamaParolasi || hazir === 'gmail') && (
              <p className="mt-1.5 text-[11.5px] text-[#515154]">
                Gmail / Google Workspace için 2 Adımlı Doğrulama açık olmalı ve 16 haneli <b>Uygulama Parolası</b> girilmelidir (boşluklar otomatik temizlenir).
              </p>
            )}
          </div>
        )}
      </fieldset>

      {/* Gelişmiş Ayarlar aç/kapa düğmesi */}
      <button
        type="button"
        onClick={() => setGelismisAcik((v) => !v)}
        aria-expanded={gelismisAcik}
        className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-[#F5F5F7] hover:bg-black/[0.06] border border-black/[0.06] text-[12.5px] font-semibold text-[#1D1D1F] transition-colors"
      >
        <span className="inline-flex items-center gap-2">
          <Settings2 className="w-4 h-4 text-[#0071E3]" aria-hidden="true" />
          Gelişmiş ayarlar (IMAP, SMTP, etiket, renk, imza)
        </span>
        <ChevronDown className={cn('w-4 h-4 text-[#6E6E73] transition-transform', gelismisAcik && 'rotate-180')} aria-hidden="true" />
      </button>

      {gelismisAcik && (
        <div className="space-y-5 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor={`${id}-etiket`} className={etiketCls}>Kısa ad</label>
              <input id={`${id}-etiket`} type="text" value={f.etiket} onChange={(e) => degis('etiket', e.target.value)} placeholder="KGLEX — yasin" className={giris} />
            </div>
            <div>
              <label htmlFor={`${id}-ad`} className={etiketCls}>Gönderen adı <span className="font-normal text-[#6E6E73]">(isteğe bağlı)</span></label>
              <input id={`${id}-ad`} type="text" value={f.gonderenAd} onChange={(e) => degis('gonderenAd', e.target.value)} placeholder="Yasin YILDIRIM" className={giris} />
            </div>
          </div>

          <div role="radiogroup" aria-label="Hesap rengi" className="flex flex-wrap items-center gap-1">
            <span className="text-[13px] font-medium mr-2">Renk</span>
            {HESAP_RENKLERI.map((r) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={f.renk === r}
                aria-label={`Renk ${r}`}
                onClick={() => degis('renk', r)}
                className="w-11 h-11 flex items-center justify-center rounded-full"
              >
                <span className={cn('w-6 h-6 rounded-full', f.renk === r && 'ring-2 ring-offset-2 ring-[#1D1D1F]')} style={{ backgroundColor: r }} />
              </button>
            ))}
          </div>

          <div>
            <p className="text-[13px] font-medium mb-1.5">Hazır ayar</p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(HAZIR) as HazirAd[]).map((k) => (
                <button key={k} type="button" onClick={() => hazirUygula(k)} aria-pressed={hazir === k} className={cn('min-h-11 sm:min-h-9 px-3.5 rounded-full text-[13px] font-medium', hazir === k ? 'bg-[#1D1D1F] text-white' : 'bg-black/[0.05] text-[#1D1D1F] hover:bg-black/[0.08]')}>
                  {HAZIR[k].ad}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[12px] text-[#6E6E73]">{HAZIR[hazir ?? 'plesk'].not}</p>
            {hazir === 'gmail' && (
              <div className="mt-2 rounded-xl bg-blue-50/80 border border-blue-200/80 px-3 py-2.5 text-[12px] text-blue-950 space-y-1">
                <p className="font-semibold">Gmail / Google Workspace bağlantı kontrol listesi:</p>
                <p>1. Google hesabında <b>2 Adımlı Doğrulama</b> açık olmalı ve <b>16 haneli Uygulama Parolası</b> kullanılmalıdır (boşluklar otomatik temizlenir).</p>
                <p>2. Google Workspace (özel alan adlı Gmail, ör. <code className="font-mono">yasin@kglex.com</code>) için Admin Console’da <b>IMAP erişimi</b> açık olmalıdır.</p>
              </div>
            )}
          </div>

          {(['imap', 'smtp'] as const).map((tur) => (
            <fieldset key={tur} className="rounded-2xl border border-black/[0.08] p-3 sm:p-4 space-y-3">
              <legend className="px-1 text-[13px] font-semibold">{tur === 'imap' ? 'Gelen posta (IMAP)' : 'Giden posta (SMTP)'}</legend>
              <div className="grid grid-cols-[1fr_6rem] gap-2">
                <div>
                  <label htmlFor={`${id}-${tur}-host`} className={etiketCls}>Sunucu</label>
                  <input id={`${id}-${tur}-host`} type="text" autoComplete="off" spellCheck={false} value={tur === 'imap' ? f.imapHost : f.smtpHost} onChange={(e) => degis(tur === 'imap' ? 'imapHost' : 'smtpHost', e.target.value)} placeholder="mail.siteniz.com" className={giris} />
                </div>
                <div>
                  <label htmlFor={`${id}-${tur}-port`} className={etiketCls}>Port</label>
                  <input id={`${id}-${tur}-port`} type="text" inputMode="numeric" value={tur === 'imap' ? f.imapPort : f.smtpPort} onChange={(e) => degis(tur === 'imap' ? 'imapPort' : 'smtpPort', e.target.value.replace(/\D/g, ''))} className={giris} />
                </div>
              </div>
              <div>
                <label htmlFor={`${id}-${tur}-guv`} className={etiketCls}>Güvenlik</label>
                {tur === 'imap' ? (
                  <select id={`${id}-imap-guv`} value={f.imapSecure ? '1' : '0'} onChange={(e) => degis('imapSecure', e.target.value === '1')} className={giris}>
                    <option value="1">SSL/TLS (genelde 993)</option>
                    <option value="0">STARTTLS / şifresiz başlangıç (genelde 143)</option>
                  </select>
                ) : (
                  <select id={`${id}-smtp-guv`} value={f.smtpSecure} onChange={(e) => degis('smtpSecure', e.target.value as SmtpGuvenlik)} className={giris}>
                    <option value="ssl">SSL/TLS (genelde 465)</option>
                    <option value="starttls">STARTTLS (genelde 587)</option>
                    <option value="auto">Otomatik</option>
                  </select>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label htmlFor={`${id}-${tur}-user`} className={etiketCls}>Kullanıcı adı</label>
                  <input id={`${id}-${tur}-user`} type="text" autoComplete="off" spellCheck={false} value={tur === 'imap' ? f.imapUser : f.smtpUser} onChange={(e) => degis(tur === 'imap' ? 'imapUser' : 'smtpUser', e.target.value)} className={giris} />
                </div>
                {(tur === 'imap' || !ayniParola) && (
                  <div>
                    <label htmlFor={`${id}-${tur}-pass`} className={etiketCls}>Parola</label>
                    <input
                      id={`${id}-${tur}-pass`}
                      type="password"
                      autoComplete="new-password"
                      value={tur === 'imap' ? f.imapPass : f.smtpPass}
                      onChange={(e) => degis(tur === 'imap' ? 'imapPass' : 'smtpPass', e.target.value)}
                      placeholder={(tur === 'imap' ? hesap?.imapParolaVar : hesap?.smtpParolaVar) ? parolaNotu : ''}
                      className={giris}
                    />
                  </div>
                )}
              </div>
              {tur === 'smtp' && (
                <label className="flex items-center gap-2 min-h-11 sm:min-h-8 text-[13px] text-[#515154]">
                  <input type="checkbox" checked={ayniParola} onChange={(e) => setAyniParola(e.target.checked)} className="w-4 h-4 accent-[#0071E3]" />
                  SMTP için IMAP parolasının aynısını kullan
                </label>
              )}
            </fieldset>
          ))}

          <fieldset className="rounded-2xl border border-black/[0.08] p-3 sm:p-4 space-y-3">
            <legend className="px-1 text-[13px] font-semibold">Marka &amp; Zengin İmza <span className="font-normal text-[#6E6E73]">(isteğe bağlı)</span></legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label htmlFor={`${id}-logo`} className={etiketCls}>Logo URL</label>
                <input id={`${id}-logo`} type="url" value={f.logoUrl} onChange={(e) => degis('logoUrl', e.target.value)} placeholder="https://ysnsoft.com/logo.png" className={giris} />
              </div>
              <div>
                <label htmlFor={`${id}-unvan`} className={etiketCls}>Unvan / Departman</label>
                <input id={`${id}-unvan`} type="text" value={f.imzaUnvan} onChange={(e) => degis('imzaUnvan', e.target.value)} placeholder="Kurucu & Yazılım Mimarı" className={giris} />
              </div>
              <div>
                <label htmlFor={`${id}-tel`} className={etiketCls}>Telefon / WhatsApp</label>
                <input id={`${id}-tel`} type="tel" value={f.imzaTelefon} onChange={(e) => degis('imzaTelefon', e.target.value)} placeholder="+90 532 725 50 98" className={giris} />
              </div>
              <div>
                <label htmlFor={`${id}-web`} className={etiketCls}>Web sitesi</label>
                <input id={`${id}-web`} type="url" value={f.imzaWeb} onChange={(e) => degis('imzaWeb', e.target.value)} placeholder="https://ysnsoft.com" className={giris} />
              </div>
            </div>
          </fieldset>

          <div className="flex flex-col gap-1">
            <label className="flex items-center gap-2 min-h-11 sm:min-h-9 text-[14px]">
              <input type="checkbox" checked={f.aktif} onChange={(e) => degis('aktif', e.target.checked)} className="w-4 h-4 accent-[#0071E3]" />
              Aktif <span className="text-[12px] text-[#6E6E73]">(kapalı hesap senkronlanmaz, gönderen olarak seçilmez)</span>
            </label>
            <label className="flex items-center gap-2 min-h-11 sm:min-h-9 text-[14px]">
              <input type="checkbox" checked={f.varsayilan} onChange={(e) => degis('varsayilan', e.target.checked)} className="w-4 h-4 accent-[#0071E3]" />
              Varsayılan gönderen <span className="text-[12px] text-[#6E6E73]">(yeni iletide önce seçilir)</span>
            </label>
          </div>
        </div>
      )}

      <div aria-live="polite" className="space-y-1.5">
        {test && (
          <div className="rounded-xl bg-[#F5F5F7] p-3 space-y-1">
            {sonuc('IMAP', test.imap)}
            {sonuc('SMTP', test.smtp)}
          </div>
        )}
        {hata && (
          <p role="alert" className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-[13px] text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="min-w-0 break-words">{hata}</span>
          </p>
        )}
      </div>

      <div className="flex flex-col-reverse sm:flex-row gap-2 sm:items-center">
        <button type="button" onClick={onIptal} className="apple-pill-btn-secondary px-5 min-h-11 text-[14px]">Vazgeç</button>
        {gelismisAcik && (
          <button type="button" onClick={testEt} disabled={testEdiliyor} className="apple-pill-btn-secondary flex items-center justify-center gap-2 px-5 min-h-11 text-[14px] sm:ml-auto">
            {testEdiliyor ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <PlugZap className="w-4 h-4" aria-hidden="true" />}
            Bağlantıyı test et
          </button>
        )}
        <button
          type="submit"
          disabled={kaydediliyor || !anahtarVar}
          className={cn(
            'apple-pill-btn flex items-center justify-center gap-2 px-6 min-h-11 text-[14px] font-semibold',
            !gelismisAcik && 'sm:ml-auto',
          )}
        >
          {kaydediliyor && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          {kaydediliyor
            ? !hesap && !gelismisAcik
              ? 'Bağlanıyor…'
              : 'Kaydediliyor…'
            : !hesap && !gelismisAcik
              ? 'Bağlan ve Ekle'
              : 'Kaydet'}
        </button>
      </div>
    </form>
  );
}
