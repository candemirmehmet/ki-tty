// Story: Oma's square cake of 8 by 8 goes into Mama's new tray of 7 by 9. The strip that sticks out fills
// the empty bottom row, and one piece is always left over: the two neighbours of a number multiply to its
// square minus 1. Every line is a NEW draft for the owner and a native speaker (ADR-0015). Turkish
// "dilim" (a square piece), "kere" with variable numbers, "mahalle şenliği", "tahmin dilimi": [CHECK].
import type { Bi } from "../../kit/index.ts";
import { count, one } from "../../kit/numbers.ts";

const STUECK = { de: ["Stück", "Stücke"], tr: "dilim" } as const;
/** Dative, after "mit". */
const STUECK_DAT = { de: ["Stück", "Stücken"], tr: "dilim" } as const;
const PLATZ = { de: ["Platz", "Plätze"], tr: "yer" } as const;
const STREIFEN = { de: ["Streifen", "Streifen"], tr: "şerit" } as const;

export const T = {
  title: { de: "Omas neues Kuchenblech", tr: "Babaannenin yeni tepsisi" }, // NEW
  intro: { de: "Miau! Oma backt ihren Apfelkuchen immer im gleichen Blech: 8 Stücke breit und 8 Stücke lang. Heute schenkt ihr Mama ein neues Blech: 7 Stücke breit und 9 Stücke lang. Ich habe das neue Blech gestrichelt über den Kuchen gezeichnet. Klick auf Los geht's.", tr: "Miyav! Babaanne elmalı kekini hep aynı tepside yapar: eni 8 dilim, boyu 8 dilim. Bugün anne ona yeni bir tepsi hediye ediyor: eni 7 dilim, boyu 9 dilim. Yeni tepsiyi kesik çizgilerle kekin üstüne çizdim. Hadi başlayalım'a tıkla." }, // NEW num-ok: fixed 7, 8, 9
  helpIntro: { de: "Oben liegt Omas Kuchen, 8 mal 8 Stücke. Die gestrichelte Linie ist Mamas neues Blech, 7 mal 9. Klick auf Los geht's.", tr: "Yukarıda babaannenin keki var: 8 kere 8 dilim. Kesik çizgi annenin yeni tepsisi: 7 kere 9. Hadi başlayalım'a tıkla." }, // NEW num-ok: fixed 8
  lblCake: (n: number): Bi => ({ de: `Kuchen ${n} × ${n}`, tr: `Kek ${n} × ${n}` }), // NEW
  lblTray: (a: number, b: number): Bi => ({ de: `Blech ${a} × ${b}`, tr: `Tepsi ${a} × ${b}` }), // NEW
  gridAria: (n: number, a: number, b: number): Bi => ({ de: `Kuchen ${n} mal ${n} im gestrichelten Blech ${a} mal ${b}`, tr: `${n} kere ${n} dilimlik kek, ${a} kere ${b} dilimlik kesik çizgili tepside` }), // NEW

  // The claim and the slow way: counting row by row.
  claim: { de: "Das ist ganz einfach! Eine Reihe weniger, eine Reihe mehr, also genau gleich viel Kuchen.", tr: "Bu çok kolay! Bir sıra eksik, bir sıra fazla, yani kek tıpatıp aynı miktarda." }, // NEW
  claimAsk: { de: "Was meinst du: Hat es in beiden Blechen gleich viel Kuchen? Klick auf deine Antwort.", tr: "Sen ne dersin: İki tepside de aynı miktarda kek var mı? Cevabına tıkla." }, // NEW
  btnSame: { de: "Gleich viel", tr: "Aynı miktarda" }, // NEW
  btnDiff: { de: "Verschieden viel", tr: "Farklı miktarda" }, // NEW
  hintClaim: { de: "Gleich viel oder verschieden viel? Klick auf deine Antwort.", tr: "Aynı mı, farklı mı? Cevabına tıkla." }, // NEW
  helpClaim: { de: "Ich sage: In Omas Blech und in Mamas Blech hat es genau gleich viel Kuchen. Was glaubst du? Klick auf Gleich viel oder auf Verschieden viel. Danach zählen wir nach.", tr: "Bence babaannenin tepsisinde de annenin tepsisinde de tıpatıp aynı miktarda kek var. Sen ne düşünüyorsun? Aynı miktarda'ya ya da Farklı miktarda'ya tıkla. Sonra birlikte sayarız." }, // NEW
  countAfterSame: { de: "Du glaubst mir. Prüfen wir es trotzdem: Wir zählen beide Bleche, Reihe für Reihe.", tr: "Bana inanıyorsun. Yine de kontrol edelim: İki tepsiyi de sıra sıra sayalım." }, // NEW
  countAfterDiff: { de: "Du glaubst, es ist verschieden viel. Prüfen wir es: Wir zählen beide Bleche, Reihe für Reihe.", tr: "Farklı miktarda olduğunu düşünüyorsun. Kontrol edelim: İki tepsiyi de sıra sıra sayalım." }, // NEW
  countCake: { de: "Zuerst Omas Kuchen. Klick die oberste Reihe an, dann die nächste, bis unten. Ich zähle mit.", tr: "Önce babaannenin keki. En üstteki sıraya dokun, sonra bir sonrakine, en alta kadar. Ben de seninle sayarım." }, // NEW
  hintCountCake: { de: "Klick die nächste Reihe von Omas Kuchen an.", tr: "Babaannenin kekinde sıradaki sıraya dokun." }, // NEW
  helpCountCake: { de: "Omas Kuchen hat 8 Reihen. Klick die Reihe an, die leuchtet. Am Ende jeder Reihe steht, wie viele Stücke es bis dort sind.", tr: "Babaannenin kekinde 8 sıra var. Parlayan sıraya dokun. Her sıranın sonunda, oraya kadar kaç dilim olduğu yazar." }, // NEW num-ok: fixed 8
  cakeDone: { de: "64 Stücke Kuchen. Jetzt Mamas Blech: Klick seine Reihen an, von oben bis ganz unten.", tr: "Kekte 64 dilim var. Şimdi annenin tepsisi: Sıralarına yukarıdan en alta kadar dokun." }, // NEW num-ok: fixed 64
  hintCountTray: { de: "Klick die nächste Reihe von Mamas Blech an.", tr: "Annenin tepsisinde sıradaki sıraya dokun." }, // NEW
  helpCountTray: { de: "Mamas Blech ist gestrichelt. Jede Reihe darin hat 7 Plätze, auch die leere Reihe ganz unten. Klick die Reihe an, die leuchtet.", tr: "Annenin tepsisi kesik çizgili. İçindeki her sırada 7 yer var, en alttaki boş sırada da. Parlayan sıraya dokun." }, // NEW num-ok: fixed 7
  trayDone: { de: "63 Plätze im neuen Blech, 64 Stücke Kuchen. Hm! Ich war mir so sicher. Woher kommt der Unterschied? Klick auf Weiter.", tr: "Yeni tepside 63 yer, kekte 64 dilim. Hmm! Çok emindim. Bu fark nereden geliyor? Devam'a tıkla." }, // NEW num-ok: fixed 63, 64
  rowTapAria: { de: "Nächste Reihe zählen", tr: "Sıradaki sırayı say" }, // NEW
  helpNext: { de: "Hier ist alles fertig. Klick auf Weiter.", tr: "Burada her şey tamam. Devam'a tıkla." }, // NEW

  // The tool: the strip that sticks out.
  stripOffer: { de: "Hier ist mein Werkzeug: der Streifen rechts. Er ragt aus Mamas Blech hinaus. Zieh ihn in die leere Reihe unten, oder klick zuerst ihn an und dann die Reihe.", tr: "İşte aracım: sağdaki şerit. Annenin tepsisinin dışına taşıyor. Onu aşağıdaki boş sıraya sürükle ya da önce ona, sonra sıraya tıkla." }, // NEW
  hintStrip: { de: "Zieh den Streifen rechts in die leere Reihe unten.", tr: "Sağdaki şeridi aşağıdaki boş sıraya sürükle." }, // NEW
  helpStrip: { de: "Rechts ragt ein Streifen aus dem gestrichelten Blech. Zieh ihn in die leere Reihe ganz unten. Die Stücke rutschen eines nach dem anderen hinein.", tr: "Sağda kesik çizgili tepsinin dışına taşan bir şerit var. Onu en alttaki boş sıraya sürükle. Dilimler birer birer içine kayar." }, // NEW
  stripToPlate: { de: "Der Streifen kommt in die leere Reihe unten im Blech.", tr: "Şerit tepsinin alttaki boş sırasına gidiyor." }, // NEW
  stripAria: (n: number): Bi => ({ de: `Streifen mit ${count(n, STUECK_DAT).de}`, tr: `${n} dilimlik şerit` }), // NEW
  rowSpotAria: { de: "Leere Reihe unten", tr: "Alttaki boş sıra" }, // NEW
  rowNextAria: { de: "Nächste leere Reihe", tr: "Sıradaki boş sıra" }, // NEW
  plateAria: { de: "Teller", tr: "Tabak" }, // NEW
  stripMoved: { de: "Die neue Reihe ist voll. Schau auf den Teller!", tr: "Yeni sıra doldu. Tabağa bak!" }, // NEW
  feedAsk: { de: "Dieses Stück ist übrig. Zieh es zu mir, bitte!", tr: "Bu dilim arta kaldı. Onu bana sürükle, lütfen!" }, // NEW
  hintFeed: { de: "Zieh das Stück vom Teller zu mir.", tr: "Tabaktaki dilimi bana sürükle." }, // NEW
  helpFeed: { de: "Auf dem Teller liegt ein Stück Kuchen. Zieh es zu mir, oder klick es an. Ich esse es gern.", tr: "Tabakta bir dilim kek var. Onu bana sürükle ya da üstüne tıkla. Seve seve yerim." }, // NEW
  leftoverAria: { de: "Stück auf dem Teller, für KI-tty", tr: "Tabaktaki dilim, KI-tty için" }, // NEW
  yum: { de: "Mmh, Omas Apfelkuchen! Jetzt liegt der Kuchen genau im neuen Blech. Klick auf Weiter.", tr: "Mmm, babaannenin elmalı keki! Şimdi kek tam yeni tepsinin içinde. Devam'a tıkla." }, // NEW

  // WHY.
  whyAsk: { de: "Ein Stück ist übrig geblieben. Warum? Wähle einen Grund.", tr: "Bir dilim arta kaldı. Neden? Bir sebep seç." }, // NEW
  reasonStrip: { de: "Der Streifen ist 8 Stücke lang, die neue Reihe braucht nur 7.", tr: "Şerit 8 dilim uzunluğunda, yeni sıraya sadece 7 dilim sığıyor." }, // NEW num-ok: fixed 8
  reasonAte: { de: "KI-tty hat heimlich ein Stück genascht.", tr: "KI-tty gizlice bir dilim yedi." }, // NEW
  reasonLonger: { de: "Die neue Reihe ist länger als der Streifen.", tr: "Yeni sıra şeritten daha uzun." }, // NEW
  whyAte: { de: "Ich habe nur das Stück vom Teller gegessen, und erst am Schluss. Zählen wir: zuerst der Streifen, dann die neue Reihe.", tr: "Ben sadece tabaktaki dilimi yedim, hem de en sonunda. Sayalım: önce şerit, sonra yeni sıra." }, // NEW
  whyLonger: { de: "Zählen wir beide: zuerst die Stücke im Streifen, dann die Plätze in der neuen Reihe.", tr: "İkisini de sayalım: önce şeritteki dilimleri, sonra yeni sıradaki yerleri." }, // NEW
  whyAgain: { de: "Der Streifen hatte 8 Stücke, die neue Reihe hat 7 Plätze. Wähle noch einmal einen Grund.", tr: "Şeritte 8 dilim vardı, yeni sırada 7 yer var. Bir sebep daha seç." }, // NEW num-ok: fixed 7, 8
  hintWhy: { de: "Klick auf den Grund, der passt.", tr: "Uyan sebebe tıkla." }, // NEW
  helpWhy: { de: "Auf den Karten stehen drei Gründe. Klick den gestrichelten Streifen rechts an, dann zähle ich ihn und die neue Reihe. Klick dann auf den Grund, der passt.", tr: "Kartlarda üç sebep yazıyor. Sağdaki kesik çizgili şeride dokun, ben onu ve yeni sırayı sayayım. Sonra uyan sebebe tıkla." }, // NEW
  ghostAria: { de: "Hier lag der Streifen. Zum Zählen anklicken", tr: "Şerit burada duruyordu. Saymak için dokun" }, // NEW
  whyRight: { de: "Genau! Der Streifen ist so lang, wie Omas Kuchen breit ist: 8. Die neue Reihe ist so lang, wie Mamas Blech breit ist: 7. Also bleibt 1 Stück übrig.", tr: "Aynen öyle! Şerit, babaannenin keki ne kadar enliyse o kadar uzun: 8. Yeni sıra, annenin tepsisi ne kadar enliyse o kadar uzun: 7. Bu yüzden 1 dilim arta kalıyor." }, // NEW num-ok: fixed 1
  whyClaimWrong: { de: "Eine Reihe weniger und eine Reihe mehr gibt also 1 Stück weniger. Da habe ich mich geirrt. Klick auf Weiter.", tr: "Demek ki bir sıra eksik, bir sıra fazla, 1 dilim eksik ediyor. Yanılmışım. Devam'a tıkla." }, // NEW num-ok: fixed 1

  // The prediction: 5 by 5 and 10 by 10.
  predictIntro: { de: "Jetzt ein kleiner Kuchen: 5 mal 5, für ein Blech 4 mal 6. Bevor du schiebst: Wie viele Stücke bleiben übrig? Zieh so viele Tipp-Stücke auf den Teller, wie du glaubst. Dann klick auf Mein Tipp steht.", tr: "Şimdi küçük bir kek: 5 kere 5, 4 kere 6 dilimlik bir tepsi için. Kaydırmadan önce: Kaç dilim arta kalır? Kaç dilim arta kalacak sanıyorsan, o kadar tahmin dilimini tabağa sürükle. Sonra Tahminim hazır'a tıkla." }, // NEW
  hintGuess: { de: "Leg deinen Tipp auf den Teller und klick auf Mein Tipp steht.", tr: "Tahminini tabağa koy ve Tahminim hazır'a tıkla." }, // NEW
  helpGuess: { de: "Rechts liegen Tipp-Stücke. Zieh so viele auf den Teller, wie Stücke übrig bleiben werden. Null ist auch ein Tipp, dann bleibt der Teller leer. Ein Klick auf den Teller holt ein Tipp-Stück zurück. Dann klick auf Mein Tipp steht.", tr: "Sağda tahmin dilimleri var. Kaç dilim arta kalacaksa o kadarını tabağa sürükle. Sıfır da bir tahmin, o zaman tabak boş kalır. Tabağa tıklarsan bir tahmin dilimi geri gelir. Sonra Tahminim hazır'a tıkla." }, // NEW
  tipBtn: { de: "Mein Tipp steht", tr: "Tahminim hazır" }, // NEW
  tipRow: { de: "Dein Tipp", tr: "Tahminin" }, // NEW: the chip under the pile once the tip is set
  spareAria: { de: "Tipp-Stück", tr: "Tahmin dilimi" }, // NEW
  pileAria: { de: "Tipp-Stücke", tr: "Tahmin dilimleri" }, // NEW
  guessSet: (g: number): Bi => ({ de: `Dein Tipp: ${count(g, STUECK).de}. Jetzt zieh den Streifen in die leere Reihe.`, tr: `Tahminin: ${g} dilim. Şimdi şeridi boş sıraya sürükle.` }), // NEW
  resultHit: (left: number, n: number, row: number): Bi => ({ de: `Übrig ${one(left, "bleibt", "bleiben")} ${count(left, STUECK).de}, genau wie dein Tipp. Der Streifen hat ${count(n, STUECK).de}, die neue Reihe ${count(row, PLATZ).de}.`, tr: `Tahmin ettiğin gibi ${left} dilim arta kaldı. Şeritte ${n} dilim var, yeni sırada ${row} yer.` }), // NEW
  resultMiss: (g: number, left: number, n: number, row: number): Bi => ({ de: `Dein Tipp war ${g}. Übrig ${one(left, "bleibt", "bleiben")} ${count(left, STUECK).de}: Der Streifen hat ${count(n, STUECK).de}, die neue Reihe ${count(row, PLATZ).de}.`, tr: `Tahminin ${g} idi. ${left} dilim arta kaldı: Şeritte ${n} dilim var, yeni sırada ${row} yer.` }), // NEW num-ok: g is a bare tip number
  feedAgain: { de: "Und das Stück auf dem Teller? Zieh es zu mir!", tr: "Ya tabaktaki dilim? Onu bana sürükle!" }, // NEW
  predictBig: { de: "Jetzt ein grosser Kuchen: 10 mal 10, für ein Blech 9 mal 11. Leg zuerst deinen Tipp auf den Teller.", tr: "Şimdi büyük bir kek: 10 kere 10, 9 kere 11 dilimlik bir tepsi için. Önce tahminini tabağa koy." }, // NEW
  predictDone: { de: "5 mal 5 und 10 mal 10: Jedes Mal bleibt genau 1 Stück übrig. Klick auf Weiter.", tr: "5 kere 5 ve 10 kere 10: Her seferinde tam 1 dilim arta kalıyor. Devam'a tıkla." }, // NEW num-ok: fixed 1

  // Big: 20 by 20 watched, then 29 by 31 in the head.
  bigIntro: { de: "Fürs Quartierfest backt Oma einen Riesenkuchen: 20 mal 20 Stücke. Mamas grosses Blech ist 19 mal 21. Klick auf Los geht's und schau zu, wie ich den Streifen schiebe.", tr: "Mahalle şenliği için babaanne kocaman bir kek yapıyor: 20 kere 20 dilim. Annenin büyük tepsisi 19 kere 21. Hadi başlayalım'a tıkla ve şeridi nasıl kaydırdığımı izle." }, // NEW
  hintGo: { de: "Klick auf Los geht's und schau zu.", tr: "Hadi başlayalım'a tıkla ve izle." }, // NEW
  helpGo: { de: "Hier ist ein grosser Kuchen. Klick auf Los geht's, dann schiebe ich den Streifen in die leere Reihe. Du schaust zu.", tr: "İşte büyük bir kek. Hadi başlayalım'a tıkla, sonra şeridi ben boş sıraya kaydırırım. Sen izle." }, // NEW
  bigWatched: { de: "20 mal 20 sind 400 Stücke. Im Streifen 20, in der neuen Reihe 19 Plätze. Jetzt du: Wie viel ist 19 mal 21?", tr: "20 kere 20, 400 dilim eder. Şeritte 20 dilim, yeni sırada 19 yer. Şimdi sen: 19 kere 21 kaç eder?" }, // NEW num-ok: fixed 19, 20, 400
  lblProduct: { de: "Ergebnis", tr: "Sonuç" }, // NEW
  hintProduct: { de: "Wähle das Ergebnis.", tr: "Sonucu seç." }, // NEW
  helpProduct: (sq: number, side: number, left: number): Bi => ({ de: `Der Quadratkuchen hat ${side} mal ${side} Stücke, das sind ${sq}. Auf dem Teller ${one(left, "liegt", "liegen")} ${count(left, STUECK).de}. Wähle, wie viele im Blech liegen.`, tr: `Kare kekte ${side} kere ${side} dilim var, yani ${sq}. Tabakta ${left} dilim duruyor. Tepside kaç dilim olduğunu seç.` }), // NEW num-ok: sq is a square of 8 or more
  bigProdRight: { de: "Genau: 400 minus 1, also 399. Das geht ganz im Kopf.", tr: "Aynen öyle: 400 eksi 1, yani 399. Bu tamamen kafadan olur." }, // NEW
  big2Intro: { de: "Jetzt eine Karte für dich: 29 mal 31. Welcher Quadratkuchen gehört dazu? Wähle ihn.", tr: "Şimdi senin için bir kart: 29 kere 31. Hangi kare kek buna uyar? Onu seç." }, // NEW
  lblSquare: { de: "Quadrat", tr: "Kare" }, // NEW
  sqText: (s: number): string => `${s} × ${s} = ${s * s}`, // NEW: digits only, the same in both languages
  hintSquare: { de: "Wähle den passenden Quadratkuchen.", tr: "Uyan kare keki seç." }, // NEW
  helpSquare: (a: number, b: number): Bi => ({ de: `Auf der Karte steht ${a} mal ${b}. Der Quadratkuchen hat als Seite die Zahl genau dazwischen. Klick unten das Quadrat mit dieser Seite an.`, tr: `Kartta ${a} kere ${b} yazıyor. Kare kekin kenarı, tam aradaki sayı. Aşağıda bu kenarı olan kareye dokun.` }), // NEW
  squareMid: (a: number, b: number): Bi => ({ de: `Die Seite liegt genau in der Mitte zwischen ${a} und ${b}. Wähle noch einmal.`, tr: `Kenar, ${a} ile ${b} sayılarının tam ortasında. Bir daha seç.` }), // NEW
  big2Guess: { de: "30 mal 30, also 900 Stücke. Wie viele bleiben übrig, wenn der Streifen in die neue Reihe rutscht? Leg deinen Tipp auf den Teller.", tr: "30 kere 30, yani 900 dilim. Şerit yeni sıraya kayınca kaç dilim arta kalır? Tahminini tabağa koy." }, // NEW num-ok: fixed 900
  big2Show: { de: "Hier ist der Kuchen 30 mal 30. Klick auf Los geht's und schau zu, wie ich den Streifen schiebe.", tr: "İşte 30 kere 30 dilimlik kek. Hadi başlayalım'a tıkla ve şeridi nasıl kaydırdığımı izle." }, // NEW
  big2Hit: { de: "1 Stück übrig, wie dein Tipp. 29 mal 31 ist 900 minus 1: 899. Klick auf Weiter.", tr: "Tahmin ettiğin gibi 1 dilim arta kaldı. 29 kere 31, 900 eksi 1: 899. Devam'a tıkla." }, // NEW num-ok: fixed 1
  big2Miss: (g: number): Bi => ({ de: `Dein Tipp war ${g}. Übrig bleibt 1 Stück, wie bei allen Nachbarn. 29 mal 31 ist 900 minus 1: 899. Klick auf Weiter.`, tr: `Tahminin ${g} idi. Bütün komşularda olduğu gibi 1 dilim arta kaldı. 29 kere 31, 900 eksi 1: 899. Devam'a tıkla.` }), // NEW num-ok: fixed 1, g bare

  // The idea and what it is good for.
  idea: { de: "Das ist der Trick: Nimm die zwei Nachbarn einer Zahl mal, und du bekommst ihr Quadrat minus 1. 7 mal 9 ist 8 mal 8 minus 1, also 63. Der Streifen ist immer 1 Stück länger als die neue Reihe.", tr: "İşte numara: Bir sayının iki komşusunu çarparsan, o sayının karesinin 1 eksiğini bulursun. 7 kere 9, 8 kere 8'in 1 eksiği, yani 63. Şerit her zaman yeni sıradan 1 dilim daha uzun." }, // NEW num-ok: fixed 1
  ideaUse: { de: "So rechnest du grosse Aufgaben im Kopf: 49 mal 51 ist 50 mal 50 minus 1, also 2499. Klick die Karten an, dann klick auf Jetzt üben.", tr: "Böylece büyük işlemleri kafadan yaparsın: 49 kere 51, 50 kere 50'nin 1 eksiği, yani 2499. Kartlara dokun, sonra Şimdi dene'ye tıkla." }, // NEW
  helpIdea: { de: "Die Karten unten zeigen den Trick bei Opa, Papa und Mama. Klick eine an, dann erzähle ich sie. Mit Jetzt üben geht es weiter.", tr: "Aşağıdaki kartlar numarayı dede, baba ve annede gösteriyor. Birine dokun, anlatayım. Şimdi dene ile devam edersin." }, // NEW
  hintIdea: { de: "Klick eine Karte an, oder klick auf Jetzt üben.", tr: "Bir karta dokun ya da Şimdi dene'ye tıkla." }, // NEW: the hint the kit asks for in every step where she acts
  exTulipTitle: { de: "Opas Tulpen", tr: "Dedenin laleleri" }, // NEW
  exTulip: { de: "Opa setzt 29 Reihen mit je 31 Tulpenzwiebeln. 30 mal 30 ist 900, minus 1: 899 Zwiebeln.", tr: "Dede 29 sıraya 31'er lale soğanı dikiyor. 30 kere 30, 900 eder, 1 eksiği: 899 soğan." }, // NEW num-ok: fixed 899, 31
  exBreadTitle: { de: "Papas Brötli", tr: "Babanın poğaçaları" }, // NEW
  exBread: { de: "Papa legt Brötli aufs Blech: 9 Reihen mit je 11 Brötli. 10 mal 10 ist 100, minus 1: 99 Brötli.", tr: "Baba tepsiye poğaça diziyor: 9 sıra, her sırada 11 poğaça. 10 kere 10, 100 eder, 1 eksiği: 99 poğaça." }, // NEW num-ok: fixed 9, 11, 99
  exGuetzliTitle: { de: "Mamas Guetzli", tr: "Annenin kurabiyeleri" }, // NEW
  exGuetzli: { de: "Mama legt Guetzli aufs Blech: 6 Reihen mit je 10. 6 und 10 sind je 2 Schritte von 8 weg. Dann bleibt eine Ecke von 2 mal 2: 64 minus 4, also 60 Guetzli.", tr: "Anne tepsiye kurabiye diziyor: 6 sıra, her sırada 10 kurabiye. 6 ve 10, 8'den ikişer adım uzakta. O zaman 2'ye 2 kurabiyelik bir köşe arta kalır: 64 eksi 4, yani 60 kurabiye." }, // NEW num-ok: fixed 2, 6, 60

  // Practice.
  pScene: (a: number, b: number): Bi => ({ de: `Neue Karte: ${a} mal ${b}. Welcher Quadratkuchen gehört dazu? Wähle ihn.`, tr: `Yeni kart: ${a} kere ${b}. Hangi kare kek buna uyar? Onu seç.` }), // NEW
  pSideRight: (n: number, a: number, b: number): Bi => ({ de: `${n} mal ${n} ist ${n * n}. Dieser Kuchen kommt ins Blech ${a} mal ${b}. Wie viele Stücke bleiben übrig? Leg deinen Tipp auf den Teller.`, tr: `${n} kere ${n}, ${n * n} eder. Bu kek, ${a} kere ${b} dilimlik tepsiye giriyor. Kaç dilim arta kalır? Tahminini tabağa koy.` }), // NEW
  guessSetCols: (g: number): Bi => ({ de: `Dein Tipp: ${count(g, STUECK).de}. Jetzt zieh die Streifen, einen nach dem anderen, in die leeren Reihen.`, tr: `Tahminin: ${g} dilim. Şimdi şeritleri birer birer boş sıralara sürükle.` }), // NEW
  hintCols: { de: "Zieh den leuchtenden Streifen in die nächste leere Reihe.", tr: "Parlayan şeridi sıradaki boş sıraya sürükle." }, // NEW
  helpCols: (d: number): Bi => ({ de: `Rechts ragen ${count(d, STREIFEN).de} aus dem Blech, unten warten ${d} leere Reihen. Zieh den leuchtenden Streifen in die nächste leere Reihe, dann den nächsten.`, tr: `Sağda tepsinin dışına ${d} şerit taşıyor, altta ${d} boş sıra bekliyor. Parlayan şeridi sıradaki boş sıraya sürükle, sonra bir sonrakini.` }), // NEW num-ok: d is 2 or 3
  pAHit: (left: number, d: number): Bi => ({ de: `${count(left, STUECK).de} übrig, wie dein Tipp: eine Ecke von ${d} mal ${d}.`, tr: `Tahmin ettiğin gibi ${left} dilim arta kaldı: ${d} kere ${d} dilimlik bir köşe.` }), // NEW
  pAMiss: (g: number, left: number, d: number): Bi => ({ de: `Dein Tipp war ${g}. Übrig bleibt eine Ecke von ${d} mal ${d}: ${count(left, STUECK).de}.`, tr: `Tahminin ${g} idi. ${d} kere ${d} dilimlik bir köşe arta kaldı: ${left} dilim.` }), // NEW
  pProductAsk: (a: number, b: number): Bi => ({ de: `Also: Wie viel ist ${a} mal ${b}?`, tr: `Peki: ${a} kere ${b} kaç eder?` }), // NEW
  pRight: (a: number, b: number, sq: number, left: number): Bi => ({ de: `${a} mal ${b} ist ${sq} minus ${left}: ${sq - left}.`, tr: `${a} kere ${b}, ${sq} eksi ${left}: ${sq - left}.` }), // NEW
  pIsSquare: (sq: number): Bi => ({ de: `${sq} ist der ganze Quadratkuchen, auch das, was auf dem Teller liegt. Was bleibt im Blech? Wähle noch einmal.`, tr: `${sq}, tabaktakiler de dahil bütün kare kek. Tepside ne kalıyor? Bir daha seç.` }), // NEW
  pOtherSquare: (x: number, t: number, sq: number): Bi => ({ de: `${x} gehört zu einem anderen Quadratkuchen. Unserer ist ${t} mal ${t}, also ${sq}. Wähle noch einmal.`, tr: `${x}, başka bir kare kekin sonucu. Bizimki ${t} kere ${t}, yani ${sq}. Bir daha seç.` }), // NEW
  pPlus: { de: "Was auf dem Teller liegt, kommt aus dem Blech weg. Also rechnen wir minus. Wähle noch einmal.", tr: "Tabaktakiler tepsiden çıkıyor. Yani çıkarma yapıyoruz. Bir daha seç." }, // NEW
  pMinusOne: (left: number): Bi => ({ de: `Zähl den Teller: Diesmal ${one(left, "liegt", "liegen")} dort ${count(left, STUECK).de}. Wähle noch einmal.`, tr: `Tabağı say: Bu sefer orada ${left} dilim var. Bir daha seç.` }), // NEW
  pOtherMinus: (left: number): Bi => ({ de: `Auf dem Teller ${one(left, "liegt", "liegen")} ${count(left, STUECK).de}. Zieh genau so viele vom Quadrat ab. Wähle noch einmal.`, tr: `Tabakta ${left} dilim var. Kareden tam o kadar çıkar. Bir daha seç.` }), // NEW
  pNext: { de: "Klick auf Nochmal für eine neue Karte, oder auf Steiler.", tr: "Yeni bir kart için Bir daha'ya ya da Daha zor'a tıkla." }, // NEW
  helpPDone: { de: "Diese Karte ist fertig. Klick auf Nochmal für eine neue Karte. Mit Steiler werden die Karten kniffliger.", tr: "Bu kart tamam. Yeni bir kart için Bir daha'ya tıkla. Daha zor ile kartlar biraz daha çetin olur." }, // NEW
  pBScene: (a: number, b: number): Bi => ({ de: `Neue Karte: ${a} mal ${b}. Diesmal nur im Kopf. Welches Quadrat gehört dazu?`, tr: `Yeni kart: ${a} kere ${b}. Bu sefer sadece kafadan. Hangi kare buna uyar?` }), // NEW
  pBSquareRight: (t: number): Bi => ({ de: `${t} mal ${t} ist ${t * t}. Wie viele Stücke bleiben übrig? Leg deinen Tipp auf den Teller.`, tr: `${t} kere ${t}, ${t * t} eder. Kaç dilim arta kalır? Tahminini tabağa koy.` }), // NEW
  pB1Hit: (t: number): Bi => ({ de: `1 Stück übrig, wie dein Tipp. ${t - 1} und ${t + 1} sind die Nachbarn von ${t}.`, tr: `Tahmin ettiğin gibi 1 dilim arta kaldı. ${t - 1} ve ${t + 1}, ${t} sayısının komşuları.` }), // NEW num-ok: fixed 1
  pB1Miss: (g: number, t: number): Bi => ({ de: `Dein Tipp war ${g}. ${t - 1} und ${t + 1} sind die Nachbarn von ${t}: Übrig bleibt 1 Stück.`, tr: `Tahminin ${g} idi. ${t - 1} ve ${t + 1}, ${t} sayısının komşuları: 1 dilim arta kaldı.` }), // NEW num-ok: fixed 1, g bare
  pBHit: (left: number, d: number, t: number): Bi => ({ de: `Übrig bleiben ${count(left, STUECK).de}, wie dein Tipp. ${t - d} und ${t + d} sind je ${d} Schritte von ${t} weg: Das gibt eine Ecke von ${d} mal ${d}.`, tr: `Tahmin ettiğin gibi ${left} dilim arta kaldı. ${t - d} ve ${t + d}, ${t} sayısından ${d} adım uzakta: Bu da ${d} kere ${d} dilimlik bir köşe yapar.` }), // NEW num-ok: left is 4 or 9, d is 2 or 3
  pBMiss: (g: number, left: number, d: number, t: number): Bi => ({ de: `Dein Tipp war ${g}. ${t - d} und ${t + d} sind je ${d} Schritte von ${t} weg. Das gibt eine Ecke von ${d} mal ${d}: ${count(left, STUECK).de}.`, tr: `Tahminin ${g} idi. ${t - d} ve ${t + d}, ${t} sayısından ${d} adım uzakta. Bu da ${d} kere ${d} dilimlik bir köşe yapar: ${left} dilim.` }), // NEW num-ok: d is 2 or 3, g bare
} as const;
