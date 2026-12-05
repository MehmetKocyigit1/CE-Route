import "server-only";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { checkQuestion, plan, planTopic, topic, topicAssessment, topicPrerequisite } from "@/db/schema";
import { buildPlan, decideKnown, type Goal, type SelfLevel } from "@/lib/planner";

/** Kullanıcının planları (her sorgu user_id ile sınırlı) */
export async function getPlans(userId: string, status: "aktif" | "arsiv" = "aktif") {
  return db.query.plan.findMany({
    where: and(eq(plan.userId, userId), eq(plan.status, status)),
    orderBy: desc(plan.createdAt),
    with: { branch: true, topics: { orderBy: asc(planTopic.position), with: { topic: true } } },
  });
}

/** Tek plan; başka kullanıcınınsa null döner */
export async function getPlan(userId: string, planId: string) {
  return db.query.plan.findFirst({
    where: and(eq(plan.id, planId), eq(plan.userId, userId)),
    with: {
      branch: true,
      topics: { orderBy: asc(planTopic.position), with: { topic: { with: { resources: true } } } },
    },
  });
}

export type AssessmentInput = {
  userId: string;
  branchId: string;
  goal: Goal;
  weeklyHours: number;
  studyDays: number[];
  startDate: string;
  selfLevels: Record<string, SelfLevel>;
  /** soru id → seçilen şık */
  answers: Record<string, number>;
};

/** Seviye tespiti sonucunu değerlendirip planı oluşturur. Aynı dalda aktif plan varsa arşivlenir. */
export async function createPlanFromAssessment(input: AssessmentInput) {
  const topics = await db.query.topic.findMany({ where: eq(topic.branchId, input.branchId) });
  if (!topics.length) throw new Error("Bu dalın konu listesi yok");
  const topicIds = topics.map((t) => t.id);
  const prereqs = await db.select().from(topicPrerequisite).where(inArray(topicPrerequisite.topicId, topicIds));
  const questions = await db.select().from(checkQuestion).where(inArray(checkQuestion.topicId, topicIds));

  const assessment = new Map<string, { selfLevel: SelfLevel; isKnown: boolean; correct?: number; total?: number }>();
  for (const t of topics) {
    const selfLevel = (input.selfLevels[t.id] ?? 0) as SelfLevel;
    let quiz: { correct: number; total: number } | undefined;
    if (selfLevel >= 2) {
      const qs = questions.filter((q) => q.topicId === t.id);
      quiz = {
        total: qs.length,
        correct: qs.filter((q) => input.answers[String(q.id)] === q.correctIndex).length,
      };
    }
    assessment.set(t.id, { selfLevel, isKnown: decideKnown(selfLevel, quiz), ...quiz });
  }

  const planned = buildPlan(
    topics.map((t) => ({
      id: t.id,
      level: t.level,
      estimatedHours: t.estimatedHours,
      isOptional: t.isOptional,
      sortOrder: t.sortOrder,
      prerequisites: prereqs.filter((p) => p.topicId === t.id).map((p) => p.prerequisiteId),
    })),
    input.goal,
    assessment,
  );

  const planId = crypto.randomUUID();
  await db.transaction(async (tx) => {
    await tx
      .update(plan)
      .set({ status: "arsiv" })
      .where(and(eq(plan.userId, input.userId), eq(plan.branchId, input.branchId), eq(plan.status, "aktif")));
    await tx.insert(plan).values({
      id: planId,
      userId: input.userId,
      branchId: input.branchId,
      goal: input.goal,
      weeklyHours: input.weeklyHours,
      studyDays: input.studyDays,
      startDate: input.startDate,
    });
    await tx.insert(topicAssessment).values(
      [...assessment.entries()].map(([topicId, a]) => ({
        planId,
        topicId,
        userId: input.userId,
        selfLevel: a.selfLevel,
        quizCorrect: a.correct ?? null,
        quizTotal: a.total ?? null,
        isKnown: a.isKnown,
      })),
    );
    await tx.insert(planTopic).values(planned.map((p) => ({ ...p, planId, userId: input.userId })));
  });
  return planId;
}

/**
 * Planı sabit konu listesi içinden yeniden düzenler (YZ veya kullanıcı):
 * - order: plandaki konuların yeni sırası (dalın konu kimlikleri). Listede olmayan dal konuları
 *   plana eklenebilir; plandaki ama listede olmayan konular "atlandi" yapılır.
 * - Ön koşullar her zaman konudan önce gelmeli (ya da bitmiş/atlanmış olmalı).
 */
export async function reorderPlan(userId: string, planId: string, order: string[]) {
  const p = await db.query.plan.findFirst({
    where: and(eq(plan.id, planId), eq(plan.userId, userId)),
    with: { topics: true },
  });
  if (!p) throw new Error("Plan bulunamadı");
  const branchTopics = await db.query.topic.findMany({ where: eq(topic.branchId, p.branchId) });
  const valid = new Set(branchTopics.map((t) => t.id));
  const unknown = order.filter((id) => !valid.has(id));
  if (unknown.length) throw new Error(`Bu dalda olmayan konu: ${unknown.join(", ")}. Yalnızca dalın sabit konu listesi kullanılabilir.`);
  if (new Set(order).size !== order.length) throw new Error("Aynı konu iki kez yazılmış");

  const prereqs = await db
    .select()
    .from(topicPrerequisite)
    .where(inArray(topicPrerequisite.topicId, [...valid]));
  const existing = new Map(p.topics.map((t) => [t.topicId, t]));
  const finished = new Set(p.topics.filter((t) => t.status === "bitti").map((t) => t.topicId));
  const seen = new Set<string>();
  for (const id of order) {
    const missing = prereqs
      .filter((x) => x.topicId === id)
      .map((x) => x.prerequisiteId)
      .filter((pre) => !seen.has(pre) && !finished.has(pre) && existing.get(pre)?.status !== "atlandi");
    if (missing.length) throw new Error(`'${id}' konusunun ön koşulu önce gelmeli: ${missing.join(", ")}`);
    seen.add(id);
  }

  const byId = new Map(branchTopics.map((t) => [t.id, t]));
  await db.transaction(async (tx) => {
    for (const [i, id] of order.entries()) {
      const cur = existing.get(id);
      if (cur) {
        await tx
          .update(planTopic)
          .set({ position: i, status: cur.status === "atlandi" ? "bekliyor" : cur.status })
          .where(and(eq(planTopic.id, cur.id), eq(planTopic.userId, userId)));
      } else {
        await tx.insert(planTopic).values({ planId, userId, topicId: id, position: i, plannedHours: byId.get(id)!.estimatedHours });
      }
    }
    let pos = order.length;
    for (const cur of p.topics) {
      if (order.includes(cur.topicId)) continue;
      await tx
        .update(planTopic)
        .set({ position: pos++, status: cur.status === "bitti" ? "bitti" : "atlandi" })
        .where(and(eq(planTopic.id, cur.id), eq(planTopic.userId, userId)));
    }
  });
  return getPlan(userId, planId);
}
