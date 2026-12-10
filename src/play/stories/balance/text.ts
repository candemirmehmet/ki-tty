// Story "balance": the equals sign is a kitchen scale. What you do to one side you do to the other, and
// so you find the hidden number. Every line here is NEW: a draft without a native-speaker review (ADR-0015).
import type { Bi } from "../../kit/index.ts";

export type FruitKind = "apple" | "pear";

const FRUIT: Readonly<Record<FruitKind, { one: Bi; many: Bi }>> = {
  apple: { one: { de: "Apfel", tr: "elma" }, many: { de: "Äpfel", tr: "elma" } }, // NEW
  pear: { one: { de: "Birne", tr: "armut" }, many: { de: "Birnen", tr: "armut" } }, // NEW
};

/** "eine Schachtel und 3 Äpfel" / "bir kutu ve 3 elma". */
function sideDesc(boxes: number, items: number, fruit: FruitKind): Bi {
  const de: string[] = [];
  const tr: string[] = [];
  if (boxes === 1) {
    de.push("eine Schachtel"); // NEW
    tr.push("bir kutu"); // NEW
  } else if (boxes > 1) {
    de.push(`${boxes} Schachteln`); // NEW
    tr.push(`${boxes} kutu`); // NEW
  }
  if (items > 0) {
    const f = FRUIT[fruit];
    de.push(`${items} ${items === 1 ? f.one.de : f.many.de}`); // NEW
    tr.push(`${items} ${f.one.tr}`); // NEW
  }
  return { de: de.join(" und "), tr: tr.join(" ve ") }; // NEW
}

export const T = {
  title: { de: "Was ist in der Schachtel?", tr: "Kutuda ne var?" }, // NEW
  intro: {
    de: "Miau! Oma hat ihre alte Küchenwaage mitgebracht. Sie hat zwei Schalen. Wenn beide Seiten gleich schwer sind, steht sie ganz gerade.",
    tr: "Miyav! Babaanne eski mutfak terazisini getirdi. İki kefesi var. İki taraf aynı ağırlıktaysa terazi dümdüz durur.",
  }, // NEW
  scene: {
    de: "Schau: Links liegen eine geschlossene Schachtel und 3 Äpfel. Rechts liegen 7 Äpfel. Die Waage ist gerade. In der Schachtel sind Äpfel versteckt. Wie viele?",
    tr: "Bak: Solda kapalı bir kutu ve 3 elma var. Sağda 7 elma var. Terazi dümdüz. Kutunun içinde elmalar saklı. Kaç tane?",
  }, // NEW
  claim: { de: "Das ist leicht! 7! Rechts liegen doch 7 Äpfel.", tr: "Bu çok kolay! 7! Sağda 7 elma var ya." }, // NEW
  tryIt: {
    de: "Hmm, oder? Finden wir es heraus. Wir nehmen Äpfel weg, bis die Schachtel allein ist. Aber die Waage soll gerade bleiben. Drück auf Zeig es mir, dann mache ich es dir einmal vor.",
    tr: "Hmm, öyle mi? Hadi bulalım. Kutu yalnız kalana kadar elma alacağız. Ama terazi düz kalsın. Bana göster düğmesine bas, sana bir kere göstereyim.",
  }, // NEW

  // The scale, in every round: what to do, said and written
  goTake: {
    de: "Nimm links und rechts das Gleiche weg, bis eine Schachtel allein ist. Zieh es in den Korb, oder klick einfach darauf.",
    tr: "Bir kutu yalnız kalana kadar soldan ve sağdan aynı şeyi al. Sepete sürükle ya da sadece üstüne tıkla.",
  }, // NEW
  goShare: {
    de: "Leg die Früchte reihum auf die Teller. Klick zuerst auf eine Frucht, dann auf einen Teller.",
    tr: "Meyveleri sırayla tabaklara koy. Önce bir meyveye, sonra bir tabağa tıkla.",
  }, // NEW
  watchFirst: {
    de: "Drück auf Zeig es mir. Ich mache es dir einmal vor.",
    tr: "Bana göster düğmesine bas. Sana bir kere göstereyim.",
  }, // NEW
  showBtn: { de: "Zeig es mir", tr: "Bana göster" }, // NEW
  hintShow: { de: "Drück auf Zeig es mir.", tr: "Bana göster düğmesine bas." }, // NEW
  hintWatch: { de: "Schau gut zu.", tr: "İyi izle." }, // NEW
  hintTake: {
    de: "Nimm links und rechts das Gleiche weg. Zieh es in den Korb oder klick darauf.",
    tr: "Soldan ve sağdan aynı şeyi al. Sepete sürükle ya da üstüne tıkla.",
  }, // NEW
  hintRight: { de: "Jetzt rechts auch das Gleiche wegnehmen.", tr: "Şimdi sağdan da aynısını al." }, // NEW
  hintLeft: { de: "Jetzt links auch das Gleiche wegnehmen.", tr: "Şimdi soldan da aynısını al." }, // NEW
  hintShare: {
    de: "Leg reihum auf jeden Teller eine Frucht. Klick zuerst auf eine Frucht, dann auf einen Teller.",
    tr: "Sırayla her tabağa bir meyve koy. Önce bir meyveye, sonra bir tabağa tıkla.",
  }, // NEW
  helpShow: {
    de: "Ich zeige es dir zuerst. Drück auf den Knopf Zeig es mir. Schau gut zu, danach bist du dran.",
    tr: "Önce ben göstereyim. Bana göster düğmesine bas. İyi izle, sonra sıra sende.",
  }, // NEW
  helpTake: {
    de: "Nimm etwas aus der linken Schale weg und dann das Gleiche aus der rechten. Zieh es in den Korb, oder klick einfach darauf. So bleibt die Waage gerade, bis die Schachtel allein ist.",
    tr: "Sol kefeden bir şey al, sonra sağ kefeden de aynısını. Sepete sürükle ya da sadece üstüne tıkla. Böylece kutu yalnız kalana kadar terazi düz kalır.",
  }, // NEW
  helpRight: {
    de: "Die Waage kippt, weil links etwas fehlt. Nimm jetzt aus der rechten Schale das Gleiche weg. Klick darauf, dann kommt es in den Korb.",
    tr: "Solda bir şey eksik, o yüzden terazi yana yattı. Şimdi sağ kefeden de aynısını al. Üstüne tıkla, sepete gider.",
  }, // NEW
  helpLeft: {
    de: "Die Waage kippt, weil rechts etwas fehlt. Nimm jetzt aus der linken Schale das Gleiche weg. Klick darauf, dann kommt es in den Korb.",
    tr: "Sağda bir şey eksik, o yüzden terazi yana yattı. Şimdi sol kefeden de aynısını al. Üstüne tıkla, sepete gider.",
  }, // NEW
  helpShare: {
    de: "Die Früchte von rechts kommen auf die Teller. Klick auf eine Frucht, dann auf einen Teller. Immer reihum, eine auf jeden Teller, bis rechts nichts mehr liegt.",
    tr: "Sağdaki meyveler tabaklara gidiyor. Önce bir meyveye, sonra bir tabağa tıkla. Sağda hiç kalmayana kadar sırayla her tabağa bir tane.",
  }, // NEW

  // KI-tty shows the hard move once herself
  demoTake1: { de: "Schau zu, ich zeige es dir. Ich nehme links eins weg.", tr: "İzle, sana göstereyim. Soldan bir tane alıyorum." }, // NEW
  demoTake2: {
    de: "Oh, sie kippt! Darum nehme ich rechts auch eins weg.",
    tr: "Aa, terazi yana yattı! Bu yüzden sağdan da bir tane alıyorum.",
  }, // NEW
  demoTakeNow: {
    de: "Wieder gerade! Jetzt du: Nimm links und rechts wieder das Gleiche weg.",
    tr: "Yine dümdüz! Şimdi sıra sende: Yine soldan ve sağdan aynı şeyi al.",
  }, // NEW
  demoShare1: {
    de: "Schau zu, ich zeige es dir. Ich lege auf jeden Teller eine Frucht.",
    tr: "İzle, sana göstereyim. Her tabağa bir meyve koyuyorum.",
  }, // NEW
  demoShareNow: {
    de: "Jeder Teller hat gleich viele. Jetzt du: Leg weiter reihum auf jeden Teller eine.",
    tr: "Her tabakta aynı sayıda var. Şimdi sıra sende: Sırayla her tabağa birer tane koymaya devam et.",
  }, // NEW

  // What she did
  tippedL: { de: "Hoppla, sie kippt! Nimm jetzt rechts das Gleiche weg.", tr: "Eyvah, terazi yana yattı! Şimdi sağdan da aynısını al." }, // NEW
  tippedR: { de: "Hoppla, sie kippt! Nimm jetzt links das Gleiche weg.", tr: "Eyvah, terazi yana yattı! Şimdi soldan da aynısını al." }, // NEW
  level: {
    de: "Wieder gerade! Weiter so: links und rechts das Gleiche.",
    tr: "Yine dümdüz! Böyle devam et: soldan ve sağdan aynı şeyi al.",
  }, // NEW
  waitRight: {
    de: "Hmm, zuerst rechts. Nimm dort das Gleiche weg, dann ist die Waage wieder gerade.",
    tr: "Hmm, önce sağ taraf. Oradan aynısını al, terazi yine düzelir.",
  }, // NEW
  waitLeft: {
    de: "Hmm, zuerst links. Nimm dort das Gleiche weg, dann ist die Waage wieder gerade.",
    tr: "Hmm, önce sol taraf. Oradan aynısını al, terazi yine düzelir.",
  }, // NEW
  noMatch: {
    de: "Hmm, das bleibt liegen. Auf der anderen Seite gibt es davon nichts zum Wegnehmen.",
    tr: "Hmm, bu kalsın. Öbür tarafta bundan alınacak bir şey yok.",
  }, // NEW
  share: (n: number): Bi => ({
    de: `Jetzt liegen links ${n} gleiche Schachteln. Teile die Früchte von rechts gerecht auf ${n} Teller auf. Ein Teller für jede Schachtel. Klick auf eine Frucht, dann auf einen Teller.`,
    tr: `Şimdi solda ${n} aynı kutu var. Sağdaki meyveleri ${n} tabağa eşit paylaştır. Her kutuya bir tabak. Önce bir meyveye, sonra bir tabağa tıkla.`,
  }), // NEW
  fair: {
    de: "Hmm, dieser Teller hat schon mehr. Leg die Frucht zuerst auf einen Teller mit weniger.",
    tr: "Hmm, bu tabakta zaten daha fazla var. Meyveyi önce daha az olan bir tabağa koy.",
  }, // NEW
  shared: {
    de: "Alle Teller sind gleich voll. Jede Schachtel wiegt so viel wie ein Teller.",
    tr: "Bütün tabaklarda aynı sayıda meyve var. Her kutu bir tabak kadar ağır.",
  }, // NEW
  alone: {
    de: "Jetzt ist die Schachtel allein, und die Waage ist immer noch gerade.",
    tr: "Şimdi kutu yalnız kaldı ve terazi hâlâ dümdüz.",
  }, // NEW
  basket: { de: "Korb zum Wegnehmen", tr: "Alınanlar sepeti" }, // NEW
  plate: (i: number): Bi => ({ de: `Teller ${i}`, tr: `${i}. tabak` }), // NEW
  piece: (fruit: FruitKind, left: boolean): Bi => ({
    de: `${FRUIT[fruit].one.de} in der ${left ? "linken" : "rechten"} Schale`,
    tr: `${left ? "sol" : "sağ"} kefedeki ${FRUIT[fruit].one.tr}`,
  }), // NEW
  box: (left: boolean): Bi => ({
    de: `Schachtel in der ${left ? "linken" : "rechten"} Schale`,
    tr: `${left ? "sol" : "sağ"} kefedeki kutu`,
  }), // NEW
  scaleLabel: (eq: string): Bi => ({ de: `Waage: ${eq}`, tr: `Terazi: ${eq}` }), // NEW

  // Deciding and why
  decideAsk: {
    de: "Ich habe 7 gesagt. Was ist wirklich in der Schachtel? Klick unten auf eine Zahl.",
    tr: "Ben 7 dedim. Kutuda gerçekte kaç elma var? Aşağıda bir sayıya tıkla.",
  }, // NEW
  hintPick: { de: "Klick auf die Zahl, die in der Schachtel ist.", tr: "Kutudaki sayıya tıkla." }, // NEW
  hintWhy: { de: "Klick auf den Grund, der passt.", tr: "Uyan nedene tıkla." }, // NEW
  hintNext: { de: "Wähl: noch ein Beispiel oder selber üben.", tr: "Seç: bir örnek daha ya da kendin dene." }, // NEW
  helpDecide: {
    de: "Die Schachtel ist jetzt allein. Sie wiegt so viel wie die Äpfel rechts. Zähl sie und klick unten auf eine Zahl.",
    tr: "Kutu şimdi yalnız. Sağdaki elmalar kadar ağır. Onları say ve aşağıda bir sayıya tıkla.",
  }, // NEW
  helpWhy: {
    de: "Warum sind in der Schachtel 4? Lies die Karten unten. Klick auf den Grund, den du richtig findest.",
    tr: "Kutuda neden 4 var? Aşağıdaki kartları oku. Doğru bulduğun nedene tıkla.",
  }, // NEW
  helpIntro: {
    de: "Klick auf den grünen Knopf unten. Dann geht es los.",
    tr: "Aşağıdaki yeşil düğmeye tıkla. Sonra başlıyoruz.",
  }, // NEW
  helpNext: {
    de: "Klick auf Noch ein Beispiel, dann machen wir noch eins zusammen. Oder klick auf Nochmal mit neuen Zahlen, dann übst du allein.",
    tr: "Bir örnek daha düğmesine tıkla, birlikte bir tane daha yapalım. Ya da Yeni sayılarla bir daha düğmesine tıkla, kendin dene.",
  }, // NEW
  gentle7: {
    de: "Hmm, am Anfang lagen rechts 7 Äpfel. Aber neben der Schachtel lagen auch noch 3. Zählen wir, was jetzt rechts liegt.",
    tr: "Hmm, başta sağda 7 elma vardı. Ama kutunun yanında da 3 elma vardı. Şimdi sağda ne var, sayalım.",
  }, // NEW
  gentle10: {
    de: "Hmm, 7 und 3 sind 10. Aber die 3 Äpfel haben wir weggenommen, auf beiden Seiten. Zählen wir, was jetzt rechts liegt.",
    tr: "Hmm, 7 ile 3, 10 eder. Ama o 3 elmayı iki taraftan da aldık. Şimdi sağda ne var, sayalım.",
  }, // NEW
  counted: (n: number): Bi => ({
    de: `Die Schachtel allein wiegt so viel wie ${n}. Was meinst du jetzt?`,
    tr: `Kutu tek başına ${n} tane kadar ağır. Şimdi ne dersin?`,
  }), // NEW
  fixedMe: {
    de: "Du hast recht, ich habe mich vertan! In der Schachtel sind 4 Äpfel, nicht 7.",
    tr: "Haklısın, yanılmışım! Kutuda 7 değil, 4 elma var.",
  }, // NEW
  whyA: {
    de: "Wir haben auf beiden Seiten 3 Äpfel weggenommen. So blieb die Waage gerade.",
    tr: "İki taraftan da 3 elma aldık. Böylece terazi düz kaldı.",
  }, // NEW
  whyB: {
    de: "Die Schachtel sieht aus, als ob 4 Äpfel hineinpassen.",
    tr: "Kutu, içine 4 elma sığacakmış gibi görünüyor.",
  }, // NEW
  whyC: { de: "Man darf einfach links 3 Äpfel wegnehmen.", tr: "Sadece soldan 3 elma almak da olur." }, // NEW
  gentleB: {
    de: "Hmm, in die Schachtel sehen wir nicht hinein. Nur die Waage verrät es: Die Schachtel ist so schwer wie die Äpfel rechts. Zählen wir sie.",
    tr: "Hmm, kutunun içini göremiyoruz. Bunu sadece terazi söylüyor: Kutu, sağdaki elmalar kadar ağır. Sayalım.",
  }, // NEW
  gentleC: {
    de: "Hmm, schau, was passiert, wenn wir nur links wegnehmen.",
    tr: "Hmm, sadece soldan alırsak ne olur, bak.",
  }, // NEW
  gentleC2: {
    de: "Sie kippt! Die Schachtel allein ist leichter als 7 Äpfel. Darum nehmen wir auf beiden Seiten gleich viel weg.",
    tr: "Yana yattı! Kutu tek başına 7 elmadan hafif. Bu yüzden iki taraftan da aynı sayıda alıyoruz.",
  }, // NEW
  right: {
    de: "Schnurr! Genau! Was du auf der einen Seite wegnimmst, nimmst du auch auf der anderen weg. Dann bleibt die Waage gerade, und am Ende steht die Schachtel allein da.",
    tr: "Mır mır! Bildin! Bir taraftan ne alırsan, öbür taraftan da onu alırsın. Terazi düz kalır ve sonunda kutu yalnız kalır.",
  }, // NEW

  // The idea
  idea: {
    de: "Das Gleichheitszeichen ist wie eine Waage: Beide Seiten sind gleich schwer. Was du auf einer Seite machst, machst du auch auf der anderen. So findest du die versteckte Zahl.",
    tr: "Eşittir işareti bir terazi gibidir: İki taraf aynı ağırlıktadır. Bir tarafa ne yaparsan öbür tarafa da onu yaparsın. Böylece saklı sayıyı bulursun.",
  }, // NEW
  useful: {
    de: "Oma macht das beim Backen: Sie stellt die Schüssel auf die Waage und dann das Mehl. Um zu wissen, wie viel Mehl es ist, zieht sie die Schüssel ab. Später heisst das Gleichungen lösen. So rechnen auch Leute, die Brücken bauen oder Medizin abmessen.",
    tr: "Babaanne kek yaparken bunu yapar: Kâseyi teraziye koyar, sonra unu. Ne kadar un olduğunu bilmek için kâsenin ağırlığını çıkarır. İleride buna denklem çözmek denir. Köprü yapanlar ya da ilaç ölçenler de böyle hesaplar.",
  }, // NEW
  steps: {
    de: "Und das Schöne: Ein schweres Rätsel löst du in kleinen Schritten. Jeden Schritt machst du auf beiden Seiten.",
    tr: "En güzeli: Zor bir bilmeceyi küçük adımlarla çözersin. Her adımı iki tarafa birden yaparsın.",
  }, // NEW
  moreBtn: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  moreOrPractice: {
    de: "Willst du noch ein Beispiel? Dann klick auf Noch ein Beispiel. Oder übe gleich selber: Klick auf Nochmal mit neuen Zahlen.",
    tr: "Bir örnek daha ister misin? O zaman Bir örnek daha düğmesine tıkla. Ya da hemen kendin dene: Yeni sayılarla bir daha düğmesine tıkla.",
  }, // NEW

  // Two more worked examples
  ex: {
    twins: {
      intro: {
        de: "Papa hat zwei gleiche Schachteln auf die Waage gelegt. Rechts liegen 10 Äpfel, und sie ist gerade. Teile die Äpfel gerecht auf die zwei Teller. Wie viele sind in einer Schachtel?",
        tr: "Baba teraziye iki aynı kutu koydu. Sağda 10 elma var ve terazi dümdüz. Elmaları iki tabağa eşit paylaştır. Bir kutuda kaç elma var?",
      }, // NEW
      done: {
        de: "Schnurr! 2 mal Fragezeichen ist 10, also ist eine Schachtel 5. Wir haben beide Seiten durch 2 geteilt: eine Schachtel, die Hälfte der Äpfel.",
        tr: "Mır mır! 2 kere soru işareti 10 eder, demek ki bir kutu 5. İki tarafı da ikiye böldük: bir kutu, elmaların yarısı.",
      }, // NEW
    },
    pears: {
      intro: {
        de: "Mama hat Birnen gekauft. Links liegen eine Schachtel und 5 Birnen, rechts 12 Birnen. Die Waage ist gerade. Was ist in der Schachtel?",
        tr: "Anne armut aldı. Solda bir kutu ve 5 armut, sağda 12 armut var. Terazi dümdüz. Kutuda ne var?",
      }, // NEW
      done: {
        de: "Schnurr! Fragezeichen plus 5 ist 12, also sind in der Schachtel 7 Birnen. Wir haben wieder auf beiden Seiten 5 weggenommen.",
        tr: "Mır mır! Soru işareti artı 5, 12 eder; demek ki kutuda 7 armut var. Yine iki taraftan da 5 aldık.",
      }, // NEW
    },
    both: {
      intro: {
        de: "Opa hat auch Schachteln gebracht, alle gleich schwer. Links liegen zwei Schachteln und 1 Apfel, rechts eine Schachtel und 6 Äpfel. Die Waage ist gerade. Auch eine Schachtel darfst du wegnehmen, wenn du es auf beiden Seiten tust.",
        tr: "Dede de kutular getirdi, hepsi aynı ağırlıkta. Solda iki kutu ve 1 elma, sağda bir kutu ve 6 elma var. Terazi dümdüz. İki taraftan da alırsan bir kutuyu da alabilirsin.",
      }, // NEW
      done: {
        de: "Schnurr! Auf beiden Seiten eine Schachtel weg und ein Apfel weg. Übrig bleibt: Fragezeichen ist 5. In jeder Schachtel sind 5 Äpfel.",
        tr: "Mır mır! İki taraftan da bir kutu ve bir elma aldık. Geriye kalan: soru işareti 5 eder. Her kutuda 5 elma var.",
      }, // NEW
    },
  },

  // Practice
  pIntro: (lb: number, li: number, rb: number, ri: number, fruit: FruitKind): Bi => {
    const l = sideDesc(lb, li, fruit);
    const r = sideDesc(rb, ri, fruit);
    return {
      de: `Neue Waage! Links: ${l.de}. Rechts: ${r.de}. Sie ist gerade. Was ist in einer Schachtel?`,
      tr: `Yeni terazi! Solda ${l.tr}, sağda ${r.tr} var. Terazi dümdüz. Bir kutuda ne var?`,
    };
  }, // NEW
  pRight: (h: number): Bi => ({
    de: `Schnurr! In einer Schachtel sind ${h}. Du hast es Schritt für Schritt gefunden.`,
    tr: `Mır mır! Bir kutuda ${h} tane var. Adım adım buldun.`,
  }), // NEW
  pMore: {
    de: "Willst du nochmal? Klick auf Nochmal mit neuen Zahlen. Oder auf Steiler, das ist schwerer.",
    tr: "Bir daha ister misin? Yeni sayılarla bir daha düğmesine tıkla. Daha zorunu istersen Daha zor düğmesine tıkla.",
  }, // NEW
};
