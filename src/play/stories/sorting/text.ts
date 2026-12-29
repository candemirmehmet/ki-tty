// Story "sorting": compare two neighbours, swap, repeat until nothing swaps; then the clever way,
// merging two sorted rows. Every line here is NEW: a draft without a native-speaker review (ADR-0015).
// KIT lines (start, back, again, steeper, family names) come from the kit.
import { at, variants } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";

export type Kind = "pot" | "card" | "book";
const KINDS: readonly Kind[] = ["pot", "card", "book"];
/** The variants key of a kind, for lines recorded once per kind. */
export const kindKey = (kind: Kind): number => KINDS.indexOf(kind);
const byKind = (make: (kind: Kind) => Bi) => variants([0, 1, 2], (i) => make(at(KINDS, i)));
/** The variants key of a compare question: the kind, and which side holds the bigger one. */
export const cmpKey = (kind: Kind, leftBigger: boolean): number => 2 * kindKey(kind) + (leftBigger ? 0 : 1);
/** The variants key of a checked pair: pair i (1 to 4) and whether it fits. */
export const pairKey = (i: number, ok: boolean): number => 2 * i + (ok ? 1 : 0);

interface KindWords {
  readonly noun: Bi;
  readonly plural: Bi;
  readonly big: Bi;
  readonly small: Bi;
  readonly bigOne: Bi;
  readonly smallOne: Bi;
}

export const KIND: Readonly<Record<Kind, KindWords>> = {
  pot: {
    noun: { de: "Topf", tr: "saksı" }, // NEW
    plural: { de: "Töpfe", tr: "saksı" }, // NEW
    big: { de: "der grössere Topf", tr: "büyük saksı" }, // NEW
    small: { de: "der kleinere Topf", tr: "küçük saksı" }, // NEW
    bigOne: { de: "das Grössere", tr: "büyük olan" }, // NEW
    smallOne: { de: "Das Kleinere", tr: "küçük olan" }, // NEW
  },
  card: {
    noun: { de: "Karte", tr: "kart" }, // NEW
    plural: { de: "Karten", tr: "kart" }, // NEW
    big: { de: "die grössere Zahl", tr: "büyük sayı" }, // NEW
    small: { de: "die kleinere Zahl", tr: "küçük sayı" }, // NEW
    bigOne: { de: "die grössere Zahl", tr: "büyük sayı" }, // NEW
    smallOne: { de: "Die kleinere Zahl", tr: "küçük sayı" }, // NEW
  },
  book: {
    noun: { de: "Buch", tr: "kitap" }, // NEW
    plural: { de: "Bücher", tr: "kitap" }, // NEW
    big: { de: "das dickere Buch", tr: "kalın kitap" }, // NEW
    small: { de: "das dünnere Buch", tr: "ince kitap" }, // NEW
    bigOne: { de: "das Dickere", tr: "kalın olan" }, // NEW
    smallOne: { de: "Das Dünnere", tr: "ince olan" }, // NEW
  },
};

/** Which side is bigger, in cmpKey order: pot left, pot right, card left, card right, book left, book right. */
const CMP: readonly Bi[] = [
  { de: "Der linke Topf ist grösser.", tr: "Soldaki saksı daha büyük." }, // NEW
  { de: "Der rechte Topf ist grösser.", tr: "Sağdaki saksı daha büyük." }, // NEW
  { de: "Die linke Zahl ist grösser.", tr: "Soldaki sayı daha büyük." }, // NEW
  { de: "Die rechte Zahl ist grösser.", tr: "Sağdaki sayı daha büyük." }, // NEW
  { de: "Das linke Buch ist dicker.", tr: "Soldaki kitap daha kalın." }, // NEW
  { de: "Das rechte Buch ist dicker.", tr: "Sağdaki kitap daha kalın." }, // NEW
];
/** Turkish plural without a number in front: Saksılar, Kartlar, Kitaplar. */
const TR_PLURAL: Readonly<Record<Kind, string>> = { pot: "Saksılar", card: "Kartlar", book: "Kitaplar" };

export const T = {
  title: { de: "Ordnung auf Opas Regal", tr: "Dedenin rafında düzen" }, // NEW
  intro: {
    de: "Miau! Opa hat fünf Blumentöpfe, wie kleine Matrjoschkas. Sie stehen ganz durcheinander auf dem Regal. Er möchte sie vom kleinsten bis zum grössten aufstellen. Hilfst du mir?",
    tr: "Miyav! Dedenin matruşkaya benzeyen beş saksısı var. Rafta karmakarışık duruyorlar. Dede onları en küçükten en büyüğe dizmek istiyor. Bana yardım eder misin?",
  }, // NEW
  walkIntro: {
    de: "Ich bin klein. Ich kann immer nur zwei Nachbarn vergleichen. Wir gehen von links nach rechts. Klick auf die gelbe Lupe unter dem Regal. Oder drück Zeig es mir, dann mache ich es dir vor.",
    tr: "Ben küçüğüm. Her seferinde sadece yan yana iki tanesini karşılaştırabilirim. Soldan sağa gidelim. Rafın altındaki sarı büyütece tıkla. Ya da Bana göster'e bas, sana önce ben göstereyim.",
  }, // NEW
  doPick: { de: "Klick auf die gelbe Lupe unter dem Regal.", tr: "Rafın altındaki sarı büyütece tıkla." }, // NEW
  doCompare: {
    de: "Links grösser? Drück Tauschen. Links kleiner? Drück So lassen.",
    tr: "Soldaki büyük mü? Yer değiştir'e bas. Soldaki küçük mü? Böyle kalsın'a bas.",
  }, // NEW
  helpPick: {
    de: "Unter dem Regal sind Lupen. Die gelbe Lupe zeigt, welches Paar jetzt dran ist. Klick auf die gelbe Lupe.",
    tr: "Rafın altında büyüteçler var. Sarı büyüteç sıranın hangi çiftte olduğunu gösterir. Sarı büyütece tıkla.",
  }, // NEW
  helpCompare: {
    de: "Schau die zwei im gelben Rahmen an. Steht links das Grössere, drück Tauschen. Steht links das Kleinere, drück So lassen.",
    tr: "Sarı çerçevedeki ikisine bak. Büyük olan soldaysa Yer değiştir'e bas. Küçük olan soldaysa Böyle kalsın'a bas.",
  }, // NEW
  decideFirst: {
    de: "Schau zuerst die zwei im gelben Rahmen an. Drück Tauschen oder So lassen.",
    tr: "Önce sarı çerçevedeki şu ikisine bak. Yer değiştir'e ya da Böyle kalsın'a bas.",
  }, // NEW
  inOrder: {
    de: "Wir gehen der Reihe nach, von links nach rechts. Klick auf die gelbe Lupe, die ist jetzt dran.",
    tr: "Sırayla gidiyoruz, soldan sağa. Sarı büyütece tıkla, sıra onda.",
  }, // NEW
  demoBtn: { de: "Zeig es mir", tr: "Bana göster" }, // NEW
  demoStart: {
    de: "Schau zu, ich zeige es dir. Ich klicke auf die gelbe Lupe.",
    tr: "İzle, sana göstereyim. Sarı büyütece tıklıyorum.",
  }, // NEW
  demoLeave: {
    de: "Links steht das Kleinere. Das passt. Ich drücke So lassen.",
    tr: "Küçük olan solda. Bu uygun. Böyle kalsın'a basıyorum.",
  }, // NEW
  demoSwap: {
    de: "Links steht das Grössere. Ich ziehe es auf seinen rechten Nachbarn. Jetzt tauschen sie die Plätze.",
    tr: "Büyük olan solda. Onu sağdakinin üstüne sürüklüyorum. Şimdi yer değiştiriyorlar.",
  }, // NEW
  demoNext: {
    de: "Jetzt leuchtet die nächste Lupe. Ich klicke darauf.",
    tr: "Şimdi sıradaki büyüteç parlıyor. Ona tıklıyorum.",
  }, // NEW
  demoYou: {
    de: "Jetzt du! Klick auf die gelbe Lupe und vergleich die nächsten zwei.",
    tr: "Şimdi sen! Sarı büyütece tıkla ve sıradaki ikisini karşılaştır.",
  }, // NEW
  swapBtn: { de: "Tauschen", tr: "Yer değiştir" }, // NEW
  leaveBtn: { de: "So lassen", tr: "Böyle kalsın" }, // NEW
  cmpAsk: variants([0, 1, 2, 3, 4, 5], (v) => ({ de: `${at(CMP, v).de} Tauschen oder so lassen?`, tr: `${at(CMP, v).tr} Yer değiştirelim mi, böyle mi kalsın?` })), // NEW
  noNeed: byKind((kind) => ({
    de: `Hmm, schau nochmal: Links steht schon ${KIND[kind].small.de}. So darf es bleiben. Drück So lassen.`,
    tr: `Hmm, bir daha bak: ${KIND[kind].small.tr} zaten solda. Böyle kalabilir. Böyle kalsın'a bas.`,
  })), // NEW
  mustSwap: byKind((kind) => ({
    de: `Hmm, schau nochmal: Links steht ${KIND[kind].big.de}. Rechts soll ${KIND[kind].bigOne.de} stehen. Drück Tauschen.`,
    tr: `Hmm, bir daha bak: Solda ${KIND[kind].big.tr} duruyor. Sağda ${KIND[kind].bigOne.tr} olmalı. Yer değiştir'e bas.`,
  })), // NEW
  newWalk: { de: "Neue Runde! Wieder von links.", tr: "Yeni tur! Yine soldan." }, // NEW
  walkEnd: {
    de: "Ende vom Regal! Schau, der grösste Topf ist ganz nach hinten gewandert, wie eine Blase im Wasser.",
    tr: "Rafın sonu! Bak, en büyük saksı sudaki bir kabarcık gibi en sona kadar gitti.",
  }, // NEW
  claim: {
    de: "Juhu! Eine Runde über das Regal, und jetzt ist alles sortiert. Fertig!",
    tr: "Yaşasın! Rafta bir tur attık ve şimdi her şey sıralandı. Bitti!",
  }, // NEW
  question: {
    de: "Hab ich recht? Steht jetzt alles vom kleinsten bis zum grössten? Du entscheidest: Drück Ja, alles sortiert. Oder drück Noch nicht.", // neg-ok: names the answer she judges KI-tty's claim with
    tr: "Haklı mıyım? Şimdi her şey en küçükten en büyüğe mi duruyor? Sen karar ver: Evet, hepsi sıralı'ya bas. Ya da Henüz değil'e bas.", // neg-ok: names the answer she judges KI-tty's claim with
  }, // NEW
  helpIntro: {
    de: "Opas Töpfe stehen durcheinander. Drück auf Los geht's, dann fangen wir an.",
    tr: "Dedenin saksıları karışık duruyor. Hadi başlayalım'a bas, sonra işe koyuluruz.",
  }, // NEW
  helpDecide: {
    de: "Schau die Töpfe auf dem Regal an, immer zwei Nachbarn. Steht das Kleinere immer links? Dann drück Ja, alles sortiert. Steht ein Paar verkehrt, drück Noch nicht.", // neg-ok: names the answer she judges KI-tty's claim with
    tr: "Raftaki saksılara bak, hep yan yana iki tanesine. Küçük olan hep solda mı? O zaman Evet, hepsi sıralı'ya bas. Bir çift ters duruyorsa Henüz değil'e bas.", // neg-ok: names the answer she judges KI-tty's claim with
  }, // NEW
  helpWhy: {
    de: "Unten liegen drei Karten mit Gründen. Welcher Grund erklärt, warum es mehr als eine Runde braucht? Du wählst: Klick auf eine Karte.",
    tr: "Aşağıda üç kart var, her birinde bir sebep yazıyor. Hangisi neden birden fazla tur gerektiğini açıklıyor? Sen seç: Bir karta tıkla.",
  }, // NEW
  whyHint: { de: "Klick auf den Grund, der passt.", tr: "Uyan sebebe tıkla." }, // NEW
  helpChoose: {
    de: "Du kannst wählen. Drück Noch ein Beispiel, dann zeige ich dir noch eins. Oder drück Nochmal, dann übst du selber.",
    tr: "Sen seçebilirsin. Bir örnek daha'ya bas, sana bir tane daha göstereyim. Ya da Bir daha'ya bas, kendin dene.",
  }, // NEW
  chooseHint: { de: "Wähl: noch ein Beispiel oder selber üben.", tr: "Seç: bir örnek daha ya da kendin dene." }, // NEW
  yesBtn: { de: "Ja, alles sortiert", tr: "Evet, hepsi sıralı" }, // NEW
  notYetBtn: { de: "Noch nicht", tr: "Henüz değil" }, // neg-ok: the answer she judges KI-tty's claim with
  checkHint: { de: "Schau Paar für Paar: Steht das Kleinere immer links?", tr: "Çift çift bak: Küçük olan hep solda mı?" }, // NEW
  gentleYes: {
    de: "Hmm, schauen wir zusammen Paar für Paar. Steht immer das Kleinere links?",
    tr: "Hmm, birlikte çift çift bakalım. Küçük olan hep solda mı?",
  }, // NEW
  // The checked row is fixed (3 1 4 2 5): pairs 1 and 3 are turned, 2 and 4 fit, so only these 4 keys occur.
  pairCheck: variants([pairKey(1, false), pairKey(2, true), pairKey(3, false), pairKey(4, true)], (v) => {
    const n = Math.floor(v / 2);
    return v % 2 === 1 ? { de: `${n}, passt.`, tr: `${n}, uygun.` } : { de: `${n}, verkehrt herum.`, tr: `${n}, ters.` };
  }), // NEW
  markOk: { de: "passt", tr: "uygun" }, // NEW
  markTurned: { de: "verkehrt", tr: "ters" }, // NEW
  checked: {
    de: "Zwei Paare stehen noch verkehrt herum. Was meinst du jetzt?",
    tr: "İki çift hâlâ ters duruyor. Şimdi ne dersin?",
  }, // NEW
  fixedMe: {
    de: "Du hast recht, ich habe mich vertan! Es stehen noch Paare verkehrt herum.",
    tr: "Haklısın, yanılmışım! Hâlâ ters duran çiftler var.",
  }, // NEW
  whyA: {
    de: "Eine Runde bringt nur den grössten Topf sicher ans Ende.",
    tr: "Bir tur sadece en büyük saksıyı kesin olarak sona götürür.",
  }, // NEW
  whyB: { de: "Wir haben ein Paar vergessen.", tr: "Bir çifti unuttuk." }, // NEW
  whyC: { de: "Eine Runde reicht immer. Wir müssen nur genauer schauen.", tr: "Bir tur her zaman yeter. Sadece daha dikkatli bakmamız lazım." }, // NEW
  gentleB: { de: "Hmm, zählen wir die Paare, die wir verglichen haben.", tr: "Hmm, karşılaştırdığımız çiftleri sayalım." }, // NEW
  countedB: {
    de: "Alle 4 Paare haben wir verglichen. Und trotzdem stehen noch Paare verkehrt. Eine Runde bringt nur den Grössten ganz nach hinten.",
    tr: "4 çiftin hepsini karşılaştırdık. Yine de hâlâ ters duran çiftler var. Bir tur sadece en büyüğü en sona götürür.",
  }, // NEW
  gentleC: {
    de: "Hmm, probieren wir es aus. Bei diesen Töpfen steht der kleinste ganz hinten. Ich mache eine Runde und schaue jedes Paar ganz genau an.",
    tr: "Hmm, deneyelim. Bu saksılarda en küçüğü en arkada. Bir tur atıyorum ve her çifte çok dikkatli bakıyorum.",
  }, // NEW
  replayed: {
    de: "Ich habe jedes Paar genau angeschaut. Der kleine Topf ist einen Platz nach vorne gerutscht. Er braucht noch drei Runden.",
    tr: "Her çifte dikkatle baktım. Küçük saksı bir yer öne kaydı. Daha üç tura ihtiyacı var.",
  }, // NEW
  right: {
    de: "Schnurr! Genau! In jeder Runde wandert der Grösste nach hinten. Für die anderen braucht es mehr Runden.",
    tr: "Mır mır! Bildin! Her turda en büyük olan sona gider. Diğerleri için daha çok tur gerekir.",
  }, // NEW
  finishGo: {
    de: "Also weiter! Runde um Runde, bis in einer ganzen Runde jedes Paar so bleiben darf. Hinten stehen die fertigen Töpfe schon an ihrem Platz. Klick wieder auf die gelbe Lupe.",
    tr: "O zaman devam! Tur üstüne tur, ta ki bütün bir turda her çift yerinde kalana kadar. Arkadaki saksılar zaten yerinde. Yine sarı büyütece tıkla.",
  }, // NEW
  sortedAll: {
    de: "Fertig! Vom kleinsten bis zum grössten. Opa strahlt!",
    tr: "Bitti! En küçükten en büyüğe. Dede çok mutlu!",
  }, // NEW
  mergeIntro: {
    de: "Opa hat noch zwei kurze Reihen. Jede ist schon sortiert. Jetzt der schlaue Weg: Schau nur die zwei vordersten an. Zieh das Kleinere auf den freien Platz in der neuen Reihe. Oder drück Zeig es mir.",
    tr: "Dedenin iki kısa sırası daha var. Her biri zaten sıralı. Şimdi akıllı yol: Sadece öndeki ikisine bak. Küçük olanı yeni sıradaki boş yere sürükle. Ya da Bana göster'e bas.",
  }, // NEW
  doMerge: {
    de: "Zieh das Kleinere der zwei vordersten auf den freien Platz, oder klick es an.",
    tr: "Öndeki ikisinden küçük olanı boş yere sürükle ya da ona tıkla.",
  }, // NEW
  doRest: { de: "Zieh das vorderste auf den freien Platz.", tr: "Öndekini boş yere sürükle." }, // NEW
  helpMerge: {
    de: "Schau nur die zwei vordersten an, ganz links in den gelben Rahmen. Nimm das Kleinere. Zieh es auf den freien Platz in der neuen Reihe, oder klick es an.",
    tr: "Sadece öndeki ikisine bak, sarı çerçevelerde en solda olanlar. Küçük olanı al. Onu yeni sıradaki boş yere sürükle ya da ona tıkla.",
  }, // NEW
  helpRest: {
    de: "Eine Reihe ist leer. In der anderen Reihe ist der Rest schon sortiert. Nimm das vorderste und leg es auf den freien Platz.",
    tr: "Bir sıra boşaldı. Diğer sıradakiler zaten sıralı. Öndekini al ve boş yere koy.",
  }, // NEW
  demoMerge1: {
    de: "Schau zu, ich zeige es dir. Ich schaue nur die zwei vordersten an, ganz links in den gelben Rahmen.",
    tr: "İzle, sana göstereyim. Sadece öndeki ikisine bakıyorum, sarı çerçevelerde en solda olanlar.",
  }, // NEW
  demoMerge2: {
    de: "Das ist das Kleinere. Ich lege es auf den freien Platz in der neuen Reihe.",
    tr: "Küçük olan bu. Onu yeni sıradaki boş yere koyuyorum.",
  }, // NEW
  demoMergeYou: {
    de: "Jetzt du! Vergleich wieder die zwei vordersten. Zieh das Kleinere auf den freien Platz.",
    tr: "Şimdi sen! Yine öndeki ikisini karşılaştır. Küçük olanı boş yere sürükle.",
  }, // NEW
  takeSmaller: byKind((kind) => ({
    de: `Hmm, vergleich die zwei vordersten. ${KIND[kind].smallOne.de} kommt zuerst auf den freien Platz.`,
    tr: `Hmm, öndeki ikisini karşılaştır. Boş yere önce ${KIND[kind].smallOne.tr} gelir.`,
  })), // NEW
  oneLeft: { de: "Eine Reihe ist leer. Der Rest kommt einfach hinten dazu.", tr: "Bir sıra boşaldı. Kalanlar sadece arkaya eklenir." }, // NEW
  nextMerge: { de: "Gut! Jetzt fügen wir die nächsten zwei Reihen zusammen.", tr: "Güzel! Şimdi sonraki iki sırayı birleştirelim." }, // NEW
  mergeDone: {
    de: "Eine lange Reihe, ganz sortiert! Jedes Mal nur die zwei vordersten vergleichen, das ging schnell.",
    tr: "Uzun bir sıra, tamamen sıralı! Her seferinde sadece öndeki ikisini karşılaştırdık, çabuk oldu.",
  }, // NEW
  idea: {
    de: "Sortieren ist ein Rezept: zwei Nachbarn vergleichen, tauschen, wiederholen, bis in einer Runde jedes Paar so bleiben darf. Noch schlauer: kleine Reihen sortieren und dann zusammenfügen.",
    tr: "Sıralamak bir tarif gibidir: iki komşuyu karşılaştır, yer değiştir, bir turda her çift yerinde kalana kadar tekrarla. Daha akıllıcası: küçük sıraları sırala, sonra birleştir.",
  }, // NEW
  useful: {
    de: "So ein Rezept heisst Algorithmus. Computer sortieren so jeden Tag Millionen Dinge. Zum Beispiel die Namen im Telefon, die Bücher in der Bibliothek und die Fotos nach Datum. Bei vielen Dingen ist Teilen und Zusammenfügen viel schneller.",
    tr: "Böyle bir tarife algoritma denir. Bilgisayarlar her gün milyonlarca şeyi böyle sıralar. Mesela telefondaki isimleri, kütüphanedeki kitapları ve fotoğrafları tarihe göre. Çok şey olunca bölüp birleştirmek çok daha hızlıdır.",
  }, // NEW
  ideaBubble: { de: "Vergleichen, tauschen, wiederholen", tr: "Karşılaştır, değiştir, tekrarla" }, // NEW
  ideaMerge: { de: "Teilen, sortieren, zusammenfügen", tr: "Böl, sırala, birleştir" }, // NEW
  moreBtn: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  moreOrPractice: {
    de: "Willst du noch ein Beispiel? Oder magst du gleich selber üben?",
    tr: "Bir örnek daha ister misin? Yoksa hemen kendin mi denemek istersin?",
  }, // NEW
  thing: (kind: Kind, v: number): Bi =>
    kind === "card"
      ? { de: `Karte ${v}`, tr: `${v} kartı` } // NEW
      : kind === "book"
        ? { de: `Buch der Dicke ${v}`, tr: `${v} kalınlığında kitap` } // NEW
        : { de: `Topf der Grösse ${v}`, tr: `${v} boyunda saksı` }, // NEW
  pairLabel: (a: number, b: number): Bi => ({ de: `Platz ${a} und ${b} vergleichen`, tr: `${a}. ve ${b}. yeri karşılaştır` }), // NEW
  swapSpot: { de: "Hier tauschen", tr: "Burada yer değiştir" }, // NEW
  slotLabel: (n: number): Bi => ({ de: `Freier Platz ${n}`, tr: `${n}. boş yer` }), // NEW
  newRow: { de: "Neue Reihe", tr: "Yeni sıra" }, // NEW
  strip: { de: "Deine Vergleiche", tr: "Karşılaştırmaların" }, // NEW

  // Two shorter worked examples. NEW (drafts)
  ex: {
    cards: {
      intro: {
        de: "Papa hat sechs Zahlenkarten gemischt. Sortier sie wie die Töpfe. Ich zeige dir immer das nächste Paar. Steht links die grössere Zahl, drück Tauschen. Steht links die kleinere, drück So lassen.",
        tr: "Baba altı sayı kartını karıştırdı. Onları saksılar gibi sırala. Sana hep sıradaki çifti göstereceğim. Büyük sayı soldaysa Yer değiştir'e bas. Küçük sayı soldaysa Böyle kalsın'a bas.",
      }, // NEW
      done: {
        de: "Sortiert! Und schau: In der letzten Runde durfte jedes Paar so bleiben. Daran merkst du, dass es fertig ist.",
        tr: "Sıralandı! Bak: Son turda her çift yerinde kaldı. Bittiğini buradan anlarsın.",
      }, // NEW
    },
    books: {
      intro: {
        de: "Mama räumt das Bücherregal auf. Zwei Stapel hat sie schon sortiert, vom dünnsten zum dicksten. Füg sie zu einer Reihe zusammen: Zieh immer das dünnere der zwei vordersten Bücher auf den freien Platz.",
        tr: "Anne kitaplığı topluyor. İki yığını zaten en inceden en kalına sıraladı. Onları tek sırada birleştir: Öndeki iki kitaptan hep ince olanı boş yere sürükle.",
      }, // NEW
      done: {
        de: "Vier Bücher in einer Reihe, vom dünnsten zum dicksten. Mama findet jetzt alles schneller.",
        tr: "Dört kitap tek sırada, en inceden en kalına. Anne artık her şeyi daha çabuk bulur.",
      }, // NEW
    },
  },

  // Practice. NEW (drafts)
  pScene: byKind((kind) => ({
    de: `Neue Runde! Die ${KIND[kind].plural.de} sind durcheinander. Sortier sie, Paar für Paar: Drück Tauschen oder So lassen.`,
    tr: `Yeni tur! ${TR_PLURAL[kind]} karışık. Onları çift çift sırala: Yer değiştir'e ya da Böyle kalsın'a bas.`,
  })), // NEW
  pSteep: byKind((kind) => ({
    de: `Steiler! 8 ${KIND[kind].plural.de}. Wir fügen sie zusammen: erst je zwei, dann je vier, dann alle. Zieh immer das Kleinere der zwei vordersten auf den freien Platz. Oder drück Zeig es mir.`,
    tr: `Daha zor! 8 ${KIND[kind].plural.tr}. Onları birleştiriyoruz: önce ikişer, sonra dörder, sonra hepsi. Öndeki ikisinden hep küçük olanı boş yere sürükle. Ya da Bana göster'e bas.`,
  })), // NEW
  pDone: { de: "Sortiert! Schnurr.", tr: "Sıralandı! Mır mır." }, // NEW
  pDoneSteep: {
    de: "Sortiert! Unten siehst du jedes Paar, das du verglichen hast.",
    tr: "Sıralandı! Aşağıda karşılaştırdığın her çifti görüyorsun.",
  }, // NEW
  pMore: {
    de: "Willst du nochmal mit neuen Sachen? Oder steiler?",
    tr: "Yeni şeylerle bir daha ister misin? Yoksa daha zor mu?",
  }, // NEW
};
