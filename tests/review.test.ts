import assert from "node:assert/strict";
import { test } from "node:test";
import { firstReviewDate, nextReview, scoreAnswers } from "../src/lib/review";

test("ilk tekrar konu bittikten 1 gün sonra", () => {
  assert.equal(firstReviewDate("2026-12-05"), "2026-12-06");
});

test("hepsi doğruysa aralık büyür: 1 → 3 → 7 → 21 → 60 → kalıcı", () => {
  let step = 0;
  const gaps: number[] = [];
  for (let i = 0; i < 4; i++) {
    const r = nextReview(step, true, "2026-01-01");
    gaps.push((Date.parse(r.dueDate) - Date.parse("2026-01-01")) / 86400000);
    step = r.step;
  }
  assert.deepEqual(gaps, [3, 7, 21, 60]);
  assert.equal(nextReview(step, true, "2026-01-01").retired, true);
});

test("bir yanlış varsa başa döner, yarın sorulur", () => {
  assert.deepEqual(nextReview(3, false, "2026-01-01"), { step: 0, dueDate: "2026-01-02", retired: false });
});

test("puanlama soru sırasına göre", () => {
  assert.deepEqual(scoreAnswers([1, 2], [1, 0]), { correct: 1, total: 2, perQuestion: [true, false] });
});
