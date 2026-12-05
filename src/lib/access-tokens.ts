import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { accessToken } from "@/db/schema";

/** Anahtar biçimi: "cer_" + 40 karakter rastgele. Sadece özeti saklanır. */
export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createAccessToken(userId: string, name: string) {
  const existing = await db.select({ id: accessToken.id }).from(accessToken).where(eq(accessToken.userId, userId));
  if (existing.length >= 10) throw new Error("En fazla 10 anahtar oluşturabilirsin. Kullanmadığını sil.");
  const token = "cer_" + randomBytes(30).toString("base64url");
  await db.insert(accessToken).values({
    id: crypto.randomUUID(),
    userId,
    name,
    tokenHash: hashToken(token),
    prefix: token.slice(0, 8),
  });
  return token;
}

export async function listAccessTokens(userId: string) {
  return db
    .select({ id: accessToken.id, name: accessToken.name, prefix: accessToken.prefix, lastUsedAt: accessToken.lastUsedAt, createdAt: accessToken.createdAt })
    .from(accessToken)
    .where(eq(accessToken.userId, userId))
    .orderBy(desc(accessToken.createdAt));
}

export async function deleteAccessToken(userId: string, id: string) {
  await db.delete(accessToken).where(and(eq(accessToken.id, id), eq(accessToken.userId, userId)));
}

/** Anahtarı doğrular; geçerliyse kullanıcı id'sini döner */
export async function verifyAccessToken(token: string): Promise<string | null> {
  if (!token.startsWith("cer_")) return null;
  const row = await db.query.accessToken.findFirst({ where: eq(accessToken.tokenHash, hashToken(token)) });
  if (!row) return null;
  await db.update(accessToken).set({ lastUsedAt: new Date() }).where(eq(accessToken.id, row.id));
  return row.userId;
}
