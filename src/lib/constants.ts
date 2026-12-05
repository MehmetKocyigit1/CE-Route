/** Veritabanı enum değerleri. İstemci tarafında da kullanılabilsin diye ayrı dosyada. */
export const POPULARITY = ["cok-populer", "populer", "yukselen", "nis"] as const;
export const LEVELS = ["baslangic", "orta", "ileri"] as const;
export const RESOURCE_TYPES = ["dokuman", "video", "kurs", "kitap", "pratik"] as const;
export const GOALS = ["temel", "is-hazir", "derinlesme"] as const;
export const PLAN_STATUS = ["aktif", "arsiv"] as const;
export const PLAN_TOPIC_STATUS = ["bekliyor", "devam", "bitti", "atlandi"] as const;
export const TASK_STATUS = ["yapilacak", "tamam", "ertelendi"] as const;
export const TASK_SOURCE = ["plan", "kullanici", "yz"] as const;
export const AI_PROVIDERS = ["anthropic", "openai"] as const;
export const REVIEW_STATUS = ["aktif", "kalici"] as const;
