// Story: Kastanien ausgleichen (the average). Unequal piles are levelled so everyone carries the same, the
// total stays the same, and a ribbon on a ladder finds the level fast: what lies above it fills the gaps below.
// Every line is a NEW draft that no native speaker has reviewed yet (ADR-0015).
// Turkish words to check with the family: kurdele (alternative şerit), kestane kebapçısı, kutucuk.
import { count } from "../../kit/numbers.ts";
import type { Bi, Who } from "../../kit/index.ts";

/** A thing on the board, with its German forms for count() and the German "one" for a piece label. */
export interface Noun {
  readonly de: readonly [single: string, many: string];
  readonly tr: string;
  readonly deOne: string;
}

export type ItemKind = "nut" | "guetzli" | "box" | "tomato";

export const NOUN: Readonly<Record<ItemKind, Noun>> = {
  nut: { de: ["Kastanie", "Kastanien"], tr: "kestane", deOne: "Eine Kastanie" }, // NEW
  guetzli: { de: ["Guetzli", "Guetzli"], tr: "kurabiye", deOne: "Ein Guetzli" }, // NEW
  box: { de: ["Kästchen", "Kästchen"], tr: "kutucuk", deOne: "Ein Kästchen" }, // NEW
  tomato: { de: ["Tomate", "Tomaten"], tr: "domates", deOne: "Eine Tomate" }, // NEW
};
const GAP = { de: ["Lücke", "Lücken"], tr: "boşluk" } as const; // NEW

/** The family in story order, as a Bi; Turkish lower case inside a sentence. */
const FAMILY: Readonly<Record<Who, Bi>> = {
  papa: { de: "Papa", tr: "baba" },
  mama: { de: "Mama", tr: "anne" },
  dede: { de: "Opa", tr: "dede" },
  babaanne: { de: "Oma", tr: "babaanne" },
};
export const PEOPLE: readonly Who[] = ["papa", "mama", "dede", "babaanne"];

/** Monday to Friday, written as a label (capital) and inside a sentence. */
export const DAYS: readonly Bi[] = [
  { de: "Montag", tr: "Pazartesi" }, // NEW
  { de: "Dienstag", tr: "Salı" }, // NEW
  { de: "Mittwoch", tr: "Çarşamba" }, // NEW
  { de: "Donnerstag", tr: "Perşembe" }, // NEW
  { de: "Freitag", tr: "Cuma" }, // NEW
];
const DAY_TAG: readonly Bi[] = [
  { de: "Mo", tr: "Pzt" }, // NEW
  { de: "Di", tr: "Sal" }, // NEW
  { de: "Mi", tr: "Çar" }, // NEW
  { de: "Do", tr: "Per" }, // NEW
  { de: "Fr", tr: "Cum" }, // NEW
];
const lower = (b: Bi): Bi => ({ de: b.de, tr: b.tr.toLocaleLowerCase("tr") });
const list = (piles: readonly number[]): Bi => ({
  de: piles.map((n, i) => `${FAMILY[PEOPLE[i]].de} ${n}`).join(", "),
  tr: piles.map((n, i) => `${FAMILY[PEOPLE[i]].tr} ${n}`).join(", "),
});
const days = (minutes: readonly number[]): Bi => ({
  de: minutes.map((m, i) => (i === 0 ? `${DAYS[i].de} ${m} Minuten` : `${DAYS[i].de} ${m}`)).join(", "), // num-ok: minutes are at least 5
  tr: minutes.map((m, i) => (i === 0 ? `${lower(DAYS[i]).tr} ${m} dakika` : `${lower(DAYS[i]).tr} ${m}`)).join(", "),
});

export const T = {
  title: { de: "Kastanien ausgleichen", tr: "Kestaneleri eşitle" }, // NEW
  intro: {
    de: "Miau! Wir waren im Wald und haben Kastanien gesammelt. Jetzt tragen wir sie nach Hause.",
    tr: "Miyav! Ormanda kestane topladık. Şimdi onları eve taşıyoruz.",
  }, // NEW
  hintIntro: { de: "Klick auf Los geht's.", tr: "Hadi başlayalım'a tıkla." }, // NEW
  helpIntro: {
    de: "Heute geht es um Kastanien. Klick auf Los geht's, dann fangen wir an.",
    tr: "Bugün kestanelerle oynuyoruz. Hadi başlayalım'a tıkla, sonra başlıyoruz.",
  }, // NEW

  // Set 1: the slow way
  scene: {
    de: "Papa trägt 7 Kastanien, Mama 3, Opa 6 und Oma 4. Oma sagt: Alle sollen gleich viele nach Hause tragen.",
    tr: "Baba 7 kestane taşıyor, anne 3, dede 6, babaanne 4. Babaanne diyor ki: Herkes eve aynı sayıda kestane taşısın.",
  }, // NEW
  countFirst: { de: "Zuerst zählen wir alle zusammen.", tr: "Önce hepsini birlikte sayalım." }, // NEW
  total20: { de: "Zusammen sind es 20 Kastanien.", tr: "Hepsi 20 kestane." }, // NEW
  claim: {
    de: "Ich weiss, wie es fair wird! Alle tragen so viele wie Papa, 7 für jeden. Das geht mit unseren 20 Kastanien.",
    tr: "Nasıl adil olur, biliyorum! Herkes baba kadar taşısın, her birine 7 tane. Bizim 20 kestanemiz buna yeter.",
  }, // NEW: KI-tty's claim, false about the 20 (7 each needs 28)
  levelDo: {
    de: "Zuerst probierst du es mit diesen 20: Mach alle Haufen gleich hoch. Zieh eine Kastanie auf einen anderen Haufen, oder klick sie an und dann auf den Haufen.",
    tr: "Önce sen bu 20 kestaneyle dene: Bütün yığınları aynı yükseklikte yap. Bir kestaneyi başka bir yığına sürükle ya da önce kestaneye, sonra yığına tıkla.",
  }, // NEW
  listenFirst: { de: "Einen Moment, hör zuerst meinen Plan.", tr: "Bir saniye, önce planımı dinle." }, // NEW
  hintLevel: {
    de: "Zieh Kastanien auf andere Haufen, bis alle gleich hoch sind.",
    tr: "Bütün yığınlar aynı yükseklikte olana kadar kestaneleri başka yığınlara taşı.",
  }, // NEW
  helpLevel: {
    de: "Jeder hat einen Haufen Kastanien. Nimm die oberste Kastanie von einem Haufen und zieh sie auf einen anderen Haufen. Mach weiter, bis alle Haufen gleich hoch sind.",
    tr: "Herkesin bir yığın kestanesi var. Bir yığının en üstteki kestanesini al ve başka bir yığına sürükle. Bütün yığınlar aynı yükseklikte olana kadar devam et.",
  }, // NEW
  levelNudge: {
    de: "Schau, wer am meisten hat und wer am wenigsten. Gib vom höchsten Haufen eine Kastanie auf den kleinsten.",
    tr: "Bak, kimde en çok, kimde en az var. En yüksek yığından en küçük yığına bir kestane ver.",
  }, // NEW
  tooTall: {
    de: "Dieser Haufen ist schon ganz hoch. Bring die Kastanie auf einen kleinen Haufen.",
    tr: "Bu yığın zaten çok yüksek. Kestaneyi küçük bir yığına götür.",
  }, // NEW
  allFive: {
    de: "Alle haben 5! Jetzt zählen wir nochmal alle zusammen, immer 5 auf einmal.",
    tr: "Herkeste 5 tane var! Şimdi hepsini bir daha sayalım, beşer beşer.",
  }, // NEW
  stillTwenty: { de: "Wieder 20 Kastanien. Vorher 20, jetzt 20.", tr: "Yine 20 kestane. Önce 20, şimdi de 20." }, // NEW

  // The judgment
  claimAgain: {
    de: "Hm, ich bleibe dabei: Mit unseren 20 Kastanien trägt jeder 7, wie Papa. Was meinst du? Klick auf deine Antwort.",
    tr: "Hmm, ben yine aynı fikirdeyim: 20 kestanemizle herkes baba gibi 7 taşır. Sen ne dersin? Cevabına tıkla.",
  }, // NEW: the claim restated for her to judge
  enough: { de: "Mit 20 trägt jeder 5", tr: "20 ile herkes 5 taşır" }, // NEW
  fetch: { de: "Mit 20 trägt jeder 7", tr: "20 ile herkes 7 taşır" }, // NEW: KI-tty's claim as a button
  hintJudge: { de: "Wie viele trägt jeder mit den 20? Klick auf deine Antwort.", tr: "20 kestaneyle herkes kaç tane taşır? Cevabına tıkla." }, // NEW
  helpJudge: {
    de: "Ich sage: Mit 20 trägt jeder 7. Du hast die 20 schon gleich verteilt. Was stimmt? Klick auf eine der zwei Antworten.",
    tr: "Ben diyorum ki: 20 kestaneyle herkes 7 taşır. Sen 20 kestaneyi zaten eşit paylaştırdın. Hangisi doğru? İki cevaptan birine tıkla.",
  }, // NEW
  fetchGentle: {
    de: "Schau: Alle 20 sind verteilt, und jeder hat 5. Für 7 bei jedem bräuchten wir 28. Zählen wir nach.",
    tr: "Bak: 20 kestanenin hepsi paylaştırıldı ve herkeste 5 var. Herkese 7 için 28 kestane gerekirdi. Bir daha sayalım.",
  }, // NEW
  recount: { de: "Nochmal zählen", tr: "Bir daha say" }, // NEW

  // WHY
  whyA: {
    de: "Wir haben nur Kastanien verschoben. 20 bleiben 20, das gibt 5 für jeden.",
    tr: "Sadece kestanelerin yerini değiştirdik. 20 yine 20, bu da herkese 5 eder.",
  }, // NEW
  whyB: { de: "Der faire Haufen ist der grösste.", tr: "Adil yığın en büyük yığındır." }, // NEW: a reason she must judge
  whyC: { de: "Weil wir 4 sind, gibt es 4 und 1, also 5 für jeden.", tr: "Çünkü 4 kişiyiz, 4 artı 1, yani herkese 5." }, // NEW: right number, wrong reason
  hintWhy: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru sebebe tıkla." }, // NEW
  whyOnce: { de: "Wähl noch einmal einen Grund.", tr: "Bir sebep daha seç." }, // NEW
  helpWhy: {
    de: "Schau dir die drei Karten an. Such den Grund, der für dich stimmt, und klick auf seine Karte.",
    tr: "Üç karta bak. Sana göre doğru sebebi bul ve kartına tıkla.",
  }, // NEW
  whyGentleB: {
    de: "Der grösste Haufen war Papas 7. 7 für jeden wären 7, 14, 21, 28. Wir haben 20. Zählen wir nach.",
    tr: "En büyük yığın babanın 7 kestanesiydi. Herkese 7 olsa 7, 14, 21, 28 eder. Bizde 20 var. Bir daha sayalım.",
  }, // NEW
  whyGentleC: {
    de: "4 und 1 gibt 5, das stimmt. Hätten wir 24 Kastanien, wären wir immer noch 4, und jeder hätte 6. Was jeder bekommt, kommt von den 20. Zählen wir nach.",
    tr: "4 artı 1, 5 eder, bu doğru. 24 kestanemiz olsaydı yine 4 kişi olurduk ve herkese 6 düşerdi. Herkese düşen sayı 20 kestaneden geliyor. Bir daha sayalım.",
  }, // NEW
  right: {
    de: "Schnurr! Du hast recht. Wir haben nur verschoben, darum bleiben es 20. Und 20 reichen für 5 bei jedem.",
    tr: "Mır mır! Haklısın. Sadece yer değiştirdik, bu yüzden yine 20. 20 kestane de herkese 5'er tane yetiyor.",
  }, // NEW

  // Set 2: the ribbon
  set2: {
    de: "Am Sonntag sammeln wir wieder. Papa hat 8 Kastanien, Mama 3, Opa 6 und Oma 7.",
    tr: "Pazar günü yine kestane topluyoruz. Babada 8 kestane var, annede 3, dedede 6, babaannede 7.",
  }, // NEW
  ribbonOffer: {
    de: "Diesmal habe ich ein Band. Leg es zuerst auf die Stufe, wo du denkst, dass alle gleich hoch werden. Zieh das Band an die Leiter, oder klick es an und dann auf eine Stufe.",
    tr: "Bu sefer bir kurdelem var. Önce kurdeleyi, herkesin aynı yüksekliğe geleceğini düşündüğün basamağa koy. Kurdeleyi merdivene sürükle ya da önce kurdeleye, sonra bir basamağa tıkla.",
  }, // NEW
  hintRibbon: { de: "Leg das Band auf eine Stufe der Leiter.", tr: "Kurdeleyi merdivenin bir basamağına koy." }, // NEW
  helpRibbon: {
    de: "Links steht eine Leiter mit Stufen. Leg das Band auf eine Stufe. Dann siehst du, was über dem Band liegt und wo darunter Lücken sind.",
    tr: "Solda basamaklı bir merdiven var. Kurdeleyi bir basamağa koy. Sonra kurdelenin üstünde ne olduğunu ve altında nerede boşluk olduğunu görürsün.",
  }, // NEW
  aboveBelow: (a: number, b: number, item: Noun): Bi => ({
    de: `Über dem Band: ${count(a, item).de}. Darunter: ${count(b, GAP).de}.`,
    tr: `Kurdelenin üstünde ${a} ${item.tr}, altında ${b} boşluk var.`,
  }), // NEW
  missAsk: {
    de: "Passt das, was oben liegt, genau in die Lücken? Probier eine andere Stufe.",
    tr: "Üsttekiler boşluklara tam sığıyor mu? Başka bir basamak dene.",
  }, // NEW
  moveUp: { de: "Oben liegt mehr, als unten Lücken sind. Schieb das Band höher.", tr: "Üsttekiler boşluklardan fazla. Kurdeleyi yukarı kaydır." }, // NEW
  moveDown: { de: "Unten sind mehr Lücken, als oben liegt. Schieb das Band tiefer.", tr: "Boşluklar üsttekilerden fazla. Kurdeleyi aşağı kaydır." }, // NEW
  match: (n: number, item: Noun): Bi => ({
    de: `${count(n, item).de} oben, ${count(n, GAP).de} unten. Das passt genau!`,
    tr: `Üstte ${n} ${item.tr}, altta ${n} boşluk. Tam uyuyor!`,
  }), // NEW
  fillDo: {
    de: "Jetzt fülle die Lücken: Zieh, was über dem Band liegt, eins nach dem anderen auf einen Haufen mit Lücke. Du kannst es auch anklicken und dann den Haufen.",
    tr: "Şimdi boşlukları doldur: Kurdelenin üstündekileri tek tek, boşluğu olan bir yığına sürükle. İstersen önce üstüne, sonra yığına tıkla.",
  }, // NEW
  hintFill: { de: "Fülle die Lücken mit dem, was über dem Band liegt.", tr: "Boşlukları kurdelenin üstündekilerle doldur." }, // NEW
  helpFill: {
    de: "Über dem Band leuchtet, was zu viel ist. Unter dem Band sind leere Ringe: Das sind die Lücken. Zieh eins von oben auf einen Haufen mit Lücke.",
    tr: "Kurdelenin üstünde fazla olanlar parlıyor. Kurdelenin altında boş halkalar var: Bunlar boşluklar. Üstten birini boşluğu olan bir yığına sürükle.",
  }, // NEW
  noGap: {
    de: "Dieser Haufen reicht schon bis zum Band. Bring es auf einen Haufen mit Lücke.",
    tr: "Bu yığın zaten kurdeleye kadar geliyor. Onu boşluğu olan bir yığına götür.",
  }, // NEW
  set2Done: { de: "Alle haben 6! Das Band hat die 6 schon am Anfang gezeigt.", tr: "Herkeste 6 var! Kurdele 6'yı en başta gösterdi." }, // NEW
  toBig: { de: "Noch mehr Kastanien", tr: "Daha çok kestane" }, // NEW
  hintToBig: { de: "Klick auf Noch mehr Kastanien.", tr: "Daha çok kestane'ye tıkla." }, // NEW
  helpToBig: {
    de: "Alle Haufen sind gleich hoch. Klick auf Noch mehr Kastanien, dann wird es richtig gross.",
    tr: "Bütün yığınlar aynı yükseklikte. Daha çok kestane'ye tıkla, sonra iş büyüyor.",
  }, // NEW
  showBtn: { de: "Zeig es mir", tr: "Bana göster" }, // NEW
  hintShow: { de: "Leg das Band auf eine andere Stufe, oder klick auf Zeig es mir.", tr: "Kurdeleyi başka bir basamağa koy ya da Bana göster'e tıkla." }, // NEW
  helpShow: {
    de: "Leg das Band auf eine Stufe und vergleiche oben und unten. Oder klick auf Zeig es mir: Dann zeige ich es dir mit den ersten Kastanien.",
    tr: "Kurdeleyi bir basamağa koy, üstü ve altı karşılaştır. Ya da Bana göster'e tıkla: İlk kestanelerle sana göstereyim.",
  }, // NEW
  watch: {
    de: "Schau zu. Ich zeige es dir mit den ersten Kastanien: Papa 7, Mama 3, Opa 6 und Oma 4.",
    tr: "İzle. Sana ilk kestanelerle göstereyim: baba 7, anne 3, dede 6, babaanne 4.",
  }, // NEW
  demo6: {
    de: "Band auf 6: Oben liegt 1 Kastanie, unten sind 5 Lücken. Unten ist mehr, also tiefer.",
    tr: "Kurdele 6'da: Üstte 1 kestane, altta 5 boşluk. Alt daha fazla, o zaman aşağı.",
  }, // NEW
  demo5: { de: "Band auf 5: Oben 3, unten 3. Das passt genau. Alle bekommen 5.", tr: "Kurdele 5'te: Üstte 3, altta 3. Tam uyuyor. Herkes 5 alır." }, // NEW
  nowYou: {
    de: "Jetzt du, mit den neuen Kastanien. Leg das Band und vergleiche oben und unten.",
    tr: "Şimdi sen, yeni kestanelerle. Kurdeleyi koy, üstü ve altı karşılaştır.",
  }, // NEW

  // The big set: tens rods
  big: {
    de: "Opa bringt Kastanien zum Marronistand. Er steckt immer 10 auf einen Stab. Papa hat 38, Mama 42, Opa 41 und Oma 39.",
    tr: "Dede kestaneleri kestane kebapçısına götürüyor. Her çubuğa hep 10 kestane diziyor. Babada 38, annede 42, dedede 41, babaannede 39 var.",
  }, // NEW
  bigSlow: {
    de: "So viele! Eine nach der anderen zählen und verschieben wäre lange Arbeit. Die Zehnerstäbe bleiben, wie sie sind. Leg das Band an einen Zehner.",
    tr: "Ne kadar çok! Tek tek sayıp taşımak uzun sürer. Onluk çubuklar olduğu gibi kalıyor. Kurdeleyi bir onluğa koy.",
  }, // NEW
  hintBig: { de: "Leg das Band an einen Zehner.", tr: "Kurdeleyi bir onluğa koy." }, // NEW
  helpBig: {
    de: "Jeder Stab trägt 10 Kastanien. An der Leiter steht bei jedem Zehner eine Stufe: 10, 20, 30 und so weiter. Leg das Band auf eine Stufe und vergleiche oben und unten.",
    tr: "Her çubukta 10 kestane var. Merdivende her onluğun bir basamağı var: 10, 20, 30 diye gidiyor. Kurdeleyi bir basamağa koy, üstü ve altı karşılaştır.",
  }, // NEW
  bigLow: {
    de: "Über dem Band liegen ganze Zehnerstäbe, und darunter ist alles voll. Probier einen anderen Zehner.",
    tr: "Kurdelenin üstünde koca onluk çubuklar var, altı ise tamamen dolu. Başka bir onluk dene.",
  }, // NEW
  bigHigh: {
    de: "Über dem Band ist alles leer, und darunter sind viele Lücken. Probier einen anderen Zehner.",
    tr: "Kurdelenin üstü bomboş, altında ise çok boşluk var. Başka bir onluk dene.",
  }, // NEW
  bigDone: {
    de: "Alle haben 40! Du hast nur 3 Kastanien verschoben, und die Zehnerstäbe blieben einfach liegen.",
    tr: "Herkeste 40 var! Sadece 3 kestane taşıdın, onluk çubuklar da yerinde kaldı.",
  }, // NEW

  // The idea and what it is good for
  idea: {
    de: "Was jeder bekommt, wenn man alles gleich verteilt, heisst Durchschnitt. Papa 7, Mama 3, Opa 6 und Oma 4: Der Durchschnitt ist 5.",
    tr: "Her şey eşit paylaşılınca herkese düşen sayıya ortalama denir. Baba 7, anne 3, dede 6, babaanne 4: Ortalama 5.",
  }, // NEW
  ideaRibbon: {
    de: "Mit dem Band findest du ihn schnell: Wenn oben gleich viel liegt, wie unten Lücken sind, liegt das Band auf dem Durchschnitt.",
    tr: "Kurdeleyle onu hızlıca bulursun: Üstte kalanlar alttaki boşluklar kadar olunca, kurdele ortalamayı gösterir.",
  }, // NEW
  ideaCheck: {
    de: "Zum Prüfen am Schluss: Alle zusammen, geteilt durch die Anzahl Haufen. 20 geteilt durch 4 gibt 5.",
    tr: "En sonda kontrol için: Hepsinin toplamını yığın sayısına böl. 20 bölü 4, 5 eder.",
  }, // NEW
  useful: {
    de: "Im Durchschnitt hörst du oft: Im Juli ist es mittags im Durchschnitt 25 Grad warm. Ein Fussballteam schiesst im Durchschnitt 2 Tore pro Spiel. Wer in einer Woche 21 Franken ausgibt, gibt im Durchschnitt 3 Franken pro Tag aus.",
    tr: "Ortalama kelimesini sık duyarsın: Temmuzda öğlen hava ortalama 25 derece. Bir futbol takımı maç başına ortalama 2 gol atıyor. Bir haftada 21 frank harcayan, günde ortalama 3 frank harcar.",
  }, // NEW
  usefulPull: {
    de: "Und pass auf: Ein grosser Wert zieht den Durchschnitt nach oben. Hat einer sehr viele, steigt das Band für alle.",
    tr: "Bir de dikkat: Büyük bir değer ortalamayı yukarı çeker. Birinde çok fazla olunca kurdele herkes için yükselir.",
  }, // NEW
  hintIdea: { de: "Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpIdea: {
    de: "Du kennst jetzt den Durchschnitt und das Band. Klick auf Noch ein Beispiel, dann probieren wir es mit Guetzli. Oder klick auf Jetzt üben.",
    tr: "Artık ortalamayı ve kurdeleyi biliyorsun. Bir örnek daha'ya tıkla, kurabiyelerle deneyelim. Ya da Şimdi dene'ye tıkla.",
  }, // NEW

  // Examples
  exMore: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  exBack: { de: "Beispiele", tr: "Örnekler" }, // NEW
  toIdea: { de: "Zurück zum Trick", tr: "Numaraya geri dön" }, // NEW
  exPrev: { de: "Beispiel davor", tr: "Önceki örnek" }, // NEW
  helpExDone: {
    de: "Fertig, gut gemacht! Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.",
    tr: "Bitti, aferin! Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla.",
  }, // NEW
  helpExDoneLast: {
    de: "Fertig, gut gemacht! Jetzt kannst du üben. Klick auf Jetzt üben.",
    tr: "Bitti, aferin! Şimdi alıştırma yapabilirsin. Şimdi dene'ye tıkla.",
  }, // NEW
  exLastDo: { de: "Jetzt kannst du üben. Klick auf Jetzt üben.", tr: "Şimdi alıştırma yapabilirsin. Şimdi dene'ye tıkla." }, // NEW
  guetzli: {
    scene: {
      de: "Oma hat Guetzli gebacken und füllt sie in Gläser: Papa 6, Mama 2, Opa 5 und Oma 3. Alle sollen gleich viele bekommen. Leg das Band.",
      tr: "Babaanne kurabiye pişirdi ve kavanozlara koyuyor: baba 6, anne 2, dede 5, babaanne 3. Herkes aynı sayıda alsın. Kurdeleyi koy.",
    }, // NEW
    done: { de: "In jedem Glas sind 4 Guetzli. Im Durchschnitt sind es 4 pro Glas.", tr: "Her kavanozda 4 kurabiye var. Kavanoz başına ortalama 4 kurabiye düşüyor." }, // NEW
  },
  read: {
    scene: {
      de: "Mama liest jeden Abend: Montag 10 Minuten, Dienstag 20, Mittwoch 15, Donnerstag 25 und Freitag 30. Jedes Kästchen steht für 5 Minuten. Leg das Band.",
      tr: "Anne her akşam kitap okuyor: pazartesi 10 dakika, salı 20, çarşamba 15, perşembe 25, cuma 30. Her kutucuk 5 dakikayı gösteriyor. Kurdeleyi koy.",
    }, // NEW
    done: {
      de: "Jeder Tag hat 4 Kästchen, das sind 20 Minuten. Mama liest im Durchschnitt 20 Minuten pro Tag.",
      tr: "Her gün 4 kutucuk var, bu 20 dakika eder. Anne günde ortalama 20 dakika okuyor.",
    }, // NEW
  },
  tomato: {
    scene: {
      de: "Im Garten pflücken alle Tomaten: Papa 2, Mama 3, Opa 8 und Oma 3. Leg das Band.",
      tr: "Bahçede herkes domates topluyor: baba 2, anne 3, dede 8, babaanne 3. Kurdeleyi koy.",
    }, // NEW
    done: {
      de: "Der Durchschnitt ist 4. Opas 8 zieht das Band nach oben: Papa, Mama und Oma liegen darunter.",
      tr: "Ortalama 4. Dedenin 8 domatesi kurdeleyi yukarı çekiyor: Baba, anne ve babaanne kurdelenin altında kalıyor.",
    }, // NEW
  },

  // Labels on the board (read by screen readers, and the small texts in a column's foot)
  ribbon: { de: "Band", tr: "Kurdele" }, // NEW
  rung: (h: number): Bi => ({ de: `Stufe ${h}`, tr: `${h}. basamak` }), // NEW
  pileLabel: (place: Bi, n: number, item: Noun): Bi => ({
    de: `${place.de}: ${count(n, item).de}`,
    tr: `${place.tr}: ${n} ${item.tr}`,
  }), // NEW
  pieceLabel: (place: Bi, item: Noun): Bi => ({ de: `${place.de}: ${item.deOne} nehmen`, tr: `${place.tr}: bir ${item.tr} al` }), // NEW
  dayTag: (d: number): Bi => DAY_TAG[d],
  minutes: (m: number): Bi => ({ de: `${m} Min`, tr: `${m} dk` }), // NEW

  // Practice
  pSceneNuts: (piles: readonly number[]): Bi => ({
    de: `Neue Kastanien: ${list(piles).de}. Leg das Band.`,
    tr: `Yeni kestaneler: ${list(piles).tr}. Kurdeleyi koy.`,
  }), // NEW
  pSceneJars: (piles: readonly number[]): Bi => ({
    de: `Oma füllt neue Guetzli in Gläser: ${list(piles).de}. Leg das Band.`,
    tr: `Babaanne kavanozlara yeni kurabiyeler koyuyor: ${list(piles).tr}. Kurdeleyi koy.`,
  }), // NEW
  pSceneRead: (minutes: readonly number[]): Bi => ({
    de: `Mama liest: ${days(minutes).de}. Jedes Kästchen steht für 5 Minuten. Leg das Band.`,
    tr: `Anne kitap okuyor: ${days(minutes).tr}. Her kutucuk 5 dakikayı gösteriyor. Kurdeleyi koy.`,
  }), // NEW
  pSceneTens: (piles: readonly number[]): Bi => ({
    de: `Am Marronistand: ${list(piles).de}. Jeder Stab trägt 10. Leg das Band an einen Zehner.`,
    tr: `Kestane tezgâhında: ${list(piles).tr}. Her çubukta 10 kestane var. Kurdeleyi bir onluğa koy.`,
  }), // NEW
  pHow: {
    de: "Wenn oben gleich viel liegt, wie unten Lücken sind, liegt das Band richtig. Dann füllst du die Lücken.",
    tr: "Üstte kalanlar alttaki boşluklar kadar olunca kurdele doğru yerdedir. Sonra boşlukları doldurursun.",
  }, // NEW
  helpP: {
    de: "Leg das Band an die Leiter. Vergleiche, was über dem Band liegt, mit den Lücken darunter. Wenn es gleich viel ist, füllst du die Lücken.",
    tr: "Kurdeleyi merdivene koy. Kurdelenin üstündekileri altındaki boşluklarla karşılaştır. Eşit olunca boşlukları doldur.",
  }, // NEW
  helpPDone: { de: "Fertig, gut gemacht! Klick auf Nochmal. Oder probier Steiler.", tr: "Bitti, aferin! Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW
  pDone: (L: number, item: Noun): Bi => ({
    de: `Alle gleich hoch: ${count(L, item).de} für jeden. Der Durchschnitt ist ${L}.`,
    tr: `Hepsi aynı yükseklikte: her birine ${L} ${item.tr}. Ortalama ${L}.`,
  }), // NEW
  pDoneRead: (L: number): Bi => ({
    de: `Jeder Tag hat ${count(L, NOUN.box).de}, das sind ${5 * L} Minuten. Mama liest im Durchschnitt ${5 * L} Minuten pro Tag.`, // num-ok: 5 * L is at least 10
    tr: `Her gün ${L} kutucuk var, bu ${5 * L} dakika eder. Anne günde ortalama ${5 * L} dakika okuyor.`,
  }), // NEW
  pDoneTens: (L: number): Bi => ({
    de: `Alle haben ${L}. Die Zehnerstäbe blieben liegen, du hast nur einzelne Kastanien verschoben.`, // num-ok: L is 20 to 60
    tr: `Herkeste ${L} var. Onluk çubuklar yerinde kaldı, sadece tek tek kestaneleri taşıdın.`,
  }), // NEW
  pDoneOutlier: (L: number): Bi => ({
    de: `Der Durchschnitt ist ${L}. Der grosse Haufen zieht das Band über die drei kleinen.`,
    tr: `Ortalama ${L}. Büyük yığın kurdeleyi üç küçük yığının üstüne çekiyor.`,
  }), // NEW
  pCheck: (t: number, n: number, L: number): Bi => ({
    de: `Zum Prüfen: ${t} geteilt durch ${n} gibt ${L}.`,
    tr: `Kontrol: ${t} bölü ${n}, ${L} eder.`,
  }), // NEW
  pNextDo: { de: "Noch eine Runde? Klick auf Nochmal. Oder klick auf Steiler.", tr: "Bir tur daha? Bir daha'ya tıkla. Ya da Daha zor'a tıkla." }, // NEW
};

/** The name of a column's carrier, at the start of a label: a person, or a day of Mama's reading week. */
export type Carrier = { readonly who: Who } | { readonly day: number };
const LABEL: Readonly<Record<Who, Bi>> = {
  papa: { de: "Papa", tr: "Baba" },
  mama: { de: "Mama", tr: "Anne" },
  dede: { de: "Opa", tr: "Dede" },
  babaanne: { de: "Oma", tr: "Babaanne" },
};
export const placeName = (c: Carrier): Bi => ("who" in c ? LABEL[c.who] : DAYS[c.day]);
