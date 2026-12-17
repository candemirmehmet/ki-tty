// Story "coins": pay with the fewest pieces (biggest first), and one counterexample is enough to show a
// rule is only sometimes right. Every line is a NEW draft without a native-speaker review (ADR-0015).
// Native check needed: değiştirme tepsisi, Miyav/Miyavlık, Cik/Ciklik, balık ekmek, Kedi Ülkesi'nde.
import { variants } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import type { Kind, Unit } from "./money.ts";

const UNIT_DE: Readonly<Record<Unit, string>> = { fr: "Franken", miau: "Miau", piep: "Piep" };
const UNIT_TR: Readonly<Record<Unit, string>> = { fr: "lira", miau: "Miyav", piep: "Cik" };

/** An amount for labels and shown text: "38 Franken" / "38 lira". KI-tty never says it. */
export const money = (n: number, unit: Unit = "fr"): Bi => ({ de: `${n} ${UNIT_DE[unit]}`, tr: `${n} ${UNIT_TR[unit]}` });

/** The unit piece said after the rest in tooBig: joined(T.tooBig, rest, T.unit[unit]). */
const UNIT_PIECE: Readonly<Record<Unit, Bi>> = {
  fr: { de: "Franken.", tr: "lira." },
  miau: { de: "Miau.", tr: "Miyav." },
  piep: { de: "Piep.", tr: "Cik." },
}; // NEW

export type Owner = "kitty" | "mine" | "papa" | "dede";

const SAME_LIGHT: Bi = { de: "Gleich leicht.", tr: "Aynı hafiflikte." }; // NEW
const KITTY_LIGHTER: Bi = { de: "Meins ist leichter.", tr: "Benimki daha hafif." }; // NEW

export const T = {
  title: { de: "Das leichteste Portemonnaie", tr: "En hafif cüzdan" }, // NEW
  intro: {
    de: "Miau! Schau, Oma hat mir ein kleines Portemonnaie geschenkt. Heute bezahle ich mein Busbillett ganz allein!",
    tr: "Miyav! Bak, babaanne bana küçük bir cüzdan hediye etti. Bugün otobüs biletimi tek başıma ödüyorum!",
  }, // NEW
  helpIntro: {
    de: "Heute bezahlen wir mit Münzen und Noten. Klick auf Los geht's, dann fangen wir an.",
    tr: "Bugün madeni paralar ve kâğıt paralarla ödüyoruz. Hadi başlayalım'a tıkla, sonra başlıyoruz.",
  }, // NEW
  pay8: {
    de: "Das Billett kostet 8 Franken. Oben liegt mein Kleingeld. Zieh Münzen in mein Portemonnaie, bis genau 8 Franken drin sind. Welche, das wählst du.",
    tr: "Bilet 8 lira. Yukarıda bozuk paralarım var. Cüzdanıma para sürükle, içinde tam 8 lira olsun.",
  }, // NEW
  hintFill: {
    de: "Zieh Geld ins Portemonnaie, bis es genau so viel ist wie auf dem Preisschild.",
    tr: "Cüzdana para sürükle, etiketteki fiyat kadar olsun.",
  }, // NEW
  helpPay8: {
    de: "Oben liegt mein Kleingeld, unten mein offenes Portemonnaie. Zieh eine Münze nach der anderen hinein, oder klick sie an. Auf dem Portemonnaie steht, wie viel Geld schon drin ist. Das Billett braucht genau 8 Franken.",
    tr: "Yukarıda bozuk paralarım, aşağıda açık cüzdanım var. Paraları birer birer içine sürükle ya da üstlerine tıkla. Cüzdanın üstünde içinde ne kadar para olduğu yazıyor. Bilet için tam 8 lira gerekiyor.",
  }, // NEW
  // Said as joined(T.tooBig, rest, T.unit[unit]): the rest is shown nowhere, so she hears it.
  tooBig: {
    de: "Das ist zu viel. Nimm ein kleineres Stück. Noch offen:",
    tr: "Bu fazla geliyor. Daha küçük bir parça al. Eksik kalan:",
  }, // NEW
  unit: UNIT_PIECE,
  purseFullKitty: {
    de: "Mein Portemonnaie ist voll. Leg ein paar Stücke in die Wechselschale und klick auf Tauschen.",
    tr: "Cüzdanım doldu. Birkaç parçayı değiştirme tepsisine koy ve Değiştir'e tıkla.",
  }, // NEW
  purseFullPapa: {
    de: "Papas Portemonnaie ist voll. Leg ein paar Stücke in die Wechselschale und klick auf Tauschen.",
    tr: "Babanın cüzdanı doldu. Birkaç parçayı değiştirme tepsisine koy ve Değiştir'e tıkla.",
  }, // NEW
  purseFullLand: {
    de: "Dein Portemonnaie ist voll. Klick auf Leeren und probier eine andere Mischung.",
    tr: "Cüzdanın doldu. Boşalt'a tıkla ve başka bir karışım dene.",
  }, // NEW
  paid8: {
    de: "Genau 8 Franken! Aber schau, wie voll mein Portemonnaie ist. Es geht kaum zu.",
    tr: "Tam 8 lira! Ama bak, cüzdanım ne kadar dolu. Zor kapanıyor.",
  }, // NEW
  offerSwap: {
    de: "Daneben steht meine Wechselschale. Leg ein paar Münzen aus dem Portemonnaie hinein und klick auf Tauschen. Du bekommst gleich viel Geld zurück, in grösseren Stücken.",
    tr: "Yanında değiştirme tepsim duruyor. Cüzdandan birkaç parayı içine koy ve Değiştir'e tıkla. Aynı miktarda parayı daha büyük parçalar hâlinde geri alırsın.",
  }, // NEW
  hintSwap: { de: "Leg Münzen in die Wechselschale, dann klick auf Tauschen.", tr: "Paraları değiştirme tepsisine koy, sonra Değiştir'e tıkla." }, // NEW
  helpSwap: {
    de: "Das Portemonnaie ist sehr voll. Zieh ein paar Stücke aus dem Portemonnaie in die Wechselschale daneben. Oder tipp ein Stück im Portemonnaie an, dann die Wechselschale. Dann klick auf Tauschen: Grössere Stücke kommen ins Portemonnaie zurück.",
    tr: "Cüzdan çok dolu. Cüzdandan birkaç parçayı yanındaki değiştirme tepsisine sürükle. Ya da önce cüzdandaki bir parçaya, sonra tepsiye dokun. Sonra Değiştir'e tıkla: Daha büyük parçalar cüzdana geri gelir.",
  }, // NEW
  swapped: {
    de: "Getauscht! Gleich viel Geld in grösseren Stücken, und das Portemonnaie wird leichter!",
    tr: "Değiştirdin! Para aynı, parçalar daha büyük, cüzdan daha hafif!",
  }, // NEW
  swapEmpty: { de: "Leg zuerst ein paar Stücke aus dem Portemonnaie in die Wechselschale.", tr: "Önce cüzdandan birkaç parçayı değiştirme tepsisine koy." }, // NEW
  swapSame: {
    de: "Diese Stücke sind schon so gross wie möglich. Leg mehr Stücke in die Schale und tausch nochmal.",
    tr: "Bu parçalar zaten olabildiğince büyük. Tepsiye daha çok parça koy ve yine değiştir.",
  }, // NEW
  swapOne: { de: "Leg mindestens zwei Stücke in die Schale, dann tausch.", tr: "Tepsiye en az iki parça koy, sonra değiştir." }, // NEW (not in the script): one piece in the tray
  // The fewest pieces for 8 are unique per set: Fr 5, 2, 1; TL 5, 1, 1, 1.
  swapDone: {
    de: "Jetzt geht mein Portemonnaie leicht zu: 5, 2 und 1. Immer noch genau 8 Franken!",
    tr: "Şimdi cüzdanım kolayca kapanıyor: 5, 1, 1 ve 1. Yine tam 8 lira!",
  }, // NEW
  notes38: {
    de: "Jetzt fährt die ganze Familie zu Oma. Das Familienbillett kostet 38 Franken. In der Kasse liegen Münzen und Noten. Pack genau 38 Franken in mein Portemonnaie, so leicht wie möglich.",
    tr: "Şimdi bütün aile babaanneye gidiyor. Aile bileti 38 lira. Kasada madeni paralar ve kâğıt paralar var. Cüzdanıma tam 38 lira koy, olabildiğince hafif olsun.",
  }, // NEW
  helpNotes: {
    de: "Oben in der Kasse liegen Münzen und Noten, so viele du willst. Zieh sie ins Portemonnaie, bis es genau so viel ist wie auf dem Preisschild. Du kannst auch zuerst ein Stück antippen und dann das Portemonnaie. Auf dem Portemonnaie steht, wie viel schon drin ist.",
    tr: "Yukarıda kasada madeni paralar ve kâğıt paralar var, istediğin kadar. Onları cüzdana sürükle, etiketteki fiyat kadar olsun. Önce bir parçaya, sonra cüzdana da dokunabilirsin. Cüzdanın üstünde içinde ne kadar olduğu yazıyor.",
  }, // NEW
  // Step notes pays 38 and 27; the fewest-pieces purse is unique for both in both sets.
  lightDone: variants([27, 38], (a) =>
    a === 38
      ? { de: "Genau 38 Franken, und das Portemonnaie ist leicht: 20, 10, 5, 2 und 1.", tr: "Tam 38 lira, cüzdan da hafif: 20, 10, 5, 1, 1 ve 1." }
      : { de: "Genau 27 Franken, und das Portemonnaie ist leicht: 20, 5 und 2.", tr: "Tam 27 lira, cüzdan da hafif: 20, 5, 1 ve 1." },
  ), // NEW
  startBig: { de: "Du hast mit dem grössten Stück angefangen, das passt.", tr: "Sığan en büyük parçayla başladın." }, // NEW
  notMinimal: {
    de: "Genau der Preis! Das Portemonnaie ist noch ziemlich voll. Passen ein paar Stücke zusammen in ein grösseres? Die Wechselschale hilft dir.",
    tr: "Fiyat tam tuttu! Cüzdan hâlâ epey dolu. Birkaç parça birleşip daha büyük bir parça olur mu? Değiştirme tepsisi sana yardım eder.",
  }, // NEW
  helpNotMinimal: {
    de: "Zieh ein paar Stücke aus dem Portemonnaie in die Wechselschale und klick auf Tauschen. Oder klick auf Zeig es mir, dann zeige ich dir einen schnellen Weg.",
    tr: "Cüzdandan birkaç parçayı değiştirme tepsisine sürükle ve Değiştir'e tıkla. Ya da Bana göster'e tıkla, sana hızlı bir yol göstereyim.",
  }, // NEW
  showBtn: { de: "Zeig es mir", tr: "Bana göster" }, // NEW
  watch16: {
    de: "Schau zu. Ich bezahle 16 Franken. Bei jedem Stück frage ich: Welches ist das grösste, das noch passt?",
    tr: "İzle. 16 lira ödüyorum. Her parçada soruyorum: Hâlâ sığan en büyük hangisi?",
  }, // NEW
  demo10: { de: "In 16 passt die 10. Es fehlen noch 6.", tr: "16'ya 10 sığıyor. Geriye 6 kaldı." }, // NEW
  demo5: { de: "In 6 passt die 5. Es fehlt noch 1.", tr: "6'ya 5 sığıyor. Geriye 1 kaldı." }, // NEW
  demo1: { de: "Dann die 1. Genau 16 Franken, ganz leicht! Jetzt bist du dran.", tr: "Sonra 1. Tam 16 lira, çok hafif! Şimdi sıra sende." }, // NEW
  notes27: {
    de: "Für Oma kaufen wir noch einen Kuchen. Er kostet 27 Franken. Wieder so leicht wie möglich!",
    tr: "Babaanneye bir de pasta alıyoruz. Pasta 27 lira. Yine olabildiğince hafif olsun!",
  }, // NEW
  recipe: {
    de: "Ich glaube, ich habe ein Rezept: Nimm das grösste Stück, das noch passt. Dann wieder das grösste, das noch passt. Bis es genau stimmt.",
    tr: "Sanırım bir tarifim var: Hâlâ sığan en büyük parçayı al. Sonra yine sığan en büyüğü. Tam tutana kadar.",
  }, // NEW
  claim: {
    de: "Und ich weiss noch mehr: Grösste Münze zuerst gibt immer die wenigsten, in jedem Land der Welt!",
    tr: "Dahası da var: Önce en büyük para, her zaman en az parçayı verir, dünyanın her ülkesinde!",
  }, // NEW, KI-tty's one wrong claim
  katzenland: {
    de: "Ich zeig es dir in meinem Traumland, in Katzenland! Dort gibt es Münzen zu 1, 3 und 4 Miau. Ein Fischbrötchen kostet 6 Miau. Klick auf Bezahl, KI-tty!",
    tr: "Sana hayalimdeki ülkede göstereyim, Kedi Ülkesi'nde! Orada 1, 3 ve 4 Miyavlık paralar var. Bir balık ekmek 6 Miyav. Öde, KI-tty düğmesine tıkla!",
  }, // NEW
  payBtn: { de: "Bezahl, KI-tty!", tr: "Öde, KI-tty!" }, // NEW
  hintPayKitty: { de: "Klick auf Bezahl, KI-tty.", tr: "Öde, KI-tty düğmesine tıkla." }, // NEW
  helpKatzen: {
    de: "Wir sind in Katzenland. Hier gibt es Münzen zu 1, 3 und 4 Miau. Klick auf Bezahl, KI-tty, dann bezahle ich das Fischbrötchen.",
    tr: "Kedi Ülkesi'ndeyiz. Burada 1, 3 ve 4 Miyavlık paralar var. Öde, KI-tty düğmesine tıkla, balık ekmeği ben ödeyeyim.",
  }, // NEW
  kittyPaid: {
    de: "4, dann 1, dann nochmal 1: genau 6 Miau. Grösste zuerst, wie immer!",
    tr: "4, sonra 1, sonra yine 1: tam 6 Miyav. Önce en büyük, her zamanki gibi!",
  }, // NEW
  lightestQ: {
    de: "Ist mein Portemonnaie das leichteste, das es für diesen Preis gibt? Was meinst du? Klick auf deine Antwort.",
    tr: "Cüzdanım bu fiyat için olabilecek en hafif cüzdan mı? Sen ne dersin? Cevabına tıkla.",
  }, // NEW
  yesLightest: { de: "Ja, das leichteste", tr: "Evet, en hafifi" }, // NEW
  noLighter: { de: "Nein, es geht leichter", tr: "Hayır, daha hafifi olur" }, // NEW neg-ok: answer to KI-tty's claim
  hintLightest: { de: "Ist es das leichteste? Klick auf Ja oder Nein.", tr: "En hafifi mi? Evet'e ya da Hayır'a tıkla." }, // NEW
  helpLightest: {
    de: "In meinem Portemonnaie liegen 4, 1 und 1, zusammen 6 Miau. Geht es mit Katzenland-Münzen leichter? Du entscheidest: Klick auf eine der zwei Antworten.",
    tr: "Cüzdanımda 4, 1 ve 1 var, hepsi 6 Miyav. Kedi Ülkesi paralarıyla daha hafifi olur mu? Sen karar ver: İki cevaptan birine tıkla.",
  }, // NEW
  showMe: {
    de: "Dann zeig es mir! Hier ist ein zweites Portemonnaie. Pack genau 6 Miau hinein, so leicht wie möglich.",
    tr: "O zaman bana göster! İşte ikinci bir cüzdan. İçine tam 6 Miyav koy, olabildiğince hafif olsun.",
  }, // NEW
  checkIt: {
    de: "Prüfen wir es! Hier ist ein zweites Portemonnaie. Pack genau so viel hinein wie auf dem Preisschild, so leicht du kannst.",
    tr: "Hadi sınayalım! İşte ikinci bir cüzdan. İçine etiketteki fiyat kadar para koy, yapabildiğin kadar hafif olsun.",
  }, // NEW
  helpBuild: {
    de: "Links ist mein Portemonnaie, grösste zuerst bezahlt. Rechts ist deins. Zieh Münzen hinein, bis es genau so viel ist wie auf dem Preisschild, so leicht du kannst. Du kannst auch zuerst eine Münze antippen und dann das Portemonnaie. Dann vergleichen wir die zwei.",
    tr: "Solda benim cüzdanım, önce en büyükle ödendi. Sağda seninki. İçine para sürükle, etiketteki fiyat kadar olsun, yapabildiğin kadar hafif. Önce bir paraya, sonra cüzdana da dokunabilirsin. Sonra ikisini karşılaştırırız.",
  }, // NEW
  helpMine2: {
    de: "Leer dein Portemonnaie. Fang diesmal mit einer anderen Münze an als ich, und schau, was dann noch fehlt.",
    tr: "Cüzdanını boşalt. Bu sefer benden farklı bir parayla başla ve sonra ne kadar eksik kaldığına bak.",
  }, // NEW
  found6: { de: "3 und 3! Genau 6 Miau, und dein Portemonnaie ist leichter als meins!", tr: "3 ve 3! Tam 6 Miyav ve senin cüzdanın benimkinden daha hafif!" }, // NEW
  youWereRight: { de: "Du hattest recht!", tr: "Haklıymışsın!" }, // NEW
  goodCheck: { de: "Gut, dass du es geprüft hast!", tr: "İyi ki sınadın!" }, // NEW
  oops: { de: "Oh je. Hier ist 3 und 3 leichter als grösste zuerst.", tr: "Eyvah. Burada 3 ve 3, önce en büyükten daha hafif." }, // NEW
  same: {
    de: "Der Preis stimmt genau, und es ist gleich schwer wie meins. Klick auf Leeren und probier eine andere Mischung.",
    tr: "Fiyat tam tuttu, benimkiyle de aynı ağırlıkta. Boşalt'a tıkla ve başka bir karışım dene.",
  }, // NEW
  heavier: {
    de: "Der Preis stimmt genau, und es ist schwerer als meins. Klick auf Leeren und probier eine andere Mischung.",
    tr: "Fiyat tam tuttu, benimkinden daha ağır. Boşalt'a tıkla ve başka bir karışım dene.",
  }, // NEW
  emptyBtn: { de: "Leeren", tr: "Boşalt" }, // NEW
  huntAsk: {
    de: "Puh! Gibt es noch einen Betrag, bei dem meine Regel verliert? Tipp auf einen Betrag. Ich bezahle grösste zuerst, und du versuchst es leichter.",
    tr: "Of! Kuralımın kaybettiği başka bir miktar var mı? Bir miktara dokun. Ben önce en büyükle öderim, sen daha hafifini dene.",
  }, // NEW
  hintHunt: { de: "Tipp auf einen Betrag.", tr: "Bir miktara dokun." }, // NEW
  helpHunt: {
    de: "Oben stehen Beträge in Miau. Tipp auf einen. Ich bezahle ihn grösste zuerst. Dann packst du den gleichen Betrag in dein Portemonnaie, so leicht du kannst.",
    tr: "Yukarıda Miyav cinsinden miktarlar var. Birine dokun. Ben onu önce en büyükle öderim. Sonra sen aynı miktarı cüzdanına koyarsın, yapabildiğin kadar hafif.",
  }, // NEW
  huntPaid: {
    de: "So bezahle ich, grösste zuerst. Jetzt du: Pack genau so viel in dein Portemonnaie, so leicht wie möglich.",
    tr: "Ben böyle ödüyorum, önce en büyükle. Şimdi sen: Cüzdanına aynı miktarı koy, olabildiğince hafif olsun.",
  }, // NEW
  // Only 10 Miau reaches it, and the one lighter purse of three coins is 4, 3, 3.
  huntFound: {
    de: "Bei 10 Miau verliert meine Regel schon wieder! Dein Portemonnaie ist leichter: 4, 3 und 3.",
    tr: "Kuralım yine kaybediyor, bu sefer 10 Miyav ile! Senin cüzdanın daha hafif: 4, 3 ve 3.",
  }, // NEW
  huntWinLighter: {
    de: `${KITTY_LIGHTER.de} Bei diesem Betrag gewinnt meine Regel. Tipp auf einen anderen Betrag.`,
    tr: `${KITTY_LIGHTER.tr} Bu miktarda kuralım kazanıyor. Başka bir miktara dokun.`,
  }, // NEW
  huntWinSame: {
    de: `${SAME_LIGHT.de} Bei diesem Betrag gewinnt meine Regel. Tipp auf einen anderen Betrag.`,
    tr: `${SAME_LIGHT.tr} Bu miktarda kuralım kazanıyor. Başka bir miktara dokun.`,
  }, // NEW
  // The middle coin of Katzenland (3) and Mäuseland (4).
  helpMid: variants([3, 4], (mid) => ({ de: `Die mittlere Münze ist die ${mid}. Nimm sie öfter.`, tr: `Ortadaki para ${mid}. Onu daha çok kullan.` })), // NEW
  decideQ: {
    de: "Ich habe gesagt: Grösste Münze zuerst gibt immer die wenigsten, in jedem Land der Welt. Mit Franken hat es jedes Mal gestimmt. Stimmt meine Regel also immer? Klick auf deine Antwort.",
    tr: "Demiştim ki: Önce en büyük para, her zaman en az parçayı verir, dünyanın her ülkesinde. Lirayla her seferinde doğru çıktı. Yani kuralım her zaman doğru mu? Cevabına tıkla.",
  }, // NEW
  yesAlways: { de: "Ja, immer", tr: "Evet, her zaman" }, // NEW
  onlySometimes: { de: "Nein, nur manchmal", tr: "Hayır, sadece bazen" }, // NEW neg-ok: answer to KI-tty's claim
  hintDecide: { de: "Stimmt die Regel immer? Klick auf deine Antwort.", tr: "Kural her zaman doğru mu? Cevabına tıkla." }, // NEW
  helpDecide: {
    de: "Oben siehst du zweimal 6 Miau: meins mit 4, 1 und 1, deins mit 3 und 3. Darunter zweimal 10 Miau. Gilt meine Regel immer, oder nur manchmal? Du entscheidest.",
    tr: "Yukarıda iki kez 6 Miyav var: benimki 4, 1 ve 1 ile, seninki 3 ve 3 ile. Altında iki kez 10 Miyav. Kuralım her zaman mı geçerli, yoksa sadece bazen mi? Sen karar ver.",
  }, // NEW
  decideGentle: {
    de: "Schau die zwei Portemonnaies mit 6 Miau an. Welches ist leichter, meins oder deins? Zählen wir nach.",
    tr: "6 Miyavlık iki cüzdana bak. Hangisi daha hafif, benimki mi seninki mi? Birlikte sayalım.",
  }, // NEW
  hintWhy: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru sebebe tıkla." }, // NEW
  helpWhy: {
    de: "Schau dir die drei Karten an. Such den Grund, warum meine Regel nur manchmal gilt, und klick auf seine Karte.",
    tr: "Üç karta bak. Kuralımın neden sadece bazen geçerli olduğunu bul ve o kartın üstüne tıkla.",
  }, // NEW
  whyA: { de: "Ein einziges Beispiel, bei dem sie verliert, reicht schon: 6 Miau mit 3 und 3.", tr: "Kuralın kaybettiği tek bir örnek yeter: 3 ve 3 ile 6 Miyav." }, // NEW
  whyB: { de: "Weil Katzenland nur erfunden ist.", tr: "Çünkü Kedi Ülkesi sadece hayal." }, // NEW
  whyC: { de: "Weil man viele Beispiele braucht, und wir haben zwei gefunden.", tr: "Çünkü birçok örnek gerekir ve biz iki tane bulduk." }, // NEW
  whyGentleB: {
    de: "Ja, Katzenland ist erfunden. Trotzdem gibt 3 plus 3 genau 6. Und meine Regel sagt: in jedem Land der Welt. Zählen wir dein Portemonnaie.",
    tr: "Evet, Kedi Ülkesi hayal. Yine de 3 artı 3 tam 6 eder. Kuralım da diyor ki: dünyanın her ülkesinde. Hadi senin cüzdanını sayalım.",
  }, // NEW
  whyGentleC: {
    de: "Zwei Beispiele, super! Schon das erste hat gereicht: Bei 6 Miau ist 3 und 3 leichter. Zählen wir nach.",
    tr: "İki örnek, harika! İlki bile yeterdi: 6 Miyav için 3 ve 3 daha hafif. Birlikte sayalım.",
  }, // NEW
  whyOnce: { de: "Wähl noch einmal einen Grund.", tr: "Bir sebep daha seç." }, // NEW
  right: {
    de: "Schnurr! Du hast recht. Ein einziges Gegenbeispiel reicht, und meine Regel gilt nur manchmal.",
    tr: "Mır mır! Haklısın. Tek bir karşı örnek yeter: Kuralım sadece bazen geçerli.",
  }, // NEW
  idea: {
    de: "Das Rezept für ein leichtes Portemonnaie: Nimm das grösste Stück, das noch passt. Dann wieder. Mit Franken gibt das immer das leichteste.",
    tr: "Hafif bir cüzdanın tarifi: Hâlâ sığan en büyük parçayı al. Sonra yine. Lirayla bu her zaman en hafif cüzdanı verir.",
  }, // NEW
  idea2: {
    de: "Und sagt jemand: Das stimmt immer, dann such einen Fall, der es prüft. Ein Gegenbeispiel reicht.",
    tr: "Biri 'bu her zaman doğru' derse, onu sınayan bir örnek ara. Tek bir karşı örnek yeter.",
  }, // NEW
  useful: {
    de: "Das hilft dir an der Kasse: Du bezahlst schnell, und dein Portemonnaie bleibt leicht. Und bei jeder Regel darfst du fragen: Stimmt das wirklich immer?",
    tr: "Bu kasada işine yarar: Hızlı ödersin, cüzdanın da hafif kalır. Her kural için de sorabilirsin: Bu gerçekten her zaman doğru mu?",
  }, // NEW
  hintIdea: { de: "Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpIdea: {
    de: "Du kennst jetzt zwei Dinge: das Rezept grösste zuerst und den Test mit einem Gegenbeispiel. Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.",
    tr: "Artık iki şey biliyorsun: önce en büyük tarifi ve karşı örnekle sınamak. Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla.",
  }, // NEW
  exMore: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  exBack: { de: "Beispiele", tr: "Örnekler" }, // NEW
  toIdea: { de: "Zurück zum Rezept", tr: "Tarife geri dön" }, // NEW
  exPrev: { de: "Beispiel davor", tr: "Önceki örnek" }, // NEW
  ex1Scene: {
    de: "Papa und Mama kaufen auf dem Markt ein. Alles zusammen kostet 46 Franken. Papa fragt: Wie bezahle ich am leichtesten? Pack genau 46 Franken in Papas Portemonnaie.",
    tr: "Baba ile anne pazardan alışveriş yapıyor. Hepsi 46 lira tutuyor. Baba soruyor: En hafif nasıl öderim? Babanın cüzdanına tam 46 lira koy.",
  }, // NEW
  ex1Done: { de: "20, 20, 5 und 1: genau 46 Franken. Mit dem Rezept geht es schnell!", tr: "20, 20, 5 ve 1: tam 46 lira. Tarifle hızlıca oldu!" }, // NEW
  ex2Scene: {
    de: "Oma schickt einen Brief nach Katzenland. Die Katzenpost hat Marken zu 1, 5 und 6 Miau. Der Brief braucht genau 10 Miau. Ich klebe grösste zuerst: 6, 1, 1, 1 und 1. Ist das der leichteste Brief? Klick auf deine Antwort.",
    tr: "Babaanne Kedi Ülkesi'ne mektup gönderiyor. Kedi postanesinde 1, 5 ve 6 Miyavlık pullar var. Mektup tam 10 Miyav istiyor. Ben önce en büyüğü yapıştırıyorum: 6, 1, 1, 1 ve 1. En hafif mektup bu mu? Cevabına tıkla.",
  }, // NEW
  ex2Ask: {
    de: "Auf meinem Umschlag kleben 6, 1, 1, 1 und 1, zusammen 10 Miau. Geht es mit weniger Marken? Klick auf eine der zwei Antworten.",
    tr: "Zarfımda 6, 1, 1, 1 ve 1 var, hepsi 10 Miyav. Daha az pulla olur mu? İki cevaptan birine tıkla.",
  }, // NEW (not in the script): help of example 2 before her answer
  ex2Build: { de: "Kleb auf Omas Umschlag genau 10 Miau, mit so wenigen Marken wie möglich.", tr: "Babaannenin zarfına tam 10 Miyav yapıştır, olabildiğince az pulla." }, // NEW
  ex2Help: {
    de: "Oben liegen Marken zu 1, 5 und 6 Miau. Zieh Marken auf Omas Umschlag, bis es genau 10 Miau sind. Du kannst auch zuerst eine Marke antippen und dann den Umschlag. Dann vergleichen wir mit meinem Umschlag.",
    tr: "Yukarıda 1, 5 ve 6 Miyavlık pullar var. Pulları babaannenin zarfına sürükle, tam 10 Miyav olana kadar. Önce bir pula, sonra zarfa da dokunabilirsin. Sonra benim zarfımla karşılaştırırız.",
  }, // NEW
  ex2Done: {
    de: "5 und 5! Viel weniger Marken als 6, 1, 1, 1 und 1. Hier lohnt es sich, zu prüfen.",
    tr: "5 ve 5! 6, 1, 1, 1 ve 1'den çok daha az pul. Burada sınamak işe yarıyor.",
  }, // NEW
  ex3Scene: {
    de: "Opa kauft in Katzenland eine Mütze für 8 Miau. Grösste zuerst gibt 4 und 4. Ist das das leichteste Portemonnaie? Klick auf deine Antwort.",
    tr: "Dede Kedi Ülkesi'nde 8 Miyavlık bir şapka alıyor. Önce en büyük: 4 ve 4. Bu en hafif cüzdan mı? Cevabına tıkla.",
  }, // NEW
  ex3Build: { de: "Prüf es: Pack genau 8 Miau in Opas Portemonnaie, so leicht du kannst.", tr: "Sına: Dedenin cüzdanına tam 8 Miyav koy, yapabildiğin kadar hafif." }, // NEW
  sameLight: SAME_LIGHT,
  kittyLighter: KITTY_LIGHTER,
  winWhy: {
    de: "Die grösste Münze hier ist kleiner als der Preis. Also braucht es mindestens zwei Münzen, und grösste zuerst nimmt genau zwei. Also ist grösste zuerst schon das leichteste. Hier gewinnt die Regel!",
    tr: "Buradaki en büyük para fiyattan küçük. Yani en az iki para gerekir, önce en büyük de tam iki para kullanıyor. Yani önce en büyük zaten en hafifi. Burada kural kazanıyor!",
  }, // NEW
  winWhy3: {
    de: "Zwei Münzen geben höchstens zweimal die grösste Münze, und das ist weniger als der Preis. Also braucht es mindestens drei Münzen, und grösste zuerst nimmt genau drei. Also ist grösste zuerst schon das leichteste. Hier gewinnt die Regel!",
    tr: "İki para en fazla en büyük paranın iki katı eder, bu da fiyattan az. Yani en az üç para gerekir, önce en büyük de tam üç para kullanıyor. Yani önce en büyük zaten en hafifi. Burada kural kazanıyor!",
  }, // NEW (not in the script): Steiler win with three coins, said when (3 - 1) x the biggest coin is below the amount
  helpExDone: { de: "Fertig, gut gemacht! Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bitti, aferin! Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpExDoneLast: { de: "Fertig, gut gemacht! Jetzt kannst du üben. Klick auf Jetzt üben.", tr: "Bitti, aferin! Şimdi alıştırma yapabilirsin. Şimdi dene'ye tıkla." }, // NEW
  pScene: {
    de: "Neues Billett! Schau auf das Preisschild. Pack genau so viel in mein Portemonnaie, so leicht wie möglich.",
    tr: "Yeni bilet! Etikete bak. Cüzdanıma tam o kadar para koy, olabildiğince hafif olsun.",
  }, // NEW
  pDone: { de: "Genau richtig, und leicht wie eine Feder!", tr: "Tam tuttu, tüy gibi hafif!" }, // NEW
  helpPDone: { de: "Fertig, gut gemacht! Klick auf Nochmal. Oder probier Steiler.", tr: "Bitti, aferin! Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW
  // One per land (set 0 Katzenland, set 1 Mäuseland); the count after it says the running totals.
  pSteepScene: variants([0, 1], (set) =>
    set === 0
      ? {
          de: "Katzenland: Münzen zu 1, 3 und 4 Miau. Schau, was der Ball kostet. Ich bezahle grösste zuerst.",
          tr: "Kedi Ülkesi: 1, 3 ve 4 Miyavlık paralar. Topun fiyatına bak. Önce en büyükle ödüyorum.",
        }
      : {
          de: "Mäuseland: Münzen zu 1, 4 und 5 Piep. Schau, was der Käse kostet. Ich bezahle grösste zuerst.",
          tr: "Fare Ülkesi: 1, 4 ve 5 Ciklik paralar. Peynirin fiyatına bak. Önce en büyükle ödüyorum.",
        },
  ), // NEW
  pSteepFound: { de: "Deins ist leichter! Bei diesem Preis verliert grösste zuerst.", tr: "Seninki daha hafif! Bu fiyatta önce en büyük kaybediyor." }, // NEW
  helpPSteep: {
    de: "Oben sind die Münzen von diesem Land. Ich habe grösste zuerst bezahlt. Ist mein Portemonnaie das leichteste? Klick auf Ja oder Nein, dann prüfst du es mit deinem Portemonnaie.",
    tr: "Yukarıda bu ülkenin paraları var. Ben önce en büyükle ödedim. Cüzdanım en hafifi mi? Evet'e ya da Hayır'a tıkla, sonra kendi cüzdanınla sına.",
  }, // NEW

  // Labels: read by screen readers or shown on the board, never spoken by KI-tty.
  piece: (v: number, kind: Kind, unit: Unit): Bi => {
    const de = kind === "home" ? (v <= 5 ? "Münze" : "Note") : kind === "cat" ? "Katzenmünze" : kind === "mouse" ? "Münze" : "Marke";
    const tr = kind === "home" ? (v === 1 ? "Madeni para" : "Kâğıt para") : kind === "cat" ? "Kedi parası" : kind === "mouse" ? "Madeni para" : "Pul";
    return { de: `${de}, ${money(v, unit).de}`, tr: `${tr}, ${money(v, unit).tr}` };
  }, // NEW
  purse: (owner: Owner, sum: number, unit: Unit): Bi => {
    const de = owner === "kitty" ? "Portemonnaie von KI-tty" : owner === "mine" ? "Dein Portemonnaie" : owner === "papa" ? "Papas Portemonnaie" : "Opas Portemonnaie";
    const tr = owner === "kitty" ? "KI-tty'nin cüzdanı" : owner === "mine" ? "Senin cüzdanın" : owner === "papa" ? "Babanın cüzdanı" : "Dedenin cüzdanı";
    return { de: `${de}, ${sum ? money(sum, unit).de : "leer"}`, tr: `${tr}, ${sum ? money(sum, unit).tr : "boş"}` };
  }, // NEW
  envelope: (owner: "kitty" | "oma", sum: number): Bi => {
    const de = owner === "kitty" ? "Umschlag von KI-tty" : "Omas Umschlag";
    const tr = owner === "kitty" ? "KI-tty'nin zarfı" : "Babaannenin zarfı";
    return { de: `${de}, ${sum ? money(sum, "miau").de : "leer"}`, tr: `${tr}, ${sum ? money(sum, "miau").tr : "boş"}` };
  }, // NEW
  exchange: { de: "Wechselschale", tr: "Değiştirme tepsisi" }, // NEW
  swapBtn: { de: "Tauschen", tr: "Değiştir" }, // NEW
  bank: { de: "Kasse", tr: "Kasa" }, // NEW
  dish: { de: "Kleingeld", tr: "Bozuk paralar" }, // NEW (not in the script): group label of the small change in step pay
  tag: (amt: Bi): Bi => ({ de: `Preis: ${amt.de}`, tr: `Fiyat: ${amt.tr}` }), // NEW
} as const;
