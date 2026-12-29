// Dates and the month and weekday names. Pure: no React, so a story's text.ts imports it directly
// ("../../kit/calendar-math.ts"). Weeks start on Monday (index 0) in both languages.
import { at } from "./at.ts";
import type { Bi } from "./types.ts";

interface YMD {
  readonly y: number;
  /** 1..12 */
  readonly m: number;
  readonly d: number;
}

/** Month m (1 to 12) of MONTHS, checked. */
export const monthAt = (m: number): { readonly long: Bi; readonly short: Bi } => at(MONTHS, m - 1, "month");

// The dated form, capitalised ('14 Mart'). Inside a Turkish sentence a story lowers it with
// toLocaleLowerCase("tr-TR") and builds every case ending in its own text.ts. NEW (drafts for the native check).
export const MONTHS: readonly { readonly long: Bi; readonly short: Bi }[] = [
  { long: { de: "Januar", tr: "Ocak" }, short: { de: "Jan", tr: "Oca" } }, // NEW
  { long: { de: "Februar", tr: "Şubat" }, short: { de: "Feb", tr: "Şub" } }, // NEW
  { long: { de: "März", tr: "Mart" }, short: { de: "Mär", tr: "Mar" } }, // NEW
  { long: { de: "April", tr: "Nisan" }, short: { de: "Apr", tr: "Nis" } }, // NEW
  { long: { de: "Mai", tr: "Mayıs" }, short: { de: "Mai", tr: "May" } }, // NEW
  { long: { de: "Juni", tr: "Haziran" }, short: { de: "Jun", tr: "Haz" } }, // NEW
  { long: { de: "Juli", tr: "Temmuz" }, short: { de: "Jul", tr: "Tem" } }, // NEW
  { long: { de: "August", tr: "Ağustos" }, short: { de: "Aug", tr: "Ağu" } }, // NEW
  { long: { de: "September", tr: "Eylül" }, short: { de: "Sep", tr: "Eyl" } }, // NEW
  { long: { de: "Oktober", tr: "Ekim" }, short: { de: "Okt", tr: "Eki" } }, // NEW
  { long: { de: "November", tr: "Kasım" }, short: { de: "Nov", tr: "Kas" } }, // NEW
  { long: { de: "Dezember", tr: "Aralık" }, short: { de: "Dez", tr: "Ara" } }, // NEW
];

export const WEEKDAYS: readonly { readonly long: Bi; readonly short: Bi }[] = [
  { long: { de: "Montag", tr: "Pazartesi" }, short: { de: "Mo", tr: "Pzt" } }, // NEW
  { long: { de: "Dienstag", tr: "Salı" }, short: { de: "Di", tr: "Sal" } }, // NEW
  { long: { de: "Mittwoch", tr: "Çarşamba" }, short: { de: "Mi", tr: "Çar" } }, // NEW
  { long: { de: "Donnerstag", tr: "Perşembe" }, short: { de: "Do", tr: "Per" } }, // NEW
  { long: { de: "Freitag", tr: "Cuma" }, short: { de: "Fr", tr: "Cum" } }, // NEW
  { long: { de: "Samstag", tr: "Cumartesi" }, short: { de: "Sa", tr: "Cmt" } }, // NEW
  { long: { de: "Sonntag", tr: "Pazar" }, short: { de: "So", tr: "Paz" } }, // NEW
];

/** The full Gregorian rule: every 4th year, except every 100th, except every 400th. */
function isLeap(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

export function daysIn(m: number, y: number): number {
  return m === 2 ? (isLeap(y) ? 29 : 28) : [4, 6, 9, 11].includes(m) ? 30 : 31;
}

const utc = (date: YMD) => Date.UTC(date.y, date.m - 1, date.d);

/** 0 = Monday ... 6 = Sunday. */
function weekdayOf(date: YMD): number {
  return (new Date(utc(date)).getUTCDay() + 6) % 7;
}

export function addDays(date: YMD, n: number): YMD {
  const t = new Date(utc(date) + n * 86_400_000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}

/** One month as week rows, Monday first: r is the week row (0..), c the weekday column. */
export function monthLayout(y: number, m: number): { readonly weeks: number; readonly cells: readonly { readonly d: number; readonly r: number; readonly c: number }[] } {
  const first = weekdayOf({ y, m, d: 1 });
  const n = daysIn(m, y);
  const cells = Array.from({ length: n }, (_, i) => ({ d: i + 1, r: Math.floor((first + i) / 7), c: (first + i) % 7 }));
  return { weeks: Math.ceil((first + n) / 7), cells };
}

/** Every day from `from` to `to` (both in) on a 7 column strip, Monday first, across month ends. */
export function spanLayout(from: YMD, to: YMD): { readonly rows: number; readonly cells: readonly (YMD & { readonly r: number; readonly c: number })[] } {
  const first = weekdayOf(from);
  const days = Math.max(0, Math.round((utc(to) - utc(from)) / 86_400_000) + 1);
  const cells = Array.from({ length: days }, (_, i) => ({ ...addDays(from, i), r: Math.floor((first + i) / 7), c: (first + i) % 7 }));
  return { rows: Math.ceil((first + days) / 7), cells };
}
