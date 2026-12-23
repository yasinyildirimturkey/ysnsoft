import { NextResponse } from 'next/server';
import {
  BILINMEYEN_ISTEMCI,
  OWN_DEVICE_COOKIE,
  ownDeviceCookieOptions,
  SESSION_COOKIE,
  authenticate,
  clearFailedAttempts,
  clientKey,
  createSessionToken,
  isAuthConfigured,
  lockedForSeconds,
  recordFailedAttempt,
  sessionCookieOptions,
} from '@/lib/admin-auth';
import { audit } from '@/lib/admin-users';

const noStore = { 'Cache-Control': 'no-store' };

// Adres değiştirerek deneyenlere karşı hesap başına ikinci sınır. Hesabın sahibi dışarıda bırakılamasın diye,
// o hesapla daha önce başarıyla girilmiş adreslere uygulanmaz.
const HESAP_AZAMI = 20;
const HESAP_PENCERE_MS = 15 * 60_000;
const bilinenAdresler = new Set<string>();

export async function POST(request: Request) {
  if (!isAuthConfigured()) {
    return NextResponse.json(
      {
        success: false,
        error: 'Yönetici girişi yapılandırılmamış (ADMIN_SESSION_SECRET eksik).',
      },
      { status: 503, headers: noStore }
    );
  }

  let email = '';
  let password = '';
  try {
    const body = await request.json();
    email = typeof body?.email === 'string' ? body.email.trim().toLowerCase().slice(0, 200) : '';
    password = typeof body?.password === 'string' ? body.password : '';
  } catch {
    // geçersiz gövde → aşağıda hatalı giriş olarak ele alınır
  }

  const key = clientKey(request);
  const adresBelli = key !== BILINMEYEN_ISTEMCI;
  const hesapKey = `hesap:${email}`;
  const bilinen = adresBelli && bilinenAdresler.has(`${email}|${key}`);
  const locked = Math.max(adresBelli ? lockedForSeconds(key) : 0, bilinen ? 0 : lockedForSeconds(hesapKey, HESAP_AZAMI));
  if (locked > 0) {
    return NextResponse.json(
      {
        success: false,
        error: `Çok fazla hatalı deneme. ${Math.ceil(locked / 60)} dakika sonra tekrar deneyin.`,
      },
      { status: 429, headers: { ...noStore, 'Retry-After': String(locked) } }
    );
  }

  const user = email && password ? authenticate(email, password) : null;
  if (!user) {
    if (adresBelli) recordFailedAttempt(key);
    if (email) {
      recordFailedAttempt(hesapKey, HESAP_PENCERE_MS);
      if (lockedForSeconds(hesapKey, HESAP_AZAMI) > 0) audit(email, 'login-locked');
    }
    return NextResponse.json(
      { success: false, error: 'E-posta adresi veya şifre hatalı.' },
      { status: 401, headers: noStore }
    );
  }

  const token = createSessionToken(user);
  if (!token) {
    return NextResponse.json(
      { success: false, error: 'Oturum oluşturulamadı.' },
      { status: 500, headers: noStore }
    );
  }

  clearFailedAttempts(key);
  clearFailedAttempts(hesapKey);
  if (adresBelli) {
    if (bilinenAdresler.size > 1000) bilinenAdresler.clear();
    bilinenAdresler.add(`${email}|${key}`);
  }
  audit(user.email, 'login');
  const response = NextResponse.json(
    { success: true, user: { email: user.email, name: user.name, role: user.role } },
    { headers: noStore }
  );
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
  response.cookies.set(OWN_DEVICE_COOKIE, '1', ownDeviceCookieOptions);
  return response;
}
