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
  helpIntro: {
    de: "Drück unten auf den grossen Knopf «Los geht's!». Dann zeige ich dir die Strasse.",
    tr: "Aşağıdaki büyük «Hadi başlayalım!» düğmesine bas. Sonra sana sokağı göstereyim.",
  }, // NEW
  scene: {
    de: "Hier wohnt die 23: 2 Stangen bei den Zehnern, 3 Würfel bei den Einern. Jetzt rechnen wir mal 10: Jedes Stück zieht ein Haus nach links und wird dort grösser. Drück auf «Zeig es mir». Ich mache es dir einmal vor.",
    tr: "Burada 23 oturuyor: Onlar evinde 2 çubuk, Birler evinde 3 küp. Şimdi 10 ile çarpıyoruz: Her parça bir ev sola taşınır ve orada büyür. «Bana göster» düğmesine bas. Sana bir kere göstereyim.",
  }, // NEW
  showBtn: { de: "Zeig es mir", tr: "Bana göster" }, // NEW
  hintWatch: { de: "Drück auf «Zeig es mir» und schau mir zu.", tr: "«Bana göster» düğmesine bas ve beni izle." }, // NEW
  helpWatch: {
    de: "Drück auf den gelben Knopf «Zeig es mir». Ich mache den ersten Umzug vor. Danach bist du dran.",
    tr: "Sarı «Bana göster» düğmesine bas. İlk taşınmayı ben göstereyim. Sonra sıra sende.",
  }, // NEW
  demo1: {
    de: "Schau zu, ich zeige es dir. Ich nehme eine Stange bei den Zehnern und ziehe sie ein Haus nach links, zu den Hundertern.",
    tr: "İzle, sana göstereyim. Onlar evinden bir çubuk alıyorum ve onu bir ev sola, Yüzler evine taşıyorum.",
  }, // NEW
  demo2: {
    de: "Siehst du? Aus der Stange ist eine Platte geworden. Jetzt du! Zieh die andere Stange zu den Hundertern und jeden Würfel zu den Zehnern.",
    tr: "Gördün mü? Çubuk bir plaka oldu. Şimdi sen! Öbür çubuğu Yüzler evine, her küpü Onlar evine taşı.",
  }, // NEW
  // What to move next on the street, by the house the next piece lives in (0 Einer, 1 Zehner, 2 Hunderter).
  moveHint: [
    { de: "Zieh einen Würfel zu den Zehnern, ein Haus nach links.", tr: "Bir küpü bir ev sola, Onlar evine sürükle." }, // NEW
    { de: "Zieh eine Stange zu den Hundertern, ein Haus nach links.", tr: "Bir çubuğu bir ev sola, Yüzler evine sürükle." }, // NEW
    { de: "Zieh eine Platte zu den Tausendern, ein Haus nach links.", tr: "Bir plakayı bir ev sola, Binler evine sürükle." }, // NEW
  ] as readonly Bi[],
  moveHelp: [
    {
      de: "Siehst du die kleinen Würfel bei den Einern? Nimm einen und zieh ihn ins Haus links daneben, zu den Zehnern. Dort wird er eine Stange. Du kannst auch zuerst den Würfel und dann das Haus anklicken.",
      tr: "Birler evindeki küçük küpleri görüyor musun? Birini al ve solundaki eve, Onlar evine sürükle. Orada bir çubuk olur. İstersen önce küpe, sonra eve de tıklayabilirsin.",
    }, // NEW
    {
      de: "Siehst du die langen Stangen bei den Zehnern? Nimm eine und zieh sie ins Haus links daneben, zu den Hundertern. Dort wird sie eine Platte. Du kannst auch zuerst die Stange und dann das Haus anklicken.",
      tr: "Onlar evindeki uzun çubukları görüyor musun? Birini al ve solundaki eve, Yüzler evine sürükle. Orada bir plaka olur. İstersen önce çubuğa, sonra eve de tıklayabilirsin.",
    }, // NEW
    {
      de: "Siehst du die grossen Platten bei den Hundertern? Nimm eine und zieh sie ins Haus links daneben, zu den Tausendern. Dort wird sie ein Block. Du kannst auch zuerst die Platte und dann das Haus anklicken.",
      tr: "Yüzler evindeki büyük plakaları görüyor musun? Birini al ve solundaki eve, Binler evine sürükle. Orada bir blok olur. İstersen önce plakaya, sonra eve de tıklayabilirsin.",
    }, // NEW
  ] as readonly Bi[],
  oneLeft: {
    de: "Hmm, mal 10 heisst: genau ein Haus nach links. Schau, welches Haus jetzt leuchtet, und zieh das Stück dorthin.",
    tr: "Hmm, 10 kere demek: tam bir ev sola. Şimdi parlayan eve bak ve parçayı oraya taşı.",
  }, // NEW
  houseMoved: { de: "Ein ganzes Haus ist umgezogen!", tr: "Bütün bir ev taşındı!" }, // NEW
  moved1: {
    de: "Schau! 2 Platten, 3 Stangen, und bei den Einern ist es leer. Eine Null hält den Platz frei: 230.",
    tr: "Bak! 2 plaka, 3 çubuk ve Birler evi boş. Bir sıfır yeri tutuyor: 230.",
  }, // NEW
  again: {
    de: "Nochmal mal 10! Zieh jede Platte zu den Tausendern, dort wird sie ein Block. Und zieh jede Stange zu den Hundertern, dort wird sie eine Platte.",
    tr: "Bir daha 10 kere! Her plakayı Binler evine taşı, orada blok olur. Her çubuğu da Yüzler evine taşı, orada plaka olur.",
  }, // NEW
  moved2: {
    de: "2300! Jetzt halten zwei Nullen die Plätze frei. Die 2 und die 3 sind einfach weitergezogen.",
    tr: "2300! Şimdi iki sıfır yerleri tutuyor. 2 ve 3 sadece bir ev öteye taşındı.",
  }, // NEW

  // KI-tty wrong on purpose
  claim: {
    de: "Ich habe auch etwas gerechnet! Oma schenkt mir jede Woche 5 Franken. Nach 10 Wochen habe ich also 500 Franken!",
    tr: "Ben de bir şey hesapladım! Babaanne bana her hafta 5 frank veriyor. Yani 10 haftada 500 frankım olur!",
  }, // NEW (reworded: she mixes up times 10 and times 100)
  question: {
    de: "Stimmt das? Was meinst du? Drück auf «Stimmt» oder auf «Stimmt nicht».",
    tr: "Doğru mu? Sen ne dersin? «Doğru» ya da «Doğru değil» düğmesine bas.",
  }, // NEW
  hintDecide: { de: "Drück auf «Stimmt» oder auf «Stimmt nicht».", tr: "«Doğru» ya da «Doğru değil» düğmesine bas." }, // NEW
  helpDecide: {
    de: "Ich sage: 10 Wochen lang 5 Franken gibt 500 Franken. Glaubst du mir? Drück auf «Stimmt» oder auf «Stimmt nicht». Du entscheidest.",
    tr: "Ben diyorum ki: 10 hafta boyunca 5 frank, 500 frank eder. Bana inanıyor musun? «Doğru» ya da «Doğru değil» düğmesine bas. Sen karar ver.",
  }, // NEW
  helpWhy: {
    de: "Unten liegen drei Karten mit Gründen. Hör sie dir an und drück auf den Grund, der für dich stimmt. Du suchst aus.",
    tr: "Aşağıda sebepleri yazan üç kart var. Onları dinle ve sana doğru gelen sebebe bas. Sen seç.",
  }, // NEW
  agree: { de: "Stimmt", tr: "Doğru" }, // NEW
  disagree: { de: "Stimmt nicht", tr: "Doğru değil" }, // NEW
  claimMath: { de: "10 × 5 Franken = 500 Franken ?", tr: "10 × 5 frank = 500 frank ?" }, // NEW
  weekly: { de: "jede Woche", tr: "her hafta" }, // NEW
  coin: { de: "5 Franken", tr: "5 frank" }, // NEW
  fiveFr: (week: number): Bi => ({ de: `Fünfliber aus Woche ${week}`, tr: `${week}. haftanın 5 franklığı` }), // NEW
  agreeHelp: {
    de: "Hmm, zählen wir die Fünfliber. Jede Woche kommt einer dazu.",
    tr: "Hmm, 5 franklıkları sayalım. Her hafta bir tane geliyor.",
  }, // NEW
  countedFive: {
    de: "Das sind 50 Franken, nicht 500. Was meinst du jetzt?",
    tr: "50 frank etti, 500 değil. Şimdi ne dersin?",
  }, // NEW
  fixedMe: { de: "Du hast recht, ich habe mich vertan! 500 Franken sind zu viel.", tr: "Haklısın, yanılmışım! 500 frank çok fazla." }, // NEW
  inFranken: { de: "in Franken", tr: "frank olarak" }, // NEW
  whyA: {
    de: "Mal 10 zieht jede Ziffer ein Haus nach links, nicht zwei. Aus 5 wird 50, mit einer neuen 0 im Einerhaus.",
    tr: "10 kere her rakamı iki değil, bir ev sola taşır. 5, 50 olur, Birler evine yeni bir 0 gelir.",
  }, // NEW
  whyB: { de: "Mal 10 heisst 10 dazu: 5 und 10 gibt 15 Franken.", tr: "10 kere demek 10 eklemek: 5 artı 10, 15 frank eder." }, // NEW
  whyC: { de: "10 Wochen sind 10 Fünfliber, also 10 Franken.", tr: "10 hafta 10 tane 5 franklık eder, yani 10 frank." }, // NEW
  gentleB: {
    de: "Hmm, mal 10 heisst nicht 10 dazu. Schau, wie die Ziffer umzieht.",
    tr: "Hmm, 10 kere 10 eklemek demek değil. Rakamın nasıl taşındığına bak.",
  }, // NEW
  gentleBDone: { de: "50. Die 5 wohnt jetzt im Zehnerhaus.", tr: "50. 5 artık onlar evinde oturuyor." }, // NEW
  gentleC: {
    de: "Hmm, jeder Fünfliber ist 5 Franken wert, nicht 1. Zählen wir in 5er-Schritten.",
    tr: "Hmm, her 5 franklık 1 değil, 5 frank eder. Beşer beşer sayalım.",
  }, // NEW
  gentleCDone: {
    de: "50 Franken, nicht 10.",
    tr: "50 frank, 10 değil.",
  }, // NEW
  right: {
    de: "Schnurr! Genau! 5 mal 10 gibt 50. Die 5 ist ein Haus weitergezogen, und im Einerhaus steht die 0.",
    tr: "Mır mır! Bildin! 5 kere 10, 50 eder. 5 bir ev öteye taşındı, birler evinde 0 var.",
  }, // NEW

  // The idea, and back with divided by ten
  ideaIntro: {
    de: "Und wie kommen wir zurück? Drück auf den gelben Knopf «durch 10» und schau, wohin die Ziffern ziehen.",
    tr: "Peki nasıl geri döneriz? Sarı «10'a böl» düğmesine bas ve rakamların nereye taşındığına bak.",
  }, // NEW
  hintIdea: { de: "Drück auf «durch 10».", tr: "«10'a böl» düğmesine bas." }, // NEW
  helpIdea: {
    de: "Oben wohnt die Zahl 2300 in ihren Häusern. Drück auf den gelben Knopf «durch 10». Dann ziehen alle Ziffern ein Haus nach rechts.",
    tr: "Yukarıda 2300 sayısı evlerinde oturuyor. Sarı «10'a böl» düğmesine bas. O zaman bütün rakamlar bir ev sağa taşınır.",
  }, // NEW
  hintIdeaFree: {
    de: "Spiel mit «durch 10» und «mal 10». Oder such dir unten aus, wie es weitergeht.",
    tr: "«10'a böl» ve «10 kere» ile oyna. Ya da aşağıdan nasıl devam edeceğini seç.",
  }, // NEW
  helpIdeaFree: {
    de: "Mit «durch 10» ziehen die Ziffern nach rechts, mit «mal 10» nach links. Probier es aus. Unten kannst du ein neues Beispiel nehmen oder selber üben. Du suchst aus.",
    tr: "«10'a böl» ile rakamlar sağa, «10 kere» ile sola taşınır. Dene. Aşağıdan yeni bir örnek seçebilir ya da kendin alıştırma yapabilirsin. Sen seç.",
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
    tr: "Bunu her gün kullanırsın: Bir defter 3 frank ise 10 defter 30 frank eder. Bir metre 100 santimetredir, böylece metreyi kafadan santimetreye çevirirsin.",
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
  // Hint and help while digits move, one each for 1 left, 2 left, 1 right; then the zeros.
  dsHint1: { de: "Zieh jede Ziffer nach unten, ein Haus nach links.", tr: "Her rakamı aşağıya, bir ev sola sürükle." }, // NEW
  dsHint2: { de: "Zieh jede Ziffer nach unten, zwei Häuser nach links.", tr: "Her rakamı aşağıya, iki ev sola sürükle." }, // NEW
  dsHintR: {
    de: "Zieh die Ziffern nach unten, ein Haus nach rechts. Die Null bei den Einern bleibt oben.",
    tr: "Rakamları aşağıya, bir ev sağa sürükle. Birler evindeki sıfır yukarıda kalır.",
  }, // NEW
  dsHelp1: {
    de: "Oben in der Reihe «Vorher» stehen die Ziffern. Nimm eine und zieh sie nach unten in die Reihe «Nachher», ein Haus weiter links. Du kannst auch zuerst die Ziffer und dann das Haus anklicken.",
    tr: "Yukarıdaki «Önce» sırasında rakamlar duruyor. Birini al ve aşağıdaki «Sonra» sırasına, bir ev daha sola sürükle. İstersen önce rakama, sonra eve de tıklayabilirsin.",
  }, // NEW
  dsHelp2: {
    de: "Oben in der Reihe «Vorher» stehen die Ziffern. Nimm eine und zieh sie nach unten in die Reihe «Nachher», zwei Häuser weiter links. Du kannst auch zuerst die Ziffer und dann das Haus anklicken.",
    tr: "Yukarıdaki «Önce» sırasında rakamlar duruyor. Birini al ve aşağıdaki «Sonra» sırasına, iki ev daha sola sürükle. İstersen önce rakama, sonra eve de tıklayabilirsin.",
  }, // NEW
  dsHelpR: {
    de: "Oben in der Reihe «Vorher» stehen die Ziffern. Nimm eine und zieh sie nach unten in die Reihe «Nachher», ein Haus weiter rechts. Die Null bei den Einern musst du nicht ziehen.",
    tr: "Yukarıdaki «Önce» sırasında rakamlar duruyor. Birini al ve aşağıdaki «Sonra» sırasına, bir ev daha sağa sürükle. Birler evindeki sıfırı taşıman gerekmiyor.",
  }, // NEW
  zeroHint1: { de: "Zieh die Null nach unten zu den Einern.", tr: "Sıfırı aşağıya, Birler evine sürükle." }, // NEW
  zeroHint2: { de: "Zieh die Nullen nach unten zu den Zehnern und Einern.", tr: "Sıfırları aşağıya, Onlar ve Birler evine sürükle." }, // NEW
  zeroHelp: {
    de: "Alle Ziffern sind umgezogen. Unten ganz rechts ist noch etwas leer. Zieh die Null von rechts in das leere Haus. Sie hält den Platz frei.",
    tr: "Bütün rakamlar taşındı. Aşağıda en sağda boş yer kaldı. Sağdaki sıfırı boş eve sürükle. O yeri tutar.",
  }, // NEW
  hintWatchDigit: { de: "Drück auf «Zeig es mir» und schau mir zu.", tr: "«Bana göster» düğmesine bas ve beni izle." }, // NEW
  helpWatchDigit: {
    de: "Drück auf den gelben Knopf «Zeig es mir». Ich ziehe die erste Ziffer vor. Danach bist du dran.",
    tr: "Sarı «Bana göster» düğmesine bas. İlk rakamı ben taşıyayım. Sonra sıra sende.",
  }, // NEW
  notThere: (n: number, left: boolean): Bi => ({
    de: `Hmm, ${houses(n).de} nach ${left ? "links" : "rechts"}. Schau, welches Haus jetzt leuchtet.`,
    tr: `Hmm, ${houses(n).tr} ${left ? "sola" : "sağa"}. Bak, şimdi hangi ev parlıyor.`,
  }), // NEW
  taken: { de: "Da wohnt schon eine Ziffer. Nimm ein freies Haus.", tr: "Orada zaten bir rakam oturuyor. Boş bir ev seç." }, // NEW
  zeroNow: (n: number): Bi =>
    n === 1
      ? { de: "Alle Ziffern sind umgezogen. Unten bei den Einern ist ein Haus leer. Zieh die Null von rechts dorthin, sie hält den Platz frei.", tr: "Bütün rakamlar taşındı. Aşağıda Birler evi boş. Sağdaki sıfırı oraya sürükle, yeri tutsun." }
      : { de: "Alle Ziffern sind umgezogen. Unten bei den Zehnern und Einern sind zwei Häuser leer. Zieh die Nullen von rechts dorthin, sie halten die Plätze frei.", tr: "Bütün rakamlar taşındı. Aşağıda Onlar ve Birler evi boş. Sağdaki sıfırları oraya sürükle, yerleri tutsunlar." }, // NEW
  zeroWhere: { de: "Hmm, die Null kommt unten in ein leeres Haus ganz rechts.", tr: "Hmm, sıfır aşağıda en sağdaki boş eve gelir." }, // NEW
  zeroGone: {
    de: "Die Null bei den Einern hat keinen Platz mehr. Sie geht weg.",
    tr: "Birler evindeki sıfıra yer kalmadı. O gidiyor.",
  }, // NEW

  // Two more worked examples
  ex: {
    eggs: {
      intro: {
        de: "Opa kauft 10 Schachteln mit je 12 Eiern. Wie viele Eier sind das? Wir rechnen 12 mal 10. Drück auf «Zeig es mir», dann ziehe ich die erste Ziffer vor.",
        tr: "Dede her birinde 12 yumurta olan 10 kutu alıyor. Kaç yumurta eder? 12 kere 10 hesaplıyoruz. «Bana göster» düğmesine bas, ilk rakamı ben taşıyayım.",
      }, // NEW
      demo1: {
        de: "Schau zu, ich zeige es dir. Ich nehme oben die 1 bei den Zehnern und ziehe sie nach unten, ein Haus nach links, zu den Hundertern.",
        tr: "İzle, sana göstereyim. Yukarıdan Onlar evindeki 1'i alıyorum ve aşağıya, bir ev sola, Yüzler evine taşıyorum.",
      }, // NEW
      demo2: {
        de: "Jetzt du! Zieh die 2 nach unten, ein Haus nach links, zu den Zehnern.",
        tr: "Şimdi sen! 2'yi aşağıya, bir ev sola, Onlar evine sürükle.",
      }, // NEW
      done: { de: "120 Eier! Und kein einziges Ei musste ich zählen.", tr: "120 yumurta! Hem de tek bir yumurta saymadan." }, // NEW
      pic: { de: "10 Schachteln mit je 12 Eiern", tr: "Her birinde 12 yumurta olan 10 kutu" }, // NEW
    },
    robot: {
      intro: {
        de: "Mein Spielzeugroboter macht 100 Schritte. Jeder Schritt ist 7 Zentimeter lang. Mal 100 heisst: zwei Häuser nach links! Zieh die 7 nach unten zu den Hundertern.",
        tr: "Oyuncak robotum 100 adım atıyor. Her adım 7 santimetre. 100 kere demek: iki ev sola! 7'yi aşağıya, Yüzler evine sürükle.",
      }, // NEW
      done: {
        de: "700 Zentimeter, das sind 7 Meter. Mal 100 ist einfach zweimal mal 10.",
        tr: "700 santimetre, bu 7 metre eder. 100 kere, art arda iki kez 10 kere demektir.",
      }, // NEW
      pic: { de: "Ein Roboter, 100 Schritte von je 7 Zentimetern", tr: "Bir robot, her biri 7 santimetre olan 100 adım" }, // NEW
    },
  },

  // Practice
  pTimes: (n: number, f: number): Bi => ({
    de: `Neue Zahl! ${n} mal ${f}. Zieh die Ziffern nach unten, ${houses(f === 100 ? 2 : 1).de} nach links.`,
    tr: `Yeni sayı! ${n} kere ${f}. Rakamları aşağıya, ${houses(f === 100 ? 2 : 1).tr} sola sürükle.`,
  }), // NEW
  pDiv: (n: number): Bi => ({
    de: `Neue Zahl! ${n} durch 10. Zieh die Ziffern nach unten, ein Haus nach rechts.`,
    tr: `Yeni sayı! ${n} bölü 10. Rakamları aşağıya, bir ev sağa sürükle.`,
  }), // NEW
  hintPick: { de: "Drück auf die richtige Zahl.", tr: "Doğru sayıya bas." }, // NEW
  helpPick: {
    de: "Zuerst rechnen wir die kleine Aufgabe. Schau die drei Zahlen an und drück auf die richtige. Danach ziehen wir die Ziffern.",
    tr: "Önce küçük işlemi yapıyoruz. Üç sayıya bak ve doğru olana bas. Sonra rakamları taşıyoruz.",
  }, // NEW
  pDone: (r: number): Bi => ({ de: `Genau! Das gibt ${r}.`, tr: `Bildin! Sonuç ${r}.` }), // NEW
  pMore: { de: "Willst du nochmal mit neuen Zahlen? Oder steiler?", tr: "Yeni sayılarla bir daha ister misin? Yoksa daha zor mu?" }, // NEW
  s20: (n: number): Bi => ({
    de: `${n} mal 20. Das ist zuerst mal 2 und dann mal 10. Zuerst: Was gibt ${n} mal 2? Drück auf die richtige Zahl.`,
    tr: `${n} kere 20. Bu önce 2 kere, sonra 10 kere demek. Önce: ${n} kere 2 kaç eder? Doğru sayıya bas.`,
  }), // NEW
  s30: (a: number, b: number): Bi => ({
    de: `${a} mal ${b}0. ${b}0 sind ${b} Zehner. Zuerst: Was gibt ${a} mal ${b}? Drück auf die richtige Zahl.`,
    tr: `${a} kere ${b}0. ${b}0, ${b} onluk demek. Önce: ${a} kere ${b} kaç eder? Doğru sayıya bas.`,
  }), // NEW
  sFirst: (x: number): Bi => ({
    de: `Ja, ${x}. Und jetzt mal 10: Zieh die Ziffern nach unten, ein Haus nach links.`,
    tr: `Evet, ${x}. Şimdi 10 kere: Rakamları aşağıya, bir ev sola sürükle.`,
  }), // NEW
  sGentle2: (n: number): Bi => ({
    de: `Hmm, mal 2 heisst: die Zahl zweimal. ${n} und nochmal ${n}. Schau nochmal.`,
    tr: `Hmm, 2 kere demek: sayıyı iki kez almak. ${n} ve bir ${n} daha. Bir daha bak.`,
  }), // NEW
  sGentle3: (a: number, b: number): Bi => ({
    de: `Hmm, ${a} mal ${b} heisst: ${a} Mal die ${b}. Zählen wir in ${b}er-Schritten.`,
    tr: `Hmm, ${a} kere ${b} demek: ${a} tane ${b}. ${TR_EACH[b] ?? ""} ${TR_EACH[b] ?? ""} sayalım.`,
  }), // NEW
  sCounted: { de: "Was meinst du jetzt? Drück auf die richtige Zahl.", tr: "Şimdi ne dersin? Doğru sayıya bas." }, // NEW
  group: (b: number): Bi => ({ de: `Eine Gruppe mit ${b}`, tr: `${b} tanelik bir grup` }), // NEW
};
