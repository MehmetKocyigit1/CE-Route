import { z } from "zod";

/** Yapay zekânın döndürmesi gereken yapı (iki sağlayıcıda da aynı) */
export const PlanAdviceSchema = z.object({
  siralama: z.array(z.string()).describe("Plana alınacak konu kimliklerinin yeni sırası; yalnızca verilen listedeki kimlikler"),
  aciklama: z.string().describe("Değişikliklerin kısa, sade Türkçe gerekçesi (en fazla 5 cümle)"),
  ek_gorevler: z
    .array(
      z.object({
        baslik: z.string().describe("Bu haftaya eklenecek kısa görev başlığı"),
        dakika: z.number().int().describe("Tahmini süre, dakika (15-180)"),
        not: z.string().describe("Neden bu görev; boş olabilir"),
      }),
    )
    .describe("En fazla 3 küçük ek görev; gerek yoksa boş liste"),
});
export type PlanAdvice = z.infer<typeof PlanAdviceSchema>;

export type AdviceTopic = {
  id: string;
  title: string;
  level: string;
  hours: number;
  optional: boolean;
  prerequisites: string[];
  /** Plandaysa durumu, değilse null */
  status: string | null;
  /** Kullanıcının öz değerlendirmesi (0-3) varsa */
  selfLevel: number | null;
};

export type AdviceInput = {
  branchTitle: string;
  goal: string;
  weeklyHours: number;
  currentOrder: string[];
  topics: AdviceTopic[];
  /** Son haftalık kontrollerin kısa özeti */
  recentWeeks: string[];
  userNote?: string;
};

export const SYSTEM_PROMPT = `Sen CE-Route adlı bir öğrenme planı sitesinin plan düzenleyicisisin.
Kullanıcının bir daldaki kişisel yol haritasını, sabit konu listesi içinde kalarak iyileştirirsin.
Kurallar:
- Yalnızca verilen konu kimliklerini kullan; yeni konu uydurma.
- Bir konu, ön koşullarından sonra gelmeli (ön koşul "bitti" ise sorun yok).
- Durumu "bitti" olan konuları sıralamada tut ama yerlerini değiştirmene gerek yok.
- Kullanıcının zaten iyi bildiği (öz değerlendirme 3) ve isteğe bağlı konuları çıkarabilirsin; çıkardığın konu planda "atlandı" olur.
- Hedefe ve haftalık saate uygun, gerçekçi bir sıra öner.
- Ek görevler küçük ve somut olsun (ör. bir alıştırma, kısa bir tekrar); en fazla 3 tane.
- Açıklamayı sade Türkçe, kısa yaz.`;

export function buildUserPrompt(input: AdviceInput): string {
  return [
    `Dal: ${input.branchTitle}`,
    `Hedef: ${input.goal}`,
    `Haftalık çalışma saati: ${input.weeklyHours}`,
    `Şu anki sıra: ${input.currentOrder.join(", ")}`,
    input.recentWeeks.length ? `Son haftalar:\n${input.recentWeeks.join("\n")}` : "Henüz haftalık kontrol yok.",
    input.userNote ? `Kullanıcının isteği: ${input.userNote}` : "",
    "Dalın tüm konuları (JSON):",
    JSON.stringify(input.topics),
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** Gelen öneriyi güvenli sınırlara çeker */
export function sanitizeAdvice(advice: PlanAdvice, validIds: Set<string>): PlanAdvice {
  const seen = new Set<string>();
  const siralama = advice.siralama.filter((id) => validIds.has(id) && !seen.has(id) && seen.add(id));
  return {
    siralama,
    aciklama: advice.aciklama.trim().slice(0, 1200),
    ek_gorevler: advice.ek_gorevler.slice(0, 3).map((g) => ({
      baslik: g.baslik.trim().slice(0, 200),
      dakika: Math.min(180, Math.max(15, Math.round(g.dakika / 15) * 15)),
      not: g.not.trim().slice(0, 500),
    })).filter((g) => g.baslik.length > 0),
  };
}
