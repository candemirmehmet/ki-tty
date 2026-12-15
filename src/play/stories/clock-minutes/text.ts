// Story: the long hand on its way. Every mark is a minute, every number 5 minutes, the quarters of an hour,
// then reading and setting to the minute. Every line is a NEW draft for the owner (ADR-0015); the Turkish
// time forms and the Swiss "5 vor halb" forms wait for the native check (script, open 1 and 2).
import type { Bi } from "../../kit/index.ts";
import { count, one, trCase } from "../../kit/numbers.ts";
import { alsoDe, alsoTr, disp, parts, wordsDe, wordsTr } from "./time.ts";

const MINUTE = { de: ["Minute", "Minuten"], tr: "dakika" } as const;
const STRICH = { de: ["Strich", "Striche"], tr: "çizgi" } as const;
const AT12: Bi = { de: "Der grosse Zeiger steht oben auf der 12.", tr: "Yelkovan en tepede, 12'de." };

export const T = {
  title: { de: "Der grosse Zeiger auf Reisen", tr: "Yelkovanın yolculuğu" }, // NEW
  intro: {
    de: "Miau! Es ist 3 Uhr. Omas Kuchen braucht 15 Minuten. Wo steht dann der grosse Zeiger? Finden wir es heraus!",
    tr: "Miyav! Saat tam 3. Babaannenin keki 15 dakikada pişiyor. O zaman yelkovan nerede olur? Hadi bulalım!",
  }, // NEW
  tagShort: { de: "kleiner Zeiger", tr: "akrep" }, // NEW (short, so the tag leaves the numbers free; helpIntro names the Stundenzeiger)
  tagLong: { de: "grosser Zeiger", tr: "yelkovan" }, // NEW
  recipeLabel: { de: "15 Minuten", tr: "15 dakika" }, // NEW
  helpIntro: {
    de: "Der kleine Zeiger ist der Stundenzeiger. Der grosse Zeiger ist der Minutenzeiger. Klick auf Los geht's.",
    tr: "Kısa ibre akrep, saati gösterir. Uzun ibre yelkovan, dakikaları gösterir. Hadi başlayalım'a tıkla.",
  }, // NEW

  // walk: one mark is one minute
  walk: {
    de: "Jeder kleine Strich ist eine Minute. Zieh den grossen Zeiger am Knopf bis zur 1.",
    tr: "Her küçük çizgi bir dakika. Yelkovanı düğmesinden tutup 1'e kadar sürükle.",
  }, // NEW
  hintTo: (n: number): Bi => ({ de: `Dreh den grossen Zeiger bis zur ${n}.`, tr: `Yelkovanı ${trCase(n, "dat")} kadar çevir.` }), // NEW
  helpWalk: {
    de: "Der grosse Zeiger ist der lange. Vorne hat er einen runden Knopf. Zieh den Knopf im Kreis bis zur Zahl, oder tipp auf Ein Strich weiter.",
    tr: "Yelkovan uzun olan ibre. Ucunda yuvarlak bir düğme var. Düğmeyi daire boyunca sayıya kadar sürükle ya da Bir çizgi ileri'ye dokun.",
  }, // NEW
  btnStep: { de: "Ein Strich weiter", tr: "Bir çizgi ileri" }, // NEW
  btnStepBack: { de: "Ein Strich zurück", tr: "Bir çizgi geri" }, // NEW
  walkAt1: {
    de: "5 Striche, 5 Minuten! Bei der 1 steht jetzt eine 5. Dreh weiter bis zur 2.",
    tr: "5 çizgi, 5 dakika! 1'in yanında artık 5 yazıyor. 2'ye kadar çevir.",
  }, // NEW
  walkAt2: { de: "Wieder 5 Striche: zusammen 10 Minuten. Klick auf Weiter.", tr: "Yine 5 çizgi: hepsi 10 dakika. Devam'a tıkla." }, // NEW
  walkOneByOne: { de: "Wir gehen Strich für Strich, bis zur nächsten Zahl.", tr: "Çizgi çizgi gidiyoruz, sıradaki sayıya kadar." }, // NEW

  // claim: KI-tty's wrong claim, then counting on from 10
  claim: {
    de: "Jetzt weiss ich es! Der grosse Zeiger zeigt auf die 3, also sind 3 Minuten vorbei. Ganz einfach!",
    tr: "Buldum! Yelkovan 3'ü gösteriyor, demek ki 3 dakika geçti. Çok kolay!",
  }, // NEW
  claimAsk: { de: "Habe ich recht?", tr: "Haklı mıyım?" }, // NEW
  btnAgree: { de: "Stimmt, 3 Minuten", tr: "Doğru, 3 dakika" }, // NEW
  btnCount: { de: "Ich zähle nach", tr: "Ben sayayım" }, // NEW
  hintJudge: { de: "Klick auf deine Antwort.", tr: "Cevabına tıkla." }, // NEW
  helpClaim: {
    de: "Ich sage: Bei der 3 sind 3 Minuten vorbei. Schau: Bei der 2 steht schon 10. Klick auf eine Antwort.",
    tr: "Ben diyorum ki: Yelkovan 3'teyse 3 dakika geçmiştir. Bak: 2'nin yanında zaten 10 yazıyor. Bir cevaba tıkla.",
  }, // NEW
  agreeGentle: { de: "Prüfen wir es zusammen: Tipp auf das Fragezeichen.", tr: "Birlikte kontrol edelim: Soru işaretine dokun." }, // NEW
  countGo: { de: "Gut, zählen wir! Tipp auf das Fragezeichen.", tr: "Tamam, sayalım! Soru işaretine dokun." }, // NEW
  hintTapQ: { de: "Tipp auf das Fragezeichen.", tr: "Soru işaretine dokun." }, // NEW
  helpCount: {
    de: "Neben der 3 steht ein Fragezeichen. Tipp darauf, dann zählen wir die Striche ab 10 weiter.",
    tr: "3'ün yanında bir soru işareti var. Ona dokun, çizgileri 10'dan devam ederek sayalım.",
  }, // NEW
  qLabel: { de: "Fragezeichen bei der 3: Striche zählen", tr: "3'ün yanındaki soru işareti: çizgileri say" }, // NEW
  counted: {
    de: "15 Minuten! Ich habe mich geirrt: Bei der 3 sind 15 Minuten vorbei. Hör mal, der Kuchen ist fertig!",
    tr: "15 dakika! Yanılmışım: Yelkovan 3'teyse 15 dakika geçmiştir. Dinle, kek hazır!",
  }, // NEW

  // fives: number by number, once round
  fives: {
    de: "Von Zahl zu Zahl sind es immer 5 Striche. Dreh den grossen Zeiger von Zahl zu Zahl, einmal ganz herum bis zur 12.",
    tr: "Bir sayıdan ötekine hep 5 çizgi var. Yelkovanı sayı sayı çevir, tam bir tur, 12'ye kadar.",
  }, // NEW
  ovenOn: { de: "Schau, Omas Ofen zeigt die Zeit jetzt auch mit Ziffern.", tr: "Bak, babaannenin fırını saati artık rakamlarla da gösteriyor." }, // NEW
  fivesAt: (n: number): Bi => ({ de: `${5 * n} Minuten.`, tr: `${5 * n} dakika.` }), // NEW num-ok: 20 to 55, never 1
  helpFives: (n: number): Bi => ({
    de: `Der grosse Zeiger steht auf der ${n}. Zieh ihn zur nächsten Zahl oder tipp auf sie.`,
    tr: `Yelkovan ${trCase(n, "loc")}. Onu sıradaki sayıya sürükle ya da o sayıya dokun.`,
  }), // NEW
  fivesInOrder: (next: number): Bi => ({ de: `Wir gehen Zahl für Zahl. Die nächste ist die ${next}.`, tr: `Sayı sayı gidiyoruz. Sıradaki sayı ${next}.` }), // NEW
  fivesFull: {
    de: "60 Minuten, einmal ganz herum: eine Stunde! Der kleine Zeiger ist von der 3 zur 4 gewandert. Jetzt ist es 4 Uhr.",
    tr: "60 dakika, tam bir tur: bir saat! Akrep 3'ten 4'e yürüdü. Şimdi saat tam 4.",
  }, // NEW
  fivesIdea: { de: "Das ist der Trick: Jede Zahl ist 5 Minuten. Klick auf Weiter.", tr: "Püf noktası şu: Her sayı 5 dakika. Devam'a tıkla." }, // NEW

  // why
  whyLead: { de: "Schau: Der grosse Zeiger auf der 3 heisst 15 Minuten.", tr: "Bak: Yelkovan 3'teyse 15 dakika geçmiştir." }, // NEW
  // The three cards are about the same length, so the right one is not the longest.
  whyA: { de: "Von Zahl zu Zahl sind es 5 Striche. Bis zur 3 sind das 3 mal 5.", tr: "Sayıdan sayıya 5 çizgi var. 3'e kadar 3 kere 5 eder." }, // NEW
  whyB: { de: "Die Zahl, auf die der grosse Zeiger zeigt, ist die Zahl der Minuten.", tr: "Yelkovanın gösterdiği sayı, geçen dakikaların sayısıdır." }, // NEW
  whyC: { de: "Ich rechne 3 und 12, das gibt zusammen 15.", tr: "3 ile 12'yi topluyorum, 15 eder." }, // NEW
  hintWhy: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru sebebe tıkla." }, // NEW
  helpWhy: {
    de: "Schau die drei Karten an. Denk an die kleinen Striche zwischen den Zahlen. Klick auf den Grund, der für dich stimmt.",
    tr: "Üç karta bak. Sayıların arasındaki küçük çizgileri düşün. Sana göre doğru olan sebebe tıkla.",
  }, // NEW
  whyGentleB1: { de: "Das habe ich vorhin auch gedacht! Zähl mit mir die Striche bis zur 1.", tr: "Ben de az önce öyle düşünmüştüm! Benimle 1'e kadar çizgileri say." }, // NEW
  whyGentleB2: { de: "Schon bei der 1 sind 5 Minuten vorbei. Wähl noch einmal.", tr: "Yelkovan 1'deyken bile 5 dakika geçmiştir. Bir daha seç." }, // NEW
  whyGentleC: {
    de: "3 plus 12 ist wirklich 15. Schau aber die 4 an: Dort steht 20, und 4 plus 12 ist 16. Wähl noch einmal.",
    tr: "3 artı 12 gerçekten 15 eder. Ama 4'e bak: Orada 20 yazıyor, 4 artı 12 ise 16 eder. Bir daha seç.",
  }, // NEW
  whyRight: {
    de: "Schnurr! Genau. Jede Zahl ist ein Fünferschritt. Darum heisst der grosse Zeiger auf der 3 genau 15 Minuten.",
    tr: "Mır mır! Aynen öyle. Her sayı beşlik bir adım. Bu yüzden yelkovan 3'teyse tam 15 dakika geçmiştir.",
  }, // NEW

  // quarter: Oma's cake in 4 pieces
  quarter: {
    de: "Oma schneidet den Kuchen in 4 gleiche Stücke. Die Uhr hat auch 4 Stücke. Dreh den grossen Zeiger bis zur 3.",
    tr: "Babaanne keki 4 eşit dilime kesiyor. Saatin de 4 dilimi var. Yelkovanı 3'e kadar çevir.",
  }, // NEW
  helpQuarter: (t: number): Bi => ({
    de: `Der Kuchen und die Uhr haben 4 Stücke. Zieh den grossen Zeiger am runden Knopf bis zur ${t}, oder tipp auf die ${t}.`,
    tr: `Kekin de saatin de 4 dilimi var. Yelkovanı yuvarlak düğmesinden ${trCase(t, "dat")} kadar sürükle ya da ${trCase(t, "dat")} dokun.`,
  }), // NEW
  labelQ1: { de: "Viertel nach 3", tr: "3'ü çeyrek geçiyor" }, // NEW
  labelQ2: { de: "halb 4", tr: "3 buçuk" }, // NEW
  labelQ3: { de: "Viertel vor 4", tr: "4'e çeyrek var" }, // NEW
  labelQ4: { de: "4 Uhr", tr: "saat 4" }, // NEW
  q1Done: {
    de: "Ein Viertel ist blau: 15 Minuten. Wir sagen: Viertel nach 3. Dreh weiter bis zur 6.",
    tr: "Dörtte biri mavi: 15 dakika. Buna 3'ü çeyrek geçiyor deriz. 6'ya kadar çevir.",
  }, // NEW
  q2Done: {
    de: "Die Hälfte ist blau: 30 Minuten. Der kleine Zeiger ist schon halb auf dem Weg zur 4. Darum sagen wir: halb 4. Dreh weiter bis zur 9.",
    tr: "Yarısı mavi: 30 dakika. Akrep 3 ile 4'ün tam ortasında. Buna 3 buçuk deriz. 9'a kadar çevir.",
  }, // NEW
  q3Done: {
    de: "Drei Viertel sind blau: 45 Minuten. Bis 4 Uhr fehlt nur das goldene Stück. Darum sagen wir: Viertel vor 4. Dreh bis zur 12.",
    tr: "Dörtte üçü mavi: 45 dakika. Saat 4'e sadece altın renkli dilim kaldı. Buna 4'e çeyrek var deriz. 12'ye kadar çevir.",
  }, // NEW
  q4Done: { de: "Die ganze Uhr ist blau: 4 Uhr. Jetzt kennst du die Viertel der Uhr.", tr: "Bütün saat mavi: Saat tam 4. Artık saatin çeyreklerini biliyorsun." }, // NEW
  quarterOff: (n: number, t: number): Bi => ({
    de: `Der grosse Zeiger steht auf der ${n}, das sind ${5 * n} Minuten. Dreh ihn zur ${t}.`, // num-ok: 5n is 5 or more
    tr: `Yelkovan ${trCase(n, "loc")}, bu ${5 * n} dakika. Onu ${trCase(t, "dat")} çevir.`,
  }), // NEW

  // minute: to the minute with Opa
  minute: {
    de: "Opa schreibt: Ich komme um 3 Uhr 17. Stell den grossen Zeiger auf 17 Minuten: in Fünfern bis 15, dann Strich für Strich. Dann klick auf Fertig.",
    tr: "Dede mesaj atıyor: Saat 3'ü 17 geçe gelirim. Yelkovanı 17 dakikaya getir: beşer beşer 15'e kadar, sonra çizgi çizgi. Sonra Tamam'a tıkla.",
  }, // NEW
  hintMinSet: { de: "Stell 17 Minuten ein, dann Fertig.", tr: "17 dakikaya getir, sonra Tamam." }, // NEW (short: one line next to Fertig)
  helpMinSet: {
    de: "Tipp auf die 3, dann steht der grosse Zeiger auf 15 Minuten. Tipp dann zweimal auf Ein Strich weiter. Zum Schluss klick auf Fertig.",
    tr: "3'e dokun, yelkovan 15. dakikaya gelir. Sonra iki kere Bir çizgi ileri'ye dokun. En sonunda Tamam'a tıkla.",
  }, // NEW
  btnDone: { de: "Fertig", tr: "Tamam" }, // NEW
  minOff: (got: number): Bi => {
    const first: Bi = got === 0 ? AT12 : { de: `Der grosse Zeiger steht bei ${count(got, MINUTE).de}.`, tr: `Yelkovan şimdi ${got}. dakikada.` };
    return {
      de: `${first.de} Für 17 Minuten: in Fünfern bis zur 3, das sind 15, dann 2 Striche weiter.`,
      tr: `${first.tr} 17 dakika için: Beşer beşer 3'e kadar, bu 15 eder, sonra 2 çizgi daha.`,
    };
  }, // NEW
  min1Done: { de: "3 Uhr 17! Es klingelt: Opa ist da!", tr: "Saat 3'ü 17 geçiyor! Kapı çalıyor: Dede geldi!" }, // NEW
  minReadShow: { de: "Später nimmt Opa den Bus. Ich stelle die Uhr auf die Abfahrt.", tr: "Dede sonra otobüse binecek. Saati otobüsün kalkış saatine getiriyorum." }, // NEW
  minReadAsk: { de: "Wie viele Minuten nach 3 ist das? Klick auf eine Zahl.", tr: "Saat 3'ü kaç dakika geçiyor? Bir sayıya tıkla." }, // NEW
  hintPick: { de: "Klick auf eine Zahl.", tr: "Bir sayıya tıkla." }, // NEW
  helpMinRead: {
    de: "Der grosse Zeiger steht kurz vor der 8. Zähl in Fünfern bis zur 7, dann die kleinen Striche bis zum Zeiger. Klick auf die Zahl, die du bekommst.",
    tr: "Yelkovan 8'in biraz gerisinde. Beşer beşer 7'ye kadar say, sonra yelkovana kadar küçük çizgileri say. Bulduğun sayıya tıkla.",
  }, // NEW
  min2Wrong8: {
    de: "Die 8 ist die Zahl auf der Uhr. Für den grossen Zeiger ist jede Zahl 5 Minuten. Zählen wir zusammen.",
    tr: "8, saatin üstündeki sayı. Yelkovan için her sayı 5 dakika. Birlikte sayalım.",
  }, // NEW
  min2Wrong40: {
    de: "40 Minuten sind genau bei der 8. Der grosse Zeiger steht 2 Striche davor. Bei der 7 sind es 35, dazu kommen 3 Striche.",
    tr: "40 dakika tam 8'de. Yelkovan 2 çizgi geride. 7'de 35 eder, üstüne 3 çizgi gelir.",
  }, // NEW
  pickAgain: { de: "Wähl noch einmal.", tr: "Bir daha seç." }, // NEW
  min2Right: { de: "38! Opas Bus fährt um 3 Uhr 38.", tr: "38! Dedenin otobüsü saat 3.38'de kalkıyor." }, // NEW

  // examples
  idea: {
    de: "Das ist der Trick vom grossen Zeiger: Jede Zahl ist 5 Minuten. Zähl in Fünfern, dann die kleinen Striche dazu. Schauen wir die Uhren der Familie an.",
    tr: "Yelkovanın püf noktası bu: Her sayı 5 dakika. Beşer beşer say, sonra küçük çizgileri ekle. Hadi ailenin saatlerine bakalım.",
  }, // NEW
  hintIdea: { de: "Klick auf Zu den Uhren.", tr: "Saatlere geç'e tıkla." }, // NEW
  helpIdea: {
    de: "Hier siehst du den Trick noch einmal: Jede Zahl ist 5 Minuten, und die drei kleinen Uhren zeigen die Viertel. Klick auf Zu den Uhren.",
    tr: "Püf noktası burada bir kez daha: Her sayı 5 dakika, üç küçük saat de çeyrekleri gösteriyor. Saatlere geç'e tıkla.",
  }, // NEW
  btnExamples: { de: "Zu den Uhren", tr: "Saatlere geç" }, // NEW
  exOpa: { de: "Opas Zug fährt ab, wenn seine Uhr so steht. Wann ist das? Klick auf eine Uhrzeit.", tr: "Dedenin treni, saati böyleyken kalkıyor. Saat kaç? Bir saate tıkla." }, // NEW
  exMama: { de: "Mama steigt in den Bus, wenn ihre Uhr so steht. Wann ist das? Klick auf eine Uhrzeit.", tr: "Anne, saati böyleyken otobüse biniyor. Saat kaç? Bir saate tıkla." }, // NEW
  exPapa: { de: "Papa holt dich ab, wenn seine Uhr so steht. Wann ist das? Klick auf eine Uhrzeit.", tr: "Baba, saati böyleyken seni almaya geliyor. Saat kaç? Bir saate tıkla." }, // NEW
  hintEx: { de: "Klick auf eine Uhrzeit.", tr: "Bir saate tıkla." }, // NEW
  helpEx: {
    de: "Der kleine Zeiger zeigt die Stunde: Nimm die Zahl, an der er zuletzt vorbei ist. Dann zähl beim grossen Zeiger in Fünfern. Klick auf die Uhrzeit, die passt.",
    tr: "Akrep saati gösterir: En son geçtiği sayıyı al. Sonra yelkovanda beşer beşer say. Uyan saate tıkla.",
  }, // NEW
  missNumber: (n: number, r: number): Bi => ({
    de: `Die ${n} ist die Zahl, auf die der grosse Zeiger zeigt. Jede Zahl ist 5 Minuten: ${n} mal 5 sind ${5 * n}.${r > 0 ? ` Dazu ${one(r, "kommt", "kommen")} ${count(r, STRICH).de}.` : ""} Zählen wir zusammen.`, // num-ok: 5n is 5 or more; count() gives the form
    tr: `${n}, yelkovanın gösterdiği sayı. Her sayı 5 dakika: ${n} kere 5, ${5 * n} eder.${r > 0 ? ` Üstüne ${r} çizgi daha.` : ""} Birlikte sayalım.`,
  }), // NEW
  missHour: (h: number): Bi => ({
    de: `Der kleine Zeiger ist noch auf dem Weg von der ${h} zur ${(h % 12) + 1}. Die Stunde ist also ${h}.`,
    tr: `Akrep hâlâ ${trCase(h, "abl")} ${trCase((h % 12) + 1, "dat")} doğru yolda. Yani saat ${trCase(h, "acc")} geçiyor.`,
  }), // NEW
  missSwap: {
    de: "Da haben die Zeiger die Plätze getauscht. Der kleine Zeiger zeigt die Stunde, der grosse Zeiger die Minuten.",
    tr: "Burada akrep ile yelkovan yer değiştirmiş. Akrep saati, yelkovan dakikayı gösterir.",
  }, // NEW
  missFive: { de: "Fast! Zählen wir die Fünfer zusammen bis zum grossen Zeiger.", tr: "Çok yaklaştın! Yelkovana kadar beşleri birlikte sayalım." }, // NEW
  missMarks: (n: number, r: number): Bi => ({
    de: `Bis zur ${n} sind es ${5 * n} Minuten. Dazu ${one(r, "kommt", "kommen")} noch ${count(r, STRICH).de}.`, // num-ok: 5n is 5 or more; count() gives the form
    tr: `${trCase(n, "dat")} kadar ${5 * n} dakika. Üstüne ${r} çizgi daha gelir.`,
  }), // NEW
  exRight: (min: number): Bi => {
    const de2 = alsoDe(min);
    const tr2 = alsoTr(min);
    return {
      de: `Genau, ${disp(min)}! Man sagt ${wordsDe(min)}${de2 ? ` oder ${de2}` : ""}.`,
      tr: `Aynen, ${disp(min)}! Buna ${wordsTr(min)} denir.${tr2 ? ` ${tr2} da denir.` : ""}`, // num-ok: alsoTr always ends in "var", so "da"
    };
  }, // NEW
  btnMore: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  toIdea: { de: "Zum Trick", tr: "Püf noktasına" }, // NEW
  exPrev: { de: "Voriges Beispiel", tr: "Önceki örnek" }, // NEW
  exDone: { de: "Du kannst die Uhren der Familie lesen! Klick auf Jetzt üben.", tr: "Ailenin saatlerini okuyabiliyorsun! Şimdi dene'ye tıkla." }, // NEW

  // practice
  pracRead: {
    de: "Wie spät ist es auf dieser Uhr? Schau zuerst den kleinen Zeiger an, dann den grossen. Klick auf eine Uhrzeit.",
    tr: "Bu saat kaçı gösteriyor? Önce akrebe, sonra yelkovana bak. Bir saate tıkla.",
  }, // NEW
  pracSet: (min: number, vor: boolean): Bi => ({
    de: `Stell die Uhr auf ${wordsDe(min, vor)}. Dreh den grossen Zeiger, dann klick auf Fertig.`,
    tr: `Saati karttaki saate ayarla: ${wordsTr(min, vor)}. Yelkovanı çevir, sonra Tamam'a tıkla.`,
  }), // NEW
  pracVor: (h1: number, x: number): Bi => ({
    de: `Die Uhr steht auf ${h1} Uhr. ${x} vor ${h1} ist etwas früher: Dreh den grossen Zeiger zurück.`,
    tr: `Saat şimdi tam ${h1}. ${trCase(h1, "dat")} ${x} var, yani biraz daha erken: Yelkovanı geri çevir.`,
  }), // NEW
  hintSet: { de: "Dreh den grossen Zeiger, dann klick auf Fertig.", tr: "Yelkovanı çevir, sonra Tamam'a tıkla." }, // NEW
  helpRead: {
    de: "Der kleine Zeiger zeigt die Stunde: Nimm die Zahl, an der er zuletzt vorbei ist. Der grosse Zeiger zeigt die Minuten: Zähl in Fünfern, dann die Striche. Klick auf die Uhrzeit, die passt.",
    tr: "Akrep saati gösterir: En son geçtiği sayıyı al. Yelkovan dakikayı gösterir: Beşer beşer say, sonra çizgileri. Uyan saate tıkla.",
  }, // NEW
  helpSet: {
    de: "Auf der Karte steht die Uhrzeit. Dreh den grossen Zeiger: Jede Zahl ist 5 Minuten, jeder kleine Strich 1 Minute. Der kleine Zeiger wandert von selbst mit. Dann klick auf Fertig.",
    tr: "Kartta saat yazıyor. Yelkovanı çevir: Her sayı 5 dakika, her küçük çizgi 1 dakika. Akrep kendiliğinden birlikte yürür. Sonra Tamam'a tıkla.",
  }, // NEW
  pracSetRight: (min: number, vor: boolean): Bi => ({
    de: `Genau, ${wordsDe(min, vor)}! Die Anzeige zeigt ${disp(min)}.`,
    tr: `Aynen, ${wordsTr(min, vor)}! Ekranda ${disp(min)} yazıyor.`,
  }), // NEW
  setOff: (got: number, want: number, vor: boolean): Bi => {
    const gm = parts(got)[1];
    const wm = parts(want)[1];
    const f = Math.floor(wm / 5);
    const r = wm % 5;
    const first: Bi = gm === 0 ? AT12 : { de: `Der grosse Zeiger steht jetzt bei ${count(gm, MINUTE).de}.`, tr: `Yelkovan şimdi ${gm}. dakikada.` };
    const way: Bi =
      r === 0
        ? { de: `Dreh ihn zur ${f}.`, tr: `Onu ${trCase(f, "dat")} çevir.` }
        : f === 0
          ? { de: `Von der 12 aus ${count(r, STRICH).de}.`, tr: `12'den başlayarak ${r} çizgi.` }
          : { de: `In Fünfern bis zur ${f}, dann ${count(r, STRICH).de}.`, tr: `Beşer beşer ${trCase(f, "dat")} kadar, sonra ${r} çizgi daha.` };
    return {
      de: `${first.de} Für ${wordsDe(want, vor)} braucht er ${count(wm, MINUTE).de}. ${way.de}`,
      tr: `${first.tr} Kartta ${wordsTr(want, vor)} yazıyor: yelkovan ${wm}. dakikaya gelmeli. ${way.tr}`,
    };
  }, // NEW
  setHourOff: (got: number, want: number, vor: boolean, dir: "back" | "forward"): Bi => ({
    de: `Jetzt ist es ${disp(got)}. Auf der Karte steht ${wordsDe(want, vor)}. Schau den kleinen Zeiger an und dreh den grossen Zeiger ${dir === "back" ? "zurück" : "weiter"}.`,
    tr: `Şimdi saat ${disp(got)}. Kartta ${wordsTr(want, vor)} yazıyor. Akrebe bak ve yelkovanı ${dir === "back" ? "geri" : "ileri"} çevir.`,
  }), // NEW

  // labels, read by a screen reader only
  knobLabel: { de: "Der grosse Zeiger, der Minutenzeiger", tr: "Yelkovan" }, // NEW
  numLabel: (n: number): Bi => ({ de: `Zahl ${n}`, tr: `${n} sayısı` }), // NEW
  clockLabel: { de: "Omas Küchenuhr", tr: "Babaannenin mutfak saati" }, // NEW
  familyClockLabel: { de: "Die Uhr auf dem Bild", tr: "Resimdeki saat" }, // NEW (engineer: the family clocks are not Oma's)
  timeValue: (min: number): Bi => ({ de: disp(min), tr: disp(min) }), // NEW (digits only)
  displayLabel: (min: number): Bi => ({ de: `Anzeige: ${disp(min)}`, tr: `Ekran: ${disp(min)}` }), // NEW
  displayDark: { de: "Anzeige: dunkel", tr: "Ekran: karanlık" }, // NEW (engineer: the unlit display)
  taskLabel: (min: number, vor: boolean): Bi => ({ de: `Karte: ${wordsDe(min, vor)}`, tr: `Kart: ${wordsTr(min, vor)}` }), // NEW
  optionsLabel: { de: "Uhrzeiten", tr: "Saatler" }, // NEW (engineer: the group of time options)
} as const;
