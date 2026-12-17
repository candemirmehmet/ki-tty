// Story: learning to detect patterns (the magnifying glass). Base: docs/content/strategy-toolbox.md
// section 4.9, task MU-W (Guetzli squares). Lines without a mark come from the docs (the toolbox
// table gives the tool name and its question in both languages, Turkish marked [CHECK] there);
// NEW lines are drafts for the owner, without a native-speaker review.
import type { Bi, Who } from "../../kit/index.ts";
import { one } from "../../kit/numbers.ts";
import { variants } from "../../kit/pieces.ts";

// Sentence-initial names for the practice towers, one recorded line per person.
const NAME: Readonly<Record<Who, Bi>> = {
  dede: { de: "Opa", tr: "Dede" },
  papa: { de: "Papa", tr: "Baba" },
  mama: { de: "Mama", tr: "Anne" },
  babaanne: { de: "Oma", tr: "Babaanne" },
};
const byWho = (make: (who: Bi) => Bi): Readonly<Record<Who, Bi>> => ({
  dede: make(NAME.dede),
  papa: make(NAME.papa),
  mama: make(NAME.mama),
  babaanne: make(NAME.babaanne),
});
// Normal practice adds 2 to 4 blocks per figure; only normal rounds reach these lines.
const STEPS = [2, 3, 4] as const;

export const T = {
  title: { de: "Muster suchen", tr: "Örüntü ara" },
  repeats: { de: "Was wiederholt sich?", tr: "Ne tekrarlanıyor?" },

  intro: {
    de: "Miau! Oma backt Guetzli. Sie legt sie immer in Quadraten aufs Blech. Hilfst du ihr?",
    tr: "Miyav! Babaanne kurabiye pişiriyor. Onları tepsiye hep kare şeklinde diziyor. Ona yardım eder misin?",
  }, // NEW
  // NEW: KI-tty shows the first move on tray 2 herself, then hands over.
  showB2: {
    de: "Auf dem ersten Blech liegt 1 Guetzli. Das zweite Blech soll ein grösseres Quadrat werden. Schau zu, ich zeige es dir: Ich klicke auf die Dose.",
    tr: "İlk tepside 1 kurabiye var. İkinci tepsi daha büyük bir kare olacak. İzle, sana göstereyim: Kavanoza tıklıyorum.",
  }, // NEW
  nowYouB2: {
    de: "Siehst du? Das Guetzli kommt an den nächsten leeren Platz. Jetzt du: Klick auf die Dose, bis das Blech voll ist.",
    tr: "Gördün mü? Kurabiye bir sonraki boş yere geliyor. Şimdi sıra sende: Tepsi dolana kadar kavanoza tıkla.",
  }, // NEW
  doBuild: {
    de: "Klick auf die Dose, oder zieh ein Guetzli aufs Blech.",
    tr: "Kavanoza tıkla ya da bir kurabiyeyi tepsiye sürükle.",
  }, // NEW
  helpBuild: {
    de: "Klick auf die Dose bei Oma. Jedes Mal kommt ein Guetzli auf das Blech mit dem blauen Rand. Mach weiter, bis alle Plätze voll sind.",
    tr: "Babaannenin yanındaki kavanoza tıkla. Her seferinde mavi kenarlı tepsiye bir kurabiye gelir. Bütün yerler dolana kadar devam et.",
  }, // NEW
  built2: {
    de: "4 Guetzli! Auf dem dritten Blech liegt das alte Quadrat. Mach es eine Reihe grösser: Klick wieder auf die Dose, bis das dritte Blech voll ist.",
    tr: "4 kurabiye! Üçüncü tepside eski kare duruyor. Onu bir sıra daha büyüt: Üçüncü tepsi dolana kadar yine kavanoza tıkla.",
  }, // NEW
  predictQ: {
    de: "Schau die Zahlen an: 1, 4, 9. Wie viele Guetzli hat das nächste Quadrat? Rate zuerst: Klick auf eine Zahl unten. Die Lupe kann dir dabei helfen.",
    tr: "Sayılara bak: 1, 4, 9. Bir sonraki karede kaç kurabiye var? Önce tahmin et: Aşağıdaki bir sayıya tıkla. Büyüteç sana yardım edebilir.",
  }, // NEW (from MU-W: "How many Guetzli in the next square?")
  hintPick: { de: "Klick auf eine Zahl.", tr: "Bir sayıya tıkla." }, // NEW
  helpPredict: {
    de: "Du wählst selbst. Wie viele Guetzli hat das vierte Blech, glaubst du? Klick unten auf diese Zahl. Mit der gelben Lupe zeige ich dir, wie es wächst.",
    tr: "Sen seçiyorsun. Sence dördüncü tepside kaç kurabiye var? Aşağıda o sayıya tıkla. Sarı büyüteçle sana nasıl büyüdüğünü gösteririm.",
  }, // NEW
  hintNext: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
  helpNext: {
    de: "Schau dir die Bilder noch einmal an. Wenn du bereit bist, klick auf den Knopf Weiter.",
    tr: "Resimlere bir daha bak. Hazır olunca Devam düğmesine tıkla.",
  }, // NEW
  hintCard: { de: "Wähl eine Karte.", tr: "Bir kart seç." }, // NEW
  helpWhy: {
    de: "Du wählst selbst. Auf jeder Karte steht ein Grund. Klick auf den Grund, der zu den Blechen passt.",
    tr: "Sen seçiyorsun. Her kartta bir sebep yazıyor. Tepsilere uyan sebebe tıkla.",
  }, // NEW
  hintYesNo: { de: "Klick auf Ja oder Nein.", tr: "Evet'e ya da Hayır'a tıkla." }, // NEW
  helpKitty: {
    de: "Du entscheidest. Ich sage 23. Wenn du glaubst, das stimmt, klick auf Ja. Sonst klick auf Nein.",
    tr: "Sen karar ver. Ben 23 diyorum. Doğru olduğunu düşünüyorsan Evet'e tıkla. Yoksa Hayır'a tıkla.",
  }, // NEW
  helpKittyAsk: {
    de: "Du wählst. Schau die Sprünge an: 3, 5, 7. Klick auf den Sprung, der als Nächstes kommt.",
    tr: "Sen seçiyorsun. Atlamalara bak: 3, 5, 7. Sıradaki atlamaya tıkla.",
  }, // NEW
  hintChoose: { de: "Wähl einen Knopf unten.", tr: "Aşağıdan bir düğme seç." }, // NEW
  ideaChoose: {
    de: "Jetzt wählst du: noch ein Beispiel anschauen oder selbst üben.",
    tr: "Şimdi sen seç: bir örneğe daha bak ya da kendin alıştırma yap.",
  }, // NEW
  helpMenu: {
    de: "Du kannst wählen. Mit dem grünen Knopf übst du selbst. Mit den anderen Knöpfen schaust du ein Beispiel an.",
    tr: "Seçebilirsin. Yeşil düğmeyle kendin alıştırma yaparsın. Diğer düğmelerle bir örneğe bakarsın.",
  }, // NEW
  hintStart: { de: "Klick auf den grünen Knopf.", tr: "Yeşil düğmeye tıkla." }, // NEW
  helpIntro: {
    de: "Klick auf den grünen Knopf. Dann backen wir mit Oma Guetzli.",
    tr: "Yeşil düğmeye tıkla. Sonra babaanneyle kurabiye pişirelim.",
  }, // NEW
  lupe: { de: "Mit der Lupe schauen", tr: "Büyüteçle bak" }, // NEW
  hint1: { de: "Wie viel wächst es jedes Mal?", tr: "Her seferinde ne kadar büyüyor?" }, // NEW (MU-W hint 1)
  hint2: { de: "Oder: Wie lang ist jede Seite?", tr: "Ya da: Her kenar ne kadar uzun?" }, // NEW (MU-W hint 2)
  predicted: {
    de: "Gut, dein Tipp steht fest. Jetzt bauen wir und schauen nach. Klick wieder, bis alle leeren Plätze voll sind!",
    tr: "Tamam, tahminin hazır. Şimdi yapıp bakalım. Bütün boş yerler dolana kadar yine tıkla!",
  }, // NEW
  checkRight: {
    de: "Schnurr! 16 Guetzli, genau wie du gesagt hast!",
    tr: "Mır mır! 16 kurabiye, tam dediğin gibi!",
  }, // NEW
  check14: {
    de: "Hmm, du dachtest, es kommen wieder 5 dazu. Zähl die neuen Guetzli: diesmal sind es 7.",
    tr: "Hmm, yine 5 tane eklenir diye düşündün. Yeni kurabiyeleri say: bu sefer 7 tane.",
  }, // NEW (MU-W slip: "Look at the jumps: 3, 5, 7...")
  check18: {
    de: "Hmm, doppelt so viele wie 9 wären 18. Zähl mit: es sind 16.",
    tr: "Hmm, 9'un iki katı 18 olurdu. Benimle say: 16 tane.",
  }, // NEW
  whyQ: {
    de: "Warum sind es 16? Lies die Karten und klick auf die, die stimmt.",
    tr: "Neden 16? Kartları oku ve doğru olana tıkla.",
  }, // NEW
  whyA: {
    de: "Die Seite wird jedes Mal um 1 länger: 4 Reihen mit je 4 Guetzli.",
    tr: "Kenar her seferinde 1 uzuyor: 4 sırada 4'er kurabiye.",
  }, // NEW
  whyB: { de: "Es kommen immer gleich viele dazu.", tr: "Her seferinde aynı sayıda ekleniyor." }, // NEW
  whyC: { de: "Die Zahl verdoppelt sich jedes Mal.", tr: "Sayı her seferinde ikiye katlanıyor." }, // NEW
  gentleB: {
    de: "Hmm, schau die neuen Guetzli an: zuerst 3, dann 5, dann 7. Es kommen jedes Mal 2 mehr dazu.",
    tr: "Hmm, yeni kurabiyelere bak: önce 3, sonra 5, sonra 7. Her seferinde 2 tane daha fazla ekleniyor.",
  }, // NEW
  gentleC: {
    de: "Hmm, doppelt so viele wie 4 wären 8. Zähl das dritte Blech: es sind 9.",
    tr: "Hmm, 4'ün iki katı 8 olurdu. Üçüncü tepsiyi say: 9 tane.",
  }, // NEW
  right: {
    de: "Genau! 1 mal 1, 2 mal 2, 3 mal 3, 4 mal 4. Solche Zahlen heissen Quadratzahlen.",
    tr: "Bildin! 1 kere 1, 2 kere 2, 3 kere 3, 4 kere 4. Bu sayılara kare sayılar denir.",
  }, // NEW
  kittyWrong: {
    de: "Jetzt weiss ich das fünfte Blech! 16 und nochmal 7 dazu, das sind 23. Stimmt's? Klick auf Ja oder Nein.",
    tr: "Beşinci tepsiyi şimdi biliyorum! 16'ya yine 7 eklenir, 23 eder. Doğru mu? Evet'e ya da Hayır'a tıkla.",
  }, // NEW
  yes: { de: "Ja, stimmt", tr: "Evet, doğru" }, // NEW
  no: { de: "Nein, KI-tty!", tr: "Hayır, KI-tty!" }, // NEW
  kittyYes: {
    de: "Hmm, nimm die Lupe: 3, 5, 7. Bleibt der Sprung gleich, oder wächst er? Dann klick nochmal auf Ja oder Nein.",
    tr: "Hmm, büyüteci al: 3, 5, 7. Atlama aynı mı kalıyor, yoksa büyüyor mu? Sonra yine Evet'e ya da Hayır'a tıkla.",
  }, // NEW
  kittyAsk: {
    de: "Oh! Hilf mir. Was kommt nach 3, 5, 7? Klick auf eine Zahl unten.",
    tr: "Aa! Bana yardım et. 3, 5, 7'den sonra ne gelir? Aşağıdaki bir sayıya tıkla.",
  }, // NEW
  jump7: {
    de: "Hmm, schau: 3, 5, 7. Jeder Sprung ist um 2 grösser als der letzte.",
    tr: "Hmm, bak: 3, 5, 7. Her atlama bir öncekinden 2 büyük.",
  }, // NEW
  jump9: {
    de: "Natürlich, 9! 16 und 9 sind 25, ein Quadrat aus 5 mal 5. Danke, du hast mich gerettet!",
    tr: "Tabii ya, 9! 16 artı 9, 25 eder, 5'e 5 bir kare. Teşekkürler, beni kurtardın!",
  }, // NEW
  idea: {
    de: "Das ist die Lupe: Schau, was sich wiederholt. Dann weisst du, was kommt, ohne alles zu bauen.",
    tr: "İşte büyüteç: Neyin tekrar ettiğine bak. O zaman her şeyi yapmadan neyin geleceğini bilirsin.",
  }, // NEW
  useful: {
    de: "So weiss Oma, wie viele Guetzli auf ein grosses Blech passen. Das hilft auch bei Fliesen, Treppen und Zahlenreihen. Aber ein Muster ist zuerst nur eine Vermutung, darum prüfen wir es nach.",
    tr: "Babaanne böylece büyük bir tepsiye kaç kurabiye sığacağını bilir. Fayanslarda, merdivenlerde ve sayı dizilerinde de işe yarar. Ama bir örüntü önce sadece bir tahmindir, o yüzden kontrol ederiz.",
  }, // NEW

  jar: { de: "Guetzli aus der Dose", tr: "Kavanozdan kurabiye" }, // NEW
  tray: (n: number, have: number): Bi => ({
    de: `Blech ${n} mit ${have} Guetzli`,
    tr: `${n}. tepside ${have} kurabiye`,
  }), // NEW
  fig: (n: number): Bi => ({ de: `Figur ${n}`, tr: `${n}. şekil` }), // NEW

  // NEW: two shorter worked examples of the same idea, and the way between them and practice.
  sameIdea: {
    de: "Das ist wieder die Lupe: Schau, was sich wiederholt, dann weisst du, was kommt.",
    tr: "Yine aynı büyüteç: Neyin tekrar ettiğine bak, o zaman neyin geleceğini bilirsin.",
  }, // NEW
  moreExample: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  // NEW: the ways between the idea, the examples and practice.
  toExamplesFirst: { de: "Beispiele anschauen", tr: "Örneklere bak" }, // NEW
  nextExample: { de: "Nächstes Beispiel", tr: "Sonraki örnek" }, // NEW
  prevExample: { de: "Voriges Beispiel", tr: "Önceki örnek" }, // NEW
  backToIdea: { de: "Zurück zur Idee", tr: "Fikre geri dön" }, // NEW
  toExamples: { de: "Zu den Beispielen", tr: "Örneklere dön" }, // NEW

  stairsIntro: {
    de: "Papa baut Treppen aus Klötzen. Jede Treppe hat eine Stufe mehr als die letzte. Bau die dritte Treppe fertig! Klick auf die Kiste, dann kommt ein Klotz auf die Treppe.",
    tr: "Baba küplerle merdiven yapıyor. Her merdivenin bir öncekinden bir basamağı fazla. Üçüncü merdiveni sen tamamla! Kutuya tıkla, o zaman merdivene bir küp gelir.",
  }, // NEW
  stairsPredict: {
    de: "Schau die Zahlen an: 1, 3, 6. Wie viele Klötze hat die vierte Treppe? Rate zuerst: Klick auf eine Zahl.",
    tr: "Sayılara bak: 1, 3, 6. Dördüncü merdivende kaç küp var? Önce tahmin et: Bir sayıya tıkla.",
  }, // NEW
  stairsHint: { de: "Klick auf die Kiste, bis die Treppe voll ist.", tr: "Merdiven dolana kadar kutuya tıkla." }, // NEW
  helpStairs: {
    de: "Klick auf die Holzkiste neben Papa. Jeder Klick legt einen Klotz auf die Treppe mit dem blauen Rand. Mach weiter, bis alle Plätze voll sind.",
    tr: "Babanın yanındaki tahta kutuya tıkla. Her tıklama mavi kenarlı merdivene bir küp koyar. Bütün yerler dolana kadar devam et.",
  }, // NEW
  helpPond: {
    de: "Klick auf die Seerose neben Opa. Jeder Klick legt eine neue Seerose in den Teich mit dem blauen Rand. Mach weiter, bis alle Plätze voll sind.",
    tr: "Dedenin yanındaki nilüfere tıkla. Her tıklama mavi kenarlı havuza yeni bir nilüfer koyar. Bütün yerler dolana kadar devam et.",
  }, // NEW
  helpGuess: {
    de: "Du wählst selbst. Wie viele kommen als Nächstes, glaubst du? Klick auf diese Zahl. Danach bauen wir und schauen nach.",
    tr: "Sen seçiyorsun. Sence bir sonrakinde kaç tane olur? O sayıya tıkla. Sonra yapıp bakarız.",
  }, // NEW
  stairs9: {
    de: "Hmm, du dachtest, es kommen wieder 3 dazu. Aber die neue Stufe ist 1 höher: diesmal kommen 4 Klötze dazu.",
    tr: "Hmm, yine 3 tane eklenir diye düşündün. Ama yeni basamak 1 daha yüksek: bu sefer 4 küp ekleniyor.",
  }, // NEW
  stairs12: {
    de: "Hmm, doppelt so viele wie 6 wären 12. Zähl die neuen Klötze: es sind nur 4.",
    tr: "Hmm, 6'nın iki katı 12 olurdu. Yeni küpleri say: sadece 4 tane.",
  }, // NEW
  stairsRight: { de: "Schnurr! 10 Klötze, genau wie du gesagt hast!", tr: "Mır mır! 10 küp, tam dediğin gibi!" }, // NEW
  stairsRule: {
    de: "Jede neue Stufe ist 1 höher: es kommen 2, dann 3, dann 4 Klötze dazu. Die nächste Treppe bekommt 5.",
    tr: "Her yeni basamak 1 daha yüksek: önce 2, sonra 3, sonra 4 küp ekleniyor. Bir sonraki merdivene 5 küp eklenir.",
  }, // NEW
  stairsSpot: (n: number, have: number): Bi => ({
    de: `Treppe ${n} mit ${have} ${one(have, "Klotz", "Klötzen")}`,
    tr: `${have} küplü ${n}. merdiven`,
  }), // NEW
  stairsCaption: (n: number): Bi => ({ de: `Treppe ${n}`, tr: `${n}. merdiven` }), // NEW

  pondIntro: {
    de: "Schau mit Opa in den Teich: Dort wachsen Seerosen. Am Tag 1 ist es 1, am Tag 2 sind es 2. Leg die Seerosen für Tag 3! Klick auf die neue Seerose, dann kommt sie in den Teich.",
    tr: "Dedeyle havuza bak: Orada nilüferler büyüyor. 1. günde 1 tane, 2. günde 2 tane var. 3. günün nilüferlerini sen koy! Yeni nilüfere tıkla, o zaman havuza gelir.",
  }, // NEW
  pondPredict: {
    de: "Schau die Zahlen an: 1, 2, 4. Wie viele Seerosen sind es am Tag 4? Rate zuerst: Klick auf eine Zahl.",
    tr: "Sayılara bak: 1, 2, 4. 4. günde kaç nilüfer olur? Önce tahmin et: Bir sayıya tıkla.",
  }, // NEW
  pond6: {
    de: "Hmm, du dachtest, es kommen wieder 2 dazu. Aber jede Seerose bekommt eine neue: es kommen 4 dazu.",
    tr: "Hmm, yine 2 tane eklenir diye düşündün. Ama her nilüferin yanına yeni bir tane geliyor: 4 tane ekleniyor.",
  }, // NEW
  pond7: {
    de: "Hmm, du dachtest, der Sprung wird um 1 grösser. Zähl die neuen Seerosen: es sind 4, so viele, wie schon da waren.",
    tr: "Hmm, atlama 1 büyür diye düşündün. Yeni nilüferleri say: 4 tane, önceden ne kadar varsa o kadar.",
  }, // NEW
  pondRight: { de: "Schnurr! 8 Seerosen, genau wie du gesagt hast!", tr: "Mır mır! 8 nilüfer, tam dediğin gibi!" }, // NEW
  pondRule: {
    de: "Jeden Tag verdoppeln sie sich: aus 1 werden 2, aus 2 werden 4, aus 4 werden 8. Morgen sind es 16.",
    tr: "Her gün iki katına çıkıyor: 1'den 2, 2'den 4, 4'ten 8 olur. Yarın 16 tane olur.",
  }, // NEW
  pondHint: { de: "Klick auf die Seerose, oder zieh sie in den Teich.", tr: "Nilüfere tıkla ya da onu havuza sürükle." }, // NEW
  pondPiece: { de: "Neue Seerose", tr: "Yeni nilüfer" }, // NEW
  pondSpot: (n: number, have: number): Bi => ({
    de: `Teich am Tag ${n} mit ${have} ${one(have, "Seerose", "Seerosen")}`,
    tr: `${n}. günde havuzda ${have} nilüfer`,
  }), // NEW
  pondCaption: (n: number): Bi => ({ de: `Tag ${n}`, tr: `${n}. gün` }), // NEW

  // Practice
  pScene: byWho((who) => ({
    de: `${who.de} baut Klötzchentürme. Schau dir Figur 1 und 2 an, dann bau Figur 3. Klick dafür auf die Kiste.`,
    tr: `${who.tr} küplerle kuleler yapıyor. 1. ve 2. şekle bak, sonra 3. şekli sen yap. Bunun için kutuya tıkla.`,
  })), // NEW
  pSteepScene: byWho((who) => ({
    de: `${who.de} baut Klötzchentürme. Bau Figur 3, dann denken wir weit voraus. Klick dafür auf die Kiste.`,
    tr: `${who.tr} küplerle kuleler yapıyor. 3. şekli yap, sonra çok ileriyi düşünelim. Bunun için kutuya tıkla.`,
  })), // NEW
  pDo3: { de: "Klick auf die Kiste, bis Figur 3 voll ist.", tr: "3. şekil dolana kadar kutuya tıkla." }, // NEW
  pDo4: { de: "Klick auf die Kiste, bis Figur 4 voll ist.", tr: "4. şekil dolana kadar kutuya tıkla." }, // NEW
  helpRound3: {
    de: "Klick auf die Holzkiste. Jeder Klick legt einen Klotz auf Figur 3, die mit dem blauen Rand. Mach weiter, bis alle Plätze voll sind.",
    tr: "Tahta kutuya tıkla. Her tıklama mavi kenarlı 3. şekle bir küp koyar. Bütün yerler dolana kadar devam et.",
  }, // NEW
  helpRound4: {
    de: "Klick auf die Holzkiste. Jeder Klick legt einen Klotz auf Figur 4, die mit dem blauen Rand. Mach weiter, bis alle Plätze voll sind.",
    tr: "Tahta kutuya tıkla. Her tıklama mavi kenarlı 4. şekle bir küp koyar. Bütün yerler dolana kadar devam et.",
  }, // NEW
  helpTen: {
    de: "Du wählst selbst. Figur 1 hat schon Klötze, und jede Figur bekommt gleich viele dazu. Zähl die Sprünge bis Figur 10 und klick auf eine Zahl.",
    tr: "Sen seçiyorsun. 1. şekilde zaten küpler var ve her şekle aynı sayıda eklenir. 10. şekle kadar atlamaları say ve bir sayıya tıkla.",
  }, // NEW
  hintRoundDone: { de: "«Nochmal» oder «Steiler»?", tr: "«Bir daha» mı, «Daha zor» mu?" }, // NEW
  helpRoundDone: {
    de: "Du kannst wählen. Mit dem grünen Knopf kommen neue Zahlen. Mit dem Knopf Steiler wird es schwerer.",
    tr: "Seçebilirsin. Yeşil düğmeyle yeni sayılar gelir. Daha zor düğmesiyle iş zorlaşır.",
  }, // NEW
  block: { de: "Klotz aus der Kiste", tr: "Kutudan küp" }, // NEW
  pFig: (n: number, have: number): Bi => ({
    de: `Figur ${n} mit ${have} ${one(have, "Klotz", "Klötzen")}`,
    tr: `${have} küplü ${n}. şekil`,
  }), // NEW
  pPredict: {
    de: "Schau die Zahlen unter den Figuren an. Wie viele Klötze hat Figur 4? Rate zuerst: Klick auf eine Zahl.",
    tr: "Şekillerin altındaki sayılara bak. 4. şekilde kaç küp var? Önce tahmin et: Bir sayıya tıkla.",
  }, // NEW
  pCheck: {
    de: "Bau Figur 4 und schau nach! Klick auf die Kiste, bis sie voll ist.",
    tr: "4. şekli yap ve bak! Dolana kadar kutuya tıkla.",
  }, // NEW
  pRight: variants(STEPS, (d) => ({
    de: `Schnurr! Genau! Jede Figur bekommt ${d} Klötze dazu.`, // num-ok: d is 2 to 4
    tr: `Mır mır! Bildin! Her şekle ${d} küp ekleniyor.`,
  })), // NEW
  pGentleDouble: variants(STEPS, (d) => ({
    de: `Hmm, das wäre das Doppelte. Zähl die neuen Klötze: Es kommen ${d} dazu.`, // num-ok: d is 2 to 4
    tr: `Hmm, bu iki katı olurdu. Yeni küpleri say: ${d} küp ekleniyor.`,
  })), // NEW
  pGentlePlusOne: variants(STEPS, (d) => ({
    de: `Hmm, zähl die neuen Klötze: Jedes Mal kommen ${d} dazu.`, // num-ok: d is 2 to 4
    tr: `Hmm, yeni küpleri say: Her seferinde ${d} küp ekleniyor.`,
  })), // NEW
  pTen: {
    de: "Schau die Zahlen unter den Figuren an. Figur 10 hat zu viele Klötze zum Bauen. Wir rechnen: Wie viele hat sie? Klick auf eine Zahl.",
    tr: "Şekillerin altındaki sayılara bak. 10. şekli yapmak için çok fazla küp gerekir. Hesaplayalım: Kaç küpü var? Bir sayıya tıkla.",
  }, // NEW
  pTenRight: {
    de: "Genau! Figur 1 hat ihre Klötze, dann kommen 9 Sprünge, alle gleich gross. Das hast du nur mit Rechnen gefunden!",
    tr: "Bildin! 1. şeklin küpleri var, sonra 9 eşit atlama gelir. Bunu sadece hesaplayarak buldun!",
  }, // NEW
  pTenOff: {
    de: "Hmm, zähl die Sprünge mit: Von Figur 1 bis Figur 10 sind es nur 9.",
    tr: "Hmm, atlamaları benimle say: 1. şekilden 10. şekle sadece 9 atlama var.",
  }, // NEW
  pTenNoStart: {
    de: "Hmm, zähl den Anfang mit: Die Klötze von Figur 1 gehören auch dazu.",
    tr: "Hmm, başlangıcı da say: 1. şeklin küpleri de sayılır.",
  }, // NEW
};
