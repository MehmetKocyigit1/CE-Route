import assert from "node:assert/strict";
import { test } from "node:test";
import { dayInWeek, isValidTimezone, orderedDays, todayIso, weekStartOf } from "../src/lib/dates";
import { scheduleWeek } from "../src/lib/scheduler";

test("hafta başlangıcı: pazartesi ve pazar", () => {
  // 2026-12-05 cumartesi
  assert.equal(weekStartOf("2026-12-05"), "2026-11-30");
  assert.equal(weekStartOf("2026-12-05", 6), "2026-11-29");
  // Pazar günü: pazartesi başlayan haftada önceki pazartesi, pazar başlayan haftada kendisi
  assert.equal(weekStartOf("2026-12-06"), "2026-11-30");
  assert.equal(weekStartOf("2026-12-06", 6), "2026-12-06");
});

test("haftanın içindeki gün", () => {
  assert.equal(dayInWeek("2026-11-30", 0), "2026-11-30");
  assert.equal(dayInWeek("2026-11-29", 0), "2026-11-30"); // pazar başlayan haftanın pazartesisi
  assert.equal(dayInWeek("2026-11-29", 6), "2026-11-29");
  assert.deepEqual(orderedDays(6), [6, 0, 1, 2, 3, 4, 5]);
});

test("saat dilimine göre bugün", () => {
  const now = new Date("2026-12-05T22:30:00Z");
  assert.equal(todayIso(now, "Europe/Istanbul"), "2026-12-06");
  assert.equal(todayIso(now, "America/New_York"), "2026-12-05");
  assert.equal(isValidTimezone("Europe/Berlin"), true);
  assert.equal(isValidTimezone("Mars/Olympus"), false);
});

test("pazar başlayan haftada görevler doğru günlere dağılır", () => {
  const r = scheduleWeek({
    weekStart: "2026-11-29",
    fromDate: "2026-11-29",
    weeklyHours: 3,
    studyDays: [6, 0, 2],
    topics: [{ planTopicId: 1, title: "Konu", plannedHours: 3, subtasks: ["a", "b", "c"], scheduledIndexes: [] }],
    carried: [],
  });
  assert.deepEqual(r.newTasks.map((t) => t.dueDate), ["2026-11-29", "2026-11-30", "2026-12-02"]);
});
