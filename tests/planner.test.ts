import assert from "node:assert/strict";
import { test } from "node:test";
import { buildPlan, decideKnown, type PlannerTopic } from "../src/lib/planner";

const t = (id: string, level: PlannerTopic["level"], prerequisites: string[] = [], extra: Partial<PlannerTopic> = {}): PlannerTopic => ({
  id, level, estimatedHours: 10, isOptional: false, sortOrder: 0, prerequisites, ...extra,
});

test("ön koşullar her zaman önce gelir", () => {
  const topics = [t("c", "baslangic", ["b"], { sortOrder: 0 }), t("b", "orta", ["a"], { sortOrder: 1 }), t("a", "ileri", [], { sortOrder: 2 })];
  const plan = buildPlan(topics, "is-hazir", new Map());
  assert.deepEqual(plan.map((p) => p.topicId), ["a", "b", "c"]);
});

test("temel hedefte ileri ve isteğe bağlı konular girmez, ama gereken ön koşul girer", () => {
  const topics = [t("a", "ileri"), t("b", "baslangic", ["a"]), t("x", "ileri"), t("o", "orta", [], { isOptional: true })];
  const ids = buildPlan(topics, "temel", new Map()).map((p) => p.topicId);
  assert.deepEqual(ids.sort(), ["a", "b"]);
});

test("bilinen konu atlanır, 'biraz' bilinenin süresi kısalır", () => {
  const topics = [t("a", "baslangic"), t("b", "baslangic")];
  const plan = buildPlan(topics, "temel", new Map([
    ["a", { selfLevel: 2 as const, isKnown: true }],
    ["b", { selfLevel: 1 as const, isKnown: false }],
  ]));
  assert.equal(plan[0].status, "atlandi");
  assert.equal(plan[1].plannedHours, 6);
});

test("kontrol sorusu kuralları", () => {
  assert.equal(decideKnown(1), false);
  assert.equal(decideKnown(2, { correct: 1, total: 2 }), false);
  assert.equal(decideKnown(2, { correct: 2, total: 2 }), true);
  assert.equal(decideKnown(3, { correct: 1, total: 2 }), true);
  assert.equal(decideKnown(2), true);
});
