import fs from "node:fs";
import { z } from "zod";
import { normalize } from "./parse.js";

/**
 * Otelin hazır cevapları (hotels/<id>/hazir-cevaplar.json). Ücretsiz asistan bilgi sorularını
 * yalnızca buradan yanıtlar; metinler elle yazılır, üretilmez.
 */
const ByLang = z.record(z.string(), z.string().min(1));
export const QuickAnswersSchema = z.object({
  topics: z.array(
    z.object({
      id: z.string(),
      /** Genel konu (ör. odalar): daha belirgin bir konu ya da fiyat sorusu varsa geri çekilir. */
      weak: z.boolean().default(false),
      /** Dil → sözcük başları. "=" ile başlayan yalnızca tam sözcükle eşleşir ("=kos", "koşullar"la eşleşmez). */
      keywords: z.record(z.string(), z.array(z.string().min(2))),
      label: ByLang,
      answer: ByLang,
    }),
  ),
});
export type QuickAnswers = z.infer<typeof QuickAnswersSchema>;
export type Topic = QuickAnswers["topics"][number];

export function loadQuickAnswers(file: string): QuickAnswers {
  if (!fs.existsSync(file)) return { topics: [] };
  const parsed = QuickAnswersSchema.safeParse(JSON.parse(fs.readFileSync(file, "utf8")));
  if (!parsed.success) throw new Error(`${file} geçersiz:\n${z.prettifyError(parsed.error)}`);
  return parsed.data;
}

let knownFor: string | null = null;
let known = new Set<string>();
/** Anahtar sözcükler her mesajda yeniden işlenmesin. */
const normalized = new Map<string, string>();
const keyword = (raw: string): string => {
  let word = normalized.get(raw);
  if (word === undefined) normalized.set(raw, (word = normalize(raw.replace(/^=/, ""))));
  return word;
};

const numbersIn = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => n.replace(",", "."));

/**
 * Cevaptaki her sayı otelin güncel bilgi tabanında da geçmeli. Otel bilgi tabanını panelden değiştirip
 * bu dosyayı unutursa eski ücret ya da saat misafire söylenmez; konu cevapsız sayılır.
 */
export function backedByKnowledge(answer: string, knowledgeBase: string): boolean {
  if (knownFor !== knowledgeBase) {
    knownFor = knowledgeBase;
    known = new Set(numbersIn(knowledgeBase));
  }
  return numbersIn(answer).every((n) => known.has(n));
}

/** Mesajın değindiği konular; aynı sözcük iki konuya sayılmaz, uzun eşleşme önceliklidir. */
export function matchTopics(message: string, lang: string, topics: Topic[]): Topic[] {
  const text = ` ${normalize(message).replace(/[^\p{L}\d]+/gu, " ").trim()} `;
  const hits: Array<{ topic: Topic; from: number; to: number }> = [];
  for (const topic of topics) {
    for (const raw of topic.keywords[lang] ?? []) {
      const exact = raw.startsWith("=");
      const word = keyword(raw);
      // Arapçada ön ekler (ال، و، ب) sözcüğe bitişir; bu yüzden sözcük içinde de aranır.
      const needle = lang === "ar" ? word : ` ${word}${exact ? " " : ""}`;
      for (let i = text.indexOf(needle); i >= 0; i = text.indexOf(needle, i + 1)) {
        const from = lang === "ar" ? i : i + 1;
        hits.push({ topic, from, to: from + word.length });
      }
    }
  }
  hits.sort((a, b) => b.to - b.from - (a.to - a.from));
  const used: typeof hits = [];
  const score = new Map<Topic, number>();
  for (const h of hits) {
    if (used.some((u) => h.from < u.to && u.from < h.to)) continue;
    used.push(h);
    score.set(h.topic, (score.get(h.topic) ?? 0) + h.to - h.from);
  }
  const found = [...score.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t);
  const strong = found.filter((t) => !t.weak);
  return strong.length ? strong : found;
}
