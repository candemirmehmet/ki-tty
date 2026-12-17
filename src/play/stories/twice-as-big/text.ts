// Story: Oma wants Mama's small cake twice as big. Twice as long and twice as wide holds 4 small cakes, three
// times holds 9. Every line is a NEW draft for the owner (ADR-0015). Turkish "kâse hamur", "kova boya",
// "file lale soğanı" and "kare pizza" from the "fırın": [CHECK] with the family.
import { variants } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";

/** A practice pair [a along, d down] as one key, 10 a + d (practice.tsx NORMAL_PAIRS and STEEP_PAIRS). */
export const pairKey = (a: number, d: number): number => 10 * a + d;
const pairOf = (v: number): [a: number, d: number] => [Math.floor(v / 10), v % 10];
const PAIRS = [22, 33, 21, 12, 44, 23, 32];
const FAC_DE: Readonly<Record<number, string>> = { 1: "gleich", 2: "zweimal so", 3: "dreimal so", 4: "viermal so" };
const FAC_TR: Readonly<Record<number, string>> = { 1: "aynı", 2: "iki katı", 3: "üç katı", 4: "dört katı" };

export const T = {
  title: { de: "Zweimal so gross", tr: "İki kat büyük" }, // NEW
  intro: { de: "Miau! Mama hat einen kleinen Apfelkuchen gebacken. Er liegt auf einem Blech: 2 Reihen zu 3 Stück. Für Opas Geburtstag wünscht sich Oma den Kuchen zweimal so gross: zweimal so lang und zweimal so breit. Wie viel Teig braucht Mama dafür?", tr: "Miyav! Anne küçük bir elmalı kek pişirdi. Kek bir tepside duruyor: 2 sıra, her sırada 3 dilim. Babaanne, dedenin doğum günü için bu kekin iki kat büyüğünü istiyor: boyu iki katı, eni de iki katı. Anne bunun için ne kadar hamur hazırlamalı?" }, // NEW num-ok: fixed 2 and 3
  helpIntro: { de: "Heute backen wir mit Mama. Klick auf Los geht's, dann fangen wir an.", tr: "Bugün anneyle kek pişiriyoruz. Hadi başlayalım'a tıkla, sonra başlıyoruz." }, // NEW
  hintIntro: { de: "Klick auf Los geht's.", tr: "Hadi başlayalım'a tıkla." }, // NEW

  // Mama's tray, counted piece by piece.
  smallGo: { de: "Das ist Mamas Blech. Tipp jedes Stück Kuchen einmal an und zähl mit mir.", tr: "Bu, annenin tepsisi. Her kek dilimine bir kez dokun ve benimle say." }, // NEW
  hintCount: { de: "Tipp jedes Stück einmal an.", tr: "Her dilime bir kez dokun." }, // NEW
  helpSmall: { de: "Links liegt Mamas kleiner Kuchen auf dem Blech. Tipp ein Stück nach dem anderen an, oben links fängst du an. Jedes Stück bekommt eine Zahl.", tr: "Solda annenin küçük keki tepside duruyor. Dilimlere tek tek dokun, sol üstten başla. Her dilim bir sayı alır." }, // NEW
  countedTwice: { de: "Dieses Stück ist schon gezählt. Tipp ein Stück mit hellem Rand an.", tr: "Bu dilim zaten sayıldı. Açık renk çerçeveli bir dilime dokun." }, // NEW
  counted: { de: "6 Stück aus 1 Schüssel Teig. Schau jetzt Omas grosses Blech an: 6 Stück lang statt 3, und 4 Stück breit statt 2.", tr: "1 kâse hamurdan 6 dilim. Şimdi babaannenin büyük tepsisine bak: boyu 3 yerine 6 dilim, eni 2 yerine 4 dilim." }, // NEW num-ok: fixed numbers, 1 Schüssel written singular
  hintNext: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
  helpSmallDone: { de: "Mamas Kuchen hat 6 Stück. Omas Blech ist zweimal so lang und zweimal so breit. Klick auf Weiter.", tr: "Annenin kekinde 6 dilim var. Babaannenin tepsisinin boyu iki katı, eni de iki katı. Devam'a tıkla." }, // NEW num-ok: fixed 6

  // KI-tty's claim and her prediction.
  claim: { de: "Das ist ganz einfach: Zweimal so gross heisst 2 Schüsseln Teig. Ich bin mir sicher!", tr: "Bu çok kolay: İki kat büyük demek 2 kâse hamur demek. Eminim!" }, // NEW num-ok: fixed 2, KI-tty's wrong claim she judges on the board
  predictAsk: { de: "Was meinst du? Wie viele kleine Kuchen passen in Omas grosses Blech? Wähl eine Zahl.", tr: "Sen ne dersin? Babaannenin büyük tepsisine kaç küçük kek sığar? Bir sayı seç." }, // NEW
  hintPredict: { de: "Wähl eine Zahl.", tr: "Bir sayı seç." }, // NEW
  helpClaim: { de: "Links ist Mamas Kuchen, rechts Omas leeres Blech. Schau, wie lang und wie breit es ist. Dann klick auf eine Zahl: So viele kleine Kuchen passen hinein, meinst du.", tr: "Solda annenin keki, sağda babaannenin boş tepsisi var. Tepsinin boyuna ve enine bak. Sonra bir sayıya tıkla: Sence tepsiye bu kadar küçük kek sığar." }, // NEW
  predicted: { de: "Dein Tipp ist gewählt. Ich lege meine 2 Kuchen hinein. Schau zu!", tr: "Tahminini seçtin. Ben 2 kekimi koyuyorum. İzle!" }, // NEW num-ok: fixed 2, Kuchen same in both numbers
  claimShown: { de: "So, 2 Schüsseln, 2 Kuchen. Oh, unten im Blech ist noch viel Platz!", tr: "İşte, 2 kâse, 2 kek. Aa, tepsinin alt kısmında hâlâ çok yer var!" }, // NEW num-ok: fixed 2

  // Filling Oma's tray.
  fillGo: { de: "Füll Omas Blech ganz mit Kuchen wie dem von Mama. Zieh einen Kuchen vom Stapel auf einen leeren Platz im Blech.", tr: "Babaannenin tepsisini annenin keki gibi keklerle doldur. Yığından bir keki tepsideki boş bir yere sürükle." }, // NEW
  hintFill: { de: "Zieh Kuchen vom Stapel ins Blech, bis es voll ist.", tr: "Tepsi dolana kadar yığından tepsiye kek sürükle." }, // NEW
  helpFill: { de: "Links unten liegt ein Stapel mit Kuchen wie dem von Mama. Zieh einen Kuchen in Omas Blech, oder klick ihn an und dann den Platz. Füll das Blech, bis alles voll ist.", tr: "Sol altta annenin keki gibi keklerden bir yığın var. Bir keki babaannenin tepsisine sürükle ya da önce keke, sonra yere tıkla. Tepsi tamamen dolana kadar devam et." }, // NEW
  takenCake: { de: "Dieser Platz ist schon belegt. Leg den Kuchen auf einen leeren Platz.", tr: "Bu yer zaten dolu. Keki boş bir yere koy." }, // NEW
  takenPizza: { de: "Dieses Feld ist schon belegt. Leg die Pizza auf ein freies Feld.", tr: "Bu bölme zaten dolu. Pizzayı boş bir bölmeye koy." }, // NEW
  fillFull: { de: "Voll! Zählen wir die kleinen Kuchen.", tr: "Doldu! Küçük kekleri sayalım." }, // NEW
  fillResult: { de: "4 kleine Kuchen füllen Omas Blech. Mama braucht also 4 Schüsseln Teig. Ich hatte 2 gesagt!", tr: "Babaannenin tepsisini 4 küçük kek dolduruyor. Yani anne 4 kâse hamur hazırlamalı. Ben 2 demiştim!" }, // NEW num-ok: fixed 4 and 2
  fillYouRight: { de: "Und du hattest 4 gesagt. Genau so ist es!", tr: "Sen de 4 demiştin. Aynen öyle!" }, // NEW num-ok: fixed 4
  fillYouOther: { de: "Jetzt siehst du im Blech, wie viele es sind.", tr: "Şimdi tepside kaç tane olduğunu görüyorsun." }, // NEW
  helpFillDone: { de: "Omas Blech ist voll: 4 kleine Kuchen. Klick auf Weiter, dann suchen wir den Grund.", tr: "Babaannenin tepsisi doldu: 4 küçük kek. Devam'a tıkla, sonra sebebini bulalım." }, // NEW num-ok: fixed 4

  // WHY.
  whyA: { de: "Zweimal so lang und zweimal so breit: 2 Reihen mit je 2 Kuchen.", tr: "Boyu iki katı, eni iki katı: 2 sıra, her sırada 2 kek." }, // NEW num-ok: fixed 2
  whyB: { de: "Omas Blech ist tiefer, darum passt mehr Teig hinein.", tr: "Babaannenin tepsisi daha derin, o yüzden içine daha çok hamur sığar." }, // NEW
  whyC: { de: "KI-tty hat genascht, darum braucht es mehr Kuchen.", tr: "KI-tty gizlice kekten yedi, o yüzden daha çok kek gerekiyor." }, // NEW
  hintWhy: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru sebebe tıkla." }, // NEW
  helpWhy: { de: "Schau Omas volles Blech an: Zähl die Kuchen in der oberen Reihe, dann die Reihen. Klick dann auf den Grund, der für dich stimmt.", tr: "Babaannenin dolu tepsisine bak: Üst sıradaki kekleri say, sonra sıraları say. Sonra sana göre doğru olan sebebe tıkla." }, // NEW
  whyGentleB: { de: "Omas Blech ist genau so hoch wie Mamas Blech. Schau von oben: Ich zähle die Kuchen Reihe für Reihe.", tr: "Babaannenin tepsisi annenin tepsisiyle aynı yükseklikte. Yukarıdan bak: Kekleri sıra sıra sayıyorum." }, // NEW
  whyGentleC: { de: "Hihi, ich habe nur geschnuppert! Alle 4 Kuchen sind ganz. Ich zähle sie Reihe für Reihe.", tr: "Hihi, sadece kokladım! 4 kekin hepsi bütün. Onları sıra sıra sayıyorum." }, // NEW num-ok: fixed 4
  whyOnce: { de: "Wähl noch einmal einen Grund.", tr: "Bir sebep daha seç." }, // NEW
  whyRight: { de: "Schnurr! Genau. Zweimal so lang und zweimal so breit: 2 mal 2 gibt 4. Aus 6 Stück werden 24 Stück. Ich hatte nur an die Länge gedacht.", tr: "Mır mır! Aynen öyle. Boyu iki katı, eni iki katı: 2 kere 2, 4 eder. 6 dilim 24 dilim olur. Ben sadece boyunu düşünmüştüm." }, // NEW num-ok: fixed numbers
  helpWhyDone: { de: "Klick auf Weiter. Jetzt wird das Blech noch grösser.", tr: "Devam'a tıkla. Şimdi tepsi daha da büyüyor." }, // NEW

  // Three times as long and wide, with Oma's strings.
  threeIntro: { de: "Für Opas grosses Fest will Oma ein Riesenblech: dreimal so lang und dreimal so breit wie Mamas Blech. Wie viele kleine Kuchen braucht es? Wähl zuerst eine Zahl.", tr: "Babaanne, dedenin büyük kutlaması için dev bir tepsi istiyor: boyu annenin tepsisinin üç katı, eni de üç katı. Kaç küçük kek gerekir? Önce bir sayı seç." }, // NEW
  helpThreePredict: { de: "Rechts ist Omas Riesenblech, 9 Stück lang und 6 Stück breit. Mamas Kuchen ist 3 Stück lang und 2 Stück breit. Denk an Omas erstes Blech. Klick dann auf eine Zahl.", tr: "Sağda babaannenin dev tepsisi var: boyu 9 dilim, eni 6 dilim. Annenin keki 3 dilim boyunda, 2 dilim eninde. Babaannenin ilk tepsisini düşün. Sonra bir sayıya tıkla." }, // NEW num-ok: fixed numbers, Stück invariable
  stringsOffer: { de: "Dein Tipp ist gewählt. Das Riesenblech ist gross, Kuchen hineinziehen dauert lange. Oma hat Küchenschnüre. Leg eine Schnur an jeden Nagel am Rand: Die Schnüre teilen das Blech in Plätze für Mamas Kuchen.", tr: "Tahminini seçtin. Dev tepsi çok büyük, kekleri tek tek sürüklemek uzun sürer. Babaannenin mutfak ipleri var. Kenardaki her çiviye bir ip koy: İpler tepsiyi annenin keki büyüklüğünde yerlere böler." }, // NEW
  hintString: { de: "Zieh die Schnur zum leuchtenden Nagel.", tr: "İpi parlayan çiviye sürükle." }, // NEW
  helpString: { de: "Unter Mamas Blech liegt Omas Schnurrolle. Zieh eine Schnur zum leuchtenden Nagel am Rand von Omas Blech, oder klick zuerst die Rolle und dann den Nagel. Die Nägel sind dort, wo ein kleiner Kuchen zu Ende ist.", tr: "Annenin tepsisinin altında babaannenin ip makarası duruyor. Makaradan bir ipi babaannenin tepsisinin kenarındaki parlayan çiviye sürükle ya da önce makaraya, sonra çiviye tıkla. Çiviler, küçük bir kekin bittiği yerlerde." }, // NEW
  copyOnNail: { de: "Der Nagel ist für Omas Schnur. Leg den Kuchen auf einen leeren Platz im Blech.", tr: "Çivi babaannenin ipi için. Keki tepsideki boş bir yere koy." }, // NEW
  stringOnTray: { de:"Eine Schnur hält an einem Nagel. Zieh sie zum leuchtenden Nagel am Rand.", tr: "İp bir çiviye bağlanır. Onu kenardaki parlayan çiviye sürükle." }, // NEW
  stringsDone: { de: "Alle Schnüre liegen. Zählen wir die Plätze!", tr: "Bütün ipler yerinde. Yerleri sayalım!" }, // NEW
  threeResult: { de: "9 Plätze: 3 Reihen mit je 3 Kuchen. Also 9 kleine Kuchen, und 9 mal 6 gibt 54 Stück. Mit 4 Schnüren ging das schnell!", tr: "9 yer: 3 sıra, her sırada 3 kek. Yani 9 küçük kek, 9 kere 6 da 54 dilim eder. 4 iple çabucak bulduk!" }, // NEW num-ok: fixed numbers
  threeYouRight: { de: "Du hattest 9 gesagt. Genau!", tr: "Sen 9 demiştin. Aynen öyle!" }, // NEW num-ok: fixed 9
  threeYouOther: { de: "Jetzt zeigen es die Schnüre: 3 mal 3.", tr: "Şimdi ipler gösteriyor: 3 kere 3." }, // NEW num-ok: fixed 3
  helpThreeDone: { de: "Das Riesenblech hat 9 Plätze. Klick auf Weiter.", tr: "Dev tepside 9 yer var. Devam'a tıkla." }, // NEW num-ok: fixed 9

  // The bakery: one big pizza against small ones. Franken in German, lira in Turkish, same amounts.
  pizzaIntro: { de: "Papa holt in der Bäckerei Blechpizza. Eine kleine Pizza kostet 4 Franken. Die grosse ist zweimal so lang und zweimal so breit und kostet 12 Franken. Papa hat 12 Franken. Was gibt mehr Pizza: kleine Pizzas für 12 Franken oder 1 grosse Pizza?", tr: "Baba fırından kare pizza alıyor. Küçük bir pizza 4 lira. Büyük pizzanın boyu iki katı, eni de iki katı ve fiyatı 12 lira. Babanın 12 lirası var. Hangisi daha çok pizza eder: 12 liraya küçük pizzalar mı, 1 büyük pizza mı?" }, // NEW num-ok: fixed prices
  btnSmall: { de: "Kleine Pizzas", tr: "Küçük pizzalar" }, // NEW
  btnBig: { de: "1 grosse Pizza", tr: "1 büyük pizza" }, // NEW num-ok: fixed 1
  hintPizza: { de: "Klick auf deine Antwort.", tr: "Cevabına tıkla." }, // NEW
  helpPizza: { de: "Links liegt eine kleine Pizza für 4 Franken, rechts die grosse für 12 Franken. Denk an Omas Blech: Wie viele kleine Pizzas sind so gross wie die grosse? Und wie viele kleine bekommt Papa für 12 Franken? Klick dann auf deine Antwort.", tr: "Solda 4 liralık küçük bir pizza, sağda 12 liralık büyük pizza var. Babaannenin tepsisini düşün: Kaç küçük pizza büyük pizza kadar eder? Baba 12 liraya kaç küçük pizza alır? Sonra cevabına tıkla." }, // NEW num-ok: fixed prices
  pizzaCheck: { de: "Prüfen wir es! 12 Franken sind 4 plus 4 plus 4 Franken: Papa bekommt 3 kleine Pizzas. Leg sie auf die grosse Pizza.", tr: "Hadi kontrol edelim! 12 lira, 4 artı 4 artı 4 lira eder: Baba 3 küçük pizza alabilir. Onları büyük pizzanın üstüne koy." }, // NEW num-ok: fixed
  hintPizzaLay: { de: "Leg die kleinen Pizzas auf die grosse.", tr: "Küçük pizzaları büyük pizzanın üstüne koy." }, // NEW
  helpPizzaLay: { de: "Unten liegen 3 kleine Pizzas, zusammen 12 Franken. Zieh eine nach der anderen auf die grosse Pizza, oben links fängst du an.", tr: "Aşağıda 3 küçük pizza duruyor, hepsi birlikte 12 lira. Onları tek tek büyük pizzanın üstüne sürükle, sol üstten başla." }, // NEW num-ok: fixed
  pizzaResult: { de: "3 kleine Pizzas, und ein Feld der grossen Pizza ist noch frei. Die grosse Pizza ist so gross wie 4 kleine und kostet so viel wie 3 kleine. Für 12 Franken gibt die grosse mehr Pizza!", tr: "3 küçük pizza koyduk ve büyük pizzanın bir bölmesi hâlâ açıkta. Büyük pizza 4 küçük pizza kadar büyük, fiyatı da 3 küçük pizza kadar. 12 liraya büyük pizza daha çok pizza eder!" }, // NEW num-ok: fixed
  pizzaYouBig: { de: "Du hast die grosse gewählt. Gut gedacht!", tr: "Sen büyük pizzayı seçtin. Çok iyi düşündün!" }, // NEW
  pizzaYouSmall: { de: "Du hast die kleinen gewählt. Jetzt siehst du: Die grosse gibt mehr.", tr: "Sen küçük pizzaları seçtin. Şimdi görüyorsun: 12 liraya büyük pizzayla daha çok pizza alırsın." }, // NEW num-ok: fixed price
  helpPizzaDone: { de: "Die grosse Pizza gibt für 12 Franken mehr Pizza. Klick auf Weiter.", tr: "12 liraya büyük pizza daha çok pizza eder. Devam'a tıkla." }, // NEW num-ok: fixed

  // The idea, the watched cube box and what it is good for.
  cubeShow: { de: "Schau zu: Opa hat einen Zuckerwürfel und eine grosse Würfelkiste. Ihre Kanten sind zweimal so lang. Unten passen 4 Zuckerwürfel hinein, oben nochmals 4. Zusammen 8!", tr: "İzle: Dedenin bir küp şekeri ve büyük bir küp kutusu var. Kutunun kenarları iki katı uzun. Alta 4 küp şeker sığar, üste 4 tane daha. Hepsi 8!" }, // NEW num-ok: fixed
  cubeIdea: { de: "Bei einer Kiste kommt die Höhe dazu: 2 mal 2 mal 2 gibt 8.", tr: "Kutuda yükseklik de eklenir: 2 kere 2 kere 2, 8 eder." }, // NEW num-ok: fixed
  idea: { de: "Bei flachen Dingen wie Blech und Pizza ist das der Trick: Werden alle Seiten zweimal so lang, passt das Kleine 2 mal 2, also 4-mal hinein. Bei dreimal so langen Seiten passt es 3 mal 3, also 9-mal hinein.", tr: "Tepsi ve pizza gibi düz şeylerde numara şu: Bütün kenarlar iki katına çıkınca küçük olan 2 kere 2, yani 4 kez sığar. Kenarlar üç katına çıkınca 3 kere 3, yani 9 kez sığar." }, // NEW num-ok: fixed
  useful: { de: "Das hilft im Leben: bei Pizzas, bei Farbe für eine Wand, bei Fotos und Postern. Bei flachen Dingen gilt: Sind die Seiten zweimal so lang, brauchst du viermal so viel.", tr: "Bu hayatta da işe yarar: pizzada, bir duvarın boyasında, fotoğraflarda ve posterlerde. Düz şeylerde kenarlar iki katı olunca dört katı malzeme gerekir." }, // NEW
  hintIdea: { de: "Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpIdea: { de: "Du kennst jetzt den Trick: Bei flachen Dingen geben Seiten zweimal so lang viermal so viel. Klick auf Noch ein Beispiel, dann rechnen wir mit Papa, Opa und Mama. Oder klick auf Jetzt üben.", tr: "Artık numarayı biliyorsun: Düz şeylerde kenarlar iki katı olunca dört katı eder. Bir örnek daha'ya tıkla, babayla, dedeyle ve anneyle hesaplayalım. Ya da Şimdi dene'ye tıkla." }, // NEW

  // Examples inside the idea step.
  exMore: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  exPaint: { de: "Papa streicht Mamas kleine Wand mit 1 Kessel Farbe. Opas Wand ist dreimal so lang und dreimal so hoch. Wie viele Kessel Farbe braucht Papa für Opas Wand?", tr: "Annenin küçük duvarı için baba 1 kova boya kullanıyor. Dedenin duvarının boyu üç katı, yüksekliği de üç katı. Dedenin duvarı için baba kaç kova boya almalı?" }, // NEW num-ok: fixed 1
  exBulbs: { de: "Opa setzt in ein kleines Beet 1 Säckli Tulpenzwiebeln. Sein neues Beet ist zweimal so lang und dreimal so breit. Wie viele Säckli braucht er?", tr: "Dede küçük bir tarha 1 file lale soğanı dikiyor. Yeni tarhın boyu iki katı, eni üç katı. Kaç file lale soğanı gerekir?" }, // NEW num-ok: fixed 1
  exPhoto: { de: "Mama druckt ein Foto als Poster: viermal so lang und viermal so breit. Wie viele Fotos in dieser Grösse haben auf dem Poster Platz?", tr: "Anne bir fotoğrafını poster olarak bastırıyor: boyu dört katı, eni dört katı. Postere bu büyüklükte kaç fotoğraf sığar?" }, // NEW
  // Keyed by 10 a + d of the three examples: (3, 3), (2, 3), (4, 4).
  exRight: variants([33, 23, 44], (v) => {
    const [a, d] = pairOf(v);
    return { de: `Genau! ${a} mal ${d} gibt ${a * d}.`, tr: `Evet! ${a} kere ${d}, ${a * d} eder.` };
  }), // NEW
  exPlus: { de: "Das ist lang plus breit. Denk an Omas Blech: Es gibt mehr Reihen, und jede Reihe wird länger. Rechne Reihen mal Plätze in einer Reihe.", tr: "Bu, boy artı en. Babaannenin tepsisini düşün: Sıralar çoğalıyor, her sıra da uzuyor. Sıra sayısını bir sıradaki yer sayısıyla çarp." }, // NEW
  exOne: { de: "Das ist nur die Länge. Die Breite wächst auch, also gibt es mehr Reihen. Rechne Reihen mal Plätze in einer Reihe.", tr: "Bu sadece boy. En de büyüyor, yani sıralar da çoğalıyor. Sıra sayısını bir sıradaki yer sayısıyla çarp." }, // NEW
  exOther: { de: "Schau noch einmal hin: Rechne Reihen mal Plätze in einer Reihe.", tr: "Bir daha bak: Sıra sayısını bir sıradaki yer sayısıyla çarp." }, // NEW
  exHelp: { de: "Stell dir das Kleine als einen Kuchen vor. Wie viele passen in eine Reihe? Wie viele Reihen gibt es? Klick dann auf eine Zahl.", tr: "Küçük olanı bir kek gibi düşün. Bir sıraya kaç tane sığar? Kaç sıra olur? Sonra bir sayıya tıkla." }, // NEW
  helpExDone: { de: "Fertig, gut gemacht! Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bitti, aferin! Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW

  // Practice.
  // pScene and pCopies are keyed by 10 a + d of the pair [a along, d down]: normal 22, 33, 21, 12; steep 44, 23, 32.
  pScene: variants(PAIRS, (v) => {
    const [a, d] = pairOf(v);
    return {
      de: `Schau Mamas kleinen Kuchen an. Oma will ihn ${FAC_DE[a]} lang und ${FAC_DE[d]} breit. Wie viele kleine Kuchen braucht das grosse Blech? Wähl eine Zahl.`,
      tr: `Annenin küçük kekine bak. Babaanne, kekin boyu ${FAC_TR[a]}, eni ${FAC_TR[d]} olsun istiyor. Büyük tepsiye kaç küçük kek gerekir? Bir sayı seç.`,
    };
  }), // NEW
  pRevScene: {
    de: "Oma hat ein neues grosses Blech. Schau auf die Kärtchen: wie lang und wie breit das grosse Blech ist, und wie lang und wie breit Mamas Kuchen ist. Wie viele kleine Kuchen passen hinein? Wähl eine Zahl.",
    tr: "Babaannenin yeni, büyük bir tepsisi var. Kartlara bak: büyük tepsinin boyu ve eni ne kadar, annenin kekinin boyu ve eni ne kadar. Tepsiye kaç küçük kek sığar? Bir sayı seç.",
  }, // NEW
  helpP: { de: "Schau, wie oft Mamas Kuchen in die Länge passt und wie oft in die Breite. Dann klick auf eine Zahl.", tr: "Annenin kekinin boyuna kaç kez, enine kaç kez sığdığına bak. Sonra bir sayıya tıkla." }, // NEW
  pCheck: { de: "Prüf deinen Tipp: Zieh Kuchen ins Blech oder leg Omas Schnüre.", tr: "Tahminini kontrol et: Tepsiye kek sürükle ya da babaannenin iplerini koy." }, // NEW
  pCheckStrings: { de: "Prüf deinen Tipp mit Omas Schnüren: Zieh eine Schnur zum leuchtenden Nagel.", tr: "Tahminini babaannenin ipleriyle kontrol et: Bir ipi parlayan çiviye sürükle." }, // NEW
  pCopyRight: { de: "Genau! Zeig es mit Omas Schnüren: Zieh eine Schnur zum leuchtenden Nagel.", tr: "Evet! Babaannenin ipleriyle göster: Bir ipi parlayan çiviye sürükle." }, // NEW
  pCopyPlus: { de: "Das ist lang plus breit. Im Blech liegen mehrere Reihen, und jede Reihe hat mehrere Kuchen. Rechne Reihen mal Kuchen in einer Reihe. Wähl noch einmal.", tr: "Bu, boy artı en. Tepside birkaç sıra var, her sırada da birkaç kek. Sıra sayısını bir sıradaki kek sayısıyla çarp. Bir daha seç." }, // NEW
  pCopyOne: { de: "Das ist eine Seite. Das Blech wächst in die Länge und in die Breite. Rechne Reihen mal Kuchen in einer Reihe. Wähl noch einmal.", tr: "Bu, tek bir kenar. Tepsi hem boyuna hem enine büyüyor. Sıra sayısını bir sıradaki kek sayısıyla çarp. Bir daha seç." }, // NEW
  pCopyOther: { de: "Schau noch einmal hin: Wie oft passt Mamas Kuchen in die Länge, wie oft in die Breite? Wähl noch einmal.", tr: "Bir daha bak: Annenin keki boyuna kaç kez, enine kaç kez sığıyor? Bir daha seç." }, // NEW
  hintCheck: { de: "Zieh Kuchen ins Blech oder eine Schnur zum Nagel.", tr: "Tepsiye kek ya da çiviye ip sürükle." }, // NEW
  helpCheck: { de: "Links liegen Mamas Kuchen und Omas Schnurrolle. Zieh Kuchen in das grosse Blech, bis es voll ist. Oder zieh Schnüre zu den leuchtenden Nägeln, dann siehst du die Plätze.", tr: "Solda annenin kekleri ve babaannenin ip makarası var. Büyük tepsi dolana kadar kek sürükle. Ya da ipleri parlayan çivilere sürükle, o zaman yerleri görürsün." }, // NEW
  helpCheckStrings: { de: "Links liegt Omas Schnurrolle. Zieh eine Schnur nach der anderen zum leuchtenden Nagel. Die Schnüre zeigen die Plätze für Mamas Kuchen.", tr: "Solda babaannenin ip makarası var. İpleri tek tek parlayan çiviye sürükle. İpler annenin kekleri için yerleri gösterir." }, // NEW
  pCopies: variants(PAIRS, (v) => {
    const [a, d] = pairOf(v);
    return d === 1
      ? { de: `${a * d} Kuchen: eine Reihe mit ${a}.`, tr: `${a * d} kek: ${d} sıra, her sırada ${a}.` } // num-ok: a * d is 2 here
      : { de: `${a * d} Kuchen: ${d} Reihen mit je ${a}.`, tr: `${a * d} kek: ${d} sıra, her sırada ${a}.` }; // num-ok: Kuchen invariable, d is 2 or more here
  }), // NEW
  pRight: { de: "Genau wie du gesagt hast!", tr: "Tam dediğin gibi!" }, // NEW
  pOther: { de: "Jetzt weisst du es genau.", tr: "Şimdi tam olarak biliyorsun." }, // NEW
  pPiecesAsk: { de: "Und wie viele Stück Kuchen sind es zusammen? Schau, wie viele Stück ein kleiner Kuchen hat.", tr: "Peki hepsi birlikte kaç dilim eder? Bir küçük kekte kaç dilim olduğuna bak." }, // NEW
  helpPieces: {
    de: "Im Blech liegen die kleinen Kuchen, und jeder hat so viele Stück wie Mamas Kuchen. Rechne Kuchen mal Stück. Dann klick auf eine Zahl.",
    tr: "Tepside küçük kekler var, her birinde annenin kekindeki kadar dilim var. Kek sayısını dilim sayısıyla çarp. Sonra bir sayıya tıkla.",
  }, // NEW
  pPiecesRight: { de: "Kuchen mal Stück, genau so viele sind es. Genau!", tr: "Kek sayısı çarpı dilim sayısı, tam bu kadar. Aynen öyle!" }, // NEW
  pPiecesPlus: { de: "Das ist die Zahl für lang plus breit. Schau ins Blech: Zähl die Kuchen und rechne mal die Stück von einem Kuchen.", tr: "Bu, boy artı en sayısı. Tepsiye bak: Kekleri say ve bir kekteki dilim sayısıyla çarp." }, // NEW
  pPiecesAlong: { de: "Das ist nur eine Reihe von Kuchen. Im Blech liegen mehr Reihen. Rechne alle Kuchen mal die Stück von einem Kuchen.", tr: "Bu sadece bir sıra kek. Tepside daha çok sıra var. Bütün kekleri bir kekteki dilim sayısıyla çarp." }, // NEW
  pPiecesOne: { de: "Das sind die Stück von einem Kuchen. Im Blech liegen mehr Kuchen. Rechne alle Kuchen mal die Stück von einem Kuchen.", tr: "Bu, tek bir kekteki dilim sayısı. Tepside daha çok kek var. Bütün kekleri bir kekteki dilim sayısıyla çarp." }, // NEW
  pPiecesDown: { de: "Das ist nur eine Spalte von Kuchen, von oben nach unten. Im Blech liegen mehr Spalten. Rechne alle Kuchen mal die Stück von einem Kuchen.", tr: "Bu sadece yukarıdan aşağıya bir sütun kek. Tepside daha çok sütun var. Bütün kekleri bir kekteki dilim sayısıyla çarp." }, // NEW
  pPiecesCount: { de: "Schau noch einmal hin: Zähl die Kuchen im Blech und rechne mal die Stück von einem Kuchen.", tr: "Bir daha bak: Tepsideki kekleri say ve bir kekteki dilim sayısıyla çarp." }, // NEW
  hintPieces: { de: "Wie viele Stück sind es zusammen? Wähl eine Zahl.", tr: "Hepsi birlikte kaç dilim? Bir sayı seç." }, // NEW
  hintPDone: { de: "Klick auf Nochmal. Oder klick auf Steiler.", tr: "Bir daha'ya tıkla. Ya da Daha zor'a tıkla." }, // NEW
  pPiecesTwice: { de: "Das ist zweimal Mamas Kuchen. Im Blech liegen mehr Kuchen. Zähl sie und rechne mal die Stück von einem Kuchen.", tr: "Bu, annenin kekinin iki katı. Tepside daha çok kek var. Onları say ve bir kekteki dilim sayısıyla çarp." }, // NEW
  pPiecesNear: { de: "Fast! Zähl die Kuchen im Blech noch einmal und rechne mal die Stück von einem Kuchen.", tr: "Az kaldı! Tepsideki kekleri bir daha say ve bir kekteki dilim sayısıyla çarp." }, // NEW
  // Keyed by 100 n + rc: the six rounds whose total is above 72 (practice.tsx ASK_PIECES) are 9 x 9, 9 x 12, 16 x 6, 16 x 8, 16 x 9, 16 x 12.
  pBigPieces: variants([909, 912, 1606, 1608, 1609, 1612], (v) => {
    const [n, rc] = [Math.floor(v / 100), v % 100];
    return { de: `${n} Kuchen zu je ${rc} Stück: Das sind ${n * rc} Stück!`, tr: `${n} kek, her birinde ${rc} dilim: Hepsi ${n * rc} dilim!` }; // num-ok: Kuchen and Stück invariable
  }), // NEW
  pNextDo: { de: "Noch eine Runde? Klick auf Nochmal. Oder klick auf Steiler.", tr: "Bir tur daha? Bir daha'ya tıkla. Ya da Daha zor'a tıkla." }, // NEW
  helpPDone: { de: "Fertig, gut gemacht! Klick auf Nochmal. Oder probier Steiler.", tr: "Bitti, aferin! Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW

  // Labels on the board and for screen readers.
  labelMama: { de: "Mamas Blech", tr: "Annenin tepsisi" }, // NEW
  labelOma: { de: "Omas Blech", tr: "Babaannenin tepsisi" }, // NEW
  labelStack: { de: "Kuchenstapel", tr: "Kek yığını" }, // NEW
  labelSpool: { de: "Omas Schnüre", tr: "Babaannenin ipleri" }, // NEW
  sideLen: (n: number): Bi => ({ de: `${n} Stück lang`, tr: `boyu ${n} dilim` }), // NEW num-ok: Stück invariable
  sideWid: (n: number): Bi => ({ de: `${n} Stück breit`, tr: `eni ${n} dilim` }), // NEW num-ok: Stück invariable
  bowlOne: { de: "1 Schüssel Teig", tr: "1 kâse hamur" }, // NEW num-ok: fixed 1
  priceSmall: { de: "4 Franken", tr: "4 lira" }, // NEW num-ok: fixed
  priceBig: { de: "12 Franken", tr: "12 lira" }, // NEW num-ok: fixed
  ariaCopy: { de: "Kuchen wie der von Mama", tr: "Annenin keki gibi bir kek" }, // NEW
  ariaSlot: (i: number): Bi => ({ de: `Platz ${i}`, tr: `${i}. yer` }), // NEW num-ok: ordinal label
  ariaNail: { de: "Nagel für die nächste Schnur", tr: "Sıradaki ipin çivisi" }, // NEW
  ariaPiece: { de: "Ein Stück Kuchen", tr: "Bir kek dilimi" }, // NEW not in the script: label of a cake piece she taps to count
  pizzaSmall: { de: "Kleine Pizza", tr: "Küçük pizza" }, // NEW
  pizzaBig: { de: "Grosse Pizza", tr: "Büyük pizza" }, // NEW
} as const;
