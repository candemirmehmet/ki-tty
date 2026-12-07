// Story 3, 3 x 2 and 2 x 3: rows of chairs turned a quarter turn. Every line here is NEW: a draft
// without a native-speaker review (ADR-0015). KIT lines (start, same, different) come from the kit.
import type { Bi } from "../../kit/index.ts";

export const T = {
  title: { de: "3 mal 2 oder 2 mal 3?", tr: "3 kere 2 mi, 2 kere 3 mü?" }, // NEW
  intro: {
    de: "Miau! Heute spiele ich Puppentheater. Papa, Mama, Opa und Oma kommen zuschauen. Hilfst du mir mit den Stühlen?",
    tr: "Miyav! Bugün kukla tiyatrosu oynuyorum. Baba, anne, dede ve babaanne izlemeye geliyor. Sandalyeleri dizmeme yardım eder misin?",
  }, // NEW
  scene1: {
    de: "Stell 3 Reihen auf. In jeder Reihe stehen 2 Stühle.",
    tr: "3 sıra diz. Her sırada 2 sandalye olsun.",
  }, // NEW
  doBuild: {
    de: "Zieh jeden Stuhl auf einen Platz. Oder klick zuerst den Stuhl, dann den Platz.",
    tr: "Her sandalyeyi bir yere sürükle. Ya da önce sandalyeye, sonra yerine tıkla.",
  }, // NEW
  rowFull: { de: "Eine Reihe ist voll!", tr: "Bir sıra doldu!" }, // NEW
  built: {
    de: "Super! 3 Reihen mit je 2 Stühlen. Jetzt dreh das ganze Bild um eine Vierteldrehung.",
    tr: "Süper! 3 sıra, her sırada 2 sandalye. Şimdi bütün resmi çeyrek tur çevir.",
  }, // NEW
  turnBtn: { de: "Bild drehen", tr: "Resmi çevir" }, // NEW
  doTurn: { de: "Klick auf «Bild drehen».", tr: "«Resmi çevir» düğmesine tıkla." }, // NEW
  claim: {
    de: "Oh! Jetzt sind es 2 Reihen, und in jeder stehen 3 Stühle. Die Reihen sind länger. Das sind bestimmt mehr Stühle!",
    tr: "Aa! Şimdi 2 sıra var ve her sırada 3 sandalye. Sıralar daha uzun. Kesin daha çok sandalye var!",
  }, // NEW
  question: {
    de: "Hab ich recht? Sind es jetzt mehr Stühle, oder gleich viele wie vorher? Gleich oder anders?",
    tr: "Haklı mıyım? Şimdi daha mı çok sandalye var, yoksa öncekiyle aynı mı? Aynı mı, farklı mı?",
  }, // NEW
  countHint: { de: "Klick auf ein Bild, dann zählen wir.", tr: "Bir resme tıkla, birlikte sayalım." }, // NEW
  gentleDiff: {
    de: "Hmm, zählen wir zusammen. Zuerst das Bild von vorher, dann das gedrehte.",
    tr: "Hmm, birlikte sayalım. Önce eski resmi, sonra çevrilmiş olanı.",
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
    tr: "Sadece çevirdim. Ne sandalye eklendi ne de eksildi.",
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
    de: "Hmm, 3 plus 2 gibt 5. Aber zähl die Stühle: Es sind 6. Gleich bleiben die Stühle, weil keiner dazukommt und keiner weggeht.",
    tr: "Hmm, 3 artı 2, 5 eder. Ama sandalyeleri say: 6 tane. Sandalyeler aynı kalıyor, çünkü ne eklendi ne eksildi.",
  }, // NEW
  gentleC: {
    de: "Hmm, schau Reihe für Reihe. Vorher 2, 4, 6. Gedreht 3, 6. Beim Drehen wird jede Reihe zu einer Spalte. Das geht mit allen Zahlen.",
    tr: "Hmm, sıra sıra bak. Önce 2, 4, 6. Çevrilince 3, 6. Çevirince her sıra bir sütun olur. Bu bütün sayılarla olur.",
  }, // NEW
  right: {
    de: "Schnurr! Genau! 3 mal 2 gibt 6. 2 mal 3 gibt auch 6. Nichts kam dazu, nichts ging weg. Nur gedreht.",
    tr: "Mır mır! Bildin! 3 kere 2, 6 eder. 2 kere 3 de 6 eder. Hiçbir şey eklenmedi, eksilmedi. Sadece çevrildi.",
  }, // NEW
  egg: {
    de: "Das kennst du aus der Küche: Omas Eierschachtel. Von vorne siehst du 2 Reihen mit 3 Eiern. Dreh sie!",
    tr: "Bunu mutfaktan biliyorsun: Babaannenin yumurta kutusu. Önden bakınca 2 sıra, her sırada 3 yumurta. Kutuyu çevir!",
  }, // NEW
  eggBtn: { de: "Schachtel drehen", tr: "Kutuyu çevir" }, // NEW
  eggBox: { de: "Eierschachtel mit 6 Eiern", tr: "6 yumurtalı kutu" }, // NEW
  eggSide: {
    de: "Von der Seite: 3 Reihen mit 2 Eiern. Immer noch 6 Eier.",
    tr: "Yandan: 3 sıra, her sırada 2 yumurta. Yine 6 yumurta.",
  }, // NEW
  eggFront: { de: "Von vorne: 2 Reihen mit 3 Eiern. 6 Eier.", tr: "Önden: 2 sıra, her sırada 3 yumurta. 6 yumurta." }, // NEW
  idea: {
    de: "Beim Malrechnen darfst du die Zahlen vertauschen. Das Ergebnis bleibt gleich.",
    tr: "Çarparken sayıların yerini değiştirebilirsin. Sonuç aynı kalır.",
  }, // NEW
  useful: {
    de: "Das ist praktisch: Wenn du 2 mal 9 weisst, weisst du auch 9 mal 2. So musst du fast nur die Hälfte der Malrechnungen lernen.",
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
    de: `Neue Stühle! Hier stehen ${r} Reihen mit je ${c} Stühlen. Was gibt es, wenn du das Bild drehst?`,
    tr: `Yeni sandalyeler! Burada ${r} sıra var, her sırada ${c} sandalye. Resmi çevirirsen ne olur?`,
  }), // NEW
  pAsk: { de: "Was glaubst du? Nach dem Drehen sind es ...", tr: "Ne dersin? Çevirince ..." }, // NEW
  pPredictRight: { de: "Das glaube ich auch. Dreh das Bild und schau!", tr: "Ben de öyle düşünüyorum. Resmi çevir ve bak!" }, // NEW
  pPredictSame: {
    de: "Hmm, dreh das Bild und schau genau hin. Wohin gehen die Reihen?",
    tr: "Hmm, resmi çevir ve dikkatlice bak. Sıralar nereye gidiyor?",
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
    de: "Willst du nochmal mit neuen Zahlen? Oder steiler?",
    tr: "Yeni sayılarla bir daha ister misin? Yoksa daha zor mu?",
  }, // NEW
  pGentle: {
    de: "Hmm, zählen wir Reihe für Reihe. Schau, wo wir ankommen.",
    tr: "Hmm, sıra sıra sayalım. Bak, nereye varıyoruz.",
  }, // NEW
  // Two more worked examples, after the chairs. NEW (drafts)
  moreBtn: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  moreOrPractice: {
    de: "Willst du noch ein Beispiel? Oder magst du gleich selber üben?",
    tr: "Bir örnek daha ister misin? Yoksa hemen kendin mi denemek istersin?",
  }, // NEW
  exDoPlace: {
    de: "Zieh jedes Stück auf einen freien Platz. Oder klick zuerst das Stück, dann den Platz.",
    tr: "Her parçayı boş bir yere sürükle. Ya da önce parçaya, sonra yerine tıkla.",
  }, // NEW
  exCountPic: (what: Bi, r: number, c: number, unit: Bi): Bi => ({
    de: `${what.de}: ${r} Reihen mit je ${c} ${unit.de}. Klick zum Zählen.`,
    tr: `${what.tr}: ${r} sıra, her sırada ${c} ${unit.tr}. Saymak için tıkla.`,
  }), // NEW
  ex: {
    choco: {
      intro: {
        de: "Papa bringt eine Tafel Schokolade. Sie hat 4 Reihen mit je 3 Stücken. Die letzte Reihe fehlt noch. Leg sie hin!",
        tr: "Baba bir tablet çikolata getirdi. 4 sırası var, her sırada 3 parça. Son sıra eksik. Onu sen yerleştir!",
      }, // NEW
      built: {
        de: "Fertig! 4 Reihen mit je 3 Stücken. Jetzt dreh die Tafel um eine Vierteldrehung.",
        tr: "Tamam! 4 sıra, her sırada 3 parça. Şimdi çikolatayı çeyrek tur çevir.",
      }, // NEW
      turnBtn: { de: "Tafel drehen", tr: "Çikolatayı çevir" }, // NEW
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
        de: "Mama backt Muffins. Im Blech sind 2 Reihen mit je 5 Muffins. Die zweite Reihe ist noch leer. Füll sie!",
        tr: "Anne muffin pişiriyor. Kalıpta 2 sıra var, her sırada 5 muffin. İkinci sıra daha boş. Onu sen doldur!",
      }, // NEW
      built: {
        de: "Fertig! 2 Reihen mit je 5 Muffins. Jetzt dreh das Blech um eine Vierteldrehung.",
        tr: "Tamam! 2 sıra, her sırada 5 muffin. Şimdi kalıbı çeyrek tur çevir.",
      }, // NEW
      turnBtn: { de: "Blech drehen", tr: "Kalıbı çevir" }, // NEW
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
