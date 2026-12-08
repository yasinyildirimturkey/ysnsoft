import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde, kimlik } from '@/lib/posta/api';
import { hesapKaydi, iletiKaydi } from '@/lib/posta/depo';
import { saveLead, type LeadItem } from '@/lib/server-db';
import { notify } from '@/lib/notifications';

/**
 * POST /api/posta/crm-aktar → { iletiId, projectType?, phone?, company?, budget? }
 * Gelen e-postayı tek tıkla YSNSOFT Yönetim Paneli'ndeki Müşteri Talepleri (CRM / Leads) listesine aktarır.
 */
export async function POST(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');
  const iletiId = kimlik(govde.iletiId);
  const ileti = iletiId ? iletiKaydi(iletiId) : null;
  if (!ileti) return hata('İleti bulunamadı.', 404);

  const hesap = hesapKaydi(ileti.hesapId);
  const metin = (ileti.metin || ileti.onizleme || '').trim();
  // Metinden telefon yakalamaya çalış
  const telEslesme = metin.match(/(?:\+?90|0)?\s*5\d{2}[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}/);
  const phone = (typeof govde.phone === 'string' && govde.phone.trim()) || (telEslesme ? telEslesme[0].trim() : '');
  const domain = ileti.kimdenAdres.split('@')[1] || '';
  const genelDomain = /^(gmail|hotmail|outlook|yahoo|icloud|live|yandex)\./i.test(domain);
  const company =
    (typeof govde.company === 'string' && govde.company.trim()) ||
    (!genelDomain && domain ? domain.split('.')[0].toLocaleUpperCase('tr-TR') : '');
  const name = (ileti.kimdenAd || ileti.kimdenAdres.split('@')[0] || 'Müşteri').trim().slice(0, 120);
  const projectType = (typeof govde.projectType === 'string' && govde.projectType.trim()) || ileti.konu || 'E-posta Talebi';

  const lead: LeadItem = {
    id: `lead-posta-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    email: ileti.kimdenAdres,
    phone: phone.slice(0, 40),
    company: company.slice(0, 160),
    projectType: projectType.slice(0, 120),
    budget: (typeof govde.budget === 'string' && govde.budget.trim().slice(0, 60)) || 'Belirtilmedi',
    message: `[YSNPosta #${ileti.id} · ${hesap?.etiket || 'Posta'}]\nKonu: ${ileti.konu}\n\n${metin.slice(0, 3500)}`,
    source: `Posta (${hesap?.etiket || 'YSNPosta'})`,
    createdAt: new Date().toISOString(),
    status: 'new',
  };

  try {
    saveLead(lead);
  } catch {
    return hata('CRM kaydı oluşturulamadı.', 500);
  }

  void notify({
    kind: 'lead',
    title: 'Postadan CRM talebi oluşturuldu',
    body: `${lead.name} — ${lead.projectType}`,
    url: '/admin?m=leads',
  }).catch(() => undefined);

  return basari({ leadId: lead.id, lead });
}
