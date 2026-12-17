// Story "halves": divide and conquer with garden sheds, a thick book and a number guess. Every line here
// is NEW: a draft without a native-speaker review (ADR-0015). KIT lines (start, next, papa) come from the kit.
import { variants } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";

export const T = {
  title: {
    de: "Wo ist KI-tty? Immer halbieren!",
    tr: "KI-tty nerede? Hep yarıya böl!",
  }, // NEW
  intro: {
    de: "Miau! Komm in Opas Garten. Da stehen 16 Hütten in einer Reihe. Ich verstecke mich in einer davon. Opa hat den Schlüssel. Findest du mich?",
    tr: "Miyav! Dedenin bahçesine gel. Orada yan yana 16 kulübe var. Birine saklanacağım. Anahtar dedende. Beni bulabilir misin?",
  }, // NEW

  // The slow way
  slowStart: {
    de: "Mach die Hütten auf, eine nach der anderen. Fang links an. Klick auf die Hütte mit dem gelben Rand.",
    tr: "Kulübeleri tek tek aç. Soldan başla. Sarı çerçeveli kulübeye tıkla.",
  }, // NEW
  strayShed: {
    de: "Hmm, wir gehen der Reihe nach. Klick auf die Hütte mit dem gelben Rand.",
    tr: "Hmm, sırayla gidiyoruz. Sarı çerçeveli kulübeye tıkla.",
  }, // NEW
  slowHint: {
    de: "Klick auf die Hütte mit dem gelben Rand.",
    tr: "Sarı çerçeveli kulübeye tıkla.",
  }, // NEW
  empty1: { de: "Leer!", tr: "Boş!" }, // NEW
  empty2: { de: "Auch leer.", tr: "Bu da boş." }, // NEW
  giggle: { de: "Hihi! Ich bin woanders.", tr: "Hihi! Ben başka yerdeyim." }, // NEW
  slowLong: {
    de: "Hihi, ich bin ganz woanders! So kann das 16 Versuche dauern. Gibt es einen schlaueren Weg?",
    tr: "Hihi, ben bambaşka bir yerdeyim! Böyle giderse 16 deneme sürebilir. Daha akıllıca bir yol var mı?",
  }, // NEW
  cleverBtn: { de: "Der schlaue Weg", tr: "Akıllı yol" }, // NEW

  // The clever way: the fence
  fenceIntro: {
    de: "Opa hat einen Zaun. Du stellst ihn zwischen zwei Hütten. Dann fragst du mich: Bist du links oder rechts vom Zaun? Ich sage immer die Wahrheit. Ich zeige es dir zuerst: Klick auf «Zeig es mir».",
    tr: "Dedenin bir çiti var. Çiti iki kulübenin arasına koyarsın. Sonra bana sorarsın: Çitin solunda mısın, sağında mı? Hep doğruyu söylerim. Önce ben göstereyim: «Bana göster» düğmesine tıkla.",
  }, // NEW
  doFence: {
    de: "Zieh den Zaun in eine Lücke, am besten in die Mitte.",
    tr: "Çiti bir boşluğa sürükle, en iyisi ortadakine.",
  }, // NEW
  fence: { de: "Zaun", tr: "Çit" }, // NEW
  opaKey: { de: "Opa mit dem Schlüssel", tr: "Anahtarlı dede" }, // NEW
  gap: (a: number, b: number): Bi => ({
    de: `Lücke zwischen Hütte ${a} und Hütte ${b}`,
    tr: `${a}. ve ${b}. kulübenin arası`,
  }), // NEW
  shed: (i: number): Bi => ({ de: `Hütte ${i}`, tr: `${i}. kulübe` }), // NEW
  shedEmpty: (i: number): Bi => ({
    de: `Hütte ${i}, leer`,
    tr: `${i}. kulübe, boş`,
  }), // NEW
  shedFound: (i: number): Bi => ({
    de: `Hütte ${i}, hier ist KI-tty`,
    tr: `${i}. kulübe, KI-tty burada`,
  }), // NEW
  askBtn: {
    de: "Bist du links oder rechts vom Zaun?",
    tr: "Çitin solunda mısın, sağında mı?",
  }, // NEW
  left: { de: "Links!", tr: "Solunda!" }, // NEW
  right: { de: "Rechts!", tr: "Sağında!" }, // NEW
  half: { de: "Genau die Hälfte! Die hellen Hütten bleiben übrig.", tr: "Tam yarısı! Parlak kulübeler kalıyor." }, // NEW
  nearHalf: { de: "Fast genau die Hälfte. Die hellen Hütten bleiben übrig.", tr: "Neredeyse tam yarısı. Parlak kulübeler kalıyor." }, // NEW
  more: { de: "Die hellen Hütten bleiben übrig. Das ist mehr als die Hälfte.", tr: "Parlak kulübeler kalıyor. Bu, yarıdan fazla." }, // NEW
  lucky: {
    de: "Die hellen Hütten bleiben übrig. Glück gehabt: Ich war auf der kleinen Seite.",
    tr: "Parlak kulübeler kalıyor. Şanslıydın: Ben küçük taraftaydım.",
  }, // NEW
  oneLeft: {
    de: "Nur noch eine Hütte! Mach sie auf.",
    tr: "Tek bir kulübe kaldı! Onu aç.",
  }, // NEW
  openBtn: { de: "Hütte aufmachen", tr: "Kulübeyi aç" }, // NEW
  found: { de: "Miau, du hast mich gefunden! Schau unten: So oft hast du geteilt.", tr: "Miyav, beni buldun! Aşağıya bak: Bu kadar kere böldün." }, // NEW
  // Keyed by the number of sheds; 16 need 4 cuts, 32 need 5.
  middleTip: variants([16, 32], (n) => ({
    de: `Kleiner Tipp: Stell den Zaun immer genau in die Mitte. Dann reichen bei ${n} Hütten immer ${n === 16 ? 4 : 5} Mal.`, // num-ok: 16 or 32 sheds, 4 or 5 times
    tr: `Küçük bir ipucu: Çiti hep tam ortaya koy. O zaman ${n} kulübede hep ${n === 16 ? 4 : 5} kere yeter.`,
  })), // NEW
  took: (n: number, cuts: number): Bi => ({
    de: `${n} Hütten: ${cuts} Mal geteilt`,
    tr: `${n} kulübe: ${cuts} kere bölündü`,
  }), // NEW
  stripLabel: { de: "So wurde es kleiner", tr: "Böyle küçüldü" }, // NEW

  // KI-tty wrong on purpose, then WHY
  claim: {
    de: "Ich habe eine Idee! 32 Hütten sind doppelt so viele. Also musst du auch doppelt so oft teilen: 8 Mal!",
    tr: "Aklıma bir şey geldi! 32 kulübe, iki katı demek. O zaman iki katı kadar bölmen gerekir: 8 kere!",
  }, // NEW
  claimAsk: {
    de: "Hab ich recht? Klick auf Ja oder Nein.",
    tr: "Haklı mıyım? Evet ya da Hayır düğmesine tıkla.",
  }, // NEW
  claimCard: { de: "32 Hütten: 8 Mal?", tr: "32 kulübe: 8 kere mi?" }, // NEW
  yesBtn: { de: "Ja, 8 Mal", tr: "Evet, 8 kere" }, // NEW
  noBtn: { de: "Nein, weniger", tr: "Hayır, daha az" }, // NEW
  gentleYes: {
    de: "Hmm, probieren wir es aus. Wir teilen 32 Hütten, immer in der Mitte.",
    tr: "Hmm, deneyelim. 32 kulübeyi hep ortadan bölelim.",
  }, // NEW
  fixedMe: {
    de: "Du hast recht! Schauen wir es uns an.",
    tr: "Haklısın! Bir bakalım.",
  }, // NEW
  replayDone: {
    de: "Nur 5 Mal, und ich hatte 8 gesagt! Ich habe mich vertan.",
    tr: "Sadece 5 kere, ben 8 demiştim! Yanılmışım.",
  }, // NEW
  n16: { de: "16 Hütten", tr: "16 kulübe" }, // NEW
  n32: { de: "32 Hütten", tr: "32 kulübe" }, // NEW
  times: (c: number): Bi => ({ de: `${c} Mal`, tr: `${c} kere` }), // NEW
  whyA: {
    de: "Der erste Zaun macht aus 32 schon 16. Und 16 kenne ich: 4 Mal. Also nur 1 Mal mehr.",
    tr: "İlk çit 32'yi hemen 16 yapar. 16'yı zaten biliyorum: 4 kere. Yani sadece 1 kere fazla.",
  }, // NEW
  whyB: {
    de: "Doppelt so viele Hütten heisst immer doppelt so oft teilen.",
    tr: "İki katı kulübe, her zaman iki katı bölmek demektir.",
  }, // NEW
  whyC: {
    de: "Bei vielen Hütten muss man jede einzeln aufmachen.",
    tr: "Çok kulübe varsa her birini tek tek açmak gerekir.",
  }, // NEW
  gentleB: {
    de: "Hmm, schau: Ein einziger Zaun macht aus 32 schon 16. Doppelt so viele Hütten brauchen nur einen Zaun mehr.",
    tr: "Hmm, bak: Tek bir çit 32'yi hemen 16 yapar. Kulübe iki katına çıkınca sadece bir çit fazla gerekir.",
  }, // NEW
  gentleC: {
    de: "Hmm, einzeln aufmachen geht schon, aber das sind bis zu 32 Versuche. Schau, mit dem Zaun in der Mitte:",
    tr: "Hmm, tek tek açmak da olur, ama 32 denemeye kadar sürebilir. Bak, çit ortadayken:",
  }, // NEW
  whyRight: {
    de: "Schnurr! Genau! Jeder Zaun macht die Reihe halb so gross. Doppelt so viele Hütten: nur ein Zaun mehr.",
    tr: "Mır mır! Aynen öyle! Her çit sırayı yarıya indirir. Kulübe iki katı olunca sadece bir çit fazla.",
  }, // NEW

  // The idea and what it is good for
  idea: {
    de: "Die Idee: Teil das grosse Problem in zwei Hälften. Behalte nur die Hälfte mit der Antwort. Und dann nochmal.",
    tr: "Fikir şu: Büyük sorunu ikiye böl. Sadece cevabın olduğu yarıyı tut. Sonra yine böl.",
  }, // NEW
  ideaShort: {
    de: "Halbieren. Die Hälfte mit der Antwort behalten. Nochmal.",
    tr: "İkiye böl. Cevabın olduğu yarıyı tut. Tekrarla.",
  }, // NEW
  useful: {
    de: "So findest du ein Wort im Wörterbuch, eine Seite in einem dicken Buch oder eine Zahl beim Raten.",
    tr: "Sözlükte bir kelimeyi, kalın bir kitapta bir sayfayı ya da tahmin oyununda bir sayıyı böyle bulursun.",
  }, // NEW
  million: {
    de: "Und so findet ein Computer einen Namen unter einer Million Namen in ungefähr 20 Schritten.",
    tr: "Bir bilgisayar da bir milyon isim arasından bir ismi böyle, yaklaşık 20 adımda bulur.",
  }, // NEW
  useDict: { de: "Ein Wort im Wörterbuch", tr: "Sözlükte bir kelime" }, // NEW
  usePage: { de: "Eine Seite im dicken Buch", tr: "Kalın kitapta bir sayfa" }, // NEW
  useGuess: { de: "Eine Zahl raten", tr: "Bir sayı tahmin etmek" }, // NEW
  useComputer: { de: "1 Name unter 1 Million", tr: "1 milyon isim arasında 1 isim" }, // NEW
  steps20: {
    de: "1 Million, immer halbiert: 20 Schritte",
    tr: "1 milyon, hep yarıya bölünce: 20 adım",
  }, // NEW
  moreBtn: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  moreOrPractice: {
    de: "Willst du noch ein Beispiel? Oder magst du gleich selber üben?",
    tr: "Bir örnek daha ister misin? Yoksa hemen kendin mi denemek istersin?",
  }, // NEW

  // Worked example: the thick book
  bIntro: {
    de: "Papa hat ein dickes Buch mit 64 Seiten. Er sucht Seite 37. Blättern wir Seite für Seite? Schneller geht es so: Wir schlagen in der Mitte auf!",
    tr: "Babanın 64 sayfalık kalın bir kitabı var. 37. sayfayı arıyor. Sayfa sayfa mı çevirelim? Daha hızlısı şu: Ortadan açalım!",
  }, // NEW
  bGoal: { de: "Gesucht: Seite 37", tr: "Aranan: 37. sayfa" }, // NEW
  bOpenBtn: { de: "In der Mitte aufschlagen", tr: "Ortadan aç" }, // NEW
  // The book path is fixed (64 pages, page 37, a wrong half does not move on): pages 33, 49, 41.
  bOpened: variants([33, 49, 41], (p) => ({
    de: `Seite ${p}. Wir suchen Seite 37. Vorne oder hinten?`,
    tr: `Sayfa ${p}. 37. sayfayı arıyoruz. Önde mi, arkada mı?`,
  })), // NEW
  bFront: { de: "Vordere Hälfte", tr: "Ön yarı" }, // NEW
  bBack: { de: "Hintere Hälfte", tr: "Arka yarı" }, // NEW
  // Only page 33 has 37 further back.
  bGentleFront: {
    de: "Hmm, 37 ist grösser als 33. Grössere Seitenzahlen kommen weiter hinten.",
    tr: "Hmm, 37, 33 sayısından büyük. Büyük sayfa numaraları daha arkada.",
  }, // NEW
  bGentleBack: variants([49, 41], (p) => ({
    de: `Hmm, 37 ist kleiner als ${p}. Kleinere Seitenzahlen kommen weiter vorne.`,
    tr: `Hmm, 37, ${p} sayısından küçük. Küçük sayfa numaraları daha önde.`,
  })), // NEW
  bKept: variants([31, 15, 7], (k) => ({
    de: `Gut! ${k} Seiten bleiben übrig. Schlag wieder in der Mitte auf.`, // num-ok: 31, 15 or 7 pages
    tr: `Güzel! Kalan sayfa: ${k}. Yine ortadan aç.`,
  })), // NEW
  bFound: { de: "Seite 37! Gefunden, und wir haben nur 4 Mal aufgeschlagen.", tr: "37. sayfa! Bulduk, sadece 4 kere açtık." }, // NEW
  bPage: (p: number | null): Bi => (p === null ? { de: "Das Buch ist zu", tr: "Kitap kapalı" } : { de: `Offen bei Seite ${p}`, tr: `${p}. sayfa açık` }), // NEW
  pages: (lo: number, hi: number): Bi => ({
    de: `Seiten ${lo} bis ${hi}`,
    tr: `${lo} ile ${hi} arası sayfalar`,
  }), // NEW

  // Worked example: KI-tty thinks of a number, she guesses
  xIntro: {
    de: "Ich denke mir eine Zahl von 1 bis 100. Rate sie! Ich sage dir, ob meine Zahl grösser oder kleiner ist. Tipp: Rate in der Mitte.",
    tr: "1 ile 100 arasında bir sayı tuttum. Tahmin et! Benim sayım daha büyük mü, daha küçük mü, söylerim. İpucu: Ortadan tahmin et.",
  }, // NEW
  xPick: {
    de: "Schieb den Knopf auf deine Zahl. Dann klick auf «Raten».",
    tr: "Düğmeyi sayına kaydır. Sonra «Tahmin et» düğmesine tıkla.",
  }, // NEW
  xGuessBtn: { de: "Raten", tr: "Tahmin et" }, // NEW
  xYour: { de: "Deine Zahl", tr: "Senin sayın" }, // NEW
  xMinus: { de: "Eins weniger", tr: "Bir eksik" }, // NEW
  xPlus: { de: "Eins mehr", tr: "Bir fazla" }, // NEW
  // The number line colours the span still in play as a strip; the tick numbers sit below it.
  xBigger: {
    de: "Meine Zahl ist grösser. Schau auf die Zahlenreihe: Meine Zahl liegt im farbigen Streifen.",
    tr: "Benim sayım daha büyük. Sayı şeridine bak: Sayım renkli parçanın içinde.",
  }, // NEW
  xSmaller: {
    de: "Meine Zahl ist kleiner. Schau auf die Zahlenreihe: Meine Zahl liegt im farbigen Streifen.",
    tr: "Benim sayım daha küçük. Sayı şeridine bak: Sayım renkli parçanın içinde.",
  }, // NEW
  xFound: {
    de: "Getroffen! Das ist meine Zahl. Unten siehst du, wie oft du geraten hast.",
    tr: "Bildin! Sayım bu. Aşağıda kaç kere tahmin ettiğini görüyorsun.",
  }, // NEW
  numbers: (lo: number, hi: number): Bi => ({
    de: `Zahlen von ${lo} bis ${hi}`,
    tr: `${lo} ile ${hi} arası sayılar`,
  }), // NEW

  // Practice
  pScene: variants([16, 32], (n) => ({
    de: `Neue Runde! Ich verstecke mich in einer von ${n} Hütten. Finde mich mit dem Zaun!`, // num-ok: 16 or 32 sheds
    tr: `Yeni tur! ${n} kulübeden birine saklandım. Beni çitle bul!`,
  })), // NEW
  gThink: variants([64, 100], (total) => ({
    de: `Jetzt tauschen wir! Denk dir eine Zahl von 1 bis ${total}. Behalte sie für dich! Ich rate, und du sagst mir: grösser oder kleiner.`,
    tr: `Şimdi yer değiştirelim! 1 ile ${total} arasında bir sayı tut. Onu kendine sakla! Ben tahmin edeceğim, sen de bana daha büyük mü, daha küçük mü söyle.`,
  })), // NEW
  gReadyBtn: { de: "Ich habe eine Zahl", tr: "Bir sayı tuttum" }, // NEW
  // The first guess is the middle of 1 to 64 or 1 to 100.
  gFirst: variants([32, 50], (g) => ({
    de: `Ich rate in der Mitte. Ist es ${g}?`,
    tr: `Ortadan tahmin ediyorum. Senin sayın ${g} olabilir mi?`,
  })), // NEW
  gIsIt: {
    de: "Deine Zahl liegt im farbigen Streifen. Ich rate wieder in der Mitte: Ist es die Zahl oben?",
    tr: "Senin sayın renkli parçanın içinde. Yine ortadan tahmin ediyorum: Senin sayın yukarıdaki sayı mı?",
  }, // NEW
  gOnly: { de: "Dann bleibt nur noch eine Zahl. Es ist die Zahl oben!", tr: "O zaman tek bir sayı kaldı. Senin sayın yukarıdaki sayı!" }, // NEW
  gGuessCard: { de: "KI-tty rät", tr: "KI-tty'nin tahmini" }, // NEW
  gBigger: { de: "Grösser", tr: "Daha büyük" }, // NEW
  gSmaller: { de: "Kleiner", tr: "Daha küçük" }, // NEW
  gHit: { de: "Getroffen!", tr: "Bildin!" }, // NEW
  gFound: {
    de: "Juhu, getroffen! Ich habe immer in der Mitte geraten. Unten siehst du, wie oft.",
    tr: "Yaşasın, bildim! Hep ortadan tahmin ettim. Aşağıda kaç kere olduğunu görüyorsun.",
  }, // NEW
  gEmpty: {
    de: "Hmm, jetzt sind alle Zahlen weg. Vielleicht hast du dich verklickt. Fangen wir von vorne an?",
    tr: "Hmm, bütün sayılar elendi. Belki başka bir düğmeye bastın. Baştan başlayalım mı?",
  }, // NEW
  gRestart: { de: "Nochmal von vorne", tr: "Baştan başla" }, // NEW

  // Moving between the screens (step navigation, the examples, practice)
  prevExample: { de: "Voriges Beispiel", tr: "Önceki örnek" }, // NEW
  backToGame: { de: "Zurück zu den Hütten", tr: "Kulübelere dön" }, // NEW
  backToIdea: { de: "Zurück zur Idee", tr: "Fikre dön" }, // NEW
  backToPractice: { de: "Zurück zum Üben", tr: "Alıştırmaya dön" }, // NEW
  backToExamples: { de: "Zurück zu den Beispielen", tr: "Örneklere dön" }, // NEW
  moreOrNext: {
    de: "Willst du noch ein Beispiel sehen? Oder gehen wir weiter?",
    tr: "Bir örnek daha görmek ister misin? Yoksa devam mı edelim?",
  }, // NEW
  goOn: { de: "Super! Gehen wir weiter?", tr: "Süper! Devam edelim mi?" }, // NEW
  letsPractice: {
    de: "Super! Magst du jetzt selber üben?",
    tr: "Süper! Şimdi kendin denemek ister misin?",
  }, // NEW

  // She must always know what to do: hints under the scene and the lines of the help button.
  helpIntro: {
    de: "Klick unten auf den grünen Knopf «Los geht's!». Dann gehen wir in Opas Garten.",
    tr: "Aşağıdaki yeşil «Hadi başlayalım!» düğmesine tıkla. Sonra dedenin bahçesine gideriz.",
  }, // NEW
  helpSlow: {
    de: "Eine Hütte hat einen gelben Rand. Klick auf diese Hütte. Dann geht sie auf, und du siehst, ob ich drin bin.",
    tr: "Bir kulübenin sarı bir çerçevesi var. O kulübeye tıkla. Kapısı açılır, içinde miyim görürsün.",
  }, // NEW
  slowDoneHint: {
    de: "Klick auf «Der schlaue Weg».",
    tr: "«Akıllı yol» düğmesine tıkla.",
  }, // NEW
  helpSlowDone: {
    de: "Eine nach der anderen aufmachen dauert lange. Klick auf den gelben Knopf «Der schlaue Weg». Ich zeige dir einen Trick.",
    tr: "Tek tek açmak uzun sürer. Sarı «Akıllı yol» düğmesine tıkla. Sana bir numara göstereceğim.",
  }, // NEW
  showBtn: { de: "Zeig es mir", tr: "Bana göster" }, // NEW
  showHint: {
    de: "Klick auf «Zeig es mir». Ich mache es dir vor.",
    tr: "«Bana göster» düğmesine tıkla. Önce ben yapayım.",
  }, // NEW
  helpShow: {
    de: "Klick auf den gelben Knopf «Zeig es mir». Dann stelle ich den Zaun einmal selber hin. Danach bist du dran.",
    tr: "Sarı «Bana göster» düğmesine tıkla. Çiti bir kere ben koyarım. Sonra sıra sende.",
  }, // NEW
  demo1: {
    de: "Schau zu, ich zeige es dir. Ich stelle den Zaun genau in die Mitte. Links sind 8 Hütten, rechts sind 8 Hütten.",
    tr: "İzle, sana göstereyim. Çiti tam ortaya koyuyorum. Solda 8 kulübe var, sağda 8 kulübe var.",
  }, // NEW
  demo2: {
    de: "Jetzt fragst du mich: Bist du links oder rechts vom Zaun? Und die leere Seite wird blass.",
    tr: "Şimdi bana sorarsın: Çitin solunda mısın, sağında mı? Boş taraf soluklaşır.",
  }, // NEW
  nowYou: {
    de: "Jetzt du! Nimm den Zaun oben und zieh ihn in die Mitte der hellen Hütten.",
    tr: "Şimdi sen! Yukarıdaki çiti al ve parlak kulübelerin ortasına sürükle.",
  }, // NEW
  helpFence: {
    de: "Oben im Kasten liegt der Zaun. Zieh ihn nach unten in eine Lücke zwischen zwei hellen Hütten, am besten in die Mitte. Du kannst auch zuerst auf den Zaun klicken und dann auf die Lücke.",
    tr: "Yukarıdaki kutuda çit duruyor. Onu aşağıya, iki parlak kulübenin arasındaki bir boşluğa sürükle, en iyisi ortaya. Önce çite, sonra boşluğa da tıklayabilirsin.",
  }, // NEW
  askHint: { de: "Klick auf die gelbe Frage.", tr: "Sarı soruya tıkla." }, // NEW
  helpAsk: {
    de: "Der Zaun steht. Jetzt frag mich: Klick auf den gelben Knopf mit der Frage. Ich sage dir, wo ich bin, und die leere Seite wird blass.",
    tr: "Çit yerinde. Şimdi bana sor: Sarı soru düğmesine tıkla. Nerede olduğumu söylerim, boş taraf soluklaşır.",
  }, // NEW
  openHint: {
    de: "Klick auf die Hütte mit dem gelben Rand.",
    tr: "Sarı çerçeveli kulübeye tıkla.",
  }, // NEW
  helpOpen: {
    de: "Nur eine Hütte ist noch hell. Da bin ich drin! Klick auf die Hütte mit dem gelben Rand.",
    tr: "Sadece bir kulübe hâlâ parlak. Ben onun içindeyim! Sarı çerçeveli kulübeye tıkla.",
  }, // NEW
  menuHint: {
    de: "Wähl unten einen Knopf.",
    tr: "Aşağıdan bir düğme seç.",
  }, // NEW
  helpMenu: {
    de: "Du wählst: Mit «Noch ein Beispiel» siehst du noch ein Beispiel. Mit dem grünen Knopf geht es weiter.",
    tr: "Sen seç: «Bir örnek daha» ile bir örnek daha görürsün. Yeşil düğmeyle devam edersin.",
  }, // NEW
  practiceDoneHint: {
    de: "Klick auf «Nochmal» oder auf «Steiler».",
    tr: "«Bir daha» ya da «Daha zor» düğmesine tıkla.",
  }, // NEW
  helpPracticeDone: {
    de: "Gefunden! Willst du nochmal? Klick auf «Nochmal». Soll es schwerer werden? Klick auf «Steiler».",
    tr: "Buldun! Bir daha ister misin? «Bir daha» düğmesine tıkla. Daha zor mu olsun? «Daha zor» düğmesine tıkla.",
  }, // NEW
  claimHint: {
    de: "Du wählst: Ja oder Nein.",
    tr: "Sen seç: Evet ya da Hayır.",
  }, // NEW
  helpClaim: {
    de: "Ich sage: Bei 32 Hütten muss man 8 Mal teilen. Was meinst du? Klick auf «Ja, 8 Mal» oder auf «Nein, weniger».",
    tr: "Ben diyorum ki: 32 kulübe için 8 kere bölmek gerekir. Sen ne dersin? «Evet, 8 kere» ya da «Hayır, daha az» düğmesine tıkla.",
  }, // NEW
  watchHint: { de: "Schau zu und zähl mit.", tr: "İzle ve birlikte say." }, // NEW
  helpWatch: {
    de: "Schau zu: Die 32 Hütten werden immer halbiert. Zähl mit, wie oft.",
    tr: "İzle: 32 kulübe hep yarıya bölünüyor. Kaç kere olduğunu say.",
  }, // NEW
  whyHint: {
    de: "Klick auf den Grund, der stimmt.",
    tr: "Doğru olan sebebe tıkla.",
  }, // NEW
  helpWhy: {
    de: "Lies die drei Karten. Welcher Grund stimmt? Du wählst: Klick auf eine Karte.",
    tr: "Üç kartı oku. Hangi sebep doğru? Sen seç: Bir karta tıkla.",
  }, // NEW
  ideaHint: {
    de: "Noch ein Beispiel oder selber üben: Du wählst.",
    tr: "Bir örnek daha mı, yoksa kendin mi deneyeceksin? Sen seç.",
  }, // NEW
  helpIdea: {
    de: "Willst du noch ein Beispiel sehen? Klick auf «Noch ein Beispiel». Willst du selber üben? Klick auf den grünen Knopf «Jetzt üben».",
    tr: "Bir örnek daha görmek ister misin? «Bir örnek daha» düğmesine tıkla. Kendin denemek ister misin? Yeşil «Şimdi dene» düğmesine tıkla.",
  }, // NEW
  bOpenHint: {
    de: "Klick auf «In der Mitte aufschlagen».",
    tr: "«Ortadan aç» düğmesine tıkla.",
  }, // NEW
  bHelpOpen: {
    de: "Papa sucht Seite 37. Klick auf den gelben Knopf «In der Mitte aufschlagen». Dann siehst du, welche Seite aufgeht.",
    tr: "Baban 37. sayfayı arıyor. Sarı «Ortadan aç» düğmesine tıkla. Sonra hangi sayfanın açıldığını görürsün.",
  }, // NEW
  bChooseHint: {
    de: "Ist 37 vorne oder hinten? Klick auf eine Hälfte.",
    tr: "37 önde mi, arkada mı? Bir yarıya tıkla.",
  }, // NEW
  bHelpChoose: {
    de: "Schau auf die Seitenzahl im Buch. Ist 37 kleiner als diese Zahl? Dann klick auf «Vordere Hälfte». Ist 37 grösser? Dann klick auf «Hintere Hälfte».",
    tr: "Kitaptaki sayfa numarasına bak. 37 bu sayıdan küçük mü? O zaman «Ön yarı» düğmesine tıkla. 37 daha mı büyük? O zaman «Arka yarı» düğmesine tıkla.",
  }, // NEW
  xPickAgain: {
    de: "Der Knopf steht wieder in der Mitte. Klick auf «Raten».",
    tr: "Düğme yine ortada. «Tahmin et» düğmesine tıkla.",
  }, // NEW
  xHelp: {
    de: "Der blaue Knopf zeigt deine Zahl. Du kannst ihn schieben, oder Minus und Plus klicken. Am besten bleibst du in der Mitte. Dann klick auf den gelben Knopf «Raten».",
    tr: "Mavi düğme senin sayını gösteriyor. Onu kaydırabilir ya da eksi ve artıya tıklayabilirsin. En iyisi ortada kal. Sonra sarı «Tahmin et» düğmesine tıkla.",
  }, // NEW
  gReadyHint: {
    de: "Denk dir eine Zahl. Dann klick auf «Ich habe eine Zahl».",
    tr: "Bir sayı tut. Sonra «Bir sayı tuttum» düğmesine tıkla.",
  }, // NEW
  gHelpReady: {
    de: "Denk dir eine Zahl, ganz leise im Kopf. Behalte sie für dich! Dann klick auf den grünen Knopf «Ich habe eine Zahl».",
    tr: "Kafanda sessizce bir sayı tut. Onu kendine sakla! Sonra yeşil «Bir sayı tuttum» düğmesine tıkla.",
  }, // NEW
  gAnswerHint: {
    de: "Vergleich mit deiner Zahl. Wähl einen Knopf.",
    tr: "Kendi sayınla karşılaştır. Bir düğme seç.",
  }, // NEW
  gHelpAnswer: {
    de: "Die grosse Zahl oben ist mein Tipp. Ist deine Zahl kleiner? Klick auf «Kleiner». Ist sie grösser? Klick auf «Grösser». Ist es genau deine Zahl? Klick auf «Getroffen!».",
    tr: "Yukarıdaki büyük sayı benim tahminim. Senin sayın daha mı küçük? «Daha küçük» düğmesine tıkla. Daha mı büyük? «Daha büyük» düğmesine tıkla. Tam senin sayın mı? «Bildin!» düğmesine tıkla.",
  }, // NEW
  gRestartHint: {
    de: "Klick auf «Nochmal von vorne».",
    tr: "«Baştan başla» düğmesine tıkla.",
  }, // NEW
};
