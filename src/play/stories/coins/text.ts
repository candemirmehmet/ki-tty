// Story "coins": pay with the fewest pieces (biggest first), and one counterexample is enough to show a
// rule is only sometimes right. Every line is a NEW draft without a native-speaker review (ADR-0015).
// Native check needed: değiştirme tepsisi, Miyav/Miyavlık, Cik/Ciklik, balık ekmek, Kedi Ülkesi'nde.
import { one } from "../../kit/numbers.ts";
import type { Bi } from "../../kit/index.ts";
import type { Kind, Unit } from "./money.ts";

const UNIT_DE: Readonly<Record<Unit, string>> = { fr: "Franken", miau: "Miau", piep: "Piep" };
const UNIT_TR: Readonly<Record<Unit, string>> = { fr: "lira", miau: "Miyav", piep: "Cik" };

/** An amount: "38 Franken" / "38 lira". These unit words stay the same for every count. */
export const money = (n: number, unit: Unit = "fr"): Bi => ({ de: `${n} ${UNIT_DE[unit]}`, tr: `${n} ${UNIT_TR[unit]}` });

const join = (l: readonly number[], and: string): string =>
  l.length < 2 ? l.map(String).join("") : `${l.slice(0, -1).join(", ")} ${and} ${l[l.length - 1]}`;
/** "20, 10, 5 und 1" / "20, 10, 5 ve 1". */
export const listOf = (l: readonly number[]): Bi => ({ de: join(l, "und"), tr: join(l, "ve") });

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
  hintFill: (amt: Bi): Bi => ({
    de: `Zieh Geld ins Portemonnaie, bis es genau ${amt.de} sind.`,
    tr: `Cüzdana para sürükle, tam ${amt.tr} olana kadar.`,
  }), // NEW
  helpPay8: {
    de: "Oben liegt mein Kleingeld, unten mein offenes Portemonnaie. Zieh eine Münze nach der anderen hinein, oder klick sie an. Auf dem Portemonnaie steht, wie viel Geld schon drin ist. Das Billett braucht genau 8 Franken.",
    tr: "Yukarıda bozuk paralarım, aşağıda açık cüzdanım var. Paraları birer birer içine sürükle ya da üstlerine tıkla. Cüzdanın üstünde içinde ne kadar para olduğu yazıyor. Bilet için tam 8 lira gerekiyor.",
  }, // NEW
  tooBig: (rest: number, unit: Unit): Bi => ({
    de: `Das ist zu viel. Es ${one(rest, "fehlt", "fehlen")} nur noch ${rest} ${UNIT_DE[unit]}. Nimm ein kleineres Stück.`, // NEW num-ok: verb through one(), the unit word stays the same
    tr: `Bu fazla geliyor. Sadece ${rest} ${UNIT_TR[unit]} eksik. Daha küçük bir parça al.`,
  }),
  purseFull: (owner: "kitty" | "papa"): Bi => ({
    de: `${owner === "papa" ? "Papas Portemonnaie" : "Mein Portemonnaie"} ist voll. Leg ein paar Stücke in die Wechselschale und klick auf Tauschen.`,
    tr: `${owner === "papa" ? "Babanın cüzdanı" : "Cüzdanım"} doldu. Birkaç parçayı değiştirme tepsisine koy ve Değiştir'e tıkla.`,
  }), // NEW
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
  swapped: (from: readonly number[], to: readonly number[]): Bi => ({
    de: `Aus ${listOf(from).de} wird ${listOf(to).de}. Gleich viel Geld, und das Portemonnaie wird leichter!`,
    tr: `${listOf(from).tr} gitti, ${listOf(to).tr} geldi. Para aynı, cüzdan daha hafif!`,
  }), // NEW
  swapEmpty: { de: "Leg zuerst ein paar Stücke aus dem Portemonnaie in die Wechselschale.", tr: "Önce cüzdandan birkaç parçayı değiştirme tepsisine koy." }, // NEW
  swapSame: {
    de: "Diese Stücke sind schon so gross wie möglich. Leg mehr Stücke in die Schale und tausch nochmal.",
    tr: "Bu parçalar zaten olabildiğince büyük. Tepsiye daha çok parça koy ve yine değiştir.",
  }, // NEW
  swapOne: { de: "Leg mindestens zwei Stücke in die Schale, dann tausch.", tr: "Tepsiye en az iki parça koy, sonra değiştir." }, // NEW (not in the script): one piece in the tray
  swapDone: (list: readonly number[]): Bi => ({
    de: `Jetzt geht mein Portemonnaie leicht zu: ${listOf(list).de}. Immer noch genau 8 Franken!`,
    tr: `Şimdi cüzdanım kolayca kapanıyor: ${listOf(list).tr}. Yine tam 8 lira!`,
  }), // NEW
  notes38: {
    de: "Jetzt fährt die ganze Familie zu Oma. Das Familienbillett kostet 38 Franken. In der Kasse liegen Münzen und Noten. Pack genau 38 Franken in mein Portemonnaie, so leicht wie möglich.",
    tr: "Şimdi bütün aile babaanneye gidiyor. Aile bileti 38 lira. Kasada madeni paralar ve kâğıt paralar var. Cüzdanıma tam 38 lira koy, olabildiğince hafif olsun.",
  }, // NEW
  helpNotes: (amt: Bi): Bi => ({
    de: `Oben in der Kasse liegen Münzen und Noten, so viele du willst. Zieh sie ins Portemonnaie, bis es genau ${amt.de} sind. Du kannst auch zuerst ein Stück antippen und dann das Portemonnaie. Auf dem Portemonnaie steht, wie viel schon drin ist.`,
    tr: `Yukarıda kasada madeni paralar ve kâğıt paralar var, istediğin kadar. Onları cüzdana sürükle, tam ${amt.tr} olana kadar. Önce bir parçaya, sonra cüzdana da dokunabilirsin. Cüzdanın üstünde içinde ne kadar olduğu yazıyor.`,
  }), // NEW
  lightDone: (amt: Bi, list: readonly number[]): Bi => ({
    de: `Genau ${amt.de}, und das Portemonnaie ist leicht: ${listOf(list).de}.`,
    tr: `Tam ${amt.tr}, cüzdan da hafif: ${listOf(list).tr}.`,
  }), // NEW
  startBig: { de: "Du hast mit dem grössten Stück angefangen, das passt.", tr: "Sığan en büyük parçayla başladın." }, // NEW
  notMinimal: (amt: Bi): Bi => ({
    de: `Genau ${amt.de}! Das Portemonnaie ist noch ziemlich voll. Passen ein paar Stücke zusammen in ein grösseres? Die Wechselschale hilft dir.`,
    tr: `Tam ${amt.tr}! Cüzdan hâlâ epey dolu. Birkaç parça birleşip daha büyük bir parça olur mu? Değiştirme tepsisi sana yardım eder.`,
  }), // NEW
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
  demo1: (amt: Bi): Bi => ({
    de: `Dann die 1. Genau 16 Franken, ganz leicht! Jetzt du, mit ${amt.de}.`,
    tr: `Sonra 1. Tam 16 lira, çok hafif! Şimdi sen, ${amt.tr} ile.`,
  }), // NEW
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
  lightestQ: (amt: Bi): Bi => ({
    de: `Ist mein Portemonnaie das leichteste, das es für ${amt.de} gibt? Was meinst du? Klick auf deine Antwort.`,
    tr: `Cüzdanım ${amt.tr} için olabilecek en hafif cüzdan mı? Sen ne dersin? Cevabına tıkla.`,
  }), // NEW
  yesLightest: { de: "Ja, das leichteste", tr: "Evet, en hafifi" }, // NEW
  noLighter: { de: "Nein, es geht leichter", tr: "Hayır, daha hafifi olur" }, // NEW neg-ok: answer to KI-tty's claim
  hintLightest: { de: "Ist es das leichteste? Klick auf Ja oder Nein.", tr: "En hafifi mi? Evet'e ya da Hayır'a tıkla." }, // NEW
  helpLightest: {
    de: "In meinem Portemonnaie liegen 4, 1 und 1, zusammen 6 Miau. Geht es mit Katzenland-Münzen leichter? Du entscheidest: Klick auf eine der zwei Antworten.",
    tr: "Cüzdanımda 4, 1 ve 1 var, hepsi 6 Miyav. Kedi Ülkesi paralarıyla daha hafifi olur mu? Sen karar ver: İki cevaptan birine tıkla.",
  }, // NEW
  showMe: (amt: Bi): Bi => ({
    de: `Dann zeig es mir! Hier ist ein zweites Portemonnaie. Pack genau ${amt.de} hinein, so leicht wie möglich.`,
    tr: `O zaman bana göster! İşte ikinci bir cüzdan. İçine tam ${amt.tr} koy, olabildiğince hafif olsun.`,
  }), // NEW
  checkIt: (amt: Bi): Bi => ({
    de: `Prüfen wir es! Hier ist ein zweites Portemonnaie. Pack genau ${amt.de} hinein, so leicht du kannst.`,
    tr: `Hadi sınayalım! İşte ikinci bir cüzdan. İçine tam ${amt.tr} koy, yapabildiğin kadar hafif olsun.`,
  }), // NEW
  helpBuild: (amt: Bi): Bi => ({
    de: `Links ist mein Portemonnaie, grösste zuerst bezahlt. Rechts ist deins. Zieh Münzen hinein, bis es genau ${amt.de} sind, so leicht du kannst. Du kannst auch zuerst eine Münze antippen und dann das Portemonnaie. Dann vergleichen wir die zwei.`,
    tr: `Solda benim cüzdanım, önce en büyükle ödendi. Sağda seninki. İçine para sürükle, tam ${amt.tr} olana kadar, yapabildiğin kadar hafif. Önce bir paraya, sonra cüzdana da dokunabilirsin. Sonra ikisini karşılaştırırız.`,
  }), // NEW
  helpMine2: {
    de: "Leer dein Portemonnaie. Fang diesmal mit einer anderen Münze an als ich, und schau, was dann noch fehlt.",
    tr: "Cüzdanını boşalt. Bu sefer benden farklı bir parayla başla ve sonra ne kadar eksik kaldığına bak.",
  }, // NEW
  found6: { de: "3 und 3! Genau 6 Miau, und dein Portemonnaie ist leichter als meins!", tr: "3 ve 3! Tam 6 Miyav ve senin cüzdanın benimkinden daha hafif!" }, // NEW
  youWereRight: { de: "Du hattest recht!", tr: "Haklıymışsın!" }, // NEW
  goodCheck: { de: "Gut, dass du es geprüft hast!", tr: "İyi ki sınadın!" }, // NEW
  oops: { de: "Oh je. Hier ist 3 und 3 leichter als grösste zuerst.", tr: "Eyvah. Burada 3 ve 3, önce en büyükten daha hafif." }, // NEW
  same: (amt: Bi): Bi => ({
    de: `Genau ${amt.de}, und gleich schwer wie meins. Klick auf Leeren und probier eine andere Mischung.`,
    tr: `Tam ${amt.tr}, benimkiyle aynı ağırlıkta. Boşalt'a tıkla ve başka bir karışım dene.`,
  }), // NEW
  heavier: (amt: Bi): Bi => ({
    de: `Genau ${amt.de}, und schwerer als meins. Klick auf Leeren und probier eine andere Mischung.`,
    tr: `Tam ${amt.tr}, ama benimkinden daha ağır. Boşalt'a tıkla ve başka bir karışım dene.`,
  }), // NEW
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
  huntPaid: (amt: Bi, list: readonly number[]): Bi => ({
    de: `${amt.de}, grösste zuerst: ${listOf(list).de}. Jetzt du: Pack genau ${amt.de} in dein Portemonnaie, so leicht wie möglich.`,
    tr: `${amt.tr}, önce en büyük: ${listOf(list).tr}. Şimdi sen: Cüzdanına tam ${amt.tr} koy, olabildiğince hafif olsun.`,
  }), // NEW
  huntFound: (amt: Bi, list: readonly number[]): Bi => ({
    de: `Bei ${amt.de} verliert meine Regel schon wieder! Dein Portemonnaie ist leichter: ${listOf(list).de}.`,
    tr: `Kuralım yine kaybediyor, bu sefer ${amt.tr} ile! Senin cüzdanın daha hafif: ${listOf(list).tr}.`,
  }), // NEW
  huntWin: (amt: Bi, heavier: boolean): Bi => ({
    de: `${(heavier ? KITTY_LIGHTER : SAME_LIGHT).de} Bei ${amt.de} gewinnt meine Regel. Tipp auf einen anderen Betrag.`,
    tr: `${(heavier ? KITTY_LIGHTER : SAME_LIGHT).tr} ${amt.tr} ile kuralım kazanıyor. Başka bir miktara dokun.`,
  }), // NEW
  helpMid: (mid: number): Bi => ({ de: `Die mittlere Münze ist die ${mid}. Nimm sie öfter.`, tr: `Ortadaki para ${mid}. Onu daha çok kullan.` }), // NEW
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
  winWhy: (n: number, unit: Unit, coins: readonly number[]): Bi => ({
    de: `Mit einem einzigen Stück bräuchte es eine Münze zu ${money(n, unit).de}, und hier gibt es ${listOf(coins).de}. Also ist grösste zuerst schon das leichteste. Hier gewinnt die Regel!`,
    tr: `Tek parçayla ödemek için ${n} ${unit === "piep" ? "Ciklik" : "Miyavlık"} bir para gerekirdi, burada ise ${listOf(coins).tr} var. Yani önce en büyük zaten en hafifi. Burada kural kazanıyor!`,
  }), // NEW
  winWhy3: (n: number, unit: Unit, max: number): Bi => ({
    de: `Zwei Münzen geben höchstens ${max} und ${max}, also ${money(2 * max, unit).de}. Für ${money(n, unit).de} braucht es mindestens drei Münzen, und grösste zuerst nimmt genau drei. Also ist grösste zuerst schon das leichteste. Hier gewinnt die Regel!`,
    tr: `İki parayla en fazla ${max} ve ${max}, yani ${money(2 * max, unit).tr} olur. ${money(n, unit).tr} için en az üç para gerekir, önce en büyük de tam üç para kullanıyor. Yani önce en büyük zaten en hafifi. Burada kural kazanıyor!`,
  }), // NEW (not in the script): Steiler win with three coins, said when (3 - 1) x the biggest coin is below the amount
  helpExDone: { de: "Fertig, gut gemacht! Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bitti, aferin! Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpExDoneLast: { de: "Fertig, gut gemacht! Jetzt kannst du üben. Klick auf Jetzt üben.", tr: "Bitti, aferin! Şimdi alıştırma yapabilirsin. Şimdi dene'ye tıkla." }, // NEW
  pScene: (amt: Bi): Bi => ({
    de: `Neues Billett: ${amt.de}. Pack genau ${amt.de} in mein Portemonnaie, so leicht wie möglich.`,
    tr: `Yeni bilet: ${amt.tr}. Cüzdanıma tam ${amt.tr} koy, olabildiğince hafif olsun.`,
  }), // NEW
  pDone: (amt: Bi, list: readonly number[]): Bi => ({
    de: `Genau ${amt.de}: ${listOf(list).de}. Leicht wie eine Feder!`,
    tr: `Tam ${amt.tr}: ${listOf(list).tr}. Tüy gibi hafif!`,
  }), // NEW
  helpPDone: { de: "Fertig, gut gemacht! Klick auf Nochmal. Oder probier Steiler.", tr: "Bitti, aferin! Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW
  pSteepScene: (set: number, amt: Bi, list: readonly number[]): Bi => {
    const de = set === 0 ? `Katzenland: Münzen zu 1, 3 und 4 Miau. Ein Ball kostet ${amt.de}.` : `Mäuseland: Münzen zu 1, 4 und 5 Piep. Ein Käse kostet ${amt.de}.`;
    const tr = set === 0 ? `Kedi Ülkesi: 1, 3 ve 4 Miyavlık paralar. Bir top ${amt.tr}.` : `Fare Ülkesi: 1, 4 ve 5 Ciklik paralar. Bir peynir ${amt.tr}.`;
    return { de: `${de} Ich bezahle grösste zuerst: ${listOf(list).de}.`, tr: `${tr} Önce en büyükle ödüyorum: ${listOf(list).tr}.` };
  }, // NEW
  pSteepFound: (amt: Bi): Bi => ({ de: `Deins ist leichter! Bei ${amt.de} verliert grösste zuerst.`, tr: `Seninki daha hafif! ${amt.tr} ile önce en büyük kaybediyor.` }), // NEW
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
