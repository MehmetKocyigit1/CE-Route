import "server-only";
import { and, eq, gte, isNotNull } from "drizzle-orm";
import { db } from "@/db";
import { plan, reviewLog, task } from "@/db/schema";
import { getClock } from "@/lib/clock";
import { addDays, today as todayOf, todayIso } from "@/lib/dates";
import { computeStreak, heatmap } from "@/lib/streak";

/** Bir tekrarın ısı haritasında sayıldığı süre (dakika) */
export const REVIEW_MINUTES = 5;

/**
 * Kullanıcının çalışma geçmişi: seri ve ısı haritası.
 * Görevlerde ölçülen gerçek süre varsa o, yoksa tahmini süre sayılır. Son 400 güne bakılır.
 */
export async function getActivity(userId: string, day?: string) {
  const clock = await getClock(userId);
  const today = day ?? todayOf(clock);
  const since = addDays(today, -400);
  const [done, logs, plans] = await Promise.all([
    db
      .select({ completedAt: task.completedAt, estimated: task.estimatedMinutes, actual: task.actualMinutes })
      .from(task)
      .where(and(eq(task.userId, userId), eq(task.status, "tamam"), isNotNull(task.completedAt), gte(task.completedAt, new Date(`${since}T00:00:00Z`)))),
    db.select({ day: reviewLog.reviewedOn }).from(reviewLog).where(and(eq(reviewLog.userId, userId), gte(reviewLog.reviewedOn, since))),
    db.select({ studyDays: plan.studyDays }).from(plan).where(and(eq(plan.userId, userId), eq(plan.status, "aktif"))),
  ]);
  const minutes = new Map<string, number>();
  const add = (day: string, m: number) => minutes.set(day, (minutes.get(day) ?? 0) + m);
  for (const t of done) add(todayIso(t.completedAt!, clock.timezone), t.actual ?? t.estimated);
  for (const l of logs) add(l.day, REVIEW_MINUTES);

  const studyDays = [...new Set(plans.flatMap((p) => p.studyDays))];
  return {
    streak: computeStreak(minutes.keys(), studyDays, today, clock.weekStartsOn),
    heat: heatmap(minutes, today, 18, clock.weekStartsOn),
    studyDays,
  };
}
