// Story: how many ways up to Oma? Routes of hops (1 step) and jumps (2 steps). Every route ends with a
// hop or a jump, so the ways for n steps are the ways for n - 1 plus the ways for n - 2. No line here
// comes from reviewed module text; every line is a NEW draft for the owner (ADR-0015). Turkish "sekme"
// (hop), "atlama" (jump) and "vuruş" (beat): [CHECK] with the family.
import type { Bi } from "../../kit/index.ts";
import { count } from "../../kit/numbers.ts";
import { variants } from "../../kit/pieces.ts";
import { FIB, fib } from "./routes.ts";

const STUFE = { de: ["Stufe", "Stufen"], tr: "basamak" } as const;

const cardDe = (c: number) => (c === 1 ? "Hüpfer" : "Sprung");
const cardTr = (c: number) => (c === 1 ? "sekme" : "atlama");

export const T = {
  title: { de: "Wie viele Wege zu Oma?", tr: "Babaanneye kaç yol var?" }, // NEW
  intro: {
    de: "Miau! Oma wohnt oben an einer Treppe. Ich nehme die Stufen mit kleinen Hüpfern, eine Stufe weit, oder mit grossen Sprüngen, zwei Stufen weit. Jeden Tag will ich einen neuen Weg nehmen. Gibt es genug Wege? Fangen wir klein an.",
    tr: "Miyav! Babaanne bir merdivenin tepesinde oturuyor. Basamakları küçük sekmelerle bir basamak, büyük atlamalarla iki basamak çıkarım. Her gün yeni bir yoldan çıkmak istiyorum. Yeterince yol var mı? Küçükten başlayalım.",
  }, // NEW
  helpIntro: {
    de: "Heute zählen wir Wege auf einer Treppe. Klick auf Los geht's, dann fangen wir an.",
    tr: "Bugün bir merdivendeki yolları sayıyoruz. Hadi başlayalım'a tıkla, sonra başlıyoruz.",
  }, // NEW

  // The builder: buttons and cards.
  hopBtn: { de: "Hüpfer", tr: "Sekme" }, // NEW
  jumpBtn: { de: "Sprung", tr: "Atlama" }, // NEW
  undoBtn: { de: "Letzte Karte zurück", tr: "Son kartı geri al" }, // NEW
  hopCard: { de: "Hüpfer: eine Stufe", tr: "Sekme: bir basamak" }, // NEW
  jumpCard: { de: "Sprung: zwei Stufen", tr: "Atlama: iki basamak" }, // NEW
  wall: (n: number): Bi => ({ de: `Wand für ${count(n, STUFE).de}`, tr: `${n} basamağın duvarı` }), // NEW
  colHop: { de: "Endet mit Hüpfer", tr: "Sekmeyle biter" }, // NEW
  colJump: { de: "Endet mit Sprung", tr: "Atlamayla biter" }, // NEW
  box: { de: "Kartenkiste", tr: "Kart kutusu" }, // NEW
  routeAria: (cards: readonly number[]): Bi => ({ de: `Weg: ${cards.map(cardDe).join(", ")}`, tr: `Yol: ${cards.map(cardTr).join(", ")}` }), // NEW
  stairAria: (n: number, at: number): Bi => ({
    de: `Treppe mit ${count(n, STUFE).de}. ${at === 0 ? "Die Katze steht unten." : `Die Katze steht auf Stufe ${at}.`}`, // num-ok: an ordinal step number
    tr: `${n} basamaklı merdiven. ${at === 0 ? "Kedi aşağıda." : `Kedi ${at}. basamakta.`}`,
  }), // NEW

  // The slow way: 1, 2 and 3 steps.
  s1: {
    de: "Die kleinste Treppe hat 1 Stufe. Klick auf Hüpfer oder auf Sprung. Die Katze auf der Treppe geht mit, bis sie oben ist.", // num-ok: fixed 1, singular written
    tr: "En küçük merdivenin 1 basamağı var. Sekme'ye ya da Atlama'ya tıkla. Merdivendeki kedi, yukarı varana kadar seninle gelir.",
  }, // NEW
  hintBuild: { de: "Klick auf Hüpfer oder Sprung, bis die Katze oben ist.", tr: "Kedi yukarı varana kadar Sekme'ye ya da Atlama'ya tıkla." }, // NEW
  helpBuild: {
    de: "Unten sind zwei Knöpfe: Hüpfer bringt die Katze eine Stufe hinauf, Sprung zwei Stufen. Klick, bis sie oben bei Oma ist. Dann hängt der Weg an der Wand. Mit Letzte Karte zurück nimmst du eine Karte weg.",
    tr: "Aşağıda iki düğme var: Sekme kediyi bir basamak, Atlama iki basamak yukarı çıkarır. Kedi yukarıda babaannenin kapısına varana kadar tıkla. Sonra yol duvara asılır. Son kartı geri al ile bir kartı geri alırsın.",
  }, // NEW
  firstPin: { de: "Oben! Der Weg hängt jetzt an der Wand.", tr: "Yukarıdasın! Yol şimdi duvarda asılı." }, // NEW
  overshoot: { de: "Bis oben fehlt nur noch eine Stufe. Nimm einen Hüpfer.", tr: "Yukarıya sadece bir basamak kaldı. Bir sekme seç." }, // NEW
  overshootUndo: {
    de: "Bis oben passt nur noch ein Hüpfer, und dieser Weg hängt schon an der Wand. Nimm mit Letzte Karte zurück eine Karte weg.",
    tr: "Yukarıya sadece bir sekme sığar, bu yol da zaten duvarda asılı. Son kartı geri al ile bir kartı geri al.",
  }, // NEW
  overshootEnd: {
    de: "Hier passt am Ende nur noch ein Hüpfer. Nimm mit Letzte Karte zurück eine Karte weg, dann passt der Sprung.",
    tr: "Burada sona sadece bir sekme sığar. Son kartı geri al ile bir kartı geri al, sonra atlama sığar.",
  }, // NEW
  duplicate: {
    de: "Diesen Weg hast du schon, schau, er leuchtet an der Wand. Bau einen anderen.",
    tr: "Bu yolu zaten buldun, bak, duvarda parlıyor. Başka bir yol kur.",
  }, // NEW
  done1: { de: "1 Stufe, genau 1 Weg.", tr: "1 basamak, tam 1 yol." }, // NEW num-ok: fixed 1, singular written
  s2: { de: "Jetzt eine Treppe mit 2 Stufen. Bau alle Wege, die es gibt.", tr: "Şimdi 2 basamaklı bir merdiven. Var olan bütün yolları kur." }, // NEW num-ok: fixed 2
  // Keyed by the steps: the stair of 2 and the stair of 3 (each has as many ways as steps).
  doneWall: variants([2, 3], (n) => ({
    de: `Alle Wege für ${count(n, STUFE).de} hängen an der Wand: ${fib(n)}.`,
    tr: `${n} basamağın bütün yolları duvarda: ${fib(n)}.`,
  })), // NEW
  s3: { de: "Jetzt 3 Stufen. Bau wieder alle Wege.", tr: "Şimdi 3 basamak. Yine bütün yolları kur." }, // NEW num-ok: fixed 3

  // The claim: 1, 2, 3, so 4 ways for 4 steps.
  claim: { de: "Ich sehe das Muster: 1, 2, 3. Klar, 4 Stufen haben 4 Wege!", tr: "Örüntüyü görüyorum: 1, 2, 3. Tabii ki, 4 basamağın 4 yolu var!" }, // NEW num-ok: fixed 4
  claimBuild: { de: "Bau die Wege für 4 Stufen, dann siehst du, dass ich recht habe.", tr: "4 basamağın yollarını kur, haklı olduğumu görürsün." }, // NEW num-ok: fixed 4
  claimFour: { de: "4 Wege! Siehst du, ich habe recht. Das sind alle, oder?", tr: "4 yol! Gördün mü, haklıyım. Hepsi bu kadar, değil mi?" }, // NEW neg-ok: tag question inside KI-tty's claim she must judge; num-ok: fixed 4
  btnAgree: { de: "Stimmt, das sind alle", tr: "Doğru, hepsi bu" }, // NEW
  btnSearch: { de: "Ich suche weiter", tr: "Aramaya devam" }, // NEW
  hintJudge: { de: "Habe ich recht? Klick auf deine Antwort.", tr: "Haklı mıyım? Cevabına tıkla." }, // NEW
  helpJudge: {
    de: "An der Wand für 4 Stufen hängen jetzt 4 Wege. Ich sage, das sind alle. Klick auf Stimmt, das sind alle, oder auf Ich suche weiter. Du kannst auch gleich noch einen Weg bauen.", // num-ok: fixed 4
    tr: "4 basamağın duvarında şimdi 4 yol asılı. Bence hepsi bu kadar. Doğru, hepsi bu'ya ya da Aramaya devam'a tıkla. İstersen hemen bir yol daha da kurabilirsin.",
  }, // NEW
  agreeGentle: {
    de: "Prüfen wir es lieber: Bau noch einen Weg. Hängt er schon an der Wand, leuchtet er dort auf.",
    tr: "Önce kontrol edelim: Bir yol daha kur. Duvarda zaten varsa, orada parlar.",
  }, // NEW
  searchGo: { de: "Na gut, bau ihn! Ich bin gespannt.", tr: "Peki, kur bakalım! Çok merak ediyorum." }, // NEW
  helpStartJump: { de: "Probier einen Weg, der mit einem Sprung anfängt.", tr: "Atlamayla başlayan bir yol dene." }, // NEW
  helpStartHop: { de: "Probier einen Weg, der mit einem Hüpfer anfängt.", tr: "Sekmeyle başlayan bir yol dene." }, // NEW
  fifth: {
    de: "Ein fünfter Weg! Ich habe mich geirrt: 4 Stufen haben 5 Wege. Das sind alle: Jeder Weg, den du jetzt baust, hängt schon an der Wand.", // num-ok: fixed 4 and 5
    tr: "Beşinci bir yol! Yanılmışım: 4 basamağın 5 yolu var. Hepsi bu kadar: Şimdi kuracağın her yol zaten duvarda.",
  }, // NEW

  // The tool: sort by the last card, then take the last card away.
  sortOffer: {
    de: "Schau dir die 5 Wege an. Ich habe ein Werkzeug: zwei Spalten, eine für Wege, die mit einem Hüpfer enden, eine für Wege, die mit einem Sprung enden. Zieh jeden Weg in seine Spalte.", // num-ok: fixed 5
    tr: "5 yola bak. Bir aracım var: iki sütun, biri sekmeyle biten yollar için, biri atlamayla biten yollar için. Her yolu kendi sütununa sürükle.",
  }, // NEW
  hintSort: { de: "Zieh jeden Weg in die Spalte, die zu seiner letzten Karte passt.", tr: "Her yolu son kartına uyan sütuna sürükle." }, // NEW
  helpSort: {
    de: "Oben liegen die 5 Wege für 4 Stufen. Die letzte Karte hat einen dicken Rand. Ist sie ein Hüpfer, kommt der Weg in die Hüpfer-Spalte. Ist sie ein Sprung, kommt er in die Sprung-Spalte.", // num-ok: fixed 4 and 5
    tr: "Yukarıda 4 basamağın 5 yolu duruyor. Son kartın kalın bir çerçevesi var. Son kart sekmeyse yol Sekme sütununa gider. Atlamaysa Atlama sütununa gider.",
  }, // NEW
  sortWrongToHop: {
    de: "Die letzte Karte von diesem Weg ist ein Sprung. Er kommt in die Sprung-Spalte.",
    tr: "Bu yolun son kartı bir atlama. Yol, Atlama sütununa gider.",
  }, // NEW
  sortWrongToJump: {
    de: "Die letzte Karte von diesem Weg ist ein Hüpfer. Er kommt in die Hüpfer-Spalte.",
    tr: "Bu yolun son kartı bir sekme. Yol, Sekme sütununa gider.",
  }, // NEW
  sorted: {
    de: "Alle sortiert! Jetzt nimm bei jedem Weg die letzte Karte weg: Zieh sie in die Kartenkiste.",
    tr: "Hepsi sıralandı! Şimdi her yolun son kartını al: Onu kart kutusuna sürükle.",
  }, // NEW
  hintCut: { de: "Zieh die letzte Karte von jedem Weg in die Kartenkiste.", tr: "Her yolun son kartını kart kutusuna sürükle." }, // NEW
  helpCut: {
    de: "Jeder Weg in den Spalten hat seine letzte Karte mit dickem Rand. Zieh sie in die Kartenkiste unten, oder tipp sie einfach an. Schau dann den kürzeren Weg an und den Weg an der Wand daneben.",
    tr: "Sütunlardaki her yolun son kartının kalın bir çerçevesi var. Onu aşağıdaki kart kutusuna sürükle ya da sadece ona dokun. Sonra kısalan yola ve yanındaki duvardaki yola bak.",
  }, // NEW
  cutFirst: {
    de: "Der Weg ist jetzt eine Karte kürzer. Schau ihn an und den Weg an der Wand daneben. Mach dann weiter.",
    tr: "Yol şimdi bir kart daha kısa. Ona ve yanındaki duvardaki yola bak. Sonra devam et.",
  }, // NEW
  sameQ: {
    de: "Jeder Weg ist jetzt eine Karte kürzer. Vergleich die Hüpfer-Spalte mit der Wand für 3 Stufen daneben, und die Sprung-Spalte mit der Wand für 2 Stufen. Gleich oder anders?", // num-ok: fixed 2 and 3
    tr: "Her yol şimdi bir kart daha kısa. Sekme sütununu yanındaki 3 basamağın duvarıyla, Atlama sütununu da 2 basamağın duvarıyla karşılaştır. Aynı mı, farklı mı?",
  }, // NEW
  hintSame: { de: "Gleich oder anders? Klick auf deine Antwort.", tr: "Aynı mı, farklı mı? Cevabına tıkla." }, // NEW
  helpSame: {
    de: "Jeder Weg in den Spalten ist jetzt eine Karte kürzer und steht neben einem Weg auf der Wand. Vergleich sie Karte für Karte. Dann klick auf gleich oder anders.",
    tr: "Sütunlardaki her yol şimdi bir kart daha kısa ve duvardaki bir yolun yanında duruyor. Onları kart kart karşılaştır. Sonra aynı ya da farklı'ya tıkla.",
  }, // NEW
  diffGentle: {
    de: "Prüfen wir es zusammen. Ich zähle die Hüpfer-Spalte und die Wand daneben, dann die Sprung-Spalte und ihre Wand. Vergleich dabei die Karten.",
    tr: "Birlikte kontrol edelim. Sekme sütununu ve yanındaki duvarı, sonra Atlama sütununu ve onun duvarını sayıyorum. Bu arada kartları karşılaştır.",
  }, // NEW
  same: {
    de: "Gleich! Eine Karte kürzer sind die Hüpfer-Wege genau die Wege für 3 Stufen, und die Sprung-Wege genau die Wege für 2 Stufen.", // num-ok: fixed 2 and 3
    tr: "Aynı! Bir kart kısalınca sekme yolları tam olarak 3 basamağın yolları, atlama yolları da tam olarak 2 basamağın yolları.",
  }, // NEW

  // WHY
  whyA: {
    de: "Jeder Weg endet mit einem Hüpfer oder mit einem Sprung. Davor steht ein Weg für eine Stufe weniger oder für zwei Stufen weniger.",
    tr: "Her yol ya bir sekmeyle ya bir atlamayla biter. Ondan önce, bir basamak eksik ya da iki basamak eksik merdivenin bir yolu vardır.",
  }, // NEW
  whyB: { de: "Weil die Zahl der Wege jedes Mal um 1 grösser wird.", tr: "Çünkü yolların sayısı her seferinde 1 artıyor." }, // NEW num-ok: fixed 1
  whyC: { de: "Weil ein Sprung doppelt zählt, gibt es doppelt so viele Wege.", tr: "Çünkü bir atlama iki kat sayılıyor, bu yüzden iki kat yol var." }, // NEW
  hintWhy: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru sebebe tıkla." }, // NEW
  whyOnce: { de: "Wähl noch einmal einen Grund.", tr: "Bir sebep daha seç." }, // NEW
  helpWhy: {
    de: "Schau dir die drei Karten an. Denk an die zwei Spalten und die Wände daneben. Klick auf den Grund, der für dich stimmt.",
    tr: "Üç karta bak. İki sütunu ve yanlarındaki duvarları düşün. Sana göre doğru olan sebebe tıkla.",
  }, // NEW
  whyGentleB: {
    de: "Das habe ich auch gedacht! Für 3 Stufen gab es 3 Wege. In den zwei Spalten stehen alle Wege für 4 Stufen. Zählen wir sie.", // num-ok: fixed numbers
    tr: "Ben de öyle düşünmüştüm! 3 basamak için 3 yol vardı. İki sütunda 4 basamağın bütün yolları duruyor. Hadi onları sayalım.",
  }, // NEW
  whyGentleC: {
    de: "Ein Sprung geht über 2 Stufen, das stimmt. Schau in die Spalten: Was steht vor der letzten Karte? Zählen wir die Hüpfer-Spalte und die Wand für 3 Stufen.", // num-ok: fixed 2 and 3
    tr: "Bir atlama 2 basamak gider, bu doğru. Sütunlara bak: Son karttan önce ne var? Sekme sütununu ve 3 basamağın duvarını sayalım.",
  }, // NEW
  whyRight: {
    de: "Schnurr! Genau so. Darum hat die Treppe mit 4 Stufen 3 plus 2 Wege, also 5. Ich hatte mich geirrt.", // num-ok: fixed numbers
    tr: "Mır mır! Aynen öyle. Bu yüzden 4 basamaklı merdivenin 3 artı 2 yolu var, yani 5. Yanılmışım.",
  }, // NEW

  // 5 steps: predict, carry the hop routes over, build the jump routes.
  fivePredict: {
    de: "Jetzt eine Treppe mit 5 Stufen. Wie viele Wege gibt es? Schau die Wände an und wähl zuerst eine Zahl, dann bauen wir.", // num-ok: fixed 5
    tr: "Şimdi 5 basamaklı bir merdiven. Kaç yol var? Duvarlara bak ve önce bir sayı seç, sonra kuralım.",
  }, // NEW
  hintPredict: { de: "Wähl eine Zahl.", tr: "Bir sayı seç." }, // NEW
  helpPredict: {
    de: "Unter jeder Wand steht ihre Zahl. Denk an die zwei Spalten: Wege mit Hüpfer am Ende, Wege mit Sprung am Ende. Dann klick auf eine Zahl.",
    tr: "Her duvarın altında sayısı yazıyor. İki sütunu düşün: sonu sekmeyle biten yollar, sonu atlamayla biten yollar. Sonra bir sayıya tıkla.",
  }, // NEW
  predicted: { de: "Das ist dein Tipp. Prüfen wir es!", tr: "Bu senin tahminin. Hadi kontrol edelim!" }, // NEW
  carry: {
    de: "Die Wege mit Hüpfer am Ende holen wir uns: Zieh die Wand für eine Stufe weniger auf die neue Wand. Jeder Weg bekommt dort einen Hüpfer dazu.",
    tr: "Sonu sekmeyle biten yolları hazır alalım: Bir basamak eksik merdivenin duvarını yeni duvara sürükle. Orada her yola bir sekme eklenir.",
  }, // NEW
  hintCarry: { de: "Zieh die Wand für eine Stufe weniger auf die neue Wand.", tr: "Bir basamak eksik merdivenin duvarını yeni duvara sürükle." }, // NEW
  helpCarry: {
    de: "Neben der neuen Wand hängt die Wand für eine Stufe weniger. Zieh sie auf die neue Wand, oder tipp sie einfach an. Jeder Weg bekommt einen Hüpfer am Ende.",
    tr: "Yeni duvarın yanında bir basamak eksik merdivenin duvarı asılı. Onu yeni duvara sürükle ya da sadece ona dokun. Her yolun sonuna bir sekme eklenir.",
  }, // NEW
  carried: { de: "Alle diese Wege mit einem Zug! Jetzt bau die Wege, die mit einem Sprung enden.", tr: "Bütün bu yollar tek hamlede! Şimdi atlamayla biten yolları kur." }, // NEW
  hintJumpBuild: { de: "Bau einen Weg, der mit einem Sprung endet.", tr: "Atlamayla biten bir yol kur." }, // NEW
  helpJumpBuild: {
    de: "Die Wege mit Hüpfer am Ende hängen schon. Bau mit den Knöpfen einen Weg, der mit einem Sprung endet. Die Wand für zwei Stufen weniger zeigt dir, was vor dem Sprung stehen kann.",
    tr: "Sonu sekmeyle biten yollar zaten asılı. Düğmelerle sonu atlamayla biten bir yol kur. İki basamak eksik merdivenin duvarı, atlamadan önce ne gelebileceğini gösterir.",
  }, // NEW
  endsHop: {
    de: "Dieser Weg endet mit einem Hüpfer. Er kam schon von der Wand für eine Stufe weniger. Bau einen, der mit einem Sprung endet.",
    tr: "Bu yol sekmeyle bitiyor. O, bir basamak eksik merdivenin duvarından zaten geldi. Atlamayla biten bir yol kur.",
  }, // NEW
  showBtn: { de: "Zeig es mir", tr: "Bana göster" }, // NEW
  hintShow: { de: "Klick auf Zeig es mir, oder bau weiter.", tr: "Bana göster'e tıkla ya da kurmaya devam et." }, // NEW
  watch: {
    de: "Schau zu: Ich nehme einen Weg von der Wand für zwei Stufen weniger und hänge einen Sprung an.",
    tr: "İzle: İki basamak eksik merdivenin duvarından bir yol alıyorum ve sonuna bir atlama ekliyorum.",
  }, // NEW
  watchOpa: {
    de: "Schau zu: Ich nehme einen Weg von der Wand für drei Stufen weniger, hänge einen Hüpfer an und dann einen Sprung.",
    tr: "İzle: Üç basamak eksik merdivenin duvarından bir yol alıyorum, önce bir sekme, sonra bir atlama ekliyorum.",
  }, // NEW
  nowYou: { de: "Jetzt du! Nimm einen anderen Weg von dieser Wand und häng einen Sprung an.", tr: "Şimdi sen! Bu duvardan başka bir yol al ve sonuna bir atlama ekle." }, // NEW
  // Keyed by the steps n (3 to 6): a = FIB[n - 1] ways end with a hop, b = FIB[n - 2] with a jump.
  doneRight: variants([3, 4, 5, 6], (n) => {
    const [a, b] = [fib(n - 1), fib(n - 2)];
    return {
      de: `${a + b} Wege, genau wie du gesagt hast! ${a} plus ${b} gibt ${a + b}.`, // num-ok: the sum is at least 3
      tr: `${a + b} yol, tam dediğin gibi! ${a} artı ${b}, ${a + b} eder.`,
    };
  }), // NEW
  doneOther: variants([3, 4, 5, 6], (n) => {
    const [a, b] = [fib(n - 1), fib(n - 2)];
    return {
      de: `Es sind ${a + b} Wege: ${a} mit Hüpfer am Ende, so viele wie auf der Wand für eine Stufe weniger, und ${b} mit Sprung am Ende, so viele wie auf der Wand für zwei Stufen weniger. ${a} plus ${b} gibt ${a + b}.`, // num-ok: the sum is at least 3; a and b stand alone as counts
      tr: `${a + b} yol var: sonu sekmeyle biten ${a} yol, bir basamak eksik merdivenin duvarı kadar, ve sonu atlamayla biten ${b} yol, iki basamak eksik merdivenin duvarı kadar. ${a} artı ${b}, ${a + b} eder.`,
    };
  }), // NEW
  hintFiveDone: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
  helpFiveDone: {
    de: "Die neue Wand ist voll. Schau die Zahl unter ihr an. Dann klick auf Weiter.",
    tr: "Yeni duvar doldu. Altındaki sayıya bak. Sonra Devam'a tıkla.",
  }, // NEW
  saved: {
    de: "Die Wege mit Sprung am Ende hast du gebaut. Die Wege mit Hüpfer am Ende kamen fertig von der Wand.",
    tr: "Sonu atlamayla biten yolları sen kurdun. Sonu sekmeyle biten yollar duvardan hazır geldi.",
  }, // NEW

  // The idea and what it is good for.
  idea: {
    de: "Die grosse Antwort baust du aus zwei kleinen: Die Wege für eine Treppe sind die Wege für eine Stufe weniger plus die Wege für zwei Stufen weniger.",
    tr: "Büyük cevabı iki küçük cevaptan kurarsın: Bir merdivenin yolları, bir basamak eksiğinin yolları artı iki basamak eksiğinin yollarıdır.",
  }, // NEW
  row: {
    de: "So wächst die Reihe: 1, 2, 3, 5, 8, 13, 21, 34, 55, 89. Opas Estrichtreppe hat 10 Stufen: 89 Wege, gefunden nur mit Zusammenzählen.", // num-ok: fixed numbers
    tr: "Dizi böyle büyür: 1, 2, 3, 5, 8, 13, 21, 34, 55, 89. Dedenin tavan arası merdiveninin 10 basamağı var: 89 yol, sadece toplayarak bulundu.",
  }, // NEW
  fib: {
    de: "Diese Zahlenreihe hat einen Namen: Fibonacci-Reihe, nach einem Rechenmeister aus Italien.",
    tr: "Bu sayı dizisinin bir adı var: Fibonacci dizisi. Adını İtalyalı bir matematikçiden alır.",
  }, // NEW
  useful: {
    de: "Das hilft im Leben: Eine grosse Frage löst du oft mit den Antworten auf kleinere Fragen. Computer rechnen auch so.",
    tr: "Bu hayatta da işe yarar: Büyük bir soruyu çoğu zaman daha küçük soruların cevaplarıyla çözersin. Bilgisayarlar da böyle hesaplar.",
  }, // NEW
  nature: {
    de: "Die Reihe wächst auch in der Natur: Auf einem Tannzapfen drehen sich oft 8 Spiralen in die eine Richtung und 13 in die andere. Auf einer Sonnenblume sind es oft 34 und 55.", // num-ok: fixed numbers
    tr: "Bu dizi doğada da büyür: Bir çam kozalağında çoğu zaman 8 sarmal bir yöne, 13 sarmal öbür yöne döner. Ayçiçeğinde çoğu zaman 34 ve 55 olur.",
  }, // NEW
  hintIdea: { de: "Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpIdea: {
    de: "Du kennst jetzt den Trick: zwei kleine Antworten zusammenzählen. Klick auf Noch ein Beispiel, dann rechnen wir mit Papa, Opa und Oma. Oder klick auf Jetzt üben.",
    tr: "Artık numarayı biliyorsun: iki küçük cevabı topla. Bir örnek daha'ya tıkla, babayla, dedeyle ve babaanneyle hesaplayalım. Ya da Şimdi dene'ye tıkla.",
  }, // NEW

  // The examples.
  exMore: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  exBack: { de: "Beispiele", tr: "Örnekler" }, // NEW
  toIdea: { de: "Zurück zum Trick", tr: "Numaraya geri dön" }, // NEW
  exPrev: { de: "Beispiel davor", tr: "Önceki örnek" }, // NEW
  exPapa: {
    de: "Papa legt im Garten einen Weg aus kurzen Platten, 1 Feld lang, und langen Platten, 2 Felder lang. Einen Weg mit 4 Feldern kann er auf 5 Arten legen, einen mit 5 Feldern auf 8 Arten. Auf wie viele Arten legt er einen Weg mit 6 Feldern?", // num-ok: fixed numbers
    tr: "Baba bahçeye bir yol döşüyor: kısa taşlar 1 kare, uzun taşlar 2 kare boyunda. 4 karelik yol 5 şekilde, 5 karelik yol 8 şekilde döşenir. 6 karelik yol kaç şekilde döşenir?",
  }, // NEW
  exOpa: {
    de: "Opa trommelt kurze Töne, 1 Schlag lang, und lange Töne, 2 Schläge lang. Für 5 Schläge gibt es 8 Rhythmen, für 6 Schläge 13. Wie viele Rhythmen gibt es für 7 Schläge?", // num-ok: fixed numbers
    tr: "Dede davul çalıyor: kısa sesler 1 vuruş, uzun sesler 2 vuruş sürüyor. 5 vuruşluk 8 ritim, 6 vuruşluk 13 ritim var. 7 vuruşluk kaç ritim var?",
  }, // NEW
  exOma: {
    de: "Oma strickt für Mama einen Schal mit schmalen Streifen, 1 Reihe breit, und breiten Streifen, 2 Reihen breit. Für 6 Reihen gibt es 13 Muster, für 7 Reihen 21. Wie viele Muster gibt es für 8 Reihen?", // num-ok: fixed numbers
    tr: "Babaanne anneye bir atkı örüyor: ince çizgiler 1 sıra, kalın çizgiler 2 sıra genişliğinde. 6 sıralık atkı için 13 desen, 7 sıralık atkı için 21 desen var. 8 sıralık atkı için kaç desen var?",
  }, // NEW
  exHelp: {
    de: "Oben stehen die zwei kleineren Antworten. Denk an die Treppe: Am Ende kommt ein kurzes oder ein langes Stück. Klick dann auf eine Zahl.",
    tr: "Yukarıda iki küçük cevap yazıyor. Merdiveni düşün: Sonda kısa ya da uzun bir parça gelir. Sonra bir sayıya tıkla.",
  }, // NEW
  // Keyed by the answer of each example (13, 21, 34): the larger known count first.
  exRight: variants([13, 21, 34], (s) => {
    const i = (FIB as readonly number[]).indexOf(s);
    const [b, a] = [fib(i - 1), fib(i - 2)];
    return {
      de: `Genau! ${b} plus ${a} gibt ${s}. Derselbe Trick wie auf der Treppe.`,
      tr: `Evet! ${b} artı ${a}, ${s} eder. Merdivendeki numaranın aynısı.`,
    };
  }), // NEW
  plusOne: {
    de: "Das ist 1 mehr als die letzte Zahl, so wie ich es bei der Treppe gedacht hatte. Zähl die letzte Zahl und die davor zusammen.", // num-ok: fixed 1
    tr: "Bu, son sayıdan 1 fazla, merdivende benim düşündüğüm gibi. Son sayıyı ve ondan öncekini topla.",
  }, // NEW
  double: {
    de: "Das ist die letzte Zahl zweimal. Die Zahl davor ist kleiner: Zähl die letzte und die davor zusammen.",
    tr: "Bu, son sayının iki katı. Ondan önceki sayı daha küçük: Sonuncuyu ve ondan öncekini topla.",
  }, // NEW
  addTwo: { de: "Schau noch einmal hin: Zähl die letzte Zahl und die davor zusammen.", tr: "Bir daha bak: Son sayıyı ve ondan öncekini topla." }, // NEW
  helpExDone: { de: "Fertig, gut gemacht! Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bitti, aferin! Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpExDoneLast: { de: "Fertig, gut gemacht! Jetzt kannst du üben. Klick auf Jetzt üben.", tr: "Bitti, aferin! Şimdi alıştırma yapabilirsin. Şimdi dene'ye tıkla." }, // NEW

  // Practice.
  pScene: {
    de: "Eine neue Treppe! Die Wände für die kleineren Treppen hängen schon. Wie viele Wege gibt es? Wähl eine Zahl.",
    tr: "Yeni bir merdiven! Küçük merdivenlerin duvarları zaten asılı. Kaç yol var? Bir sayı seç.",
  }, // NEW
  helpP: {
    de: "Unter jeder Wand steht ihre Zahl. Die zwei letzten Wände geben dir die Antwort: Zähl ihre Zahlen zusammen. Klick dann auf eine Zahl.",
    tr: "Her duvarın altında sayısı yazıyor. Son iki duvar sana cevabı verir: Sayılarını topla. Sonra bir sayıya tıkla.",
  }, // NEW
  pNextDo: { de: "Noch eine Runde? Klick auf Nochmal. Oder klick auf Steiler.", tr: "Bir tur daha? Bir daha'ya tıkla. Ya da Daha zor'a tıkla." }, // NEW
  helpPDone: { de: "Fertig, gut gemacht! Klick auf Nochmal. Oder probier Steiler.", tr: "Bitti, aferin! Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW
  pRowScene: {
    de: "Papas Kellertreppe hat viele Stufen. Für so viele Wege rechnen wir mit der Zahlenreihe. Wähl die Zahl für die nächste Treppe.",
    tr: "Babanın bodrum merdiveninin çok basamağı var. Bu kadar yol için sayı dizisiyle hesaplayalım. Bir sonraki merdivenin sayısını seç.",
  }, // NEW
  pRowNext: { de: "Und für eine Stufe mehr?", tr: "Peki bir basamak daha olursa?" }, // NEW
  // Keyed by the card she fills, 7 to 12: FIB[next - 1] plus FIB[next - 2].
  pRowRight: variants([7, 8, 9, 10, 11, 12], (next) => {
    const [a, b] = [fib(next - 1), fib(next - 2)];
    return { de: `${a} plus ${b} gibt ${a + b}. Weiter!`, tr: `${a} artı ${b}, ${a + b} eder. Devam!` };
  }), // NEW
  pRowDone: { de: "Das ist die Zahl für Papas Kellertreppe. Gefunden nur mit Zusammenzählen!", tr: "Babanın bodrum merdiveninin sayısı bu. Sadece toplayarak bulduk!" }, // NEW
  helpPRow: {
    de: "Die Zahlenreihe zeigt, wie viele Wege jede Treppe hat. Die nächste Zahl ist die letzte und die davor zusammen. Klick auf eine Zahl.",
    tr: "Sayı dizisi her merdivenin kaç yolu olduğunu gösterir. Bir sonraki sayı, son sayı ile ondan öncekinin toplamıdır. Bir sayıya tıkla.",
  }, // NEW
  pOpaScene: {
    de: "Das ist Opas Gartentreppe, und Opa hat eine Regel: Zwischen zwei Sprüngen steht immer ein Hüpfer. Wie viele Wege gibt es jetzt? Wähl eine Zahl.",
    tr: "Bu dedenin bahçe merdiveni ve dedenin bir kuralı var: İki atlamanın arasında hep bir sekme olur. Şimdi kaç yol var? Bir sayı seç.",
  }, // NEW
  opaRule: { de: "Opas Regel: Zwischen zwei Sprüngen steht immer ein Hüpfer.", tr: "Dedenin kuralı: İki atlamanın arasında hep bir sekme olur." }, // NEW
  opaRefuse: { de: "Opas Regel: Nach einem Sprung kommt zuerst ein Hüpfer. Klick auf Hüpfer.", tr: "Dedenin kuralı: Bir atlamadan sonra önce bir sekme gelir. Sekme'ye tıkla." }, // NEW
  opaRefuseEnd: {
    de: "Opas Regel: Nach einem Sprung kommt zuerst ein Hüpfer. Dann passt am Ende nur noch ein Hüpfer. Nimm mit Letzte Karte zurück eine Karte weg.",
    tr: "Dedenin kuralı: Bir atlamadan sonra önce bir sekme gelir. O zaman sona sadece bir sekme sığar. Son kartı geri al ile bir kartı geri al.",
  }, // NEW
  helpPOpaPredict: {
    de: "Opas Regel steht oben. Unter jeder Wand steht ihre Zahl. Klick auf eine Zahl.",
    tr: "Dedenin kuralı yukarıda yazıyor. Her duvarın altında sayısı var. Bir sayıya tıkla.",
  }, // NEW
  helpPOpa: {
    de: "Auf Opas Wänden hängen die Wege mit seiner Regel. Zieh die letzte Wand auf die neue Wand. Dann bau die Wege, die mit einem Sprung enden: Direkt vor dem Sprung steht ein Hüpfer.",
    tr: "Dedenin duvarlarında onun kuralına uyan yollar asılı. Son duvarı yeni duvara sürükle. Sonra atlamayla biten yolları kur: Atlamadan hemen önce bir sekme olur.",
  }, // NEW
  pOpaDone: {
    de: "Mit Opas Regel gibt es weniger Wege als mit unserer Regel. Eine andere Regel gibt eine andere Zahl!",
    tr: "Dedenin kuralıyla bizim kuralımızdan daha az yol var. Başka bir kural, başka bir sayı verir!",
  }, // NEW
} as const;
