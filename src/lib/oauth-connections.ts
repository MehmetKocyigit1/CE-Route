import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { oauthAccessToken, oauthClient, oauthConsent, oauthRefreshToken } from "@/db/schema";

/** Kullanıcının izin verdiği uzak MCP istemcileri (Claude, ChatGPT vb.) */
export async function listConnections(userId: string) {
  return db
    .select({ clientId: oauthConsent.clientId, name: oauthClient.name, scopes: oauthConsent.scopes, createdAt: oauthConsent.createdAt })
    .from(oauthConsent)
    .leftJoin(oauthClient, eq(oauthClient.clientId, oauthConsent.clientId))
    .where(eq(oauthConsent.userId, userId));
}

/** Bağlantıyı kaldırır: izin ve yenileme anahtarları silinir, erişim anahtarları iptal edilir. */
export async function revokeConnection(userId: string, clientId: string) {
  await db.transaction(async (tx) => {
    await tx.delete(oauthConsent).where(and(eq(oauthConsent.userId, userId), eq(oauthConsent.clientId, clientId)));
    await tx.delete(oauthAccessToken).where(and(eq(oauthAccessToken.userId, userId), eq(oauthAccessToken.clientId, clientId)));
    await tx.delete(oauthRefreshToken).where(and(eq(oauthRefreshToken.userId, userId), eq(oauthRefreshToken.clientId, clientId)));
  });
}
