import type Anthropic from "@anthropic-ai/sdk";
import type { Hotel } from "../config/hotel.js";
import type { ToolDefinition } from "../tools/index.js";

export type ChatMessage = Anthropic.Beta.BetaMessageParam;
export type ContentBlock = Anthropic.Beta.BetaContentBlock;
export type SystemBlock = Anthropic.Beta.BetaTextBlockParam;
export type ToolUseBlock = Anthropic.Beta.BetaToolUseBlock;
export type ToolResultBlock = Anthropic.Beta.BetaToolResultBlockParam;

/** Kural tabanlı asistanın ihtiyaç duyduğu bağlam; Claude'a gönderilmez. */
export interface GuestContext {
  hotel: Hotel;
  /** Otelin saat dilimine göre bugün (YYYY-MM-DD). */
  today: string;
  language: string;
  /** Kanal kart ve düğme gösterebiliyor mu? */
  rich: boolean;
  /** Otel ekibi şu anda mesai dışında mı? */
  teamAway: boolean;
}

/** Cevabın altında gösterilecek yardımcı arayüz öğeleri. */
export interface LlmUi {
  /** Basınca aynen misafir mesajı olarak gönderilen düğmeler. */
  choices?: string[];
  /** Tarih ve kişi seçme formu. */
  stayForm?: boolean;
}

export interface LlmRequest {
  system: SystemBlock[];
  messages: ChatMessage[];
  tools: ToolDefinition[];
  guest?: GuestContext;
}

export interface LlmUsage {
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
}

export interface LlmTurn {
  content: ContentBlock[];
  stopReason: string | null;
  /** Sağlayıcı bildirdiyse bu çağrının token kullanımı. */
  usage?: LlmUsage;
  ui?: LlmUi;
}

/** Sohbet çekirdeğinin modelden beklediği tek şey; testlerde sahte model takılabilir. */
export interface Llm {
  streamTurn(request: LlmRequest, onText: (delta: string) => void): Promise<LlmTurn>;
}
