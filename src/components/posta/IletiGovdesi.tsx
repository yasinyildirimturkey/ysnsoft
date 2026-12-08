'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, ImageOff } from 'lucide-react';
import type { IletiDetay } from '@/lib/posta/tipler';

/**
 * İleti gövdesi. HTML YALNIZ sandbox'lı iframe'in srcDoc'u olarak gösterilir: allow-scripts ve allow-same-origin
 * YOKTUR (betik çalışmaz, iframe bu sitenin çerezlerine/DOM'una erişemez). Ek olarak katı bir CSP meta etiketi
 * ağ isteklerini yalnız görsellere izin verecek biçimde kısar; bağlantılar yeni sekmede açılır.
 */
const CSP = "default-src 'none'; img-src data: https: http:; style-src 'unsafe-inline'; font-src data:";

const STIL = `
  html { background:#fff; color:#1d1d1f; color-scheme: light; }
  body { margin:0; padding:16px 20px 32px; font: 14px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
         overflow-wrap:anywhere; word-break:break-word; }
  img { max-width:100% !important; height:auto; }
  table { max-width:100% !important; }
  pre { white-space:pre-wrap; }
  a { color:#0071e3; }
  blockquote { margin:0 0 0 4px; padding-left:12px; border-left:3px solid #d2d2d7; color:#515154; }
`;

export function htmlBelgesi(govde: string): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${CSP}"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width, initial-scale=1"><base target="_blank"><style>${STIL}</style></head><body>${govde}</body></html>`;
}

/** Düz metinde önceki yanıt alıntısını ayırır ("… tarihinde … yazdı:", "On … wrote:", "-----Original Message-----", ardışık > satırları). */
function alintiAyir(metin: string): { govde: string; alinti: string } {
  const t = metin.replace(/\r\n/g, '\n');
  const satirlar = t.split('\n');
  const isaret = [
    /^\s*-{2,}\s*(original message|orijinal (mesaj|ileti)|özgün ileti|forwarded message|iletilen ileti|yönlendirilen ileti)\s*-{2,}/i,
    /^\s*(on|am|le)\s.{4,120}(wrote|schrieb|a écrit)\s*:\s*$/i,
    /^.{4,160}tarihinde.{0,120}yazd[ıi]\s*:?\s*$/i,
    /^\s*_{10,}\s*$/,
  ];
  for (let i = 0; i < satirlar.length; i += 1) {
    const s = satirlar[i];
    let bas = isaret.some((r) => r.test(s));
    if (!bas && /^\s*>/.test(s) && /^\s*>/.test(satirlar[i + 1] || '')) {
      bas = satirlar.slice(i).every((x) => /^\s*(>|$)/.test(x));
    }
    if (bas && satirlar.slice(0, i).join('\n').trim()) {
      return {
        govde: satirlar.slice(0, i).join('\n').replace(/\s+$/, ''),
        alinti: satirlar.slice(i).join('\n').trim(),
      };
    }
  }
  return { govde: t.replace(/\s+$/, ''), alinti: '' };
}

export default function IletiGovdesi({ ileti, gorselleriGoster }: { ileti: IletiDetay; gorselleriGoster: (() => void) | null }) {
  const belge = useMemo(() => (ileti.html ? htmlBelgesi(ileti.html) : null), [ileti.html]);
  const parcalar = useMemo(() => (ileti.metin ? alintiAyir(ileti.metin) : { govde: '', alinti: '' }), [ileti.metin]);
  const [alintiAcik, setAlintiAcik] = useState(false);

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {ileti.uzakGorselVar && gorselleriGoster && (
        <div className="shrink-0 flex items-center gap-2 px-4 lg:px-6 py-1.5 bg-amber-50 border-y border-amber-200/70 text-[12px] text-amber-900">
          <ImageOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="flex-1 min-w-0">Uzak görseller gizlendi (izleme koruması).</span>
          <button type="button" onClick={gorselleriGoster} className="min-h-9 px-3 rounded-full font-semibold hover:bg-amber-100">
            Göster
          </button>
        </div>
      )}
      {belge ? (
        <iframe
          key={`${ileti.id}-${belge.length}`}
          title={`İleti içeriği: ${ileti.konu || '(konusuz)'}`}
          srcDoc={belge}
          sandbox="allow-popups allow-popups-to-escape-sandbox"
          referrerPolicy="no-referrer"
          className="flex-1 min-h-[12rem] w-full bg-white border-0"
        />
      ) : (
        <div className="flex-1 min-h-0 overflow-y-auto px-4 lg:px-6 py-4 space-y-3">
          {parcalar.govde.trim() ? (
            <pre className="whitespace-pre-wrap [overflow-wrap:anywhere] font-sans text-[15px] lg:text-[14px] leading-relaxed text-[#1D1D1F]">
              {parcalar.govde}
            </pre>
          ) : (
            <p className="text-[14px] text-[#6E6E73] italic">Bu iletinin metin içeriği yok.</p>
          )}
          {parcalar.alinti && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setAlintiAcik((v) => !v)}
                className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-[#F5F5F7] hover:bg-black/[0.08] border border-black/[0.06] text-[12px] font-medium text-[#515154] transition-colors"
              >
                {alintiAcik ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                {alintiAcik ? 'Alıntıyı gizle' : 'Önceki alıntıyı göster'}
              </button>
              {alintiAcik && (
                <pre className="mt-2 pl-3 border-l-2 border-black/[0.12] whitespace-pre-wrap [overflow-wrap:anywhere] font-sans text-[13px] leading-relaxed text-[#6E6E73]">
                  {parcalar.alinti}
                </pre>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
