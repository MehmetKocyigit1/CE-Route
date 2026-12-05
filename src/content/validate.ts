import type { BranchContent, BranchSummary } from "./types";

/** İçerik dosyalarındaki hataları bulur: tekrar eden konu, olmayan ön koşul, döngü, yanlış soru. */
export function validateContent(branches: BranchSummary[], contents: BranchContent[]): string[] {
  const errors: string[] = [];
  const branchIds = new Set(branches.map((b) => b.id));
  for (const c of contents) {
    if (!branchIds.has(c.branchId)) errors.push(`${c.branchId}: catalog.ts içinde böyle bir dal yok`);
    const slugs = new Set<string>();
    for (const t of c.topics) {
      if (slugs.has(t.slug)) errors.push(`${c.branchId}.${t.slug}: konu iki kez tanımlı`);
      slugs.add(t.slug);
      if (t.estimatedHours <= 0) errors.push(`${c.branchId}.${t.slug}: süre 0'dan büyük olmalı`);
      if (t.subtasks.length === 0) errors.push(`${c.branchId}.${t.slug}: en az bir alt adım gerekli`);
      for (const q of t.questions) {
        if (q.correctIndex < 0 || q.correctIndex >= q.options.length)
          errors.push(`${c.branchId}.${t.slug}: soru doğru cevap sırası geçersiz`);
      }
    }
    for (const t of c.topics) {
      for (const p of t.prerequisites ?? []) {
        if (!slugs.has(p)) errors.push(`${c.branchId}.${t.slug}: ön koşul '${p}' bulunamadı`);
      }
    }
    // Döngü kontrolü
    const graph = new Map(c.topics.map((t) => [t.slug, t.prerequisites ?? []]));
    const state = new Map<string, 1 | 2>();
    const visit = (s: string, path: string[]): void => {
      if (state.get(s) === 2) return;
      if (state.get(s) === 1) {
        errors.push(`${c.branchId}: ön koşul döngüsü ${[...path, s].join(" → ")}`);
        return;
      }
      state.set(s, 1);
      for (const p of graph.get(s) ?? []) visit(p, [...path, s]);
      state.set(s, 2);
    };
    for (const s of graph.keys()) visit(s, []);
  }
  return errors;
}
