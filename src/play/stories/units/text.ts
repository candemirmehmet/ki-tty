// Story "units": KI-tty's measuring museum. Every thing has a label with a number, and the unit is missing or
// wrong; she asks first what is measured, gets to know the reference things, then writes the fitting unit and
// catches KI-tty's wrong one. Every line here is NEW: a draft without a native-speaker review (ADR-0015).
// Spoken lines never say a symbol ("cm", "Fr.", "L"); those are screen text. The verdict pair is KIT.yes / KIT.no (D6).
import type { Bi } from "../../kit/index.ts";
import type { AskId, ItemId, RefId } from "./draws.ts";

/** Each pool thing's label, for pieces, cards and screen readers, never spoken. */
export const ITEM_NAME: Readonly<Record<ItemId, Bi>> = {
  pencil: { de: "Bleistift", tr: "Kalem" }, // NEW
  eraser: { de: "Radiergummi", tr: "Silgi" }, // NEW
  book: { de: "Buch", tr: "Kitap" }, // NEW
  door: { de: "Tür", tr: "Kapı" }, // NEW
  bed: { de: "Bett", tr: "Yatak" }, // NEW
  classroom: { de: "Schulzimmer", tr: "Sınıf" }, // NEW
  pool: { de: "Schwimmbad", tr: "Yüzme havuzu" }, // NEW
  schoolway: { de: "Schulweg", tr: "Okul yolu" }, // NEW
  village: { de: "Weg zu Omas Dorf", tr: "Babaannenin köyüne giden yol" }, // NEW
  ant: { de: "Ameise", tr: "Karınca" }, // NEW
  rice: { de: "Reiskorn", tr: "Pirinç tanesi" }, // NEW
  hand: { de: "Papas Hand", tr: "Babanın eli" }, // NEW
  banana: { de: "Banane", tr: "Muz" }, // NEW
  trip: { de: "Zugfahrt", tr: "Tren yolculuğu" }, // NEW
  apple: { de: "Apfel", tr: "Elma" }, // NEW
  chocolate: { de: "Tafel Schokolade", tr: "Tablet çikolata" }, // NEW
  clip: { de: "Büroklammer", tr: "Ataş" }, // NEW
  flour: { de: "Paket Mehl", tr: "Paket un" }, // NEW
  cat: { de: "Katze", tr: "Kedi" }, // NEW
  watermelon: { de: "Wassermelone", tr: "Karpuz" }, // NEW
  schoolbag: { de: "Schulthek", tr: "Okul çantası" }, // NEW
  car: { de: "Auto", tr: "Araba" }, // NEW
  elephant: { de: "Elefant", tr: "Fil" }, // NEW
  bathtub: { de: "Badewanne voll Wasser", tr: "Su dolu küvet" }, // NEW
  bucket: { de: "Kessel voll Wasser", tr: "Su dolu kova" }, // NEW
  milk: { de: "Milchpackung", tr: "Süt kutusu" }, // NEW
  glass: { de: "Kleines Glas", tr: "Çay bardağı" }, // NEW
  bottle: { de: "Flasche", tr: "Şişe" }, // NEW
  spoon: { de: "Löffel", tr: "Kaşık" }, // NEW
  sneeze: { de: "Niesen", tr: "Hapşırma" }, // NEW
  teeth: { de: "Zähneputzen", tr: "Diş fırçalama" }, // NEW
  movie: { de: "Film", tr: "Film" }, // NEW
  sleep: { de: "Schlaf in der Nacht", tr: "Gece uykusu" }, // NEW
  coinSmall: { de: "Münze", tr: "Madenî para" }, // NEW
  coinBig: { de: "Grosse Münze", tr: "Büyük madenî para" }, // NEW
  note: { de: "Note", tr: "Kâğıt para" }, // NEW
};

/** The six cards of the ask step. */
export const ASK_NAME: Readonly<Record<AskId, Bi>> = {
  pencil: { de: "Bleistift", tr: "Kalem" }, // NEW
  road: { de: "Weg zu Omas Dorf", tr: "Babaannenin köyüne giden yol" }, // NEW
  appleScale: { de: "Apfel auf der Waage", tr: "Terazide elma" }, // NEW
  flourScale: { de: "Mehl auf der Waage", tr: "Terazide un" }, // NEW
  bathtub: { de: "Badewanne voll Wasser", tr: "Su dolu küvet" }, // NEW
  bucket: { de: "Kessel voll Wasser", tr: "Su dolu kova" }, // NEW
};

/** What KI-tty says when a reference card turns. */
export const REF_LINE: Readonly<Record<RefId, Bi>> = {
  mm: { de: "1 Millimeter: so dick ist eine Münze ungefähr.", tr: "1 milimetre: bir madenî para aşağı yukarı bu kalınlıktadır." }, // NEW
  cm: { de: "1 Zentimeter: so breit ist dein kleiner Finger ungefähr.", tr: "1 santimetre: serçe parmağın aşağı yukarı bu genişliktedir." }, // NEW
  dm: { de: "1 Dezimeter: so breit ist Papas Hand ungefähr. 10 Zentimeter sind 1 Dezimeter.", tr: "1 desimetre: babanın eli aşağı yukarı bu genişliktedir." }, // NEW
  m: { de: "1 Meter: so lang ist ein grosser Schritt von Papa.", tr: "1 metre: babanın büyük bir adımı bu kadar uzundur." }, // NEW
  km: { de: "1 Kilometer: so weit gehst du in einer Viertelstunde.", tr: "1 kilometre: çeyrek saatte aşağı yukarı bu kadar yürürsün." }, // NEW
  g: { de: "1 Gramm: so schwer ist eine Büroklammer ungefähr.", tr: "1 gram: bir ataş aşağı yukarı bu kadar ağırdır." }, // NEW
  kg: { de: "1 Kilogramm: so schwer ist ein Paket Mehl.", tr: "1 kilogram: bir paket un bu kadar ağırdır." }, // NEW
  l: { de: "1 Liter: so viel Milch ist in einer Packung.", tr: "1 litre: bir kutu sütte bu kadar süt vardır." }, // NEW
  dl: { de: "1 Deziliter: so viel passt in ein kleines Glas.", tr: "1 desilitre: küçük bir bardağa bu kadar sığar." }, // NEW
  half: { de: "Ein halber Liter: so viel passt in eine kleine Wasserflasche.", tr: "Yarım litre: küçük bir su şişesine bu kadar sığar." }, // NEW
};

export const T = {
  title: { de: "Welche Einheit passt?", tr: "Hangi birim uyar?" }, // NEW

  intro: {
    a: { de: "Miau! Ich baue ein Museum. Jedes Ding bekommt ein Schild mit einer Zahl.", tr: "Miyav! Bir müze kuruyorum. Her şeyin üstünde sayı yazan bir etiketi olacak." }, // NEW
    b: { de: "Aber eine Zahl allein sagt wenig. 18 was? 18 Zentimeter oder 18 Kilo? Hilfst du mir?", tr: "Ama tek başına bir sayı az şey söyler. 18 ne? 18 santimetre mi, 18 kilo mu? Bana yardım eder misin?" }, // NEW
    help: { de: "Klick auf Los geht's, dann fangen wir an.", tr: "Hadi başlayalım'a tıkla, sonra başlıyoruz." }, // NEW
  },

  ask: {
    scene: { de: "Zuerst die Frage. Wie lang ist es? Wie schwer ist es? Wie viel passt hinein? Jede Frage hat ihre eigenen Einheiten.", tr: "Önce soru. Ne kadar uzun? Ne kadar ağır? İçine ne kadar sığar? Her sorunun kendi birimleri var." }, // NEW
    do: { de: "Leg jedes Ding auf das passende Regal. Zieh es hin, oder tipp zuerst auf das Ding, dann auf das Regal.", tr: "Her şeyi uyan rafa koy. Sürükle, ya da önce şeye, sonra rafa dokun." }, // NEW
    hint: { de: "Leg jedes Ding auf das passende Regal.", tr: "Her şeyi uyan rafa koy." }, // NEW
    help: { de: "Liegt es auf der Waage, fragen wir: wie schwer? Ist Wasser drin, fragen wir: wie viel passt hinein? Sonst messen wir mit dem Lineal: wie lang?", tr: "Terazideyse sorarız: ne kadar ağır? İçinde su varsa sorarız: içine ne kadar sığar? Öbürlerini cetvelle ölçeriz: ne kadar uzun?" }, // NEW
    miss: { de: "Hmm, schau auf das Bild. Liegt es auf einer Waage? Ist Wasser drin? Oder messen wir es mit dem Lineal?", tr: "Hmm, resme bak. Terazide mi duruyor? İçinde su mu var? Yoksa onu cetvelle mi ölçeriz?" }, // NEW
    done: { de: "Schnurr! Für lang nehmen wir Meter und Zentimeter. Für schwer Kilo und Gramm. Für hinein Liter.", tr: "Mır mır! Uzunluk için metre ve santimetre. Ağırlık için kilogram ve gram. Sıvı için litre." }, // NEW
  },

  refs: {
    scene: { de: "Jetzt brauchen wir ein Gefühl für die Einheiten. Tipp jede Karte an. Ich zeige dir ein Ding, das so gross ist.", tr: "Şimdi birimleri tanıyalım. Her karta dokun. Sana o büyüklükte bir şey göstereceğim." }, // NEW
    hint: { de: "Tipp jede Karte an.", tr: "Her karta dokun." }, // NEW
    help: { de: "Auf jeder Karte steht eine Einheit. Tipp sie an, dann siehst und hörst du ein Ding dazu. Danach klick auf Weiter.", tr: "Her kartta bir birim yazıyor. Ona dokun, ona uyan bir şeyi görür ve duyarsın. Sonra Devam'a tıkla." }, // NEW
    done: { de: "Diese Dinge kennst du. Sie helfen dir beim Schätzen. Klick auf Weiter.", tr: "Bu şeyleri tanıyorsun. Tahmin ederken sana yardım ederler. Devam'a tıkla." }, // NEW
  },

  fit: {
    scene: { de: "Jetzt die Schilder. Auf jedem fehlt die Einheit. Welche passt? Tipp sie an.", tr: "Şimdi etiketler. Her birinde birim eksik. Hangisi uyar? Ona dokun." }, // NEW
    hint: { de: "Tipp auf die Einheit, die passt.", tr: "Uyan birime dokun." }, // NEW
    help: { de: "Denk an die Karten von vorhin: Finger, Schritt, Viertelstunde, Mehl, Milch. Was passt zur Zahl auf dem Schild? Tipp die Einheit an.", tr: "Az önceki kartları düşün: parmak, adım, çeyrek saat, un, süt. Etiketteki sayıya hangisi uyar? Birime dokun." }, // NEW
    pencil: { de: "Das Schild am Bleistift: 18. Welche Einheit passt?", tr: "Kalemin etiketi: 18. Hangi birim uyar?" }, // NEW
    pencilRight: { de: "Schnurr! Der Bleistift ist 18 Zentimeter lang.", tr: "Mır mır! Kalem 18 santimetre uzunluğunda." }, // NEW
    door: { de: "Das Schild an der Tür: 2. Welche Einheit passt?", tr: "Kapının etiketi: 2. Hangi birim uyar?" }, // NEW
    doorRight: { de: "Schnurr! Die Tür ist 2 Meter hoch. Das sind etwa zwei grosse Schritte.", tr: "Mır mır! Kapı 2 metre yüksekliğinde. Aşağı yukarı iki büyük adım kadar." }, // NEW
    road: { de: "Das Schild am Weg zu Omas Dorf: 5. Welche Einheit passt?", tr: "Babaannenin köyüne giden yolun etiketi: 5. Hangi birim uyar?" }, // NEW
    roadRight: { de: "Schnurr! 5 Kilometer. Ein weiter Weg, da fahren wir mit dem Velo.", tr: "Mır mır! 5 kilometre. Uzun bir yol, bisikletle gideriz." }, // NEW
    apple: { de: "Das Schild am Apfel: 200. Welche Einheit passt?", tr: "Elmanın etiketi: 200. Hangi birim uyar?" }, // NEW
    appleRight: { de: "Schnurr! Der Apfel wiegt 200 Gramm.", tr: "Mır mır! Elma 200 gram gelir." }, // NEW
    bathtub: { de: "Das Schild an der Badewanne: 150. So viel Wasser passt hinein. Welche Einheit passt?", tr: "Küvetin etiketi: 150. İçine bu kadar su sığar. Hangi birim uyar?" }, // NEW
    bathtubRight: { de: "Schnurr! In der Badewanne sind 150 Liter Wasser.", tr: "Mır mır! Küvette 150 litre su var." }, // NEW
    tooBig: { de: "Hmm, stell dir das vor. Das Ding wäre riesig! Probier eine kleinere Einheit.", tr: "Hmm, bir düşün. O zaman kocaman olurdu! Daha küçük bir birim dene." }, // NEW
    tooSmall: { de: "Hmm, stell dir das vor. Das Ding wäre winzig! Probier eine grössere Einheit.", tr: "Hmm, bir düşün. O zaman minicik olurdu! Daha büyük bir birim dene." }, // NEW
    otherKind: { de: "Hmm, diese Einheit gehört zu einer anderen Frage. Schau, was wir hier messen.", tr: "Hmm, bu birim başka bir sorunun birimi. Burada neyi ölçtüğümüze bak." }, // NEW
    done: { de: "Alle Schilder sind fertig. Klick auf Weiter.", tr: "Bütün etiketler hazır. Devam'a tıkla." }, // NEW
  },

  claim: {
    scene: { de: "Ich habe auch ein Schild geschrieben. Für meinen Maikäfer!", tr: "Ben de bir etiket yazdım. Mayıs böceğim için!" }, // NEW
    claim: { de: "Der Maikäfer ist 3 Meter lang. Das stimmt sicher!", tr: "Mayıs böceği 3 metre uzunluğunda. Kesin doğru!" }, // NEW
    hint: { de: "Stimmt das? Klick auf deine Antwort.", tr: "Doğru mu? Cevabına tıkla." }, // NEW
    help: { de: "Ich sage: Der Maikäfer ist 3 Meter lang. Ein Meter ist ein grosser Schritt. Stimmt das? Klick auf eine Antwort.", tr: "Ben mayıs böceği 3 metre uzunluğunda diyorum. Bir metre büyük bir adımdır. Doğru mu? Bir cevaba tıkla." }, // NEW
    check: { de: "Prüfen wir es! Ich lege 3 Meter neben den Käfer.", tr: "Hadi kontrol edelim! Böceğin yanına 3 metre koyuyorum." }, // NEW
    oops: { de: "Oh! Ein Käfer, so lang wie ein kleines Auto? Da habe ich mich vertan!", tr: "Aa! Küçük bir araba kadar uzun bir böcek mi? Yanılmışım!" }, // NEW
    both: { de: "Wir haben beide Meter gesagt. Jetzt wissen wir es besser.", tr: "İkimiz de metre dedik. Artık daha iyi biliyoruz." }, // NEW
    fix: { de: "Welche Einheit passt zum Käfer? Tipp sie an.", tr: "Böceğe hangi birim uyar? Ona dokun." }, // NEW
    fixHint: { de: "Tipp auf die Einheit, die passt.", tr: "Uyan birime dokun." }, // NEW
    fixed: { de: "Schnurr! 3 Zentimeter. So klein passt er auf deinen Finger.", tr: "Mır mır! 3 santimetre. Bu kadar küçük, parmağına sığar." }, // NEW
  },

  why: {
    ask: { de: "Warum passt Zentimeter zum Käfer? Lies die Karten. Klick auf den Grund, der passt.", tr: "Böceğe neden santimetre uyar? Kartları oku. Uyan nedene tıkla." }, // NEW
    hint: { de: "Klick auf den Grund, der passt.", tr: "Uyan nedene tıkla." }, // NEW
    help: { de: "Warum passt Zentimeter? Klick auf eine Karte. Den Lautsprecher auf der Karte kannst du antippen, dann hörst du sie.", tr: "Neden santimetre uyar? Bir karta tıkla. Kartın üstündeki hoparlöre dokunursan onu dinlersin." }, // NEW
    gentleB: { de: "Hmm, die Zahl allein sagt wenig. 3 Meter sind so lang wie ein Auto. 3 Zentimeter so lang wie ein Käfer.", tr: "Hmm, sayı tek başına az şey söyler. 3 metre bir araba kadar uzundur. 3 santimetre bir böcek kadar." }, // NEW
    gentleC: { de: "Hmm, schnell oder langsam ist eine andere Frage. Wir fragen: Wie lang ist er? Schau, wie klein der Käfer ist.", tr: "Hmm, hızlı ya da yavaş başka bir soru. Biz soruyoruz: Ne kadar uzun? Bak, böcek ne kadar küçük." }, // NEW
    right: { de: "Schnurr! Genau. Zuerst denkst du an ein Ding, das du kennst. Dann wählst du die Einheit.", tr: "Mır mır! Bildin. Önce tanıdığın bir şeyi düşünürsün. Sonra birimi seçersin." }, // NEW
  },
  // The why cards sit at the top level: text:check reads them as T.<key> beside the WhyChooser.
  whyA: { de: "Der Käfer ist so klein wie ein Finger. Darum passt Zentimeter.", tr: "Böcek bir parmak kadar küçük. Bu yüzden santimetre uyar." }, // NEW
  whyB: { de: "Die Zahl auf dem Schild ist klein. Darum passt jede Einheit.", tr: "Etiketteki sayı küçük. Bu yüzden her birim uyar." }, // NEW
  whyC: { de: "Käfer krabbeln ganz schnell. Darum passt Zentimeter.", tr: "Böcekler çok hızlı yürür. Bu yüzden santimetre uyar." }, // NEW

  idea: {
    idea: { de: "So findest du die Einheit: Frag zuerst, was du misst. Lang, schwer, hinein, Zeit oder Geld?", tr: "Birimi şöyle bulursun: Önce neyi ölçtüğünü sor. Uzunluk mu, ağırlık mı, sıvı mı, zaman mı, para mı?" }, // NEW
    size: { de: "Dann denk an ein Ding, das du kennst. Kleine Dinge bekommen kleine Einheiten, grosse Dinge grosse.", tr: "Sonra tanıdığın bir şeyi düşün. Küçük şeylere küçük birimler, büyük şeylere büyük birimler." }, // NEW
    useful: { de: "Das hilft beim Einkaufen, beim Backen und wenn du einen Weg planst.", tr: "Bu, alışverişte, kek yaparken ve bir yolu planlarken işine yarar." }, // NEW
    hint: { de: "Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
    help: { de: "Du weisst jetzt: Zuerst die Frage, dann ein Ding, das du kennst. Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Artık biliyorsun: Önce soru, sonra tanıdığın bir şey. Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
    more: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  },

  ex: {
    ex1: { de: "Wie schwer ist ein Apfel? Hier steht die Einheit schon. Tipp auf die Zahl, die passt.", tr: "Bir elma ne kadar ağır? Burada birim yazıyor. Uyan sayıya dokun." }, // NEW
    ex1Miss: { de: "Hmm, denk an das Paket Mehl. Es wiegt 1000 Gramm. Der Apfel ist viel leichter.", tr: "Hmm, un paketini düşün. 1000 gram gelir. Elma ondan çok daha hafif." }, // NEW
    ex1MissSmall: { de: "Hmm, denk an die Büroklammer. Sie wiegt 1 Gramm. Der Apfel ist viel schwerer als 20 Büroklammern.", tr: "Hmm, ataşı düşün. 1 gram gelir. Elma 20 ataştan çok daha ağır." }, // NEW
    ex1Right: { de: "Schnurr! Etwa 200 Gramm. Fünf Äpfel sind schon ein Kilo.", tr: "Mır mır! Aşağı yukarı 200 gram. Beş elma bir kilo eder." }, // NEW
    ex2: { de: "Zähneputzen dauert 3. 3 was? Tipp auf die Einheit, die passt.", tr: "Diş fırçalamak 3 sürer. 3 ne? Uyan birime dokun." }, // NEW
    ex2Right: { de: "Schnurr! 3 Minuten. So lange putzt du am Abend deine Zähne.", tr: "Mır mır! 3 dakika. Akşamları dişlerini bu kadar fırçalarsın." }, // NEW
    ex3: { de: "Auf dieser Münze steht 20. 20 was? Tipp auf die Einheit, die passt.", tr: "Bu madenî paranın üstünde 50 yazıyor. 50 ne? Uyan birime dokun." }, // NEW
    ex3Right: { de: "Schnurr! 20 Rappen. Auf der Note mit 20 sind es 20 Franken.", tr: "Mır mır! 50 kuruş. Üstünde 50 yazan kâğıt para 50 lira eder." }, // NEW
    done: { de: "Fertig! Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bitti! Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
    doneLast: { de: "Fertig! Jetzt kannst du üben. Klick auf Jetzt üben.", tr: "Bitti! Şimdi alıştırma yapabilirsin. Şimdi dene'ye tıkla." }, // NEW
  },

  practice: {
    unit: { de: "Auf dem Schild fehlt die Einheit. Welche passt?", tr: "Etikette birim eksik. Hangisi uyar?" }, // NEW
    unitHint: { de: "Tipp auf die Einheit, die passt.", tr: "Uyan birime dokun." }, // NEW
    unitHelp: { de: "Schau das Ding an. Denk an ein Ding, das du kennst: Finger, Schritt, Mehl oder Milch. Dann tipp auf die Einheit.", tr: "Şeye bak. Tanıdığın bir şeyi düşün: parmak, adım, un ya da süt. Sonra birime dokun." }, // NEW
    kind: { de: "Was fragen wir bei diesem Ding? Tipp auf die Frage, die passt.", tr: "Bu şey için ne soruyoruz? Uyan soruya dokun." }, // NEW
    kindHelp: { de: "Schau das Ding an. Messen wir es mit dem Lineal, mit der Waage oder mit der Uhr? Giessen wir etwas hinein, oder zahlen wir damit? Dann tipp auf die Frage.", tr: "Şeye bak. Onu cetvelle mi, teraziyle mi, saatle mi ölçeriz? İçine bir şey mi dökeriz, yoksa onunla mı öderiz? Sonra soruya dokun." }, // NEW
    kindHint: { de: "Tipp auf die Frage, die passt.", tr: "Uyan soruya dokun." }, // NEW
    kindRight: { de: "Schnurr! Genau diese Frage passt.", tr: "Mır mır! Tam bu soru uyar." }, // NEW
    kindMiss: { de: "Hmm, schau auf das Bild. Was wollen wir bei diesem Ding wissen?", tr: "Hmm, resme bak. Bu şey için neyi öğrenmek istiyoruz?" }, // NEW
    value: { de: "Hier fehlt die Zahl. Welche passt?", tr: "Burada sayı eksik. Hangisi uyar?" }, // NEW
    valueHint: { de: "Tipp auf die Zahl, die passt.", tr: "Uyan sayıya dokun." }, // NEW
    valueHelp: { de: "Die Einheit steht schon da. Denk an ein Ding, das du kennst. Ist dein Ding viel grösser oder viel kleiner?", tr: "Birim zaten yazıyor. Tanıdığın bir şeyi düşün. Bu şey ondan çok daha büyük mü, çok daha küçük mü?" }, // NEW
    valueMiss: { de: "Hmm, stell dir das Ding vor. Passt die Zahl zu seiner Grösse?", tr: "Hmm, o şeyi gözünün önüne getir. Sayı büyüklüğüne uyuyor mu?" }, // NEW
    claim: { de: "Ich habe dieses Schild geschrieben. Stimmt es?", tr: "Bu etiketi ben yazdım. Doğru mu?" }, // NEW
    claimHint: { de: "Stimmt das? Klick auf Ja oder Nein.", tr: "Doğru mu? Evet'e ya da Hayır'a tıkla." }, // NEW
    claimHelp: { de: "Schau das Ding und das Schild an. Denk an ein Ding, das du kennst. Dann klick auf Ja oder Nein.", tr: "Şeye ve etikete bak. Tanıdığın bir şeyi düşün. Sonra Evet'e ya da Hayır'a tıkla." }, // NEW
    claimRight: { de: "Schau, es passt. Diesmal stimmt mein Schild!", tr: "Bak, uyuyor. Bu sefer etiketim doğru!" }, // NEW
    oopsBig: { de: "Oh! So wäre das Ding riesig. Da habe ich mich vertan.", tr: "Aa! O zaman kocaman olurdu. Yanılmışım." }, // NEW
    oopsSmall: { de: "Oh! So wäre das Ding winzig. Da habe ich mich vertan.", tr: "Aa! O zaman minicik olurdu. Yanılmışım." }, // NEW
    fix: { de: "Welche Einheit passt? Tipp sie an.", tr: "Hangi birim uyar? Ona dokun." }, // NEW
    right: { de: "Schnurr! Das Schild stimmt.", tr: "Mır mır! Etiket doğru." }, // NEW
    doneHint: { de: "Nochmal oder Steiler? Du wählst.", tr: "Bir daha mı, daha zor mu? Sen seç." }, // NEW
    doneHelp: { de: "Fertig! Klick auf Nochmal. Oder probier Steiler.", tr: "Bitti! Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW
  },

  praise: { de: "Du hast es gewusst. Danke!", tr: "Sen biliyordun. Teşekkürler!" }, // NEW
  next: { de: "Fertig! Klick auf Weiter.", tr: "Bitti! Devam'a tıkla." }, // NEW

  // Labels: shown or read by screen readers, never spoken by KI-tty.
  L: {
    museum: { de: "KI-ttys Messmuseum", tr: "KI-tty'nin Ölçü Müzesi" }, // NEW
    shelfLength: { de: "Wie lang?", tr: "Ne kadar uzun?" }, // NEW
    shelfMass: { de: "Wie schwer?", tr: "Ne kadar ağır?" }, // NEW
    shelfVolume: { de: "Wie viel passt hinein?", tr: "İçine ne kadar sığar?" }, // NEW
    cards: { de: "Dinge", tr: "Şeyler" }, // NEW
    shelves: { de: "Regale", tr: "Raflar" }, // NEW
    refs: { de: "Karten", tr: "Kartlar" }, // NEW
    sign: { de: "Schild", tr: "Etiket" }, // NEW
    blank: { de: "Einheit fehlt", tr: "Birim eksik" }, // NEW
    noNumber: { de: "Zahl fehlt", tr: "Sayı eksik" }, // NEW
    units: { de: "Einheiten zur Wahl", tr: "Seçilecek birimler" }, // NEW
    numbers: { de: "Zahlen zur Wahl", tr: "Seçilecek sayılar" }, // NEW
    kinds: { de: "Fragen zur Wahl", tr: "Seçilecek sorular" }, // NEW
    beetle: { de: "Maikäfer", tr: "Mayıs böceği" }, // NEW
    strip: { de: "3 Meter, drei grosse Schritte", tr: "3 metre, üç büyük adım" }, // NEW
    car: { de: "Kleines Auto", tr: "Küçük araba" }, // NEW
    kindLength: { de: "lang", tr: "uzunluk" }, // NEW
    kindMass: { de: "schwer", tr: "ağırlık" }, // NEW
    kindVolume: { de: "hinein", tr: "sıvı" }, // NEW
    kindTime: { de: "Zeit", tr: "zaman" }, // NEW
    kindMoney: { de: "Geld", tr: "para" }, // NEW
    cardHalf: { de: "Karte, ein halber Liter", tr: "Kart, yarım litre" }, // NEW
    halfFace: { de: "Ein halber Liter", tr: "yarım litre" }, // NEW
  },
  /** A reference card's name for screen readers: "Karte, 1 Zentimeter". */
  card: (word: Bi): Bi => ({ de: `Karte, 1 ${word.de}`, tr: `Kart, 1 ${word.tr}` }), // NEW
};
