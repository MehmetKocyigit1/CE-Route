import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/schema";
import { type Clock, DEFAULT_CLOCK } from "@/lib/dates";

/** Oturumdaki kullanıcı nesnesinden saat ayarları */
export function clockOf(u: { timezone?: string | null; weekStartsOn?: number | null }): Clock {
  return { timezone: u.timezone || DEFAULT_CLOCK.timezone, weekStartsOn: u.weekStartsOn ?? DEFAULT_CLOCK.weekStartsOn };
}

/** Kullanıcının saat dilimi ve hafta başlangıcı (MCP ve görev işlemleri için) */
export async function getClock(userId: string): Promise<Clock> {
  const [row] = await db
    .select({ timezone: user.timezone, weekStartsOn: user.weekStartsOn })
    .from(user)
    .where(eq(user.id, userId));
  return row ? clockOf(row) : DEFAULT_CLOCK;
}
