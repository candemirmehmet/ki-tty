// Story "sorting": compare two neighbours, swap, repeat until nothing swaps; then the clever way,
// merging two sorted rows. Every line here is NEW: a draft without a native-speaker review (ADR-0015).
// KIT lines (start, back, again, steeper, family names) come from the kit.
import type { Bi } from "../../kit/index.ts";

export type Kind = "pot" | "card" | "book";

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

function cmpLine(kind: Kind, a: number, b: number): Bi {
  if (kind === "card") {
    return a > b
      ? { de: `${a} ist grösser als ${b}.`, tr: `${a} sayısı ${b} sayısından büyük.` } // NEW
      : { de: `${a} ist kleiner als ${b}.`, tr: `${a} sayısı ${b} sayısından küçük.` }; // NEW
  }
  if (kind === "book") {
    return a > b
      ? { de: "Das linke Buch ist dicker.", tr: "Soldaki kitap daha kalın." } // NEW
      : { de: "Das rechte Buch ist dicker.", tr: "Sağdaki kitap daha kalın." }; // NEW
  }
  return a > b
    ? { de: "Der linke Topf ist grösser.", tr: "Soldaki saksı daha büyük." } // NEW
    : { de: "Der rechte Topf ist grösser.", tr: "Sağdaki saksı daha büyük." }; // NEW
}

export const T = {
  title: { de: "Ordnung auf Opas Regal", tr: "Dedenin rafında düzen" }, // NEW
  intro: {
    de: "Miau! Opa hat fünf Blumentöpfe, wie kleine Matrjoschkas. Sie stehen ganz durcheinander auf dem Regal. Er wünscht sie sich vom kleinsten bis zum grössten. Hilfst du mir?",
    tr: "Miyav! Dedenin matruşkaya benzeyen beş saksısı var. Rafta karmakarışık duruyorlar. Dede onları en küçükten en büyüğe dizmek istiyor. Bana yardım eder misin?",
  }, // NEW
  walkIntro: {
    de: "Ich bin klein. Ich kann immer nur zwei Nachbarn vergleichen. Wir gehen von links nach rechts. Klick auf das leuchtende Paar.",
    tr: "Ben küçüğüm. Her seferinde sadece yan yana iki tanesini karşılaştırabilirim. Soldan sağa gidelim. Parlayan çifte tıkla.",
  }, // NEW
  doPick: { de: "Klick auf das leuchtende Paar unter dem Regal.", tr: "Rafın altındaki parlayan çifte tıkla." }, // NEW
  doSwap: {
    de: "Zum Tauschen zieh den linken auf den rechten, oder klick ihn an.",
    tr: "Yer değiştirmek için soldakini sağdakinin üstüne sürükle ya da ona tıkla.",
  }, // NEW
  inOrder: {
    de: "Wir gehen der Reihe nach, von links nach rechts. Das leuchtende Paar ist dran.",
    tr: "Sırayla gidiyoruz, soldan sağa. Sıra parlayan çiftte.",
  }, // NEW
  swapBtn: { de: "Tauschen", tr: "Yer değiştir" }, // NEW
  leaveBtn: { de: "So lassen", tr: "Böyle kalsın" }, // NEW
  cmpAsk: (kind: Kind, a: number, b: number): Bi => {
    const c = cmpLine(kind, a, b);
    return { de: `${c.de} Tauschen oder so lassen?`, tr: `${c.tr} Yer değiştirelim mi, böyle mi kalsın?` }; // NEW
  },
  noNeed: (kind: Kind): Bi => ({
    de: `Hmm, schau nochmal: Links steht schon ${KIND[kind].small.de}. So darf es bleiben.`,
    tr: `Hmm, bir daha bak: ${KIND[kind].small.tr} zaten solda. Böyle kalabilir.`,
  }), // NEW
  mustSwap: (kind: Kind): Bi => ({
    de: `Hmm, schau nochmal: Links steht ${KIND[kind].big.de}. Rechts soll ${KIND[kind].bigOne.de} stehen.`,
    tr: `Hmm, bir daha bak: Solda ${KIND[kind].big.tr} duruyor. Sağda ${KIND[kind].bigOne.tr} olmalı.`,
  }), // NEW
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
    de: "Hab ich recht? Steht jetzt alles vom kleinsten bis zum grössten?",
    tr: "Haklı mıyım? Şimdi her şey en küçükten en büyüğe mi duruyor?",
  }, // NEW
  yesBtn: { de: "Ja, alles sortiert", tr: "Evet, hepsi sıralı" }, // NEW
  notYetBtn: { de: "Noch nicht", tr: "Henüz değil" }, // NEW
  checkHint: { de: "Schau Paar für Paar: Steht das Kleinere immer links?", tr: "Çift çift bak: Küçük olan hep solda mı?" }, // NEW
  gentleYes: {
    de: "Hmm, schauen wir zusammen Paar für Paar. Steht immer das Kleinere links?",
    tr: "Hmm, birlikte çift çift bakalım. Küçük olan hep solda mı?",
  }, // NEW
  pairCheck: (n: number, ok: boolean): Bi =>
    ok
      ? { de: `${n}, passt.`, tr: `${n}, uygun.` } // NEW
      : { de: `${n}, verkehrt herum.`, tr: `${n}, ters.` }, // NEW
  markOk: { de: "passt", tr: "uygun" }, // NEW
  markTurned: { de: "verkehrt", tr: "ters" }, // NEW
  checked: {
    de: "Zwei Paare stehen noch verkehrt herum. Was meinst du jetzt?",
    tr: "İki çift hâlâ ters duruyor. Şimdi ne dersin?",
  }, // NEW
  fixedMe: {
    de: "Du hast recht, ich habe mich vertan! Es ist noch nicht ganz sortiert.",
    tr: "Haklısın, yanılmışım! Henüz tam sıralanmadı.",
  }, // NEW
  whyA: {
    de: "Eine Runde bringt nur den grössten Topf sicher ans Ende.",
    tr: "Bir tur sadece en büyük saksıyı kesin olarak sona götürür.",
  }, // NEW
  whyB: { de: "Wir haben ein Paar vergessen.", tr: "Bir çifti unuttuk." }, // NEW
  whyC: { de: "Mit anderen Töpfen hätte eine Runde gereicht.", tr: "Başka saksılarla bir tur yeterdi." }, // NEW
  gentleB: { de: "Hmm, zählen wir die Paare, die wir verglichen haben.", tr: "Hmm, karşılaştırdığımız çiftleri sayalım." }, // NEW
  countedB: {
    de: "Alle 4 Paare! Keins vergessen. Trotzdem ist es nicht fertig. Eine Runde bringt nur den Grössten ganz nach hinten.",
    tr: "4 çiftin hepsi! Hiçbirini unutmadık. Yine de bitmedi. Bir tur sadece en büyüğü en sona götürür.",
  }, // NEW
  gentleC: {
    de: "Hmm, schau dir diese Töpfe an. Der kleinste steht ganz hinten. Ich mache eine Runde.",
    tr: "Hmm, şu saksılara bak. En küçüğü en arkada. Bir tur atıyorum.",
  }, // NEW
  replayed: {
    de: "Nach einer Runde ist der kleine Topf nur einen Platz nach vorne gerutscht. Er braucht noch drei Runden.",
    tr: "Bir turdan sonra küçük saksı sadece bir yer öne kaydı. Daha üç tura ihtiyacı var.",
  }, // NEW
  right: {
    de: "Schnurr! Genau! In jeder Runde wandert der Grösste nach hinten. Für die anderen braucht es mehr Runden.",
    tr: "Mır mır! Bildin! Her turda en büyük olan sona gider. Diğerleri için daha çok tur gerekir.",
  }, // NEW
  finishGo: {
    de: "Also weiter! Runde um Runde, bis in einer ganzen Runde nichts mehr getauscht wird. Hinten stehen die fertigen Töpfe schon an ihrem Platz.",
    tr: "O zaman devam! Tur tur, ta ki bütün bir turda hiçbir şey yer değiştirmeyene kadar. Arkadaki saksılar zaten yerinde.",
  }, // NEW
  sortedAll: {
    de: "Fertig! Vom kleinsten bis zum grössten. Opa strahlt!",
    tr: "Bitti! En küçükten en büyüğe. Dede çok mutlu!",
  }, // NEW
  mergeIntro: {
    de: "Opa hat noch zwei kurze Reihen. Jede ist schon sortiert. Jetzt der schlaue Weg: Schau nur die zwei vordersten an und nimm immer den kleineren. So wird eine lange Reihe daraus.",
    tr: "Dedenin iki kısa sırası daha var. Her biri zaten sıralı. Şimdi akıllı yol: Sadece öndeki ikisine bak ve hep küçük olanı al. Böylece uzun bir sıra olur.",
  }, // NEW
  doMerge: {
    de: "Zieh das Kleinere der zwei vordersten auf den freien Platz, oder klick es an.",
    tr: "Öndeki ikisinden küçük olanı boş yere sürükle ya da ona tıkla.",
  }, // NEW
  takeSmaller: (kind: Kind): Bi => ({
    de: `Hmm, vergleich die zwei vordersten. ${KIND[kind].smallOne.de} kommt zuerst.`,
    tr: `Hmm, öndeki ikisini karşılaştır. Önce ${KIND[kind].smallOne.tr} gelir.`,
  }), // NEW
  oneLeft: { de: "Eine Reihe ist leer. Der Rest kommt einfach hinten dazu.", tr: "Bir sıra boşaldı. Kalanlar sadece arkaya eklenir." }, // NEW
  nextMerge: { de: "Gut! Jetzt die nächsten zwei Reihen zusammen.", tr: "Güzel! Şimdi sıradaki iki sırayı birleştir." }, // NEW
  mergeDone: {
    de: "Eine lange Reihe, ganz sortiert! Jedes Mal nur die zwei vordersten vergleichen, das ging schnell.",
    tr: "Uzun bir sıra, tamamen sıralı! Her seferinde sadece öndeki ikisini karşılaştırdık, çabuk oldu.",
  }, // NEW
  idea: {
    de: "Sortieren ist ein Rezept: zwei Nachbarn vergleichen, tauschen, wiederholen, bis nichts mehr tauscht. Noch schlauer: kleine Reihen sortieren und dann zusammenfügen.",
    tr: "Sıralamak bir tarif gibidir: iki komşuyu karşılaştır, yer değiştir, hiçbir şey yer değiştirmeyene kadar tekrarla. Daha akıllıcası: küçük sıraları sırala, sonra birleştir.",
  }, // NEW
  useful: {
    de: "So ein Rezept heisst Algorithmus. Computer sortieren so jeden Tag Millionen Dinge: die Namen im Telefon, die Bücher in der Bibliothek, die Fotos nach Datum. Bei vielen Dingen ist Teilen und Zusammenfügen viel schneller.",
    tr: "Böyle bir tarife algoritma denir. Bilgisayarlar her gün milyonlarca şeyi böyle sıralar: telefondaki isimleri, kütüphanedeki kitapları, fotoğrafları tarihe göre. Çok şey olunca bölüp birleştirmek çok daha hızlıdır.",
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
        de: "Papa hat sechs Zahlenkarten gemischt. Sortier sie wie die Töpfe. Ich zeige dir immer das nächste Paar.",
        tr: "Baba altı sayı kartını karıştırdı. Onları saksılar gibi sırala. Sana hep sıradaki çifti gösteriyorum.",
      }, // NEW
      done: {
        de: "Sortiert! Und schau: In der letzten Runde wurde nichts getauscht. Daran merkst du, dass es fertig ist.",
        tr: "Sıralandı! Bak: Son turda hiçbir şey yer değiştirmedi. Bittiğini buradan anlarsın.",
      }, // NEW
    },
    books: {
      intro: {
        de: "Mama räumt das Bücherregal auf. Zwei Stapel hat sie schon sortiert, vom dünnsten zum dicksten. Füg sie zu einer Reihe zusammen: immer das dünnere vordere Buch zuerst.",
        tr: "Anne kitaplığı topluyor. İki yığını zaten en inceden en kalına sıraladı. Onları tek sırada birleştir: Öndekilerden hep ince olan önce.",
      }, // NEW
      done: {
        de: "Vier Bücher in einer Reihe, vom dünnsten zum dicksten. Mama findet jetzt alles schneller.",
        tr: "Dört kitap tek sırada, en inceden en kalına. Anne artık her şeyi daha çabuk bulur.",
      }, // NEW
    },
  },

  // Practice. NEW (drafts)
  pScene: (n: number, kind: Kind): Bi => ({
    de: `Neue Runde! ${n} ${KIND[kind].plural.de} durcheinander. Sortier sie, Paar für Paar.`,
    tr: `Yeni tur! ${n} ${KIND[kind].plural.tr} karışık. Onları çift çift sırala.`,
  }), // NEW
  pSteep: (kind: Kind): Bi => ({
    de: `Steiler! 8 ${KIND[kind].plural.de}. Wir teilen: Aus je zwei wird eine kleine Reihe, aus zwei kleinen eine grössere, bis alles eine Reihe ist. Immer das Kleinere der zwei vordersten zuerst.`,
    tr: `Daha zor! 8 ${KIND[kind].plural.tr}. Bölüyoruz: Her ikisinden küçük bir sıra olur, iki küçük sıradan daha büyük bir sıra, ta ki hepsi tek sıra olana kadar. Öndeki ikisinden hep küçük olan önce.`,
  }), // NEW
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
