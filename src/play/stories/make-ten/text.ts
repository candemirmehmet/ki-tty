// Story: make ten first. From the owner's "2 + 4 and 4 + 2 are the same": adding works in any order,
// so pick the order that is easy. No line here comes from reviewed module text; every line is a NEW
// draft for the owner (ADR-0015). Turkish "bilye" or "misket" for marble: [CHECK] with the family.
import { WHO_NAME, at } from "../../kit/index.ts";
import type { Bi, Variants, Who } from "../../kit/index.ts";
import { variants } from "../../kit/pieces.ts";

/** The lines of one extra worked example (coins, eggs). */
export interface ExampleText {
  readonly scene: Bi;
  readonly same: Bi;
  readonly doIt: Bi;
  readonly doLast: Bi;
  readonly help: Bi;
  readonly helpLast: Bi;
  readonly retry: Bi;
  readonly retryHelp: Bi;
  readonly box: Bi;
  readonly heap: (who: Who, n: number) => Bi;
  readonly full: (n: number) => Bi;
  readonly empty: Bi;
  readonly clear: Bi;
  /** Keyed by the first pile in the box; the second makes it 10. */
  readonly ten: Variants;
  readonly done: Bi;
}

export interface Named {
  readonly who: Who;
  readonly n: number;
}

// KI-tty's order as written on the board, 1 to 3. Turkish family words stay lower case inside a sentence.
const ORDER: readonly Bi[] = [
  { de: "Opa", tr: "dede" },
  { de: "Oma", tr: "babaanne" },
  { de: "Mama", tr: "anne" },
];

export const T = {
  title: { de: "Welche zwei zuerst?", tr: "Önce hangi ikisi?" }, // NEW
  intro: {
    de: "Miau! Heute zählen wir Murmeln. Und ich kenne einen Trick, glaube ich.",
    tr: "Miyav! Bugün bilye sayıyoruz. Sanırım bir numara biliyorum.",
  }, // NEW
  helpIntro: {
    de: "Heute geht es um Murmeln. Klick auf Los geht's, dann fangen wir an.",
    tr: "Bugün bilyelerle oynuyoruz. Hadi başlayalım'a tıkla, sonra başlıyoruz.",
  }, // NEW
  scene: {
    de: "Opa bringt 6 Murmeln, Oma 3 und Mama 4. Wie viele sind es zusammen?",
    tr: "Dede 6 bilye getiriyor, babaanne 3, anne 4. Hepsi kaç eder?",
  }, // NEW
  claim: {
    de: "Ich weiss, wie es geht: Man muss immer von links nach rechts rechnen, so wie es dasteht. Hilf mir: zuerst Opa, dann Oma, dann Mama. Zieh jeden Haufen in meine Schale, oder klick ihn an.",
    tr: "Nasıl olduğunu biliyorum: Her zaman soldan sağa, yazıldığı gibi toplamak gerekir. Bana yardım et: önce dede, sonra babaanne, sonra anne. Her yığını benim kâseme sürükle ya da üstüne tıkla.",
  }, // NEW
  hintKittyDede: { de: "Zieh Opas Murmeln in die Schale von KI-tty.", tr: "Dedenin bilyelerini KI-tty'nin kâsesine sürükle." }, // NEW
  hintKittyBabaanne: {
    de: "Jetzt Omas Murmeln in die Schale von KI-tty.",
    tr: "Şimdi babaannenin bilyelerini KI-tty'nin kâsesine sürükle.",
  }, // NEW
  hintKittyMama: { de: "Jetzt Mamas Murmeln in die Schale von KI-tty.", tr: "Şimdi annenin bilyelerini KI-tty'nin kâsesine sürükle." }, // NEW
  helpKitty: {
    de: "Ich will alles der Reihe nach, so wie es an der Tafel steht: zuerst Opa, dann Oma, dann Mama. Zieh den nächsten Haufen in meine Schale. Du kannst ihn auch einfach anklicken.",
    tr: "Her şeyi tahtada yazılı sırayla istiyorum: önce dede, sonra babaanne, sonra anne. Sıradaki yığını benim kâseme sürükle. İstersen sadece üstüne tıkla.",
  }, // NEW
  kittyOrder: variants([1, 2, 3], (i) => ({
    de: `So wie es dasteht, bitte: jetzt ${at(ORDER, i - 1).de}.`,
    tr: `Yazıldığı gibi lütfen: şimdi ${at(ORDER, i - 1).tr}.`,
  })), // NEW
  kitty9: { de: "6 plus 3 gibt 9.", tr: "6 artı 3, 9 eder." }, // NEW
  kittyHard: {
    de: "9 plus 4... 10, 11, 12, 13. Puh, das war Arbeit!",
    tr: "9 artı 4... 10, 11, 12, 13. Of, bu zor oldu!",
  }, // NEW
  yourTurn: {
    de: "Jetzt du, in deine Schale. Nimm zuerst zwei Haufen, welche du willst, dann den dritten. Zieh sie hinein, oder klick sie an.",
    tr: "Şimdi sen, kendi kâsene. Önce istediğin iki yığını al, sonra üçüncüsünü. Sürükle ya da üstlerine tıkla.",
  }, // NEW
  hintOwnTwo: { de: "Zieh zwei Haufen in deine Schale. Du wählst, welche.", tr: "İki yığını kendi kâsene sürükle. Hangilerini alacağını sen seç." }, // NEW
  hintOwnLast: { de: "Jetzt den letzten Haufen in deine Schale.", tr: "Şimdi son yığını kendi kâsene koy." }, // NEW
  helpOwn: {
    de: "Jetzt bist du dran, mit deiner Schale rechts. Such dir zwei Haufen aus und zieh sie in deine Schale. Welche zuerst, das wählst du.",
    tr: "Şimdi sıra sende, sağdaki kâsenle. İki yığın seç ve kâsene sürükle. Hangilerini önce alacağını sen seçersin.",
  }, // NEW
  helpOwnLast: {
    de: "Zwei Haufen sind schon in deiner Schale. Jetzt fehlt nur noch einer. Zieh ihn auch hinein.",
    tr: "Kâsende zaten iki yığın var. Şimdi sadece bir tane kaldı. Onu da içine sürükle.",
  }, // NEW
  ownTen: {
    de: "Oh! 6 und 4 machen genau 10. Ein volles Zehnerfeld! Jetzt noch der letzte Haufen.",
    tr: "Aa! 6 ile 4 tam 10 ediyor. Onluk çerçeve doldu! Şimdi son yığın.",
  }, // NEW
  ownPair: variants([7, 9], (s) => ({ de: `Das sind ${s}. Und jetzt der letzte Haufen.`, tr: `Bu ${s} eder. Şimdi son yığın.` })), // NEW num-ok: 7 or 9
  // Pieces of "10 plus 3 gibt 13": joined(s, T.plus, z, T.gives, s + z).
  plus: { de: "plus", tr: "artı" }, // NEW
  gives: { de: "gibt", tr: "eşittir" }, // NEW
  ownNotTen: {
    de: "Auch 13! Gibt es zwei Haufen, die zusammen genau 10 machen? Schau ins Zehnerfeld: Opa hat 6. Wie viele fehlen bis 10?",
    tr: "Yine 13! Birlikte tam 10 eden iki yığın var mı? Onluk çerçeveye bak: Dedenin 6 bilyesi var. 10 olması için kaç tane eksik?",
  }, // NEW
  retry: { de: "Nochmal anders", tr: "Bir de başka türlü" }, // NEW
  retryGo: { de: "Welche zwei machen zusammen genau 10?", tr: "Hangi ikisi birlikte tam 10 eder?" }, // NEW
  showBtn: { de: "Zeig es mir", tr: "Bana göster" }, // NEW
  hintRetry: { de: "Klick auf Zeig es mir, oder probier es nochmal.", tr: "Bana göster'e tıkla ya da bir daha dene." }, // NEW
  helpRetry: {
    de: "Schau ins Zehnerfeld: Opa hat 6, bis 10 fehlen 4. Wer hat 4? Klick auf Zeig es mir, dann mache ich es dir vor.",
    tr: "Onluk çerçeveye bak: Dedenin 6 bilyesi var, 10 için 4 eksik. Kimde 4 var? Bana göster'e tıkla, sana göstereyim.",
  }, // NEW
  watch: {
    de: "Schau zu, ich zeige es dir. Ich suche zwei Haufen, die zusammen genau 10 machen.",
    tr: "İzle, sana göstereyim. Birlikte tam 10 eden iki yığın arıyorum.",
  }, // NEW
  demoOpa: { de: "Zuerst Opa: 6 Murmeln. Bis 10 fehlen noch 4. Mama hat 4!", tr: "Önce dede: 6 bilye. 10 için 4 eksik. Annede 4 var!" }, // NEW
  demoTen: {
    de: "6 und 4 machen 10. Das Zehnerfeld ist voll! Dann noch Omas 3, das gibt 13.",
    tr: "6 ile 4, 10 eder. Onluk çerçeve doldu! Sonra babaannenin 3 bilyesini de ekleyince 13 eder.",
  }, // NEW
  nowYou: {
    de: "Jetzt du! Zieh zuerst die zwei Haufen in deine Schale, die 10 machen. Dann den dritten.",
    tr: "Şimdi sen! Önce 10 eden iki yığını kâsene sürükle. Sonra üçüncüsünü.",
  }, // NEW
  easierQ: {
    de: "Zwei Wege, beide Male 13. Welcher Weg war leichter? Klick auf deine Antwort.",
    tr: "İki yol, ikisinde de 13. Hangi yol daha kolaydı? Cevabına tıkla.",
  }, // NEW
  kittyWay: { de: "Der Weg von KI-tty", tr: "KI-tty'nin yolu" }, // NEW
  myWay: { de: "Mein Weg", tr: "Benim yolum" }, // NEW
  hintEasier: { de: "Klick auf den Weg, der leichter war.", tr: "Daha kolay olan yola tıkla." }, // NEW
  helpEasier: {
    de: "Links ist der Weg von KI-tty, rechts deiner. Welcher war leichter? Das entscheidest du. Klick auf eine Schale, dann zählen wir sie zusammen.",
    tr: "Solda KI-tty'nin yolu, sağda seninki. Hangisi daha kolaydı? Buna sen karar verirsin. Bir kâseye tıkla, birlikte sayalım.",
  }, // NEW
  easierGentle: {
    de: "Hmm, schau: Bei 9 plus 4 muss man weiterzählen, 10, 11, 12, 13. Bei 10 plus 3 siehst du es sofort.",
    tr: "Hmm, bak: 9 artı 4'te saymaya devam etmek gerekiyor, 10, 11, 12, 13. 10 artı 3'te ise sonucu hemen görürsün.",
  }, // NEW
  claimAgain: {
    de: "Aber halt! Ich habe gesagt: immer von links nach rechts. Dein Weg ist doch geschummelt, oder? Was meinst du? Klick auf deine Antwort.",
    tr: "Ama dur! Ben her zaman soldan sağa dedim. Senin yolun hileli, değil mi? Sen ne dersin? Cevabına tıkla.", // neg-ok: KI-tty's claim she must judge
  }, // NEW
  allowed: { de: "Nein, das darf man", tr: "Hayır, buna izin var" }, // NEW
  cheated: { de: "Ja, geschummelt", tr: "Evet, hileli" }, // NEW
  hintClaim: { de: "Darf man das? Klick auf deine Antwort.", tr: "Buna izin var mı? Cevabına tıkla." }, // NEW
  helpClaim: {
    de: "Ich sage, dein Weg ist geschummelt. Stimmt das? Du entscheidest: Klick auf eine der zwei Antworten.",
    tr: "Senin yolunun hileli olduğunu söylüyorum. Doğru mu? Sen karar ver: İki cevaptan birine tıkla.",
  }, // NEW
  cheatGentle: {
    de: "Hmm, zählen wir beide Schalen. Kommt dasselbe heraus?",
    tr: "Hmm, iki kâseyi de sayalım. Aynı sonuç mu çıkıyor?",
  }, // NEW
  whyA: {
    de: "Es sind die gleichen Murmeln. In jeder Reihenfolge bleiben es 13.",
    tr: "Bilyeler aynı. Hangi sırayla toplarsan topla, yine 13 eder.",
  }, // NEW
  whyB: { de: "Weil es mit 10 schneller geht.", tr: "Çünkü 10 ile daha hızlı oluyor." }, // NEW
  whyC: {
    de: "Weil man immer mit der grössten Zahl anfangen muss.",
    tr: "Çünkü her zaman en büyük sayıyla başlamak gerekir.",
  }, // NEW
  hintWhy: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru sebebe tıkla." }, // NEW
  whyOnce: { de: "Wähl noch einmal einen Grund.", tr: "Bir sebep daha seç." }, // NEW
  helpWhy: {
    de: "Schau dir die drei Karten an. Such den Grund, der für dich stimmt, und klick auf seine Karte.",
    tr: "Üç karta bak. Sana göre doğru sebebi bul ve kartına tıkla.",
  }, // NEW
  whyGentleB: {
    de: "Schneller ist schön! Aber erlaubt ist es aus einem anderen Grund. Zählen wir beide Schalen: Kommt dasselbe heraus?",
    tr: "Hızlı olmak güzel! Ama buna izin verilmesinin başka bir sebebi var. İki kâseyi de sayalım: Aynı sonuç mu çıkıyor?",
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
    de: "Das hilft beim Rechnen im Kopf, zum Beispiel beim Einkaufen: 7 plus 5 plus 3? Zuerst 7 plus 3, das gibt 10. Dann noch 5, also 15.",
    tr: "Bu kafadan hesapta işe yarar, mesela alışverişte: 7 artı 5 artı 3? Önce 7 artı 3, 10 eder, sonra 5 daha, yani 15.",
  }, // NEW
  hintIdea: { de: "Klick auf Noch ein Beispiel. Oder klick auf Nochmal und üb mit neuen Zahlen.", tr: "Bir örnek daha'ya tıkla. Ya da Bir daha'ya tıkla ve yeni sayılarla alıştırma yap." }, // NEW
  helpIdea: {
    de: "Du kennst jetzt den Trick: zuerst die zwei, die 10 machen. Klick auf Noch ein Beispiel, dann rechnen wir mit Geld. Oder klick auf Nochmal und üb gleich mit neuen Zahlen.",
    tr: "Artık numarayı biliyorsun: önce 10 eden ikisi. Bir örnek daha'ya tıkla, parayla hesaplayalım. Ya da Bir daha'ya tıkla ve hemen yeni sayılarla alıştırma yap.",
  }, // NEW
  kittyBowl: { de: "Schale von KI-tty", tr: "KI-tty'nin kâsesi" }, // NEW
  myBowl: { de: "Meine Schale", tr: "Benim kâsem" }, // NEW
  heap: (who: Who, n: number): Bi => ({
    de: `${WHO_NAME[who].de}: ${n} Murmeln`,
    tr: `${WHO_NAME[who].tr}: ${n} bilye`,
  }), // NEW
  bowl: (n: number): Bi => ({ de: `Schale mit ${n} Murmeln`, tr: `İçinde ${n} bilye olan kâse` }), // NEW
  emptyBowl: { de: "Leere Schale", tr: "Boş kâse" }, // NEW

  // More worked examples, same idea in other situations
  exMore: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  exBack: { de: "Beispiele", tr: "Örnekler" }, // NEW
  toIdea: { de: "Zurück zum Trick", tr: "Numaraya geri dön" }, // NEW
  exPrev: { de: "Beispiel davor", tr: "Önceki örnek" }, // NEW
  helpExDone: {
    de: "Fertig, gut gemacht! Klick auf Noch ein Beispiel. Oder klick auf Nochmal und üb mit neuen Zahlen.",
    tr: "Bitti, aferin! Bir örnek daha'ya tıkla. Ya da Bir daha'ya tıkla ve yeni sayılarla alıştırma yap.",
  }, // NEW
  helpExDoneLast: {
    de: "Fertig, gut gemacht! Jetzt kannst du üben. Klick auf Nochmal.",
    tr: "Bitti, aferin! Şimdi alıştırma yapabilirsin. Bir daha'ya tıkla.",
  }, // NEW
  exNextDo: {
    de: "Klick auf Noch ein Beispiel. Oder klick auf Nochmal und üb mit neuen Zahlen.",
    tr: "Bir örnek daha'ya tıkla. Ya da Bir daha'ya tıkla ve yeni sayılarla alıştırma yap.",
  }, // NEW
  exLastDo: {
    de: "Jetzt kannst du üben. Klick auf Nochmal.",
    tr: "Şimdi alıştırma yapabilirsin. Bir daha'ya tıkla.",
  }, // NEW
  pNextDo: {
    de: "Noch eine Runde? Klick auf Nochmal. Oder klick auf Steiler.",
    tr: "Bir tur daha? Bir daha'ya tıkla. Ya da Daha zor'a tıkla.",
  }, // NEW
  coins: {
    scene: {
      de: "Wir gehen einkaufen! Papa hat 7 Franken, Mama 5 und Opa 3. Wie viele Franken sind es zusammen?",
      tr: "Alışverişe gidiyoruz! Babanın 7 lirası var, annenin 5, dedenin 3. Hepsi kaç lira eder?",
    }, // NEW
    same: {
      de: "Das ist wieder derselbe Trick: Such zuerst zwei, die zusammen 10 machen.",
      tr: "Bu yine aynı numara: Önce birlikte 10 eden ikisini bul.",
    }, // NEW
    doIt: {
      de: "Zieh zwei Haufen in den Geldbeutel, dann den dritten.",
      tr: "İki yığını cüzdana sürükle, sonra üçüncüsünü.",
    }, // NEW
    doLast: { de: "Jetzt den letzten Haufen in den Geldbeutel.", tr: "Şimdi son yığını cüzdana koy." }, // NEW
    help: {
      de: "Oben siehst du drei Haufen Franken. Such zwei, die zusammen 10 machen, und zieh sie in den Geldbeutel. Du kannst sie auch anklicken.",
      tr: "Yukarıda üç yığın lira var. Birlikte 10 eden ikisini bul ve cüzdana sürükle. İstersen üstlerine tıkla.",
    }, // NEW
    helpLast: {
      de: "Zwei Haufen sind im Geldbeutel. Zieh jetzt den letzten auch hinein.",
      tr: "Cüzdanda iki yığın var. Şimdi sonuncuyu da içine sürükle.",
    }, // NEW
    retry: { de: "Klick auf Geldbeutel leeren, und probier ein anderes Paar.", tr: "Cüzdanı boşalt'a tıkla ve başka bir çift dene." }, // NEW
    retryHelp: {
      de: "Das geht auch! Für den Trick such zwei, die genau 10 machen: Klick auf Geldbeutel leeren und nimm ein anderes Paar.",
      tr: "Bu da olur! Numara için tam 10 eden ikisini bul: Cüzdanı boşalt'a tıkla ve başka bir çift al.",
    }, // NEW
    box: { de: "Geldbeutel", tr: "Cüzdan" }, // NEW
    heap: (who: Who, n: number): Bi => ({
      de: `${WHO_NAME[who].de}: ${n} Franken`,
      tr: `${WHO_NAME[who].tr}: ${n} lira`,
    }), // NEW
    full: (n: number): Bi => ({ de: `Geldbeutel mit ${n} Franken`, tr: `İçinde ${n} lira olan cüzdan` }), // NEW
    empty: { de: "Leerer Geldbeutel", tr: "Boş cüzdan" }, // NEW
    clear: { de: "Geldbeutel leeren", tr: "Cüzdanı boşalt" }, // NEW
    ten: variants([7, 3], (a) => ({
      de: `${a} und ${10 - a} Franken machen genau 10 Franken!`,
      tr: `${a} ile ${10 - a} lira tam 10 lira ediyor!`,
    })), // NEW
    done: {
      de: "Zusammen 15 Franken. Zuerst die 10, dann der Rest: ganz leicht!",
      tr: "Hepsi 15 lira. Önce 10, sonra kalanı: çok kolay!",
    }, // NEW num-ok: fixed 15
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
      de: "Zieh zwei Haufen in die Schachtel, dann den dritten.",
      tr: "İki yığını kutuya sürükle, sonra üçüncüsünü.",
    }, // NEW
    doLast: { de: "Jetzt den letzten Haufen in die Schachtel.", tr: "Şimdi son yığını kutuya koy." }, // NEW
    help: {
      de: "Oben siehst du drei Haufen Eier. Such zwei, die die Schachtel genau voll machen, und zieh sie hinein. Du kannst sie auch anklicken.",
      tr: "Yukarıda üç yığın yumurta var. Kutuyu tam dolduran ikisini bul ve içine sürükle. İstersen üstlerine tıkla.",
    }, // NEW
    helpLast: {
      de: "Zwei Haufen sind in der Schachtel. Zieh jetzt den letzten auch hinein.",
      tr: "Kutuda iki yığın var. Şimdi sonuncuyu da içine sürükle.",
    }, // NEW
    retry: { de: "Klick auf Schachtel leeren, und probier ein anderes Paar.", tr: "Kutuyu boşalt'a tıkla ve başka bir çift dene." }, // NEW
    retryHelp: {
      de: "Das geht auch! Für den Trick such zwei, die die Schachtel genau voll machen: Klick auf Schachtel leeren und nimm ein anderes Paar.",
      tr: "Bu da olur! Numara için kutuyu tam dolduran ikisini bul: Kutuyu boşalt'a tıkla ve başka bir çift al.",
    }, // NEW
    box: { de: "Eierschachtel", tr: "Yumurta kutusu" }, // NEW
    heap: (who: Who, n: number): Bi => ({
      de: `${WHO_NAME[who].de}: ${n} Eier`,
      tr: `${WHO_NAME[who].tr}: ${n} yumurta`,
    }), // NEW
    full: (n: number): Bi => ({ de: `Schachtel mit ${n} Eiern`, tr: `İçinde ${n} yumurta olan kutu` }), // NEW
    empty: { de: "Leere Schachtel", tr: "Boş kutu" }, // NEW
    clear: { de: "Schachtel leeren", tr: "Kutuyu boşalt" }, // NEW
    ten: variants([8, 2], (a) => ({
      de: `${a} und ${10 - a} machen genau 10. Die Schachtel ist voll!`,
      tr: `${a} ile ${10 - a} tam 10 ediyor. Kutu doldu!`,
    })), // NEW
    done: {
      de: "Zusammen 16 Eier: eine volle Schachtel und noch 6.",
      tr: "Hepsi 16 yumurta: dolu bir kutu ve 6 tane daha.",
    }, // NEW num-ok: fixed 16
  } satisfies ExampleText,

  // Practice
  pScene: {
    de: "Neue Murmeln! An der Tafel steht, wer wie viele hat. Welche zwei nimmst du zuerst?",
    tr: "Yeni bilyeler! Kimde kaç tane olduğu tahtada yazıyor. Önce hangi ikisini alırsın?",
  }, // NEW
  pHow: {
    de: "Zieh zwei Haufen in die Schale, oder klick sie an. Dann den dritten.",
    tr: "İki yığını kâseye sürükle ya da üstlerine tıkla. Sonra üçüncüsünü.",
  }, // NEW
  pSceneSteep: {
    de: "Vier Haufen! An der Tafel steht, wer wie viele hat. Mach zwei Paare, eins in jede Schale.",
    tr: "Dört yığın! Kimde kaç tane olduğu tahtada yazıyor. İki çift yap, her kâseye bir tane.",
  }, // NEW
  pHowSteep: {
    de: "Zuerst ein Paar in die erste Schale, dann das andere Paar in die zweite. Zieh die Haufen hinein, oder klick sie an.",
    tr: "Önce bir çifti birinci kâseye, sonra diğer çifti ikinci kâseye koy. Yığınları sürükle ya da üstlerine tıkla.",
  }, // NEW
  pDo: { de: "Zieh zwei Haufen in die Schale, dann den dritten.", tr: "İki yığını kâseye sürükle, sonra üçüncüsünü." }, // NEW
  pDoLast: { de: "Jetzt den letzten Haufen in die Schale.", tr: "Şimdi son yığını kâseye koy." }, // NEW
  pDoSteep: { de: "Leg ein Paar in die erste Schale.", tr: "Bir çifti birinci kâseye koy." }, // NEW
  pDoSteep2: { de: "Jetzt die anderen zwei in die zweite Schale.", tr: "Şimdi diğer ikisini ikinci kâseye koy." }, // NEW
  pRetry: { de: "Klick auf Schale leeren, und probier ein anderes Paar.", tr: "Kâseyi boşalt'a tıkla ve başka bir çift dene." }, // NEW
  helpP: {
    de: "Oben liegen drei Haufen Murmeln. Such zwei, die zusammen 10 machen, und zieh sie in die Schale. Du kannst sie auch anklicken.",
    tr: "Yukarıda üç yığın bilye var. Birlikte 10 eden ikisini bul ve kâseye sürükle. İstersen üstlerine tıkla.",
  }, // NEW
  helpPLast: {
    de: "Zwei Haufen sind in der Schale. Zieh jetzt den letzten auch hinein.",
    tr: "Kâsede iki yığın var. Şimdi sonuncuyu da içine sürükle.",
  }, // NEW
  helpPSteep: {
    de: "Hier sind vier Haufen. Such zwei, die zusammen volle Zehner machen, und zieh sie in die erste Schale. Die anderen zwei kommen in die zweite Schale.",
    tr: "Burada dört yığın var. Birlikte tam onluk eden ikisini bul ve birinci kâseye sürükle. Diğer ikisi ikinci kâseye gider.",
  }, // NEW
  helpPSteep100: {
    de: "Hier sind vier Haufen. Such zwei, die zusammen genau 100 machen, und zieh sie in die erste Schale. Die anderen zwei kommen in die zweite Schale.",
    tr: "Burada dört yığın var. Birlikte tam yüz eden ikisini bul ve birinci kâseye sürükle. Diğer ikisi ikinci kâseye gider.",
  }, // NEW
  helpPSteep2: {
    de: "Die erste Schale ist fertig. Zieh die anderen zwei Haufen in die zweite Schale.",
    tr: "Birinci kâse hazır. Diğer iki yığını ikinci kâseye sürükle.",
  }, // NEW
  helpPRetry: {
    de: "Das geht auch! Für den Trick such zwei, die zusammen volle Zehner machen: Klick auf Schale leeren und nimm ein anderes Paar.",
    tr: "Bu da olur! Numara için birlikte tam onluk eden ikisini bul: Kâseyi boşalt'a tıkla ve başka bir çift al.",
  }, // NEW
  helpPRetry100: {
    de: "Das geht auch! Für den Trick such das Paar, das genau 100 macht: Klick auf Schale leeren und nimm ein anderes Paar.",
    tr: "Bu da olur! Numara için tam yüz eden çifti bul: Kâseyi boşalt'a tıkla ve başka bir çift al.",
  }, // NEW
  helpPDone: {
    de: "Fertig, gut gemacht! Klick auf Nochmal. Oder probier Steiler.",
    tr: "Bitti, aferin! Bir daha'ya tıkla. Ya da Daha zor'u dene.",
  }, // NEW
  // Keyed by the pair's sum: 10, 20, or 100 for bags of ten (no pair reaches 30).
  pRound: variants([10, 20, 100], (s) =>
    s === 10
      ? { de: "Genau 10! Ein volles Zehnerfeld.", tr: "Tam 10! Onluk çerçeve doldu." }
      : s === 20
        ? { de: "Genau 20! Zwei volle Zehnerfelder.", tr: "Tam 20! İki onluk çerçeve doldu." }
        : { de: "Genau 100! Zehn Zehner, ein volles Feld.", tr: "Tam 100! On tane onluk, çerçeve doldu." },
  ), // NEW
  // The count that follows says the missing number. The target is 10, 20 (steep) or 100 (bags of ten).
  pMissing: {
    de: "Das geht auch! Schau: Wie viele fehlen noch bis zum nächsten vollen Zehner? Wer hat so viele?",
    tr: "Bu da olur! Bak: Bir sonraki tam onluğa kaç tane eksik? Kimde o kadar var?",
  }, // NEW
  pMissing20: {
    de: "Das geht auch! Schau: Wie viele fehlen noch bis 20? Wer hat so viele?",
    tr: "Bu da olur! Bak: Yirmiye kaç tane eksik? Kimde o kadar var?",
  }, // NEW num-ok: fixed 20. Steep pair y + (20 - y): from 7 the next full ten is 10, so this round names 20. Outside the approved table: owner reviews it before recording.
  pMissing100: {
    de: "Das geht auch! Schau: Wie viele fehlen noch bis 100? Wer hat so viele?",
    tr: "Bu da olur! Bak: Yüze kaç tane eksik? Kimde o kadar var?",
  }, // NEW num-ok: fixed 100
  pNoPartner: {
    de: "Das geht auch! Willst du volle Zehner? Dann leer die Schale und probier ein anderes Paar.",
    tr: "Bu da olur! Tam onluk için istersen kâseyi boşalt ve başka bir çift dene.",
  }, // NEW
  pNoPartner100: {
    de: "Das geht auch! Wenn du magst, leer die Schale und such das Paar, das genau 100 macht.",
    tr: "Bu da olur! İstersen kâseyi boşalt ve tam yüz eden çifti bul.",
  }, // NEW
  empty: { de: "Schale leeren", tr: "Kâseyi boşalt" }, // NEW
  pDone: { de: "Genau! Mit dem vollen Zehner ging es leicht.", tr: "Aynen! Tam onlukla kolay oldu." }, // NEW
  pDoneOther: { de: "Geschafft. Mit vollen Zehnern geht es noch leichter.", tr: "Oldu. Tam onluklarla daha da kolay olur." }, // NEW
  // Keyed by the first bowl's sum: the steep pairs are always 10 and 20, in either order.
  pBoth: variants([10, 20], (s1) => ({
    de: `${s1} plus ${30 - s1} gibt 30. Volle Zehner sind leicht zu zählen!`,
    tr: `${s1} artı ${30 - s1}, 30 eder. Tam onlukları saymak kolay!`,
  })), // NEW
  pDoneOther100: { de: "Geschafft. Mit vollen Hundertern geht es noch leichter.", tr: "Oldu. Tam yüzlerle daha da kolay olur." }, // NEW
  pBoth100: { de: "100 plus 100 gibt 200. Volle Hunderter sind leicht zu zählen!", tr: "100 artı 100, 200 eder. Tam yüzleri saymak kolay!" }, // NEW
};
