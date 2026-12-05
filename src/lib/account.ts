import "server-only";
import { and, desc, eq, inArray, ne } from "drizzle-orm";
import { db } from "@/db";
import {
  accessToken,
  apiKey,
  plan,
  planTopic,
  reviewLog,
  session,
  task,
  topicAssessment,
  topicReview,
  user,
  weeklyReview,
} from "@/db/schema";
import { weekStartOf } from "@/lib/dates";
import { listConnections } from "@/lib/oauth-connections";

/**
 * Hesap işlemleri: profil, oturumlar ve verini dışa aktarma.
 * Şifre değiştirme ve hesap silme Better Auth üzerinden yapılır (ayarlar/actions.ts).
 */

export async function updateProfile(
  userId: string,
  input: { name: string; timezone: string; weekStartsOn: number },
): Promise<string[]> {
  const [cur] = await db.select().from(user).where(eq(user.id, userId));
  if (!cur) throw new Error("Hesap bulunamadı");
  const changes: string[] = [];
  await db.transaction(async (tx) => {
    await tx.update(user).set(input).where(eq(user.id, userId));
    if (cur.name !== input.name) changes.push("Ad güncellendi");
    if (cur.timezone !== input.timezone) changes.push(`Saat dilimi: ${input.timezone}`);
    if (cur.weekStartsOn !== input.weekStartsOn) {
      // Görevler ve haftalık özetler yeni hafta başlangıcına göre yeniden gruplanır
      const rows = await tx.select({ id: task.id, dueDate: task.dueDate }).from(task).where(eq(task.userId, userId));
      const groups = new Map<string, string[]>();
      for (const r of rows) {
        const w = weekStartOf(r.dueDate, input.weekStartsOn);
        groups.set(w, [...(groups.get(w) ?? []), r.id]);
      }
      for (const [w, ids] of groups) {
        await tx.update(task).set({ weekStart: w }).where(and(eq(task.userId, userId), inArray(task.id, ids)));
      }
      const reviews = await tx.select().from(weeklyReview).where(eq(weeklyReview.userId, userId));
      for (const r of reviews) {
        await tx
          .update(weeklyReview)
          .set({ weekStart: weekStartOf(r.weekStart, input.weekStartsOn) })
          .where(eq(weeklyReview.id, r.id));
      }
      changes.push(`Hafta artık ${input.weekStartsOn === 6 ? "pazar" : "pazartesi"} günü başlıyor`);
    }
  });
  return changes;
}

/** Kullanıcının açık oturumları (en yeni önce) */
export async function listSessions(userId: string) {
  return db
    .select({ id: session.id, createdAt: session.createdAt, updatedAt: session.updatedAt, expiresAt: session.expiresAt, userAgent: session.userAgent, ipAddress: session.ipAddress })
    .from(session)
    .where(eq(session.userId, userId))
    .orderBy(desc(session.updatedAt));
}

/** Tek bir oturumu kapatır (o cihazda çıkış yapılmış olur) */
export async function revokeSession(userId: string, sessionId: string) {
  await db.delete(session).where(and(eq(session.userId, userId), eq(session.id, sessionId)));
}

/** Şu anki oturum dışındaki bütün oturumları kapatır */
export async function revokeOtherSessions(userId: string, currentSessionId: string) {
  const r = await db.delete(session).where(and(eq(session.userId, userId), ne(session.id, currentSessionId)));
  return r[0].affectedRows;
}

/** Tarayıcı bilgisinden kısa, okunur bir cihaz adı */
export function describeDevice(ua: string | null): string {
  if (!ua) return "Bilinmeyen cihaz";
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\//.test(ua)
      ? "Opera"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Chrome\//.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : /node|undici|curl/i.test(ua)
              ? "Program"
              : "Tarayıcı";
  const os = /Android/.test(ua)
    ? "Android"
    : /iPhone|iPad/.test(ua)
      ? "iPhone/iPad"
      : /Windows/.test(ua)
        ? "Windows"
        : /Mac OS X|Macintosh/.test(ua)
          ? "macOS"
          : /Linux/.test(ua)
            ? "Linux"
            : "";
  return os ? `${browser} · ${os}` : browser;
}

/**
 * KVKK veri taşınabilirliği: kullanıcının bütün verisi tek JSON'da.
 * Şifre özeti, API anahtarlarının kendisi ve erişim anahtarı özetleri dahil edilmez.
 */
export async function exportUserData(userId: string) {
  const [u] = await db
    .select({ id: user.id, name: user.name, email: user.email, timezone: user.timezone, weekStartsOn: user.weekStartsOn, createdAt: user.createdAt })
    .from(user)
    .where(eq(user.id, userId));
  const [plans, topics, assessments, tasks, reviews, repeats, repeatLog, keys, tokens, connections, sessions] = await Promise.all([
    db.select().from(plan).where(eq(plan.userId, userId)),
    db.select().from(planTopic).where(eq(planTopic.userId, userId)),
    db.select().from(topicAssessment).where(eq(topicAssessment.userId, userId)),
    db.select().from(task).where(eq(task.userId, userId)),
    db.select().from(weeklyReview).where(eq(weeklyReview.userId, userId)),
    db.select().from(topicReview).where(eq(topicReview.userId, userId)),
    db.select().from(reviewLog).where(eq(reviewLog.userId, userId)),
    db.select({ provider: apiKey.provider, lastFour: apiKey.lastFour, createdAt: apiKey.createdAt }).from(apiKey).where(eq(apiKey.userId, userId)),
    db
      .select({ name: accessToken.name, prefix: accessToken.prefix, lastUsedAt: accessToken.lastUsedAt, createdAt: accessToken.createdAt })
      .from(accessToken)
      .where(eq(accessToken.userId, userId)),
    listConnections(userId),
    listSessions(userId),
  ]);
  return {
    disa_aktarma: { uygulama: "CE-Route", tarih: new Date().toISOString(), surum: 1 },
    hesap: u,
    planlar: plans,
    plan_konulari: topics,
    seviye_tespiti: assessments,
    gorevler: tasks,
    haftalik_ozetler: reviews,
    tekrarlar: repeats,
    tekrar_gecmisi: repeatLog,
    yz_api_anahtarlari: keys,
    erisim_anahtarlari: tokens,
    bagli_uygulamalar: connections.map((c) => ({ ad: c.name, izinler: c.scopes, tarih: c.createdAt })),
    oturumlar: sessions.map((s) => ({ cihaz: describeDevice(s.userAgent), ip: s.ipAddress, acilis: s.createdAt, son_etkinlik: s.updatedAt })),
  };
}
