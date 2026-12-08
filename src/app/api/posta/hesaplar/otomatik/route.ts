import dns from 'node:dns/promises';
import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde } from '@/lib/posta/api';
import type { SmtpGuvenlik } from '@/lib/posta/tipler';

interface OtoSonuc {
  saglayici: 'gmail' | 'outlook' | 'icloud' | 'yandex' | 'yahoo' | 'plesk';
  saglayiciAd: string;
  uygulamaParolasiGerekli: boolean;
  imapHost: string;
  imapPort: number;
  imapSecure: boolean;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: SmtpGuvenlik;
}

const GMAIL: OtoSonuc = {
  saglayici: 'gmail',
  saglayiciAd: 'Gmail / Google Workspace',
  uygulamaParolasiGerekli: true,
  imapHost: 'imap.gmail.com',
  imapPort: 993,
  imapSecure: true,
  smtpHost: 'smtp.gmail.com',
  smtpPort: 465,
  smtpSecure: 'ssl',
};

const OUTLOOK: OtoSonuc = {
  saglayici: 'outlook',
  saglayiciAd: 'Outlook / Microsoft 365',
  uygulamaParolasiGerekli: true,
  imapHost: 'outlook.office365.com',
  imapPort: 993,
  imapSecure: true,
  smtpHost: 'smtp.office365.com',
  smtpPort: 587,
  smtpSecure: 'starttls',
};

const ICLOUD: OtoSonuc = {
  saglayici: 'icloud',
  saglayiciAd: 'iCloud Mail',
  uygulamaParolasiGerekli: true,
  imapHost: 'imap.mail.me.com',
  imapPort: 993,
  imapSecure: true,
  smtpHost: 'smtp.mail.me.com',
  smtpPort: 587,
  smtpSecure: 'starttls',
};

const YANDEX: OtoSonuc = {
  saglayici: 'yandex',
  saglayiciAd: 'Yandex Mail',
  uygulamaParolasiGerekli: true,
  imapHost: 'imap.yandex.com',
  imapPort: 993,
  imapSecure: true,
  smtpHost: 'smtp.yandex.com',
  smtpPort: 465,
  smtpSecure: 'ssl',
};

const YAHOO: OtoSonuc = {
  saglayici: 'yahoo',
  saglayiciAd: 'Yahoo Mail',
  uygulamaParolasiGerekli: true,
  imapHost: 'imap.mail.yahoo.com',
  imapPort: 993,
  imapSecure: true,
  smtpHost: 'smtp.mail.yahoo.com',
  smtpPort: 465,
  smtpSecure: 'ssl',
};

/**
 * POST /api/posta/hesaplar/otomatik → { email }
 * E-posta alan adından ve DNS MX kayıtlarından IMAP/SMTP sunucusunu otomatik tespit eder.
 */
export async function POST(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const govde = await jsonGovde(request);
  const email = typeof govde?.email === 'string' ? govde.email.trim().toLowerCase() : '';
  const alan = email.includes('@') ? email.split('@')[1]?.trim() : '';
  if (!alan || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(alan)) {
    return hata('Geçerli bir e-posta adresi girin.');
  }

  if (alan === 'gmail.com' || alan === 'googlemail.com') return basari({ ...GMAIL });
  if (['outlook.com', 'hotmail.com', 'hotmail.com.tr', 'live.com', 'msn.com'].includes(alan)) return basari({ ...OUTLOOK });
  if (['icloud.com', 'me.com', 'mac.com'].includes(alan)) return basari({ ...ICLOUD });
  if (alan === 'yandex.com' || alan === 'yandex.com.tr' || alan === 'yandex.ru') return basari({ ...YANDEX });
  if (alan === 'yahoo.com' || alan === 'yahoo.com.tr') return basari({ ...YAHOO });

  // Özel alan adında DNS MX kayıtlarına bak (Google Workspace / Microsoft 365 / Yandex / Plesk)
  try {
    const mx = await Promise.race([
      dns.resolveMx(alan),
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout')), 3500)),
    ]);
    const birlesik = mx.map((m) => m.exchange.toLowerCase()).join(' ');
    if (/google\.com|googlemail\.com|aspmx/i.test(birlesik)) return basari({ ...GMAIL });
    if (/outlook\.com|office365\.com|protection\.outlook/i.test(birlesik)) return basari({ ...OUTLOOK });
    if (/yandex\./i.test(birlesik)) return basari({ ...YANDEX });
  } catch {
    // MX çözülemezse varsayılan mail.<alan> kullanılır
  }

  const plesk: OtoSonuc = {
    saglayici: 'plesk',
    saglayiciAd: `Özel Sunucu (mail.${alan})`,
    uygulamaParolasiGerekli: false,
    imapHost: `mail.${alan}`,
    imapPort: 993,
    imapSecure: true,
    smtpHost: `mail.${alan}`,
    smtpPort: 465,
    smtpSecure: 'ssl',
  };
  return basari({ ...plesk });
}
