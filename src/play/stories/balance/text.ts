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
  claim: { de: "Das ist leicht! 7! Rechts steht doch 7.", tr: "Bu çok kolay! 7! Sağda 7 yazıyor ya." }, // NEW
  tryIt: {
    de: "Hmm, oder? Finde es heraus. Nimm Äpfel weg, bis die Schachtel allein ist. Aber die Waage soll gerade bleiben.",
    tr: "Hmm, öyle mi? Sen bul. Kutu yalnız kalana kadar elma al. Ama terazi düz kalsın.",
  }, // NEW

  // The scale, in every round
  doTake: {
    de: "Zieh etwas aus einer Schale in den Korb. Oder klick einfach darauf.",
    tr: "Bir kefeden bir şeyi sepete sürükle. Ya da sadece üstüne tıkla.",
  }, // NEW
  tipped: {
    de: "Hoppla, sie kippt! Jetzt ist die andere Seite schwerer. Nimm dort auch eins weg.",
    tr: "Eyvah, terazi yana yattı! Şimdi öbür taraf daha ağır. Oradan da bir tane al.",
  }, // NEW
  level: { de: "Wieder gerade!", tr: "Yine dümdüz!" }, // NEW
  otherFirst: {
    de: "Hmm, schau zuerst auf die andere Seite. Nimm dort eins weg, dann ist die Waage wieder gerade.",
    tr: "Hmm, önce öbür tarafa bak. Oradan bir tane al, terazi yine düzelir.",
  }, // NEW
  noMatch: {
    de: "Hmm, auf der anderen Seite gibt es davon keins mehr. Dann bliebe die Waage nicht gerade.",
    tr: "Hmm, öbür tarafta bundan hiç kalmadı. O zaman terazi düz kalmaz.",
  }, // NEW
  share: (n: number): Bi => ({
    de: `Jetzt liegen links ${n} gleiche Schachteln. Teile die Früchte von rechts gerecht auf ${n} Teller auf. Ein Teller für jede Schachtel.`,
    tr: `Şimdi solda ${n} aynı kutu var. Sağdaki meyveleri ${n} tabağa adil paylaştır. Her kutuya bir tabak.`,
  }), // NEW
  doShare: {
    de: "Zieh eine Frucht auf einen Teller. Oder klick zuerst die Frucht, dann den Teller.",
    tr: "Bir meyveyi bir tabağa sürükle. Ya da önce meyveye, sonra tabağa tıkla.",
  }, // NEW
  fair: {
    de: "Hmm, gerecht teilen: Zuerst bekommt jeder Teller gleich viele.",
    tr: "Hmm, adil paylaşalım: Önce her tabak aynı sayıda alsın.",
  }, // NEW
  shared: {
    de: "Alle Teller sind gleich voll. Jede Schachtel wiegt so viel wie ein Teller.",
    tr: "Bütün tabaklar eşit doldu. Her kutu bir tabak kadar ağır.",
  }, // NEW
  alone: {
    de: "Jetzt ist die Schachtel allein, und die Waage ist immer noch gerade.",
    tr: "Şimdi kutu yalnız kaldı ve terazi hâlâ dümdüz.",
  }, // NEW
  basket: { de: "Korb zum Wegnehmen", tr: "Almak için sepet" }, // NEW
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
  decideAsk: { de: "Ich habe 7 gesagt. Was ist in der Schachtel?", tr: "Ben 7 dedim. Kutuda kaç elma var?" }, // NEW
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
  whyC: { de: "Man darf einfach links 3 Äpfel wegnehmen.", tr: "Soldan 3 elma almak yeter." }, // NEW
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
    de: "Willst du noch ein Beispiel? Oder magst du gleich selber üben?",
    tr: "Bir örnek daha ister misin? Yoksa hemen kendin mi denemek istersin?",
  }, // NEW

  // Two more worked examples
  ex: {
    twins: {
      intro: {
        de: "Papa hat zwei gleiche Schachteln auf die Waage gelegt. Rechts liegen 10 Äpfel, und sie ist gerade. Teile die Äpfel gerecht auf die zwei Teller. Wie viele sind in einer Schachtel?",
        tr: "Baba teraziye iki aynı kutu koydu. Sağda 10 elma var ve terazi dümdüz. Elmaları iki tabağa adil paylaştır. Bir kutuda kaç elma var?",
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
        de: "Schnurr! Fragezeichen plus 5 ist 12, also sind in der Schachtel 7 Birnen. Wieder auf beiden Seiten 5 weggenommen.",
        tr: "Mır mır! Soru işareti artı 5, 12 eder; demek ki kutuda 7 armut var. Yine iki taraftan da 5 aldık.",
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
    de: "Willst du nochmal mit neuen Zahlen? Oder steiler?",
    tr: "Yeni sayılarla bir daha ister misin? Yoksa daha zor mu?",
  }, // NEW
};
