// Story "fractions": one whole, cut fairly. Every line here is NEW: a draft without a native-speaker
// review (ADR-0015). KIT lines (start, back, again, steeper) come from the kit.
import { at, variants } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { one } from "../../kit/numbers.ts";

const DE_NUM = ["null", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"]; // NEW
const DE_DEN: Readonly<Record<number, string>> = { 3: "Drittel", 4: "Viertel", 6: "Sechstel", 8: "Achtel", 12: "Zwölftel" }; // NEW
const TR_NUM = ["sıfır", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz", "on", "on bir", "on iki"]; // NEW
const TR_LOC: Readonly<Record<number, string>> = { 2: "ikide", 3: "üçte", 4: "dörtte", 6: "altıda", 8: "sekizde", 12: "on ikide" }; // NEW

/** A fraction as it is said: "zwei Drittel", "üçte iki". */
function frac(n: number, d: number): Bi {
  const de = d === 2 ? (n === 1 ? "ein Halb" : `${DE_NUM[n] ?? n} Halbe`) : `${DE_NUM[n] ?? n} ${DE_DEN[d] ?? `${d}tel`}`;
  return { de, tr: `${TR_LOC[d] ?? `${d} parçada`} ${TR_NUM[n] ?? n}` }; // NEW
}
const cap = (s: string): string => s.charAt(0).toLocaleUpperCase() + s.slice(1);

/** The variants key of a coloured fraction n/d: d is 2, 3, 4, 6 or 8 and n is 1 to d. */
export const fracKey = (n: number, d: number): number => 10 * d + n;
const FRAC_KEYS = [2, 3, 4, 6, 8].flatMap((d) => Array.from({ length: d }, (_, i) => fracKey(i + 1, d)));
/** The variants key of an equal-partner task a/b found in d parts (the 7 steep tasks). */
export const equalKey = (a: number, b: number, d: number): number => 100 * d + 10 * b + a;
const EQUAL_TASKS = [[1, 2, 6], [1, 2, 8], [1, 3, 6], [2, 3, 6], [1, 4, 8], [2, 4, 8], [3, 4, 8]] as const;
const REL = ["top", "bottom", "same"] as const;
/** The variants key of the right comparison. */
export const relKey = (rel: (typeof REL)[number]): number => REL.indexOf(rel);

export const T = {
  title: { de: "Pizza für alle: Halbe und Viertel", tr: "Herkese pizza: yarımlar ve çeyrekler" }, // NEW
  intro: {
    de: "Miau! Heute ist Pizzaabend. Papa bringt eine grosse Pizza, und sie soll gerecht geteilt werden. Hilfst du mir mit dem Messer?",
    tr: "Miyav! Bugün pizza akşamı. Baba kocaman bir pizza getirdi ve onu adil paylaşmalıyız. Bıçakla bana yardım eder misin?",
  }, // NEW
  halvesScene: {
    de: "Zuerst essen nur Papa und du. Schneide die Pizza für 2, so dass beide gleich viel bekommen. Zieh das Messer rechts auf eine gestrichelte Linie. Oder klick zuerst auf das Messer, dann auf die Linie.",
    tr: "Önce sadece baba ve sen yiyeceksiniz. Pizzayı 2 kişi için kes ki ikiniz de eşit pay alın. Sağdaki bıçağı kesikli bir çizgiye sürükle. Ya da önce bıçağa, sonra çizgiye tıkla.",
  }, // NEW
  showBtn: { de: "Zeig es mir", tr: "Bana göster" }, // NEW
  showHalves: {
    de: "Schau zu, ich zeige es dir. Das Messer kommt auf die Linie genau in der Mitte. Dann sind beide Stücke gleich gross.",
    tr: "İzle, sana göstereyim. Bıçak tam ortadaki çizgiye gelir. O zaman iki parça da eşit olur.",
  }, // NEW
  showQuarters: {
    de: "Schau zu, ich zeige es dir. Ein Messer geht von oben nach unten durch die Mitte. Das andere Messer geht quer, von links nach rechts. So gibt es 4 gleiche Stücke.",
    tr: "İzle, sana göstereyim. Bir bıçak yukarıdan aşağıya, tam ortadan geçer. Öteki bıçak enine, soldan sağa geçer. Böylece 4 eşit parça olur.",
  }, // NEW
  yourTurnCut: {
    de: "Jetzt du! Zieh das Messer auf die Linie in der Mitte.",
    tr: "Şimdi sıra sende! Bıçağı ortadaki çizgiye sürükle.",
  }, // NEW
  yourTurnQuarters: {
    de: "Jetzt du! Zieh die zwei Messer auf die Linien durch die Mitte.",
    tr: "Şimdi sıra sende! İki bıçağı ortadan geçen çizgilere sürükle.",
  }, // NEW
  helpIntro: { de: "Klick unten auf «Los geht's!». Dann fangen wir an.", tr: "Aşağıdaki «Hadi başlayalım!» düğmesine tıkla. Sonra başlarız." }, // NEW
  helpHalves: {
    de: "Siehst du das Messer rechts? Zieh es auf die gestrichelte Linie genau in der Mitte der Pizza. Oder klick zuerst auf das Messer und dann auf die Linie.",
    tr: "Sağdaki bıçağı görüyor musun? Onu pizzanın tam ortasındaki kesikli çizgiye sürükle. Ya da önce bıçağa, sonra çizgiye tıkla.",
  }, // NEW
  helpQuarters1: {
    de: "Für 4 gleiche Stücke braucht es zwei Schnitte durch die Mitte. Zieh das erste Messer auf eine Linie durch die Mitte. Oder klick zuerst auf das Messer, dann auf die Linie.",
    tr: "4 eşit parça için ortadan iki kesik gerekir. İlk bıçağı ortadan geçen bir çizgiye sürükle. Ya da önce bıçağa, sonra çizgiye tıkla.",
  }, // NEW
  helpQuarters2: {
    de: "Ein Schnitt ist schon da. Jetzt fehlt der zweite. Zieh das letzte Messer auf die andere Linie durch die Mitte.",
    tr: "Bir kesik zaten var. Şimdi ikincisi eksik. Son bıçağı ortadan geçen öteki çizgiye sürükle.",
  }, // NEW
  doCut2: { de: "Zieh das zweite Messer auf die andere Linie durch die Mitte.", tr: "İkinci bıçağı ortadan geçen öteki çizgiye sürükle." }, // NEW
  helpLay: {
    de: "Rechts liegen die Viertel, links die Hälfte. Zieh ein Viertel auf die Hälfte. Oder klick zuerst auf ein Viertel, dann auf die Hälfte.",
    tr: "Sağda çeyrekler, solda yarım var. Bir çeyreği yarımın üstüne sürükle. Ya da önce bir çeyreğe, sonra yarıma tıkla.",
  }, // NEW
  pickAnswer: { de: "Was meinst du? Klick unten auf deine Antwort.", tr: "Sen ne dersin? Aşağıda cevabına tıkla." }, // NEW
  doPick: { de: "Wähle eine Antwort: Was ist grösser?", tr: "Bir cevap seç: Hangisi daha büyük?" }, // NEW
  helpPick: {
    de: "Schau auf die Hälfte links. Das Viertel deckt sie nur zum Teil zu. Du entscheidest: Klick auf eine der zwei Antworten.",
    tr: "Soldaki yarıma bak. Çeyrek onun sadece bir kısmını örtüyor. Karar senin: İki cevaptan birine tıkla.",
  }, // NEW
  helpWhy: {
    de: "Lies die Karten. Welcher Grund stimmt? Du wählst: Klick auf die Karte, die du richtig findest.",
    tr: "Kartları oku. Hangi sebep doğru? Seçim senin: Doğru bulduğun karta tıkla.",
  }, // NEW
  helpEqual: {
    de: "Auf der Hälfte liegt schon ein Viertel. Zieh noch ein Viertel von rechts auf die Hälfte. Dann schau, ob sie ganz zugedeckt ist.",
    tr: "Yarımın üstünde zaten bir çeyrek var. Sağdan bir çeyrek daha yarımın üstüne sürükle. Sonra bak, yarım tamamen örtüldü mü?",
  }, // NEW
  helpNext: {
    de: "Du darfst wählen. «Noch ein Beispiel» zeigt dir eine neue Geschichte. Mit «Nochmal» übst du selber.",
    tr: "Seçim senin. «Bir örnek daha» sana yeni bir hikâye gösterir. «Bir daha» ile kendin denersin.",
  }, // NEW
  doCut: {
    de: "Zieh das Messer auf eine gestrichelte Linie. Oder klick zuerst auf das Messer, dann auf die Linie.",
    tr: "Bıçağı kesikli bir çizgiye sürükle. Ya da önce bıçağa, sonra çizgiye tıkla.",
  }, // NEW
  unfair: {
    de: "Hmm, schau: Dann wäre ein Stück viel grösser als das andere. Gerecht heisst, alle Stücke sind gleich gross. Probier die Linie genau in der Mitte.",
    tr: "Hmm, bak: O zaman bir parça ötekinden çok daha büyük olur. Adil demek, bütün parçaların eşit olması demek. Tam ortadaki çizgiyi dene.",
  }, // NEW
  halvesDone: {
    de: "Zwei gleiche Stücke! Jedes ist eine Hälfte. Man schreibt 1 über 2: 1 Teil von 2 Teilen.",
    tr: "İki eşit parça! Her biri bir yarım. Bunu 1 bölü 2 diye yazarız, ikide bir diye okuruz: 2 parçadan 1 parça.",
  }, // NEW
  quartersScene: {
    de: "Ding dong! Mama und Oma kommen auch. Jetzt sind wir 4. Papa holt eine zweite Pizza, genau gleich gross. Schneide sie für 4. Dafür hast du zwei Messer. Zieh jedes auf eine gestrichelte Linie.",
    tr: "Ding dong! Anne ve babaanne de geldi. Şimdi 4 kişiyiz. Baba ikinci bir pizza getirdi, tıpatıp aynı büyüklükte. Onu 4 kişi için kes. Bunun için iki bıçağın var. Her birini kesikli bir çizgiye sürükle.",
  }, // NEW
  oneCut: {
    de: "Ein Schnitt gibt erst 2 Stücke. Wir brauchen 4. Zieh das zweite Messer auf die andere Linie durch die Mitte.",
    tr: "Bir kesik sadece 2 parça yapar. Bize 4 lazım. İkinci bıçağı ortadan geçen öteki çizgiye sürükle.",
  }, // NEW
  quartersDone: {
    de: "Vier gleiche Stücke! Jedes ist ein Viertel: 1 Teil von 4 Teilen. Man schreibt 1 über 4.",
    tr: "Dört eşit parça! Her biri bir çeyrek: 4 parçadan 1 parça. 1 bölü 4 diye yazarız, dörtte bir diye okuruz.",
  }, // NEW
  claim: {
    de: "Oh, das weiss ich schon: Ein Viertel ist grösser als eine Hälfte. Denn 4 ist grösser als 2!",
    tr: "Aa, bunu zaten biliyorum: Çeyrek, yarımdan büyüktür. Çünkü 4, 2'den büyük!",
  }, // NEW
  question: {
    de: "Hab ich recht? Zieh ein Viertel von rechts auf die Hälfte links. Dann schau: Was ist grösser?",
    tr: "Haklı mıyım? Sağdan bir çeyreği soldaki yarımın üstüne sürükle. Sonra bak: Hangisi daha büyük?",
  }, // NEW
  doLay: {
    de: "Zieh ein Viertel auf die Hälfte. Oder klick zuerst auf das Viertel, dann auf die Hälfte.",
    tr: "Bir çeyreği yarımın üstüne sürükle. Ya da önce çeyreğe, sonra yarıma tıkla.",
  }, // NEW
  laid: {
    de: "Schau genau hin: Wie viel von der Hälfte deckt das Viertel zu?",
    tr: "Dikkatlice bak: Çeyrek, yarımın ne kadarını örtüyor?",
  }, // NEW
  pickHalf: { de: "Die Hälfte ist grösser", tr: "Yarım daha büyük" }, // NEW
  pickQuarter: { de: "Das Viertel ist grösser", tr: "Çeyrek daha büyük" }, // NEW
  gentleDecide: {
    de: "Hmm, schauen wir zusammen. Ich lege ein Viertel auf die Hälfte.",
    tr: "Hmm, birlikte bakalım. Bir çeyreği yarımın üstüne koyuyorum.",
  }, // NEW
  lookLaid: {
    de: "Das Viertel deckt nur einen Teil der Hälfte zu. Daneben ist noch Pizza frei. Was meinst du jetzt?",
    tr: "Çeyrek, yarımın sadece bir kısmını örtüyor. Yanında hâlâ açıkta kalan pizza var. Şimdi ne dersin?",
  }, // NEW
  fixedMe: {
    de: "Du hast recht, ich habe mich vertan! Die Hälfte ist grösser als das Viertel.",
    tr: "Haklısın, yanılmışım! Yarım, çeyrekten daha büyük.",
  }, // NEW
  whyA: {
    de: "Beide Pizzas sind gleich gross. In mehr Teile geschnitten, wird jedes Teil kleiner.",
    tr: "İki pizza da aynı büyüklükte. Daha çok parçaya kesilince her parça küçülür.",
  }, // NEW
  whyB: { de: "Weil 2 kleiner ist als 4. Die kleinere Zahl gewinnt immer.", tr: "Çünkü 2, 4'ten küçük. Küçük sayı hep kazanır." }, // NEW
  whyC: { de: "Weil das Viertel spitz ist und die Hälfte rund.", tr: "Çünkü çeyrek sivri, yarım ise yuvarlak." }, // NEW
  gentleB: {
    de: "Hmm, bei 2 Äpfeln und 4 Äpfeln sind 4 Äpfel mehr. Hier sagt die Zahl unten, in wie viele Teile die Pizza geschnitten ist. Zählen wir: zuerst die Hälften, dann die Viertel.",
    tr: "Hmm, 2 elma ile 4 elmada 4 elma daha çok. Burada alttaki sayı, pizzanın kaç parçaya kesildiğini söyler. Sayalım: önce yarımları, sonra çeyrekleri.",
  }, // NEW
  gentleBEnd: {
    de: "2 Teile oder 4 Teile aus einer gleich grossen Pizza. Mehr Teile heisst kleinere Teile.",
    tr: "Aynı büyüklükte pizzadan 2 parça ya da 4 parça. Parça çoğaldıkça parçalar küçülür.",
  }, // NEW
  gentleC: {
    de: "Hmm, hier zählt, wie gross ein Stück ist. Schau: Ich lege noch ein Viertel dazu. Erst zwei Viertel füllen die Hälfte.",
    tr: "Hmm, burada önemli olan parçanın büyüklüğü. Bak: Bir çeyrek daha koyuyorum. Yarımı ancak iki çeyrek dolduruyor.",
  }, // NEW
  gentleCEnd: {
    de: "Also ist ein Viertel nur ein Teil der Hälfte. Ich nehme es wieder weg.",
    tr: "Yani bir çeyrek, yarımın sadece bir kısmı. Onu geri alıyorum.",
  }, // NEW
  right: {
    de: "Schnurr! Genau! Die Pizza bleibt gleich gross. Für 4 geschnitten, wird jedes Stück kleiner als für 2.",
    tr: "Mır mır! Bildin! Pizza aynı büyüklükte kalıyor. 4 kişiye kesersek her parça, 2 kişiye kestiğimizden daha küçük olur.",
  }, // NEW
  equalScene: {
    de: "Jetzt zieh noch ein zweites Viertel auf die Hälfte, auf den freien Platz. Was passiert?",
    tr: "Şimdi ikinci bir çeyreği yarımın üstüne, boş yere sürükle. Ne olacak?",
  }, // NEW
  equalDone: {
    de: "Genau zugedeckt! 2 Viertel sind gleich viel wie 1 Hälfte. Man schreibt: 2 über 4 ist gleich 1 über 2.",
    tr: "Tam örttü! 2 çeyrek, 1 yarım kadar eder. Şöyle yazarız: 2 bölü 4 eşittir 1 bölü 2.",
  }, // NEW
  idea: {
    de: "Ein Bruch ist ein gerechter Teil von einem Ganzen. Je mehr Teile, desto kleiner ist jedes Teil. Und verschiedene Schnitte können gleich viel sein.",
    tr: "Kesir, bir bütünün adil bir parçasıdır. Parça çoğaldıkça her parça küçülür. Farklı kesimler de aynı miktar olabilir.",
  }, // NEW
  useful: {
    de: "Das brauchst du jeden Tag: beim gerechten Teilen, beim Backen mit einem halben Liter Milch und bei der Uhr. Eine Viertelstunde sind 15 Minuten.",
    tr: "Bunu her gün kullanırsın: adil paylaşırken, yarım litre sütle kek yaparken ve saate bakarken. Çeyrek saat 15 dakikadır.",
  }, // NEW
  moreBtn: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  moreOrPractice: {
    de: "Willst du noch ein Beispiel? Oder magst du gleich selber üben?",
    tr: "Bir örnek daha ister misin? Yoksa hemen kendin mi denemek istersin?",
  }, // NEW
  knife: { de: "Messer", tr: "Bıçak" }, // NEW
  cutMid: { de: "Schnittlinie durch die Mitte, von oben nach unten", tr: "Ortadan, yukarıdan aşağı kesme çizgisi" }, // NEW
  cutSide: { de: "Schnittlinie neben der Mitte", tr: "Ortanın yanında kesme çizgisi" }, // NEW
  cutAcross: { de: "Schnittlinie durch die Mitte, von links nach rechts", tr: "Ortadan, soldan sağa kesme çizgisi" }, // NEW
  pizzaCut: (n: number): Bi => (n === 1 ? { de: "Eine ganze Pizza", tr: "Bütün bir pizza" } : { de: `Pizza in ${n} gleichen Stücken`, tr: `${n} eşit parçaya kesilmiş pizza` }), // NEW
  firstPizza: { de: "Die erste Pizza, in Hälften", tr: "Yarımlara kesilmiş ilk pizza" }, // NEW
  halfSpot: { de: "Eine Hälfte der ersten Pizza", tr: "İlk pizzanın bir yarısı" }, // NEW
  halfWith: (n: number): Bi => ({ de: `Eine Hälfte, darauf ${one(n, "liegt", "liegen")} ${n} Viertel`, tr: `Bir yarım, üstünde ${n} çeyrek var` }), // NEW
  quarterPiece: { de: "Ein Viertel der zweiten Pizza", tr: "İkinci pizzanın bir çeyreği" }, // NEW
  half: { de: "Hälfte", tr: "Yarım" }, // NEW
  quarter: { de: "Viertel", tr: "Çeyrek" }, // NEW
  taken: { de: "Hmm, warte kurz. Hör mir zuerst zu.", tr: "Hmm, bir dakika. Önce beni dinle." }, // NEW
  waiting: { de: "Papa und du", tr: "Baba ve sen" }, // NEW
  four: { de: "Papa, Mama, Oma und du", tr: "Baba, anne, babaanne ve sen" }, // NEW
  segment: (i: number, d: number): Bi => ({ de: `Teil ${i} von ${d}`, tr: `${d} parçadan ${i}. parça` }), // NEW
  /** The fraction she just coloured, said whole: fraction words cannot be stitched from number pieces. */
  fracSaid: variants(FRAC_KEYS, (v) => {
    const f = frac(v % 10, Math.floor(v / 10));
    return { de: cap(f.de), tr: cap(f.tr) };
  }), // NEW
  fracZero: { de: "Null.", tr: "Sıfır." }, // NEW

  ex: {
    choco: {
      intro: {
        de: "Papa hat eine Tafel Schokolade mit 12 Stücken. Du darfst wählen: ein Drittel oder ein Viertel der Tafel. Was ist mehr? Klick auf jede Tafel, dann teilen wir.",
        tr: "Babanın 12 parçalık bir tablet çikolatası var. Seçim senin: çikolatanın üçte biri mi, dörtte biri mi? Hangisi daha çok? İki çikolataya da tıkla, birlikte bölelim.",
      }, // NEW
      third: { de: "In 3 gleiche Teile. Zählen wir ein Drittel.", tr: "3 eşit parçaya. Üçte birini sayalım." }, // NEW
      thirdIs: { de: "Ein Drittel sind 4 Stücke.", tr: "Üçte bir, 4 parça eder." }, // NEW
      quarter: { de: "In 4 gleiche Teile. Zählen wir ein Viertel.", tr: "4 eşit parçaya. Dörtte birini sayalım." }, // NEW
      quarterIs: { de: "Ein Viertel sind 3 Stücke.", tr: "Dörtte bir, 3 parça eder." }, // NEW
      ask: { de: "Was nimmst du, wenn du mehr willst: ein Drittel oder ein Viertel?", tr: "Daha çok istiyorsan hangisini alırsın: üçte bir mi, dörtte bir mi?" }, // NEW
      pickThird: { de: "Ein Drittel", tr: "Üçte bir" }, // NEW
      pickQuarter: { de: "Ein Viertel", tr: "Dörtte bir" }, // NEW
      right: {
        de: "Schnurr! Ein Drittel sind 4 Stücke, ein Viertel nur 3. Weniger Teile, grössere Teile, wie bei der Pizza.",
        tr: "Mır mır! Üçte bir 4 parça, dörtte bir sadece 3. Parça azaldıkça parçalar büyür, tıpkı pizzadaki gibi.",
      }, // NEW
      gentle: { de: "Hmm, zählen wir nochmal beide. Zuerst ein Drittel, dann ein Viertel.", tr: "Hmm, ikisini de tekrar sayalım. Önce üçte bir, sonra dörtte bir." }, // NEW
      gentleEnd: { de: "4 Stücke oder 3 Stücke. Was ist mehr?", tr: "4 parça mı, 3 parça mı? Hangisi daha çok?" }, // NEW
      barThird: { de: "Tafel für Drittel. Klick zum Teilen und Zählen.", tr: "Üçe bölünecek çikolata. Bölmek ve saymak için tıkla." }, // NEW
      barQuarter: { de: "Tafel für Viertel. Klick zum Teilen und Zählen.", tr: "Dörde bölünecek çikolata. Bölmek ve saymak için tıkla." }, // NEW
      doFirst: { de: "Klick auf eine Tafel. Dann teilen und zählen wir.", tr: "Bir çikolataya tıkla. Sonra bölüp sayarız." }, // NEW
      doOther: { de: "Klick jetzt auf die andere Tafel.", tr: "Şimdi öteki çikolataya tıkla." }, // NEW
      doPick: { de: "Wähle unten: ein Drittel oder ein Viertel.", tr: "Aşağıdan seç: üçte bir mi, dörtte bir mi?" }, // NEW
      helpOpen: {
        de: "Hier sind zwei gleiche Tafeln Schokolade. Klick auf eine Tafel. Dann teile ich sie und wir zählen die Stücke.",
        tr: "Burada birbirinin aynısı iki tablet çikolata var. Bir çikolataya tıkla. Sonra onu bölerim ve parçaları sayarız.",
      }, // NEW
      helpPick: {
        de: "Schau die hellen Stücke an. Wo sind es mehr? Du entscheidest: Klick auf «Ein Drittel» oder «Ein Viertel».",
        tr: "Açık renkli parçalara bak. Hangisinde daha çok? Karar senin: «Üçte bir» ya da «Dörtte bir» düğmesine tıkla.",
      }, // NEW
    },
    juice: {
      intro: {
        de: "Mama backt einen Kuchen. Dafür soll der Krug zu drei Vierteln mit Saft gefüllt sein. Der Krug hat 4 Striche. Giess ein Glas nach dem anderen hinein und sag «Genug», wenn es stimmt.",
        tr: "Anne kek yapıyor. Sürahinin dörtte üçü meyve suyuyla dolu olmalı. Sürahide 4 çizgi var. Bardakları teker teker dök ve doğru olunca «Yeter» de.",
      }, // NEW
      doPour: { de: "Zieh ein Glas auf den Krug. Oder klick auf ein Glas.", tr: "Bir bardağı sürahiye sürükle. Ya da bir bardağa tıkla." }, // NEW
      enough: { de: "Genug", tr: "Yeter" }, // NEW
      less: { de: "Hmm, zählen wir die vollen Teile zusammen.", tr: "Hmm, dolu parçaları birlikte sayalım." }, // NEW
      lessEnd: { de: "Mama möchte 3 von 4 Teilen. Giess noch mehr Saft hinein!", tr: "Anne 4 parçadan 3'ünü istiyor. Biraz daha meyve suyu dök!" }, // NEW
      over: {
        de: "Oh, mit diesem Glas wären es vier Viertel: der ganze Krug, ein Ganzes! Das ist mehr, als Mama braucht. Darum giesse ich es gleich zurück.",
        tr: "Aa, bu bardakla dörtte dört olurdu: bütün sürahi, bir bütün! Bu, annenin istediğinden fazla. O yüzden onu hemen geri döküyorum.",
      }, // NEW: reworded, the glass now goes back at once
      right: {
        de: "Schnurr! 3 von 4 Teilen sind voll: drei Viertel. Ein Viertel bleibt leer. Mama kann backen!",
        tr: "Mır mır! 4 parçadan 3'ü dolu: dörtte üç. Dörtte biri boş kalıyor. Anne kek yapabilir!",
      }, // NEW
      glass: { de: "Ein Glas Saft, ein Viertel Krug", tr: "Bir bardak meyve suyu, sürahinin dörtte biri" }, // NEW
      doMore: { de: "Zieh noch ein Glas auf den Krug. Oder klick auf «Genug», wenn es stimmt.", tr: "Bir bardak daha sürahiye sürükle. Ya da doğruysa «Yeter» düğmesine tıkla." }, // NEW
      helpPour: {
        de: "Jedes Glas füllt den Krug bis zum nächsten Strich. Das ist ein Viertel. Zieh die Gläser auf den Krug, eins nach dem anderen. Wenn es drei Viertel sind, klick auf «Genug».",
        tr: "Her bardak sürahiyi bir sonraki çizgiye kadar doldurur. Bu, dörtte bir. Bardakları teker teker sürahiye sürükle. Dörtte üç olunca «Yeter» düğmesine tıkla.",
      }, // NEW
      jug: (n: number): Bi => ({ de: `Krug mit 4 Strichen, ${n} ${one(n, "Teil", "Teile")} voll`, tr: `4 çizgili sürahi, ${n} parçası dolu` }), // NEW
    },
  },

  // Practice
  pCompare: {
    de: "Zwei gleich lange Streifen Kuchen. Färbe oben und unten so viel, wie der Bruch daneben sagt. Klick zuerst oben auf die Teile, dann unten.",
    tr: "Aynı uzunlukta iki şerit kek. Üstte ve altta, yanındaki kesrin söylediği kadar boya. Önce üstteki parçalara, sonra alttakilere tıkla.",
  }, // NEW
  pAsk: { de: "Wo ist mehr Kuchen: oben, unten oder ist es gleich viel?", tr: "Nerede daha çok kek var: üstte mi, altta mı, yoksa ikisi aynı mı?" }, // NEW
  pTop: { de: "Oben mehr", tr: "Üstte daha çok" }, // NEW
  pBottom: { de: "Unten mehr", tr: "Altta daha çok" }, // NEW
  pSame: { de: "Gleich viel", tr: "İkisi aynı" }, // NEW
  pRight: variants([0, 1, 2], (v) => ({
    de: at(["Genau! Oben ist mehr.", "Genau! Unten ist mehr.", "Genau! Es ist gleich viel."], v),
    tr: at(["Bildin! Üstte daha çok.", "Bildin! Altta daha çok.", "Bildin! İkisi aynı miktar."], v),
  })), // NEW
  pGentle: {
    de: "Hmm, schau, wo die Farbe aufhört. Ich zeichne eine Linie. Beide Streifen sind gleich lang.",
    tr: "Hmm, rengin nerede bittiğine bak. Bir çizgi çiziyorum. İki şerit de aynı uzunlukta.",
  }, // NEW
  pEqual: {
    de: "Oben ist schon gefärbt. Der untere Streifen ist in kleinere Teile geschnitten. Färbe unten gleich viel wie oben. Klick dafür unten auf die Teile.",
    tr: "Üstteki zaten boyalı. Alttaki şerit daha küçük parçalara kesilmiş. Altta da üstteki kadar boya. Bunun için alttaki parçalara tıkla.",
  }, // NEW
  pDoTop: { de: "Klick oben auf die Teile. Färbe so viele, wie die obere Zahl im Bruch sagt.", tr: "Üstteki şeritte parçalara tıkla. Kesrin üstündeki sayı kadar parça boya." }, // NEW
  pDoBottom: { de: "Jetzt klick unten auf die Teile. Färbe so viele, wie die obere Zahl im Bruch sagt.", tr: "Şimdi alttaki şeritte parçalara tıkla. Kesrin üstündeki sayı kadar parça boya." }, // NEW
  pDoDecide: { de: "Wähle: oben mehr, unten mehr oder gleich viel.", tr: "Seç: üstte daha çok, altta daha çok, ya da ikisi aynı." }, // NEW
  pDoEqual: { de: "Klick unten auf die Teile, bis die Farbe bei der Linie aufhört.", tr: "Renk çizgide bitene kadar alttaki parçalara tıkla." }, // NEW
  pNowBottom: { de: "Oben stimmt! Jetzt klick unten auf die Teile.", tr: "Üstteki doğru! Şimdi alttaki parçalara tıkla." }, // NEW
  pTooMany: {
    de: "Hmm, das sind zu viele Teile. Klick auf das Teil, wo die Farbe aufhören soll. Dann wird der Rest wieder hell.",
    tr: "Hmm, bu kadar parça fazla. Rengin bitmesi gereken parçaya tıkla. O zaman gerisi yine açık renk olur.",
  }, // NEW
  pPastLine: {
    de: "Hmm, jetzt geht die Farbe über die Linie. Klick auf das Teil direkt vor der Linie.",
    tr: "Hmm, renk şimdi çizgiyi geçti. Çizgiden hemen önceki parçaya tıkla.",
  }, // NEW
  pHelpTop: {
    de: "Schau auf den oberen Streifen. Klick auf ein Teil, dann wird es bunt, und alle Teile davor auch. Färbe so viele Teile, wie die obere Zahl im Bruch sagt.",
    tr: "Üstteki şeride bak. Bir parçaya tıkla, o ve önündeki bütün parçalar boyanır. Kesrin üstündeki sayı kadar parça boya.",
  }, // NEW
  pHelpBottom: {
    de: "Oben ist fertig. Jetzt kommt der untere Streifen. Klick auf ein Teil, dann wird es bunt. Färbe so viele Teile, wie die obere Zahl im Bruch sagt.",
    tr: "Üstteki bitti. Şimdi alttaki şerit. Bir parçaya tıkla, boyanır. Kesrin üstündeki sayı kadar parça boya.",
  }, // NEW
  pHelpDecide: {
    de: "Schau, wo die Farbe oben aufhört und wo unten. Wo die Farbe weitergeht, ist mehr Kuchen. Du entscheidest: Klick auf eine der drei Antworten.",
    tr: "Rengin üstte ve altta nerede bittiğine bak. Renk nerede daha uzun gidiyorsa orada daha çok kek var. Karar senin: Üç cevaptan birine tıkla.",
  }, // NEW
  pHelpEqual: {
    de: "Oben ist schon gefärbt. Die gestrichelte Linie zeigt, wo die Farbe aufhört. Klick unten auf die Teile, bis die Farbe genau bis zur Linie geht.",
    tr: "Üstteki zaten boyalı. Kesikli çizgi, rengin nerede bittiğini gösteriyor. Alttaki parçalara tıkla, renk tam çizgiye kadar gelsin.",
  }, // NEW
  pEqualRight: variants(
    EQUAL_TASKS.map(([a, b, d]) => equalKey(a, b, d)),
    (v) => {
      const [a, b, d] = [v % 10, Math.floor(v / 10) % 10, Math.floor(v / 100)];
      const fa = frac(a, b);
      const fc = frac((a * d) / b, d);
      return {
        de: `Genau gleich viel! ${cap(fc.de)} ist gleich viel wie ${fa.de}. Verschiedene Schnitte, gleich viel Kuchen.`,
        tr: `Tam aynı! ${cap(fc.tr)}, ${fa.tr} ile aynı miktar. Farklı kesimler, aynı miktarda kek.`,
      };
    },
  ), // NEW
  pEqualHint: { de: "Die Linie zeigt, wo oben die Farbe aufhört.", tr: "Çizgi, üstte rengin nerede bittiğini gösteriyor." }, // NEW
  pMore: { de: "Noch eine Runde? Klick auf «Nochmal». Oder auf «Steiler», das ist schwerer.", tr: "Bir tur daha ister misin? «Bir daha» düğmesine tıkla. Ya da «Daha zor» düğmesine tıkla, o zaman zorlaşır." }, // NEW
  top: { de: "Oben", tr: "Üstte" }, // NEW
  bottom: { de: "Unten", tr: "Altta" }, // NEW
};
