import "server-only";
import { and, asc, eq, inArray, isNotNull, lt, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { plan, planTopic, task, weeklyReview } from "@/db/schema";
import { getClock } from "@/lib/clock";
import { addDays, today, weekStartOf } from "@/lib/dates";
import { nextStudyDay, paceFactor, scheduleWeek } from "@/lib/scheduler";
import { dropUnusedReview, openReview } from "@/lib/reviews";

/** Sayaç açık unutulursa bir seferde en fazla bu kadar dakika sayılır */
export const TIMER_MAX_MINUTES = 240;

/**
 * Görev ve haftalık takip işlemleri. Hem web sayfaları hem MCP araçları bunları kullanır.
 * Her fonksiyon userId alır ve sadece o kullanıcının verisine dokunur.
 */

async function ownedPlan(userId: string, planId: string) {
  const p = await db.query.plan.findFirst({ where: and(eq(plan.id, planId), eq(plan.userId, userId)) });
  if (!p) throw new Error("Plan bulunamadı");
  return p;
}

async function ownedTask(userId: string, taskId: string) {
  const t = await db.query.task.findFirst({ where: and(eq(task.id, taskId), eq(task.userId, userId)) });
  if (!t) throw new Error("Görev bulunamadı");
  return t;
}

/**
 * Haftayı planlar: geçmiş haftalardan kalan bitmemiş görevleri bu haftaya taşır,
 * kalan süreyi plandaki sıradaki alt adımlarla doldurur. Hafta zaten planlıysa sadece taşıma yapar.
 */
export async function planWeek(userId: string, planId: string, week?: string) {
  const p = await ownedPlan(userId, planId);
  const clock = await getClock(userId);
  const now = today(clock);
  const weekStart = weekStartOf(week ?? now, clock.weekStartsOn);
  const fromDate = weekStart > now ? weekStart : now;

  const topics = await db.query.planTopic.findMany({
    where: and(eq(planTopic.planId, planId), inArray(planTopic.status, ["bekliyor", "devam"])),
    orderBy: asc(planTopic.position),
    with: { topic: true, tasks: true },
  });
  const carriedRows = await db
    .select()
    .from(task)
    .where(and(eq(task.planId, planId), eq(task.userId, userId), eq(task.status, "yapilacak"), lt(task.dueDate, fromDate)));
  const existingThisWeek = await db
    .select({ n: sql<number>`count(*)` })
    .from(task)
    .where(and(eq(task.planId, planId), eq(task.weekStart, weekStart), ne(task.status, "ertelendi")));
  const alreadyPlanned = Number(existingThisWeek[0]?.n ?? 0) > 0;
  const { pace } = await getPace(userId, planId);

  const result = scheduleWeek({
    weekStart,
    fromDate,
    weeklyHours: p.weeklyHours,
    studyDays: p.studyDays,
    carried: carriedRows.map((c) => ({ id: c.id, estimatedMinutes: c.estimatedMinutes })),
    pace,
    topics: alreadyPlanned
      ? []
      : topics.map((t) => ({
          planTopicId: t.id,
          title: t.topic.title,
          plannedHours: t.plannedHours,
          subtasks: t.topic.subtasks,
          scheduledIndexes: t.tasks.filter((x) => x.subtaskIndex !== null).map((x) => x.subtaskIndex!),
        })),
  });

  await db.transaction(async (tx) => {
    for (const c of result.carried) {
      await tx.update(task).set({ dueDate: c.dueDate, weekStart }).where(and(eq(task.id, c.id), eq(task.userId, userId)));
    }
    if (result.newTasks.length) {
      await tx.insert(task).values(
        result.newTasks.map((t) => ({
          id: crypto.randomUUID(),
          userId,
          planId,
          planTopicId: t.planTopicId,
          subtaskIndex: t.subtaskIndex,
          title: t.title,
          weekStart,
          dueDate: t.dueDate,
          estimatedMinutes: t.estimatedMinutes,
          source: "plan" as const,
        })),
      );
    }
  });
  return { added: result.newTasks.length, carried: result.carried.length };
}

export async function getWeekTasks(userId: string, planId: string, weekStart: string) {
  return db.query.task.findMany({
    where: and(eq(task.userId, userId), eq(task.planId, planId), eq(task.weekStart, weekStart)),
    orderBy: [asc(task.dueDate), asc(task.createdAt)],
    with: { planTopic: { with: { topic: true } } },
  });
}

/** Tüm aktif planlardaki belirli bir günün görevleri */
export async function getDayTasks(userId: string, day?: string) {
  const date = day ?? today(await getClock(userId));
  const activePlans = db.select({ id: plan.id }).from(plan).where(and(eq(plan.userId, userId), eq(plan.status, "aktif")));
  return db.query.task.findMany({
    where: and(eq(task.userId, userId), eq(task.dueDate, date), inArray(task.planId, activePlans)),
    orderBy: asc(task.createdAt),
    with: { plan: { with: { branch: true } }, planTopic: { with: { topic: true } } },
  });
}

/**
 * Kişinin bu plandaki temposu: sayaçla ölçülmüş, tamamlanmış plan görevlerinden hesaplanır.
 * Yeni haftalar planlanırken alt adım süreleri bununla çarpılır.
 */
export async function getPace(userId: string, planId: string) {
  const rows = await db
    .select({ estimatedMinutes: task.estimatedMinutes, actualMinutes: task.actualMinutes })
    .from(task)
    .where(and(eq(task.userId, userId), eq(task.planId, planId), eq(task.status, "tamam"), eq(task.source, "plan"), isNotNull(task.actualMinutes)))
    .orderBy(asc(task.completedAt));
  return paceFactor(rows.map((r) => ({ estimatedMinutes: r.estimatedMinutes, actualMinutes: r.actualMinutes! })));
}

/** Konu durumunu görevlerine göre günceller (bekliyor → devam → bitti); bitince tekrar kaydı açılır */
async function refreshTopicStatus(planTopicId: number | null) {
  if (planTopicId === null) return;
  const pt = await db.query.planTopic.findFirst({
    where: eq(planTopic.id, planTopicId),
    with: { topic: true, tasks: true },
  });
  if (!pt || pt.status === "atlandi") return;
  const doneIdx = new Set(pt.tasks.filter((t) => t.status === "tamam" && t.subtaskIndex !== null).map((t) => t.subtaskIndex));
  const status = doneIdx.size >= pt.topic.subtasks.length ? "bitti" : doneIdx.size > 0 ? "devam" : "bekliyor";
  if (status === pt.status) return;
  await db.update(planTopic).set({ status }).where(eq(planTopic.id, pt.id));
  if (status === "bitti") await openReview(pt.userId, pt);
  else if (pt.status === "bitti") await dropUnusedReview(pt.userId, pt.id);
}

function elapsedMinutes(startedAt: Date, now = new Date()) {
  return Math.min(TIMER_MAX_MINUTES, Math.max(1, Math.round((now.getTime() - startedAt.getTime()) / 60000)));
}

/** Odak sayacını başlatır. Kullanıcının çalışan başka sayacı varsa önce o durdurulur. */
export async function startTimer(userId: string, taskId: string) {
  const t = await ownedTask(userId, taskId);
  if (t.status === "tamam") throw new Error("Tamamlanmış görevde sayaç başlatılamaz");
  if (t.timerStartedAt) return { id: t.id, startedAt: t.timerStartedAt };
  const running = await db.select().from(task).where(and(eq(task.userId, userId), isNotNull(task.timerStartedAt)));
  for (const r of running) await stopTimer(userId, r.id);
  const startedAt = new Date();
  await db.update(task).set({ timerStartedAt: startedAt }).where(and(eq(task.id, t.id), eq(task.userId, userId)));
  return { id: t.id, startedAt };
}

/** Sayacı durdurur, geçen süreyi görevin gerçek süresine ekler */
export async function stopTimer(userId: string, taskId: string) {
  const t = await ownedTask(userId, taskId);
  if (!t.timerStartedAt) return { id: t.id, actualMinutes: t.actualMinutes, added: 0 };
  const added = elapsedMinutes(t.timerStartedAt);
  const actualMinutes = (t.actualMinutes ?? 0) + added;
  await db.update(task).set({ timerStartedAt: null, actualMinutes }).where(and(eq(task.id, t.id), eq(task.userId, userId)));
  return { id: t.id, actualMinutes, added };
}

/**
 * Görevi tamamlar ya da geri alır. Sayaç çalışıyorsa durdurulup süresi eklenir.
 * actualMinutes verilirse (ör. YZ'ye "40 dakika sürdü" denirse) gerçek süre o olur.
 */
export async function setTaskDone(userId: string, taskId: string, done: boolean, actualMinutes?: number) {
  let t = await ownedTask(userId, taskId);
  if (t.timerStartedAt) {
    await stopTimer(userId, t.id);
    t = await ownedTask(userId, taskId);
  }
  await db
    .update(task)
    .set({
      status: done ? "tamam" : "yapilacak",
      completedAt: done ? new Date() : null,
      ...(actualMinutes !== undefined ? { actualMinutes } : {}),
    })
    .where(and(eq(task.id, t.id), eq(task.userId, userId)));
  await refreshTopicStatus(t.planTopicId);
  return { ...t, status: done ? "tamam" : "yapilacak", actualMinutes: actualMinutes ?? t.actualMinutes };
}

/** Görevi bir sonraki çalışma gününe (veya verilen güne) erteler */
export async function postponeTask(userId: string, taskId: string, toDate?: string) {
  const t = await ownedTask(userId, taskId);
  if (t.status === "tamam") throw new Error("Tamamlanmış görev ertelenemez");
  const p = await ownedPlan(userId, t.planId);
  const clock = await getClock(userId);
  const now = today(clock);
  const base = t.dueDate < now ? now : t.dueDate;
  const dueDate = toDate ?? nextStudyDay(base, p.studyDays);
  await db
    .update(task)
    .set({ dueDate, weekStart: weekStartOf(dueDate, clock.weekStartsOn), postponeCount: t.postponeCount + 1 })
    .where(and(eq(task.id, t.id), eq(task.userId, userId)));
  return { id: t.id, title: t.title, dueDate };
}

export async function addTask(
  userId: string,
  input: { planId: string; title: string; dueDate?: string; estimatedMinutes?: number; notes?: string; source?: "kullanici" | "yz" },
) {
  await ownedPlan(userId, input.planId);
  const clock = await getClock(userId);
  const dueDate = input.dueDate ?? today(clock);
  const id = crypto.randomUUID();
  await db.insert(task).values({
    id,
    userId,
    planId: input.planId,
    title: input.title,
    notes: input.notes ?? null,
    weekStart: weekStartOf(dueDate, clock.weekStartsOn),
    dueDate,
    estimatedMinutes: input.estimatedMinutes ?? 30,
    source: input.source ?? "kullanici",
  });
  return { id, title: input.title, dueDate };
}

/** Kullanıcının kendi eklediği görevi siler (plandan gelen görevler silinmez, ertelenir) */
export async function deleteTask(userId: string, taskId: string) {
  const t = await ownedTask(userId, taskId);
  if (t.source === "plan") throw new Error("Plandan gelen görev silinemez; erteleyebilirsin");
  await db.delete(task).where(and(eq(task.id, t.id), eq(task.userId, userId)));
}

export async function weekSummary(userId: string, planId: string, weekStart: string) {
  const tasks = await getWeekTasks(userId, planId, weekStart);
  const done = tasks.filter((t) => t.status === "tamam");
  return {
    weekStart,
    total: tasks.length,
    done: done.length,
    minutesPlanned: tasks.reduce((s, t) => s + t.estimatedMinutes, 0),
    minutesDone: done.reduce((s, t) => s + t.estimatedMinutes, 0),
    /** Biten görevlerde ölçülen gerçek süre (ölçülmeyenlerde tahmini süre) */
    minutesActual: done.reduce((s, t) => s + (t.actualMinutes ?? t.estimatedMinutes), 0),
    postponed: tasks.reduce((s, t) => s + t.postponeCount, 0),
    remaining: tasks.filter((t) => t.status !== "tamam").map((t) => ({ id: t.id, title: t.title, dueDate: t.dueDate })),
  };
}

/**
 * Haftalık kontrol: haftanın özetini kaydeder, istenirse haftalık süreyi günceller,
 * bitmeyen görevleri ve yeni alt adımları sonraki haftaya planlar.
 */
export async function closeWeek(
  userId: string,
  planId: string,
  weekStart: string,
  input: { note?: string; newWeeklyHours?: number } = {},
) {
  const p = await ownedPlan(userId, planId);
  const s = await weekSummary(userId, planId, weekStart);
  const changes: string[] = [];
  if (input.newWeeklyHours && input.newWeeklyHours !== p.weeklyHours) {
    await db.update(plan).set({ weeklyHours: input.newWeeklyHours }).where(and(eq(plan.id, planId), eq(plan.userId, userId)));
    changes.push(`Haftalık süre ${p.weeklyHours} → ${input.newWeeklyHours} saat`);
  }
  const nextWeek = addDays(weekStart, 7);
  // Bitmeyen görevler planWeek içinde sonraki haftaya taşınır, kalan süre yeni alt adımlarla dolar
  const planned = await planWeek(userId, planId, nextWeek);
  if (planned.carried) changes.push(`${planned.carried} görev sonraki haftaya taşındı`);
  if (planned.added) changes.push(`${planned.added} yeni görev eklendi`);

  await db
    .insert(weeklyReview)
    .values({
      id: crypto.randomUUID(),
      userId,
      planId,
      weekStart,
      tasksTotal: s.total,
      tasksDone: s.done,
      minutesDone: s.minutesDone,
      note: input.note ?? null,
      adjustment: changes.join("; ") || null,
    })
    .onDuplicateKeyUpdate({
      set: { tasksTotal: s.total, tasksDone: s.done, minutesDone: s.minutesDone, note: input.note ?? null, adjustment: changes.join("; ") || null },
    });
  return { ...s, changes };
}

export async function getReviews(userId: string, planId: string) {
  return db.query.weeklyReview.findMany({
    where: and(eq(weeklyReview.userId, userId), eq(weeklyReview.planId, planId)),
    orderBy: (r, { desc }) => desc(r.weekStart),
    limit: 12,
  });
}
