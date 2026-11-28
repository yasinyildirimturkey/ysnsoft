/** Çeviri metnindeki {ad} yer tutucularını doldurur: fmt('{n} proje', { n: 10 }) → '10 proje' */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/**
 * Sayıya göre biçim. Bir dilde tek biçim yetiyorsa yalnız `other` yazılır; Arapça gibi dillerde
 * Intl.PluralRules kategorisine göre (one, two, few: 3–10, many: 11–99, other: 100…) ayrı biçim verilir.
 */
export type Plural = { other: string } & Partial<Record<'zero' | 'one' | 'two' | 'few' | 'many', string>>;

export function plural(localeTag: string, count: number, forms: Plural, vars: Record<string, string | number>): string {
  const category = new Intl.PluralRules(localeTag).select(count) as keyof Plural;
  return fmt(forms[category] ?? forms.other, vars);
}
