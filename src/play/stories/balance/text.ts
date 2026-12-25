// Story "balance": the equals sign is a kitchen scale. What you do to one side you do to the other, and
// so you find the hidden number. Every line here is NEW: a draft without a native-speaker review (ADR-0015).
import type { Bi } from "../../kit/index.ts";

export type FruitKind = "apple" | "pear";

const FRUIT: Readonly<Record<FruitKind, { one: Bi; many: Bi }>> = {
  apple: { one: { de: "Apfel", tr: "elma" }, many: { de: "Äpfel", tr: "elma" } }, // NEW
  pear: { one: { de: "Birne", tr: "armut" }, many: { de: "Birnen", tr: "armut" } }, // NEW
};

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
    de: "Die Früchte von rechts kommen auf die Teller. Klick auf eine Frucht, dann auf einen Teller. Immer reihum, eine auf jeden Teller, bis rechts alles verteilt ist.",
    tr: "Sağdaki meyveler tabaklara gidiyor. Önce bir meyveye, sonra bir tabağa tıkla. Sağdakilerin hepsi dağıtılana kadar sırayla her tabağa bir tane.",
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
    de: "Hmm, das bleibt liegen. Nimm etwas, das links und rechts liegt.",
    tr: "Hmm, bu kalsın. Hem solda hem sağda olan bir şeyi al.",
  }, // NEW
  share: {
    de: "Jetzt liegen links gleiche Schachteln. Teile die Früchte von rechts gerecht auf die Teller auf. Ein Teller für jede Schachtel. Klick auf eine Frucht, dann auf einen Teller.",
    tr: "Şimdi solda aynı kutular var. Sağdaki meyveleri tabaklara eşit paylaştır. Her kutuya bir tabak. Önce bir meyveye, sonra bir tabağa tıkla.",
  }, // NEW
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
    de: "Klick auf «Noch ein Beispiel», dann machen wir noch eins zusammen. Oder klick auf «Nochmal», dann übst du allein.",
    tr: "«Bir örnek daha» düğmesine tıkla, birlikte bir tane daha yapalım. Ya da «Bir daha» düğmesine tıkla, kendin dene.",
  }, // NEW
  gentle7: {
    de: "Hmm, am Anfang lagen rechts 7 Äpfel. Aber neben der Schachtel lagen auch noch 3. Zählen wir, was jetzt rechts liegt.",
    tr: "Hmm, başta sağda 7 elma vardı. Ama kutunun yanında da 3 elma vardı. Şimdi sağda ne var, sayalım.",
  }, // NEW
  gentle10: {
    de: "Hmm, 7 und 3 sind 10. Aber die 3 Äpfel haben wir weggenommen, auf beiden Seiten. Zählen wir, was jetzt rechts liegt.",
    tr: "Hmm, 7 ile 3, 10 eder. Ama o 3 elmayı iki taraftan da aldık. Şimdi sağda ne var, sayalım.",
  }, // NEW
  counted: { de: "Die Schachtel allein wiegt so viel wie 4 Äpfel. Was meinst du jetzt?", tr: "Kutu tek başına 4 elma kadar ağır. Şimdi ne dersin?" }, // NEW num-ok: the main scale's fixed answer
  fixedMe: {
    de: "Du hast recht, ich habe mich vertan! In der Schachtel sind 4 Äpfel.",
    tr: "Haklısın, yanılmışım! Kutuda 4 elma var.",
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
    de: "Hmm, die Schachtel ist zu. Die Waage verrät es uns: Die Schachtel ist so schwer wie die Äpfel rechts. Zählen wir sie.",
    tr: "Hmm, kutu kapalı. Bunu bize terazi söylüyor: Kutu, sağdaki elmalar kadar ağır. Sayalım.",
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
    de: "Willst du noch ein Beispiel? Dann klick auf «Noch ein Beispiel». Oder übe gleich selber: Klick auf «Nochmal».",
    tr: "Bir örnek daha ister misin? O zaman «Bir örnek daha» düğmesine tıkla. Ya da hemen kendin dene: «Bir daha» düğmesine tıkla.",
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
    three: {
      intro: {
        de: "Oma hat drei gleiche Schachteln auf die Waage gelegt und 2 Äpfel dazu. Rechts liegen 14 Äpfel. Die Waage ist gerade. Was ist in einer Schachtel?",
        tr: "Babaanne teraziye üç aynı kutu ve yanına 2 elma koydu. Sağda 14 elma var. Terazi dümdüz. Bir kutuda ne var?",
      }, // NEW
      done: {
        de: "Schnurr! 3 mal Fragezeichen plus 2 ist 14. Zuerst auf beiden Seiten 2 weg, dann 12 Äpfel auf drei Teller. In jeder Schachtel sind 4.",
        tr: "Mır mır! 3 kere soru işareti artı 2, 14 eder. Önce iki taraftan da 2 aldık, sonra 12 elmayı üç tabağa paylaştırdık. Her kutuda 4 elma var.",
      }, // NEW
    },
  },

  // Practice
  // The scale and the equation trail show every box and fruit; the box shows its number at pRight.
  pIntro: {
    de: "Neue Waage! Schau, was links und rechts liegt. Sie ist gerade. Was ist in einer Schachtel?",
    tr: "Yeni terazi! Solda ve sağda ne olduğuna bak. Terazi dümdüz. Bir kutuda ne var?",
  }, // NEW
  pRight: {
    de: "Schnurr! Schau in die Schachtel: Jetzt weisst du, was drin ist. Du hast es Schritt für Schritt gefunden.",
    tr: "Mır mır! Kutuya bak: Artık içinde ne olduğunu biliyorsun. Adım adım buldun.",
  }, // NEW
  pMore: {
    de: "Willst du nochmal? Klick auf «Nochmal». Oder auf «Steiler», das ist schwerer.",
    tr: "Bir daha ister misin? «Bir daha» düğmesine tıkla. Daha zorunu istersen «Daha zor» düğmesine tıkla.",
  }, // NEW

  // The riddle (a practice round): she hides apples in a box, makes the scale level, KI-tty solves, she judges
  riddle: {
    first: { de: "Jetzt bist du dran! Du baust ein Rätsel für mich. Ich halte mir die Augen zu.", tr: "Şimdi sıra sende! Benim için bir bilmece hazırla. Gözlerimi kapatıyorum." }, // NEW
    again: { de: "Noch ein Rätsel für mich? Ich halte mir wieder die Augen zu.", tr: "Benim için bir bilmece daha mı? Yine gözlerimi kapatıyorum." }, // NEW
    hide: {
      de: "Leg Äpfel in die offene Schachtel, so viele du willst, bis 9. Dann klick auf Schachtel zu.",
      tr: "Açık kutuya istediğin kadar elma koy, en çok 9. Sonra Kutuyu kapat'a tıkla.",
    }, // NEW
    hideHint: { de: "Leg Äpfel in die Schachtel. Dann klick auf Schachtel zu.", tr: "Kutuya elma koy. Sonra Kutuyu kapat'a tıkla." }, // NEW
    hideHelp: {
      de: "Zieh Äpfel aus dem Korb in die Schachtel, oder tipp sie an. Vorn auf der Schachtel siehst du, wie viele drin sind. Tippst du einen Apfel in der Schachtel an, kommt er zurück.",
      tr: "Sepetten kutuya elma sürükle ya da üstlerine dokun. Kutunun önünde kaç tane olduğunu görürsün. Kutudaki bir elmaya dokunursan geri gelir.",
    }, // NEW
    full: { de: "Die Schachtel ist voll. Klick auf Schachtel zu.", tr: "Kutu doldu. Kutuyu kapat'a tıkla." }, // NEW
    close: { de: "Schachtel zu", tr: "Kutuyu kapat" }, // NEW
    beside: {
      de: "Die Schachtel ist zu. Leg jetzt ein paar Äpfel neben die Schachtel, bis 6. Dann klick auf Fertig.",
      tr: "Kutu kapandı. Şimdi kutunun yanına birkaç elma koy, en çok 6. Sonra Tamam'a tıkla.",
    }, // NEW
    besideHint: { de: "Leg Äpfel neben die Schachtel. Dann klick auf Fertig.", tr: "Kutunun yanına elma koy. Sonra Tamam'a tıkla." }, // NEW
    besideHelp: {
      de: "Zieh Äpfel aus dem Korb in die linke Schale, neben die Schachtel. Tippst du einen davon an, kommt er zurück.",
      tr: "Sepetten sol kefeye, kutunun yanına elma sürükle. Birine dokunursan geri gelir.",
    }, // NEW
    besideFull: { de: "Das sind genug Äpfel neben der Schachtel. Klick auf Fertig.", tr: "Kutunun yanında yeterince elma var. Tamam'a tıkla." }, // NEW
    ready: { de: "Fertig", tr: "Tamam" }, // NEW
    leftFirst: { de: "Zuerst kommen die Äpfel neben die Schachtel, links.", tr: "Önce elmalar sola, kutunun yanına gider." }, // NEW
    level: {
      de: "Die Waage kippt nach links. Leg Äpfel in die rechte Schale, bis sie gerade ist.",
      tr: "Terazi sola yattı. Terazi dümdüz olana kadar sağ kefeye elma koy.",
    }, // NEW
    levelHint: { de: "Leg Äpfel in die rechte Schale, bis die Waage gerade ist.", tr: "Terazi dümdüz olana kadar sağ kefeye elma koy." }, // NEW
    levelHelp: {
      de: "Rechts müssen so viele Äpfel liegen wie links in der Schachtel und daneben zusammen. Zieh Äpfel in die rechte Schale oder tipp sie an.",
      tr: "Sağda, soldaki kutuda ve yanındaki elmaların toplamı kadar elma olmalı. Elmaları sağ kefeye sürükle ya da üstlerine dokun.",
    }, // NEW
    tooMany: {
      de: "Jetzt ist rechts schwerer. Tipp einen Apfel rechts an, dann kommt er zurück.",
      tr: "Şimdi sağ taraf daha ağır. Sağdaki bir elmaya dokun, geri gelir.",
    }, // NEW
    built: { de: "Gerade! Dein Rätsel ist fertig. Ich mache die Augen auf.", tr: "Dümdüz! Bilmecen hazır. Gözlerimi açıyorum." }, // NEW
    solve: {
      de: "Ich nehme links und rechts das Gleiche weg, bis die Schachtel allein ist.",
      tr: "Kutu yalnız kalana kadar soldan ve sağdan aynı şeyi alıyorum.",
    }, // NEW
    solveLeft: {
      de: "Ich nehme die Äpfel neben der Schachtel weg. Rechts lasse ich alles liegen.",
      tr: "Kutunun yanındaki elmaları alıyorum. Sağdakilerin hepsi kalıyor.",
    }, // NEW
    iSay: { de: "Ich sage:", tr: "Bence:" }, // NEW
    judge: { de: "Stimmt meine Zahl? Du weisst es, es ist dein Rätsel.", tr: "Sayım doğru mu? Sen biliyorsun, bu senin bilmecen." }, // NEW
    yes: { de: "Ja, das stimmt", tr: "Evet, doğru" }, // NEW
    no: { de: "Nein, es ist anders", tr: "Hayır, farklı" }, // NEW // neg-ok: answer to KI-tty's claim
    judgeHint: { de: "Stimmt das? Klick auf Ja oder Nein.", tr: "Doğru mu? Evet'e ya da Hayır'a tıkla." }, // NEW
    judgeHelp: {
      de: "Ich habe eine Zahl gesagt. Ist das die Zahl in deiner Schachtel? Klick auf Ja oder Nein. Dann machst du die Schachtel auf.",
      tr: "Bir sayı söyledim. Kutundaki sayı bu mu? Evet'e ya da Hayır'a tıkla. Sonra kutunu açarsın.",
    }, // NEW
    openBtn: { de: "Schachtel auf", tr: "Kutuyu aç" }, // NEW
    open: { de: "Mach deine Schachtel auf! Zählen wir.", tr: "Kutunu aç! Hadi sayalım." }, // NEW
    right: { de: "Schnurr! Meine Zahl stimmt. Dein Rätsel war gut!", tr: "Mır mır! Sayım doğru. Bilmecen çok güzeldi!" }, // NEW
    oopsLeft: {
      de: "Oh! Ich habe nur links weggenommen, darum ist die Waage gekippt. Auf beiden Seiten gleich viel weg, dann stimmt es. Danke!",
      tr: "Aa! Sadece soldan aldım, o yüzden terazi yana yattı. İki taraftan da aynı sayıda alınca doğru olur. Teşekkürler!",
    }, // NEW
    oopsCount: {
      de: "Oh! In deiner Schachtel sind so viele, wie wir eben gezählt haben. Ich habe mich verzählt. Danke!",
      tr: "Aa! Kutunda az önce saydığımız kadar elma var. Yanlış saymışım. Teşekkürler!",
    }, // NEW
    praise: { de: "Du hast mich gut geprüft!", tr: "Beni çok iyi kontrol ettin!" }, // NEW
    // Screen-reader labels, never spoken
    L: {
      openBox: (n: number): Bi => ({ de: `Offene Schachtel, ${n} ${n === 1 ? "Apfel" : "Äpfel"}`, tr: `Açık kutu, ${n} elma` }), // NEW
      closedBox: { de: "Deine Schachtel, zu", tr: "Senin kutun, kapalı" }, // NEW
      basket: { de: "Korb mit Äpfeln", tr: "Elma sepeti" }, // NEW
      kittyNumber: (n: number): Bi => ({ de: `Zahl von KI-tty: ${n}`, tr: `KI-tty'nin sayısı: ${n}` }), // NEW
      myRiddle: (eq: string): Bi => ({ de: `Dein Rätsel: ${eq}`, tr: `Senin bilmecen: ${eq}` }), // NEW
      leftPan: (n: number): Bi => ({ de: `Linke Schale, neben der Schachtel ${n} ${n === 1 ? "Apfel" : "Äpfel"}`, tr: `Sol kefe, kutunun yanında ${n} elma` }), // NEW
      rightPan: (n: number): Bi => ({ de: `Rechte Schale, ${n} ${n === 1 ? "Apfel" : "Äpfel"}`, tr: `Sağ kefe, ${n} elma` }), // NEW
    },
  },
};
