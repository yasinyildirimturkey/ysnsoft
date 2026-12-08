'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, ArrowDown, ArrowUp, CheckCircle2, KeyRound, Pencil, Plus, Star, Trash2, Zap } from 'lucide-react';
import type { HesapGirdisi, OnerilenKutu, PostaHesap } from '@/lib/posta/tipler';
import { postaApi } from '@/lib/posta/istemci';
import Pencere, { useOnay } from './Pencere';
import HesapFormu from './HesapFormu';
import SiteLogo from './SiteLogo';
import { tamTarih } from './yardimcilar';

/** Önerilen kutudan hesap taslağı (Plesk: mail.<alan>, IMAP 993 SSL, SMTP 465 SSL). Parola elle girilir. */
function onerilenTaslak(k: OnerilenKutu): HesapGirdisi {
  const host = `mail.${k.email.split('@')[1] || ''}`;
  return {
    etiket: k.etiket, email: k.email, gonderenAd: k.gonderenAd,
    imapHost: host, imapPort: 993, imapSecure: true, imapUser: k.email,
    smtpHost: host, smtpPort: 465, smtpSecure: 'ssl', smtpUser: k.email, aktif: true,
  };
}

export function AnahtarYokUyarisi() {
  return (
    <div role="alert" className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-[13px] text-red-800">
      <KeyRound className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
      <span>
        Sunucuda <code className="font-mono font-semibold">POSTA_SIFRE_ANAHTARI</code> tanımlı değil. Parolalar şifrelenemeyeceği için
        hesap eklenemez ve değiştirilemez. Anahtarı sunucu ortamına ekleyip uygulamayı yeniden başlatın.
      </span>
    </div>
  );
}

export default function HesapYoneticisi({
  acik,
  kapat,
  hesaplar,
  anahtarVar,
  ilkForm,
  onDegisti,
  onSirala,
  duyur,
}: {
  acik: boolean;
  kapat: () => void;
  hesaplar: PostaHesap[];
  anahtarVar: boolean;
  /** Açılışta doğrudan "yeni hesap" formu */
  ilkForm: boolean;
  onDegisti: () => void;
  onSirala: (idler: number[]) => void;
  duyur: (m: string, hata?: boolean) => void;
}) {
  // undefined: liste · null: yeni hesap · PostaHesap: düzenle
  const [duzenlenen, setDuzenlenen] = useState<PostaHesap | null | undefined>(ilkForm ? null : undefined);
  // Önerilen kutudan gelen taslak (yeni hesap formu için ön doldurma)
  const [taslak, setTaslak] = useState<HesapGirdisi | null>(null);
  const [onerilen, setOnerilen] = useState<OnerilenKutu[]>([]);
  const { onayla, pencere } = useOnay();

  // Önerilen kutuları açılışta bir kez getir (başarısızsa bölüm gizli kalır)
  useEffect(() => {
    if (!acik) return;
    let iptal = false;
    postaApi.onerilenler().then((r) => { if (!iptal) setOnerilen(r.kutular); }).catch(() => undefined);
    return () => { iptal = true; };
  }, [acik]);

  // Henüz eklenmemiş önerilen kutular (anlık hesaplar listesine göre)
  const ekliEmails = new Set(hesaplar.map((h) => h.email.toLowerCase()));
  const kalanOneri = onerilen.filter((k) => !ekliEmails.has(k.email.toLowerCase()));

  const yeniForm = (t: HesapGirdisi | null) => { setTaslak(t); setDuzenlenen(null); };
  const formuKapat = () => { setTaslak(null); setDuzenlenen(undefined); };

  const tasi = (idx: number, yon: -1 | 1) => {
    const yeniIdx = idx + yon;
    if (yeniIdx < 0 || yeniIdx >= hesaplar.length) return;
    const kopya = [...hesaplar];
    const [item] = kopya.splice(idx, 1);
    kopya.splice(yeniIdx, 0, item);
    onSirala(kopya.map((x) => x.id));
  };

  const sil = async (h: PostaHesap) => {
    const evet = await onayla({
      baslik: `“${h.etiket}” hesabı silinsin mi?`,
      metin: `${h.email} hesabı ve bu panelde tutulan iletilerinin yerel kopyası silinir. Sunucudaki posta kutusuna dokunulmaz; oradaki iletiler yerinde kalır.`,
      evet: 'Hesabı sil',
      tehlikeli: true,
    });
    if (!evet) return;
    try {
      await postaApi.hesapSil(h.id);
      duyur(`${h.etiket} hesabı silindi.`);
      onDegisti();
    } catch (e) {
      duyur(e instanceof Error ? e.message : 'Hesap silinemedi.', true);
    }
  };

  const baslik = duzenlenen === undefined ? 'Posta hesapları' : duzenlenen === null ? 'Yeni hesap' : `${duzenlenen.etiket} — düzenle`;

  return (
    <Pencere baslik={baslik} acik={acik} kapat={kapat} genislik="sm:max-w-2xl">
      {duzenlenen !== undefined ? (
        <div className="space-y-4">
          {!anahtarVar && <AnahtarYokUyarisi />}
          <HesapFormu
            key={duzenlenen?.id ?? taslak?.email ?? 'yeni'}
            hesap={duzenlenen}
            hesaplar={hesaplar}
            anahtarVar={anahtarVar}
            taslak={taslak}
            onIptal={() => (ilkForm && !hesaplar.length ? kapat() : formuKapat())}
            onKaydedildi={(h) => {
              duyur(duzenlenen ? `${h.etiket} kaydedildi.` : `${h.etiket} eklendi. İlk postalar “Yenile” ile alınır.`);
              formuKapat();
              onDegisti();
            }}
          />
        </div>
      ) : (
        <div className="space-y-4">
          {!anahtarVar && <AnahtarYokUyarisi />}
          {hesaplar.length === 0 ? (
            <p className="text-[14px] text-[#515154]">Henüz posta hesabı yok.</p>
          ) : (
            <ul className="divide-y divide-black/[0.06] rounded-2xl border border-black/[0.08]">
              {hesaplar.map((h, idx) => (
                <li key={h.id} className="flex items-center gap-2.5 p-3">
                  {hesaplar.length > 1 && (
                    <div className="flex flex-col gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => tasi(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`${h.etiket} yukarı taşı`}
                        title="Yukarı taşı"
                        className="w-7 h-7 flex items-center justify-center rounded-lg border border-black/[0.08] text-[#515154] hover:border-[#0071E3] hover:text-[#0071E3] disabled:opacity-25 transition-colors"
                      >
                        <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => tasi(idx, 1)}
                        disabled={idx === hesaplar.length - 1}
                        aria-label={`${h.etiket} aşağı taşı`}
                        title="Aşağı taşı"
                        className="w-7 h-7 flex items-center justify-center rounded-lg border border-black/[0.08] text-[#515154] hover:border-[#0071E3] hover:text-[#0071E3] disabled:opacity-25 transition-colors"
                      >
                        <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                  <SiteLogo email={h.email} etiket={h.etiket} renk={h.renk} logoUrl={h.logoUrl} imzaWeb={h.imzaWeb} boyut="lg" />
                  <div className="flex-1 min-w-0">
                    <p className="flex items-center gap-1.5 min-w-0">
                      <span className="font-semibold text-[14px] truncate">{h.etiket}</span>
                      {h.varsayilan && (
                        <span className="shrink-0 inline-flex items-center gap-0.5 text-[11px] font-medium text-[#0071E3]">
                          <Star className="w-3 h-3 fill-current" aria-hidden="true" /> varsayılan
                        </span>
                      )}
                      {h.aktif && !h.sonHata && h.sonSenkron && (
                        <span className="shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" /> Bağlı
                        </span>
                      )}
                      {!h.aktif && <span className="shrink-0 text-[11px] font-medium text-[#6E6E73]">kapalı</span>}
                    </p>
                    <p className="text-[13px] text-[#515154] truncate">{h.email}</p>
                    <p className="text-[12px] text-[#6E6E73]">
                      Son senkron: {h.sonSenkron ? tamTarih(h.sonSenkron) : 'henüz yok'}
                    </p>
                    {h.sonHata && (
                      <p className="mt-0.5 flex items-start gap-1 text-[12px] text-amber-800 break-words">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-px" aria-hidden="true" />
                        <span className="min-w-0 [overflow-wrap:anywhere]">{h.sonHata}</span>
                      </p>
                    )}
                  </div>
                  <button type="button" onClick={() => setDuzenlenen(h)} aria-label={`${h.etiket} hesabını düzenle`} className="w-11 h-11 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.05]">
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => sil(h)} aria-label={`${h.etiket} hesabını sil`} className="w-11 h-11 flex items-center justify-center rounded-full text-[#515154] hover:text-red-600 hover:bg-red-50">
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {anahtarVar && kalanOneri.length > 0 && (
            <div className="rounded-2xl border border-black/[0.08] bg-[#F5F5F7] p-3 space-y-2">
              <p className="flex items-center gap-1.5 text-[13px] font-semibold text-[#1D1D1F]">
                <Zap className="w-4 h-4 text-[#0071E3]" aria-hidden="true" /> Sunucu kutuları
              </p>
              <p className="text-[12px] text-[#6E6E73]">
                Sitelerimizin kutuları hazır. Tıkla, yalnız parolasını bir kez gir, kaydet. Sunucu bilgileri otomatik dolar.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {kalanOneri.map((k) => (
                  <button
                    key={k.email}
                    type="button"
                    onClick={() => yeniForm(onerilenTaslak(k))}
                    title={k.email}
                    className="inline-flex items-center gap-1 min-h-9 px-3 rounded-full bg-white border border-black/[0.08] text-[13px] text-[#1D1D1F] hover:border-[#0071E3] hover:text-[#0071E3]"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" /> {k.etiket}
                  </button>
                ))}
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => yeniForm(null)}
            disabled={!anahtarVar}
            className="apple-pill-btn flex items-center justify-center gap-2 w-full sm:w-auto px-5 min-h-11 text-[14px] font-semibold"
          >
            <Plus className="w-4 h-4" aria-hidden="true" /> {hesaplar.length ? 'Başka hesap ekle' : 'Elle hesap ekle'}
          </button>
        </div>
      )}
      {pencere}
    </Pencere>
  );
}
