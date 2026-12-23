'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Layers,
  Lock,
  Mail,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  ShieldCheck,
  LayoutDashboard,
  KeyRound,
  FolderKanban,
  CheckCircle2,
  TriangleAlert,
} from 'lucide-react';

/**
 * Girişten sonra dönülecek yer (`?sonra=`): yalnız aynı kökenli, tek "/" ile başlayan ve izin listesindeki yollar
 * (açık yönlendirme olmasın). Aynı kural src/proxy.ts → guvenliSonra içinde de var.
 */
function guvenliSonra(raw: string | null): string | null {
  if (!raw || raw.length > 512) return null;
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\') || /[\u0000-\u001f\u007f]/.test(raw)) return null;
  let url: URL;
  try {
    url = new URL(raw, 'http://yerel.invalid');
  } catch {
    return null;
  }
  if (url.origin !== 'http://yerel.invalid') return null;
  const p = url.pathname;
  if (p === '/admin/login' || !['/posta', '/kasa', '/admin'].some((o) => p === o || p.startsWith(`${o}/`))) return null;
  return p + url.search + url.hash;
}

type HedefAnahtar = 'admin' | 'posta' | 'kasa';

function hedefBelirle(sonra: string | null): HedefAnahtar {
  if (sonra?.startsWith('/posta')) return 'posta';
  if (sonra?.startsWith('/kasa')) return 'kasa';
  return 'admin';
}

const MODULLER: {
  id: HedefAnahtar;
  icon: typeof LayoutDashboard;
  baslik: string;
  aciklama: string;
  etiket: string;
}[] = [
  {
    id: 'admin',
    icon: LayoutDashboard,
    baslik: 'Yönetim & Saha CRM',
    aciklama: 'Aday takibi, teklif yönetimi, bölge raporları ve canlı site yayını tek merkezde.',
    etiket: 'Yönetim Konsolu',
  },
  {
    id: 'posta',
    icon: Mail,
    baslik: 'Kurumsal Posta Merkezi',
    aciklama: 'Çoklu hesap yönetimi, hızlı arama ve ekip içi güvenli e-posta akışı.',
    etiket: 'Posta Merkezi',
  },
  {
    id: 'kasa',
    icon: KeyRound,
    baslik: 'Şifreli Kasa',
    aciklama: 'Sunucu erişimleri, anahtarlar ve kurumsal parolalar için korumalı depo.',
    etiket: 'Şifreli Kasa',
  },
];

const GUVEN_MADDELERI = ['httpOnly oturum', 'Denetim kaydı', 'Hız sınırı koruması'];

const REMEMBER_EMAIL_KEY = 'ysn_login_email';

// Adres ve depolama yalnız tarayıcıda okunur; sunucu çıktısında boştur (hidrasyon uyumu)
const degismez = () => () => {};
const adresSorgusu = () => window.location.search;
const kayitliEposta = () => {
  try {
    return window.localStorage.getItem(REMEMBER_EMAIL_KEY) ?? '';
  } catch {
    return ''; // gizli pencere veya depolama kısıtı
  }
};
const sunucudaBos = () => '';

export default function AdminLoginPage() {
  const router = useRouter();
  const hatirlanan = useSyncExternalStore(degismez, kayitliEposta, sunucudaBos);
  const [yazilanEposta, setEmail] = useState<string | null>(null);
  const email = yazilanEposta ?? hatirlanan;
  const [password, setPassword] = useState('');
  const [rememberEmail, setRememberEmail] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const sorgu = useSyncExternalStore(degismez, adresSorgusu, sunucudaBos);
  const sonraHedef = guvenliSonra(new URLSearchParams(sorgu).get('sonra'));

  const aktifHedef = hedefBelirle(sonraHedef);
  const hedefBilgi = MODULLER.find((m) => m.id === aktifHedef)!;
  const ozelYonlendirme = Boolean(sonraHedef && aktifHedef !== 'admin');

  const checkCapsLock = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  };

  // Kimlik doğrulama sunucuda yapılır; başarılıysa sunucu httpOnly oturum çerezi yazar.
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (!email.trim() || !password) {
      setError('Lütfen e-posta adresinizi ve şifrenizi girin.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => null);

      if (res.ok && data?.success) {
        try {
          if (rememberEmail) window.localStorage.setItem(REMEMBER_EMAIL_KEY, email.trim());
          else window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
        } catch {
          // depolama yoksayılır
        }
        const sonra = guvenliSonra(new URLSearchParams(window.location.search).get('sonra'));
        if (sonra && !sonra.startsWith('/admin')) {
          // Posta Merkezi ve Şifreli Kasa ayrı kök düzende: tam sayfa geçişi
          window.location.assign(sonra);
          return;
        }
        router.replace(sonra ?? '/admin');
        router.refresh();
        return;
      }
      setError(data?.error || 'Giriş yapılamadı. Lütfen bilgilerinizi kontrol edin.');
    } catch {
      setError('Sunucuya ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin.');
    }
    setPassword('');
    setLoading(false);
  };

  const inputClass =
    'w-full pl-11 py-3 text-[15px] bg-[#F5F5F7] rounded-xl border border-black/[0.1] text-[#1D1D1F] placeholder:text-[#8E8E93] transition-[background-color,border-color,box-shadow] duration-150 focus:bg-white focus:border-[#0071E3] focus:ring-4 focus:ring-[#0071E3]/15 focus:outline-none';

  return (
    <div className="min-h-screen flex bg-[#F5F5F7] text-[#1D1D1F]">
      {/* Sol Marka & Çalışma Alanı Paneli */}
      <aside className="hidden lg:flex lg:w-[46%] xl:w-1/2 relative overflow-hidden flex-col justify-between p-12 xl:p-16 bg-[#111317] text-white select-none">
        {/* Arka plan dokusu ve ışık halesi */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 85% 15%, rgba(0,113,227,0.22), transparent 52%), radial-gradient(circle at 12% 88%, rgba(14,159,110,0.16), transparent 48%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />

        {/* Üst: Logo */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-3 group" aria-label="YSNSOFT ana sayfa">
            <span className="w-10 h-10 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-white shadow-lg transition-transform duration-300 group-hover:rotate-[-8deg]">
              <Layers className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-semibold text-[19px] tracking-tight text-white">
              YSN<span className="text-[#38BDF8]">SOFT</span>
            </span>
          </Link>

          <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium bg-white/[0.06] border border-white/[0.1] text-white/75">
            <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
            Tek Oturum Kapısı
          </span>
        </div>

        {/* Orta: Başlık ve Modüller */}
        <div className="relative z-10 max-w-lg my-10">
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium bg-white/[0.07] border border-white/[0.12] text-white/90 mb-6">
            <ShieldCheck className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
            <span>YSNSOFT Yetkili Çalışma Alanı</span>
          </div>

          <h1 className="text-4xl xl:text-[44px] font-semibold tracking-[-0.03em] leading-[1.08] text-white">
            Yazılım ve operasyon
            <span className="block bg-gradient-to-r from-[#38BDF8] via-[#60A5FA] to-[#34D399] bg-clip-text text-transparent">
              tek konsolda.
            </span>
          </h1>

          <p className="mt-4 text-[15px] leading-relaxed text-white/65 max-w-md">
            Müşteri adaylarından kurumsal e-postaya, şifreli kasadan canlı yayına kadar tüm ekip araçlarına tek güvenli oturumla erişin.
          </p>

          <ul className="mt-9 space-y-3.5">
            {MODULLER.map((m) => {
              const Icon = m.icon;
              const secili = ozelYonlendirme && aktifHedef === m.id;
              return (
                <li
                  key={m.id}
                  className={`flex items-start gap-3.5 p-3.5 rounded-2xl border transition-colors ${
                    secili
                      ? 'bg-[#0071E3]/15 border-[#38BDF8]/40'
                      : 'bg-white/[0.04] border-white/[0.08]'
                  }`}
                >
                  <div
                    className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center border ${
                      secili
                        ? 'bg-[#0071E3]/25 border-[#38BDF8]/40 text-[#38BDF8]'
                        : 'bg-white/[0.06] border-white/[0.1] text-[#38BDF8]'
                    }`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-white">{m.baslik}</p>
                      {secili && (
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#38BDF8]/20 text-[#7DD3FC]">
                          Hedef
                        </span>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-white/55 mt-0.5">{m.aciklama}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Alt: Güven satırı ve telif */}
        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/70">
            {GUVEN_MADDELERI.map((madde) => (
              <span key={madde} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" aria-hidden="true" />
                {madde}
              </span>
            ))}
          </div>
          <p className="text-xs text-white/40">
            © 2026 YSNSOFT Bilişim & Yazılım
          </p>
        </div>
      </aside>

      {/* Sağ Giriş Formu Alanı */}
      <main className="flex-1 flex flex-col justify-center px-5 sm:px-10 lg:px-14 xl:px-20 py-10 relative overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 hero-grid pointer-events-none opacity-60 lg:opacity-40" />

        <div className="relative z-10 w-full max-w-[440px] mx-auto">
          {/* Mobilde üst marka */}
          <div className="lg:hidden flex items-center justify-between mb-8">
            <Link href="/" className="inline-flex items-center gap-2.5" aria-label="YSNSOFT ana sayfa">
              <span className="w-9 h-9 rounded-xl bg-[#1D1D1F] flex items-center justify-center text-white shadow-sm">
                <Layers className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <span className="font-semibold text-[17px] tracking-tight text-[#1D1D1F]">
                YSN<span className="text-[#0071E3]">SOFT</span>
              </span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#515154] hover:text-[#1D1D1F] px-2.5 py-1.5 rounded-full hover:bg-black/[0.04] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Siteye dön
            </Link>
          </div>

          {/* Başlık */}
          <div className="mb-6">
            <h2 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.03em] text-[#1D1D1F] leading-tight">
              Tekrar hoş geldiniz
            </h2>
            <p className="mt-1.5 text-sm text-[#6E6E73]">
              {ozelYonlendirme
                ? `${hedefBilgi.etiket} erişimi için yetkili hesabınızla oturum açın.`
                : 'YSNSOFT personel ve yönetim hesabınızla oturum açın.'}
            </p>
          </div>

          {/* Bağlama duyarlı hedef rozeti (?sonra=/posta veya /kasa) */}
          {ozelYonlendirme && (
            <div className="mb-5 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#0071E3]/[0.07] border border-[#0071E3]/20 text-[13px] text-[#005BB5] font-medium">
              <hedefBilgi.icon className="w-4 h-4 shrink-0 text-[#0071E3]" aria-hidden="true" />
              <span>
                <strong>{hedefBilgi.etiket}</strong> için oturum açıyorsunuz.
              </span>
            </div>
          )}

          {/* Form Kartı */}
          <div className="bg-white p-6 sm:p-8 border border-black/[0.08] rounded-3xl shadow-[0_2px_4px_rgba(0,0,0,0.03),0_24px_56px_-12px_rgba(0,0,0,0.10)]">
            <form onSubmit={handleLogin} className="space-y-5" noValidate>
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-[13px] text-red-700 font-medium animate-in fade-in slide-in-from-top-2 duration-200"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label htmlFor="admin-email" className="text-[13px] font-medium text-[#1D1D1F] block mb-1.5">
                  E-posta adresi
                </label>
                <div className="relative">
                  <Mail
                    className="w-[18px] h-[18px] text-[#6E6E73] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoFocus
                    autoComplete="username"
                    inputMode="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ad@ysnsoft.com"
                    aria-invalid={error ? true : undefined}
                    className={`${inputClass} pr-4`}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="admin-password" className="text-[13px] font-medium text-[#1D1D1F]">
                    Şifre
                  </label>
                  {capsLockOn && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                      <TriangleAlert className="w-3 h-3" aria-hidden="true" />
                      Caps Lock açık
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Lock
                    className="w-[18px] h-[18px] text-[#6E6E73] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyUp={checkCapsLock}
                    onKeyDown={checkCapsLock}
                    placeholder="••••••••"
                    aria-invalid={error ? true : undefined}
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    aria-pressed={showPassword}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-lg text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-black/[0.05] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberEmail}
                    onChange={(e) => setRememberEmail(e.target.checked)}
                    className="h-4 w-4 rounded border-black/20 accent-[#0071E3] cursor-pointer"
                  />
                  <span className="text-[13px] text-[#515154]">E-postamı hatırla</span>
                </label>
                <a
                  href="mailto:destek@ysnsoft.com?subject=YSNSOFT%20Giri%C5%9F%20Deste%C4%9Fi"
                  className="text-xs font-medium text-[#0071E3] hover:underline"
                >
                  Erişim sorunu mu var?
                </a>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full apple-pill-btn py-3.5 text-[15px] font-semibold flex items-center justify-center gap-2 shadow-lg shadow-[#0071E3]/20 group cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Giriş yapılıyor…</span>
                  </>
                ) : (
                  <>
                    <span>Giriş Yap</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Alt Bağlantılar: Müşteri Portalı + Ana Sayfa */}
          <div className="mt-6 space-y-3">
            <Link
              href="/portal"
              className="flex items-center justify-between gap-3 rounded-2xl bg-white/80 hover:bg-white px-4 py-3.5 border border-black/[0.08] hover:border-[#0071E3]/35 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all group"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 shrink-0 rounded-xl bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center">
                  <FolderKanban className="w-[18px] h-[18px]" aria-hidden="true" />
                </span>
                <span className="text-left min-w-0">
                  <span className="block text-[13px] font-semibold text-[#1D1D1F]">Müşteri Proje Portalı</span>
                  <span className="block text-xs text-[#6E6E73] truncate">
                    Örnek gösterim: portal önizlemesi
                  </span>
                </span>
              </span>
              <ArrowRight
                className="w-4 h-4 shrink-0 text-[#6E6E73] group-hover:text-[#0071E3] transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>

            <div className="hidden lg:block text-center pt-1">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-[13px] text-[#515154] hover:text-[#1D1D1F] font-medium px-3 py-2 rounded-full hover:bg-black/[0.04] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Ana sayfaya dön
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
