import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type { AiProvider } from "@/lib/api-keys";
import { buildUserPrompt, type AdviceInput, type PlanAdvice, PlanAdviceSchema, SYSTEM_PROMPT } from "./plan-advice";

export const CLAUDE_MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";
export const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-6.2-sol";

/** Kullanıcıya gösterilecek, anahtar içermeyen hata */
export class AiError extends Error {}

async function askClaude(apiKey: string, input: AdviceInput): Promise<PlanAdvice> {
  const client = new Anthropic({ apiKey, maxRetries: 2 });
  try {
    const res = await client.beta.messages.parse({
      model: CLAUDE_MODEL,
      max_tokens: 8000,
      // Güvenlik sınıflandırıcısı yanlışlıkla reddederse aynı istek önerilen yedek modelde yeniden denenir
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildUserPrompt(input) }],
      output_config: { effort: "medium", format: betaZodOutputFormat(PlanAdviceSchema) },
    });
    if (res.stop_reason === "refusal") throw new AiError("Claude bu isteği yanıtlamadı. Biraz sonra tekrar dene.");
    if (res.stop_reason === "max_tokens") throw new AiError("Yanıt yarıda kesildi, tekrar dene.");
    if (!res.parsed_output) throw new AiError("Claude'un yanıtı okunamadı, tekrar dene.");
    return res.parsed_output;
  } catch (e) {
    if (e instanceof AiError) throw e;
    if (e instanceof Anthropic.AuthenticationError) throw new AiError("Claude anahtarı geçersiz. Ayarlar'dan yenile.");
    if (e instanceof Anthropic.PermissionDeniedError) throw new AiError("Bu anahtarın modele erişim izni yok.");
    if (e instanceof Anthropic.RateLimitError) throw new AiError("Claude kullanım sınırına ulaşıldı, biraz sonra dene.");
    if (e instanceof Anthropic.APIConnectionError) throw new AiError("Claude'a bağlanılamadı.");
    if (e instanceof Anthropic.APIError) throw new AiError(`Claude hatası (${e.status ?? "?"}).`);
    throw e;
  }
}

async function askOpenAI(apiKey: string, input: AdviceInput): Promise<PlanAdvice> {
  const client = new OpenAI({ apiKey, maxRetries: 2 });
  try {
    const res = await client.responses.parse({
      model: OPENAI_MODEL,
      instructions: SYSTEM_PROMPT,
      input: buildUserPrompt(input),
      text: { format: zodTextFormat(PlanAdviceSchema, "plan_onerisi") },
    });
    if (!res.output_parsed) throw new AiError("ChatGPT'nin yanıtı okunamadı, tekrar dene.");
    return res.output_parsed;
  } catch (e) {
    if (e instanceof AiError) throw e;
    if (e instanceof OpenAI.AuthenticationError) throw new AiError("OpenAI anahtarı geçersiz. Ayarlar'dan yenile.");
    if (e instanceof OpenAI.PermissionDeniedError) throw new AiError("Bu anahtarın modele erişim izni yok.");
    if (e instanceof OpenAI.RateLimitError) throw new AiError("OpenAI kullanım sınırına ulaşıldı, biraz sonra dene.");
    if (e instanceof OpenAI.APIConnectionError) throw new AiError("OpenAI'ye bağlanılamadı.");
    if (e instanceof OpenAI.APIError) throw new AiError(`OpenAI hatası (${e.status ?? "?"}).`);
    throw e;
  }
}

export function askProvider(provider: AiProvider, apiKey: string, input: AdviceInput) {
  return provider === "anthropic" ? askClaude(apiKey, input) : askOpenAI(apiKey, input);
}
