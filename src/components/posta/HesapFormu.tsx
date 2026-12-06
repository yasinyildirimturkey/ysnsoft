'use client';

import { useId, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, PlugZap, XCircle } from 'lucide-react';
import { HESAP_RENKLERI, type BaglantiTesti, type HesapGirdisi, type PostaHesap, type SmtpGuvenlik } from '@/lib/posta/tipler';
import { postaApi } from '@/lib/posta/istemci';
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
}
type OtoAlan = 'imapHost' | 'imapUser' | 'smtpHost' | 'smtpUser';

const HAZIR = {
  plesk: { ad: 'Kendi sunucum (Plesk)', not: 'Siteniz bizim sunucudaysa: mail.alanadı, IMAP 993 SSL, SMTP 465 SSL.' },
  gmail: { ad: 'Gmail', not: 'Gmail ve Outlook normal parolayla değil, hesabınızda oluşturacağınız “uygulama parolası” ile bağlanır.' },
  outlook: { ad: 'Outlook / Microsoft 365', not: 'Gmail ve Outlook normal parolayla değil, hesabınızda oluşturacağınız “uygulama parolası” ile bağlanır.' },
} as const;
type HazirAd = keyof typeof HAZIR;

function hazirAyar(ad: HazirAd, email: string): Pick<Alanlar, 'imapHost' | 'imapPort' | 'imapSecure' | 'smtpHost' | 'smtpPort' | 'smtpSecure'> {
  if (ad === 'gmail') return { imapHost: 'imap.gmail.com', imapPort: '993', imapSecure: true, smtpHost: 'smtp.gmail.com', smtpPort: '465', smtpSecure: 'ssl' };
  if (ad === 'outlook') return { imapHost: 'outlook.office365.com', imapPort: '993', imapSecure: true, smtpHost: 'smtp.office365.com', smtpPort: '587', smtpSecure: 'starttls' };
  const alan = email.split('@')[1]?.trim().toLowerCase() || '';
  const host = alan ? `mail.${alan}` : '';
  return { imapHost: host, imapPort: '993', imapSecure: true, smtpHost: host, smtpPort: '465', smtpSecure: 'ssl' };
}

function baslangic(h: PostaHesap | null, hesaplar: PostaHesap[], taslak?: HesapGirdisi | null): Alanlar {
  if (h) {
    return {
      etiket: h.etiket, email: h.email, gonderenAd: h.gonderenAd ?? '', renk: h.renk,
      imapHost: h.imapHost, imapPort: String(h.imapPort), imapSecure: h.imapSecure, imapUser: h.imapUser, imapPass: '',
      smtpHost: h.smtpHost, smtpPort: String(h.smtpPort), smtpSecure: h.smtpSecure, smtpUser: h.smtpUser, smtpPass: '',
      aktif: h.aktif, varsayilan: h.varsayilan,
    };
  }
  const bos: Alanlar = {
    etiket: '', email: '', gonderenAd: '', renk: HESAP_RENKLERI[hesaplar.length % HESAP_RENKLERI.length],
    imapHost: '', imapPort: '993', imapSecure: true, imapUser: '', imapPass: '',
    smtpHost: '', smtpPort: '465', smtpSecure: 'ssl', smtpUser: '', smtpPass: '',
    aktif: true, varsayilan: hesaplar.length === 0,
  };
  // Önerilen kutudan "tek tıkla ekle": sunucu bilgileri dolu gelir, yalnız parola girilir. Parola/renk/varsayılan bosta kalir.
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
  /** Yeni hesap için önceden doldurulmuş taslak (önerilen kutu); parola yine elle girilir */
  taslak?: HesapGirdisi | null;
  onKaydedildi: (h: PostaHesap) => void;
  onIptal: () => void;
}) {
  const id = useId();
  const [f, setF] = useState<Alanlar>(() => baslangic(hesap, hesaplar, taslak));
  // Hazır gelen sunucu bilgileri (düzenleme ya da taslak) "dokunulmuş" sayılır: e-posta değişse de kendiliğinden değişmez
  const [dokunulan, setDokunulan] = useState<Set<OtoAlan>>(() => new Set(hesap || taslak ? ['imapHost', 'imapUser', 'smtpHost', 'smtpUser'] : []));
  // Taslaktan gelen yeni hesapta ilk odak parolaya (adres zaten dolu)
  const odakParola = !hesap && !!taslak;
  const [ayniParola, setAyniParola] = useState(!hesap);
  const [hazir, setHazir] = useState<HazirAd | null>(null);
  const [test, setTest] = useState<BaglantiTesti | null>(null);
  const [testEdiliyor, setTestEdiliyor] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  const degis = <K extends keyof Alanlar>(k: K, v: Alanlar[K]) => {
    setF((o) => ({ ...o, [k]: v }));
    if (k === 'imapHost' || k === 'imapUser' || k === 'smtpHost' || k === 'smtpUser') setDokunulan((d) => new Set(d).add(k as OtoAlan));
    setTest(null);
  };

  const emailDegis = (email: string) => {
    setTest(null);
    setF((o) => {
      const yeni = { ...o, email };
      const kalip = hazirAyar(hazir === 'gmail' || hazir === 'outlook' ? hazir : 'plesk', email);
      if (!dokunulan.has('imapUser')) yeni.imapUser = email.trim();
      if (!dokunulan.has('smtpUser')) yeni.smtpUser = email.trim();
      if (!dokunulan.has('imapHost')) Object.assign(yeni, { imapHost: kalip.imapHost, imapPort: kalip.imapPort, imapSecure: kalip.imapSecure });
      if (!dokunulan.has('smtpHost')) Object.assign(yeni, { smtpHost: kalip.smtpHost, smtpPort: kalip.smtpPort, smtpSecure: kalip.smtpSecure });
      return yeni;
    });
  };

  const hazirUygula = (ad: HazirAd) => {
    setHazir(ad);
    setTest(null);
    setF((o) => ({ ...o, ...hazirAyar(ad, o.email) }));
  };

  const girdi = (): HesapGirdisi | string => {
    if (!f.etiket.trim()) return 'Kısa ad (etiket) gerekli.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return 'Geçerli bir e-posta adresi yazın.';
    if (!f.imapHost.trim() || !f.imapUser.trim()) return 'IMAP sunucusu ve kullanıcı adı gerekli.';
    if (!f.smtpHost.trim() || !f.smtpUser.trim()) return 'SMTP sunucusu ve kullanıcı adı gerekli.';
    const ip = Number(f.imapPort), sp = Number(f.smtpPort);
    if (!Number.isInteger(ip) || ip < 1 || ip > 65535 || !Number.isInteger(sp) || sp < 1 || sp > 65535) return 'Port 1–65535 arasında olmalı.';
    const smtpPass = ayniParola ? f.imapPass : f.smtpPass;
    if (!hesap && (!f.imapPass || !smtpPass)) return 'Yeni hesapta parola gerekli.';
    return {
      etiket: f.etiket.trim(), email: f.email.trim(), gonderenAd: f.gonderenAd.trim() || null, renk: f.renk,
      imapHost: f.imapHost.trim(), imapPort: ip, imapSecure: f.imapSecure, imapUser: f.imapUser.trim(),
      smtpHost: f.smtpHost.trim(), smtpPort: sp, smtpSecure: f.smtpSecure, smtpUser: f.smtpUser.trim(),
      aktif: f.aktif, varsayilan: f.varsayilan,
      ...(f.imapPass ? { imapPass: f.imapPass } : {}),
      ...(smtpPass ? { smtpPass } : {}),
    };
  };

  const testEt = async () => {
    const g = girdi();
    if (typeof g === 'string') return setHata(g);
    setHata(null);
    setTestEdiliyor(true);
    try {
      setTest(await postaApi.baglantiTesti({ ...g, ...(hesap ? { id: hesap.id } : {}) }));
    } catch (e) {
      setHata(e instanceof Error ? e.message : 'Test yapılamadı.');
    } finally {
      setTestEdiliyor(false);
    }
  };

  const kaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (kaydediliyor || !anahtarVar) return;
    const g = girdi();
    if (typeof g === 'string') return setHata(g);
    setHata(null);
    setKaydediliyor(true);
    try {
      const y = hesap ? await postaApi.hesapGuncelle(hesap.id, g) : await postaApi.hesapEkle(g);
      onKaydedildi(y.hesap);
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'Kaydedilemedi.');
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
    <form onSubmit={kaydet} noValidate className="space-y-5">
      <fieldset className="space-y-3">
        <legend className="sr-only">Hesap bilgileri</legend>
        <div>
          <label htmlFor={`${id}-email`} className={etiketCls}>E-posta adresi</label>
          <input id={`${id}-email`} data-ilk-odak={odakParola ? undefined : true} type="email" inputMode="email" autoComplete="off" value={f.email} onChange={(e) => emailDegis(e.target.value)} placeholder="info@siteniz.com" className={giris} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${id}-etiket`} className={etiketCls}>Kısa ad</label>
            <input id={`${id}-etiket`} type="text" value={f.etiket} onChange={(e) => degis('etiket', e.target.value)} placeholder="Patiotel" className={giris} />
          </div>
          <div>
            <label htmlFor={`${id}-ad`} className={etiketCls}>Gönderen adı <span className="font-normal text-[#6E6E73]">(isteğe bağlı)</span></label>
            <input id={`${id}-ad`} type="text" value={f.gonderenAd} onChange={(e) => degis('gonderenAd', e.target.value)} placeholder="Patiotel Rezervasyon" className={giris} />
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
      </fieldset>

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
                  data-ilk-odak={odakParola && tur === 'imap' ? true : undefined}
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
        <button type="button" onClick={testEt} disabled={testEdiliyor} className="apple-pill-btn-secondary flex items-center justify-center gap-2 px-5 min-h-11 text-[14px] sm:ml-auto">
          {testEdiliyor ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <PlugZap className="w-4 h-4" aria-hidden="true" />}
          Bağlantıyı test et
        </button>
        <button type="submit" disabled={kaydediliyor || !anahtarVar} className="apple-pill-btn flex items-center justify-center gap-2 px-6 min-h-11 text-[14px] font-semibold">
          {kaydediliyor && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          {hesap ? 'Kaydet' : 'Hesabı ekle'}
        </button>
      </div>
    </form>
  );
}
