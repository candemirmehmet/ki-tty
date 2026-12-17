// Story "word-patterns": words follow patterns like numbers do. Turkish plural -ler or -lar (the last
// vowel decides), German compounds (the last word says what it is). Every line here is NEW: a draft
// without a native-speaker review (ADR-0015). KIT lines come from the kit.
import { variants } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";

/** A Turkish word with its German meaning (shown in both languages, so she learns both). */
export interface TrWord {
  readonly w: string;
  readonly de: string;
  readonly pic?: string;
}

// NATIVE CHECK: the eight picture cards of the scene. The first six are sorted, the last two come with the claim.
export const TR_SCENE: readonly TrWord[] = [
  { w: "ev", de: "Haus", pic: "house" }, // NEW
  { w: "kitap", de: "Buch", pic: "book" }, // NEW
  { w: "kedi", de: "Katze", pic: "cat" }, // NEW
  { w: "kuş", de: "Vogel", pic: "bird" }, // NEW
  { w: "gül", de: "Rose", pic: "rose" }, // NEW
  { w: "okul", de: "Schule", pic: "school" }, // NEW
  { w: "el", de: "Hand", pic: "hand" }, // NEW
  { w: "çocuk", de: "Kind", pic: "child" }, // NEW
];

// NATIVE CHECK: -de or -da (where?), same vowel rule. No word ends in a hard consonant (that would give -te, -ta).
export const TR_LOC: readonly TrWord[] = [
  { w: "ev", de: "im Haus", pic: "house" }, // NEW
  { w: "okul", de: "in der Schule", pic: "school" }, // NEW
  { w: "göl", de: "im See", pic: "lake" }, // NEW
  { w: "orman", de: "im Wald", pic: "forest" }, // NEW
];

// NATIVE CHECK: practice, 25 everyday nouns with a regular plural.
export const TR_PRACTICE: readonly TrWord[] = [
  { w: "elma", de: "Apfel" }, { w: "masa", de: "Tisch" }, { w: "kalem", de: "Stift" }, // NEW
  { w: "deniz", de: "Meer" }, { w: "köpek", de: "Hund" }, { w: "yüz", de: "Gesicht" }, // NEW
  { w: "araba", de: "Auto" }, { w: "ağaç", de: "Baum" }, { w: "balık", de: "Fisch" }, // NEW
  { w: "kız", de: "Mädchen" }, { w: "top", de: "Ball" }, { w: "yol", de: "Weg" }, // NEW
  { w: "bulut", de: "Wolke" }, { w: "göl", de: "See" }, { w: "çiçek", de: "Blume" }, // NEW
  { w: "gemi", de: "Schiff" }, { w: "ekmek", de: "Brot" }, { w: "şehir", de: "Stadt" }, // NEW
  { w: "kapı", de: "Tür" }, { w: "dağ", de: "Berg" }, { w: "oyun", de: "Spiel" }, // NEW
  { w: "tavuk", de: "Huhn" }, { w: "bebek", de: "Baby" }, { w: "ördek", de: "Ente" }, // NEW
  { w: "üzüm", de: "Traube" }, // NEW
];

// NATIVE CHECK: "Steiler", longer words she has not seen, often with mixed vowels: only the last one counts.
export const TR_STEEP: readonly TrWord[] = [
  { w: "kelebek", de: "Schmetterling" }, { w: "penguen", de: "Pinguin" }, { w: "sandalye", de: "Stuhl" }, // NEW
  { w: "kaplumbağa", de: "Schildkröte" }, { w: "bilgisayar", de: "Computer" }, { w: "televizyon", de: "Fernseher" }, // NEW
  { w: "öğretmen", de: "Lehrerin" }, { w: "dinozor", de: "Dinosaurier" }, { w: "zürafa", de: "Giraffe" }, // NEW
  { w: "örümcek", de: "Spinne" }, { w: "sincap", de: "Eichhörnchen" }, { w: "gözlük", de: "Brille" }, // NEW
  { w: "pencere", de: "Fenster" }, { w: "uçurtma", de: "Drachen" }, // NEW
];

// NATIVE CHECK: German compound pairs without a linking letter, so the parts just snap together.
export const DE_PAIRS: readonly (readonly string[])[] = [
  ["Apfel", "Saft"], ["Haus", "Tür"], ["Hand", "Schuh"], ["Schnee", "Mann"], ["Zahn", "Bürste"], // NEW
  ["Tisch", "Bein"], ["Fuss", "Ball"], ["Wasser", "Glas"], ["Garten", "Tor"], ["Brief", "Kasten"], // NEW
  ["Regen", "Schirm"], ["Hand", "Tasche"], ["Bett", "Decke"], ["Tee", "Kanne"], ["Käse", "Brot"], // NEW
  ["Baum", "Haus"], ["Eis", "Bär"], ["Mond", "Licht"], // NEW
];

// NATIVE CHECK: "Steiler", three parts. Read from the back: the last part says what it is.
export const DE_STEEP: readonly (readonly string[])[] = [
  ["Apfel", "Baum", "Blatt"], ["Haus", "Tür", "Schlüssel"], ["Fuss", "Ball", "Schuh"], ["Brief", "Kasten", "Schlüssel"], // NEW
  ["Regen", "Schirm", "Griff"], ["Baum", "Haus", "Leiter"], ["Hand", "Schuh", "Fach"], ["Eis", "Bär", "Mama"], // NEW
];

// NATIVE CHECK: Turkish meaning of every German part, shown when Turkish is switched on.
export const GLOSS: Readonly<Record<string, string>> = {
  Apfel: "elma", Saft: "meyve suyu", Haus: "ev", Tür: "kapı", Hand: "el", Schuh: "ayakkabı", Schnee: "kar", // NEW
  Mann: "adam", Zahn: "diş", Bürste: "fırça", Tisch: "masa", Bein: "bacak", Fuss: "ayak", Ball: "top", // NEW
  Wasser: "su", Glas: "bardak", Garten: "bahçe", Tor: "büyük kapı", Brief: "mektup", Kasten: "kutu", // NEW
  Regen: "yağmur", Schirm: "şemsiye", Tasche: "çanta", Bett: "yatak", Decke: "yorgan", Tee: "çay", // NEW
  Kanne: "demlik", Käse: "peynir", Brot: "ekmek", Baum: "ağaç", Eis: "buz", Bär: "ayı", Mond: "ay", // NEW
  Licht: "ışık", Blatt: "yaprak", Schlüssel: "anahtar", Griff: "sap", Leiter: "merdiven", Fach: "bölme", // NEW
  Mama: "anne", Fisch: "balık", Stern: "yıldız", Hut: "şapka", // NEW
};

/** The Turkish vowels; a vowel line is said with pick(T.line, TR_VOWELS.indexOf(v)). */
export const TR_VOWELS = "aeıioöuü";
// Plural.tsx has the same rule, but it imports this file, so it cannot be imported here.
const lastVowelOf = (w: string): string => [...w].reverse().find((c) => TR_VOWELS.includes(c)) ?? "";
/** [right, wrong] ending of w from a front/back pair: e, i, ö, ü take the front one. */
const endings = (w: string, front: string, back: string): [string, string] =>
  "eiöü".includes(lastVowelOf(w)) ? [front, back] : [back, front];

/** A table of fixed lines keyed by a word, one per word that can occur, so each is recorded. */
type Keyed = Readonly<Record<string, Bi>> & { readonly make: (key: string) => Bi };
function keyed(keys: readonly string[], make: (key: string) => Bi): Keyed {
  const table: Record<string, Bi> = {};
  for (const key of keys) table[key] = make(key);
  // Hidden from the voice list: it only builds a line the table lacks.
  Object.defineProperty(table, "make", { value: make, enumerable: false });
  return table as Keyed;
}
/** The line for key; a key the table lacks is built on the spot and read by the device voice. */
export const lineOf = (table: Keyed, key: string): Bi => table[key] ?? table.make(key);

const tryLine = (w: string, tried: string, other: string): Bi => ({
  de: `Hmm, ${w}${tried}? Sag es laut. Und jetzt ${w}${other}. Probier den anderen Stapel.`,
  tr: `Hmm, ${w}${tried} mi? Yüksek sesle söyle. Bir de ${w}${other} diye söyle. Öbür yığını dene.`,
});
// She sorts the first six scene cards; el and çocuk get lookVowel. In the loc example KI-tty places ev herself.
const SORTED = TR_SCENE.slice(0, 6).map((x) => x.w);
const LOC_HERS = TR_LOC.filter((x) => x.w !== "ev").map((x) => x.w);

export const T = {
  title: { de: "Wörter mit Muster", tr: "Kalıbı olan kelimeler" }, // NEW
  intro: {
    de: "Miau! Oma hat mir Bildkarten geschenkt. Sie sagt: Wörter haben Muster, genau wie Zahlen. Auf Türkisch hängt man für viele Dinge ein Stück an: -ler oder -lar. Und auf Deutsch steckt man zwei Wörter zu einem neuen zusammen. Schauen wir es uns an?",
    tr: "Miyav! Babaannem bana resimli kartlar hediye etti. Diyor ki: Kelimelerin de sayılar gibi kalıpları var. Türkçede çok şey için kelimeye bir ek takarız: -ler ya da -lar. Almancada da iki kelimeyi birleştirip yeni bir kelime yaparız. Bakalım mı?",
  }, // NEW
  sort: {
    de: "Eine Katze heisst kedi, viele Katzen heissen kediler. Ein Buch heisst kitap, viele Bücher heissen kitaplar. Oben liegen Karten. Zieh eine Karte auf den Stapel -ler oder -lar. Oder klick zuerst die Karte und dann den Stapel. Probier einfach!",
    tr: "Bir kedi, çok kedi: kediler. Bir kitap, çok kitap: kitaplar. Yukarıda kartlar var. Bir kartı -ler ya da -lar yığınına sürükle. Ya da önce karta, sonra yığına tıkla. Dene bakalım!",
  }, // NEW
  helpSort: {
    de: "Oben liegen Karten mit Bildern. Sag ein Wort laut, einmal mit -ler und einmal mit -lar. Was besser klingt, dorthin ziehst du die Karte.",
    tr: "Yukarıda resimli kartlar var. Bir kelimeyi bir -ler ile, bir de -lar ile yüksek sesle söyle. Hangisi kulağa daha iyi geliyorsa kartı oraya sürükle.",
  }, // NEW
  helpIntro: { de: "Drück auf den grossen Knopf unten, dann fangen wir an.", tr: "Aşağıdaki büyük düğmeye bas, başlayalım." }, // NEW
  doSort: {
    de: "Zieh eine Karte auf -ler oder -lar. Oder klick zuerst die Karte, dann den Stapel.",
    tr: "Bir kartı -ler ya da -lar yığınına sürükle. Ya da önce karta, sonra yığına tıkla.",
  }, // NEW
  // Keyed by the word on the card: lineOf(T.tryOther, word).
  tryOther: keyed(SORTED, (w) => {
    const [right, wrong] = endings(w, "ler", "lar");
    return tryLine(w, wrong, right);
  }), // NEW
  tryOtherLoc: keyed(LOC_HERS, (w) => {
    const [right, wrong] = endings(w, "de", "da");
    return tryLine(w, wrong, right);
  }), // NEW
  // Keyed by the word with its ending: lineOf(T.placed, "kediler").
  placed: keyed(
    [
      ...TR_SCENE.map((x) => x.w + endings(x.w, "ler", "lar")[0]),
      ...LOC_HERS.map((w) => w + endings(w, "de", "da")[0]),
    ],
    (word) => ({ de: `${word}!`, tr: `${word}!` }),
  ), // NEW
  claim: {
    de: "Jetzt kommen el und çocuk. Das kann doch niemand wissen! Bei jedem Wort musst du einfach auswendig lernen, ob -ler oder -lar kommt.", // neg-ok: KI-tty's wrong claim she must judge
    tr: "Şimdi el ve çocuk geldi. Bunu kimse bilemez! Her kelimenin -ler mi -lar mı aldığını ezberlemen lazım, o kadar.", // neg-ok: KI-tty's wrong claim she must judge
  }, // NEW
  question: {
    de: "Hab ich recht? Muss man alles auswendig lernen, oder gibt es ein Muster? Du entscheidest: Drück unten auf einen Knopf.",
    tr: "Haklı mıyım? Hepsini ezberlemek mi lazım, yoksa bir kalıp mı var? Sen karar ver: Aşağıdaki düğmelerden birine bas.",
  }, // NEW
  doChoose: { de: "Drück auf den Knopf, der für dich stimmt.", tr: "Sana göre doğru olan düğmeye bas." }, // NEW
  helpClaim: {
    de: "Ich sage, man muss alles auswendig lernen. Stimmt das, oder gibt es ein Muster? Schau die zwei Stapel an und drück dann auf einen der zwei Knöpfe.",
    tr: "Ben her şeyi ezberlemek lazım diyorum. Doğru mu, yoksa bir kalıp mı var? İki yığına bak, sonra iki düğmeden birine bas.",
  }, // NEW
  byHeart: { de: "Alles auswendig lernen", tr: "Hepsini ezberlemek" }, // NEW
  pattern: { de: "Es gibt ein Muster", tr: "Bir kalıp var" }, // NEW
  gentleHeart: {
    de: "Hmm, schauen wir genau hin. Ich zeige dir bei jedem Wort den letzten Selbstlaut.",
    tr: "Hmm, dikkatle bakalım. Her kelimenin son ünlüsünü, yani son sesli harfini göstereyim.",
  }, // NEW
  afterHeart: {
    de: "Siehst du es? Bei -ler: e, i, ü. Bei -lar: a, u, u. Was meinst du jetzt? Drück nochmal auf einen Knopf.",
    tr: "Görüyor musun? -ler tarafında: e, i, ü. -lar tarafında: a, u, u. Şimdi ne dersin? Bir düğmeye daha bas.",
  }, // NEW
  fixedMe: {
    de: "Du hast recht, ich habe mich vertan! Da ist ein Muster. Zeig es mir: Zieh el und çocuk je auf ihren Stapel. Schau dabei auf den letzten Selbstlaut.",
    tr: "Haklısın, yanılmışım! Bir kalıp var. Bana göster: el ve çocuk kartlarını yığınlarına sürükle. Son ünlüye bak.",
  }, // NEW
  doNew: { de: "Zieh el und çocuk auf ihren Stapel.", tr: "el ve çocuk kartlarını yığınlarına sürükle." }, // NEW
  helpNew: {
    de: "Oben liegen noch el und çocuk. Schau den letzten Selbstlaut an. Steht er bei -ler oder bei -lar? Dorthin ziehst du die Karte.",
    tr: "Yukarıda el ile çocuk kaldı. Son ünlüye bak. O ünlü -ler tarafında mı, -lar tarafında mı? Kartı oraya sürükle.",
  }, // NEW
  helpWhy: {
    de: "Unten stehen drei Gründe. Welcher erklärt, warum -ler oder -lar kommt? Du wählst: Klick auf die Karte, die für dich stimmt.",
    tr: "Aşağıda üç sebep var. Hangisi -ler ya da -lar gelmesini açıklıyor? Sen seç: Sana göre doğru olan karta tıkla.",
  }, // NEW
  // The two claim cards, el and çocuk: lineOf(T.lookVowel, word).
  lookVowel: keyed(
    TR_SCENE.slice(6).map((x) => x.w),
    (w) => {
      const v = lastVowelOf(w);
      return {
        de: `Hmm, schau auf den letzten Selbstlaut von ${w}: ${v}. Wo stehen die anderen mit ${v}?`,
        tr: `Hmm, ${w} kelimesinin son ünlüsüne bak: ${v}. ${v} olan öbür kelimeler nerede?`,
      };
    },
  ), // NEW
  bothNew: {
    de: "Eller und çocuklar. Du hast es gewusst, ohne es auswendig zu lernen!",
    tr: "Eller ve çocuklar. Ezberlemeden bildin!",
  }, // NEW
  whyA: {
    de: "Der letzte Selbstlaut entscheidet: Bei e, i, ö, ü kommt -ler, bei a, ı, o, u kommt -lar.",
    tr: "Son ünlü karar verir: e, i, ö, ü ise -ler, a, ı, o, u ise -lar gelir.",
  }, // NEW
  whyB: { de: "Kurze Wörter bekommen -ler, lange Wörter -lar.", tr: "Kısa kelimeler -ler, uzun kelimeler -lar alır." }, // NEW
  whyC: { de: "Der erste Buchstabe entscheidet.", tr: "İlk harf karar verir." }, // NEW
  gentleB1: { de: "Hmm, zählen wir die Buchstaben. Zuerst kedi.", tr: "Hmm, harfleri sayalım. Önce kedi." }, // NEW
  gentleB2: { de: "Und jetzt okul.", tr: "Şimdi de okul." }, // NEW
  gentleB3: {
    de: "Beide haben 4 Buchstaben. Trotzdem heisst es kediler und okullar. Es kommt also auf etwas anderes an als die Länge.",
    tr: "İkisinde de 4 harf var. Yine de kediler ve okullar diyoruz. Demek ki uzunluktan başka bir şey karar veriyor.",
  }, // NEW
  gentleC: {
    de: "Hmm, schau die ersten Buchstaben an: kedi, kitap und kuş fangen alle mit k an. Trotzdem kediler, aber kitaplar und kuşlar.",
    tr: "Hmm, ilk harflere bak: kedi, kitap ve kuş, hepsi k ile başlıyor. Yine de kediler, ama kitaplar ve kuşlar.",
  }, // NEW
  right: {
    de: "Schnurr! Genau. Das Wort sagt es dir selbst: Sein letzter Selbstlaut entscheidet.",
    tr: "Mır mır! Bildin. Kelime bunu sana kendisi söylüyor: Son ünlüsü karar veriyor.",
  }, // NEW
  compound: {
    de: "Jetzt Deutsch! Hier steckt man zwei Wörter zusammen, und es gibt ein neues. Oben liegen Apfel, Haus und Hand. Zieh jedes auf ein Wort unten. Oder klick zuerst oben und dann unten.",
    tr: "Şimdi Almanca! Almancada iki kelime birleşir ve yeni bir kelime çıkar. Yukarıda Apfel, Haus ve Hand var. Her birini alttaki bir kelimenin üstüne sürükle. Ya da önce üste, sonra alta tıkla.",
  }, // NEW
  helpJoin: {
    de: "Oben liegen Wörter, unten auch. Zieh ein Wort von oben auf ein Wort unten. Dann wird ein neues Wort daraus. Auch lustige Wörter sind erlaubt.",
    tr: "Yukarıda kelimeler var, aşağıda da. Yukarıdan bir kelimeyi aşağıdaki bir kelimenin üstüne sürükle. Böylece yeni bir kelime çıkar. Komik kelimeler de olur.",
  }, // NEW
  helpIdea: {
    de: "Jetzt wählst du. Noch ein Beispiel zeigt dir mehr Muster. Der grüne Knopf startet das Üben.",
    tr: "Şimdi sen seç. Bir örnek daha düğmesi sana başka kalıplar gösterir. Yeşil düğme alıştırmayı başlatır.",
  }, // NEW
  helpChooseOn: {
    de: "Fertig! Jetzt wählst du unten: noch ein Beispiel oder üben.",
    tr: "Bitti! Şimdi aşağıdan seç: bir örnek daha ya da alıştırma.",
  }, // NEW
  doPick: { de: "Wähle unten, wie es weitergeht.", tr: "Aşağıdan nasıl devam edeceğini seç." }, // NEW
  doJoin: {
    de: "Zieh ein Wort von oben auf ein Wort unten. Oder klick zuerst oben, dann unten.",
    tr: "Üstteki bir kelimeyi alttaki bir kelimenin üstüne sürükle. Ya da önce üste, sonra alta tıkla.",
  }, // NEW
  joinOnto: (b: string): Bi => ({ de: `Wort ${b}, hier etwas davorstecken`, tr: `${b} kelimesi, önüne bir kelime tak` }), // NEW
  // Keyed by the last word b (main board Baum, Tür, Schuh; invent cards Schnee .. Hut). The made-up word is drawn.
  joinUnknown: keyed(["Baum", "Tür", "Schuh", "Schnee", "Ball", "Mann", "Fisch", "Stern", "Hut"], (b) => ({
    de: `Dieses Wort ist neu für mich, du hast es wohl erfunden! Und du verstehst es sofort. Das letzte Wort sagt, was es ist: eine Art ${b}. Schau, wie lustig das aussieht!`,
    tr: `Bu kelime benim için yeni, galiba sen uydurdun! Ve hemen anlarsın. Son kelime ne olduğunu söyler: bir çeşit ${b}, yani ${GLOSS[b] ?? b}. Bak ne komik görünüyor!`,
  })), // NEW
  real: {
    Apfelbaum: {
      de: "Apfelbaum! Das letzte Wort sagt, was es ist: ein Baum. Das erste sagt, was für einer: einer mit Äpfeln.",
      tr: "Apfelbaum! Son kelime ne olduğunu söyler: Baum, yani ağaç. İlk kelime de ne tür olduğunu söyler: elma ağacı.",
    }, // NEW
    Haustür: {
      de: "Haustür! Es ist eine Tür, und zwar die Tür vom Haus.",
      tr: "Haustür! Bu bir Tür, yani kapı. Hangi kapı? Evin kapısı.",
    }, // NEW
    Handschuh: {
      de: "Hihi, Handschuh: ein Schuh für die Hand! Lustig, aber so heisst er wirklich. Er wärmt im Winter deine Hand.",
      tr: "Hihi, Handschuh: el için ayakkabı! Komik ama Almancada eldivenin adı gerçekten bu. Kışın elini ısıtır.",
    }, // NEW
    Hausschuh: {
      de: "Hausschuh! Ein Schuh fürs Haus. Den gibt es wirklich: Man trägt ihn drinnen.",
      tr: "Hausschuh! Ev için ayakkabı, yani terlik. Bu gerçek bir kelime!",
    }, // NEW
    Schneemann: {
      de: "Schneemann! Das gibt es wirklich: ein Mann aus Schnee.",
      tr: "Schneemann! Bu gerçek bir kelime: kardan adam.",
    }, // NEW
    Schneeball: {
      de: "Schneeball! Ein echtes Wort: ein Ball aus Schnee.",
      tr: "Schneeball! Gerçek bir kelime: kartopu.",
    }, // NEW
  } as Readonly<Record<string, Bi>>,
  joinDone: {
    de: "Drei neue Wörter! Und jedes Mal sagt das letzte Wort, was es ist.",
    tr: "Üç yeni kelime! Her seferinde son kelime ne olduğunu söylüyor.",
  }, // NEW
  taken: { de: "Da ist schon etwas. Nimm einen freien Platz.", tr: "Orada zaten bir şey var. Boş bir yer seç." }, // NEW
  idea: {
    de: "Wörter haben Muster, wie Zahlen. Wer das Muster findet, sagt auch neue Wörter richtig.",
    tr: "Kelimelerin de sayılar gibi kalıpları var. Kalıbı bulan, yeni kelimeleri de doğru söyler.",
  }, // NEW
  useful: {
    de: "Das hilft dir wirklich: Mit einer Regel sagst du tausende türkische Wörter richtig, auch ganz neue. Und ein langes deutsches Wort liest du von hinten: Das letzte Stück sagt dir, was es ist.",
    tr: "Bu gerçekten işe yarar: Tek bir kuralla binlerce Türkçe kelimeyi doğru söylersin, yenilerini bile. Uzun bir Almanca kelimeyi de sondan okursun: Son parça ne olduğunu söyler.",
  }, // NEW
  moreBtn: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  moreOrPractice: {
    de: "Willst du noch ein Beispiel? Oder magst du gleich selber üben?",
    tr: "Bir örnek daha ister misin? Yoksa hemen kendin alıştırma yapmak mı istersin?",
  }, // NEW
  cardLabel: (w: string, de: string): Bi => ({ de: `Karte ${w}, auf Deutsch ${de}`, tr: `${w} kartı, Almancası ${de}` }), // NEW
  pile: (end: string): Bi => ({ de: `Stapel -${end}`, tr: `-${end} yığını` }), // NEW
  part: (w: string): Bi => ({ de: `Wort ${w}`, tr: `${w} kelimesi` }), // NEW

  // Extra examples
  locIntro: {
    de: "Noch ein Muster auf Türkisch. Wo bin ich? Im Haus heisst evde, in der Schule heisst okulda. Auch hier kommt -de oder -da. Ich zeige dir zuerst eine Karte. Drück auf den Knopf Zeig es mir.",
    tr: "Türkçede bir kalıp daha. Neredeyim? Evde, okulda. Burada da -de ya da -da gelir. Önce ben bir kart göstereyim. Bana göster düğmesine bas.",
  }, // NEW
  showBtn: { de: "Zeig es mir", tr: "Bana göster" }, // NEW
  doShow: { de: "Drück auf Zeig es mir und schau zu.", tr: "Bana göster düğmesine bas ve izle." }, // NEW
  helpLocShow: {
    de: "Zuerst zeige ich dir, wie es geht. Drück auf den Knopf Zeig es mir. Dann schau, wohin die Karte fliegt.",
    tr: "Önce sana nasıl yapıldığını göstereceğim. Bana göster düğmesine bas. Sonra kartın nereye gittiğine bak.",
  }, // NEW
  locDemo: {
    de: "Schau zu, ich zeige es dir. Die Karte ev. Der letzte Selbstlaut ist e. Bei e kommt -de. Also kommt ev auf den Stapel -de.",
    tr: "İzle, sana göstereyim. ev kartı. Son ünlü e. e varsa -de gelir. O zaman ev, -de yığınına gider.",
  }, // NEW
  locNow: {
    de: "Evde! Jetzt du! Zieh die anderen Karten auf ihren Stapel. Schau auf den letzten Selbstlaut.",
    tr: "Evde! Şimdi sen! Öbür kartları yığınlarına sürükle. Son ünlüye bak.",
  }, // NEW
  helpLoc: {
    de: "Schau den letzten Selbstlaut an. Bei e, i, ö, ü kommt -de. Bei a, ı, o, u kommt -da. Zieh die Karte auf diesen Stapel.",
    tr: "Son ünlüye bak. e, i, ö, ü ise -de gelir. a, ı, o, u ise -da gelir. Kartı o yığına sürükle.",
  }, // NEW
  doLoc: { de: "Zieh jede Karte auf -de oder -da.", tr: "Her kartı -de ya da -da yığınına sürükle." }, // NEW
  locDone: {
    de: "Evde, okulda, gölde, ormanda. Die gleiche Regel wie bei -ler und -lar: Der letzte Selbstlaut entscheidet.",
    tr: "Evde, okulda, gölde, ormanda. -ler ve -lar ile aynı kural: Son ünlü karar verir.",
  }, // NEW
  inventIntro: {
    de: "Jetzt erfindest du deutsche Wörter. Unten sind zwei Plätze. Zieh eine Karte auf Erstes Wort und eine auf Letztes Wort. Ich male dir, was dabei herauskommt.",
    tr: "Şimdi Almanca kelime uydurma sırası sende. Aşağıda iki yer var. Bir kartı İlk kelime yerine, bir kartı da Son kelime yerine sürükle. Ne çıktığını sana çizeceğim.",
  }, // NEW
  doInvent: { de: "Zieh eine Karte auf das erste und eine auf das letzte Wort.", tr: "Bir kartı ilk kelimeye, birini son kelimeye sürükle." }, // NEW
  doInvent2: { de: "Jetzt noch eine Karte auf den anderen Platz.", tr: "Şimdi öbür yere de bir kart koy." }, // NEW
  doInventNext: { de: "Bau ein neues Wort oder wähle unten, wie es weitergeht.", tr: "Yeni bir kelime kur ya da aşağıdan nasıl devam edeceğini seç." }, // NEW
  helpInvent: {
    de: "Oben liegen sechs Karten. Zieh eine auf den Platz Erstes Wort und eine auf den Platz Letztes Wort. Jedes Paar ist erlaubt.",
    tr: "Yukarıda altı kart var. Birini İlk kelime yerine, birini de Son kelime yerine sürükle. Her ikili olur.",
  }, // NEW
  helpInventDone: {
    de: "Dein Wort ist fertig. Mit dem gelben Knopf baust du ein neues. Oder du wählst unten üben oder noch ein Beispiel.",
    tr: "Kelimen hazır. Sarı düğmeyle yeni bir tane kurarsın. Ya da aşağıdan alıştırmayı veya bir örnek daha seç.",
  }, // NEW
  slotFirst: { de: "Erstes Wort", tr: "İlk kelime" }, // NEW
  slotLast: { de: "Letztes Wort", tr: "Son kelime" }, // NEW
  againBuild: { de: "Neues Wort bauen", tr: "Yeni kelime kur" }, // NEW
  inventAgain: { de: "Welches Wort baust du jetzt?", tr: "Şimdi hangi kelimeyi kuruyorsun?" }, // NEW

  // Practice
  // The card shows the word and its German meaning.
  pTrScene: {
    de: "Ein neues Wort! Lies es laut. Kommt -ler oder -lar? Zieh die Karte auf den Stapel, der passt.",
    tr: "Yeni bir kelime! Yüksek sesle oku. -ler mi gelir, -lar mı? Kartı uyan yığına sürükle.",
  }, // NEW
  doTr: { de: "Zieh die Karte auf -ler oder -lar.", tr: "Kartı -ler ya da -lar yığınına sürükle." }, // NEW
  helpTr: {
    de: "Sag das Wort laut, einmal mit -ler und einmal mit -lar. Oder drück auf Letzten Selbstlaut zeigen. Dann zieh die Karte auf den Stapel, der passt.",
    tr: "Kelimeyi bir -ler ile, bir de -lar ile yüksek sesle söyle. Ya da Son ünlüyü göster düğmesine bas. Sonra kartı uyan yığına sürükle.",
  }, // NEW
  helpRoundDone: {
    de: "Diese Runde ist fertig. Unten wählst du. Der grüne Knopf startet eine neue Runde. Oder du nimmst Steiler oder Noch ein Beispiel.",
    tr: "Bu tur bitti. Aşağıdan seç. Yeşil düğme yeni bir tur başlatır. Ya da Daha zor veya Bir örnek daha düğmesine bas.",
  }, // NEW
  pTrTry: {
    de: "Hmm, sag beides laut, einmal mit -ler und einmal mit -lar. Ich zeige dir den letzten Selbstlaut.",
    tr: "Hmm, ikisini de yüksek sesle söyle, bir -ler ile, bir de -lar ile. Sana son ünlüyü göstereyim.",
  }, // NEW
  // One per vowel (index into TR_VOWELS); the vowel lights up on the card.
  pShow: variants([0, 1, 2, 3, 4, 5, 6, 7], (i) => ({
    de: `Der letzte Selbstlaut ist ${TR_VOWELS.charAt(i)}. Bei e, i, ö, ü kommt -ler, bei a, ı, o, u kommt -lar.`,
    tr: `Son ünlü ${TR_VOWELS.charAt(i)}. e, i, ö, ü ise -ler, a, ı, o, u ise -lar gelir.`,
  })), // NEW
  showVowel: { de: "Letzten Selbstlaut zeigen", tr: "Son ünlüyü göster" }, // NEW
  pTrRight: variants([0, 1, 2, 3, 4, 5, 6, 7], (i) => ({
    de: `Genau! Der letzte Selbstlaut ist ${TR_VOWELS.charAt(i)}.`,
    tr: `Bildin! Son ünlü ${TR_VOWELS.charAt(i)}.`,
  })), // NEW
  pDeScene: {
    de: "Bau das Wort, das oben steht. Zieh das erste Stück auf Platz 1. Dann kommt das nächste Stück auf den nächsten Platz.",
    tr: "Yukarıda yazan kelimeyi kur. İlk parçayı 1. yere sürükle. Sonra sıradaki parça sıradaki yere gelir.",
  }, // NEW
  doDeBuild: { de: "Zieh das nächste Stück auf den nächsten freien Platz.", tr: "Sıradaki parçayı sıradaki boş yere sürükle." }, // NEW
  helpDeBuild: {
    de: "Oben steht das ganze Wort. Lies es langsam von vorne. Das Stück, das jetzt kommt, ziehst du auf den nächsten freien Platz.",
    tr: "Yukarıda kelimenin tamamı yazıyor. Baştan yavaşça oku. Sıradaki parçayı bir sonraki boş yere sürükle.",
  }, // NEW
  pDeOrder: {
    de: "Hmm, dieses Stück kommt erst später. Lies das Wort oben langsam von vorne. Welches Stück kommt jetzt?",
    tr: "Hmm, bu parça daha sonra geliyor. Yukarıdaki kelimeyi baştan yavaşça oku. Şimdi hangi parça geliyor?",
  }, // NEW
  pDeAsk: {
    de: "Was ist dieses Wort? Eine Art ... Drück auf den Knopf mit dem Stück, das es sagt.",
    tr: "Bu kelime nedir? Bir çeşit ... Bunu söyleyen parçanın düğmesine bas.",
  }, // NEW
  doDeAsk: { de: "Drück auf das Stück, das sagt, was es ist.", tr: "Ne olduğunu söyleyen parçaya bas." }, // NEW
  helpDeAsk: {
    de: "Das Wort ist fertig. Was ist es? Lies von hinten: Das letzte Stück sagt es dir. Du wählst einen Knopf.",
    tr: "Kelime hazır. Bu ne? Sondan oku: Son parça sana söyler. Bir düğme seç.",
  }, // NEW
  pDeRight: { de: "Genau! Das letzte Stück sagt, was es ist.", tr: "Bildin! Son parça ne olduğunu söylüyor." }, // NEW
  pDeTry: { de: "Hmm, lies von hinten. Das letzte Stück sagt, was es ist.", tr: "Hmm, sondan oku. Son parça ne olduğunu söyler." }, // NEW
  slot: (n: number): Bi => ({ de: `Platz ${n}`, tr: `${n}. yer` }), // NEW
  pMore: {
    de: "Willst du nochmal mit neuen Wörtern? Oder steiler?",
    tr: "Yeni kelimelerle bir daha ister misin? Yoksa daha zor mu?",
  }, // NEW
};
