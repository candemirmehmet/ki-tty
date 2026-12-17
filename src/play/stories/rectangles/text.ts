// Story: Papa's terrace. Square stones laid in rows of every length: the terraces are the pairs of row
// lengths that go up (12 gives 1 x 12, 2 x 6, 3 x 4); after the square every new try is a turned copy; some
// numbers make only the one long row (single-row numbers, the prime numbers). No line here comes from
// reviewed module text; every line is a NEW draft for the owner (ADR-0015). Turkish "bir sıralık sayı"
// (Einreiher, chosen to avoid "tek" = odd), "Sıra tabelası", "plan defteri", "elek", idea4 "yalnız kalan bir
// kart" (meant: a lonely card, not "only one card"): [CHECK] native.
import type { Bi } from "../../kit/index.ts";
import { count, sein, trCase } from "../../kit/numbers.ts";
import { variants } from "../../kit/pieces.ts";
import { cardsOf, lengthsOf } from "./logic.ts";

const STEIN = { de: ["Stein", "Steine"], tr: "taş" } as const;
const REIHE = { de: ["Reihe", "Reihen"], tr: "sıra" } as const;
const LAENGE = { de: ["Reihenlänge", "Reihenlängen"], tr: "sıra uzunluğu" } as const;

/** The stop tick S of every board with a flag: practice 11 to 40, sacks 16 to 50, the story's 36. */
const STOPS = [3, 4, 5, 6, 7];
/** Primes that can be a sieve with a standing multiple: 2 to 13 up to 30, 17 to 23 up to 50. */
const SIEVES = [2, 3, 5, 7, 11, 13, 17, 19, 23];
/** The three examples: Mama's 18, Opa's 24, Oma's 16. */
const EXAMPLE_NS = [18, 24, 16];
const pairList = (n: number, by: string) => cardsOf(n).map(([a, b]) => `${a} ${by} ${b}`).join(", ");

export const T = {
  title: { de: "Papas Terrasse", tr: "Babanın terası" }, // NEW
  intro: {
    de: "Miau! Papa baut eine Terrasse aus quadratischen Steinen. Sie soll ein Rechteck sein: jede Reihe gleich lang, jeder Stein im Rahmen. Heute hat er 12 Steine. Welche Terrassen kann er legen?", // num-ok: fixed 12
    tr: "Miyav! Baba kare taşlardan bir teras yapıyor. Teras bir dikdörtgen olmalı: her sıra aynı uzunlukta, her taş çerçevenin içinde. Bugün 12 taşı var. Hangi terasları yapabilir?",
  }, // NEW
  helpIntro: {
    de: "Heute legen wir Steine in Reihen. Klick auf Los geht's, dann fangen wir an.",
    tr: "Bugün taşları sıralara diziyoruz. Hadi başlayalım'a tıkla, sonra başlıyoruz.",
  }, // NEW

  // Labels of the board.
  markerLabel: { de: "Reihe", tr: "Sıra" }, // NEW
  flagLabel: { de: "Fertig", tr: "Bitti" }, // NEW
  bookLabel: { de: "Papas Planbuch", tr: "Babanın plan defteri" }, // NEW
  pageLabel: { de: "Leeres Blatt", tr: "Boş sayfa" }, // NEW
  pathLabel: { de: "Papas Weg", tr: "Babanın yolu" }, // NEW: aria of the hunt's path, not in the script
  tickAria: (L: number): Bi => ({ de: `Reihenlänge ${L}`, tr: `Sıra uzunluğu ${L}` }), // NEW num-ok: a label number
  stonesAria: (n: number, r: number, L: number, x: number): Bi => ({
    de: `${count(n, STEIN).de}: ${count(r, REIHE).de} mit je ${L}${x > 0 ? `, ${x} draussen` : ""}`, // num-ok: L and x stand as counts after the noun
    tr: `${n} taş: ${r} sıra, her sırada ${L}${x > 0 ? `, ${x} taş dışarıda` : ""}`,
  }), // NEW
  stonesCount: (n: number): Bi => count(n, STEIN), // NEW
  cardAria: (a: number, b: number): Bi => ({ de: `Karte ${a} mal ${b}`, tr: `${a} çarpı ${b} kartı` }), // NEW num-ok: a factor pair

  // The slow way: 12 stones.
  twelve: {
    de: "Die 12 Steine liegen als langer Weg. Das ist schon eine Terrasse: 1 mal 12. Sie ist die erste Karte in Papas Planbuch. Zieh jetzt das Schild Reihe auf eine Zahl am Lineal. Dann legen sich die Steine in Reihen, jede so lang wie die Zahl.", // num-ok: fixed numbers
    tr: "12 taş uzun bir yol gibi duruyor. Bu da bir teras: 1 çarpı 12. Babanın plan defterindeki ilk kart bu. Şimdi Sıra tabelasını cetveldeki bir sayıya sürükle. Taşlar o sayı kadar uzun sıralara dizilir.",
  }, // NEW
  hintTest: { de: "Zieh das Schild Reihe auf eine Zahl am Lineal.", tr: "Sıra tabelasını cetveldeki bir sayıya sürükle." }, // NEW
  helpTest: {
    de: "Oben rechts liegt das Schild Reihe. Zieh es auf eine Zahl am Lineal, oder tipp zuerst das Schild und dann die Zahl an. Probier so jede Zahl.",
    tr: "Sağ üstte Sıra tabelası duruyor. Onu cetveldeki bir sayıya sürükle ya da önce tabelaya, sonra sayıya dokun. Böylece her sayıyı dene.",
  }, // NEW
  // The board shows the rows, the stones outside and the cards, so these lines say no number.
  fits: {
    de: "Alles passt: Die Reihen sind gleich lang, jeder Stein im Rahmen. Zieh die Terrasse in Papas Planbuch.",
    tr: "Hepsi sığdı: Sıralar eşit uzunlukta, her taş çerçevenin içinde. Terası babanın plan defterine sürükle.",
  }, // NEW
  hintFile: { de: "Zieh die Terrasse ins Planbuch.", tr: "Terası plan defterine sürükle." }, // NEW
  helpFile: {
    de: "Die Steine liegen als Rechteck im Rahmen. Zieh das ganze Rechteck ins Planbuch: auf das leere Blatt, wenn die Form neu ist, oder auf die Karte mit derselben Form.",
    tr: "Taşlar çerçevenin içinde dikdörtgen olarak duruyor. Bütün dikdörtgeni plan defterine sürükle: Şekil yeniyse boş sayfaya, aynı şekil defterde varsa o karta.",
  }, // NEW
  newCard: { de: "Eine neue Karte für das Planbuch!", tr: "Plan defterine yeni bir kart!" }, // NEW
  twinFirst: { de: "Dieselbe Terrasse, nur gedreht! Sie kommt auf dieselbe Karte.", tr: "Aynı teras, sadece döndürülmüş! O da aynı karta gider." }, // NEW
  twinKnown: { de: "Diese Form ist schon im Buch, nur gedreht.", tr: "Bu şekil defterde zaten var, sadece döndürülmüş." }, // NEW
  twinSack: { de: "Diese Form liegt schon beim Sack, nur gedreht.", tr: "Bu şekil çuvalda zaten var, sadece döndürülmüş." }, // NEW: steep C, no book
  toNewButTwin: {
    de: "Schau die Karte an, die leuchtet. Es ist dieselbe Form, vielleicht gedreht. Leg die Terrasse auf diese Karte.",
    tr: "Parlayan karta bak. Aynı şekil, belki döndürülmüş. Terası bu karta koy.",
  }, // NEW
  toCardButNew: { de: "Diese Terrasse hat eine neue Form. Leg sie auf das leere Blatt.", tr: "Bu terasın şekli yeni. Onu boş sayfaya koy." }, // NEW
  toWrongTwin: { de: "Diese Form gehört zu der Karte, die leuchtet. Schau sie an.", tr: "Bu şekil parlayan karta ait. Ona bak." }, // NEW
  left: { de: "Hier bleiben Steine draussen. Probier eine andere Zahl.", tr: "Burada dışarıda taş kalıyor. Başka bir sayı dene." }, // NEW
  tested: { de: "Diese Zahl hast du schon probiert. Nimm eine neue.", tr: "Bu sayıyı zaten denedin. Yeni bir sayı seç." }, // NEW
  fileFirst: { de: "Zieh zuerst die Terrasse ins Planbuch.", tr: "Önce terası plan defterine sürükle." }, // NEW
  twelveDone: {
    de: "Alle Zahlen probiert! 3 Karten: 1 mal 12, 2 mal 6 und 3 mal 4. Schau dein Lineal an: Wo kam eine neue Karte, wo eine gedrehte?", // num-ok: fixed numbers
    tr: "Bütün sayıları denedin! 3 kart: 1 çarpı 12, 2 çarpı 6 ve 3 çarpı 4. Cetveline bak: Nerede yeni bir kart geldi, nerede döndürülmüş bir kart?",
  }, // NEW
  hintNext: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
  helpNext: { de: "Diese Aufgabe ist fertig. Klick unten auf Weiter.", tr: "Bu görev bitti. Aşağıdaki Devam'a tıkla." }, // NEW

  // 13 stones.
  thirteen: {
    de: "Papa holt noch einen Stein. Jetzt sind es 13. Mehr Steine, mehr Terrassen? Probier wieder jede Zahl am Lineal.", // num-ok: fixed 13
    tr: "Baba bir taş daha getiriyor. Şimdi 13 taş var. Daha çok taş, daha çok teras mı? Yine cetveldeki her sayıyı dene.",
  }, // NEW
  thirteenDone: {
    de: "Bei jeder Zahl bleiben Steine draussen. 13 Steine liegen nur als lange Reihe. So eine Zahl nennen wir einen Einreiher.", // num-ok: fixed 13
    tr: "Her sayıda dışarıda taş kalıyor. 13 taş sadece uzun bir sıra olur. Böyle bir sayıya bir sıralık sayı diyelim.",
  }, // NEW

  // KI-tty's claim: the single-row numbers are the odd numbers.
  claim: {
    de: "Ich hab es: Die Einreiher sind einfach die ungeraden Zahlen! 13 ist ungerade. Jede ungerade Zahl gibt nur die lange Reihe.", // neg-ok: KI-tty's one confident wrong claim; num-ok: fixed 13
    tr: "Buldum: Bir sıralık sayılar, tek sayılar! 13 tek sayı. Her tek sayı sadece uzun bir sıra olur.",
  }, // NEW
  claimNine: {
    de: "Papa hat 9 Steine. 9 ist ungerade. Prüf meine Regel: Probier die Zahlen am Lineal.", // num-ok: fixed 9
    tr: "Babanın 9 taşı var. 9 tek sayı. Kuralımı kontrol et: Cetveldeki sayıları dene.",
  }, // NEW
  helpClaim: {
    de: "Ich sage: Ungerade Zahlen geben nur die lange Reihe. Zieh das Schild Reihe auf die Zahlen am Lineal. Findest du eine andere Terrasse, zieh sie ins Planbuch.", // neg-ok: restates the claim she judges
    tr: "Bence tek sayılar sadece uzun bir sıra olur. Sıra tabelasını cetveldeki sayılara sürükle. Başka bir teras bulursan onu plan defterine sürükle.",
  }, // NEW
  nineFound: {
    de: "Oh! 9 Steine liegen als Quadrat: 3 Reihen mit je 3. Das ist bestimmt eine Ausnahme.", // num-ok: fixed numbers
    tr: "Aa! 9 taş bir kare oluyor: 3 sıra, her sırada 3 taş. Bu kesin bir istisna.",
  }, // NEW
  claimFifteen: { de: "Papa legt 15 Steine hin. 15 ist auch ungerade. Prüf die 15.", tr: "Baba 15 taş koyuyor. 15 de tek sayı. 15'i kontrol et." }, // NEW num-ok: fixed 15
  fifteenFound: { de: "15 Steine als 3 mal 5. Schon wieder eine Terrasse!", tr: "15 taş, 3 çarpı 5. Yine bir teras!" }, // NEW num-ok: fixed numbers

  // WHY.
  whyAsk: { de: "Stimmt meine Regel? Wähl einen Grund.", tr: "Kuralım doğru mu? Bir sebep seç." }, // NEW
  whyRight: {
    de: "9 und 15 sind ungerade und liegen trotzdem als Rechteck: 3 mal 3 und 3 mal 5.", // num-ok: fixed numbers
    tr: "9 ve 15 tek sayı, yine de dikdörtgen olurlar: 3 çarpı 3 ve 3 çarpı 5.",
  }, // NEW
  whyConfirm: { de: "13 ist ungerade und ein Einreiher. Also stimmt die Regel.", tr: "13 tek sayı ve bir sıralık. Demek ki kural doğru." }, // NEW neg-ok: wrong reason card; num-ok: fixed 13
  whySock: {
    de: "Bei ungeraden Zahlen bleibt immer ein Stein allein. Darum gibt es nur die lange Reihe.", // neg-ok: wrong reason card
    tr: "Tek sayılarda hep bir taş yalnız kalır. Bu yüzden sadece uzun bir sıra olur.",
  }, // NEW
  hintWhy: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru sebebe tıkla." }, // NEW
  helpWhy: {
    de: "Oben liegen 9 Steine als 3 mal 3 und 15 Steine als 3 mal 5. Lies die drei Gründe und klick auf den Grund, der zu den Steinen passt.", // num-ok: fixed numbers
    tr: "Yukarıda 9 taş 3 çarpı 3, 15 taş da 3 çarpı 5 olarak duruyor. Üç sebebi oku ve taşlara uyan sebebe tıkla.",
  }, // NEW
  gentleConfirm: {
    de: "Für 13 passt die Regel, das stimmt. Eine Regel muss aber für jede ungerade Zahl passen. Zähl die 9 Steine in Dreierreihen mit mir. Dann wähl noch einmal.", // num-ok: fixed numbers
    tr: "13 için kural uyuyor, bu doğru. Ama bir kural her tek sayıya uymalı. 9 taşı benimle üçer üçer say. Sonra yeniden seç.",
  }, // NEW
  gentleSock: {
    de: "In Reihen mit 2 bleibt bei 9 ein Stein allein, das stimmt. In Reihen mit 3 geht 9 auf. Zähl mit mir. Dann wähl noch einmal.", // num-ok: fixed numbers
    tr: "Sıralarda 2 taş olunca 9'da bir taş yalnız kalır, bu doğru. Sıralarda 3 taş olunca 9 tam sığar. Benimle say. Sonra yeniden seç.",
  }, // NEW
  whyYes: {
    de: "Schnurr! Du hast recht, ich habe mich geirrt: 9 und 15 sind ungerade und trotzdem Terrassen. Und 2 Steine liegen nur als lange Reihe, obwohl 2 gerade ist.", // num-ok: fixed numbers
    tr: "Mır mır! Haklısın, yanılmışım: 9 ve 15 tek sayı, ama yine de teras olurlar. 2 taş ise çift olduğu hâlde sadece uzun bir sıra olur.",
  }, // NEW

  // 36 stones and the flag.
  thirtysix: {
    de: "Papa will eine grosse Terrasse aus 36 Steinen. Das sind viele Zahlen zum Probieren. Fang vorne am Lineal an.", // num-ok: fixed 36
    tr: "Baba 36 taştan büyük bir teras istiyor. Denenecek çok sayı var. Cetvelin başından başla.",
  }, // NEW
  flagOffer: {
    de: "Papa hat eine Fahne: Fertig. Steck sie auf die Zahl, bei der du sicher bist: Danach findet Papa nur noch Karten, die schon im Buch sind.",
    tr: "Babanın bir bayrağı var: Bitti. Onu emin olduğun sayıya tak: Ondan sonra baba sadece defterde zaten olan kartları bulur.",
  }, // NEW
  hintFlag: { de: "Probier die Zahlen von vorne. Steck dann die Fahne ein.", tr: "Sayıları baştan dene. Sonra bayrağı tak." }, // NEW
  helpFlag: {
    de: "Zieh das Schild Reihe auf die nächste Zahl am Lineal und leg jede Terrasse ins Planbuch. Die Fahne Fertig steckst du auf die Zahl, nach der nur noch Karten kommen, die schon im Buch sind.",
    tr: "Sıra tabelasını cetveldeki bir sonraki sayıya sürükle ve her terası plan defterine koy. Bitti bayrağını, ondan sonra sadece defterdeki kartların geleceği sayıya tak.",
  }, // NEW
  // The ruler marks the tested ticks and the flag: these lines name a tick only where S is the teaching.
  flagGap: { de: "Probier zuerst die Zahlen davor. Dann steck die Fahne ein.", tr: "Önce ondan önceki sayıları dene. Sonra bayrağı tak." }, // NEW
  flagEarly: { de: "Die Fahne steckt. Papa prüft die Zahlen danach.", tr: "Bayrak takıldı. Baba ondan sonraki sayıları kontrol ediyor." }, // NEW
  flagNew: {
    de: "Papa findet eine neue Karte! Zieh sie ins Planbuch. Die Fahne ist zurück: Steck sie später ein.",
    tr: "Baba yeni bir kart buldu! Onu plan defterine sürükle. Bayrak geri döndü: Onu sonra tak.",
  }, // NEW
  flagMore: {
    de: "Papa hat weiter probiert. Die Fahne ist zurück. Denk an das Quadrat: Ab welcher Zahl bist du sicher?",
    tr: "Baba denemeye devam etti. Bayrak geri döndü. Kareyi düşün: Hangi sayıda emin olursun?",
  }, // NEW
  // S x S still fits, (S + 1) x (S + 1) needs more stones: the stone count is on the counter.
  flagSafe: variants(STOPS, (S) => ({
    de: `Papa hat die ${S} probiert. Jetzt bist du sicher: ${S} mal ${S} ist ${S * S}: Dieses Quadrat kann Papa legen. ${S + 1} mal ${S + 1} ist ${(S + 1) * (S + 1)}: Dafür braucht er mehr Steine, als er hat. Steck die Fahne wieder ein.`, // num-ok: products
    tr: `Baba ${S} sayısını denedi. Artık eminsin: ${S} çarpı ${S}, ${S * S} eder: Baba bu kareyi yapabilir. ${S + 1} çarpı ${S + 1}, ${(S + 1) * (S + 1)} eder: Bunun için elindekinden daha çok taş gerekir. Bayrağı yeniden tak.`,
  })), // NEW
  flagReady: variants(STOPS, (S) => ({
    de: `Die ${S} hast du schon probiert: ${S} mal ${S} ist ${S * S}: Dieses Quadrat kann Papa legen. ${S + 1} mal ${S + 1} ist ${(S + 1) * (S + 1)}: Dafür braucht er mehr Steine, als er hat. Steck die Fahne auf die ${S}.`, // num-ok: products
    tr: `${S} sayısını zaten denedin: ${S} çarpı ${S}, ${S * S} eder: Baba bu kareyi yapabilir. ${S + 1} çarpı ${S + 1}, ${(S + 1) * (S + 1)} eder: Bunun için elindekinden daha çok taş gerekir. Bayrağı ${trCase(S, "dat")} tak.`,
  })), // NEW: early flag when she already tested every tick up to S herself, no show
  flagOkCheck: { de: "Die Fahne steckt. Papa prüft zur Sicherheit den Rest.", tr: "Bayrak takıldı. Baba emin olmak için gerisini kontrol ediyor." }, // NEW
  flagOk: { de: "Die Fahne steckt. Danach kommen nur Karten, die schon im Buch sind.", tr: "Bayrak takıldı. Ondan sonra sadece defterdeki kartlar gelir." }, // NEW
  flagOkSack: { de: "Die Fahne steckt. Danach kommen nur Karten, die schon beim Sack liegen.", tr: "Bayrak takıldı. Ondan sonra sadece çuvaldaki kartlar gelir." }, // NEW: steep C, no book
  flagLate: variants(STOPS, (S) => ({
    de: `Schon bei der ${S} warst du sicher: ${S} mal ${S} ist ${S * S}. ${S + 1} mal ${S + 1} ist ${(S + 1) * (S + 1)}, das sind mehr Steine, als Papa hat. Die Zahlen nach der ${S} darfst du überspringen.`, // num-ok: products
    tr: `${trCase(S, "loc")} zaten emin olabilirdin: ${S} çarpı ${S}, ${S * S} eder. ${S + 1} çarpı ${S + 1}, ${(S + 1) * (S + 1)} eder, bu babanın taşlarından fazla. ${trCase(S, "abl")} sonraki sayıları atlayabilirsin.`,
  })), // NEW
  // The story's 36 only (S = 6), after Papa's check show over the ticks she left open.
  papaDoneSaved: {
    de: "Papa hat die übrigen Zahlen probiert: Jede Karte war schon im Buch, oder es blieben Steine draussen. Die Fahne hat dir die Hälfte der Arbeit gespart.",
    tr: "Baba kalan sayıları denedi: Her kart zaten defterdeydi ya da dışarıda taş kaldı. Bayrak sayesinde denemelerin yarısı yetti.",
  }, // NEW
  papaDone: {
    de: "Papa hat die übrigen Zahlen probiert: Jede Karte war schon im Buch, oder es blieben Steine draussen. Schon nach der 6 kommen nur Karten, die im Buch sind.", // num-ok: the story's stop tick
    tr: "Baba kalan sayıları denedi: Her kart zaten defterdeydi ya da dışarıda taş kaldı. 6'dan sonra sadece defterdeki kartlar gelir.",
  }, // NEW
  lonelyAsk: {
    de: "Die Karte 4 mal 9 hat zwei Reihenlängen: die 4 und die 9. Wie viele Reihenlängen gehen bei 36 Steinen auf? Schau alle Karten an.", // num-ok: fixed numbers
    tr: "4 çarpı 9 kartının iki sıra uzunluğu var: 4 ve 9. 36 taşta kaç sıra uzunluğu tam sığar? Bütün kartlara bak.",
  }, // NEW
  hintPick: { de: "Wähl eine Zahl.", tr: "Bir sayı seç." }, // NEW
  helpLonely: {
    de: "Im Planbuch liegen 5 Karten. Schau jede Karte an und zähl ihre Reihenlängen. Jede Länge zählt einmal. Dann klick auf eine Zahl.", // num-ok: fixed 5
    tr: "Plan defterinde 5 kart var. Her karta bak ve sıra uzunluklarını say. Her uzunluk bir kez sayılır. Sonra bir sayıya tıkla.",
  }, // NEW
  lonely9: {
    de: "Genau 9: 1, 2, 3, 4, 6, 9, 12, 18 und 36. Die Karte 6 mal 6 bringt nur eine Länge mit, die 6. Sie ist die einsame Karte.", // num-ok: fixed numbers
    tr: "Evet, 9: 1, 2, 3, 4, 6, 9, 12, 18 ve 36. 6 çarpı 6 kartı sadece bir uzunluk getiriyor: 6. O, yalnız kart.",
  }, // NEW
  lonely10: {
    de: "5 Karten, jede mit zwei Längen, das gibt 10. Schau die Karte 6 mal 6 genau an: Wie viele verschiedene Längen hat sie?", // num-ok: fixed numbers
    tr: "5 kart, her birinde iki uzunluk, 10 eder. 6 çarpı 6 kartına iyi bak: Kaç farklı uzunluğu var?",
  }, // NEW
  lonely5: {
    de: "5 Karten liegen im Buch, das stimmt. Gefragt sind die Reihenlängen: Auf jeder Karte stehen Längen. Zähl sie.", // num-ok: fixed 5
    tr: "Defterde 5 kart var, bu doğru. Sorulan sıra uzunlukları: Her kartta uzunluklar yazıyor. Onları say.",
  }, // NEW

  // The idea and what it is good for.
  idea1: {
    de: "Das hast du entdeckt: Jede Terrasse ist ein Paar von Reihenlängen. 12 Steine: 1 und 12, 2 und 6, 3 und 4.", // num-ok: fixed numbers
    tr: "Bunu sen keşfettin: Her teras bir çift sıra uzunluğudur. 12 taş: 1 ve 12, 2 ve 6, 3 ve 4.",
  }, // NEW
  idea2: {
    de: "Du musst nur bis zum Quadrat probieren: Bei 36 ist das 6 mal 6, danach kommen nur gedrehte Karten. Bei 30 reicht die 5, denn 6 mal 6 ist schon mehr als 30.", // num-ok: fixed numbers
    tr: "Sadece kareye kadar denemen yeter: 36'da bu 6 çarpı 6, ondan sonra sadece döndürülmüş kartlar gelir. 30'da 5 yeter, çünkü 6 çarpı 6 zaten 30'dan fazla.",
  }, // NEW
  idea3: {
    de: "Die Reihenlängen, die aufgehen, heissen Teiler. Einreiher wie 13 heissen Primzahlen.", // num-ok: fixed 13
    tr: "Tam sığan sıra uzunluklarına bölen denir. 13 gibi bir sıralık sayılara asal sayı denir.",
  }, // NEW
  idea4: {
    de: "Nur Quadratzahlen wie 9, 16 und 36 haben eine einsame Karte. Darum haben sie eine ungerade Anzahl Reihenlängen.", // num-ok: fixed numbers
    tr: "Sadece 9, 16 ve 36 gibi kare sayıların yalnız kalan bir kartı vardır, 36'da 6 çarpı 6 gibi. Bu yüzden onların sıra uzunluğu sayısı tektir.",
  }, // NEW
  useful: {
    de: "Das hilft im Leben: Stühle in gleich langen Reihen, Fotos an der Wand, Gipfeli auf dem Blech. Mit 12 Dingen geht vieles, mit 13 nur eine lange Reihe.", // num-ok: fixed numbers
    tr: "Bu hayatta da işe yarar: Eşit uzunlukta sandalye sıraları, duvardaki fotoğraflar, tepsideki poğaçalar. 12 şeyle çok şekil olur, 13 şeyle sadece uzun bir sıra.",
  }, // NEW
  hintIdea: { de: "Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpIdea: {
    de: "Du kennst jetzt den Trick: Paare von Reihenlängen, und probieren nur bis zum Quadrat. Klick auf Noch ein Beispiel, dann rechnen wir mit Mama, Opa und Oma. Oder klick auf Jetzt üben.",
    tr: "Artık numarayı biliyorsun: sıra uzunluğu çiftleri ve sadece kareye kadar denemek. Bir örnek daha'ya tıkla, anneyle, dedeyle ve babaanneyle hesaplayalım. Ya da Şimdi dene'ye tıkla.",
  }, // NEW

  // Examples.
  exMore: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  exMama: {
    de: "Mama legt 18 Gipfeli auf ein Blech, in gleich lange Reihen. Wie viele Reihenlängen gehen auf?", // num-ok: fixed 18
    tr: "Anne 18 poğaçayı tepsiye eşit uzunlukta sıralar hâlinde diziyor. Kaç sıra uzunluğu tam sığar?",
  }, // NEW
  exOpa: {
    de: "Opa stellt für ein Fest 24 Stühle in gleich lange Reihen. Wie viele Reihenlängen gehen auf?", // num-ok: fixed 24
    tr: "Dede bir kutlama için 24 sandalyeyi eşit uzunlukta sıralara diziyor. Kaç sıra uzunluğu tam sığar?",
  }, // NEW
  exOma: {
    de: "Oma hängt 16 Fotos als Rechteck an die Wand. Wie viele Reihenlängen gehen auf?", // num-ok: fixed 16
    tr: "Babaanne 16 fotoğrafı duvara dikdörtgen şeklinde asıyor. Kaç sıra uzunluğu tam sığar?",
  }, // NEW
  exHelp: {
    de: "Denk an Papas Planbuch: Probier die Reihenlängen bis zum Quadrat, jede Karte bringt ihre Längen mit. Klick dann auf eine Zahl.",
    tr: "Babanın plan defterini düşün: Sıra uzunluklarını kareye kadar dene, her kart kendi uzunluklarını getirir. Sonra bir sayıya tıkla.",
  }, // NEW
  exCards: variants(EXAMPLE_NS, (n) => ({
    de: `Hier sind die Karten: ${pairList(n, "mal")}. Zähl die Längen darauf, jede einmal.`,
    tr: `İşte kartlar: ${pairList(n, "çarpı")}. Üzerlerindeki uzunlukları say, her birini bir kez.`,
  })), // NEW
  /** Oma's 16 when she counted the square card twice. */
  exCardsLonely: variants([16], (n) => {
    const r = Math.sqrt(n);
    return {
      de: `Hier sind die Karten: ${pairList(n, "mal")}. Zähl die Längen darauf, jede einmal. Die Karte ${r} mal ${r} bringt nur eine Länge.`,
      tr: `İşte kartlar: ${pairList(n, "çarpı")}. Üzerlerindeki uzunlukları say, her birini bir kez. ${r} çarpı ${r} kartı sadece bir uzunluk getirir.`,
    };
  }), // NEW
  exRight: variants(EXAMPLE_NS, (n) => {
    const lens = lengthsOf(n);
    return {
      de: `Genau: ${lens.join(", ")}. Das ${sein(lens.length)} ${count(lens.length, LAENGE).de}.`,
      tr: `Evet: ${lens.join(", ")}. Toplam ${lens.length} sıra uzunluğu.`,
    };
  }), // NEW
  helpExDone: { de: "Fertig, gut gemacht! Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bitti, aferin! Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  hintPractise: { de: "Klick auf Jetzt üben.", tr: "Şimdi dene'ye tıkla." }, // NEW: hint after the last example, not in the script
  helpExDoneLast: { de: "Fertig, gut gemacht! Jetzt kannst du üben. Klick auf Jetzt üben.", tr: "Bitti, aferin! Şimdi alıştırma yapabilirsin. Şimdi dene'ye tıkla." }, // NEW

  // Practice, normal.
  pScene: {
    de: "Schau, wie viele Steine Papa jetzt hat. Probier die Zahlen am Lineal, leg jede Terrasse ins Planbuch und steck die Fahne ein.",
    tr: "Bak, babanın şimdi kaç taşı var. Cetveldeki sayıları dene, her terası plan defterine koy ve bayrağı tak.",
  }, // NEW
  pDoneSingle: { de: "Diese Zahl ist ein Einreiher: nur die lange Reihe. Alle Terrassen sind gefunden.", tr: "Bu sayı bir sıralık sayı: sadece uzun sıra. Bütün teraslar bulundu." }, // NEW
  pDone: { de: "Schau ins Planbuch: Alle Terrassen sind gefunden.", tr: "Plan defterine bak: Bütün teraslar bulundu." }, // NEW
  pNextDo: { de: "Noch eine Runde? Klick auf Nochmal. Oder klick auf Steiler.", tr: "Bir tur daha? Bir daha'ya tıkla. Ya da Daha zor'a tıkla." }, // NEW
  helpPDone: { de: "Fertig, gut gemacht! Klick auf Nochmal. Oder probier Steiler.", tr: "Bitti, aferin! Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW

  // Steep A: the sieve.
  sieveIntro: {
    de: "Papas Zahlenkarten von 2 bis 30. Wir suchen alle Einreiher. Tipp eine Karte, sie wird ein Sieb. Dann tippst du jede Zahl, die in Reihen mit dieser Länge aufgeht: Sie fällt heraus.", // num-ok: fixed range
    tr: "Babanın 2'den 30'a kadar sayı kartları. Bütün bir sıralık sayıları arıyoruz. Bir karta dokun, o bir elek olur. Sonra o uzunluktaki sıralara tam sığan her sayıya dokun: O kart düşer.",
  }, // NEW
  hintSieve: { de: "Tipp ein Sieb, dann seine Zahlen.", tr: "Bir eleğe dokun, sonra onun sayılarına." }, // NEW
  helpSieve: {
    de: "Tipp die kleinste Karte, die noch steht: Sie wird ein Sieb. Dann zähl in ihren Schritten weiter und tipp jede Zahl, die du triffst. Wenn du sicher bist, dass nur Einreiher stehen, klick auf Fertig.",
    tr: "Hâlâ duran en küçük karta dokun: O bir elek olur. Sonra onun adımlarıyla say ve denk geldiğin her sayıya dokun. Sadece bir sıralık sayıların kaldığından emin olunca Bitti'ye tıkla.",
  }, // NEW
  // The steps of p, not the cards still standing: the line stays one recording per sieve.
  sieveChosen: variants(SIEVES, (p) => {
    const de = p > 13 ? `${2 * p}` : `${2 * p}, ${3 * p} und so weiter`;
    const tr = p > 13 ? `${2 * p}` : `${2 * p}, ${3 * p} ve devamı`;
    return {
      de: `Sieb ${p}: Die ${p} bleibt stehen. Tipp jetzt jede Zahl, die in Reihen mit ${p} aufgeht. Zähl in Schritten von ${p}: ${de}.`, // num-ok: card numbers
      tr: `${p} eleği: ${p} yerinde kalır. Şimdi her sırada ${p} taş olunca tam sığan her sayıya dokun. ${p} ekleyerek say: ${tr}.`,
    };
  }), // NEW
  sieveOff: variants(SIEVES, (p) => ({
    de: `Bei dieser Zahl bleiben in Reihen mit ${p} Steine übrig. Zähl in Schritten von ${p}: ${p}, ${2 * p}, ${3 * p} und so weiter.`, // num-ok: card numbers
    tr: `Bu sayıyı ${p} taşlık sıralara dizince taş artıyor. ${p} ekleyerek say: ${p}, ${2 * p}, ${3 * p} ve devamı.`,
  })), // NEW
  sieveFallen: { de: "Die ist schon herausgefallen.", tr: "Bu kart zaten düştü." }, // NEW
  sieveRowDone: {
    de: "Alle Zahlen von diesem Sieb sind draussen. Tipp die nächste Karte, die ein Sieb sein soll. Oder klick auf Fertig, wenn du sicher bist.",
    tr: "Bu eleğin bütün sayıları düştü. Elek olacak bir sonraki karta dokun. Ya da eminsen Bitti'ye tıkla.",
  }, // NEW
  sieveComposite: { de: "Diese Zahl steht noch. Probier zuerst eine kleinere Karte als Sieb.", tr: "Bu sayı hâlâ duruyor. Elek olarak önce daha küçük bir kart dene." }, // NEW
  sieveNothing: {
    de: "Alle Zahlen von diesem Sieb sind schon draussen. Die kleineren Siebe haben die Arbeit gemacht.",
    tr: "Bu eleğin sayıları zaten düşmüş. Küçük elekler bu işi yapmış.",
  }, // NEW
  sieveAlone: {
    de: "In Schritten von dieser Zahl kommt die nächste erst nach Papas letzter Karte. Diese Zahl bleibt einfach stehen.",
    tr: "Bu sayıyla adım adım sayınca, bir sonraki sayı babanın son kartından sonra gelir. Bu sayı yerinde kalır.",
  }, // NEW: a prime with no multiple on the board (17 up to 30)
  sieveEarly: { de: "Es steht noch eine Zahl, die ein Rechteck gibt. Siebe weiter.", tr: "Hâlâ dikdörtgen olan bir sayı duruyor. Elemeye devam et." }, // NEW
  sieveDone30: {
    de: "Stehen geblieben sind 2, 3, 5, 7, 11, 13, 17, 19, 23 und 29: alle Einreiher bis 30. Deine Siebe haben einen Ring.", // num-ok: fixed numbers
    tr: "Ayakta kalanlar 2, 3, 5, 7, 11, 13, 17, 19, 23 ve 29: 30'a kadarki bütün bir sıralık sayılar. Eleklerinin halkası var.",
  }, // NEW
  sieve50Intro: {
    de: "Papas Karten gehen jetzt bis 50. Die Karten bis 30 sind schon gesiebt, die Siebe 2, 3 und 5 haben einen Ring. Tipp ein Sieb noch einmal und dann seine neuen Zahlen. Brauchst du diesmal die 7?", // num-ok: fixed numbers
    tr: "Babanın kartları artık 50'ye kadar gidiyor. 30'a kadarki kartlar zaten elendi, 2, 3 ve 5 eleklerinin halkası var. Bir eleğe yeniden dokun, sonra onun yeni sayılarına. Bu sefer 7 gerekli mi?",
  }, // NEW
  sieveDone50: {
    de: "Bis 50 kommen 31, 37, 41, 43 und 47 dazu. Und diesmal war die 7 nötig: 7 mal 7 ist 49.", // num-ok: fixed numbers
    tr: "50'ye kadar 31, 37, 41, 43 ve 47 ekleniyor. Bu sefer 7 de gerekliydi: 7 çarpı 7, 49 eder.",
  }, // NEW

  // Steep B: the hunt.
  huntIntro: {
    de: "Papa sucht Einreiher zwischen 20 und 30. Bis 30 genügen die Längen 2, 3, 4 und 5: 6 Reihen mit je 6 sind schon 36. Zieh eine Zahlenkarte auf den Weg und probier.", // num-ok: fixed numbers
    tr: "Baba 20 ile 30 arasında bir sıralık sayılar arıyor. 30'a kadar 2, 3, 4 ve 5 uzunlukları yeter: 6 sıra, her sırada 6 taş zaten 36 eder. Bir sayı kartını yola sürükle ve dene.",
  }, // NEW
  hintHunt: { de: "Zieh eine Karte auf den Weg, probier, dann in einen Korb.", tr: "Bir kartı yola sürükle, dene, sonra bir sepete koy." }, // NEW
  helpHunt: {
    de: "Oben liegen Papas Zahlenkarten. Zieh eine auf den Weg und probier am Lineal die 2, 3, 4 und 5. Geht eine Länge auf, kommt die Karte in den Korb Rechteck. Bleiben bei allen vier Steine draussen, kommt sie in den Korb Einreiher.", // num-ok: fixed numbers
    tr: "Yukarıda babanın sayı kartları var. Birini yola sürükle ve cetvelde 2, 3, 4 ve 5'i dene. Bir uzunluk tam sığarsa kart Dikdörtgen sepetine gider. Dördünde de dışarıda taş kalırsa Bir sıralık sepetine gider.",
  }, // NEW
  huntDecide: { de: "Zieh die Karte jetzt in den passenden Korb.", tr: "Kartı şimdi uygun sepete sürükle." }, // NEW
  huntLook: { de: "Schau die Steine noch einmal an. Welcher Korb passt?", tr: "Taşlara bir daha bak. Hangi sepet uyar?" }, // NEW
  huntTestFirst: { de: "Probier zuerst die Längen am Lineal.", tr: "Önce cetveldeki uzunlukları dene." }, // NEW
  /** Every hunt set holds exactly one single-row number: 23 or 29. */
  huntDone: variants([23, 29], (p) => ({ de: `Alle Karten sind im Korb. Der Einreiher ist ${p}.`, tr: `Bütün kartlar sepette. Bir sıralık sayı: ${p}.` })), // NEW num-ok: card numbers
  basketRect: { de: "Rechteck", tr: "Dikdörtgen" }, // NEW
  basketSingle: { de: "Einreiher", tr: "Bir sıralık" }, // NEW

  // Steep C: the most row lengths.
  mostIntro: {
    de: "Papa hat drei Säcke mit Steinen. Einen Sack hat er schon geprüft, er hat eine Fahne. Bei welchem Sack gehen die meisten Reihenlängen auf? Tipp einen anderen Sack, probier am Lineal und steck die Fahne ein.",
    tr: "Babanın taşlarla dolu üç çuvalı var. Birini o zaten kontrol etti, onun bayrağı var. Hangi çuvalda en çok sıra uzunluğu tam sığar? Başka bir çuvala dokun, cetvelde dene ve bayrağı tak.",
  }, // NEW
  hintMost: { de: "Tipp einen Sack und probier.", tr: "Bir çuvala dokun ve dene." }, // NEW
  helpMost: {
    de: "Ein Sack ist schon fertig. Tipp einen anderen Sack, zieh das Schild Reihe auf die Zahlen und steck die Fahne ein. Wenn alle drei fertig sind, zählst du die Reihenlängen auf den Karten.",
    tr: "Bir çuval zaten hazır. Başka bir çuvala dokun, Sıra tabelasını sayılara sürükle ve bayrağı tak. Üçü de bitince kartlardaki sıra uzunluklarını sayarsın.",
  }, // NEW
  mostAsk: { de: "Alle drei Fahnen stecken. Bei welchem Sack gehen die meisten Reihenlängen auf?", tr: "Üç bayrak da takılı. Hangi çuvalda en çok sıra uzunluğu tam sığar?" }, // NEW
  /** The winning sack of each triple: 48, 18, 36 or 40 stones. */
  mostRight: variants([18, 36, 40, 48], (n) => {
    const d = lengthsOf(n).length;
    return {
      de: `Genau: Bei ${n} Steinen gehen ${count(d, LAENGE).de} auf.${n === 48 ? " Bis 50 hat 48 die meisten." : ""}`, // num-ok: n is 16 or more
      tr: `Evet: ${n} taşta ${d} sıra uzunluğu tam sığar.${n === 48 ? " 50'ye kadar en çok sıra uzunluğu 48'de." : ""}`,
    };
  }), // NEW
  mostWrong: {
    de: "Zähl die Längen auf den Karten unter diesem Sack. Vergleich dann mit den anderen Säcken.",
    tr: "Bu çuvalın altındaki kartlardaki uzunlukları say. Sonra diğer çuvallarla karşılaştır.",
  }, // NEW
  /** r: the side of a square sack she picked wrongly (16, 36, 49). */
  mostLonely: variants([4, 6, 7], (r) => ({ de: `Die Karte ${r} mal ${r} bringt nur eine Länge mit. Zähl noch einmal.`, tr: `${r} çarpı ${r} kartı sadece bir uzunluk getirir. Bir daha say.` })), // NEW
} as const;
