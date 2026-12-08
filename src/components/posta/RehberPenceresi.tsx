'use client';

import { useMemo, useState } from 'react';
import {
  BookUser,
  Building2,
  Download,
  Loader2,
  Mail,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  REHBER_GRUPLARI,
  type PostaHesap,
  type RehberKisi,
  type RehberKisiGirdisi,
  type RehberOneri,
} from '@/lib/posta/tipler';
import { postaApi } from '@/lib/posta/istemci';
import Pencere from './Pencere';
import SiteLogo, { domainCikar } from './SiteLogo';
import { cn, kisaTarih } from './yardimcilar';

function vcardIndir(kisiler: RehberKisi[]) {
  const bloklar = kisiler.map((k) => {
    const satirlar = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${k.ad.replace(/[\r\n]/g, ' ')}`,
      `EMAIL;TYPE=INTERNET:${k.email}`,
    ];
    if (k.telefon) satirlar.push(`TEL;TYPE=CELL:${k.telefon.replace(/[^\d+]/g, '')}`);
    if (k.sirket) satirlar.push(`ORG:${k.sirket.replace(/[\r\n]/g, ' ')}`);
    if (k.notlar) satirlar.push(`NOTE:${k.notlar.replace(/[\r\n]/g, ' ')}`);
    satirlar.push('END:VCARD');
    return satirlar.join('\r\n');
  });
  const blob = new Blob([bloklar.join('\r\n')], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ysnposta-rehber-${new Date().toISOString().slice(0, 10)}.vcf`;
  a.click();
  URL.revokeObjectURL(url);
}

function waNumara(tel: string): string {
  const rakam = tel.replace(/\D/g, '');
  if (rakam.startsWith('0') && rakam.length === 11) return `90${rakam.slice(1)}`;
  if (rakam.length === 10 && rakam.startsWith('5')) return `90${rakam}`;
  return rakam;
}

const BOS_FORM: RehberKisiGirdisi = {
  ad: '',
  email: '',
  sirket: '',
  telefon: '',
  grup: 'Müşteri',
  vip: false,
  site: '',
  notlar: '',
};

export default function RehberPenceresi({
  acik,
  kapat,
  kisiler,
  oneriler,
  hesaplar,
  onGuncellendi,
  onEpostaYaz,
  onYazismalariGor,
  duyur,
}: {
  acik: boolean;
  kapat: () => void;
  kisiler: RehberKisi[];
  oneriler: RehberOneri[];
  hesaplar: PostaHesap[];
  onGuncellendi: (kisiler: RehberKisi[], oneriler: RehberOneri[]) => void;
  onEpostaYaz: (email: string) => void;
  onYazismalariGor: (email: string) => void;
  duyur: (mesaj: string, hata?: boolean) => void;
}) {
  const [sekme, setSekme] = useState<'rehber' | 'oneriler'>('rehber');
  const [ara, setAra] = useState('');
  const [grupFiltre, setGrupFiltre] = useState<string>('Tümü');
  const [formAcik, setFormAcik] = useState(false);
  const [duzenlenenId, setDuzenlenenId] = useState<number | null>(null);
  const [form, setForm] = useState<RehberKisiGirdisi>(BOS_FORM);
  const [mesgul, setMesgul] = useState(false);

  const siteler = useMemo(() => {
    const s = new Set<string>();
    for (const h of hesaplar) {
      const d = domainCikar(h.email, h.imzaWeb);
      if (d) s.add(d);
    }
    return [...s].sort();
  }, [hesaplar]);

  const suzulenKisiler = useMemo(() => {
    const q = ara.trim().toLocaleLowerCase('tr-TR');
    return kisiler.filter((k) => {
      if (grupFiltre === 'VIP' && !k.vip) return false;
      if (grupFiltre !== 'Tümü' && grupFiltre !== 'VIP' && k.grup !== grupFiltre) return false;
      if (!q) return true;
      return (
        k.ad.toLocaleLowerCase('tr-TR').includes(q) ||
        k.email.toLocaleLowerCase('tr-TR').includes(q) ||
        (k.sirket || '').toLocaleLowerCase('tr-TR').includes(q) ||
        (k.telefon || '').toLocaleLowerCase('tr-TR').includes(q) ||
        (k.notlar || '').toLocaleLowerCase('tr-TR').includes(q)
      );
    });
  }, [kisiler, ara, grupFiltre]);

  const suzulenOneriler = useMemo(() => {
    const q = ara.trim().toLocaleLowerCase('tr-TR');
    if (!q) return oneriler;
    return oneriler.filter(
      (o) => o.ad.toLocaleLowerCase('tr-TR').includes(q) || o.email.toLocaleLowerCase('tr-TR').includes(q),
    );
  }, [oneriler, ara]);

  const yeniFormAc = () => {
    setDuzenlenenId(null);
    setForm(BOS_FORM);
    setFormAcik(true);
  };

  const duzenleAc = (k: RehberKisi) => {
    setDuzenlenenId(k.id);
    setForm({
      ad: k.ad,
      email: k.email,
      sirket: k.sirket ?? '',
      telefon: k.telefon ?? '',
      grup: k.grup,
      vip: k.vip,
      site: k.site ?? '',
      notlar: k.notlar ?? '',
    });
    setFormAcik(true);
  };

  const kaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mesgul) return;
    if (!form.email.trim() || !form.email.includes('@')) {
      duyur('Geçerli bir e-posta adresi girin.', true);
      return;
    }
    setMesgul(true);
    try {
      const y = duzenlenenId
        ? await postaApi.rehberGuncelle(duzenlenenId, form)
        : await postaApi.rehberEkle(form);
      onGuncellendi(y.kisiler, y.oneriler);
      setFormAcik(false);
      setDuzenlenenId(null);
      duyur(duzenlenenId ? 'Kişi güncellendi.' : 'Kişi rehbere eklendi.');
    } catch (err) {
      duyur(err instanceof Error ? err.message : 'Kaydedilemedi.', true);
    } finally {
      setMesgul(false);
    }
  };

  const vipDegistir = async (k: RehberKisi) => {
    try {
      const y = await postaApi.rehberGuncelle(k.id, { vip: !k.vip });
      onGuncellendi(y.kisiler, y.oneriler);
    } catch (err) {
      duyur(err instanceof Error ? err.message : 'Güncellenemedi.', true);
    }
  };

  const sil = async (k: RehberKisi) => {
    try {
      const y = await postaApi.rehberSil(k.id);
      onGuncellendi(y.kisiler, y.oneriler);
      duyur(`${k.ad} rehberden kaldırıldı.`);
    } catch (err) {
      duyur(err instanceof Error ? err.message : 'Silinemedi.', true);
    }
  };

  const oneridenEkle = async (o: RehberOneri, vip = false) => {
    setMesgul(true);
    try {
      const y = await postaApi.rehberEkle({
        ad: o.ad,
        email: o.email,
        grup: vip ? 'VIP' : 'Müşteri',
        vip,
        site: o.site,
      });
      onGuncellendi(y.kisiler, y.oneriler);
      duyur(`${o.ad} rehbere eklendi.`);
    } catch (err) {
      duyur(err instanceof Error ? err.message : 'Eklenemedi.', true);
    } finally {
      setMesgul(false);
    }
  };

  const topluEkle = async () => {
    const hedef = suzulenOneriler.slice(0, 10);
    if (!hedef.length || mesgul) return;
    setMesgul(true);
    try {
      const y = await postaApi.rehberTopluEkle(
        hedef.map((o) => ({
          ad: o.ad,
          email: o.email,
          grup: o.yildizliSayisi > 0 ? 'VIP' : 'Müşteri',
          vip: o.yildizliSayisi > 0,
          site: o.site,
        })),
      );
      onGuncellendi(y.kisiler, y.oneriler);
      duyur(`${y.eklenen} önemli kişi rehbere aktarıldı.`);
    } catch (err) {
      duyur(err instanceof Error ? err.message : 'Toplu ekleme başarısız.', true);
    } finally {
      setMesgul(false);
    }
  };

  const giris =
    'w-full h-10 px-3 rounded-xl bg-[#F5F5F7] border border-black/[0.08] text-[13.5px] placeholder:text-[#8E8E93] focus:bg-white focus:border-[#0071E3] focus:outline-none';

  return (
    <Pencere baslik="İletişim & Rehber Kütüphanesi" acik={acik} kapat={kapat} genislik="sm:max-w-3xl">
      <div className="space-y-4">
        {/* Üst sekmeler + eylem düğmeleri */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center p-1 rounded-full bg-black/[0.05]">
            <button
              type="button"
              onClick={() => {
                setSekme('rehber');
                setFormAcik(false);
              }}
              className={cn(
                'inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-[12.5px] font-semibold transition-all',
                sekme === 'rehber' ? 'bg-white text-[#1D1D1F] shadow-xs' : 'text-[#515154] hover:text-[#1D1D1F]',
              )}
            >
              <BookUser className="w-3.5 h-3.5 text-[#0071E3]" />
              Rehberim ({kisiler.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setSekme('oneriler');
                setFormAcik(false);
              }}
              className={cn(
                'inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-[12.5px] font-semibold transition-all',
                sekme === 'oneriler' ? 'bg-white text-[#1D1D1F] shadow-xs' : 'text-[#515154] hover:text-[#1D1D1F]',
              )}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Önemli Öneriler
              {oneriler.length > 0 && (
                <span className="px-1.5 py-px rounded-full bg-amber-100 text-amber-800 text-[10.5px] font-bold">
                  {oneriler.length}
                </span>
              )}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {kisiler.length > 0 && (
              <button
                type="button"
                onClick={() => vcardIndir(kisiler)}
                title="Telefona aktarmak için vCard (.vcf) indir"
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[#F5F5F7] hover:bg-black/[0.07] border border-black/[0.07] text-[12px] font-semibold text-[#1D1D1F]"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">vCard (.vcf)</span>
              </button>
            )}
            <button
              type="button"
              onClick={yeniFormAc}
              className="apple-pill-btn inline-flex items-center gap-1.5 h-9 px-4 text-[12.5px] font-semibold"
            >
              <Plus className="w-4 h-4" />
              Yeni Kişi
            </button>
          </div>
        </div>

        {/* Kişi ekleme / düzenleme formu */}
        {formAcik && (
          <form onSubmit={kaydet} className="rounded-2xl border border-[#0071E3]/25 bg-[#F8FBFF] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[13.5px] font-semibold text-[#1D1D1F]">
                {duzenlenenId ? 'Kişiyi Düzenle' : 'Rehbere Yeni Kişi Ekle'}
              </p>
              <button
                type="button"
                onClick={() => setFormAcik(false)}
                className="w-7 h-7 flex items-center justify-center rounded-full text-[#6E6E73] hover:bg-black/[0.06]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={form.ad}
                onChange={(e) => setForm((f) => ({ ...f, ad: e.target.value }))}
                placeholder="Ad Soyad *"
                className={giris}
              />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="E-posta adresi *"
                className={giris}
              />
              <input
                type="text"
                value={form.sirket ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, sirket: e.target.value }))}
                placeholder="Şirket / Kurum"
                className={giris}
              />
              <input
                type="tel"
                value={form.telefon ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, telefon: e.target.value }))}
                placeholder="Telefon (ör. +90 5xx xxx xx xx)"
                className={giris}
              />
              <select
                value={form.grup ?? 'Müşteri'}
                onChange={(e) => setForm((f) => ({ ...f, grup: e.target.value }))}
                className={giris}
              >
                {REHBER_GRUPLARI.map((g) => (
                  <option key={g} value={g}>
                    Grup: {g}
                  </option>
                ))}
              </select>
              <select
                value={form.site ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, site: e.target.value }))}
                className={giris}
              >
                <option value="">İlgili site (isteğe bağlı)</option>
                {siteler.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              value={form.notlar ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, notlar: e.target.value }))}
              placeholder="Notlar (ör. Aylık bakım müşterisi, teklif bekliyor…)"
              className="w-full p-3 rounded-xl bg-white border border-black/[0.08] text-[13px] placeholder:text-[#8E8E93] focus:border-[#0071E3] focus:outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 text-[13px] font-medium text-[#1D1D1F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.vip)}
                  onChange={(e) => setForm((f) => ({ ...f, vip: e.target.checked }))}
                  className="w-4 h-4 accent-amber-500"
                />
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                VIP / Önemli Kişi olarak işaretle
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFormAcik(false)}
                  className="h-9 px-4 rounded-full text-[13px] text-[#515154] hover:bg-black/[0.06]"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={mesgul}
                  className="apple-pill-btn inline-flex items-center gap-1.5 h-9 px-5 text-[13px] font-semibold"
                >
                  {mesgul && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Kaydet
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Arama ve grup filtreleri */}
        <div className="space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8E8E93] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={ara}
              onChange={(e) => setAra(e.target.value)}
              placeholder={sekme === 'rehber' ? 'Ad, e-posta, şirket, telefon veya notlarda ara…' : 'Önerilen adreslerde ara…'}
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F5F5F7] border border-black/[0.06] text-[13.5px] focus:bg-white focus:border-[#0071E3] focus:outline-none"
            />
          </div>

          {sekme === 'rehber' && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {['Tümü', 'VIP', ...REHBER_GRUPLARI.filter((g) => g !== 'VIP')].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGrupFiltre(g)}
                  className={cn(
                    'shrink-0 h-7 px-3 rounded-full text-[11.5px] font-semibold transition-colors',
                    grupFiltre === g
                      ? 'bg-[#1D1D1F] text-white'
                      : 'bg-black/[0.05] text-[#515154] hover:bg-black/[0.09]',
                  )}
                >
                  {g === 'VIP' ? '★ VIP' : g}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sekme 1: Rehberim */}
        {sekme === 'rehber' ? (
          suzulenKisiler.length === 0 ? (
            <div className="py-12 text-center space-y-2 text-[#6E6E73]">
              <BookUser className="w-9 h-9 mx-auto text-black/15" />
              <p className="text-[13.5px]">
                {kisiler.length === 0
                  ? 'Rehberiniz henüz boş. "Önemli Öneriler" sekmesinden mevcut iletilerinizdeki önemli adresleri tek tıkla aktarabilirsiniz.'
                  : 'Bu aramaya uyan kişi bulunamadı.'}
              </p>
              {kisiler.length === 0 && oneriler.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSekme('oneriler')}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[12.5px] font-semibold hover:bg-amber-100"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  {oneriler.length} önemli adresi incele
                </button>
              )}
            </div>
          ) : (
            <ul className="divide-y divide-black/[0.06] rounded-2xl border border-black/[0.08] bg-white max-h-[52dvh] overflow-y-auto">
              {suzulenKisiler.map((k) => (
                <li key={k.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center gap-3 hover:bg-black/[0.015]">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => void vipDegistir(k)}
                      title={k.vip ? 'VIP işaretini kaldır' : 'VIP yap'}
                      className="mt-0.5 w-8 h-8 rounded-full flex items-center justify-center hover:bg-amber-50 shrink-0"
                    >
                      <Star
                        className={cn(
                          'w-4 h-4 transition-colors',
                          k.vip ? 'fill-amber-400 text-amber-500' : 'text-[#C7C7CC] hover:text-amber-500',
                        )}
                      />
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-[14px] text-[#1D1D1F] truncate">{k.ad}</span>
                        <span className="px-2 py-0.5 rounded-full bg-black/[0.05] text-[10.5px] font-semibold text-[#515154]">
                          {k.grup}
                        </span>
                        {k.site && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#F5F5F7] border border-black/[0.06] text-[10.5px] text-[#515154]">
                            <SiteLogo imzaWeb={k.site} etiket={k.site} boyut="xs" />
                            {k.site}
                          </span>
                        )}
                      </div>
                      <p className="text-[12.5px] text-[#515154] truncate">{k.email}</p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-[11.5px] text-[#6E6E73]">
                        {k.sirket && (
                          <span className="inline-flex items-center gap-1">
                            <Building2 className="w-3 h-3" /> {k.sirket}
                          </span>
                        )}
                        {k.telefon && (
                          <a href={`tel:${k.telefon.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-1 hover:text-[#0071E3]">
                            <Phone className="w-3 h-3" /> {k.telefon}
                          </a>
                        )}
                        {k.iletiSayisi > 0 && (
                          <span>
                            {k.iletiSayisi} ileti{k.sonIletiTarihi ? ` · son: ${kisaTarih(k.sonIletiTarihi)}` : ''}
                          </span>
                        )}
                      </div>
                      {k.notlar && <p className="mt-1 text-[12px] text-[#515154] bg-[#F5F5F7] rounded-lg px-2.5 py-1">{k.notlar}</p>}
                    </div>
                  </div>

                  {/* Hızlı aksiyonlar */}
                  <div className="flex items-center gap-1 pl-11 sm:pl-0 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        kapat();
                        onEpostaYaz(k.email);
                      }}
                      title="E-posta yaz"
                      className="inline-flex items-center gap-1 h-8 px-2.5 rounded-full bg-[#0071E3]/10 hover:bg-[#0071E3] text-[#0071E3] hover:text-white text-[11.5px] font-semibold transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      Yaz
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        kapat();
                        onYazismalariGor(k.email);
                      }}
                      title="Bu kişiyle olan tüm yazışmaları listele"
                      className="h-8 px-2.5 rounded-full bg-[#F5F5F7] hover:bg-black/[0.08] text-[11.5px] font-medium text-[#1D1D1F] transition-colors"
                    >
                      İletiler
                    </button>
                    {k.telefon && (
                      <a
                        href={`https://wa.me/${waNumara(k.telefon)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="WhatsApp ile yaz"
                        className="w-8 h-8 flex items-center justify-center rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => duzenleAc(k)}
                      aria-label="Düzenle"
                      className="w-8 h-8 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.06]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void sil(k)}
                      aria-label="Sil"
                      className="w-8 h-8 flex items-center justify-center rounded-full text-[#8E8E93] hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )
        ) : (
          /* Sekme 2: İletilerden Otomatik Keşfedilen Önemli Adresler */
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-amber-50/80 border border-amber-200/80 px-3.5 py-2.5 text-[12px] text-amber-950">
              <span>
                Yıldızlı, <b>Müşteri / İş / Finans</b> kategorisindeki ve sık yazıştığınız gerçek kişiler otomatik taranır (noreply/bültenler hariç).
              </span>
              {suzulenOneriler.length > 0 && (
                <button
                  type="button"
                  disabled={mesgul}
                  onClick={() => void topluEkle()}
                  className="shrink-0 inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-[11.5px] font-semibold disabled:opacity-50"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  İlk {Math.min(10, suzulenOneriler.length)} Kişiyi Toplu Ekle
                </button>
              )}
            </div>

            {suzulenOneriler.length === 0 ? (
              <p className="py-10 text-center text-[13px] text-[#6E6E73]">
                Şu an eklenmemiş yeni önemli adres önerisi yok.
              </p>
            ) : (
              <ul className="divide-y divide-black/[0.06] rounded-2xl border border-black/[0.08] bg-white max-h-[48dvh] overflow-y-auto">
                {suzulenOneriler.map((o) => (
                  <li key={o.email} className="px-3.5 py-2.5 flex items-center gap-3 hover:bg-black/[0.015]">
                    {o.site ? (
                      <SiteLogo imzaWeb={o.site} etiket={o.site} boyut="md" />
                    ) : (
                      <span className="w-7 h-7 rounded-lg bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center text-[11px] font-bold shrink-0">
                        {(o.ad[0] || '?').toLocaleUpperCase('tr-TR')}
                      </span>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-[13.5px] font-semibold text-[#1D1D1F] truncate">{o.ad}</p>
                      <p className="text-[12px] text-[#6E6E73] truncate">
                        {o.email} · {o.iletiSayisi} ileti
                        {o.yildizliSayisi > 0 ? ` · ★ ${o.yildizliSayisi}` : ''}
                        {o.sonTarih ? ` · ${kisaTarih(o.sonTarih)}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={mesgul}
                        onClick={() => void oneridenEkle(o, true)}
                        title="VIP olarak rehbere ekle"
                        className="h-8 px-2.5 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[11.5px] font-semibold"
                      >
                        ★ VIP Ekle
                      </button>
                      <button
                        type="button"
                        disabled={mesgul}
                        onClick={() => void oneridenEkle(o, false)}
                        className="h-8 px-3 rounded-full bg-[#0071E3]/10 hover:bg-[#0071E3] text-[#0071E3] hover:text-white text-[11.5px] font-semibold transition-colors"
                      >
                        + Ekle
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </Pencere>
  );
}
