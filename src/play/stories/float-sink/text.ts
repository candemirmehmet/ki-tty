// Story "float-sink": guess, test, find the rule. Whether a thing floats depends on how heavy it is
// for its size, not on big or heavy alone. Every line here is NEW: a draft without a native-speaker review.
import type { Bi } from "../../kit/index.ts";
import type { ThingId } from "./art.tsx";

/** German subject at the start of a sentence ("Der Korken") and its Turkish name. */
interface Name {
  readonly de: string;
  readonly tr: string;
}
const low = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);

export const NAMES: Readonly<Record<ThingId, Name>> = {
  cork: { de: "Der Korken", tr: "Mantar" }, // NEW
  coin: { de: "Die Münze", tr: "Bozuk para" }, // NEW
  apple: { de: "Der Apfel", tr: "Elma" }, // NEW
  log: { de: "Der Holzstamm", tr: "Kütük" }, // NEW
  stone: { de: "Der Stein", tr: "Taş" }, // NEW
  clay: { de: "Die Knetkugel", tr: "Hamur topu" }, // NEW
  boat: { de: "Das Knetboot", tr: "Hamur tekne" }, // NEW
  boatFull: { de: "Das volle Knetboot", tr: "Dolu hamur tekne" }, // NEW
  leaf: { de: "Das Blatt", tr: "Yaprak" }, // NEW
  duck: { de: "Die Gummiente", tr: "Lastik ördek" }, // NEW
  sponge: { de: "Der Schwamm", tr: "Sünger" }, // NEW
  ice: { de: "Der Eiswürfel", tr: "Buz küpü" }, // NEW
  key: { de: "Der Schlüssel", tr: "Anahtar" }, // NEW
  spoon: { de: "Der Löffel", tr: "Kaşık" }, // NEW
  marble: { de: "Die Murmel", tr: "Bilye" }, // NEW
  pencil: { de: "Der Bleistift", tr: "Kurşun kalem" }, // NEW
  ball: { de: "Der Wasserball", tr: "Deniz topu" }, // NEW
  melon: { de: "Die Wassermelone", tr: "Karpuz" }, // NEW
  brick: { de: "Der Ziegelstein", tr: "Tuğla" }, // NEW
  orange: { de: "Die Orange mit Schale", tr: "Kabuklu portakal" }, // NEW
  orangePeeled: { de: "Die geschälte Orange", tr: "Soyulmuş portakal" }, // NEW
  bottleEmpty: { de: "Die leere Flasche", tr: "Boş şişe" }, // NEW
  bottleFull: { de: "Die volle Flasche", tr: "Dolu şişe" }, // NEW
};

export const nameOf = (id: ThingId): Bi => ({ de: NAMES[id].de.replace(/^(Der|Die|Das) /, ""), tr: NAMES[id].tr });

export const T = {
  title: { de: "Schwimmt es oder sinkt es?", tr: "Yüzer mi, batar mı?" }, // NEW
  intro: {
    de: "Miau! Mama hat die Badewanne gefüllt. Ich habe Sachen aus dem Haus geholt: einen Korken, eine Münze, einen Apfel, einen grossen Holzstamm, einen kleinen Stein und eine Knetkugel. Was schwimmt, was sinkt?",
    tr: "Miyav! Anne küveti doldurdu. Evden bir şeyler topladım: bir mantar, bir bozuk para, bir elma, büyük bir kütük, küçük bir taş ve bir hamur topu. Hangisi yüzer, hangisi batar?",
  }, // NEW
  claim: {
    de: "Ich kenne die Regel schon! Grosse Dinge sinken, kleine Dinge schwimmen. Ganz einfach!",
    tr: "Ben kuralı biliyorum! Büyük şeyler batar, küçük şeyler yüzer. Çok kolay!",
  }, // NEW
  doGuess: {
    de: "Rate zuerst: Schwimmt es oder sinkt es? Dann wirf es ins Wasser. Zieh es in die Wanne oder klick darauf.",
    tr: "Önce tahmin et: Yüzer mi, batar mı? Sonra suya at. Küvete sürükle ya da üstüne tıkla.",
  }, // NEW
  doGuessShort: { de: "Zuerst raten, dann ins Wasser werfen.", tr: "Önce tahmin et, sonra suya at." }, // NEW
  float: { de: "schwimmt", tr: "yüzer" }, // NEW
  sink: { de: "sinkt", tr: "batar" }, // NEW
  guessFirst: { de: "Rate zuerst, dann testen wir.", tr: "Önce tahmin et, sonra deneriz." }, // NEW
  tipNow: (g: "float" | "sink"): Bi =>
    g === "float"
      ? { de: "Dein Tipp: schwimmt. Jetzt ins Wasser damit!", tr: "Tahminin: yüzer. Şimdi suya at!" }
      : { de: "Dein Tipp: sinkt. Jetzt ins Wasser damit!", tr: "Tahminin: batar. Şimdi suya at!" }, // NEW
  floats: (id: ThingId): Bi => ({ de: `${NAMES[id].de} schwimmt.`, tr: `${NAMES[id].tr} yüzüyor.` }), // NEW
  sinks: (id: ThingId): Bi => ({ de: `${NAMES[id].de} sinkt.`, tr: `${NAMES[id].tr} batıyor.` }), // NEW
  logHuh: { de: "Oh! So gross, und er schwimmt?", tr: "Aa! Bu kadar büyük, ama yüzüyor mu?" }, // NEW
  stoneHuh: { de: "Hmm, so klein, und er sinkt?", tr: "Hmm, bu kadar küçük, ama batıyor mu?" }, // NEW
  thing: { de: "Ding", tr: "Nesne" }, // NEW
  yourTip: { de: "Dein Tipp", tr: "Tahminin" }, // NEW
  yourPlace: { de: "Dein Platz", tr: "Senin yerin" }, // NEW
  inWater: { de: "Im Wasser", tr: "Suda" }, // NEW
  tub: { de: "Badewanne. Leg etwas hinein.", tr: "Küvet. İçine bir şey bırak." }, // NEW
  guessBtn: (id: ThingId, g: "float" | "sink"): Bi => ({
    de: `${NAMES[id].de}: ${g === "float" ? "schwimmt" : "sinkt"}`,
    tr: `${NAMES[id].tr}: ${g === "float" ? "yüzer" : "batar"}`,
  }), // NEW

  // Decide: KI-tty's rule
  decideQ: {
    de: "Alles getestet! Schau die Tabelle an. Passt meine Regel zu allem? Grosse Dinge sinken, kleine schwimmen.",
    tr: "Hepsini denedik! Tabloya bak. Kuralım hepsine uyuyor mu? Büyük şeyler batar, küçükler yüzer.",
  }, // NEW
  fits: { de: "Passt", tr: "Uyuyor" }, // NEW
  fitsNot: { de: "Passt nicht", tr: "Uymuyor" }, // NEW
  gentleFits: {
    de: "Hmm, schauen wir zwei Zeilen genau an.",
    tr: "Hmm, iki satıra dikkatlice bakalım.",
  }, // NEW
  logLook: { de: "Der Holzstamm ist gross. Und er schwimmt.", tr: "Kütük büyük. Ama yüzüyor." }, // NEW
  stoneLook: { de: "Der Stein ist klein. Und er sinkt.", tr: "Taş küçük. Ama batıyor." }, // NEW
  askAgain: { de: "Passt meine Regel jetzt noch? Was meinst du?", tr: "Kuralım hâlâ uyuyor mu? Ne dersin?" }, // NEW
  fixedMe: {
    de: "Du hast recht, ich habe mich vertan! Der grosse Stamm schwimmt, und der kleine Stein sinkt. Die Grösse allein entscheidet nicht.",
    tr: "Haklısın, yanılmışım! Büyük kütük yüzüyor, küçük taş batıyor. Tek başına büyüklük karar vermiyor.",
  }, // NEW

  // The clay surprise
  clayIntro: {
    de: "Jetzt ein Trick. Die Knetkugel ist gesunken. Drück die gleiche Knete flach zu einem Boot!",
    tr: "Şimdi bir numara. Hamur topu battı. Aynı hamuru bastırıp tekne yap!",
  }, // NEW
  pressBtn: { de: "Zum Boot drücken", tr: "Tekne yap" }, // NEW
  pressed: {
    de: "Ein Boot aus der gleichen Knete! Rate: Schwimmt es oder sinkt es? Dann ins Wasser damit.",
    tr: "Aynı hamurdan bir tekne! Tahmin et: Yüzer mi, batar mı? Sonra suya at.",
  }, // NEW
  clayFloats: {
    de: "Es schwimmt! Die gleiche Knete: Als Kugel sinkt sie, als Boot schwimmt sie.",
    tr: "Yüzüyor! Aynı hamur: Top olunca batıyor, tekne olunca yüzüyor.",
  }, // NEW
  whyA: {
    de: "Das Boot ist gleich schwer, aber viel grösser und voller Luft. Für seine Grösse ist es jetzt leicht.",
    tr: "Tekne aynı ağırlıkta, ama çok daha büyük ve içi hava dolu. Büyüklüğüne göre artık hafif.",
  }, // NEW
  whyB: { de: "Beim Drücken ist die Knete leichter geworden.", tr: "Bastırınca hamur hafifledi." }, // NEW
  whyC: { de: "Boote schwimmen immer, egal was.", tr: "Tekneler her zaman yüzer." }, // NEW
  gentleB: {
    de: "Hmm, zählen wir die Knetstücke. Zuerst in der Kugel, dann im Boot.",
    tr: "Hmm, hamur parçalarını sayalım. Önce topta, sonra teknede.",
  }, // NEW
  sameLumps: {
    de: "Beide Male 5 Stücke. Nichts ging weg. Das Boot ist gleich schwer wie die Kugel.",
    tr: "İkisinde de 5 parça. Hiçbir şey eksilmedi. Tekne, top kadar ağır.",
  }, // NEW
  gentleC: {
    de: "Hmm, schau, was passiert, wenn Wasser ins Boot läuft.",
    tr: "Hmm, bak, tekneye su girince ne oluyor.",
  }, // NEW
  floodSinks: {
    de: "Voll Wasser sinkt es! Das Boot schwimmt nur, solange Luft drin ist.",
    tr: "Su dolunca batıyor! Tekne ancak içinde hava varken yüzüyor.",
  }, // NEW
  ball: { de: "Kugel", tr: "Top" }, // NEW
  boatWord: { de: "Boot", tr: "Tekne" }, // NEW
  lumps: (what: Bi): Bi => ({ de: `${what.de}: 5 Knetstücke`, tr: `${what.tr}: 5 hamur parçası` }), // NEW
  right: {
    de: "Schnurr! Genau! Gleich schwer, aber viel mehr Platz im Wasser. Darauf kommt es an.",
    tr: "Mır mır! Bildin! Aynı ağırlık, ama suda çok daha fazla yer kaplıyor. Önemli olan bu.",
  }, // NEW

  // The idea and what it is good for
  idea: {
    de: "Die Regel: Ob etwas schwimmt, hängt davon ab, wie schwer es für seine Grösse ist. Nicht von gross oder schwer allein.",
    tr: "Kural şu: Bir şeyin yüzüp yüzmemesi, büyüklüğüne göre ne kadar ağır olduğuna bağlı. Tek başına büyüklüğe ya da ağırlığa değil.",
  }, // NEW
  ideaShort: { de: "Schwer für seine Grösse: sinkt. Leicht für seine Grösse: schwimmt.", tr: "Büyüklüğüne göre ağır: batar. Büyüklüğüne göre hafif: yüzer." }, // NEW
  useful: {
    de: "Darum schwimmen riesige Schiffe aus Stahl: Innen sind sie voller Luft. Und eine Schwimmweste macht dich für deine Grösse leichter. Raten, testen, die Regel finden: So arbeitet die Wissenschaft.",
    tr: "Bu yüzden çelikten dev gemiler yüzer: İçleri hava doludur. Can yeleği de seni büyüklüğüne göre hafifletir. Tahmin et, dene, kuralı bul: Bilim böyle çalışır.",
  }, // NEW
  ship: { de: "Ein grosses Schiff aus Stahl schwimmt", tr: "Çelikten büyük bir gemi yüzüyor" }, // NEW
  moreBtn: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  moreOrPractice: {
    de: "Willst du noch ein Beispiel? Oder magst du gleich selber forschen?",
    tr: "Bir örnek daha ister misin? Yoksa hemen kendin mi araştırmak istersin?",
  }, // NEW

  // Two shorter worked examples
  ex: {
    orange: {
      intro: {
        de: "Papa bringt eine Orange. Einmal mit Schale, einmal geschält. Rate zuerst!",
        tr: "Baba bir portakal getirdi. Biri kabuklu, biri soyulmuş. Önce tahmin et!",
      }, // NEW
      done: {
        de: "Mit Schale schwimmt sie, geschält sinkt sie! Die Schale ist voller winziger Luftbläschen, wie eine Schwimmweste.",
        tr: "Kabuklu yüzüyor, soyulmuş batıyor! Kabuk minicik hava kabarcıklarıyla dolu, tıpkı bir can yeleği gibi.",
      }, // NEW
    },
    bottle: {
      intro: {
        de: "Mama hat eine leere Glasflasche mit Deckel. Und die gleiche Flasche voll Wasser. Rate zuerst!",
        tr: "Annenin kapaklı boş bir cam şişesi var. Bir de aynı şişe, su dolu. Önce tahmin et!",
      }, // NEW
      done: {
        de: "Leer schwimmt sie, voll sinkt sie. Gleiche Flasche, gleiche Grösse: Voll Wasser ist sie für ihre Grösse viel schwerer.",
        tr: "Boşken yüzüyor, doluyken batıyor. Aynı şişe, aynı büyüklük: Su dolunca büyüklüğüne göre çok daha ağır.",
      }, // NEW
    },
  },

  // Practice
  pIntro: {
    de: "Neue Sachen! Rate zuerst bei allen: Schwimmt es oder sinkt es? Dann teste eins nach dem anderen.",
    tr: "Yeni şeyler! Önce hepsi için tahmin et: Yüzer mi, batar mı? Sonra tek tek dene.",
  }, // NEW
  pTest: { de: "Alles geraten. Jetzt teste! Wirf jedes Ding in die Wanne.", tr: "Hepsini tahmin ettin. Şimdi dene! Her birini küvete at." }, // NEW
  pSame: {
    de: "Alles getestet. Das Wasser zeigt das Gleiche wie deine Tipps.",
    tr: "Hepsi denendi. Su, tahminlerinle aynı şeyi gösteriyor.",
  }, // NEW
  pSurprise: (id: ThingId): Bi => ({
    de: `Alles getestet. Bei ${low(NAMES[id].de).replace(/^der /, "dem ").replace(/^die /, "der ").replace(/^das /, "dem ")} zeigt das Wasser etwas anderes als dein Tipp. Genau aus solchen Überraschungen lernen Forscher.`,
    tr: `Hepsi denendi. ${NAMES[id].tr} için su, tahmininden farklı bir şey gösterdi. Araştırmacılar tam da böyle sürprizlerden öğrenir.`,
  }), // NEW
  pMore: { de: "Noch eine Runde mit neuen Sachen? Oder steiler?", tr: "Yeni şeylerle bir tur daha mı? Yoksa daha zor mu?" }, // NEW

  // Steep practice: order three things, then pick the rule that fits all
  sIntro: {
    de: "Steiler! Ordne die drei Dinge: Was schwimmt oben, was schwimmt tief, was sinkt? Leg jedes auf einen Platz.",
    tr: "Daha zor! Üç şeyi sırala: Hangisi üstte yüzer, hangisi derinde yüzer, hangisi batar? Her birini bir yere koy.",
  }, // NEW
  high: { de: "schwimmt oben", tr: "üstte yüzer" }, // NEW
  deep: { de: "schwimmt tief", tr: "derinde yüzer" }, // NEW
  sinkLevel: { de: "sinkt", tr: "batar" }, // NEW
  slot: (what: Bi): Bi => ({ de: `Platz: ${what.de}`, tr: `Yer: ${what.tr}` }), // NEW
  slotWith: (id: ThingId, what: Bi): Bi => ({ de: `${NAMES[id].de}: ${what.de}. Klick, um es zurückzunehmen.`, tr: `${NAMES[id].tr}: ${what.tr}. Geri almak için tıkla.` }), // NEW
  taken: { de: "Da liegt schon etwas. Klick darauf, dann wird der Platz frei.", tr: "Orada zaten bir şey var. Üstüne tıkla, yer boşalsın." }, // NEW
  testBtn: { de: "Testen", tr: "Dene" }, // NEW
  sReady: { de: "Alle drei liegen. Jetzt teste!", tr: "Üçü de yerinde. Şimdi dene!" }, // NEW
  sSameOrder: { de: "Das Wasser zeigt die gleiche Reihenfolge wie du.", tr: "Su, seninle aynı sıralamayı gösteriyor." }, // NEW
  sOtherOrder: { de: "Das Wasser zeigt eine andere Reihenfolge. Schau die Tabelle an.", tr: "Su başka bir sıralama gösteriyor. Tabloya bak." }, // NEW
  sRuleQ: { de: "Welche Regel passt zu allen drei?", tr: "Hangi kural üçüne de uyuyor?" }, // NEW
  ruleSize: { de: "Was für seine Grösse schwer ist, sinkt.", tr: "Büyüklüğüne göre ağır olan batar." }, // NEW
  ruleBig: { de: "Grosse Dinge sinken, kleine schwimmen.", tr: "Büyük şeyler batar, küçükler yüzer." }, // NEW
  ruleHeavy: { de: "Schwere Dinge sinken, leichte schwimmen.", tr: "Ağır şeyler batar, hafifler yüzer." }, // NEW
  sRuleRight: { de: "Genau! Diese Regel passt zu allen drei.", tr: "Bildin! Bu kural üçüne de uyuyor." }, // NEW
  bigFloats: (id: ThingId): Bi => ({ de: `Schau: ${NAMES[id].de} ist gross und schwimmt trotzdem.`, tr: `Bak: ${NAMES[id].tr} büyük, ama yine de yüzüyor.` }), // NEW
  smallSinks: (id: ThingId): Bi => ({ de: `Schau: ${NAMES[id].de} ist klein und sinkt trotzdem.`, tr: `Bak: ${NAMES[id].tr} küçük, ama yine de batıyor.` }), // NEW
  heavyFloats: (id: ThingId): Bi => ({ de: `Schau: ${NAMES[id].de} ist schwer und schwimmt trotzdem.`, tr: `Bak: ${NAMES[id].tr} ağır, ama yine de yüzüyor.` }), // NEW
  lightSinks: (id: ThingId): Bi => ({ de: `Schau: ${NAMES[id].de} ist leicht und sinkt trotzdem.`, tr: `Bak: ${NAMES[id].tr} hafif, ama yine de batıyor.` }), // NEW
  ruleNotAll: { de: "Diese Regel passt hier nicht zu allen drei. Probier die andere.", tr: "Bu kural burada üçüne birden uymuyor. Ötekini dene." }, // NEW
};
