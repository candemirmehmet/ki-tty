// Story: Omas Tulpenbeet. Nine bags of 1 to 9 tulip bulbs in a 3 x 3 bed, the same number on every row,
// column and diagonal. Count the whole first (45, so 15 a line), then the centre: only the 5 has four pairs.
// Every line is a NEW draft for the owner (ADR-0015). Turkish torba, bölme, yığın, tepsi, beşli sıra,
// sihirli kare, tere, pencere önü and eş: [CHECK] with the family.
import { at, variants } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { count } from "../../kit/numbers.ts";

/** Every bag of the story bed can go in the middle; each line below is recorded once per centre. */
const CENTRES = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

const LINIE = { de: ["Linie", "Linien"], tr: "çizgi" } as const;
const ZWIEBEL = { de: ["Zwiebel", "Zwiebeln"], tr: "soğan" } as const;

const PATCH_DE = [
  "Feld oben links",
  "Feld oben in der Mitte",
  "Feld oben rechts",
  "Feld links in der Mitte",
  "mittleres Feld",
  "Feld rechts in der Mitte",
  "Feld unten links",
  "Feld unten in der Mitte",
  "Feld unten rechts",
] as const;
const PATCH_TR = ["sol üst bölme", "orta üst bölme", "sağ üst bölme", "sol orta bölme", "ortadaki bölme", "sağ orta bölme", "sol alt bölme", "orta alt bölme", "sağ alt bölme"] as const;
const LINE_DE = ["obere Reihe", "mittlere Reihe", "untere Reihe", "linke Spalte", "mittlere Spalte", "rechte Spalte", "Schräge von oben links", "Schräge von oben rechts"] as const;
const LINE_TR = ["üst sıra", "orta sıra", "alt sıra", "sol sütun", "orta sütun", "sağ sütun", "sol üstten çapraz", "sağ üstten çapraz"] as const;
const TRI_DE = ["Ecke oben", "Ecke unten links", "Ecke unten rechts", "Seite links", "Seite rechts", "Seite unten"] as const;
const TRI_TR = ["üst köşe", "sol alt köşe", "sağ alt köşe", "sol kenar", "sağ kenar", "alt kenar"] as const;

export const T = {
  title: { de: "Omas Tulpenbeet", tr: "Babaannenin lale tarhı" }, // NEW
  intro: {
    de: "Miau! Oma pflanzt im Herbst Tulpen. Ihr Beet hat 3 mal 3 Felder. Sie hat 9 Säckli mit Tulpenzwiebeln: eines mit 1 Zwiebel, eines mit 2 und so weiter bis 9. In jedes Feld kommt ein Säckli. Im Frühling spaziert Oma jede Reihe, jede Spalte und beide Schrägen entlang, und auf jeder Linie will sie gleich viele Tulpen sehen.",
    tr: "Miyav! Babaanne sonbaharda lale dikiyor. Tarhında 3'e 3 bölme var. Lale soğanı dolu 9 torbası var: birinde 1 soğan, birinde 2, böyle 9'a kadar. Her bölmeye bir torba giriyor. İlkbaharda babaanne her sıra, her sütun ve iki çapraz boyunca yürüyor ve her çizgide aynı sayıda lale görmek istiyor.",
  }, // NEW
  helpIntro: { de: "Heute füllen wir Omas Beet. Klick auf Los geht's.", tr: "Bugün babaannenin tarhını dolduruyoruz. Hadi başlayalım'a tıkla." }, // NEW

  // The slow way: she fills the bed by hand.
  tryDo: {
    de: "Zieh jedes Säckli in ein Feld. Am Ende jeder Linie steht, wie viele Zwiebeln darauf sind. Oma will überall die gleiche Zahl. Zum Tauschen ziehst du ein Säckli auf ein anderes.",
    tr: "Her torbayı bir bölmeye sürükle. Her çizginin ucunda, o çizgide kaç soğan olduğu yazıyor. Babaanne her yerde aynı sayıyı istiyor. Yer değiştirmek için bir torbayı başka bir torbanın üstüne sürükle.",
  }, // NEW
  hintTry: { de: "Zieh die Säckli in die Felder.", tr: "Torbaları bölmelere sürükle." }, // NEW
  helpTry: {
    de: "Unten liegen 9 Säckli, oben ist Omas Beet mit 9 Feldern. Zieh ein Säckli in ein freies Feld, oder klick es an und dann das Feld. Die Zahlen am Rand zeigen, wie viele Zwiebeln auf jeder Linie sind. Ist das Beet voll, kannst du auf Alles auf einen Haufen klicken.",
    tr: "Aşağıda 9 torba, yukarıda babaannenin 9 bölmeli tarhı var. Bir torbayı boş bir bölmeye sürükle ya da önce torbaya, sonra bölmeye tıkla. Kenardaki sayılar her çizgide kaç soğan olduğunu gösterir. Tarh dolunca Hepsi bir yığına'ya tıklayabilirsin.",
  }, // NEW
  tryFull: {
    de: "Das Beet ist voll. Schau die Zahlen am Rand an. Du kannst weiter tauschen, aber es gibt 362'880 Arten, das Beet zu füllen! Ich habe ein Werkzeug: Wir leeren alle Säckli auf einen Haufen. Klick auf Alles auf einen Haufen.",
    tr: "Tarh doldu. Kenardaki sayılara bak. Değiştirmeye devam edebilirsin, ama tarhı doldurmanın 362.880 yolu var! Bir aracım var: Bütün torbaları bir yığına boşaltırız. Hepsi bir yığına'ya tıkla.",
  }, // NEW
  hintToHeap: { de: "Klick auf Alles auf einen Haufen, oder tausch weiter.", tr: "Hepsi bir yığına'ya tıkla ya da değiştirmeye devam et." }, // NEW
  btnHeap: { de: "Alles auf einen Haufen", tr: "Hepsi bir yığına" }, // NEW

  // The tool: everything on one heap, then shared fairly onto three trays.
  heapDo: { de: "Zieh jedes Säckli auf den Haufen. Ich lege die Zwiebeln dort in Fünferreihen.", tr: "Her torbayı yığına sürükle. Soğanları orada beşli sıralara dizerim." }, // NEW
  hintHeap: { de: "Zieh jedes Säckli auf den Haufen.", tr: "Her torbayı yığına sürükle." }, // NEW
  helpHeap: {
    de: "Oben liegen die Säckli, links ist der Haufen. Zieh ein Säckli auf den Haufen, oder klick es einfach an. Die Zwiebeln legen sich dort in Fünferreihen.",
    tr: "Yukarıda torbalar, solda yığın var. Bir torbayı yığına sürükle ya da sadece ona tıkla. Soğanlar orada beşli sıralara dizilir.",
  }, // NEW
  heapDone: {
    de: "Alle Säckli sind leer: 45 Zwiebeln, in 9 Fünferreihen. Omas Beet hat 3 Reihen, rechts steht für jede eine Schale. Teil die Zwiebeln gerecht auf: Zieh eine Fünferreihe auf eine Schale.",
    tr: "Bütün torbalar boş: 9 beşli sırada 45 soğan. Babaannenin tarhında 3 sıra var, sağda her biri için bir tepsi duruyor. Soğanları eşit paylaştır: Bir beşli sırayı bir tepsiye sürükle.",
  }, // NEW
  hintShare: { de: "Zieh die Fünferreihen auf die Schalen.", tr: "Beşli sıraları tepsilere sürükle." }, // NEW
  helpShare: {
    de: "Links liegen die Fünferreihen, rechts stehen 3 Schalen, eine für jede Reihe im Beet. Zieh eine Fünferreihe auf die Schale mit den wenigsten Zwiebeln. Die Zahl auf der Schale zeigt, wie viele es sind.",
    tr: "Solda beşli sıralar, sağda 3 tepsi var, tarhtaki her sıra için bir tane. Bir beşli sırayı en az soğan olan tepsiye sürükle. Tepsinin üstündeki sayı kaç soğan olduğunu gösterir.",
  }, // NEW
  shareFair: {
    de: "Gerecht teilen: Diese Schale hat schon mehr. Leg die Fünferreihe auf eine Schale mit weniger.",
    tr: "Eşit paylaştır: Bu tepside zaten daha fazla var. Beşli sırayı daha az olan bir tepsiye koy.",
  }, // NEW
  shareDone: { de: "Jede Schale hat 15 Zwiebeln! 45 Zwiebeln auf 3 Reihen: Jede Reihe im Beet braucht 15.", tr: "Her tepside 15 soğan var! 45 soğan 3 sıraya: Tarhtaki her sıra 15 soğan ister." }, // NEW
  shareAll: {
    de: "Die 3 Spalten teilen die 45 genauso, jede braucht 15. Oma will überall gleich viele, also brauchen auch die 2 Schrägen 15. Ab jetzt leuchtet eine Linie bei 15. Ich fülle die Säckli wieder auf.",
    tr: "3 sütun da 45'i aynı şekilde paylaşır, her biri 15 ister. Babaanne her yerde aynı sayıyı istiyor, yani 2 çapraz da 15 ister. Bundan sonra bir çizgi 15'te parlar. Torbaları yeniden dolduruyorum.",
  }, // NEW
  hintNext: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
  helpNext: { de: "Geschafft! Schau es dir noch einmal an und klick dann auf Weiter.", tr: "Başardın! Bir kez daha bak, sonra Devam'a tıkla." }, // NEW

  // KI-tty's claim: any bag can go in the middle.
  claim: {
    de: "Jetzt ist es ganz einfach! Jedes Säckli kann in die Mitte. Ich lege die 9 hinein, und dann tauschen wir, bis es passt.",
    tr: "Şimdi çok kolay! Her torba ortaya konabilir. Ben 9'u ortaya koyuyorum, sonra uyana kadar değiştiririz.",
  }, // NEW
  claimDo: {
    de: "Durch die Mitte gehen 4 Linien: quer, längs und 2 schräg. Zieh ein Säckli an den Rand. Hat es einen Partner, mit dem die Linie 15 hat, kommt er genau gegenüber, und die Linie leuchtet.",
    tr: "Ortadan 4 çizgi geçiyor: yatay, dikey ve 2 çapraz. Bir torbayı kenara sürükle. Çizgiyi 15 yapan bir eşi varsa, tam karşısına gelir ve çizgi parlar.",
  }, // NEW
  hintPairs: { de: "Zieh ein Säckli an den Rand einer Linie durch die Mitte.", tr: "Ortadan geçen bir çizginin kenarına bir torba sürükle." }, // NEW
  helpPairs: {
    de: "In der Mitte liegt ein Säckli. Zieh ein Säckli auf ein Feld am Rand. Hat es einen Partner, mit dem die Linie 15 hat, kommt er genau gegenüber, und die Linie leuchtet.",
    tr: "Ortada bir torba var. Bir torbayı kenardaki bir bölmeye sürükle. Çizgiyi 15 yapan bir eşi varsa, tam karşısına gelir ve çizgi parlar.",
  }, // NEW
  pairNone: variants(CENTRES, (c) => ({
    de: `Mit der ${c} in der Mitte braucht jedes Paar zusammen ${15 - c}. Ich lege das Säckli zurück in die Reihe. Probier ein anderes Säckli.`,
    tr: `Ortada ${c} varken her çiftin toplamı ${15 - c} olmalı. Torbayı sıraya geri koyuyorum. Başka bir torba dene.`,
  })), // NEW
  stuck9: {
    de: "Mit der 9 in der Mitte gibt es 2 Paare zu 6: 1 und 5, 2 und 4. Durch die Mitte gehen aber 4 Linien. Was meinst du?",
    tr: "Ortada 9 varken toplamı 6 olan 2 çift var: 1 ile 5, 2 ile 4. Ama ortadan 4 çizgi geçiyor. Sen ne dersin?",
  }, // NEW
  btnSwap: { de: "Weiter tauschen", tr: "Değiştirmeye devam" }, // NEW
  btnOther: { de: "Eine andere Mitte", tr: "Başka bir orta" }, // NEW
  hintJudge: { de: "Was meinst du? Klick auf deine Antwort.", tr: "Sen ne dersin? Cevabına tıkla." }, // NEW
  helpJudge: {
    de: "Mit der 9 in der Mitte leuchten 2 Linien. Übrig sind 3, 6, 7 und 8. Klick auf Weiter tauschen oder auf Eine andere Mitte.",
    tr: "Ortada 9 varken 2 çizgi parlıyor. Geriye 3, 6, 7 ve 8 kaldı. Değiştirmeye devam'a ya da Başka bir orta'ya tıkla.",
  }, // NEW
  judgeSwap: {
    de: "Gut, prüf es: Zieh eines von 3, 6, 7 und 8 an den Rand. Hat es einen Partner zu 6, kommt er gegenüber.",
    tr: "Peki, kontrol et: 3, 6, 7 ve 8'den birini kenara sürükle. Toplamı 6 eden bir eşi varsa, karşısına gelir.",
  }, // NEW

  // A better centre.
  centreIntro: {
    de: "Suchen wir eine bessere Mitte! Mit der 9 gab es 2 Paare, das steht rechts auf der Liste. Zieh ein Säckli deiner Wahl in die Mitte. Dann zieh Säckli an den Rand, ihre Partner kommen gegenüber.",
    tr: "Daha iyi bir orta arayalım! 9 ile 2 çift vardı, sağdaki listede yazıyor. İstediğin bir torbayı ortaya sürükle. Sonra kenara torbalar sürükle, eşleri karşısına gelir.",
  }, // NEW
  hintCentre: { de: "Zieh ein Säckli in die Mitte.", tr: "Bir torbayı ortaya sürükle." }, // NEW
  helpCentre: {
    de: "Rechts auf der Liste steht jede Mitte, die du probiert hast, und wie viele Linien geleuchtet haben. Zieh ein anderes Säckli ins mittlere Feld. Dann zieh Säckli an den Rand.",
    tr: "Sağdaki listede denediğin her orta ve kaç çizginin parladığı yazıyor. Başka bir torbayı ortadaki bölmeye sürükle. Sonra kenara torbalar sürükle.",
  }, // NEW
  centreNew: variants(CENTRES, (c) => ({
    de: `Die ${c} ist in der Mitte. Jetzt braucht jedes Paar zusammen ${15 - c}.`,
    tr: `Ortada ${c} var. Şimdi her çiftin toplamı ${15 - c} olmalı.`,
  })), // NEW
  // Keyed on the number of pairs (2 or 3): the centre bag is in the middle, centreNew named its pair sum.
  centreStuck: variants([2, 3], (p) => ({
    de: `Mit diesem Säckli in der Mitte gibt es ${p} Paare. Für 4 Linien braucht die Mitte 4 Paare. Ich schreibe es auf die Liste. Zieh ein anderes Säckli in die Mitte.`, // num-ok: p is 2 or 3
    tr: `Bu torba ortadayken ${p} çift var. Orta, 4 çizgi için 4 çift ister. Bunu listeye yazıyorum. Ortaya başka bir torba sürükle.`,
  })), // NEW
  centreFour: {
    de: "Alle 4 Linien durch die Mitte leuchten! Mit der 5 in der Mitte gibt es 4 Paare zu 10.",
    tr: "Ortadan geçen 4 çizginin hepsi parlıyor! Ortada 5 varken toplamı 10 olan 4 çift var.",
  }, // NEW

  // WHY
  whyA: {
    de: "Die Mitte liegt auf 4 Linien. Nur mit der 5 gibt es 4 Paare, die jede dieser Linien auf 15 bringen.",
    tr: "Orta 4 çizginin üstünde. Sadece 5 ile, bu çizgilerin her birini 15'e tamamlayan 4 çift var.",
  }, // NEW
  whyB: { de: "Die Mitte liegt auf den meisten Linien, darum braucht sie das grösste Säckli.", tr: "Orta en çok çizginin üstünde, bu yüzden en büyük torbayı ister." }, // NEW
  whyC: { de: "Jedes Säckli passt in die Mitte, wir müssen nur lange genug tauschen.", tr: "Her torba ortaya uyar, sadece yeterince uzun değiştirmemiz lazım." }, // NEW
  hintWhy: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru sebebe tıkla." }, // NEW
  helpWhy: {
    de: "Rechts steht die Liste: für jede Mitte, wie viele Linien geleuchtet haben. Lies die 3 Karten. Klick auf den Grund, der für dich stimmt.",
    tr: "Sağda liste var: her orta için kaç çizginin parladığı. 3 kartı oku. Sana göre doğru olan sebebe tıkla.",
  }, // NEW
  whyGentleB: {
    de: "Das dachte ich auch, darum habe ich die 9 genommen! Schau auf die Liste: Mit der 9 gab es 2 Paare, mit der 5 gab es 4. Wähl noch einmal.",
    tr: "Ben de öyle düşündüm, bu yüzden 9'u seçtim! Listeye bak: 9 ile 2 çift vardı, 5 ile 4 çift. Bir daha seç.",
  }, // NEW
  whyGentleC: {
    de: "Das war meine Idee! Beim Tauschen bleiben die Paare aber gleich: Mit 1, 3, 7 oder 9 in der Mitte gibt es 2 Paare, mit 2, 4, 6 oder 8 gibt es 3, mit der 5 gibt es 4. Wähl noch einmal.",
    tr: "Bu benim fikrimdi! Ama değiştirince çiftler aynı kalır: Ortada 1, 3, 7 ya da 9 varken 2 çift, 2, 4, 6 ya da 8 varken 3 çift, 5 varken 4 çift var. Bir daha seç.",
  }, // NEW
  whyRight: {
    de: "Schnurr! Genau so. Ich hatte mich geirrt: Nur die 5 passt in die Mitte. Sie hat 4 Paare, eines für jede Linie durch die Mitte.",
    tr: "Mır mır! Aynen öyle. Yanılmışım: Ortaya sadece 5 uyar. Onun 4 çifti var, ortadan geçen her çizgi için bir tane.",
  }, // NEW

  // The fast way: 5 in the middle, pairs to 10, then the corners.
  finishDo: {
    de: "Die 5 bleibt in der Mitte. Zieh ein Säckli an den Rand, sein Partner zu 10 kommt genau gegenüber. Dann schau auf alle 8 Linien.",
    tr: "5 ortada kalıyor. Bir torbayı kenara sürükle, toplamı 10 eden eşi tam karşısına gelir. Sonra 8 çizginin hepsine bak.",
  }, // NEW
  hintFinish: { de: "Zieh die Säckli an den Rand und tausch, bis alle Linien leuchten.", tr: "Torbaları kenara sürükle ve bütün çizgiler parlayana kadar yer değiştir." }, // NEW
  helpFinish: {
    de: "Zieh ein Säckli auf ein Feld am Rand. Sein Partner kommt genau gegenüber, und ihre Linie durch die Mitte leuchtet. Ist das Beet voll, tausch: Zieh ein Säckli auf ein anderes, sein Partner tauscht gegenüber mit.",
    tr: "Bir torbayı kenardaki bir bölmeye sürükle. Eşi tam karşısına gelir ve ortadan geçen çizgi parlar. Tarh dolunca yer değiştir: Bir torbayı başka bir torbanın üstüne sürükle, eşi de karşıda yer değiştirir.",
  }, // NEW
  finishFull: {
    de: "Das Beet ist voll. Schau, welche Linien leuchten. Tausch ein Säckli: Zieh es auf ein anderes. Sein Partner tauscht gegenüber mit.",
    tr: "Tarh dolu. Hangi çizgilerin parladığına bak. Bir torbanın yerini değiştir: Onu başka bir torbanın üstüne sürükle. Eşi de karşıda yer değiştirir.",
  }, // NEW
  cornerTip: {
    de: "Schau die Ecken an: Eine Ecke liegt auf 3 Linien, das Feld in der Mitte einer Seite auf 2. Tausch ein Säckli aus einer Ecke an eine Seite.",
    tr: "Köşelere bak: Bir köşe 3 çizginin üstünde, bir kenarın ortasındaki bölme 2 çizginin. Bir köşedeki torbayı bir kenara taşı.",
  }, // NEW
  edgeTip: {
    de: "Probier ein Säckli aus einer Ecke in der Mitte einer Seite. Dann schau, welche Säckli in die Ecken passen.",
    tr: "Köşedeki bir torbayı bir kenarın ortasında dene. Sonra köşelere hangi torbaların uyduğuna bak.",
  }, // NEW
  finishDone: {
    de: "Alle 8 Linien leuchten! Auf jeder stehen 15 Tulpen. Und schau: In den Ecken stehen 2, 4, 6 und 8. Oma wird staunen.",
    tr: "8 çizginin hepsi parlıyor! Her birinde 15 lale var. Bak: Köşelerde 2, 4, 6 ve 8 duruyor. Babaanne çok şaşıracak.",
  }, // NEW

  // The idea and what it is good for.
  idea: {
    de: "Das ist der Trick: Zuerst zählst du das Ganze, dann teilst du. 45 Zwiebeln auf 3 Reihen gibt 15 für jede Linie. Dann fängst du beim Platz an, der auf den meisten Linien liegt: Die Mitte braucht 4 Paare, und die hat nur die 5.",
    tr: "Numara şu: Önce bütünü sayarsın, sonra paylaştırırsın. 45 soğan 3 sıraya, her çizgiye 15 eder. Sonra en çok çizginin üstündeki yerden başlarsın: Orta 4 çift ister, bu da sadece 5'te var.",
  }, // NEW
  ideaTurn: {
    de: "Dreh das Beet oder spiegle es, und alle Linien leuchten weiter. So gibt es 8 Zauberquadrate mit 1 bis 9, in allen steht die 5 in der Mitte. Dieses Quadrat ist uralt: In China erzählt man von einer Schildkröte, die es auf dem Panzer trug.",
    tr: "Tarhı çevir ya da aynadaki gibi ters çevir, bütün çizgiler parlamaya devam eder. Böylece 1'den 9'a kadar sayılarla 8 sihirli kare var, hepsinin ortasında 5 duruyor. Bu kare çok eski: Çin'de, onu kabuğunda taşıyan bir kaplumbağa anlatılır.",
  }, // NEW
  useful: {
    de: "Das hilft im Leben: Zuerst das Ganze anschauen, dann beim Platz mit der kleinsten Wahl anfangen. So löst man Sudoku, Stundenpläne und die Tischordnung für ein Familienfest.",
    tr: "Bu hayatta da işe yarar: Önce bütüne bak, sonra en az seçeneği olan yerden başla. Sudoku, ders programı ve bayram sofrasında kimin nereye oturacağı böyle çözülür.",
  }, // NEW
  hintIdea: { de: "Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpIdea: {
    de: "Du kennst jetzt den Trick: das Ganze zählen, teilen, dann die Mitte. Klick auf Noch ein Beispiel, dann rechnen wir mit Opa, Mama und Papa. Oder klick auf Jetzt üben.",
    tr: "Artık numarayı biliyorsun: bütünü say, paylaştır, sonra orta. Bir örnek daha'ya tıkla, dedeyle, anneyle ve babayla hesaplayalım. Ya da Şimdi dene'ye tıkla.",
  }, // NEW
  exMore: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  exPrev: { de: "Beispiel davor", tr: "Önceki örnek" }, // NEW
  toIdea: { de: "Zurück zum Trick", tr: "Numaraya geri dön" }, // NEW

  // Examples: the same trick with the family.
  exOpa: {
    de: "Opa hat für sein Beet 9 Säckli mit 2, 3, 4 bis 10 Zwiebeln, zusammen 54. Wie viele Zwiebeln braucht jede Linie?",
    tr: "Dedenin tarhı için 9 torbası var: 2, 3, 4'ten 10'a kadar soğan, hepsi 54. Her çizgi kaç soğan ister?",
  }, // NEW
  exMama: {
    de: "Mama stellt 9 Guetzli-Dosen in ein Regal mit 3 mal 3 Fächern. Darin sind 10, 20, 30 bis 90 Guetzli, und jede Linie soll gleich viele haben. Welche Dose kommt in die Mitte?",
    tr: "Anne 9 kurabiye kutusunu 3'e 3 gözlü bir rafa koyuyor. İçlerinde 10, 20, 30'dan 90'a kadar kurabiye var ve her çizgide aynı sayıda olmalı. Ortaya hangi kutu gelir?",
  }, // NEW
  exPapa: {
    de: "Papa sät Kresse in 9 Töpfe auf dem Fenstersims, 3 mal 3. Darin sind 2, 4, 6 bis 18 Samen, zusammen 90. Wie viele Samen braucht jede Linie?",
    tr: "Baba pencere önündeki 9 saksıya tere ekiyor, 3'e 3. İçlerinde 2, 4, 6'dan 18'e kadar tohum var, hepsi 90. Her çizgi kaç tohum ister?",
  }, // NEW
  exRightOpa: { de: "Genau! 54 durch 3 gibt 18. Derselbe Trick wie in Omas Beet.", tr: "Evet! 54 bölü 3, 18 eder. Babaannenin tarhındaki numaranın aynısı." }, // NEW
  exRightPapa: { de: "Genau! 90 durch 3 gibt 30. Derselbe Trick wie in Omas Beet.", tr: "Evet! 90 bölü 3, 30 eder. Babaannenin tarhındaki numaranın aynısı." }, // NEW
  exRightCentre: {
    de: "Genau! Die 50 liegt in der Mitte: 4 Zahlen sind kleiner, 4 sind grösser. So hat sie 4 Paare.",
    tr: "Evet! 50 tam ortada: 4 sayı daha küçük, 4 sayı daha büyük. Bu yüzden 4 çifti var.",
  }, // NEW
  exMiss15: { de: "15 passt zu den Zahlen 1 bis 9. Hier ist das Ganze anders: Teil es durch 3.", tr: "15, 1'den 9'a kadar sayılara uyar. Burada bütün farklı: Onu 3'e böl." }, // NEW
  missShare: variants([3, 4], (rows) => ({
    de: `Teil das Ganze gerecht auf die ${rows} Reihen: Teil es durch ${rows}.`, // num-ok: rows is 3 or 4
    tr: `Bütünü ${rows} sıraya eşit paylaştır: Onu ${rows}'e böl.`, // num-ok: rows is 3 or 4, both take -e (3'e, 4'e)
  })), // NEW
  exMissCentrePick: {
    de: "Zähl, wie viele Zahlen kleiner sind als 90 und wie viele grösser. In die Mitte kommt die Zahl mit 4 kleineren und 4 grösseren.",
    tr: "90'dan küçük kaç sayı, büyük kaç sayı var, say. Ortaya, 4 sayının ondan küçük ve 4 sayının ondan büyük olduğu sayı gelir.",
  }, // NEW
  exMissTotal: { de: "150 braucht jede Linie zusammen. In die Mitte kommt eine der 9 Dosen.", tr: "150, her çizginin toplamı. Ortaya 9 kutudan biri gelir." }, // NEW
  exHelp: {
    de: "Oben stehen die 9 Zahlen. Denk an Omas Beet: zuerst das Ganze teilen, dann die Mitte suchen. Klick auf eine Zahl.",
    tr: "Yukarıda 9 sayı yazıyor. Babaannenin tarhını düşün: önce bütünü paylaştır, sonra ortayı ara. Bir sayıya tıkla.",
  }, // NEW
  helpExDone: { de: "Fertig, gut gemacht! Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bitti, aferin! Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpExDoneLast: { de: "Fertig, gut gemacht! Jetzt kannst du üben. Klick auf Jetzt üben.", tr: "Bitti, aferin! Şimdi alıştırma yapabilirsin. Şimdi dene'ye tıkla." }, // NEW
  hintPick: { de: "Wähl eine Zahl.", tr: "Bir sayı seç." }, // NEW

  // Practice: a new bed of nine bags.
  pScene: { de: "Omas nächstes Beet: 9 neue Säckli. Zieh den Korb auf den Haufen.", tr: "Babaannenin bir sonraki tarhı: 9 yeni torba. Sepeti yığına sürükle." }, // NEW
  hintPPour: { de: "Zieh den Korb auf den Haufen.", tr: "Sepeti yığına sürükle." }, // NEW
  helpPPour: {
    de: "Oben steht der Korb mit allen Säckli. Zieh ihn auf den Haufen, oder klick ihn an. Die Zahl auf dem Haufen zeigt, wie viele Zwiebeln es zusammen sind.",
    tr: "Yukarıda bütün torbaların olduğu sepet var. Onu yığına sürükle ya da ona tıkla. Yığının üstündeki sayı hepsinin birlikte kaç soğan olduğunu gösterir.",
  }, // NEW
  pPoured: {
    de: "Die Zahl auf dem Haufen zeigt, wie viele Zwiebeln es zusammen sind. Ich fülle die Säckli wieder auf. Wie viele Zwiebeln braucht jede Linie? Wähl eine Zahl.",
    tr: "Yığının üstündeki sayı, hepsinin birlikte kaç soğan olduğunu gösteriyor. Torbaları yeniden dolduruyorum. Her çizgi kaç soğan ister? Bir sayı seç.",
  }, // NEW
  helpPLine: variants([3, 4], (rows) => ({
    de: `Auf dem Haufen steht, wie viele es zusammen sind. Die ${rows} Reihen teilen sie gerecht. Klick auf eine Zahl.`, // num-ok: rows is 3 or 4
    tr: `Yığının üstünde hepsinin birlikte kaç olduğu yazıyor. ${rows} sıra onları eşit paylaşır. Bir sayıya tıkla.`,
  })), // NEW
  pLineRight: {
    de: "Genau: Das Ganze durch 3 gibt die Zahl für jede Linie. Zieh jetzt das Säckli für die Mitte ins mittlere Feld.",
    tr: "Evet: Bütün bölü 3, her çizginin sayısını verir. Şimdi orta için olan torbayı ortadaki bölmeye sürükle.",
  }, // NEW
  pOuterFirst: { de: "Zuerst die Mitte: Zieh ein Säckli ins mittlere Feld.", tr: "Önce orta: Bir torbayı ortadaki bölmeye sürükle." }, // NEW
  pCentreWrong: variants([2, 3], (p) => ({
    de: `Mit diesem Säckli in der Mitte gibt es ${p} Paare. Die Mitte braucht 4. Probier ein anderes Säckli.`, // num-ok: p is 2 or 3
    tr: `Bu torba ortadayken ${p} çift var. Orta 4 çift ister. Başka bir torba dene.`,
  })), // NEW
  helpPCentre: {
    de: "Die Mitte liegt auf 4 Linien und braucht 4 Paare. Welches Säckli hat 4 Paare? Zieh es ins mittlere Feld.",
    tr: "Orta 4 çizginin üstünde ve 4 çift ister. Hangi torbanın 4 çifti var? Onu ortadaki bölmeye sürükle.",
  }, // NEW
  pCentreRight: {
    de: "Genau, dieses Säckli hat 4 Paare. Jetzt die Paare: Zieh ein Säckli an den Rand, sein Partner kommt genau gegenüber.",
    tr: "Evet, bu torbanın 4 çifti var. Şimdi çiftler: Bir torbayı kenara sürükle, eşi tam karşısına gelir.",
  }, // NEW
  pDone: { de: "Alle 8 Linien haben gleich viele Zwiebeln! Omas Beet ist fertig.", tr: "8 çizginin hepsinde aynı sayıda soğan var! Babaannenin tarhı hazır." }, // NEW
  pNextDo: { de: "Noch eine Runde? Klick auf Nochmal. Oder klick auf Steiler.", tr: "Bir tur daha? Bir daha'ya tıkla. Ya da Daha zor'a tıkla." }, // NEW

  // Steiler A: Opa's triangle.
  // Opa's sides are 9 or 12, so three sides are 27 or 36 and the corners 6 or 15.
  triScene: variants([9, 12], (s) => ({
    de: `Opas Beet ist ein Dreieck mit 3 Ecken und 3 Seiten, auf jeder Seite liegen 3 Felder. Er hat 6 Säckli mit 1 bis 6 Zwiebeln. Jede Seite soll ${s} haben. Zieh den Korb auf den Haufen.`,
    tr: `Dedenin tarhı bir üçgen: 3 köşesi ve 3 kenarı var, her kenarda 3 bölme. 1'den 6'ya kadar soğanlı 6 torbası var. Her kenarda ${s} soğan olmalı. Sepeti yığına sürükle.`,
  })), // NEW
  triPoured: variants([9, 12], (s) => ({
    de: `Zusammen 21. Ich fülle die Säckli wieder auf. Drei Seiten mit ${s} sind ${3 * s}, das ist mehr als 21. Wie viele Zwiebeln liegen in den 3 Ecken zusammen? Wähl eine Zahl.`, // num-ok: three sides of a sum are never 1
    tr: `Hepsi birlikte 21. Torbaları yeniden dolduruyorum. ${s} soğanlı üç kenar ${3 * s} eder, bu 21'den fazla. 3 köşede birlikte kaç soğan var? Bir sayı seç.`,
  })), // NEW
  triMiss: variants([27, 36], (three) => ({
    de: `Jede Ecke liegt auf 2 Seiten und zählt doppelt. Die Seiten zusammen haben ${three}, der Haufen 21. Der Unterschied sind die Ecken.`,
    tr: `Her köşe 2 kenarın üstünde, iki kez sayılır. Kenarların hepsi ${three}, yığın 21. Aradaki fark köşelerdir.`,
  })), // NEW
  triCornersRight: variants([27, 36], (three) => ({
    de: `Genau: ${three} minus 21 gibt ${three - 21}. Zieh 3 Säckli in die Ecken, die zusammen ${three - 21} geben.`,
    tr: `Evet: ${three} eksi 21, ${three - 21} eder. Toplamı ${three - 21} olan 3 torbayı köşelere sürükle.`,
  })), // NEW
  triCornersOff: variants([6, 15], (c) => ({
    de: `Die 3 Ecken brauchen zusammen ${c}. Ich lege diese zurück. Probier 3 andere.`,
    tr: `3 köşenin toplamı ${c} olmalı. Bunları geri koyuyorum. Başka 3 torba dene.`,
  })), // NEW
  triSideOff: variants([9, 12], (s) => ({ de: `Diese Seite braucht ${s}. Probier ein anderes Säckli.`, tr: `Bu kenar ${s} ister. Başka bir torba dene.` })), // NEW
  helpTriCorners: variants([27, 36], (three) => ({
    de: `Die 3 Seiten zusammen haben ${three}, der Haufen hat 21. Jede Ecke liegt auf 2 Seiten. Klick auf eine Zahl.`,
    tr: `3 kenarın hepsi birlikte ${three}, yığında 21 var. Her köşe 2 kenarın üstünde. Bir sayıya tıkla.`,
  })), // NEW
  helpTriPlace: {
    de: "Zieh zuerst 3 Säckli in die runden Ecken, dann die übrigen an die Seiten. Die Zahl an jeder Seite zeigt, was sie hat.",
    tr: "Önce 3 torbayı yuvarlak köşelere, sonra kalanları kenarlara sürükle. Her kenardaki sayı o kenarda kaç olduğunu gösterir.",
  }, // NEW
  triDone: variants([9, 12], (s) => ({ de: `Alle 3 Seiten haben ${s}!`, tr: `3 kenarın hepsinde ${s} var!` })), // NEW

  // Steiler B: Dürer's square.
  duererScene: {
    de: "Der Maler Albrecht Dürer hat vor über 500 Jahren ein Zauberquadrat gemalt, mit 4 mal 4 Feldern und den Zahlen 1 bis 16. Wir legen es mit 16 Säckli nach. Zieh den Korb auf den Haufen.",
    tr: "Ressam Albrecht Dürer 500 yıldan uzun zaman önce bir sihirli kare çizdi: 4'e 4 bölme, 1'den 16'ya kadar sayılar. Biz onu 16 torbayla kuruyoruz. Sepeti yığına sürükle.",
  }, // NEW
  duererPoured: { de: "Zusammen 136. Das Quadrat hat 4 Reihen. Wie viel hat jede Linie? Wähl eine Zahl.", tr: "Hepsi birlikte 136. Karenin 4 sırası var. Her çizgide kaç olur? Bir sayı seç." }, // NEW
  duererRight: {
    de: "Genau: 136 durch 4 gibt 34. Schau zu, wie Dürers Zahlen ins Quadrat kommen. Die 4 Ecken legst du.",
    tr: "Evet: 136 bölü 4, 34 eder. Dürer'in sayılarının kareye nasıl yerleştiğini izle. 4 köşeyi sen koyacaksın.",
  }, // NEW
  duererCorners: {
    de: "Jetzt du: Die Säckli 1, 4, 13 und 16 gehören in die 4 Ecken. Jede Reihe, Spalte und Schräge braucht 34. Die Zahlen am Rand zeigen, was schon darauf ist.",
    tr: "Şimdi sen: 1, 4, 13 ve 16 torbaları 4 köşeye gelir. Her sıra, sütun ve çapraz 34 ister. Kenardaki sayılar, üstünde ne olduğunu gösterir.",
  }, // NEW
  hintCorners: { de: "Zieh die Säckli in die Ecken.", tr: "Torbaları köşelere sürükle." }, // NEW
  // One line per corner, keyed 2 * row + column: 0 top left, 1 top right, 2 bottom left, 3 bottom right.
  duererCornerOff: variants([0, 1, 2, 3], (v) => {
    const r = Math.floor(v / 2);
    const s = v % 2;
    return {
      de: `Die ${["obere", "untere"][r]} Reihe braucht in ihren 2 Ecken zusammen ${[29, 5][r]}, die ${["linke", "rechte"][s]} Spalte ${[20, 14][s]}. Welches Säckli passt zu beiden?`,
      tr: `${["Üst", "Alt"][r]} sıra iki köşesinde birlikte ${[29, 5][r]} ister, ${["sol", "sağ"][s]} sütun ${[20, 14][s]}. Hangi torba ikisine de uyar?`,
    };
  }), // NEW
  duererDone: {
    de: "Alle Reihen, Spalten und Schrägen haben 34, sogar die 4 Ecken und die 4 Felder in der Mitte. Unten in der Mitte steht das Jahr, in dem Dürer es malte: 1514.",
    tr: "Bütün sıralar, sütunlar ve çaprazlar 34 ediyor, 4 köşe ve ortadaki 4 bölme bile. Altta ortada Dürer'in onu çizdiği yıl yazıyor: 1514.",
  }, // NEW

  // Labels for screen readers.
  bagAria: (n: number): Bi => ({ de: `Säckli mit ${count(n, ZWIEBEL).de}`, tr: `${n} soğanlı torba` }), // NEW
  patchAria: (i: number): Bi => ({ de: at(PATCH_DE, i), tr: at(PATCH_TR, i) }), // NEW
  lineAria: (i: number, sum: number | null): Bi => ({ de: `${LINE_DE[i]}: ${sum === null ? "leer" : sum}`, tr: `${LINE_TR[i]}: ${sum === null ? "boş" : sum}` }), // NEW
  heapAria: (n: number): Bi => ({ de: n === 0 ? "Haufen, leer" : `Haufen mit ${count(n, ZWIEBEL).de}`, tr: n === 0 ? "Boş yığın" : `${n} soğanlı yığın` }), // NEW
  trayAria: (i: number, n: number): Bi => ({
    de: `Schale für die ${["obere", "mittlere", "untere"][i]} Reihe, ${count(n, ZWIEBEL).de}`,
    tr: `${["Üst", "Orta", "Alt"][i]} sıranın tepsisi, ${n} soğan`,
  }), // NEW
  rowFive: { de: "Fünferreihe mit 5 Zwiebeln", tr: "5 soğanlı beşli sıra" }, // NEW
  basketAria: { de: "Korb mit allen Säckli", tr: "Bütün torbaların olduğu sepet" }, // NEW
  listAria: (c: number, lit: number): Bi => ({ de: `Mitte ${c}: ${count(lit, LINIE).de} geleuchtet`, tr: `Orta ${c}: ${lit} çizgi parladı` }), // NEW
  triSpotAria: (i: number): Bi => ({ de: at(TRI_DE, i), tr: at(TRI_TR, i) }), // NEW
  rowBack: { de: "Säckli-Reihe", tr: "Torba sırası" }, // NEW
} as const;
