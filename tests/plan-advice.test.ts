import assert from "node:assert/strict";
import { test } from "node:test";
import { buildUserPrompt, PlanAdviceSchema, sanitizeAdvice } from "../src/lib/ai/plan-advice";

test("sanitizeAdvice: bilinmeyen ve tekrar eden konuları atar, görevleri sınırlar", () => {
  const out = sanitizeAdvice(
    {
      siralama: ["a", "x", "b", "a"],
      aciklama: "  tamam  ",
      ek_gorevler: [
        { baslik: "Bir", dakika: 7, not: "" },
        { baslik: "İki", dakika: 500, not: "n" },
        { baslik: " ", dakika: 30, not: "" },
        { baslik: "Dört", dakika: 40, not: "" },
        { baslik: "Beş", dakika: 40, not: "" },
      ],
    },
    new Set(["a", "b"]),
  );
  assert.deepEqual(out.siralama, ["a", "b"]);
  assert.equal(out.aciklama, "tamam");
  assert.deepEqual(out.ek_gorevler.map((g) => [g.baslik, g.dakika]), [["Bir", 15], ["İki", 180]]);
});

test("PlanAdviceSchema ve istem metni", () => {
  assert.ok(PlanAdviceSchema.safeParse({ siralama: [], aciklama: "", ek_gorevler: [] }).success);
  const prompt = buildUserPrompt({
    branchTitle: "Dal",
    goal: "Hedef",
    weeklyHours: 6,
    currentOrder: ["a"],
    topics: [{ id: "a", title: "A", level: "baslangic", hours: 3, optional: false, prerequisites: [], status: "bekliyor", selfLevel: 0 }],
    recentWeeks: [],
  });
  assert.match(prompt, /Haftalık çalışma saati: 6/);
  assert.match(prompt, /"id":"a"/);
});
