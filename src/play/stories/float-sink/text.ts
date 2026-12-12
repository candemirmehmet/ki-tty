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
    de: "Miau! Mama hat die Badewanne gefüllt. Ich habe Sachen aus dem Haus geholt. Einen Korken, eine Münze und einen Apfel. Dazu einen grossen Holzstamm, einen kleinen Stein und eine Knetkugel. Was schwimmt, was sinkt?",
    tr: "Miyav! Anne küveti doldurdu. Evden bir şeyler topladım. Bir mantar, bir bozuk para ve bir elma. Bir de büyük bir kütük, küçük bir taş ve bir hamur topu. Hangisi yüzer, hangisi batar?",
  }, // NEW
  claim: {
    de: "Ich kenne die Regel schon! Grosse Dinge sinken, kleine Dinge schwimmen. Ganz einfach!",
    tr: "Ben kuralı biliyorum! Büyük şeyler batar, küçük şeyler yüzer. Çok kolay!",
  }, // NEW
  doGuess: {
    de: "Rate zuerst: Schwimmt es oder sinkt es? Klick in der gelben Zeile auf schwimmt oder sinkt. Dann zieh das Ding in die Wanne. Brauchst du Hilfe? Klick auf Zeig es mir.",
    tr: "Önce tahmin et: Yüzer mi, batar mı? Sarı satırda yüzer ya da batar düğmesine tıkla. Sonra nesneyi küvete sürükle. Yardım ister misin? Bana göster düğmesine tıkla.",
  }, // NEW
  float: { de: "schwimmt", tr: "yüzer" }, // NEW
  sink: { de: "sinkt", tr: "batar" }, // NEW
  guessFirst: { de: "Rate zuerst, dann testen wir.", tr: "Önce tahmin et, sonra deneriz." }, // NEW
  tipNow: (g: "float" | "sink"): Bi =>
    g === "float"
      ? { de: "Dein Tipp: schwimmt. Jetzt zieh das Ding nach links in die Wanne. Oder klick einfach darauf.", tr: "Tahminin: yüzer. Şimdi nesneyi sola, küvete sürükle. Ya da üstüne tıkla." }
      : { de: "Dein Tipp: sinkt. Jetzt zieh das Ding nach links in die Wanne. Oder klick einfach darauf.", tr: "Tahminin: batar. Şimdi nesneyi sola, küvete sürükle. Ya da üstüne tıkla." }, // NEW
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
    de: "Alles getestet! Schau die Tabelle an. Passt meine Regel zu allem? Grosse Dinge sinken, kleine schwimmen. Du entscheidest: Klick auf Passt oder auf Passt nicht.", // neg-ok: names the answer she judges KI-tty's rule with
    tr: "Hepsini denedik! Tabloya bak. Kuralım hepsine uyuyor mu? Büyük şeyler batar, küçükler yüzer. Sen karar ver: Uyuyor ya da Uymuyor düğmesine tıkla.", // neg-ok: names the answer she judges KI-tty's rule with
  }, // NEW
  fits: { de: "Passt", tr: "Uyuyor" }, // NEW
  fitsNot: { de: "Passt nicht", tr: "Uymuyor" }, // neg-ok: the answer she judges KI-tty's rule with
  gentleFits: {
    de: "Hmm, schauen wir zwei Zeilen genau an.",
    tr: "Hmm, iki satıra dikkatlice bakalım.",
  }, // NEW
  logLook: { de: "Der Holzstamm ist gross. Und er schwimmt.", tr: "Kütük büyük. Ama yüzüyor." }, // NEW
  stoneLook: { de: "Der Stein ist klein. Und er sinkt.", tr: "Taş küçük. Ama batıyor." }, // NEW
  askAgain: { de: "Passt meine Regel jetzt noch? Was meinst du?", tr: "Kuralım hâlâ uyuyor mu? Ne dersin?" }, // NEW
  fixedMe: {
    de: "Du hast recht, ich habe mich vertan! Der grosse Stamm schwimmt, und der kleine Stein sinkt. Es kommt also noch auf etwas anderes an als die Grösse.",
    tr: "Haklısın, yanılmışım! Büyük kütük yüzüyor, küçük taş batıyor. Demek ki büyüklükten başka bir şey de önemli.",
  }, // NEW

  // The clay surprise
  clayIntro: {
    de: "Jetzt ein Trick. Die Knetkugel ist gesunken. Drück die gleiche Knete flach zu einem Boot! Klick unten auf den gelben Knopf Zum Boot drücken.",
    tr: "Şimdi bir numara. Hamur topu battı. Aynı hamuru bastırıp tekne yap! Aşağıdaki sarı Tekne yap düğmesine tıkla.",
  }, // NEW
  pressBtn: { de: "Zum Boot drücken", tr: "Tekne yap" }, // NEW
  pressed: {
    de: "Ein Boot aus der gleichen Knete! Rate: Schwimmt es oder sinkt es? Klick auf schwimmt oder sinkt. Dann zieh das Boot in die Wanne.",
    tr: "Aynı hamurdan bir tekne! Tahmin et: Yüzer mi, batar mı? Yüzer ya da batar düğmesine tıkla. Sonra tekneyi küvete sürükle.",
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
    de: "Beide Male 5 Stücke. Die ganze Knete ist noch da. Das Boot ist gleich schwer wie die Kugel.",
    tr: "İkisinde de 5 parça. Hamurun hepsi duruyor. Tekne, top kadar ağır.",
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
    de: "Die Regel: Ob etwas schwimmt, hängt davon ab, wie schwer es für seine Grösse ist. Es kommt auf beides zusammen an: Grösse und Gewicht.",
    tr: "Kural şu: Bir şeyin yüzüp yüzmemesi, büyüklüğüne göre ne kadar ağır olduğuna bağlı. Büyüklük ve ağırlık birlikte önemli.",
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
        de: "Papa bringt eine Orange. Einmal mit Schale, einmal geschält. Rate zuerst: Klick in der gelben Zeile auf schwimmt oder sinkt.",
        tr: "Baba portakal getirdi. Biri kabuklu, biri soyulmuş. Önce tahmin et: Sarı satırda yüzer ya da batar düğmesine tıkla.",
      }, // NEW
      done: {
        de: "Mit Schale schwimmt sie, geschält sinkt sie! Die Schale ist voller winziger Luftbläschen, wie eine Schwimmweste.",
        tr: "Kabuklu yüzüyor, soyulmuş batıyor! Kabuk minicik hava kabarcıklarıyla dolu, tıpkı bir can yeleği gibi.",
      }, // NEW
    },
    bottle: {
      intro: {
        de: "Mama hat eine leere Glasflasche mit Deckel. Und eine genau gleiche Flasche voll Wasser. Rate zuerst: Klick in der gelben Zeile auf schwimmt oder sinkt.",
        tr: "Annenin kapaklı boş bir cam şişesi var. Bir de tıpatıp aynısı, su dolu. Önce tahmin et: Sarı satırda yüzer ya da batar düğmesine tıkla.",
      }, // NEW
      done: {
        de: "Leer schwimmt sie, voll sinkt sie. Gleiche Flasche, gleiche Grösse: Voll Wasser ist sie für ihre Grösse viel schwerer.",
        tr: "Boşken yüzüyor, doluyken batıyor. Aynı şişe, aynı büyüklük: Su dolunca büyüklüğüne göre çok daha ağır.",
      }, // NEW
    },
    ballMarble: {
      intro: {
        de: "Oma bringt einen grossen Wasserball und eine kleine Murmel. Rate zuerst: Klick in der gelben Zeile auf schwimmt oder sinkt.",
        tr: "Babaanne büyük bir deniz topu ve küçük bir bilye getirdi. Önce tahmin et: Sarı satırda yüzer ya da batar düğmesine tıkla.",
      }, // NEW
      done: {
        de: "Der grosse Ball schwimmt, die kleine Murmel sinkt. Der Ball ist gross, aber voller Luft: leicht für seine Grösse. Die Murmel ist klein, aber aus festem Glas: schwer für ihre Grösse.",
        tr: "Büyük top yüzüyor, küçük bilye batıyor. Top büyük ama içi hava dolu: büyüklüğüne göre hafif. Bilye küçük ama camdan: büyüklüğüne göre ağır.",
      }, // NEW
    },
  },

  // Practice
  pIntro: {
    de: "Neue Sachen! Rate zuerst bei allen: Klick bei jedem Ding auf schwimmt oder sinkt. Dann teste eins nach dem anderen.",
    tr: "Yeni şeyler! Önce hepsi için tahmin et: Her nesne için yüzer ya da batar düğmesine tıkla. Sonra tek tek dene.",
  }, // NEW
  pTest: { de: "Alles geraten. Jetzt teste! Zieh die Dinge nach links in die Wanne, eins nach dem anderen.", tr: "Hepsini tahmin ettin. Şimdi dene! Nesneleri tek tek sola, küvete sürükle." }, // NEW
  pSame: {
    de: "Alles getestet. Das Wasser zeigt das Gleiche wie deine Tipps.",
    tr: "Hepsini denedik. Su, tahminlerinle aynı şeyi gösteriyor.",
  }, // NEW
  pSurprise: (id: ThingId): Bi => ({
    de: `Alles getestet. Bei ${low(NAMES[id].de).replace(/^der /, "dem ").replace(/^die /, "der ").replace(/^das /, "dem ")} zeigt das Wasser etwas anderes als dein Tipp. Genau aus solchen Überraschungen lernen Forscher.`,
    tr: `Hepsini denedik. ${NAMES[id].tr} için su, tahmininden farklı bir şey gösterdi. Araştırmacılar tam da böyle sürprizlerden öğrenir.`,
  }), // NEW
  pMore: { de: "Noch eine Runde mit neuen Sachen? Oder steiler?", tr: "Yeni şeylerle bir tur daha mı? Yoksa daha zor mu?" }, // NEW

  // Steep practice: order three things, then pick the rule that fits all
  sIntro: {
    de: "Steiler! Ordne die drei Dinge: Was schwimmt oben, was schwimmt tief, was sinkt? Zieh jedes Ding auf einen Platz. Oder klick es an und dann den Platz. Du entscheidest.",
    tr: "Daha zor! Üç şeyi sırala: Hangisi üstte yüzer, hangisi derinde yüzer, hangisi batar? Her nesneyi bir yere sürükle. Ya da önce nesneye, sonra yere tıkla. Sen karar ver.",
  }, // NEW
  high: { de: "schwimmt oben", tr: "üstte yüzer" }, // NEW
  deep: { de: "schwimmt tief", tr: "derinde yüzer" }, // NEW
  sinkLevel: { de: "sinkt", tr: "batar" }, // NEW
  slot: (what: Bi): Bi => ({ de: `Platz: ${what.de}`, tr: `Yer: ${what.tr}` }), // NEW
  slotWith: (id: ThingId, what: Bi): Bi => ({ de: `${NAMES[id].de}: ${what.de}. Klick, um es zurückzunehmen.`, tr: `${NAMES[id].tr}: ${what.tr}. Geri almak için tıkla.` }), // NEW
  taken: { de: "Da liegt schon etwas. Klick darauf, dann wird der Platz frei.", tr: "Orada zaten bir şey var. Üstüne tıkla, yer boşalsın." }, // NEW
  testBtn: { de: "Testen", tr: "Dene" }, // NEW
  sReady: { de: "Alle drei sind auf ihrem Platz. Klick auf Testen!", tr: "Üçü de yerinde. Dene düğmesine tıkla!" }, // NEW
  sSameOrder: { de: "Das Wasser zeigt die gleiche Reihenfolge wie du.", tr: "Su, seninle aynı sıralamayı gösteriyor." }, // NEW
  sOtherOrder: { de: "Das Wasser zeigt eine andere Reihenfolge. Schau die Tabelle an.", tr: "Su başka bir sıralama gösteriyor. Tabloya bak." }, // NEW
  sRuleQ: { de: "Welche Regel passt zu allen drei? Lies die zwei Karten und klick auf eine.", tr: "Hangi kural üçüne de uyuyor? İki kartı oku ve birine tıkla." }, // NEW
  ruleSize: { de: "Was für seine Grösse schwer ist, sinkt.", tr: "Büyüklüğüne göre ağır olan batar." }, // NEW
  ruleBig: { de: "Grosse Dinge sinken, kleine schwimmen.", tr: "Büyük şeyler batar, küçükler yüzer." }, // NEW
  ruleHeavy: { de: "Schwere Dinge sinken, leichte schwimmen.", tr: "Ağır şeyler batar, hafifler yüzer." }, // NEW
  sRuleRight: { de: "Genau! Diese Regel passt zu allen drei.", tr: "Bildin! Bu kural üçüne de uyuyor." }, // NEW
  bigFloats: (id: ThingId): Bi => ({ de: `Schau: ${NAMES[id].de} ist gross und schwimmt trotzdem.`, tr: `Bak: ${NAMES[id].tr} büyük, ama yine de yüzüyor.` }), // NEW
  smallSinks: (id: ThingId): Bi => ({ de: `Schau: ${NAMES[id].de} ist klein und sinkt trotzdem.`, tr: `Bak: ${NAMES[id].tr} küçük, ama yine de batıyor.` }), // NEW
  heavyFloats: (id: ThingId): Bi => ({ de: `Schau: ${NAMES[id].de} ist schwer und schwimmt trotzdem.`, tr: `Bak: ${NAMES[id].tr} ağır, ama yine de yüzüyor.` }), // NEW
  lightSinks: (id: ThingId): Bi => ({ de: `Schau: ${NAMES[id].de} ist leicht und sinkt trotzdem.`, tr: `Bak: ${NAMES[id].tr} hafif, ama yine de batıyor.` }), // NEW
  ruleNotAll: { de: "Diese Regel passt hier nicht zu allen. Probier die andere.", tr: "Bu kural burada hepsine uymuyor. Ötekini dene." }, // neg-ok: the fact she has just checked
  // What to do now: hints under the scene and KI-tty's help button
  hintGuess: { de: "Klick in der gelben Zeile auf schwimmt oder sinkt.", tr: "Sarı satırda yüzer ya da batar düğmesine tıkla." }, // NEW
  hintGuessAll: { de: "Klick bei jedem Ding auf schwimmt oder sinkt.", tr: "Her nesne için yüzer ya da batar düğmesine tıkla." }, // NEW
  hintDrop: { de: "Zieh das wackelnde Ding in die Wanne.", tr: "Sallanan nesneyi küvete sürükle." }, // NEW
  helpGuess: {
    de: "Schau die gelbe Zeile an. Dort sind zwei Knöpfe: schwimmt und sinkt. Was glaubst du? Klick auf einen. Du darfst dich auch irren.",
    tr: "Sarı satıra bak. Orada iki düğme var: yüzer ve batar. Sence hangisi? Birine tıkla. Yanılsan da olur.",
  }, // NEW
  helpGuessAll: {
    de: "Neben jedem Ding sind zwei Knöpfe: schwimmt und sinkt. Klick bei jedem Ding auf einen. Danach werfen wir alles ins Wasser.",
    tr: "Her nesnenin yanında iki düğme var: yüzer ve batar. Her nesne için birine tıkla. Sonra hepsini suya atarız.",
  }, // NEW
  helpDrop: {
    de: "Das Ding in der gelben Zeile wackelt. Zieh es nach links in die Badewanne. Oder klick einfach darauf, dann fällt es hinein.",
    tr: "Sarı satırdaki nesne sallanıyor. Onu sola, küvete sürükle. Ya da üstüne tıkla, o zaman içine düşer.",
  }, // NEW
  showBtn: { de: "Zeig es mir", tr: "Bana göster" }, // NEW
  demoGuess: {
    de: "Schau zu, ich zeige es dir. Zuerst rate ich beim Korken. Ich glaube, er schwimmt. Ich klicke auf schwimmt.",
    tr: "İzle, sana göstereyim. Önce mantar için tahmin ediyorum. Bence yüzer. Yüzer düğmesine tıklıyorum.",
  }, // NEW
  demoDrop: { de: "Jetzt ziehe ich den Korken nach links in die Wanne.", tr: "Şimdi mantarı sola, küvete sürüklüyorum." }, // NEW
  demoYou: {
    de: "Jetzt du! Die gelbe Zeile ist dran. Klick zuerst auf deinen Tipp. Dann zieh das Ding in die Wanne.",
    tr: "Şimdi sıra sende! Sıra sarı satırda. Önce tahminine tıkla. Sonra nesneyi küvete sürükle.",
  }, // NEW
  nextOne: {
    de: "Jetzt das nächste Ding in der gelben Zeile. Zuerst dein Tipp, dann ab in die Wanne.",
    tr: "Şimdi sarı satırdaki yeni nesne. Önce tahmin et, sonra küvete at.",
  }, // NEW
  helpStart: { de: "Klick auf Los geht's. Dann testen wir die Sachen im Wasser.", tr: "Hadi başlayalım düğmesine tıkla. Sonra eşyaları suda deneriz." }, // NEW
  hintDecide: { de: "Wähle: Passt oder Passt nicht.", tr: "Seç: Uyuyor ya da Uymuyor." }, // neg-ok: names the answer she judges KI-tty's rule with
  helpDecide: {
    de: "Schau die Tabelle an, Zeile für Zeile. Sinken wirklich alle grossen Dinge? Schwimmen alle kleinen? Dann klick auf Passt oder auf Passt nicht.", // neg-ok: names the answer she judges KI-tty's rule with
    tr: "Tabloya satır satır bak. Bütün büyük şeyler gerçekten batıyor mu? Bütün küçükler yüzüyor mu? Sonra Uyuyor ya da Uymuyor düğmesine tıkla.", // neg-ok: names the answer she judges KI-tty's rule with
  }, // NEW
  hintPress: { de: "Klick auf den gelben Knopf Zum Boot drücken.", tr: "Sarı Tekne yap düğmesine tıkla." }, // NEW
  helpPress: {
    de: "Die Knetkugel ist gesunken. Unten ist ein gelber Knopf: Zum Boot drücken. Klick darauf, dann wird aus der Kugel ein Boot.",
    tr: "Hamur topu battı. Aşağıda sarı bir düğme var: Tekne yap. Ona tıkla, top tekneye dönüşsün.",
  }, // NEW
  hintWhy: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru olan sebebe tıkla." }, // NEW
  helpWhy: {
    de: "Lies die drei Karten unten. Schau auch die Knetstücke an. Welcher Grund stimmt? Klick auf eine Karte.",
    tr: "Aşağıdaki üç kartı oku. Hamur parçalarına da bak. Hangi sebep doğru? Bir karta tıkla.",
  }, // NEW
  hintIdea: { de: "Wähle: noch ein Beispiel oder selber forschen.", tr: "Seç: bir örnek daha ya da kendin araştır." }, // NEW
  helpIdea: {
    de: "Du darfst wählen. Der Knopf Noch ein Beispiel zeigt dir ein neues Experiment. Mit den anderen Knöpfen forschst du selber mit neuen Sachen.",
    tr: "Sen seçebilirsin. Bir örnek daha düğmesi sana yeni bir deney gösterir. Öteki düğmelerle yeni şeylerle kendin araştırırsın.",
  }, // NEW
  hintOrder: { de: "Leg jedes Ding auf einen Platz: oben, tief oder sinkt.", tr: "Her nesneyi bir yere koy: üstte, derinde ya da batar." }, // NEW
  helpOrder: {
    de: "Oben liegen drei Dinge. Darunter sind drei Plätze: schwimmt oben, schwimmt tief und sinkt. Zieh jedes Ding auf den Platz, der passt. Willst du etwas ändern? Klick auf den Platz, dann kommt das Ding zurück.",
    tr: "Üstte üç nesne var. Altında üç yer var: üstte yüzer, derinde yüzer ve batar. Her nesneyi uyan yere sürükle. Bir şeyi değiştirmek mi istiyorsun? Yere tıkla, nesne geri gelir.",
  }, // NEW
  hintTest: { de: "Klick auf Testen.", tr: "Dene düğmesine tıkla." }, // NEW
  helpTest: {
    de: "Alle drei Dinge haben einen Platz. Klick auf Testen. Dann zeigt das Wasser, wie es wirklich ist.",
    tr: "Üç nesne de yerinde. Dene düğmesine tıkla. Sonra su, gerçekte nasıl olduğunu gösterir.",
  }, // NEW
  hintRule: { de: "Klick auf die Regel, die zu allen drei passt.", tr: "Üçüne de uyan kurala tıkla." }, // NEW
  helpRule: {
    de: "Schau die Tabelle an: Wo hast du es hingelegt, was zeigt das Wasser? Lies die zwei Karten. Klick auf die Regel, die zu allen drei Dingen passt.",
    tr: "Tabloya bak: Nereye koydun, su ne gösteriyor? İki kartı oku. Üç nesneye de uyan kurala tıkla.",
  }, // NEW
};
