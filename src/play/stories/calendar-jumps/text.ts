// Story: jumps in the calendar. Oma comes in 7 days: the paw hops day by day, then drops one row. A week is
// one row down on the sheet and one full round on the week wheel; a jump splits into whole weeks and a rest,
// and only the rest moves the weekday. Every line is a NEW draft for the owner (ADR-0015). Turkish
// capitalisation in a specific date ("3 Aralık Perşembe") and lower case inside a sentence ("bugün
// perşembe") follow the TDK rule; "kedi çimi", "buz pateni" and "Pzt Sal Çar": [CHECK] with the family.
import type { Bi } from "../../kit/index.ts";
import { count, sein } from "../../kit/numbers.ts";

const TAG_N = { de: ["Tag", "Tage"], tr: "gün" } as const;
const WOCHE = { de: ["Woche", "Wochen"], tr: "hafta" } as const;
const RUNDE = { de: ["Runde", "Runden"], tr: "tur" } as const;

/** Weekdays, 0 Montag .. 6 Sonntag, spelled out for KI-tty's lines. */
export const WD_DE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"] as const; // NEW
export const WD_TR = ["pazartesi", "salı", "çarşamba", "perşembe", "cuma", "cumartesi", "pazar"] as const; // NEW
export const WD_CAP_TR = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"] as const; // NEW
/** The dative: "perşembeye". */
export const WD_DAT_TR = ["pazartesiye", "salıya", "çarşambaya", "perşembeye", "cumaya", "cumartesiye", "pazara"] as const; // NEW

/** Months, 1 Januar .. 12 Dezember (index 0 unused). */
export const M_DE = ["", "Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"] as const; // NEW
export const AY_LOW = ["", "ocak", "şubat", "mart", "nisan", "mayıs", "haziran", "temmuz", "ağustos", "eylül", "ekim", "kasım", "aralık"] as const; // NEW
export const AY_CAP = ["", "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"] as const; // NEW
/** The ablative with its apostrophe: "Aralık'tan". */
export const AY_ABL = ["", "Ocak'tan", "Şubat'tan", "Mart'tan", "Nisan'dan", "Mayıs'tan", "Haziran'dan", "Temmuz'dan", "Ağustos'tan", "Eylül'den", "Ekim'den", "Kasım'dan", "Aralık'tan"] as const; // NEW

const w7 = (d: number) => ((d % 7) + 7) % 7;

export const T = {
  title: { de: "Kalendersprünge", tr: "Takvimde zıplamalar" }, // NEW
  intro: {
    de: "Miau! Das ist ein Blatt vom Kalender: der Dezember. Jede Spalte ist ein Wochentag. Heute springen wir durch den Dezember.",
    tr: "Miyav! Bu bir takvim yaprağı: aralık ayı. Her sütun haftanın bir günü. Bugün aralık ayında zıplıyoruz.",
  }, // NEW
  helpIntro: { de: "Heute springen wir im Kalender von Tag zu Tag. Klick auf Los geht's.", tr: "Bugün takvimde günden güne zıplıyoruz. Hadi başlayalım'a tıkla." }, // NEW

  // Hop: day by day to Oma.
  hopDo: {
    de: "Die Sonne zeigt heute: Donnerstag, der 3. Dezember. Oma kommt in 7 Tagen. Tipp auf den nächsten Tag, dann hüpft die Pfote hin.", // num-ok: fixed 7
    tr: "Güneş bugünü gösteriyor: 3 Aralık Perşembe. Babaanne 7 gün sonra geliyor. Bir sonraki güne dokun, pati oraya zıplasın.",
  }, // NEW
  hintHop: { de: "Tipp auf den Tag gleich nach der Pfote.", tr: "Patiden hemen sonraki güne dokun." }, // NEW
  helpHop: {
    de: "Die Pfote steht auf heute, dem 3. Dezember. Tipp auf den Tag gleich danach, dann hüpft sie einen Tag weiter. So hüpfst du 7 Tage bis zu Oma.", // num-ok: fixed 7
    tr: "Pati bugünde, 3 Aralık'ta duruyor. Hemen sonraki güne dokun, pati bir gün ileri zıplar. Böylece babaanneye kadar 7 gün zıplarsın.",
  }, // NEW
  hopOneByOne: { de: "Ein Tag nach dem anderen: Tipp auf den Tag gleich nach der Pfote.", tr: "Günler birer birer: Patiden hemen sonraki güne dokun." }, // NEW
  hopWrap: { de: "Nach Sonntag kommt Montag: Die Pfote springt in die nächste Reihe, ganz nach links.", tr: "Pazardan sonra pazartesi gelir: Pati alt sıranın en soluna geçer." }, // NEW
  hopDone: { de: "7 Tage! Oma kommt am Donnerstag, dem 10. Dezember.", tr: "7 gün! Babaanne 10 Aralık Perşembe geliyor." }, // NEW num-ok: fixed 7
  hintNext: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
  helpNext: { de: "Das hast du geschafft. Klick unten auf Weiter.", tr: "Bunu başardın. Aşağıda Devam'a tıkla." }, // NEW

  // Week: a guess, then the column.
  weekAsk: {
    de: "7 Tage nach Omas Besuch geht Papa mit dir Schlittschuh laufen. Wo landet die Pfote dann? Tipp auf den Tag, den du vermutest.", // num-ok: fixed 7
    tr: "Babaannenin gelişinden 7 gün sonra baban seni buz patenine götürüyor. Pati o zaman nereye konar? Aklındaki güne dokun.",
  }, // NEW
  hintWeek: { de: "Tipp auf deinen Eislauftag.", tr: "Paten gününe dokun." }, // NEW
  helpWeek: {
    de: "Die Pfote steht bei Oma, auf dem 10. Dezember. Papa kommt 7 Tage später. Tipp auf den Tag, an dem die Pfote landet. Raten ist erlaubt.", // num-ok: fixed 7
    tr: "Pati babaannede, 10 Aralık'ta. Baban 7 gün sonra geliyor. Patiyi göreceğini düşündüğün güne dokun. Tahmin etmek serbest.",
  }, // NEW
  weekRight: { de: "Genau, der 17. Dezember! Wieder Donnerstag.", tr: "Evet, 17 Aralık! Yine perşembe." }, // NEW
  weekCount: { de: "Hüpfen wir zusammen, Tag für Tag.", tr: "Birlikte zıplayalım, gün gün." }, // NEW
  weekLanded: { de: "Der 17. Dezember, wieder Donnerstag.", tr: "17 Aralık, yine perşembe." }, // NEW
  weekColumn: {
    de: "Alle Donnerstage stehen in einer Spalte. 7 Tage sind eine Woche: genau eine Reihe nach unten.", // num-ok: fixed 7
    tr: "Bütün perşembeler aynı sütunda. 7 gün bir hafta eder: tam bir sıra aşağı.",
  }, // NEW

  // Ten: Woche and 1 Tag.
  tenDo: {
    de: "Opa kommt in 10 Tagen. Mit Woche springt die Pfote 7 Tage auf einmal, mit 1 Tag einen Tag. Füll die 10 Perlen.", // num-ok: fixed numbers
    tr: "Deden 10 gün sonra geliyor. Hafta ile pati 7 gün birden atlar, 1 gün ile tek gün. 10 boncuğu doldur.",
  }, // NEW
  btnWeek: { de: "Woche (7 Tage)", tr: "Hafta (7 gün)" }, // NEW num-ok: fixed 7
  btnDay: { de: "1 Tag", tr: "1 gün" }, // NEW num-ok: fixed 1, singular written
  wheelName: { de: "Wochenrad", tr: "Hafta çarkı" }, // NEW
  hintFill: { de: "Klick auf Woche oder 1 Tag, bis alle Perlen voll sind.", tr: "Bütün boncuklar dolana kadar Hafta ya da 1 gün düğmesine tıkla." }, // NEW
  helpFill: {
    de: "Oben sind leere Perlen, eine für jeden Tag. Woche füllt 7 Perlen auf einmal, 1 Tag füllt eine. Die Pfote und das Rad gehen mit.", // num-ok: fixed 7
    tr: "Yukarıda boş boncuklar var, her gün için bir tane. Hafta 7 boncuğu birden, 1 gün tek boncuğu doldurur. Pati ve çark da birlikte ilerler.",
  }, // NEW
  /** Practice: the beads fill, the wheel waits for the rounds. */
  helpFillBeads: {
    de: "Oben sind leere Perlen, eine für jeden Tag. Woche füllt 7 Perlen auf einmal, 1 Tag füllt eine. Danach dreht das Rad.", // num-ok: fixed 7
    tr: "Yukarıda boş boncuklar var, her gün için bir tane. Hafta 7 boncuğu birden, 1 gün tek boncuğu doldurur. Sonra çark döner.",
  }, // NEW
  tenWeek: { de: "Eine Woche: gerade nach unten. Und das Wochenrad dreht eine ganze Runde.", tr: "Bir hafta: dümdüz aşağı. Hafta çarkı da tam bir tur döner." }, // NEW
  noWeek: (left: number): Bi => ({
    de: `Für eine Woche braucht es 7 Perlen. Frei ${sein(left)} noch ${left}: Nimm 1 Tag.`, // num-ok: sein(left) agrees with left
    tr: `Bir hafta için 7 boncuk gerekir. ${left} boncuk boş kaldı: 1 gün düğmesine tıkla.`,
  }), // NEW
  dayEarly: { de: "Das geht. Schneller geht es mit Woche: 7 Tage auf einmal.", tr: "Olur. Hafta ile daha hızlı: 7 gün birden." }, // NEW num-ok: fixed 7
  tenDone: { de: "Sonntag, der 13. Dezember! 1 Woche und 3 Tage.", tr: "13 Aralık Pazar! 1 hafta ve 3 gün." }, // NEW num-ok: fixed numbers, 1 Woche written

  // Claim: KI-tty wrong on purpose.
  claim: {
    de: "Am Dienstag, dem 1. Dezember, habe ich Katzengras gesät. In 30 Tagen ist es gross. 30 Tage sind ein Monat, und ein Monat später ist immer der gleiche Wochentag. Also wieder Dienstag!", // num-ok: fixed 30
    tr: "1 Aralık Salı günü kedi çimi ektim. 30 gün sonra boy atmış olacak. 30 gün bir ay eder, bir ay sonra da hep haftanın aynı günü gelir. Yani yine salı!",
  }, // NEW
  claimAsk: { de: "Hab ich recht?", tr: "Haklı mıyım?" }, // NEW
  btnAgree: { de: "Stimmt", tr: "Doğru" }, // NEW
  btnCheck: { de: "Ich prüfe es", tr: "Kontrol edeyim" }, // NEW
  hintJudge: { de: "Klick auf deine Antwort.", tr: "Cevabına tıkla." }, // NEW
  helpJudge: {
    de: "Ich sage: 30 Tage nach Dienstag, dem 1. Dezember, ist wieder Dienstag. Klick auf Stimmt oder auf Ich prüfe es.", // num-ok: fixed 30
    tr: "Bence 1 Aralık Salı'dan 30 gün sonra yine salı. Doğru'ya ya da Kontrol edeyim'e tıkla.",
  }, // NEW
  agreeGentle: { de: "Prüfen wir es trotzdem, mit Woche und 1 Tag.", tr: "Yine de Hafta ve 1 gün ile kontrol edelim." }, // NEW
  checkGo: { de: "Gut, prüf es! Füll die 30 Perlen.", tr: "Tamam, kontrol et! 30 boncuğu doldur." }, // NEW num-ok: fixed 30
  claimLand: { de: "Donnerstag, der 31. Dezember! Da habe ich mich vertan.", tr: "31 Aralık Perşembe! Yanılmışım." }, // NEW
  claimSplit: { de: "30 Tage sind 4 Wochen und 2 Tage.", tr: "30 gün, 4 hafta ve 2 gün eder." }, // NEW num-ok: fixed

  // Why.
  whyAsk: { de: "Warum ist der 31. Dezember ein Donnerstag?", tr: "31 Aralık neden perşembe?" }, // NEW
  whyRight: { de: "4 Wochen führen zurück zum Dienstag, 2 Tage weiter zum Donnerstag.", tr: "4 hafta salıya geri götürür, 2 gün de perşembeye." }, // NEW
  // The wrong cards carry numbers and about the same length, so the right one is found by its reason, not its form.
  whyMonth: { de: "30 Tage sind ein Monat, und ein Monat später ist immer Donnerstag.", tr: "30 gün bir ay eder, bir ay sonra hep perşembe olur." }, // NEW num-ok: fixed 30
  whyLast: {
    de: "Der 31. ist der letzte Tag, und der letzte Tag im Monat ist immer ein Donnerstag.",
    tr: "Ayın 31'i son gündür, ayın son günü de hep perşembedir.",
  }, // NEW
  whyMonthLine: {
    de: "Schau aufs Wochenrad: 30 Tage sind 4 Runden und 2 Schritte. Von jedem Tag aus geht es 2 Schritte weiter.", // num-ok: fixed
    tr: "Hafta çarkına bak: 30 gün 4 tur ve 2 adım eder. Hangi günden başlarsan başla, 2 adım ilerlersin.",
  }, // NEW
  whyLastLine: {
    de: "Der letzte Tag wechselt von Monat zu Monat. Hier führen 4 Wochen zum Dienstag und 2 Tage zum Donnerstag.",
    tr: "Ayın son günü aydan aya değişir. Burada 4 hafta salıya, 2 gün perşembeye götürür.",
  }, // NEW
  whyDone: { de: "Genau! Die Wochen bringen dich zum gleichen Tag zurück. Nur der Rest schiebt weiter.", tr: "Aynen! Haftalar seni aynı güne geri getirir. Sadece kalan günler ileri iter." }, // NEW
  helpWhy: {
    de: "Drei Karten sagen, warum der 31. Dezember ein Donnerstag ist. Lies sie und klick auf die Karte, die für dich passt.",
    tr: "Üç kart 31 Aralık'ın neden perşembe olduğunu söylüyor. Oku ve sana uyan karta tıkla.",
  }, // NEW

  // Idea.
  idea: {
    de: "Der Trick: Teil den Sprung in ganze Wochen und einen Rest. Die Wochen drehen das Rad rundherum. Nur der Rest zählt.",
    tr: "Püf noktası: Atlamayı tam haftalara ve kalana ayır. Haftalar çarkı tam tur döndürür. Sadece kalan sayılır.",
  }, // NEW
  ideaClock: {
    de: "Wie bei der Uhr: Nach 12 Stunden steht der kleine Zeiger, der Stundenzeiger, wieder am gleichen Ort.", // num-ok: fixed 12
    tr: "Saatte de öyle: 12 saat sonra akrep yine aynı yerde durur.",
  }, // NEW
  ideaUse: {
    de: "So weisst du schnell, an welchem Tag ein Fest ist, auch in vielen Tagen.",
    tr: "Böylece bir kutlamanın hangi güne denk geldiğini, günler sonrası için bile hemen bilirsin.",
  }, // NEW
  btnExamples: { de: "Beispiele", tr: "Örnekler" }, // NEW
  hintIdea: { de: "Klick auf Beispiele oder Jetzt üben.", tr: "Örnekler'e ya da Şimdi dene'ye tıkla." }, // NEW
  helpIdea: { de: "Das ist der Trick: ganze Wochen und ein Rest. Klick auf Beispiele oder auf Jetzt üben.", tr: "Püf noktası bu: tam haftalar ve kalan. Örnekler'e ya da Şimdi dene'ye tıkla." }, // NEW

  // Examples.
  exOpa: { de: "Heute ist Donnerstag. Opa kommt in 15 Tagen: 2 Wochen und 1 Tag. Tipp aufs Rad: Welcher Tag ist das?", tr: "Bugün perşembe. Deden 15 gün sonra geliyor: 2 hafta ve 1 gün. Çarka dokun: Hangi gün?" }, // NEW num-ok: fixed
  exMama: { de: "Heute ist Mittwoch. Mamas Ferien beginnen in 21 Tagen: genau 3 Wochen. Welcher Tag ist das?", tr: "Bugün çarşamba. Annenin tatili 21 gün sonra başlıyor: tam 3 hafta. Hangi gün?" }, // NEW num-ok: fixed
  exPapa: {
    de: "Heute ist Samstag. Papa kommt in 10 Tagen von der Reise zurück: 1 Woche und 3 Tage. Welcher Tag ist das?", // num-ok: fixed
    tr: "Bugün cumartesi. Baban 10 gün sonra yolculuktan dönüyor: 1 hafta ve 3 gün. Hangi gün?",
  }, // NEW
  hintEx: { de: "Tipp auf einen Tag im Wochenrad.", tr: "Hafta çarkında bir güne dokun." }, // NEW
  helpEx: {
    de: "Die Pfote am Rad zeigt auf heute. Die ganzen Wochen drehen sie rundherum zum gleichen Tag. Geh dann den Rest weiter und tipp auf diesen Tag.",
    tr: "Çarktaki pati bugünü gösteriyor. Tam haftalar onu döndürüp aynı güne getirir. Sonra kalan kadar ilerle ve o güne dokun.",
  }, // NEW
  exRight: (d: number): Bi => ({ de: `Ja, ${WD_DE[w7(d)]}!`, tr: `Evet, ${WD_TR[w7(d)]}!` }), // NEW
  exMissStart: (s: number, r: number): Bi => ({
    de: `Die Wochen führen zurück zum ${WD_DE[w7(s)]}. Dann noch ${count(r, TAG_N).de} weiter.`, // num-ok: count() agrees with r
    tr: `Haftalar ${WD_DAT_TR[w7(s)]} geri götürür. Sonra ${r} gün daha ileri.`,
  }), // NEW
  exMissToday: (s: number): Bi => ({
    de: `Heute ist der Start. Der erste Schritt geht auf morgen, auf ${WD_DE[w7(s + 1)]}.`,
    tr: `Bugün başlangıç. İlk adım yarına, ${WD_DAT_TR[w7(s + 1)]} gider.`,
  }), // NEW
  exMissZero: (j: number, w: number): Bi => ({
    de: `${j} Tage sind genau ${count(w, WOCHE).de}. Der Rest ist 0: Das Rad dreht nur ganze Runden.`, // num-ok: j is 14 or more
    tr: `${j} gün tam ${w} hafta eder. Kalan 0: Çark sadece tam turlar döner.`,
  }), // NEW
  exMissCount: (r: number): Bi => ({ de: `Zählen wir den Rest auf dem Rad: ${count(r, TAG_N).de}.`, tr: `Kalanı çarkta sayalım: ${r} gün.` }), // NEW
  btnMore: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  helpExDone: { de: "Klick auf Noch ein Beispiel oder auf Jetzt üben.", tr: "Bir örnek daha'ya ya da Şimdi dene'ye tıkla." }, // NEW
  exLast: { de: "Klick auf Jetzt üben.", tr: "Şimdi dene'ye tıkla." }, // NEW
  toIdea: { de: "Zurück zum Trick", tr: "Püf noktasına dön" }, // NEW
  exPrev: { de: "Voriges Beispiel", tr: "Önceki örnek" }, // NEW

  // Practice.
  pScene: (s: number, j: number): Bi => ({
    de: `Heute ist ${WD_DE[w7(s)]}. Welcher Tag ist in ${j} Tagen? Füll zuerst die Perlen.`, // num-ok: j is 8 or more
    tr: `Bugün ${WD_TR[w7(s)]}. ${j} gün sonra hangi gün? Önce boncukları doldur.`,
  }), // NEW
  pRounds: (w: number, r: number): Bi => ({
    de: `${count(w, WOCHE).de} und ${count(r, TAG_N).de}. Das Rad dreht ${count(w, RUNDE).de}.`,
    tr: `${w} hafta ve ${r} gün. Çark ${w} tam tur döner.`,
  }), // NEW
  pRoundsZero: (w: number): Bi => ({
    de: `Genau ${count(w, WOCHE).de}. Das Rad dreht ${count(w, RUNDE).de}. Tipp auf den Tag.`,
    tr: `Tam ${w} hafta. Çark ${w} tam tur döner. Güne dokun.`,
  }), // NEW
  pTap: { de: "Jetzt der Rest: Tipp auf den Tag.", tr: "Şimdi kalan: Güne dokun." }, // NEW
  pNext: { de: "Klick auf Nochmal für einen neuen Sprung.", tr: "Yeni bir atlama için Bir daha'ya tıkla." }, // NEW
  /** Practice: her own split had fewer weeks; the beads regroup into 7-blocks before the rounds. */
  pRegroup: { de: "Je 7 Perlen sind eine Woche.", tr: "Her 7 boncuk bir hafta eder." }, // NEW num-ok: fixed 7
  /** Practice, after a counting miss: she steps the rest herself. */
  helpStep: {
    de: "Die Pfote am Rad steht dort, wohin die ganzen Wochen führen. Tipp auf den Tag gleich nach der Pfote, dann geht sie einen Schritt weiter. So zählst du den Rest.",
    tr: "Çarktaki pati, tam haftaların getirdiği günde. Patiden hemen sonraki güne dokun, pati bir adım ilerler. Böylece kalanı sayarsın.",
  }, // NEW
  pSeam: (m: number, d0: number, s: number, j: number, L: number): Bi => ({
    de: `Heute ist ${WD_DE[w7(s)]}, der ${d0}. ${M_DE[m]}. Der ${M_DE[m]} hat ${L} Tage. Welcher Tag ist in ${j} Tagen? Füll zuerst die Perlen.`, // num-ok: L is 30 or 31, j 7 or more
    tr: `Bugün ${d0} ${AY_CAP[m]} ${WD_CAP_TR[w7(s)]}. ${AY_CAP[m]} ${L} gün çeker. ${j} gün sonra hangi gün? Önce boncukları doldur.`,
  }), // NEW
  pDateAsk: (next: number): Bi => ({ de: `Und welches Datum im ${M_DE[next]}? Tipp auf die Zahl.`, tr: `Peki ${AY_LOW[next]} ayının kaçı? Sayıya dokun.` }), // NEW
  pDateNoWrap: (m: number, L: number, next: number): Bi => ({
    de: `Nach dem ${L}. ${M_DE[m]} kommt der 1. ${M_DE[next]}. Zähl ab dort weiter.`,
    tr: `${L} ${AY_ABL[m]} sonra 1 ${AY_CAP[next]} gelir. Oradan saymaya devam et.`,
  }), // NEW
  pDateCount: { de: "Zählen wir die Tage nach der Grenze.", tr: "Sınırdan sonraki günleri sayalım." }, // NEW
  pDateRight: (next: number, t: number, d: number): Bi => ({ de: `Ja: ${WD_DE[w7(d)]}, der ${t}. ${M_DE[next]}.`, tr: `Evet: ${t} ${AY_CAP[next]} ${WD_CAP_TR[w7(d)]}.` }), // NEW
  hintPDate: { de: "Tipp auf das Datum.", tr: "Tarihe dokun." }, // NEW
  helpPDate: {
    de: "Der Monat ist zu Ende, die Pfote ist im nächsten Monat. Dort fängt es wieder mit 1 an. Zähl die Felder nach der Grenze und tipp auf die Zahl.",
    tr: "Ay bitti, pati bir sonraki ayda. Orada sayılar yine 1'den başlar. Sınırdan sonraki kutuları say ve sayıya dokun.",
  }, // NEW

  // Shown on the boards and read by screen readers (KI-tty does not say these).
  sheet: { de: "Kalenderblatt Dezember 2026", tr: "Takvim yaprağı Aralık 2026" }, // NEW
  day: (d: number): Bi => ({ de: `${d}. Dezember`, tr: `${d} Aralık` }), // NEW
  emptyCell: { de: "Leeres Feld", tr: "Boş kutu" }, // NEW
  paw: { de: "Pfote", tr: "Pati" }, // NEW
  pot: { de: "Katzengras am 31. Dezember", tr: "31 Aralık'ta kedi çimi" }, // NEW
  today: (wd: Bi): Bi => ({ de: `Heute: ${wd.de}`, tr: `Bugün: ${wd.tr}` }), // NEW
  chipDay: (wd: Bi, d: number): Bi => ({ de: `${wd.de} ${d}.`, tr: `${d} ${wd.tr}` }), // NEW
  beads: { de: "Perlen, eine für jeden Tag", tr: "Boncuklar, her gün için bir tane" }, // NEW
  clock: { de: "Uhr: In 12 Stunden dreht der kleine Zeiger eine Runde.", tr: "Saat: 12 saatte akrep bir tur döner." }, // NEW num-ok: fixed 12
  twelve: { de: "12 Stunden", tr: "12 saat" }, // NEW num-ok: fixed 12
  strip: (m: number, next: number): Bi => ({ de: `Kalender: Ende ${M_DE[m]}, Anfang ${M_DE[next]}`, tr: `Takvim: ${AY_LOW[m]} sonu, ${AY_LOW[next]} başı` }), // NEW
  flag: (next: number): Bi => ({ de: `Hier beginnt der ${M_DE[next]}`, tr: `Burada ${AY_LOW[next]} başlıyor` }), // NEW
  datePick: { de: "Dein Datum", tr: "Senin tarihin" }, // NEW
} as const;
