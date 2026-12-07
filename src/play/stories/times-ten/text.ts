// Story "times-ten": times ten is a move, every digit one house to the left. Every line here is NEW:
// a draft without a native-speaker review (ADR-0015). KIT lines (start, back, why prompt) come from the kit.
import type { Bi } from "../../kit/index.ts";

const HOUSE: readonly Bi[] = [
  { de: "Einer", tr: "Birler" }, // NEW
  { de: "Zehner", tr: "Onlar" }, // NEW
  { de: "Hunderter", tr: "Yüzler" }, // NEW
  { de: "Tausender", tr: "Binler" }, // NEW
];
const PIECE: readonly Bi[] = [
  { de: "Würfel", tr: "küp" }, // NEW
  { de: "Stange", tr: "çubuk" }, // NEW
  { de: "Platte", tr: "plaka" }, // NEW
  { de: "Block", tr: "blok" }, // NEW
];
const name = (h: number): Bi => HOUSE[h] ?? { de: "", tr: "" };
const piece = (h: number): Bi => PIECE[h] ?? { de: "", tr: "" };
// Turkish distributive numbers: "üçer üçer" (three at a time).
const TR_EACH = ["", "birer", "ikişer", "üçer", "dörder", "beşer", "altışar", "yedişer", "sekizer", "dokuzar"];
const houses = (n: number): Bi => (n === 1 ? { de: "ein Haus", tr: "bir ev" } : { de: "zwei Häuser", tr: "iki ev" }); // NEW

export const T = {
  title: { de: "Mal 10: ein Haus weiter", tr: "10 kere: bir ev öteye" }, // NEW
  house: HOUSE,
  houseSpot: (h: number): Bi => ({ de: `Haus der ${name(h).de}`, tr: `${name(h).tr} evi` }), // NEW
  pieceIn: (h: number): Bi => ({ de: `${piece(h).de} im Haus der ${name(h).de}`, tr: `${name(h).tr} evindeki ${piece(h).tr}` }), // NEW
  streetPic: (n: number): Bi => ({ de: `Die Strasse mit der Zahl ${n}`, tr: `${n} sayısının sokağı` }), // NEW

  // The street
  intro: {
    de: "Miau! Ich zeige dir eine Strasse mit vier Häusern: Tausender, Hunderter, Zehner und Einer. In der Strasse wohnt eine Zahl.",
    tr: "Miyav! Sana dört evli bir sokak göstereceğim: Binler, Yüzler, Onlar ve Birler. Bu sokakta bir sayı oturuyor.",
  }, // NEW
  scene: {
    de: "Hier wohnt die 23: 2 Stangen bei den Zehnern, 3 Würfel bei den Einern. Jetzt rechnen wir mal 10. Aus jedem Würfel wird eine Stange, aus jeder Stange eine Platte. Zieh jedes Stück ein Haus nach links!",
    tr: "Burada 23 oturuyor: Onlar evinde 2 çubuk, Birler evinde 3 küp. Şimdi 10 ile çarpıyoruz. Her küp bir çubuk olur, her çubuk bir plaka. Her parçayı bir ev sola taşı!",
  }, // NEW
  doMove: {
    de: "Zieh ein Stück ins Haus links daneben. Oder klick zuerst das Stück, dann das Haus.",
    tr: "Bir parçayı solundaki eve sürükle. Ya da önce parçaya, sonra eve tıkla.",
  }, // NEW
  oneLeft: {
    de: "Hmm, mal 10 heisst: genau ein Haus nach links. Schau, welches Haus jetzt leuchtet.",
    tr: "Hmm, 10 kere demek: tam bir ev sola. Bak, şimdi hangi ev parlıyor.",
  }, // NEW
  houseMoved: { de: "Ein ganzes Haus ist umgezogen!", tr: "Bütün bir ev taşındı!" }, // NEW
  moved1: {
    de: "Schau! 2 Platten, 3 Stangen, und bei den Einern ist es leer. Eine Null hält den Platz frei: 230.",
    tr: "Bak! 2 plaka, 3 çubuk ve Birler evi boş. Bir sıfır yeri tutuyor: 230.",
  }, // NEW
  again: {
    de: "Nochmal mal 10! Jede Platte wird ein Block, jede Stange eine Platte. Zieh wieder alles ein Haus nach links.",
    tr: "Bir daha 10 kere! Her plaka bir blok olur, her çubuk bir plaka. Yine hepsini bir ev sola taşı.",
  }, // NEW
  moved2: {
    de: "2300! Jetzt halten zwei Nullen die Plätze frei. Die 2 und die 3 sind einfach weitergezogen.",
    tr: "2300! Şimdi iki sıfır yerleri tutuyor. 2 ve 3 sadece bir ev öteye taşındı.",
  }, // NEW

  // KI-tty wrong on purpose
  claim: {
    de: "Ich habe auch etwas gerechnet! Oma schenkt mir jede Woche 2 Franken 50 Rappen. Nach 10 Wochen habe ich also 2 Franken 500. Ich hänge einfach eine Null an!",
    tr: "Ben de bir şey hesapladım! Babaanne bana her hafta 2 frank 50 rappen veriyor. Yani 10 haftada 2 frank 500 olur. Sadece bir sıfır ekliyorum!",
  }, // NEW
  question: { de: "Stimmt das? Was meinst du?", tr: "Doğru mu? Sence?" }, // NEW
  agree: { de: "Stimmt", tr: "Doğru" }, // NEW
  disagree: { de: "Stimmt nicht", tr: "Doğru değil" }, // NEW
  claimMath: { de: "10 × 2 Fr. 50 = 2 Fr. 500 ?", tr: "10 × 2 frank 50 = 2 frank 500 ?" }, // NEW
  weekly: { de: "jede Woche", tr: "her hafta" }, // NEW
  coins: { de: "2 Franken und 50 Rappen", tr: "2 frank ve 50 rappen" }, // NEW
  twoFr: (week: number): Bi => ({ de: `Zweifränkler aus Woche ${week}`, tr: `${week}. haftanın 2 franklığı` }), // NEW
  agreeHelp: {
    de: "Hmm, zählen wir nur die Zweifränkler. Jede Woche kommt einer dazu.",
    tr: "Hmm, sadece 2 franklıkları sayalım. Her hafta bir tane geliyor.",
  }, // NEW
  countedTwo: {
    de: "Schon die Zweifränkler sind 20 Franken. Und 2 Franken 500 ist viel weniger. Was meinst du jetzt?",
    tr: "Sadece 2 franklıklar bile 20 frank ediyor. 2 frank 500 bundan çok daha az. Şimdi ne dersin?",
  }, // NEW
  fixedMe: { de: "Du hast recht, ich habe mich vertan!", tr: "Haklısın, yanılmışım!" }, // NEW
  rappen: { de: "in Rappen", tr: "rappen olarak" }, // NEW
  whyA: {
    de: "Mal 10 zieht jede Ziffer ein Haus nach links, auch die Franken. 250 Rappen werden 2500 Rappen.",
    tr: "10 kere her rakamı bir ev sola taşır, frankları da. 250 rappen 2500 rappen olur.",
  }, // NEW
  whyB: { de: "Man hängt hinten an die 50 eine Null an.", tr: "50'nin sonuna bir sıfır eklenir." }, // NEW
  whyC: { de: "In 10 Wochen werden nur die Rappen mehr.", tr: "10 haftada sadece rappenler çoğalır." }, // NEW
  gentleB: {
    de: "Hmm, eine Null hinten anhängen klappt nur, wenn ganz rechts die Einer stehen. Rechnen wir alles in Rappen: 2 Franken 50 sind 250 Rappen. Schau, wie die Ziffern umziehen.",
    tr: "Hmm, sona sıfır eklemek sadece en sağda birler varsa olur. Hepsini rappen olarak hesaplayalım: 2 frank 50, 250 rappen eder. Rakamların nasıl taşındığına bak.",
  }, // NEW
  gentleBDone: { de: "2500 Rappen. Das sind 25 Franken.", tr: "2500 rappen. Bu 25 frank eder." }, // NEW
  gentleC: {
    de: "Hmm, jede Woche kommt auch ein Zweifränkler dazu. Zählen wir die Franken mit.",
    tr: "Hmm, her hafta bir 2 franklık da geliyor. Frankları da sayalım.",
  }, // NEW
  gentleCDone: {
    de: "20 Franken, nur aus den Zweifränklern. Die Franken werden also auch mehr.",
    tr: "Sadece 2 franklıklardan 20 frank. Yani franklar da çoğalıyor.",
  }, // NEW
  right: {
    de: "Schnurr! Genau! 250 Rappen mal 10 gibt 2500 Rappen. Das sind 25 Franken. Jede Ziffer ist ein Haus weitergezogen.",
    tr: "Mır mır! Bildin! 250 rappen kere 10, 2500 rappen eder. Bu 25 frank. Her rakam bir ev öteye taşındı.",
  }, // NEW

  // The idea, and back with divided by ten
  ideaIntro: {
    de: "Und wie kommen wir zurück? Drück auf «durch 10».",
    tr: "Peki nasıl geri döneriz? «10'a böl» düğmesine bas.",
  }, // NEW
  divBtn: { de: "durch 10", tr: "10'a böl" }, // NEW
  timesBtn: { de: "mal 10", tr: "10 kere" }, // NEW
  divided: {
    de: "Durch 10 zieht jede Ziffer ein Haus nach rechts. Die Null bei den Einern geht weg: 230.",
    tr: "10'a bölmek her rakamı bir ev sağa taşır. Birler evindeki sıfır gider: 230.",
  }, // NEW
  divLine: { de: "Durch 10: ein Haus nach rechts.", tr: "10'a böl: bir ev sağa." }, // NEW
  timesLine: { de: "Mal 10: ein Haus nach links.", tr: "10 kere: bir ev sola." }, // NEW
  idea: {
    de: "Mal 10 ist ein Umzug: Jede Ziffer zieht ein Haus nach links, und eine Null hält den Platz bei den Einern frei.",
    tr: "10 kere bir taşınmadır: Her rakam bir ev sola taşınır ve bir sıfır Birler evinin yerini tutar.",
  }, // NEW
  useful: {
    de: "Das brauchst du jeden Tag: Kostet ein Heft 3 Franken, kosten 10 Hefte 30 Franken. Und ein Meter hat 100 Zentimeter, so rechnest du Meter im Kopf in Zentimeter um.",
    tr: "Bunu her gün kullanırsın: Bir defter 3 frank ise 10 defter 30 frank eder. Bir metre 100 santimetredir, böylece metreyi kafandan santimetreye çevirirsin.",
  }, // NEW
  moreBtn: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  moreOrPractice: {
    de: "Willst du noch ein Beispiel? Oder magst du gleich selber üben?",
    tr: "Bir örnek daha ister misin? Yoksa hemen kendin mi denemek istersin?",
  }, // NEW

  // Moving digits by hand (examples and practice)
  before: { de: "Vorher", tr: "Önce" }, // NEW
  after: { de: "Nachher", tr: "Sonra" }, // NEW
  digitIn: (d: number, h: number): Bi => ({ de: `Ziffer ${d} im Haus der ${name(h).de}`, tr: `${name(h).tr} evindeki ${d} rakamı` }), // NEW
  newHouse: (h: number): Bi => ({ de: `Neues Haus der ${name(h).de}`, tr: `Yeni ${name(h).tr} evi` }), // NEW
  zeroLabel: { de: "Eine Null, sie hält einen Platz frei", tr: "Bir sıfır, bir yeri tutar" }, // NEW
  shiftLeft: (n: number): Bi => ({ de: `Jede Ziffer ${houses(n).de} nach links`, tr: `Her rakam ${houses(n).tr} sola` }), // NEW
  shiftRight: { de: "Jede Ziffer ein Haus nach rechts", tr: "Her rakam bir ev sağa" }, // NEW
  dsHelp: {
    de: "Zieh eine Ziffer nach unten in ihr neues Haus. Oder klick zuerst die Ziffer, dann das Haus.",
    tr: "Bir rakamı aşağıya, yeni evine sürükle. Ya da önce rakama, sonra eve tıkla.",
  }, // NEW
  notThere: (n: number, left: boolean): Bi => ({
    de: `Hmm, ${houses(n).de} nach ${left ? "links" : "rechts"}. Schau, welches Haus jetzt leuchtet.`,
    tr: `Hmm, ${houses(n).tr} ${left ? "sola" : "sağa"}. Bak, şimdi hangi ev parlıyor.`,
  }), // NEW
  taken: { de: "Da wohnt schon eine Ziffer. Nimm ein freies Haus.", tr: "Orada zaten bir rakam oturuyor. Boş bir ev seç." }, // NEW
  zeroNow: (n: number): Bi =>
    n === 1
      ? { de: "Alle Ziffern sind umgezogen. Hinten ist ein Haus leer. Leg die Null hin, sie hält den Platz frei.", tr: "Bütün rakamlar taşındı. Sonda bir ev boş. Sıfırı koy, yeri tutsun." }
      : { de: "Alle Ziffern sind umgezogen. Hinten sind zwei Häuser leer. Leg die Nullen hin, sie halten die Plätze frei.", tr: "Bütün rakamlar taşındı. Sonda iki ev boş. Sıfırları koy, yerleri tutsunlar." }, // NEW
  zeroWhere: { de: "Hmm, die Null kommt in ein leeres Haus ganz hinten.", tr: "Hmm, sıfır en sondaki boş eve gelir." }, // NEW
  zeroGone: {
    de: "Die Null bei den Einern hat keinen Platz mehr. Sie geht weg.",
    tr: "Birler evindeki sıfıra yer kalmadı. O gidiyor.",
  }, // NEW

  // Two more worked examples
  ex: {
    eggs: {
      intro: {
        de: "Opa kauft 10 Schachteln mit je 12 Eiern. Wie viele Eier sind das? 12 mal 10: Zieh die Ziffern ein Haus nach links.",
        tr: "Dede her birinde 12 yumurta olan 10 kutu alıyor. Kaç yumurta eder? 12 kere 10: Rakamları bir ev sola taşı.",
      }, // NEW
      done: { de: "120 Eier! Und kein einziges Ei musste ich zählen.", tr: "120 yumurta! Hem de tek bir yumurta saymadan." }, // NEW
      pic: { de: "10 Schachteln mit je 12 Eiern", tr: "Her birinde 12 yumurta olan 10 kutu" }, // NEW
    },
    robot: {
      intro: {
        de: "Mein Spielzeugroboter macht 100 Schritte. Jeder Schritt ist 7 Zentimeter lang. Mal 100 heisst: zwei Häuser nach links!",
        tr: "Oyuncak robotum 100 adım atıyor. Her adım 7 santimetre. 100 kere demek: iki ev sola!",
      }, // NEW
      done: {
        de: "700 Zentimeter, das sind 7 Meter. Mal 100 ist einfach zweimal mal 10.",
        tr: "700 santimetre, bu 7 metre eder. 100 kere, iki kere 10 kere demektir.",
      }, // NEW
      pic: { de: "Ein Roboter, 100 Schritte von je 7 Zentimetern", tr: "Bir robot, her biri 7 santimetre olan 100 adım" }, // NEW
    },
  },

  // Practice
  pTimes: (n: number, f: number): Bi => ({
    de: `Neue Zahl! ${n} mal ${f}. Wohin ziehen die Ziffern?`,
    tr: `Yeni sayı! ${n} kere ${f}. Rakamlar nereye taşınır?`,
  }), // NEW
  pDiv: (n: number): Bi => ({
    de: `Neue Zahl! ${n} durch 10. Wohin ziehen die Ziffern?`,
    tr: `Yeni sayı! ${n} bölü 10. Rakamlar nereye taşınır?`,
  }), // NEW
  pDone: (r: number): Bi => ({ de: `Genau! Das gibt ${r}.`, tr: `Bildin! Sonuç ${r}.` }), // NEW
  pMore: { de: "Willst du nochmal mit neuen Zahlen? Oder steiler?", tr: "Yeni sayılarla bir daha ister misin? Yoksa daha zor mu?" }, // NEW
  s20: (n: number): Bi => ({
    de: `${n} mal 20. Das ist zuerst mal 2 und dann mal 10. Zuerst: Was gibt ${n} mal 2?`,
    tr: `${n} kere 20. Bu önce 2 kere, sonra 10 kere demek. Önce: ${n} kere 2 kaç eder?`,
  }), // NEW
  s30: (a: number, b: number): Bi => ({
    de: `${a} mal ${b}0. ${b}0 sind ${b} Zehner. Zuerst: Was gibt ${a} mal ${b}?`,
    tr: `${a} kere ${b}0. ${b}0, ${b} onluk demek. Önce: ${a} kere ${b} kaç eder?`,
  }), // NEW
  sFirst: (x: number): Bi => ({
    de: `Ja, ${x}. Und jetzt mal 10: Zieh die Ziffern ein Haus nach links.`,
    tr: `Evet, ${x}. Şimdi 10 kere: Rakamları bir ev sola taşı.`,
  }), // NEW
  sGentle2: (n: number): Bi => ({
    de: `Hmm, mal 2 heisst: die Zahl zweimal. ${n} und nochmal ${n}. Schau nochmal.`,
    tr: `Hmm, 2 kere demek: sayıyı iki kez almak. ${n} ve bir ${n} daha. Bir daha bak.`,
  }), // NEW
  sGentle3: (a: number, b: number): Bi => ({
    de: `Hmm, ${a} mal ${b} heisst: ${a} Mal die ${b}. Zählen wir in ${b}er Schritten.`,
    tr: `Hmm, ${a} kere ${b} demek: ${a} tane ${b}. ${TR_EACH[b] ?? ""} ${TR_EACH[b] ?? ""} sayalım.`,
  }), // NEW
  sCounted: { de: "Was meinst du jetzt?", tr: "Şimdi ne dersin?" }, // NEW
  group: (b: number): Bi => ({ de: `Eine Gruppe mit ${b}`, tr: `${b} tanelik bir grup` }), // NEW
};
