/**
 * Çalışma serisi ve ısı haritası. Saf fonksiyonlar; veritabanına dokunmaz.
 *
 * Kurallar:
 * - Bir gün "çalışılmış" sayılır: o gün en az bir görev tamamlandıysa ya da bir tekrar yapıldıysa.
 * - Seri yalnızca çalışma günlerinde (planda seçilen günler) bozulabilir; diğer günler nötrdür,
 *   ama o gün çalışılırsa seriye eklenir.
 * - İzin hakkı: her hafta (kullanıcının hafta başlangıcına göre) kaçırılan ilk çalışma günü seriyi bozmaz.
 * - Bugün henüz çalışılmadıysa seri bozulmuş sayılmaz (gün bitmedi).
 */
import { addDays, weekday, weekStartOf } from "@/lib/dates";

export type StreakResult = {
  /** Şu anki seri (çalışılan gün sayısı) */
  current: number;
  longest: number;
  /** Bugün çalışıldı mı */
  activeToday: boolean;
  /** Bu haftanın izin hakkı kullanıldı mı */
  freezeUsedThisWeek: boolean;
  /** Toplam çalışılan gün */
  activeDays: number;
};

export function computeStreak(active: Iterable<string>, studyDays: number[], today: string, weekStartsOn = 0): StreakResult {
  const days = new Set([...active].filter((d) => d <= today));
  const study = new Set(studyDays.length ? studyDays : [0, 1, 2, 3, 4, 5, 6]);
  const sorted = [...days].sort();
  const empty = { current: 0, longest: 0, activeToday: false, freezeUsedThisWeek: false, activeDays: 0 };
  if (!sorted.length) return empty;

  let run = 0;
  let longest = 0;
  const freezeUsed = new Set<string>();
  for (let d = sorted[0]; d <= today; d = addDays(d, 1)) {
    if (days.has(d)) {
      run++;
      longest = Math.max(longest, run);
    } else if (d !== today && study.has(weekday(d)) && run > 0) {
      const week = weekStartOf(d, weekStartsOn);
      if (freezeUsed.has(week)) run = 0;
      else freezeUsed.add(week);
    }
  }
  return {
    current: run,
    longest,
    activeToday: days.has(today),
    freezeUsedThisWeek: freezeUsed.has(weekStartOf(today, weekStartsOn)),
    activeDays: days.size,
  };
}

export type HeatCell = { date: string; minutes: number; level: 0 | 1 | 2 | 3 | 4; future: boolean };

/**
 * Isı haritası: son `weeks` haftanın günleri, sütunlar hafta (haftanın ilk günü üstte).
 * Seviye dakikaya göre: 0 yok, 1 <30, 2 <60, 3 <120, 4 120+.
 */
export function heatmap(minutesByDay: Map<string, number>, today: string, weeks = 18, weekStartsOn = 0): HeatCell[][] {
  const start = addDays(weekStartOf(today, weekStartsOn), -7 * (weeks - 1));
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, i) => {
      const date = addDays(start, w * 7 + i);
      const minutes = minutesByDay.get(date) ?? 0;
      const level = minutes <= 0 ? 0 : minutes < 30 ? 1 : minutes < 60 ? 2 : minutes < 120 ? 3 : 4;
      return { date, minutes, level, future: date > today } as HeatCell;
    }),
  );
}
