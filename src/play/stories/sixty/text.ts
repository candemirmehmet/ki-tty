// Story: why 60? Three hands, 60 seconds in a minute, 60 minutes in an hour, and the trick: 60 shares fairly
// into 2, 3, 4, 5, 6, 10 and 12 parts, KI-tty's clock of 100 does not share into 3. Every line is a NEW draft
// for the owner (ADR-0015). [CHECK] with the family: "saniye ibresi", "pul" for the tokens, "Sıra değişsin",
// "eineinhalb Stunden". Each language says a time its own way (halb vier, üç buçuk, 15.30 Uhr).
import { at, must, variants } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { count, trCase } from "../../kit/numbers.ts";

const MIN = { de: ["Minute", "Minuten"], tr: "dakika" } as const;
/** Whole rounds in the hours practice, as words for the recording. */
const RUNDEN_DE: Readonly<Record<number, string>> = { 1: "eine ganze Runde", 2: "zwei ganze Runden", 3: "drei ganze Runden" };
/** The share board's turns in order; the last person of a round gets the rest without a turn. */
const TURNS: readonly Pid[] = ["papa", "mama", "dede"];

/** Who plays: the family, then her and KI-tty (practice with five and six). */
export type Pid = "papa" | "mama" | "dede" | "babaanne" | "du" | "kitty";
export const NAME_DE: Readonly<Record<Pid, string>> = { papa: "Papa", mama: "Mama", dede: "Opa", babaanne: "Oma", du: "dich", kitty: "mich" };
export const NAME_TR: Readonly<Record<Pid, string>> = { papa: "baba", mama: "anne", dede: "dede", babaanne: "babaanne", du: "sen", kitty: "ben" };
const NAME_TR_CAP: Readonly<Record<Pid, string>> = { papa: "Baba", mama: "Anne", dede: "Dede", babaanne: "Babaanne", du: "Sen", kitty: "KI-tty" };
const PERSON_DE: Readonly<Record<Pid, string>> = { papa: "Papa", mama: "Mama", dede: "Opa", babaanne: "Oma", du: "du", kitty: "KI-tty" };
const GEN_DE: Readonly<Record<Pid, string>> = { papa: "Papas", mama: "Mamas", dede: "Opas", babaanne: "Omas", du: "deiner", kitty: "meiner" };
const GEN_TR: Readonly<Record<Pid, string>> = { papa: "Babanın", mama: "Annenin", dede: "Dedenin", babaanne: "Babaannenin", du: "Senin", kitty: "Benim" };

/**
 * The Turkish distributive ending after a number: 5'er, 6'şar, 10'ar, 12'şer, 20'şer, 30'ar. It follows the
 * dative's vowel (trCase knows how the spoken number ends): after a vowel "ş" comes first.
 */
export function trDist(n: number): string {
  const dat = trCase(n, "dat");
  const open = dat.includes("'y");
  const wide = dat.endsWith("e") ? "e" : "a";
  return `${n}'${open ? "ş" : ""}${wide}r`;
}

const NAMES_DE: Readonly<Record<number, string>> = {
  2: "Papa und Mama",
  3: "Papa, Mama und Opa",
  4: "Papa, Mama, Opa und Oma",
  5: "Papa, Mama, Opa, Oma und du",
  6: "Papa, Mama, Opa, Oma, du und ich",
};
const NAMES_TR: Readonly<Record<number, string>> = {
  2: "baba ve anne",
  3: "baba, anne ve dede",
  4: "baba, anne, dede ve babaanne",
  5: "baba, anne, dede, babaanne ve sen",
  6: "baba, anne, dede, babaanne, sen ve ben",
};
const WORD_SCENE_DE: Readonly<Record<number, string>> = {
  1: "Mama kocht Reis. Er braucht eine Viertelstunde.",
  2: "Opa liest dir eine halbe Stunde lang vor.",
  3: "Papa geht eine Dreiviertelstunde joggen.",
};
const WORD_SCENE_TR: Readonly<Record<number, string>> = {
  1: "Anne pilav pişiriyor. Pilav çeyrek saatte pişer.",
  2: "Dede sana yarım saat kitap okuyor.",
  3: "Baba kırk beş dakika koşuya çıkıyor.",
};
const WORD_DE: Readonly<Record<number, string>> = { 1: "Eine Viertelstunde", 2: "Eine halbe Stunde", 3: "Eine Dreiviertelstunde" };
const WORD_TR: Readonly<Record<number, string>> = { 1: "Çeyrek saat, 15 dakika", 2: "Yarım saat, 30 dakika", 3: "Kırk beş dakika" };
const PHRASE_DE: Readonly<Record<number, string>> = {
  5: "eine Stunde und 15 Minuten", // num-ok: a fixed 15
  6: "eineinhalb Stunden",
  7: "eine Stunde und 45 Minuten", // num-ok: a fixed 45
  8: "zwei Stunden",
  9: "zwei Stunden und 15 Minuten", // num-ok: a fixed 15
  10: "zweieinhalb Stunden",
  11: "zwei Stunden und 45 Minuten", // num-ok: a fixed 45
  12: "drei Stunden",
};
const PHRASE_TR: Readonly<Record<number, string>> = {
  5: "bir saat on beş dakika",
  6: "bir buçuk saat",
  7: "bir saat kırk beş dakika",
  8: "iki saat",
  9: "iki saat on beş dakika",
  10: "iki buçuk saat",
  11: "iki saat kırk beş dakika",
  12: "üç saat",
};
const cap = (s: string): string => s.charAt(0).toLocaleUpperCase("de-DE") + s.slice(1);
const capTr = (s: string): string => s.charAt(0).toLocaleUpperCase("tr-TR") + s.slice(1);
const SEC_SCENE_DE: Readonly<Record<number, string>> = {
  2: "Zähneputzen dauert 2 Minuten.",
  3: "Omas Tee zieht 3 Minuten.",
  4: "Opas Lieblingslied dauert 4 Minuten.",
  5: "Papas Pfannkuchen braucht 5 Minuten.",
};
const SEC_SCENE_TR: Readonly<Record<number, string>> = {
  2: "Diş fırçalamak 2 dakika sürer.",
  3: "Babaannenin bitki çayı 3 dakika demlenir.",
  4: "Dedenin en sevdiği şarkı 4 dakika sürer.",
  5: "Babanın krebi 5 dakikada pişer.",
};

export const T = {
  title: { de: "Warum sechzig?", tr: "Neden altmış?" }, // NEW
  intro: {
    de: "Miau! Meine Uhr hat heute drei Zeiger, und überall steckt die Zahl 60. Warum gerade 60? Finden wir es heraus.",
    tr: "Miyav! Saatimin bugün üç ibresi var ve her yerinde 60 sayısı saklı. Neden tam 60? Hadi bulalım.",
  }, // NEW
  helpIntro: { de: "Heute geht es um die Uhr und die Zahl 60. Klick auf Los geht's.", tr: "Bugün saati ve 60 sayısını keşfediyoruz. Hadi başlayalım'a tıkla." }, // NEW

  // Seconds: the three hands, then one calm round of the second hand.
  secNames: { de: "Auf meiner Uhr sind drei Zeiger. Tipp jeden Zeiger an, dann sage ich dir seinen Namen.", tr: "Saatimde üç ibre var. Her birine dokun, sana adını söyleyeyim." }, // NEW
  hintNames: { de: "Tipp jeden Zeiger an.", tr: "Her ibreye dokun." }, // NEW
  helpNames: {
    de: "Auf der Uhr sind drei Zeiger: ein kurzer dicker, ein langer und ein ganz dünner. Tipp jeden an. Dann kommt der Knopf Start.",
    tr: "Saatte üç ibre var: kısa kalın bir ibre, uzun bir ibre ve çok ince bir ibre. Her birine dokun. Sonra Başlat düğmesi gelir.",
  }, // NEW
  nameHour: { de: "Das ist der kleine Zeiger. Er zeigt die Stunde.", tr: "Bu akrep. Saati gösterir." }, // NEW
  nameMinute: { de: "Das ist der grosse Zeiger. Er zeigt die Minuten.", tr: "Bu yelkovan. Dakikaları gösterir." }, // NEW
  nameSecond: { de: "Das ist der Sekundenzeiger. Er ist der schnellste und zeigt die Sekunden.", tr: "Bu saniye ibresi. En hızlısı o, saniyeleri gösterir." }, // NEW
  flagHour: { de: "kleiner Zeiger", tr: "akrep" }, // NEW
  flagMinute: { de: "grosser Zeiger", tr: "yelkovan" }, // NEW
  flagSecond: { de: "Sekundenzeiger", tr: "saniye ibresi" }, // NEW
  flagHour2: { de: "Stundenzeiger", tr: "akrep" }, // NEW
  flagMinute2: { de: "Minutenzeiger", tr: "yelkovan" }, // NEW
  namesDone: {
    de: "Jetzt kennst du alle drei. Klick auf Start und schau dem Sekundenzeiger eine Runde lang zu.",
    tr: "Artık üçünü de tanıyorsun. Başlat'a tıkla ve saniye ibresini bir tur boyunca izle.",
  }, // NEW
  btnStart: { de: "Start", tr: "Başlat" }, // NEW
  hintStart: { de: "Klick auf Start.", tr: "Başlat'a tıkla." }, // NEW
  helpStart: { de: "Klick auf Start. Dann läuft der Sekundenzeiger eine Runde. Du schaust einfach zu.", tr: "Başlat'a tıkla. Sonra saniye ibresi bir tur döner. Sen sadece izle." }, // NEW
  secRun: { de: "Bei jedem Strich macht der Sekundenzeiger einen Schritt. Jeder Schritt ist eine Sekunde.", tr: "Saniye ibresi her çizgide bir adım atar. Her adım bir saniye." }, // NEW
  hintRun: { de: "Schau dem Sekundenzeiger zu.", tr: "Saniye ibresini izle." }, // NEW
  helpRun: {
    de: "Der Sekundenzeiger läuft. Das farbige Stück zeigt, wie viel Zeit schon vorbei ist. Schau zu, bis er wieder oben ist.",
    tr: "Saniye ibresi dönüyor. Renkli parça ne kadar zaman geçtiğini gösterir. Yine tepeye varana kadar izle.",
  }, // NEW
  secHalf: { de: "Halb rum: 30 Sekunden.", tr: "Yarım tur: 30 saniye." }, // NEW
  secDone: {
    de: "Eine ganze Runde: 60 Sekunden. Schau, der grosse Zeiger ist genau einen Strich weiter. 60 Sekunden sind 1 Minute.",
    tr: "Tam bir tur: 60 saniye. Bak, yelkovan tam bir çizgi ilerledi. 60 saniye 1 dakika eder.",
  }, // NEW
  secAgain: {
    de: "Wieder 60 Sekunden, wieder 1 Minute. Der grosse Zeiger ist noch einen Strich weiter.",
    tr: "Yine 60 saniye, yine 1 dakika. Yelkovan bir çizgi daha ilerledi.",
  }, // NEW
  btnPause: { de: "Anhalten", tr: "Durdur" }, // NEW
  btnGoOn: { de: "Weiterlaufen", tr: "Devam ettir" }, // NEW
  btnRoundAgain: { de: "Noch eine Runde", tr: "Bir tur daha" }, // NEW
  hintSecDone: { de: "Klick auf Weiter. Oder schau noch eine Runde zu.", tr: "Devam'a tıkla. Ya da bir tur daha izle." }, // NEW
  helpSecDone: {
    de: "Der Sekundenzeiger hat eine Runde gemacht, und der grosse Zeiger ist einen Strich weiter. Klick auf Noch eine Runde oder auf Weiter.",
    tr: "Saniye ibresi bir tur attı, yelkovan da bir çizgi ilerledi. Bir tur daha'ya ya da Devam'a tıkla.",
  }, // NEW
  tokenMinute: { de: "1 Minute", tr: "1 dakika" }, // NEW
  tokenHour: { de: "1 Stunde", tr: "1 saat" }, // NEW
  minuteCard: (m: number): Bi => count(m, MIN), // NEW
  clockAria: (disp: string): Bi => ({ de: `Uhr: ${disp}`, tr: `Saat: ${disp}` }), // NEW
  face: { de: "Uhr", tr: "Saat" }, // NEW
  shelf: { de: "Regal mit Plättchen", tr: "Pul rafı" }, // NEW
  gripLabel: { de: "Griff vom grossen Zeiger", tr: "Yelkovanın tutamağı" }, // NEW
  numberLabel: (n: number): Bi => ({ de: `Zur ${n} drehen`, tr: `${trCase(n, "dat")} çevir` }), // NEW; num-ok: a dial number
  nudgeBack: { de: "Eine Minute zurück", tr: "Bir dakika geri" }, // NEW
  nudgeOn: { de: "Eine Minute weiter", tr: "Bir dakika ileri" }, // NEW
  nudgeBack100: { de: "Einen Strich zurück", tr: "Bir çizgi geri" }, // NEW
  nudgeOn100: { de: "Einen Strich weiter", tr: "Bir çizgi ileri" }, // NEW

  // Hour: one whole round of the big hand.
  hourDo: {
    de: "Jetzt drehst du: Zieh den grossen Zeiger am runden Griff eine ganze Runde, bis er wieder auf der 12 steht. Oder klick auf die Zahlen.",
    tr: "Şimdi sen çevir: Yelkovanı yuvarlak tutamağından tutup tam bir tur çevir, yine 12'nin üstüne gelene kadar. Ya da sayılara tıkla.",
  }, // NEW
  hintHour: { de: "Dreh den grossen Zeiger eine Runde bis zur 12.", tr: "Yelkovanı 12'ye kadar bir tur çevir." }, // NEW
  helpHour: {
    de: "Der grosse Zeiger hat einen runden Griff. Zieh ihn im Kreis herum, so wie die Uhr läuft, oder klick auf die Zahlen. Das farbige Stück und die Karte rechts zeigen die Minuten, die vorbei sind.",
    tr: "Yelkovanın yuvarlak bir tutamağı var. Onu saatin döndüğü yönde çevir ya da sayılara tıkla. Renkli parça ve sağdaki kart geçen dakikaları gösterir.",
  }, // NEW
  hourHalf: { de: "30 Minuten, die Hälfte. Schau, der kleine Zeiger ist auch ein Stück gewandert.", tr: "30 dakika, yarısı. Bak, akrep de biraz yürüdü." }, // NEW
  hourDone: {
    de: "60 Minuten sind 1 Stunde! Der grosse Zeiger hat eine ganze Runde gemacht, und der kleine Zeiger ist von der 3 zur 4 gewandert.",
    tr: "60 dakika 1 saat eder! Yelkovan tam bir tur attı, akrep de 3'ten 4'e geçti.",
  }, // NEW
  hourNames: {
    de: "Darum hat der grosse Zeiger noch einen Namen: Minutenzeiger. Und der kleine heisst Stundenzeiger.",
    tr: "Yani akrep saatleri, yelkovan dakikaları, saniye ibresi de saniyeleri sayar.",
  }, // NEW
  hourSum: { de: "Zweimal steckt hier die 60: 60 Sekunden sind 1 Minute, und 60 Minuten sind 1 Stunde.", tr: "Burada 60 iki kez saklı: 60 saniye 1 dakika, 60 dakika da 1 saat eder." }, // NEW
  hintNext: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
  helpHourDone: { de: "Die Stunde ist voll, sie liegt jetzt als Plättchen im Regal. Klick auf Weiter.", tr: "Saat doldu, artık rafta bir pul olarak duruyor. Devam'a tıkla." }, // NEW

  // Share: one hour, everyone the same.
  shareIntro: {
    de: "Ich habe eine Stunde Zeit zum Spielen. Papa, Mama, Opa und Oma wollen alle mit mir spielen, jeder gleich lang. Für zwei ist es leicht, schau rechts: 30 und 30. Jetzt für vier: Dreh für Papa, dann klick auf Wechseln.",
    tr: "Bir saatlik oyun zamanım var. Baba, anne, dede ve babaanne benimle oynamak istiyor, her biri eşit süre. İki kişi için kolay, sağa bak: 30 ve 30. Şimdi dört kişi için: Baba için çevir, sonra Sıra değişsin'e tıkla.",
  }, // NEW
  miniShare2: { de: "Papa und Mama", tr: "baba ve anne" }, // NEW
  btnSwitch: { de: "Wechseln", tr: "Sıra değişsin" }, // NEW
  /** Keyed by the turn: 0 Papa, 1 Mama, 2 Opa. */
  hintShareWho: variants([0, 1, 2], (i) => ({
    de: `Dreh bis zum Ende von ${GEN_DE[at(TURNS, i)]} Zeit. Dann klick auf Wechseln.`,
    tr: `${GEN_TR[at(TURNS, i)]} süresinin sonuna kadar çevir. Sonra Sıra değişsin'e tıkla.`,
  })), // NEW
  helpShare: {
    de: "Jeder bekommt ein Stück von der Uhr in seiner Farbe. Dreh den grossen Zeiger, bis das Stück für die Person mit dem leuchtenden Ring gross genug ist. Klick dann auf Wechseln. Der Letzte bekommt den Rest bis zur 12.",
    tr: "Herkes saatten kendi renginde bir parça alır. Parlayan halkalı kişinin parçası yeterince büyüyene kadar yelkovanı çevir. Sonra Sıra değişsin'e tıkla. Sonuncu, 12'ye kadar kalanı alır.",
  }, // NEW
  zeroSlice: { de: "Dreh zuerst den grossen Zeiger ein Stück weiter.", tr: "Önce yelkovanı biraz ilerlet." }, // NEW
  /** Keyed by how many share: the last of four is Oma, the last of three is Opa. */
  restIs: variants([4, 3], (n) => {
    const who: Pid = n === 4 ? "babaanne" : "dede";
    return { de: `Der Rest bis zur 12 ist für ${NAME_DE[who]}.`, tr: `12'ye kadar kalanı ${NAME_TR[who]} alıyor.` };
  }), // NEW
  shareUneven: { de: "Die Stücke sind verschieden gross. Jeder soll gleich viel bekommen. Klick auf Neu teilen.", tr: "Parçalar farklı büyüklükte. Herkes eşit almalı. Yeniden paylaştır'a tıkla." }, // NEW
  btnReshare: { de: "Neu teilen", tr: "Yeniden paylaştır" }, // NEW
  hintReshare: { de: "Klick auf Neu teilen.", tr: "Yeniden paylaştır'a tıkla." }, // NEW
  shareEqual4: { de: "Gleich lang! 15 Minuten für jeden. 15 Minuten sind eine Viertelstunde.", tr: "Eşit! Herkese 15'er dakika. 15 dakika çeyrek saat eder." }, // NEW
  quarterLabel: { de: "Viertelstunde", tr: "çeyrek saat" }, // NEW
  halfLabel: { de: "halbe Stunde", tr: "yarım saat" }, // NEW
  threeQLabel: { de: "Dreiviertelstunde", tr: "kırk beş dakika" }, // NEW
  ninetyLabel: { de: "eineinhalb Stunden", tr: "bir buçuk saat" }, // NEW
  share3Predict: { de: "Jetzt nur Papa, Mama und Opa. Wie viele Minuten bekommt jeder? Wähl zuerst eine Zahl.", tr: "Şimdi sadece baba, anne ve dede. Her biri kaç dakika alır? Önce bir sayı seç." }, // NEW
  hintPredict: { de: "Wähl eine Zahl.", tr: "Bir sayı seç." }, // NEW
  helpPredict3: {
    de: "Drei teilen sich eine Stunde, also 60 Minuten. Schau die Uhr an: Sie hat 12 Zahlen. Klick unten auf eine Zahl.",
    tr: "Üç kişi bir saati, yani 60 dakikayı paylaşıyor. Saate bak: 12 sayısı var. Aşağıda bir sayıya tıkla.",
  }, // NEW
  predicted: { de: "Das ist dein Tipp. Prüfen wir es: Dreh für Papa.", tr: "Tahminin bu. Hadi kontrol edelim: Baba için çevir." }, // NEW
  predRight: { de: "Genau wie du gesagt hast!", tr: "Tam dediğin gibi!" }, // NEW
  shareEqual3: { de: "Gleich lang! 20 Minuten für jeden. Jeder bekommt 4 Zahlen auf der Uhr.", tr: "Eşit! Herkese 20'şer dakika. Herkes saatte 4 sayı alıyor." }, // NEW
  share3Trick: { de: "Schneller geht es so: 12 Zahlen für 3 sind 4 Zahlen für jeden. 4 mal 5 Minuten sind 20 Minuten.", tr: "Daha hızlısı şöyle: 12 sayı 3 kişiye 4'er sayı. 4 kere 5 dakika, 20 dakika eder." }, // NEW
  helpShareDone: { de: "Die Stunde ist gerecht geteilt. Klick auf Weiter.", tr: "Saat adil paylaştırıldı. Devam'a tıkla." }, // NEW
  /** The caption under a portrait: "du" / "sen" for her, "KI-tty" for the cat. */
  person: (who: Pid): Bi => ({ de: PERSON_DE[who], tr: who === "du" ? "sen" : NAME_TR_CAP[who] }), // NEW
  sliceAria: (who: Pid, m: number): Bi => ({ de: `${cap(PERSON_DE[who])}: ${count(m, MIN).de}`, tr: `${NAME_TR_CAP[who]}: ${m} dakika` }), // NEW
  family: { de: "Wer spielt mit", tr: "Kimler oynuyor" }, // NEW

  // The claim: KI-tty's clock of 100.
  claim: {
    de: "Ich habe eine schönere Uhr gebaut: Sie hat 100 Minuten, eine schöne runde Zahl! Schau rechts: Für 2 und für 4 klappt das Teilen prima.",
    tr: "Daha güzel bir saat yaptım: 100 dakikası var, yuvarlak güzel bir sayı! Sağa bak: 2 kişiye ve 4 kişiye güzelce paylaşılıyor.",
  }, // NEW
  claimDo: {
    de: "Jetzt du: Teil meine Hunderter-Uhr gerecht für Papa, Mama und Opa. Dreh den Griff und klick auf Wechseln.",
    tr: "Şimdi sen: Yüzlük saatimi baba, anne ve dede için adil paylaştır. Tutamağı çevir ve Sıra değişsin'e tıkla.",
  }, // NEW
  hintClaim: { de: "Teil die Hunderter-Uhr für drei.", tr: "Yüzlük saati üç kişiye paylaştır." }, // NEW
  helpClaim: {
    de: "Die Hunderter-Uhr hat 100 Striche. Dreh den Griff, bis Papas Stück gross genug ist, und klick auf Wechseln. Dann Mama. Opa bekommt den Rest. Mit den Pfeilen gehst du einen Strich weiter oder zurück.",
    tr: "Yüzlük saatin 100 çizgisi var. Babanın parçası yeterince büyüyene kadar tutamağı çevir ve Sıra değişsin'e tıkla. Sonra anne. Kalanı dede alır. Oklarla bir çizgi ileri ya da geri gidersin.",
  }, // NEW
  ring100Label: { de: "KI-ttys Hunderter-Uhr", tr: "KI-tty'nin yüzlük saati" }, // NEW
  grip100: { de: "Griff zum Teilen", tr: "Paylaştırma tutamağı" }, // NEW
  mark100: (n: number): Bi => ({ de: `Zur ${n} drehen`, tr: `${trCase(n, "dat")} çevir` }), // NEW; num-ok: a dial number
  marksAria: (n: number): Bi => ({ de: `${n} von 100 Strichen`, tr: `100 çizgiden ${n}` }), // NEW
  miniFor2: { de: "für 2", tr: "2 kişiye" }, // NEW
  miniFor4: { de: "für 4", tr: "4 kişiye" }, // NEW
  claimUneven: { de: "Schau die Zahlen in den drei Stücken an. Die Stücke sind verschieden gross.", tr: "Üç parçadaki sayılara bak. Parçalar farklı büyüklükte." }, // NEW
  claimJudge: {
    de: "Hm! Klappt es mit 100, oder bekommt immer einer mehr? Was meinst du? Du kannst auch neu teilen.",
    tr: "Hımm! 100 ile oluyor mu, yoksa hep birine fazla mı düşüyor? Sen ne dersin? İstersen yeniden paylaştırabilirsin.",
  }, // NEW
  btnWorks: { de: "Mit 100 klappt es", tr: "100 ile oluyor" }, // NEW
  btnMore: { de: "Mit 100 bekommt einer mehr", tr: "100 ile birine fazla düşüyor" }, // NEW
  hintJudge: { de: "Klick auf deine Antwort. Oder teil noch einmal.", tr: "Cevabına tıkla. Ya da bir kez daha paylaştır." }, // NEW
  helpJudge: {
    de: "Schau die Zahlen in den drei Stücken an. Sind sie gleich? Klick auf Mit 100 klappt es oder auf Mit 100 bekommt einer mehr. Du kannst auch noch einmal teilen.",
    tr: "Üç parçadaki sayılara bak. Eşitler mi? 100 ile oluyor'a ya da 100 ile birine fazla düşüyor'a tıkla. İstersen bir kez daha paylaştırabilirsin.",
  }, // NEW
  judgeWorks: { de: "Prüfen wir es noch einmal. Teil neu und schau genau auf die drei Zahlen.", tr: "Bir kez daha kontrol edelim. Yeniden paylaştır ve üç sayıya dikkatle bak." }, // NEW
  judgeMore: {
    de: "Du hast recht! 33 und 33 und 33 sind 99. 1 Minute bleibt übrig, und die bekommt einer extra. Mit 60 bekommt jeder genau 20.",
    tr: "Haklısın! 33, 33 ve 33, 99 eder. 1 dakika artar ve onu biri fazladan alır. 60 ile herkes tam 20'şer dakika alır.",
  }, // NEW

  // WHY
  // The three reasons are about the same length, so the longest card gives nothing away.
  whyA: { de: "60 kann man gerecht in 3 Teile teilen. Bei 100 bleibt eine Minute übrig.", tr: "60, 3 kişiye eşit bölünür. 100'ü 3'e bölünce 1 dakika artar." }, // NEW
  whyB: { de: "Weil 100 zu viel ist: Eine Stunde mit 100 Minuten wäre für uns zu lang.", tr: "Çünkü 100 çok fazla: 100 dakikalık bir saat çok uzun olurdu." }, // NEW
  whyC: { de: "Weil man in einer Minute genau bis 60 zählen kann, wenn man ruhig zählt.", tr: "Çünkü sakin sayınca bir dakikada tam 60'a kadar sayılabilir." }, // NEW
  hintWhy: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru sebebe tıkla." }, // NEW
  whyOnce: { de: "Wähl noch einmal einen Grund.", tr: "Bir sebep daha seç." }, // NEW
  helpWhy: {
    de: "Links ist die Uhr mit 60, rechts meine mit 100. Beide sind in 3 Stücke geteilt. Schau die Zahlen in den Stücken an und klick auf einen Grund.",
    tr: "Solda 60'lık saat, sağda benim 100'lük saatim. İkisi de 3 parçaya bölündü. Parçalardaki sayılara bak ve bir sebebe tıkla.",
  }, // NEW
  whyGentleB: {
    de: "Meine Hunderter-Uhr dauert gleich lang wie deine, sie hat nur kleinere Minuten. Schau lieber die Stücke an, ich zähle sie dir vor.",
    tr: "Yüzlük saatim seninki kadar sürer, sadece dakikaları daha küçük. Sen parçalara bak, ben sayayım.",
  }, // NEW
  whyGentleC: {
    de: "Schnell gezählt kommst du weiter, langsam weniger weit. Schau lieber die Stücke an, ich zähle sie dir vor.",
    tr: "Hızlı sayarsan daha ileri, yavaş sayarsan daha az gidersin. Sen parçalara bak, ben sayayım.",
  }, // NEW
  whyRight: {
    de: "Schnurr! Genau. 60 lässt sich in viele gleiche Teile teilen. Darum haben Menschen schon vor sehr langer Zeit die 60 für die Uhr gewählt. Ich hatte mich geirrt.",
    tr: "Mır mır! Aynen öyle. 60 birçok eşit parçaya bölünür. Bu yüzden insanlar çok uzun zaman önce saat için 60'ı seçmiş. Yanılmışım.",
  }, // NEW
  whyLabel60: { de: "Uhr mit 60", tr: "60'lık saat" }, // NEW
  whyLabel100: { de: "Uhr mit 100", tr: "100'lük saat" }, // NEW

  // The hike with Opa: 45 up, 45 down, 90 minutes or one and a half hours.
  hikeIntro: {
    de: "Opa und ich wandern auf den Hügel, Start um 14 Uhr. Hinauf dauert eine Dreiviertelstunde. Dreh den grossen Zeiger so weit und klick dann auf Fertig.",
    tr: "Dedeyle tepeye yürüyoruz, saat 14.00'te yola çıkıyoruz. Çıkış kırk beş dakika sürüyor. Yelkovanı o kadar ilerlet, sonra Tamam'a tıkla.",
  }, // NEW
  btnDone: { de: "Fertig", tr: "Tamam" }, // NEW
  hintUp: { de: "Dreh eine Dreiviertelstunde weiter. Dann klick auf Fertig.", tr: "Kırk beş dakika ilerlet. Sonra Tamam'a tıkla." }, // NEW
  helpUp: {
    de: "Eine Dreiviertelstunde sind drei Viertel: 15, 30, 45 Minuten. Dreh den grossen Zeiger mit dem Griff oder klick auf die Zahlen. Dann klick auf Fertig.",
    tr: "Çeyrek çeyrek say: 15, 30, 45 dakika. Yelkovanı tutamağından çevir ya da sayılara tıkla. Sonra Tamam'a tıkla.",
  }, // NEW
  upWrong: {
    de: "Schau auf die Karte. Eine Dreiviertelstunde sind 45 Minuten: Dann steht der grosse Zeiger auf der 9.", // num-ok: a fixed 45
    tr: "Karta bak. Kırk beş dakikada yelkovan 9'un üstüne gelir.",
  }, // NEW
  upDone: {
    de: "Oben! Es ist 14.45 Uhr. Hinunter brauchen wir wieder eine Dreiviertelstunde. Dreh weiter und klick dann auf Fertig.",
    tr: "Tepedeyiz! Saat 14.45. İniş de kırk beş dakika sürüyor. Çevirmeye devam et, sonra Tamam'a tıkla.",
  }, // NEW
  hintDown: { de: "Dreh noch eine Dreiviertelstunde weiter. Dann klick auf Fertig.", tr: "Kırk beş dakika daha ilerlet. Sonra Tamam'a tıkla." }, // NEW
  helpDown: {
    de: "Hinunter dauert auch 45 Minuten. Dreh über die 12 hinaus weiter. Ist eine Runde voll, wird sie zu einem Stunden-Plättchen. Dann klick auf Fertig.",
    tr: "İniş de 45 dakika sürüyor. 12'yi geçip çevirmeye devam et. Bir tur dolunca saat puluna dönüşür. Sonra Tamam'a tıkla.",
  }, // NEW
  roundFull: { de: "Eine Runde voll: 1 Stunde! Weiter geht's.", tr: "Bir tur doldu: 1 saat! Devam." }, // NEW
  downWrong: {
    de: "Schau auf die Karte. Hinunter dauert 45 Minuten, so lange wie hinauf.", // num-ok: a fixed 45
    tr: "Karta bak. İniş de çıkış gibi 45 dakika sürer.",
  }, // NEW
  downDone: {
    de: "Wieder unten! Es ist halb vier, 15.30 Uhr. Wir waren eine ganze Stunde und noch eine halbe Stunde unterwegs.",
    tr: "Aşağıdayız! Saat üç buçuk, yani 15.30. Bir tam saat ve yarım saat daha yoldaydık.",
  }, // NEW
  whoRight: { de: "Opa sagt: eineinhalb Stunden. Ich sage: 90 Minuten. Wer hat recht?", tr: "Dede diyor ki: bir buçuk saat. Ben diyorum ki: 90 dakika. Kim haklı?" }, // NEW
  cardKitty90: { de: "90 Minuten", tr: "90 dakika" }, // NEW
  btnOpa: { de: "Opa", tr: "Dede" }, // NEW
  btnKitty: { de: "KI-tty", tr: "KI-tty" }, // NEW
  btnBoth: { de: "Beide", tr: "İkisi de" }, // NEW
  hintWho: { de: "Wer hat recht? Klick auf deine Antwort.", tr: "Kim haklı? Cevabına tıkla." }, // NEW
  helpWho: {
    de: "Schau auf das Stunden-Plättchen und auf die Uhr: eine ganze Stunde und eine halbe. Zähl die Minuten: 60 und 30. Klick dann auf Opa, KI-tty oder Beide.",
    tr: "Saat puluna ve saate bak: bir tam saat ve yarım saat. Dakikaları say: 60 ve 30. Sonra Dede'ye, KI-tty'ye ya da İkisi de'ye tıkla.",
  }, // NEW
  whoOpa: { de: "Opa hat recht: eine Stunde und eine halbe Stunde. Und meine 90 Minuten? Zähl: 60 und 30.", tr: "Dede haklı: bir saat ve yarım saat. Peki benim 90 dakikam? Say: 60 ve 30." }, // NEW
  whoKitty: {
    de: "Ich habe recht: 90 Minuten. Und Opas eineinhalb Stunden? Schau: Das Plättchen ist 1 Stunde, das Stück ist eine halbe.",
    tr: "Ben haklıyım: 90 dakika. Peki dedenin bir buçuk saati? Bak: Pul 1 saat, parça da yarım saat.",
  }, // NEW
  whoBoth: {
    de: "Beide! 60 Minuten und 30 Minuten sind 90 Minuten, und das sind eineinhalb Stunden. Zwei Wörter für dieselbe Zeit.",
    tr: "İkimiz de! 60 dakika ve 30 dakika, 90 dakika eder, bu da bir buçuk saattir. Aynı sürenin iki adı.",
  }, // NEW
  helpHikeDone: { de: "Opa und ich haben beide recht. Klick auf Weiter.", tr: "Dede de ben de haklıyız. Devam'a tıkla." }, // NEW
  hill: { de: "Hügel mit Weg", tr: "Patikalı tepe" }, // NEW

  // The idea
  idea: {
    de: "Das ist das Geheimnis der 60: Man kann sie gerecht in viele gleiche Teile teilen. Schau die Uhren oben an. Darum hat eine Stunde 60 Minuten und eine Minute 60 Sekunden.",
    tr: "60'ın sırrı bu: Birçok eşit parçaya adil bölünür. Yukarıdaki saatlere bak. Bu yüzden bir saat 60 dakika, bir dakika da 60 saniyedir.",
  }, // NEW
  ideaWords: {
    de: "Und darum gibt es schöne Zeitwörter. Schau unten: Viertelstunde, halbe Stunde, Dreiviertelstunde, eineinhalb Stunden.",
    tr: "Bu yüzden zamanın güzel adları var. Aşağıya bak: çeyrek saat, yarım saat, bir buçuk saat.",
  }, // NEW
  ideaOld: {
    de: "Die 60 ist sehr alt: Schon vor etwa 4000 Jahren haben Menschen im alten Babylon mit 60 gerechnet. Ihre 60 steckt heute noch in jeder Uhr.",
    tr: "60 çok eski bir sayı: Yaklaşık 4000 yıl önce eski Babil'de insanlar 60 ile hesap yapardı. Onların 60'ı bugün hâlâ her saatte saklı.",
  }, // NEW
  ideaUseful: {
    de: "Das hilft im Leben: Sagt Mama, in einer Viertelstunde gibt es Essen, dann weisst du: 15 Minuten. Der grosse Zeiger geht drei Zahlen weiter.",
    tr: "Bu hayatta işe yarar: Annen çeyrek saat sonra yemek var derse bilirsin: 15 dakika. Yelkovan üç sayı ilerler.",
  }, // NEW
  hintPractise: { de: "Klick auf Jetzt üben.", tr: "Şimdi dene'ye tıkla." }, // NEW
  hintIdea: { de: "Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpIdea: {
    de: "Oben siehst du Uhren, die gerecht geteilt sind. Klick auf Noch ein Beispiel, dann rechnen wir mit Oma, Opa und Mama. Oder klick auf Jetzt üben.",
    tr: "Yukarıda adil bölünmüş saatler görüyorsun. Bir örnek daha'ya tıkla, babaanneyle, dedeyle ve anneyle hesaplayalım. Ya da Şimdi dene'ye tıkla.",
  }, // NEW
  tablet: { de: "Tontafel aus Babylon", tr: "Babil'den kil tablet" }, // NEW
  minis: { de: "Uhren, gerecht geteilt", tr: "Adil bölünmüş saatler" }, // NEW
  exMore: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  exPrev: { de: "Beispiel davor", tr: "Önceki örnek" }, // NEW
  toIdea: { de: "Zurück zum Geheimnis", tr: "Sırra geri dön" }, // NEW
  exBack: { de: "Beispiele", tr: "Örnekler" }, // NEW

  // Examples
  exOma: {
    de: "Oma bäckt einen Apfelkuchen. Er ist zuerst eine halbe Stunde im Ofen, dann noch eine Viertelstunde. Wie viele Minuten sind das zusammen?",
    tr: "Babaanne elmalı kek pişiriyor. Kek önce yarım saat fırında kalıyor, sonra çeyrek saat daha. Toplam kaç dakika eder?",
  }, // NEW
  exOma15: { de: "15 Minuten sind nur die Viertelstunde. Die halbe Stunde kommt dazu: 30 und 15.", tr: "15 dakika sadece çeyrek saat. Yarım saat de eklenir: 30 ve 15." }, // NEW
  exOma30: { de: "30 Minuten sind nur die halbe Stunde. Die Viertelstunde kommt dazu: 30 und 15.", tr: "30 dakika sadece yarım saat. Çeyrek saat de eklenir: 30 ve 15." }, // NEW
  exOmaRight: { de: "Genau! 30 und 15 sind 45 Minuten, eine Dreiviertelstunde.", tr: "Evet! 30 ve 15, 45 dakika eder." }, // NEW
  exOpa: { de: "Opa kocht sein Frühstücksei. Die Sanduhr läuft 180 Sekunden. Wie viele Minuten sind das?", tr: "Dede kahvaltı yumurtasını haşlıyor. Kum saati 180 saniye akıyor. Bu kaç dakika eder?" }, // NEW
  exOpa18: {
    de: "18 Minuten wären sehr lang für ein Ei! Eine Minute hat 60 Sekunden. Zähl in Sechzigern: 60, 120, 180.",
    tr: "18 dakika bir yumurta için çok uzun olurdu! Bir dakika 60 saniyedir. Altmışar say: 60, 120, 180.",
  }, // NEW
  exOpa30: { de: "Zähl in Sechzigern: 60, 120, 180. Wie viele Sechziger sind das?", tr: "Altmışar say: 60, 120, 180. Kaç tane altmış var?" }, // NEW
  exOpaRight: { de: "Genau, 3 Minuten: 60, 120, 180. Ein Dreiminutenei!", tr: "Evet, 3 dakika: 60, 120, 180. Rafadan yumurta!" }, // NEW
  exMama: { de: "Mama fährt mit dem Zug zu Oma. Die Fahrt dauert zweieinhalb Stunden. Wie viele Minuten sind das?", tr: "Anne trenle babaanneye gidiyor. Yolculuk iki buçuk saat sürüyor. Kaç dakika eder?" }, // NEW
  exMama120: { de: "120 Minuten sind die zwei ganzen Stunden. Die halbe Stunde kommt noch dazu.", tr: "120 dakika iki tam saat. Yarım saat daha eklenir." }, // NEW
  exMama250: {
    de: "Das wäre mit meiner Hunderter-Uhr. Eine Stunde hat 60 Minuten: 60, 120, und dann noch 30.",
    tr: "Bu benim yüzlük saatimle olurdu. Bir saat 60 dakikadır: 60, 120, sonra 30 daha.",
  }, // NEW
  exMamaRight: { de: "Genau! 60 und 60 und 30 sind 150 Minuten.", tr: "Evet! 60, 60 ve 30, 150 dakika eder." }, // NEW
  /** Tags under the example pictures: the given time, never the answer. */
  exOpaTag: { de: "180 Sekunden", tr: "180 saniye" }, // NEW; num-ok: a fixed 180
  exMamaTag: { de: "zweieinhalb Stunden", tr: "iki buçuk saat" }, // NEW
  exHelp: {
    de: "Ich habe dir eine Frage gestellt. Denk an die Uhr: Eine Stunde hat 60 Minuten, eine Minute 60 Sekunden. Klick dann auf eine Zahl.",
    tr: "Sana bir soru sordum. Saati düşün: Bir saat 60 dakika, bir dakika 60 saniyedir. Sonra bir sayıya tıkla.",
  }, // NEW
  helpExDone: { de: "Fertig, gut gemacht! Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bitti, aferin! Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpExDoneLast: { de: "Fertig, gut gemacht! Jetzt kannst du üben. Klick auf Jetzt üben.", tr: "Bitti, aferin! Şimdi alıştırma yapabilirsin. Şimdi dene'ye tıkla." }, // NEW

  // Practice
  /** Keyed by the players, 2 to 6. */
  pShare: variants([2, 3, 4, 5, 6], (n) => ({
    de: `Die Hängematte ist eine Stunde lang frei. Der Reihe nach dürfen ${NAMES_DE[n]} hinein. Jeder gleich lang. Dreh den grossen Zeiger bis zum Ende von Papas Zeit. Dann klick auf Fertig.`,
    tr: `Hamak bir saat boyunca boş. Sırayla: ${NAMES_TR[n]}. Herkes eşit süre. Yelkovanı babanın süresinin bittiği yere kadar çevir. Sonra Tamam'a tıkla.`,
  })), // NEW
  /** Keyed by the players, 2 to 6; each gets 60 / n minutes. */
  pShareRight: variants([2, 3, 4, 5, 6], (n) => ({
    de: `Gerecht! Jeder bekommt ${60 / n} Minuten. ${n} mal ${60 / n} gibt 60.`, // num-ok: 10 to 30 minutes
    tr: `Adil! Herkese ${trDist(60 / n)} dakika. ${n} kere ${60 / n}, 60 eder.`,
  })), // NEW
  pShareLess: {
    de: "Wenn jeder so viel bekommt, bleibt am Ende ein Stück der Stunde übrig. Dreh für Papa weiter.",
    tr: "Herkes bu kadar alırsa saatin sonunda bir parça artıyor. Baba için daha ileri çevir.",
  }, // NEW
  pShareMore: {
    de: "Wenn jeder so viel bekommt, ist die Stunde schon vorher voll. Dreh für Papa weniger weit.",
    tr: "Herkes bu kadar alırsa saat daha önce doluyor. Baba için daha az çevir.",
  }, // NEW
  /** Keyed by the quarters, 1 to 3. */
  pWord: variants([1, 2, 3], (a) => ({
    de: `${WORD_SCENE_DE[a]} Dreh den grossen Zeiger so weit. Dann klick auf Fertig.`,
    tr: `${WORD_SCENE_TR[a]} Yelkovanı o kadar çevir. Sonra Tamam'a tıkla.`,
  })), // NEW
  pWordRight: variants([1, 2, 3], (a) => ({
    de: `Genau! ${WORD_DE[a]}: ${15 * a} Minuten. Der grosse Zeiger steht auf der ${3 * a}.`, // num-ok: 15 to 45
    tr: `Evet! ${WORD_TR[a]}. Yelkovan ${trCase(3 * a, "gen")} üstünde.`,
  })), // NEW
  pWordLess: variants([1, 2, 3], (a) => ({
    de: `${WORD_DE[a]} sind ${15 * a} Minuten, bis zur ${3 * a}. Dreh weiter.`, // num-ok: 15 to 45
    tr: `${15 * a} dakika için yelkovan ${trCase(3 * a, "dat")} kadar gider. Biraz daha çevir.`,
  })), // NEW
  pWordMore: variants([1, 2, 3], (a) => ({
    de: `${WORD_DE[a]} sind ${15 * a} Minuten, bis zur ${3 * a}. Dreh zurück.`, // num-ok: 15 to 45
    tr: `${15 * a} dakika için yelkovan ${trCase(3 * a, "dat")} kadar gider. Biraz geri çevir.`,
  })), // NEW
  /** Keyed by the quarters, 5 to 12. */
  pHours: variants([5, 6, 7, 8, 9, 10, 11, 12], (a) => ({
    de: `Der Ausflug an den See dauert ${PHRASE_DE[a]}. Dreh den grossen Zeiger so weit. Jede volle Runde wird ein Stunden-Plättchen. Dann klick auf Fertig.`,
    tr: `Göl gezisi ${PHRASE_TR[a]} sürüyor. Yelkovanı o kadar çevir. Her tam tur bir saat pulu olur. Sonra Tamam'a tıkla.`,
  })), // NEW
  /** The quarters that leave a piece on the clock (a % 4 > 0). */
  pHoursAim: variants([5, 6, 7, 9, 10, 11], (a) => ({
    de: `Schau die Plättchen und die Uhr an. ${cap(must(PHRASE_DE[a], "PHRASE_DE"))} sind ${RUNDEN_DE[Math.floor(a / 4)]} und dann bis zur ${3 * (a % 4)}.`, // num-ok: a dial number
    tr: `Pullara ve saate bak. ${capTr(must(PHRASE_TR[a], "PHRASE_TR"))}: ${Math.floor(a / 4)} tam tur, sonra ${trCase(3 * (a % 4), "dat")} kadar.`,
  })), // NEW
  /** Whole hours (a % 4 === 0). */
  pHoursAimFull: variants([8, 12], (a) => ({
    de: `Schau die Plättchen und die Uhr an. ${cap(must(PHRASE_DE[a], "PHRASE_DE"))} sind genau ${RUNDEN_DE[a / 4]}.`,
    tr: `Pullara ve saate bak. ${capTr(must(PHRASE_TR[a], "PHRASE_TR"))}: tam ${a / 4} tur.`,
  })), // NEW
  pHoursPick: { de: "Wie viele Minuten sind das zusammen? Wähl eine Zahl.", tr: "Toplam kaç dakika eder? Bir sayı seç." }, // NEW
  pHoursRight: variants([5, 6, 7, 8, 9, 10, 11, 12], (a) => {
    const h = Math.floor(a / 4);
    const r = a % 4;
    const parts = [...Array.from({ length: h }, () => "60"), ...(r > 0 ? [String(15 * r)] : [])];
    const de = parts.join(" und ");
    const tr = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} ve ${parts[parts.length - 1]}` : parts[0];
    return { de: `Genau! ${de} gibt ${15 * a} Minuten.`, tr: `Evet! ${tr}, ${15 * a} dakika eder.` }; // num-ok: 75 to 180
  }), // NEW
  pMiss100: { de: "Das wäre mit meiner Hunderter-Uhr. Jedes Plättchen ist 60 Minuten. Zähl: 60, 120, und dann das Stück auf der Uhr.", tr: "Bu benim yüzlük saatimle olurdu. Her pul 60 dakika. Say: 60, 120, sonra da saatteki parça." }, // NEW
  /** For whole hours: no piece on the clock to count. */
  pMiss100Full: { de: "Das wäre mit meiner Hunderter-Uhr. Jedes Plättchen ist 60 Minuten. Zähl die Plättchen: 60, 120 und so weiter.", tr: "Bu benim yüzlük saatimle olurdu. Her pul 60 dakika. Pulları say: 60, 120, böyle devam." }, // NEW
  /** The trip's length under the lake picture. */
  hoursTag: (a: number): Bi => ({ de: must(PHRASE_DE[a], "PHRASE_DE"), tr: must(PHRASE_TR[a], "PHRASE_TR") }), // NEW
  pMissPart: { de: "Das sind nur die Plättchen. Das Stück auf der Uhr kommt noch dazu.", tr: "Bu sadece pullar. Saatteki parça da eklenir." }, // NEW
  pMissNear: { de: "Schau das Stück auf der Uhr noch einmal an. Ein Viertel sind 15 Minuten.", tr: "Saatteki parçaya bir daha bak. Bir çeyrek 15 dakikadır." }, // NEW
  pMissHour: { de: "Zähl die Plättchen noch einmal. Jedes ist 60 Minuten.", tr: "Pulları bir daha say. Her biri 60 dakika." }, // NEW
  /** Keyed by the minutes, 2 to 5. */
  pSec: variants([2, 3, 4, 5], (m) => ({
    de: `${SEC_SCENE_DE[m]} Wie viele Sekunden sind das? Wähl eine Zahl.`,
    tr: `${SEC_SCENE_TR[m]} Bu kaç saniye eder? Bir sayı seç.`,
  })), // NEW
  pSecRight: variants([2, 3, 4, 5], (m) => ({
    de: `Genau! ${m} mal 60 Sekunden sind ${60 * m} Sekunden.`, // num-ok: m >= 2
    tr: `Evet! ${m} kere 60 saniye, ${60 * m} saniye eder.`,
  })), // NEW
  pMissSec100: { de: "Das wäre mit meiner Hunderter-Uhr. Eine Minute hat 60 Sekunden: Zähl in Sechzigern.", tr: "Bu benim yüzlük saatimle olurdu. Bir dakika 60 saniyedir: Altmışar say." }, // NEW
  pMissSecCount: { de: "Zähl die Minuten-Plättchen in Sechzigern: 60, 120 und so weiter.", tr: "Dakika pullarını altmışar say: 60, 120, böyle devam." }, // NEW
  hintPTurn: { de: "Dreh den grossen Zeiger. Dann klick auf Fertig.", tr: "Yelkovanı çevir. Sonra Tamam'a tıkla." }, // NEW
  helpPTurn: {
    de: "Dreh den grossen Zeiger mit dem Griff, oder klick auf die Zahlen. Wenn du meinst, es passt, klick unter der Uhr auf Fertig.",
    tr: "Yelkovanı tutamağından çevir ya da sayılara tıkla. Uygun olduğunu düşününce saatin altındaki Tamam'a tıkla.",
  }, // NEW
  hintPPick: { de: "Wähl eine Zahl.", tr: "Bir sayı seç." }, // NEW
  helpPPick: { de: "Unter der Uhr stehen Zahlen. Schau die Plättchen und die Uhr an. Klick dann auf eine Zahl.", tr: "Saatin altında sayılar var. Pullara ve saate bak. Sonra bir sayıya tıkla." }, // NEW
  pNextDo: { de: "Noch eine Runde? Klick auf Nochmal. Oder klick auf Steiler.", tr: "Bir tur daha? Bir daha'ya tıkla. Ya da Daha zor'a tıkla." }, // NEW
  helpPDone: { de: "Fertig, gut gemacht! Klick auf Nochmal. Oder probier Steiler.", tr: "Bitti, aferin! Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW
} as const;
