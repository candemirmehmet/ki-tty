// Story: Papa's number machine. One example fits many rules, so choose a test that tells them apart.
// Every line is a NEW draft for the owner (ADR-0015). Turkish words to check with the family: huni, kol,
// tabela, deneme topu, Belki alanı, kruvasan, "kendisiyle çarp" (in sentences "kendisiyle çarp kartı"), "5 numaralı top".
import { count, one, trToo } from "../../kit/numbers.ts";
import type { Bi } from "../../kit/types.ts";
import type { Rule } from "./rules.ts";
import { lastNumber } from "./rules.ts";

/** The card's text: "plus 3" / "artı 3". */
function ruleName(r: Rule): Bi {
  switch (r.kind) {
    case "plus":
      return { de: `plus ${r.n}`, tr: `artı ${r.n}` }; // NEW, num-ok: math notation
    case "minus":
      return { de: `minus ${r.n}`, tr: `eksi ${r.n}` }; // NEW, num-ok: math notation
    case "mal":
      return { de: `mal ${r.k}`, tr: `çarpı ${r.k}` }; // NEW, num-ok: math notation
    case "malplus":
      return { de: `mal ${r.k} plus ${r.b}`, tr: `çarpı ${r.k} artı ${r.b}` }; // NEW, num-ok: math notation
    case "square":
      return { de: "mal sich selbst", tr: "kendisiyle çarp" }; // NEW
  }
}

/** Turkish card name inside a sentence: "kendisiyle çarp" is a verb, so it becomes "kendisiyle çarp kartı". */
const trCard = (r: Rule): string => (r.kind === "square" ? "kendisiyle çarp kartı" : ruleName(r).tr);

/** A card name at the start of a sentence. */
const cap = (s: string, lang: "de" | "tr") => s.charAt(0).toLocaleUpperCase(lang) + s.slice(1);

const GIPFELI = { de: ["Gipfeli", "Gipfeli"], tr: "kruvasan" } as const;
const FRANKEN = { de: ["Franken", "Franken"], tr: "lira" } as const;
const GAST = { de: ["Gast", "Gäste"], tr: "misafir" } as const;
const EI = { de: ["Ei", "Eier"], tr: "yumurta" } as const;

export const T = {
  title: { de: "Papas Zahlenmaschine", tr: "Babanın sayı makinesi" }, // NEW
  intro: {
    de: "Miau! Papa hat in der Küche eine Zahlenmaschine aus Karton gebaut. Oben wirfst du eine Kugel hinein, und unten kommt eine neue Zahl heraus.",
    tr: "Miyav! Baba mutfakta kartondan bir sayı makinesi yaptı. Üstten bir top atıyorsun, alttan yeni bir sayı çıkıyor.",
  }, // NEW
  helpIntro: {
    de: "Hier ist Papas Zahlenmaschine. Klick auf Los geht's, dann probieren wir sie aus.",
    tr: "İşte babanın sayı makinesi. Hadi başlayalım'a tıkla, sonra makineyi deneyelim.",
  }, // NEW

  // The warm-up machine (plus 3)
  warmScene: {
    de: "Die Maschine hat eine geheime Regel. Wir finden sie heraus! Zieh eine Kugel in den Trichter oben auf der Maschine. Dann dreh die Kurbel.",
    tr: "Makinenin gizli bir kuralı var. Onu bulalım! Bir topu makinenin üstündeki huniye sürükle. Sonra kolu çevir.",
  }, // NEW
  hintFeed: { de: "Zieh eine Kugel in den Trichter und dreh die Kurbel.", tr: "Bir topu huniye sürükle ve kolu çevir." }, // NEW
  helpWarm: {
    de: "Unten liegen Kugeln mit Zahlen. Zieh eine davon in den Trichter oben auf der Maschine, oder klick sie an. Dann klick auf die Kurbel rechts an der Maschine. Was herauskommt, steht in der Tabelle.",
    tr: "Aşağıda sayılı toplar var. Birini makinenin üstündeki huniye sürükle ya da üstüne tıkla. Sonra makinenin sağındaki kola tıkla. Çıkan sayı tabloya yazılır.",
  }, // NEW
  crank: { de: "Kurbel drehen", tr: "Kolu çevir" }, // NEW
  crankShort: { de: "Kurbel", tr: "Kol" }, // NEW
  crankEmpty: { de: "Zuerst braucht der Trichter eine Kugel. Zieh eine hinein.", tr: "Önce huniye bir top lazım. Bir tane sürükle." }, // NEW
  funnelFull: { de: "Im Trichter liegt schon eine Kugel. Dreh zuerst die Kurbel.", tr: "Hunide zaten bir top var. Önce kolu çevir." }, // NEW
  outRow: (x: number, y: number): Bi => ({ de: `Rein ${x}, raus ${y}.`, tr: `${x} girdi, ${y} çıktı.` }), // NEW, num-ok: bare numbers
  already: (x: number): Bi => ({
    de: `${x} steht schon in der Tabelle. Nimm eine andere Kugel.`, // num-ok: bare number
    tr: `${x} zaten tabloda. Başka bir top al.`, // num-ok: bare number
  }), // NEW
  cardsOffer: {
    de: "Hast du schon eine Idee? Hier sind Regelkarten. Zieh eine auf das Schild der Maschine. Das Schild prüft die Karte bei jeder Zeile.",
    tr: "Bir fikrin var mı? İşte kural kartları. Birini makinenin tabelasına sürükle. Tabela, kartı her satırda kontrol eder.",
  }, // NEW
  hintWarmCard: {
    de: "Füttere mehr Kugeln, oder zieh eine Regelkarte auf das Schild.",
    tr: "Daha çok top at ya da bir kural kartını tabelaya sürükle.",
  }, // NEW
  helpWarmCards: {
    de: "Links liegen Regelkarten. Zieh die Karte, die du vermutest, auf das Schild. Bei jeder Zeile zeigt das Schild, was die Karte sagt, mit einem Haken oder einem Kreuz. Du kannst auch zuerst mehr Kugeln füttern.",
    tr: "Solda kural kartları var. Tahmin ettiğin kartı tabelaya sürükle. Tabela her satırda kartın ne dediğini gösterir, yanında bir tik ya da kırmızı bir işaret olur. İstersen önce daha çok top at.",
  }, // NEW
  cardCross: (card: Rule, x: number, v: number, out: number): Bi => ({
    de: `Bei ${x} sagt die Karte ${ruleName(card).de}: ${v}. Die Maschine hat ${out} gemacht. Probier eine andere Karte.`, // num-ok: bare numbers
    tr: `${x} için ${ruleName(card).tr} kartı ${v} diyor. Makine ${out} yaptı. Başka bir kart dene.`, // num-ok: bare numbers
  }), // NEW
  oneRow: {
    de: "Ein Haken! Füttere noch eine Kugel, dann prüft das Schild die neue Zeile auch.",
    tr: "Bir tik! Bir top daha at, tabela yeni satırı da kontrol etsin.",
  }, // NEW
  warmFound: { de: "Plus 3 passt zu jeder Zeile! Die Maschine rechnet plus 3.", tr: "Artı 3 her satıra uyuyor! Makine artı 3 yapıyor." }, // NEW
  nextJob: { de: "Papas neue Aufgabe", tr: "Babanın yeni görevi" }, // NEW
  hintNextJob: { de: "Klick auf Papas neue Aufgabe.", tr: "Babanın yeni görevi'ne tıkla." }, // NEW
  helpWarmDone: {
    de: "Du hast die Regel gefunden: plus 3. Klick auf Papas neue Aufgabe, dann geht es weiter.",
    tr: "Kuralı buldun: artı 3. Babanın yeni görevi'ne tıkla, devam edelim.",
  }, // NEW

  // The claim (mal 2, KI-tty says plus 2)
  claimScene: {
    de: "Papa stellt die Maschine auf eine neue Regel. Er wirft 2 hinein, und heraus kommt 4.",
    tr: "Baba makineyi yeni bir kurala ayarlıyor. 2 atıyor, 4 çıkıyor.",
  }, // NEW
  claim: { de: "Einfach, die Maschine rechnet plus 2.", tr: "Çok kolay, makine artı 2 yapıyor." }, // NEW
  suspectDo: {
    de: "Ich bin ganz sicher! Du darfst es prüfen: Zieh jede Karte, die zu 2 und 4 passt, auf ein Vielleicht-Feld.", // neg-ok: part of the claim she judges
    tr: "Eminim! Sen de kontrol edebilirsin: 2 ve 4'e uyan her kartı bir Belki alanına sürükle.",
  }, // NEW
  hintSuspect: { de: "Zieh die Karten, die zu 2 und 4 passen, auf die Vielleicht-Felder.", tr: "2 ve 4'e uyan kartları Belki alanlarına sürükle." }, // NEW
  helpSuspect: {
    de: "In der Tabelle steht: rein 2, raus 4. Schau jede Karte an: Macht sie aus 2 eine 4? Dann zieh sie auf ein Vielleicht-Feld.",
    tr: "Tabloda yazıyor: 2 girdi, 4 çıktı. Her karta bak: 2'yi 4 yapıyor mu? O zaman onu bir Belki alanına sürükle.",
  }, // NEW
  suspectNo: (card: Rule, v: number): Bi => ({
    de: `Die Karte ${ruleName(card).de} macht aus 2 eine ${v}. Aus 2 kam 4. Such eine Karte, die 4 macht.`, // num-ok: bare numbers
    tr: `${cap(ruleName(card).tr, "tr")} kartı 2'yi ${v} yapar. 2'den 4 çıktı. 4 yapan bir kart bul.`, // num-ok: bare numbers, 2'yi fixed
  }), // NEW
  suspectOne: { de: "Diese Karte passt zu 2 und 4. Schau dir die anderen auch an.", tr: "Bu kart 2 ve 4'e uyuyor. Diğerlerine de bak." }, // NEW
  suspectsBoth: {
    de: "Zwei Karten passen zu 2 und 4: plus 2 und mal 2. Ich bleibe bei plus 2. Prüf es mit einer Testkugel.", // neg-ok: part of the claim she judges
    tr: "İki kart 2 ve 4'e uyuyor: artı 2 ve çarpı 2. Ben yine artı 2 diyorum. Bir deneme topuyla kontrol et.",
  }, // NEW

  // The test
  testDo: {
    de: "Du hast drei Testkugeln. Wähl eine Zahl, zieh sie in den Trichter und dreh die Kurbel.", // num-ok: always three
    tr: "Üç deneme topun var. Bir sayı seç, huniye sürükle ve kolu çevir.",
  }, // NEW
  helpTest: {
    de: "Auf den Vielleicht-Feldern liegen plus 2 und mal 2. Wähl eine Kugel aus der Reihe, zieh sie in den Trichter und dreh die Kurbel. Dann schau, welche Karte zur neuen Zeile passt.",
    tr: "Belki alanlarında artı 2 ve çarpı 2 var. Sıradan bir top seç, huniye sürükle ve kolu çevir. Sonra hangi kartın yeni satıra uyduğuna bak.",
  }, // NEW
  bothFit: { de: "Aus 2 kommt wieder 4. Beide Karten passen noch. Probier eine andere Kugel.", tr: "2'den yine 4 çıktı. İki kart da hâlâ uyuyor. Başka bir top dene." }, // NEW
  sameAgain: {
    de: "Mit 2 hast du schon getestet: Da sagen beide Karten 4. Nimm eine andere Kugel.",
    tr: "2 ile zaten denedin: Orada iki kart da 4 diyor. Başka bir top al.",
  }, // NEW
  showBtn: { de: "Zeig es mir", tr: "Bana göster" }, // NEW
  hintShow: { de: "Klick auf Zeig es mir, oder probier eine andere Kugel.", tr: "Bana göster'e tıkla ya da başka bir top dene." }, // NEW
  watch: { de: "Schau zu. Ich frage jede Karte: Was macht sie aus 3?", tr: "İzle. Her karta soruyorum: 3 girerse ne çıkar?" }, // NEW
  demo: {
    de: "Plus 2 sagt 5. Mal 2 sagt 6. Bei 3 sagen die Karten Verschiedenes!",
    tr: "Artı 2 kartı 5 diyor. Çarpı 2 kartı 6 diyor. 3 için kartlar farklı şey söylüyor!",
  }, // NEW
  nowYou: {
    de: "Jetzt du. Such eine Kugel, bei der die Karten Verschiedenes sagen. Zieh sie in den Trichter und dreh die Kurbel.",
    tr: "Şimdi sen. Kartların farklı şey söylediği bir top bul. Onu huniye sürükle ve kolu çevir.",
  }, // NEW
  split: (x: number): Bi => ({
    de: `Rein ${x}, raus ${2 * x}. Plus 2 sagt ${x + 2}, mal 2 sagt ${2 * x}. Jetzt sagen die Karten Verschiedenes!`, // num-ok: bare numbers
    tr: `${x} girdi, ${2 * x} çıktı. Artı 2 kartı ${x + 2} diyor, çarpı 2 kartı ${2 * x} diyor. Şimdi kartlar farklı şey söylüyor!`, // num-ok: bare numbers
  }), // NEW

  // The verdict and the WHY
  verdictDo: {
    de: "Hatte ich recht mit plus 2? Zieh die Karte, die zu jeder Zeile passt, auf das Schild.",
    tr: "Artı 2 derken haklı mıydım? Her satıra uyan kartı tabelaya sürükle.",
  }, // NEW
  hintVerdict: { de: "Zieh die Karte, die zu jeder Zeile passt, auf das Schild.", tr: "Her satıra uyan kartı tabelaya sürükle." }, // NEW
  helpVerdict: {
    de: "Schau in die Tabelle: Bei jeder Zeile siehst du, was die zwei Karten sagen. Die Karte mit lauter Haken gehört auf das Schild. Zieh sie hinauf.",
    tr: "Tabloya bak: Her satırda iki kartın ne dediğini görüyorsun. Hep tik alan kart tabelaya gider. Onu yukarı sürükle.",
  }, // NEW
  verdictRight: (x: number): Bi => ({
    de: `Mal 2 passt zu jeder Zeile. Du hast recht, ich war zu schnell! Die Maschine rechnet mal 2. Die Kugel ${x} hat es gezeigt.`, // num-ok: bare number
    tr: `Çarpı 2 her satıra uyuyor. Haklısın, çok acele ettim! Makine çarpı 2 yapıyor. Bunu ${x} numaralı top gösterdi.`, // num-ok: bare number
  }), // NEW
  whyPrompt: (x: number): Bi => ({ de: `Warum war ${x} ein guter Test? Wähle einen Grund.`, tr: `${x} neden iyi bir denemeydi? Bir sebep seç.` }), // NEW, num-ok: bare number
  whyA: {
    de: "2 plus 2 und 2 mal 2 geben beide 4. Eine neue Zahl zeigt, welche Regel es ist.",
    tr: "2 artı 2 de, 2 çarpı 2 de 4 eder. Yeni bir sayı, kuralın hangisi olduğunu gösterir.",
  }, // NEW
  whyB: { de: "Grosse Zahlen sind immer besser.", tr: "Büyük sayılar her zaman daha iyidir." }, // NEW, neg-ok: a claim to judge
  whyCOdd: { de: "Die Maschine mag ungerade Zahlen.", tr: "Makine tek sayıları sever." }, // NEW, neg-ok: a claim to judge
  whyCEven: { de: "Die Maschine mag gerade Zahlen.", tr: "Makine çift sayıları sever." }, // NEW, neg-ok: a claim to judge
  hintWhy: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru sebebe tıkla." }, // NEW
  helpWhy: {
    de: "Schau dir die Karten an. Denk an 2 und 4 und an deine Testkugel. Klick auf den Grund, der für dich stimmt.",
    tr: "Kartlara bak. 2 ve 4'ü, bir de deneme topunu düşün. Sana göre doğru olan sebebe tıkla.",
  }, // NEW
  whyGentleB: {
    de: "Grosse Zahlen sind schön. Schau eine kleine an: Bei 1 sagt plus 2: 3. Mal 2 sagt: 2. Auch die 1 zeigt den Unterschied.",
    tr: "Büyük sayılar güzel. Bir de küçük birine bak: 1 için artı 2 kartının cevabı 3, çarpı 2 kartının cevabı 2. 1 de farkı gösteriyor.",
  }, // NEW
  whyGentleCOdd: {
    de: "Schau eine gerade Zahl an: Bei 4 sagt plus 2: 6. Mal 2 sagt: 8. Auch die 4 zeigt den Unterschied.",
    tr: "Bir de çift sayıya bak: 4 için artı 2 kartının cevabı 6, çarpı 2 kartının cevabı 8. 4 de farkı gösteriyor.",
  }, // NEW
  whyGentleCEven: {
    de: "Schau eine ungerade Zahl an: Bei 3 sagt plus 2: 5. Mal 2 sagt: 6. Auch die 3 zeigt den Unterschied.",
    tr: "Bir de tek sayıya bak: 3 için artı 2 kartının cevabı 5, çarpı 2 kartının cevabı 6. 3 de farkı gösteriyor.",
  }, // NEW
  whyRight: {
    de: "Schnurr! Genau. Ich habe nur eine Zeile angeschaut, und eine Zeile passt oft zu mehreren Regeln.",
    tr: "Mır mır! Aynen öyle. Ben sadece bir satıra baktım. Bir satır çoğu zaman birden çok kurala uyar.",
  }, // NEW

  // Forwards and backwards
  forwardAsk: {
    de: "Jetzt kennst du die Regel. Papa wirft 7 hinein. Was kommt heraus? Klick auf deine Zahl.",
    tr: "Artık kuralı biliyorsun. Baba 7 atıyor. Ne çıkar? Sayına tıkla.",
  }, // NEW
  // The same lines when her test ball took Papa's usual ball (7, 8 or 9): the next free ball instead.
  forwardAskAt: (x: number): Bi => ({
    de: `Jetzt kennst du die Regel. Papa wirft ${x} hinein. Was kommt heraus? Klick auf deine Zahl.`, // num-ok: bare number
    tr: `Artık kuralı biliyorsun. Baba ${x} atıyor. Ne çıkar? Sayına tıkla.`, // num-ok: bare number
  }), // NEW
  hintForward: { de: "Klick auf die Zahl, die herauskommt. Dann dreh die Kurbel.", tr: "Çıkacak sayıya tıkla. Sonra kolu çevir." }, // NEW
  helpForward: {
    de: "Im Trichter liegt Papas Kugel. Auf dem Schild steht die Regel. Welche Zahl kommt heraus? Klick auf sie, dann dreh die Kurbel und schau.",
    tr: "Hunide babanın topu var. Tabelada kural yazıyor. Hangi sayı çıkar? Ona tıkla, sonra kolu çevir ve bak.",
  }, // NEW
  forwardCrank: { de: "Jetzt dreh die Kurbel und prüf es.", tr: "Şimdi kolu çevir ve kontrol et." }, // NEW
  forwardRight: (out: number): Bi => ({ de: `${out}, genau wie du gesagt hast! Du hast vorausgerechnet.`, tr: `${out}, tam dediğin gibi! Önceden hesapladın.` }), // NEW, num-ok: bare number
  forwardPlus2: (x: number, pick: number, out: number): Bi => ({
    de: `Die Maschine macht ${out}. Deine ${pick} kommt mit plus 2 heraus. Mal 2 heisst: ${x} und noch einmal ${x}.`, // num-ok: bare numbers
    tr: `Makine ${out} yaptı. Senin seçtiğin ${pick}, artı 2 kartının cevabı. Çarpı 2 demek: ${x} ve bir ${x} daha.`, // num-ok: bare numbers
  }), // NEW
  forwardMiss: (x: number, pick: number, out: number): Bi => ({
    de: `Die Maschine macht ${out}. Du hast ${pick} gewählt. Mal 2 heisst: ${x} und noch einmal ${x}.`, // num-ok: bare numbers
    tr: `Makine ${out} yaptı. Sen ${pick} seçtin. Çarpı 2 demek: ${x} ve bir ${x} daha.`, // num-ok: bare numbers
  }), // NEW
  forwardAgain: {
    de: "Noch einmal: Papa wirft 8 hinein. Was kommt heraus? Klick auf deine Zahl.",
    tr: "Bir kez daha: Baba 8 atıyor. Ne çıkar? Sayına tıkla.",
  }, // NEW
  forwardAgainAt: (x: number): Bi => ({
    de: `Noch einmal: Papa wirft ${x} hinein. Was kommt heraus? Klick auf deine Zahl.`, // num-ok: bare number
    tr: `Bir kez daha: Baba ${x} atıyor. Ne çıkar? Sayına tıkla.`, // num-ok: bare number
  }), // NEW
  backAsk: {
    de: "Jetzt rückwärts! Heraus kam 18. Welche Kugel hat Papa hineingeworfen? Klick auf die Zahl, dann dreh die Kurbel.",
    tr: "Şimdi tersten! 18 çıktı. Baba hangi topu attı? Sayıya tıkla, sonra kolu çevir.",
  }, // NEW
  backAskAt: (t: number): Bi => ({
    de: `Jetzt rückwärts! Heraus kam ${t}. Welche Kugel hat Papa hineingeworfen? Klick auf die Zahl, dann dreh die Kurbel.`, // num-ok: bare number
    tr: `Şimdi tersten! ${t} çıktı. Baba hangi topu attı? Sayıya tıkla, sonra kolu çevir.`, // num-ok: bare number
  }), // NEW
  hintBack: { de: "Klick auf die Zahl, aus der 18 wird. Dann dreh die Kurbel.", tr: "18 veren sayıya tıkla. Sonra kolu çevir." }, // NEW
  hintBackAt: (t: number): Bi => ({
    de: `Klick auf die Zahl, aus der ${t} wird. Dann dreh die Kurbel.`, // num-ok: bare number
    tr: `${t} veren sayıya tıkla. Sonra kolu çevir.`, // num-ok: bare number
  }), // NEW
  helpBack: {
    de: "Unten an der Maschine liegt die Zahl, die herauskam. Auf dem Schild steht die Regel. Welche Kugel wird zu dieser Zahl? Klick auf sie und dreh die Kurbel.",
    tr: "Makinenin altında çıkan sayı duruyor. Tabelada kural yazıyor. Hangi top bu sayıya dönüşür? Ona tıkla ve kolu çevir.",
  }, // NEW
  backWrong: (z: number, out: number, t: number): Bi => ({
    de: `Aus ${z} macht die Maschine ${out}. Wir brauchen ${t}. Welche Zahl gibt ${t}?`, // num-ok: bare numbers
    tr: `Makine ${z} sayısından ${out} yaptı. Bize ${t} lazım. Hangi sayı ${t} verir?`, // num-ok: bare numbers
  }), // NEW
  backRight: (y: number, t: number): Bi => ({ de: `Aus ${y} wird ${t}. Du hast rückwärts gedacht!`, tr: `${y} sayısı ${t} oluyor. Tersten düşündün!` }), // NEW, num-ok: bare numbers

  // The idea and what it is good for
  idea: {
    de: "Ein Beispiel passt oft zu mehreren Regeln. Darum wähl einen Test, bei dem deine Vermutungen Verschiedenes sagen.",
    tr: "Bir örnek çoğu zaman birden çok kurala uyar. O yüzden tahminlerinin farklı şey söylediği bir deneme seç.",
  }, // NEW
  useful: {
    de: "Das hilft auch zu Hause. Ein Spielzeug geht kaputt: Ist es die Batterie oder der Schalter? Leg eine neue Batterie ein, dann weisst du es. Ein Kuchen ist zu süss geworden: War es der Zucker oder die Schokolade? Back ihn einmal mit weniger Zucker.",
    tr: "Bu evde de işe yarar. Bir oyuncak bozuldu: Pil mi, düğme mi? Yeni bir pil tak, o zaman anlarsın. Kek çok tatlı oldu: Şeker mi, çikolata mı? Bir kere daha az şekerle yap.",
  }, // NEW
  hintIdea: { de: "Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpIdea: {
    de: "Du kennst jetzt den Trick: Wähl einen Test, bei dem deine Vermutungen Verschiedenes sagen. Klick auf Noch ein Beispiel, dann hilfst du Oma und Opa. Oder klick auf Jetzt üben.",
    tr: "Artık numarayı biliyorsun: Tahminlerinin farklı şey söylediği bir deneme seç. Bir örnek daha'ya tıkla, babaanneye ve dedeye yardım et. Ya da Şimdi dene'ye tıkla.",
  }, // NEW
  exMore: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  toIdea: { de: "Zurück zum Trick", tr: "Numaraya geri dön" }, // NEW

  // The extra examples
  exDo: {
    de: "Du hast eine Testkugel. Zieh eine Zahl in den Trichter und dreh die Kurbel.", // num-ok: always one
    tr: "Bir deneme topun var. Bir sayıyı huniye sürükle ve kolu çevir.",
  }, // NEW
  exHelp: {
    de: "Zwei Karten liegen auf den Vielleicht-Feldern. Such eine Zahl, bei der die zwei Karten Verschiedenes sagen. Zieh sie in den Trichter und dreh die Kurbel.",
    tr: "Belki alanlarında iki kart var. İki kartın farklı şey söylediği bir sayı bul. Onu huniye sürükle ve kolu çevir.",
  }, // NEW
  exAgree: (a: number, out: number): Bi => ({
    de: `Bei ${a} sagen beide Karten ${out}. Nimm eine Zahl, bei der sie Verschiedenes sagen.`, // num-ok: bare numbers
    tr: `${a} için iki kart da ${out} diyor. Farklı şey söyledikleri bir sayı al.`, // num-ok: bare numbers
  }), // NEW
  eggScene: {
    de: "Oma backt Kuchen. Ihre Rezeptmaschine sagt: Für 2 Gäste braucht sie 6 Eier.", // num-ok: fixed 2 and 6
    tr: "Babaanne kek yapıyor. Tarif makinesi diyor ki: 2 misafir için 6 yumurta lazım.",
  }, // NEW
  eggSuspects: { de: "Oma meint: plus 4. Opa meint: mal 3. Beide Karten passen zu 2 und 6.", tr: "Babaanne artı 4 diyor. Dede çarpı 3 diyor. İki kart da 2 ve 6'ya uyuyor." }, // NEW
  eggDone: (x: number): Bi => ({
    de: `Mal 3 passt! Für jeden Gast 3 Eier. Für ${count(x, GAST).de} braucht Oma ${count(3 * x, EI).de}.`, // num-ok: "3 Eier" fixed
    tr: `Çarpı 3 uyuyor! Her misafir için 3 yumurta. ${x} misafir için babaanne ${3 * x} yumurta kullanıyor.`,
  }), // NEW
  liftScene: {
    de: "Opa fährt im Hochhaus Lift. Er steigt im 3. Stock ein und kommt im 6. Stock an.", // num-ok: floor numbers as ordinals
    tr: "Dede yüksek bir binada asansöre biniyor. 3. katta biniyor, 6. katta iniyor.",
  }, // NEW
  liftSuspects: { de: "Papa meint: mal 2. Mama meint: plus 3. Beide Karten passen zu 3 und 6.", tr: "Baba çarpı 2 diyor. Anne artı 3 diyor. İki kart da 3 ve 6'ya uyuyor." }, // NEW
  liftDone: (x: number): Bi => ({
    de: `Plus 3 passt! Opas Lift fährt immer 3 Stockwerke hoch: vom ${x}. in den ${x + 3}. Stock.`, // num-ok: 3 fixed, floor numbers as ordinals
    tr: `Artı 3 uyuyor! Dedenin asansörü hep 3 kat çıkıyor: ${x}. kattan ${x + 3}. kata.`, // num-ok: ordinals
  }), // NEW
  exLastDo: { de: "Jetzt kannst du üben. Klick auf Jetzt üben.", tr: "Şimdi alıştırma yapabilirsin. Şimdi dene'ye tıkla." }, // NEW
  helpExDone: { de: "Fertig, gut gemacht! Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bitti, aferin! Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpExDoneLast: { de: "Fertig, gut gemacht! Jetzt kannst du üben. Klick auf Jetzt üben.", tr: "Bitti, aferin! Şimdi alıştırma yapabilirsin. Şimdi dene'ye tıkla." }, // NEW

  // Practice
  pScene: (a: number, out: number): Bi => ({
    de: `Papa stellt eine neue geheime Regel ein. Aus ${a} kommt ${out}. Welche Regel ist es?`, // num-ok: bare numbers
    tr: `Baba yeni bir gizli kural ayarlıyor. ${a} girince ${out} çıkıyor. Kural hangisi?`, // num-ok: bare numbers
  }), // NEW
  pHow: {
    de: "Du hast drei Testkugeln. Füttere Kugeln und zieh eine Karte auf das Schild. Sie muss zu jeder Zeile passen.", // num-ok: always three
    tr: "Üç deneme topun var. Top at ve bir kartı tabelaya sürükle. Kart her satıra uymalı.",
  }, // NEW
  pThree: { de: "Drei Karten passen zu 2 und 4. Such eine Kugel, bei der alle drei Verschiedenes sagen.", tr: "2 ve 4'e üç kart uyuyor. Üçünün de farklı şey söylediği bir top bul." }, // NEW
  helpPFind: {
    de: "Oben steht Papas Zeile. Zieh eine Karte, die passen könnte, auf das Schild, oder teste zuerst mit einer Kugel. Die Karte auf dem Schild muss zu jeder Zeile passen.",
    tr: "Yukarıda babanın satırı var. Uyabilecek bir kartı tabelaya sürükle ya da önce bir topla dene. Tabeladaki kart her satıra uymalı.",
  }, // NEW
  pAlsoFits: (card: Rule, other: Rule): Bi => {
    const n = lastNumber(other);
    return {
      de: `${cap(ruleName(card).de, "de")} passt zu jeder Zeile. ${cap(ruleName(other).de, "de")} passt auch. Wähl eine Kugel, bei der die zwei Verschiedenes sagen.`,
      tr: `${cap(trCard(card), "tr")} her satıra uyuyor. ${cap(trCard(other), "tr")} ${n === null ? "da" : trToo(n)} uyuyor. İkisinin farklı şey söylediği bir top seç.`,
    };
  }, // NEW
  pFound: (card: Rule): Bi => ({
    de: `Nur ${ruleName(card).de} passt zu jeder Zeile. Das ist die Regel!`,
    tr: `Her satıra sadece ${trCard(card)} uyuyor. Kural bu!`,
  }), // NEW
  pBallsUsed: {
    de: "Die Testkugeln sind aufgebraucht. Die Tabelle hat jetzt genug Zeilen: Zieh eine Karte auf das Schild.",
    tr: "Deneme topları bitti. Tabloda artık yeterince satır var: Bir kartı tabelaya sürükle.",
  }, // NEW
  pForwardAsk: (x: number): Bi => ({
    de: `Papa wirft ${x} hinein. Was kommt heraus? Klick auf deine Zahl, dann dreh die Kurbel.`, // num-ok: bare number
    tr: `Baba ${x} atıyor. Ne çıkar? Sayına tıkla, sonra kolu çevir.`, // num-ok: bare number
  }), // NEW
  pForwardMiss: (pick: number, out: number): Bi => ({
    de: `Die Maschine macht ${out}. Du hast ${pick} gewählt. Schau auf das Schild und rechne mit der Karte.`, // num-ok: bare numbers
    tr: `Makine ${out} yaptı. Sen ${pick} seçtin. Tabeladaki karta bak ve onunla hesapla.`, // num-ok: bare numbers
  }), // NEW
  pBackAsk: (t: number): Bi => ({
    de: `Jetzt rückwärts: Heraus kam ${t}. Welche Kugel war drin? Klick auf die Zahl, dann dreh die Kurbel.`, // num-ok: bare number
    tr: `Şimdi tersten: ${t} çıktı. Hangi top girmişti? Sayıya tıkla, sonra kolu çevir.`, // num-ok: bare number
  }), // NEW
  pNextDo: { de: "Noch eine Runde? Klick auf Nochmal. Oder klick auf Steiler.", tr: "Bir tur daha? Bir daha'ya tıkla. Ya da Daha zor'a tıkla." }, // NEW
  helpPDone: { de: "Fertig, gut gemacht! Klick auf Nochmal. Oder probier Steiler.", tr: "Bitti, aferin! Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW
  pSceneSteep: (a: number, price: number): Bi => ({
    de: `In der Bäckerei rechnet die Kasse den Preis. ${count(a, GIPFELI).de} ${one(a, "kostet", "kosten")} ${count(price, FRANKEN).de}. Wie rechnet die Kasse?`,
    tr: `Fırında kasa fiyatı hesaplıyor. ${a} kruvasan ${price} lira tutuyor. Kasa nasıl hesaplıyor?`,
  }), // NEW
  pHowSteep: {
    de: "Hier haben die Karten zwei Schritte: zuerst mal, dann plus. Du hast drei Testkugeln. Füttere Gipfeli-Zahlen und zieh eine Karte auf das Schild.", // num-ok: always three
    tr: "Burada kartlarda iki adım var: önce çarpı, sonra artı. Üç deneme topun var. Kruvasan sayıları at ve bir kartı tabelaya sürükle.",
  }, // NEW
  pFoundSteep: (k: number, b: number): Bi => ({
    de: `Gefunden! Pro Gipfeli ${count(k, FRANKEN).de}, und ${count(b, FRANKEN).de} für das Säckli.`,
    tr: `Buldun! Kruvasan başına ${k} lira, poşet için ${b} lira.`,
  }), // NEW
  pForwardAskSteep: (x: number): Bi => ({
    de: `Mama kauft ${count(x, GIPFELI).de}. Was kostet das? Klick auf den Preis, dann dreh die Kurbel.`,
    tr: `Anne ${x} kruvasan alıyor. Kaç lira tutar? Fiyata tıkla, sonra kolu çevir.`,
  }), // NEW
  pBackAskSteep: (t: number): Bi => ({
    de: `Oma hat ${count(t, FRANKEN).de} bezahlt. Wie viele Gipfeli hat sie gekauft? Klick auf die Zahl, dann dreh die Kurbel.`,
    tr: `Babaanne ${t} lira ödedi. Kaç kruvasan aldı? Sayıya tıkla, sonra kolu çevir.`,
  }), // NEW

  // Labels
  funnel: { de: "Trichter", tr: "Huni" }, // NEW
  plate: { de: "Schild der Maschine", tr: "Makinenin tabelası" }, // NEW
  maybe: { de: "Vielleicht", tr: "Belki" }, // NEW
  colIn: { de: "rein", tr: "giren" }, // NEW
  colOut: { de: "raus", tr: "çıkan" }, // NEW
  testBalls: { de: "Deine Testkugeln", tr: "Deneme topların" }, // NEW
  ballLabel: (n: number): Bi => ({ de: `Kugel ${n}`, tr: `${n} numaralı top` }), // NEW, num-ok: number as a name
  target: { de: "Heraus kam", tr: "Çıkan sayı" }, // NEW
  ruleName,
};
