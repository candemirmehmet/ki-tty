// Story "word-patterns": words follow patterns like numbers do. Turkish plural -ler or -lar (the last
// vowel decides), German compounds (the last word says what it is). Every line here is NEW: a draft
// without a native-speaker review (ADR-0015). KIT lines come from the kit.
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
  { w: "göz", de: "Auge", pic: "eye" }, // NEW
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

export const T = {
  title: { de: "Wörter mit Muster", tr: "Kalıbı olan kelimeler" }, // NEW
  intro: {
    de: "Miau! Oma hat mir Bildkarten geschenkt. Sie sagt: Wörter haben Muster, genau wie Zahlen. Auf Türkisch hängt man für viele Dinge ein Stück an: -ler oder -lar. Und auf Deutsch steckt man zwei Wörter zu einem neuen zusammen. Schauen wir es an?",
    tr: "Miyav! Babaannem bana resimli kartlar hediye etti. Diyor ki: Kelimelerin de sayılar gibi kalıpları var. Türkçede çok şey için kelimeye bir ek takarız: -ler ya da -lar. Almancada da iki kelimeyi birleştirip yeni bir kelime yaparız. Bakalım mı?",
  }, // NEW
  sort: {
    de: "Eine Katze heisst kedi, viele Katzen heissen kediler. Ein Buch heisst kitap, viele Bücher heissen kitaplar. Leg jede Karte auf den Stapel, der passt. Probier einfach!",
    tr: "Bir kedi, çok kedi: kediler. Bir kitap, çok kitap: kitaplar. Her kartı uyan yığına koy. Dene bakalım!",
  }, // NEW
  doSort: {
    de: "Zieh eine Karte auf -ler oder -lar. Oder klick zuerst die Karte, dann den Stapel.",
    tr: "Bir kartı -ler ya da -lar yığınına sürükle. Ya da önce karta, sonra yığına tıkla.",
  }, // NEW
  tryOther: (w: string, tried: string, other: string): Bi => ({
    de: `Hmm, ${w}${tried}? Sag es laut. Und jetzt ${w}${other}. Probier den anderen Stapel.`,
    tr: `Hmm, ${w}${tried} mi? Yüksek sesle söyle. Bir de ${w}${other} diye söyle. Öbür yığını dene.`,
  }), // NEW
  placed: (word: string): Bi => ({ de: `${word}!`, tr: `${word}!` }), // NEW
  claim: {
    de: "Jetzt kommen göz und çocuk. Das kann doch niemand wissen! Bei jedem Wort musst du einfach auswendig lernen, ob -ler oder -lar kommt.",
    tr: "Şimdi göz ve çocuk geldi. Bunu kimse bilemez! Her kelimenin -ler mi -lar mı aldığını ezberlemen lazım, o kadar.",
  }, // NEW
  question: {
    de: "Hab ich recht? Muss man alles auswendig lernen, oder gibt es ein Muster?",
    tr: "Haklı mıyım? Hepsini ezberlemek mi lazım, yoksa bir kalıp mı var?",
  }, // NEW
  byHeart: { de: "Alles auswendig lernen", tr: "Hepsini ezberlemek" }, // NEW
  pattern: { de: "Es gibt ein Muster", tr: "Bir kalıp var" }, // NEW
  gentleHeart: {
    de: "Hmm, schauen wir genau hin. Ich zeige dir bei jedem Wort den letzten Selbstlaut.",
    tr: "Hmm, dikkatle bakalım. Her kelimenin son ünlüsünü, yani son sesli harfini göstereyim.",
  }, // NEW
  afterHeart: {
    de: "Siehst du es? Bei -ler: e, i, ü. Bei -lar: a, u, u. Was meinst du jetzt?",
    tr: "Görüyor musun? -ler tarafında: e, i, ü. -lar tarafında: a, u, u. Şimdi ne dersin?",
  }, // NEW
  fixedMe: {
    de: "Du hast recht, ich habe mich vertan! Da ist ein Muster. Zeig es mir: Leg göz und çocuk auf ihren Stapel.",
    tr: "Haklısın, yanılmışım! Bir kalıp var. Bana göster: göz ile çocuk'u yığınlarına koy.",
  }, // NEW
  doNew: { de: "Leg göz und çocuk auf einen Stapel.", tr: "göz ile çocuk'u bir yığına koy." }, // NEW
  lookVowel: (w: string, v: string): Bi => ({
    de: `Hmm, schau auf den letzten Selbstlaut von ${w}: ${v}. Wo stehen die anderen mit ${v}?`,
    tr: `Hmm, ${w} kelimesinin son ünlüsüne bak: ${v}. ${v} olan öbür kelimeler nerede?`,
  }), // NEW
  bothNew: {
    de: "Gözler und çocuklar. Du hast es gewusst, ohne es auswendig zu lernen!",
    tr: "Gözler ve çocuklar. Ezberlemeden bildin!",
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
    de: "Beide haben 4 Buchstaben. Trotzdem heisst es kediler und okullar. An der Länge liegt es nicht.",
    tr: "İkisinde de 4 harf var. Yine de kediler ve okullar diyoruz. Uzunlukla ilgisi yok.",
  }, // NEW
  gentleC: {
    de: "Hmm, schau die ersten Buchstaben an: kedi, kitap und kuş fangen alle mit k an. Trotzdem kediler, aber kitaplar und kuşlar.",
    tr: "Hmm, ilk harflere bak: kedi, kitap ve kuş hepsi k ile başlıyor. Yine de kediler, ama kitaplar ve kuşlar.",
  }, // NEW
  right: {
    de: "Schnurr! Genau. Das Wort sagt es dir selbst: Sein letzter Selbstlaut entscheidet.",
    tr: "Mır mır! Bildin. Kelime sana kendisi söylüyor: Son ünlüsü karar veriyor.",
  }, // NEW
  compound: {
    de: "Jetzt Deutsch! Hier steckt man zwei Wörter zusammen, und es gibt ein neues. Zieh Apfel, Haus und Hand je auf ein Wort unten.",
    tr: "Şimdi Almanca! Almancada iki kelime birleşir ve yeni bir kelime çıkar. Apfel, Haus ve Hand kartlarını alttaki birer kelimenin üstüne sürükle.",
  }, // NEW
  doJoin: {
    de: "Zieh ein Wort von oben auf ein Wort unten. Oder klick zuerst oben, dann unten.",
    tr: "Üstteki bir kelimeyi alttaki bir kelimenin üstüne sürükle. Ya da önce üste, sonra alta tıkla.",
  }, // NEW
  joinOnto: (b: string): Bi => ({ de: `Wort ${b}, hier etwas davorstecken`, tr: `${b} kelimesi, önüne bir kelime tak` }), // NEW
  joinUnknown: (ab: string, b: string, btr: string): Bi => ({
    de: `${ab}! Dieses Wort kenne ich nicht, es ist wohl kein echtes. Aber du verstehst es sofort: Das letzte Wort sagt, was es ist, eine Art ${b}. Schau, wie lustig das aussieht!`,
    tr: `${ab}! Bu kelimeyi bilmiyorum, galiba gerçek bir kelime değil. Ama hemen anlarsın: Son kelime ne olduğunu söyler, bir çeşit ${b}, yani ${btr}. Bak ne komik görünüyor!`,
  }), // NEW
  real: {
    Apfelbaum: {
      de: "Apfelbaum! Das letzte Wort sagt, was es ist: ein Baum. Das erste sagt, was für einer: einer mit Äpfeln.",
      tr: "Apfelbaum! Son kelime ne olduğunu söyler: Baum, yani ağaç. İlk kelime ne tür olduğunu: elma ağacı.",
    }, // NEW
    Haustür: {
      de: "Haustür! Es ist eine Tür, und zwar die Tür vom Haus.",
      tr: "Haustür! Bu bir Tür, yani kapı. Hangi kapı? Evin kapısı.",
    }, // NEW
    Handschuh: {
      de: "Hihi, Handschuh: ein Schuh für die Hand! Lustig, aber so heisst er wirklich. Er wärmt im Winter deine Hand.",
      tr: "Hihi, Handschuh: el için ayakkabı! Komik ama Almancada eldivenin adı gerçekten bu.",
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
    de: "Wörter haben Muster, wie Zahlen. Wer das Muster findet, muss nicht alles auswendig lernen.",
    tr: "Kelimelerin de sayılar gibi kalıpları var. Kalıbı bulan her şeyi ezberlemek zorunda kalmaz.",
  }, // NEW
  useful: {
    de: "Das hilft dir wirklich: Mit einer Regel sagst du tausende türkische Wörter richtig, auch ganz neue. Und ein langes deutsches Wort liest du von hinten: Das letzte Stück sagt dir, was es ist.",
    tr: "Bu gerçekten işe yarar: Tek bir kuralla binlerce Türkçe kelimeyi doğru söylersin, yenilerini bile. Uzun bir Almanca kelimeyi de sondan okursun: Son parça ne olduğunu söyler.",
  }, // NEW
  moreBtn: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  moreOrPractice: {
    de: "Willst du noch ein Beispiel? Oder magst du gleich selber üben?",
    tr: "Bir örnek daha ister misin? Yoksa hemen kendin mi denemek istersin?",
  }, // NEW
  cardLabel: (w: string, de: string): Bi => ({ de: `Karte ${w}, auf Deutsch ${de}`, tr: `${w} kartı, Almancası ${de}` }), // NEW
  pile: (end: string): Bi => ({ de: `Stapel -${end}`, tr: `-${end} yığını` }), // NEW
  part: (w: string): Bi => ({ de: `Wort ${w}`, tr: `${w} kelimesi` }), // NEW

  // Extra examples
  locIntro: {
    de: "Noch ein Muster auf Türkisch. Wo bin ich? Im Haus heisst evde, in der Schule heisst okulda. Auch hier kommt -de oder -da. Leg die Karten auf ihren Stapel.",
    tr: "Türkçede bir kalıp daha. Neredeyim? Evde, okulda. Burada da -de ya da -da gelir. Kartları yığınlarına koy.",
  }, // NEW
  doLoc: { de: "Zieh jede Karte auf -de oder -da.", tr: "Her kartı -de ya da -da yığınına sürükle." }, // NEW
  locDone: {
    de: "Evde, okulda, gölde, ormanda. Die gleiche Regel wie bei -ler und -lar: Der letzte Selbstlaut entscheidet.",
    tr: "Evde, okulda, gölde, ormanda. -ler ve -lar ile aynı kural: Son ünlü karar verir.",
  }, // NEW
  inventIntro: {
    de: "Jetzt erfindest du deutsche Wörter. Leg zwei Karten auf die zwei Plätze. Ich male dir, was dabei herauskommt.",
    tr: "Şimdi sen Almanca kelime uyduruyorsun. İki kartı iki yere koy. Ne çıktığını sana çizeceğim.",
  }, // NEW
  doInvent: { de: "Zieh eine Karte auf das erste und eine auf das letzte Wort.", tr: "Bir kartı ilk kelimeye, birini son kelimeye sürükle." }, // NEW
  slotFirst: { de: "Erstes Wort", tr: "İlk kelime" }, // NEW
  slotLast: { de: "Letztes Wort", tr: "Son kelime" }, // NEW
  againBuild: { de: "Neues Wort bauen", tr: "Yeni kelime kur" }, // NEW
  inventAgain: { de: "Welches Wort baust du jetzt?", tr: "Şimdi hangi kelimeyi kuruyorsun?" }, // NEW

  // Practice
  pTrScene: (w: string, de: string): Bi => ({
    de: `Ein neues Wort: ${w}. Das heisst ${de}. Kommt -ler oder -lar?`,
    tr: `Yeni bir kelime: ${w}. Almancası ${de}. -ler mi gelir, -lar mı?`,
  }), // NEW
  pTrTry: (w: string): Bi => ({
    de: `Hmm, sag beides laut: ${w}ler, ${w}lar. Ich zeige dir den letzten Selbstlaut.`,
    tr: `Hmm, ikisini de yüksek sesle söyle: ${w}ler, ${w}lar. Sana son ünlüyü göstereyim.`,
  }), // NEW
  pShow: (w: string, v: string): Bi => ({ de: `Der letzte Selbstlaut von ${w} ist ${v}.`, tr: `${w} kelimesinin son ünlüsü ${v}.` }), // NEW
  showVowel: { de: "Letzten Selbstlaut zeigen", tr: "Son ünlüyü göster" }, // NEW
  pTrRight: (word: string, v: string): Bi => ({ de: `${word}! Der letzte Selbstlaut ist ${v}.`, tr: `${word}! Son ünlü ${v}.` }), // NEW
  pDeScene: (word: string): Bi => ({
    de: `Bau das Wort ${word}. Leg die Stücke der Reihe nach hin.`,
    tr: `${word} kelimesini kur. Parçaları sırayla yerleştir.`,
  }), // NEW
  pDeOrder: {
    de: "Hmm, lies das Wort langsam von vorne. Welches Stück kommt jetzt?",
    tr: "Hmm, kelimeyi baştan yavaşça oku. Şimdi hangi parça geliyor?",
  }, // NEW
  pDeAsk: (word: string): Bi => ({ de: `Was ist das, ${word}? Eine Art ...`, tr: `${word} nedir? Bir çeşit ...` }), // NEW
  pDeRight: (word: string, last: string, gloss: string): Bi => ({
    de: `Genau! ${word} ist eine Art ${last}. Das letzte Stück sagt es.`,
    tr: `Bildin! ${word} bir çeşit ${last}, yani ${gloss}. Son parça söylüyor.`,
  }), // NEW
  pDeTry: (last: string): Bi => ({ de: `Hmm, lies von hinten. Das letzte Stück ist ${last}.`, tr: `Hmm, sondan oku. Son parça ${last}.` }), // NEW
  slot: (n: number): Bi => ({ de: `Platz ${n}`, tr: `${n}. yer` }), // NEW
  pMore: {
    de: "Willst du nochmal mit neuen Wörtern? Oder steiler?",
    tr: "Yeni kelimelerle bir daha ister misin? Yoksa daha zor mu?",
  }, // NEW
};
