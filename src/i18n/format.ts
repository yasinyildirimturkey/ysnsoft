/** Çeviri metnindeki {ad} yer tutucularını doldurur: fmt('{n} proje', { n: 10 }) → '10 proje' */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}
