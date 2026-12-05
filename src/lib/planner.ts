/**
 * Kural tabanlı planlayıcı (karar 5): sabit konu listesinden kişiye göre plan üretir.
 * Saf fonksiyonlar; veritabanına dokunmaz, test edilebilir.
 */
import type { GOALS, LEVELS } from "@/lib/constants";

export type Goal = (typeof GOALS)[number];
export type Level = (typeof LEVELS)[number];

export type PlannerTopic = {
  id: string;
  level: Level;
  estimatedHours: number;
  isOptional: boolean;
  sortOrder: number;
  prerequisites: string[];
};

/** 0 = hiç bilmiyorum, 1 = biraz biliyorum, 2 = rahatım, 3 = çok iyi biliyorum */
export type SelfLevel = 0 | 1 | 2 | 3;

export const SELF_LEVEL_LABEL: Record<SelfLevel, string> = {
  0: "Hiç bilmiyorum",
  1: "Biraz biliyorum",
  2: "Rahatım",
  3: "Çok iyi biliyorum",
};

export const GOAL_LABEL: Record<Goal, { title: string; text: string }> = {
  temel: { title: "Temelleri öğrenmek", text: "Başlangıç ve orta seviye zorunlu konular." },
  "is-hazir": { title: "İşe / staja hazır olmak", text: "Tüm zorunlu konular, ileri seviye dahil." },
  derinlesme: { title: "Derinleşmek", text: "İsteğe bağlı konular dahil her şey." },
};

/** Kontrol sorularından sonra konu biliniyor sayılır mı? */
export function decideKnown(selfLevel: SelfLevel, quiz?: { correct: number; total: number }): boolean {
  if (selfLevel < 2) return false;
  if (!quiz || quiz.total === 0) return true; // sorusu olmayan konuda öz değerlendirmeye güven
  // "Rahatım" için hepsi doğru olmalı; "çok iyi" için en az yarısı yeterli
  return selfLevel === 3 ? quiz.correct * 2 >= quiz.total : quiz.correct === quiz.total;
}

/** Hedefe göre konu plana girer mi? */
export function includedForGoal(t: PlannerTopic, goal: Goal): boolean {
  if (goal === "derinlesme") return true;
  if (t.isOptional) return false;
  if (goal === "temel") return t.level !== "ileri";
  return true;
}

const LEVEL_RANK: Record<Level, number> = { baslangic: 0, orta: 1, ileri: 2 };

export type PlannedTopic = {
  topicId: string;
  position: number;
  status: "bekliyor" | "atlandi";
  plannedHours: number;
};

/**
 * Plana girecek konuları sıralar:
 * - Hedefe göre konular seçilir; seçilen bir konunun ön koşulu seçilmemişse o da eklenir.
 * - Bilinen konular "atlandi" olarak işaretlenir (ön koşulu sağlamış sayılır).
 * - "Biraz biliyorum" denen konuların süresi %40 kısalır.
 * - Sıra: ön koşullar her zaman önce gelir; eşitlikte seviye, sonra içerikteki sıra.
 */
export function buildPlan(
  topics: PlannerTopic[],
  goal: Goal,
  assessment: Map<string, { selfLevel: SelfLevel; isKnown: boolean }>,
): PlannedTopic[] {
  const byId = new Map(topics.map((t) => [t.id, t]));
  const selected = new Set<string>();
  const add = (id: string) => {
    if (selected.has(id) || !byId.has(id)) return;
    selected.add(id);
    for (const p of byId.get(id)!.prerequisites) add(p);
  };
  for (const t of topics) if (includedForGoal(t, goal)) add(t.id);

  // Kahn algoritması ile topolojik sıralama
  const indegree = new Map<string, number>();
  const dependents = new Map<string, string[]>();
  for (const id of selected) {
    const prereqs = byId.get(id)!.prerequisites.filter((p) => selected.has(p));
    indegree.set(id, prereqs.length);
    for (const p of prereqs) dependents.set(p, [...(dependents.get(p) ?? []), id]);
  }
  const compare = (a: string, b: string) => {
    const ta = byId.get(a)!;
    const tb = byId.get(b)!;
    return LEVEL_RANK[ta.level] - LEVEL_RANK[tb.level] || ta.sortOrder - tb.sortOrder;
  };
  const ready = [...selected].filter((id) => indegree.get(id) === 0).sort(compare);
  const ordered: string[] = [];
  while (ready.length) {
    const id = ready.shift()!;
    ordered.push(id);
    for (const d of dependents.get(id) ?? []) {
      indegree.set(d, indegree.get(d)! - 1);
      if (indegree.get(d) === 0) {
        ready.push(d);
        ready.sort(compare);
      }
    }
  }
  if (ordered.length !== selected.size) throw new Error("Konu ön koşullarında döngü var");

  return ordered.map((id, i) => {
    const t = byId.get(id)!;
    const a = assessment.get(id);
    const known = a?.isKnown ?? false;
    const hours = a?.selfLevel === 1 ? Math.max(1, Math.round(t.estimatedHours * 0.6)) : t.estimatedHours;
    return { topicId: id, position: i, status: known ? "atlandi" : "bekliyor", plannedHours: hours };
  });
}

/** Kalan saate ve haftalık saate göre yaklaşık bitiş süresi (hafta) */
export function estimateWeeks(
  plan: { status: string; plannedHours: number }[],
  weeklyHours: number,
): number {
  const remaining = plan.filter((p) => p.status !== "atlandi" && p.status !== "bitti").reduce((s, p) => s + p.plannedHours, 0);
  return Math.ceil(remaining / Math.max(1, weeklyHours));
}
