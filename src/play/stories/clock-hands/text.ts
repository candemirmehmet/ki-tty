// The words of "Der kleine und der grosse Zeiger" / "Akrep ile yelkovan". Every line is a draft for the
// native check (ADR-0015), so every line is marked NEW. Each language says a time its own way: German looks
// ahead ("halb vier" is 3:30), Turkish names the hour passed ("üç buçuk"). No time is translated word for word.
import { mod } from "../../kit/clock-math.ts";
import { count } from "../../kit/numbers.ts";
import type { Bi } from "../../kit/types.ts";

// ---------------------------------------------------------------------------------------------------
// Time words. A time is minutes on the 12 hour dial, unwrapped (12:00 is stored as 720, 12:30 as 750).

/** The hour the short hand has passed, 1..12. */
export function hour12(v: number): number {
  return Math.floor(mod(v, 720) / 60) || 12;
}
/** The next number on the dial (12 wraps to 1). */
export function nextHour(h: number): number {
  return (h % 12) + 1;
}
export function isHalf(v: number): boolean {
  return mod(v, 60) === 30;
}

const WORD_DE = ["", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"] as const;
const WORD_TR = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz", "on", "on bir", "on iki"] as const;
export type TrTimeCase = "nom" | "loc" | "dat" | "acc" | "abl";
// The Turkish hour words with their case endings, written out (style guide: words, never digits with a suffix).
const TR_CASE: Readonly<Record<Exclude<TrTimeCase, "nom">, readonly string[]>> = {
  loc: ["", "birde", "ikide", "üçte", "dörtte", "beşte", "altıda", "yedide", "sekizde", "dokuzda", "onda", "on birde", "on ikide"],
  dat: ["", "bire", "ikiye", "üçe", "dörde", "beşe", "altıya", "yediye", "sekize", "dokuza", "ona", "on bire", "on ikiye"],
  acc: ["", "biri", "ikiyi", "üçü", "dördü", "beşi", "altıyı", "yediyi", "sekizi", "dokuzu", "onu", "on biri", "on ikiyi"],
  abl: ["", "birden", "ikiden", "üçten", "dörtten", "beşten", "altıdan", "yediden", "sekizden", "dokuzdan", "ondan", "on birden", "on ikiden"],
};
const BUCUK: Readonly<Record<TrTimeCase, string>> = { nom: "buçuk", loc: "buçukta", dat: "buçuğa", acc: "buçuğu", abl: "buçuktan" };

/** A Turkish hour word in a case: trWord(5, "dat") is "beşe". */
export function trWord(h: number, c: TrTimeCase = "nom"): string {
  return c === "nom" ? WORD_TR[h] : TR_CASE[c][h];
}
/** German: "drei Uhr", "ein Uhr", or "halb vier" for 3:30. */
export function deTime(v: number): string {
  const h = hour12(v);
  if (isHalf(v)) return `halb ${WORD_DE[nextHour(h)]}`;
  return h === 1 ? "ein Uhr" : `${WORD_DE[h]} Uhr`;
}
/** Turkish without "saat": "dörde", "dört buçuğa". 12:30 is "on iki buçuk" (open question: "saat yarım"). */
export function trBare(v: number, c: TrTimeCase = "nom"): string {
  const h = hour12(v);
  return isHalf(v) ? `${WORD_TR[h]} ${BUCUK[c]}` : trWord(h, c);
}
/** Turkish: "saat üç", "saat üçte", or "üç buçuk", "üç buçukta" for 3:30. */
export function trTime(v: number, c: TrTimeCase = "nom"): string {
  return isHalf(v) ? trBare(v, c) : `saat ${trWord(hour12(v), c)}`;
}
/** The time in words, in both languages. */
export function timeWords(v: number): Bi {
  return { de: deTime(v), tr: trTime(v) };
}
/** First letter upper case. */
export function Cap(s: string): string {
  return s.charAt(0).toLocaleUpperCase("tr-TR") + s.slice(1);
}
function CapDe(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Where the hands stand at t, as a sentence. */
function deWhere(t: number): string {
  const h = hour12(t);
  return isHalf(t) ? `Dann steht der kleine Zeiger halb auf dem Weg zur ${nextHour(h)}.` : `Dann steht der kleine Zeiger auf der ${h} und der grosse oben bei der 12.`;
}
function trWhere(t: number): string {
  const h = hour12(t);
  return isHalf(t) ? `O zaman akrep ${trWord(h, "acc")} geçmiş, ${trWord(nextHour(h), "dat")} yarı yoldadır.` : `O zaman akrep ${trWord(h, "loc")}, yelkovan yukarıda on ikidedir.`;
}

const RUNDE = { de: ["Runde", "Runden"], tr: "tur" } as const;
const STUNDE = { de: ["Stunde", "Stunden"], tr: "saat" } as const;

export const T = {
  title: { de: "Der kleine und der grosse Zeiger", tr: "Akrep ile yelkovan" }, // NEW
  intro: { de: "Miau! Opas Kuckucksuhr ist stehen geblieben. Sie hat zwei Zeiger. Wir lernen sie kennen und stellen die Uhr wieder richtig.", tr: "Miyav! Dedenin guguklu saati durmuş. İki ibresi var. Onları tanıyalım ve saati yeniden doğru ayarlayalım." }, // NEW
  hintIntro: { de: "Klick auf Los geht's.", tr: "Hadi başlayalım düğmesine tıkla." }, // NEW
  helpIntro: { de: "Heute lernen wir Opas Uhr kennen. Klick auf Los geht's, dann fangen wir an.", tr: "Bugün dedenin saatini tanıyoruz. Hadi başlayalım düğmesine tıkla, sonra başlıyoruz." }, // NEW

  // Labels for a screen reader. clockFace, watchFace, exClock and valueText are the engineer's (the face needs a name). NEW
  clockFace: { de: "Opas Kuckucksuhr", tr: "Dedenin guguklu saati" }, // NEW
  watchFace: { de: "Opas Armbanduhr", tr: "Dedenin kol saati" }, // NEW
  exClock: { de: "Die Uhr", tr: "Saat" }, // NEW
  valueText: (v: number): Bi => timeWords(v), // NEW
  handShort: { de: "kurzer Zeiger", tr: "kısa ibre" }, // NEW
  handLong: { de: "langer Zeiger", tr: "uzun ibre" }, // NEW
  knob: { de: "Knopf am grossen Zeiger, zum Drehen", tr: "Yelkovanın ucundaki düğme, çevirmek için" }, // NEW
  numberAria: (n: number): Bi => ({ de: `${n}: der grosse Zeiger läuft bis hierhin`, tr: `${n}: yelkovan buraya kadar gider` }), // NEW num-ok: a dial number, no noun
  roundBtn: { de: "Eine Runde", tr: "Bir tur" }, // NEW
  roundBtnAria: { de: "Eine Runde: Der grosse Zeiger dreht einmal ganz herum", tr: "Bir tur: Yelkovan bir tam tur atar" }, // NEW
  // The click way back once she is past the target (the engineer's; the button shows only then).
  backBtn: { de: "Zurück drehen", tr: "Geri çevir" }, // NEW
  backBtnAria: { de: "Zurück drehen: Der grosse Zeiger dreht eine Runde zurück", tr: "Geri çevir: Yelkovan bir tur geri döner" }, // NEW
  cuckoo: { de: "Kuckuck", tr: "Guguk" }, // NEW
  beadsLabel: { de: "Runden", tr: "Turlar" }, // NEW
  beadsAria: (n: number): Bi => count(n, RUNDE), // NEW

  // Name cards
  cardShortTitle: { de: "der kleine Zeiger", tr: "akrep" }, // NEW
  cardShortSub: { de: "Stundenzeiger", tr: "saati gösterir" }, // NEW
  cardLongTitle: { de: "der grosse Zeiger", tr: "yelkovan" }, // NEW
  cardLongSub: { de: "Minutenzeiger", tr: "dakikaları gösterir" }, // NEW

  // names
  namesDo: { de: "Schau die zwei Zeiger an. Tipp zuerst auf den kurzen Zeiger.", tr: "İki ibreye bak. Önce kısa ibreye dokun." }, // NEW
  hintShort: { de: "Tipp auf den kurzen Zeiger.", tr: "Kısa ibreye dokun." }, // NEW
  helpShort: { de: "Auf der Uhr sind zwei Zeiger. Einer ist kurz und reicht nur bis zu den Zahlen. Tipp auf ihn.", tr: "Saatte iki ibre var. Biri kısa, sadece sayılara kadar uzanır. Ona dokun." }, // NEW
  nameShort: { de: "Das ist der kleine Zeiger. Er zeigt die Stunden, darum heisst er auch Stundenzeiger.", tr: "Bu akrep. Kısacıktır, ucu bir akrebin kuyruğu gibi kıvrık. Akrep saati gösterir." }, // NEW
  longDo: { de: "Jetzt tipp auf den langen Zeiger.", tr: "Şimdi uzun ibreye dokun." }, // NEW
  hintLong: { de: "Tipp auf den langen Zeiger.", tr: "Uzun ibreye dokun." }, // NEW
  helpLong: { de: "Der lange Zeiger reicht bis ganz an den Rand, zu den kleinen Strichen. Tipp auf ihn.", tr: "Uzun ibre ta kenardaki küçük çizgilere kadar uzanır. Ona dokun." }, // NEW
  nameLong: { de: "Das ist der grosse Zeiger. Er reicht bis zu den Strichen am Rand, und jeder Strich ist eine Minute. Darum heisst er auch Minutenzeiger.", tr: "Bu yelkovan. Uzundur, kenardaki çizgilere kadar uzanır. Her çizgi bir dakikadır. Yelkovan dakikaları gösterir." }, // NEW
  wrongWantShort: { de: "Das ist der lange Zeiger, den lernen wir gleich kennen. Tipp zuerst auf den kurzen.", tr: "Bu uzun ibre, onu birazdan tanıyacağız. Önce kısa ibreye dokun." }, // NEW
  wrongWantLong: { de: "Das ist wieder der kleine Zeiger. Der grosse ist der lange, er reicht bis an den Rand.", tr: "Bu yine akrep. Yelkovan uzun olandır, kenara kadar uzanır." }, // NEW
  askShort: { de: "Tipp auf den Stundenzeiger.", tr: "Akrebe dokun." }, // NEW
  askLong: { de: "Tipp auf den Minutenzeiger.", tr: "Yelkovana dokun." }, // NEW
  hintAskShort: { de: "Tipp auf den Stundenzeiger.", tr: "Akrebe dokun." }, // NEW
  hintAskLong: { de: "Tipp auf den Minutenzeiger.", tr: "Yelkovana dokun." }, // NEW
  helpAsk: { de: "Der Stundenzeiger ist der kleine, kurze. Der Minutenzeiger ist der grosse, lange. Rechts siehst du die beiden Karten.", tr: "Akrep kısa olan ibredir. Yelkovan uzun olandır. Sağda iki kartı görüyorsun." }, // NEW
  askWrongShort: { de: "Das ist der lange Zeiger, der Minutenzeiger. Der Stundenzeiger ist der kurze.", tr: "Bu uzun ibre, yelkovan. Akrep kısa olandır." }, // NEW
  askWrongLong: { de: "Das ist der kurze Zeiger, der Stundenzeiger. Der Minutenzeiger ist der lange.", tr: "Bu kısa ibre, akrep. Yelkovan uzun olandır." }, // NEW
  askRight: { de: "Genau!", tr: "Evet!" }, // NEW
  namesDone: { de: "Du kennst beide Zeiger. Klick auf Weiter, dann drehen wir.", tr: "İki ibreyi de tanıyorsun. Devam'a tıkla, sonra çevirelim." }, // NEW
  hintNamesDone: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
  helpNamesDone: { de: "Du kennst jetzt den kleinen und den grossen Zeiger. Klick auf Weiter.", tr: "Artık akrebi ve yelkovanı tanıyorsun. Devam'a tıkla." }, // NEW

  // turn
  turnDo: { de: "Zieh den grossen Zeiger einmal rundherum, bis er wieder bei der 12 ist. Schau dabei auf den kleinen.", tr: "Yelkovanı bir tam tur çevir, yine on ikiye gelene kadar. Bu sırada akrebe bak." }, // NEW num-ok: a dial number
  hintTurn: { de: "Zieh den grossen Zeiger rundherum bis zur 12. Oder tipp auf eine Zahl.", tr: "Yelkovanı on ikiye kadar çevir. Ya da bir sayıya dokun." }, // NEW num-ok: a dial number
  helpTurn: { de: "Fass den grossen Zeiger am runden Knopf an und zieh ihn im Kreis, bis er wieder bei der 12 ist. Oder tipp auf eine Zahl, dann läuft er bis dorthin. Der kleine geht von selbst mit.", tr: "Yelkovanı ucundaki yuvarlak düğmeden tut ve daire çizerek yine on ikiye kadar çevir. Ya da bir sayıya dokun, yelkovan oraya kadar gider. Akrep kendiliğinden gelir." }, // NEW num-ok: a dial number
  turnOne: { de: "Kuckuck! Eine Runde vom grossen Zeiger. Der kleine ist nur von der 3 zur 4 gekrochen: Jetzt ist es vier Uhr.", tr: "Guguk! Yelkovan bir tam tur attı. Akrep ise sadece üçten dörde gitti: Saat dört." }, // NEW num-ok: dial numbers
  turnAgain: { de: "Dreh noch einmal rundherum. Wohin geht der kleine Zeiger jetzt?", tr: "Bir tur daha çevir. Akrep şimdi nereye gidecek?" }, // NEW
  turnTwo: { de: "Wieder eine Runde, wieder eine Zahl weiter: fünf Uhr. Eine Runde vom grossen Zeiger dauert eine Stunde.", tr: "Yine bir tur, yine bir sayı ileri: saat beş. Yelkovanın bir turu bir saat sürer." }, // NEW
  speed: { de: "Der kleine Zeiger kriecht langsam wie eine Schnecke. Der grosse rennt schnell rundherum.", tr: "Akrep, karttaki akrep gibi ağır ağır yürür. Yelkovan, rüzgârdaki fırıldak gibi hızlı döner." }, // NEW
  hintTurnDone: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
  helpTurnDone: { de: "Die Uhr ist gestellt. Schau sie noch einmal an, dann klick auf Weiter.", tr: "Saat ayarlandı. Ona bir daha bak, sonra Devam'a tıkla." }, // NEW
  turnForward: { de: "Die Uhr dreht in diese Richtung: von der 12 zur 1, zur 2, zur 3. Schau auf den Pfeil.", tr: "Saat bu yönde döner: on ikiden bire, ikiye, üçe. Oka bak." }, // NEW num-ok: dial numbers
  shortFollows: { de: "Dreh am grossen Zeiger. Der kleine geht von selbst mit.", tr: "Yelkovanı çevir. Akrep kendiliğinden gelir." }, // NEW

  // hours
  hoursAsk: { de: "Opas Armbanduhr zeigt acht Uhr, die Kuckucksuhr fünf Uhr. Wie viele Runden braucht der grosse Zeiger? Wähl zuerst eine Zahl.", tr: "Dedenin kol saati sekizi gösteriyor, guguklu saat beşi. Yelkovan kaç tur atmalı? Önce bir sayı seç." }, // NEW
  yourGuess: { de: "Dein Tipp", tr: "Tahminin" }, // NEW
  hintPredict: { de: "Wähl eine Zahl.", tr: "Bir sayı seç." }, // NEW
  helpPredict: { de: "Der kleine Zeiger steht auf der 5 und soll zur 8. Jede Runde vom grossen Zeiger bringt ihn eine Zahl weiter. Klick auf eine Zahl.", tr: "Akrep beşte duruyor ve sekize gitmeli. Yelkovanın her turu onu bir sayı ileri götürür. Bir sayıya tıkla." }, // NEW num-ok: dial numbers
  predicted: (x: number): Bi => ({ de: `Du sagst ${x}. Prüfen wir es: Tipp auf Eine Runde, bis der kleine Zeiger auf der 8 steht.`, tr: `${x} dedin. Hadi kontrol edelim: Akrep sekize gelene kadar Bir tur düğmesine dokun.` }), // NEW num-ok: x stands alone, 8 is a dial number
  hintHours: { de: "Tipp auf Eine Runde, bis der kleine Zeiger auf der 8 steht.", tr: "Akrep sekize gelene kadar Bir tur düğmesine dokun." }, // NEW num-ok: a dial number
  helpHours: { de: "Jedes Tippen auf Eine Runde dreht den grossen Zeiger einmal ganz herum, und eine Kugel hängt an der Schnur. Du kannst ihn auch selbst ziehen.", tr: "Bir tur düğmesine her dokunuşta yelkovan bir tam tur atar ve ipe bir boncuk takılır. Onu kendin de çevirebilirsin." }, // NEW
  hoursRight: { de: "Drei Runden, drei Stunden, genau wie du gesagt hast! Von fünf Uhr bis acht Uhr.", tr: "Üç tur, üç saat, tam dediğin gibi! Saat beşten saat sekize." }, // NEW
  hoursOther: (x: number): Bi => ({ de: `Du hast ${x} gesagt. Es sind drei Runden: von der 5 zur 6, zur 7, zur 8.`, tr: `${x} dedin. Üç tur oldu: beşten altıya, yediye, sekize.` }), // NEW num-ok: x stands alone, dial numbers
  hoursIdea: { de: "Für jede Stunde dreht der grosse Zeiger einmal rundherum.", tr: "Her saat için yelkovan bir tam tur atar." }, // NEW

  // claim
  claim: { de: "Jetzt lese ich die Uhr! Der grosse Zeiger zeigt auf die 12. Also ist es zwölf Uhr!", tr: "Şimdi saati ben okuyorum! Yelkovan on ikiyi gösteriyor. Demek ki saat on iki!" }, // NEW num-ok: a dial number
  claimQ: { de: "Habe ich recht?", tr: "Haklı mıyım?" }, // NEW
  btnAgree: { de: "Stimmt", tr: "Doğru" }, // NEW
  btnOther: { de: "Ich lese es anders", tr: "Ben başka okuyorum" }, // NEW
  hintJudge: { de: "Habe ich recht? Klick auf deine Antwort.", tr: "Haklı mıyım? Cevabına tıkla." }, // NEW
  helpJudge: { de: "Ich habe auf den grossen Zeiger geschaut. Er zeigt auf die 12. Klick auf Stimmt, oder auf Ich lese es anders.", tr: "Yelkovana baktım. On ikiyi gösteriyor. Doğru'ya ya da Ben başka okuyorum'a tıkla." }, // NEW num-ok: a dial number
  agreeGentle: { de: "Prüfen wir es mit dem Kuckuck. Tipp auf den Zeiger, der die Stunden zeigt.", tr: "Gugukla kontrol edelim. Saati gösteren ibreye dokun." }, // NEW
  otherAsk: { de: "Wie liest du sie? Tipp auf den Zeiger, der die Stunden zeigt.", tr: "Sen nasıl okuyorsun? Saati gösteren ibreye dokun." }, // NEW
  hintTapHour: { de: "Tipp auf den Zeiger, der die Stunden zeigt.", tr: "Saati gösteren ibreye dokun." }, // NEW
  helpTapHour: { de: "Der Stundenzeiger ist der kleine, kurze Zeiger. Tipp auf ihn, dann ruft der Kuckuck die Stunde.", tr: "Saati gösteren ibre kısa olan akreptir. Ona dokun, guguk kuşu saati söylesin." }, // NEW
  tapLongInClaim: { de: "Das ist der grosse Zeiger. Oben bei der 12 heisst: genau, eine volle Stunde. Die Stunde zeigt der kleine Zeiger.", tr: "Bu yelkovan. Yukarıda on ikide olması saatin tam olduğunu söyler. Saati akrep gösterir." }, // NEW num-ok: a dial number
  claimFix: { de: "Achtmal Kuckuck: Es ist acht Uhr! Ich habe den falschen Zeiger gelesen.", tr: "Sekiz kere guguk: Saat sekiz! Yanlış ibreyi okumuşum." }, // NEW
  readRule: { de: "Zuerst schaue ich auf den kleinen Zeiger: Er sagt die Stunde. Steht der grosse oben bei der 12, ist es genau acht Uhr.", tr: "Önce akrebe bakarım: Saati o söyler. Yelkovan yukarıda on ikideyse, saat tam sekizdir." }, // NEW num-ok: a dial number
  hintClaimDone: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
  helpClaimDone: { de: "Zuerst der kleine Zeiger, dann der grosse. Klick auf Weiter.", tr: "Önce akrep, sonra yelkovan. Devam'a tıkla." }, // NEW

  // half
  halfDo: { de: "Oma bringt um halb vier einen Kuchen. Dreh den grossen Zeiger von der 12 bis zur 6: eine halbe Runde.", tr: "Babaanne üç buçukta pasta getirecek. Yelkovanı on ikiden altıya çevir: yarım tur." }, // NEW num-ok: dial numbers
  hintHalf: { de: "Dreh den grossen Zeiger bis zur 6. Oder tipp auf die 6.", tr: "Yelkovanı altıya kadar çevir. Ya da 6 sayısına dokun." }, // NEW num-ok: a dial number
  helpHalf: { de: "Fass den grossen Zeiger am Knopf an und zieh ihn bis unten zur 6. Oder tipp auf die 6. Schau dann, wo der kleine Zeiger steht.", tr: "Yelkovanı düğmesinden tut ve aşağıda altıya kadar çevir. Ya da 6 sayısına dokun. Sonra akrebin nerede durduğuna bak." }, // NEW num-ok: a dial number
  halfLook: { de: "Schau: Der halbe Kreis ist bunt, eine halbe Stunde ist vorbei. Und der kleine Zeiger steht jetzt zwischen der 3 und der 4.", tr: "Bak: Dairenin yarısı renkli, yarım saat geçti. Akrep de şimdi üç ile dört arasında duruyor." }, // NEW num-ok: dial numbers
  halfName: { de: "Er ist schon halb auf dem Weg zur 4. Darum sagen wir: halb vier.", tr: "Akrep üçü geçti, dörde yarı yolda. Buna üç buçuk deriz." }, // NEW num-ok: a dial number
  halfSet: { de: "Jetzt du: Stell die Uhr auf halb sechs.", tr: "Şimdi sen: Saati beş buçuğa ayarla." }, // NEW
  hintHalfSet: { de: "Stell die Uhr auf halb sechs.", tr: "Saati beş buçuğa ayarla." }, // NEW
  helpHalfSet: { de: "Bei halb sechs steht der kleine Zeiger halb auf dem Weg zur 6, und der grosse unten bei der 6. Tipp auf Eine Runde oder zieh den grossen Zeiger, bis es so weit ist.", tr: "Beş buçukta akrep beşi geçmiş, altıya yarı yoldadır. Yelkovan da aşağıda, altıdadır. Bir tur düğmesine dokun ya da yelkovanı bu olana kadar çevir." }, // NEW num-ok: dial numbers
  halfSetDone: { de: "Halb sechs! Der kleine Zeiger steht genau zwischen der 5 und der 6.", tr: "Beş buçuk! Akrep tam beş ile altı arasında." }, // NEW num-ok: dial numbers
  // Turkish "Saat şimdi" takes the bare time ("Saat şimdi altı buçuk"), so cur goes in without a second "saat".
  stopBack: (cur: number, t: number): Bi => ({ de: `Die Uhr zeigt jetzt ${deTime(cur)}. Wir wollen ${deTime(t)}: ${deWhere(t)} Dreh zurück.`, tr: `Saat şimdi ${trBare(cur)}. Hedef ${trTime(t)}: ${trWhere(t)} Geri çevir.` }), // NEW
  // Said in Turkish only (the Turkish slip reads "beş buçuk" as half way to five); the German text stays for parity.
  stopOn: (cur: number, t: number): Bi => ({ de: `Die Uhr zeigt jetzt ${deTime(cur)}. Wir wollen ${deTime(t)}: ${deWhere(t)} Dreh weiter.`, tr: `Saat şimdi ${trBare(cur)}. Hedef ${trTime(t)}: ${trWhere(t)} Çevirmeye devam et.` }), // NEW

  // why
  whyAsk: { de: "Warum steht der kleine Zeiger bei halb sechs zwischen zwei Zahlen? Wähl einen Grund.", tr: "Beş buçukta akrep neden iki sayının arasında duruyor? Bir sebep seç." }, // NEW
  whyA: { de: "Der grosse ist halb herum, der kleine halb weiter.", tr: "Yelkovan yarım tur attı, akrep de yarım yol gitti." }, // NEW
  whyB: { de: "Der kleine springt gleich zur nächsten Zahl.", tr: "Akrep birazdan bir sonraki sayıya zıplayacak." }, // NEW
  whyC: { de: "Der kleine Zeiger zeigt die Minuten.", tr: "Akrep dakikaları gösterir." }, // NEW
  whyGentleB: { de: "Schau die bunten Stücke an: Der kleine Zeiger ist Stück für Stück mitgegangen, ganz langsam. Wähl noch einmal.", tr: "Renkli parçalara bak: Akrep parça parça, ağır ağır ilerledi. Bir daha seç." }, // NEW
  whyGentleC: { de: "Die Minuten zeigt der lange Zeiger, der Minutenzeiger. Der kleine zeigt die Stunde, und von dieser Stunde ist erst die Hälfte vorbei. Wähl noch einmal.", tr: "Dakikaları uzun ibre, yelkovan gösterir. Akrep saati gösterir ve bu saatin daha yarısı geçti. Bir daha seç." }, // NEW
  whyRight: { de: "Schnurr! Eine halbe Runde vom grossen Zeiger, ein halber Weg vom kleinen. Der halbe Kreis und das halbe Stück haben dieselbe Farbe.", tr: "Mır mır! Yelkovandan yarım tur, akrepten yarım yol. Yarım daire ile yarım parça aynı renkte." }, // NEW
  hintWhy: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru sebebe tıkla." }, // NEW
  helpWhy: { de: "Schau auf die Uhr: den halben bunten Kreis und das halbe bunte Stück beim kleinen Zeiger. Lies die Karten und klick auf den Grund, der für dich stimmt.", tr: "Saate bak: yarım renkli daireye ve akrebin yanındaki yarım renkli parçaya. Kartları oku ve sana göre doğru olan sebebe tıkla." }, // NEW

  // idea
  idea: { de: "Der kleine Zeiger sagt die Stunde. Der grosse oben bei der 12: genau vier Uhr. Der grosse unten bei der 6: halb fünf.", tr: "Akrep saati söyler. Yelkovan yukarıda on ikide: saat dört. Yelkovan aşağıda altıda: dört buçuk." }, // NEW num-ok: dial numbers
  useful: { de: "Das hilft im Leben: Du weisst, wann die Schule beginnt, wann Papa heimkommt und wann Oma mit dem Kuchen kommt.", tr: "Bu hayatta işe yarar: Okulun ne zaman başladığını, babanın eve ne zaman geldiğini ve babaannenin pastayla ne zaman geldiğini bilirsin." }, // NEW
  capFull: { de: "vier Uhr", tr: "saat dört" }, // NEW
  capHalf: { de: "halb fünf", tr: "dört buçuk" }, // NEW
  hintIdea: { de: "Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpIdea: { de: "Du weisst jetzt: Der kleine Zeiger sagt die Stunde, der grosse sagt genau oder halb. Klick auf Noch ein Beispiel, dann lesen wir Uhren mit Papa, Mama und Oma. Oder klick auf Jetzt üben.", tr: "Artık biliyorsun: Akrep saati söyler, yelkovan tam mı buçuk mu olduğunu. Bir örnek daha'ya tıkla, babayla, anneyle ve babaanneyle saat okuyalım. Ya da Şimdi dene'ye tıkla." }, // NEW
  exMore: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  toIdea: { de: "Zurück zur Uhr", tr: "Saate geri dön" }, // NEW
  exPrev: { de: "Beispiel davor", tr: "Önceki örnek" }, // NEW

  // examples
  exPapa: { de: "Papa kommt heim, wenn die Kuckucksuhr so steht. Wie spät ist es? Klick auf eine Zeit.", tr: "Guguklu saat böyleyken baba eve geliyor. Saat kaç? Bir cevaba tıkla." }, // NEW
  exMama: { de: "Mama giesst die Blumen, wenn die Uhr so steht. Wie spät ist es?", tr: "Saat böyleyken anne çiçekleri suluyor. Saat kaç?" }, // NEW
  exOma: { de: "Oma geht in den Garten, wenn die Uhr so steht. Wie spät ist es?", tr: "Saat böyleyken babaanne bahçeye çıkıyor. Saat kaç?" }, // NEW
  exHelp: { de: "Schau zuerst auf den kleinen Zeiger: Wo steht er? Dann auf den grossen: oben bei der 12 oder unten bei der 6? Klick dann auf eine Zeit.", tr: "Önce akrebe bak: Nerede duruyor? Sonra yelkovana: yukarıda on ikide mi, aşağıda altıda mı? Sonra bir cevaba tıkla." }, // NEW num-ok: dial numbers
  hintEx: { de: "Klick auf eine Zeit.", tr: "Bir cevaba tıkla." }, // NEW: the hint under an example (the same words as hintPRead)
  exRight: (t: number): Bi => ({ de: `Genau, ${deTime(t)}!`, tr: `Evet, ${trTime(t)}!` }), // NEW
  missLong: { de: "Diese Zahl zeigt der grosse Zeiger. Die Stunde sagt der kleine: Schau, wo er steht.", tr: "Bu sayıyı yelkovan gösteriyor. Saati akrep söyler: Nerede durduğuna bak." }, // NEW
  missHalf: (pick: number, shown: number): Bi => ({ de: `Bei ${deTime(pick)} steht der kleine Zeiger zwischen der ${hour12(pick)} und der ${nextHour(hour12(pick))}. Hier steht er zwischen der ${hour12(shown)} und der ${nextHour(hour12(shown))}.`, tr: `${Cap(trTime(pick, "loc"))} akrep ${hour12(pick)} ile ${nextHour(hour12(pick))} arasında olur. Burada ${hour12(shown)} ile ${nextHour(hour12(shown))} arasında.` }), // NEW num-ok: dial numbers
  missFull: (pick: number): Bi => ({ de: `Bei ${deTime(pick)} steht der grosse Zeiger oben bei der 12. Hier steht er unten bei der 6.`, tr: `${Cap(trTime(pick, "loc"))} yelkovan yukarıda, on ikide olur. Burada aşağıda, altıda.` }), // NEW num-ok: dial numbers
  missHalfForFull: (pick: number): Bi => ({ de: `Bei ${deTime(pick)} steht der grosse Zeiger unten bei der 6. Hier steht er oben bei der 12.`, tr: `${Cap(trTime(pick, "loc"))} yelkovan aşağıda, altıda olur. Burada yukarıda, on ikide.` }), // NEW num-ok: dial numbers
  helpExDone: { de: "Fertig, gut gemacht! Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bitti, aferin! Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpExDoneLast: { de: "Fertig, gut gemacht! Jetzt kannst du üben. Klick auf Jetzt üben.", tr: "Bitti, aferin! Şimdi alıştırma yapabilirsin. Şimdi dene'ye tıkla." }, // NEW

  // practice
  pSetScene: (t: number): Bi => ({ de: `Die Kuckucksuhr zeigt eine neue Zeit. Stell sie auf ${deTime(t)}.`, tr: `Guguklu saat yeni bir zaman gösteriyor. Onu ${trBare(t, "dat")} ayarla.` }), // NEW
  hintPSet: (t: number): Bi => ({ de: `Stell die Uhr auf ${deTime(t)}.`, tr: `Saati ${trBare(t, "dat")} ayarla.` }), // NEW
  helpPSet: { de: "Schau zuerst, wo der kleine Zeiger am Ende stehen soll: auf einer Zahl oder halb dazwischen. Dann tipp auf Eine Runde oder dreh den grossen Zeiger, bis es stimmt. Jede Runde ist eine Stunde.", tr: "Önce akrebin sonunda nerede duracağını düşün: bir sayının üstünde mi, iki sayının ortasında mı? Sonra Bir tur düğmesine dokun ya da yelkovanı uygun olana kadar çevir. Her tur bir saattir." }, // NEW
  pSetDone: (t: number): Bi => ({ de: `${CapDe(deTime(t))}! Genau eingestellt.`, tr: `${Cap(trTime(t))}! Tam ayarladın.` }), // NEW
  pWrap: { de: "Nach der 12 kommt wieder die 1. Die Uhr fängt von vorne an.", tr: "On ikiden sonra yine bir gelir. Saat baştan başlar." }, // NEW num-ok: dial numbers
  pRead: { de: "Wie spät ist es? Klick auf eine Zeit.", tr: "Saat kaç? Bir cevaba tıkla." }, // NEW
  pReadClose: { de: "Hier stehen die zwei Zeiger nah beieinander. Welcher ist der kleine? Wie spät ist es?", tr: "Burada iki ibre birbirine çok yakın. Hangisi akrep? Saat kaç?" }, // NEW
  hintPRead: { de: "Klick auf eine Zeit.", tr: "Bir cevaba tıkla." }, // NEW
  helpPRead: { de: "Zuerst der kleine Zeiger: Auf welcher Zahl steht er, oder zwischen welchen? Dann der grosse: oben bei der 12 oder unten bei der 6? Klick dann auf eine Zeit.", tr: "Önce akrep: Hangi sayıda ya da hangi iki sayının arasında duruyor? Sonra yelkovan: yukarıda on ikide mi, aşağıda altıda mı? Sonra bir cevaba tıkla." }, // NEW num-ok: dial numbers
  pTurnsAsk: (a: number, t: number): Bi => ({ de: `Von ${deTime(a)} bis ${deTime(t)}: Wie oft dreht der grosse Zeiger rundherum? Wähl eine Zahl.`, tr: `${Cap(trTime(a, "abl"))} ${trTime(t, "dat")} kadar yelkovan kaç tur atar? Bir sayı seç.` }), // NEW
  pTurnsGo: (x: number): Bi => ({ de: `Du sagst ${x}. Tipp auf Eine Runde und schau, wie viele Kugeln es werden.`, tr: `${x} dedin. Bir tur düğmesine dokun ve kaç boncuk olacağına bak.` }), // NEW num-ok: x stands alone
  hintPTurns: (t: number): Bi => ({ de: `Tipp auf Eine Runde, bis es ${deTime(t)} ist.`, tr: `Saat ${trBare(t)} olana kadar Bir tur düğmesine dokun.` }), // NEW
  helpPTurns: { de: "Jede Stunde ist eine Runde vom grossen Zeiger. Zähl, wie viele Zahlen der kleine Zeiger weitergehen muss. Dann klick auf eine Zahl und prüf es mit Eine Runde.", tr: "Her saat yelkovanın bir turudur. Akrebin kaç sayı ilerlemesi gerektiğini say. Sonra bir sayıya tıkla ve Bir tur düğmesiyle kontrol et." }, // NEW
  pTurnsDone: (k: number): Bi => ({ de: `${count(k, RUNDE).de}, ${count(k, STUNDE).de}. Genau wie du gesagt hast!`, tr: `${k} tur, ${k} saat. Tam dediğin gibi!` }), // NEW
  pTurnsOther: (x: number, k: number): Bi => ({ de: `Du hast ${x} gesagt. Es sind ${count(k, RUNDE).de}: eine Runde für jede Stunde.`, tr: `${x} dedin. ${k} tur oldu: her saat için bir tur.` }), // NEW num-ok: x stands alone, k is 2 to 5
  pNextDo: { de: "Noch eine Aufgabe? Klick auf Nochmal. Oder klick auf Steiler.", tr: "Bir soru daha? Bir daha'ya tıkla. Ya da Daha zor'a tıkla." }, // NEW
  hintPDone: { de: "Klick auf Nochmal.", tr: "Bir daha'ya tıkla." }, // NEW
  helpPDone: { de: "Fertig, gut gemacht! Klick auf Nochmal. Oder probier Steiler.", tr: "Bitti, aferin! Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW
} as const;
