import "server-only";
import { and, asc, eq, inArray, lte, notInArray } from "drizzle-orm";
import { db } from "@/db";
import { checkQuestion, plan, planTopic, reviewLog, task, topicReview } from "@/db/schema";
import { getClock } from "@/lib/clock";
import { today as todayOf, todayIso } from "@/lib/dates";

async function userToday(userId: string) {
  return todayOf(await getClock(userId));
}
import { firstReviewDate, nextReview, REVIEW_INTERVALS, scoreAnswers } from "@/lib/review";

/**
 * Aralıklı tekrar işlemleri. Kurallar src/lib/review.ts'de.
 * Her fonksiyon userId alır ve yalnız o kullanıcının verisine dokunur.
 */

/** Konu "bitti" olunca tekrar kaydı açar (varsa dokunmaz) */
export async function openReview(userId: string, pt: { id: number; planId: string; topicId: string }, day?: string) {
  const doneOn = day ?? (await userToday(userId));
  await db
    .insert(topicReview)
    .values({ id: crypto.randomUUID(), userId, planId: pt.planId, planTopicId: pt.id, topicId: pt.topicId, dueDate: firstReviewDate(doneOn) })
    .onDuplicateKeyUpdate({ set: { planTopicId: pt.id } });
}

/** Konu "bitti"den geri dönerse, hiç cevaplanmamış tekrar kaydı silinir */
export async function dropUnusedReview(userId: string, planTopicId: number) {
  await db
    .delete(topicReview)
    .where(and(eq(topicReview.userId, userId), eq(topicReview.planTopicId, planTopicId), eq(topicReview.reviewCount, 0)));
}

/**
 * Bu özellikten önce bitmiş konular için eksik tekrar kayıtlarını açar.
 * İlk tekrar günü konunun son görevinin bittiği günden hesaplanır.
 */
export async function syncReviews(userId: string) {
  const plans = await db.select({ id: plan.id }).from(plan).where(and(eq(plan.userId, userId), eq(plan.status, "aktif")));
  if (!plans.length) return;
  const existing = db.select({ id: topicReview.planTopicId }).from(topicReview).where(eq(topicReview.userId, userId));
  const missing = await db
    .select({ id: planTopic.id, planId: planTopic.planId, topicId: planTopic.topicId })
    .from(planTopic)
    .where(
      and(
        eq(planTopic.userId, userId),
        eq(planTopic.status, "bitti"),
        inArray(planTopic.planId, plans.map((p) => p.id)),
        notInArray(planTopic.id, existing),
      ),
    );
  for (const pt of missing) {
    const last = await db.query.task.findFirst({
      where: and(eq(task.userId, userId), eq(task.planTopicId, pt.id), eq(task.status, "tamam")),
      orderBy: (t, { desc }) => desc(t.completedAt),
    });
    const clock = await getClock(userId);
    await openReview(userId, pt, last?.completedAt ? todayIso(last.completedAt, clock.timezone) : todayOf(clock));
  }
}

/** Günü gelmiş tekrarlar (sorular cevapsız, doğru şık gönderilmez) */
export async function getDueReviews(userId: string, opts: { planId?: string; date?: string } = {}) {
  await syncReviews(userId);
  const date = opts.date ?? (await userToday(userId));
  const rows = await db.query.topicReview.findMany({
    where: and(
      eq(topicReview.userId, userId),
      eq(topicReview.status, "aktif"),
      lte(topicReview.dueDate, date),
      opts.planId ? eq(topicReview.planId, opts.planId) : undefined,
    ),
    orderBy: [asc(topicReview.dueDate), asc(topicReview.createdAt)],
    with: {
      plan: { with: { branch: true } },
      topic: { with: { questions: { orderBy: asc(checkQuestion.id) } } },
    },
  });
  return rows
    .filter((r) => r.plan.status === "aktif" && r.topic.questions.length > 0)
    .map((r) => ({
      id: r.id,
      planId: r.planId,
      branchName: r.plan.branch.name,
      areaId: r.plan.branch.areaId,
      topicTitle: r.topic.title,
      step: r.step,
      dueDate: r.dueDate,
      reviewCount: r.reviewCount,
      questions: r.topic.questions.map((q) => ({ id: q.id, question: q.question, options: q.options })),
    }));
}

export type ReviewView = Awaited<ReturnType<typeof getDueReviews>>[number];

export type ReviewResult = {
  correct: number;
  total: number;
  retired: boolean;
  nextDue: string | null;
  intervalDays: number | null;
  details: { questionId: number; chosen: number; correctIndex: number; ok: boolean; explanation: string | null }[];
};

/** Tekrarı puanlar, bir sonraki tarihi belirler ve kaydı tutar. answers: soru sırasıyla seçilen şıklar */
export async function answerReview(userId: string, reviewId: string, answers: number[], day?: string): Promise<ReviewResult> {
  const today = day ?? (await userToday(userId));
  const r = await db.query.topicReview.findFirst({
    where: and(eq(topicReview.id, reviewId), eq(topicReview.userId, userId)),
    with: { topic: { with: { questions: { orderBy: asc(checkQuestion.id) } } } },
  });
  if (!r) throw new Error("Tekrar bulunamadı");
  if (r.status !== "aktif") throw new Error("Bu konu artık kalıcı, tekrar gerekmiyor");
  if (r.dueDate > today) throw new Error(`Bu tekrarın günü henüz gelmedi (${r.dueDate})`);
  const qs = r.topic.questions;
  if (answers.length !== qs.length) throw new Error(`${qs.length} sorunun hepsini cevapla`);

  const score = scoreAnswers(qs.map((q) => q.correctIndex), answers);
  const next = nextReview(r.step, score.correct === score.total, today);
  await db.transaction(async (tx) => {
    await tx
      .update(topicReview)
      .set({ step: next.step, dueDate: next.dueDate, status: next.retired ? "kalici" : "aktif", reviewCount: r.reviewCount + 1 })
      .where(and(eq(topicReview.id, r.id), eq(topicReview.userId, userId)));
    await tx.insert(reviewLog).values({ userId, reviewId: r.id, reviewedOn: today, correct: score.correct, total: score.total });
  });
  return {
    correct: score.correct,
    total: score.total,
    retired: next.retired,
    nextDue: next.retired ? null : next.dueDate,
    intervalDays: next.retired ? null : REVIEW_INTERVALS[next.step],
    details: qs.map((q, i) => ({ questionId: q.id, chosen: answers[i], correctIndex: q.correctIndex, ok: score.perQuestion[i], explanation: q.explanation })),
  };
}

/** Plan/kullanıcı için tekrar durumu özeti */
export async function reviewStats(userId: string, planId?: string) {
  const rows = await db
    .select({ status: topicReview.status, dueDate: topicReview.dueDate })
    .from(topicReview)
    .where(and(eq(topicReview.userId, userId), planId ? eq(topicReview.planId, planId) : undefined));
  const today = await userToday(userId);
  const active = rows.filter((r) => r.status === "aktif");
  return {
    due: active.filter((r) => r.dueDate <= today).length,
    upcoming: active.filter((r) => r.dueDate > today).length,
    nextDue: active.filter((r) => r.dueDate > today).map((r) => r.dueDate).sort()[0] ?? null,
    retired: rows.filter((r) => r.status === "kalici").length,
  };
}
