'use client';

import { useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { ASGARI_ANA_PAROLA } from '@/lib/kasa/tipler';
import { parolaGucu } from '@/lib/kasa/kripto';
import { cn, GIRDI, KAYDETME, SIMGE_DUGME } from './ortak';

const GUC = ['', 'Zayıf', 'Orta', 'İyi', 'Güçlü'];
const GUC_RENK = ['bg-black/10', 'bg-red-500', 'bg-amber-500', 'bg-[#0071E3]', 'bg-emerald-500'];

export function GucCubugu({ parola }: { parola: string }) {
  const g = parolaGucu(parola);
  return (
    <div className="flex items-center gap-2 mt-2" aria-live="polite">
      <div className="flex-1 grid grid-cols-4 gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={cn('h-1 rounded-full', i <= g ? GUC_RENK[g] : 'bg-black/10')} />
        ))}
      </div>
      <span className="text-[12px] text-[#6E6E73] w-12 text-right">{GUC[g]}</span>
    </div>
  );
}

/** Ana parola kutusu: tarayıcıya kaydettirilmez (autocomplete kapalı), göster/gizle düğmeli */
export function AnaParolaGirdisi({ deger, degistir, ad, ilkOdak }: { deger: string; degistir: (v: string) => void; ad: string; ilkOdak?: boolean }) {
  const [acik, setAcik] = useState(false);
  return (
    <div className="flex items-center gap-1">
      <input
        {...KAYDETME}
        type={acik ? 'text' : 'password'}
        aria-label={ad}
        placeholder={ad}
        value={deger}
        autoFocus={ilkOdak}
        data-ilk-odak={ilkOdak ? '' : undefined}
        onChange={(e) => degistir(e.target.value)}
        className={cn(GIRDI, 'flex-1 min-w-0')}
      />
      <button type="button" onClick={() => setAcik((v) => !v)} aria-label={acik ? 'Parolayı gizle' : 'Parolayı göster'} aria-pressed={acik} className={SIMGE_DUGME}>
        {acik ? <EyeOff className="w-[18px] h-[18px]" aria-hidden="true" /> : <Eye className="w-[18px] h-[18px]" aria-hidden="true" />}
      </button>
    </div>
  );
}

/**
 * Kurulum (kasa yok) ve kilit açma ekranı. `gonder` hata metni ya da null (başarı) döner;
 * parola bu bileşenin durumunda durur ve başarıdan sonra bileşenle birlikte bellekten düşer.
 */
export default function KilitEkrani({ kurulum, gonder, not }: { kurulum: boolean; gonder: (parola: string) => Promise<string | null>; not?: string | null }) {
  const [parola, setParola] = useState('');
  const [tekrar, setTekrar] = useState('');
  const [anladim, setAnladim] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [mesgul, setMesgul] = useState(false);

  const gecerli = kurulum ? parola.length >= ASGARI_ANA_PAROLA && parola === tekrar && anladim : parola.length > 0;

  const yolla = async (e: FormEvent) => {
    e.preventDefault();
    if (mesgul || !gecerli) return;
    setMesgul(true);
    setHata(null);
    const h = await gonder(parola);
    if (h) {
      setHata(h);
      setMesgul(false);
      if (!kurulum) setParola('');
    }
  };

  return (
    <main className="min-h-dvh flex items-center justify-center p-4">
      <form onSubmit={yolla} autoComplete="off" className="w-full max-w-md bg-white rounded-3xl border border-black/[0.08] shadow-sm p-7 space-y-5">
        <div className="text-center space-y-3">
          <span className="inline-flex w-14 h-14 items-center justify-center rounded-full bg-[#1D1D1F] text-white">
            {kurulum ? <ShieldCheck className="w-7 h-7" aria-hidden="true" /> : <Lock className="w-7 h-7" aria-hidden="true" />}
          </span>
          <h1 className="text-[22px] font-semibold tracking-tight">{kurulum ? 'Şifre kasasını kur' : 'Kasa kilitli'}</h1>
          <p className="text-[14px] text-[#515154] leading-relaxed">
            {kurulum
              ? 'Bütün e-posta, sosyal medya ve diğer şifreleriniz tek bir ana parolayla korunur. Kayıtlar bu cihazda şifrelenir; sunucu ve başka hiç kimse içeriğini göremez.'
              : 'Kayıtları görmek için ana parolanızı girin.'}
          </p>
        </div>

        {not && <p className="text-[13px] text-[#515154] bg-[#F5F5F7] rounded-2xl px-4 py-3">{not}</p>}

        <div>
          <AnaParolaGirdisi deger={parola} degistir={setParola} ad={kurulum ? `Ana parola (en az ${ASGARI_ANA_PAROLA} karakter)` : 'Ana parola'} ilkOdak />
          {kurulum && <GucCubugu parola={parola} />}
        </div>

        {kurulum && (
          <>
            <div>
              <AnaParolaGirdisi deger={tekrar} degistir={setTekrar} ad="Ana parola (tekrar)" />
              {tekrar && tekrar !== parola && <p className="text-[12px] text-red-600 mt-1.5">İki parola aynı değil.</p>}
            </div>
            <p className="text-[13px] text-[#515154] leading-relaxed">
              İpucu: aklınızda kalan 4–5 alakasız kelimeyi art arda yazın. Başka hiçbir yerde kullanmadığınız bir parola olsun.
            </p>
            <label className="flex items-start gap-3 text-[13px] text-amber-950 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 cursor-pointer">
              <input type="checkbox" checked={anladim} onChange={(e) => setAnladim(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#1D1D1F] shrink-0" />
              <span>
                <b>Ana parolayı unutursam kayıtlarım geri getirilemez.</b> Sıfırlama bağlantısı yoktur; parolayı kâğıda yazıp güvenli bir yerde saklayacağım.
              </span>
            </label>
          </>
        )}

        {hata && (
          <p role="alert" className="text-[13px] text-red-700 bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
            {hata}
          </p>
        )}

        <button type="submit" disabled={!gecerli || mesgul} className="apple-pill-btn w-full min-h-12 text-[15px] font-semibold inline-flex items-center justify-center gap-2">
          {mesgul && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          {kurulum ? 'Kasayı oluştur' : 'Kilidi aç'}
        </button>

        <a href="/admin" className="flex items-center justify-center gap-1 text-[13px] font-medium text-[#515154] hover:text-[#1D1D1F] min-h-11">
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Yönetim paneline dön
        </a>
      </form>
    </main>
  );
}
