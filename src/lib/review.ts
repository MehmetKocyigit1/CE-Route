/**
 * Aralıklı tekrar kuralları (Leitner kutusu benzeri, Anki'nin basit hâli). Saf fonksiyonlar.
 *
 * - Konu bitince ilk tekrar 1 gün sonra.
 * - Soruların hepsi doğruysa bir sonraki aralığa geçilir: 1 → 3 → 7 → 21 → 60 gün.
 * - Son aralık da doğru geçilirse konu "kalıcı" olur, artık sorulmaz.
 * - Bir soru bile yanlışsa başa dönülür: 1 gün sonra yeniden sorulur.
 */
import { addDays } from "@/lib/dates";

export const REVIEW_INTERVALS = [1, 3, 7, 21, 60] as const;

export function firstReviewDate(doneOn: string): string {
  return addDays(doneOn, REVIEW_INTERVALS[0]);
}

export function nextReview(step: number, allCorrect: boolean, today: string): { step: number; dueDate: string; retired: boolean } {
  if (!allCorrect) return { step: 0, dueDate: addDays(today, REVIEW_INTERVALS[0]), retired: false };
  const next = step + 1;
  if (next >= REVIEW_INTERVALS.length) return { step: next, dueDate: today, retired: true };
  return { step: next, dueDate: addDays(today, REVIEW_INTERVALS[next]), retired: false };
}

/** Sunucuda puanlama: seçilen şıklar soru sırasıyla gelir */
export function scoreAnswers(correctIndexes: number[], answers: number[]): { correct: number; total: number; perQuestion: boolean[] } {
  const perQuestion = correctIndexes.map((c, i) => answers[i] === c);
  return { correct: perQuestion.filter(Boolean).length, total: correctIndexes.length, perQuestion };
}
