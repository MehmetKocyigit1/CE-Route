import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { apiKey } from "@/db/schema";
import type { AI_PROVIDERS } from "@/lib/constants";
import { decryptSecret, encryptSecret } from "@/lib/secret-box";

export type AiProvider = (typeof AI_PROVIDERS)[number];

export const PROVIDER_LABEL: Record<AiProvider, string> = {
  anthropic: "Claude (Anthropic)",
  openai: "ChatGPT (OpenAI)",
};

const KEY_PATTERN: Record<AiProvider, RegExp> = {
  anthropic: /^sk-ant-[A-Za-z0-9_-]{20,}$/,
  openai: /^sk-[A-Za-z0-9_-]{20,}$/,
};

/** Anahtarı biçim olarak denetler; hata mesajı ya da null döner */
export function checkKeyFormat(provider: AiProvider, value: string): string | null {
  if (!KEY_PATTERN[provider].test(value)) {
    return provider === "anthropic"
      ? "Claude anahtarı 'sk-ant-' ile başlamalı"
      : "OpenAI anahtarı 'sk-' ile başlamalı";
  }
  return null;
}

/** Kullanıcının kayıtlı anahtarları (anahtarın kendisi değil, son 4 karakteri) */
export async function listApiKeys(userId: string) {
  return db
    .select({ provider: apiKey.provider, lastFour: apiKey.lastFour, createdAt: apiKey.createdAt })
    .from(apiKey)
    .where(eq(apiKey.userId, userId));
}

/** Anahtarı şifreleyip kaydeder; aynı sağlayıcıda varsa üzerine yazar */
export async function saveApiKey(userId: string, provider: AiProvider, value: string) {
  const encryptedKey = encryptSecret(value);
  const lastFour = value.slice(-4);
  await db
    .insert(apiKey)
    .values({ id: crypto.randomUUID(), userId, provider, encryptedKey, lastFour })
    .onDuplicateKeyUpdate({ set: { encryptedKey, lastFour, createdAt: new Date() } });
}

export async function deleteApiKey(userId: string, provider: AiProvider) {
  await db.delete(apiKey).where(and(eq(apiKey.userId, userId), eq(apiKey.provider, provider)));
}

/** Yalnızca sunucuda, çağrı anında çözülür; hiçbir zaman istemciye gönderilmez */
export async function getDecryptedKey(userId: string, provider: AiProvider): Promise<string | null> {
  const row = await db.query.apiKey.findFirst({
    where: and(eq(apiKey.userId, userId), eq(apiKey.provider, provider)),
  });
  return row ? decryptSecret(row.encryptedKey) : null;
}
