import type { Llm, LlmRequest, LlmTurn } from "./types.js";

/**
 * Asıl model hata verirse (kredi bitti, anahtar geçersiz, servis yok) aynı turu yedek asistanla sürdürür.
 * Hatadan sonra asıl model kısa süre denenmez ki her misafir hatayı yeniden beklemesin; süre dolunca
 * kendiliğinden geri dönülür.
 */
export class FallbackLlm implements Llm {
  private retryAt = 0;

  constructor(
    private readonly primary: Llm,
    private readonly backup: Llm,
    private readonly onFallback: (detail: string, request: LlmRequest) => void,
    private readonly cooldownMs = 60_000,
    private readonly now: () => number = Date.now,
  ) {}

  async streamTurn(request: LlmRequest, onText: (delta: string) => void): Promise<LlmTurn> {
    if (this.now() < this.retryAt) return this.backup.streamTurn(request, onText);
    let started = false;
    try {
      return await this.primary.streamTurn(request, (delta) => {
        started = true;
        onText(delta);
      });
    } catch (err) {
      this.retryAt = this.now() + this.cooldownMs;
      this.onFallback(err instanceof Error ? err.message : String(err), request);
      // Yarım kalmış bir cümlenin üstüne ikinci cevap yazılmaz.
      if (started) throw err;
      return this.backup.streamTurn(request, onText);
    }
  }
}
