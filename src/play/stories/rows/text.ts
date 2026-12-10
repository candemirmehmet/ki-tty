// Story 3, 3 x 2 and 2 x 3: rows of chairs turned a quarter turn. Every line here is NEW: a draft
// without a native-speaker review (ADR-0015). KIT lines (start, same, different) come from the kit.
import type { Bi } from "../../kit/index.ts";

export const T = {
  title: { de: "3 mal 2 oder 2 mal 3?", tr: "3 kere 2 mi, 2 kere 3 mü?" }, // NEW
  intro: {
    de: "Miau! Heute spiele ich Puppentheater. Papa, Mama, Opa und Oma kommen zuschauen. Hilfst du mir mit den Stühlen?",
    tr: "Miyav! Bugün kukla tiyatrosu oynuyorum. Baba, anne, dede ve babaanne izlemeye geliyorlar. Sandalyeleri dizmeme yardım eder misin?",
  }, // NEW
  helpIntro: {
    de: "Klick auf den grünen Knopf «Los geht's!». Dann stellen wir zusammen die Stühle auf.",
    tr: "Yeşil «Hadi başlayalım!» düğmesine tıkla. Sonra sandalyeleri birlikte dizeriz.",
  }, // NEW
  scene1: {
    de: "Stell 3 Reihen auf. In jeder Reihe stehen 2 Stühle. Nimm einen Stuhl von rechts und zieh ihn in die rote Reihe oben.",
    tr: "3 sıra diz. Her sırada 2 sandalye olsun. Sağdan bir sandalye al ve yukarıdaki kırmızı sıraya sürükle.",
  }, // NEW
  // One hint, one help and one "not yet" line per row, so what she hears follows the row to fill. NEW (drafts)
  doRow0: { de: "Zieh 2 Stühle in die rote Reihe oben.", tr: "Yukarıdaki kırmızı sıraya 2 sandalye sürükle." }, // NEW
  doRow1: { de: "Zieh 2 Stühle in die grüne Reihe in der Mitte.", tr: "Ortadaki yeşil sıraya 2 sandalye sürükle." }, // NEW
  doRow2: { de: "Zieh 2 Stühle in die blaue Reihe unten.", tr: "Aşağıdaki mavi sıraya 2 sandalye sürükle." }, // NEW
  helpRow0: {
    de: "Rechts stehen die Stühle. Zieh einen Stuhl in die rote Reihe oben. Du kannst auch zuerst auf den Stuhl klicken und dann auf den leeren Platz.",
    tr: "Sandalyeler sağda duruyor. Bir sandalyeyi yukarıdaki kırmızı sıraya sürükle. İstersen önce sandalyeye, sonra boş yere tıklayabilirsin.",
  }, // NEW
  helpRow1: {
    de: "Die rote Reihe ist voll. Jetzt kommt die grüne Reihe in der Mitte. Zieh einen Stuhl auf einen leeren Platz dort.",
    tr: "Kırmızı sıra doldu. Şimdi ortadaki yeşil sıraya geçiyoruz. Bir sandalyeyi oradaki boş bir yere sürükle.",
  }, // NEW
  helpRow2: {
    de: "Noch eine Reihe! Die blaue Reihe unten ist leer. Zieh die letzten Stühle dorthin.",
    tr: "Bir sıra daha! Aşağıdaki mavi sıra boş. Son sandalyeleri oraya sürükle.",
  }, // NEW
  rowFirst0: { de: "Diese Reihe kommt später. Zuerst die rote Reihe oben.", tr: "Bu sıra sonra gelecek. Önce yukarıdaki kırmızı sıra." }, // NEW
  rowFirst1: { de: "Diese Reihe kommt später. Jetzt die grüne Reihe in der Mitte.", tr: "Bu sıra sonra gelecek. Şimdi ortadaki yeşil sıra." }, // NEW
  rowFirst2: { de: "Jetzt die blaue Reihe unten.", tr: "Şimdi aşağıdaki mavi sıra." }, // NEW
  rowFull0: { de: "Die rote Reihe ist voll! Jetzt die grüne Reihe in der Mitte.", tr: "Kırmızı sıra doldu! Şimdi ortadaki yeşil sıra." }, // NEW
  rowFull1: { de: "Die grüne Reihe ist voll! Jetzt die blaue Reihe unten.", tr: "Yeşil sıra doldu! Şimdi aşağıdaki mavi sıra." }, // NEW
  showBtn: { de: "Zeig es mir", tr: "Bana göster" }, // NEW
  showMe: {
    de: "Schau zu, ich zeige es dir. Ich nehme einen Stuhl und stelle ihn in die rote Reihe.",
    tr: "İzle, sana göstereyim. Bir sandalye alıp kırmızı sıraya koyuyorum.",
  }, // NEW
  yourTurn: { de: "Jetzt du! Stell den nächsten Stuhl daneben.", tr: "Şimdi sen! Bir sonraki sandalyeyi yanına koy." }, // NEW
  built: {
    de: "Super! 3 Reihen mit je 2 Stühlen. Jetzt dreh das ganze Bild um eine Vierteldrehung. Klick auf den gelben Knopf «Bild drehen».",
    tr: "Süper! 3 sıra, her sırada 2 sandalye. Şimdi bütün resmi çeyrek tur çevir. Sarı «Resmi çevir» düğmesine tıkla.",
  }, // NEW
  turnBtn: { de: "Bild drehen", tr: "Resmi çevir" }, // NEW
  doTurn: { de: "Klick auf «Bild drehen».", tr: "«Resmi çevir» düğmesine tıkla." }, // NEW
  helpTurn: {
    de: "Unten ist ein gelber Knopf mit einem Pfeil: «Bild drehen». Klick darauf. Dann dreht sich das ganze Bild.",
    tr: "Aşağıda oklu sarı bir düğme var: «Resmi çevir». Ona tıkla. Sonra bütün resim döner.",
  }, // NEW
  claim: {
    de: "Oh! Jetzt sind es 2 Reihen, und in jeder stehen 3 Stühle. Die Reihen sind länger. Das sind bestimmt mehr Stühle!",
    tr: "Aa! Şimdi 2 sıra var ve her sırada 3 sandalye. Sıralar daha uzun. Kesin daha çok sandalye var!",
  }, // NEW
  question: {
    de: "Hab ich recht? Sind es jetzt mehr Stühle oder gleich viele wie vorher? Gleich oder anders?",
    tr: "Haklı mıyım? Şimdi daha mı çok sandalye var, yoksa öncekiyle aynı mı? Aynı mı, farklı mı?",
  }, // NEW
  countHint: { de: "Klick auf ein Bild, dann zählen wir.", tr: "Bir resme tıkla, birlikte sayalım." }, // NEW
  helpCompare: {
    de: "Schau die zwei Bilder an: vorher und gedreht. Klick auf ein Bild, dann zählen wir zusammen. Dann wählst du selbst: gleich oder anders.",
    tr: "İki resme bak: önceki ve çevrilmiş. Bir resme tıkla, birlikte sayalım. Sonra sen seç: aynı mı, farklı mı.",
  }, // NEW
  helpWhy: {
    de: "Es sind gleich viele Stühle. Aber warum? Lies die Karten. Dann wählst du die Karte, die für dich stimmt.",
    tr: "Sandalyeler aynı sayıda. Ama neden? Kartları oku. Sonra sana göre doğru olan kartı seç.",
  }, // NEW
  whyHint: { de: "Lies die Karten und klick auf eine.", tr: "Kartları oku ve birine tıkla." }, // NEW
  gentleDiff: {
    de: "Hmm, zählen wir zusammen. Zuerst das Bild von vorher, dann das gedrehte.",
    tr: "Hmm, birlikte sayalım. Önce önceki resmi, sonra çevrilmiş olanı.",
  }, // NEW
  counted: (n: number): Bi => ({
    de: `Beide Male ${n} Stühle. Was meinst du jetzt?`,
    tr: `İkisinde de ${n} sandalye. Şimdi ne dersin?`,
  }), // NEW
  fixedMe: {
    de: "Du hast recht, ich habe mich vertan! Es sind gleich viele Stühle.",
    tr: "Haklısın, yanılmışım! Sandalyeler aynı sayıda.",
  }, // NEW
  whyA: {
    de: "Ich habe nur gedreht. Kein Stuhl kam dazu, keiner ging weg.",
    tr: "Sadece çevirdim. Hiçbir sandalye eklenmedi, hiçbiri eksilmedi.",
  }, // NEW
  whyB: {
    de: "3 plus 2 ist 5, und 2 plus 3 ist auch 5.",
    tr: "3 artı 2, 5 eder. 2 artı 3 de 5 eder.",
  }, // NEW
  whyC: {
    de: "Das ist Zufall. Bei 3 und 2 passt es gerade.",
    tr: "Bu bir tesadüf. 3 ve 2'de denk geldi sadece.",
  }, // NEW
  gentleB: {
    de: "Hmm, 3 plus 2 gibt 5. Aber zähl die Stühle: Es sind 6. Es bleiben gleich viele Stühle, weil keiner dazukommt und keiner weggeht.",
    tr: "Hmm, 3 artı 2, 5 eder. Ama sandalyeleri say: 6 tane. Sandalye sayısı aynı kalıyor, çünkü hiçbiri eklenmiyor, hiçbiri eksilmiyor.",
  }, // NEW
  gentleC: {
    de: "Hmm, schau Reihe für Reihe. Vorher 2, 4, 6. Gedreht 3, 6. Beim Drehen wird jede Reihe zu einer Spalte. Das geht mit allen Zahlen.",
    tr: "Hmm, sıra sıra bak. Önceki resimde 2, 4, 6. Çevrilmiş resimde 3, 6. Çevirince her sıra bir sütun olur. Bu bütün sayılarla işe yarar.",
  }, // NEW
  right: {
    de: "Schnurr! Genau! 3 mal 2 gibt 6. 2 mal 3 gibt auch 6. Nichts kam dazu, nichts ging weg. Nur gedreht.",
    tr: "Mır mır! Bildin! 3 kere 2, 6 eder. 2 kere 3 de 6 eder. Hiçbir şey eklenmedi, hiçbir şey eksilmedi. Sadece çevrildi.",
  }, // NEW
  egg: {
    de: "Das kennst du aus der Küche: Omas Eierschachtel. Von vorne siehst du 2 Reihen mit je 3 Eiern. Dreh sie! Klick auf «Schachtel drehen».",
    tr: "Bunu mutfaktan biliyorsun: Babaannenin yumurta kutusu. Önden bakınca 2 sıra, her sırada 3 yumurta. Kutuyu çevir! «Kutuyu çevir» düğmesine tıkla.",
  }, // NEW
  eggBtn: { de: "Schachtel drehen", tr: "Kutuyu çevir" }, // NEW
  doEgg: { de: "Klick auf «Schachtel drehen».", tr: "«Kutuyu çevir» düğmesine tıkla." }, // NEW
  helpEgg: {
    de: "Unten ist der gelbe Knopf «Schachtel drehen». Klick darauf. Dann dreht Oma die Schachtel, und du zählst die Eier.",
    tr: "Aşağıda sarı «Kutuyu çevir» düğmesi var. Ona tıkla. Babaanne kutuyu çevirir, sen de yumurtaları sayarsın.",
  }, // NEW
  doNext: {
    de: "Klick auf «Noch ein Beispiel» oder auf den grünen Knopf.",
    tr: "«Bir örnek daha» düğmesine ya da yeşil düğmeye tıkla.",
  }, // NEW
  helpNext: {
    de: "Jetzt wählst du. Willst du noch ein Beispiel sehen? Dann klick auf «Noch ein Beispiel». Willst du selbst üben? Dann klick auf den grünen Knopf.",
    tr: "Şimdi sen seç. Bir örnek daha mı görmek istiyorsun? O zaman «Bir örnek daha» düğmesine tıkla. Kendin mi denemek istiyorsun? O zaman yeşil düğmeye tıkla.",
  }, // NEW
  eggBox: { de: "Eierschachtel mit 6 Eiern", tr: "6 yumurtalı kutu" }, // NEW
  eggSide: {
    de: "Von der Seite: 3 Reihen mit je 2 Eiern. Immer noch 6 Eier.",
    tr: "Yandan: 3 sıra, her sırada 2 yumurta. Yine 6 yumurta.",
  }, // NEW
  eggFront: { de: "Von vorne: 2 Reihen mit je 3 Eiern. 6 Eier.", tr: "Önden: 2 sıra, her sırada 3 yumurta. 6 yumurta." }, // NEW
  idea: {
    de: "Beim Malrechnen darfst du die Zahlen vertauschen. Das Ergebnis bleibt gleich.",
    tr: "Çarparken sayıların yerini değiştirebilirsin. Sonuç aynı kalır.",
  }, // NEW
  useful: {
    de: "Das ist praktisch: Wenn du 2 mal 9 weisst, weisst du auch 9 mal 2. So musst du nur etwa die Hälfte der Malrechnungen lernen.",
    tr: "Bu çok işe yarar: 2 kere 9'u biliyorsan 9 kere 2'yi de bilirsin. Böylece çarpımların neredeyse yarısını öğrenmen yeter.",
  }, // NEW
  chair: { de: "Stuhl", tr: "Sandalye" }, // NEW
  slot: (row: number): Bi => ({ de: `Freier Platz in Reihe ${row}`, tr: `${row}. sırada boş yer` }), // NEW
  chairIn: (row: number): Bi => ({ de: `Stuhl in Reihe ${row}`, tr: `${row}. sıradaki sandalye` }), // NEW
  before: { de: "Vorher", tr: "Önce" }, // NEW
  after: { de: "Gedreht", tr: "Çevrilmiş" }, // NEW
  countPic: (what: Bi, r: number, c: number): Bi => ({
    de: `${what.de}: ${r} Reihen mit je ${c} Stühlen. Klick zum Zählen.`,
    tr: `${what.tr}: ${r} sıra, her sırada ${c} sandalye. Saymak için tıkla.`,
  }), // NEW
  waiting: { de: "Sie warten auf ihre Plätze.", tr: "Yerlerini bekliyorlar." }, // NEW
  taken: { de: "Da steht schon etwas. Nimm einen freien Platz.", tr: "Orada zaten bir şey var. Boş bir yer seç." }, // NEW

  // Practice
  rowsOf: (r: number, c: number): Bi => ({
    de: `${r} Reihen mit je ${c} Stühlen`,
    tr: `${r} sıra, her sırada ${c} sandalye`,
  }), // NEW
  pScene: (r: number, c: number): Bi => ({
    de: `Neue Stühle! Hier stehen ${r} Reihen mit je ${c} Stühlen. Was passiert, wenn du das Bild drehst?`,
    tr: `Yeni sandalyeler! Burada ${r} sıra var, her sırada ${c} sandalye. Resmi çevirirsen ne olur?`,
  }), // NEW
  pAsk: { de: "Was glaubst du? Nach dem Drehen sind es ...", tr: "Ne dersin? Çevirince ..." }, // NEW
  pDoPredict: { de: "Klick auf die Antwort, die du richtig findest.", tr: "Doğru olduğunu düşündüğün cevaba tıkla." }, // NEW
  pHelpPredict: {
    de: "Stell dir vor, du drehst das Bild mit den Stühlen. Wie sieht es dann aus? Klick auf eine der zwei Antworten. Danach drehen wir und schauen.",
    tr: "Sandalyeli resmi çevirdiğini düşün. O zaman nasıl görünür? İki cevaptan birine tıkla. Sonra çevirip bakarız.",
  }, // NEW
  pDoDecide: { de: "Gleich viele Stühle? Wähle gleich oder anders.", tr: "Sandalyeler aynı sayıda mı? Aynı mı, farklı mı, sen seç." }, // NEW
  pHelpDecide: {
    de: "Links ist das Bild von vorher, rechts das gedrehte. Kam ein Stuhl dazu? Ging einer weg? Wähle selbst: gleich oder anders.",
    tr: "Solda önceki resim, sağda çevrilmiş olan. Bir sandalye eklendi mi? Eksildi mi? Sen seç: aynı mı, farklı mı.",
  }, // NEW
  pDoMore: { de: "Klick auf einen Knopf unten.", tr: "Aşağıdaki düğmelerden birine tıkla." }, // NEW
  pHelpMore: {
    de: "Gut gemacht! Klick auf den grünen Knopf, dann kommen neue Stühle. Oder klick auf «Steiler», dann wird es schwieriger.",
    tr: "Aferin! Yeşil düğmeye tıkla, yeni sandalyeler gelsin. Ya da «Daha zor» düğmesine tıkla, biraz zorlaşsın.",
  }, // NEW
  pPredictRight: {
    de: "Das glaube ich auch. Klick auf «Bild drehen» und schau!",
    tr: "Ben de öyle düşünüyorum. «Resmi çevir» düğmesine tıkla ve bak!",
  }, // NEW
  pPredictSame: {
    de: "Hmm, klick auf «Bild drehen» und schau genau hin. Wohin gehen die Reihen?",
    tr: "Hmm, «Resmi çevir» düğmesine tıkla ve dikkatlice bak. Sıralar nereye gidiyor?",
  }, // NEW
  pTurned: (r: number, c: number): Bi => ({
    de: `Jetzt sind es ${c} Reihen mit je ${r} Stühlen. Sind es gleich viele Stühle wie vorher?`,
    tr: `Şimdi ${c} sıra var, her sırada ${r} sandalye. Sandalyeler öncekiyle aynı sayıda mı?`,
  }), // NEW
  pRight: (r: number, c: number): Bi => ({
    de: `Genau! ${r} mal ${c} gibt ${r * c}. ${c} mal ${r} gibt auch ${r * c}.`,
    tr: `Bildin! ${r} kere ${c}, ${r * c} eder. ${c} kere ${r} de ${r * c} eder.`,
  }), // NEW
  pMore: {
    de: "Willst du nochmal mit neuen Zahlen? Dann klick auf den grünen Knopf. Oder klick auf «Steiler».",
    tr: "Yeni sayılarla bir daha ister misin? O zaman yeşil düğmeye tıkla. Ya da «Daha zor» düğmesine tıkla.",
  }, // NEW
  pGentle: {
    de: "Hmm, zählen wir Reihe für Reihe. Schau, wo wir ankommen.",
    tr: "Hmm, sıra sıra sayalım. Bakalım nereye varacağız.",
  }, // NEW
  // Two more worked examples, after the chairs. NEW (drafts)
  moreBtn: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  moreOrPractice: {
    de: "Willst du noch ein Beispiel? Dann klick auf «Noch ein Beispiel». Oder übe gleich selbst: Klick auf den grünen Knopf.",
    tr: "Bir örnek daha ister misin? O zaman «Bir örnek daha» düğmesine tıkla. Ya da hemen kendin dene: Yeşil düğmeye tıkla.",
  }, // NEW
  exDoPlace: {
    de: "Zieh jedes Stück auf einen freien Platz. Oder klick zuerst auf das Stück, dann auf den Platz.",
    tr: "Her parçayı boş bir yere sürükle. Ya da önce parçaya, sonra yerine tıkla.",
  }, // NEW
  exHelpTurn: {
    de: "Unten ist ein gelber Knopf mit einem Pfeil. Klick darauf. Dann dreht sich das ganze Bild.",
    tr: "Aşağıda oklu sarı bir düğme var. Ona tıkla. Sonra bütün resim döner.",
  }, // NEW
  exCountPic: (what: Bi, r: number, c: number, unit: Bi): Bi => ({
    de: `${what.de}: ${r} Reihen mit je ${c} ${unit.de}. Klick zum Zählen.`,
    tr: `${what.tr}: ${r} sıra, her sırada ${c} ${unit.tr}. Saymak için tıkla.`,
  }), // NEW
  ex: {
    choco: {
      intro: {
        de: "Papa bringt eine Tafel Schokolade. Sie hat 4 Reihen mit je 3 Stücken. Die letzte Reihe fehlt noch. Zieh die 3 Stücke von rechts in die leere Reihe unten!",
        tr: "Baba bir tablet çikolata getirdi. 4 sırası var, her sırada 3 parça. Son sıra eksik. Sağdaki 3 parçayı aşağıdaki boş sıraya sürükle!",
      }, // NEW
      doPlace: { de: "Zieh die Stücke in die leere Reihe unten.", tr: "Parçaları aşağıdaki boş sıraya sürükle." }, // NEW
      helpPlace: {
        de: "Rechts liegen die Schokoladenstücke. Zieh ein Stück in die leere Reihe unten. Oder klick zuerst auf das Stück, dann auf den leeren Platz.",
        tr: "Çikolata parçaları sağda. Bir parçayı aşağıdaki boş sıraya sürükle. Ya da önce parçaya, sonra boş yere tıkla.",
      }, // NEW
      built: {
        de: "Fertig! 4 Reihen mit je 3 Stücken. Jetzt dreh die Tafel um eine Vierteldrehung. Klick auf «Tafel drehen».",
        tr: "Bitti! 4 sıra, her sırada 3 parça. Şimdi çikolatayı çeyrek tur çevir. «Çikolatayı çevir» düğmesine tıkla.",
      }, // NEW
      turnBtn: { de: "Tafel drehen", tr: "Çikolatayı çevir" }, // NEW
      doTurn: { de: "Klick auf «Tafel drehen».", tr: "«Çikolatayı çevir» düğmesine tıkla." }, // NEW
      turned: {
        de: "Jetzt sind es 3 Reihen mit je 4 Stücken. Sind es gleich viele Stücke wie vorher? Gleich oder anders?",
        tr: "Şimdi 3 sıra var, her sırada 4 parça. Parçalar öncekiyle aynı sayıda mı? Aynı mı, farklı mı?",
      }, // NEW
      counted: { de: "Beide Male 12 Stücke. Was meinst du jetzt?", tr: "İkisinde de 12 parça. Şimdi ne dersin?" }, // NEW
      same: {
        de: "Schnurr! 4 mal 3 gibt 12, und 3 mal 4 gibt auch 12. Wieder die gleiche Idee wie bei den Stühlen: nur gedreht.",
        tr: "Mır mır! 4 kere 3, 12 eder. 3 kere 4 de 12 eder. Sandalyelerdeki fikrin aynısı: sadece çevrildi.",
      }, // NEW
      piece: { de: "Schokoladenstück", tr: "Çikolata parçası" }, // NEW
      pieceIn: (row: number): Bi => ({ de: `Schokoladenstück in Reihe ${row}`, tr: `${row}. sıradaki çikolata parçası` }), // NEW
      unit: { de: "Stücken", tr: "parça" }, // NEW
    },
    muffin: {
      intro: {
        de: "Mama backt Muffins. Im Blech sind 2 Reihen mit je 5 Muffins. Die zweite Reihe ist noch leer. Zieh die Muffins von rechts in die leere Reihe unten!",
        tr: "Anne muffin pişiriyor. Kalıpta 2 sıra var, her sırada 5 muffin. İkinci sıra henüz boş. Sağdaki muffinleri aşağıdaki boş sıraya sürükle!",
      }, // NEW
      doPlace: { de: "Zieh die Muffins in die leere Reihe unten.", tr: "Muffinleri aşağıdaki boş sıraya sürükle." }, // NEW
      helpPlace: {
        de: "Rechts stehen die Muffins. Zieh einen Muffin in die leere Reihe unten. Oder klick zuerst auf den Muffin, dann auf den leeren Platz.",
        tr: "Muffinler sağda. Bir muffini aşağıdaki boş sıraya sürükle. Ya da önce muffine, sonra boş yere tıkla.",
      }, // NEW
      built: {
        de: "Fertig! 2 Reihen mit je 5 Muffins. Jetzt dreh das Blech um eine Vierteldrehung. Klick auf «Blech drehen».",
        tr: "Bitti! 2 sıra, her sırada 5 muffin. Şimdi kalıbı çeyrek tur çevir. «Kalıbı çevir» düğmesine tıkla.",
      }, // NEW
      turnBtn: { de: "Blech drehen", tr: "Kalıbı çevir" }, // NEW
      doTurn: { de: "Klick auf «Blech drehen».", tr: "«Kalıbı çevir» düğmesine tıkla." }, // NEW
      turned: {
        de: "Jetzt sind es 5 Reihen mit je 2 Muffins. Sind es gleich viele Muffins wie vorher? Gleich oder anders?",
        tr: "Şimdi 5 sıra var, her sırada 2 muffin. Muffinler öncekiyle aynı sayıda mı? Aynı mı, farklı mı?",
      }, // NEW
      counted: { de: "Beide Male 10 Muffins. Was meinst du jetzt?", tr: "İkisinde de 10 muffin. Şimdi ne dersin?" }, // NEW
      same: {
        de: "Schnurr! 2 mal 5 gibt 10, und 5 mal 2 gibt auch 10. Schon wieder die gleiche Idee: nur gedreht.",
        tr: "Mır mır! 2 kere 5, 10 eder. 5 kere 2 de 10 eder. Yine aynı fikir: sadece çevrildi.",
      }, // NEW
      piece: { de: "Muffin", tr: "Muffin" }, // NEW
      pieceIn: (row: number): Bi => ({ de: `Muffin in Reihe ${row}`, tr: `${row}. sıradaki muffin` }), // NEW
      unit: { de: "Muffins", tr: "muffin" }, // NEW
    },
  },
};
