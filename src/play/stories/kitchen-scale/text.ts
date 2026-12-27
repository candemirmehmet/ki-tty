// Story "kitchen-scale": Oma's two-pan scale and her box of weights. Big is not always heavy, grams add up,
// 1000 Gramm are 1 Kilo, and a weight laid with the fewest weights. Every line here is NEW: a draft without a
// native-speaker review (ADR-0015). Spoken lines never say "g", "kg" or a symbol; those are screen text only.
import type { Bi } from "../../kit/index.ts";
import type { Sack, Thing } from "./draws.ts";

export const THING_NAME: Readonly<Record<Thing, Bi>> = {
  popcorn: { de: "Tüte Popcorn", tr: "paket patlamış mısır" }, // NEW
  honey: { de: "Glas Honig", tr: "kavanoz bal" }, // NEW
  balloon: { de: "Ballon", tr: "balon" }, // NEW
  apple: { de: "Apfel", tr: "elma" }, // NEW
  wool: { de: "Wollknäuel", tr: "yün yumağı" }, // NEW
  tomatoes: { de: "Dose Tomaten", tr: "domates konservesi" }, // NEW
  pumpkin: { de: "Kürbis", tr: "balkabağı" }, // NEW
  lemon: { de: "Zitrone", tr: "limon" }, // NEW
  book: { de: "Buch", tr: "kitap" }, // NEW
  eraser: { de: "Radiergummi", tr: "silgi" }, // NEW
  cushion: { de: "Kissen", tr: "yastık" }, // NEW
};

export const SACK_NAME: Readonly<Record<Sack, Bi>> = {
  nuts: { de: "Säckli mit Nüssen", tr: "Fındık torbası" }, // NEW
  sugar: { de: "Säckli mit Zucker", tr: "Şeker torbası" }, // NEW
  potatoes: { de: "Säckli mit Kartoffeln", tr: "Patates torbası" }, // NEW
  apples: { de: "Säckli mit Äpfeln", tr: "Elma torbası" }, // NEW
};

export const T = {
  title: { de: "Ein Kilo auf Omas Küchenwaage", tr: "Babaannenin mutfak terazisi" }, // NEW

  intro: {
    intro: {
      de: "Miau! Oma hat wieder ihre alte Küchenwaage geholt. Heute bringt sie auch ihre Gewichte mit. Auf jedem steht eine Zahl.",
      tr: "Miyav! Babaanne eski mutfak terazisini yine çıkardı. Bugün ağırlıklarını da getirdi. Her birinin üstünde bir sayı var.",
    }, // NEW
    wonder: { de: "Wie schwer ist ein Kilo? Finden wir es zusammen heraus!", tr: "Bir kilo ne kadar ağır? Hadi birlikte bulalım!" }, // NEW
    help: { de: "Klick auf Los geht's, dann fangen wir an.", tr: "Hadi başlayalım'a tıkla, sonra başlıyoruz." }, // NEW
  },

  heavy: {
    scene: {
      de: "Schau, auf dem Regal liegen eine grosse Tüte Popcorn und ein kleines Glas Honig. Welches ist schwerer?",
      tr: "Bak, rafta büyük bir paket patlamış mısır ve küçük bir kavanoz bal var. Hangisi daha ağır?",
    }, // NEW
    claim: {
      de: "Ich weiss es! Das Popcorn ist viel grösser, also ist es schwerer.",
      tr: "Ben biliyorum! Patlamış mısır çok daha büyük, demek ki daha ağır.",
    }, // NEW
    popcorn: { de: "Das Popcorn ist schwerer", tr: "Patlamış mısır daha ağır" }, // NEW
    honey: { de: "Der Honig ist schwerer", tr: "Bal daha ağır" }, // NEW
    hint: { de: "Was meinst du? Klick auf deine Antwort.", tr: "Sen ne dersin? Cevabına tıkla." }, // NEW
    help: {
      de: "Ich sage: Das Popcorn ist schwerer, weil es gross ist. Stimmt das? Klick auf eine der zwei Antworten.",
      tr: "Ben patlamış mısır daha ağır diyorum, çünkü büyük. Doğru mu? İki cevaptan birine tıkla.",
    }, // NEW
    check: {
      de: "Prüfen wir es mit Omas Waage! Leg das Popcorn in eine Schale und den Honig in die andere.",
      tr: "Hadi babaannenin terazisiyle kontrol edelim! Patlamış mısırı bir kefeye, balı öbür kefeye koy.",
    }, // NEW
    checkHint: { de: "Leg beides in die Schalen.", tr: "İkisini de kefelere koy." }, // NEW
    checkHelp: {
      de: "Zieh das Popcorn in eine Schale und den Honig in die andere. Oder tipp zuerst auf ein Ding, dann auf eine Schale.",
      tr: "Patlamış mısırı bir kefeye, balı öbür kefeye sürükle. Ya da önce bir şeye, sonra bir kefeye dokun.",
    }, // NEW
    other: { de: "In dieser Schale liegt schon etwas. Leg es in die andere Schale.", tr: "Bu kefede zaten bir şey var. Onu öbür kefeye koy." }, // NEW
    down: { de: "Oh! Die Schale mit dem Honig geht nach unten. Der Honig ist schwerer!", tr: "Aa! Balın olduğu kefe aşağı iniyor. Bal daha ağır!" }, // NEW
    learn: {
      de: "Das Popcorn ist gross und leicht. Der Honig ist klein und schwer. Die Waage zeigt, was schwerer ist.",
      tr: "Patlamış mısır büyük ve hafif. Bal küçük ve ağır. Hangisinin daha ağır olduğunu terazi gösterir.",
    }, // NEW
    both: { de: "Wir haben beide auf das Popcorn getippt. Jetzt wissen wir es.", tr: "İkimiz de patlamış mısır dedik. Artık biliyoruz." }, // NEW
  },

  gram: {
    scene: {
      de: "Oma backt einen Zopf. Dafür braucht sie Butter. Auf der Packung steht 250 Gramm. Stimmt das? Wir wiegen nach.",
      tr: "Babaanne kek yapıyor. Bunun için tereyağı lazım. Paketin üstünde 250 gram yazıyor. Doğru mu? Hadi tartalım.",
    }, // NEW
    weights: {
      de: "Das sind Omas Gewichte. Auf jedem steht, wie viele Gramm es wiegt. Leg Gewichte in die rechte Schale, bis die Waage gerade ist.",
      tr: "Bunlar babaannenin ağırlıkları. Her birinin üstünde kaç gram geldiği yazıyor. Terazi dümdüz olana kadar sağ kefeye ağırlık koy.",
    }, // NEW
    level: {
      de: "Schnurr! Die Waage ist gerade. Unter der Schale steht 250 Gramm. Die Packung stimmt!",
      tr: "Mır mır! Terazi dümdüz. Kefenin altında 250 gram yazıyor. Paket doğru söylüyor!",
    }, // NEW
    waysA: { de: "Es gibt noch andere Wege zu 250 Gramm. Zum Beispiel 200, 20, 20 und 10.", tr: "250 grama başka yollar da var. Örneğin 200, 20, 20 ve 10." }, // NEW
    waysB: { de: "Es geht auch mit nur zwei Gewichten: 200 und 50.", tr: "Sadece iki ağırlıkla da olur: 200 ve 50." }, // NEW
  },

  common: {
    hint: { de: "Leg Gewichte in die rechte Schale, bis die Waage gerade ist.", tr: "Terazi dümdüz olana kadar sağ kefeye ağırlık koy." }, // NEW
    help: {
      de: "Zieh ein Gewicht in die rechte Schale. Oder tipp zuerst auf das Gewicht, dann auf die Schale. Tippst du ein Gewicht in der Schale an, kommt es zurück.",
      tr: "Bir ağırlığı sağ kefeye sürükle. Ya da önce ağırlığa, sonra kefeye dokun. Kefedeki bir ağırlığa dokunursan geri gelir.",
    }, // NEW
    zettel: { de: "Unter der Schale steht, wie viele Gramm drin sind.", tr: "Kefenin altında kaç gram olduğu yazıyor." }, // NEW
    light: { de: "Die linke Seite ist noch schwerer. Leg noch ein Gewicht dazu.", tr: "Sol taraf hâlâ daha ağır. Bir ağırlık daha koy." }, // NEW
    heavy: {
      de: "Jetzt ist die rechte Seite schwerer. Tausch ein Gewicht gegen ein kleineres.",
      tr: "Şimdi sağ taraf daha ağır. Bir ağırlığı daha küçüğüyle değiştir.",
    }, // NEW
    toRight: {
      de: "Die Gewichte kommen in die rechte Schale. Links liegt, was wir wiegen.",
      tr: "Ağırlıklar sağ kefeye gider. Solda tarttığımız şey duruyor.",
    }, // NEW
    over: {
      de: "Das ist mehr als auf dem Rezept. Tippst du ein Gewicht in der Schale an, kommt es zurück.",
      tr: "Bu, tarifte yazandan fazla. Kefedeki bir ağırlığa dokunursan geri gelir.",
    }, // NEW
    fewer: {
      de: "Genau so viel! Kannst du ein paar Gewichte gegen ein grösseres tauschen?",
      tr: "Tam o kadar! Birkaç ağırlığı daha büyük bir ağırlıkla değiştirebilir misin?",
    }, // NEW
    iSay: { de: "Ich habe zusammengezählt. Ich sage:", tr: "Topladım. Bence:" }, // NEW
    gram: { de: "Gramm.", tr: "gram." }, // NEW
  },

  kilo: {
    scene: {
      de: "Jetzt das Mehl. Auf der Packung steht 1 Kilo. Wie viele Gramm sind das? Mach die Waage gerade.",
      tr: "Şimdi un. Paketin üstünde 1 kilo yazıyor. Bu kaç gram eder? Teraziyi dümdüz yap.",
    }, // NEW
    level: { de: "Gerade! Unter der Schale steht 1000 Gramm. So schwer ist ein Kilo Mehl.", tr: "Dümdüz! Kefenin altında 1000 gram yazıyor. Bir kilo un bu kadar ağır." }, // NEW
    ask: {
      de: "Oma hat ein einziges Gewicht, das so schwer ist wie alle in der Schale. Welches wohl?",
      tr: "Babaannenin, kefedekilerin hepsi kadar ağır tek bir ağırlığı var. Hangisi acaba?",
    }, // NEW
    askHint: { de: "Tipp auf das Gewicht, das gleich schwer ist.", tr: "Aynı ağırlıkta olana dokun." }, // NEW
    askHelp: {
      de: "In der Schale liegen 1000 Gramm. Unten sind drei Gewichte. Welches ist gleich schwer? Tipp es an.",
      tr: "Kefede 1000 gram var. Aşağıda üç ağırlık var. Hangisi aynı ağırlıkta? Ona dokun.",
    }, // NEW
    right: {
      de: "Schnurr! Das Kilogewicht. 1000 Gramm sind 1 Kilo. Die Waage bleibt gerade.",
      tr: "Mır mır! Bir kiloluk ağırlık. 1000 gram 1 kilo eder. Terazi dümdüz kalıyor.",
    }, // NEW
    g100: {
      de: "Hmm, schau, die Waage kippt. 100 Gramm sind ein kleines Gewicht. In der Schale lagen 1000 Gramm.",
      tr: "Hmm, bak, terazi yana yattı. 100 gram küçük bir ağırlık. Kefede 1000 gram vardı.",
    }, // NEW
    g200: {
      de: "Hmm, schau, die Waage kippt. 200 Gramm sind leichter. In der Schale lagen 1000 Gramm.",
      tr: "Hmm, bak, terazi yana yattı. 200 gram daha hafif. Kefede 1000 gram vardı.",
    }, // NEW
    g500: {
      de: "Hmm, schau, die Waage kippt. 500 Gramm sind ein halbes Kilo. In der Schale lagen 1000 Gramm.",
      tr: "Hmm, bak, terazi yana yattı. 500 gram yarım kilo eder. Kefede 1000 gram vardı.",
    }, // NEW
    g2000: {
      de: "Hmm, schau, die Waage kippt. 2 Kilo sind 2000 Gramm. In der Schale lagen 1000 Gramm.",
      tr: "Hmm, bak, terazi yana yattı. 2 kilo 2000 gram eder. Kefede 1000 gram vardı.",
    }, // NEW
    g5000: {
      de: "Hmm, schau, die Waage kippt. 5 Kilo sind 5000 Gramm. In der Schale lagen 1000 Gramm.",
      tr: "Hmm, bak, terazi yana yattı. 5 kilo 5000 gram eder. Kefede 1000 gram vardı.",
    }, // NEW
  },

  claim: {
    scene: {
      de: "Oma hat ein Rätsel: Was ist schwerer, ein Kilo Eisen oder ein Kilo Watte? Links liegt ihr Kilogewicht aus Eisen. Daneben steht ein Sack mit einem Kilo Watte.",
      tr: "Babaannenin bir bilmecesi var: Bir kilo demir mi ağır, bir kilo pamuk mu? Solda demirden bir kiloluk ağırlığı var. Yanında içinde bir kilo pamuk olan bir çuval duruyor.",
    }, // NEW
    claim: { de: "Das ist leicht! Das Eisen ist schwerer. Eisen ist hart und schwer.", tr: "Bu çok kolay! Demir daha ağır. Demir sert ve ağırdır." }, // NEW
    card: { de: "Eisen ist schwerer", tr: "Demir daha ağır" }, // NEW
    iron: { de: "Das Eisen", tr: "Demir" }, // NEW
    cotton: { de: "Die Watte", tr: "Pamuk" }, // NEW
    same: { de: "Beide gleich", tr: "İkisi eşit" }, // NEW
    hint: { de: "Was ist schwerer? Klick auf deine Antwort.", tr: "Hangisi daha ağır? Cevabına tıkla." }, // NEW
    help: {
      de: "Links ein Kilo Eisen, im Sack ein Kilo Watte. Ich sage: Das Eisen ist schwerer. Was meinst du? Klick auf eine Antwort.",
      tr: "Solda bir kilo demir, çuvalda bir kilo pamuk var. Ben demir daha ağır diyorum. Sen ne dersin? Bir cevaba tıkla.",
    }, // NEW
    check: { de: "Prüfen wir es! Leg den Sack Watte in die rechte Schale.", tr: "Hadi kontrol edelim! Pamuk çuvalını sağ kefeye koy." }, // NEW
    checkHint: { de: "Leg den Sack in die rechte Schale.", tr: "Çuvalı sağ kefeye koy." }, // NEW
    toRight: { de: "Links liegt schon das Eisen. Der Sack kommt in die rechte Schale.", tr: "Solda demir var. Çuval sağ kefeye gider." }, // NEW
    level: {
      de: "Oh! Die Waage ist gerade. Ein Kilo Eisen und ein Kilo Watte sind gleich schwer. Da habe ich mich vertan!",
      tr: "Aa! Terazi dümdüz. Bir kilo demir ile bir kilo pamuk aynı ağırlıkta. Yanılmışım!",
    }, // NEW
  },

  why: {
    ask: { de: "Warum ist die Waage gerade? Lies die Karten. Klick auf den Grund, der passt.", tr: "Terazi neden dümdüz? Kartları oku. Uyan nedene tıkla." }, // NEW
    hint: { de: "Klick auf den Grund, der passt.", tr: "Uyan nedene tıkla." }, // NEW
    help: {
      de: "Warum ist die Waage gerade? Klick auf eine Karte. Den Lautsprecher auf der Karte kannst du antippen, dann hörst du sie.",
      tr: "Terazi neden dümdüz? Bir karta tıkla. Kartın üstündeki hoparlöre dokunursan onu dinlersin.",
    }, // NEW
    gentleB: {
      de: "Hmm, die Waage schaut nur auf das Gewicht. Schau, wie sie steht: ganz gerade.",
      tr: "Hmm, terazi sadece ağırlığa bakar. Bak, nasıl duruyor: dümdüz.",
    }, // NEW
    gentleC: {
      de: "Hmm, die Watte braucht viel Platz. Die Waage schaut nur auf das Gewicht. Schau, wie sie steht: ganz gerade.",
      tr: "Hmm, pamuk çok yer kaplar. Terazi sadece ağırlığa bakar. Bak, nasıl duruyor: dümdüz.",
    }, // NEW
    right: {
      de: "Schnurr! Genau! Ein Kilo ist ein Kilo, ob Eisen oder Watte. Die Watte braucht nur viel mehr Platz.",
      tr: "Mır mır! Bildin! Demir de olsa pamuk da olsa bir kilo bir kilodur. Pamuk sadece çok daha fazla yer kaplar.",
    }, // NEW
    sign: { de: "1 kg = 1 kg", tr: "1 kg = 1 kg" }, // NEW
  },
  // The why cards sit at the top level: text:check reads them as T.<key> beside the WhyChooser.
  whyA: { de: "Beide wiegen ein Kilo. Darum bleibt sie gerade.", tr: "İkisi de bir kilo. Bu yüzden terazi dümdüz kalıyor." }, // NEW
  whyB: { de: "Eisen ist hart. Darum bleibt die Waage gerade.", tr: "Demir serttir. Bu yüzden terazi dümdüz kalıyor." }, // NEW
  whyC: { de: "Der Sack ist gross. Darum ist die Watte schwerer.", tr: "Çuval büyük. Bu yüzden pamuk daha ağırdır." }, // NEW

  idea: {
    idea: {
      de: "1000 Gramm sind 1 Kilogramm. Man sagt kurz: 1 Kilo. Ein halbes Kilo sind 500 Gramm, ein Viertel Kilo 250 Gramm.",
      tr: "1000 gram 1 kilogram eder. Kısaca 1 kilo deriz. Yarım kilo 500 gram, çeyrek kilo 250 gramdır.",
    }, // NEW
    big: {
      de: "Und: Was gross ist, kann leicht sein. Was klein ist, kann schwer sein. Die Waage sagt es dir.",
      tr: "Bir de: Büyük olan hafif olabilir. Küçük olan ağır olabilir. Bunu sana terazi söyler.",
    }, // NEW
    useful: { de: "Das hilft beim Backen, auf dem Markt und beim Kofferpacken.", tr: "Bu, kek yaparken, pazarda ve bavul hazırlarken işine yarar." }, // NEW
    hint: { de: "Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
    help: {
      de: "Du weisst jetzt: 1000 Gramm sind 1 Kilo. Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.",
      tr: "Artık biliyorsun: 1000 gram 1 kilo eder. Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla.",
    }, // NEW
    more: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  },

  ex: {
    ex1: {
      de: "Papa hat auf dem Markt ein halbes Kilo Käse gekauft. Ist es wirklich ein halbes Kilo? Mach die Waage gerade.",
      tr: "Baba pazardan yarım kilo peynir aldı. Gerçekten yarım kilo mu? Teraziyi dümdüz yap.",
    }, // NEW
    ex1Right: {
      de: "Gerade bei 500 Gramm. Genau ein halbes Kilo! Zwei halbe Kilo sind ein ganzes.",
      tr: "500 gramda dümdüz. Tam yarım kilo! İki yarım kilo, bir kilo eder.",
    }, // NEW
    ex2: {
      de: "Oma braucht 750 Gramm Mehl. Zuerst kommen die Gewichte auf die Waage. Nimm so wenige Gewichte wie möglich.",
      tr: "Babaanneye 750 gram un lazım. Önce ağırlıklar teraziye konur. Olabildiğince az ağırlık kullan.",
    }, // NEW
    ex2Hint: { de: "Leg 750 Gramm in die rechte Schale, mit wenigen Gewichten.", tr: "Sağ kefeye az ağırlıkla 750 gram koy." }, // NEW
    ex2Right: { de: "Schnurr! 500, 200 und 50. Mit drei Gewichten geht es.", tr: "Mır mır! 500, 200 ve 50. Üç ağırlıkla oluyor." }, // NEW
    pour: {
      de: "Jetzt schüttet Oma Mehl in die linke Schale, bis die Waage gerade ist.",
      tr: "Şimdi babaanne sol kefeye un döküyor, terazi dümdüz olana kadar.",
    }, // NEW
    done: { de: "Fertig! Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bitti! Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
    doneLast: { de: "Fertig! Jetzt kannst du üben. Klick auf Jetzt üben.", tr: "Bitti! Şimdi alıştırma yapabilirsin. Şimdi dene'ye tıkla." }, // NEW
  },

  practice: {
    weigh: { de: "Oma hat ein Säckli gefüllt. Wie schwer ist es? Mach die Waage gerade.", tr: "Babaanne bir torbayı doldurdu. Ne kadar ağır? Teraziyi dümdüz yap." }, // NEW
    weighAsk: { de: "Gerade! Zähl die Gewichte in der Schale zusammen. Wie viele Gramm sind es?", tr: "Dümdüz! Kefedeki ağırlıkları topla. Kaç gram ediyor?" }, // NEW
    weighHint: { de: "Tipp auf die Zahl, die zu den Gewichten passt.", tr: "Ağırlıklara uyan sayıya dokun." }, // NEW
    weighHelp: {
      de: "Lies die Zahlen auf den Gewichten in der Schale. Zähl sie zusammen. Dann tipp unten auf die Zahl.",
      tr: "Kefedeki ağırlıkların üstündeki sayıları oku. Onları topla. Sonra aşağıdaki sayıya dokun.",
    }, // NEW
    weighRight: { de: "Schnurr! Das Säckli und die Gewichte sind gleich schwer.", tr: "Mır mır! Torba ve ağırlıklar aynı ağırlıkta." }, // NEW
    weighLook: { de: "Hmm, schau unter die Schale. Dort steht, wie viele Gramm es sind.", tr: "Hmm, kefenin altına bak. Orada kaç gram olduğu yazıyor." }, // NEW
    big: { de: "Ich sage: Das grössere Ding ist schwerer. Stimmt das?", tr: "Ben büyük olan daha ağır diyorum. Doğru mu?" }, // NEW
    yes: { de: "Ja, das stimmt", tr: "Evet, doğru" }, // NEW
    no: { de: "Nein, es ist anders", tr: "Hayır, farklı" }, // NEW neg-ok: answer to KI-tty's claim
    bigHint: { de: "Stimmt das? Klick auf Ja oder Nein.", tr: "Doğru mu? Evet'e ya da Hayır'a tıkla." }, // NEW
    bigHelp: {
      de: "Ich sage: Das grössere Ding ist schwerer. Klick auf Ja oder Nein. Dann prüfst du es auf der Waage.",
      tr: "Ben büyük olan daha ağır diyorum. Evet'e ya da Hayır'a tıkla. Sonra terazide kontrol edersin.",
    }, // NEW
    bigCheck: { de: "Prüfen wir es! Leg jedes Ding in eine eigene Schale.", tr: "Hadi kontrol edelim! Her birini ayrı bir kefeye koy." }, // NEW
    bigRight: { de: "Schau, diesmal ist das grössere auch schwerer. Diesmal stimmt es!", tr: "Bak, bu sefer büyük olan daha ağır. Bu sefer doğru!" }, // NEW
    bigOops: { de: "Oh! Das kleinere ist schwerer. Da habe ich mich vertan. Danke!", tr: "Aa! Küçük olan daha ağır. Yanılmışım. Teşekkürler!" }, // NEW
    fewest: {
      de: "Oma braucht genau so viel, wie auf dem Rezept steht. Nimm so wenige Gewichte wie möglich.",
      tr: "Babaanneye tarifte yazan kadar lazım. Olabildiğince az ağırlık kullan.",
    }, // NEW
    fewestHint: { de: "Leg genau so viel in die rechte Schale, mit wenigen Gewichten.", tr: "Sağ kefeye tam o kadar, az ağırlıkla koy." }, // NEW
    fewestDone: { de: "Genau, und mit ganz wenigen Gewichten!", tr: "Tam oldu, hem de çok az ağırlıkla!" }, // NEW
    convert: {
      de: "In der Schale liegen ein Kilo und noch andere Gewichte. Wie viele Gramm sind das zusammen?",
      tr: "Kefede bir kilo ve başka ağırlıklar var. Hepsi kaç gram ediyor?",
    }, // NEW
    convertHint: { de: "Tipp auf die Zahl, die zu allen Gewichten passt.", tr: "Bütün ağırlıklara uyan sayıya dokun." }, // NEW
    convertHelp: {
      de: "Das Kilogewicht wiegt 1000 Gramm. Zähl die anderen Gewichte dazu. Dann tipp unten auf die Zahl.",
      tr: "Bir kiloluk ağırlık 1000 gram gelir. Öbür ağırlıkları da ekle. Sonra aşağıdaki sayıya dokun.",
    }, // NEW
    convertRight: {
      de: "Schnurr! Ein Kilo sind 1000 Gramm, und dazu kommen die anderen Gewichte.",
      tr: "Mır mır! Bir kilo 1000 gram eder, üstüne öbür ağırlıklar eklenir.",
    }, // NEW
    convertLook: { de: "Hmm, schau unter die Schale. Das Kilogewicht zählt 1000 Gramm.", tr: "Hmm, kefenin altına bak. Bir kiloluk ağırlık 1000 gram sayılır." }, // NEW
    convertCheck: { de: "Prüfen wir es! Ich zeige, was unter der Schale steht.", tr: "Hadi kontrol edelim! Kefenin altında ne yazdığını gösteriyorum." }, // NEW
    claimRight: { de: "Schau, es stimmt. Diesmal habe ich richtig gezählt!", tr: "Bak, doğru. Bu sefer doğru saydım!" }, // NEW
    claimOops: { de: "Oh! Unter der Schale steht etwas anderes. Da habe ich mich vertan. Danke!", tr: "Aa! Kefenin altında başka bir şey yazıyor. Yanılmışım. Teşekkürler!" }, // NEW
    doneHint: { de: "Nochmal oder Steiler? Du wählst.", tr: "Bir daha mı, daha zor mu? Sen seç." }, // NEW
    doneHelp: { de: "Fertig! Klick auf Nochmal. Oder probier Steiler.", tr: "Bitti! Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW
  },

  praise: { de: "Du hast es gewusst. Danke!", tr: "Sen biliyordun. Teşekkürler!" }, // NEW
  next: { de: "Fertig! Du hast genau hingeschaut. Klick auf Weiter.", tr: "Bitti! Çok iyi baktın. Devam'a tıkla." }, // NEW
  again: { de: "Wähl noch einmal.", tr: "Bir daha seç." }, // NEW

  // Labels: shown or read by screen readers, never spoken by KI-tty.
  L: {
    scaleLeft: { de: "Waage, links schwerer", tr: "Terazi, sol daha ağır" }, // NEW
    scaleLevel: { de: "Waage, gerade", tr: "Terazi, dümdüz" }, // NEW
    scaleRight: { de: "Waage, rechts schwerer", tr: "Terazi, sağ daha ağır" }, // NEW
    kiloWeight: { de: "Gewicht, 1 Kilo", tr: "Ağırlık, 1 kilo" }, // NEW
    box: { de: "Omas Gewichtskasten", tr: "Babaannenin ağırlık kutusu" }, // NEW
    leftPan: { de: "linke Schale", tr: "sol kefe" }, // NEW
    rightPan: { de: "rechte Schale", tr: "sağ kefe" }, // NEW
    zettelHidden: { de: "Zettel, noch zugedeckt", tr: "Kâğıt, henüz kapalı" }, // NEW
    butter: { de: "Packung Butter, 250 Gramm", tr: "Tereyağı paketi, 250 gram" }, // NEW
    flour: { de: "Packung Mehl, 1 Kilo", tr: "Un paketi, 1 kilo" }, // NEW
    cheese: { de: "Käse, ein halbes Kilo", tr: "Peynir, yarım kilo" }, // NEW
    sack: { de: "Sack mit einem Kilo Watte", tr: "İçinde bir kilo pamuk olan çuval" }, // NEW
    flourBag: { de: "Mehlsack", tr: "Un çuvalı" }, // NEW
    pumpkinSmall: { de: "Kleiner Kürbis", tr: "Küçük balkabağı" }, // NEW
    choices: { de: "Gewichte zur Wahl", tr: "Seçilecek ağırlıklar" }, // NEW
    sums: { de: "Zahlen zur Wahl", tr: "Seçilecek sayılar" }, // NEW
  },
  /** "Gewicht, 200 Gramm"; a weight is never 1 g. */
  weightLabel: (g: number): Bi => (g >= 1000 ? { de: `Gewicht, ${g / 1000} Kilo`, tr: `Ağırlık, ${g / 1000} kilo` } : { de: `Gewicht, ${g} Gramm`, tr: `Ağırlık, ${g} gram` }), // NEW
  zettel: (g: number): Bi => ({ de: `Zettel: ${g} Gramm`, tr: `Kâğıt: ${g} gram` }), // NEW
  recipe: (g: number): Bi => ({ de: `Rezept: ${g} Gramm Mehl`, tr: `Tarif: ${g} gram un` }), // NEW
  recipeCard: (amount: string): Bi => ({ de: `${amount} Mehl`, tr: `${amount} un` }), // NEW
};
