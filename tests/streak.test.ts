import assert from "node:assert/strict";
import { test } from "node:test";
import { computeStreak, heatmap } from "../src/lib/streak";

// 2026-11-30 pazartesi
const weekdays = [0, 1, 2, 3, 4];

test("art arda çalışılan günler seri olur, bugün çalışılmadıysa seri bozulmaz", () => {
  const r = computeStreak(["2026-11-30", "2026-12-01", "2026-12-02"], weekdays, "2026-12-03");
  assert.equal(r.current, 3);
  assert.equal(r.activeToday, false);
});

test("çalışma günü olmayan günler seriyi bozmaz", () => {
  // Cuma, (Cmt-Paz boş), Pazartesi
  const r = computeStreak(["2026-12-04", "2026-12-07"], weekdays, "2026-12-07");
  assert.equal(r.current, 2);
  assert.equal(r.freezeUsedThisWeek, false);
});

test("haftada kaçırılan ilk çalışma günü izin hakkıyla geçer, ikincisi seriyi bozar", () => {
  const one = computeStreak(["2026-11-30", "2026-12-02", "2026-12-03"], weekdays, "2026-12-03");
  assert.equal(one.current, 3);
  assert.equal(one.freezeUsedThisWeek, true);
  const two = computeStreak(["2026-11-30", "2026-12-03", "2026-12-04"], weekdays, "2026-12-04");
  assert.equal(two.current, 2);
  assert.equal(two.longest, 2);
});

test("izin hakkı her hafta yenilenir", () => {
  // 1. hafta Salı kaçtı, 2. hafta Salı kaçtı: ikisi de izinle geçer
  const days = ["2026-11-30", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-07", "2026-12-09"];
  assert.equal(computeStreak(days, weekdays, "2026-12-09").current, 6);
});

test("hiç çalışma yoksa seri 0", () => {
  assert.deepEqual(computeStreak([], weekdays, "2026-12-09"), { current: 0, longest: 0, activeToday: false, freezeUsedThisWeek: false, activeDays: 0 });
});

test("ısı haritası haftalara bölünür, gelecek günler işaretlenir", () => {
  const h = heatmap(new Map([["2026-12-02", 45]]), "2026-12-03", 2);
  assert.equal(h.length, 2);
  assert.equal(h[1][0].date, "2026-11-30");
  assert.equal(h[1][2].level, 2);
  assert.equal(h[1][4].future, true);
});
