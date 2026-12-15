// Times of this story in minutes after the story's midnight (h * 60 + m, hours 1 to 12, so 60 to 779; a
// value may pass 780 in a "vor" round, the hour then wraps to 1). Pure, so text.ts can use it in Node: it
// imports numbers.ts directly, not the kit index. Lifted from stories/backwards/time.ts and grown by the
// minute words of this story: each language says a time its own way, never word for word.
import { trCase } from "../../kit/numbers.ts";

/** 1 to 12 for any whole hour (0 and 12 both give 12, 13 gives 1). */
export const wrapHour = (h: number): number => ((((h - 1) % 12) + 12) % 12) + 1;

/** The hour the short hand has passed last (1..12) and the minutes (0..59). */
export function parts(min: number): [h: number, m: number] {
  const m = ((min % 60) + 60) % 60;
  return [wrapHour(Math.floor((min - m) / 60)), m];
}

/** What a display or an option shows: 345 gives "5:45" (the same in both languages). */
export function disp(min: number): string {
  const [h, m] = parts(min);
  return `${h}:${String(m).padStart(2, "0")}`;
}

/**
 * German, Swiss norms: "3 Uhr", "Viertel nach 3", "halb 4", "Viertel vor 4", else "3 Uhr 20".
 * vor: a time before the full hour, "20 vor 4".
 */
export function wordsDe(min: number, vor = false): string {
  const [h, m] = parts(min);
  const h1 = wrapHour(h + 1);
  if (m === 0) return `${h} Uhr`;
  if (vor) return `${60 - m} vor ${h1}`;
  if (m === 15) return `Viertel nach ${h}`;
  if (m === 30) return `halb ${h1}`;
  if (m === 45) return `Viertel vor ${h1}`;
  return `${h} Uhr ${m}`;
}

/** The spoken Swiss form next to "3 Uhr 20": "20 nach 3", "5 vor halb 4", "5 nach halb 4", "20 vor 4". */
export function alsoDe(min: number): string | null {
  const [h, m] = parts(min);
  const h1 = wrapHour(h + 1);
  if (m === 5 || m === 10 || m === 20) return `${m} nach ${h}`;
  if (m === 25) return `5 vor halb ${h1}`;
  if (m === 35) return `5 nach halb ${h1}`;
  if (m === 40 || m === 50 || m === 55) return `${60 - m} vor ${h1}`;
  return null;
}

/**
 * Turkish norms: "saat 3", "3'ü çeyrek geçiyor", "3 buçuk", "4'e çeyrek var", "3'ü 20 geçiyor", else "3.35".
 * vor: "4'e 20 var".
 */
export function wordsTr(min: number, vor = false): string {
  const [h, m] = parts(min);
  const h1 = wrapHour(h + 1);
  if (m === 0) return `saat ${h}`;
  if (vor) return `${trCase(h1, "dat")} ${60 - m} var`;
  if (m === 15) return `${trCase(h, "acc")} çeyrek geçiyor`;
  if (m === 30) return `${h} buçuk`;
  if (m === 45) return `${trCase(h1, "dat")} çeyrek var`;
  if (m < 30) return `${trCase(h, "acc")} ${m} geçiyor`;
  return `${h}.${String(m).padStart(2, "0")}`;
}

/** The second Turkish form after a right pick: "4'e 25 var" for 3.35. */
export function alsoTr(min: number): string | null {
  const [h, m] = parts(min);
  if (m === 35 || m === 40 || m === 50 || m === 55) return `${trCase(wrapHour(h + 1), "dat")} ${60 - m} var`;
  return null;
}
