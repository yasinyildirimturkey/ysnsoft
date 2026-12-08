'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckSquare,
  ExternalLink,
  Flame,
  Loader2,
  Plus,
  Send,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import type { IletiAiAnaliz, PostaGorev, PostaHesap } from '@/lib/posta/tipler';
import { postaApi } from '@/lib/posta/istemci';
import Pencere from './Pencere';
import SiteLogo from './SiteLogo';
import { cn } from './yardimcilar';

interface TaramaSonucu {
  iletiId: number;
  hesapId: number;
  kimden: string;
  konu: string;
  analiz: IletiAiAnaliz;
}

export default function GorevlerPenceresi({
  acik,
  kapat,
  gorevler,
  hesaplar,
  onGuncellendi,
  onIletiAc,
  onTaslaklaAc,
  duyur,
}: {
  acik: boolean;
  kapat: () => void;
  gorevler: PostaGorev[];
  hesaplar: PostaHesap[];
  onGuncellendi: (g: PostaGorev[]) => void;
  onIletiAc: (iletiId: number) => void;
  onTaslaklaAc: (iletiId: number, taslak: string) => void;
  duyur: (mesaj: string, hata?: boolean) => void;
}) {
  const [sekme, setSekme] = useState<'gorevler' | 'tarama'>('gorevler');
  const [yeniBaslik, setYeniBaslik] = useState('');
  const [yeniOncelik, setYeniOncelik] = useState<'YUKSEK' | 'NORMAL'>('NORMAL');
  const [yeniTarih, setYeniTarih] = useState('');
  const [mesgul, setMesgul] = useState(false);

  const [taraniyor, setTaraniyor] = useState(false);
  const [taramaSonuclari, setTaramaSonuclari] = useState<TaramaSonucu[]>([]);

  const hesapBul = (id: number | null) => (id ? hesaplar.find((h) => h.id === id) : undefined);

  const ekle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!yeniBaslik.trim() || mesgul) return;
    setMesgul(true);
    try {
      const y = await postaApi.gorevEkle({
        baslik: yeniBaslik.trim(),
        oncelik: yeniOncelik,
        sonTarih: yeniTarih || null,
      });
      onGuncellendi(y.gorevler);
      setYeniBaslik('');
      setYeniTarih('');
      setYeniOncelik('NORMAL');
    } catch (err) {
      duyur(err instanceof Error ? err.message : 'Görev eklenemedi.', true);
    } finally {
      setMesgul(false);
    }
  };

  const durumDegistir = async (g: PostaGorev) => {
    try {
      const y = await postaApi.gorevGuncelle(g.id, { tamamlandi: !g.tamamlandi });
      onGuncellendi(y.gorevler);
    } catch (err) {
      duyur(err instanceof Error ? err.message : 'Güncellenemedi.', true);
    }
  };

  const sil = async (id: number) => {
    try {
      const y = await postaApi.gorevSil(id);
      onGuncellendi(y.gorevler);
    } catch (err) {
      duyur(err instanceof Error ? err.message : 'Silinemedi.', true);
    }
  };

  const topluTara = async () => {
    if (taraniyor) return;
    setTaraniyor(true);
    try {
      const y = await postaApi.aiTopluTara(5);
      setTaramaSonuclari(y.sonuclar);
      if (y.taranan === 0) {
        duyur('Taranacak yeni okunmamış önemli e-posta bulunamadı.');
      } else {
        const yanitlik = y.sonuclar.filter((s) => s.analiz.yanitGerekli).length;
        duyur(`${y.taranan} e-posta tarandı · ${yanitlik} tanesi için hazır cevap taslağı oluşturuldu.`);
      }
    } catch (err) {
      duyur(err instanceof Error ? err.message : 'AI taraması başarısız.', true);
    } finally {
      setTaraniyor(false);
    }
  };

  const gorevOlarakKaydet = async (s: TaramaSonucu, baslik: string, oncelik: 'YUKSEK' | 'NORMAL', sonTarih?: string | null) => {
    try {
      const y = await postaApi.gorevEkle({
        baslik,
        iletiId: s.iletiId,
        hesapId: s.hesapId,
        oncelik,
        sonTarih: sonTarih || null,
      });
      onGuncellendi(y.gorevler);
      duyur('Görev eklendi.');
    } catch (err) {
      duyur(err instanceof Error ? err.message : 'Görev eklenemedi.', true);
    }
  };

  const acikSayi = gorevler.filter((g) => !g.tamamlandi).length;

  return (
    <Pencere baslik="AI Asistan & Görevler Merkezi" acik={acik} kapat={kapat} genislik="sm:max-w-3xl">
      <div className="space-y-4">
        {/* Sekmeler */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center p-1 rounded-full bg-black/[0.05]">
            <button
              type="button"
              onClick={() => setSekme('gorevler')}
              className={cn(
                'inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-[12.5px] font-semibold transition-all',
                sekme === 'gorevler' ? 'bg-white text-[#1D1D1F] shadow-xs' : 'text-[#515154] hover:text-[#1D1D1F]',
              )}
            >
              <CheckSquare className="w-3.5 h-3.5 text-[#0071E3]" />
              Görevlerim ({acikSayi})
            </button>
            <button
              type="button"
              onClick={() => setSekme('tarama')}
              className={cn(
                'inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-[12.5px] font-semibold transition-all',
                sekme === 'tarama' ? 'bg-white text-[#1D1D1F] shadow-xs' : 'text-[#515154] hover:text-[#1D1D1F]',
              )}
            >
              <Sparkles className="w-3.5 h-3.5 text-violet-600" />
              AI Akıllı Tarama &amp; Oto Taslak
            </button>
          </div>

          {sekme === 'tarama' && (
            <button
              type="button"
              disabled={taraniyor}
              onClick={() => void topluTara()}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-violet-600 hover:bg-violet-700 text-white text-[12.5px] font-semibold disabled:opacity-50 transition-colors"
            >
              {taraniyor ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {taraniyor ? 'Taranıyor…' : 'Okunmamışları AI ile Tara'}
            </button>
          )}
        </div>

        {sekme === 'gorevler' ? (
          <div className="space-y-3.5">
            {/* Hızlı görev ekleme */}
            <form onSubmit={ekle} className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#F5F5F7] p-2.5 border border-black/[0.06]">
              <input
                type="text"
                value={yeniBaslik}
                onChange={(e) => setYeniBaslik(e.target.value)}
                placeholder="Yeni görev yaz… (ör. DM Yacht teklifini revize et)"
                className="flex-1 min-w-[14rem] h-9 px-3 rounded-xl bg-white border border-black/[0.08] text-[13px] focus:border-[#0071E3] focus:outline-none"
              />
              <select
                value={yeniOncelik}
                onChange={(e) => setYeniOncelik(e.target.value as 'YUKSEK' | 'NORMAL')}
                className="h-9 px-2.5 rounded-xl bg-white border border-black/[0.08] text-[12px] font-medium"
              >
                <option value="NORMAL">Normal</option>
                <option value="YUKSEK">Yüksek</option>
              </select>
              <input
                type="date"
                value={yeniTarih}
                onChange={(e) => setYeniTarih(e.target.value)}
                className="h-9 px-2.5 rounded-xl bg-white border border-black/[0.08] text-[12px]"
              />
              <button
                type="submit"
                disabled={!yeniBaslik.trim() || mesgul}
                className="apple-pill-btn inline-flex items-center gap-1 h-9 px-4 text-[12.5px] font-semibold disabled:opacity-45"
              >
                <Plus className="w-4 h-4" /> Ekle
              </button>
            </form>

            {!gorevler.length ? (
              <div className="py-12 text-center space-y-2 text-[#6E6E73]">
                <CheckSquare className="w-9 h-9 mx-auto text-black/15" />
                <p className="text-[13.5px]">Henüz görev yok. E-postaları okurken tek tıkla görev oluşturabilir veya AI Taramayı çalıştırabilirsiniz.</p>
              </div>
            ) : (
              <ul className="divide-y divide-black/[0.06] rounded-2xl border border-black/[0.08] bg-white max-h-[54dvh] overflow-y-auto">
                {gorevler.map((g) => {
                  const h = hesapBul(g.hesapId);
                  return (
                    <li key={g.id} className={cn('px-3.5 py-2.5 flex items-center gap-2.5', g.tamamlandi && 'opacity-55')}>
                      <button
                        type="button"
                        onClick={() => void durumDegistir(g)}
                        aria-label={g.tamamlandi ? 'Tamamlanmadı yap' : 'Tamamlandı yap'}
                        className="text-[#0071E3] hover:scale-105 transition-transform shrink-0"
                      >
                        {g.tamamlandi ? <CheckSquare className="w-5 h-5 text-emerald-600" /> : <Square className="w-5 h-5 text-[#8E8E93]" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={cn('text-[13.5px] font-semibold text-[#1D1D1F]', g.tamamlandi && 'line-through')}>
                            {g.baslik}
                          </span>
                          {g.oncelik === 'YUKSEK' && !g.tamamlandi && (
                            <span className="px-1.5 py-px rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">YÜKSEK</span>
                          )}
                          {g.sonTarih && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-px rounded-full bg-amber-50 text-amber-800 text-[10.5px] font-medium">
                              <Calendar className="w-3 h-3" /> {g.sonTarih}
                            </span>
                          )}
                          {h && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-[#6E6E73]">
                              <SiteLogo email={h.email} etiket={h.etiket} renk={h.renk} logoUrl={h.logoUrl} imzaWeb={h.imzaWeb} boyut="xs" />
                              {h.etiket}
                            </span>
                          )}
                        </div>
                        {g.notlar && <p className="text-[12px] text-[#6E6E73] truncate mt-0.5">{g.notlar}</p>}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {g.iletiId && (
                          <button
                            type="button"
                            onClick={() => {
                              kapat();
                              onIletiAc(g.iletiId!);
                            }}
                            title="İlgili e-postayı aç"
                            className="w-8 h-8 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.06] hover:text-[#0071E3]"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void sil(g.id)}
                          aria-label="Görevi sil"
                          className="w-8 h-8 flex items-center justify-center rounded-full text-[#8E8E93] hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : (
          /* AI Akıllı Tarama Sekmesi */
          <div className="space-y-3">
            <div className="rounded-2xl bg-violet-50/80 border border-violet-200/80 px-3.5 py-2.5 text-[12px] text-violet-950">
              AI son okunmamış önemli maillerinizi tarar; <b>cevap verilmesi gerekenleri</b> ayıklar, gönderenin kendi dilinde (TR/EN/DE/RU/AR) <b>hazır yanıt taslağı</b> oluşturur ve içindeki <b>görevleri</b> çıkarır.
            </div>

            {!taramaSonuclari.length ? (
              <div className="py-12 text-center space-y-3 text-[#6E6E73]">
                <Sparkles className="w-9 h-9 mx-auto text-violet-400" />
                <p className="text-[13.5px]">Henüz tarama yapılmadı. Başlamak için yukarıdaki &ldquo;Okunmamışları AI ile Tara&rdquo; düğmesine tıklayın.</p>
              </div>
            ) : (
              <ul className="space-y-2.5 max-h-[54dvh] overflow-y-auto">
                {taramaSonuclari.map((s) => {
                  const h = hesapBul(s.hesapId);
                  const a = s.analiz;
                  return (
                    <li key={s.iletiId} className="rounded-2xl border border-black/[0.08] bg-white p-3.5 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {h && <SiteLogo email={h.email} etiket={h.etiket} renk={h.renk} logoUrl={h.logoUrl} imzaWeb={h.imzaWeb} boyut="sm" />}
                        <span className="font-semibold text-[13.5px] text-[#1D1D1F] truncate">{s.konu}</span>
                        <span className="text-[12px] text-[#6E6E73]">· {s.kimden}</span>
                        <div className="ml-auto flex items-center gap-1">
                          {a.oncelik === 'ACIL' && (
                            <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold">ACİL</span>
                          )}
                          {a.tonEtiket === 'FIRSAT' && (
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">
                              <Flame className="w-3 h-3" /> Sıcak Fırsat
                            </span>
                          )}
                          {a.tonEtiket === 'HASSAS' && (
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold">
                              <AlertTriangle className="w-3 h-3" /> Hassas
                            </span>
                          )}
                          {a.yanitGerekli ? (
                            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold">
                              Cevap Gerekli ({a.dil})
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-black/[0.05] text-[#6E6E73] text-[10px] font-semibold">
                              Bilgi
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="text-[12.5px] text-[#515154]">{a.ozet}</p>

                      {a.otoTaslak && (
                        <div className="rounded-xl bg-[#F8FBFF] border border-[#0071E3]/20 p-2.5 space-y-2">
                          <p className="text-[11px] font-semibold text-[#0071E3]">Hazır AI Cevap Taslağı ({a.dil}):</p>
                          <p className="text-[12px] text-[#1D1D1F] whitespace-pre-wrap line-clamp-4">{a.otoTaslak}</p>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                kapat();
                                onTaslaklaAc(s.iletiId, a.otoTaslak!);
                              }}
                              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#0071E3] hover:bg-[#0062C4] text-white text-[11.5px] font-semibold"
                            >
                              <Send className="w-3 h-3" /> Taslağı Düzenle &amp; Gönder
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                kapat();
                                onIletiAc(s.iletiId);
                              }}
                              className="h-8 px-3 rounded-full bg-white border border-black/[0.08] text-[11.5px] font-medium text-[#1D1D1F] hover:bg-black/[0.04]"
                            >
                              İletiyi Aç
                            </button>
                          </div>
                        </div>
                      )}

                      {a.gorevler.length > 0 && (
                        <div className="space-y-1">
                          {a.gorevler.map((grv, idx) => (
                            <div key={idx} className="flex items-center justify-between gap-2 text-[12px] bg-[#F5F5F7] rounded-lg px-2.5 py-1.5">
                              <span className="truncate text-[#1D1D1F]">• {grv.baslik}</span>
                              <button
                                type="button"
                                onClick={() => void gorevOlarakKaydet(s, grv.baslik, grv.oncelik, grv.sonTarih)}
                                className="shrink-0 inline-flex items-center gap-1 h-6 px-2 rounded-full bg-white border border-black/[0.08] hover:border-[#0071E3] hover:text-[#0071E3] text-[11px] font-semibold"
                              >
                                <Check className="w-3 h-3" /> Göreve Ekle
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </Pencere>
  );
}
