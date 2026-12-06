'use client';

import { useEffect, useRef } from 'react';
import type { IletiOzet } from '@/lib/posta/tipler';
import type { YazmaTuru } from './yardimcilar';

interface Secenekler {
  etkin: boolean;
  iletiler: IletiOzet[];
  seciliId: number | null;
  ac: (id: number) => void;
  yaz: (tur: YazmaTuru) => void;
  arsivle: () => void;
  kapat: () => void;
  ara: () => void;
}

/**
 * Masaüstü klavye kısayolları: j/k sonraki/önceki, r yanıtla, c yeni ileti, e arşivle, / ara, Esc kapat.
 * Yazı alanındayken, kipli pencere açıkken ya da değiştirici tuşla basıldığında çalışmaz.
 */
export function useKisayollar(s: Secenekler) {
  const ref = useRef(s);
  useEffect(() => {
    ref.current = s;
  });

  useEffect(() => {
    const tus = (e: KeyboardEvent) => {
      const o = ref.current;
      if (!o.etkin || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      const hedef = e.target as HTMLElement | null;
      if (hedef && (hedef.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(hedef.tagName))) return;
      if (document.querySelector('[aria-modal="true"]')) return;

      const sira = o.seciliId === null ? -1 : o.iletiler.findIndex((i) => i.id === o.seciliId);
      switch (e.key) {
        case 'j': {
          const n = o.iletiler[sira + 1];
          if (n) o.ac(n.id);
          break;
        }
        case 'k': {
          const n = sira > 0 ? o.iletiler[sira - 1] : null;
          if (n) o.ac(n.id);
          break;
        }
        case 'r':
          if (o.seciliId !== null) o.yaz('yanit');
          break;
        case 'c':
          o.yaz('yeni');
          break;
        case 'e':
          o.arsivle();
          break;
        case '/':
          o.ara();
          break;
        case 'Escape':
          o.kapat();
          return;
        default:
          return;
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', tus);
    return () => window.removeEventListener('keydown', tus);
  }, []);
}
