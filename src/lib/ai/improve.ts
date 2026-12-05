import "server-only";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { topic, topicAssessment, topicPrerequisite, weeklyReview } from "@/db/schema";
import { type AiProvider, getDecryptedKey, PROVIDER_LABEL } from "@/lib/api-keys";
import { getClock } from "@/lib/clock";
import { today } from "@/lib/dates";
import { GOAL_LABEL, type Goal } from "@/lib/planner";
import { getPlan, reorderPlan } from "@/lib/plans";
import { nextStudyDay } from "@/lib/scheduler";
import { addTask } from "@/lib/tasks";
import { type AdviceInput, type PlanAdvice, sanitizeAdvice } from "./plan-advice";
import { AiError, askProvider } from "./providers";

export type ImproveResult = {
  provider: AiProvider;
  explanation: string;
  removed: string[];
  added: string[];
  moved: boolean;
  tasksAdded: number;
};

/** Plan ve dal bilgisinden yapay zekâya gidecek girdiyi hazırlar (yalnızca bu kullanıcının verisi) */
export async function buildAdviceInput(userId: string, planId: string, userNote?: string): Promise<AdviceInput> {
  const p = await getPlan(userId, planId);
  if (!p) throw new AiError("Plan bulunamadı");
  const [branchTopics, assessments, reviews] = await Promise.all([
    db.query.topic.findMany({ where: eq(topic.branchId, p.branchId) }),
    db.query.topicAssessment.findMany({
      where: and(eq(topicAssessment.planId, planId), eq(topicAssessment.userId, userId)),
    }),
    db.query.weeklyReview.findMany({
      where: and(eq(weeklyReview.planId, planId), eq(weeklyReview.userId, userId)),
      orderBy: desc(weeklyReview.weekStart),
      limit: 4,
    }),
  ]);
  const prereqs = await db
    .select()
    .from(topicPrerequisite)
    .where(inArray(topicPrerequisite.topicId, branchTopics.map((t) => t.id)));
  const inPlan = new Map(p.topics.map((t) => [t.topicId, t.status]));
  const self = new Map(assessments.map((a) => [a.topicId, a.selfLevel]));

  return {
    branchTitle: p.branch.name,
    goal: GOAL_LABEL[p.goal as Goal].title,
    weeklyHours: p.weeklyHours,
    currentOrder: p.topics.filter((t) => t.status !== "atlandi").map((t) => t.topicId),
    topics: branchTopics
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((t) => ({
        id: t.id,
        title: t.title,
        level: t.level,
        hours: t.estimatedHours,
        optional: t.isOptional,
        prerequisites: prereqs.filter((x) => x.topicId === t.id).map((x) => x.prerequisiteId),
        status: inPlan.get(t.id) ?? null,
        selfLevel: self.get(t.id) ?? null,
      })),
    recentWeeks: reviews.map(
      (r) => `${r.weekStart}: ${r.tasksDone}/${r.tasksTotal} görev, ${Math.round(r.minutesDone / 60)} saat${r.note ? `, not: ${r.note}` : ""}`,
    ),
    userNote,
  };
}

/** Öneriyi kurallarla doğrulayıp uygular. Sıra ön koşullara uymazsa hiçbir şey değişmez. */
export async function applyAdvice(userId: string, planId: string, input: AdviceInput, raw: PlanAdvice, provider: AiProvider) {
  const advice = sanitizeAdvice(raw, new Set(input.topics.map((t) => t.id)));
  // Biten konular her zaman sırada kalsın
  const finished = input.topics.filter((t) => t.status === "bitti").map((t) => t.id);
  const order = [...finished.filter((id) => !advice.siralama.includes(id)), ...advice.siralama];
  if (order.length === finished.length) throw new AiError("Yapay zekâ geçerli bir sıra döndürmedi; plan değişmedi.");

  try {
    await reorderPlan(userId, planId, order);
  } catch (e) {
    throw new AiError(`Öneri kurallara uymadı, plan değişmedi: ${e instanceof Error ? e.message : ""}`);
  }

  const before = new Set(input.currentOrder);
  const after = new Set(order);
  const p = await getPlan(userId, planId);
  const studyDays = p?.studyDays ?? [0, 1, 2, 3, 4];
  let due = today(await getClock(userId));
  for (const g of advice.ek_gorevler) {
    due = nextStudyDay(due, studyDays);
    await addTask(userId, { planId, title: g.baslik, estimatedMinutes: g.dakika, notes: g.not || undefined, dueDate: due, source: "yz" });
  }

  const sameOrder = input.currentOrder.filter((id) => after.has(id));
  const newOrder = order.filter((id) => before.has(id));
  const title = new Map(input.topics.map((t) => [t.id, t.title]));
  const name = (id: string) => title.get(id) ?? id;
  return {
    provider,
    explanation: advice.aciklama,
    removed: input.currentOrder.filter((id) => !after.has(id)).map(name),
    added: order.filter((id) => !before.has(id)).map(name),
    moved: sameOrder.join() !== newOrder.join(),
    tasksAdded: advice.ek_gorevler.length,
  } satisfies ImproveResult;
}

/** "YZ ile planı iyileştir": kullanıcının kendi anahtarıyla çağırır */
export async function improvePlan(userId: string, planId: string, provider: AiProvider, userNote?: string) {
  const key = await getDecryptedKey(userId, provider);
  if (!key) throw new AiError(`${PROVIDER_LABEL[provider]} anahtarı kayıtlı değil. Ayarlar'dan ekle.`);
  const input = await buildAdviceInput(userId, planId, userNote);
  const raw = await askProvider(provider, key, input);
  return applyAdvice(userId, planId, input, raw, provider);
}
