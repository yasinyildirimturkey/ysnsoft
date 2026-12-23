import { z } from "zod";

const bool = z
  .enum(["true", "false"])
  .default("false")
  .transform((v) => v === "true");

const EnvSchema = z.object({
  /** Port numarası ya da (iisnode altında) IIS'in verdiği adlandırılmış kanal yolu. */
  PORT: z.string().default("8787"),
  TRUST_PROXY: bool,
  DATA_DIR: z.string().default("./data"),
  HOTELS_DIR: z.string().default("./hotels"),

  /** "anthropic" = Claude; "ucretsiz" = kural tabanlı asistan, anahtar gerekmez ("demo" eski adıdır). */
  LLM_MODE: z.enum(["anthropic", "ucretsiz", "demo"]).default("anthropic"),
  /** Claude hata verince ya da aylık sınır dolunca ücretsiz asistana geçilsin mi? */
  LLM_FALLBACK: z.enum(["ucretsiz", "off"]).default("ucretsiz"),
  ANTHROPIC_MODEL: z.string().default("claude-opus-5-5"),
  ANTHROPIC_EFFORT: z.string().optional(),
  ANTHROPIC_MAX_TOKENS: z.coerce.number().int().positive().default(4000),
  ANTHROPIC_REFUSAL_FALLBACK: z.string().optional(),

  MAX_MESSAGE_CHARS: z.coerce.number().int().positive().default(1000),
  RATE_IP_PER_MINUTE: z.coerce.number().int().positive().default(20),
  RATE_IP_PER_DAY: z.coerce.number().int().positive().default(300),
  RATE_SESSION_PER_MINUTE: z.coerce.number().int().positive().default(8),
  MAX_TURNS_PER_SESSION: z.coerce.number().int().positive().default(40),
  MAX_TOOL_CALLS_PER_SESSION: z.coerce.number().int().positive().default(20),
  MAX_TOOL_ROUNDS_PER_TURN: z.coerce.number().int().positive().default(4),

  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().default(587),
  SMTP_SECURE: bool,
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  MAIL_FROM: z.string().default("Otel Asistanı <no-reply@example.com>"),

  /** Yönetim paneli parolası. Boşsa panel kapalıdır. */
  ADMIN_TOKEN: z.string().min(16, "ADMIN_TOKEN en az 16 karakter olmalı").optional(),
  /** Panelde tahmini maliyet göstermek için 1 milyon token başına USD fiyatlar. */
  LLM_PRICE_INPUT_PER_MTOK: z.coerce.number().min(0).optional(),
  LLM_PRICE_OUTPUT_PER_MTOK: z.coerce.number().min(0).optional(),
  /** "Oteller için" sayfasındaki teklif formundan gelen talepler bu adrese de e-postalanır (panelde her zaman görünür). */
  SALES_LEAD_EMAIL: z.string().email().optional(),
  /** PMS arızası gibi sorunlarda uyarı e-postası gidecek adres. */
  OPS_ALERT_EMAIL: z.string().email().optional(),

  /** WhatsApp Cloud API. Üçü de tanımlıysa /webhooks/whatsapp açılır. */
  WHATSAPP_VERIFY_TOKEN: z.string().optional(),
  WHATSAPP_APP_SECRET: z.string().optional(),
  WHATSAPP_API_VERSION: z.string().regex(/^v[0-9]+[.][0-9]+$/).optional(),
});

export type Env = z.infer<typeof EnvSchema>;

/** Boş string ortam değişkenlerini "tanımsız" sayar; .env.example'daki boş satırlar varsayılana düşer. */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const cleaned: Record<string, string> = {};
  for (const [k, v] of Object.entries(source)) {
    if (v !== undefined && v.trim() !== "") cleaned[k] = v.trim();
  }
  return EnvSchema.parse(cleaned);
}

export interface Limits {
  maxMessageChars: number;
  ipPerMinute: number;
  ipPerDay: number;
  sessionPerMinute: number;
  maxTurnsPerSession: number;
  maxToolCallsPerSession: number;
  maxToolRoundsPerTurn: number;
}

export function limitsFromEnv(env: Env): Limits {
  return {
    maxMessageChars: env.MAX_MESSAGE_CHARS,
    ipPerMinute: env.RATE_IP_PER_MINUTE,
    ipPerDay: env.RATE_IP_PER_DAY,
    sessionPerMinute: env.RATE_SESSION_PER_MINUTE,
    maxTurnsPerSession: env.MAX_TURNS_PER_SESSION,
    maxToolCallsPerSession: env.MAX_TOOL_CALLS_PER_SESSION,
    maxToolRoundsPerTurn: env.MAX_TOOL_ROUNDS_PER_TURN,
  };
}
