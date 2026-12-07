// Story: make ten first. From the owner's "2 + 4 and 4 + 2 are the same": adding works in any order,
// so pick the order that is easy. No line here comes from reviewed module text; every line is a NEW
// draft for the owner (ADR-0015). Turkish "bilye" or "misket" for marble: [CHECK] with the family.
import { WHO_NAME } from "../../kit/index.ts";
import type { Bi, Who } from "../../kit/index.ts";

/** The lines of one extra worked example (coins, eggs). */
export interface ExampleText {
  readonly scene: Bi;
  readonly same: Bi;
  readonly doIt: Bi;
  readonly box: Bi;
  readonly heap: (who: Who, n: number) => Bi;
  readonly full: (n: number) => Bi;
  readonly empty: Bi;
  readonly clear: Bi;
  readonly ten: (a: number, b: number) => Bi;
  readonly done: (t: number) => Bi;
}

export interface Named {
  readonly who: Who;
  readonly n: number;
}

const list = (piles: readonly Named[], lang: "de" | "tr") => piles.map((p) => `${WHO_NAME[p.who][lang]} ${p.n}`).join(", ");

export const T = {
  title: { de: "Welche zwei zuerst?", tr: "Önce hangi ikisi?" }, // NEW
  intro: {
    de: "Miau! Heute zählen wir Murmeln. Und ich kenne einen Trick, glaube ich.",
    tr: "Miyav! Bugün bilye sayıyoruz. Sanırım bir numara biliyorum.",
  }, // NEW
  scene: {
    de: "Opa bringt 6 Murmeln, Oma 3 und Mama 4. Wie viele sind es zusammen?",
    tr: "Dede 6 bilye getiriyor, babaanne 3, anne 4. Hepsi kaç eder?",
  }, // NEW
  claim: {
    de: "Ich weiss, wie es geht: Man muss immer von links nach rechts rechnen, so wie es dasteht. Hilf mir: zuerst Opa, dann Oma, dann Mama, in meine Schale.",
    tr: "Nasıl olduğunu biliyorum: Her zaman soldan sağa, yazıldığı gibi toplamak gerekir. Bana yardım et: önce dede, sonra babaanne, sonra anne, benim kâseme.",
  }, // NEW
  kittyOrder: (who: Who): Bi => ({
    de: `So wie es dasteht, bitte: jetzt ${WHO_NAME[who].de}.`,
    tr: `Yazıldığı gibi lütfen: şimdi ${WHO_NAME[who].tr}.`,
  }), // NEW
  kitty9: { de: "6 plus 3 gibt 9.", tr: "6 artı 3, 9 eder." }, // NEW
  kittyHard: {
    de: "9 plus 4... 10, 11, 12, 13. Puh, das war Arbeit!",
    tr: "9 artı 4... 10, 11, 12, 13. Of, bu zor oldu!",
  }, // NEW
  yourTurn: {
    de: "Jetzt du, in deine Schale. Nimm zuerst zwei Haufen, welche du willst. Dann den dritten.",
    tr: "Şimdi sen, kendi kâsene. Önce istediğin iki yığını al. Sonra üçüncüsünü.",
  }, // NEW
  ownTen: {
    de: "Oh! 6 und 4 machen genau 10. Ein volles Zehnerfeld!",
    tr: "Aa! 6 ile 4 tam 10 ediyor. Onluk çerçeve doldu!",
  }, // NEW
  ownPair: (s: number): Bi => ({ de: `Das sind ${s}. Und jetzt der letzte Haufen.`, tr: `Bu ${s} eder. Şimdi son yığın.` }), // NEW
  add: (s: number, z: number): Bi => ({ de: `${s} plus ${z} gibt ${s + z}.`, tr: `${s} artı ${z}, ${s + z} eder.` }), // NEW
  ownNotTen: {
    de: "Auch 13! Gibt es zwei Haufen, die zusammen genau 10 machen? Schau ins Zehnerfeld: Opa hat 6. Wie viele fehlen bis 10?",
    tr: "Yine 13! Birlikte tam 10 eden iki yığın var mı? Onluk çerçeveye bak: Dedenin 6 bilyesi var. 10 olması için kaç tane eksik?",
  }, // NEW
  retry: { de: "Nochmal anders", tr: "Bir de başka türlü" }, // NEW
  retryGo: { de: "Welche zwei machen zusammen genau 10?", tr: "Hangi ikisi birlikte tam 10 eder?" }, // NEW
  easierQ: {
    de: "Zwei Wege, beide Male 13. Welcher Weg war leichter?",
    tr: "İki yol, ikisinde de 13. Hangi yol daha kolaydı?",
  }, // NEW
  kittyWay: { de: "Der Weg von KI-tty", tr: "KI-tty'nin yolu" }, // NEW
  myWay: { de: "Mein Weg", tr: "Benim yolum" }, // NEW
  easierGentle: {
    de: "Hmm, schau: Bei 9 plus 4 muss man weiterzählen, 10, 11, 12, 13. Bei 10 plus 3 siehst du es sofort.",
    tr: "Hmm, bak: 9 artı 4'te saymaya devam etmek gerekiyor, 10, 11, 12, 13. 10 artı 3'ü ise hemen görürsün.",
  }, // NEW
  claimAgain: {
    de: "Aber halt! Ich habe gesagt: immer von links nach rechts. Dein Weg ist doch geschummelt, oder?",
    tr: "Ama dur! Ben her zaman soldan sağa dedim. Senin yolun hile, değil mi?",
  }, // NEW
  allowed: { de: "Nein, das darf man", tr: "Hayır, buna izin var" }, // NEW
  cheated: { de: "Ja, geschummelt", tr: "Evet, hile" }, // NEW
  cheatGentle: {
    de: "Hmm, zählen wir beide Schalen. Kommt dasselbe heraus?",
    tr: "Hmm, iki kâseyi de sayalım. Aynı sonuç mu çıkıyor?",
  }, // NEW
  whyA: {
    de: "Es sind die gleichen Murmeln. In jeder Reihenfolge bleiben es 13.",
    tr: "Bilyeler aynı. Hangi sırayla olursa olsun, 13 kalır.",
  }, // NEW
  whyB: { de: "Weil es mit 10 schneller geht.", tr: "Çünkü 10 ile daha hızlı oluyor." }, // NEW
  whyC: {
    de: "Weil man immer mit der grössten Zahl anfangen muss.",
    tr: "Çünkü her zaman en büyük sayıyla başlamak gerekir.",
  }, // NEW
  whyGentleB: {
    de: "Schneller ist schön! Aber erlaubt ist es aus einem anderen Grund. Zählen wir beide Schalen: Kommt dasselbe heraus?",
    tr: "Hızlı olmak güzel! Ama izin olmasının başka bir sebebi var. İki kâseyi de sayalım: Aynı sonuç mu çıkıyor?",
  }, // NEW
  whyGentleC: {
    de: "Hmm, ich habe auch mit der 6 angefangen. Schau in deine Schale: Es kommt nur darauf an, dass alle Murmeln drin sind.",
    tr: "Hmm, ben de 6 ile başladım. Kâsene bak: Önemli olan bütün bilyelerin içinde olması.",
  }, // NEW
  right: {
    de: "Schnurr! Du hast recht, ich habe mich geirrt. In beiden Schalen liegen dieselben 13 Murmeln.",
    tr: "Mır mır! Haklısın, yanılmışım. İki kâsede de aynı 13 bilye var.",
  }, // NEW
  idea: {
    de: "Beim Zusammenzählen darfst du die Reihenfolge wählen. Such zuerst zwei Zahlen, die 10 machen.",
    tr: "Toplarken sırayı sen seçebilirsin. Önce 10 eden iki sayıyı bul.",
  }, // NEW
  useful: {
    de: "Das hilft beim Rechnen im Kopf, zum Beispiel beim Einkaufen: 7 plus 5 plus 3? Zuerst 7 plus 3 gibt 10, dann noch 5, also 15.",
    tr: "Bu kafadan hesapta işe yarar, mesela alışverişte: 7 artı 5 artı 3? Önce 7 artı 3, 10 eder, sonra 5 daha, yani 15.",
  }, // NEW
  kittyBowl: { de: "Schale von KI-tty", tr: "KI-tty'nin kâsesi" }, // NEW
  myBowl: { de: "Meine Schale", tr: "Benim kâsem" }, // NEW
  heap: (who: Who, n: number): Bi => ({
    de: `${WHO_NAME[who].de}: ${n} Murmeln`,
    tr: `${WHO_NAME[who].tr}: ${n} bilye`,
  }), // NEW
  bowl: (n: number): Bi => ({ de: `Schale mit ${n} Murmeln`, tr: `İçinde ${n} bilye olan kâse` }), // NEW
  emptyBowl: { de: "Leere Schale", tr: "Boş kâse" }, // NEW
  doMain: {
    de: "Zieh die Haufen in die Schale, oder klick sie an.",
    tr: "Yığınları kâseye sürükle ya da üstlerine tıkla.",
  }, // NEW
  countHint: { de: "Klick auf eine Schale, dann zählen wir.", tr: "Bir kâseye tıkla, birlikte sayalım." }, // NEW

  // More worked examples, same idea in other situations
  exMore: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  exBack: { de: "Beispiele", tr: "Örnekler" }, // NEW
  toIdea: { de: "Zurück zum Trick", tr: "Numaraya geri dön" }, // NEW
  exPrev: { de: "Beispiel davor", tr: "Önceki örnek" }, // NEW
  coins: {
    scene: {
      de: "Wir gehen einkaufen! Papa hat 7 Franken, Mama 5 und Opa 3. Wie viele Franken sind es zusammen?",
      tr: "Alışverişe gidiyoruz! Babanın 7 frangı var, annenin 5, dedenin 3. Hepsi kaç frank eder?",
    }, // NEW
    same: {
      de: "Das ist wieder derselbe Trick: Such zuerst zwei, die zusammen 10 machen.",
      tr: "Bu yine aynı numara: Önce birlikte 10 eden ikisini bul.",
    }, // NEW
    doIt: {
      de: "Leg zwei Haufen in den Geldbeutel, dann den dritten.",
      tr: "İki yığını cüzdana koy, sonra üçüncüsünü.",
    }, // NEW
    box: { de: "Geldbeutel", tr: "Cüzdan" }, // NEW
    heap: (who: Who, n: number): Bi => ({
      de: `${WHO_NAME[who].de}: ${n} Franken`,
      tr: `${WHO_NAME[who].tr}: ${n} frank`,
    }), // NEW
    full: (n: number): Bi => ({ de: `Geldbeutel mit ${n} Franken`, tr: `İçinde ${n} frank olan cüzdan` }), // NEW
    empty: { de: "Leerer Geldbeutel", tr: "Boş cüzdan" }, // NEW
    clear: { de: "Geldbeutel leeren", tr: "Cüzdanı boşalt" }, // NEW
    ten: (a: number, b: number): Bi => ({
      de: `${a} und ${b} Franken machen genau 10 Franken!`,
      tr: `${a} ile ${b} frank tam 10 frank ediyor!`,
    }), // NEW
    done: (t: number): Bi => ({
      de: `Zusammen ${t} Franken. Zuerst die 10, dann der Rest: ganz leicht!`,
      tr: `Hepsi ${t} frank. Önce 10, sonra kalanı: çok kolay!`,
    }), // NEW
  } satisfies ExampleText,
  eggs: {
    scene: {
      de: "Eier in die Schachtel! In eine Schachtel passen genau 10. Oma bringt 8 Eier, Mama 6 und Opa 2. Wie viele sind es zusammen?",
      tr: "Yumurtalar kutuya! Bir kutuya tam 10 yumurta sığar. Babaanne 8 yumurta getiriyor, anne 6, dede 2. Hepsi kaç eder?",
    }, // NEW
    same: {
      de: "Schon wieder derselbe Trick: Zuerst zwei, die die Schachtel genau voll machen.",
      tr: "Yine aynı numara: Önce kutuyu tam dolduran ikisini bul.",
    }, // NEW
    doIt: {
      de: "Leg zwei Haufen in die Schachtel, dann den dritten.",
      tr: "İki yığını kutuya koy, sonra üçüncüsünü.",
    }, // NEW
    box: { de: "Eierschachtel", tr: "Yumurta kutusu" }, // NEW
    heap: (who: Who, n: number): Bi => ({
      de: `${WHO_NAME[who].de}: ${n} Eier`,
      tr: `${WHO_NAME[who].tr}: ${n} yumurta`,
    }), // NEW
    full: (n: number): Bi => ({ de: `Schachtel mit ${n} Eiern`, tr: `İçinde ${n} yumurta olan kutu` }), // NEW
    empty: { de: "Leere Schachtel", tr: "Boş kutu" }, // NEW
    clear: { de: "Schachtel leeren", tr: "Kutuyu boşalt" }, // NEW
    ten: (a: number, b: number): Bi => ({
      de: `${a} und ${b} machen genau 10. Die Schachtel ist voll!`,
      tr: `${a} ile ${b} tam 10 ediyor. Kutu doldu!`,
    }), // NEW
    done: (t: number): Bi => ({
      de: `Zusammen ${t} Eier: eine volle Schachtel und noch ${t - 10}.`,
      tr: `Hepsi ${t} yumurta: bir dolu kutu ve ${t - 10} tane daha.`,
    }), // NEW
  } satisfies ExampleText,

  // Practice
  pScene: (piles: readonly Named[]): Bi => ({
    de: `Neue Murmeln: ${list(piles, "de")}. Welche zwei nimmst du zuerst?`,
    tr: `Yeni bilyeler: ${list(piles, "tr")}. Önce hangi ikisini alırsın?`,
  }), // NEW
  pSceneSteep: (piles: readonly Named[]): Bi => ({
    de: `Vier Haufen! ${list(piles, "de")}. Mach zwei Paare, eins in jede Schale.`,
    tr: `Dört yığın! ${list(piles, "tr")}. İki çift yap, her kâseye bir tane.`,
  }), // NEW
  pDo: { de: "Zieh zwei Haufen in die Schale, dann den dritten.", tr: "İki yığını kâseye sürükle, sonra üçüncüsünü." }, // NEW
  pDoSteep: {
    de: "Nimm einen Haufen, dann klick auf eine Schale.",
    tr: "Bir yığın al, sonra bir kâseye tıkla.",
  }, // NEW
  pRound: (s: number): Bi =>
    s === 10
      ? { de: "Genau 10! Ein volles Zehnerfeld.", tr: "Tam 10! Onluk çerçeve doldu." }
      : s === 20
        ? { de: "Genau 20! Zwei volle Zehnerfelder.", tr: "Tam 20! İki onluk çerçeve doldu." }
        : s === 100
          ? { de: "Genau 100! Zehn Zehner, ein volles Feld.", tr: "Tam 100! On tane onluk, çerçeve doldu." }
          : { de: `Genau ${s}! Lauter volle Zehnerfelder.`, tr: `Tam ${s}! Bütün onluk çerçeveler dolu.` }, // NEW
  pMissing: (have: number, need: number, target: number): Bi => ({
    de: `Das geht auch! Schau: Von ${have} bis ${target} fehlen noch ${need}. Wer hat ${need}?`,
    tr: `Bu da olur! Bak: ${have} ile ${target} arasında ${need} fark var. Kimde ${need} var?`,
  }), // NEW
  pNoPartner: {
    de: "Das geht auch! Diese zwei machen keinen vollen Zehner. Wenn du magst, leer die Schale und probier ein anderes Paar.",
    tr: "Bu da olur! Bu ikisi tam onluk yapmıyor. İstersen kâseyi boşalt ve başka bir çift dene.",
  }, // NEW
  empty: { de: "Schale leeren", tr: "Kâseyi boşalt" }, // NEW
  pDone: (t: number): Bi => ({
    de: `Zusammen ${t}! Mit dem vollen Zehner ging es leicht.`,
    tr: `Hepsi ${t}! Tam onlukla kolay oldu.`,
  }), // NEW
  pDoneOther: (t: number): Bi => ({
    de: `Zusammen ${t}. Mit vollen Zehnern geht es noch leichter.`,
    tr: `Hepsi ${t}. Tam onluklarla daha da kolay olur.`,
  }), // NEW
  pBoth: (s1: number, s2: number): Bi => ({
    de: `${s1} plus ${s2} gibt ${s1 + s2}. Volle Zehner sind leicht zu zählen!`,
    tr: `${s1} artı ${s2}, ${s1 + s2} eder. Tam onlukları saymak kolay!`,
  }), // NEW
};
