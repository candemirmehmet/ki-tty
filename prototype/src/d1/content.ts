// Text for the D1 design page. Every child-facing line is reused from the docs or the prototype,
// with its source next to it. The one new line is marked "NEW, not reviewed".
import { t, type Lang } from "../text";
import type { Mood } from "./cats";

export type L = Record<Lang, string>;

export const ui = {
  replay: t.replay, // docs/content/v1-threads.md section 2: Nochmal hören / Tekrar dinle
  calm: t.calm, // prototype/src/text.ts: Ruhig / Sakin (prototype line, not reviewed)
  draft: { de: "Entwurf", tr: "Taslak" }, // plan 0001 and task 0015: "Entwurf / Taslak"
  langGroup: "Sprache / Dil", // prototype/src/App.tsx, label of the language toggle
  settings: { de: "Einstellungen", tr: "Ayarlar" }, // NEW, not reviewed (label of the settings button)
} satisfies Record<string, L | string>;

// One line per mood, in the order the "next line" button walks through them.
export const LINES: { mood: Mood; text: L }[] = [
  // v1-threads.md 3.1 M1-W, Start
  { mood: "curious", text: { de: "Tauschen, schauen, prüfen. Wo bleibt es gleich?", tr: "Değiştir, bak, kontrol et. Nerede aynı kalıyor?" } },
  // v1-threads.md 3.1 M1-W, Gentle
  { mood: "thinking", text: { de: "Hmm, schau auf das Ergebnis vor und nach dem Tauschen.", tr: "Hmm, değiştirmeden önceki ve sonraki sonuca bak." } },
  // prototype/src/text.ts s7Empty (story 7)
  { mood: "confused", text: t.s7Empty },
  // v1-threads.md 3.1 M1-W, Right
  { mood: "happy", text: { de: "Plus und mal bleiben gleich. Minus nicht.", tr: "Artı ve kere aynı kalıyor. Eksi kalmıyor." } },
  // style-guide.md C2, Praising the thinking
  { mood: "proud", text: { de: "Du hast genau hingeschaut!", tr: "Çok iyi baktın!" } },
  // style-guide.md C2, Goodbye (sleepy)
  { mood: "sleepy", text: { de: "Ich bin ein bisschen müde. Bis bald!", tr: "Biraz uykum geldi. Görüşürüz!" } },
];

// v1-threads.md 3.1 M1-W, task card
export const CARD: L = {
  de: "Drei Karten: 8 + 5, 8 × 5 und 8 − 5. Jede Karte hat einen Tausch-Knopf. Klick ihn an: Die Zahlen tauschen den Platz. Bei welchen Karten bleibt das Ergebnis gleich?",
  tr: "Üç kart var: 8 + 5, 8 × 5 ve 8 − 5. Her kartta bir değiştirme düğmesi var. Tıklayınca sayılar yer değiştiriyor. Hangi kartlarda sonuç aynı kalıyor?",
};

// v1-threads.md 3.1 M1-W: the three cards (MULTI) and the two why options (one choice)
export const MULTI = ["8 + 5", "8 × 5", "8 − 5"];
export const WHY: L[] = [
  { de: "Bei plus und mal sind es dieselben Dinge, nur anders herum gezählt.", tr: "Artıda ve kerede aynı şeyler var, sadece tersten sayılıyor." },
  { de: "Tauschen ändert nie etwas. Das war doch bei den Äpfeln so.", tr: "Yer değiştirmek hiçbir şeyi değiştirmez. Elmalarda öyleydi." },
];
