// Story: halving and doubling on a baking tray. Mama bakes Brötli for Opa's birthday; cut the tray in the
// middle, slide one half next to the other: half as many rows, each twice as long, every roll stays.
// Every line is a NEW draft for the owner (ADR-0015). Turkish "hamur kesici", "fide kasası", "tel ızgara",
// "iki çizgi arası" and Swiss German "Anzuchtschale", "Teigschaber", "Billette": [CHECK] with the family.
import type { Bi } from "../../kit/index.ts";
import { count, one } from "../../kit/numbers.ts";

export type Kind = "bread" | "guetzli" | "pot";

/** A thing on a tray, with the Turkish genitive forms the odd-cut lines need. */
export interface Noun {
  readonly de: readonly [single: string, many: string];
  readonly tr: string;
  readonly trGen: string;
  readonly trGenPl: string;
}

const REIHE = { de: ["Reihe", "Reihen"], tr: "sıra" } as const;
export const NOUN: Readonly<Record<Kind, Noun>> = {
  bread: { de: ["Brötli", "Brötli"], tr: "poğaça", trGen: "poğaçanın", trGenPl: "poğaçaların" },
  guetzli: { de: ["Guetzli", "Guetzli"], tr: "kurabiye", trGen: "kurabiyenin", trGenPl: "kurabiyelerin" },
  pot: { de: ["Töpfchen", "Töpfchen"], tr: "saksı", trGen: "saksının", trGenPl: "saksıların" },
};
const BROETLI = NOUN.bread;

export const T = {
  title: { de: "Halbieren und Verdoppeln am Backblech", tr: "Fırın tepsisinde yarıya böl, iki katına çıkar" }, // NEW

  // Intro and the slow way: 8 rows of 15, counted row by row.
  intro: {
    de: "Miau! Heute hat Opa Geburtstag. Mama hat ein ganzes Blech Brötli gebacken: 8 Reihen mit je 15 Brötli. Wie viele sind es zusammen? Das finden wir heraus.", // num-ok: fixed 8 and 15
    tr: "Miyav! Bugün dedenin doğum günü. Anne koca bir tepsi poğaça pişirdi: 8 sıra, her sırada 15 poğaça. Hepsi kaç poğaça? Hadi bulalım.",
  }, // NEW
  helpIntro: {
    de: "Auf dem Blech liegen die Brötli in Reihen. Klick auf Los geht's, dann zählen wir sie.",
    tr: "Tepside poğaçalar sıra sıra dizili. Hadi başlayalım'a tıkla, sonra onları sayalım.",
  }, // NEW
  slow: {
    de: "Zählen wir Reihe um Reihe, von oben nach unten. Jede Reihe hat 15 Brötli. Tipp die Reihe mit dem Pfeil an, dann zähle ich sie dazu.", // num-ok: fixed 15
    tr: "Yukarıdan aşağıya, sıra sıra sayalım. Her sırada 15 poğaça var. Oklu sıraya dokun, ben de onu sayıya eklerim.",
  }, // NEW
  hintSlow: { de: "Tipp die Reihe mit dem Pfeil.", tr: "Oklu sıraya dokun." }, // NEW
  helpSlow: {
    de: "Jede Reihe hat 15 Brötli. Tipp die Reihe mit dem Pfeil, dann bekommt sie einen Haken. Oben rechts steht, wie viele Brötli wir schon gezählt haben.", // num-ok: fixed 15
    tr: "Her sırada 15 poğaça var. Oklu sıraya dokun, o sıra bir tik alır. Sağ üstte şimdiye kadar kaç poğaça saydığımız yazıyor.",
  }, // NEW
  slowOrder: {
    de: "Wir zählen von oben nach unten. Der Pfeil zeigt die nächste Reihe.",
    tr: "Yukarıdan aşağıya sayıyoruz. Ok, sayılacak bir sonraki sırayı gösteriyor.",
  }, // NEW
  slowHalf: { de: "60 Brötli, die Hälfte der Reihen ist gezählt. Weiter so!", tr: "60 poğaça, sıraların yarısını saydık. Böyle devam!" }, // NEW num-ok: fixed 60
  slowDone: {
    de: "120 Brötli! Dafür hast du 8 Reihen gezählt. Das geht auch schneller: Ich habe einen Teigschaber für dich.", // num-ok: fixed 120 and 8
    tr: "120 poğaça! Bunun için 8 sıra saydın. Bu daha hızlı da olur: Sana bir hamur kesici getirdim.",
  }, // NEW
  totalLabel: { de: "Gezählt", tr: "Sayılan" }, // NEW
  rowAria: (i: number, done: boolean): Bi => ({
    de: `Reihe ${i}${done ? ", gezählt" : ""}`, // num-ok: ordinal label
    tr: `${i}. sıra${done ? ", sayıldı" : ""}`,
  }), // NEW

  // The cut: the scraper in a gap, the lower half to the right end.
  cutDo: {
    de: "Zieh den Teigschaber in eine Lücke zwischen zwei Reihen. Dort schneidet er das Blech in zwei Teile. Dann schiebst du das untere Teil neben das obere.",
    tr: "Hamur kesiciyi iki sıranın arasındaki bir boşluğa sürükle. Orada tepsiyi ikiye keser. Sonra alt parçayı üst parçanın yanına kaydırırsın.",
  }, // NEW
  hintCut: { de: "Zieh den Schaber in eine Lücke zwischen zwei Reihen.", tr: "Kesiciyi iki sıranın arasındaki bir boşluğa sürükle." }, // NEW
  helpCut: {
    de: "Links liegt der Teigschaber. Zieh ihn auf das Blech in eine Lücke zwischen zwei Reihen. Oder klick erst den Schaber an und dann die Lücke.",
    tr: "Solda hamur kesici duruyor. Onu tepsiye, iki sıranın arasındaki bir boşluğa sürükle. Ya da önce kesiciye, sonra boşluğa tıkla.",
  }, // NEW
  scraper: { de: "Teigschaber", tr: "Hamur kesici" }, // NEW
  gapAria: (g: number): Bi => ({ de: `Lücke unter Reihe ${g}`, tr: `${g}. sıranın altındaki boşluk` }), // NEW num-ok: ordinal label
  rowsChip: (n: number): Bi => ({ de: `${count(n, REIHE).de}`, tr: `${n} sıra` }), // NEW
  ragged: (top: number, bottom: number): Bi => ({
    de: `Schau: Links ${one(top, "liegt", "liegen")} ${count(top, REIHE).de}, rechts ${one(bottom, "liegt", "liegen")} ${count(bottom, REIHE).de}. Das Blech ist jetzt zackig. Ein gerades Blech gibt es, wenn beide Teile gleich hoch sind.`,
    tr: `Bak: Solda ${top} sıra, sağda ${bottom} sıra var. Tepsi şimdi basamak basamak oldu. İki parça aynı yükseklikte olunca düz bir tepsi çıkar.`,
  }), // NEW
  btnRecut: { de: "Nochmal schneiden", tr: "Yeniden kes" }, // NEW
  hintRecut: { de: "Klick auf Nochmal schneiden.", tr: "Yeniden kes'e tıkla." }, // NEW
  helpRagged: {
    de: "Die zwei Teile sind verschieden hoch. Klick auf Nochmal schneiden, dann ist das Blech wieder ganz. Leg den Schaber danach in eine andere Lücke.",
    tr: "İki parçanın yüksekliği farklı. Yeniden kes'e tıkla, tepsi yine bütün olur. Sonra kesiciyi başka bir boşluğa koy.",
  }, // NEW
  halves: {
    de: "Zwei gleich hohe Hälften! Jetzt zieh die untere Hälfte nach rechts, ans Ende der oberen Reihen.",
    tr: "Aynı yükseklikte iki yarı! Şimdi alt yarıyı sağa, üst sıraların sonuna sürükle.",
  }, // NEW
  hintSlide: { de: "Zieh die untere Hälfte ans Ende der Reihen.", tr: "Alt yarıyı sıraların sonuna sürükle." }, // NEW
  helpSlide: {
    de: "Die untere Hälfte bewegt sich als ein Stück. Zieh sie in den Rahmen rechts neben der oberen Hälfte. Oder klick sie an und dann den Rahmen.",
    tr: "Alt yarı tek parça halinde hareket eder. Onu üst yarının sağındaki çerçeveye sürükle. Ya da önce ona, sonra çerçeveye tıkla.",
  }, // NEW
  halfLower: { de: "Untere Hälfte", tr: "Alt yarı" }, // NEW
  slotEnd: { de: "Platz am Ende der Reihen", tr: "Sıraların sonundaki yer" }, // NEW
  slid: (r: number, L: number): Bi => ({
    de: `Jetzt sind es ${count(r, REIHE).de} mit je ${count(L, BROETLI).de}. Ich zähle Reihe um Reihe.`,
    tr: `Şimdi ${r} sıra var, her sırada ${L} poğaça. Sıra sıra sayıyorum.`,
  }), // NEW
  slidSaved: (total: number, r: number, before: number): Bi => ({
    de: `Wieder ${count(total, BROETLI).de}! Diesmal waren es nur ${count(r, REIHE).de} zum Zählen, vorher ${before}.`,
    tr: `Yine ${total} poğaça! Bu sefer sadece ${r} sıra saydık, önce ${before} sıra vardı.`,
  }), // NEW
  bars: (item: Noun): Bi => ({
    de: `Die Reihen sind jetzt so lang, dass ich sie als Streifen zeichne. Von Strich zu Strich sind es 10 ${item.de[1]}.`, // num-ok: fixed 10
    tr: `Sıralar artık öyle uzun ki onları şerit olarak çiziyorum. Şeritte iki çizgi arası 10 ${item.tr}.`,
  }), // NEW
  cutMore: { de: "Du kannst nochmal in der Mitte schneiden. Oder klick auf Weiter.", tr: "İstersen yine ortadan kesebilirsin. Ya da Devam'a tıkla." }, // NEW
  hintCutMore: { de: "Schneide nochmal, oder klick auf Weiter.", tr: "Yine kes ya da Devam'a tıkla." }, // NEW
  helpCutMore: {
    de: "Der Teigschaber liegt wieder links. Mit ihm schneidest du wieder in der Mitte und schiebst die Hälfte an. Wenn du genug hast, klick auf Weiter.",
    tr: "Hamur kesici yine solda. Onunla yine ortadan kesip yarıyı yana kaydırırsın. Yeterince yaptıysan Devam'a tıkla.",
  }, // NEW
  oneRow: (L: number): Bi => ({
    de: `Eine einzige lange Reihe mit ${count(L, BROETLI).de}! Hier ist das Schneiden fertig. Klick auf Weiter.`,
    tr: `Tek bir uzun sıra, ${L} poğaça! Kesme burada bitti. Devam'a tıkla.`,
  }), // NEW

  // KI-tty's claim: halve both numbers.
  claim: {
    de: "Noch schneller: beide halbieren! 4 mal 30 wird 2 mal 15. Klick auf Zeig es, dann mache ich es vor.", // num-ok: fixed numbers
    tr: "Daha da hızlısı: ikisini de yarıya indir! 4 kere 30, 2 kere 15 olur. Göster'e tıkla, ben yapayım.",
  }, // NEW
  btnShow: { de: "Zeig es", tr: "Göster" }, // NEW
  hintShow: { de: "Klick auf Zeig es.", tr: "Göster'e tıkla." }, // NEW
  helpShow: {
    de: "Ich will beide Zahlen halbieren: die Reihen und jede Reihe. Klick auf Zeig es, dann siehst du, was auf dem Blech passiert.",
    tr: "İki sayıyı da yarıya indirmek istiyorum: sıraları da, her sırayı da. Göster'e tıkla, tepside ne olduğunu gör.",
  }, // NEW
  claimDone: {
    de: "Fertig: 2 Reihen mit je 15. So wenig zu zählen! Und es sind gleich viele Brötli wie vorher, oder?", // num-ok: fixed
    tr: "Bitti: 2 sıra, her sırada 15 poğaça. Sayacak ne kadar az şey kaldı! Poğaça sayısı da öncekiyle aynı, değil mi?", // neg-ok: tag question inside KI-tty's claim she must judge
  }, // NEW
  btnSame: { de: "Gleich viele", tr: "Aynı sayıda" }, // NEW
  btnFewer: { de: "Weniger", tr: "Daha az" }, // NEW
  hintJudge: { de: "Hat KI-tty recht? Klick auf deine Antwort.", tr: "KI-tty haklı mı? Cevabına tıkla." }, // NEW
  helpJudge: {
    de: "Hell sind die Brötli, die nach meinem Trick auf dem Blech liegen. Vorher waren es 120. Sind es gleich viele oder weniger? Klick auf deine Antwort.", // num-ok: fixed 120
    tr: "Açık renkli poğaçalar, benim numaramdan sonra tepside kalanlar. Önce 120 taneydi. Aynı sayıda mı, daha az mı? Cevabına tıkla.",
  }, // NEW
  claimTrayAria: {
    de: "2 Reihen mit je 15 hellen Brötli, die anderen Brötli sind blass.", // num-ok: fixed
    tr: "2 sıra, her sırada 15 açık renkli poğaça, diğer poğaçalar soluk.",
  }, // NEW
  claimCount: { de: "Zählen wir die hellen Brötli, Reihe um Reihe.", tr: "Açık renkli poğaçaları sıra sıra sayalım." }, // NEW
  claimAgreeAsk: { de: "30 helle Brötli. Vorher waren es 120. Sind es gleich viele?", tr: "30 açık renkli poğaça. Önce 120 taneydi. Sayıları aynı mı?" }, // NEW num-ok: fixed
  claimRight: {
    de: "Du hast recht! Nach meinem Trick liegen nur noch 30 Brötli da, ein Viertel vom Blech. Beim Schneiden und Schieben bleiben alle 120.", // num-ok: fixed
    tr: "Haklısın! Benim numaramdan sonra sadece 30 poğaça kaldı, tepsinin dörtte biri. Kesip kaydırınca 120'si de kalıyor.",
  }, // NEW

  // The WHY.
  whyAsk: {
    de: "Oben: geschnitten und geschoben, 120 Brötli. Unten: beide halbiert, 30 Brötli. Warum bleiben oben alle Brötli?", // num-ok: fixed
    tr: "Yukarıda: kesildi ve kaydırıldı, 120 poğaça. Aşağıda: ikisi de yarıya indirildi, 30 poğaça. Yukarıda neden bütün poğaçalar kalıyor?",
  }, // NEW
  whyRight: { de: "Halb so viele Reihen, und jede Reihe ist doppelt so lang.", tr: "Sıralar yarıya iner, her sıra da iki kat uzun olur." }, // NEW
  whySmaller: { de: "Kleinere Zahlen sind einfacher, also stimmt es auch hier.", tr: "Küçük sayılar daha kolay, o yüzden bu da doğru." }, // NEW
  whyAlways: { de: "Halbieren geht immer, also darf ich beide Zahlen halbieren.", tr: "Yarıya bölmek hep olur, o yüzden ikisini de bölebilirim." }, // NEW
  gentleSmaller: {
    de: "Kleine Zahlen sind angenehm, da hast du recht. Zählen wir unten die hellen Brötli.",
    tr: "Küçük sayılar rahattır, orada haklısın. Aşağıdaki açık renkli poğaçaları sayalım.",
  }, // NEW
  gentleAlways: {
    de: "Halbieren ist ein guter Anfang. Schau oben: Die halben Reihen liegen rechts daneben, jede Reihe ist doppelt so lang. Zählen wir oben.",
    tr: "Yarıya bölmek iyi bir başlangıç. Yukarı bak: Yarılanan sıralar sağ yana geldi, her sıra iki kat uzun. Yukarıdakileri sayalım.",
  }, // NEW
  gentleFind: { de: "Oben 120, unten 30. Such den Grund, der zu oben passt.", tr: "Yukarıda 120, aşağıda 30. Yukarıya uyan sebebi bul." }, // NEW num-ok: fixed
  whyYes: {
    de: "Genau! Die Reihen werden halbiert, die Länge wird verdoppelt. Halbieren und Verdoppeln gehören zusammen, so bleibt jedes Brötli auf dem Blech.",
    tr: "Aynen öyle! Sıralar yarıya iner, uzunluk iki katına çıkar. Yarıya indirmek ve iki katına çıkarmak birlikte gider, böylece her poğaça tepside kalır.",
  }, // NEW
  helpWhy: {
    de: "Lies die Karten. Welche erklärt, warum oben alle 120 Brötli bleiben? Klick auf diese Karte.", // num-ok: fixed
    tr: "Kartları oku. Hangisi yukarıda 120 poğaçanın hepsinin neden kaldığını açıklıyor? O karta tıkla.",
  }, // NEW
  goOn: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW

  // Opa's party: 4 rows of 25 for 96 guests.
  party: {
    de: "Am Nachmittag kommen 96 Gäste zu Opas Fest, und jeder bekommt ein Brötli. Mama bringt ein zweites Blech: 4 Reihen mit je 25 Brötli. Reicht das? Finde zuerst heraus: Wie viele Brötli sind es? Schneide und schieb.", // num-ok: fixed
    tr: "Öğleden sonra dedenin doğum günü partisine 96 misafir geliyor, herkes bir poğaça alacak. Anne ikinci bir tepsi getiriyor: 4 sıra, her sırada 25 poğaça. Yeter mi? Önce bul: Kaç poğaça var? Kes ve kaydır.",
  }, // NEW
  hintParty: { de: "Zieh den Schaber in die Mitte, dann schieb die Hälfte an.", tr: "Kesiciyi ortaya sürükle, sonra yarıyı yana kaydır." }, // NEW
  helpParty: {
    de: "Zieh den Teigschaber in die Lücke in der Mitte. Dann zieh die untere Hälfte ans Ende der oberen Reihen. Danach tippst du die Zahl der Brötli.",
    tr: "Hamur kesiciyi ortadaki boşluğa sürükle. Sonra alt yarıyı üst sıraların sonuna sürükle. Ardından poğaça sayısına dokun.",
  }, // NEW
  afterSlide: (r: number, L: number, kind: Kind, variant: "more" | "last"): Bi => {
    const item = NOUN[kind];
    const de = `Jetzt sind es ${count(r, REIHE).de} mit je ${count(L, item).de}.`;
    const tr = `Şimdi ${r} sıra var, her sırada ${L} ${item.tr}.`;
    return variant === "more"
      ? { de: `${de} Weisst du, wie viele es sind? Tipp die Zahl, oder schneide nochmal.`, tr: `${tr} Kaç tane olduğunu biliyor musun? Sayıya dokun ya da yine kes.` }
      : { de: `${de} Wie viele sind es? Tipp die Zahl.`, tr: `${tr} Kaç tane var? Sayıya dokun.` };
  }, // NEW
  hintPick: { de: "Tipp die Zahl, oder schneide nochmal.", tr: "Sayıya dokun ya da yine kes." }, // NEW
  helpPick: {
    de: "Unten stehen drei Zahlen. Weisst du, wie viele es sind, tipp die Zahl. Sonst schneide nochmal in der Mitte und schieb die Hälfte an.",
    tr: "Aşağıda üç sayı var. Kaç tane olduğunu biliyorsan sayıya dokun. Yoksa yine ortadan kes ve yarıyı yana kaydır.",
  }, // NEW
  hintPickOnly: { de: "Tipp die Zahl.", tr: "Sayıya dokun." }, // NEW
  helpPickOnly: {
    de: "Unten stehen drei Zahlen. Zähl die Reihen, wenn du magst, und tipp dann die Zahl.",
    tr: "Aşağıda üç sayı var. İstersen sıraları say, sonra sayıya dokun.",
  }, // NEW
  partyRight: { de: "100 Brötli für 96 Gäste: Es reicht, und 4 bleiben übrig.", tr: "96 misafire 100 poğaça: Yetiyor, 4 tane de artıyor." }, // NEW num-ok: fixed

  // Opa's seed tray: 3 rows of 18, two handles.
  pots: {
    de: "Opa hat eine Anzuchtschale: 3 Reihen mit je 18 Töpfchen. In jedem wächst ein Setzling. Die Schale hat zwei Griffe. Der Griff links schneidet sie auf halber Höhe durch, der Griff oben auf halber Breite. Welchen nimmst du?", // num-ok: fixed
    tr: "Dedenin bir fide kasası var: 3 sıra, her sırada 18 küçük saksı. Her saksıda bir fide büyüyor. Kasanın iki tutamağı var. Soldaki tutamak onu yarı yüksekliğinden keser, üstteki yarı genişliğinden. Hangisini seçiyorsun?",
  }, // NEW
  hintPots: { de: "Tipp einen Griff an.", tr: "Bir tutamağa dokun." }, // NEW
  helpPots: {
    de: "Die Schale hat 3 Reihen mit je 18 Töpfchen. Tipp den Griff links oder den Griff oben. Jeder Griff schneidet genau in der Mitte.", // num-ok: fixed
    tr: "Kasada 3 sıra var, her sırada 18 saksı. Soldaki ya da üstteki tutamağa dokun. Her tutamak tam ortadan keser.",
  }, // NEW
  handleRows: { de: "Griff links: schneidet auf halber Höhe", tr: "Soldaki tutamak: yarı yükseklikten keser" }, // NEW
  handleLen: { de: "Griff oben: schneidet auf halber Breite", tr: "Üstteki tutamak: yarı genişlikten keser" }, // NEW
  potSplit: {
    de: "Oh, der Schnitt geht mitten durch die Töpfchen der mittleren Reihe! Bei 3 Reihen liegt die Mitte in einer Reihe drin. Probier den anderen Griff.", // num-ok: fixed 3
    tr: "Eyvah, kesik ortadaki sıranın saksılarının tam ortasından geçti! 3 sırada orta nokta bir sıranın içinde kalıyor. Öbür tutamağı dene.",
  }, // NEW
  potCut: {
    de: "Jede Reihe ist jetzt halb so lang: 9 Töpfchen. Zieh die rechte Hälfte unter die linke.", // num-ok: fixed 9
    tr: "Her sıra artık yarı uzunlukta: 9 saksı. Sağ yarıyı sol yarının altına sürükle.",
  }, // NEW
  hintPotSlide: { de: "Zieh die rechte Hälfte unter die linke.", tr: "Sağ yarıyı sol yarının altına sürükle." }, // NEW
  helpPotSlide: {
    de: "Die rechte Hälfte bewegt sich als ein Stück. Zieh sie in den Rahmen unter der linken Hälfte. Oder klick sie an und dann den Rahmen.",
    tr: "Sağ yarı tek parça halinde hareket eder. Onu sol yarının altındaki çerçeveye sürükle. Ya da önce ona, sonra çerçeveye tıkla.",
  }, // NEW
  halfRight: { de: "Rechte Hälfte", tr: "Sağ yarı" }, // NEW
  slotBelow: { de: "Platz unter der linken Hälfte", tr: "Sol yarının altındaki yer" }, // NEW
  potAsk: {
    de: "Jetzt sind es 6 Reihen mit je 9 Töpfchen. Wie viele Töpfchen sind es? Tipp die Zahl.", // num-ok: fixed
    tr: "Şimdi 6 sıra var, her sırada 9 saksı. Kaç saksı var? Sayıya dokun.",
  }, // NEW
  potRight: {
    de: "54 Töpfchen! 3 mal 18 ist so viel wie 6 mal 9. Bei 3 Reihen halbierst du die 18 und verdoppelst die 3.", // num-ok: fixed
    tr: "54 saksı! 3 kere 18, 6 kere 9 kadar eder. 3 sıra varken 18'i yarıya indirir, 3'ü iki katına çıkarırsın.",
  }, // NEW

  // Oma's Guetzli: the idea, and what it is good for.
  ideaScene: {
    de: "Oma hat Guetzli gebacken: 16 Reihen mit je 5 Guetzli liegen auf dem Gitter. Tipp den Griff links, dann schieb die untere Hälfte nach rechts.", // num-ok: fixed
    tr: "Babaanne kurabiye pişirdi: Tel ızgarada 16 sıra var, her sırada 5 kurabiye. Soldaki tutamağa dokun, sonra alt yarıyı sağa kaydır.",
  }, // NEW
  hintIdea: { de: "Tipp den Griff, dann schieb die Hälfte nach rechts.", tr: "Tutamağa dokun, sonra yarıyı sağa kaydır." }, // NEW
  helpIdea: {
    de: "Links am Gitter ist ein Griff. Er schneidet das Gitter auf halber Höhe. Danach ziehst du die untere Hälfte in den Rahmen rechts oben.",
    tr: "Izgaranın solunda bir tutamak var. Izgarayı yarı yüksekliğinden keser. Sonra alt yarıyı sağ üstteki çerçeveye sürüklersin.",
  }, // NEW
  ideaAsk: { de: "8 Reihen mit je 10 Guetzli. Wie viele Guetzli sind es? Tipp die Zahl.", tr: "8 sıra, her sırada 10 kurabiye. Kaç kurabiye var? Sayıya dokun." }, // NEW num-ok: fixed
  ideaRight: {
    de: "80 Guetzli! Mal 5 ist die Hälfte von mal 10: 16 mal 5 ist so viel wie 8 mal 10.", // num-ok: fixed
    tr: "80 kurabiye! 5 ile çarpmak, 10 ile çarpmanın yarısıdır: 16 kere 5, 8 kere 10 kadar eder.",
  }, // NEW
  idea: {
    de: "Das ist der Trick: Halbier die eine Zahl und verdopple die andere. Das Ergebnis bleibt gleich. Mach das so lange, bis du die Rechnung auf einen Blick siehst, zum Beispiel bei einer 10 oder einer 100.", // num-ok: 10 and 100 as numbers
    tr: "İşte numara: Bir sayıyı yarıya indir, öbürünü iki katına çıkar. Sonuç aynı kalır. İşlemi bir bakışta görene kadar böyle devam et, mesela bir 10 ya da 100 çıkınca.",
  }, // NEW
  ideaUse: {
    de: "Das hilft auch beim Einkaufen: 4 Billette zu 25 Franken sind so viel wie 2 mal 50 Franken, also 100 Franken.", // num-ok: fixed
    tr: "Alışverişte de işe yarar: Tanesi 25 lira olan 4 bilet, 2 kere 50 lira kadar eder, yani 100 lira.",
  }, // NEW
  ticketPrice: { de: "25 Fr.", tr: "25 TL" }, // NEW
  ticketMath: { de: "4 × 25 Fr. = 2 × 50 Fr. = 100 Fr.", tr: "4 × 25 TL = 2 × 50 TL = 100 TL" }, // NEW
  ideaPractise: { de: "Jetzt bist du dran mit neuen Blechen. Klick auf Jetzt üben.", tr: "Şimdi yeni tepsilerle sıra sende. Şimdi dene'ye tıkla." }, // NEW
  helpIdeaDone: { de: "Rechts siehst du alle Rechnungen von heute. Klick auf Jetzt üben.", tr: "Sağda bugünün bütün işlemleri var. Şimdi dene'ye tıkla." }, // NEW
  hintPractise: { de: "Klick auf Jetzt üben.", tr: "Şimdi dene'ye tıkla." }, // NEW: not in the script; the hint of the idea's last phase

  // Practice.
  pScene: (r: number, L: number, kind: Kind, hasHandle: boolean): Bi => {
    const rows = count(r, REIHE);
    const each = count(L, NOUN[kind]);
    const de =
      kind === "bread"
        ? `Mama bringt ein neues Blech: ${rows.de} mit je ${each.de}.`
        : kind === "guetzli"
          ? `Oma bringt ein Gitter: ${rows.de} mit je ${each.de}.`
          : `Opa bringt eine Schale: ${rows.de} mit je ${each.de}.`;
    const tr =
      kind === "bread"
        ? `Anne yeni bir tepsi getiriyor: ${r} sıra, her sırada ${L} poğaça.`
        : kind === "guetzli"
          ? `Babaanne bir ızgara getiriyor: ${r} sıra, her sırada ${L} kurabiye.`
          : `Dede bir fide kasası getiriyor: ${r} sıra, her sırada ${L} saksı.`;
    return hasHandle
      ? { de: `${de} Wie viele sind es? Tipp einen Griff zum Schneiden.`, tr: `${tr} Kaç tane var? Kesmek için bir tutamağa dokun.` }
      : { de: `${de} Wie viele sind es? Tipp die Zahl.`, tr: `${tr} Kaç tane var? Sayıya dokun.` };
  }, // NEW
  hintP: { de: "Tipp einen Griff, dann zieh die Hälfte an ihren Platz.", tr: "Bir tutamağa dokun, sonra yarıyı yerine sürükle." }, // NEW
  helpP: {
    de: "Der Griff links schneidet auf halber Höhe, der Griff oben auf halber Breite. Nach dem Schnitt ziehst du die Hälfte in den Rahmen. Wenn du weisst, wie viele es sind, tipp die Zahl.",
    tr: "Soldaki tutamak yarı yükseklikten, üstteki yarı genişlikten keser. Kesince yarıyı çerçeveye sürüklersin. Kaç tane olduğunu bilince sayıya dokun.",
  }, // NEW
  pOddRows: (r: number, kind: Kind): Bi => ({
    de: `Bei ${count(r, REIHE).de} liegt die Mitte in einer Reihe drin. Der Schnitt geht mitten durch die ${NOUN[kind].de[1]}. Nimm den anderen Griff.`,
    tr: `${r} sırada orta nokta bir sıranın içinde kalıyor. Kesik ${NOUN[kind].trGenPl} tam ortasından geçiyor. Öbür tutamağı seç.`,
  }), // NEW
  pOddLen: (L: number, kind: Kind): Bi => ({
    de: `Jede Reihe hat ${L}, eine ungerade Zahl. Die Mitte liegt mitten in einem ${NOUN[kind].de[0]}. Nimm den anderen Griff.`, // num-ok: L is never 1 here
    tr: `Her sırada ${L} tane var, bu tek bir sayı. Orta nokta bir ${NOUN[kind].trGen} tam içinde. Öbür tutamağı seç.`,
  }), // NEW
  pRowCut: { de: "Zwei gleich hohe Hälften. Zieh die untere Hälfte ans Ende der oberen Reihen.", tr: "Aynı yükseklikte iki yarı. Alt yarıyı üst sıraların sonuna sürükle." }, // NEW
  pLenCut: { de: "Zwei gleich breite Hälften. Zieh die rechte Hälfte unter die linke.", tr: "Aynı genişlikte iki yarı. Sağ yarıyı sol yarının altına sürükle." }, // NEW
  pRight: (n: number, a: number, b: number, r: number, L: number, kind: Kind): Bi => ({
    de: `${count(n, NOUN[kind]).de}! ${a} mal ${b} ist so viel wie ${r} mal ${L}.`,
    tr: `${n} ${NOUN[kind].tr}! ${a} kere ${b}, ${r} kere ${L} kadar eder.`,
  }), // NEW
  pNext: { de: "Klick auf Nochmal für ein neues Blech, oder auf Steiler.", tr: "Yeni bir tepsi için Bir daha'ya ya da Daha zor'a tıkla." }, // NEW
  missQuarter: (x: number, kind: Kind): Bi => ({
    de: `${count(x, NOUN[kind]).de} wären ein Viertel. So viele bleiben, wenn man beide Zahlen halbiert. Beim Schieben bleiben alle.`,
    tr: `${x} ${NOUN[kind].tr} dörtte bir olurdu. İki sayıyı da yarıya indirince bu kadar kalır. Kaydırınca hepsi kalır.`,
  }), // NEW
  missHalf: (x: number, kind: Kind): Bi => ({
    de: `${count(x, NOUN[kind]).de} sind die Hälfte. Die andere Hälfte liegt auch da.`,
    tr: `${x} ${NOUN[kind].tr}, hepsinin yarısı eder. Öbür yarısı da orada duruyor.`,
  }), // NEW
  missDouble: (x: number, kind: Kind): Bi => ({
    de: `${count(x, NOUN[kind]).de} wären doppelt so viele. Beim Schieben bleibt die Zahl gleich wie vorher.`,
    tr: `${x} ${NOUN[kind].tr} iki katı olurdu. Kaydırınca sayı öncekiyle aynı kalır.`,
  }), // NEW
  missNear: { de: "Schau genau hin.", tr: "Dikkatli bak." }, // NEW
  countIn: { de: "Zählen wir an, Reihe um Reihe.", tr: "Sıra sıra saymaya başlayalım." }, // NEW
  missCountOn: { de: "Zähl du weiter und tipp dann die Zahl.", tr: "Sen saymaya devam et, sonra sayıya dokun." }, // NEW
  trayAria: (r: number, L: number, kind: Kind): Bi => ({
    de: `${count(r, REIHE).de} mit je ${count(L, NOUN[kind]).de}`,
    tr: `${r} sıra, her sırada ${L} ${NOUN[kind].tr}`,
  }), // NEW
} as const;
