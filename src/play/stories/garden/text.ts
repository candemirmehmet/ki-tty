// Story 4, 13 x 14 in Dede's vegetable bed: cut a big multiplication into pieces you already know, then
// add them up (divide and conquer). Every line here is NEW: a draft without a native-speaker review
// (ADR-0015). KIT lines (start, same, different, again, steeper) come from the kit.
import type { Bi } from "../../kit/index.ts";

const SEEDLINGS: Bi = { de: "Setzlinge", tr: "fide" }; // NEW

export const T = {
  title: { de: "Opas Gemüsebeet", tr: "Dedenin sebze tarhı" }, // NEW
  intro: {
    de: "Miau! Ich bin bei Opa im Garten. Opa hat ein neues Gemüsebeet gepflanzt. Komm, schau mal!",
    tr: "Miyav! Dedenin bahçesindeyim. Dede yeni bir sebze tarhı dikti. Gel, bir bak!",
  }, // NEW
  scene: {
    de: "Schau: 13 Reihen, und in jeder Reihe 14 Setzlinge. Opa fragt: Wie viele Setzlinge sind es zusammen? Zählen wir!",
    tr: "Bak: 13 sıra var, her sırada 14 fide. Dede soruyor: Hepsi kaç fide? Hadi sayalım!",
  }, // NEW
  doCount: { de: "Klick auf das Beet und zähl mit.", tr: "Tarha tıkla ve birlikte sayalım." }, // NEW
  countBtn: { de: "Einen zählen", tr: "Bir tane say" }, // NEW
  countJoin: { de: "Ich zähle mit, ganz schnell!", tr: "Ben de sayıyorum, hem de çok hızlı!" }, // NEW
  dizzy: {
    de: "Puh, mir dreht sich alles! Einzeln zählen dauert viel zu lange. Und jetzt weiss ich nicht mehr, wo ich war.",
    tr: "Of, başım döndü! Tek tek saymak çok uzun sürüyor. Şimdi de nerede kaldığımı unuttum.",
  }, // NEW
  stringIdea: {
    de: "Opa hat eine Gartenschnur. Damit teilt man ein Beet in Stücke. Ein grosses Stück ist schwer, kleine Stücke sind leicht. Wo spannen wir die Schnur?",
    tr: "Dedenin bir bahçe ipi var. Onunla tarh parçalara bölünür. Büyük parça zor, küçük parçalar kolay. İpi nereye gerelim?",
  }, // NEW
  doCutRow: {
    de: "Zieh die Schnur links am Beet, oder klick zwischen zwei Reihen.",
    tr: "İpi tarhın solunda sürükle ya da iki sıranın arasına tıkla.",
  }, // NEW
  doCutCol: {
    de: "Zieh die Schnur unten am Beet, oder klick zwischen zwei Setzlinge.",
    tr: "İpi tarhın altında sürükle ya da iki fidenin arasına tıkla.",
  }, // NEW
  cutHint: (a: number, b: number, cols: number): Bi => ({
    de: `Hmm, ${a} mal ${cols} und ${b} mal ${cols}? Das weiss ich nicht im Kopf. Welche Zahl ist ganz leicht? Die 10! Schneid so, dass ein Stück 10 Reihen hat.`,
    tr: `Hmm, ${a} kere ${cols} ve ${b} kere ${cols} mı? Bunları kafadan bilmiyorum. Hangi sayı çok kolay? 10! Bir parça 10 sıra olacak şekilde kes.`,
  }), // NEW
  cut1Done: {
    de: "Schnipp! Jetzt sind es zwei Stücke. Das grosse hat 10 Reihen mit je 14 Setzlingen. 10 mal 14, das geht schnell!",
    tr: "Kırp! Şimdi iki parça var. Büyük parçada 10 sıra var, her sırada 14 fide. 10 kere 14, bu çabuk!",
  }, // NEW
  askProduct: (p: number, q: number): Bi => ({ de: `Wie viel ist ${p} mal ${q}?`, tr: `${p} kere ${q} kaç eder?` }), // NEW
  gentleProduct: (p: number, q: number, thing: Bi = SEEDLINGS): Bi => {
    const tens = q % 10 === 0 ? q : p % 10 === 0 ? p : 0;
    const other = tens === q ? p : q;
    if (tens === 10)
      return {
        de: `Hmm, mal 10 ist leicht: Häng an die ${other} eine Null an. Zählen wir zur Probe Reihe für Reihe.`,
        tr: `Hmm, 10 ile çarpmak kolay: ${other} sayısının sonuna bir sıfır ekle. Kontrol için sıra sıra sayalım.`,
      };
    if (tens > 10)
      return {
        de: `Hmm, bei ${tens} hilft ein Weg: Rechne zuerst ${tens / 10} mal ${other}, dann häng eine Null an. Zählen wir zur Probe Reihe für Reihe.`,
        tr: `Hmm, ${tens} için bir yol var: Önce ${tens / 10} kere ${other} hesapla, sonra sonuna bir sıfır ekle. Kontrol için sıra sıra sayalım.`,
      };
    return {
      de: `Hmm, zählen wir Reihe für Reihe. In jeder Reihe sind ${q} ${thing.de}.`,
      tr: `Hmm, sıra sıra sayalım. Her sırada ${q} ${thing.tr} var.`,
    };
  }, // NEW
  rightProduct: (p: number, q: number, v: number): Bi => ({ de: `Ja! ${p} mal ${q} gibt ${v}.`, tr: `Evet! ${p} kere ${q}, ${v} eder.` }), // NEW
  stripHard: {
    de: "Und das schmale Stück? 3 mal 14 geht nicht so schnell. Schneiden wir es nochmal! Diesmal geht die Schnur von oben nach unten.",
    tr: "Ya ince parça? 3 kere 14 o kadar çabuk değil. Onu bir daha keselim! Bu sefer ip yukarıdan aşağı gidiyor.",
  }, // NEW
  cutHintCol: (rows: number, a: number, b: number): Bi => ({
    de: `Hmm, ${rows} mal ${a} und ${rows} mal ${b}? Das ist noch schwer. Schneid so, dass ein Stück 10 Setzlinge breit ist.`,
    tr: `Hmm, ${rows} kere ${a} ve ${rows} kere ${b} mi? Bu hâlâ zor. Bir parça 10 fide genişliğinde olacak şekilde kes.`,
  }), // NEW
  cut2Done: {
    de: "Schnipp! Jetzt hat das schmale Stück zwei Teile: 3 mal 10 und 3 mal 4. Die kennst du!",
    tr: "Kırp! Şimdi ince parça ikiye ayrıldı: 3 kere 10 ve 3 kere 4. Bunları biliyorsun!",
  }, // NEW
  stripSum: {
    de: "Siehst du? 3 mal 14 ist 30 plus 12, also 42.",
    tr: "Gördün mü? 3 kere 14, 30 artı 12, yani 42 eder.",
  }, // NEW
  askTotal: (parts: readonly number[]): Bi => ({
    de: `Jetzt alle Stücke zusammen: ${parts.join(" plus ")}. Wie viele Setzlinge sind es?`,
    tr: `Şimdi bütün parçaları topla: ${parts.join(" artı ")}. Kaç fide eder?`,
  }), // NEW
  gentleTotal: {
    de: "Hmm, zählen wir die Stücke zusammen, eins nach dem anderen. Schau auf die Farben.",
    tr: "Hmm, parçaları tek tek toplayalım. Renklere bak.",
  }, // NEW
  rightTotal: (n: number): Bi => ({ de: `Genau, ${n}!`, tr: `Bildin, ${n}!` }), // NEW
  claim: {
    de: "Moment mal! Wir haben das Beet zerschnitten. Dabei sind bestimmt Setzlinge verloren gegangen. Im ganzen Beet sind sicher mehr als 182!",
    tr: "Bir dakika! Tarhı kestik. Bu sırada kesin bazı fideler kayboldu. Bütün tarhta kesin 182'den fazla fide var!",
  }, // NEW
  question: {
    de: "Hab ich recht? Sind im ganzen Beet gleich viele Setzlinge wie in allen Stücken zusammen? Gleich oder anders?",
    tr: "Haklı mıyım? Bütün tarhta, bütün parçalardaki kadar mı fide var? Aynı mı, farklı mı?",
  }, // NEW
  gentleDiff: (top: number, bottom: number, left: number, right: number): Bi => ({
    de: `Hmm, zählen wir nach. Oben ${top} Reihen, unten ${bottom}: zusammen 13. In einer Reihe ${left} und ${right}: zusammen 14. Genau wie vorher.`,
    tr: `Hmm, sayıp bakalım. Üstte ${top} sıra, altta ${bottom}: toplam 13. Bir sırada ${left} ve ${right}: toplam 14. Tıpkı önceki gibi.`,
  }), // NEW
  counted: (r: number, c: number): Bi => ({
    de: `Wieder ${r} Reihen mit je ${c} Setzlingen. Was meinst du jetzt?`,
    tr: `Yine ${r} sıra, her sırada ${c} fide. Şimdi ne dersin?`,
  }), // NEW
  fixedMe: {
    de: "Du hast recht, ich habe mich vertan! Es sind gleich viele.",
    tr: "Haklısın, yanılmışım! Sayıları aynı.",
  }, // NEW
  whyA: {
    de: "Die Schnur liegt nur zwischen den Setzlingen. Keiner geht weg, keiner kommt dazu.",
    tr: "İp sadece fidelerin arasında duruyor. Ne fide eksildi ne de eklendi.",
  }, // NEW
  whyB: { de: "Weil Opa gut aufpasst.", tr: "Çünkü dede çok dikkatli." }, // NEW
  whyC: { de: "Weil alle Stücke gleich gross sind.", tr: "Çünkü bütün parçalar aynı büyüklükte." }, // NEW
  gentleB: {
    de: "Opa passt gut auf, das stimmt! Aber schau die Schnur an: Sie liegt zwischen den Reihen, auf keinem Setzling. Zählen wir die Reihen.",
    tr: "Dede dikkatlidir, doğru! Ama ipe bak: Sıraların arasında duruyor, hiçbir fidenin üstünde değil. Sıraları sayalım.",
  }, // NEW
  gentleC: {
    de: "Hmm, die Stücke sind verschieden gross: 140, 30 und 12. Trotzdem fehlt keiner. Zählen wir die kleine Ecke.",
    tr: "Hmm, parçalar farklı büyüklükte: 140, 30 ve 12. Yine de hiçbiri eksik değil. Küçük köşeyi sayalım.",
  }, // NEW
  right: {
    de: "Schnurr! Genau! Die Schnur nimmt nichts weg und bringt nichts dazu. Alle Stücke zusammen sind das ganze Beet: 13 mal 14 gibt 182.",
    tr: "Mır mır! Bildin! İp hiçbir şey almıyor, hiçbir şey eklemiyor. Bütün parçalar birlikte tarhın tamamı: 13 kere 14, 182 eder.",
  }, // NEW
  idea: {
    de: "Das merken wir uns: Ein grosses Problem schneidest du in kleine Stücke, die du schon kannst. Dann zählst du alles zusammen.",
    tr: "Bunu aklımızda tutalım: Büyük bir problemi zaten bildiğin küçük parçalara bölersin. Sonra hepsini toplarsın.",
  }, // NEW
  useful: {
    de: "Das brauchst du oft: bei Preisen im Laden, bei Plättli im Bad, bei jeder grossen Malrechnung. So rechnen Erwachsene im Kopf, und Computer machen es auch so.",
    tr: "Bunu sık sık kullanırsın: dükkândaki fiyatlarda, banyodaki fayanslarda, her büyük çarpmada. Büyükler kafadan böyle hesaplar, bilgisayarlar da böyle yapar.",
  }, // NEW

  // Pictures and controls
  seedling: { de: "Setzling", tr: "Fide" }, // NEW
  bed: (r: number, c: number): Bi => ({
    de: `Gemüsebeet mit ${r} Reihen und je ${c} Setzlingen`,
    tr: `${r} sıralı sebze tarhı, her sırada ${c} fide`,
  }), // NEW
  knob: {
    de: "Gartenschnur. Pfeiltasten schieben sie, Enter spannt sie.",
    tr: "Bahçe ipi. Ok tuşları kaydırır, Enter gerer.",
  }, // NEW
  knobRow: (top: number, bottom: number): Bi => ({
    de: `Oben ${top} Reihen, unten ${bottom} Reihen`,
    tr: `Üstte ${top} sıra, altta ${bottom} sıra`,
  }), // NEW
  knobCol: (left: number, right: number): Bi => ({
    de: `Links ${left} Setzlinge, rechts ${right} Setzlinge`,
    tr: `Solda ${left} fide, sağda ${right} fide`,
  }), // NEW

  // Practice
  pScene: (a: number, b: number): Bi => ({
    de: `Ein neues Beet! ${a} Reihen mit je ${b} Setzlingen. Wo spannst du die Schnur, damit es leicht wird?`,
    tr: `Yeni bir tarh! ${a} sıra, her sırada ${b} fide. İşi kolaylaştırmak için ipi nereye gerersin?`,
  }), // NEW
  pSceneSteep: (a: number, b: number): Bi => ({
    de: `Ein grosses Beet! ${a} Reihen mit je ${b} Setzlingen. Du entscheidest, wo die Schnur hinkommt. Ganze Zehner zuerst!`,
    tr: `Kocaman bir tarh! ${a} sıra, her sırada ${b} fide. İpi nereye gereceğine sen karar ver. Önce tam onluklar!`,
  }), // NEW
  pCutRowHint: (tens: number): Bi => ({
    de: `Hmm, schneid so, dass ein Stück ${tens} Reihen hat. Mit ganzen Zehnern geht es leicht.`,
    tr: `Hmm, bir parça ${tens} sıra olacak şekilde kes. Tam onluklarla kolay olur.`,
  }), // NEW
  pCutColHint: (tens: number): Bi => ({
    de: `Hmm, schneid so, dass ein Stück ${tens} Setzlinge breit ist. Mit ganzen Zehnern geht es leicht.`,
    tr: `Hmm, bir parça ${tens} fide genişliğinde olacak şekilde kes. Tam onluklarla kolay olur.`,
  }), // NEW
  pBigFirst: { de: "Schnipp! Zuerst das grosse Stück.", tr: "Kırp! Önce büyük parça." }, // NEW
  pCutColNow: {
    de: "Schnipp! Jetzt die Schnur von oben nach unten, durch das ganze Beet.",
    tr: "Kırp! Şimdi ip yukarıdan aşağı, bütün tarhın içinden.",
  }, // NEW
  pCutColStrip: {
    de: "Das grosse Stück war leicht. Und das schmale? Schneid es von oben nach unten.",
    tr: "Büyük parça kolaydı. Ya ince olan? Onu yukarıdan aşağı kes.",
  }, // NEW
  pPieces: { de: "Schnipp! Jetzt die kleinen Stücke, eins nach dem anderen.", tr: "Kırp! Şimdi küçük parçalar, tek tek." }, // NEW
  pDone: (a: number, b: number, total: number): Bi => ({
    de: `Super! ${a} mal ${b} gibt ${total}. Aus lauter kleinen Stücken!`,
    tr: `Süper! ${a} kere ${b}, ${total} eder. Hepsi küçük parçalardan!`,
  }), // NEW

  // Moving around (drafts)
  moreBtn: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  practiceBtn: { de: "Jetzt üben", tr: "Şimdi alıştırma yapalım" }, // NEW
  backIdea: { de: "Zurück zur Idee", tr: "Fikre geri dön" }, // NEW
  backExample: { de: "Zurück zum Beispiel", tr: "Örneğe geri dön" }, // NEW
  backPractice: { de: "Zurück zum Üben", tr: "Alıştırmaya geri dön" }, // NEW

  // Extra examples: the same cut in a different place
  exCut: { de: "Schnipp! Zwei Stücke, und eins hat genau 10. Das ist leicht!", tr: "Kırp! İki parça oldu, biri tam 10. Bu kolay!" }, // NEW
  exAskTotal: (parts: readonly number[], thing: Bi): Bi => ({
    de: `Jetzt beide Stücke zusammen: ${parts.join(" plus ")}. Wie viele ${thing.de} sind es?`,
    tr: `Şimdi iki parçayı topla: ${parts.join(" artı ")}. Kaç ${thing.tr} eder?`,
  }), // NEW
  exTiles: {
    name: { de: "Plättli im Bad", tr: "Banyodaki fayanslar" }, // NEW
    intro: {
      de: "Noch ein Beispiel! Mama legt neue Plättli im Bad: 12 Reihen mit je 15 Plättli. Wie viele Plättli braucht sie?",
      tr: "Bir örnek daha! Annen banyoya yeni fayans döşüyor: 12 sıra, her sırada 15 fayans. Kaç fayansa ihtiyacı var?",
    }, // NEW
    hint: {
      de: "Zieh die Schnur links an den Plättli, oder klick zwischen zwei Reihen.",
      tr: "İpi fayansların solunda sürükle ya da iki sıranın arasına tıkla.",
    }, // NEW
    cutHint: {
      de: "Hmm, 10 Reihen sind leicht. Schneid so, dass ein Stück 10 Reihen hat. Zählen wir 10 Reihen.",
      tr: "Hmm, 10 sıra kolay. Bir parça 10 sıra olacak şekilde kes. Hadi 10 sıra sayalım.",
    }, // NEW
    thing: { de: "Plättli", tr: "fayans" }, // NEW
    label: { de: "Badboden mit 12 Reihen und je 15 Plättli", tr: "12 sıralı banyo zemini, her sırada 15 fayans" }, // NEW
    done: {
      de: "Super! 12 mal 15 gibt 180. Mama braucht 180 Plättli. Zwei leichte Stücke, und schon fertig!",
      tr: "Süper! 12 kere 15, 180 eder. Annenin 180 fayansa ihtiyacı var. İki kolay parça, işte bitti!",
    }, // NEW
  },
  exStickers: {
    name: { de: "Stickerbogen", tr: "Çıkartma sayfası" }, // NEW
    intro: {
      de: "Noch ein Beispiel! Oma schenkt dir einen Stickerbogen: 16 Reihen mit je 11 Stickern. Wie viele Sticker sind es?",
      tr: "Bir örnek daha! Babaannen sana bir çıkartma sayfası hediye ediyor: 16 sıra, her sırada 11 çıkartma. Hepsi kaç çıkartma?",
    }, // NEW
    hint: {
      de: "Diesmal geht die Schnur von oben nach unten. Zieh sie unten am Bogen, oder klick zwischen zwei Sticker.",
      tr: "Bu sefer ip yukarıdan aşağı gidiyor. Onu sayfanın altında sürükle ya da iki çıkartmanın arasına tıkla.",
    }, // NEW
    cutHint: {
      de: "Hmm, 10 Sticker breit ist leicht. Schneid so, dass ein Stück 10 Sticker breit ist. Zählen wir 10 Sticker.",
      tr: "Hmm, 10 çıkartma genişliği kolay. Bir parça 10 çıkartma genişliğinde olacak şekilde kes. Hadi 10 çıkartma sayalım.",
    }, // NEW
    thing: { de: "Sticker", tr: "çıkartma" }, // NEW
    label: { de: "Stickerbogen mit 16 Reihen und je 11 Stickern", tr: "16 sıralı çıkartma sayfası, her sırada 11 çıkartma" }, // NEW
    done: {
      de: "Super! 16 mal 11 gibt 176. So viele Sticker! Zwei leichte Stücke, und schon fertig!",
      tr: "Süper! 16 kere 11, 176 eder. Ne çok çıkartma! İki kolay parça, işte bitti!",
    }, // NEW
  },
};
