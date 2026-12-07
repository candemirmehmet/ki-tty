// Story "fractions": one whole, cut fairly. Every line here is NEW: a draft without a native-speaker
// review (ADR-0015). KIT lines (start, back, again, steeper) come from the kit.
import type { Bi } from "../../kit/index.ts";

const DE_NUM = ["null", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"]; // NEW
const DE_DEN: Readonly<Record<number, string>> = { 3: "Drittel", 4: "Viertel", 6: "Sechstel", 8: "Achtel", 12: "Zwölftel" }; // NEW
const TR_NUM = ["sıfır", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz", "on", "on bir", "on iki"]; // NEW
const TR_LOC: Readonly<Record<number, string>> = { 2: "ikide", 3: "üçte", 4: "dörtte", 6: "altıda", 8: "sekizde", 12: "on ikide" }; // NEW

/** A fraction as it is said: "zwei Drittel", "üçte iki". */
export function frac(n: number, d: number): Bi {
  const de = d === 2 ? (n === 1 ? "ein Halb" : `${DE_NUM[n] ?? n} Halbe`) : `${DE_NUM[n] ?? n} ${DE_DEN[d] ?? `${d}tel`}`;
  return { de, tr: `${TR_LOC[d] ?? `${d} parçada`} ${TR_NUM[n] ?? n}` }; // NEW
}
const cap = (s: string): string => s.charAt(0).toLocaleUpperCase() + s.slice(1);

export const T = {
  title: { de: "Pizza für alle: Halbe und Viertel", tr: "Herkese pizza: yarımlar ve çeyrekler" }, // NEW
  intro: {
    de: "Miau! Heute ist Pizzaabend. Papa bringt eine grosse Pizza, und sie soll gerecht geteilt werden. Hilfst du mir mit dem Messer?",
    tr: "Miyav! Bugün pizza akşamı. Baba kocaman bir pizza getirdi ve onu adil paylaşmalıyız. Bıçakla bana yardım eder misin?",
  }, // NEW
  halvesScene: {
    de: "Zuerst essen nur Papa und du. Schneide die Pizza für 2. Leg das Messer dorthin, wo du schneiden willst.",
    tr: "Önce sadece baba ve sen yiyeceksiniz. Pizzayı 2 kişi için kes. Bıçağı kesmek istediğin yere koy.",
  }, // NEW
  doCut: {
    de: "Zieh das Messer auf eine Schnittlinie. Oder klick zuerst das Messer, dann die Linie.",
    tr: "Bıçağı bir kesme çizgisine sürükle. Ya da önce bıçağa, sonra çizgiye tıkla.",
  }, // NEW
  unfair: {
    de: "Hmm, schau: Dann wäre ein Stück viel grösser als das andere. Gerecht heisst, alle Stücke sind gleich gross. Probier eine andere Linie.",
    tr: "Hmm, bak: O zaman bir parça ötekinden çok daha büyük olur. Adil demek, bütün parçalar eşit demek. Başka bir çizgi dene.",
  }, // NEW
  halvesDone: {
    de: "Zwei gleiche Stücke! Jedes ist eine Hälfte. Man schreibt 1 über 2: 1 Teil von 2 Teilen.",
    tr: "İki eşit parça! Her biri bir yarım. Bunu 1 bölü 2 diye yazarız, ikide bir diye okuruz: 2 parçadan 1 parça.",
  }, // NEW
  quartersScene: {
    de: "Ding dong! Mama und Oma kommen auch. Jetzt sind wir 4. Papa holt eine zweite Pizza, genau gleich gross. Schneide sie für 4.",
    tr: "Ding dong! Anne ve babaanne de geldi. Şimdi 4 kişiyiz. Baba ikinci bir pizza getirdi, tıpatıp aynı büyüklükte. Onu 4 kişi için kes.",
  }, // NEW
  oneCut: {
    de: "Ein Schnitt gibt erst 2 Stücke. Wir brauchen 4. Noch ein Schnitt!",
    tr: "Bir kesik sadece 2 parça yapar. Bize 4 lazım. Bir kesik daha!",
  }, // NEW
  quartersDone: {
    de: "Vier gleiche Stücke! Jedes ist ein Viertel: 1 Teil von 4 Teilen. Man schreibt 1 über 4.",
    tr: "Dört eşit parça! Her biri bir çeyrek: 4 parçadan 1 parça. 1 bölü 4 diye yazarız, dörtte bir diye okuruz.",
  }, // NEW
  claim: {
    de: "Oh, das weiss ich schon: Ein Viertel ist grösser als eine Hälfte. Denn 4 ist grösser als 2!",
    tr: "Aa, bunu biliyorum: Çeyrek, yarımdan büyüktür. Çünkü 4, 2'den büyük!",
  }, // NEW
  question: {
    de: "Hab ich recht? Leg ein Viertel auf die Hälfte und schau. Was ist grösser?",
    tr: "Haklı mıyım? Bir çeyreği yarımın üstüne koy ve bak. Hangisi daha büyük?",
  }, // NEW
  doLay: {
    de: "Zieh ein Viertel auf die Hälfte. Oder klick zuerst das Viertel, dann die Hälfte.",
    tr: "Bir çeyreği yarımın üstüne sürükle. Ya da önce çeyreğe, sonra yarıma tıkla.",
  }, // NEW
  laid: {
    de: "Schau genau hin: Wie viel von der Hälfte deckt das Viertel zu?",
    tr: "Dikkatlice bak: Çeyrek, yarımın ne kadarını örtüyor?",
  }, // NEW
  pickHalf: { de: "Die Hälfte ist grösser", tr: "Yarım daha büyük" }, // NEW
  pickQuarter: { de: "Das Viertel ist grösser", tr: "Çeyrek daha büyük" }, // NEW
  gentleDecide: {
    de: "Hmm, schauen wir zusammen. Ich lege ein Viertel auf die Hälfte.",
    tr: "Hmm, birlikte bakalım. Bir çeyreği yarımın üstüne koyuyorum.",
  }, // NEW
  lookLaid: {
    de: "Das Viertel deckt nur einen Teil der Hälfte zu. Daneben ist noch Pizza frei. Was meinst du jetzt?",
    tr: "Çeyrek, yarımın sadece bir kısmını örtüyor. Yanında hâlâ açıkta pizza var. Şimdi ne dersin?",
  }, // NEW
  fixedMe: {
    de: "Du hast recht, ich habe mich vertan! Die Hälfte ist grösser als das Viertel.",
    tr: "Haklısın, yanılmışım! Yarım, çeyrekten daha büyük.",
  }, // NEW
  whyA: {
    de: "Beide Pizzas sind gleich gross. In mehr Teile geschnitten, wird jedes Teil kleiner.",
    tr: "İki pizza da aynı büyüklükte. Daha çok parçaya kesilince her parça küçülür.",
  }, // NEW
  whyB: { de: "Weil 2 kleiner ist als 4. Die kleinere Zahl gewinnt immer.", tr: "Çünkü 2, 4'ten küçük. Küçük sayı hep kazanır." }, // NEW
  whyC: { de: "Weil das Viertel spitz ist und die Hälfte rund.", tr: "Çünkü çeyrek sivri, yarım ise yuvarlak." }, // NEW
  gentleB: {
    de: "Hmm, bei 2 Äpfeln und 4 Äpfeln gewinnt die kleinere Zahl nicht. Hier sagt die Zahl unten, in wie viele Teile die Pizza geschnitten ist. Zählen wir: zuerst die Hälften, dann die Viertel.",
    tr: "Hmm, 2 elma ile 4 elmada küçük sayı kazanmaz. Burada alttaki sayı, pizzanın kaç parçaya kesildiğini söyler. Sayalım: önce yarımları, sonra çeyrekleri.",
  }, // NEW
  gentleBEnd: {
    de: "2 Teile oder 4 Teile aus einer gleich grossen Pizza. Mehr Teile heisst kleinere Teile.",
    tr: "Aynı büyüklükte pizzadan 2 parça ya da 4 parça. Parça çoğaldıkça parçalar küçülür.",
  }, // NEW
  gentleC: {
    de: "Hmm, die Form entscheidet nicht. Schau: Ich lege noch ein Viertel dazu. Erst zwei Viertel füllen die Hälfte.",
    tr: "Hmm, şekil karar vermez. Bak: Bir çeyrek daha koyuyorum. Yarımı ancak iki çeyrek dolduruyor.",
  }, // NEW
  gentleCEnd: {
    de: "Also ist ein Viertel nur ein Teil der Hälfte. Ich nehme es wieder weg.",
    tr: "Yani bir çeyrek, yarımın sadece bir kısmı. Onu geri alıyorum.",
  }, // NEW
  right: {
    de: "Schnurr! Genau! Die Pizza bleibt gleich gross. Für 4 geschnitten, wird jedes Stück kleiner als für 2.",
    tr: "Mır mır! Bildin! Pizza aynı kalıyor. 4 kişiye kesince her parça, 2 kişiye kesince olandan küçük olur.",
  }, // NEW
  equalScene: {
    de: "Jetzt leg noch ein zweites Viertel auf die Hälfte. Was passiert?",
    tr: "Şimdi yarımın üstüne ikinci bir çeyrek koy. Ne olacak?",
  }, // NEW
  equalDone: {
    de: "Genau zugedeckt! 2 Viertel sind gleich viel wie 1 Hälfte. Man schreibt: 2 über 4 ist gleich 1 über 2.",
    tr: "Tam örttü! 2 çeyrek, 1 yarım kadar eder. Şöyle yazarız: 2 bölü 4 eşittir 1 bölü 2.",
  }, // NEW
  idea: {
    de: "Ein Bruch ist ein gerechter Teil von einem Ganzen: je mehr Teile, desto kleiner jedes Teil, und verschiedene Schnitte können gleich viel sein.",
    tr: "Kesir, bir bütünün adil bir parçasıdır: parça çoğaldıkça her parça küçülür ve farklı kesimler aynı miktar olabilir.",
  }, // NEW
  useful: {
    de: "Das brauchst du jeden Tag: beim gerechten Teilen, beim Backen mit einem halben Liter Milch, und bei der Uhr. Eine Viertelstunde sind 15 Minuten.",
    tr: "Bunu her gün kullanırsın: adil paylaşırken, yarım litre sütle kek yaparken ve saatte. Çeyrek saat 15 dakikadır.",
  }, // NEW
  moreBtn: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  moreOrPractice: {
    de: "Willst du noch ein Beispiel? Oder magst du gleich selber üben?",
    tr: "Bir örnek daha ister misin? Yoksa hemen kendin mi denemek istersin?",
  }, // NEW
  knife: { de: "Messer", tr: "Bıçak" }, // NEW
  cutMid: { de: "Schnittlinie durch die Mitte, von oben nach unten", tr: "Ortadan, yukarıdan aşağı kesme çizgisi" }, // NEW
  cutSide: { de: "Schnittlinie neben der Mitte", tr: "Ortanın yanında kesme çizgisi" }, // NEW
  cutAcross: { de: "Schnittlinie durch die Mitte, von links nach rechts", tr: "Ortadan, soldan sağa kesme çizgisi" }, // NEW
  pizzaCut: (n: number): Bi => (n === 1 ? { de: "Eine ganze Pizza", tr: "Bütün bir pizza" } : { de: `Pizza in ${n} gleichen Stücken`, tr: `${n} eşit parçaya kesilmiş pizza` }), // NEW
  firstPizza: { de: "Die erste Pizza, in Hälften", tr: "Yarımlara kesilmiş ilk pizza" }, // NEW
  halfSpot: { de: "Eine Hälfte der ersten Pizza", tr: "İlk pizzanın bir yarısı" }, // NEW
  halfWith: (n: number): Bi => ({ de: `Eine Hälfte, darauf liegen ${n} Viertel`, tr: `Bir yarım, üstünde ${n} çeyrek var` }), // NEW
  quarterPiece: { de: "Ein Viertel der zweiten Pizza", tr: "İkinci pizzanın bir çeyreği" }, // NEW
  half: { de: "Hälfte", tr: "Yarım" }, // NEW
  quarter: { de: "Viertel", tr: "Çeyrek" }, // NEW
  taken: { de: "Hmm, das passt jetzt nicht hierhin. Hör mir kurz zu.", tr: "Hmm, şimdi buraya olmaz. Beni bir dinle." }, // NEW
  waiting: { de: "Papa und du", tr: "Baba ve sen" }, // NEW
  four: { de: "Papa, Mama, Oma und du", tr: "Baba, anne, babaanne ve sen" }, // NEW
  segment: (i: number, d: number): Bi => ({ de: `Teil ${i} von ${d}`, tr: `${d} parçadan ${i}. parça` }), // NEW
  cap: (b: Bi): Bi => ({ de: cap(b.de), tr: cap(b.tr) }), // NEW

  ex: {
    choco: {
      intro: {
        de: "Papa hat eine Tafel Schokolade mit 12 Stücken. Du darfst wählen: ein Drittel oder ein Viertel der Tafel. Was ist mehr? Klick auf jede Tafel, dann teilen wir.",
        tr: "Babanın 12 parçalık bir tablet çikolatası var. Seçim senin: çikolatanın üçte biri mi, dörtte biri mi? Hangisi daha çok? Her çikolataya tıkla, birlikte bölelim.",
      }, // NEW
      third: { de: "In 3 gleiche Teile. Zählen wir ein Drittel.", tr: "3 eşit parçaya. Üçte birini sayalım." }, // NEW
      thirdIs: { de: "Ein Drittel sind 4 Stücke.", tr: "Üçte bir, 4 parça." }, // NEW
      quarter: { de: "In 4 gleiche Teile. Zählen wir ein Viertel.", tr: "4 eşit parçaya. Dörtte birini sayalım." }, // NEW
      quarterIs: { de: "Ein Viertel sind 3 Stücke.", tr: "Dörtte bir, 3 parça." }, // NEW
      ask: { de: "Was nimmst du, wenn du mehr willst: ein Drittel oder ein Viertel?", tr: "Daha çok istiyorsan hangisini alırsın: üçte bir mi, dörtte bir mi?" }, // NEW
      pickThird: { de: "Ein Drittel", tr: "Üçte bir" }, // NEW
      pickQuarter: { de: "Ein Viertel", tr: "Dörtte bir" }, // NEW
      right: {
        de: "Schnurr! Ein Drittel sind 4 Stücke, ein Viertel nur 3. Weniger Teile, grössere Teile, wie bei der Pizza.",
        tr: "Mır mır! Üçte bir 4 parça, dörtte bir sadece 3. Parça azaldıkça parçalar büyür, tıpkı pizzadaki gibi.",
      }, // NEW
      gentle: { de: "Hmm, zählen wir nochmal beide. Zuerst ein Drittel, dann ein Viertel.", tr: "Hmm, ikisini de tekrar sayalım. Önce üçte bir, sonra dörtte bir." }, // NEW
      gentleEnd: { de: "4 Stücke oder 3 Stücke. Was ist mehr?", tr: "4 parça mı, 3 parça mı? Hangisi daha çok?" }, // NEW
      barThird: { de: "Tafel für Drittel. Klick zum Teilen und Zählen.", tr: "Üçe bölünecek çikolata. Bölmek ve saymak için tıkla." }, // NEW
      barQuarter: { de: "Tafel für Viertel. Klick zum Teilen und Zählen.", tr: "Dörde bölünecek çikolata. Bölmek ve saymak için tıkla." }, // NEW
    },
    juice: {
      intro: {
        de: "Mama backt einen Kuchen. Sie braucht den Krug drei Viertel voll mit Saft. Der Krug hat 4 Striche. Giess ein Glas nach dem anderen hinein und sag «Genug», wenn es stimmt.",
        tr: "Anne kek yapıyor. Sürahinin dörtte üçü dolu meyve suyu lazım. Sürahide 4 çizgi var. Bardakları teker teker dök ve doğru olunca «Yeter» de.",
      }, // NEW
      doPour: { de: "Zieh ein Glas auf den Krug. Oder klick auf ein Glas.", tr: "Bir bardağı sürahiye sürükle. Ya da bir bardağa tıkla." }, // NEW
      enough: { de: "Genug", tr: "Yeter" }, // NEW
      less: { de: "Hmm, zählen wir die vollen Teile zusammen.", tr: "Hmm, dolu parçaları birlikte sayalım." }, // NEW
      lessEnd: { de: "Mama möchte 3 von 4 Teilen. Noch ein Glas!", tr: "Anne 4 parçadan 3'ünü istiyor. Bir bardak daha!" }, // NEW
      over: {
        de: "Oh, jetzt sind es vier Viertel: der ganze Krug, ein Ganzes! Das ist mehr, als Mama braucht. Ich giesse ein Glas zurück.",
        tr: "Aa, şimdi dörtte dört: bütün sürahi, bir bütün! Bu, annenin istediğinden fazla. Bir bardağı geri döküyorum.",
      }, // NEW
      right: {
        de: "Schnurr! 3 von 4 Teilen sind voll: drei Viertel. Ein Viertel bleibt leer. Mama kann backen!",
        tr: "Mır mır! 4 parçadan 3'ü dolu: dörtte üç. Dörtte biri boş kalıyor. Anne kek yapabilir!",
      }, // NEW
      glass: { de: "Ein Glas Saft, ein Viertel Krug", tr: "Bir bardak meyve suyu, sürahinin dörtte biri" }, // NEW
      jug: (n: number): Bi => ({ de: `Krug mit 4 Strichen, ${n} Teile voll`, tr: `4 çizgili sürahi, ${n} parçası dolu` }), // NEW
    },
  },

  // Practice
  pCompare: (fa: Bi, fc: Bi): Bi => ({
    de: `Zwei gleich lange Streifen Kuchen. Mach oben ${fa.de} und unten ${fc.de}. Klick auf die Teile.`,
    tr: `Aynı uzunlukta iki şerit kek. Üstte ${fa.tr}, altta ${fc.tr} yap. Parçalara tıkla.`,
  }), // NEW
  pAsk: { de: "Wo ist mehr Kuchen: oben, unten, oder ist es gleich viel?", tr: "Nerede daha çok kek var: üstte mi, altta mı, yoksa ikisi aynı mı?" }, // NEW
  pTop: { de: "Oben mehr", tr: "Üstte daha çok" }, // NEW
  pBottom: { de: "Unten mehr", tr: "Altta daha çok" }, // NEW
  pSame: { de: "Gleich viel", tr: "İkisi aynı" }, // NEW
  pRight: (fa: Bi, fc: Bi, rel: "top" | "bottom" | "same"): Bi => ({
    de: `Genau! Oben ${fa.de}, unten ${fc.de}. ${rel === "top" ? "Oben ist mehr." : rel === "bottom" ? "Unten ist mehr." : "Es ist gleich viel."}`,
    tr: `Bildin! Üstte ${fa.tr}, altta ${fc.tr}. ${rel === "top" ? "Üstte daha çok." : rel === "bottom" ? "Altta daha çok." : "İkisi aynı miktar."}`,
  }), // NEW
  pGentle: {
    de: "Hmm, schau, wo die Farbe aufhört. Ich zeichne eine Linie. Beide Streifen sind gleich lang.",
    tr: "Hmm, rengin nerede bittiğine bak. Bir çizgi çiziyorum. İki şerit de aynı uzunlukta.",
  }, // NEW
  pEqual: (fa: Bi, d: number): Bi => ({
    de: `Oben sind ${fa.de}. Der untere Streifen ist in ${d} Teile geschnitten. Färbe unten gleich viel wie oben.`,
    tr: `Üstte ${fa.tr} var. Alttaki şerit ${d} parçaya kesilmiş. Altta, üstteki kadarını boya.`,
  }), // NEW
  pEqualRight: (fa: Bi, fc: Bi): Bi => ({
    de: `Genau gleich viel! ${cap(fc.de)} ist gleich viel wie ${fa.de}. Verschiedene Schnitte, gleich viel Kuchen.`,
    tr: `Tam aynı! ${cap(fc.tr)}, ${fa.tr} ile aynı miktar. Farklı kesimler, aynı miktarda kek.`,
  }), // NEW
  pEqualHint: { de: "Die Linie zeigt, wo oben die Farbe aufhört.", tr: "Çizgi, üstte rengin nerede bittiğini gösteriyor." }, // NEW
  pMore: { de: "Willst du nochmal mit neuen Zahlen? Oder steiler?", tr: "Yeni sayılarla bir daha ister misin? Yoksa daha zor mu?" }, // NEW
  top: { de: "Oben", tr: "Üstte" }, // NEW
  bottom: { de: "Unten", tr: "Altta" }, // NEW
};
