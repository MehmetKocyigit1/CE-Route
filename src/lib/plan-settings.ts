import "server-only";
import { and, eq, gte, inArray, ne } from "drizzle-orm";
import { db } from "@/db";
import { plan, planTopic, task, topic, topicAssessment, topicPrerequisite } from "@/db/schema";
import { getClock } from "@/lib/clock";
import { today, weekStartOf } from "@/lib/dates";
import { buildPlan, type Goal, type SelfLevel } from "@/lib/planner";
import { scheduleWeek } from "@/lib/scheduler";
import { planWeek } from "@/lib/tasks";

/**
 * Plan ayarları: hedef, haftalık saat ve çalışma günlerini sonradan değiştirme; arşivleme ve geri alma.
 * Her fonksiyon userId alır ve yalnızca o kullanıcının planına dokunur.
 */

async function ownedPlan(userId: string, planId: string) {
  const p = await db.query.plan.findFirst({
    where: and(eq(plan.id, planId), eq(plan.userId, userId)),
    with: { topics: { with: { tasks: true } } },
  });
  if (!p) throw new Error("Plan bulunamadı");
  return p;
}

/**
 * Hedef değişince konu listesi seviye tespitindeki cevaplarla yeniden kurulur:
 * - Biten ve devam eden konular olduğu gibi kalır.
 * - Yeni hedefe giren konular eklenir; çıkan ve hiç başlanmamış konular (bekleyen görevleriyle) plandan çıkar.
 */
async function rebuildForGoal(userId: string, planId: string, goal: Goal) {
  const p = await ownedPlan(userId, planId);
  const topics = await db.query.topic.findMany({ where: eq(topic.branchId, p.branchId) });
  const prereqs = await db
    .select()
    .from(topicPrerequisite)
    .where(inArray(topicPrerequisite.topicId, topics.map((t) => t.id)));
  const answers = await db
    .select()
    .from(topicAssessment)
    .where(and(eq(topicAssessment.planId, planId), eq(topicAssessment.userId, userId)));
  const assessment = new Map(answers.map((a) => [a.topicId, { selfLevel: a.selfLevel as SelfLevel, isKnown: a.isKnown }]));

  const planned = buildPlan(
    topics.map((t) => ({
      id: t.id,
      level: t.level,
      estimatedHours: t.estimatedHours,
      isOptional: t.isOptional,
      sortOrder: t.sortOrder,
      prerequisites: prereqs.filter((x) => x.topicId === t.id).map((x) => x.prerequisiteId),
    })),
    goal,
    assessment,
  );
  const plannedIds = new Set(planned.map((x) => x.topicId));
  const existing = new Map(p.topics.map((t) => [t.topicId, t]));
  const started = (t: (typeof p.topics)[number]) =>
    t.status === "bitti" || t.status === "devam" || t.tasks.some((x) => x.status === "tamam");

  let added = 0;
  let removed = 0;
  await db.transaction(async (tx) => {
    let pos = 0;
    for (const x of planned) {
      const cur = existing.get(x.topicId);
      if (cur) {
        await tx.update(planTopic).set({ position: pos++ }).where(eq(planTopic.id, cur.id));
      } else {
        await tx.insert(planTopic).values({ planId, userId, topicId: x.topicId, position: pos++, status: x.status, plannedHours: x.plannedHours });
        if (x.status === "bekliyor") added++;
      }
    }
    for (const cur of p.topics) {
      if (plannedIds.has(cur.topicId)) continue;
      if (started(cur)) {
        // Başlanmış konu yeni hedefte olmasa da kalır
        await tx.update(planTopic).set({ position: pos++ }).where(eq(planTopic.id, cur.id));
        continue;
      }
      await tx.delete(task).where(and(eq(task.planTopicId, cur.id), eq(task.userId, userId), ne(task.status, "tamam")));
      await tx.delete(planTopic).where(and(eq(planTopic.id, cur.id), eq(planTopic.userId, userId)));
      if (cur.status !== "atlandi") removed++;
    }
    await tx.update(plan).set({ goal }).where(and(eq(plan.id, planId), eq(plan.userId, userId)));
  });
  return { added, removed };
}

/** Bu haftanın bugünden sonraki bitmemiş görevlerini yeni saat ve günlere göre yeniden dağıtır */
async function rescheduleThisWeek(userId: string, planId: string) {
  const p = await db.query.plan.findFirst({ where: and(eq(plan.id, planId), eq(plan.userId, userId)) });
  if (!p) return 0;
  const clock = await getClock(userId);
  const now = today(clock);
  const weekStart = weekStartOf(now, clock.weekStartsOn);
  const open = await db.query.task.findMany({
    where: and(eq(task.planId, planId), eq(task.userId, userId), eq(task.weekStart, weekStart), eq(task.status, "yapilacak"), gte(task.dueDate, now)),
    orderBy: (t, { asc }) => [asc(t.dueDate), asc(t.createdAt)],
  });
  if (!open.length) return 0;
  const { carried } = scheduleWeek({
    weekStart,
    fromDate: now,
    weeklyHours: p.weeklyHours,
    studyDays: p.studyDays,
    topics: [],
    carried: open.map((t) => ({ id: t.id, estimatedMinutes: t.estimatedMinutes })),
  });
  await db.transaction(async (tx) => {
    for (const c of carried) await tx.update(task).set({ dueDate: c.dueDate }).where(and(eq(task.id, c.id), eq(task.userId, userId)));
  });
  return carried.length;
}

export async function updatePlanSettings(
  userId: string,
  planId: string,
  input: { goal: Goal; weeklyHours: number; studyDays: number[] },
): Promise<string[]> {
  const p = await ownedPlan(userId, planId);
  const studyDays = [...new Set(input.studyDays)].sort();
  const changes: string[] = [];

  if (input.goal !== p.goal) {
    const r = await rebuildForGoal(userId, planId, input.goal);
    changes.push(`Hedef değişti: ${r.added} konu eklendi, ${r.removed} konu çıkarıldı`);
  }
  const daysChanged = studyDays.join(",") !== [...p.studyDays].sort().join(",");
  if (input.weeklyHours !== p.weeklyHours || daysChanged) {
    await db
      .update(plan)
      .set({ weeklyHours: input.weeklyHours, studyDays })
      .where(and(eq(plan.id, planId), eq(plan.userId, userId)));
    if (input.weeklyHours !== p.weeklyHours) changes.push(`Haftalık süre ${p.weeklyHours} → ${input.weeklyHours} saat`);
    if (daysChanged) changes.push("Çalışma günleri güncellendi");
    const moved = await rescheduleThisWeek(userId, planId);
    if (moved) changes.push(`Bu haftanın ${moved} görevi yeni günlere dağıtıldı`);
  }
  // Hafta boş kaldıysa (ör. hedef değişince görevler çıktıysa) yeniden doldur
  if (changes.length && p.status === "aktif") await planWeek(userId, planId);
  return changes;
}

/** Planı arşive kaldırır ya da geri alır. Aynı dalda başka aktif plan varsa geri alınca o arşivlenir. */
export async function setPlanArchived(userId: string, planId: string, archived: boolean) {
  const p = await ownedPlan(userId, planId);
  await db.transaction(async (tx) => {
    if (!archived) {
      await tx
        .update(plan)
        .set({ status: "arsiv" })
        .where(and(eq(plan.userId, userId), eq(plan.branchId, p.branchId), eq(plan.status, "aktif")));
    }
    await tx
      .update(plan)
      .set({ status: archived ? "arsiv" : "aktif" })
      .where(and(eq(plan.id, planId), eq(plan.userId, userId)));
  });
  if (!archived) await planWeek(userId, planId);
}
