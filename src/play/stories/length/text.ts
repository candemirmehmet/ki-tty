// Story "length": Papa builds KI-tty a new bed. She measures from the 0, reads mm between two cm, lays ten strips
// of 10 cm into a metre, sorts things by the unit that fits, and learns 1 km = 1000 m. Every line here is NEW: a
// draft without a native-speaker review (ADR-0015). Spoken lines never say "cm", "mm" or a symbol; those are
// screen text only. The verdict pair is KIT.yes / KIT.no (D6).
import type { Bi } from "../../kit/index.ts";
import type { FitId, ObjId } from "./draws.ts";

/** The things on the ruler. Labels for the Piece and screen readers, never spoken. */
export const OBJ_NAME: Readonly<Record<ObjId, Bi>> = {
  pencil: { de: "Bleistift", tr: "Kurşun kalem" }, // NEW
  crayon: { de: "Farbstift", tr: "Boya kalemi" }, // NEW
  eraser: { de: "Radiergummi", tr: "Silgi" }, // NEW
  key: { de: "Schlüssel", tr: "Anahtar" }, // NEW
  spoon: { de: "Löffel", tr: "Kaşık" }, // NEW
  comb: { de: "Kamm", tr: "Tarak" }, // NEW
  straw: { de: "Trinkhalm", tr: "Pipet" }, // NEW
  brush: { de: "Zahnbürste", tr: "Diş fırçası" }, // NEW
  paw: { de: "KI-ttys Pfote", tr: "KI-tty'nin patisi" }, // NEW
};

/** The things of the unit practice, shown under their picture. Never spoken. */
export const FIT_NAME: Readonly<Record<FitId, Bi>> = {
  ant: { de: "Ameise", tr: "Karınca" }, // NEW
  coin: { de: "Dicke einer Münze", tr: "Madeni paranın kalınlığı" }, // NEW
  pencil: { de: "Bleistift", tr: "Kurşun kalem" }, // NEW
  banana: { de: "Banane", tr: "Muz" }, // NEW
  spoon: { de: "Löffel", tr: "Kaşık" }, // NEW
  book: { de: "Buch", tr: "Kitap" }, // NEW
  door: { de: "Zimmertür", tr: "Oda kapısı" }, // NEW
  bed: { de: "Bett", tr: "Yatak" }, // NEW
  car: { de: "Auto", tr: "Araba" }, // NEW
  tent: { de: "Zelt", tr: "Çadır" }, // NEW
  wayOma: { de: "Weg zu Oma", tr: "Babaanneye giden yol" }, // NEW
  train: { de: "Zugfahrt", tr: "Tren yolculuğu" }, // NEW
  bike: { de: "Velotour", tr: "Bisiklet turu" }, // NEW
};

/** The four cards of the fits step. Never spoken. */
export const CARD_NAME: Readonly<Record<"ant" | "pencil" | "door" | "way", Bi>> = {
  ant: { de: "Ameise", tr: "Karınca" }, // NEW
  pencil: { de: "Bleistift", tr: "Kurşun kalem" }, // NEW
  door: { de: "Zimmertür", tr: "Oda kapısı" }, // NEW
  way: { de: "Weg zum Laden", tr: "Dükkâna giden yol" }, // NEW
};

export const T = {
  title: { de: "Wie lang ist das?", tr: "Ne kadar uzun?" }, // NEW

  intro: {
    a: { de: "Miau! Papa baut mir ein neues Bett. Dafür braucht er Masse: Wie lang ist was?", tr: "Miyav! Baba bana yeni bir yatak yapıyor. Bunun için ölçüler lazım: Ne ne kadar uzun?" }, // NEW
    b: { de: "In deinem Etui liegt ein Lineal. Damit messen wir zusammen!", tr: "Kalem kutunda bir cetvel var. Onunla birlikte ölçelim!" }, // NEW
    help: { de: "Klick auf Los geht's, dann fangen wir an.", tr: "Hadi başlayalım'a tıkla, sonra başlıyoruz." }, // NEW
  },

  ruler: {
    look: { de: "Schau dir das Lineal an. Die grossen Zahlen sind Zentimeter. Ganz links steht die Null.", tr: "Cetvele bak. Büyük sayılar santimetre. En solda sıfır yazıyor." }, // NEW
    do: { de: "Leg den Bleistift auf das Lineal. Sein Ende kommt genau an die Null.", tr: "Kalemi cetvelin üstüne koy. Arka ucu tam sıfıra gelsin." }, // NEW
    hint: { de: "Leg den Bleistift an die Null.", tr: "Kalemi sıfıra koy." }, // NEW
    help: { de: "Zieh den Bleistift auf dem Lineal an die Null. Oder tipp zuerst auf den Bleistift, dann auf die Null.", tr: "Kalemi cetvelin üstünde sıfıra sürükle. Ya da önce kaleme, sonra sıfıra dokun." }, // NEW
    zero: { de: "Messen beginnt bei der Null. Leg den Bleistift an die Null.", tr: "Ölçmeye sıfırdan başlarız. Kalemi sıfıra koy." }, // NEW
    read: { de: "Gut! Wo hört der Bleistift auf? Tipp auf die Zahl an seiner Spitze.", tr: "Güzel! Kalem nerede bitiyor? Ucundaki sayıya dokun." }, // NEW
    readHint: { de: "Tipp auf die Zahl an der Spitze.", tr: "Ucundaki sayıya dokun." }, // NEW
    readHelp: { de: "Fahr mit dem Finger von der Spitze gerade nach unten zum Lineal. Dort steht eine Zahl. Tipp darauf.", tr: "Parmağınla kalemin ucundan dümdüz aşağı, cetvele in. Orada bir sayı var. Ona dokun." }, // NEW
    miss: { de: "Hmm, schau genau auf die Spitze. Welche Zahl steht direkt darunter?", tr: "Hmm, uca iyi bak. Tam altında hangi sayı var?" }, // NEW
    right: { de: "Schnurr! Der Bleistift ist 12 Zentimeter lang.", tr: "Mır mır! Kalem 12 santimetre uzunluğunda." }, // NEW
  },

  claim: {
    scene: { de: "Jetzt messe ich! Mein Farbstift liegt auch auf dem Lineal.", tr: "Şimdi ben ölçüyorum! Boya kalemim de cetvelin üstünde." }, // NEW
    claim: { de: "Ich lese an der Spitze ab: 9. Mein Farbstift ist 9 Zentimeter lang!", tr: "Ucundaki sayıyı okuyorum: 9. Boya kalemim 9 santimetre!" }, // NEW
    hint: { de: "Stimmt das? Klick auf deine Antwort.", tr: "Doğru mu? Cevabına tıkla." }, // NEW
    help: { de: "Ich sage: 9 Zentimeter. Schau, wo der Farbstift beginnt. Dann klick auf eine Antwort.", tr: "Ben 9 santimetre diyorum. Boya kaleminin nerede başladığına bak. Sonra bir cevaba tıkla." }, // NEW
    check: { de: "Prüfen wir es! Schieb den Farbstift an die Null.", tr: "Hadi kontrol edelim! Boya kalemini sıfıra kaydır." }, // NEW
    checkHint: { de: "Schieb den Farbstift an die Null.", tr: "Boya kalemini sıfıra kaydır." }, // NEW
    checkHelp: { de: "Zieh den Farbstift nach links, bis sein Ende bei der Null liegt. Oder tipp ihn an und dann die Null.", tr: "Boya kalemini, arka ucu sıfıra gelene kadar sola sürükle. Ya da önce ona, sonra sıfıra dokun." }, // NEW
    oops: { de: "Oh! Jetzt ist die Spitze bei 7. Er ist 7 Zentimeter lang. Ich habe bei der 2 angefangen. Da habe ich mich vertan!", tr: "Aa! Şimdi uç 7'de. Boya kalemi 7 santimetre. Ben 2'den başlamışım. Yanılmışım!" }, // NEW
    both: { de: "Wir haben beide 9 gesagt. Jetzt wissen wir es.", tr: "İkimiz de 9 dedik. Artık biliyoruz." }, // NEW
    card: { de: "9 cm", tr: "9 cm" }, // NEW
  },

  why: {
    ask: { de: "Warum ist der Farbstift 7 Zentimeter lang? Lies die Karten. Klick auf den Grund, der passt.", tr: "Boya kalemi neden 7 santimetre? Kartları oku. Uyan nedene tıkla." }, // NEW
    hint: { de: "Klick auf den Grund, der passt.", tr: "Uyan nedene tıkla." }, // NEW
    help: { de: "Warum 7 Zentimeter? Klick auf eine Karte. Tippst du den Lautsprecher an, hörst du sie.", tr: "Neden 7 santimetre? Bir karta tıkla. Hoparlöre dokunursan onu dinlersin." }, // NEW
    gentleB: { de: "Hmm, die Spitze zählt wie jedes Stück. Schau, wo der Farbstift beginnt.", tr: "Hmm, uç da her parça gibi sayılır. Boya kaleminin nerede başladığına bak." }, // NEW
    gentleC: { de: "Hmm, das Lineal reicht bis 20. Schau, wo der Farbstift beginnt.", tr: "Hmm, cetvel 20'ye kadar gidiyor. Boya kaleminin nerede başladığına bak." }, // NEW
    right: { de: "Schnurr! Genau! Messen beginnt bei der Null. Oder du zählst die Zentimeter vom Anfang bis zur Spitze.", tr: "Mır mır! Bildin! Ölçmeye sıfırdan başlanır. Ya da baştan uca kadar santimetreleri sayarsın." }, // NEW
  },
  // The why cards sit at the top level: text:check reads them as T.<key> beside the WhyChooser.
  whyA: { de: "Gemessen wird ab der Null. Er lag zuerst ab der 2.", tr: "Sıfırdan ölçülür. Kalem önce 2'den başlıyordu." }, // NEW
  whyB: { de: "Die Spitze ist dünn. Darum zählt sie 2 weniger.", tr: "Kalemin ucu ince. Bu yüzden 2 eksik sayılır." }, // NEW
  whyC: { de: "Das Lineal ist kurz. Darum fehlen 2 Zentimeter.", tr: "Cetvel kısa. Bu yüzden 2 santimetre eksik." }, // NEW

  mm: {
    zoom: { de: "Schau ganz nah hin. Zwischen zwei Zahlen sind zehn kleine Schritte.", tr: "Çok yakından bak. İki sayının arasında on küçük adım var." }, // NEW
    idea: { de: "Jeder kleine Schritt ist 1 Millimeter. 10 Millimeter sind 1 Zentimeter.", tr: "Her küçük adım 1 milimetre. 10 milimetre 1 santimetre eder." }, // NEW
    do: { de: "Mein Radiergummi ist länger als 3 Zentimeter. Zähl die kleinen Schritte nach der 3. Tipp auf den Strich an seinem Ende.", tr: "Silgim 3 santimetreden uzun. 3'ten sonraki küçük adımları say. Ucundaki çizgiye dokun." }, // NEW
    hint: { de: "Tipp auf den Strich am Ende des Radiergummis.", tr: "Silginin ucundaki çizgiye dokun." }, // NEW
    help: { de: "Bei der 3 sind 3 Zentimeter. Zähl von dort die kleinen Schritte bis zum Ende. Dann tipp auf den Strich.", tr: "3'te 3 santimetre var. Oradan uca kadar küçük adımları say. Sonra çizgiye dokun." }, // NEW
    miss: { de: "Hmm, zähl die kleinen Schritte nach der 3 nochmal, einen nach dem anderen.", tr: "Hmm, 3'ten sonraki küçük adımları bir daha, tek tek say." }, // NEW
    right: { de: "Schnurr! 3 Zentimeter und 5 Millimeter. Das sind zusammen 35 Millimeter.", tr: "Mır mır! 3 santimetre 5 milimetre. Hepsi birlikte 35 milimetre eder." }, // NEW
  },

  // Step 5 opened in Turkish (D3: mm only in examples and steep): count the cm of an eraser that starts at 3.
  // Kept on a language switch, so both languages.
  count: {
    look: { de: "Mein Radiergummi liegt auf dem Lineal. Er beginnt bei der 3.", tr: "Silgim cetvelin üstünde. 3'ten başlıyor." }, // NEW
    do: { de: "Zähl die Zentimeter vom Anfang bis zur Spitze. Wie lang ist er?", tr: "Baştan uca kadar santimetreleri say. Silgi ne kadar uzun?" }, // NEW
    hint: { de: "Zähl die Zentimeter. Dann tipp auf die Zahl.", tr: "Santimetreleri say. Sonra sayıya dokun." }, // NEW
    help: { de: "Leg den Finger auf die 3. Zähl jeden Zentimeter bis zur Spitze. Dann tipp auf die Zahl.", tr: "Parmağını 3'e koy. Uca kadar her santimetreyi say. Sonra sayıya dokun." }, // NEW
    miss: { de: "Hmm, zähl die Zentimeter nochmal, einen nach dem anderen.", tr: "Hmm, santimetreleri bir daha, tek tek say." }, // NEW
    right: { de: "Schnurr! Von der 3 bis zur 7 sind es 4 Zentimeter.", tr: "Mır mır! 3'ten 7'ye 4 santimetre." }, // NEW
  },

  meter: {
    scene: { de: "Und wie lang bin ich? Ich bin zu lang für das Lineal! Papa bringt seinen Doppelmeter.", tr: "Peki ben ne kadar uzunum? Cetvel bana kısa geliyor! Baba katlanır metresini getiriyor." }, // NEW
    do: { de: "Ein Meter ist lang. Leg zehn Streifen von je 10 Zentimetern hintereinander.", tr: "Bir metre uzundur. Her biri 10 santimetre olan on şeridi arka arkaya diz." }, // NEW
    hint: { de: "Leg die Streifen hintereinander.", tr: "Şeritleri arka arkaya diz." }, // NEW
    help: { de: "Zieh einen Streifen in das nächste freie Feld. Oder tipp zuerst auf einen Streifen, dann auf das Feld. Zehn Streifen füllen den Meter.", tr: "Bir şeridi sıradaki boş yere sürükle. Ya da önce bir şeride, sonra o yere dokun. On şerit bir metreyi doldurur." }, // NEW
    count: { de: "Zählen wir in Zehnerschritten!", tr: "Hadi onar onar sayalım!" }, // NEW
    full: { de: "100 Zentimeter sind 1 Meter. Etwa so lang ist ein grosser Schritt von Papa.", tr: "100 santimetre 1 metre eder. Babanın büyük bir adımı aşağı yukarı bu kadar uzundur." }, // NEW
    // Per language (owner question 3): German names the dm (LP21 e, AT); Turkish says the strips' sum.
    dm: { de: "Ein Streifen von 10 Zentimetern heisst auch 1 Dezimeter. 10 Dezimeter sind 1 Meter.", tr: "On şerit, on kere 10 santimetre eder." }, // NEW
    bed: { de: "Mein Bett soll 1 Meter und 20 Zentimeter lang werden. Wie viele Zentimeter sind das?", tr: "Yatağım 1 metre 20 santimetre olacak. Bu kaç santimetre eder?" }, // NEW
    bedHint: { de: "Tipp auf die Zahl, die passt.", tr: "Uyan sayıya dokun." }, // NEW
    bedHelp: { de: "1 Meter sind 100 Zentimeter. Dazu kommen noch 20 Zentimeter. Tipp auf die Zahl.", tr: "1 metre 100 santimetre eder. Üstüne 20 santimetre daha gelir. Sayıya dokun." }, // NEW
    bedMiss: { de: "Hmm, schau auf den Doppelmeter. 1 Meter sind 100 Zentimeter.", tr: "Hmm, metreye bak. 1 metre 100 santimetre eder." }, // NEW
    bedRight: { de: "Schnurr! 100 und 20 sind 120 Zentimeter. Papa sägt das Brett.", tr: "Mır mır! 100 ve 20, 120 santimetre eder. Baba tahtayı kesiyor." }, // NEW
  },

  fits: {
    scene: { de: "Für Kleines nehmen wir Millimeter oder Zentimeter. Für Grosses Meter. Für weite Wege Kilometer.", tr: "Küçük şeyler için milimetre ya da santimetre kullanırız. Büyük şeyler için metre. Uzun yollar için kilometre." }, // NEW
    km: { de: "1 Kilometer sind 1000 Meter. Zu Fuss gehst du etwa eine Viertelstunde.", tr: "1 kilometre 1000 metre eder. Yürüyerek aşağı yukarı çeyrek saat sürer." }, // NEW
    do: { de: "Papa holt ein Kissen im Laden. Welche Masseinheit passt zu jedem Bild? Leg jede Karte in ihre Schachtel.", tr: "Baba dükkândan bir yastık alıyor. Hangi ölçü birimi hangi resme uyar? Her kartı kendi kutusuna koy." }, // NEW
    hint: { de: "Leg jede Karte in die passende Schachtel.", tr: "Her kartı uyan kutuya koy." }, // NEW
    help: { de: "Ist es klein wie eine Ameise, lang wie ein Stift, gross wie eine Tür, oder ein weiter Weg? Zieh die Karte in die Schachtel mit dieser Einheit.", tr: "Karınca kadar küçük mü, kalem kadar uzun mu, kapı kadar büyük mü, yoksa uzun bir yol mu? Kartı o birimin kutusuna sürükle." }, // NEW
    // The three-card sort, opened in Turkish (D3: no ant, no mm box). Kept on a language switch, so both languages.
    scene3: { de: "Für Kleines nehmen wir Zentimeter. Für Grosses Meter. Für weite Wege Kilometer.", tr: "Küçük şeyler için santimetre kullanırız. Büyük şeyler için metre. Uzun yollar için kilometre." }, // NEW
    help3: { de: "Ist es lang wie ein Stift, gross wie eine Tür, oder ein weiter Weg? Zieh die Karte in die Schachtel mit dieser Einheit.", tr: "Kalem kadar uzun mu, kapı kadar büyük mü, yoksa uzun bir yol mu? Kartı o birimin kutusuna sürükle." }, // NEW
    miss: { de: "Hmm, stell dir das Ding neben dem Lineal vor. Wie viele Lineale braucht es?", tr: "Hmm, onu cetvelin yanında düşün. Kaç cetvel gerekir?" }, // NEW
    done: { de: "Schnurr! Jede Karte liegt in ihrer Schachtel.", tr: "Mır mır! Her kart kendi kutusunda." }, // NEW
  },

  idea: {
    // Per language, as meter.dm: German names the mm, Turkish keeps to MEB class 3 (D3).
    rules: { de: "Messen beginnt bei der Null. 10 Millimeter sind 1 Zentimeter. 100 Zentimeter sind 1 Meter. 1000 Meter sind 1 Kilometer.", tr: "Ölçmeye sıfırdan başlanır. 100 santimetre 1 metre eder. 1000 metre 1 kilometre eder." }, // NEW
    body: { de: "Dein Körper ist auch ein Lineal. Dein kleiner Finger ist etwa 1 Zentimeter breit. Deine Arme weit offen sind etwas mehr als 1 Meter.", tr: "Vücudun da bir cetvel. Serçe parmağın aşağı yukarı 1 santimetre genişliğinde. Kollarını iki yana açınca 1 metreden biraz fazla olur." }, // NEW
    useful: { de: "Das hilft beim Basteln, beim Bauen und auf dem Schulweg.", tr: "Bu, el işi yaparken, bir şey yaparken ve okul yolunda işine yarar." }, // NEW
    hint: { de: "Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
    help: { de: "Du weisst jetzt: Messen beginnt bei der Null. Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Artık biliyorsun: Ölçmeye sıfırdan başlanır. Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
    more: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  },

  ex1: {
    guess: { de: "Schätz zuerst: Wie lang ist meine Pfote? Tipp auf deine Schätzung.", tr: "Önce tahmin et: Patim ne kadar uzun? Tahminine dokun." }, // NEW
    measure: { de: "Jetzt messen wir. Leg meine Pfote an die Null.", tr: "Şimdi ölçelim. Patimi sıfıra koy." }, // NEW
    done: { de: "Meine Pfote ist 5 Zentimeter lang. Jetzt wissen wir es genau.", tr: "Patim 5 santimetre. Artık tam olarak biliyoruz." }, // NEW
  },
  ex2: {
    ask: { de: "Das Bett ist 1 Meter und 20 Zentimeter lang. Das Kissen ist 90 Zentimeter lang. Wie viel Platz bleibt am Fussende?", tr: "Yatak 1 metre 20 santimetre. Yastık 90 santimetre. Ayak ucunda ne kadar yer kalır?" }, // NEW
    help: { de: "1 Meter und 20 Zentimeter sind 120 Zentimeter. Nimm die 90 Zentimeter des Kissens weg. Tipp auf die Zahl.", tr: "1 metre 20 santimetre, 120 santimetre eder. Yastığın 90 santimetresini çıkar. Sayıya dokun." }, // NEW
    right: { de: "Schnurr! 120 minus 90 sind 30 Zentimeter. Da passt mein Spielzeug hin.", tr: "Mır mır! 120 eksi 90, 30 santimetre eder. Oraya oyuncağım sığar." }, // NEW
  },
  // ex3 in German: km to m. In Turkish (D3, MEB has no km conversion in class 3): which unit fits the trip. The
  // kind is chosen when she opens the example and kept on a language switch, so both kinds have both languages.
  ex3: {
    ask: { de: "Zu Oma sind es 2 Kilometer. Wie viele Meter sind das?", tr: "Babaanneye 2 kilometre var. Bu kaç metre eder?" }, // NEW
    help: { de: "1 Kilometer sind 1000 Meter. Bei 2 Kilometern sind es zweimal so viele. Tipp auf die Zahl.", tr: "1 kilometre 1000 metre eder. 2 kilometre bunun iki katıdır. Sayıya dokun." }, // NEW
    right: { de: "Schnurr! 2000 Meter. Das ist eine halbe Stunde zu Fuss.", tr: "Mır mır! 2000 metre. Yürüyerek yarım saat sürer." }, // NEW
    unitAsk: { de: "Wir fahren zu Oma. Der Weg ist lang. Welche Masseinheit passt für den Weg?", tr: "Babaanneye gidiyoruz. Yol uzun. Bu yol için hangi ölçü birimi uyar?" }, // NEW
    unitHelp: { de: "Ein weiter Weg wird in Kilometern gemessen. Tipp auf die Einheit, die passt.", tr: "Uzun bir yol kilometreyle ölçülür. Uyan birime dokun." }, // NEW
    unitRight: { de: "Schnurr! Kilometer. Der Weg zu Oma ist 2 Kilometer lang.", tr: "Mır mır! Kilometre. Babaanneye giden yol 2 kilometre." }, // NEW
  },
  ex: {
    look: { de: "Hmm, schau nochmal auf die Zahlen oben.", tr: "Hmm, yukarıdaki sayılara bir daha bak." }, // NEW
    done: { de: "Fertig! Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bitti! Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
    doneLast: { de: "Fertig! Jetzt kannst du üben. Klick auf Jetzt üben.", tr: "Bitti! Şimdi alıştırma yapabilirsin. Şimdi dene'ye tıkla." }, // NEW
  },

  p: {
    measure: { de: "Leg das Ding an die Null. Dann tipp auf die Zahl an seiner Spitze.", tr: "Onu sıfıra koy. Sonra ucundaki sayıya dokun." }, // NEW
    measureHint: { de: "Tipp auf die Zahl an der Spitze.", tr: "Ucundaki sayıya dokun." }, // NEW
    measureHelp: { de: "Das Ende liegt an der Null. Schau, wo die Spitze ist, und tipp auf die Zahl darunter.", tr: "Arka ucu sıfırda. Ucun nerede olduğuna bak ve altındaki sayıya dokun." }, // NEW
    slideHint: { de: "Schieb es an die Null.", tr: "Onu sıfıra kaydır." }, // NEW
    slideHelp: { de: "Zieh es nach links, bis sein Ende bei der Null liegt. Oder tipp es an und dann die Null.", tr: "Onu, arka ucu sıfıra gelene kadar sola sürükle. Ya da önce ona, sonra sıfıra dokun." }, // NEW
    zero: { de: "Messen beginnt bei der Null. Schieb es an die Null.", tr: "Ölçmeye sıfırdan başlarız. Onu sıfıra kaydır." }, // NEW
    offset: { de: "Dieses Ding beginnt bei einer anderen Zahl. Wie lang ist es?", tr: "Bu şey başka bir sayıdan başlıyor. Ne kadar uzun?" }, // NEW
    offsetHelp: { de: "Zähl die Zentimeter vom Anfang bis zur Spitze. Oder schieb es an die Null.", tr: "Baştan uca kadar santimetreleri say. Ya da onu sıfıra kaydır." }, // NEW
    mm: { de: "Wie viele Millimeter ist es lang?", tr: "Kaç milimetre uzunluğunda?" }, // NEW
    mmHelp: { de: "Jede Zahl auf dem Lineal sind 10 Millimeter. Zähl die kleinen Schritte dazu.", tr: "Cetveldeki her sayı 10 milimetredir. Küçük adımları da ekle." }, // NEW
    toCm: { de: "Wie viele Zentimeter sind das?", tr: "Bu kaç santimetre eder?" }, // NEW
    toCmHelp: { de: "Jeder Meter sind 100 Zentimeter. Zähl die Zentimeter dazu. Dann tipp auf die Zahl.", tr: "Her metre 100 santimetre eder. Santimetreleri de ekle. Sonra sayıya dokun." }, // NEW
    toM: { de: "Wie viele Meter und Zentimeter sind das?", tr: "Bu kaç metre kaç santimetre eder?" }, // NEW
    toMHelp: { de: "Je 100 Zentimeter sind 1 Meter. Was übrig bleibt, sind Zentimeter.", tr: "Her 100 santimetre 1 metre eder. Artan kısım santimetredir." }, // NEW
    toMRight: { de: "Schnurr! Genau so viele Meter und Zentimeter.", tr: "Mır mır! Tam o kadar metre ve santimetre." }, // NEW
    km: { de: "Wie viele Meter sind das?", tr: "Bu kaç metre eder?" }, // NEW
    kmHelp: { de: "1 Kilometer sind 1000 Meter. Ein halber Kilometer sind 500 Meter.", tr: "1 kilometre 1000 metre eder. Yarım kilometre 500 metredir." }, // NEW
    kmRight: { de: "Schnurr! Genau so viele Meter.", tr: "Mır mır! Tam o kadar metre." }, // NEW
    fit: { de: "Welche Masseinheit passt? Klick darauf.", tr: "Hangi ölçü birimi uyar? Ona tıkla." }, // NEW
    fitHelp: { de: "Klein wie eine Ameise: Millimeter. Lang wie ein Stift: Zentimeter. Gross wie eine Tür: Meter. Ein weiter Weg: Kilometer.", tr: "Karınca kadar küçük: milimetre. Kalem kadar uzun: santimetre. Kapı kadar büyük: metre. Uzun bir yol: kilometre." }, // NEW
    // A fit round drawn in Turkish (D3: no mm): three units.
    fitHelp3: { de: "Lang wie ein Stift: Zentimeter. Gross wie eine Tür: Meter. Ein weiter Weg: Kilometer.", tr: "Kalem kadar uzun: santimetre. Kapı kadar büyük: metre. Uzun bir yol: kilometre." }, // NEW
    fitRight: { de: "Schnurr! Diese Masseinheit passt.", tr: "Mır mır! Bu ölçü birimi uyar." }, // NEW
    iSay: { de: "Ich habe gemessen. Ich sage:", tr: "Ölçtüm. Bence:" }, // NEW
    claimAsk: { de: "Stimmt das? Klick auf Ja oder Nein.", tr: "Doğru mu? Evet'e ya da Hayır'a tıkla." }, // NEW
    claimHelp: { de: "Ich sage eine Länge. Schau, wo das Ding beginnt. Dann klick auf Ja oder Nein.", tr: "Ben bir uzunluk söylüyorum. O şeyin nerede başladığına bak. Sonra Evet'e ya da Hayır'a tıkla." }, // NEW
    claimCheck: { de: "Prüfen wir es! Schieb es an die Null.", tr: "Hadi kontrol edelim! Onu sıfıra kaydır." }, // NEW
    claimRight: { de: "Schau, es stimmt. Diesmal habe ich richtig gemessen!", tr: "Bak, doğru. Bu sefer doğru ölçtüm!" }, // NEW
    claimOops: { de: "Oh! Ich habe bei einer anderen Zahl angefangen. Da habe ich mich vertan. Danke!", tr: "Aa! Başka bir sayıdan başlamışım. Yanılmışım. Teşekkürler!" }, // NEW
    rightIs: { de: "Schnurr! Das sind", tr: "Mır mır! Bu" }, // NEW
    miss: { de: "Hmm, schau nochmal genau hin.", tr: "Hmm, bir daha dikkatle bak." }, // NEW
    doneHint: { de: "Nochmal oder Steiler? Du wählst.", tr: "Bir daha mı, daha zor mu? Sen seç." }, // NEW
    doneHelp: { de: "Fertig! Klick auf Nochmal. Oder probier Steiler.", tr: "Bitti! Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW
  },
  // Unit pieces for joined(): a number, then one of these.
  unit: {
    cm: { de: "Zentimeter.", tr: "santimetre." }, // NEW
    mm: { de: "Millimeter.", tr: "milimetre." }, // NEW
  },

  praise: { de: "Du hast es gewusst. Danke!", tr: "Sen biliyordun. Teşekkürler!" }, // NEW
  next: { de: "Fertig! Du hast genau hingeschaut. Klick auf Weiter.", tr: "Bitti! Çok iyi baktın. Devam'a tıkla." }, // NEW

  // Labels: shown or read by screen readers, never spoken by KI-tty.
  L: {
    ruler: { de: "Lineal", tr: "Cetvel" }, // NEW
    meter: { de: "Papas Doppelmeter", tr: "Babanın katlanır metresi" }, // NEW
    strip: { de: "Streifen, 10 Zentimeter", tr: "Şerit, 10 santimetre" }, // NEW
    choices: { de: "Zahlen zur Wahl", tr: "Seçilecek sayılar" }, // NEW
    units: { de: "Masseinheiten zur Wahl", tr: "Seçilecek ölçü birimleri" }, // NEW
    guess: { de: "Deine Schätzung", tr: "Tahminin" }, // NEW
    boxes: { de: "Schachteln für die Masseinheiten", tr: "Ölçü birimlerinin kutuları" }, // NEW
    bed: { de: "Bett, 1 Meter 20 Zentimeter, mit Kissen, 90 Zentimeter", tr: "Yatak, 1 metre 20 santimetre, yastık 90 santimetre" }, // NEW
    claimCard: { de: "KI-tty sagt: 9 Zentimeter", tr: "KI-tty diyor ki: 9 santimetre" }, // NEW
    before: { de: "Hier lag der Farbstift zuerst", tr: "Boya kalemi önce burada duruyordu" }, // NEW
    slot: { de: "Nächstes freies Feld", tr: "Sıradaki boş yer" }, // NEW
    cards: { de: "Karten", tr: "Kartlar" }, // NEW
  },
  /** A tick of the ruler in mm: "12 Zentimeter" (v = 120), or "35 Millimeter" on the zoomed ruler. */
  tickCm: (v: number): Bi => ({ de: `${v / 10} Zentimeter`, tr: `${v / 10} santimetre` }), // NEW
  tickMm: (v: number): Bi => ({ de: `${v} Millimeter`, tr: `${v} milimetre` }), // NEW
  /** Where a thing's left end lies, for screen readers. */
  startAt: (v: number): Bi => ({ de: `Anfang: ${v / 10} Zentimeter`, tr: `Başlangıç: ${v / 10} santimetre` }), // NEW
  /** A thing lying on the ruler, for screen readers: "Bleistift, von 0 bis 12 Zentimeter". */
  lies: (name: Bi, from: number, to: number): Bi => ({ de: `${name.de}, von ${from / 10} bis ${to / 10} Zentimeter`, tr: `${name.tr}, ${from / 10} ile ${to / 10} santimetre arası` }), // NEW
  /** A thing whose length is the question, for screen readers: its name and where it begins, never its end. */
  liesFrom: (name: Bi, from: number): Bi => ({ de: `${name.de}, beginnt bei ${from / 10} Zentimeter`, tr: `${name.tr}, ${from / 10} santimetreden başlıyor` }), // NEW
  unitBox: (word: Bi): Bi => ({ de: `Schachtel ${word.de}`, tr: `${word.tr} kutusu` }), // NEW
};
