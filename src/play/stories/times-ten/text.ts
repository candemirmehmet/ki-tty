// Story "times-ten": times ten is a move, every digit one house to the left. Every line here is NEW:
// a draft without a native-speaker review (ADR-0015). KIT lines (start, back, why prompt) come from the kit.
import type { Bi } from "../../kit/index.ts";
import { variants } from "../../kit/pieces.ts";

// The short labels on the houses.
const HOUSE: readonly Bi[] = [
  { de: "Einer", tr: "Birler" }, // NEW
  { de: "Zehner", tr: "Onlar" }, // NEW
  { de: "Hunderter", tr: "Yüzler" }, // NEW
  { de: "Tausender", tr: "Binler" }, // NEW
];
// House and piece names as in the neighbours story. Turkish "birler evi" takes -ne, -nde, -nden.
const HOUSE_NAME: readonly Bi[] = [
  { de: "Einerhaus", tr: "birler evi" }, // NEW
  { de: "Zehnerhaus", tr: "onlar evi" }, // NEW
  { de: "Hunderterhaus", tr: "yüzler evi" }, // NEW
  { de: "Tausenderhaus", tr: "binler evi" }, // NEW
];
const PIECE: readonly Bi[] = [
  { de: "Würfel", tr: "küp" }, // NEW
  { de: "Zehnerstab", tr: "onluk çubuk" }, // NEW
  { de: "Hunderterplatte", tr: "yüzlük plaka" }, // NEW
  { de: "Tausenderblock", tr: "binlik blok" }, // NEW
];
const houseName = (h: number): Bi => HOUSE_NAME[h] ?? { de: "", tr: "" };
const piece = (h: number): Bi => PIECE[h] ?? { de: "", tr: "" };
// Turkish distributive numbers: "üçer üçer" (three at a time).
const TR_EACH = ["", "birer", "ikişer", "üçer", "dörder", "beşer", "altışar", "yedişer", "sekizer", "dokuzar"];
const houses = (n: number): Bi => (n === 1 ? { de: "ein Haus", tr: "bir ev" } : { de: "zwei Häuser", tr: "iki ev" }); // NEW

export const T = {
  title: { de: "Mal 10: ein Haus weiter", tr: "10 kere: bir ev öteye" }, // NEW
  house: HOUSE,
  houseSpot: (h: number): Bi => houseName(h), // NEW
  pieceIn: (h: number): Bi => ({ de: `${piece(h).de} im ${houseName(h).de}`, tr: `${houseName(h).tr}ndeki ${piece(h).tr}` }), // NEW
  streetPic: (n: number): Bi => ({ de: `Die Strasse mit der Zahl ${n}`, tr: `${n} sayısının sokağı` }), // NEW

  // The street
  intro: {
    de: "Miau! Ich zeige dir eine Strasse mit vier Häusern: Tausenderhaus, Hunderterhaus, Zehnerhaus und Einerhaus. In der Strasse wohnt eine Zahl.",
    tr: "Miyav! Sana dört evli bir sokak göstereceğim: binler evi, yüzler evi, onlar evi ve birler evi. Bu sokakta bir sayı oturuyor.",
  }, // NEW
  helpIntro: {
    de: "Drück unten auf den grossen Knopf «Los geht's!». Dann zeige ich dir die Strasse.",
    tr: "Aşağıdaki büyük «Hadi başlayalım!» düğmesine bas. Sonra sana sokağı göstereyim.",
  }, // NEW
  scene: {
    de: "Hier wohnt die 23: 2 Zehnerstäbe im Zehnerhaus, 3 Würfel im Einerhaus. Jetzt rechnen wir mal 10: Jedes Stück zieht ein Haus nach links und wird dort grösser. Drück auf «Zeig es mir». Ich mache es dir einmal vor.",
    tr: "Burada 23 oturuyor: onlar evinde 2 onluk çubuk, birler evinde 3 küp. Şimdi 10 ile çarpıyoruz: Her parça bir ev sola taşınır ve orada büyür. «Bana göster» düğmesine bas. Sana bir kere göstereyim.",
  }, // NEW
  showBtn: { de: "Zeig es mir", tr: "Bana göster" }, // NEW
  hintWatch: { de: "Drück auf «Zeig es mir» und schau mir zu.", tr: "«Bana göster» düğmesine bas ve beni izle." }, // NEW
  helpWatch: {
    de: "Drück auf den gelben Knopf «Zeig es mir». Ich mache den ersten Umzug vor. Danach bist du dran.",
    tr: "Sarı «Bana göster» düğmesine bas. İlk taşınmayı ben göstereyim. Sonra sıra sende.",
  }, // NEW
  demo1: {
    de: "Schau zu, ich zeige es dir. Ich nehme einen Zehnerstab im Zehnerhaus und ziehe ihn ein Haus nach links, ins Hunderterhaus.",
    tr: "İzle, sana göstereyim. Onlar evinden bir onluk çubuk alıyorum ve onu bir ev sola, yüzler evine taşıyorum.",
  }, // NEW
  demo2: {
    de: "Siehst du? Aus dem Zehnerstab ist eine Hunderterplatte geworden. Jetzt du! Zieh den anderen Zehnerstab ins Hunderterhaus und jeden Würfel ins Zehnerhaus.",
    tr: "Gördün mü? Onluk çubuk bir yüzlük plaka oldu. Şimdi sen! Öbür onluk çubuğu yüzler evine, her küpü onlar evine taşı.",
  }, // NEW
  // What to move next on the street, by the house the next piece lives in (0 Einer, 1 Zehner, 2 Hunderter).
  moveHint: [
    { de: "Zieh einen Würfel ins Zehnerhaus, ein Haus nach links.", tr: "Bir küpü bir ev sola, onlar evine sürükle." }, // NEW
    { de: "Zieh einen Zehnerstab ins Hunderterhaus, ein Haus nach links.", tr: "Bir onluk çubuğu bir ev sola, yüzler evine sürükle." }, // NEW
    { de: "Zieh eine Hunderterplatte ins Tausenderhaus, ein Haus nach links.", tr: "Bir yüzlük plakayı bir ev sola, binler evine sürükle." }, // NEW
  ] as readonly Bi[],
  moveHelp: [
    {
      de: "Siehst du die kleinen Würfel im Einerhaus? Nimm einen und zieh ihn ins Haus links daneben, ins Zehnerhaus. Dort wird er ein Zehnerstab. Du kannst auch zuerst den Würfel und dann das Haus anklicken.",
      tr: "Birler evindeki küçük küpleri görüyor musun? Birini al ve solundaki eve, onlar evine sürükle. Orada bir onluk çubuk olur. İstersen önce küpe, sonra eve de tıklayabilirsin.",
    }, // NEW
    {
      de: "Siehst du die langen Zehnerstäbe im Zehnerhaus? Nimm einen und zieh ihn ins Haus links daneben, ins Hunderterhaus. Dort wird er eine Hunderterplatte. Du kannst auch zuerst den Zehnerstab und dann das Haus anklicken.",
      tr: "Onlar evindeki uzun onluk çubukları görüyor musun? Birini al ve solundaki eve, yüzler evine sürükle. Orada bir yüzlük plaka olur. İstersen önce çubuğa, sonra eve de tıklayabilirsin.",
    }, // NEW
    {
      de: "Siehst du die grossen Hunderterplatten im Hunderterhaus? Nimm eine und zieh sie ins Haus links daneben, ins Tausenderhaus. Dort wird sie ein Tausenderblock. Du kannst auch zuerst die Hunderterplatte und dann das Haus anklicken.",
      tr: "Yüzler evindeki büyük yüzlük plakaları görüyor musun? Birini al ve solundaki eve, binler evine sürükle. Orada bir binlik blok olur. İstersen önce plakaya, sonra eve de tıklayabilirsin.",
    }, // NEW
  ] as readonly Bi[],
  oneLeft: {
    de: "Hmm, mal 10 heisst: genau ein Haus nach links. Schau, welches Haus jetzt leuchtet, und zieh das Stück dorthin.",
    tr: "Hmm, 10 kere demek: tam bir ev sola. Şimdi parlayan eve bak ve parçayı oraya taşı.",
  }, // NEW
  houseMoved: { de: "Ein ganzes Haus ist umgezogen!", tr: "Bütün bir ev taşındı!" }, // NEW
  moved1: {
    de: "Schau! 2 Hunderterplatten, 3 Zehnerstäbe, und das Einerhaus ist leer. Eine Null hält den Platz frei: 230.",
    tr: "Bak! 2 yüzlük plaka, 3 onluk çubuk ve birler evi boş. Bir sıfır yeri tutuyor: 230.",
  }, // NEW
  again: {
    de: "Nochmal mal 10! Zieh jede Hunderterplatte ins Tausenderhaus, dort wird sie ein Tausenderblock. Und zieh jeden Zehnerstab ins Hunderterhaus, dort wird er eine Hunderterplatte.",
    tr: "Bir daha 10 kere! Her yüzlük plakayı binler evine taşı, orada binlik blok olur. Her onluk çubuğu da yüzler evine taşı, orada yüzlük plaka olur.",
  }, // NEW
  moved2: {
    de: "2300! Jetzt halten zwei Nullen die Plätze frei. Die 2 und die 3 sind einfach weitergezogen.",
    tr: "2300! Şimdi iki sıfır yerleri tutuyor. 2 ve 3 sadece bir ev öteye taşındı.",
  }, // NEW

  // KI-tty wrong on purpose
  claim: {
    de: "Ich habe auch etwas gerechnet! Oma schenkt mir jede Woche 5 Franken. Nach 10 Wochen habe ich also 500 Franken!",
    tr: "Ben de bir şey hesapladım! Babaanne bana her hafta 5 lira veriyor. Yani 10 haftada 500 liram olur!",
  }, // NEW (reworded: she mixes up times 10 and times 100)
  question: {
    de: "Stimmt das? Was meinst du? Drück auf «Stimmt» oder auf «Stimmt nicht».", // neg-ok: quotes the answer button to her claim
    tr: "Doğru mu? Sen ne dersin? «Doğru» ya da «Doğru değil» düğmesine bas.", // neg-ok: quotes the answer button to her claim
  }, // NEW
  hintDecide: { de: "Drück auf «Stimmt» oder auf «Stimmt nicht».", tr: "«Doğru» ya da «Doğru değil» düğmesine bas." }, // NEW neg-ok: quotes the answer button
  helpDecide: {
    de: "Ich sage: 10 Wochen lang 5 Franken gibt 500 Franken. Glaubst du mir? Drück auf «Stimmt» oder auf «Stimmt nicht». Du entscheidest.", // neg-ok: quotes the answer button
    tr: "Ben diyorum ki: 10 hafta boyunca 5 lira, 500 lira eder. Bana inanıyor musun? «Doğru» ya da «Doğru değil» düğmesine bas. Sen karar ver.", // neg-ok: quotes the answer button
  }, // NEW
  helpWhy: {
    de: "Unten liegen drei Karten mit Gründen. Hör sie dir an und drück auf den Grund, der für dich stimmt. Du suchst aus.",
    tr: "Aşağıda sebepleri yazan üç kart var. Onları dinle ve sana doğru gelen sebebe bas. Sen seç.",
  }, // NEW
  agree: { de: "Stimmt", tr: "Doğru" }, // NEW
  disagree: { de: "Stimmt nicht", tr: "Doğru değil" }, // NEW neg-ok: her answer to KI-tty's claim
  claimMath: { de: "10 × 5 Franken = 500 Franken ?", tr: "10 × 5 lira = 500 lira ?" }, // NEW
  weekly: { de: "jede Woche", tr: "her hafta" }, // NEW
  coin: { de: "5 Franken", tr: "5 lira" }, // NEW
  // The face of the big coin.
  coinFace: { de: "5 Fr.", tr: "5 TL" }, // NEW
  fiveFr: (week: number): Bi => ({ de: `Fünfliber aus Woche ${week}`, tr: `${week}. haftanın 5 liralığı` }), // NEW
  agreeHelp: {
    de: "Hmm, zählen wir die Fünfliber. Jede Woche kommt einer dazu.",
    tr: "Hmm, 5 liralıkları sayalım. Her hafta bir tane geliyor.",
  }, // NEW
  countedFive: {
    de: "Das sind 50 Franken. Was meinst du jetzt?",
    tr: "50 lira etti. Şimdi ne dersin?",
  }, // NEW
  fixedMe: { de: "Du hast recht, ich habe mich vertan! Es sind 50 Franken.", tr: "Haklısın, yanılmışım! 50 lira eder." }, // NEW
  inFranken: { de: "in Franken", tr: "lira olarak" }, // NEW
  whyA: {
    de: "Mal 10 zieht jede Ziffer ein Haus nach links. Ins Einerhaus kommt eine neue 0.",
    tr: "10 kere her rakamı bir ev sola taşır. Birler evine yeni bir 0 gelir.",
  }, // NEW
  whyB: { de: "Mal 10 heisst 10 dazu: 5 und 10 gibt 15 Franken.", tr: "10 kere demek 10 eklemek: 5 artı 10, 15 lira eder." }, // NEW
  whyC: { de: "10 Wochen sind 10 Fünfliber, also 10 Franken.", tr: "10 hafta 10 tane 5 liralık eder, yani 10 lira." }, // NEW
  gentleB: {
    de: "Hmm, mal 10 heisst: zehnmal die 5. Schau, wie die Ziffer umzieht.",
    tr: "Hmm, 10 kere demek: on tane 5. Rakamın nasıl taşındığına bak.",
  }, // NEW
  gentleBDone: { de: "50. Die 5 wohnt jetzt im Zehnerhaus.", tr: "50. 5 artık onlar evinde oturuyor." }, // NEW
  gentleC: {
    de: "Hmm, jeder Fünfliber ist 5 Franken wert. Zählen wir in 5er-Schritten.",
    tr: "Hmm, her 5 liralık 5 lira eder. Beşer beşer sayalım.",
  }, // NEW
  gentleCDone: {
    de: "Zusammen sind es 50 Franken.",
    tr: "Hepsi 50 lira eder.",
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
    de: "Durch 10 zieht jede Ziffer ein Haus nach rechts. Die Null im Einerhaus geht weg: 230.",
    tr: "10'a bölmek her rakamı bir ev sağa taşır. Birler evindeki sıfır gider: 230.",
  }, // NEW
  divLine: { de: "Durch 10: ein Haus nach rechts.", tr: "10'a böl: bir ev sağa." }, // NEW
  timesLine: { de: "Mal 10: ein Haus nach links.", tr: "10 kere: bir ev sola." }, // NEW
  idea: {
    de: "Mal 10 ist ein Umzug: Jede Ziffer zieht ein Haus nach links, und eine Null hält den Platz im Einerhaus frei.",
    tr: "10 ile çarpmak bir taşınmadır: Her rakam bir ev sola taşınır ve bir sıfır birler evinin yerini tutar.",
  }, // NEW
  useful: {
    de: "Das brauchst du jeden Tag: Kostet ein Heft 3 Franken, kosten 10 Hefte 30 Franken. Und ein Meter hat 100 Zentimeter, so rechnest du Meter im Kopf in Zentimeter um.",
    tr: "Bunu her gün kullanırsın: Bir defter 3 lira ise 10 defter 30 lira eder. Bir metre 100 santimetredir, böylece metreyi kafadan santimetreye çevirirsin.",
  }, // NEW
  moreBtn: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  moreOrPractice: {
    de: "Willst du noch ein Beispiel? Oder magst du gleich selber üben?",
    tr: "Bir örnek daha ister misin? Yoksa hemen kendin mi denemek istersin?",
  }, // NEW

  // Moving digits by hand (examples and practice)
  before: { de: "Vorher", tr: "Önce" }, // NEW
  after: { de: "Nachher", tr: "Sonra" }, // NEW
  digitIn: (d: number, h: number): Bi => ({ de: `Ziffer ${d} im ${houseName(h).de}`, tr: `${houseName(h).tr}ndeki ${d} rakamı` }), // NEW
  newHouse: (h: number): Bi => ({ de: `Neues ${houseName(h).de}`, tr: `Yeni ${houseName(h).tr}` }), // NEW
  zeroLabel: { de: "Eine Null, sie hält einen Platz frei", tr: "Bir sıfır, bir yeri tutar" }, // NEW
  shiftLeft: (n: number): Bi => ({ de: `Jede Ziffer ${houses(n).de} nach links`, tr: `Her rakam ${houses(n).tr} sola` }), // NEW
  shiftRight: { de: "Jede Ziffer ein Haus nach rechts", tr: "Her rakam bir ev sağa" }, // NEW
  // Hint and help while digits move, one each for 1 left, 2 left, 1 right; then the zeros.
  dsHint1: { de: "Zieh jede Ziffer nach unten, ein Haus nach links.", tr: "Her rakamı aşağıya, bir ev sola sürükle." }, // NEW
  dsHint2: { de: "Zieh jede Ziffer nach unten, zwei Häuser nach links.", tr: "Her rakamı aşağıya, iki ev sola sürükle." }, // NEW
  dsHintR: {
    de: "Zieh die Ziffern nach unten, ein Haus nach rechts. Die Null im Einerhaus bleibt oben.",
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
    de: "Oben in der Reihe «Vorher» stehen die Ziffern. Nimm eine und zieh sie nach unten in die Reihe «Nachher», ein Haus weiter rechts. Die Null im Einerhaus bleibt oben.",
    tr: "Yukarıdaki «Önce» sırasında rakamlar duruyor. Birini al ve aşağıdaki «Sonra» sırasına, bir ev daha sağa sürükle. Birler evindeki sıfır yukarıda kalır.",
  }, // NEW
  zeroHint1: { de: "Zieh die Null nach unten ins Einerhaus.", tr: "Sıfırı aşağıya, birler evine sürükle." }, // NEW
  zeroHint2: { de: "Zieh die Nullen nach unten ins Zehnerhaus und ins Einerhaus.", tr: "Sıfırları aşağıya, onlar evine ve birler evine sürükle." }, // NEW
  zeroHelp: {
    de: "Alle Ziffern sind umgezogen. Unten ganz rechts ist noch etwas leer. Zieh die Null von rechts in das leere Haus. Sie hält den Platz frei.",
    tr: "Bütün rakamlar taşındı. Aşağıda en sağda boş yer kaldı. Sağdaki sıfırı boş eve sürükle. O yeri tutar.",
  }, // NEW
  hintWatchDigit: { de: "Drück auf «Zeig es mir» und schau mir zu.", tr: "«Bana göster» düğmesine bas ve beni izle." }, // NEW
  helpWatchDigit: {
    de: "Drück auf den gelben Knopf «Zeig es mir». Ich ziehe die erste Ziffer vor. Danach bist du dran.",
    tr: "Sarı «Bana göster» düğmesine bas. İlk rakamı ben taşıyayım. Sonra sıra sende.",
  }, // NEW
  // One line per move the story has: mal 10, mal 100, durch 10.
  notThere: {
    left1: { de: "Hmm, ein Haus nach links. Schau, welches Haus jetzt leuchtet.", tr: "Hmm, bir ev sola. Bak, şimdi hangi ev parlıyor." }, // NEW
    left2: { de: "Hmm, zwei Häuser nach links. Schau, welches Haus jetzt leuchtet.", tr: "Hmm, iki ev sola. Bak, şimdi hangi ev parlıyor." }, // NEW
    right1: { de: "Hmm, ein Haus nach rechts. Schau, welches Haus jetzt leuchtet.", tr: "Hmm, bir ev sağa. Bak, şimdi hangi ev parlıyor." }, // NEW
  },
  taken: { de: "Da wohnt schon eine Ziffer. Nimm ein freies Haus.", tr: "Orada zaten bir rakam oturuyor. Boş bir ev seç." }, // NEW
  zeroNow1: { de: "Alle Ziffern sind umgezogen. Unten ist das Einerhaus leer. Zieh die Null von rechts dorthin, sie hält den Platz frei.", tr: "Bütün rakamlar taşındı. Aşağıda birler evi boş. Sağdaki sıfırı oraya sürükle, yeri tutsun." }, // NEW
  zeroNow2: { de: "Alle Ziffern sind umgezogen. Unten sind das Zehnerhaus und das Einerhaus leer. Zieh die Nullen von rechts dorthin, sie halten die Plätze frei.", tr: "Bütün rakamlar taşındı. Aşağıda onlar evi ve birler evi boş. Sağdaki sıfırları oraya sürükle, yerleri tutsunlar." }, // NEW
  zeroWhere: { de: "Hmm, die Null kommt unten in ein leeres Haus ganz rechts.", tr: "Hmm, sıfır aşağıda en sağdaki boş eve gelir." }, // NEW
  zeroGone: {
    de: "Die Null im Einerhaus zieht nach rechts aus der Strasse hinaus. Sie geht weg.",
    tr: "Birler evindeki sıfır sağa, sokağın dışına çıkıyor. O gidiyor.",
  }, // NEW

  // Two more worked examples
  ex: {
    eggs: {
      intro: {
        de: "Opa kauft 10 Schachteln mit je 12 Eiern. Wie viele Eier sind das? Wir rechnen 12 mal 10. Drück auf «Zeig es mir», dann ziehe ich die erste Ziffer vor.",
        tr: "Dede her birinde 12 yumurta olan 10 kutu alıyor. Kaç yumurta eder? 12 kere 10 hesaplıyoruz. «Bana göster» düğmesine bas, ilk rakamı ben taşıyayım.",
      }, // NEW
      demo1: {
        de: "Schau zu, ich zeige es dir. Ich nehme oben die 1 im Zehnerhaus und ziehe sie nach unten, ein Haus nach links, ins Hunderterhaus.",
        tr: "İzle, sana göstereyim. Yukarıdan onlar evindeki 1'i alıyorum ve aşağıya, bir ev sola, yüzler evine taşıyorum.",
      }, // NEW
      demo2: {
        de: "Jetzt du! Zieh die 2 nach unten, ein Haus nach links, ins Zehnerhaus.",
        tr: "Şimdi sen! 2'yi aşağıya, bir ev sola, onlar evine sürükle.",
      }, // NEW
      done: { de: "120 Eier! Und das ganz ohne Zählen.", tr: "120 yumurta! Hem de saymadan." }, // NEW
      pic: { de: "10 Schachteln mit je 12 Eiern", tr: "Her birinde 12 yumurta olan 10 kutu" }, // NEW
    },
    robot: {
      intro: {
        de: "Mein Spielzeugroboter macht 100 Schritte. Jeder Schritt ist 7 Zentimeter lang. Mal 100 heisst: zwei Häuser nach links! Zieh die 7 nach unten ins Hunderterhaus.",
        tr: "Oyuncak robotum 100 adım atıyor. Her adım 7 santimetre. 100 kere demek: iki ev sola! 7'yi aşağıya, yüzler evine sürükle.",
      }, // NEW
      done: {
        de: "700 Zentimeter, das sind 7 Meter. Mal 100 ist einfach zweimal mal 10.",
        tr: "700 santimetre, bu 7 metre eder. 100 kere, art arda iki kez 10 kere demektir.",
      }, // NEW
      pic: { de: "Ein Roboter, 100 Schritte von je 7 Zentimetern", tr: "Bir robot, her biri 7 santimetre olan 100 adım" }, // NEW
    },
  },

  // Practice
  // The MathCard shows the task, so the intro names only the move.
  pTimes10: { de: "Neue Aufgabe! Mal 10: Zieh die Ziffern nach unten, ein Haus nach links.", tr: "Yeni işlem! 10 kere: Rakamları aşağıya, bir ev sola sürükle." }, // NEW
  pTimes100: { de: "Neue Aufgabe! Mal 100: Zieh die Ziffern nach unten, zwei Häuser nach links.", tr: "Yeni işlem! 100 kere: Rakamları aşağıya, iki ev sola sürükle." }, // NEW
  pDiv: { de: "Neue Aufgabe! Durch 10: Zieh die Ziffern nach unten, ein Haus nach rechts.", tr: "Yeni işlem! Bölü 10: Rakamları aşağıya, bir ev sağa sürükle." }, // NEW
  hintPick: { de: "Drück auf die richtige Zahl.", tr: "Doğru sayıya bas." }, // NEW
  helpPick: {
    de: "Zuerst rechnen wir die kleine Aufgabe. Schau die drei Zahlen an und drück auf die richtige. Danach ziehen wir die Ziffern.",
    tr: "Önce küçük işlemi yapıyoruz. Üç sayıya bak ve doğru olana bas. Sonra rakamları taşıyoruz.",
  }, // NEW
  pDone: { de: "Genau! Das Ergebnis steht jetzt auf der Karte.", tr: "Bildin! Sonuç artık kartta yazıyor." }, // NEW
  pMore: { de: "Willst du nochmal mit neuen Zahlen? Oder steiler?", tr: "Yeni sayılarla bir daha ister misin? Yoksa daha zor mu?" }, // NEW
  // The card shows the split: "n × 20 = n × 2 × 10", then "= 2n × 10"; below it "n × 2 = ?".
  s20: {
    de: "Schau: 20 ist 2 mal 10. Also rechnen wir zuerst mal 2 und dann mal 10. Was gibt die Zahl mal 2? Drück auf die richtige Zahl.",
    tr: "Bak: 20, 2 kere 10 demek. Yani önce 2 ile, sonra 10 ile çarpıyoruz. Sayının 2 katı kaç eder? Doğru sayıya bas.",
  }, // NEW
  // b: the tens of the steep "mal b0" rounds, 2 to 9; the card shows "n × b0 = n × b × 10".
  s30: variants([2, 3, 4, 5, 6, 7, 8, 9], (b) => ({
    de: `Schau: ${b}0 ist ${b} mal 10. Also rechnen wir zuerst mal ${b} und dann mal 10. Drück auf die richtige Zahl.`, // num-ok: the subject is b0, 20 to 90
    tr: `Bak: ${b}0, ${b} kere 10 demek. Yani önce ${b} ile, sonra 10 ile çarpıyoruz. Doğru sayıya bas.`,
  })), // NEW
  sFirst: {
    de: "Ja, genau. Und jetzt mal 10: Zieh die Ziffern nach unten, ein Haus nach links.",
    tr: "Evet, doğru. Şimdi 10 kere: Rakamları aşağıya, bir ev sola sürükle.",
  }, // NEW
  sGentle2: {
    de: "Hmm, mal 2 heisst: die Zahl zweimal. Die Zahl und nochmal die gleiche Zahl. Schau nochmal.",
    tr: "Hmm, 2 kere demek: sayıyı iki kez almak. Sayı ve bir tane daha aynı sayı. Bir daha bak.",
  }, // NEW
  sGentle3: variants([2, 3, 4, 5, 6, 7, 8, 9], (b) => ({
    de: `Hmm, zählen wir in ${b}er-Schritten.`,
    tr: `Hmm, ${TR_EACH[b] ?? ""} ${TR_EACH[b] ?? ""} sayalım.`,
  })), // NEW
  sCounted: { de: "Was meinst du jetzt? Drück auf die richtige Zahl.", tr: "Şimdi ne dersin? Doğru sayıya bas." }, // NEW
  group: (b: number): Bi => ({ de: `Eine Gruppe mit ${b}`, tr: `${b} tanelik bir grup` }), // NEW
};
