/** Tarih yardımcıları. Tüm tarihler "YYYY-MM-DD" metni olarak tutulur (saat dilimi: Türkiye). */

const TZ = "Europe/Istanbul";

export function todayIso(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(now);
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

/** Verilen tarihin haftasının pazartesisi */
export function weekStartOf(iso: string): string {
  return addDays(iso, -weekday(iso));
}

export const DAY_SHORT = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
export const DAY_LONG = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];

export function formatDay(iso: string): string {
  return new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" }).format(parse(iso));
}
