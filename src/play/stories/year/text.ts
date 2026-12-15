// Story: the year as a big ring, like a clock. The week ring first, then the year ring with its Jahreszeiger,
// the family's birthdays, how long each month is (KI-tty's wrong pattern, her check), the fists trick, the WHY,
// 365 and 366 days, then examples and practice. Every line is a NEW draft for the owner (ADR-0015).
// Turkish month names: lower case inside a sentence ("mart ayında"), capitalised at a sentence start and in a
// date ("14 Mart"). The knuckle words tümsek and çukur, and "31 gün çeker": [CHECK] with the family.
import type { Bi } from "../../kit/index.ts";
import { count, trToo } from "../../kit/numbers.ts";

const MDE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"] as const;
const MTR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"] as const;
const idx = (m: number) => (((m - 1) % 12) + 12) % 12;
/** German month name; m is 1..12 (13 is Januar again). */
export const de = (m: number): string => MDE[idx(m)];
/** Turkish month name at a sentence start or in a date. */
export const trCap = (m: number): string => MTR[idx(m)];
/** Turkish month name inside a sentence. */
export const tr = (m: number): string => MTR[idx(m)].toLocaleLowerCase("tr-TR");

const MONAT = { de: ["Monat", "Monate"], tr: "ay" } as const;

export const T = {
  title: { de: "Der Jahresring", tr: "Yıl halkası" }, // NEW

  // Step 1: the week ring.
  intro: {
    de: "Miau! Heute schauen wir die Zeit ganz gross an: eine Woche, die Monate, ein ganzes Jahr. Zuerst die Woche. Die Sonne steht auf heute: Montag.",
    tr: "Miyav! Bugün zamana büyükten bakıyoruz: bir hafta, aylar, koca bir yıl. Önce hafta. Güneş bugünün üstünde: pazartesi.",
  }, // NEW
  weekDo: { de: "Zieh die Sonne auf den nächsten Tag, oder klick sie an und dann den Tag.", tr: "Güneşi bir sonraki güne sürükle ya da önce güneşe, sonra güne tıkla." }, // NEW
  hintWeek: { de: "Zieh die Sonne auf den nächsten Tag.", tr: "Güneşi bir sonraki güne sürükle." }, // NEW
  helpWeek: {
    de: "Im Ring stehen die 7 Tage der Woche. Die Sonne zeigt auf heute. Zieh sie einen Tag weiter, im Kreis herum.",
    tr: "Halkada haftanın 7 günü var. Güneş bugünü gösteriyor. Onu halkada bir gün ileri sürükle.",
  }, // NEW, num-ok: fixed 7
  dayDi: { de: "Dienstag.", tr: "Salı." }, // NEW
  dayMi: { de: "Mittwoch.", tr: "Çarşamba." }, // NEW
  dayDo: { de: "Donnerstag.", tr: "Perşembe." }, // NEW
  dayFr: { de: "Freitag.", tr: "Cuma." }, // NEW
  daySa: { de: "Samstag: frei!", tr: "Cumartesi: tatil!" }, // NEW
  daySo: { de: "Sonntag: auch frei!", tr: "Pazar: o da tatil!" }, // NEW
  weekRound: {
    de: "Montag! Nach Sonntag kommt wieder Montag. Die Woche ist ein Ring aus 7 Tagen, er dreht sich immer weiter.",
    tr: "Pazartesi! Pazardan sonra yine pazartesi gelir. Hafta 7 günlük bir halka, hep dönüp duruyor.",
  }, // NEW, num-ok: fixed 7
  weekMore: { de: "Das Jahr ist ein viel grösserer Ring. Klick auf Weiter.", tr: "Yıl çok daha büyük bir halka. Devam'a tıkla." }, // NEW
  hintNext: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
  helpNext: { de: "Das hier ist fertig. Klick unten auf Weiter, dann geht es weiter.", tr: "Bu kısım bitti. Aşağıdaki Devam'a tıkla, sonra devam ediyoruz." }, // NEW

  // Step 2: the year ring.
  ringIntro: {
    de: "Das ist der Jahresring. Der Jahreszeiger zeigt auf Januar, mitten im Winter.",
    tr: "Bu yıl halkası. Yıl ibresi ocak ayını gösteriyor, kışın ortasını.",
  }, // NEW
  ringDo: {
    de: "Dreh den Jahreszeiger einen Monat weiter: Zieh ihn am runden Knopf, oder klick auf den nächsten Monat.",
    tr: "Yıl ibresini bir ay ileri çevir: Onu yuvarlak düğmesinden sürükle ya da bir sonraki aya tıkla.",
  }, // NEW
  hintRing: { de: "Dreh den Zeiger einen Monat weiter.", tr: "İbreyi bir ay ileri çevir." }, // NEW
  helpRing: {
    de: "Der kurze Zeiger zeigt auf einen Monat. Fass den runden Knopf an seiner Spitze und zieh ihn zum nächsten Monat. Du kannst auch auf den Monat klicken, der leuchtet.",
    tr: "Kısa ibre bir ayı gösteriyor. Ucundaki yuvarlak düğmeyi tut ve bir sonraki aya sürükle. Parlayan aya tıklayabilirsin de.",
  }, // NEW
  monthOnly: (m: number): Bi => ({ de: `${de(m)}.`, tr: `${trCap(m)}.` }), // NEW
  seasonSpring: { de: "März. Der Frühling beginnt, die Blumen blühen.", tr: "Mart. İlkbahar başlıyor, çiçekler açıyor." }, // NEW
  seasonSummer: { de: "Juni. Jetzt ist Sommer, die Sonne scheint lange.", tr: "Haziran. Artık yaz, güneş uzun uzun parlıyor." }, // NEW
  seasonAutumn: { de: "September. Der Herbst kommt, die Blätter werden bunt.", tr: "Eylül. Sonbahar geliyor, yapraklar renk renk oluyor." }, // NEW
  seasonWinter: { de: "Dezember. Der Winter ist da, vielleicht schneit es.", tr: "Aralık. Kış geldi, belki kar yağar." }, // NEW
  ringRound: {
    de: "Januar! Ein neues Jahr beginnt. 12 Monate sind ein Jahr. Der kleine Zeiger der Uhr, der Stundenzeiger, braucht für eine Runde 12 Stunden, der Jahreszeiger 12 Monate.",
    tr: "Ocak! Yeni bir yıl başlıyor. 12 ay bir yıl eder. Saatteki akrep bir turu 12 saatte atar, yıl ibresi 12 ayda.",
  }, // NEW, num-ok: fixed 12

  // Step 3: birthdays.
  bdIntro: {
    de: "Jetzt bringen wir die Geburtstage an den Jahresring. Zieh jede Karte zu ihrem Monat.",
    tr: "Şimdi doğum günlerini yıl halkasına koyuyoruz. Her kartı kendi ayına sürükle.",
  }, // NEW
  hintBd: { de: "Zieh jede Karte zu ihrem Monat.", tr: "Her kartı kendi ayına sürükle." }, // NEW
  helpBd: {
    de: "Rechts liegen die Karten, auf jeder steht ein Geburtstag. Zieh die oberste Karte zu ihrem Monat am Ring, oder klick die Karte an und dann den Monat.",
    tr: "Sağda kartlar var, her birinde bir doğum günü yazıyor. En üstteki kartı halkadaki ayına sürükle ya da önce karta, sonra aya tıkla.",
  }, // NEW
  cardPapa: { de: "Papa: 14. März", tr: "Baba: 14 Mart" }, // NEW
  cardMama: { de: "Mama: 2. Juli", tr: "Anne: 2 Temmuz" }, // NEW
  cardOpa: { de: "Opa: 21. Oktober", tr: "Dede: 21 Ekim" }, // NEW
  cardOma: { de: "Oma: 29. Februar", tr: "Babaanne: 29 Şubat" }, // NEW
  cardYou: { de: "Du", tr: "Sen" }, // NEW
  bdPapa: { de: "Papa im März, im Frühling.", tr: "Baba mart ayında, ilkbaharda." }, // NEW
  bdMama: { de: "Mama im Juli, im Sommer.", tr: "Anne temmuz ayında, yazın." }, // NEW
  bdOpa: { de: "Opa im Oktober, im Herbst.", tr: "Dede ekim ayında, sonbaharda." }, // NEW
  bdOma: {
    de: "Oma am 29. Februar, im Winter. Diesen Tag gibt es nur alle vier Jahre! Das schauen wir später an.",
    tr: "Babaanne 29 Şubat'ta, kışın. Bu gün sadece dört yılda bir var! Buna sonra bakacağız.",
  }, // NEW
  bdWrongPapa: { de: "Papa hat im März Geburtstag. Der März steht bei der 3, wie auf der Uhr.", tr: "Babanın doğum günü mart ayında. Mart, saatteki gibi 3'ün yerinde." }, // NEW, num-ok: fixed
  bdWrongMama: { de: "Mama hat im Juli Geburtstag. Der Juli steht bei der 7, wie auf der Uhr.", tr: "Annenin doğum günü temmuz ayında. Temmuz, saatteki gibi 7'nin yerinde." }, // NEW, num-ok: fixed
  bdWrongOpa: { de: "Opa hat im Oktober Geburtstag. Der Oktober steht bei der 10, wie auf der Uhr.", tr: "Dedenin doğum günü ekim ayında. Ekim, saatteki gibi 10'un yerinde." }, // NEW, num-ok: fixed
  bdWrongOma: { de: "Oma hat im Februar Geburtstag. Der Februar steht bei der 2, wie auf der Uhr.", tr: "Babaannenin doğum günü şubat ayında. Şubat, saatteki gibi 2'nin yerinde." }, // NEW, num-ok: fixed
  youAsk: { de: "Und du? In welchem Monat hast du Geburtstag? Zieh deinen Kuchen dorthin.", tr: "Ya sen? Doğum günün hangi ayda? Pastanı oraya sürükle." }, // NEW
  helpYou: { de: "Unten rechts liegt dein Kuchen. Zieh ihn auf den Monat, in dem du Geburtstag hast.", tr: "Sağ altta senin pastan var. Onu doğum gününün olduğu aya sürükle." }, // NEW
  bdYou: (m: number): Bi => ({ de: `Dein Geburtstag ist im ${de(m)}. Schön!`, tr: `Senin doğum günün ${tr(m)} ayında. Ne güzel!` }), // NEW
  bdDone: { de: "Jetzt hat jede Jahreszeit ein Fest. Und dein Kuchen steht auch am Ring.", tr: "Artık her mevsimde bir kutlama var. Senin pastan da halkada duruyor." }, // NEW

  // Step 4: month sheets and KI-tty's pattern.
  sheetsIntro: {
    de: "Wie lang ist jeder Monat? Klick am Ring auf den Januar. Dann siehst du sein Kalenderblatt.",
    tr: "Her ay ne kadar uzun? Halkada ocak ayına tıkla. Sonra onun takvim yaprağını görürsün.",
  }, // NEW
  sheetOpen: (m: number): Bi => ({
    de: `Das ist der ${de(m)}. Der letzte Tag hat einen Kreis. Zieh ihn an den Ring.`,
    tr: `Bu ${tr(m)} ayı. Son gün bir yuvarlağın içinde. Onu halkaya sürükle.`,
  }), // NEW
  hintSheetTap: (m: number): Bi => ({ de: `Klick am Ring auf den ${de(m)}.`, tr: `Halkada ${tr(m)} ayına tıkla.` }), // NEW
  hintSheetDrag: { de: "Zieh den letzten Tag an den Ring.", tr: "Son günü halkaya sürükle." }, // NEW
  helpSheetTap: { de: "Am Ring leuchtet ein Monat. Klick darauf, dann geht rechts sein Kalenderblatt auf.", tr: "Halkada bir ay parlıyor. Ona tıkla, sağda onun takvim yaprağı açılır." }, // NEW
  helpSheetDrag: {
    de: "Rechts ist das Kalenderblatt. Die Zahl mit dem Kreis ist der letzte Tag. Zieh sie auf den Monat am Ring, oder klick sie an.",
    tr: "Sağda takvim yaprağı var. Yuvarlak içindeki sayı son gün. Onu halkadaki aya sürükle ya da ona tıkla.",
  }, // NEW
  days: (m: number, n: number): Bi => ({ de: `${de(m)}: ${n} Tage.`, tr: `${trCap(m)}: ${n} gün.` }), // NEW, num-ok: n is 28 to 31
  sheetsShow: { de: "Die nächsten Monate bis Juni hole ich dir.", tr: "Hazirana kadar sonraki ayları ben getiriyorum." }, // NEW
  claim: { de: "Ich sehe ein Muster: lang, kurz, lang, kurz! Den Rest weiss ich schon. Schau!", tr: "Bir örüntü görüyorum: uzun, kısa, uzun, kısa! Gerisini zaten biliyorum. Bak!" }, // NEW
  checkDo: { de: "Prüf mich! Klick auf den Juli und dann auf den August.", tr: "Beni kontrol et! Önce temmuz ayına, sonra ağustos ayına tıkla." }, // NEW
  julyOk: { de: "Juli: 31 Tage. Das passt zu meinem Muster.", tr: "Temmuz: 31 gün. Bu benim örüntüme uyuyor." }, // NEW
  augustBreak: { de: "August: 31 Tage.", tr: "Ağustos: 31 gün." }, // NEW
  judgeAsk: { de: "Was sagst du zu meinem Muster?", tr: "Örüntüm hakkında ne diyorsun?" }, // NEW
  btnPatternAll: { de: "Es stimmt für das ganze Jahr.", tr: "Bütün yıl için doğru." }, // NEW
  btnPatternBreak: { de: "Beim August bricht es.", tr: "Ağustosta bozuluyor." }, // NEW
  hintJudge: { de: "Was stimmt? Klick auf eine Antwort.", tr: "Hangisi doğru? Bir cevaba tıkla." }, // NEW
  helpJudge: {
    de: "Ich habe gesagt: immer abwechselnd lang und kurz. Schau am Ring auf Juli und August. Dann klick auf die Antwort, die du glaubst.",
    tr: "Ben dedim ki: hep sırayla uzun, kısa. Halkada temmuz ve ağustosa bak. Sonra inandığın cevaba tıkla.",
  }, // NEW
  judgeAllGentle: {
    de: "Schau auf den Ring: Juli hat 31, August hat auch 31. Juli und August sind beide lang, zwei lange Monate nebeneinander. Wähl noch einmal.",
    tr: "Halkaya bak: temmuz 31, ağustos da 31. Temmuz da ağustos da uzun, yan yana iki uzun ay. Bir daha seç.",
  }, // NEW
  judgeRight: {
    de: "Genau! Juli und August sind beide lang. Mein Muster bricht beim August. Ich schaue mir den Rest an.",
    tr: "Aynen! Temmuz da ağustos da uzun. Örüntüm ağustosta bozuluyor. Gerisine bakayım.",
  }, // NEW
  restLine: {
    de: "Nach dem August geht es wieder abwechselnd weiter. Wie merkt man sich das? Mit zwei Fäusten! Klick auf Weiter.",
    tr: "Ağustostan sonra yine sırayla devam ediyor. Bunu nasıl aklımızda tutarız? İki yumrukla! Devam'a tıkla.",
  }, // NEW

  // Step 5: the fists.
  fistsIntro: {
    de: "Mach zwei Fäuste, eng nebeneinander. Jeder Knöchel ist ein Berg, jede Lücke ein Tal. Leg die Monate der Reihe nach darauf, Januar auf den ersten Berg.",
    tr: "İki yumruk yap, yan yana sıkıca. Her parmak boğumu bir tümsek, aralarındaki her yer bir çukur. Ayları sırayla üstlerine koy, ocak ilk tümseğe.",
  }, // NEW
  hintFists: { de: "Zieh die Karte auf den nächsten Platz.", tr: "Kartı bir sonraki yere sürükle." }, // NEW
  helpFists: {
    de: "Unten liegt die nächste Monatskarte. Leg sie auf den nächsten Berg oder ins nächste Tal, gleich rechts neben den letzten Monat.",
    tr: "Aşağıda sıradaki ay kartı duruyor. Onu bir sonraki tümseğe ya da çukura koy, son ayın hemen sağına.",
  }, // NEW
  hillSay: (m: number): Bi => ({ de: `${de(m)}: Berg, 31 Tage.`, tr: `${trCap(m)}: tümsek, 31 gün çeker.` }), // NEW, num-ok: fixed 31
  valleySay: (m: number): Bi => ({ de: `${de(m)}: Tal, 30 Tage.`, tr: `${trCap(m)}: çukur, 30 gün çeker.` }), // NEW, num-ok: fixed 30
  febSay: { de: "Februar: Tal, nur 28 Tage. Im Schaltjahr 29.", tr: "Şubat: çukur, sadece 28 gün çeker. Artık yılda 29." }, // NEW, num-ok: fixed
  julyEdge: { de: "Juli sitzt auf dem letzten Berg der linken Faust. Wo kommt der August hin?", tr: "Temmuz sol yumruğun son tümseğinde. Ağustos nereye gelir?" }, // NEW
  gapLine: { de: "Hier stossen die zwei Fäuste eng aneinander. Der August kommt auf den nächsten Berg.", tr: "Burada iki yumruk sıkıca birbirine değiyor. Ağustos bir sonraki tümseğe gelir." }, // NEW
  wrongPlace: (m: number, prev: number): Bi => ({
    de: `Der ${de(m)} kommt gleich rechts neben den ${de(prev)}.`,
    tr: `${trCap(m)} ayı, ${tr(prev)} ayının hemen sağına gelir.`,
  }), // NEW
  augustPlace: { de: "Der August kommt auf den ersten Berg der rechten Faust.", tr: "Ağustos sağ yumruğun ilk tümseğine gelir." }, // NEW, not scripted: August on a wrong place other than the gap
  firstPlace: { de: "Der Januar kommt auf den ersten Berg, ganz links.", tr: "Ocak en soldaki ilk tümseğe gelir." }, // NEW, not scripted: a wrong first drop
  fistsDone: {
    de: "Alle Berge haben 31 Tage, genau wie auf den Kalenderblättern! Der letzte Knöchel bleibt frei.",
    tr: "Bütün tümsekler 31 gün çeker, tıpkı takvim yapraklarındaki gibi! Son boğum boş kalıyor.",
  }, // NEW, num-ok: fixed 31

  // Step 6: why.
  whyAsk: { de: "Warum passt der Fausttrick zum Kalender?", tr: "Yumruk numarası takvime neden uyuyor?" }, // NEW
  whyA: {
    de: "Jeder Berg ist ein Monat mit 31 Tagen. Wo sich die Fäuste berühren, folgen zwei Berge: Juli und August.",
    tr: "Her tümsek 31 günlük bir ay. Yumrukların birleştiği yerde iki tümsek art arda gelir: temmuz ve ağustos.",
  }, // NEW
  whyB: { de: "Die Monate wechseln das ganze Jahr ab: lang, kurz, lang, kurz.", tr: "Aylar bütün yıl sırayla değişir: uzun, kısa, uzun, kısa." }, // NEW
  whyC: {
    de: "Die Fäuste zeigen den Sommer: Im Sommer sind die Tage länger, darum haben Juli und August mehr Tage.",
    tr: "Yumruklar yazı gösteriyor: yazın günler daha uzun, bu yüzden temmuz ve ağustosun daha çok günü var.",
  }, // NEW
  whyGentleB: {
    de: "Bis Juli stimmt das. Dann kommen zwei Berge nebeneinander: Juli und August. Wähl noch einmal.",
    tr: "Temmuza kadar bu doğru. Sonra yan yana iki tümsek geliyor: temmuz ve ağustos. Bir daha seç.",
  }, // NEW
  whyGentleC: {
    de: "Im Sommer ist es lange hell. Ein Tag hat trotzdem immer 24 Stunden. Und der Januar im Winter hat auch 31 Tage. Wähl noch einmal.",
    tr: "Yazın hava uzun süre aydınlık. Yine de bir gün hep 24 saat. Kışın ocak ayı da 31 gün çeker. Bir daha seç.",
  }, // NEW
  hintWhy: { de: "Wähl einen Grund.", tr: "Bir sebep seç." }, // NEW
  helpWhy: {
    de: "Schau auf die Fäuste: Wo sitzen Juli und August? Lies die Karten und klick auf den Grund, der dazu passt.",
    tr: "Yumruklara bak: temmuz ve ağustos nerede? Kartları oku ve buna uyan sebebe tıkla.",
  }, // NEW
  whyRight: {
    de: "Ja! Jeder Berg ist ein Monat mit 31 Tagen, und wo sich die Fäuste berühren, kommen zwei Berge nacheinander. Die Fäuste sind ein Merktrick: So hast du die langen Monate immer dabei.",
    tr: "Evet! Her tümsek 31 günlük bir ay, yumrukların birleştiği yerde de iki tümsek art arda gelir. Yumruklar bir hatırlama numarası: böylece uzun aylar hep yanında.",
  }, // NEW

  // Step 7: the days of a year, and the leap day.
  yearIntro: {
    de: "Wie viele Tage hat ein ganzes Jahr? Wir tun zuerst so, als hätte jeder Monat 30 Tage. 12 Monate mal 30 Tage: Wie viele Tage sind das?",
    tr: "Koca bir yılda kaç gün var? Önce her ay 30 gün çekiyormuş gibi yapalım. 12 ay çarpı 30 gün: kaç gün eder?",
  }, // NEW, num-ok: fixed
  hint360: { de: "Klick auf eine Zahl.", tr: "Bir sayıya tıkla." }, // NEW
  help360: {
    de: "Jeder Monat am Ring zeigt jetzt 30. Rechne 12 mal 30 und klick auf die Zahl. Tipp: 12 mal 3 und dann eine Null dazu.",
    tr: "Halkadaki her ay şimdi 30 gösteriyor. 12 çarpı 30'u hesapla ve sayıya tıkla. İpucu: 12 çarpı 3, sonra bir sıfır ekle.",
  }, // NEW, num-ok: fixed
  miss36: { de: "12 mal 3 ist 36. Mal 30 ist es zehnmal so viel.", tr: "12 çarpı 3, 36 eder. 30 ile çarpınca on katı olur." }, // NEW
  miss300: { de: "10 Monate mal 30 sind 300. Es sind 12 Monate: noch 2 mal 30 dazu.", tr: "10 ay çarpı 30, 300 eder. 12 ay var: 2 kere 30 daha ekle." }, // NEW, num-ok: fixed
  right360: {
    de: "360 Tage! Jeder Bergmonat hat einen Tag mehr. Zieh eine goldene Perle auf einen Bergmonat.",
    tr: "360 gün! Her tümsek ayının bir günü fazla. Bir altın boncuğu bir tümsek ayına sürükle.",
  }, // NEW
  hintPearls: { de: "Zieh eine Perle auf einen Bergmonat.", tr: "Bir boncuğu bir tümsek ayına sürükle." }, // NEW
  helpPearls: {
    de: "Rechts liegen goldene Perlen, jede ist ein Extratag. Zieh eine auf einen Monat mit 31 Tagen. Die kleinen Fäuste oben zeigen dir die Berge.",
    tr: "Sağda altın boncuklar var, her biri fazladan bir gün. Birini 31 günlük bir aya sürükle. Yukarıdaki küçük yumruklar sana tümsekleri gösteriyor.",
  }, // NEW, num-ok: fixed
  pearlWrong: (m: number): Bi => ({ de: `Der ${de(m)} ist ein Talmonat. Die Perle gehört zu einem Bergmonat.`, tr: `${trCap(m)} bir çukur ayı. Boncuk bir tümsek ayına gider.` }), // NEW
  pearlFull: (m: number): Bi => ({ de: `Der ${de(m)} hat schon seine Perle. Nimm einen anderen Bergmonat.`, tr: `${trCap(m)} ayının boncuğu zaten var. Başka bir tümsek ayı seç.` }), // NEW
  pearlsRest: {
    de: "Zwei Perlen sitzen. Die anderen 5 schicke ich auf die anderen Bergmonate. Klick auf die Perlen.",
    tr: "İki boncuk yerinde. Kalan 5 boncuğu öbür tümsek aylarına ben gönderiyorum. Boncuklara tıkla.",
  }, // NEW, num-ok: fixed 5
  hintPearlsRest: { de: "Klick auf die Perlen.", tr: "Boncuklara tıkla." }, // NEW
  helpPearlsRest: {
    de: "Rechts liegen die anderen Perlen zusammen. Klick darauf, dann fliegen sie auf die anderen Bergmonate.",
    tr: "Sağda kalan boncuklar bir arada duruyor. Onlara tıkla, sonra öbür tümsek aylarına uçarlar.",
  }, // NEW
  pearlsDone: { de: "367 Tage. Aber der Februar hat nur 28. Gib mir seine 2 grauen Perlen.", tr: "367 gün. Ama şubat sadece 28 gün çeker. Onun 2 gri boncuğunu bana ver." }, // NEW, num-ok: fixed
  hintFeb: { de: "Gib mir die 2 grauen Perlen.", tr: "2 gri boncuğu bana ver." }, // NEW, num-ok: fixed
  helpFeb: { de: "Rechts liegen 2 graue Perlen vom Februar. Zieh sie zu mir, oder klick sie an.", tr: "Sağda şubattan 2 gri boncuk var. Onları bana sürükle ya da onlara tıkla." }, // NEW, num-ok: fixed
  yearDone: { de: "365 Tage! So viele Tage hat ein Jahr. Und was ist mit Omas 29. Februar?", tr: "365 gün! Bir yılda bu kadar gün var. Peki babaannenin 29 Şubat'ı ne olacak?" }, // NEW, num-ok: fixed
  btnLeap: { de: "Omas 29. Februar", tr: "Babaannenin 29 Şubat'ı" }, // NEW
  hintBtnLeap: { de: "Klick auf Omas 29. Februar.", tr: "Babaannenin 29 Şubat'ına tıkla." }, // NEW
  helpBtnLeap: { de: "Klick auf Omas 29. Februar. Dann zeige ich dir, woher dieser Tag kommt.", tr: "Babaannenin 29 Şubat'ına tıkla. Sonra bu günün nereden geldiğini gösteririm." }, // NEW
  leapIntro: {
    de: "Die Erde braucht für eine Runde um die Sonne 365 Tage und noch einen Vierteltag. Leg die vier Viertel zusammen.",
    tr: "Dünya, Güneş'in etrafındaki bir turu 365 gün ve bir çeyrek günde atar. Dört çeyreği bir araya koy.",
  }, // NEW, num-ok: fixed
  hintLeap: { de: "Zieh die Viertel in den leeren Tag.", tr: "Çeyrekleri boş güne sürükle." }, // NEW
  helpLeap: {
    de: "Unter jedem Jahr liegt ein Vierteltag. Zieh alle vier in den runden Tag in der Mitte. Vier Viertel machen einen ganzen Tag.",
    tr: "Her yılın altında bir çeyrek gün var. Dördünü de ortadaki yuvarlak güne sürükle. Dört çeyrek bir tam gün eder.",
  }, // NEW
  leapDone: {
    de: "Ein ganzer Tag! Er kommt alle vier Jahre in den Februar, als 29. Februar. 2028 ist so ein Schaltjahr mit 366 Tagen. Dann feiert Oma an ihrem richtigen Tag!",
    tr: "Tam bir gün! Bu gün dört yılda bir şubata eklenir: 29 Şubat. 2028 böyle bir artık yıl, 366 gün. O zaman babaanne kendi gerçek gününde kutlar!",
  }, // NEW, num-ok: fixed

  // Step 8: the idea and the examples.
  idea: {
    de: "Das Jahr ist ein grosser Ring, wie eine Uhr: 12 Monate statt 12 Stunden. Eine Woche hat 7 Tage, ein Jahr 365, ein Schaltjahr 366. Welche Monate 31 Tage haben, zeigen dir deine Fäuste.",
    tr: "Yıl, saat gibi büyük bir halka: 12 saat yerine 12 ay. Bir haftada 7 gün, bir yılda 365 gün, artık yılda 366 gün var. Hangi ayların 31 gün çektiğini yumrukların gösterir.",
  }, // NEW, num-ok: fixed
  ideaHands: {
    de: "Auf der Uhr dreht der kleine Zeiger, der Stundenzeiger, in 12 Stunden einmal herum. Der grosse Zeiger, der Minutenzeiger, schafft eine Runde in einer Stunde. Der Jahreszeiger ist am langsamsten: Er braucht ein ganzes Jahr.",
    tr: "Saatte akrep 12 saatte bir tur atar. Yelkovan bir turu bir saatte atar. En yavaşı yıl ibresi: bir turu koca bir yıl sürer.",
  }, // NEW, num-ok: fixed
  useful: {
    de: "So weisst du, wie viele Monate es noch bis zu einem Geburtstag sind, und wie viele Tage die Ferien dauern.",
    tr: "Böylece bir doğum gününe kaç ay kaldığını ve tatilin kaç gün süreceğini bilirsin.",
  }, // NEW
  hintIdea: { de: "Noch ein Beispiel, oder jetzt üben?", tr: "Bir örnek daha mı, yoksa şimdi deneyelim mi?" }, // NEW
  helpIdea: {
    de: "Klick auf Noch ein Beispiel, dann rechnen wir mit der Familie. Oder klick auf Jetzt üben.",
    tr: "Bir örnek daha'ya tıkla, sonra aileyle hesaplayalım. Ya da Şimdi dene'ye tıkla.",
  }, // NEW
  // The idea card's labels.
  shortName: { de: "kleiner Zeiger, Stundenzeiger", tr: "akrep" }, // NEW
  longName: { de: "grosser Zeiger, Minutenzeiger", tr: "yelkovan" }, // NEW
  twelveHours: { de: "12 Stunden", tr: "12 saat" }, // NEW, num-ok: fixed
  twelveMonths: { de: "12 Monate", tr: "12 ay" }, // NEW, num-ok: fixed
  chipWeek: { de: "Woche: 7 Tage", tr: "Hafta: 7 gün" }, // NEW, num-ok: fixed
  chipYear: { de: "Jahr: 365 Tage", tr: "Yıl: 365 gün" }, // NEW, num-ok: fixed
  chipLeap: { de: "Schaltjahr: 366", tr: "Artık yıl: 366" }, // NEW, num-ok: fixed
  exMore: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  exPrev: { de: "Voriges Beispiel", tr: "Önceki örnek" }, // NEW
  toIdea: { de: "Zurück zur Idee", tr: "Fikre dön" }, // NEW
  hintEx: { de: "Klick auf eine Zahl.", tr: "Bir sayıya tıkla." }, // NEW
  helpEx: { de: "Schau das Bild an und klick auf eine Zahl.", tr: "Resme bak ve bir sayıya tıkla." }, // NEW
  helpExDone: (last: boolean): Bi => (last ? { de: "Klick auf Jetzt üben.", tr: "Şimdi dene'ye tıkla." } : { de: "Klick auf Noch ein Beispiel.", tr: "Bir örnek daha'ya tıkla." }), // NEW
  exOpa: {
    de: "Opa wandert vom 1. Juli bis zum 31. August in den Bergen. Wie viele Tage sind das?",
    tr: "Dede 1 Temmuz'dan 31 Ağustos'a kadar dağlarda yürüyüş yapıyor. Kaç gün eder?",
  }, // NEW, num-ok: fixed dates
  exMiss60: { de: "Juli und August sitzen beide auf einem Berg: Jeder hat 31 Tage.", tr: "Temmuz da ağustos da birer tümsekte: ikisi de 31 gün çeker." }, // NEW
  exMiss61: { de: "Das wäre ein langer und ein kurzer Monat. Juli und August sind beide lang.", tr: "Bu bir uzun, bir kısa ay olurdu. Temmuz da ağustos da uzun." }, // NEW
  exRightOpa: { de: "62 Tage: 31 und 31. Zwei Berge nebeneinander.", tr: "62 gün: 31 ve 31. Yan yana iki tümsek." }, // NEW
  exPapa: {
    de: "Heute ist Oktober. Papa hat im März Geburtstag. Wie viele Monate dauert es noch? Dreh den Jahreszeiger, wenn du willst.",
    tr: "Bugün ekim ayındayız. Babanın doğum günü mart ayında. Daha kaç ay var? İstersen yıl ibresini çevir.",
  }, // NEW
  exMiss6: { de: "Zähl die Schritte des Zeigers: Von Oktober zu November ist ein Schritt.", tr: "İbrenin adımlarını say: ekimden kasıma bir adım." }, // NEW
  exMiss7: {
    de: "10 minus 3 ist 7. Der Zeiger läuft aber vorwärts, über den Januar. Zähl die Schritte von Oktober bis März.",
    tr: "10 eksi 3, 7 eder. Ama ibre ileri gider, ocak ayının üstünden geçer. Ekimden marta kadar adımları say.",
  }, // NEW
  exRightPapa: { de: "5 Monate: November, Dezember, Januar, Februar, März.", tr: "5 ay: kasım, aralık, ocak, şubat, mart." }, // NEW, num-ok: fixed
  exOma: {
    de: "Oma hat am 29. Februar Geburtstag. 2028 feiert sie an ihrem richtigen Tag. Wann ist das nächste Mal?",
    tr: "Babaannenin doğum günü 29 Şubat. 2028'de kendi gerçek gününde kutluyor. Bir sonraki sefer ne zaman?",
  }, // NEW
  exMiss2029: { de: "2029 hat einen Februar mit 28 Tagen. Schaltjahre kommen alle 4 Jahre.", tr: "2029'da şubat 28 gün çeker. Artık yıllar 4 yılda bir gelir." }, // NEW, num-ok: fixed
  exMiss2036: {
    de: "2036 ist auch ein Schaltjahr, eines kommt vorher. Hüpf von 2028 aus 4 Jahre weiter.",
    tr: "2036 da artık yıl, ondan önce bir tane daha var. 2028'den 4 yıl ileri zıpla.",
  }, // NEW, num-ok: fixed
  exRightOma: { de: "2032! Von 2028 vier Jahre weiter.", tr: "2032! 2028'den dört yıl sonra." }, // NEW

  // Step 9: practice.
  practice: { de: "Jetzt du! Hier kommen Kalenderfragen, jede Runde eine neue.", tr: "Şimdi sen! Takvim soruları geliyor, her turda yeni bir tane." }, // NEW
  pNextDo: { de: "Klick auf Nochmal für eine neue Frage, oder auf Steiler.", tr: "Yeni bir soru için Bir daha'ya ya da Daha zor'a tıkla." }, // NEW
  hintPPick: { de: "Klick auf deine Zahl.", tr: "Sayına tıkla." }, // NEW
  helpPPick: { de: "Klick auf die Zahl, die du gefunden hast.", tr: "Bulduğun sayıya tıkla." }, // NEW
  pFistsAsk: (who: Bi, m: number): Bi => ({
    de: `${who.de} fragt: Wie viele Tage hat der ${de(m)}? Zieh die Karte auf ihren Platz an den Fäusten.`,
    tr: `${who.tr} soruyor: ${trCap(m)} ayı kaç gün çeker? Kartı yumruklardaki yerine sürükle.`,
  }), // NEW
  hintPFists: { de: "Zieh die Karte auf ihren Platz.", tr: "Kartı yerine sürükle." }, // NEW
  helpPFists: {
    de: "Januar sitzt auf dem ersten Berg links. Zähl die Monate Platz für Platz nach rechts: Berg, Tal, Berg. Zieh die Karte dorthin, wo ihr Monat sitzt.",
    tr: "Ocak soldaki ilk tümsekte. Ayları yer yer sağa doğru say: tümsek, çukur, tümsek. Kartı ayının olduğu yere sürükle.",
  }, // NEW
  pFistsCount: { de: "Zählen wir zusammen, ab Januar.", tr: "Ocaktan başlayarak birlikte sayalım." }, // NEW
  pRingAsk: (a: number, b: number): Bi => ({
    de: `Heute ist ${de(a)}. Im ${de(b)} fahre ich ans Meer. Wie viele Monate dauert es noch? Dreh den Jahreszeiger bis zum ${de(b)}.`,
    tr: `Bugün ${tr(a)} ayındayız. ${trCap(b)} ayında denize gidiyorum. Daha kaç ay var? Yıl ibresini ${tr(b)} ayına kadar çevir.`,
  }), // NEW
  hintPRing: { de: "Dreh den Zeiger bis zum Sonnenschirm.", tr: "İbreyi şemsiyeye kadar çevir." }, // NEW
  helpPRing: {
    de: "Der Zeiger steht auf heute. Der Sonnenschirm zeigt den Monat, in dem ich ans Meer fahre. Dreh den Zeiger vorwärts bis zum Sonnenschirm, oder klick auf den Monat mit dem Sonnenschirm. Zähl dann die bunten Stücke.",
    tr: "İbre bugünü gösteriyor. Şemsiye denize gideceğim ayı gösteriyor. İbreyi şemsiyeye kadar ileri çevir ya da şemsiyeli aya tıkla. Sonra renkli dilimleri say.",
  }, // NEW
  pRingPick: { de: "Wie viele Monate sind es? Klick auf die Zahl.", tr: "Kaç ay? Sayıya tıkla." }, // NEW
  pMissBoth: (a: number): Bi => ({
    de: `Zähl die Schritte des Zeigers: Der erste Schritt geht vom ${de(a)} in den nächsten Monat.`,
    tr: `İbrenin adımlarını say: ilk adım ${tr(a)} ayından bir sonraki aya gider.`,
  }), // NEW
  pMissShort: { de: "Zähl die bunten Stücke am Ring noch einmal.", tr: "Halkadaki renkli dilimleri bir daha say." }, // NEW
  pMissNumber: (n: number, b: number, a: number): Bi => ({
    de: `${n} ist die Nummer vom ${de(b)}. Gesucht sind die Schritte vom ${de(a)} bis zum ${de(b)}.`,
    tr: `${n}, ${tr(b)} ayının numarası. Bize ${tr(a)} ayından ${tr(b)} ayına kadarki adımlar lazım.`,
  }), // NEW, num-ok: n is a month number in a fixed phrase
  pMissOther: { de: "Das ist der Weg rückwärts. Der Zeiger dreht vorwärts, wie auf der Uhr.", tr: "Bu geriye giden yol. İbre saatteki gibi ileri döner." }, // NEW
  pRingRight: (m: number): Bi => {
    const c = count(m, MONAT);
    return { de: `${c.de}! Dann packe ich meinen Koffer.`, tr: `${c.tr}! O zaman bavulumu hazırlarım.` };
  }, // NEW
  pRunAsk: (a: number, last: number): Bi => ({
    de: `Die Ferien dauern vom ersten Tag im ${de(a)} bis zum letzten Tag im ${de(last)}. Wie viele Tage sind das?`,
    tr: `Tatil ${tr(a)} ayının ilk gününden ${tr(last)} ayının son gününe kadar sürüyor. Kaç gün eder?`,
  }), // NEW
  pRunTap: { de: "Klick auf jeden Ferienmonat am Ring. Dann siehst du seine Tage.", tr: "Halkadaki her tatil ayına tıkla. Sonra kaç gün çektiğini görürsün." }, // NEW
  hintPRun: { de: "Klick auf jeden Ferienmonat.", tr: "Her tatil ayına tıkla." }, // NEW
  helpPRun: {
    de: "Die Ferienmonate haben einen dicken Rand. Klick auf jeden, dann zeigt er seine Tage. Die kleinen Fäuste rechts helfen dir. Zähl am Ende alle Tage zusammen.",
    tr: "Tatil aylarının kalın bir çerçevesi var. Her birine tıkla, sonra kaç gün çektiğini gösterir. Sağdaki küçük yumruklar sana yardım eder. Sonunda bütün günleri topla.",
  }, // NEW
  pRunPick: { de: "Wie viele Tage sind es zusammen? Klick auf die Zahl.", tr: "Toplam kaç gün? Sayıya tıkla." }, // NEW
  pMissAll30: { de: "Die Bergmonate haben 31 Tage, einen mehr als 30. Zähl die Berge in den Ferien.", tr: "Tümsek ayları 31 gün çeker, 30'dan bir fazla. Tatildeki tümsekleri say." }, // NEW
  pMissAll30Feb: { de: "Die Bergmonate haben 31 Tage, der Februar nur 28. Zähl die Tage der Monate zusammen.", tr: "Tümsek ayları 31 gün çeker, şubat sadece 28. Ayların günlerini topla." }, // NEW, pick 30n with Februar in the run
  pMissAll31: { de: "Die Talmonate haben 30 Tage, der Februar 28. Zähl die Täler in den Ferien.", tr: "Çukur aylar 30 gün çeker, şubat 28. Tatildeki çukurları say." }, // NEW
  pMissOne: { de: "Fast! Zähl die Tage der Monate noch einmal zusammen.", tr: "Az kaldı! Ayların günlerini bir daha topla." }, // NEW
  pRunRight: (total: number, parts: string): Bi => ({ de: `${total} Tage: ${parts}. Schöne Ferien!`, tr: `${total} gün: ${parts}. İyi tatiller!` }), // NEW, num-ok: total is at least 59
  pLeapAsk: (y: number): Bi => ({
    de: `Wir sind im Jahr ${y}. Wann kommt das nächste Schaltjahr? Hüpf ab 2024 in Vierersprüngen.`,
    tr: `${y} yılındayız. Bir sonraki artık yıl ne zaman? 2024'ten başlayarak dörder dörder zıpla.`,
  }), // NEW
  btnHop: { de: "4 Jahre weiter", tr: "4 yıl ileri" }, // NEW, num-ok: fixed
  hintPLeap: { de: "Hüpf, bis du hinter dem Fähnchen bist.", tr: "Bayrağı geçene kadar zıpla." }, // NEW
  helpPLeap: {
    de: "Auf den Steinen liegen die Schaltjahre, alle 4 Jahre eines. Klick auf 4 Jahre weiter, bis meine Pfote hinter dem Fähnchen steht.",
    tr: "Taşların üstünde artık yıllar var, 4 yılda bir tane. Patim bayrağı geçene kadar 4 yıl ileri'ye tıkla.",
  }, // NEW, num-ok: fixed
  pLeapPick: (y: number): Bi => ({ de: `Welches ist das nächste Schaltjahr nach ${y}?`, tr: `${y} yılından sonraki ilk artık yıl hangisi?` }), // NEW
  pMissBefore: (x: number, y: number): Bi => ({ de: `${x} kommt vor ${y}. Gesucht ist das nächste danach.`, tr: `${x}, ${y} yılından önce geliyor. Ondan sonrakini arıyoruz.` }), // NEW
  pMissSkipped: (x: number): Bi => ({ de: `${x} ist auch ein Schaltjahr. Eines kommt vorher.`, tr: `${x} ${trToo(x)} artık yıl. Ondan önce bir tane var.` }), // NEW
  pMissHop: {
    de: "Die Schaltjahre liegen auf den Steinen, ab 2024. Schau, auf welchem Stein meine Pfote steht.",
    tr: "Artık yıllar taşların üstünde, 2024'ten başlayarak. Patimin hangi taşta durduğuna bak.",
  }, // NEW
  pLeapRight: (l: number): Bi => ({ de: `${l}! Dann hat der Februar 29 Tage.`, tr: `${l}! O yıl şubat 29 gün çeker.` }), // NEW

  // Labels for screen readers and small words on the pictures.
  lblSun: { de: "Sonne, heute", tr: "Güneş, bugün" }, // NEW
  lblWeek: { de: "Wochenring", tr: "Hafta halkası" }, // NEW
  lblYear: { de: "Jahresring", tr: "Yıl halkası" }, // NEW
  lblHand: { de: "Jahreszeiger", tr: "Yıl ibresi" }, // NEW
  lblClock: { de: "Uhr", tr: "Saat" }, // NEW
  lblSlot: (m: number): Bi => ({ de: `Monat ${de(m)}`, tr: `${trCap(m)} ayı` }), // NEW
  lblLastDay: { de: "Letzter Tag", tr: "Son gün" }, // NEW
  lblSheet: (m: number, y: number): Bi => ({ de: `Kalenderblatt ${de(m)} ${y}`, tr: `${trCap(m)} ${y} takvim yaprağı` }), // NEW
  lblDeck: (m: number): Bi => ({ de: `Monatskarte ${de(m)}`, tr: `Ay kartı: ${trCap(m)}` }), // NEW
  lblFists: { de: "Zwei Fäuste", tr: "İki yumruk" }, // NEW
  lblGap: { de: "Zwischen den Fäusten", tr: "Yumrukların arası" }, // NEW
  lblHill: { de: "Berg", tr: "Tümsek" }, // NEW
  lblValley: { de: "Tal", tr: "Çukur" }, // NEW
  free: { de: "frei", tr: "boş" }, // NEW
  lblPearl: { de: "Goldene Perle, ein Extratag", tr: "Altın boncuk, fazladan bir gün" }, // NEW
  lblPearlStack: { de: "Die anderen goldenen Perlen", tr: "Kalan altın boncuklar" }, // NEW
  lblGrey: { de: "Graue Perle vom Februar", tr: "Şubattan gri boncuk" }, // NEW
  lblQuarter: { de: "Vierteltag, 6 Stunden", tr: "Çeyrek gün, 6 saat" }, // NEW, num-ok: fixed
  quarterTag: { de: "6 h", tr: "6 sa." }, // NEW
  lblDayCircle: { de: "Leerer Tag", tr: "Boş gün" }, // NEW
  lblFlag: { de: "Fähnchen", tr: "Bayrak" }, // NEW
} as const;
