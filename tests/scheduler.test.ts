import assert from "node:assert/strict";
import { test } from "node:test";
import { nextStudyDay, scheduleWeek, subtaskMinutes } from "../src/lib/scheduler";

const topic = (id: number, hours: number, n: number, scheduled: number[] = []) => ({
  planTopicId: id, title: `T${id}`, plannedHours: hours, subtasks: Array.from({ length: n }, (_, i) => `t${id}-${i}`), scheduledIndexes: scheduled,
});

test("alt adım süresi 15 dakikaya yuvarlanır", () => {
  assert.equal(subtaskMinutes({ plannedHours: 10, subtasks: ["a", "b", "c"] }), 195);
});

test("haftalık bütçe kadar görev eklenir ve sadece çalışma günlerine dağıtılır", () => {
  // 2025-12-01 pazartesi; 5 gün, haftada 5 saat → günde 60 dk
  const r = scheduleWeek({
    weekStart: "2025-12-01", fromDate: "2025-12-01", weeklyHours: 5, studyDays: [0, 1, 2, 3, 4],
    topics: [topic(1, 4, 4), topic(2, 4, 4)], carried: [],
  });
  assert.equal(r.newTasks.reduce((s, t) => s + t.estimatedMinutes, 0), 300);
  assert.ok(r.newTasks.every((t) => t.dueDate >= "2025-12-01" && t.dueDate <= "2025-12-05"));
  assert.deepEqual(r.newTasks.map((t) => t.title).slice(0, 2), ["t1-0", "t1-1"]);
});

test("zaten planlanmış alt adımlar tekrar eklenmez, geçmiş günlere görev konmaz", () => {
  const r = scheduleWeek({
    weekStart: "2025-12-01", fromDate: "2025-12-04", weeklyHours: 10, studyDays: [0, 1, 2, 3, 4],
    topics: [topic(1, 4, 4, [0, 1])], carried: [],
  });
  assert.deepEqual(r.newTasks.map((t) => t.subtaskIndex), [2, 3]);
  assert.ok(r.newTasks.every((t) => t.dueDate >= "2025-12-04"));
});

test("taşınan görevler bütçeden düşer", () => {
  const r = scheduleWeek({
    weekStart: "2025-12-01", fromDate: "2025-12-01", weeklyHours: 2, studyDays: [0, 2],
    topics: [topic(1, 4, 4)], carried: [{ id: "x", estimatedMinutes: 60 }],
  });
  assert.equal(r.carried[0].dueDate, "2025-12-01");
  assert.equal(r.newTasks.length, 1);
});

test("sonraki çalışma günü", () => {
  assert.equal(nextStudyDay("2025-12-05", [0, 2]), "2025-12-08");
});

import { paceFactor } from "../src/lib/scheduler";

test("tempo: en az 3 ölçüm yoksa 1", () => {
  assert.deepEqual(paceFactor([{ estimatedMinutes: 30, actualMinutes: 60 }]), { pace: 1, samples: 1 });
});

test("tempo: gerçek / tahmini, 0.5-2 arasında", () => {
  const s = (e: number, a: number) => ({ estimatedMinutes: e, actualMinutes: a });
  assert.equal(paceFactor([s(60, 72), s(60, 72), s(60, 72)]).pace, 1.2);
  assert.equal(paceFactor([s(30, 300), s(30, 300), s(30, 300)]).pace, 2);
});

test("tempo yeni görev süresini değiştirir", () => {
  assert.equal(subtaskMinutes({ plannedHours: 4, subtasks: ["a", "b", "c", "d"] }, 1.25), 75);
});
