/**
 * Haftalık görev dağıtıcı: plandaki sıradaki alt adımları haftalık saate ve çalışma günlerine göre
 * günlere dağıtır. Saf fonksiyon; veritabanına dokunmaz.
 */
import { addDays, dayInWeek, weekday } from "@/lib/dates";

export type SchedulerTopic = {
  planTopicId: number;
  title: string;
  plannedHours: number;
  subtasks: string[];
  /** Zaten görev olarak oluşturulmuş alt adım sıraları */
  scheduledIndexes: number[];
};

export type CarriedTask = { id: string; estimatedMinutes: number };

export type NewTask = {
  planTopicId: number;
  subtaskIndex: number;
  title: string;
  estimatedMinutes: number;
  dueDate: string;
};

/**
 * Bir alt adımın süresi: konunun planlanan saati alt adımlara eşit bölünür, kişinin temposuyla
 * (gerçek süre / tahmini süre) çarpılır, 15 dk'ya yuvarlanır.
 */
export function subtaskMinutes(t: Pick<SchedulerTopic, "plannedHours" | "subtasks">, pace = 1): number {
  const raw = ((t.plannedHours * 60) / Math.max(1, t.subtasks.length)) * pace;
  return Math.max(15, Math.round(raw / 15) * 15);
}

/**
 * @param weekStart Haftanın ilk günü (pazartesi ya da pazar)
 * @param fromDate  Bu tarihten önceki günlere görev konmaz (bugün)
 * @returns yeni görevler ve taşınan görevlerin yeni günleri
 */
export function scheduleWeek(opts: {
  weekStart: string;
  fromDate: string;
  weeklyHours: number;
  studyDays: number[];
  topics: SchedulerTopic[];
  carried: CarriedTask[];
  /** Kişinin temposu (bkz. paceFactor); verilmezse 1 */
  pace?: number;
}): { newTasks: NewTask[]; carried: { id: string; dueDate: string }[] } {
  const days = opts.studyDays
    .map((d) => dayInWeek(opts.weekStart, d))
    .filter((d) => d >= opts.fromDate)
    .sort();
  if (days.length === 0) return { newTasks: [], carried: [] };

  const dailyCap = (opts.weeklyHours * 60) / Math.max(1, opts.studyDays.length);
  const load = new Map(days.map((d) => [d, 0]));
  const place = (minutes: number): string => {
    // İlk boş yeri olan güne koy; hepsi doluysa en az yüklü güne
    const free = days.find((d) => load.get(d)! + minutes <= dailyCap + 1e-9);
    const day = free ?? days.reduce((a, b) => (load.get(a)! <= load.get(b)! ? a : b));
    load.set(day, load.get(day)! + minutes);
    return day;
  };

  const carried = opts.carried.map((c) => ({ id: c.id, dueDate: place(c.estimatedMinutes) }));
  let budget = dailyCap * days.length - opts.carried.reduce((s, c) => s + c.estimatedMinutes, 0);

  const newTasks: NewTask[] = [];
  outer: for (const t of opts.topics) {
    const minutes = subtaskMinutes(t, opts.pace ?? 1);
    for (let i = 0; i < t.subtasks.length; i++) {
      if (t.scheduledIndexes.includes(i)) continue;
      // Bütçe bittiyse dur (ama hafta tamamen boş kalmasın diye en az bir görev ekle)
      if (budget < minutes && (newTasks.length > 0 || carried.length > 0)) break outer;
      newTasks.push({ planTopicId: t.planTopicId, subtaskIndex: i, title: t.subtasks[i], estimatedMinutes: minutes, dueDate: place(minutes) });
      budget -= minutes;
    }
  }
  return { newTasks, carried };
}

/** Ertelenen görevin yeni günü: bir sonraki çalışma günü */
export function nextStudyDay(from: string, studyDays: number[]): string {
  for (let i = 1; i <= 7; i++) {
    const d = addDays(from, i);
    if (studyDays.includes(weekday(d))) return d;
  }
  return addDays(from, 1);
}

/** Haftalık kontrol önerisi */
export function weeklyAdvice(done: number, total: number, weeklyHours: number): { text: string; suggestedHours?: number } {
  if (total === 0) return { text: "Bu hafta görev yoktu." };
  const ratio = done / total;
  if (ratio >= 0.9)
    return { text: "Harika bir hafta! Tempo sana uyuyor; istersen haftalık süreyi biraz artırabilirsin.", suggestedHours: weeklyHours + 2 };
  if (ratio >= 0.6) return { text: "İyi gidiyorsun. Kalan görevler gelecek haftanın başına taşınacak." };
  return {
    text: "Bu hafta plan biraz ağır geldi. Haftalık süreyi azaltmak planı daha gerçekçi yapar.",
    suggestedHours: Math.max(1, Math.round(weeklyHours * 0.75)),
  };
}

/** Tempo hesabı için en az kaç ölçülmüş görev gerekir */
export const PACE_MIN_SAMPLES = 3;

/**
 * Kişinin temposu: sayaçla ölçülen görevlerde gerçek süre / tahmini süre.
 * Son 20 ölçüm kullanılır, 0.5 ile 2 arasında tutulur, 0.05'e yuvarlanır.
 * Yeterli ölçüm yoksa 1 (tahmin olduğu gibi kalır).
 */
export function paceFactor(samples: { estimatedMinutes: number; actualMinutes: number }[]): { pace: number; samples: number } {
  const recent = samples.filter((s) => s.estimatedMinutes > 0 && s.actualMinutes > 0).slice(-20);
  if (recent.length < PACE_MIN_SAMPLES) return { pace: 1, samples: recent.length };
  const est = recent.reduce((a, s) => a + s.estimatedMinutes, 0);
  const act = recent.reduce((a, s) => a + s.actualMinutes, 0);
  const pace = Math.min(2, Math.max(0.5, Math.round((act / est) * 20) / 20));
  return { pace, samples: recent.length };
}

/** Tempoyu insanca anlatır */
export function paceText(pace: number): string {
  const pct = Math.round(Math.abs(pace - 1) * 100);
  if (pct < 5) return "Görevleri tahmini sürede bitiriyorsun.";
  return pace > 1
    ? `Görevleri tahminden %${pct} daha uzun sürede bitiriyorsun; yeni görevlerin süresi buna göre uzatıldı.`
    : `Görevleri tahminden %${pct} daha kısa sürede bitiriyorsun; yeni görevlerin süresi buna göre kısaltıldı.`;
}
