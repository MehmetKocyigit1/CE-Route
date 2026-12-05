/**
 * Tarih yardımcıları. Tüm tarihler "YYYY-MM-DD" metni olarak tutulur.
 * "Bugün" kullanıcının saat dilimine, hafta başlangıcı kullanıcının seçtiği güne göre hesaplanır (Profil ayarı).
 */

export const DEFAULT_TZ = "Europe/Istanbul";

/** Kullanıcının saat dilimi ve haftanın başladığı gün (0 = Pazartesi ... 6 = Pazar) */
export type Clock = { timezone: string; weekStartsOn: number };
export const DEFAULT_CLOCK: Clock = { timezone: DEFAULT_TZ, weekStartsOn: 0 };

/** Seçilebilen hafta başlangıçları */
export const WEEK_STARTS = [0, 6] as const;

export function isValidTimezone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en-CA", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function todayIso(now = new Date(), timezone = DEFAULT_TZ): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(now);
}

/** Kullanıcının saatine göre bugün */
export function today(clock: Clock = DEFAULT_CLOCK, now = new Date()): string {
  return todayIso(now, clock.timezone);
}

function parse(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

function fmt(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  const d = parse(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return fmt(d);
}

/** Haftanın günü: 0 = Pazartesi ... 6 = Pazar */
export function weekday(iso: string): number {
  return (parse(iso).getUTCDay() + 6) % 7;
}

/** Verilen tarihin haftasının ilk günü (varsayılan pazartesi; `weekStartsOn` = 6 ise pazar) */
export function weekStartOf(iso: string, weekStartsOn = 0): string {
  return addDays(iso, -((weekday(iso) - weekStartsOn + 7) % 7));
}

/** Haftanın içinde verilen gün numarasının (0 = Pzt) tarihi */
export function dayInWeek(weekStart: string, day: number): string {
  return addDays(weekStart, (day - weekday(weekStart) + 7) % 7);
}

/** Gün numaralarını haftanın başlangıcına göre sıralar (ör. pazar başlıyorsa 6, 0, 1, ...) */
export function orderedDays(weekStartsOn = 0): number[] {
  return Array.from({ length: 7 }, (_, i) => (weekStartsOn + i) % 7);
}

export const DAY_SHORT = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
export const DAY_LONG = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];

export function formatDay(iso: string): string {
  return new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" }).format(parse(iso));
}
