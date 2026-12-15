// Story: the short hand (der kleine Zeiger, akrep) turns twice a day. From midnight to noon the number
// on the clock is the hour; in the afternoon the Handy adds 12. Every line is a NEW draft for the owner
// and a native check (ADR-0015). German follows Swiss norms (halb fünf, Viertel nach vier, 15.30 Uhr);
// Turkish follows Turkish norms (dört buçuk, dördü çeyrek geçiyor, beşe çeyrek var, 12:30 "yarım").
import type { Bi } from "../../kit/types.ts";
import { trCase } from "../../kit/numbers.ts";

// The Turkish question particle after a dial number 1..12, by vowel harmony with the spoken word (üç mü, altı mı, on mu).
const TR_Q = ["", "mi", "mi", "mü", "mü", "mi", "mı", "mi", "mi", "mu", "mu", "mi", "mi"];

export const T = {
  title: { de: "Zwei Runden am Tag", tr: "Akrebin iki turu" }, // NEW
  intro: { de: "Miau! Ein Tag geht von Mitternacht bis Mitternacht. Wie oft dreht sich der kleine Zeiger, der Stundenzeiger, an einem Tag? Finden wir es heraus.", tr: "Miyav! Bir gün gece yarısından gece yarısına kadar sürer. Akrep, yani kısa ibre, bir günde kaç tur atar? Hadi bulalım." }, // NEW
  helpIntro: { de: "Heute drehen wir die Uhr durch einen ganzen Tag. Klick auf Los geht's.", tr: "Bugün saati bütün bir gün boyunca çeviriyoruz. Hadi başlayalım'a tıkla." }, // NEW
  stepBtn: { de: "Eine Stunde weiter", tr: "Bir saat ileri" }, // NEW
  round1Label: { de: "1. Runde", tr: "1. tur" }, // NEW
  round2Label: { de: "2. Runde", tr: "2. tur" }, // NEW
  akrepLabel: { de: "Kleiner Zeiger, Stundenzeiger", tr: "Akrep, kısa ibre" }, // NEW
  yelkovanLabel: { de: "Grosser Zeiger, Minutenzeiger", tr: "Yelkovan, uzun ibre" }, // NEW
  bandName: { de: "Tagesband", tr: "Gün şeridi" }, // NEW
  dialNumber: (n: number): Bi => ({ de: `Zahl ${n}`, tr: `${n} sayısı` }), // NEW

  round1: { de: "Mitternacht, alle schlafen. Dreh den grossen Zeiger, den Minutenzeiger, im Kreis. Oder klick auf Eine Stunde weiter. Schau dabei zum Himmel.", tr: "Gece yarısı, herkes uyuyor. Yelkovanı, yani uzun ibreyi daire boyunca çevir. Ya da Bir saat ileri'ye tıkla. Bu arada gökyüzüne bak." }, // NEW
  hintTurn: { de: "Dreh die Uhr weiter.", tr: "Saati ilerlet." }, // NEW
  helpTurn: { de: "Dreh den langen, grossen Zeiger im Kreis, oder klick auf Eine Stunde weiter. Der kleine Zeiger geht von selbst mit. Oben am Himmel siehst du die Tageszeit.", tr: "Uzun ibreyi, yani yelkovanı daire boyunca çevir ya da Bir saat ileri'ye tıkla. Akrep kendiliğinden gelir. Yukarıdaki gökyüzünde günün vaktini görürsün." }, // NEW
  yelkovanNote: { de: "Schau: Der grosse Zeiger dreht eine ganze Runde, und der kleine Zeiger geht eine Zahl weiter. Das ist eine Stunde.", tr: "Bak: Yelkovan tam bir tur atıyor, akrep bir sayı ilerliyor. Bu bir saat." }, // NEW
  akrepTap: { de: "Das ist der kleine Zeiger. Er geht von selbst mit, wenn der grosse Zeiger dreht. Dreh den grossen Zeiger, oder klick auf Eine Stunde weiter.", tr: "Bu akrep. Yelkovan dönünce akrep kendiliğinden ilerler. Yelkovanı çevir ya da Bir saat ileri'ye tıkla." }, // NEW
  akrepTapSet: { de: "Das ist der kleine Zeiger. Er geht von selbst mit, wenn der grosse Zeiger dreht. Dreh den grossen Zeiger, oder klick auf die Zahl für den kleinen Zeiger.", tr: "Bu akrep. Yelkovan dönünce akrep kendiliğinden ilerler. Yelkovanı çevir ya da akrebin gideceği sayıya tıkla." }, // NEW set rounds and example 1, where the +1 button is absent
  akrepTapSteep: { de: "Das ist der kleine Zeiger. Er geht von selbst mit, wenn der grosse Zeiger dreht. Wähl rechts Kleiner Zeiger und klick auf eine Zahl.", tr: "Bu akrep. Yelkovan dönünce akrep kendiliğinden ilerler. Sağdan Akrep'i seç ve bir sayıya tıkla." }, // NEW steep set rounds
  sunUp: { de: "Die Sonne geht auf. Guten Morgen!", tr: "Güneş doğuyor. Günaydın!" }, // NEW

  claim: { de: "Einmal ganz rundherum! Der Tag ist vorbei. Ich gehe schlafen. Gute Nacht!", tr: "Tam bir tur! Gün bitti. Ben yatıyorum. İyi geceler!" }, // NEW
  btnNight: { de: "Gute Nacht, KI-tty", tr: "İyi geceler, KI-tty" }, // NEW
  btnSun: { de: "Die Sonne scheint noch", tr: "Güneş hâlâ parlıyor" }, // NEW
  hintJudge: { de: "Habe ich recht? Schau zum Himmel.", tr: "Haklı mıyım? Gökyüzüne bak." }, // NEW
  helpJudge: { de: "Der kleine Zeiger ist einmal rundherum, von Mitternacht bis zur 12. Oben am Himmel steht die Sonne. Klick auf Gute Nacht, KI-tty, oder auf Die Sonne scheint noch.", tr: "Akrep gece yarısından 12'ye kadar bir tur attı. Yukarıda gökyüzünde güneş var. İyi geceler, KI-tty'ye ya da Güneş hâlâ parlıyor'a tıkla." }, // NEW
  nightGentle: { de: "Zzz... Hui, so hell! Die Sonne steht ganz oben am Himmel. Ist jetzt Nacht? Schau noch einmal.", tr: "Zzz... Vay, ne kadar aydınlık! Güneş gökyüzünün en tepesinde. Şimdi gece mi? Bir daha bak." }, // NEW
  sunRight: { de: "Du hast recht! Die Sonne steht ganz oben: Es ist Mittag, 12 Uhr. Der Tag ist erst halb um.", tr: "Haklısın! Güneş en tepede: Öğle oldu, saat 12. Günün daha yarısı geçti." }, // NEW

  round2: { de: "Der kleine Zeiger dreht noch eine Runde, vom Mittag bis Mitternacht. Dreh weiter und schau zum Himmel.", tr: "Akrep öğleden gece yarısına kadar bir tur daha atıyor. Çevirmeye devam et ve gökyüzüne bak." }, // NEW
  helpTurn2: { de: "Jetzt kommt die zweite Runde. Dreh den grossen Zeiger weiter, oder klick auf Eine Stunde weiter. Auf dem Band unten kommen neue Zahlen: 13, 14, 15.", tr: "Şimdi ikinci tur geliyor. Yelkovanı çevirmeye devam et ya da Bir saat ileri'ye tıkla. Aşağıdaki şeritte yeni sayılar çıkıyor: 13, 14, 15." }, // NEW
  newNumbers: { de: "Schau aufs Band: Nach der 12 zählt es weiter, 13, 14 und so fort.", tr: "Şeride bak: 12'den sonra saymaya devam ediyor, 13, 14 diye gidiyor." }, // NEW
  sunDown: { de: "Die Sonne geht unter. Bald kommt der Mond.", tr: "Güneş batıyor. Birazdan ay doğacak." }, // NEW
  roundsDone: { de: "Mitternacht! Der kleine Zeiger hat zwei Runden gedreht: 12 Stunden bis Mittag und 12 Stunden bis Mitternacht. Ein Tag hat 24 Stunden.", tr: "Gece yarısı! Akrep iki tur attı: Öğlene kadar 12 saat, gece yarısına kadar 12 saat. Bir gün 24 saattir." }, // NEW num-ok: fixed 12 and 24
  hintNext: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
  helpRoundsDone: { de: "Die Uhr hat jetzt zwei Ringe: aussen die erste Runde, innen die zweite. Klick auf Weiter.", tr: "Saatte şimdi iki halka var: Dışta birinci tur, içte ikinci tur. Devam'a tıkla." }, // NEW

  tagesplan: { de: "Tagesplan", tr: "Gün planı" }, // NEW
  mBreakfast: { de: "Frühstück", tr: "Kahvaltı" }, // NEW
  mSchool: { de: "Schule", tr: "Okul" }, // NEW
  mOma: { de: "Oma holt dich ab", tr: "Babaanne seni alıyor" }, // NEW
  mDinner: { de: "Abendessen", tr: "Akşam yemeği" }, // NEW
  mSleep: { de: "Schlafen", tr: "Yatma vakti" }, // NEW
  moments: { de: "Ein neuer Tag mit deiner Familie. Unten auf dem Band siehst du Bilder von deinem Tag. Dreh die Uhr bis zum ersten Bild.", tr: "Ailenle yeni bir gün. Aşağıdaki şeritte gününün resimleri var. Saati ilk resme kadar çevir." }, // NEW
  hintMoment: { de: "Dreh weiter bis zum nächsten Bild.", tr: "Bir sonraki resme kadar çevir." }, // NEW
  helpMoment: { de: "Unten auf dem Band stehen Bilder für deinen Tag. Dreh den grossen Zeiger, oder klick auf Eine Stunde weiter, bis die Pfote beim nächsten Bild steht. Links im Tagesplan siehst du dann die Uhr dazu.", tr: "Aşağıdaki şeritte gününün resimleri var. Pati bir sonraki resme gelene kadar yelkovanı çevir ya da Bir saat ileri'ye tıkla. Sonra soldaki gün planında o anın saatini görürsün." }, // NEW
  atBreakfast: { de: "Frühstück um 7 Uhr. Der kleine Zeiger zeigt auf die 7.", tr: "Kahvaltı saat 7'de. Akrep 7'yi gösteriyor." }, // NEW
  atSchool: { de: "Schule um 8 Uhr: die 8. Dreh weiter, bis Oma kommt.", tr: "Okul saat 8'de: 8. Babaanne gelene kadar çevirmeye devam et." }, // NEW
  atOma: { de: "Oma holt dich um 15 Uhr ab. Und der kleine Zeiger? Er zeigt auf die 3!", tr: "Babaanne seni saat 15'te okuldan alıyor. Ya akrep? 3'ü gösteriyor!" }, // NEW
  atDinner: { de: "Abendessen um 18 Uhr. Der kleine Zeiger zeigt auf die 6.", tr: "Akşam yemeği saat 18'de. Akrep 6'yı gösteriyor." }, // NEW
  predictSleep: { de: "Schlafen um 20 Uhr. Wohin zeigt dann der kleine Zeiger? Wähl zuerst eine Zahl.", tr: "Yatma vakti saat 20. O zaman akrep nereyi gösterir? Önce bir sayı seç." }, // NEW
  hintPredict: { de: "Wähl eine Zahl.", tr: "Bir sayı seç." }, // NEW
  helpPredict: { de: "Schau in den Tagesplan links: Bei 15 zeigt die Uhr die 3, bei 18 die 6. Welche Zahl zeigt sie bei 20? Klick auf eine Zahl.", tr: "Soldaki gün planına bak: 15'te saat 3'ü, 18'de 6'yı gösteriyor. 20'de hangi sayıyı gösterir? Bir sayıya tıkla." }, // NEW
  predicted: (n: number): Bi => ({ de: `Du sagst ${n}. Dreh und schau!`, tr: `${n} dedin. Çevir ve bak!` }), // NEW
  sleepRight: { de: "Die 8, genau wie du gesagt hast!", tr: "8, tam dediğin gibi!" }, // NEW
  sleepTwo: { de: "Die 8! Auf die 2 zeigt der kleine Zeiger um 2 Uhr in der Nacht und um 14 Uhr.", tr: "8! Akrep gece saat 2'de ve saat 14'te 2'yi gösterir." }, // NEW
  sleepFour: { de: "Die 8! Bei der 4 steht der grosse Zeiger nach 20 Minuten. Der kleine Zeiger zählt die Stunden.", tr: "8! Yelkovan 20 dakika sonra 4'ün üstünde durur. Akrep ise saatleri sayar." }, // NEW num-ok: fixed 20
  sameEight: { de: "Schau: Schule und Schlafen haben dieselbe Uhr, die 8. Auf dem Band stehen 8 und 20.", tr: "Bak: Okulun ve yatma vaktinin saati aynı, 8. Şeritte ise 8 ve 20 yazıyor." }, // NEW
  helpMomentsDone: { de: "Im Tagesplan stehen jetzt alle Uhren. Schule und Schlafen haben dieselbe Uhr. Klick auf Weiter.", tr: "Gün planında artık bütün saatler var. Okulun ve yatma vaktinin saati aynı. Devam'a tıkla." }, // NEW

  fold: { de: "Ich habe eine Idee: Wir schneiden das Band am Mittag durch. Zieh die Nachmittagshälfte unter die Morgenhälfte.", tr: "Bir fikrim var: Şeridi öğlen noktasından kesiyoruz. Öğleden sonraki yarıyı sabah yarısının altına sürükle." }, // NEW
  halfPiece: { de: "Nachmittagshälfte vom Band", tr: "Şeridin öğleden sonraki yarısı" }, // NEW
  halfSlot: { de: "Platz unter der Morgenhälfte", tr: "Sabah yarısının altındaki yer" }, // NEW
  hintFold: { de: "Zieh die Nachmittagshälfte in den leeren Platz.", tr: "Öğleden sonraki yarıyı boş yere sürükle." }, // NEW
  helpFold: { de: "Unten liegt die Nachmittagshälfte vom Band, 12 bis 24. Zieh sie in den gestrichelten Platz unter der Morgenhälfte, oder tipp sie einfach an.", tr: "Aşağıda şeridin öğleden sonraki yarısı duruyor, 12'den 24'e kadar. Onu sabah yarısının altındaki kesikli yere sürükle ya da sadece ona dokun." }, // NEW
  folded: { de: "Jetzt stehen die zwei Runden untereinander. Über der 18 steht die 6, über der 20 die 8. Wie viel grösser ist die untere Zahl?", tr: "Şimdi iki tur alt alta duruyor. 18'in üstünde 6, 20'nin üstünde 8 var. Alttaki sayı kaç fazla?" }, // NEW
  helpGap: { de: "Schau eine Spalte an: oben die Zahl der Uhr, unten die Zahl vom Band. Zum Beispiel 6 und 18. Wie viel ist es von 6 bis 18? Klick auf eine Zahl.", tr: "Bir sütuna bak: Üstte saatteki sayı, altta şeritteki sayı. Mesela 6 ve 18. 6'dan 18'e kaç var? Bir sayıya tıkla." }, // NEW
  gapTwo: { de: "Von 6 zu 8 und von 18 zu 20 sind es 2. Gesucht ist der Schritt in einer Spalte, von oben nach unten: von 6 bis 18. Zählen wir.", tr: "6'dan 8'e ve 18'den 20'ye 2 var. Biz bir sütunda yukarıdan aşağıya farkı arıyoruz: 6'dan 18'e. Sayalım." }, // NEW
  gapEighteen: { de: "18 ist die Zahl unten. Gesucht ist, wie viel sie grösser ist. Zählen wir die Stunden von 6 bis 18.", tr: "18 alttaki sayı. Ne kadar büyük olduğunu arıyoruz. 6'dan 18'e kadar saatleri sayalım." }, // NEW
  gapRetry: { de: "Wähl noch einmal.", tr: "Bir daha seç." }, // NEW
  gapRight: { de: "12! In jeder Spalte ist die untere Zahl 12 grösser. Eine ganze Runde sind 12 Stunden.", tr: "12! Her sütunda alttaki sayı 12 fazla. Tam bir tur 12 saattir." }, // NEW num-ok: fixed 12
  plusTwelve: { de: "Das ist der Trick für die zweite Runde, ab Mittag: die Zahl auf der Uhr plus 12.", tr: "İkinci turun kuralı bu, öğleden itibaren: Saatteki sayı artı 12." }, // NEW
  helpFoldDone: { de: "Unten stehen drei Rechnungen: 3 plus 12, 6 plus 12, 8 plus 12. Klick auf Weiter.", tr: "Aşağıda üç işlem var: 3 artı 12, 6 artı 12, 8 artı 12. Devam'a tıkla." }, // NEW

  whyAsk: { de: "Oma kommt um 15 Uhr, und der kleine Zeiger zeigt auf die 3.", tr: "Babaanne saat 15'te geliyor ve akrep 3'ü gösteriyor." }, // NEW
  whyA: { de: "Bis Mittag eine ganze Runde, 12 Stunden. Dann noch 3.", tr: "Öğlene kadar tam bir tur, 12 saat. Sonra 3 saat daha." }, // NEW num-ok: fixed 12 and 3; as short as the wrong cards
  whyB: { de: "Bei 15 streicht man die 1 vorne weg.", tr: "15'in başındaki 1 silinir." }, // NEW wrong reason she judges
  whyC: { de: "Um 3 Uhr steht die Sonne am höchsten.", tr: "Güneş saat 3'te en tepededir." }, // NEW wrong reason she judges
  hintWhy: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru sebebe tıkla." }, // NEW
  helpWhy: { de: "Schau die drei Karten an. Denk an die zwei Runden vom kleinen Zeiger. Klick auf den Grund, der für dich stimmt.", tr: "Üç karta bak. Akrebin iki turunu düşün. Sana göre doğru olan sebebe tıkla." }, // NEW
  whyGentleB: { de: "Ohne die 1 bleibt die 5. Der kleine Zeiger zeigt auf die 3. Zählen wir ab Mittag mit: 13, 14, 15.", tr: "1'i silince 5 kalır. Akrep 3'ü gösteriyor. Öğleden itibaren birlikte sayalım: 13, 14, 15." }, // NEW
  whyGentleC: { de: "Am höchsten steht die Sonne um 12 Uhr, am Mittag. Um 15 Uhr wandert sie schon nach unten. Zählen wir ab Mittag mit: 13, 14, 15.", tr: "Güneş öğlen saat 12'de en tepededir. Saat 15'te alçalmaya başlar. Öğleden itibaren birlikte sayalım: 13, 14, 15." }, // NEW
  whyOnce: { de: "Wähl noch einmal einen Grund.", tr: "Bir sebep daha seç." }, // NEW
  whyRight: { de: "Schnurr! Genau so. Eine Runde sind 12 Stunden. Darum rechnest du ab Mittag plus 12.", tr: "Mır mır! Aynen öyle. Bir tur 12 saattir. Bu yüzden öğleden itibaren artı 12 eklersin." }, // NEW num-ok: fixed 12

  idea: { de: "Der kleine Zeiger dreht an einem Tag zwei Runden. Bis Mittag bleibt die Zahl gleich. Ab Mittag rechnest du plus 12: Die 3 wird 15 Uhr.", tr: "Akrep bir günde iki tur atar. Öğlene kadar sayı aynı kalır. Öğleden itibaren artı 12 eklersin: 3, saat 15 olur." }, // NEW
  innerRing: { de: "Manche Uhren haben innen einen zweiten Ring. Dort stehen die Zahlen der zweiten Runde: 13 bis 24.", tr: "Bazı saatlerin içinde ikinci bir halka vardır. Orada ikinci turun sayıları yazar: 13'ten 24'e kadar." }, // NEW
  useful: { de: "Das brauchst du am Bahnhof: Auf dem Fahrplan steht 19.00 Uhr, die Uhr zeigt 7 Uhr. Das Handy zeigt die Zeit auch so.", tr: "Bu, otogarda işine yarar: Tabelada 19.00 yazar, saat 7'yi gösterir. Telefon da saati böyle gösterir." }, // NEW Swiss station in German, Turkish bus terminal in Turkish; 19.00, so example 1 (17.00) asks something new
  midnight: { de: "Um Mitternacht beginnt ein neuer Tag. Dann zeigt das Handy 0.00 Uhr.", tr: "Gece yarısı yeni bir gün başlar. O zaman telefon 00.00 gösterir." }, // NEW
  hintIdea: { de: "Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpIdea: { de: "Du kennst jetzt den Trick: ab Mittag plus 12. Klick auf Noch ein Beispiel, dann rechnen wir mit Papa, Oma und Opa. Oder klick auf Jetzt üben.", tr: "Artık kuralı biliyorsun: Öğleden itibaren artı 12. Bir örnek daha'ya tıkla, babayla, babaanneyle ve dedeyle hesaplayalım. Ya da Şimdi dene'ye tıkla." }, // NEW
  handyLabel: { de: "Handy", tr: "Telefon" }, // NEW
  boardLabel: { de: "Fahrplan", tr: "Otogar tabelası" }, // NEW
  ringChip: { de: "Eine ganze Runde, 12 Stunden", tr: "Tam bir tur, 12 saat" }, // NEW num-ok: fixed 12
  exMore: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  toIdea: { de: "Zurück zum Trick", tr: "Kurala geri dön" }, // NEW
  exPrev: { de: "Beispiel davor", tr: "Önceki örnek" }, // NEW

  exPapa: { de: "Papa fährt mit dem Zug zu Opa. Auf dem Fahrplan steht 17.00 Uhr. Stell die Uhr auf diese Zeit: Dreh den grossen Zeiger, oder klick auf die Zahl für den kleinen Zeiger.", tr: "Baba otobüsle dedeye gidiyor. Tabelada 17.00 yazıyor. Saati bu saate ayarla: Yelkovanı çevir ya da akrebin gideceği sayıya tıkla." }, // NEW
  hintSet: { de: "Dreh den grossen Zeiger, oder klick auf die Zahl für den kleinen Zeiger.", tr: "Yelkovanı çevir ya da akrebin gideceği sayıya tıkla." }, // NEW
  helpExSet: { de: "Auf dem Fahrplan steht die Zeit wie auf dem Handy. Denk an die zwei Runden. Dreh den grossen Zeiger, bis der kleine auf der richtigen Zahl steht, oder klick auf die Zahl.", tr: "Tabelada saat telefondaki gibi yazıyor. İki turu düşün. Akrep doğru sayıya gelene kadar yelkovanı çevir ya da o sayıya tıkla." }, // NEW
  exPapaSeven: { de: "Ohne die 1 bleibt die 7. Zählen wir ab Mittag mit: 13, 14, 15, 16, 17.", tr: "1'i silince 7 kalır. Öğleden itibaren birlikte sayalım: 13, 14, 15, 16, 17." }, // NEW
  exPapaOther: { de: "Zählen wir ab Mittag mit: 13, 14, 15, 16, 17. Bei jeder Zahl dreht der grosse Zeiger eine Runde.", tr: "Öğleden itibaren birlikte sayalım: 13, 14, 15, 16, 17. Her sayıda yelkovan bir tur atar." }, // NEW
  exPapaRight: { de: "Die 5! Papas Zug fährt um 5 Uhr am Nachmittag.", tr: "5! Babanın otobüsü öğleden sonra saat 5'te kalkıyor." }, // NEW
  exOma: { de: "Omas Kuchen ist um 4 Uhr am Nachmittag fertig. Mama schreibt die Zeit auf wie auf dem Handy. Welche Zahl schreibt sie?", tr: "Babaannenin keki öğleden sonra saat 4'te hazır olacak. Anne saati telefondaki gibi yazıyor. Hangi sayıyı yazar?" }, // NEW
  helpExPick: { de: "Denk an den Trick: ab Mittag plus 12. Klick dann auf eine Zahl.", tr: "Kuralı düşün: Öğleden itibaren artı 12. Sonra bir sayıya tıkla." }, // NEW
  exOmaFour: { de: "Die 4 zeigt die Uhr. Ab Mittag rechnest du plus 12.", tr: "4'ü saat gösteriyor. Öğleden itibaren artı 12 eklersin." }, // NEW
  exOmaFourteen: { de: "Das ist plus 10. Eine Runde hat 12 Stunden: 4 plus 12.", tr: "Bu artı 10 oldu. Bir tur 12 saattir: 4 artı 12." }, // NEW num-ok: fixed 12
  exOmaSeventeen: { de: "Zählen wir ab Mittag mit: 13, 14, 15, 16. Bei der 16 steht der kleine Zeiger auf der 4.", tr: "Öğleden itibaren birlikte sayalım: 13, 14, 15, 16. 16'da akrep 4'ün üstündedir." }, // NEW
  exOmaRight: { de: "16! 4 plus 12 gibt 16. Um 16 Uhr gibt es Kuchen.", tr: "16! 4 artı 12, 16 eder. Saat 16'da kek var." }, // NEW
  exOpa: { de: "Opa geht um 10 Uhr am Abend schlafen. Oma geht um 21 Uhr schlafen. Wer ist zuerst im Bett?", tr: "Dede akşam saat 10'da yatıyor. Babaanne saat 21'de yatıyor. Kim önce yatar?" }, // NEW 10 against 21: comparing the bare numbers picks Opa, so only plus 12 finds Oma
  cardOpa10: { de: "10 Uhr am Abend", tr: "Akşam saat 10" }, // NEW
  hintWho: { de: "Klick auf Opa oder Oma.", tr: "Dedeye ya da babaanneye tıkla." }, // NEW
  helpExWho: { de: "Mach aus beiden Zeiten Zahlen vom Band. Wer die kleinere Zahl hat, ist zuerst im Bett. Klick auf Opa oder Oma.", tr: "İki saati de şeritteki sayılara çevir. Sayısı küçük olan önce yatar. Dedeye ya da babaanneye tıkla." }, // NEW
  exOpaWrong: { de: "10 Uhr am Abend ist 10 plus 12, also 22 Uhr. Und 21 kommt vor 22.", tr: "Akşam saat 10, 10 artı 12, yani saat 22. 21 de 22'den önce gelir." }, // NEW
  exOpaRight: { de: "Oma! 10 Uhr am Abend ist 22 Uhr, und 21 kommt vor 22.", tr: "Babaanne! Akşam saat 10, saat 22 demek. 21 de 22'den önce gelir." }, // NEW
  helpExDone: { de: "Fertig, gut gemacht! Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bitti, aferin! Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpExDoneLast: { de: "Fertig, gut gemacht! Jetzt kannst du üben. Klick auf Jetzt üben.", tr: "Bitti, aferin! Şimdi alıştırma yapabilirsin. Şimdi dene'ye tıkla." }, // NEW

  pRead: (part: Bi, act: Bi, h12: number): Bi => ({ de: `${part.de}: ${act.de}. Der kleine Zeiger zeigt auf die ${h12}. Welche Zahl steht auf dem Band?`, tr: `${part.tr}: ${act.tr}. Akrep ${trCase(h12, "acc")} gösteriyor. Şeritte hangi sayı yazar?` }), // NEW
  pSet: (act: Bi, h24: number): Bi => ({ de: `Auf der Karte: ${act.de}, ${h24} Uhr. Stell die Uhr auf diese Zeit.`, tr: `Kartta: ${act.tr}, saat ${h24}. Saati bu saate ayarla.` }), // NEW
  pSteepIntro: { de: "Jetzt mit Minuten. Der grosse Zeiger zeigt sie, jede Zahl ist 5 Minuten.", tr: "Şimdi dakikalarla. Yelkovan dakikaları gösterir, her sayı 5 dakikadır." }, // NEW num-ok: fixed 5
  pReadSteep: (part: Bi, act: Bi, said: Bi): Bi => ({ de: `${part.de}: ${act.de}. Die Uhr zeigt ${said.de}. Welche Zeit zeigt das Handy?`, tr: `${part.tr}: ${act.tr}. Saat ${said.tr}. Telefon hangi saati gösterir?` }), // NEW
  pSetSteep: (act: Bi, disp: Bi): Bi => ({ de: `Auf der Karte: ${act.de}, ${disp.de} Uhr. Stell beide Zeiger, dann klick auf Fertig.`, tr: `Kartta: ${act.tr}, saat ${disp.tr}. İki ibreyi de ayarla, sonra Tamam'a tıkla.` }), // NEW
  pNoon: (said: Bi): Bi => ({ de: `Am Mittag: Alle essen zu Mittag. Die Uhr zeigt ${said.de}. Welche Zeit zeigt das Handy?`, tr: `Öğlen: Herkes öğle yemeği yiyor. Saat ${said.tr}. Telefon hangi saati gösterir?` }), // NEW
  pMidnight: (said: Bi): Bi => ({ de: `In der Nacht: Papa kommt von einer Reise heim. Die Uhr zeigt ${said.de}. Welche Zeit zeigt das Handy?`, tr: `Gece: Baba yolculuktan dönüyor. Saat ${said.tr}. Telefon hangi saati gösterir?` }), // NEW
  btnDone: { de: "Fertig", tr: "Tamam" }, // NEW
  chipHour: { de: "Kleiner Zeiger", tr: "Akrep" }, // NEW
  chipMinute: { de: "Grosser Zeiger", tr: "Yelkovan" }, // NEW
  hintSteepSet: { de: "Stell beide Zeiger, dann klick auf Fertig.", tr: "İki ibreyi de ayarla, sonra Tamam'a tıkla." }, // NEW
  helpPRead: { de: "Oben am Himmel siehst du die Tageszeit. In der ersten Runde bleibt die Zahl gleich. In der zweiten Runde rechnest du plus 12. Klick auf eine Zahl.", tr: "Yukarıdaki gökyüzünde günün hangi vakti olduğunu görürsün. Birinci turda sayı aynı kalır. İkinci turda artı 12 eklersin. Bir sayıya tıkla." }, // NEW
  helpPSet: { de: "Auf der Karte steht die Zeit wie auf dem Handy. Ist sie grösser als 12, such die Zahl auf der Uhr, die plus 12 diese Zeit gibt. Dreh den grossen Zeiger, bis der kleine dort steht, oder klick auf die Zahl.", tr: "Kartta saat telefondaki gibi yazıyor. 12'den büyükse, artı 12 ile bu saati veren sayıyı saatte bul. Akrep oraya gelene kadar yelkovanı çevir ya da o sayıya tıkla." }, // NEW
  helpPSteep: { de: "Der grosse Zeiger zeigt die Minuten, jede Zahl ist 5 Minuten. Der kleine Zeiger zeigt die Stunde. Dreh den grossen Zeiger, oder wähl rechts einen Zeiger und klick auf eine Zahl. Dann klick auf Fertig.", tr: "Yelkovan dakikaları gösterir, her sayı 5 dakikadır. Akrep saati gösterir. Yelkovanı çevir ya da sağdan bir ibre seçip bir sayıya tıkla. Sonra Tamam'a tıkla." }, // NEW
  helpPTwelve: { de: "Am Mittag zeigt die Uhr 12, das Handy auch 12. Nach Mitternacht beginnt das Handy bei 0. Schau zum Himmel und klick auf eine Zeit.", tr: "Öğlen saat 12'yi gösterir, telefon da 12'yi. Gece yarısından sonra telefon 0'dan başlar. Gökyüzüne bak ve bir saate tıkla." }, // NEW
  pRightPm: (h12: number): Bi => ({ de: `Genau! ${h12} plus 12 gibt ${h12 + 12}.`, tr: `Evet! ${h12} artı 12, ${h12 + 12} eder.` }), // NEW
  pRightAm: (h: number): Bi => ({ de: `Genau! In der ersten Runde bleibt die Zahl gleich: ${h}.`, tr: `Evet! Birinci turda sayı aynı kalır: ${h}.` }), // NEW
  pRightSet: (h12: number): Bi => ({ de: `Genau, die ${h12}!`, tr: `Evet, ${h12}!` }), // NEW
  pRightSteep: (said: Bi, part: Bi, disp: Bi): Bi => ({ de: `Genau! ${capital(said.de)} ${partLower(part.de)} ist ${disp.de} Uhr.`, tr: `Evet! ${part.tr} ${said.tr}, yani ${disp.tr}.` }), // NEW
  pNoonRight: (disp: Bi): Bi => ({ de: `Genau, ${disp.de} Uhr! Bis Mittag bleibt die Zahl gleich, auch die 12.`, tr: `Evet, ${disp.tr}! Öğlene kadar sayı aynı kalır, 12 de.` }), // NEW
  pMidRight: (disp: Bi): Bi => ({ de: `Genau, ${disp.de} Uhr! Nach Mitternacht beginnt das Handy wieder bei 0.`, tr: `Evet, ${disp.tr}! Gece yarısından sonra telefon yeniden 0'dan başlar.` }), // NEW
  pWrongForgot: { de: "Das zeigt die Uhr. Es ist die zweite Runde: Rechne plus 12. Zählen wir ab Mittag.", tr: "Bunu saat gösteriyor. Bu ikinci tur: Artı 12 ekle. Öğleden itibaren sayalım." }, // NEW
  pWrongTen: { de: "Das ist plus 10. Eine Runde hat 12 Stunden. Zählen wir ab Mittag.", tr: "Bu artı 10 oldu. Bir tur 12 saattir. Öğleden itibaren sayalım." }, // NEW num-ok: fixed 12
  pWrongOver: { de: "Zählen wir ab Mittag mit, eine Stunde nach der anderen.", tr: "Öğleden itibaren saat saat birlikte sayalım." }, // NEW
  pWrongMorningPlus: { de: "Es ist die erste Runde, von Mitternacht bis Mittag. Hier bleibt die Zahl gleich. Zählen wir ab Mitternacht.", tr: "Bu birinci tur, gece yarısından öğlene. Burada sayı aynı kalır. Gece yarısından itibaren sayalım." }, // NEW
  pWrongMorningOther: { de: "Zählen wir ab Mitternacht mit, eine Stunde nach der anderen.", tr: "Gece yarısından itibaren saat saat birlikte sayalım." }, // NEW
  pSetWrong: (n: number, R: number): Bi => ({ de: `Die ${n}? Zählen wir ab Mittag mit, bis ${R}.`, tr: `${n} ${TR_Q[n]}? Öğleden itibaren ${trCase(R, "dat")} kadar birlikte sayalım.` }), // NEW
  pSetDrop: (d: number, n: number, R: number): Bi => ({ de: `Ohne die ${d} vorne bleibt die ${n}. Zählen wir ab Mittag mit, bis ${R}.`, tr: `Baştaki ${d} silinince ${n} kalır. Öğleden itibaren ${trCase(R, "dat")} kadar birlikte sayalım.` }), // NEW
  pSetWrongAm: (n: number, R: number): Bi => ({ de: `Die ${n}? Zählen wir ab Mitternacht mit, bis ${R}.`, tr: `${n} ${TR_Q[n]}? Gece yarısından itibaren ${trCase(R, "dat")} kadar birlikte sayalım.` }), // NEW
  pSetAgain: { de: "Jetzt du: Stell die Uhr.", tr: "Şimdi sen: Saati ayarla." }, // NEW
  pSteepHourOff: { de: "Der grosse Zeiger steht richtig. Der kleine Zeiger zählt die Stunden, zählen wir mit.", tr: "Yelkovan doğru yerde. Akrep saatleri sayar, birlikte sayalım." }, // NEW
  pSteepMinOff: { de: "Der kleine Zeiger passt. Der grosse Zeiger zeigt die Minuten: Jede Zahl ist 5 Minuten.", tr: "Akrep doğru yerde. Yelkovan dakikaları gösterir: Her sayı 5 dakikadır." }, // NEW num-ok: fixed 5
  pSteepBothOff: { de: "Fangen wir mit dem grossen Zeiger an: Jede Zahl ist 5 Minuten. Dann kommt der kleine Zeiger.", tr: "Yelkovanla başlayalım: Her sayı 5 dakikadır. Sonra sıra akrepte." }, // NEW num-ok: fixed 5
  pNoonPicked0: { de: "0 Uhr ist um Mitternacht, mitten in der Nacht. Schau zum Himmel: Die Sonne steht ganz oben.", tr: "Saat 00, gece yarısıdır. Gökyüzüne bak: Güneş en tepede." }, // NEW
  pMidPicked12: { de: "12 Uhr ist am Mittag. Um Mitternacht beginnt ein neuer Tag, das Handy zählt wieder ab 0.", tr: "Saat 12 öğlendir. Gece yarısı yeni bir gün başlar, telefon yeniden 0'dan sayar." }, // NEW
  pNextDo: { de: "Noch eine? Klick auf Nochmal. Oder klick auf Steiler.", tr: "Bir tane daha? Bir daha'ya tıkla. Ya da Daha zor'a tıkla." }, // NEW
  helpPDone: { de: "Fertig, gut gemacht! Klick auf Nochmal. Oder probier Steiler.", tr: "Bitti, aferin! Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW

  // Picture labels for screen readers.
  timeCard: (disp: Bi): Bi => ({ de: `${disp.de} Uhr`, tr: `Saat ${disp.tr}` }), // NEW
  clockAt: (h12: number): Bi => ({ de: `Uhr, der kleine Zeiger auf der ${h12}`, tr: `Saat, akrep ${trCase(h12, "loc")}` }), // NEW
  noteCard: { de: "Mamas Zettel", tr: "Annenin notu" }, // NEW
  bigClock: { de: "Grosse Uhr", tr: "Büyük saat" }, // NEW
  skyName: { de: "Himmel", tr: "Gökyüzü" }, // NEW
} as const;

// The parts of the day, as a heading (Am Nachmittag) and inside a sentence (am Nachmittag). NEW
export const PART = {
  night: { de: "In der Nacht", tr: "Gece" }, // NEW
  morning: { de: "Am Morgen", tr: "Sabah" }, // NEW
  forenoon: { de: "Am Vormittag", tr: "Öğleden önce" }, // NEW
  noon: { de: "Am Mittag", tr: "Öğlen" }, // NEW
  afternoon: { de: "Am Nachmittag", tr: "Öğleden sonra" }, // NEW
  evening: { de: "Am Abend", tr: "Akşam" }, // NEW
  lateEvening: { de: "Am späten Abend", tr: "Akşam geç saatte" }, // NEW 22 and 23 are second round, so they stay out of "In der Nacht" (1 to 4, first round)
} as const satisfies Record<string, Bi>;

/** The part line of an hour 0..23. */
export function partOfDay(h24: number): Bi {
  if (h24 >= 22) return PART.lateEvening;
  if (h24 <= 4) return PART.night;
  if (h24 <= 9) return PART.morning;
  if (h24 <= 11) return PART.forenoon;
  if (h24 === 12) return PART.noon;
  if (h24 <= 17) return PART.afternoon;
  return PART.evening;
}

/** German: "Am Nachmittag" becomes "am Nachmittag", "In der Nacht" becomes "in der Nacht". */
function partLower(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}
function capital(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// What happens at each hour of the day, the picture on the practice card. NEW
export const ACT: readonly Bi[] = [
  { de: "Ein neuer Tag beginnt, alle schlafen", tr: "Yeni bir gün başlıyor, herkes uyuyor" }, // NEW
  { de: "KI-tty trinkt ein wenig Wasser", tr: "KI-tty biraz su içiyor" }, // NEW
  { de: "Opa schnarcht leise", tr: "Dede hafif hafif horluyor" }, // NEW
  { de: "Ein Igel läuft durch den Garten", tr: "Bahçede bir kirpi dolaşıyor" }, // NEW
  { de: "Die ersten Vögel werden wach", tr: "İlk kuşlar uyanıyor" }, // NEW
  { de: "Opa geht fischen", tr: "Dede balığa gidiyor" }, // NEW
  { de: "Mama geht joggen", tr: "Anne koşuya çıkıyor" }, // NEW
  { de: "Alle frühstücken", tr: "Herkes kahvaltı yapıyor" }, // NEW
  { de: "Die Schule beginnt", tr: "Okul başlıyor" }, // NEW
  { de: "Turnen in der Schule", tr: "Okulda beden eğitimi dersi var" }, // NEW
  { de: "Pause mit Znüni", tr: "Teneffüste meyve yiyorsun" }, // NEW Swiss Znüni, Turkish break fruit
  { de: "Papa kauft Brot", tr: "Baba ekmek alıyor" }, // NEW
  { de: "Alle essen zu Mittag", tr: "Herkes öğle yemeği yiyor" }, // NEW
  { de: "Opa macht ein Nickerchen", tr: "Dede şekerleme yapıyor" }, // NEW
  { de: "Du gehst mit Papa schwimmen", tr: "Babayla yüzmeye gidiyorsun" }, // NEW
  { de: "Oma holt dich ab", tr: "Babaanne seni okuldan alıyor" }, // NEW
  { de: "Zvieri bei Oma", tr: "Babaannede ikindi çayı" }, // NEW Swiss Zvieri, Turkish ikindi çayı
  { de: "Papas Zug fährt ab", tr: "Babanın otobüsü kalkıyor" }, // NEW
  { de: "Alle essen zu Abend", tr: "Herkes akşam yemeği yiyor" }, // NEW
  { de: "Du badest", tr: "Banyo yapıyorsun" }, // NEW
  { de: "Du gehst ins Bett", tr: "Yatağa gidiyorsun" }, // NEW
  { de: "Mama liest ein Buch", tr: "Anne kitap okuyor" }, // NEW
  { de: "Opa geht schlafen", tr: "Dede yatıyor" }, // NEW
  { de: "Der Mond steht hoch am Himmel", tr: "Ay gökyüzünde yükseklerde" }, // NEW
];

// Hour words for times in words. German: the number words a clock is read with (eins, not ein).
// Turkish: the hour in the accusative (dördü ... geçiyor), the dative (beşe ... var) and the nominative (dört buçuk).
const DE_HOUR = ["zwölf", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"];
const TR_NOM = ["on iki", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz", "on", "on bir", "on iki"];
const TR_ACC = ["on ikiyi", "biri", "ikiyi", "üçü", "dördü", "beşi", "altıyı", "yediyi", "sekizi", "dokuzu", "onu", "on biri", "on ikiyi"];
const TR_DAT = ["on ikiye", "bire", "ikiye", "üçe", "dörde", "beşe", "altıya", "yediye", "sekize", "dokuza", "ona", "on bire", "on ikiye"];
const TR_MIN: Readonly<Record<number, string>> = { 5: "beş", 10: "on", 15: "çeyrek", 20: "yirmi", 25: "yirmi beş" };

/** A time on the clock in words, 5 minute steps: hour 0..23, minutes 5..55. "Viertel nach vier", "halb fünf". */
export function saidDe(hour: number, min: number): string {
  const h = hour % 12;
  const next = (h + 1) % 12;
  const H = DE_HOUR[h === 0 ? 12 : h];
  const N = DE_HOUR[next === 0 ? 12 : next];
  switch (min) {
    case 5: return `fünf nach ${H}`;
    case 10: return `zehn nach ${H}`;
    case 15: return `Viertel nach ${H}`;
    case 20: return `zwanzig nach ${H}`;
    case 25: return `fünf vor halb ${N}`;
    case 30: return `halb ${N}`;
    case 35: return `fünf nach halb ${N}`;
    case 40: return `zwanzig vor ${N}`;
    case 45: return `Viertel vor ${N}`;
    case 50: return `zehn vor ${N}`;
    case 55: return `fünf vor ${N}`;
    default: return `${H} Uhr`;
  }
}

/** The same in Turkish: "dördü çeyrek geçiyor", "dört buçuk", "beşe çeyrek var"; 12:30 and 0:30 are "yarım". */
export function saidTr(hour: number, min: number): string {
  const h = hour % 12;
  const hi = h === 0 ? 12 : h;
  const ni = (h + 1) % 12 === 0 ? 12 : (h + 1) % 12;
  if (min === 30) return hi === 12 ? "yarım" : `${TR_NOM[hi]} buçuk`;
  if (min < 30) return `${TR_ACC[hi]} ${TR_MIN[min]} geçiyor`;
  return `${TR_DAT[ni]} ${TR_MIN[60 - min]} var`;
}

/** The time on the clock in words, both languages. */
export function said(hour: number, min: number): Bi {
  return { de: saidDe(hour, min), tr: saidTr(hour, min) };
}

/** The Handy's way of writing a time: "16.15", "0.15 Uhr" in German and "00.15" in Turkish. */
export function disp(hour: number, min: number): Bi {
  const mm = String(min).padStart(2, "0");
  return { de: `${hour}.${mm}`, tr: `${hour === 0 ? "00" : hour}.${mm}` };
}
