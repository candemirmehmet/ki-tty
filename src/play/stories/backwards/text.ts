// Story: backwards. Start at the end, undo the last step first, each step with its opposite; then plan
// when to get up. Every line is a NEW draft for the owner (ADR-0015). Turkish word choices to check with
// the family: "kurabiye" for Guetzli, "yemek kutusu" for Znünibox, "fırın tepsisi", the time phrases.
import { WHO_NAME } from "../../kit/index.ts";
import type { Bi, Who } from "../../kit/index.ts";
import { count, sein, trCase } from "../../kit/numbers.ts";
import type { Ev, Op, SetId } from "./chain.ts";
import { disp, timeDe, timeTr } from "./time.ts";

/** Turkish family words are common nouns: lower case inside a sentence. */
const low = (who: Who) => WHO_NAME[who].tr.toLocaleLowerCase("tr");

const CARD_DE: Readonly<Record<Who, string>> = { papa: "Papas Karte", mama: "Mamas Karte", dede: "Opas Karte", babaanne: "Omas Karte" };
const CARD_DAT_TR: Readonly<Record<Who, string>> = {
  papa: "babanın kartına",
  mama: "annenin kartına",
  dede: "dedenin kartına",
  babaanne: "babaannenin kartına",
};

export interface Noun {
  readonly de: readonly [single: string, many: string];
  readonly tr: string;
}

/** The container a setting walks back with, in the forms the lines need. */
export interface Tok {
  readonly de: { readonly word: string; readonly nom: string; readonly acc: string; readonly dat: string };
  /** acc starts a sentence, so it is capitalised. */
  readonly tr: { readonly nom: string; readonly acc: string; readonly gen: string };
}

/** One practice setting: where the things are, what they are, and how each event is told. */
export interface SetText {
  readonly name: Bi;
  readonly at: Bi;
  readonly tok: Tok;
  readonly noun: Noun;
  readonly take: (who: Who, n: number) => Bi;
  readonly add: (who: Who, n: number) => Bi;
  readonly double: Bi;
}

const GUETZLI: Noun = { de: ["Guetzli", "Guetzli"], tr: "kurabiye" };
const FRANKEN: Noun = { de: ["Franken", "Franken"], tr: "lira" };
const MURMEL: Noun = { de: ["Murmel", "Murmeln"], tr: "bilye" };
const APFEL: Noun = { de: ["Apfel", "Äpfel"], tr: "elma" };

export const SETS: readonly SetText[] = [
  {
    name: { de: "Omas Guetzlidose", tr: "Babaannenin kurabiye kutusu" }, // NEW
    at: { de: "in der Dose", tr: "kutuda" }, // NEW
    tok: { de: { word: "Dose", nom: "die Dose", acc: "die Dose", dat: "der Dose" }, tr: { nom: "kutu", acc: "Kutuyu", gen: "kutunun" } }, // NEW
    noun: GUETZLI,
    take: (who, n) => ({ de: `hat ${WHO_NAME[who].de} ${count(n, GUETZLI).de} genommen`, tr: `${low(who)} ${count(n, GUETZLI).tr} aldı` }), // NEW
    add: (who, n) => ({
      de: `hat ${WHO_NAME[who].de} ${count(n, GUETZLI).de} gebacken und dazugelegt`,
      tr: `${low(who)} ${count(n, GUETZLI).tr} pişirip ekledi`,
    }), // NEW
    double: { de: "hat Oma noch einmal so viele gebacken und dazugelegt", tr: "babaanne bir o kadar daha pişirip ekledi" }, // NEW
  },
  {
    name: { de: "Mamas Geldbeutel", tr: "Annenin cüzdanı" }, // NEW
    at: { de: "im Geldbeutel", tr: "cüzdanda" }, // NEW
    tok: {
      de: { word: "Geldbeutel", nom: "der Geldbeutel", acc: "den Geldbeutel", dat: "dem Geldbeutel" },
      tr: { nom: "cüzdan", acc: "Cüzdanı", gen: "cüzdanın" },
    }, // NEW
    noun: FRANKEN,
    take: (_who, n) => ({ de: `hat Mama für ${count(n, FRANKEN).de} eingekauft`, tr: `anne ${n} liralık alışveriş yaptı` }), // NEW num-ok: Turkish takes no plural after a number
    add: (who, n) => ({ de: `hat ${WHO_NAME[who].de} Mama ${count(n, FRANKEN).de} geschenkt`, tr: `${low(who)} anneye ${count(n, FRANKEN).tr} verdi` }), // NEW
    double: { de: "hat Opa noch einmal so viel dazugelegt", tr: "dede bir o kadar daha koydu" }, // NEW
  },
  {
    name: { de: "Opas Murmelsäckli", tr: "Dedenin bilye torbası" }, // NEW
    at: { de: "im Säckli", tr: "torbada" }, // NEW
    tok: { de: { word: "Säckli", nom: "das Säckli", acc: "das Säckli", dat: "dem Säckli" }, tr: { nom: "torba", acc: "Torbayı", gen: "torbanın" } }, // NEW
    noun: MURMEL,
    take: (who, n) => ({ de: `hat ${WHO_NAME[who].de} ${count(n, MURMEL).de} herausgenommen`, tr: `${low(who)} torbadan ${count(n, MURMEL).tr} aldı` }), // NEW
    add: (who, n) => ({ de: `hat ${WHO_NAME[who].de} ${count(n, MURMEL).de} hineingelegt`, tr: `${low(who)} torbaya ${count(n, MURMEL).tr} koydu` }), // NEW
    double: { de: "hat Opa noch einmal so viele hineingelegt", tr: "dede bir o kadar daha koydu" }, // NEW
  },
  {
    name: { de: "Papas Apfelkorb", tr: "Babanın elma sepeti" }, // NEW
    at: { de: "im Korb", tr: "sepette" }, // NEW
    tok: { de: { word: "Korb", nom: "der Korb", acc: "den Korb", dat: "dem Korb" }, tr: { nom: "sepet", acc: "Sepeti", gen: "sepetin" } }, // NEW
    noun: APFEL,
    take: (who, n) => ({ de: `hat ${WHO_NAME[who].de} ${count(n, APFEL).de} genommen`, tr: `${low(who)} ${count(n, APFEL).tr} aldı` }), // NEW
    add: (who, n) => ({ de: `hat ${WHO_NAME[who].de} ${count(n, APFEL).de} gepflückt und dazugelegt`, tr: `${low(who)} ${count(n, APFEL).tr} toplayıp ekledi` }), // NEW
    double: { de: "hat Oma noch einmal so viele gepflückt", tr: "babaanne bir o kadar daha topladı" }, // NEW
  },
];

const evText = (set: SetId, ev: Ev): Bi => (ev.op === "double" ? SETS[set].double : SETS[set][ev.op](ev.who, ev.n));

export const T = {
  title: { de: "Die Guetzlidose rückwärts", tr: "Kurabiye kutusu geriye doğru" }, // NEW
  intro: {
    de: "Miau! Bei Oma riecht es nach Guetzli. Heute lösen wir ein Rätsel mit ihrer Guetzlidose.",
    tr: "Miyav! Babaannenin evi kurabiye kokuyor. Bugün onun kurabiye kutusuyla bir bilmece çözüyoruz.",
  }, // NEW
  helpIntro: {
    de: "Heute geht es um Omas Guetzlidose. Klick auf Los geht's, dann fangen wir an.",
    tr: "Bugün babaannenin kurabiye kutusuyla oynuyoruz. Hadi başlayalım'a tıkla, sonra başlıyoruz.",
  }, // NEW
  scene: {
    de: "Am Abend sind 14 Guetzli in der Dose. Heute hat Papa 5 für die Arbeit genommen. Dann hat Oma 10 gebacken und dazugelegt. Dann hat Mama 3 zum Tee genommen.",
    tr: "Akşam kutuda 14 kurabiye var. Bugün baba işe götürmek için 5 tane aldı. Sonra babaanne 10 tane pişirip kutuya ekledi. Sonra anne çayın yanına 3 tane aldı.",
  }, // NEW
  guessAsk: {
    de: "Wie viele Guetzli waren am Morgen in der Dose? Rate mal: Klick unten auf eine Zahl. Dann spielen wir den Tag vorwärts.",
    tr: "Sabah kutuda kaç kurabiye vardı? Bir tahmin et: Aşağıda bir sayıya tıkla. Sonra günü ileri doğru oynatırız.",
  }, // NEW
  hintGuess: { de: "Klick auf eine Zahl für den Morgen.", tr: "Sabah için bir sayıya tıkla." }, // NEW
  helpGuess: {
    de: "Links steht die Morgendose mit dem Fragezeichen, rechts die Abenddose mit 14. Rate, wie viele am Morgen drin waren: Klick unten auf eine Zahl.",
    tr: "Solda soru işaretli sabah kutusu, sağda içinde 14 kurabiye olan akşam kutusu var. Sabah içinde kaç tane olduğunu tahmin et: Aşağıda bir sayıya tıkla.",
  }, // NEW
  replay: (s: number, a: number, b: number, c: number): Bi => ({
    de: `${s} am Morgen. Papa nimmt 5: ${a}. Oma legt 10 dazu: ${b}. Mama nimmt 3: ${c}.`,
    tr: `Sabah ${s}. Baba 5 alıyor: ${a}. Babaanne 10 ekliyor: ${b}. Anne 3 alıyor: ${c}.`,
  }), // NEW
  tooMany: (n: number): Bi => ({ de: `Am Abend wären es ${n}. In der Dose sind aber 14: zu viele.`, tr: `Akşam ${n} olurdu. Kutuda ise 14 var: Bu fazla.` }), // NEW num-ok: n is 17 or more
  tooFew: (n: number): Bi => ({ de: `Am Abend wären es ${n}. In der Dose sind aber 14: zu wenige.`, tr: `Akşam ${n} olurdu. Kutuda ise 14 var: Bu az.` }), // NEW num-ok: n is 11 or 12
  kittyBtn: { de: "KI-tty probiert", tr: "KI-tty denesin" }, // NEW
  hintKittyTry: { de: "Klick auf KI-tty probiert.", tr: "KI-tty denesin'e tıkla." }, // NEW
  helpKittyTry: {
    de: "Du hast geraten, und der Tag ist vorwärts gelaufen. Jetzt rate ich auch einmal. Klick auf KI-tty probiert.",
    tr: "Sen tahmin ettin ve gün ileri doğru oynadı. Şimdi ben de bir tahmin edeyim. KI-tty denesin'e tıkla.",
  }, // NEW
  kittyTry: (n: number): Bi => ({ de: `Ich probiere auch eine Zahl: ${n}. Schau zu!`, tr: `Ben de bir sayı deneyeyim: ${n}. İzle!` }), // NEW
  slow: {
    de: "Raten, den ganzen Tag nachspielen, wieder raten: Das dauert! Den Abend kennen wir doch genau: 14. Gehen wir den Tag rückwärts.",
    tr: "Tahmin et, bütün günü baştan oynat, yine tahmin et: Bu uzun sürüyor! Akşamı zaten tam biliyoruz: 14. Günü sondan başa doğru takip edelim.",
  }, // NEW
  walkGo: {
    de: "Zieh die Abenddose einen Platz zurück, auf Mamas Karte. Oder klick zuerst die Dose an und dann Mamas Karte.",
    tr: "Akşam kutusunu bir yer geriye, annenin kartının üstüne sürükle. Ya da önce kutuya, sonra annenin kartına tıkla.",
  }, // NEW
  hintWalkTo: (who: Who): Bi => ({ de: `Zieh die Dose auf ${CARD_DE[who]}.`, tr: `Kutuyu ${CARD_DAT_TR[who]} sürükle.` }), // NEW
  helpWalk: {
    de: "Die Abenddose mit 14 steht ganz rechts. Rückwärts kommt zuerst die letzte Karte vom Tag: Mama. Zieh die Dose auf Mamas Karte.",
    tr: "İçinde 14 kurabiye olan akşam kutusu en sağda. Geriye giderken önce günün son kartı gelir: anne. Kutuyu annenin kartına sürükle.",
  }, // NEW
  walkOrder: (who: Who, set: SetId = 0): Bi => {
    const t = SETS[set].tok;
    return {
      de: `Rückwärts kommt zuerst die Karte gleich links neben ${t.de.dat}: ${WHO_NAME[who].de}. Zieh ${t.de.acc} dorthin.`,
      tr: `Geriye giderken önce ${t.tr.gen} hemen solundaki kart gelir: ${low(who)}. ${t.tr.acc} oraya sürükle.`,
    };
  }, // NEW
  claim: {
    de: "Mamas Karte dreht sich um: ihr Teller mit 3 Guetzli. Ich weiss es! Mama hat 3 genommen, also nehmen wir 3 weg.",
    tr: "Annenin kartı dönüyor: üstünde 3 kurabiye olan tabağı. Ben biliyorum! Anne 3 tane aldı, o zaman biz de 3 tane çıkarırız.",
  }, // NEW
  tryMama: {
    de: "Was machst du mit den 3 Guetzli? Zieh sie vom Teller in die Dose. Oder zieh 3 aus der Dose auf den Teller.",
    tr: "Bu 3 kurabiyeyle ne yaparsın? Onları tabaktan kutuya sürükle. Ya da kutudan 3 tanesini tabağa sürükle.",
  }, // NEW
  tryOma: {
    de: "Omas Karte dreht sich um: ihr Backblech. Zieh 10 Guetzli vom Blech in die Dose. Oder zieh 10 aus der Dose aufs Blech.",
    tr: "Babaannenin kartı dönüyor: fırın tepsisi. Tepsideki 10 kurabiyeyi kutuya sürükle. Ya da kutudan 10 tanesini tepsiye sürükle.",
  }, // NEW
  tryPapa: {
    de: "Papas Karte dreht sich um: seine Znünibox mit 5 Guetzli. Zieh 5 aus der Dose in die Znünibox. Oder zieh die 5 aus der Znünibox in die Dose.",
    tr: "Babanın kartı dönüyor: içinde 5 kurabiye olan yemek kutusu. Kurabiye kutusundan 5 tanesini yemek kutusuna sürükle. Ya da yemek kutusundaki 5 kurabiyeyi kurabiye kutusuna sürükle.",
  }, // NEW
  hintDir: { de: "Hinein oder heraus? Zieh eine Gruppe.", tr: "İçeri mi, dışarı mı? Bir grubu sürükle." }, // NEW
  helpDir: {
    de: "Unter der Karte liegen zwei Gruppen. Die eine kommt hinein, die andere kommt heraus. Zieh eine davon an ihren Platz, dann prüfen wir vorwärts.",
    tr: "Kartın altında iki grup var. Biri içeri girer, öbürü dışarı çıkar. Birini yerine sürükle, sonra ileri doğru kontrol ederiz.",
  }, // NEW
  mamaRight: {
    de: "17. Prüfen wir vorwärts: Mama nimmt 3 von 17, dann sind es 14. Das passt zum Abend!",
    tr: "17. İleri doğru kontrol edelim: Anne 17'den 3 tane alırsa 14 kalır. Akşamla uyuyor!",
  }, // NEW
  mamaWrong: {
    de: "11. Prüfen wir vorwärts: Mama nimmt 3 von 11, dann sind es 8. Am Abend waren aber 14. Probier die andere Richtung.",
    tr: "11. İleri doğru kontrol edelim: Anne 11'den 3 tane alırsa 8 kalır. Akşam ise 14 vardı. Öbür yönü dene.",
  }, // NEW
  omaRight: {
    de: "7. Vorwärts: Oma legt 10 dazu, 7 und 10 gibt 17. Passt! Jetzt Papas Karte: Zieh die Dose dorthin.",
    tr: "7. İleri doğru: Babaanne 10 ekliyor, 7 ile 10, 17 eder. Uyuyor! Şimdi babanın kartı: Kutuyu oraya sürükle.",
  }, // NEW
  omaWrong: {
    de: "27. Vorwärts: Oma legt 10 dazu, 27 und 10 gibt 37. Hier waren aber 17. Probier die andere Richtung.",
    tr: "27. İleri doğru: Babaanne 10 ekliyor, 27 ile 10, 37 eder. Burada ise 17 vardı. Öbür yönü dene.",
  }, // NEW
  papaRight: {
    de: "12. Vorwärts: Papa nimmt 5 von 12, dann sind es 7. Passt! Die Dose ist am Morgen angekommen.",
    tr: "12. İleri doğru: Baba 12'den 5 tane alırsa 7 kalır. Uyuyor! Kutu sabaha vardı.",
  }, // NEW
  papaWrong: {
    de: "2. Vorwärts: Papa will 5 nehmen, und in der Dose sind erst 2. Das sind zu wenige. Probier die andere Richtung.",
    tr: "2. İleri doğru: Baba 5 tane almak istiyor, kutuda ise sadece 2 tane var. Bu çok az. Öbür yönü dene.",
  }, // NEW
  claimAsk: {
    de: "Halt! Ich habe gesagt: Mama hat 3 genommen, also nehmen wir 3 weg. Stimmt mein Satz? Klick auf deine Antwort.",
    tr: "Dur! Ben şöyle dedim: Anne 3 tane aldı, o zaman biz de 3 tane çıkarırız. Sözüm doğru mu? Cevabına tıkla.",
  }, // NEW
  claimYes: { de: "Ja, 3 wegnehmen", tr: "Evet, 3 tane çıkar" }, // NEW
  claimNo: { de: "Nein, 3 zurück in die Dose", tr: "Hayır, 3 tane kutuya geri koy" }, // NEW
  hintClaim: { de: "Stimmt mein Satz? Klick auf deine Antwort.", tr: "Sözüm doğru mu? Cevabına tıkla." }, // NEW
  helpClaim: {
    de: "Ich sage: 3 wegnehmen. Du hast die Dose vorwärts geprüft. Entscheide du: Klick auf eine der zwei Antworten.",
    tr: "Ben 3 tane çıkar diyorum. Sen kutuyu ileri doğru kontrol ettin. Sen karar ver: İki cevaptan birine tıkla.",
  }, // NEW
  claimGentle: {
    de: "Schauen wir nach: 3 weg gibt 11. Vorwärts nimmt Mama 3 von 11, dann sind es 8. Am Abend waren aber 14. Zählen wir Mamas 3 zurück in die Dose.",
    tr: "Bakalım: 3 tane çıkarınca 11 olur. İleri doğru anne 11'den 3 tane alırsa 8 kalır. Akşam ise 14 vardı. Annenin 3 kurabiyesini kutuya geri sayalım.",
  }, // NEW
  whyAsk: {
    de: "Du hast recht! Und warum kommen Mamas 3 Guetzli zurück in die Dose?",
    tr: "Haklısın! Peki annenin 3 kurabiyesi neden kutuya geri dönüyor?",
  }, // NEW
  whyA: {
    de: "Rückwärts geht der Tag zurück: Was Mama genommen hat, kommt wieder in die Dose.",
    tr: "Geriye doğru gün geri sarılır: Annenin aldığı kurabiyeler kutuya geri döner.",
  }, // NEW
  whyB: { de: "Minus bleibt minus.", tr: "Eksi, eksi olarak kalır." }, // NEW
  whyC: { de: "3 ist klein, das ist egal.", tr: "3 küçük bir sayı, fark etmez." }, // NEW neg-ok: wrong reason card she must judge
  hintWhy: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru sebebe tıkla." }, // NEW
  helpWhy: {
    de: "Schau dir die drei Karten an. Denk an Mamas Teller und an die Dose. Klick auf die Karte mit dem Grund, der stimmt.",
    tr: "Üç karta bak. Annenin tabağını ve kutuyu düşün. Doğru sebebin yazdığı karta tıkla.",
  }, // NEW
  whyGentleB: {
    de: "Hmm, vorwärts war es minus: Mama hat 3 herausgenommen. Rückwärts machen wir das rückgängig. Zählen wir Mamas 3 zurück in die Dose.",
    tr: "Hmm, ileri doğru eksiydi: Anne 3 tane çıkardı. Geriye doğru bunu geri alıyoruz. Annenin 3 kurabiyesini kutuya geri sayalım.",
  }, // NEW
  whyGentleC: {
    de: "Jedes Guetzli zählt! Mit 3 weg gibt es am Abend 8, mit 3 zurück genau 14. Zählen wir Mamas 3 zurück in die Dose.",
    tr: "Her kurabiye önemli! 3 tane çıkarınca akşam 8 olur, 3 tane geri koyunca tam 14. Annenin 3 kurabiyesini kutuya geri sayalım.",
  }, // NEW
  whyOnce: { de: "Wähl noch einmal einen Grund.", tr: "Bir sebep daha seç." }, // NEW
  whyRight: {
    de: "Schnurr! Du hast recht, ich habe mich geirrt. Rückwärts kommt zurück, was genommen wurde.",
    tr: "Mır mır! Haklısın, yanılmışım. Geriye doğru giderken alınan geri gelir.",
  }, // NEW
  walkOn: { de: "Weiter rückwärts! Die Dose zeigt 17. Zieh sie auf Omas Karte.", tr: "Geriye doğru devam! Kutu 17 gösteriyor. Onu babaannenin kartına sürükle." }, // NEW
  helpWalk2: {
    de: "Die Dose wandert rückwärts durch den Tag, Karte für Karte. Zieh sie auf die nächste Karte links. Dort entscheidest du: hinein oder heraus.",
    tr: "Kutu gün boyunca kart kart geriye doğru gidiyor. Onu soldaki bir sonraki karta sürükle. Orada sen karar verirsin: içeri mi, dışarı mı?",
  }, // NEW
  checkGo: {
    de: "Am Morgen waren also 12 Guetzli in der Dose. Klick auf Vorwärts prüfen, dann spielt der Tag von vorne.",
    tr: "Demek ki sabah kutuda 12 kurabiye vardı. İleri doğru kontrol et'e tıkla, gün baştan oynasın.",
  }, // NEW
  checkBtn: { de: "Vorwärts prüfen", tr: "İleri doğru kontrol et" }, // NEW
  hintCheck: { de: "Klick auf Vorwärts prüfen.", tr: "İleri doğru kontrol et'e tıkla." }, // NEW
  helpCheck: {
    de: "Ganz links steht jetzt der Anfang vom Tag. Klick auf Vorwärts prüfen: Dann spielt der Tag von dort an, Schritt für Schritt.",
    tr: "En solda artık günün başlangıcı duruyor. İleri doğru kontrol et'e tıkla: Gün oradan başlayarak adım adım oynar.",
  }, // NEW
  saved: {
    de: "Genau 14, wie am Abend! Beim Raten haben wir den ganzen Tag zweimal nachgespielt, und zweimal kam eine andere Zahl heraus. Rückwärts hat ein einziger Weg gereicht, und die Zahl stimmt.",
    tr: "Tam 14, akşamki gibi! Tahmin ederken bütün günü iki kez baştan oynattık ve iki kez de başka bir sayı çıktı. Geriye doğru tek bir yol yetti ve sayı doğru çıktı.",
  }, // NEW
  hintNext: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
  idea: {
    de: "Das ist der Rückwärts-Trick: Kennst du das Ende und jeden Schritt, dann fang am Ende an. Mach den letzten Schritt zuerst rückgängig, jeden mit seinem Gegenteil: Was genommen wurde, kommt zurück. Was dazukam, kommt weg.",
    tr: "Geriye doğru numarası bu: Sonu ve her adımı biliyorsan sondan başla. Önce son adımı geri al, her adımı tersiyle: Alınan geri konur. Eklenen çıkarılır.",
  }, // NEW
  ideaNext: {
    de: "Und wofür ist das gut? Klick auf Weiter, dann planen wir einen Schulmorgen.",
    tr: "Peki bu ne işe yarar? Devam'a tıkla, bir okul sabahı planlayalım.",
  }, // NEW
  helpIdea: {
    de: "Du kennst jetzt den Trick: am Ende anfangen, jeden Schritt umdrehen. Klick auf Weiter, dann planen wir, wann du aufstehen musst.",
    tr: "Artık numarayı biliyorsun: sondan başla, her adımı tersine çevir. Devam'a tıkla, sonra kaçta kalkman gerektiğini planlayalım.",
  }, // NEW
  fwdLabel: { de: "vorwärts", tr: "ileri doğru" }, // NEW
  backLabel: { de: "rückwärts", tr: "geriye doğru" }, // NEW
  getupScene: {
    de: "Morgen ist Schule. Um 8 Uhr musst du dort sein. Der Schulweg dauert 20 Minuten, das Frühstück auch 20 Minuten. Wann musst du aufstehen?",
    tr: "Yarın okul var. Saat 8'de orada olman gerekiyor. Okul yolu 20 dakika sürüyor, kahvaltı da 20 dakika. Kaçta kalkman gerekiyor?",
  }, // NEW
  getupAsk: { de: "Was meinst du? Klick zuerst auf eine Uhrzeit. Dann gehen wir rückwärts.", tr: "Sence? Önce bir saate tıkla. Sonra geriye doğru gideriz." }, // NEW
  hintGetupPick: { de: "Klick auf eine Uhrzeit.", tr: "Bir saate tıkla." }, // NEW
  helpGetupPick: {
    de: "Rechts ist die Schule, dort zeigt die Uhrkarte 8 Uhr. Davor liegen die Felder für Frühstück und Schulweg, jedes Feld 10 Minuten. Rate zuerst: Klick auf eine Uhrzeit.",
    tr: "Sağda okul var, saat kartı 8'i gösteriyor. Önünde kahvaltı ve okul yolu kareleri var, her kare 10 dakika. Önce tahmin et: Bir saate tıkla.",
  }, // NEW
  getupPicked: (t: number): Bi => ({
    de: `Du sagst ${timeDe(t)}. Jetzt prüfen wir rückwärts: Zieh die Uhrkarte auf das letzte Feld vom Schulweg.`,
    tr: `Sen saat ${timeTr(t)} diyorsun. Şimdi geriye doğru kontrol edelim: Saat kartını okul yolunun son karesine sürükle.`,
  }), // NEW
  hintGetupWalk: { de: "Zieh die Uhrkarte ein Feld nach links.", tr: "Saat kartını bir kare sola sürükle." }, // NEW
  helpGetupWalk: {
    de: "Die Uhrkarte wandert rückwärts, Feld für Feld. Jedes Feld ist 10 Minuten. Zieh sie auf das nächste Feld links.",
    tr: "Saat kartı kare kare geriye doğru gidiyor. Her kare 10 dakika. Onu soldaki bir sonraki kareye sürükle.",
  }, // NEW
  getupTile: (t: number): Bi => ({ de: `${timeDe(t)}.`, tr: `Saat ${timeTr(t)}.` }), // NEW
  getupLeave: { de: "Losgehen um 7 Uhr 40. Jetzt noch das Frühstück.", tr: "Saat 7.40'ta yola çıkış. Şimdi sıra kahvaltıda." }, // NEW
  getupDone: { de: "Aufstehen um 7 Uhr 20! Klick auf Vorwärts prüfen.", tr: "Saat 7.20'de kalkış! İleri doğru kontrol et'e tıkla." }, // NEW
  getupCheck: {
    de: "Aufstehen um 7 Uhr 20. 20 Minuten Frühstück: 7 Uhr 40. 20 Minuten Schulweg: 8 Uhr. Pünktlich in der Schule!",
    tr: "Saat 7.20'de kalkış. 20 dakika kahvaltı: 7.40. 20 dakika okul yolu: saat 8. Okula tam vaktinde!",
  }, // NEW
  getupGuessRight: { de: "Genau 7 Uhr 20, wie du gesagt hast!", tr: "Tam 7.20, senin dediğin gibi!" }, // NEW
  getupGuess740: {
    de: "Du hast 7 Uhr 40 gesagt. Um 7 Uhr 40 gehst du los. Das Frühstück kommt davor, also 7 Uhr 20.",
    tr: "Sen 7.40 dedin. Saat 7.40'ta yola çıkıyorsun. Kahvaltı ondan önce, yani 7.20.",
  }, // NEW
  getupGuess840: {
    de: "Du hast 8 Uhr 40 gesagt. Rückwärts wird es früher, Feld für Feld: 7 Uhr 20.",
    tr: "Sen 8.40 dedin. Geriye doğru saat kare kare erkene gider: 7.20.",
  }, // NEW
  getupGuess700: {
    de: "Du hast 7 Uhr gesagt. Dann hast du 20 Minuten mehr Zeit, auch gut! Spätestens um 7 Uhr 20 musst du aufstehen.",
    tr: "Sen saat 7 dedin. O zaman 20 dakika fazla vaktin olur, bu da güzel! En geç saat 7.20'de kalkman gerekiyor.",
  }, // NEW
  useful: {
    de: "Rückwärts denken hilft oft: Wann musst du losgehen, damit du pünktlich bist? Wie viel Geld hattest du am Morgen? Wo ist dein Schlüssel? Geh deinen Weg vom Ende her zurück, Ort für Ort.",
    tr: "Geriye doğru düşünmek çok işe yarar: Zamanında varmak için kaçta yola çıkmalısın? Sabah ne kadar paran vardı? Anahtarın nerede? Yolunu sondan başlayarak adım adım geri yürü.",
  }, // NEW
  hintUseful: { de: "Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpUseful: {
    de: "Der Morgen ist geplant! Klick auf Noch ein Beispiel, dann gehen wir mit Mamas Geldbeutel rückwärts. Oder klick auf Jetzt üben.",
    tr: "Sabah planlandı! Bir örnek daha'ya tıkla, annenin cüzdanıyla geriye doğru gidelim. Ya da Şimdi dene'ye tıkla.",
  }, // NEW
  exMore: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  exPrev: { de: "Beispiel davor", tr: "Önceki örnek" }, // NEW
  toGetup: { de: "Schulmorgen", tr: "Okul sabahı" }, // NEW, short: it shares the bar with the choices
  exBack: { de: "Beispiele", tr: "Örnekler" }, // NEW
  exSame: { de: "Das ist wieder derselbe Trick: am Ende anfangen und jeden Schritt umdrehen.", tr: "Yine aynı numara: sondan başla ve her adımı tersine çevir." }, // NEW
  helpExDone: { de: "Fertig, gut gemacht! Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bitti, aferin! Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpExDoneLast: { de: "Fertig, gut gemacht! Jetzt kannst du üben. Klick auf Jetzt üben.", tr: "Bitti, aferin! Şimdi alıştırma yapabilirsin. Şimdi dene'ye tıkla." }, // NEW
  pScene: (set: SetId, end: number, events: readonly Ev[]): Bi => {
    const st = SETS[set];
    const evs = events.map((ev) => evText(set, ev));
    return {
      de: `${st.name.de}: Am Abend ${sein(end)} ${count(end, st.noun).de} ${st.at.de}. ${evs.map((e, i) => `${i === 0 ? "Heute" : "Dann"} ${e.de}.`).join(" ")} Wie viele ${st.noun.de[1]} waren am Morgen ${st.at.de}?`,
      tr: `${st.name.tr}: Akşam ${st.at.tr} ${count(end, st.noun).tr} var. ${evs.map((e, i) => `${i === 0 ? "Bugün" : "Sonra"} ${e.tr}.`).join(" ")} Sabah ${st.at.tr} kaç ${st.noun.tr} vardı?`,
    };
  }, // NEW
  pPredict: { de: "Was meinst du? Klick zuerst auf eine Zahl für den Morgen.", tr: "Sence? Önce sabah için bir sayıya tıkla." }, // NEW
  pWalk: (g: number, set: SetId): Bi => ({
    de: `Du sagst ${g}. Jetzt geh rückwärts: Zieh ${SETS[set].tok.de.acc} auf die letzte Karte vom Tag.`,
    tr: `Sen ${g} diyorsun. Şimdi geriye doğru git: ${SETS[set].tok.tr.acc} günün son kartına sürükle.`,
  }), // NEW
  pHintWalk: (set: SetId): Bi => ({
    de: `Zieh ${SETS[set].tok.de.acc} auf die nächste Karte links.`,
    tr: `${SETS[set].tok.tr.acc} soldaki bir sonraki karta sürükle.`,
  }), // NEW
  yourTip: (g: number): Bi => ({ de: `Dein Tipp: ${g}`, tr: `Tahminin: ${g}` }), // NEW
  pHelpPredict: {
    de: "Oben siehst du den Tag: links der Morgen mit dem Fragezeichen, dann die Karten, rechts der Abend. Rate zuerst, was am Morgen war: Klick unten auf eine Zahl.",
    tr: "Yukarıda günü görüyorsun: solda soru işaretli sabah, sonra kartlar, sağda akşam. Önce sabah ne olduğunu tahmin et: Aşağıda bir sayıya tıkla.",
  }, // NEW
  pHelpWalk: (set: SetId): Bi => {
    const t = SETS[set].tok;
    return {
      de: `Ganz rechts steht ${t.de.nom} mit der Zahl vom Abend. Geh rückwärts, Karte für Karte: Zieh ${t.de.acc} auf die nächste Karte links. Dort wählst du: hinein oder heraus.`,
      tr: `En sağda akşamın sayısını gösteren ${t.tr.nom} var. Kart kart geriye doğru git: ${t.tr.acc} soldaki bir sonraki karta sürükle. Orada sen seçersin: içeri mi, dışarı mı?`,
    };
  }, // NEW
  pHelpDouble: {
    de: "Auf dieser Karte steht: noch einmal so viele. Unter der Karte liegen zwei Gruppen: die Hälfte heraus, oder noch einmal so viele hinein. Zieh eine davon, dann prüfen wir vorwärts.",
    tr: "Bu kartta şöyle yazıyor: bir o kadar daha. Kartın altında iki grup var: yarısı dışarı ya da bir o kadar daha içeri. Birini sürükle, sonra ileri doğru kontrol ederiz.",
  }, // NEW
  pRight: (v: number, after: number): Bi => ({ de: `${v}. Vorwärts gibt das wieder ${after}. Passt!`, tr: `${v}. İleri doğru yine ${after} eder. Uyuyor!` }), // NEW
  pWrong: (v: number, fwd: number, after: number): Bi => ({
    de: `${v}. Vorwärts gibt das ${fwd}. Hier stand aber ${after}. Probier die andere Richtung.`,
    tr: `${v}. İleri doğru bu ${fwd} eder. Burada ise ${after} yazıyordu. Öbür yönü dene.`,
  }), // NEW
  pTooSmall: (after: number, n: number): Bi => ({
    de: `${n} von ${after} wegnehmen? Dafür ist ${after} zu klein. Probier die andere Richtung.`,
    tr: `${trCase(after, "abl")} ${n} çıkarmak mı? Bunun için ${after} çok küçük. Öbür yönü dene.`,
  }), // NEW
  /** Her wrong undo gave v, and forward the event wants more than v: her result first, as in papaWrong. */
  pTooFew: (set: SetId, who: Who, n: number, v: number): Bi => {
    const st = SETS[set];
    return {
      de: `${v}. Vorwärts will ${WHO_NAME[who].de} ${count(n, st.noun).de} nehmen, und ${st.at.de} ${sein(v)} nur ${count(v, st.noun).de}. Das ist zu wenig. Probier die andere Richtung.`,
      tr: `${v}. İleri doğru ${low(who)} ${count(n, st.noun).tr} almak istiyor, ${st.at.tr} ise sadece ${count(v, st.noun).tr} var. Bu çok az. Öbür yönü dene.`,
    };
  }, // NEW
  /** Steep: the sum she works out after the right bundle, spoken and on the card. */
  calcSay: (op: Op, after: number, n: number): Bi =>
    op === "double"
      ? { de: `die Hälfte von ${after}`, tr: `${trCase(after, "gen")} yarısı` }
      : op === "take"
        ? { de: `${after} plus ${n}`, tr: `${after} artı ${n}` }
        : { de: `${after} minus ${n}`, tr: `${after} eksi ${n}` }, // NEW
  calcCard: (op: Op, after: number, n: number): Bi =>
    op === "double"
      ? { de: `Hälfte von ${after} = ?`, tr: `${trCase(after, "gen")} yarısı = ?` }
      : { de: `${after} ${op === "take" ? "+" : "−"} ${n} = ?`, tr: `${after} ${op === "take" ? "+" : "−"} ${n} = ?` }, // NEW
  pCalc: (sum: Bi): Bi => ({
    de: `Die Richtung passt! Jetzt rechnest du: ${sum.de}. Wie viel ist das? Klick unten auf die Zahl.`,
    tr: `Yön doğru! Şimdi sen hesapla: ${sum.tr}. Kaç eder? Aşağıda sayıya tıkla.`,
  }), // NEW
  pCalcAgain: (sum: Bi): Bi => ({
    de: `Rechne noch einmal: ${sum.de}. Klick auf eine andere Zahl.`,
    tr: `Bir daha hesapla: ${sum.tr}. Başka bir sayıya tıkla.`,
  }), // NEW
  pHintCalc: { de: "Klick auf die Zahl, die herauskommt.", tr: "Çıkan sayıya tıkla." }, // NEW
  pHelpCalc: {
    de: "Die Richtung stimmt. Jetzt rechnest du: Unter der Rechnung stehen vier Zahlen. Klick auf die Zahl, die herauskommt. Dann geht es weiter rückwärts.",
    tr: "Yön doğru. Şimdi sen hesaplıyorsun: Aşağıda dört sayı var. Çıkan sayıya tıkla. Sonra geriye doğru devam ederiz.",
  }, // NEW
  pMorning: (v: number): Bi => ({ de: `Am Morgen: ${v}! Klick auf Vorwärts prüfen.`, tr: `Sabah: ${v}! İleri doğru kontrol et'e tıkla.` }), // NEW
  pCheckOk: (end: number): Bi => ({ de: `Vorwärts geht der Tag genau auf: am Abend ${end}.`, tr: `İleri doğru gün tam tutuyor: akşam ${end}.` }), // NEW
  pGuessRight: (g: number): Bi => ({ de: `Und du hast ${g} gesagt. Genau getroffen!`, tr: `Sen de ${g} demiştin. Tam isabet!` }), // NEW
  pGuessOther: (g: number, v: number): Bi => ({
    de: `Du hast ${g} gesagt. Der Weg zurück zeigt ${v}, und damit geht der Tag genau auf.`,
    tr: `Sen ${g} demiştin. Geriye doğru yol ${v} gösteriyor ve gün bununla tam tutuyor.`,
  }), // NEW
  pNextDo: { de: "Noch eine Runde? Klick auf Nochmal. Oder klick auf Steiler.", tr: "Bir tur daha? Bir daha'ya tıkla. Ya da Daha zor'a tıkla." }, // NEW
  helpPDone: { de: "Fertig, gut gemacht! Klick auf Nochmal. Oder probier Steiler.", tr: "Bitti, aferin! Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW
  hintPDone: { de: "Klick auf Nochmal. Oder klick auf Steiler.", tr: "Bir daha'ya tıkla. Ya da Daha zor'a tıkla." }, // NEW
  morningLabel: { de: "Morgen", tr: "Sabah" }, // NEW
  eveningLabel: { de: "Abend", tr: "Akşam" }, // NEW
  capTake: (who: Who, n: number): Bi => ({ de: `${WHO_NAME[who].de} nimmt ${n}`, tr: `${WHO_NAME[who].tr} ${n} alıyor` }), // NEW
  capAdd: (who: Who, n: number): Bi => ({ de: `${WHO_NAME[who].de} legt ${n} dazu`, tr: `${WHO_NAME[who].tr} ${n} ekliyor` }), // NEW
  capDouble: { de: "noch einmal so viele", tr: "bir o kadar daha" }, // NEW
  tinLabel: (n: number): Bi => ({ de: `Dose mit ${count(n, GUETZLI).de}`, tr: `içinde ${count(n, GUETZLI).tr} olan kutu` }), // NEW
  tokenLabel: (n: number, set: SetId): Bi => ({
    de: `${SETS[set].tok.de.word} mit ${count(n, SETS[set].noun).de}`,
    tr: `içinde ${count(n, SETS[set].noun).tr} olan ${SETS[set].tok.tr.nom}`,
  }), // NEW
  tableLabel: { de: "Tisch", tr: "Masa" }, // NEW
  pieceIn: (n: number, noun: Noun): Bi => ({ de: `${count(n, noun).de} hinein`, tr: `${count(n, noun).tr} içeri` }), // NEW
  pieceOut: (n: number, noun: Noun): Bi => ({ de: `${count(n, noun).de} heraus`, tr: `${count(n, noun).tr} dışarı` }), // NEW
  halfOut: { de: "Die Hälfte heraus", tr: "Yarısı dışarı" }, // NEW
  doubleIn: { de: "Noch einmal so viele hinein", tr: "Bir o kadar daha içeri" }, // NEW
  blockBreakfast: { de: "Frühstück: 20 Minuten", tr: "Kahvaltı: 20 dakika" }, // NEW
  blockWalk: { de: "Schulweg: 20 Minuten", tr: "Okul yolu: 20 dakika" }, // NEW
  tileLabel: (kind: "walk" | "breakfast"): Bi =>
    kind === "walk" ? { de: "Schulweg, 10 Minuten", tr: "Okul yolu, 10 dakika" } : { de: "Frühstück, 10 Minuten", tr: "Kahvaltı, 10 dakika" }, // NEW
  schoolLabel: { de: "Schule", tr: "Okul" }, // NEW
  getUpLabel: { de: "Aufstehen", tr: "Kalkış" }, // NEW
  clockLabel: (t: number): Bi => ({ de: `Uhrkarte ${disp(t)}`, tr: `Saat kartı ${disp(t)}` }), // NEW
  // Screen-reader names of the three objects on the back of the main cards (not in the script).
  objPlate: { de: "Mamas Teller", tr: "Annenin tabağı" }, // NEW
  objTray: { de: "Omas Backblech", tr: "Babaannenin fırın tepsisi" }, // NEW
  objBox: { de: "Papas Znünibox", tr: "Babanın yemek kutusu" }, // NEW
  guetzli: GUETZLI,
};
