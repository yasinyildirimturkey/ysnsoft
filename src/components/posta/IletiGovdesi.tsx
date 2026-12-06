'use client';

import { useMemo } from 'react';
import { ImageOff } from 'lucide-react';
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

export default function IletiGovdesi({ ileti, gorselleriGoster }: { ileti: IletiDetay; gorselleriGoster: (() => void) | null }) {
  const belge = useMemo(() => (ileti.html ? htmlBelgesi(ileti.html) : null), [ileti.html]);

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
        <div className="flex-1 min-h-0 overflow-y-auto px-4 lg:px-6 py-4">
          {ileti.metin && ileti.metin.trim() ? (
            <pre className="whitespace-pre-wrap [overflow-wrap:anywhere] font-sans text-[15px] lg:text-[14px] leading-relaxed text-[#1D1D1F]">
              {ileti.metin}
            </pre>
          ) : (
            <p className="text-[14px] text-[#6E6E73] italic">Bu iletinin metin içeriği yok.</p>
          )}
        </div>
      )}
    </div>
  );
}
