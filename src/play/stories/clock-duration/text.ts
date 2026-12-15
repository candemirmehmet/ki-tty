// Story: how long does it take? Oma's apple cake (the slow way: fives), the train to Opa (KI-tty's quick
// "16 minus 14" claim, tested with whole rounds), then the trick: to the full hour, whole rounds, the rest.
// No line comes from reviewed module text; every line is a NEW draft for the owner (ADR-0015).
// Turkish "elmalı kek", "bisiklet turu", "yüzme dersi": [CHECK] with the family.
// Times are minutes after midnight. Written German times are Swiss "14.40 Uhr", Turkish "14.40"; every
// display (chips, flags, readout, options) shows digits with a colon through clockDigits.
import { clockDigits } from "../../kit/clock-math.ts";
import { count, trCase } from "../../kit/numbers.ts";
import type { TrCase } from "../../kit/numbers.ts";
import type { Bi } from "../../kit/types.ts";

const MINUTE = { de: ["Minute", "Minuten"], tr: "dakika" } as const;
const STUNDE = { de: ["Stunde", "Stunden"], tr: "saat" } as const;

const hmOf = (min: number): [h: number, m: number] => [Math.floor(min / 60), min % 60];

/** Display digits, the same in both languages: 880 gives "14:40", 575 gives "9:35". */
export const digital = (min: number): string => clockDigits(min);

/** Written German: "14.40 Uhr", "15 Uhr", "9.05 Uhr". */
export function deDigitalSaid(min: number): string {
  const [h, m] = hmOf(min);
  return m === 0 ? `${h} Uhr` : `${h}.${String(m).padStart(2, "0")} Uhr`;
}

/** Written Turkish: "14.40", "15"; with a case the ending follows the last spoken number: "14.40'ta", "16.15'e", "15'e". */
export function trDigitalSaid(min: number, c?: TrCase): string {
  const [h, m] = hmOf(min);
  if (m === 0) return c ? trCase(h, c) : String(h);
  if (!c) return `${h}.${String(m).padStart(2, "0")}`;
  return `${h}.${m < 10 ? `0${trCase(m, c)}` : trCase(m, c)}`;
}

/** A duration in words: "1 Stunde und 35 Minuten", "2 Stunden", "40 Minuten". */
export function durDe(min: number): string {
  const [h, m] = hmOf(min);
  const out: string[] = [];
  if (h > 0) out.push(count(h, STUNDE).de);
  if (m > 0) out.push(count(m, MINUTE).de);
  return out.join(" und ");
}

/** "1 saat 35 dakika", "2 saat", "40 dakika". */
export function durTr(min: number): string {
  const [h, m] = hmOf(min);
  const out: string[] = [];
  if (h > 0) out.push(`${h} saat`);
  if (m > 0) out.push(`${m} dakika`);
  return out.join(" ");
}

/** Short, for chips, segment labels and option faces: "1 Std. 35 Min.", "40 Min.", "2 Std.". */
export function durShortDe(min: number): string {
  const [h, m] = hmOf(min);
  const out: string[] = [];
  if (h > 0) out.push(`${h} Std.`);
  if (m > 0) out.push(`${m} Min.`);
  return out.join(" ");
}

/** "1 sa. 35 dk.", "40 dk.", "2 sa.". */
export function durShortTr(min: number): string {
  const [h, m] = hmOf(min);
  const out: string[] = [];
  if (h > 0) out.push(`${h} sa.`);
  if (m > 0) out.push(`${m} dk.`);
  return out.join(" ");
}

export const durShort = (min: number): Bi => ({ de: durShortDe(min), tr: durShortTr(min) });
export const durSaid = (min: number): Bi => ({ de: durDe(min), tr: durTr(min) });
export const timeSaid = (min: number): Bi => ({ de: deDigitalSaid(min), tr: `saat ${trDigitalSaid(min)}` });

export const T = {
  title: { de: "Wie lange dauert es?", tr: "Ne kadar sürer?" }, // NEW
  intro: {
    de: "Miau! Heute backen wir mit Oma einen Apfelkuchen und fahren mit dem Zug zu Opa. Die grosse Uhr zeigt uns, wie lange alles dauert.",
    tr: "Miyav! Bugün babaanneyle elmalı kek pişiriyoruz ve trenle dedeye gidiyoruz. Büyük saat her şeyin ne kadar sürdüğünü bize gösteriyor.",
  }, // NEW
  helpIntro: { de: "Heute messen wir Zeit mit einer grossen Uhr. Klick auf Los geht's.", tr: "Bugün büyük bir saatle zamanı ölçüyoruz. Hadi başlayalım'a tıkla." }, // NEW

  // Bake: the names of the hands, then the slow way in fives.
  bakeNames: { de: "Es ist 10.40 Uhr, der Kuchen kommt in den Ofen. Tipp auf den grossen Zeiger.", tr: "Saat 10.40, kek fırına giriyor. Yelkovana dokun." }, // NEW
  hintTapHand: { de: "Tipp auf den grossen Zeiger.", tr: "Yelkovana dokun." }, // NEW
  helpNames: {
    de: "Die Uhr hat zwei Zeiger. Der grosse Zeiger ist der lange, mit dem runden Knopf an der Spitze. Tipp auf den Knopf.",
    tr: "Saatin iki ibresi var. Yelkovan uzun olan ibre, ucunda yuvarlak bir düğme var. Düğmeye dokun.",
  }, // NEW
  yelkovanTap: { de: "Genau, der grosse Zeiger, der Minutenzeiger!", tr: "Evet, bu yelkovan, dakikaları gösterir!" }, // NEW
  akrepTap: {
    de: "Das ist der kleine Zeiger, der Stundenzeiger. Er geht von selbst mit. Dreh am grossen Zeiger.",
    tr: "Bu akrep, saati gösterir. Yelkovanla birlikte kendi kendine ilerler. Yelkovanı çevir.",
  }, // NEW
  bakeTurn: {
    de: "Oma holt den Kuchen um 11.15 Uhr heraus, dort steht die Fahne. Zieh den grossen Zeiger am runden Knopf bis zur Fahne, oder klick auf die 3.",
    tr: "Babaanne keki saat 11.15'te çıkarıyor, bayrak orada. Yelkovanı yuvarlak düğmesinden tutup bayrağa kadar çevir ya da 3'e tıkla.",
  }, // NEW
  hintBake: { de: "Dreh den grossen Zeiger bis 11.15 Uhr.", tr: "Yelkovanı saat 11.15'e kadar çevir." }, // NEW
  helpBake: {
    de: "Um 11.15 Uhr zeigt der grosse Zeiger auf die 3, dort steht die Fahne mit dem Kuchen. Zieh den runden Knopf im Kreis bis zur 3, oder klick auf die 3.",
    tr: "Saat 11.15'te yelkovan 3'ü gösterir, kekli bayrak orada. Yuvarlak düğmeyi daire çizerek 3'e kadar sürükle ya da 3'e tıkla.",
  }, // NEW
  bakePast: (t: number): Bi => ({
    de: `Die Uhr zeigt ${deDigitalSaid(t)}. Der Kuchen kommt um 11.15 Uhr heraus. Dreh den grossen Zeiger zurück bis zur Fahne.`,
    tr: `Saat ${trDigitalSaid(t, "acc")} gösteriyor. Kek saat 11.15'te çıkıyor. Yelkovanı bayrağa kadar geri çevir.`,
  }), // NEW
  bakeDone: { de: "Viertel nach elf: Der Kuchen ist fertig! 35 Minuten, in Fünfern gezählt.", tr: "On biri çeyrek geçiyor: Kek hazır! Beşer beşer saydık: 35 dakika." }, // NEW num-ok: fixed 35
  bakeSlow: {
    de: "Fünfer zählen klappt. Für die lange Zugfahrt brauchen wir aber ganz viele Fünfer. Klick auf Weiter.",
    tr: "Beşer saymak iyi gidiyor. Ama uzun tren yolculuğu için çok fazla beşlik gerekir. Devam'a tıkla.",
  }, // NEW
  hintNext: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
  helpNext: { de: "Dieses Stück ist geschafft. Klick auf Weiter, dann geht es weiter.", tr: "Bu kısım bitti. Devam'a tıkla, sonra devam ediyoruz." }, // NEW

  // Claim: KI-tty's quick sum, tested with two whole rounds.
  claim: {
    de: "Ab zu Opa! Der Zug fährt um 14.40 Uhr ab und ist um 16.15 Uhr da. 16 minus 14 ist 2: Die Fahrt dauert 2 Stunden!",
    tr: "Hadi dedeye! Tren 14.40'ta kalkıyor, 16.15'te varıyor. 16 eksi 14, 2 eder: Yolculuk 2 saat sürer!",
  }, // NEW num-ok: fixed 2
  claimTest: { de: "Prüf mich! Eine ganze Runde vom grossen Zeiger ist eine Stunde. Dreh ihn 2 ganze Runden.", tr: "Beni kontrol et! Yelkovanın tam bir turu bir saattir. Onu 2 tam tur çevir." }, // NEW num-ok: fixed 2
  hintRounds: { de: "Dreh den grossen Zeiger 2 ganze Runden.", tr: "Yelkovanı 2 tam tur çevir." }, // NEW num-ok: fixed 2
  helpRounds: {
    de: "Der grosse Zeiger steht auf der 8. Zieh den runden Knopf einmal ganz herum, bis er wieder auf der 8 steht: Das ist eine Runde. Oder klick auf den runden Pfeil.",
    tr: "Yelkovan 8'de duruyor. Yuvarlak düğmeyi yeniden 8'e gelene kadar bir kez tam çevir: Bu bir tur. Ya da yuvarlak oka tıkla.",
  }, // NEW
  round1: { de: "Eine Runde, eine Stunde: 15.40 Uhr. Noch eine Runde!", tr: "Bir tur, bir saat: saat 15.40. Bir tur daha!" }, // NEW
  round2: { de: "Zwei Runden: 16.40 Uhr. Wo ist der Zug jetzt?", tr: "İki tur: saat 16.40. Tren şimdi nerede?" }, // NEW
  judgeAsk: { de: "Was meinst du: Sind meine 2 Stunden zu kurz, genau richtig oder zu lang?", tr: "Ne dersin: 2 saatim fazla kısa mı, tam doğru mu, fazla uzun mu?" }, // NEW num-ok: fixed 2
  btnShort: { de: "Zu kurz", tr: "Fazla kısa" }, // NEW
  btnExact: { de: "Genau richtig", tr: "Tam doğru" }, // NEW
  btnLong: { de: "Zu lang", tr: "Fazla uzun" }, // NEW
  hintJudge: { de: "Klick auf deine Meinung.", tr: "Fikrine tıkla." }, // NEW
  helpJudge: {
    de: "Opas Bahnhof ist bei 16.15 Uhr. Schau, wo der Zug nach 2 Runden steht. Dann klick auf deine Meinung.",
    tr: "Dedenin istasyonu 16.15'te. 2 turdan sonra trenin nerede durduğuna bak. Sonra fikrine tıkla.",
  }, // NEW num-ok: fixed 2
  judgeRight: { de: "Ja, zu lang! Der Zug war schon um 16.15 Uhr bei Opa: 25 Minuten zu viel.", tr: "Evet, fazla uzun! Tren 16.15'te zaten dedenin yanındaydı: 25 dakika fazla." }, // NEW num-ok: fixed 25
  judgeNext: { de: "Ich brauche einen besseren Plan. Klick auf Weiter.", tr: "Daha iyi bir plana ihtiyacım var. Devam'a tıkla." }, // NEW
  judgeExact: {
    de: "Schau auf die Schienen: Der Zug steht bei 16.40 Uhr, Opas Bahnhof ist bei 16.15 Uhr. Was meinst du jetzt?",
    tr: "Raylara bak: Tren 16.40'ta duruyor, dedenin istasyonu 16.15'te. Şimdi ne dersin?",
  }, // NEW
  judgeShort: { de: "Schau auf die Schienen: Der Zug ist schon an Opas Bahnhof vorbei. Was meinst du jetzt?", tr: "Raylara bak: Tren dedenin istasyonunu çoktan geçti. Şimdi ne dersin?" }, // NEW

  // Split: she finds the first stop, then the three parts.
  splitFind: {
    de: "Ganze Runden kann ich gut zählen. Meine Runden ab 14.40 Uhr enden um 15.40 Uhr und um 16.40 Uhr, Opas Bahnhof liegt mitten in der zweiten Runde. Wo soll die erste ganze Runde beginnen? Tipp auf die Zahl.",
    tr: "Tam turları kolayca sayarım. 14.40'tan başlayan turlarım 15.40'ta ve 16.40'ta bitiyor, dedenin istasyonu ikinci turun ortasında kalıyor. İlk tam tur nerede başlamalı? Sayıya dokun.",
  }, // NEW
  hintFind: { de: "Tipp, wo die erste Runde beginnt.", tr: "İlk turun başladığı yere dokun." }, // NEW
  helpFind: {
    de: "Jede Runde soll bei einer vollen Stunde beginnen. Um 15 Uhr beginnt so eine Runde. Wo steht der grosse Zeiger um 15 Uhr? Tipp auf diese Zahl.",
    tr: "Her tur tam saatte başlamalı. Saat 15'te böyle bir tur başlar. Saat 15'te yelkovan nerede durur? O sayıya dokun.",
  }, // NEW
  findStart: { de: "Da steht der grosse Zeiger jetzt, bei 14.40 Uhr. Wohin drehen wir ihn zuerst?", tr: "Yelkovan şimdi orada, 14.40'ta. Önce onu nereye çevirelim?" }, // NEW
  findOther: (n: number, t: number): Bi => ({
    de: `Bei der ${n} wäre es ${deDigitalSaid(t)}. Wir suchen 15 Uhr: Wo steht der grosse Zeiger dann?`,
    tr: `${trCase(n, "loc")} saat ${trDigitalSaid(t)} olurdu. Saat 15'i arıyoruz: Yelkovan o zaman nerede durur?`,
  }), // NEW
  findRight: { de: "Ja, die 12! Dort ist es 15 Uhr, die volle Stunde. Ab da passt jede Runde genau.", tr: "Evet, 12! Orada saat 15, tam saat. Oradan sonra her tur tam oturur." }, // NEW
  planName: {
    de: "Unser Plan: erst bis zur vollen Stunde, dann ganze Runden, dann der Rest. Dreh den grossen Zeiger bis zur 12.",
    tr: "Planımız: önce tam saate kadar, sonra tam turlar, sonra kalan. Yelkovanı 12'ye kadar çevir.",
  }, // NEW
  hintToHour: { de: "Dreh den grossen Zeiger bis zur 12.", tr: "Yelkovanı 12'ye kadar çevir." }, // NEW
  helpToHour: {
    de: "Der Zug fährt um 14.40 Uhr ab, der grosse Zeiger steht auf der 8. Zieh den runden Knopf bis zur Fahne an der 12, oder klick auf die 12. Dann ist es 15 Uhr.",
    tr: "Tren 14.40'ta kalkıyor, yelkovan 8'de duruyor. Yuvarlak düğmeyi 12'deki bayrağa kadar sürükle ya da 12'ye tıkla. O zaman saat 15 olur.",
  }, // NEW
  part1Done: { de: "20 Minuten bis 15 Uhr. Das erste Stück liegt auf den Schienen.", tr: "Saat 15'e kadar 20 dakika. İlk parça rayların üstünde." }, // NEW
  part2Do: {
    de: "Jetzt eine ganze Runde, von 15 bis 16 Uhr. Zieh den Knopf einmal herum, oder klick auf den runden Pfeil.",
    tr: "Şimdi bir tam tur, saat 15'ten 16'ya. Düğmeyi bir kez tam çevir ya da yuvarlak oka tıkla.",
  }, // NEW
  hintRound: { de: "Dreh den grossen Zeiger einmal rundherum.", tr: "Yelkovanı bir tam tur çevir." }, // NEW
  helpRound: {
    de: "Der grosse Zeiger steht auf der 12. Zieh den runden Knopf im Kreis, bis er wieder auf der 12 ist, oder klick auf den runden Pfeil. Schau dabei auf den kleinen Zeiger.",
    tr: "Yelkovan 12'de duruyor. Yuvarlak düğmeyi yeniden 12'ye gelene kadar daire çizerek çevir ya da yuvarlak oka tıkla. Bu sırada akrebe bak.",
  }, // NEW
  part2Done: { de: "Eine Runde, eine Stunde! Der kleine Zeiger ist von der 3 zur 4 gegangen: 16 Uhr.", tr: "Bir tur, bir saat! Akrep 3'ten 4'e geçti: Saat 16." }, // NEW
  part3Do: { de: "Jetzt noch der Rest bis 16.15 Uhr. Dreh weiter.", tr: "Şimdi kalan parça, saat 16.15'e kadar. Çevirmeye devam et." }, // NEW
  hintRest: { de: "Dreh den grossen Zeiger bis 16.15 Uhr.", tr: "Yelkovanı saat 16.15'e kadar çevir." }, // NEW
  helpRest: {
    de: "Um 16.15 Uhr zeigt der grosse Zeiger auf die 3, dort steht die Fahne. Zieh den runden Knopf bis zur 3, oder klick auf die 3.",
    tr: "Saat 16.15'te yelkovan 3'ü gösterir, bayrak orada. Yuvarlak düğmeyi 3'e kadar sürükle ya da 3'e tıkla.",
  }, // NEW
  part3Done: { de: "15 Minuten. Viertel nach vier: Wir sind bei Opa!", tr: "15 dakika. Dördü çeyrek geçiyor: Dedenin yanındayız!" }, // NEW
  sumAsk: { de: "Drei Stücke liegen auf den Schienen. Wie lange dauert die ganze Fahrt? Klick auf die Dauer.", tr: "Raylarda üç parça var. Bütün yolculuk ne kadar sürer? Süreye tıkla." }, // NEW
  hintSum: { de: "Zähl zusammen und klick auf die Dauer.", tr: "Topla ve süreye tıkla." }, // NEW
  helpSum: {
    de: "Auf den Schienen stehen 20 Minuten, 1 Stunde und 15 Minuten. Zähl zuerst die Minuten zusammen, dann die Stunde dazu. Klick unten auf die Dauer.",
    tr: "Raylarda 20 dakika, 1 saat ve 15 dakika yazıyor. Önce dakikaları topla, sonra saati ekle. Aşağıda süreye tıkla.",
  }, // NEW num-ok: fixed numbers
  sumRight: { de: "Genau, 1 Stunde und 35 Minuten! Klick auf Weiter.", tr: "Evet, 1 saat 35 dakika! Devam'a tıkla." }, // NEW num-ok: fixed
  sumMiss75: { de: "Schau das leuchtende Stück an: Die 20 Minuten gehören auch dazu.", tr: "Parlayan parçaya bak: 20 dakika da ekleniyor." }, // NEW num-ok: fixed 20
  sumMiss120: { de: "2 Stunden war mein schneller Trick. Zähl die drei leuchtenden Stücke zusammen.", tr: "2 saat benim kestirme yolumdu. Parlayan üç parçayı topla." }, // NEW num-ok: fixed 2

  // Why.
  whyAsk: { de: "Warum fahren wir zuerst bis zur vollen Stunde? Klick auf den besten Grund.", tr: "Neden önce tam saate kadar gidiyoruz? En iyi nedene tıkla." }, // NEW
  whyA: {
    de: "Ab der vollen Stunde zähle ich die ganzen Stunden leicht ab. Am Ende zeigt der grosse Zeiger die Minuten, die übrig sind.",
    tr: "Tam saatten sonra tam saatleri kolayca sayarım. Sonunda yelkovan kalan dakikaları gösterir.",
  }, // NEW
  whyB: { de: "Bis zur vollen Stunde sind es immer 20 Minuten.", tr: "Tam saate kadar her zaman 20 dakika vardır." }, // NEW num-ok: a wrong reason to judge
  whyC: { de: "Ganze Stunden rechnet man immer so: 16 minus 14.", tr: "Tam saatler hep böyle hesaplanır: 16 eksi 14." }, // NEW
  whyRight: { de: "Genau! So zählt jede Minute genau einmal. Klick auf Weiter.", tr: "Evet! Böylece her dakika tam bir kez sayılır. Devam'a tıkla." }, // NEW
  whyGentleB: {
    de: "Heute waren es 20 Minuten. Schau die kleine Uhr: Ab 14.50 Uhr sind es 10 Minuten. Wähl noch einmal.",
    tr: "Bugün 20 dakikaydı. Küçük saate bak: 14.50'den 10 dakika. Bir daha seç.",
  }, // NEW num-ok: fixed 20 and 10
  whyGentleC: {
    de: "16 minus 14 zählt ab 14 Uhr. Der Zug fährt erst um 14.40 Uhr ab, darum war mein Trick 25 Minuten zu lang. Wähl noch einmal.",
    tr: "16 eksi 14, saat 14'ten sayar. Tren 14.40'ta kalkıyor, bu yüzden kestirme yolum 25 dakika fazla uzundu. Bir daha seç.",
  }, // NEW
  hintWhy: { de: "Klick auf den besten Grund.", tr: "En iyi nedene tıkla." }, // NEW
  helpWhy: {
    de: "Oben siehst du die drei Stücke der Fahrt. Lies die Karten. Klick auf die Karte, die erklärt, warum wir zuerst bis zur vollen Stunde fahren.",
    tr: "Yukarıda yolculuğun üç parçasını görüyorsun. Kartları oku. Neden önce tam saate gittiğimizi anlatan karta tıkla.",
  }, // NEW

  // The idea and what it is good for.
  idea: {
    de: "Das ist der Trick: Erst bis zur vollen Stunde. Dann ganze Runden, eine für jede Stunde. Dann der Rest. Am Ende zählst du alles zusammen.",
    tr: "İşte püf noktası: Önce tam saate kadar. Sonra tam turlar, her saat için bir tur. Sonra kalan. Sonunda hepsini toplarsın.",
  }, // NEW
  ideaUse: {
    de: "So findest du heraus, wie lange etwas dauert: eine Zugfahrt, ein Kuchen, ein Film, ein Schultag. Klick auf Beispiele.",
    tr: "Böylece bir şeyin ne kadar sürdüğünü bulursun: tren yolculuğu, kek, film, okul günü. Örnekler'e tıkla.",
  }, // NEW
  ideaCap1: { de: "bis zur vollen Stunde", tr: "tam saate kadar" }, // NEW
  ideaCap2: { de: "ganze Stunden", tr: "tam saatler" }, // NEW
  ideaCap3: { de: "der Rest", tr: "kalan" }, // NEW
  useTrain: { de: "Zugfahrt", tr: "Tren" }, // NEW caption, not spoken
  useCake: { de: "Kuchen", tr: "Kek" }, // NEW caption, not spoken
  useFilm: { de: "Film", tr: "Film" }, // NEW caption, not spoken
  useSchool: { de: "Schultag", tr: "Okul günü" }, // NEW caption, not spoken
  btnExamples: { de: "Beispiele", tr: "Örnekler" }, // NEW
  hintIdea: { de: "Klick auf Beispiele.", tr: "Örnekler'e tıkla." }, // NEW
  helpIdea: {
    de: "Die drei Bilder zeigen den Trick: bis zur vollen Stunde, ganze Stunden, der Rest. Klick auf Beispiele, oder gleich auf Jetzt üben.",
    tr: "Üç resim püf noktasını gösteriyor: tam saate kadar, tam saatler, kalan. Örnekler'e ya da hemen Şimdi dene'ye tıkla.",
  }, // NEW
  toIdea: { de: "Zurück zum Trick", tr: "Püf noktasına geri dön" }, // NEW aria label of the back arrow
  exPrev: { de: "Zurück zum Beispiel davor", tr: "Önceki örneğe geri dön" }, // NEW aria label of the back arrow

  // Examples.
  exPapa: {
    de: "Papa macht eine Velotour. Er fährt um 9.35 Uhr los und ist um 11.20 Uhr zurück. Tipp die Stücke an, von links nach rechts.",
    tr: "Baba bisiklet turuna çıkıyor. Saat 9.35'te yola çıkıyor, 11.20'de geri geliyor. Parçalara soldan sağa dokun.",
  }, // NEW
  exMama: { de: "Mama ist im Schwimmbad, von 13.45 Uhr bis 16.05 Uhr. Tipp die Stücke an, von links nach rechts.", tr: "Anne yüzme havuzunda, saat 13.45'ten 16.05'e kadar. Parçalara soldan sağa dokun." }, // NEW
  exOpa: { de: "Opa angelt am See, von 10.50 Uhr bis 11.30 Uhr. Tipp die Stücke an, von links nach rechts.", tr: "Dede gölde balık tutuyor, saat 10.50'den 11.30'a kadar. Parçalara soldan sağa dokun." }, // NEW
  hintExTap: { de: "Tipp die Stücke an, von links nach rechts.", tr: "Parçalara soldan sağa dokun." }, // NEW
  helpExTap: {
    de: "Tipp auf das nächste leere Stück auf dem Zeitstrahl, es hat einen gestrichelten Rand. Der grosse Zeiger dreht es, und du siehst, wie lange es ist.",
    tr: "Zaman çizgisinde kesik çizgili sıradaki boş parçaya dokun. Yelkovan onu çevirir ve ne kadar sürdüğünü görürsün.",
  }, // NEW
  exOrder: { de: "Wir gehen der Reihe nach: zuerst das leuchtende Stück.", tr: "Sırayla gidiyoruz: önce parlayan parça." }, // NEW
  exOpaNoHour: { de: "11 Uhr, die volle Stunde. Hier kommt gleich der Rest: Tipp auf das nächste Stück.", tr: "Saat 11, tam saat. Burada hemen kalan geliyor: Sonraki parçaya dokun." }, // NEW
  exAsk: { de: "Alle Stücke sind da. Wie lange dauert es zusammen? Klick auf die Dauer.", tr: "Bütün parçalar hazır. Hepsi birlikte ne kadar sürer? Süreye tıkla." }, // NEW
  helpExPick: {
    de: "Unter dem Zeitstrahl stehen die Stücke. Zähl zuerst die Minuten zusammen, dann die Stunden. Klick auf die Dauer.",
    tr: "Zaman çizgisinin altında parçalar yazıyor. Önce dakikaları, sonra saatleri topla. Süreye tıkla.",
  }, // NEW
  exRight: (d: number): Bi => ({ de: `Genau, ${durDe(d)}!`, tr: `Evet, ${durTr(d)}!` }), // NEW
  exNextHint: { de: "Klick auf Noch ein Beispiel oder auf Jetzt üben.", tr: "Bir örnek daha'ya ya da Şimdi dene'ye tıkla." }, // NEW
  exLast: { de: "Jetzt kannst du es allein. Klick auf Jetzt üben.", tr: "Artık tek başına yapabilirsin. Şimdi dene'ye tıkla." }, // NEW
  exMore: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  helpExDone: { de: "Das Beispiel ist fertig. Klick auf Noch ein Beispiel, oder auf Jetzt üben.", tr: "Örnek bitti. Bir örnek daha'ya ya da Şimdi dene'ye tıkla." }, // NEW

  // Misses, for the examples and the practice.
  missFirst: (f: number): Bi => ({ de: `Zähl auch das leuchtende Stück dazu: ${count(f, MINUTE).de} bis zur vollen Stunde.`, tr: `Parlayan parçayı da ekle: tam saate kadar ${f} dakika.` }), // NEW
  missRest: (r: number): Bi => ({ de: `Zähl auch das leuchtende Stück dazu: ${count(r, MINUTE).de} nach der vollen Stunde.`, tr: `Parlayan parçayı da ekle: tam saatten sonra ${r} dakika.` }), // NEW
  missSubtract: (a: number, b: number): Bi => ({
    de: `${a} minus ${b} zählt ab ${b} Uhr. Der Start ist später: Zähl die Stücke auf dem Zeitstrahl zusammen.`,
    tr: `${a} eksi ${b}, saat ${trCase(b, "abl")} sayar. Başlangıç daha geç: Zaman çizgisindeki parçaları topla.`,
  }), // NEW
  missSubtractShort: (a: number, b: number): Bi => ({
    de: `${a} minus ${b} zählt nur von ${b} Uhr bis ${a} Uhr. Das leuchtende Stück nach ${a} Uhr gehört auch dazu: Zähl die Stücke auf dem Zeitstrahl zusammen.`,
    tr: `${a} eksi ${b}, sadece saat ${trCase(b, "abl")} saat ${trCase(a, "dat")} kadar sayar. Saat ${trCase(a, "abl")} sonraki parlayan parça da ekleniyor: Zaman çizgisindeki parçaları topla.`,
  }), // NEW
  missStartMin: (sm: number, f: number): Bi => ({
    de: `Beim Start zeigt die Uhr ${sm} Minuten. Bis zur vollen Stunde sind es ${count(f, MINUTE).de}.`, // num-ok: sm is a multiple of 5
    tr: `Başlangıçta saat ${sm} dakikayı gösteriyor. Tam saate kadar ${f} dakika var.`,
  }), // NEW
  missHour: (h: number): Bi => ({ de: `Zähl die Stunden-Stücke noch einmal: ${count(h, STUNDE).de}, eine Runde für jede Stunde.`, tr: `Saat parçalarını bir daha say: ${h} saat, her saat için bir tur.` }), // NEW
  missHour0: { de: "Hier kommt nach der vollen Stunde gleich der Rest. Zähl die zwei Stücke zusammen.", tr: "Burada tam saatten sonra hemen kalan geliyor. İki parçayı topla." }, // NEW
  missRestSide: (r: number): Bi => ({ de: `Das letzte Stück geht von der vollen Stunde bis zum Ende: ${count(r, MINUTE).de}.`, tr: `Son parça tam saatten bitişe kadar gider: ${r} dakika.` }), // NEW
  missRecount: { de: "Zähl die Stücke auf dem Zeitstrahl noch einmal zusammen: zuerst die Minuten, dann die Stunden.", tr: "Zaman çizgisindeki parçaları bir daha topla: önce dakikaları, sonra saatleri." }, // NEW

  // Practice.
  setTrain: { de: "Die Zugfahrt zu Opa", tr: "Dedeye tren yolculuğu" }, // NEW
  setBike: { de: "Papas Velotour", tr: "Babanın bisiklet turu" }, // NEW
  setSwim: { de: "Mamas Schwimmstunde", tr: "Annenin yüzme dersi" }, // NEW
  setHike: { de: "Omas Wanderung", tr: "Babaannenin yürüyüşü" }, // NEW
  pAsk: (set: Bi, s: number, e: number): Bi => ({
    de: `${set.de}: von ${deDigitalSaid(s)} bis ${deDigitalSaid(e)}. Wie lange dauert es? Dreh den grossen Zeiger Stück für Stück, oder klick gleich auf die Dauer.`,
    tr: `${set.tr}: saat ${trDigitalSaid(s, "abl")} ${trDigitalSaid(e, "dat")} kadar. Ne kadar sürer? Yelkovanı parça parça çevir ya da hemen süreye tıkla.`,
  }), // NEW
  pAskEnd: (set: Bi, s: number, d: number): Bi => ({
    de: `${set.de} beginnt um ${deDigitalSaid(s)} und dauert ${durDe(d)}. Um wie viel Uhr ist sie zu Ende? Dreh den grossen Zeiger, bis auf dem Kärtchen fertig steht.`,
    tr: `${set.tr} saat ${trDigitalSaid(s, "loc")} başlıyor ve ${durTr(d)} sürüyor. Saat kaçta bitiyor? Kart bitti diyene kadar yelkovanı çevir.`,
  }), // NEW
  hintPractice: { de: "Dreh den grossen Zeiger oder klick auf die Dauer.", tr: "Yelkovanı çevir ya da süreye tıkla." }, // NEW
  hintPracticeEnd: { de: "Dreh bis fertig, dann klick auf die Uhrzeit.", tr: "Bitti diyene kadar çevir, sonra saate tıkla." }, // NEW
  helpPractice: {
    de: "Links ist die Uhr, unten der Zeitstrahl mit den vollen Stunden. Dreh den grossen Zeiger bis zur nächsten Fahne: zuerst bis zur vollen Stunde, dann ganze Runden, dann den Rest. Für eine ganze Runde hilft der runde Pfeil. Zähl die Stücke zusammen und klick auf die Dauer.",
    tr: "Solda saat, aşağıda tam saatleriyle zaman çizgisi var. Yelkovanı bir sonraki bayrağa kadar çevir: önce tam saate, sonra tam turlar, sonra kalan. Tam bir tur için yuvarlak ok yardım eder. Parçaları topla ve süreye tıkla.",
  }, // NEW
  helpPracticeEnd: {
    de: "Das Kärtchen rechts zeigt, wie viel Zeit noch fehlt. Dreh den grossen Zeiger: zuerst bis zur vollen Stunde, dann ganze Runden, dann den Rest, bis auf dem Kärtchen fertig steht. Dann lies die Uhr und klick auf die Uhrzeit.",
    tr: "Sağdaki kart ne kadar zaman kaldığını gösteriyor. Yelkovanı çevir: önce tam saate, sonra tam turlar, sonra kalan, ta ki kart bitti diyene kadar. Sonra saati oku ve saate tıkla.",
  }, // NEW
  pPart1: (f: number, h: number): Bi => ({ de: `${count(f, MINUTE).de} bis ${h} Uhr.`, tr: `Saat ${trCase(h, "dat")} kadar ${f} dakika.` }), // NEW
  pHour: { de: "Eine Runde, eine Stunde.", tr: "Bir tur, bir saat." }, // NEW
  pNoHour: { de: "Volle Stunde! Jetzt kommt gleich der Rest.", tr: "Tam saat! Şimdi hemen kalan geliyor." }, // NEW
  pRest: (r: number): Bi => ({ de: `Noch ${count(r, MINUTE).de}, fertig.`, tr: `${r} dakika daha, bitti.` }), // NEW num-ok: count() picks the form
  pAll: { de: "Alle Stücke sind da. Zähl sie zusammen und klick auf die Dauer.", tr: "Bütün parçalar hazır. Onları topla ve süreye tıkla." }, // NEW
  pAllEnd: { de: "Fertig! Lies die Uhr und klick auf die Uhrzeit.", tr: "Bitti! Saati oku ve saate tıkla." }, // NEW
  pRight: (d: number): Bi => ({ de: `Genau: ${durDe(d)}! Klick auf Nochmal.`, tr: `Evet: ${durTr(d)}! Bir daha'ya tıkla.` }), // NEW
  pRightEnd: (e: number): Bi => ({ de: `Genau, um ${deDigitalSaid(e)}! Klick auf Nochmal.`, tr: `Evet, saat ${trDigitalSaid(e, "loc")}! Bir daha'ya tıkla.` }), // NEW
  pEndMissRest: (h: number, r: number): Bi => ({ de: `${h} Uhr ist die volle Stunde. Dazu kommen noch ${count(r, MINUTE).de}.`, tr: `Saat ${h} tam saat. Üstüne ${r} dakika daha geliyor.` }), // NEW num-ok: r is 5 to 55
  pEndMissHour: { de: "Zähl die ganzen Runden noch einmal, eine Runde für jede Stunde.", tr: "Tam turları bir daha say, her saat için bir tur." }, // NEW
  pEndMissFirst: (f: number): Bi => ({
    de: `Bis zur vollen Stunde gehen schon ${count(f, MINUTE).de} weg. Danach kommt nur noch der Rest.`,
    tr: `Tam saate kadar ${f} dakika harcanıyor. Ondan sonra sadece kalan eklenir.`,
  }), // NEW
  pPast: (n: number): Bi => ({ de: `${count(n, MINUTE).de} zu weit. Dreh den grossen Zeiger zurück, bis auf dem Kärtchen fertig steht.`, tr: `${n} dakika fazla ileri gittin. Kart bitti diyene kadar yelkovanı geri çevir.` }), // NEW

  // Chips, signs, buttons and labels on the board.
  chipOven: { de: "In den Ofen", tr: "Fırına" }, // NEW
  chipOut: { de: "Heraus", tr: "Fırından" }, // NEW
  chipDepart: { de: "Abfahrt", tr: "Kalkış" }, // NEW
  chipArrive: { de: "Ankunft", tr: "Varış" }, // NEW
  chipFrom: { de: "Start", tr: "Başlangıç" }, // NEW
  chipTo: { de: "Ende", tr: "Bitiş" }, // NEW
  chipDur: { de: "Dauer", tr: "Süre" }, // NEW
  chipLeft: (n: number): Bi => ({ de: `noch ${durShortDe(n)}`, tr: `kalan ${durShortTr(n)}` }), // NEW num-ok: a short duration with its unit
  chipDone: { de: "fertig", tr: "bitti" }, // NEW
  chipOver: (n: number): Bi => ({ de: `${durShortDe(n)} zu weit`, tr: `${durShortTr(n)} fazla ileri` }), // NEW num-ok: a short duration with its unit
  roundStep: { de: "+1 Std.", tr: "+1 sa." }, // NEW
  ariaRoundStep: { de: "Eine ganze Runde weiter", tr: "Bir tam tur ileri" }, // NEW
  stationOpa: { de: "Opa", tr: "Dede" }, // NEW
  tagAkrep: { de: "kleiner Zeiger / Stundenzeiger", tr: "akrep" }, // NEW
  tagYelkovan: { de: "grosser Zeiger / Minutenzeiger", tr: "yelkovan" }, // NEW
  ariaYelkovan: {
    de: "Runder Knopf am grossen Zeiger, dem Minutenzeiger. Zum Drehen ziehen oder Pfeiltasten.",
    tr: "Yelkovanın yuvarlak düğmesi. Çevirmek için sürükle ya da ok tuşlarını kullan.",
  }, // NEW
  ariaAkrep: { de: "Kleiner Zeiger, Stundenzeiger", tr: "Akrep" }, // NEW
  ariaLong: { de: "Grosser Zeiger, Minutenzeiger", tr: "Yelkovan" }, // NEW
  ariaNumber: (n: number): Bi => ({ de: `Grosser Zeiger zur ${n}`, tr: `Yelkovanı ${trCase(n, "dat")}` }), // NEW
  ariaNumberAnswer: (n: number): Bi => ({ de: `Die ${n}`, tr: `${n}` }), // NEW
  ariaPiece: (i: number): Bi => ({ de: `Stück ${i}`, tr: `${i}. parça` }), // NEW
  ariaChoices: { de: "Wie lange dauert es?", tr: "Ne kadar sürer?" }, // NEW
  ariaChoicesEnd: { de: "Um wie viel Uhr?", tr: "Saat kaçta?" }, // NEW
  ariaClock: { de: "Die grosse Uhr", tr: "Büyük saat" }, // NEW aria only
  ariaLine: { de: "Zeitstrahl", tr: "Zaman çizgisi" }, // NEW aria only
} as const;
